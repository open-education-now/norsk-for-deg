/**
 * E2E (1.2.0): recordings made again replace the ones stored on the phone. Stored recordings are never loaded again
 * under their old name, so a phone would have kept the cut-off German words for ever. Prerequisite: npm run build.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { audioFile } from '../../src/domain/prerender.ts';

test('Phone app: a new recording replaces the stored one, offline the stored one is played', async () => {
  const sw = path.resolve('dist/public/app/sw.js');
  assert.ok(fs.existsSync(sw), 'Bitte zuerst npm run build ausführen');
  // only the service worker with its recordings part – no app files to install
  const code = fs.readFileSync(sw, 'utf8').replace(/const FILES = \[[^\n]*\];/, 'const FILES = [];');
  let sound = 'alt';
  let down = false;
  const asked: string[] = [];
  const server = http.createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://x');
    if (url.pathname === '/') return void res.writeHead(200, { 'Content-Type': 'text/html' }).end('<!doctype html><title>x</title>');
    if (url.pathname === '/sw.js') return void res.writeHead(200, { 'Content-Type': 'text/javascript' }).end(code);
    if (url.pathname.startsWith('/audio-de/')) {
      asked.push(req.url!);
      if (down) return void req.socket.destroy();
      return void res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'max-age=600' }).end(sound);
    }
    res.writeHead(404).end();
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(`http://localhost:${(server.address() as { port: number }).port}/`);
    await page.evaluate(() => navigator.serviceWorker.register('./sw.js').then(() => undefined));
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    const play = (file: string): Promise<string> => page.evaluate((f) => fetch(`./audio-de/${f}`).then((r) => r.text()), file);
    const stored = (): Promise<string[]> =>
      page.evaluate(async () => (await (await caches.open('norsk-audio-1')).keys()).map((r) => r.url.split('/').pop()!));

    assert.equal(await play(audioFile('abc')), 'alt');
    assert.equal(await play(audioFile('abc')), 'alt');
    assert.equal(asked.length, 1, 'stored after the first time');

    sound = 'neu';
    const again = audioFile('abc', { abc: '1a2b3c4d' });
    down = true;
    assert.equal(await play(again), 'alt', 'without internet rather the old recording than none');
    down = false;
    assert.equal(await play(again), 'neu');
    assert.deepEqual(await stored(), ['abc.mp3?r=1a2b3c4d'], 'the old file is gone');
    down = true;
    assert.equal(await play(again), 'neu', 'stored for offline use');
    // Safari loads sound in pieces
    const part = await page.evaluate((f) => fetch(`./audio-de/${f}`, { headers: { Range: 'bytes=0-1' } }).then(async (r) => `${r.status} ${await r.text()}`), again);
    assert.equal(part, '206 ne');
  } finally {
    await browser.close();
    server.close();
  }
});
