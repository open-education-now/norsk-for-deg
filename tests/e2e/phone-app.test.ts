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
import { chromium, devices } from 'playwright';
import { startTestApp } from '../helpers.ts';
import { toOverview } from './flow.ts';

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
    await toOverview(page);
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

test('0.29.0: phone – beginner without AI: short way into the first lesson, compact exercises, nothing that needs AI; backup arrives on the PC', async () => {
  const src = path.resolve('dist/public/app');
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(src, p);
    if (!fs.existsSync(f)) return void res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] ?? 'application/octet-stream' });
    res.end(fs.readFileSync(f));
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://localhost:${(server.address() as { port: number }).port}/`;
  const browser = await chromium.launch();
  const pc = await startTestApp({ staticDir: path.resolve('dist/public') });
  try {
    const page = await (await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, reducedMotion: 'reduce', serviceWorkers: 'block', acceptDownloads: true })).newPage();
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const go = (hash: string): Promise<unknown> => page.evaluate(`location.hash = '#${hash}'`);
    await page.goto(base);
    await page.getByTestId('choose-lang-de').click();
    for (let i = 0; i < 3; i++) {
      assert.doesNotMatch(await page.locator('main').innerText(), /KI-Tutor|Was interessiert dich/, 'no questions that only matter with AI');
      await page.getByRole('button', { name: 'Weiter' }).click();
    }
    await page.getByRole('button', { name: /Ich fange ganz neu an/ }).click();
    // the first example sentence has sound (fixed name)
    await page.getByTestId('intro-part').waitFor();
    await page.getByTestId('intro-next').click();
    await page.getByRole('button', { name: 'Alles auf einmal' }).click();
    if (fs.existsSync(path.join(src, 'audio/index.json'))) await page.getByRole('button', { name: 'Vorlesen: Hei! Jeg heter Silje.' }).waitFor();
    await page.getByRole('button', { name: 'Zu den Übungen' }).click();
    const option = page.getByRole('radio', { name: /God morgen/ });
    await option.waitFor();
    assert.equal(await page.evaluate('window.scrollY'), 0, 'a new step starts at the top');
    assert.doesNotMatch(await page.getByTestId('how-to').innerText(), /Tastatur/, 'no keyboard hint on the phone');
    assert.ok(!(await page.getByRole('button', { name: 'Pause' }).isVisible()), 'session functions are folded');
    const lastOption = await page.getByRole('radio').last().boundingBox();
    assert.ok(lastOption && lastOption.y + lastOption.height <= 664, `all options visible without scrolling: ${JSON.stringify(lastOption)}`);
    await option.tap();
    await page.getByText('Richtig', { exact: true }).waitFor();
    await page.getByTestId('session-menu').click();
    await page.getByRole('button', { name: 'Pause' }).waitFor();
    // overview: after one answer it has content
    await go('/');
    await page.getByTestId('app-tour').getByRole('button', { name: 'Überspringen', exact: true }).click();
    await page.getByText('Heute lernen').first().waitFor();
    // speaking: only what works here
    await go('/sprechen');
    await page.getByRole('heading', { name: 'Sprechszenarien' }).waitFor();
    assert.doesNotMatch(await page.locator('main').innerText(), /KI|Prüfungssimulation/);
    // dictionary: search near the top, no filters and no review button while empty
    await go('/wortschatz');
    const search = page.getByLabel('Wortschatz durchsuchen');
    await search.waitFor();
    const box = await search.boundingBox();
    assert.ok(box && box.y < 420, `search at ${box?.y}`);
    assert.equal(await page.getByRole('button', { name: 'Wiederholen' }).count(), 0);
    assert.equal(await page.evaluate('document.documentElement.scrollWidth - window.innerWidth'), 0);
    // backup → PC
    await go('/einstellungen/daten');
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Backup herunterladen' }).click()]);
    const file = await download.path();
    const desk = await (await browser.newContext({ viewport: { width: 1360, height: 900 }, reducedMotion: 'reduce' })).newPage();
    await desk.goto(pc.base);
    await desk.getByTestId('choose-lang-de').click();
    await desk.getByLabel('Anzeigename').fill('Kari');
    await desk.getByLabel('Benutzername').fill('kari');
    await desk.getByLabel('Passwort').fill('geheim123');
    await desk.getByRole('button', { name: /Konto anlegen und starten/ }).click();
    for (let i = 0; i < 3; i++) await desk.getByRole('button', { name: 'Weiter' }).click();
    await desk.getByRole('button', { name: /Ich fange ganz neu an/ }).click();
    await toOverview(desk);
    await desk.goto(`${pc.base}/einstellungen/daten`);
    await desk.getByTestId('phone-import').locator('input[type=file]').setInputFiles(file);
    await desk.getByText('Übernommen: 0 abgeschlossene Lektionen, 1 Antworten, 0 Wörter.').waitFor();
    await desk.getByTestId('phone-import').locator('input[type=file]').setInputFiles(file);
    await desk.getByText('Alles war schon übernommen').waitFor();
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    server.close();
    await pc.close();
  }
});
