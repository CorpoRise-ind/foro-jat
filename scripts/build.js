// Genera el sitio listo para publicar (GitHub Pages o cualquier hosting estático) en dist/:
// la app con Bootstrap y el cliente de Supabase en un solo archivo, el tema, las fuentes y la marca.
//
// Uso:  npm run build                 → dist/
//       npm run dev                   → compila y sirve en http://127.0.0.1:4173/ (recompila al guardar)
// La conexión sale de foro.config.json (supabaseUrl y la clave publishable/anon, que es pública)
// o de las variables SUPABASE_URL, SUPABASE_KEY y SITE_URL.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = (...p) => path.join(root, 'public', ...p);
const FONTS = [400, 500, 600, 700].map((w) => `poppins-latin-${w}-normal.woff2`);

export function readConfig(env = process.env) {
  const file = JSON.parse(fs.readFileSync(path.join(root, 'foro.config.json'), 'utf8'));
  const config = {
    siteUrl: env.SITE_URL || file.siteUrl || '',
    supabaseUrl: (env.SUPABASE_URL || file.supabaseUrl || '').replace(/\/+$/, ''),
    supabaseKey: env.SUPABASE_KEY || file.supabaseKey || '',
  };
  if (!/^https?:\/\/[^/]+$/.test(config.supabaseUrl) || !config.supabaseKey) {
    throw new Error('Falta la conexión con Supabase: llena "supabaseUrl" y "supabaseKey" en foro.config.json (Project Settings → API Keys).');
  }
  if (config.siteUrl && !config.siteUrl.endsWith('/')) config.siteUrl += '/';
  return config;
}

const esbuildOptions = (out, config) => ({
  entryPoints: [pub('js', 'app.js')],
  bundle: true,
  format: 'iife',
  target: ['es2020', 'safari15'],
  minify: true,
  legalComments: 'none',
  sourcemap: false,
  define: { __JAT_CONFIG__: JSON.stringify({ supabaseUrl: config.supabaseUrl, supabaseKey: config.supabaseKey }) },
  outfile: path.join(out, 'js', 'app.js'),
  logLevel: 'warning',
});

function copyStatic(out, config) {
  for (const dir of ['css', 'fonts', 'brand']) fs.mkdirSync(path.join(out, dir), { recursive: true });
  fs.copyFileSync(pub('css', 'jat.css'), path.join(out, 'css', 'jat.css'));
  const fontsDir = path.join(root, 'node_modules', '@fontsource', 'poppins', 'files');
  for (const f of FONTS) fs.copyFileSync(path.join(fontsDir, f), path.join(out, 'fonts', f));
  for (const f of fs.readdirSync(pub('brand')).filter((f) => /\.(svg|png)$/.test(f))) {
    fs.copyFileSync(pub('brand', f), path.join(out, 'brand', f));
  }
  fs.copyFileSync(pub('favicon.svg'), path.join(out, 'favicon.svg'));
  fs.copyFileSync(pub('manifest.webmanifest'), path.join(out, 'manifest.webmanifest'));
  // Juego "Jatty en Monterrey": página independiente, se publica tal cual en /juego/.
  fs.cpSync(pub('juego'), path.join(out, 'juego'), { recursive: true });
  fs.writeFileSync(path.join(out, '.nojekyll'), ''); // GitHub Pages: servir los archivos tal cual

  // La página solo puede hablar con su propio sitio y con el proyecto de Supabase.
  const supa = config.supabaseUrl;
  const csp = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    `img-src 'self' data: blob: ${supa}`,
    "font-src 'self'",
    `connect-src 'self' ${supa} ${supa.replace(/^http/, 'ws')}`,
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-src 'none'",
  ].join('; ');
  const share = config.siteUrl
    ? `\n  <meta property="og:url" content="${config.siteUrl}">
  <meta property="og:image" content="${config.siteUrl}brand/og.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">`
    : '';
  const html = fs
    .readFileSync(pub('index.html'), 'utf8')
    .replace('<meta charset="utf-8">', `<meta charset="utf-8">\n  <meta http-equiv="Content-Security-Policy" content="${csp}">\n  <meta name="referrer" content="strict-origin-when-cross-origin">`)
    .replace(/(<meta property="og:description"[^>]*>)/, `$1${share}`);
  if (/(href|src)="\//.test(html)) throw new Error('Quedó una ruta absoluta en index.html: usa rutas relativas.');
  fs.writeFileSync(path.join(out, 'index.html'), html);
}

/** Compila el sitio en `out`. */
export async function build({ out = path.join(root, 'dist'), config = readConfig() } = {}) {
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  await esbuild.build(esbuildOptions(out, config));
  copyStatic(out, config);
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const out = path.resolve(args.find((a) => !a.startsWith('--')) || path.join(root, 'dist'));
  const config = readConfig();
  if (args.includes('--dev')) {
    fs.rmSync(out, { recursive: true, force: true });
    copyStatic(out, config);
    const ctx = await esbuild.context({ ...esbuildOptions(out, config), minify: false, sourcemap: 'inline' });
    await ctx.watch();
    const { port } = await ctx.serve({ servedir: out, host: '127.0.0.1', port: 4173 });
    console.log(`Foro en http://127.0.0.1:${port}/  (se recompila al guardar; Ctrl+C para salir)`);
  } else {
    await build({ out, config });
    const size = (f) => `${(fs.statSync(path.join(out, f)).size / 1024).toFixed(0)} KB`;
    console.log(`✓ Sitio en ${path.relative(process.cwd(), out) || '.'}  (js/app.js ${size('js/app.js')}, css/jat.css ${size('css/jat.css')})`);
  }
}
