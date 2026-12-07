// Entorno para las pruebas de navegador: Postgres local con el esquema real, un Supabase simulado
// encima, el sitio compilado contra él y una cuenta del equipo creada con el código de la primera cuenta.
// Uso: node tests/support/e2e-server.js [puerto]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import pg from 'pg';
import { build } from '../../scripts/build.js';
import { serveStatic } from '../../scripts/serve.js';
import { startFakeSupabase } from './fake-supabase.js';
import { createForumDb, startPostgres } from './pg.js';

export const ADMIN = { email: 'admin-e2e@jat.test', password: 'admin-e2e-pass' };

const port = Number(process.argv[2]) || 4317;
const pgServer = await startPostgres();
const dbUrl = await createForumDb(pgServer.url, 'foro_e2e');

const db = new pg.Client({ connectionString: dbUrl });
await db.connect();
const { rows } = await db.query("select code from public.invite_codes where role = 'admin'");
await db.query(
  "insert into auth.users (email, encrypted_password, raw_user_meta_data, email_confirmed_at) values ($1, extensions.crypt($2, extensions.gen_salt('bf', 4)), $3, now())",
  [ADMIN.email, ADMIN.password, JSON.stringify({ name: 'Equipo E2E', level: 'universidad', school: 'Jóvenes Atiempo', code: rows[0].code, accept_rules: true })],
);
await db.end();

const supa = await startFakeSupabase({ dbUrl });
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'jat-sitio-'));
await build({ out, config: { siteUrl: '', supabaseUrl: supa.url, supabaseKey: supa.anonKey } });
const site = await serveStatic(out, port);
console.log(`e2e en http://127.0.0.1:${port}/ (Supabase simulado en ${supa.url})`);

const cleanup = async () => {
  site.close();
  await supa.close();
  await pgServer.stop();
  fs.rmSync(out, { recursive: true, force: true });
  process.exit(0);
};
process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
