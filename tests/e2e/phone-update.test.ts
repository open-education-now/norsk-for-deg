/**
 * E2E of the phone-app update (0.19.2): served like GitHub Pages with „Cache-Control: max-age=600“. Version 1 is
 * opened, version 2 is published, the app finds it, shows the notice and restarts – it must then run version 2.
 * Before 0.19.2 the new service worker stored the OLD app.js from the browser's HTTP cache. Prerequisite: npm run build.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Page } from 'playwright';
import { launch } from './launch.ts';

const TYPES: Record<string, string> = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };

test('Phone app: after „Neu starten“ the new version runs, even with cached files (GitHub Pages)', async () => {
  const src = path.resolve('dist/public/app');
  assert.ok(fs.existsSync(path.join(src, 'sw.js')), 'Bitte zuerst npm run build ausführen');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'norsk-update-'));
  for (const v of ['v1', 'v2']) {
    const dir = path.join(tmp, v);
    // without the recordings (thousands of files that do not matter here)
    fs.cpSync(src, dir, { recursive: true, filter: (f) => !/[\\/]audio(-de)?$/.test(f) });
    fs.appendFileSync(path.join(dir, 'app.js'), `\n/*MARK-${v}*/\n`);
    const sw = fs.readFileSync(path.join(dir, 'sw.js'), 'utf8').replace(/const CACHE = '([^']+)'/, `const CACHE = '$1-${v}'`);
    fs.writeFileSync(path.join(dir, 'sw.js'), sw);
  }
  let current = 'v1';
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(tmp, current, p);
    if (!fs.existsSync(f)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] ?? 'application/octet-stream', 'Cache-Control': 'max-age=600' });
    res.end(fs.readFileSync(f));
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const port = (server.address() as { port: number }).port;
  const browser = await launch();
  try {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    // 1.0.0: as slow as a weak phone or the GitHub runner. The app itself is loaded only after the choice of the course; on a slow
    // device the new version took over before the app was watching, and the notice never came (failed run of 1.0.0 on GitHub).
    await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 20 });
    const running = (): Promise<string> =>
      page.evaluate(() => fetch('./app.js').then((r) => r.text()).then((t) => (t.includes('MARK-v2') ? 'v2' : t.includes('MARK-v1') ? 'v1' : '?')));
    await page.goto(`http://localhost:${port}/?kurs=no`);
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
    await page.reload();
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    assert.equal(await running(), 'v1');
    current = 'v2';
    // A check that is already running (the page has just started) may still have seen v1, and the browser then ignores another request.
    // The app itself checks again whenever it comes back to the foreground – so ask again here, too.
    const notice = page.getByTestId('update-notice');
    for (let i = 0; i < 12 && !(await notice.isVisible()); i++) {
      await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.update()));
      await notice.waitFor({ timeout: 5000 }).catch(() => undefined);
    }
    await notice.waitFor({ timeout: 1000 });
    // 1.7.1: closing means „later“ – the notice comes back when the app is opened again after ten minutes
    await notice.getByRole('button', { name: /Hinweis schließen|Close notice/ }).click();
    await notice.waitFor({ state: 'detached' });
    const comeBack = (minutes: number): Promise<void> =>
      page.evaluate((m) => {
        const now = Date.now();
        Date.now = () => now + m * 60_000;
        document.dispatchEvent(new Event('visibilitychange'));
      }, minutes);
    await comeBack(1);
    await page.waitForTimeout(500);
    assert.equal(await notice.count(), 0, 'not at once again');
    await comeBack(10);
    await notice.waitFor({ timeout: 10_000 });
    await page.getByTestId('update-notice').getByRole('button', { name: /Neu starten|Restart/ }).click();
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    assert.equal(await running(), 'v2', 'nach dem Neustart läuft noch die alte Version');
  } finally {
    await browser.close();
    server.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('1.7.2: „Nach Updates suchen“ in the settings – newest version, no connection, broken download, new version', async () => {
  const src = path.resolve('dist/public/app');
  const original = fs.readFileSync(path.join(src, 'sw.js'), 'utf8');
  /** What the server does with sw.js; the first version is the build itself. */
  let sw: { version: string; status: number; broken?: boolean } = { version: 'v1', status: 200 };
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(src, p);
    if (p === '/sw.js') {
      res.writeHead(sw.status, { 'Content-Type': 'text/javascript', 'Cache-Control': 'no-cache' });
      res.end(original.replace(/const CACHE = '([^']+)'/, `const CACHE = '$1-${sw.version}'`));
      return;
    }
    if (!fs.existsSync(f) || (sw.broken && p === '/app.css')) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] ?? 'application/octet-stream' });
    res.end(fs.readFileSync(f));
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://localhost:${(server.address() as { port: number }).port}/`;
  const browser = await launch();
  try {
    const context = await browser.newContext({ locale: 'de-DE', reducedMotion: 'reduce', viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true });
    context.setDefaultTimeout(15_000);
    const page: Page = await context.newPage();
    await page.goto(base);
    await page.getByTestId('choose-course-no').click();
    await page.locator('#ob-name').fill('Kari');
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Weiter' }).click();
    await page.getByRole('button', { name: /Ich fange ganz neu an/ }).click();
    await page.getByTestId('intro-part').waitFor();
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
    await page.goto(`${base}#/einstellungen/info`);
    const box = page.getByTestId('update-search');
    const search = box.getByRole('button');
    const restart = page.getByTestId('update-in-settings');
    await search.click();
    await box.getByText('Du hast die neueste Version.').waitFor();
    assert.ok((await search.boundingBox())!.height >= 44, 'touch target');

    sw = { version: 'v1', status: 503 };
    await search.click();
    await box.getByText(/hat nicht geklappt/).waitFor();
    assert.equal(await box.getByText('Du hast die neueste Version.').count(), 0);

    sw = { version: 'v2', status: 200, broken: true };
    await search.click();
    await box.getByText('Du hast die neueste Version.').waitFor({ state: 'detached' });
    await box.getByText(/hat nicht geklappt/).waitFor();
    assert.equal(await restart.count(), 0, 'half a download is not an update');

    sw = { version: 'v3', status: 200 };
    await search.click();
    await restart.getByRole('button', { name: 'Neu starten' }).click();
    await search.waitFor();
    assert.equal(await restart.count(), 0);
    assert.ok((await page.evaluate(() => caches.keys())).some((k) => k.endsWith('-v3')));
    await search.click();
    await box.getByText('Du hast die neueste Version.').waitFor();
  } finally {
    await browser.close();
    server.closeAllConnections();
    server.close();
  }
});
