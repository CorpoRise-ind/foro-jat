// Reglas del foro en la base de datos (supabase/schema.sql), probadas en un Postgres local
// con lo mínimo de Supabase: registro con código, permisos, moderación y el depósito de fotos.
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import pg from 'pg';
import { SCHEMA_SQL, createForumDb, startPostgres } from '../support/pg.js';

let server;
let db;

before(async () => {
  server = await startPostgres();
  db = new pg.Client({ connectionString: await createForumDb(server.url) });
  await db.connect();
});
after(async () => {
  await db?.end();
  await server?.stop();
});

/** Ejecuta una consulta como la API de Supabase: rol authenticated (o anon) y el id de la cuenta en el JWT. */
async function as(authId, sql, params = []) {
  await db.query('begin');
  try {
    if (authId) {
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: authId, role: 'authenticated' })]);
      await db.query('set local role authenticated');
    } else {
      await db.query('set local role anon');
    }
    const r = await db.query(sql, params);
    await db.query('commit');
    return r;
  } catch (err) {
    await db.query('rollback');
    throw err;
  }
}

async function rpc(authId, fn, args = {}) {
  const keys = Object.keys(args);
  const call = keys.map((k, i) => `${k} => $${i + 1}`).join(', ');
  const values = keys.map((k) => (args[k] !== null && typeof args[k] === 'object' ? JSON.stringify(args[k]) : args[k]));
  const { rows } = await as(authId, `select public.${fn}(${call}) as r`, values);
  return rows[0].r;
}

/** El error que vería la página: código JT4xx y mensaje. */
async function rejects(promise, code, message) {
  await assert.rejects(promise, (err) => {
    assert.equal(err.code, code, `código ${err.code}: ${err.message}`);
    if (message) assert.match(err.message, message);
    return true;
  });
}

/** Lo que hace Supabase Auth al registrarse: inserta en auth.users con los datos del formulario. */
async function signUp(email, meta) {
  const { rows } = await db.query(
    "insert into auth.users (email, encrypted_password, raw_user_meta_data) values ($1, extensions.crypt('clave-segura', extensions.gen_salt('bf', 4)), $2) returning id",
    [email, JSON.stringify(meta)],
  );
  return rows[0].id;
}
const student = (code, extra = {}) => ({ name: 'Ana Pérez', level: 'prepa', school: 'Prepa 1', city: 'Monterrey', code, accept_rules: true, ...extra });

const ids = {};
const img = (folder, n = 1) =>
  Array.from({ length: n }, (_, i) => ({ url: `${folder}/aaaaaaaa-000${i}.webp`, small: `${folder}/bbbbbbbb-000${i}.webp`, width: 1200, height: 800 }));

describe('registro con código de invitación', () => {
  test('el esquema deja un código de un solo uso para la primera cuenta del equipo', async () => {
    const { rows } = await db.query("select code, max_uses, uses from public.invite_codes where role = 'admin'");
    assert.equal(rows.length, 1);
    assert.match(rows[0].code, /^JAT-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
    ids.adminCode = rows[0].code;
  });

  test('sin código válido no se crea la cuenta', async () => {
    await rejects(signUp('nadie@jat.test', student('NO-EXISTE')), 'JT400', /no es válido/);
    await rejects(signUp('nadie@jat.test', { ...student(ids.adminCode), accept_rules: false }), 'JT400', /normas/);
    const { rows } = await db.query('select count(*)::int as n from auth.users');
    assert.equal(rows[0].n, 0, 'el error deshace también la cuenta de auth');
  });

  test('check_code funciona sin sesión y normaliza lo que se escribe', async () => {
    const r = await rpc(null, 'check_code', { p_code: ` ${ids.adminCode.toLowerCase()} ` });
    assert.equal(r.ok, true);
    assert.equal(r.code, ids.adminCode);
    await rejects(rpc(null, 'check_code', { p_code: 'XXXX' }), 'JT400', /no es válido/);
  });

  test('la primera cuenta del equipo queda como admin y el código se agota', async () => {
    ids.adminAuth = await signUp('equipo@jat.test', student(ids.adminCode, { level: 'universidad', name: 'Equipo JAT', school: 'Jóvenes Atiempo' }));
    const { user } = await rpc(ids.adminAuth, 'me');
    assert.equal(user.role, 'admin');
    assert.equal(user.level, 'equipo');
    assert.equal(user.email, 'equipo@jat.test');
    ids.admin = user.id;
    await rejects(signUp('otra@jat.test', student(ids.adminCode)), 'JT400', /límite de registros/);
  });

  test('el equipo crea códigos y las estudiantes se registran con ellos', async () => {
    const { code } = await rpc(ids.adminAuth, 'admin_create_code', { p_label: 'Prepa 1 · 2027', p_code: 'prepa uno', p_max_uses: 2 });
    assert.equal(code.code, 'PREPA-UNO');
    assert.equal(code.usable, true);
    await rejects(rpc(ids.adminAuth, 'admin_create_code', { p_label: 'Repetido', p_code: 'PREPA-UNO' }), 'JT409', /ya existe/);
    await rejects(rpc(ids.adminAuth, 'admin_create_code', { p_label: 'Malo', p_code: 'ñ!' }), 'JT400', /4 a 32/);
    await rejects(rpc(ids.adminAuth, 'admin_create_code', { p_label: 'Viejo', p_expires_at: '2020-01-01T00:00:00Z' }), 'JT400', /futuro/);
    const auto = await rpc(ids.adminAuth, 'admin_create_code', { p_label: 'Universidad' });
    assert.match(auto.code.code, /^JAT-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
    ids.uniCode = auto.code.code;

    ids.anaAuth = await signUp('ana@jat.test', student('prepa-uno'));
    ids.beaAuth = await signUp('bea@jat.test', student('PREPA-UNO', { name: 'Beatriz Ruiz', level: 'universidad', school: 'UANL' }));
    await rejects(signUp('cora@jat.test', student('PREPA-UNO')), 'JT400', /límite de registros/);
    ids.coraAuth = await signUp('cora@jat.test', student(ids.uniCode, { name: 'Cora Díaz' }));
    ids.ana = (await rpc(ids.anaAuth, 'me')).user.id;
    ids.bea = (await rpc(ids.beaAuth, 'me')).user.id;
    ids.cora = (await rpc(ids.coraAuth, 'me')).user.id;
    const { user } = await rpc(ids.anaAuth, 'me');
    assert.equal(user.role, 'student');
    assert.equal(user.status, 'active');
  });

  test('un código desactivado ya no sirve', async () => {
    const { codes } = await rpc(ids.adminAuth, 'admin_codes');
    const uni = codes.find((c) => c.code === ids.uniCode);
    const { code } = await rpc(ids.adminAuth, 'admin_update_code', { p_id: uni.id, p_patch: { active: false } });
    assert.equal(code.usable, false);
    await rejects(rpc(null, 'check_code', { p_code: ids.uniCode }), 'JT400', /no es válido/);
    await rpc(ids.adminAuth, 'admin_update_code', { p_id: uni.id, p_patch: { active: true, maxUses: null, label: 'Universidad 2027' } });
  });
});

describe('acceso cerrado', () => {
  test('nadie lee las tablas directamente, ni con sesión', async () => {
    for (const table of ['profiles', 'posts', 'comments', 'invite_codes', 'reports', 'reactions']) {
      await rejects(as(ids.anaAuth, `select * from public.${table}`), '42501');
      await rejects(as(null, `select * from public.${table}`), '42501');
    }
  });

  test('sin sesión no se puede usar el foro', async () => {
    await rejects(rpc(null, 'feed'), '42501');
    await rejects(as(null, 'select foro_private.viewer()'), '42501');
  });

  test('una estudiante no entra al panel del equipo', async () => {
    for (const fn of ['admin_overview', 'admin_codes', 'admin_users', 'admin_reports']) {
      await rejects(rpc(ids.anaAuth, fn), 'JT403', /solo para el equipo/);
    }
  });
});

describe('publicaciones, comentarios y reacciones', () => {
  test('publica con fotos de su propia carpeta y valida los campos', async () => {
    const base = { p_category: 'voluntariado', p_title: 'Limpieza del río', p_body: 'Juntamos 40 bolsas de basura este sábado.', p_community: 'Santa Catarina', p_link: 'https://jat.test/rio' };
    await rejects(rpc(ids.anaAuth, 'create_post', { ...base, p_images: img(ids.beaAuth) }), 'JT400', /imágenes no son válidas/);
    await rejects(rpc(ids.anaAuth, 'create_post', { ...base, p_images: img(ids.anaAuth, 5) }), 'JT400', /hasta 4/);
    await rejects(rpc(ids.anaAuth, 'create_post', { ...base, p_title: 'Ay' }), 'JT400', /título debe tener al menos 4/);
    await rejects(rpc(ids.anaAuth, 'create_post', { ...base, p_category: 'otra' }), 'JT400', /categoría/);
    await rejects(rpc(ids.anaAuth, 'create_post', { ...base, p_link: 'javascript:alert(1)' }), 'JT400', /enlace/);
    const { post } = await rpc(ids.anaAuth, 'create_post', { ...base, p_images: img(ids.anaAuth, 2) });
    assert.equal(post.author.name, 'Ana Pérez');
    assert.equal(post.images.length, 2);
    assert.equal(post.images[0].url, `${ids.anaAuth}/aaaaaaaa-0000.webp`);
    assert.equal(post.canDelete, true);
    ids.post = post.id;
  });

  test('el feed muestra, filtra, busca y pagina', async () => {
    for (let i = 0; i < 13; i += 1) {
      await rpc(ids.beaAuth, 'create_post', { p_category: 'proyecto', p_title: `Proyecto número ${i}`, p_body: 'Una descripción suficientemente larga.' });
    }
    const first = await rpc(ids.anaAuth, 'feed');
    assert.equal(first.posts.length, 12);
    assert.ok(first.nextCursor);
    assert.deepEqual(first.counts, { proyecto: 13, emprendimiento: 0, voluntariado: 1, vacante: 0, social: 0 });
    const second = await rpc(ids.anaAuth, 'feed', { p_before: first.nextCursor });
    assert.equal(second.posts.length, 2);
    assert.equal(second.nextCursor, null);
    assert.equal(second.counts, undefined);
    const vol = await rpc(ids.anaAuth, 'feed', { p_category: 'voluntariado' });
    assert.deepEqual(vol.posts.map((p) => p.id), [ids.post]);
    const byPlace = await rpc(ids.beaAuth, 'feed', { p_q: 'santa cat' });
    assert.deepEqual(byPlace.posts.map((p) => p.id), [ids.post]);
    const bySchool = await rpc(ids.beaAuth, 'feed', { p_q: 'UANL' });
    assert.equal(bySchool.posts.length, 12);
    const literal = await rpc(ids.beaAuth, 'feed', { p_q: '100%_' });
    assert.equal(literal.posts.length, 0, 'los comodines de LIKE se buscan como texto');
  });

  test('reacciona, comenta y borra su comentario', async () => {
    const on = await rpc(ids.beaAuth, 'toggle_reaction', { p_post_id: ids.post });
    assert.deepEqual(on, { reacted: true, reactions: 1 });
    const { comment } = await rpc(ids.beaAuth, 'add_comment', { p_post_id: ids.post, p_body: '  ¡Qué buen trabajo!  ' });
    assert.equal(comment.body, '¡Qué buen trabajo!');
    assert.equal(comment.author.name, 'Beatriz Ruiz');
    await rejects(rpc(ids.beaAuth, 'add_comment', { p_post_id: ids.post, p_body: '   ' }), 'JT400', /obligatorio/);
    const { post, comments } = await rpc(ids.anaAuth, 'get_post', { p_id: ids.post });
    assert.equal(post.reactions, 1);
    assert.equal(post.reacted, false);
    assert.equal(post.comments, 1);
    assert.equal(comments[0].canDelete, false);
    await rejects(rpc(ids.coraAuth, 'delete_comment', { p_id: comment.id }), 'JT403');
    const off = await rpc(ids.beaAuth, 'toggle_reaction', { p_post_id: ids.post });
    assert.deepEqual(off, { reacted: false, reactions: 0 });
    ids.comment = comment.id;
  });

  test('perfil público con sus publicaciones y estadísticas', async () => {
    await rpc(ids.coraAuth, 'toggle_reaction', { p_post_id: ids.post });
    const prof = await rpc(ids.beaAuth, 'user_profile', { p_id: ids.ana });
    assert.equal(prof.user.name, 'Ana Pérez');
    assert.equal(prof.user.suspended, false);
    assert.equal(prof.user.email, undefined, 'el correo no es público');
    assert.deepEqual(prof.stats, { posts: 1, reactions: 1 });
    assert.equal(prof.posts.length, 1);
    await rejects(rpc(ids.beaAuth, 'user_profile', { p_id: 999999 }), 'JT404');
  });

  test('edita su perfil y su foto, solo desde su carpeta', async () => {
    const { user } = await rpc(ids.anaAuth, 'update_me', { p_patch: { bio: 'Me gusta el voluntariado.', city: '' } });
    assert.equal(user.bio, 'Me gusta el voluntariado.');
    assert.equal(user.city, '');
    await rejects(rpc(ids.anaAuth, 'update_me', { p_patch: { level: 'equipo' } }), 'JT400', /nivel/);
    await rejects(rpc(ids.anaAuth, 'update_me', { p_patch: { name: 'A' } }), 'JT400', /nombre/);
    await rejects(rpc(ids.anaAuth, 'set_avatar', { p_path: `${ids.beaAuth}/cccccccc-1111.webp` }), 'JT400');
    const first = await rpc(ids.anaAuth, 'set_avatar', { p_path: `${ids.anaAuth}/cccccccc-1111.webp` });
    assert.equal(first.old, null);
    const second = await rpc(ids.anaAuth, 'set_avatar', { p_path: `${ids.anaAuth}/dddddddd-2222.webp` });
    assert.equal(second.old, `${ids.anaAuth}/cccccccc-1111.webp`);
    assert.equal(second.user.avatar, `${ids.anaAuth}/dddddddd-2222.webp`);
  });
});

describe('moderación', () => {
  test('reporta una vez y el equipo oculta la publicación', async () => {
    await rejects(rpc(ids.beaAuth, 'report', { p_reason: 'x' }), 'JT400', /motivo/);
    await rejects(rpc(ids.beaAuth, 'report', { p_reason: 'Spam' }), 'JT400', /Indica qué/);
    await rpc(ids.beaAuth, 'report', { p_reason: 'Tiene datos personales', p_post_id: ids.post });
    await rejects(rpc(ids.beaAuth, 'report', { p_reason: 'Otra vez', p_post_id: ids.post }), 'JT409', /Ya reportaste/);
    await rpc(ids.coraAuth, 'report', { p_reason: 'Lenguaje ofensivo', p_comment_id: ids.comment });
    assert.equal((await rpc(ids.adminAuth, 'admin_overview')).openReports, 2);

    const { reports } = await rpc(ids.adminAuth, 'admin_reports');
    const onPost = reports.find((r) => r.type === 'post');
    assert.equal(onPost.postTitle, 'Limpieza del río');
    assert.equal(onPost.author.name, 'Ana Pérez');
    assert.equal(onPost.reporter, 'Beatriz Ruiz');
    const onComment = reports.find((r) => r.type === 'comment');
    assert.equal(onComment.commentBody, '¡Qué buen trabajo!');
    assert.equal(onComment.postId, ids.post);

    await rpc(ids.adminAuth, 'admin_resolve_report', { p_id: onPost.id, p_action: 'hide' });
    await rpc(ids.adminAuth, 'admin_resolve_report', { p_id: onComment.id, p_action: 'dismiss' });
    assert.equal((await rpc(ids.adminAuth, 'admin_reports')).reports.length, 0);
    assert.equal((await rpc(ids.adminAuth, 'admin_reports', { p_status: 'resolved' })).reports[0].targetStatus, 'hidden');
  });

  test('lo oculto solo lo ven su autora y el equipo', async () => {
    const feed = await rpc(ids.beaAuth, 'feed', { p_category: 'voluntariado' });
    assert.equal(feed.posts.length, 0);
    await rejects(rpc(ids.beaAuth, 'get_post', { p_id: ids.post }), 'JT404', /no existe/);
    assert.equal((await rpc(ids.anaAuth, 'get_post', { p_id: ids.post })).post.status, 'hidden');
    assert.equal((await rpc(ids.adminAuth, 'get_post', { p_id: ids.post })).post.status, 'hidden');
    await rejects(rpc(ids.anaAuth, 'add_comment', { p_post_id: ids.post, p_body: 'Hola' }), 'JT400', /oculta/);
    assert.equal((await rpc(ids.anaAuth, 'user_profile', { p_id: ids.ana })).posts.length, 1, 'en su perfil la sigue viendo');
    assert.equal((await rpc(ids.beaAuth, 'user_profile', { p_id: ids.ana })).posts.length, 0);
    await rpc(ids.adminAuth, 'admin_set_post_status', { p_id: ids.post, p_status: 'visible' });
    assert.equal((await rpc(ids.beaAuth, 'feed', { p_category: 'voluntariado' })).posts.length, 1);
  });

  test('una cuenta suspendida pierde el acceso y desaparece del feed', async () => {
    await rejects(rpc(ids.adminAuth, 'admin_update_user', { p_id: ids.admin, p_status: 'suspended' }), 'JT400', /propia cuenta/);
    await db.query('insert into auth.sessions (user_id) values ($1)', [ids.beaAuth]);
    const r = await rpc(ids.adminAuth, 'admin_update_user', { p_id: ids.bea, p_status: 'suspended' });
    assert.deepEqual(r, { ok: true, status: 'suspended', role: 'student' });
    assert.equal((await db.query('select count(*)::int as n from auth.sessions where user_id = $1', [ids.beaAuth])).rows[0].n, 0);
    await rejects(rpc(ids.beaAuth, 'feed'), 'JT401', /suspendida/);
    assert.equal((await rpc(ids.beaAuth, 'me')).user.status, 'suspended');
    const feed = await rpc(ids.anaAuth, 'feed', { p_category: 'proyecto' });
    assert.equal(feed.posts.length, 0);
    await rejects(rpc(ids.anaAuth, 'user_profile', { p_id: ids.bea }), 'JT404');
    assert.equal((await rpc(ids.adminAuth, 'user_profile', { p_id: ids.bea })).user.suspended, true);
    const { users } = await rpc(ids.adminAuth, 'admin_users', { p_q: 'bea@' });
    assert.equal(users.length, 1);
    assert.equal(users[0].accessCode, 'PREPA-UNO');
    assert.equal(users[0].posts, 13);
    await rpc(ids.adminAuth, 'admin_update_user', { p_id: ids.bea, p_status: 'active' });
  });

  test('el equipo hace admin a alguien y restablece contraseñas', async () => {
    await rpc(ids.adminAuth, 'admin_update_user', { p_id: ids.cora, p_role: 'admin' });
    assert.equal((await rpc(ids.coraAuth, 'admin_overview')).users, 4);
    await rpc(ids.adminAuth, 'admin_update_user', { p_id: ids.cora, p_role: 'student' });
    await db.query('insert into auth.sessions (user_id) values ($1), ($1)', [ids.anaAuth]);
    const { password } = await rpc(ids.adminAuth, 'admin_reset_password', { p_id: ids.ana });
    const open = await db.query('select count(*)::int as n from auth.sessions where user_id = $1', [ids.anaAuth]);
    assert.equal(open.rows[0].n, 0, 'se cierran sus sesiones abiertas');
    assert.match(password, /^[a-z2-9]{4}-[a-z2-9]{4}-[a-z2-9]{4}$/);
    const { rows } = await db.query('select encrypted_password = extensions.crypt($1, encrypted_password) as ok from auth.users where id = $2', [password, ids.anaAuth]);
    assert.equal(rows[0].ok, true, 'la contraseña nueva funciona para entrar');
    await rejects(rpc(ids.adminAuth, 'admin_reset_password', { p_id: ids.admin }), 'JT400', /tu perfil/);
  });

  test('borrar una publicación devuelve sus fotos para quitarlas del depósito', async () => {
    await rejects(rpc(ids.coraAuth, 'delete_post', { p_id: ids.post }), 'JT403');
    const r = await rpc(ids.anaAuth, 'delete_post', { p_id: ids.post });
    assert.equal(r.ok, true);
    assert.equal(r.files.length, 4);
    await rejects(rpc(ids.anaAuth, 'get_post', { p_id: ids.post }), 'JT404');
  });
});

describe('depósito de fotos', () => {
  const put = (authId, name) =>
    as(authId, "insert into storage.objects (bucket_id, name, owner_id) values ('fotos', $1, $2)", [name, authId]);
  const visible = async (authId, name) => (await as(authId, "select 1 from storage.objects where bucket_id = 'fotos' and name = $1", [name])).rowCount === 1;

  test('el depósito es privado y solo acepta imágenes', async () => {
    const { rows } = await db.query("select public, file_size_limit, allowed_mime_types from storage.buckets where id = 'fotos'");
    assert.equal(rows[0].public, false);
    assert.equal(Number(rows[0].file_size_limit), 5 * 1024 * 1024);
    assert.deepEqual(rows[0].allowed_mime_types, ['image/webp', 'image/jpeg', 'image/png']);
  });

  test('cada quien sube solo a su carpeta y lo ven las cuentas activas', async () => {
    const mine = `${ids.anaAuth}/eeeeeeee-0001.webp`;
    await put(ids.anaAuth, mine);
    await rejects(put(ids.anaAuth, `${ids.beaAuth}/ffffffff-0001.webp`), '42501');
    await rejects(put(null, `${ids.anaAuth}/ffffffff-0002.webp`), '42501');
    assert.equal(await visible(ids.beaAuth, mine), true);
    assert.equal(await visible(null, mine), false, 'sin sesión no se ve');
    await rpc(ids.adminAuth, 'admin_update_user', { p_id: ids.bea, p_status: 'suspended' });
    assert.equal(await visible(ids.beaAuth, mine), false, 'con la cuenta suspendida tampoco');
    await rpc(ids.adminAuth, 'admin_update_user', { p_id: ids.bea, p_status: 'active' });
  });

  test('borra su dueña o el equipo, nadie más', async () => {
    const name = `${ids.anaAuth}/eeeeeeee-0001.webp`;
    const del = (authId) => as(authId, "delete from storage.objects where bucket_id = 'fotos' and name = $1", [name]);
    assert.equal((await del(ids.coraAuth)).rowCount, 0);
    assert.equal((await del(ids.adminAuth)).rowCount, 1);
  });
});

test('el esquema se puede volver a correr sin perder datos', async () => {
  const before_ = (await db.query('select count(*)::int as n from public.posts')).rows[0].n;
  const results = await db.query(SCHEMA_SQL);
  assert.match(Object.values(results.at(-1).rows[0])[0], /ya tiene cuenta del equipo/);
  assert.equal((await db.query('select count(*)::int as n from public.posts')).rows[0].n, before_);
  const { rows } = await db.query("select count(*)::int as n from public.invite_codes where role = 'admin'");
  assert.equal(rows[0].n, 1, 'no crea otro código de equipo si ya hay admin');
});
