-- =====================================================================================
-- Foro Jóvenes Atiempo · base de datos en Supabase
--
-- Cómo usarlo: en tu proyecto de Supabase abre SQL Editor → New query, pega este archivo
-- completo y presiona Run. Se puede volver a correr cuando haya una versión nueva: no borra
-- publicaciones, cuentas ni fotos.
--
-- Qué crea:
--   · Tablas del foro (perfiles, códigos de invitación, publicaciones, comentarios,
--     reacciones y reportes) cerradas por completo al acceso directo (RLS sin políticas).
--   · Funciones (RPC) con todas las reglas del foro: la página solo habla con ellas.
--   · Un disparador que crea el perfil al registrarse y exige un código de invitación válido.
--   · El depósito privado "fotos": solo lo ven estudiantes con sesión y cuenta activa.
--   · Al final, el código para crear la primera cuenta del equipo (si aún no hay ninguna).
-- =====================================================================================

create extension if not exists pgcrypto with schema extensions;

create schema if not exists foro_private;
revoke all on schema foro_private from public;
comment on schema foro_private is 'Funciones internas del foro JAT. No se exponen en la API.';

-- -------------------------------------------------------------------------------------
-- Tablas
-- -------------------------------------------------------------------------------------
create table if not exists public.invite_codes (
  id          bigint generated always as identity primary key,
  code        text not null unique check (code ~ '^[A-Z0-9][A-Z0-9-]{3,31}$'),
  label       text not null default '' check (char_length(label) <= 80),
  role        text not null default 'student' check (role in ('student', 'admin')),
  max_uses    integer check (max_uses is null or max_uses between 1 and 100000),
  uses        integer not null default 0,
  expires_at  timestamptz,
  active      boolean not null default true,
  created_by  bigint,
  created_at  timestamptz not null default now()
);
comment on table public.invite_codes is 'Códigos de invitación: sin uno válido no se puede crear cuenta.';

create table if not exists public.profiles (
  id              bigint generated always as identity primary key,
  auth_id         uuid not null unique references auth.users (id) on delete cascade,
  name            text not null check (char_length(name) between 2 and 80),
  level           text not null check (level in ('prepa', 'universidad', 'equipo')),
  school          text not null default '' check (char_length(school) <= 120),
  city            text not null default '' check (char_length(city) <= 80),
  bio             text not null default '' check (char_length(bio) <= 400),
  avatar          text check (avatar is null or char_length(avatar) <= 200),
  role            text not null default 'student' check (role in ('student', 'admin')),
  status          text not null default 'active' check (status in ('active', 'suspended')),
  invite_code_id  bigint references public.invite_codes (id) on delete set null,
  created_at      timestamptz not null default now()
);
comment on table public.profiles is 'Perfil público de cada cuenta del foro. El correo y la contraseña viven en auth.users.';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'invite_codes_created_by_fkey') then
    alter table public.invite_codes
      add constraint invite_codes_created_by_fkey foreign key (created_by) references public.profiles (id) on delete set null;
  end if;
end $$;

create table if not exists public.posts (
  id          bigint generated always as identity primary key,
  author_id   bigint not null references public.profiles (id) on delete cascade,
  category    text not null check (category in ('proyecto', 'emprendimiento', 'voluntariado', 'vacante', 'social')),
  title       text not null check (char_length(title) between 4 and 120),
  body        text not null check (char_length(body) between 10 and 5000),
  community   text not null default '' check (char_length(community) <= 120),
  link        text not null default '' check (char_length(link) <= 600 and (link = '' or link ~* '^https?://\S+$')),
  images      jsonb not null default '[]'::jsonb check (jsonb_typeof(images) = 'array' and jsonb_array_length(images) <= 4),
  status      text not null default 'visible' check (status in ('visible', 'hidden')),
  created_at  timestamptz not null default now()
);
create index if not exists posts_feed on public.posts (status, id desc);
create index if not exists posts_category on public.posts (category, status, id desc);
create index if not exists posts_author on public.posts (author_id, id desc);

create table if not exists public.comments (
  id          bigint generated always as identity primary key,
  post_id     bigint not null references public.posts (id) on delete cascade,
  author_id   bigint not null references public.profiles (id) on delete cascade,
  body        text not null check (char_length(body) between 1 and 2000),
  status      text not null default 'visible' check (status in ('visible', 'hidden')),
  created_at  timestamptz not null default now()
);
create index if not exists comments_post on public.comments (post_id, id);
create index if not exists comments_author on public.comments (author_id);

create table if not exists public.reactions (
  post_id     bigint not null references public.posts (id) on delete cascade,
  profile_id  bigint not null references public.profiles (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (post_id, profile_id)
);
create index if not exists reactions_profile on public.reactions (profile_id);

create table if not exists public.reports (
  id           bigint generated always as identity primary key,
  post_id      bigint references public.posts (id) on delete cascade,
  comment_id   bigint references public.comments (id) on delete cascade,
  reporter_id  bigint not null references public.profiles (id) on delete cascade,
  reason       text not null check (char_length(reason) between 3 and 300),
  status       text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  resolved_by  bigint references public.profiles (id) on delete set null,
  resolved_at  timestamptz,
  created_at   timestamptz not null default now(),
  check ((post_id is null) <> (comment_id is null))
);
create index if not exists reports_status on public.reports (status, id desc);
create index if not exists reports_post on public.reports (post_id);
create index if not exists reports_comment on public.reports (comment_id);
create unique index if not exists reports_once_post on public.reports (reporter_id, post_id) where post_id is not null and status = 'open';
create unique index if not exists reports_once_comment on public.reports (reporter_id, comment_id) where comment_id is not null and status = 'open';

-- Nadie lee ni escribe las tablas directamente: todo pasa por las funciones de abajo.
alter table public.invite_codes enable row level security;
alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.reactions enable row level security;
alter table public.reports enable row level security;
revoke all on table public.invite_codes, public.profiles, public.posts, public.comments, public.reactions, public.reports
  from anon, authenticated;

-- -------------------------------------------------------------------------------------
-- Funciones internas
-- -------------------------------------------------------------------------------------

-- Cierra las sesiones abiertas de una cuenta (al suspenderla o cambiarle la contraseña).
-- Si el proyecto no permitiera tocar auth.sessions, no se interrumpe lo demás.
create or replace function foro_private.end_sessions(p_auth_id uuid)
returns void language plpgsql set search_path = '' as $$
begin
  delete from auth.sessions where user_id = p_auth_id;
exception when others then
  null;
end $$;

-- Error con el mensaje que ve la persona. El código JT4xx dice el tipo (400, 401, 403, 404, 409).
create or replace function foro_private.fail(p_status integer, p_message text)
returns void language plpgsql set search_path = '' as $$
begin
  raise exception using errcode = 'JT' || p_status::text, message = p_message;
end $$;

create or replace function foro_private.clean(p_value text)
returns text language sql immutable set search_path = '' as $$
  select btrim(coalesce(p_value, ''), E' \t\r\n')
$$;

-- Mismas reglas y mensajes que la validación de la página.
create or replace function foro_private.text_field(p_value text, p_field text, p_min integer, p_max integer, p_required boolean default true)
returns text language plpgsql immutable set search_path = '' as $$
declare v text := foro_private.clean(p_value);
begin
  if v = '' and p_required then perform foro_private.fail(400, p_field || ' es obligatorio.'); end if;
  if v <> '' and char_length(v) < p_min then
    perform foro_private.fail(400, format('%s debe tener al menos %s caracteres.', p_field, p_min));
  end if;
  if char_length(v) > p_max then perform foro_private.fail(400, format('%s debe tener máximo %s caracteres.', p_field, p_max)); end if;
  return v;
end $$;

create or replace function foro_private.random_string(p_len integer, p_alphabet text)
returns text language plpgsql volatile set search_path = '' as $$
declare
  b bytea := extensions.gen_random_bytes(p_len);
  r text := '';
begin
  for i in 0 .. p_len - 1 loop
    r := r || substr(p_alphabet, (get_byte(b, i) % char_length(p_alphabet)) + 1, 1);
  end loop;
  return r;
end $$;

-- Sin caracteres ambiguos (0/O, 1/I/L) para que se puedan dictar o copiar a mano.
create or replace function foro_private.generate_code()
returns text language sql volatile set search_path = '' as $$
  select 'JAT-' || foro_private.random_string(4, 'ABCDEFGHJKMNPQRSTUVWXYZ23456789')
       || '-' || foro_private.random_string(4, 'ABCDEFGHJKMNPQRSTUVWXYZ23456789')
$$;

create or replace function foro_private.normalize_code(p_code text)
returns text language sql immutable set search_path = '' as $$
  select regexp_replace(upper(btrim(coalesce(p_code, ''))), '\s+', '-', 'g')
$$;

-- Motivo por el que un código no sirve, o null si se puede usar.
create or replace function foro_private.code_problem(c public.invite_codes)
returns text language sql stable set search_path = '' as $$
  select case
    when c.id is null or not c.active
      then 'Ese código no es válido. Revisa que esté bien escrito o pide uno nuevo a tu coordinador.'
    when c.expires_at is not null and c.expires_at <= now()
      then 'Ese código ya venció. Pide uno nuevo a tu coordinador.'
    when c.max_uses is not null and c.uses >= c.max_uses
      then 'Ese código ya alcanzó su límite de registros. Pide uno nuevo a tu coordinador.'
  end
$$;

create or replace function foro_private.code_json(c public.invite_codes)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'id', c.id, 'code', c.code, 'label', c.label, 'maxUses', c.max_uses, 'uses', c.uses,
    'expiresAt', c.expires_at, 'active', c.active, 'createdAt', c.created_at,
    'usable', foro_private.code_problem(c) is null)
$$;

create or replace function foro_private.public_user(u public.profiles)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'id', u.id, 'name', u.name, 'level', u.level, 'school', u.school, 'city', u.city, 'bio', u.bio,
    'avatar', u.avatar, 'role', u.role, 'createdAt', u.created_at)
$$;

create or replace function foro_private.self_user(u public.profiles)
returns jsonb language sql stable set search_path = '' as $$
  select foro_private.public_user(u) || jsonb_build_object(
    'email', (select au.email from auth.users au where au.id = u.auth_id),
    'status', u.status)
$$;

-- La cuenta que hace la petición. Sin sesión o con la cuenta suspendida no se puede usar el foro.
create or replace function foro_private.viewer()
returns public.profiles language plpgsql stable set search_path = '' as $$
declare v public.profiles;
begin
  select * into v from public.profiles where auth_id = auth.uid();
  if not found then perform foro_private.fail(401, 'Inicia sesión para continuar.'); end if;
  if v.status <> 'active' then
    perform foro_private.fail(401, 'Tu cuenta está suspendida. Escribe al equipo de Jóvenes Atiempo si crees que es un error.');
  end if;
  return v;
end $$;

create or replace function foro_private.admin()
returns public.profiles language plpgsql stable set search_path = '' as $$
declare v public.profiles := foro_private.viewer();
begin
  if v.role <> 'admin' then perform foro_private.fail(403, 'Esta sección es solo para el equipo de Jóvenes Atiempo.'); end if;
  return v;
end $$;

create or replace function foro_private.post_json(p public.posts, v public.profiles)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'id', p.id, 'category', p.category, 'title', p.title, 'body', p.body, 'community', p.community,
    'link', p.link, 'status', p.status, 'createdAt', p.created_at,
    'author', foro_private.public_user(a) || jsonb_build_object('bio', '', 'createdAt', null),
    'authorSuspended', a.status <> 'active',
    'images', p.images,
    'reactions', (select count(*) from public.reactions r where r.post_id = p.id),
    'comments', (select count(*) from public.comments c where c.post_id = p.id and c.status = 'visible'),
    'reacted', exists (select 1 from public.reactions r where r.post_id = p.id and r.profile_id = v.id),
    'canDelete', v.role = 'admin' or v.id = p.author_id)
  from public.profiles a
  where a.id = p.author_id
$$;

create or replace function foro_private.comment_json(c public.comments, v public.profiles)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'id', c.id, 'body', c.body, 'status', c.status, 'createdAt', c.created_at,
    'author', jsonb_build_object('id', a.id, 'name', a.name, 'level', a.level, 'school', a.school, 'avatar', a.avatar, 'role', a.role),
    'canDelete', v.role = 'admin' or v.id = c.author_id)
  from public.profiles a
  where a.id = c.author_id
$$;

-- Una publicación que la persona puede ver (las ocultas solo las ven su autor y el equipo).
create or replace function foro_private.load_post(p_id bigint, v public.profiles)
returns public.posts language plpgsql stable set search_path = '' as $$
declare
  p public.posts;
  author_status text;
  exists_ boolean;
begin
  select * into p from public.posts where id = p_id;
  exists_ := found;
  if exists_ then select status into author_status from public.profiles where id = p.author_id; end if;
  if not exists_
     or ((p.status <> 'visible' or author_status <> 'active') and v.role <> 'admin' and v.id <> p.author_id) then
    perform foro_private.fail(404, 'Esta publicación no existe o fue eliminada.');
  end if;
  return p;
end $$;

-- Página de publicaciones (12 por página, de la más nueva a la más vieja).
create or replace function foro_private.query_posts(
  v public.profiles, p_category text, p_q text, p_author bigint, p_before bigint, p_include_hidden boolean)
returns jsonb language plpgsql stable set search_path = '' as $$
declare
  needle text := nullif(left(foro_private.clean(p_q), 80), '');
  pattern text;
  rows public.posts[];
  page_size constant integer := 12;
begin
  if needle is not null then
    pattern := '%' || replace(replace(replace(needle, '\', '\\'), '%', '\%'), '_', '\_') || '%';
  end if;
  select coalesce(array_agg(sub.p order by (sub.p).id desc), '{}') into rows
  from (
    select p
    from public.posts p
    join public.profiles a on a.id = p.author_id
    where (p_include_hidden or (p.status = 'visible' and a.status = 'active'))
      and (p_category is null or p.category = p_category)
      and (p_author is null or p.author_id = p_author)
      and (p_before is null or p.id < p_before)
      and (pattern is null or p.title ilike pattern or p.body ilike pattern or p.community ilike pattern
           or a.name ilike pattern or a.school ilike pattern)
    order by p.id desc
    limit page_size + 1
  ) sub;
  return jsonb_build_object(
    'posts', coalesce((select jsonb_agg(foro_private.post_json(r, v) order by r.id desc)
                       from unnest(rows[1:page_size]) r), '[]'::jsonb),
    'nextCursor', case when cardinality(rows) > page_size then (rows[page_size]).id end);
end $$;

-- Imágenes que la página ya subió al depósito: rutas propias y medidas razonables.
create or replace function foro_private.check_images(p_images jsonb, p_folder text)
returns jsonb language plpgsql immutable set search_path = '' as $$
declare
  img jsonb;
  out jsonb := '[]'::jsonb;
  path_re text := '^' || p_folder || '/[A-Za-z0-9-]{8,64}\.(webp|jpg|png)$';
begin
  if p_images is null or p_images = 'null'::jsonb then return out; end if;
  if jsonb_typeof(p_images) <> 'array' then perform foro_private.fail(400, 'Las imágenes no son válidas.'); end if;
  if jsonb_array_length(p_images) > 4 then perform foro_private.fail(400, 'Puedes subir hasta 4 imágenes.'); end if;
  for img in select * from jsonb_array_elements(p_images) loop
    if jsonb_typeof(img) <> 'object'
       or coalesce(img ->> 'url', '') !~ path_re or coalesce(img ->> 'small', '') !~ path_re
       or coalesce(img ->> 'width', '') !~ '^\d{1,5}$' or coalesce(img ->> 'height', '') !~ '^\d{1,5}$'
       or (img ->> 'width')::integer < 1 or (img ->> 'height')::integer < 1 then
      perform foro_private.fail(400, 'Las imágenes no son válidas.');
    end if;
    out := out || jsonb_build_array(jsonb_build_object(
      'url', img ->> 'url', 'small', img ->> 'small',
      'width', (img ->> 'width')::integer, 'height', (img ->> 'height')::integer));
  end loop;
  return out;
end $$;

-- Al crear una cuenta: exige un código válido, crea el perfil y cuenta el uso del código.
create or replace function foro_private.on_auth_user_created()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  c public.invite_codes;
  problem text;
  v_level text := m ->> 'level';
begin
  select * into c from public.invite_codes where code = foro_private.normalize_code(m ->> 'code') for update;
  problem := foro_private.code_problem(c);
  if problem is not null then perform foro_private.fail(400, problem); end if;
  if coalesce(m ->> 'accept_rules', '') <> 'true' then perform foro_private.fail(400, 'Debes aceptar las normas de la comunidad.'); end if;
  if c.role = 'admin' then
    v_level := 'equipo';
  elsif v_level is null or v_level not in ('prepa', 'universidad') then
    perform foro_private.fail(400, 'El nivel de estudios no es válido.');
  end if;
  insert into public.profiles (auth_id, name, level, school, city, role, invite_code_id)
  values (
    new.id,
    foro_private.text_field(m ->> 'name', 'Tu nombre', 2, 80),
    v_level,
    foro_private.text_field(m ->> 'school', 'Tu escuela', 2, 120),
    foro_private.text_field(m ->> 'city', 'Tu ciudad', 0, 80, false),
    c.role,
    c.id);
  update public.invite_codes set uses = uses + 1 where id = c.id;
  return new;
end $$;

drop trigger if exists foro_jat_on_auth_user_created on auth.users;
create trigger foro_jat_on_auth_user_created
  after insert on auth.users
  for each row execute function foro_private.on_auth_user_created();

-- -------------------------------------------------------------------------------------
-- API del foro (lo que llama la página)
-- -------------------------------------------------------------------------------------

-- Para las reglas del depósito de fotos.
create or replace function public.is_active_member()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where auth_id = auth.uid() and status = 'active')
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where auth_id = auth.uid() and status = 'active' and role = 'admin')
$$;

create or replace function public.me()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare u public.profiles;
begin
  select * into u from public.profiles where auth_id = auth.uid();
  return jsonb_build_object('user', case when found then foro_private.self_user(u) end);
end $$;

create or replace function public.check_code(p_code text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  c public.invite_codes;
  problem text;
begin
  select * into c from public.invite_codes where code = foro_private.normalize_code(p_code);
  problem := foro_private.code_problem(c);
  if problem is not null then perform foro_private.fail(400, problem); end if;
  return jsonb_build_object('ok', true, 'code', c.code, 'label', c.label);
end $$;

create or replace function public.update_me(p_patch jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v public.profiles := foro_private.viewer();
  levels text[] := array['prepa', 'universidad'];
begin
  p_patch := coalesce(p_patch, '{}'::jsonb);
  if v.level = 'equipo' then levels := levels || 'equipo'; end if;
  if p_patch ? 'level' and not (coalesce(p_patch ->> 'level', '') = any (levels)) then
    perform foro_private.fail(400, 'El nivel de estudios no es válido.');
  end if;
  update public.profiles set
    name   = case when p_patch ? 'name' then foro_private.text_field(p_patch ->> 'name', 'Tu nombre', 2, 80) else name end,
    level  = case when p_patch ? 'level' then p_patch ->> 'level' else level end,
    school = case when p_patch ? 'school' then foro_private.text_field(p_patch ->> 'school', 'Tu escuela', 2, 120) else school end,
    city   = case when p_patch ? 'city' then foro_private.text_field(p_patch ->> 'city', 'Tu ciudad', 0, 80, false) else city end,
    bio    = case when p_patch ? 'bio' then foro_private.text_field(p_patch ->> 'bio', 'Tu descripción', 0, 400, false) else bio end
  where id = v.id
  returning * into v;
  return jsonb_build_object('user', foro_private.self_user(v));
end $$;

-- Guarda la foto de perfil ya subida a fotos/<tu id>/… y devuelve la anterior para borrarla.
create or replace function public.set_avatar(p_path text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v public.profiles := foro_private.viewer();
  old text := v.avatar;
begin
  if coalesce(p_path, '') !~ ('^' || auth.uid()::text || '/[A-Za-z0-9-]{8,64}\.(webp|jpg|png)$') then
    perform foro_private.fail(400, 'Elige una imagen para tu foto de perfil.');
  end if;
  update public.profiles set avatar = p_path where id = v.id returning * into v;
  return jsonb_build_object('user', foro_private.self_user(v), 'old', old);
end $$;

create or replace function public.feed(p_category text default null, p_q text default null, p_before bigint default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v public.profiles := foro_private.viewer();
  result jsonb;
  cats constant text[] := array['proyecto', 'emprendimiento', 'voluntariado', 'vacante', 'social'];
begin
  if p_category is not null and not (p_category = any (cats)) then perform foro_private.fail(400, 'La categoría no es válida.'); end if;
  result := foro_private.query_posts(v, p_category, p_q, null, p_before, false);
  if p_before is null then
    result := result || jsonb_build_object('counts', (
      select jsonb_object_agg(cat, (
        select count(*) from public.posts p join public.profiles a on a.id = p.author_id
        where p.category = cat and p.status = 'visible' and a.status = 'active'))
      from unnest(cats) cat));
  end if;
  return result;
end $$;

create or replace function public.get_post(p_id bigint)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v public.profiles := foro_private.viewer();
  p public.posts := foro_private.load_post(p_id, v);
begin
  return jsonb_build_object(
    'post', foro_private.post_json(p, v),
    'comments', coalesce((
      select jsonb_agg(foro_private.comment_json(c, v) order by c.id)
      from public.comments c join public.profiles a on a.id = c.author_id
      where c.post_id = p.id and (v.role = 'admin' or (c.status = 'visible' and a.status = 'active'))), '[]'::jsonb));
end $$;

create or replace function public.create_post(
  p_category text, p_title text, p_body text, p_community text default '', p_link text default '', p_images jsonb default '[]'::jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v public.profiles := foro_private.viewer();
  p public.posts;
  v_link text := foro_private.clean(p_link);
begin
  if p_category is null or p_category not in ('proyecto', 'emprendimiento', 'voluntariado', 'vacante', 'social') then
    perform foro_private.fail(400, 'La categoría no es válida.');
  end if;
  if char_length(v_link) > 500 or (v_link <> '' and v_link !~* '^https?://[^\s/]+\.[^\s]+$') then
    perform foro_private.fail(400, 'El enlace no es una dirección válida.');
  end if;
  insert into public.posts (author_id, category, title, body, community, link, images)
  values (
    v.id, p_category,
    foro_private.text_field(p_title, 'El título', 4, 120),
    foro_private.text_field(p_body, 'La descripción', 10, 5000),
    foro_private.text_field(p_community, 'La comunidad', 0, 120, false),
    v_link,
    foro_private.check_images(p_images, auth.uid()::text))
  returning * into p;
  return jsonb_build_object('post', foro_private.post_json(p, v));
end $$;

-- Borra la publicación y devuelve sus fotos para que la página las quite del depósito.
create or replace function public.delete_post(p_id bigint)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v public.profiles := foro_private.viewer();
  p public.posts := foro_private.load_post(p_id, v);
  files jsonb;
begin
  if v.role <> 'admin' and v.id <> p.author_id then perform foro_private.fail(403, 'No tienes permiso para hacer esto.'); end if;
  select coalesce(jsonb_agg(f), '[]'::jsonb) into files
  from jsonb_array_elements(p.images) as img(v), lateral (values (img.v ->> 'url'), (img.v ->> 'small')) as x(f)
  where f is not null;
  delete from public.posts where id = p.id;
  return jsonb_build_object('ok', true, 'files', files);
end $$;

create or replace function public.toggle_reaction(p_post_id bigint)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v public.profiles := foro_private.viewer();
  p public.posts := foro_private.load_post(p_post_id, v);
  reacted boolean;
begin
  delete from public.reactions where post_id = p.id and profile_id = v.id;
  reacted := not found;
  if reacted then
    insert into public.reactions (post_id, profile_id) values (p.id, v.id) on conflict do nothing;
  end if;
  return jsonb_build_object('reacted', reacted, 'reactions', (select count(*) from public.reactions where post_id = p.id));
end $$;

create or replace function public.add_comment(p_post_id bigint, p_body text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v public.profiles := foro_private.viewer();
  p public.posts := foro_private.load_post(p_post_id, v);
  c public.comments;
begin
  if p.status <> 'visible' then perform foro_private.fail(400, 'No se puede comentar una publicación oculta.'); end if;
  insert into public.comments (post_id, author_id, body)
  values (p.id, v.id, foro_private.text_field(p_body, 'El comentario', 1, 2000))
  returning * into c;
  return jsonb_build_object('comment', foro_private.comment_json(c, v));
end $$;

create or replace function public.delete_comment(p_id bigint)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v public.profiles := foro_private.viewer();
  c public.comments;
begin
  select * into c from public.comments where id = p_id;
  if not found then perform foro_private.fail(404, 'Este comentario ya no existe.'); end if;
  if v.role <> 'admin' and v.id <> c.author_id then perform foro_private.fail(403, 'No tienes permiso para hacer esto.'); end if;
  delete from public.comments where id = c.id;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.report(p_reason text, p_post_id bigint default null, p_comment_id bigint default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v public.profiles := foro_private.viewer();
  v_reason text := foro_private.text_field(p_reason, 'El motivo', 3, 300);
  c public.comments;
  target_post bigint;
  target_comment bigint;
begin
  if p_post_id is not null then
    target_post := (foro_private.load_post(p_post_id, v)).id;
  elsif p_comment_id is not null then
    select * into c from public.comments where id = p_comment_id;
    if not found then perform foro_private.fail(404, 'Este comentario ya no existe.'); end if;
    perform foro_private.load_post(c.post_id, v);
    target_comment := c.id;
  else
    perform foro_private.fail(400, 'Indica qué quieres reportar.');
  end if;
  if exists (select 1 from public.reports r
             where r.status = 'open' and r.reporter_id = v.id
               and (r.post_id = target_post or r.comment_id = target_comment)) then
    perform foro_private.fail(409, 'Ya reportaste esto. El equipo lo está revisando.');
  end if;
  insert into public.reports (post_id, comment_id, reporter_id, reason) values (target_post, target_comment, v.id, v_reason);
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.user_profile(p_id bigint, p_before bigint default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v public.profiles := foro_private.viewer();
  u public.profiles;
  own_view boolean;
begin
  select * into u from public.profiles where id = p_id;
  if not found or (u.status <> 'active' and v.role <> 'admin') then perform foro_private.fail(404, 'Este perfil no existe.'); end if;
  own_view := v.id = u.id or v.role = 'admin';
  return jsonb_build_object(
    'user', foro_private.public_user(u) || jsonb_build_object('suspended', u.status <> 'active'),
    'stats', jsonb_build_object(
      'posts', (select count(*) from public.posts where author_id = u.id and status = 'visible'),
      'reactions', (select count(*) from public.reactions r join public.posts p on p.id = r.post_id where p.author_id = u.id)))
    || foro_private.query_posts(v, null, null, u.id, p_before, own_view);
end $$;

-- ---- Panel del equipo ----

create or replace function public.admin_overview()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform foro_private.admin();
  return jsonb_build_object(
    'users', (select count(*) from public.profiles where status = 'active'),
    'suspended', (select count(*) from public.profiles where status = 'suspended'),
    'posts', (select count(*) from public.posts where status = 'visible'),
    'hiddenPosts', (select count(*) from public.posts where status = 'hidden'),
    'openReports', (select count(*) from public.reports where status = 'open'),
    'activeCodes', (select count(*) from public.invite_codes c where foro_private.code_problem(c) is null));
end $$;

create or replace function public.admin_codes()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform foro_private.admin();
  return jsonb_build_object('codes', coalesce((
    select jsonb_agg(foro_private.code_json(c) order by c.id desc) from public.invite_codes c), '[]'::jsonb));
end $$;

create or replace function public.admin_create_code(
  p_label text, p_code text default null, p_max_uses integer default null, p_expires_at timestamptz default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v public.profiles := foro_private.admin();
  v_label text := foro_private.text_field(p_label, 'La descripción del código', 2, 80);
  v_code text := foro_private.normalize_code(p_code);
  c public.invite_codes;
begin
  if p_max_uses is not null and (p_max_uses < 1 or p_max_uses > 100000) then
    perform foro_private.fail(400, 'El límite de registros debe ser un número entero mayor a 0.');
  end if;
  if p_expires_at is not null and p_expires_at <= now() then
    perform foro_private.fail(400, 'La fecha de vencimiento debe ser en el futuro.');
  end if;
  if v_code = '' then
    loop
      v_code := foro_private.generate_code();
      exit when not exists (select 1 from public.invite_codes where code = v_code);
    end loop;
  elsif v_code !~ '^[A-Z0-9][A-Z0-9-]{3,31}$' then
    perform foro_private.fail(400, 'El código debe tener de 4 a 32 caracteres: letras, números y guiones.');
  elsif exists (select 1 from public.invite_codes where code = v_code) then
    perform foro_private.fail(409, 'Ese código ya existe. Elige otro.');
  end if;
  insert into public.invite_codes (code, label, max_uses, expires_at, created_by)
  values (v_code, v_label, p_max_uses, p_expires_at, v.id)
  returning * into c;
  return jsonb_build_object('code', foro_private.code_json(c));
end $$;

-- p_patch puede traer: active, label, maxUses (null = sin límite), expiresAt (null = no vence).
create or replace function public.admin_update_code(p_id bigint, p_patch jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  c public.invite_codes;
  v_max integer;
begin
  perform foro_private.admin();
  p_patch := coalesce(p_patch, '{}'::jsonb);
  select * into c from public.invite_codes where id = p_id for update;
  if not found then perform foro_private.fail(404, 'Ese código no existe.'); end if;
  if p_patch ? 'maxUses' and jsonb_typeof(p_patch -> 'maxUses') <> 'null' then
    if coalesce(p_patch ->> 'maxUses', '') !~ '^\d{1,6}$' or (p_patch ->> 'maxUses')::integer not between 1 and 100000 then
      perform foro_private.fail(400, 'El límite de registros debe ser un número entero mayor a 0.');
    end if;
    v_max := (p_patch ->> 'maxUses')::integer;
  end if;
  update public.invite_codes set
    active     = case when p_patch ? 'active' then coalesce((p_patch ->> 'active')::boolean, false) else active end,
    label      = case when p_patch ? 'label' then foro_private.text_field(p_patch ->> 'label', 'La descripción del código', 2, 80) else label end,
    max_uses   = case when p_patch ? 'maxUses' then v_max else max_uses end,
    expires_at = case when p_patch ? 'expiresAt' then (p_patch ->> 'expiresAt')::timestamptz else expires_at end
  where id = c.id
  returning * into c;
  return jsonb_build_object('code', foro_private.code_json(c));
end $$;

create or replace function public.admin_users(p_q text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  needle text := nullif(left(foro_private.clean(p_q), 80), '');
  pattern text;
begin
  perform foro_private.admin();
  if needle is not null then
    pattern := '%' || replace(replace(replace(needle, '\', '\\'), '%', '\%'), '_', '\_') || '%';
  end if;
  return jsonb_build_object('users', coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', u.id, 'name', u.name, 'email', au.email, 'level', u.level, 'school', u.school, 'city', u.city,
      'role', u.role, 'status', u.status, 'accessCode', c.code,
      'posts', (select count(*) from public.posts p where p.author_id = u.id),
      'createdAt', u.created_at) order by u.id desc)
    from public.profiles u
    join auth.users au on au.id = u.auth_id
    left join public.invite_codes c on c.id = u.invite_code_id
    where pattern is null or u.name ilike pattern or au.email ilike pattern or u.school ilike pattern or c.code ilike pattern
  ), '[]'::jsonb));
end $$;

create or replace function public.admin_update_user(p_id bigint, p_status text default null, p_role text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v public.profiles := foro_private.admin();
  u public.profiles;
begin
  select * into u from public.profiles where id = p_id for update;
  if not found then perform foro_private.fail(404, 'Ese usuario no existe.'); end if;
  if u.id = v.id then perform foro_private.fail(400, 'No puedes cambiar tu propia cuenta desde aquí.'); end if;
  if p_status is not null and p_status not in ('active', 'suspended') then perform foro_private.fail(400, 'El estado no es válido.'); end if;
  if p_role is not null and p_role not in ('student', 'admin') then perform foro_private.fail(400, 'El rol no es válido.'); end if;
  update public.profiles set status = coalesce(p_status, status), role = coalesce(p_role, role)
  where id = u.id
  returning * into u;
  if p_status = 'suspended' then perform foro_private.end_sessions(u.auth_id); end if;
  return jsonb_build_object('ok', true, 'status', u.status, 'role', u.role);
end $$;

-- Contraseña temporal para quien la olvidó. El equipo se la entrega en persona o por un canal seguro.
create or replace function public.admin_reset_password(p_id bigint)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v public.profiles := foro_private.admin();
  u public.profiles;
  pw text;
  alphabet constant text := 'abcdefghjkmnpqrstuvwxyz23456789';
begin
  select * into u from public.profiles where id = p_id;
  if not found then perform foro_private.fail(404, 'Ese usuario no existe.'); end if;
  if u.id = v.id then perform foro_private.fail(400, 'Cambia tu propia contraseña desde tu perfil.'); end if;
  pw := foro_private.random_string(4, alphabet) || '-' || foro_private.random_string(4, alphabet) || '-' || foro_private.random_string(4, alphabet);
  update auth.users
  set encrypted_password = extensions.crypt(pw, extensions.gen_salt('bf', 10)), updated_at = now()
  where id = u.auth_id;
  perform foro_private.end_sessions(u.auth_id);
  return jsonb_build_object('password', pw);
end $$;

create or replace function public.admin_reports(p_status text default 'open')
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform foro_private.admin();
  if coalesce(p_status, '') not in ('open', 'resolved', 'dismissed') then perform foro_private.fail(400, 'El estado no es válido.'); end if;
  return jsonb_build_object('reports', coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', r.id,
      'type', case when r.post_id is not null then 'post' else 'comment' end,
      'reason', r.reason, 'status', r.status, 'createdAt', r.created_at,
      'reporter', rep.name,
      'postId', p.id, 'postTitle', p.title,
      'commentId', r.comment_id, 'commentBody', c.body,
      'targetStatus', case when r.post_id is not null then p.status else c.status end,
      'author', jsonb_build_object('id', a.id, 'name', a.name)) order by r.id desc)
    from public.reports r
    left join public.comments c on c.id = r.comment_id
    left join public.posts p on p.id = coalesce(r.post_id, c.post_id)
    left join public.profiles a on a.id = case when r.post_id is not null then p.author_id else c.author_id end
    left join public.profiles rep on rep.id = r.reporter_id
    where r.status = p_status
  ), '[]'::jsonb));
end $$;

-- hide: oculta lo reportado y cierra sus reportes abiertos. dismiss: los descarta.
create or replace function public.admin_resolve_report(p_id bigint, p_action text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v public.profiles := foro_private.admin();
  rep public.reports;
begin
  select * into rep from public.reports where id = p_id;
  if not found then perform foro_private.fail(404, 'Ese reporte no existe.'); end if;
  if coalesce(p_action, '') not in ('hide', 'dismiss') then perform foro_private.fail(400, 'La acción no es válida.'); end if;
  if p_action = 'hide' then
    if rep.post_id is not null then update public.posts set status = 'hidden' where id = rep.post_id;
    else update public.comments set status = 'hidden' where id = rep.comment_id;
    end if;
  end if;
  update public.reports
  set status = case when p_action = 'hide' then 'resolved' else 'dismissed' end, resolved_by = v.id, resolved_at = now()
  where status = 'open'
    and (id = rep.id or (rep.post_id is not null and post_id = rep.post_id) or (rep.comment_id is not null and comment_id = rep.comment_id));
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.admin_set_post_status(p_id bigint, p_status text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  perform foro_private.admin();
  if coalesce(p_status, '') not in ('visible', 'hidden') then perform foro_private.fail(400, 'El estado no es válido.'); end if;
  update public.posts set status = p_status where id = p_id;
  if not found then perform foro_private.fail(404, 'Esa publicación no existe.'); end if;
  return jsonb_build_object('ok', true, 'status', p_status);
end $$;

create or replace function public.admin_set_comment_status(p_id bigint, p_status text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  perform foro_private.admin();
  if coalesce(p_status, '') not in ('visible', 'hidden') then perform foro_private.fail(400, 'El estado no es válido.'); end if;
  update public.comments set status = p_status where id = p_id;
  if not found then perform foro_private.fail(404, 'Ese comentario no existe.'); end if;
  return jsonb_build_object('ok', true, 'status', p_status);
end $$;

-- -------------------------------------------------------------------------------------
-- Permisos de las funciones: solo cuentas con sesión (check_code también sin sesión, para el registro)
-- -------------------------------------------------------------------------------------
revoke all on all functions in schema foro_private from public, anon, authenticated;

do $$
declare f regprocedure;
begin
  for f in
    select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = any (array[
      'is_active_member', 'is_admin', 'me', 'check_code', 'update_me', 'set_avatar', 'feed', 'get_post',
      'create_post', 'delete_post', 'toggle_reaction', 'add_comment', 'delete_comment', 'report', 'user_profile',
      'admin_overview', 'admin_codes', 'admin_create_code', 'admin_update_code', 'admin_users', 'admin_update_user',
      'admin_reset_password', 'admin_reports', 'admin_resolve_report', 'admin_set_post_status', 'admin_set_comment_status'])
  loop
    execute format('revoke all on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
grant execute on function public.check_code(text) to anon;

-- -------------------------------------------------------------------------------------
-- Fotos: depósito privado. Cada quien sube a su carpeta (fotos/<id de su cuenta>/…);
-- las ven solo cuentas activas con sesión; las borra su dueño o el equipo.
-- -------------------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "foro jat: ver fotos" on storage.objects;
create policy "foro jat: ver fotos" on storage.objects
  for select to authenticated
  using (bucket_id = 'fotos' and (select public.is_active_member()));

drop policy if exists "foro jat: subir fotos propias" on storage.objects;
create policy "foro jat: subir fotos propias" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'fotos'
    and (select public.is_active_member())
    and (storage.foldername(name))[1] = (select auth.uid()::text));

drop policy if exists "foro jat: borrar fotos" on storage.objects;
create policy "foro jat: borrar fotos" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'fotos'
    and ((storage.foldername(name))[1] = (select auth.uid()::text) or (select public.is_admin())));

-- -------------------------------------------------------------------------------------
-- Primera cuenta del equipo: un código de un solo uso. Regístrate con él en el foro;
-- después crea los códigos para estudiantes desde Panel → Códigos.
-- -------------------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from public.profiles where role = 'admin')
     and not exists (select 1 from public.invite_codes c where c.role = 'admin' and foro_private.code_problem(c) is null) then
    insert into public.invite_codes (code, label, role, max_uses, expires_at)
    values (foro_private.generate_code(), 'Equipo Jóvenes Atiempo (primera cuenta)', 'admin', 1, now() + interval '30 days');
  end if;
end $$;

select case
  when exists (select 1 from public.profiles where role = 'admin')
    then 'Listo. El foro ya tiene cuenta del equipo: entra y administra los códigos desde el Panel.'
  else 'Listo. Crea la cuenta del equipo en el foro → "Crear cuenta" con este código (un solo uso, vence en 30 días): '
       || (select code from public.invite_codes c where c.role = 'admin' and foro_private.code_problem(c) is null order by id desc limit 1)
end as "Foro Jóvenes Atiempo";
