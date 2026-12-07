// Conexión con Supabase. Las vistas llaman a api('/ruta', { method, body, form }) y reciben
// siempre las mismas respuestas; aquí cada ruta se traduce a Supabase:
//   · cuentas y sesión → Supabase Auth (correo y contraseña);
//   · datos y reglas del foro → funciones de la base de datos (supabase/schema.sql), vía RPC;
//   · fotos → depósito privado "fotos" de Supabase Storage, con enlaces firmados temporales.
import { createClient } from '@supabase/supabase-js';
import { decodeImage, encodeImage } from './images.js';
import { HttpError, badRequest, email as emailField, intId, notFound, oneOf, text, url } from './validate.js';

/* global __JAT_CONFIG__ */
const CONFIG = __JAT_CONFIG__; // lo pone scripts/build.js desde foro.config.json
const BUCKET = 'fotos';
const CATEGORIES = ['proyecto', 'emprendimiento', 'voluntariado', 'vacante', 'social'];
const LEVELS = ['prepa', 'universidad'];
const MAX_IMAGES = 4;
const OFFLINE = 'No hay conexión. Revisa tu internet e inténtalo de nuevo.';
const GENERIC = 'Algo salió mal. Inténtalo de nuevo.';
const SUSPENDED = 'Tu cuenta está suspendida. Escribe al equipo de Jóvenes Atiempo si crees que es un error.';
const TOO_MANY = 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.';

export const supabase = createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'foro-jat-sesion' },
});

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => (onUnauthorized = fn);

// ---------- Errores de Supabase → mensajes para la persona ----------
function rpcError(error, status) {
  const own = /^JT(\d{3})$/.exec(error?.code || '');
  if (own) return new ApiError(Number(own[1]), error.message);
  if (!status) return new ApiError(0, OFFLINE);
  if (status === 401 || error?.code === '42501' || /^PGRST30/.test(error?.code || '')) {
    return new ApiError(401, 'Inicia sesión para continuar.');
  }
  if (status === 429) return new ApiError(429, TOO_MANY);
  console.error('Supabase:', error);
  return new ApiError(500, GENERIC);
}

function authError(error, fallback) {
  const status = error?.status ?? 0;
  if (!status) return new ApiError(0, OFFLINE);
  if (status === 429 || /rate_limit/.test(error.code || '')) return new ApiError(429, TOO_MANY);
  return fallback(error);
}

async function rpc(fn, args = {}) {
  const { data, error, status } = await supabase.rpc(fn, args);
  if (error) throw rpcError(error, status);
  return data;
}

async function session() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

async function requireUid() {
  const s = await session();
  if (!s) throw new ApiError(401, 'Inicia sesión para continuar.');
  return s.user.id;
}

// ---------- Fotos ----------
const signed = new Map(); // ruta → { url, until }
const SIGN_SECONDS = 24 * 3600;

async function sign(paths) {
  const now = Date.now();
  const missing = [...new Set(paths)].filter((p) => !((signed.get(p)?.until ?? 0) > now + 10 * 60e3));
  for (let i = 0; i < missing.length; i += 200) {
    const { data, error } = await supabase.storage.from(BUCKET).createSignedUrls(missing.slice(i, i + 200), SIGN_SECONDS);
    if (error) continue; // sin enlace la foto no se muestra, pero el resto de la página sí
    for (const d of data) if (d.signedUrl && !d.error) signed.set(d.path, { url: d.signedUrl, until: now + SIGN_SECONDS * 1000 });
  }
}

const isPath = (v) => typeof v === 'string' && v !== '' && !/^(https?:|data:|blob:)/.test(v);

/** Cambia las rutas del depósito (avatar, url, small) por enlaces firmados que el navegador puede abrir. */
async function withPhotos(data) {
  const paths = [];
  const visit = (node, fn) => {
    if (Array.isArray(node)) return node.forEach((n) => visit(n, fn));
    if (!node || typeof node !== 'object') return;
    for (const [k, v] of Object.entries(node)) {
      if (k === 'avatar' && isPath(v)) fn(node, k);
      else if (k === 'images' && Array.isArray(v)) v.forEach((img) => ['url', 'small'].forEach((f) => isPath(img?.[f]) && fn(img, f)));
      else visit(v, fn);
    }
  };
  visit(data, (obj, k) => paths.push(obj[k]));
  if (!paths.length) return data;
  await sign(paths);
  visit(data, (obj, k) => (obj[k] = signed.get(obj[k])?.url ?? null));
  // Una publicación sin enlace para alguna foto la muestra sin esa foto.
  const dropBroken = (node) => {
    if (Array.isArray(node)) return node.forEach(dropBroken);
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node.images)) node.images = node.images.filter((img) => img.url && img.small);
    Object.values(node).forEach(dropBroken);
  };
  dropBroken(data);
  return data;
}

async function upload(blob, uid) {
  const ext = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg';
  const path = `${uid}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, await blob.arrayBuffer(), { contentType: blob.type, cacheControl: '31536000', upsert: false });
  if (error) {
    const code = Number(error.statusCode || error.status || 0);
    if (!code && /fetch|network/i.test(error.message || '')) throw new ApiError(0, OFFLINE);
    if (code === 413) throw badRequest('La imagen es demasiado grande. Prueba con otra.');
    if (code === 401 || code === 403) throw new ApiError(401, 'Inicia sesión para continuar.');
    console.error('Supabase Storage:', error);
    throw new ApiError(500, 'No pudimos subir la imagen. Inténtalo de nuevo.');
  }
  return path;
}

async function removeFiles(paths) {
  const list = (paths || []).filter(isPath);
  if (!list.length) return;
  const { error } = await supabase.storage.from(BUCKET).remove(list);
  if (error) console.warn('No se pudieron borrar algunas fotos:', error.message);
  list.forEach((p) => signed.delete(p));
}

// ---------- Validaciones locales (la base de datos las repite) ----------
function password(value, field = 'La contraseña') {
  const v = typeof value === 'string' ? value : '';
  if (v.length < 8) throw badRequest(`${field} debe tener al menos 8 caracteres.`);
  if (v.length > 72) throw badRequest(`${field} es demasiado larga.`);
  return v;
}
function optionalPositiveInt(value, field) {
  if (value === undefined || value === null || value === '') return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1 || n > 100000) throw badRequest(`${field} debe ser un número entero mayor a 0.`);
  return n;
}
function optionalDate(value) {
  if (value === undefined || value === null || value === '') return null;
  // Una fecha sola vence al final de ese día, hora del centro de México.
  const d = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T23:59:59-06:00`) : new Date(value);
  if (Number.isNaN(d.getTime())) throw badRequest('La fecha de vencimiento no es válida.');
  return d.toISOString();
}
const formText = (form, name) => {
  const v = form?.get(name);
  return typeof v === 'string' ? v : undefined;
};

// ---------- Rutas ----------
const routes = [];
const on = (method, pattern, handler) => routes.push({ method, re: new RegExp(`^${pattern}$`), handler });

on('GET', '/me', async () => {
  if (!(await session())) return { user: null };
  const { user } = await rpc('me');
  if (!user || user.status !== 'active') {
    await supabase.auth.signOut({ scope: 'local' });
    return { user: null };
  }
  return withPhotos({ user });
});

on('POST', '/auth/check-code', ({ body }) => rpc('check_code', { p_code: String(body?.code ?? '') }));

on('POST', '/auth/register', async ({ body: b = {} }) => {
  const data = {
    name: text(b.name, { field: 'Tu nombre', min: 2, max: 80 }),
    email: emailField(b.email),
    password: password(b.password),
    level: oneOf(b.level, LEVELS, 'El nivel de estudios'),
    school: text(b.school, { field: 'Tu escuela', min: 2, max: 120 }),
    city: text(b.city, { field: 'Tu ciudad', max: 80, required: false }),
  };
  if (b.acceptRules !== true) throw badRequest('Debes aceptar las normas de la comunidad.');
  const code = String(b.code ?? '');
  await rpc('check_code', { p_code: code });
  const { data: res, error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      data: { name: data.name, level: data.level, school: data.school, city: data.city, code, accept_rules: true },
      emailRedirectTo: location.href.split('#')[0],
    },
  });
  if (error) {
    if (error.status >= 500) {
      // La base de datos rechazó el registro: casi siempre es el código (se agotó o venció hace un momento).
      await rpc('check_code', { p_code: code });
      throw new ApiError(500, 'No pudimos crear tu cuenta. Revisa tus datos e inténtalo de nuevo.');
    }
    throw authError(error, (e) => {
      if (e.code === 'user_already_exists' || e.code === 'email_exists') return new HttpError(409, 'Ya existe una cuenta con ese correo. Inicia sesión.');
      if (e.code === 'weak_password') return badRequest('Esa contraseña es muy fácil de adivinar. Usa una más larga o combina letras y números.');
      if (e.code === 'email_address_invalid') return badRequest('Escribe un correo válido.');
      if (e.code === 'signup_disabled') return new HttpError(403, 'El registro está cerrado por ahora. Escribe al equipo de Jóvenes Atiempo.');
      console.error('Supabase Auth:', e);
      return new ApiError(500, 'No pudimos crear tu cuenta. Revisa tus datos e inténtalo de nuevo.');
    });
  }
  if (!res.session) {
    // El proyecto pide confirmar el correo: la cuenta queda lista al abrir el enlace.
    if (res.user && Array.isArray(res.user.identities) && res.user.identities.length === 0) {
      throw new HttpError(409, 'Ya existe una cuenta con ese correo. Inicia sesión.');
    }
    return { user: null, confirmEmail: true };
  }
  return withPhotos(await rpc('me'));
});

on('POST', '/auth/login', async ({ body: b = {} }) => {
  const mail = typeof b.email === 'string' ? b.email.trim().toLowerCase() : '';
  const pass = String(b.password ?? '');
  if (!mail || !pass) throw new HttpError(401, 'Correo o contraseña incorrectos.');
  const { error } = await supabase.auth.signInWithPassword({ email: mail, password: pass });
  if (error) {
    throw authError(error, (e) =>
      e.code === 'email_not_confirmed'
        ? new HttpError(403, 'Confirma tu correo: abre el enlace que te enviamos al registrarte.')
        : new HttpError(401, 'Correo o contraseña incorrectos.'),
    );
  }
  const { user } = await rpc('me');
  if (!user || user.status !== 'active') {
    await supabase.auth.signOut({ scope: 'local' });
    throw new HttpError(403, user ? SUSPENDED : 'Esta cuenta no tiene perfil en el foro. Escribe al equipo de Jóvenes Atiempo.');
  }
  return withPhotos({ user });
});

on('POST', '/auth/logout', async () => {
  await supabase.auth.signOut({ scope: 'local' });
  signed.clear();
  return { ok: true };
});

on('PATCH', '/me', async ({ body: b = {} }) => {
  const patch = {};
  if (b.name !== undefined) patch.name = text(b.name, { field: 'Tu nombre', min: 2, max: 80 });
  if (b.level !== undefined) patch.level = oneOf(b.level, [...LEVELS, 'equipo'], 'El nivel de estudios');
  if (b.school !== undefined) patch.school = text(b.school, { field: 'Tu escuela', min: 2, max: 120 });
  if (b.city !== undefined) patch.city = text(b.city, { field: 'Tu ciudad', max: 80, required: false });
  if (b.bio !== undefined) patch.bio = text(b.bio, { field: 'Tu descripción', max: 400, required: false });
  return withPhotos(await rpc('update_me', { p_patch: patch }));
});

on('POST', '/me/avatar', async ({ form }) => {
  const file = form?.get('avatar');
  if (!(file instanceof Blob) || !file.size) throw badRequest('Elige una imagen para tu foto de perfil.');
  const uid = await requireUid();
  const { blob } = await encodeImage(await decodeImage(file), { cover: 320 });
  const path = await upload(blob, uid);
  let res;
  try {
    res = await rpc('set_avatar', { p_path: path });
  } catch (err) {
    await removeFiles([path]);
    throw err;
  }
  await removeFiles([res.old]);
  return withPhotos({ user: res.user });
});

on('POST', '/me/password', async ({ body: b = {} }) => {
  const next = password(b.next, 'La nueva contraseña');
  const s = await session();
  if (!s) throw new ApiError(401, 'Inicia sesión para continuar.');
  // Se confirma la contraseña actual entrando de nuevo con ella.
  const check = await supabase.auth.signInWithPassword({ email: s.user.email, password: String(b.current ?? '') });
  if (check.error) throw authError(check.error, () => badRequest('Tu contraseña actual no es correcta.'));
  const { error } = await supabase.auth.updateUser({ password: next });
  if (error) {
    throw authError(error, (e) =>
      e.code === 'same_password'
        ? badRequest('La nueva contraseña debe ser distinta de la actual.')
        : e.code === 'weak_password'
          ? badRequest('Esa contraseña es muy fácil de adivinar. Usa una más larga o combina letras y números.')
          : new ApiError(500, GENERIC),
    );
  }
  // Como dice la pantalla: la sesión se cierra en los otros dispositivos.
  await supabase.auth.signOut({ scope: 'others' }).catch(() => {});
  return { ok: true };
});

on('GET', '/posts', async ({ query }) => {
  const category = query.get('category') ? oneOf(query.get('category'), CATEGORIES, 'La categoría') : null;
  const q = (query.get('q') || '').trim().slice(0, 80) || null;
  const before = query.get('before') ? intId(query.get('before')) : null;
  return withPhotos(await rpc('feed', { p_category: category, p_q: q, p_before: before }));
});

on('GET', '/posts/(\\d+)', async ({ params: [id] }) => withPhotos(await rpc('get_post', { p_id: intId(id) })));

on('POST', '/posts', async ({ form }) => {
  const data = {
    p_category: oneOf(formText(form, 'category'), CATEGORIES, 'La categoría'),
    p_title: text(formText(form, 'title'), { field: 'El título', min: 4, max: 120 }),
    p_body: text(formText(form, 'body'), { field: 'La descripción', min: 10, max: 5000 }),
    p_community: text(formText(form, 'community'), { field: 'La comunidad', max: 120, required: false }),
    p_link: url(formText(form, 'link')),
  };
  const files = (form?.getAll('images') || []).filter((f) => f instanceof Blob && f.size);
  if (files.length > MAX_IMAGES) throw badRequest(`Puedes subir hasta ${MAX_IMAGES} imágenes.`);
  const uid = files.length ? await requireUid() : null;
  const bitmaps = [];
  for (const f of files) bitmaps.push(await decodeImage(f)); // primero se revisan todas
  const uploaded = [];
  const images = [];
  try {
    for (const bmp of bitmaps) {
      const large = await encodeImage(bmp, { max: 1600 });
      const small = await encodeImage(bmp, { max: 720, quality: 0.78 });
      const img = { url: await upload(large.blob, uid), width: large.width, height: large.height };
      uploaded.push(img.url);
      img.small = await upload(small.blob, uid);
      uploaded.push(img.small);
      images.push(img);
    }
    return withPhotos(await rpc('create_post', { ...data, p_images: images }));
  } catch (err) {
    await removeFiles(uploaded);
    throw err;
  } finally {
    bitmaps.forEach((b) => b.close?.());
  }
});

on('DELETE', '/posts/(\\d+)', async ({ params: [id] }) => {
  const { files } = await rpc('delete_post', { p_id: intId(id) });
  await removeFiles(files);
  return { ok: true };
});

on('POST', '/posts/(\\d+)/reactions', ({ params: [id] }) => rpc('toggle_reaction', { p_post_id: intId(id) }));

on('POST', '/posts/(\\d+)/comments', async ({ params: [id], body }) =>
  withPhotos(await rpc('add_comment', { p_post_id: intId(id), p_body: text(body?.body, { field: 'El comentario', min: 1, max: 2000 }) })),
);

on('DELETE', '/comments/(\\d+)', ({ params: [id] }) => rpc('delete_comment', { p_id: intId(id) }));

on('POST', '/reports', ({ body: b = {} }) => {
  const reason = text(b.reason, { field: 'El motivo', min: 3, max: 300 });
  if (!b.postId && !b.commentId) throw badRequest('Indica qué quieres reportar.');
  return rpc('report', {
    p_reason: reason,
    p_post_id: b.postId ? intId(b.postId) : null,
    p_comment_id: !b.postId && b.commentId ? intId(b.commentId) : null,
  });
});

on('GET', '/users/(\\d+)', async ({ params: [id], query }) => {
  const before = query.get('before') ? intId(query.get('before')) : null;
  return withPhotos(await rpc('user_profile', { p_id: intId(id), p_before: before }));
});

// ---- Panel del equipo ----
on('GET', '/admin/overview', () => rpc('admin_overview'));

on('GET', '/admin/codes', () => rpc('admin_codes'));

on('POST', '/admin/codes', ({ body: b = {} }) => {
  const label = text(b.label, { field: 'La descripción del código', min: 2, max: 80 });
  const maxUses = optionalPositiveInt(b.maxUses, 'El límite de registros');
  const expiresAt = optionalDate(b.expiresAt);
  if (expiresAt && new Date(expiresAt) <= new Date()) throw badRequest('La fecha de vencimiento debe ser en el futuro.');
  return rpc('admin_create_code', { p_label: label, p_code: String(b.code ?? '').trim() || null, p_max_uses: maxUses, p_expires_at: expiresAt });
});

on('PATCH', '/admin/codes/(\\d+)', ({ params: [id], body: b = {} }) => {
  const patch = {};
  if (b.active !== undefined) patch.active = !!b.active;
  if (b.label !== undefined) patch.label = text(b.label, { field: 'La descripción del código', min: 2, max: 80 });
  if (b.maxUses !== undefined) patch.maxUses = optionalPositiveInt(b.maxUses, 'El límite de registros');
  if (b.expiresAt !== undefined) patch.expiresAt = optionalDate(b.expiresAt);
  return rpc('admin_update_code', { p_id: intId(id), p_patch: patch });
});

on('GET', '/admin/users', ({ query }) => rpc('admin_users', { p_q: (query.get('q') || '').trim().slice(0, 80) || null }));

on('PATCH', '/admin/users/(\\d+)', ({ params: [id], body: b = {} }) =>
  rpc('admin_update_user', {
    p_id: intId(id),
    p_status: b.status !== undefined ? oneOf(b.status, ['active', 'suspended'], 'El estado') : null,
    p_role: b.role !== undefined ? oneOf(b.role, ['student', 'admin'], 'El rol') : null,
  }),
);

on('POST', '/admin/users/(\\d+)/reset-password', ({ params: [id] }) => rpc('admin_reset_password', { p_id: intId(id) }));

on('GET', '/admin/reports', ({ query }) =>
  rpc('admin_reports', { p_status: query.get('status') ? oneOf(query.get('status'), ['open', 'resolved', 'dismissed'], 'El estado') : 'open' }),
);

on('PATCH', '/admin/reports/(\\d+)', ({ params: [id], body }) =>
  rpc('admin_resolve_report', { p_id: intId(id), p_action: oneOf(body?.action, ['hide', 'dismiss'], 'La acción') }),
);

on('PATCH', '/admin/posts/(\\d+)', ({ params: [id], body }) =>
  rpc('admin_set_post_status', { p_id: intId(id), p_status: oneOf(body?.status, ['visible', 'hidden'], 'El estado') }),
);

on('PATCH', '/admin/comments/(\\d+)', ({ params: [id], body }) =>
  rpc('admin_set_comment_status', { p_id: intId(id), p_status: oneOf(body?.status, ['visible', 'hidden'], 'El estado') }),
);

// ---------- Punto de entrada ----------
async function dispatch(method, path, { body, form }) {
  const [pathname, qs = ''] = path.split('?');
  for (const r of routes) {
    const m = pathname.match(r.re);
    if (m && r.method === method) return r.handler({ params: m.slice(1), query: new URLSearchParams(qs), body, form });
  }
  throw notFound();
}

/** Llama a una ruta del foro. `form` (FormData) para enviar fotos, `body` para datos. */
export async function api(path, { method = 'GET', body, form } = {}) {
  try {
    return await dispatch(method, path, { body, form });
  } catch (err) {
    let e = err;
    if (e instanceof HttpError) e = new ApiError(e.status, e.message);
    else if (e?.name === 'AuthApiError' || e?.name === 'AuthRetryableFetchError' || e?.name === 'AuthUnknownError') {
      e = authError(e, () => new ApiError(500, GENERIC));
    } else if (!(e instanceof ApiError)) {
      console.error(e);
      e = new ApiError(500, GENERIC);
    }
    if (e.status === 401 && !path.startsWith('/auth/')) {
      await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
      onUnauthorized?.();
    }
    throw e;
  }
}
