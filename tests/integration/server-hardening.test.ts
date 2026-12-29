/**
 * Low findings of the review of 2026-12-29 (server): host name check, limits that forget and count once, speech output
 * queue, formulas in the CSV export. The AI answers come from a TEST MOCK, Piper is the test double tests/fixtures/fake-piper.mjs.
 */
import '../../src/course/use-norwegian.ts';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import * as z from 'zod';
import { Client, startTestApp } from '../server-helpers.ts';
import { RateLimiter } from '../../src/server/auth.ts';
import { loadConfig } from '../../src/server/config.ts';
import { HttpError, hostAllowed } from '../../src/server/http.ts';
import { csvSafe } from '../../src/server/routes.ts';
import { MAX_TTS_WAITING, TtsBusyError, TtsService } from '../../src/server/tts.ts';
import type { AiProvider, AiRequest, AiResponse } from '../../src/ai/provider.ts';

/** TEST MOCK: always answers with the same valid JSON. */
class MockProvider implements AiProvider {
  readonly name = 'test-mock';
  calls = 0;
  async complete(req: AiRequest): Promise<AiResponse> {
    this.calls++;
    return { text: '{"ok":true}', inputTokens: 10, outputTokens: 5, model: req.model };
  }
}

const mock = new MockProvider();
let app: Awaited<ReturnType<typeof startTestApp>>;
let dir: string;

before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vennskap-hardening-'));
  fs.mkdirSync(path.join(dir, 'voices'));
  fs.writeFileSync(path.join(dir, 'voices', 'no_NO-talesyntese-medium.onnx'), 'x');
  fs.writeFileSync(path.join(dir, 'voices', 'no_NO-talesyntese-medium.onnx.json'), '{}');
  app = await startTestApp({ aiProvider: mock, env: { AI_PROVIDER: 'ollama', AI_RATE_LIMIT_PER_MINUTE: '3', ALLOWED_HOSTS: 'lernen.beispiel, Zweiter.Name' } });
});
after(async () => {
  await app.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

const status = (fn: () => void): number | null => {
  try {
    fn();
    return null;
  } catch (e) {
    return e instanceof HttpError ? e.status : -1;
  }
};

test('Rate limiter forgets keys whose window is over, and a look ahead does not count', () => {
  const limiter = new RateLimiter(2, 1000);
  for (let i = 0; i < 500; i++) limiter.check(`name${i}`, undefined, 0);
  assert.equal(limiter.size, 500);
  limiter.check('later', undefined, 5000);
  assert.equal(limiter.size, 1, 'expired keys are gone');
  for (let i = 0; i < 10; i++) assert.equal(status(() => limiter.peek('later', undefined, 5000)), null);
  limiter.check('later', undefined, 5001);
  assert.equal(status(() => limiter.peek('later', undefined, 5002)), 429);
  assert.equal(status(() => limiter.check('later', undefined, 5002)), 429);
  assert.equal(status(() => limiter.check('later', undefined, 7000)), null, 'free again after the window');
});

test('AI limit counts once per request to the model, not per check ahead of it', async () => {
  const c = new Client(app.base);
  const id = (await c.post('/api/auth/register', { username: 'kilimit', password: 'geheim123', displayName: 'Kari' })).data.user.id as string;
  const ask = () => app.ai.structured(id, { feature: 'test', tier: 'light', system: 's', messages: [{ role: 'user', content: 'x' }], schema: z.object({ ok: z.boolean() }), maxTokens: 50 });
  for (let i = 0; i < 10; i++) app.ai.assertAvailable(id);
  for (let i = 0; i < 3; i++) {
    app.ai.assertAvailable(id);
    assert.deepEqual((await ask()).data, { ok: true });
  }
  assert.equal(mock.calls, 3);
  assert.equal(status(() => app.ai.assertAvailable(id)), 429, 'the check ahead reports the limit');
  await assert.rejects(ask(), (e: unknown) => e instanceof HttpError && e.status === 429);
  assert.equal(mock.calls, 3, 'no further request to the model');
});

test('Host names: localhost, addresses, the PC and listed names are accepted, foreign names are not', () => {
  for (const h of ['localhost:3000', 'LOCALHOST', 'app.localhost:3000', '127.0.0.1:3000', '192.168.178.20:3443', '[::1]:3000', 'mein-pc', 'Mein-PC:3000', 'mein-pc.fritz.box:3000', 'mein-pc.local', undefined])
    assert.equal(hostAllowed(h, 'Mein-PC'), true, String(h));
  for (const h of ['boese.example:3000', 'mein-pc.boese.example', '127.0.0.1.boese.example:3000', 'localhost.boese.example', 'xlocalhost', '[boese]:3000', ''])
    assert.equal(hostAllowed(h, 'Mein-PC'), h === '', String(h));
  assert.equal(hostAllowed('lernen.beispiel:3000', 'Mein-PC', ['lernen.beispiel']), true);
  assert.equal(hostAllowed('boese.example', '', ['']), false);
});

/** Request with a freely chosen Host header (fetch does not allow that). */
function withHost(host: string, method = 'GET', pathname = '/api/auth/status'): Promise<number> {
  return new Promise((resolve, reject) => {
    const u = new URL(app.base);
    const req = http.request({ host: u.hostname, port: u.port, method, path: pathname, headers: { host, 'x-requested-with': 'norsk-app' } }, (res) => {
      res.resume();
      res.on('end', () => resolve(res.statusCode ?? 0));
    });
    req.on('error', reject);
    req.end();
  });
}

test('A website under a foreign name does not reach the server (DNS rebinding), names from ALLOWED_HOSTS do', async () => {
  assert.equal(await withHost('boese.example:3000'), 421);
  assert.equal(await withHost('boese.example:3000', 'POST', '/api/auth/login'), 421);
  assert.equal(await withHost('boese.example', 'GET', '/'), 421, 'pages as well');
  assert.equal(await withHost('localhost:3000'), 200);
  assert.equal(await withHost('192.168.178.20:3000'), 200);
  assert.equal(await withHost('lernen.beispiel:3000'), 200);
  assert.equal(await withHost('zweiter.name'), 200);
  assert.equal(await withHost(`${os.hostname()}:3000`), 200);
});

test('Sign-in attempts of one address are limited in total, whatever the name', async () => {
  const c = new Client(app.base);
  await c.post('/api/auth/register', { username: 'echt', password: 'geheim123', displayName: 'Eva' });
  // unknown names get the same answer as a wrong password
  for (let i = 0; i < 49; i++) {
    const r = await c.post('/api/auth/login', { username: `erfunden${i}`, password: 'irgendwas1' });
    assert.equal(r.status, 401);
    assert.equal(r.data.code, 'bad_credentials');
  }
  assert.equal((await c.post('/api/auth/login', { username: 'echt', password: 'geheim123' })).status, 200);
  assert.equal((await c.post('/api/auth/login', { username: 'echt', password: 'geheim123' })).status, 429);
});

test('CSV export: fields that a spreadsheet would run as a formula get an apostrophe', async () => {
  assert.equal(csvSafe('=HYPERLINK("http://boese.example")'), '\'=HYPERLINK("http://boese.example")');
  for (const s of ['+1', '-ig', '@SUM(A1)', '\t=1', '\r=1']) assert.equal(csvSafe(s), `'${s}`);
  for (const s of ['hus', 'å være', 'a=b', '', 'e-post']) assert.equal(csvSafe(s), s);
  const c = new Client(app.base);
  await c.post('/api/auth/register', { username: 'tabelle', password: 'geheim123', displayName: 'Tor' });
  const imported = await c.post('/api/vocabulary/import', { csv: 'lemma;bedeutung\nformelord;=1+1\n' });
  assert.equal(imported.data.created, 1, JSON.stringify(imported.data));
  const csv = (await c.get<string>('/api/vocabulary/export.csv')).data;
  assert.ok(csv.includes('"\'=1+1"'), csv);
  assert.ok(!csv.includes(';"=1+1"'));
});

test('Backups of the phone app: only a few imports per account and hour', async () => {
  const c = new Client(app.base);
  await c.post('/api/auth/register', { username: 'vielimport', password: 'geheim123', displayName: 'Vera' });
  for (let i = 0; i < 10; i++) assert.equal((await c.post('/api/import/phone', { hallo: 1 })).status, 400);
  assert.equal((await c.post('/api/import/phone', { hallo: 1 })).status, 429);
  const other = new Client(app.base);
  await other.post('/api/auth/register', { username: 'ruhigimport', password: 'geheim123', displayName: 'Rolf' });
  assert.equal((await other.post('/api/import/phone', { hallo: 1 })).status, 400, 'other accounts are not slowed down');
});

test('Speech output: the queue is limited, the cache is limited while running, known texts are recognised', async () => {
  const cacheDir = path.join(dir, 'cache');
  const config = loadConfig({ DATABASE_PATH: ':memory:', ANTHROPIC_API_KEY: '', PIPER_PATH: path.resolve('tests/fixtures/fake-piper.mjs'), PIPER_VOICES_DIR: path.join(dir, 'voices'), TTS_CACHE_DIR: cacheDir, TTS_CACHE_MAX_MB: '0.01' });
  const tts = new TtsService(config);
  assert.equal(tts.available, true);
  assert.equal(tts.cached('Hei på deg'), false);
  // two run, MAX_TTS_WAITING wait, everything beyond is refused at once
  const total = 2 + MAX_TTS_WAITING + 5;
  const results = await Promise.allSettled(Array.from({ length: total }, (_, i) => tts.synthesize(`Setning nummer ${i}`)));
  const refused = results.filter((r) => r.status === 'rejected');
  assert.equal(refused.length, 5);
  assert.ok(refused.every((r) => r.status === 'rejected' && r.reason instanceof TtsBusyError));
  assert.equal(tts.cached('Setning nummer 0'), true);
  assert.equal(tts.cached('Setning nummer 0', 0, 0.7), false, 'another speed is a new file');
  // 50 new files trigger the clean-up: the folder is back below its limit (10 kB) without a restart
  for (let i = 0; i < 30; i++) await tts.synthesize(`Enda en setning ${i}`);
  const size = fs.readdirSync(cacheDir).reduce((a, f) => a + fs.statSync(path.join(cacheDir, f)).size, 0);
  const all = fs.readdirSync(cacheDir).length;
  assert.ok(all < 52, `files left: ${all}`);
  assert.ok(size < 60_000, `cache size ${size}`);
});
