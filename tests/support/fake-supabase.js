// Supabase de mentira para las pruebas de navegador: atiende las mismas rutas HTTP que usa
// supabase-js (Auth, RPC de PostgREST y Storage) sobre un Postgres local con supabase/schema.sql.
// Las reglas son las reales: cada petición corre con el rol anon/authenticated y el JWT de la
// sesión, así que RLS, permisos y funciones se comportan como en el proyecto de Supabase.
import crypto from 'node:crypto';
import http from 'node:http';
import pg from 'pg';

const SECRET = crypto.randomBytes(32);
const b64url = (buf) => Buffer.from(buf).toString('base64url');

function signJwt(payload) {
  const head = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = b64url(JSON.stringify(payload));
  const sig = b64url(crypto.createHmac('sha256', SECRET).update(`${head}.${body}`).digest());
  return `${head}.${body}.${sig}`;
}
function verifyJwt(token) {
  const [head, body, sig] = String(token || '').split('.');
  if (!sig) return null;
  const good = b64url(crypto.createHmac('sha256', SECRET).update(`${head}.${body}`).digest());
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
  return payload.exp > Date.now() / 1000 ? payload : null;
}

export async function startFakeSupabase({ dbUrl, port = 0, anonKey = 'anon-key-de-prueba' }) {
  const pool = new pg.Pool({ connectionString: dbUrl, max: 8 });
  const refreshTokens = new Map(); // token → id de la cuenta
  const files = new Map(); // "bucket/ruta" → { type, bytes }

  const userJson = (u) => ({
    id: u.id,
    aud: 'authenticated',
    role: 'authenticated',
    email: u.email,
    email_confirmed_at: u.email_confirmed_at,
    app_metadata: { provider: 'email', providers: ['email'] },
    user_metadata: u.raw_user_meta_data || {},
    identities: [{ id: u.id, user_id: u.id, provider: 'email', identity_data: { email: u.email, sub: u.id } }],
    created_at: u.created_at,
    updated_at: u.updated_at,
  });
  function session(u) {
    const now = Math.floor(Date.now() / 1000);
    const refresh = b64url(crypto.randomBytes(24));
    refreshTokens.set(refresh, u.id);
    const access = signJwt({ sub: u.id, email: u.email, role: 'authenticated', aud: 'authenticated', iat: now, exp: now + 3600, session_id: crypto.randomUUID() });
    return { access_token: access, token_type: 'bearer', expires_in: 3600, expires_at: now + 3600, refresh_token: refresh, user: userJson(u) };
  }

  /** Corre fn(client) como lo haría la API: rol anon o authenticated con los claims del JWT. */
  async function asRole(claims, fn) {
    const client = await pool.connect();
    try {
      await client.query('begin');
      if (claims) {
        await client.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims)]);
        await client.query('set local role authenticated');
      } else {
        await client.query('set local role anon');
      }
      const out = await fn(client);
      await client.query('commit');
      return out;
    } catch (err) {
      await client.query('rollback');
      throw err;
    } finally {
      client.release();
    }
  }

  const readBody = (req) =>
    new Promise((resolve, reject) => {
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', () => resolve(Buffer.concat(chunks)));
      req.on('error', reject);
    });

  const server = http.createServer(async (req, res) => {
    const cors = {
      'Access-Control-Allow-Origin': req.headers.origin || '*',
      'Access-Control-Allow-Headers': req.headers['access-control-request-headers'] || '*',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
      'Access-Control-Expose-Headers': 'X-Supabase-Api-Version, Content-Range',
      'X-Supabase-Api-Version': '2024-01-01',
    };
    const send = (status, data, headers = {}) => {
      res.writeHead(status, { ...cors, 'Content-Type': 'application/json', ...headers });
      res.end(data === undefined ? '' : JSON.stringify(data));
    };
    if (req.method === 'OPTIONS') return send(204);
    const url = new URL(req.url, 'http://x');
    const bearer = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    const claims = verifyJwt(bearer);
    try {
      const raw = await readBody(req);
      const json = () => (raw.length ? JSON.parse(raw.toString()) : {});

      // ---------------- Auth ----------------
      if (url.pathname === '/auth/v1/signup' && req.method === 'POST') {
        const { email = '', password = '', data = {} } = json();
        const mail = String(email).trim().toLowerCase();
        if (String(password).length < 6) return send(422, { code: 'weak_password', msg: 'Password should be at least 6 characters.', weak_password: { reasons: ['length'] } });
        const exists = await pool.query('select 1 from auth.users where lower(email) = $1', [mail]);
        if (exists.rowCount) return send(422, { code: 'user_already_exists', msg: 'User already registered' });
        try {
          const { rows } = await pool.query(
            "insert into auth.users (email, encrypted_password, raw_user_meta_data, email_confirmed_at) values ($1, extensions.crypt($2, extensions.gen_salt('bf', 4)), $3, now()) returning *",
            [mail, password, JSON.stringify(data)],
          );
          return send(200, session(rows[0]));
        } catch (err) {
          return send(500, { code: 'unexpected_failure', msg: 'Database error saving new user', detail: err.message });
        }
      }
      if (url.pathname === '/auth/v1/token' && req.method === 'POST') {
        const body = json();
        if (url.searchParams.get('grant_type') === 'password') {
          const { rows } = await pool.query(
            'select * from auth.users where lower(email) = $1 and encrypted_password = extensions.crypt($2, encrypted_password)',
            [String(body.email || '').trim().toLowerCase(), String(body.password || '')],
          );
          if (!rows.length) return send(400, { code: 'invalid_credentials', msg: 'Invalid login credentials' });
          return send(200, session(rows[0]));
        }
        if (url.searchParams.get('grant_type') === 'refresh_token') {
          const id = refreshTokens.get(body.refresh_token);
          refreshTokens.delete(body.refresh_token);
          const { rows } = id ? await pool.query('select * from auth.users where id = $1', [id]) : { rows: [] };
          if (!rows.length) return send(400, { code: 'refresh_token_not_found', msg: 'Invalid Refresh Token: Refresh Token Not Found' });
          return send(200, session(rows[0]));
        }
      }
      if (url.pathname === '/auth/v1/user') {
        if (!claims) return send(401, { code: 'bad_jwt', msg: 'invalid JWT' });
        if (req.method === 'PUT') {
          const { password } = json();
          if (password !== undefined) {
            const same = await pool.query('select encrypted_password = extensions.crypt($2, encrypted_password) as same from auth.users where id = $1', [claims.sub, password]);
            if (same.rows[0]?.same) return send(422, { code: 'same_password', msg: 'New password should be different from the old password.' });
            await pool.query("update auth.users set encrypted_password = extensions.crypt($2, extensions.gen_salt('bf', 4)), updated_at = now() where id = $1", [claims.sub, password]);
          }
        }
        const { rows } = await pool.query('select * from auth.users where id = $1', [claims.sub]);
        if (!rows.length) return send(403, { code: 'user_not_found', msg: 'User from sub claim in JWT does not exist' });
        return send(200, userJson(rows[0]));
      }
      if (url.pathname === '/auth/v1/logout') return send(204);

      // ---------------- PostgREST: funciones ----------------
      const rpcMatch = /^\/rest\/v1\/rpc\/([a-z_][a-z0-9_]*)$/.exec(url.pathname);
      if (rpcMatch && req.method === 'POST') {
        const args = json();
        const keys = Object.keys(args);
        if (keys.some((k) => !/^[a-z_][a-z0-9_]*$/.test(k))) return send(400, { code: 'PGRST100', message: 'bad args' });
        const values = keys.map((k) => (args[k] !== null && typeof args[k] === 'object' ? JSON.stringify(args[k]) : args[k]));
        const call = keys.map((k, i) => `${k} => $${i + 1}`).join(', ');
        try {
          const result = await asRole(claims, (c) => c.query(`select public.${rpcMatch[1]}(${call}) as r`, values));
          return send(200, result.rows[0].r);
        } catch (err) {
          const status = err.code === '42501' ? (claims ? 403 : 401) : err.code === '42883' ? 404 : 400;
          return send(status, { code: err.code, message: err.message, details: err.detail ?? null, hint: err.hint ?? null });
        }
      }

      // ---------------- Storage ----------------
      const signMany = /^\/storage\/v1\/object\/sign\/([\w-]+)$/.exec(url.pathname);
      if (signMany && req.method === 'POST') {
        const bucket = signMany[1];
        const { expiresIn = 60, paths = [] } = json();
        const visible = await asRole(claims, (c) =>
          c.query('select name from storage.objects where bucket_id = $1 and name = any($2)', [bucket, paths]),
        );
        const ok = new Set(visible.rows.map((r) => r.name));
        const exp = Math.floor(Date.now() / 1000) + Number(expiresIn);
        return send(
          200,
          paths.map((p) =>
            ok.has(p)
              ? { path: p, error: null, signedURL: `/object/sign/${bucket}/${p}?token=${signJwt({ url: `${bucket}/${p}`, exp })}` }
              : { path: p, error: 'Either the object does not exist or you do not have access to it', signedURL: null },
          ),
        );
      }
      const signed = /^\/storage\/v1\/object\/sign\/([\w-]+)\/(.+)$/.exec(url.pathname);
      if (signed && req.method === 'GET') {
        const key = `${signed[1]}/${decodeURIComponent(signed[2])}`;
        const tok = verifyJwt(url.searchParams.get('token'));
        const file = files.get(key);
        if (!tok || tok.url !== key || !file) return send(400, { statusCode: '400', error: 'InvalidJWT', message: 'invalid signature' });
        res.writeHead(200, { ...cors, 'Content-Type': file.type, 'Cache-Control': 'max-age=3600' });
        return res.end(file.bytes);
      }
      const object = /^\/storage\/v1\/object\/([\w-]+)(?:\/(.+))?$/.exec(url.pathname);
      if (object && req.method === 'POST' && object[2]) {
        const [, bucket, name] = object;
        const type = String(req.headers['content-type'] || '').split(';')[0];
        const { rows } = await pool.query('select * from storage.buckets where id = $1', [bucket]);
        if (!rows.length) return send(404, { statusCode: '404', error: 'Bucket not found', message: 'Bucket not found' });
        if (rows[0].file_size_limit && raw.length > Number(rows[0].file_size_limit)) {
          return send(413, { statusCode: '413', error: 'Payload too large', message: 'The object exceeded the maximum allowed size' });
        }
        if (rows[0].allowed_mime_types && !rows[0].allowed_mime_types.includes(type)) {
          return send(415, { statusCode: '415', error: 'invalid_mime_type', message: `mime type ${type} is not supported` });
        }
        try {
          await asRole(claims, (c) =>
            c.query('insert into storage.objects (bucket_id, name, owner, owner_id, metadata) values ($1, $2, $3::uuid, $3::text, $4)', [
              bucket,
              name,
              claims?.sub ?? null,
              JSON.stringify({ mimetype: type, size: raw.length }),
            ]),
          );
        } catch (err) {
          if (process.env.FAKE_SUPABASE_DEBUG) console.error('storage insert', err.code, err.message);
          if (err.code === '23505') return send(409, { statusCode: '409', error: 'Duplicate', message: 'The resource already exists' });
          return send(403, { statusCode: '403', error: 'Unauthorized', message: 'new row violates row-level security policy' });
        }
        files.set(`${bucket}/${name}`, { type, bytes: raw });
        return send(200, { Key: `${bucket}/${name}`, Id: crypto.randomUUID() });
      }
      if (object && req.method === 'DELETE' && !object[2]) {
        const bucket = object[1];
        const { prefixes = [] } = json();
        const { rows } = await asRole(claims, (c) =>
          c.query('delete from storage.objects where bucket_id = $1 and name = any($2) returning name', [bucket, prefixes]),
        );
        for (const r of rows) files.delete(`${bucket}/${r.name}`);
        return send(200, rows.map((r) => ({ name: r.name, bucket_id: bucket })));
      }

      return send(404, { message: `Ruta no simulada: ${req.method} ${url.pathname}` });
    } catch (err) {
      console.error('fake-supabase', err);
      return send(500, { message: err.message });
    }
  });

  await new Promise((resolve) => server.listen(port, '127.0.0.1', resolve));
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    anonKey,
    files,
    pool,
    close: async () => {
      await new Promise((resolve) => server.close(resolve));
      await pool.end();
    },
  };
}
