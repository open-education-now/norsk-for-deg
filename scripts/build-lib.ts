/**
 * Shared build functions (client bundle, Tailwind CSS, server bundle).
 * Tailwind v4 is used via the JS API `compile()`; class candidates are
 * scanned from the client source files (same principle as the Oxide scanner).
 */
import { build, context, type BuildOptions } from 'esbuild';
import { compile } from 'tailwindcss';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import { AI_PROVIDERS } from '../src/client/local/ai-settings.ts';
import { RADIO_SOURCES } from '../src/domain/radio.ts';

const root = path.resolve(import.meta.dirname, '..');

/**
 * Imprint (name, address, e-mail of the person responsible) for the pages the build makes. It is NOT in the source code (the
 * repository is public): the build takes it from the settings IMPRESSUM_NAME, IMPRESSUM_ADDRESS (lines separated by „;“) and
 * IMPRESSUM_EMAIL – variables of the repository on GitHub for the public phone app, the file .env on the PC. Only complete
 * details are shown; without them the app has no imprint (no invented data).
 */
export function imprintFrom(get: (key: string) => string | undefined): { name: string; address: string[]; email: string } | null {
  const name = (get('IMPRESSUM_NAME') ?? '').trim();
  const address = (get('IMPRESSUM_ADDRESS') ?? '').split(';').map((l) => l.trim()).filter(Boolean);
  const email = (get('IMPRESSUM_EMAIL') ?? '').trim();
  if (!name && !address.length && !email) return null;
  if (!name || !address.length || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    process.stderr.write('Impressum: IMPRESSUM_NAME, IMPRESSUM_ADDRESS und IMPRESSUM_EMAIL müssen alle drei gesetzt sein – die App wird ohne Impressum gebaut.\n');
    return null;
  }
  return { name, address, email };
}

function imprintFromSettings(): ReturnType<typeof imprintFrom> {
  const file = path.join(root, '.env');
  // only the lines of these three names are used from .env – nothing else of the file
  const lines = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split(/\r?\n/) : [];
  const fromFile = (key: string): string | undefined => {
    const line = lines.find((l) => l.startsWith(key) && /^\s*=/.test(l.slice(key.length)));
    return line?.slice(line.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '');
  };
  return imprintFrom((key) => process.env[key] || fromFile(key));
}
export const outDir = path.join(root, 'dist');
export const publicOut = path.join(outDir, 'public');
const require = createRequire(import.meta.url);

function walk(dir: string, exts: string[]): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p, exts));
    else if (exts.some((e) => entry.name.endsWith(e))) out.push(p);
  }
  return out;
}

/**
 * Licence line for the delivered files: the licence asks that everyone who gets a copy also gets the address of its terms and the
 * „Required Notice“ line (LICENSE.md). It stands at the top of app.js, of every chunk and inside vennskap.html.
 */
export function licenceBanner(): string {
  const first = fs.readFileSync(path.join(root, 'LICENSE.md'), 'utf8').split('\n')[0]!.trim().replace(/\*\//g, '');
  return `/*! Vennskap – Learn together. ${first} Licence: PolyForm Noncommercial 1.0.0. Third-party components keep their own licences (THIRD-PARTY-NOTICES.txt). */`;
}

/** Copyright and licence texts of the libraries inside the bundle (MIT/ISC ask for them with every copy). */
export function thirdPartyNotices(): string {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')) as { dependencies?: Record<string, string> };
  // scheduler comes with react-dom, the base styles of Tailwind are part of app.css
  const names = [...Object.keys(pkg.dependencies ?? {}), 'scheduler', 'tailwindcss'];
  const parts: string[] = ['Vennskap – Learn together: third-party components in this app and their licences.', ''];
  for (const name of names) {
    const dir = path.join(root, 'node_modules', name);
    const file = ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'license'].map((n) => path.join(dir, n)).find((p) => fs.existsSync(p));
    if (!file) continue;
    const info = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')) as { version?: string; license?: string };
    parts.push('='.repeat(72), `${name} ${info.version ?? ''} (${info.license ?? 'see below'})`, '='.repeat(72), fs.readFileSync(file, 'utf8').trim(), '');
  }
  return parts.join('\n');
}

/**
 * Rules of the browser for the phone app on GitHub Pages (no server there that could send them as a header): the same as the PC
 * version sends for /app/ (server/http.ts, `securityHeaders`) – own scripts only, connections only to the app itself and the four
 * AI providers, media only from the app and the radio stations. `frame-ancestors` is left out: browsers ignore it in a meta tag.
 */
export function phoneAppCsp(): string {
  const ai = AI_PROVIDERS.map((p) => new URL(p.baseUrl).origin).join(' ');
  return `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' ${ai}; media-src 'self' ${RADIO_SOURCES.join(' ')}; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'`;
}

/** CSS of the PC version (dist/public/app.css). */
export async function buildCss(): Promise<number> {
  const css = await compileCss();
  fs.mkdirSync(publicOut, { recursive: true });
  fs.writeFileSync(path.join(publicOut, 'app.css'), css);
  return css.length;
}

export async function compileCss(): Promise<string> {
  const twDir = path.dirname(require.resolve('tailwindcss/package.json'));
  const inputPath = path.join(root, 'src/client/styles.css');
  const input = fs.readFileSync(inputPath, 'utf8');
  const compiler = await compile(input, {
    base: path.dirname(inputPath),
    loadStylesheet: async (id: string, base: string) => {
      let file: string;
      if (id === 'tailwindcss') file = path.join(twDir, 'index.css');
      else if (id.startsWith('tailwindcss/')) file = path.join(twDir, id.slice('tailwindcss/'.length));
      else file = path.resolve(base, id);
      if (!file.endsWith('.css')) file += '.css';
      return { path: file, base: path.dirname(file), content: fs.readFileSync(file, 'utf8') };
    },
    loadModule: async () => {
      throw new Error('Tailwind-Plugins werden in diesem Build nicht unterstützt');
    },
  });
  const candidates = new Set<string>();
  for (const file of walk(path.join(root, 'src/client'), ['.tsx', '.ts'])) {
    const text = fs.readFileSync(file, 'utf8');
    for (const m of text.matchAll(/[^\s"'`{}()<>,;=]+/g)) candidates.add(m[0]);
  }
  return compiler.build([...candidates]);
}

export const clientOptions: BuildOptions = {
  entryPoints: [path.join(root, 'src/client/main.tsx')],
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: ['es2022'],
  // 0.28.0: English texts and rarely used pages as separate files (loaded on demand)
  outdir: publicOut,
  entryNames: 'app',
  chunkNames: 'chunks/[name]-[hash]',
  splitting: true,
  jsx: 'automatic',
  sourcemap: true,
  minify: true,
  // 0.18.2: app version for the settings and the update notice
  define: { 'process.env.NODE_ENV': '"production"', __APP_VERSION__: JSON.stringify((JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')) as { version: string }).version), __IMPRINT__: JSON.stringify(imprintFromSettings()) },
  logLevel: 'warning',
  banner: { js: licenceBanner() },
};

/** PC version (1.1.0, as before 1.0.0): server for both courses, see src/server/main.ts. */
export const serverOptions: BuildOptions = {
  entryPoints: [path.join(root, 'src/server/main.ts')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: ['node22'],
  outfile: path.join(outDir, 'server.mjs'),
  sourcemap: true,
  logLevel: 'warning',
  banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
};

/** Start page of the PC version and the files next to it (the folders are copied by buildMobileApp). */
export function copyStatic(): void {
  fs.mkdirSync(publicOut, { recursive: true });
  for (const f of fs.readdirSync(path.join(root, 'public'), { withFileTypes: true })) {
    if (f.isFile()) fs.copyFileSync(path.join(root, 'public', f.name), path.join(publicOut, f.name));
  }
}

/**
 * HTML version: a single file with embedded JS and CSS. Runs by
 * double-click (file://) without a server; data in IndexedDB, no AI.
 */
export async function buildStandalone(): Promise<string> {
  const result = await build({
    ...clientOptions,
    entryPoints: [path.join(root, 'src/client/main.tsx')],
    format: 'iife',
    // a single file (opened via file://): everything inside, no extra files
    splitting: false,
    outdir: undefined,
    entryNames: undefined,
    chunkNames: undefined,
    outfile: undefined,
    write: false,
    sourcemap: false,
  });
  const js = (result.outputFiles?.[0]?.text ?? '').replace(/<\/script/gi, '<\\/script');
  const css = (await compileCss()).replace(/<\/style/gi, '<\\/style');
  const icon = fs.readFileSync(path.join(root, 'public/favicon.svg'), 'utf8').trim();
  const html = `<!doctype html>
<html lang="de" translate="no">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="light dark" />
<meta name="google" content="notranslate" />
<meta name="referrer" content="no-referrer" />
<title>Vennskap – Learn together</title>
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(icon)}" />
<style>${css}</style>
</head>
<body>
<noscript>Diese Anwendung benötigt JavaScript.</noscript>
<div id="root"></div>
<script>${js}</script>
</body>
</html>
`;
  const out = path.join(outDir, 'vennskap.html');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(out, html);
  return out;
}

/**
 * Phone app (0.16.0): installable web app under /app/ – the same interface as the HTML version (data on the
 * device, no AI), with app manifest, app icons and offline storage (service worker). Served by the PC server;
 * once installed it also runs without the PC and without internet (except the radio).
 */
export async function buildMobileApp(): Promise<string> {
  const appDir = path.join(publicOut, 'app');
  fs.mkdirSync(appDir, { recursive: true });
  const result = await build({
    ...clientOptions,
    entryPoints: [path.join(root, 'src/client/main.tsx')],
    // 0.28.0: ES modules with separate files (English, rarely used pages); the service worker stores all of them
    format: 'esm',
    splitting: true,
    outdir: appDir,
    entryNames: 'app',
    chunkNames: 'chunks/[name]-[hash]',
    sourcemap: false,
  });
  void result;
  const chunkDir = path.join(appDir, 'chunks');
  const chunks = fs.existsSync(chunkDir) ? fs.readdirSync(chunkDir).filter((f) => f.endsWith('.js')).sort() : [];
  fs.writeFileSync(path.join(appDir, 'app.css'), await compileCss());
  const iconDir = path.join(root, 'public/app-icons');
  const icons = fs.existsSync(iconDir) ? fs.readdirSync(iconDir) : [];
  for (const f of icons) fs.copyFileSync(path.join(iconDir, f), path.join(appDir, f));
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')) as { version: string };
  const hasher = crypto.createHash('sha256').update(fs.readFileSync(path.join(appDir, 'app.js'))).update(fs.readFileSync(path.join(appDir, 'app.css')));
  for (const c of chunks) hasher.update(c);
  const hash = hasher.digest('hex').slice(0, 10);
  const manifest = {
    name: 'Vennskap – Learn together',
    short_name: 'Vennskap',
    description: 'Learn German or Norwegian: lessons, exercises, flashcards, listening and reading. Works offline on your phone.',
    lang: 'en',
    categories: ['education'],
    start_url: './',
    scope: './',
    display: 'standalone',
    orientation: 'any',
    background_color: '#FAF6EC',
    theme_color: '#24365C',
    icons: [
      { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
  fs.writeFileSync(path.join(appDir, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2));
  fs.writeFileSync(path.join(appDir, 'THIRD-PARTY-NOTICES.txt'), thirdPartyNotices());
  // 0.23.0: recordings (scripts/vertonen.ts) – not part of the install, stored when first played or via the settings
  for (const [from, to] of [['public/app-audio', 'audio'], ['public/app-audio-de', 'audio-de']] as const) {
    const src = path.join(root, from);
    if (fs.existsSync(src)) fs.cpSync(src, path.join(appDir, to), { recursive: true, filter: (f) => path.basename(f) !== '.release' });
  }
  const files = ['./', './index.html', './app.js', './app.css', './manifest.webmanifest', ...icons.map((f) => `./${f}`), ...chunks.map((c) => `./chunks/${c}`)];
  // Service worker: store app files on install, afterwards always serve from the cache first (offline).
  // New version = new cache name → updated on the next start with a connection to the PC.
  // 0.19.2: install loads the files past the browser's HTTP cache (cache: 'reload' + version query). GitHub Pages sends
  // „max-age=600“ – before, an update within 10 minutes stored the OLD app.js in the new cache and kept it.
  fs.writeFileSync(
    path.join(appDir, 'sw.js'),
    `/* Vennskap – offline storage of the phone app (${pkg.version}, ${hash}) */
const CACHE = 'norsk-app-${pkg.version}-${hash}';
const FILES = ${JSON.stringify(files)};
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => Promise.all(FILES.map((f) =>
      fetch(new Request(f + (f.includes('?') ? '&' : '?') + 'v=${hash}', { cache: 'reload' })).then((res) => {
        if (!res.ok) throw new Error(f + ' ' + res.status);
        return c.put(f, res);
      }),
    ))).then(() => self.skipWaiting()),
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('norsk-app-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// 0.23.0: recordings – own cache that survives app updates (file name = text and voice; made again → „?r=…“, 1.2.0)
const AUDIO = 'norsk-audio-1';
const AUDIO_PATHS = ['./audio/', './audio-de/'].map((p) => new URL(p, self.location).pathname);
/** Part of a file for range requests – Safari (iPhone) loads audio in pieces and expects 206 responses. */
async function ranged(req, res) {
  const range = req.headers.get('range');
  if (!range || !res.ok) return res;
  const buf = await res.arrayBuffer();
  const size = buf.byteLength;
  const m = /bytes=(\\d*)-(\\d*)/.exec(range);
  let start = m && m[1] ? Number(m[1]) : 0;
  let end = m && m[2] ? Number(m[2]) : size - 1;
  if (m && !m[1] && m[2]) { start = Math.max(0, size - Number(m[2])); end = size - 1; }
  end = Math.min(end, size - 1);
  return new Response(buf.slice(start, end + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Range': 'bytes ' + start + '-' + end + '/' + size, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
}
async function audio(req, url) {
  const cache = await caches.open(AUDIO);
  const plain = new Request(url.origin + url.pathname);
  // list of recordings: network first (new versions), offline from the cache
  if (url.pathname.endsWith('/index.json')) {
    try {
      const res = await fetch(plain, { cache: 'no-cache' });
      if (res.ok) await cache.put(plain, res.clone());
      return res;
    } catch {
      return (await cache.match(plain)) || Response.error();
    }
  }
  const r = url.searchParams.get('r');
  const file = r ? new Request(url.origin + url.pathname + '?r=' + encodeURIComponent(r)) : plain;
  let hit = await cache.match(file);
  if (!hit) {
    let res;
    try { res = await fetch(file); } catch { res = Response.error(); }
    if (res.ok) {
      // only the newest recording of a text stays stored
      await cache.delete(plain, { ignoreSearch: true });
      await cache.put(file, res.clone());
      hit = res;
    } else {
      // offline: rather the older recording than none
      hit = await cache.match(plain, { ignoreSearch: true });
      if (!hit) return res;
    }
  }
  return ranged(req, hit);
}
// 0.31.0: reminder of the installed app (Chrome/Edge): the browser wakes the app about once a day. Notice only if it is
// switched on, nothing was practised today, it is daytime and there was no notice today yet.
function idb(name, mode, job) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(name, 1);
    // no data yet: create nothing here (the app sets up the store itself)
    open.onupgradeneeded = () => open.transaction.abort();
    open.onerror = () => resolve(undefined);
    open.onsuccess = () => {
      const req = job(open.result.transaction('state', mode).objectStore('state'));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    };
  });
}
// One reminder per day, whichever course is learned: practising one of them counts.
const COURSE_DBS = ['deutsch-fuer-dich', 'norsk-sprakcoach'];
async function remind(now = new Date()) {
  const day = (d) => new Date(d).toDateString();
  if (now.getHours() < 8 || now.getHours() >= 22) return;
  const list = [];
  for (const name of COURSE_DBS) {
    const r = await idb(name, 'readonly', (s) => s.get('reminder')).catch(() => undefined);
    const data = await idb(name, 'readonly', (s) => s.get('data')).catch(() => undefined);
    const last = [...(data?.attempts ?? []).slice(-1).map((a) => a.createdAt), ...(data?.reviews ?? []).slice(-1).map((x) => x.reviewedAt)];
    if (last.some((d) => day(d) === day(now)) || (r && r.last === day(now))) return;
    if (r && r.on) list.push({ name, r });
  }
  if (!list.length) return;
  const { name, r } = list[0];
  await self.registration.showNotification(r.title, { body: r.body, tag: 'norsk-erinnerung', icon: './icon-192.png' });
  await idb(name, 'readwrite', (s) => s.put({ ...r, last: day(now) }, 'reminder'));
}
self.addEventListener('periodicsync', (e) => {
  if (e.tag === 'norsk-erinnerung') e.waitUntil(remind());
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((list) => (list[0] ? list[0].focus() : self.clients.openWindow('./'))));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // Only own app files; radio (NRK) and everything else goes straight to the network
  if (req.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(new URL('./', self.location).pathname)) return;
  if (AUDIO_PATHS.some((p) => url.pathname.startsWith(p))) {
    e.respondWith(audio(req, url));
    return;
  }
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).catch(() => caches.match('./index.html'))),
  );
});
`,
  );
  const html = `<!doctype html>
<html lang="en" translate="no" data-app="mobile">
<head>
<meta charset="utf-8" />
<meta http-equiv="Content-Security-Policy" content="${phoneAppCsp()}" />
<meta name="referrer" content="no-referrer" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<meta name="google" content="notranslate" />
<meta name="theme-color" content="#24365C" />
<meta name="mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="default" />
<meta name="apple-mobile-web-app-title" content="Vennskap" />
<meta name="description" content="Learn German or Norwegian: lessons, exercises, flashcards, listening and reading. Works offline on your phone." />
<title>Vennskap – Learn together</title>
<link rel="manifest" href="./manifest.webmanifest" />
<link rel="apple-touch-icon" href="./apple-touch-icon.png" />
<link rel="icon" href="./icon.svg" type="image/svg+xml" />
<link rel="stylesheet" href="./app.css" />
</head>
<body>
<noscript>This app needs JavaScript. · Denne appen trenger JavaScript. · Diese App benötigt JavaScript.</noscript>
<div id="root"></div>
<script type="module" src="./app.js"></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(appDir, 'index.html'), html);
  return appDir;
}

export async function buildAll(): Promise<void> {
  fs.rmSync(outDir, { recursive: true, force: true });
  copyStatic();
  // PC version: page served by the server (dist/public), the server itself (dist/server.mjs)
  await build(clientOptions);
  await buildCss();
  await build(serverOptions);
  const standalone = await buildStandalone();
  const app = await buildMobileApp();
  const size = (f: string): string => `${(fs.statSync(f).size / 1024).toFixed(0)} KB`;
  process.stdout.write(`Build ok: app.js ${size(path.join(app, 'app.js'))}, app.css ${size(path.join(app, 'app.css'))}, server.mjs ${size(path.join(outDir, 'server.mjs'))}, ${path.basename(standalone)} ${size(standalone)}\n`);
}

export { context };
