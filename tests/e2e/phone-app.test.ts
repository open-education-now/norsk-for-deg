/**
 * E2E of the phone app as served by GitHub Pages (0.28.0): privacy notice before choosing a language, English texts
 * and rarely used pages as separate files loaded on demand – and all of them stored by the service worker (offline).
 * Prerequisite: npm run build.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const TYPES: Record<string, string> = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };

test('Phone app: privacy notice, English on demand, chunks stored for offline use', async () => {
  const src = path.resolve('dist/public/app');
  assert.ok(fs.existsSync(path.join(src, 'sw.js')), 'Bitte zuerst npm run build ausführen');
  const requested: string[] = [];
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
    requested.push(p);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(src, p);
    if (!fs.existsSync(f)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] ?? 'application/octet-stream' });
    res.end(fs.readFileSync(f));
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const port = (server.address() as { port: number }).port;
  const browser = await chromium.launch();
  try {
    const page = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage();
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`http://localhost:${port}/`);
    // privacy notice reachable before choosing a language
    await page.getByRole('link', { name: 'Datenschutz' }).click();
    await page.getByTestId('privacy').waitFor();
    assert.match(await page.getByTestId('privacy').innerText(), /GitHub Pages/);
    await page.getByRole('button', { name: 'Zurück' }).click();
    await page.getByTestId('choose-lang-en').waitFor();
    // (the service worker downloads every file for offline use – what counts is what the page itself loads)
    const pageLoaded = (): Promise<string[]> => page.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name));
    assert.ok(!(await pageLoaded()).some((r) => r.includes('/chunks/en-pack')), 'English not loaded for a German start');
    // English is loaded on demand
    await page.getByTestId('choose-lang-en').click();
    await page.getByRole('button', { name: 'Next' }).first().waitFor();
    assert.ok((await pageLoaded()).some((r) => r.includes('/chunks/en-pack')), 'English pack loaded by the page');
    assert.ok(requested.length > 0);
    // the service worker stores every chunk (offline)
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
    const cached = await page.evaluate(async () => {
      const keys = await caches.keys();
      const c = await caches.open(keys.find((k) => k.startsWith('norsk-app-'))!);
      return (await c.keys()).map((r) => new URL(r.url).pathname);
    });
    const chunks = fs.readdirSync(path.join(src, 'chunks')).filter((f) => f.endsWith('.js'));
    for (const ch of chunks) assert.ok(cached.some((u) => u.endsWith(`/chunks/${ch}`)), `${ch} not stored`);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    server.close();
  }
});

test('Phone app: a page file missing after an update → the new version is loaded once, then a clear message', async () => {
  const src = path.resolve('dist/public/app');
  let missing = 0; // how many requests for the culture page fail
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(src, p);
    if (!fs.existsSync(f) || (p.includes('/chunks/Culture-') && missing-- > 0)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(fs.readFileSync(f));
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const url = `http://localhost:${(server.address() as { port: number }).port}/`;
  const browser = await chromium.launch();
  try {
    const page = await (await browser.newContext({ reducedMotion: 'reduce', serviceWorkers: 'block' })).newPage();
    await page.goto(url);
    await page.getByTestId('choose-lang-de').click();
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Weiter' }).click();
    await page.getByRole('button', { name: /Ich fange ganz neu an/ }).click();
    await page.getByTestId('app-tour').getByRole('button', { name: 'Überspringen', exact: true }).click();
    missing = 1;
    await page.evaluate(() => { location.hash = '#/kultur'; });
    await page.getByTestId('chapter-zeit').waitFor(); // reloaded by itself
    // still missing after the reload: no endless reloading, but a message
    missing = 100;
    await page.reload();
    await page.getByText('Die Seite konnte nicht geladen werden.', { exact: false }).waitFor();
  } finally {
    await browser.close();
    server.close();
  }
});
