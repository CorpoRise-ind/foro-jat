// Postgres local para las pruebas: levanta un clúster temporal con los binarios de Postgres
// instalados (o usa el servidor de JAT_TEST_PG, p. ej. postgres://postgres@127.0.0.1:5432/postgres)
// y crea bases nuevas con lo mínimo de Supabase + supabase/schema.sql.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const SCHEMA_SQL = fs.readFileSync(path.join(root, 'supabase', 'schema.sql'), 'utf8');
const STUBS_SQL = fs.readFileSync(path.join(root, 'tests', 'support', 'supabase-stubs.sql'), 'utf8');

const freePort = () =>
  new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.once('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });

/** Clúster temporal. Postgres no corre como root: en ese caso se usa el usuario del sistema "postgres". */
export async function startPostgres() {
  if (process.env.JAT_TEST_PG) return { url: process.env.JAT_TEST_PG, stop: async () => {} };
  const bindir = execFileSync('pg_config', ['--bindir']).toString().trim();
  const asRoot = process.getuid?.() === 0;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jat-pg-'));
  if (asRoot) {
    const uid = Number(execFileSync('id', ['-u', 'postgres']).toString());
    const gid = Number(execFileSync('id', ['-g', 'postgres']).toString());
    fs.chownSync(dir, uid, gid);
  }
  const run = (bin, args) =>
    asRoot
      ? execFileSync('runuser', ['-u', 'postgres', '--', path.join(bindir, bin), ...args], { stdio: 'pipe' })
      : execFileSync(path.join(bindir, bin), args, { stdio: 'pipe' });
  const data = path.join(dir, 'data');
  const port = await freePort();
  run('initdb', ['-D', data, '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--locale=C.UTF-8', '--no-sync']);
  run('pg_ctl', ['-D', data, '-l', path.join(dir, 'log'), '-w', '-o',
    `-p ${port} -k ${dir} -c listen_addresses=127.0.0.1 -c fsync=off -c synchronous_commit=off -c full_page_writes=off`, 'start']);
  let stopped = false;
  const stop = async () => {
    if (stopped) return;
    stopped = true;
    try {
      run('pg_ctl', ['-D', data, '-m', 'immediate', 'stop']);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  };
  process.once('exit', () => {
    if (!stopped) {
      try {
        run('pg_ctl', ['-D', data, '-m', 'immediate', 'stop']);
      } catch {
        /* ya se detuvo */
      }
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
  return { url: `postgres://postgres@127.0.0.1:${port}/postgres`, stop };
}

/** Base nueva con los stubs de Supabase y el esquema del foro. Devuelve su URL. */
export async function createForumDb(serverUrl, name = `foro_${process.pid}_${Date.now()}`) {
  const admin = new pg.Client({ connectionString: serverUrl });
  await admin.connect();
  await admin.query(`create database ${name}`);
  await admin.end();
  const url = serverUrl.replace(/\/[^/]*$/, `/${name}`);
  const c = new pg.Client({ connectionString: url });
  await c.connect();
  // Los roles son del clúster: solo se crean la primera vez.
  const { rows } = await c.query("select 1 from pg_roles where rolname = 'authenticated'");
  await c.query(rows.length ? STUBS_SQL.replace(/^create role[^\n]*\n|^grant anon[^\n]*\n/gm, '') : STUBS_SQL);
  await c.query(SCHEMA_SQL);
  await c.end();
  return url;
}
