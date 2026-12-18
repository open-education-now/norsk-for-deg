/**
 * Speech output via Piper – with a TEST DOUBLE instead of the real program
 * (tests/fixtures/fake-piper.mjs). Checked is the processing in the server:
 * detection of the voices, cache, speed, byte ranges (iPhone), access protection,
 * umlauts as \u escapes and falling back on a broken additional voice.
 * The real Piper and the sound quality are NOT tested here.
 */
import '../../src/course/use-norwegian.ts';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Client, startTestApp } from '../server-helpers.ts';
import { lengthScale, normalizeTtsText, asciiJson } from '../../src/server/tts.ts';

let app: Awaited<ReturnType<typeof startTestApp>>;
let c: Client;
let dir: string;
const calls = (): { args: string[]; input: string }[] =>
  fs.existsSync(path.join(dir, 'voices', 'calls.jsonl'))
    ? fs.readFileSync(path.join(dir, 'voices', 'calls.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l))
    : [];

before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'norsk-tts-'));
  fs.mkdirSync(path.join(dir, 'voices'));
  // The order should not depend on file names: Talesyntese first
  for (const id of ['nb_NO-vox-medium', 'no_NO-talesyntese-medium']) {
    fs.writeFileSync(path.join(dir, 'voices', `${id}.onnx`), 'x');
    fs.writeFileSync(path.join(dir, 'voices', `${id}.onnx.json`), '{}');
  }
  app = await startTestApp({
    env: { PIPER_PATH: path.resolve('tests/fixtures/fake-piper.mjs'), PIPER_VOICES_DIR: path.join(dir, 'voices'), TTS_CACHE_DIR: path.join(dir, 'cache') },
  });
  c = new Client(app.base);
  await c.post('/api/auth/register', { username: 'tts', password: 'geheim123', displayName: 'TTS' });
});
after(async () => {
  await app.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

test('Helper functions: speed, text, ASCII JSON', () => {
  assert.equal(lengthScale(0.9), 1);
  assert.ok(lengthScale(0.7) > 1.2);
  assert.ok(lengthScale(1.1) < 0.85);
  assert.equal(normalizeTtsText('  Das ist **wichtig**\n und gut. '), 'Das ist wichtig und gut.');
  assert.equal(asciiJson({ text: 'Nå blir det bra' }), '{"text":"N\\u00e5 blir det bra"}');
});

test('Server reports Piper voices and returns WAV – with cache and speed', async () => {
  const me = (await c.get('/api/me')).data;
  assert.deepEqual(me.tts, { server: true, voices: ['Mann 1 (Talesyntese)', 'Mann (Vox)'] });

  const url = `/api/tts?${new URLSearchParams({ text: 'Hei! Nå skal vi høre på norsk.', voice: '0', rate: '0.7' })}`;
  const r1 = await fetch(app.base + url, { headers: { cookie: c.cookie } });
  assert.equal(r1.status, 200);
  assert.equal(r1.headers.get('content-type'), 'audio/wav');
  assert.equal(r1.headers.get('accept-ranges'), 'bytes');
  const body = Buffer.from(await r1.arrayBuffer());
  assert.equal(body.subarray(0, 4).toString(), 'RIFF');
  const first = calls();
  assert.equal(first.length, 1);
  assert.match(first[0]!.args.join(' '), /no_NO-talesyntese-medium\.onnx/);
  assert.equal(first[0]!.args[first[0]!.args.indexOf('--length_scale') + 1], String(lengthScale(0.7)));
  assert.match(first[0]!.input, /N\\u00e5 skal vi h\\u00f8re/, 'Umlaute als \\u-Escapes (Windows-Codepage)');

  // the second request comes from the cache
  const r2 = await fetch(app.base + url, { headers: { cookie: c.cookie } });
  assert.equal(r2.status, 200);
  assert.equal(calls().length, 1);

  // byte range (Safari/iPhone)
  const r3 = await fetch(app.base + url, { headers: { cookie: c.cookie, range: 'bytes=0-1' } });
  assert.equal(r3.status, 206);
  assert.equal(r3.headers.get('content-range'), `bytes 0-1/${body.length}`);
  assert.equal(Buffer.from(await r3.arrayBuffer()).toString(), 'RI');

  // second voice for the second person in the dialogue
  await fetch(app.base + `/api/tts?${new URLSearchParams({ text: 'Takk!', voice: '1' })}`, { headers: { cookie: c.cookie } });
  assert.match(calls().at(-1)!.args.join(' '), /nb_NO-vox-medium\.onnx/);
});

test('Multi-speaker model (nvcc): all ten voices, female first, Piper gets the speaker number (0.15.5/0.15.7)', async () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'norsk-tts-nvcc-'));
  fs.mkdirSync(path.join(d, 'voices'));
  for (const id of ['no_NO-talesyntese-medium', 'no_NO-nvcc-medium']) {
    fs.writeFileSync(path.join(d, 'voices', `${id}.onnx`), 'x');
    fs.writeFileSync(path.join(d, 'voices', `${id}.onnx.json`), '{}');
  }
  const app4 = await startTestApp({ env: { PIPER_PATH: path.resolve('tests/fixtures/fake-piper.mjs'), PIPER_VOICES_DIR: path.join(d, 'voices'), TTS_CACHE_DIR: path.join(d, 'cache') } });
  try {
    const c4 = new Client(app4.base);
    await c4.post('/api/auth/register', { username: 'tts4', password: 'geheim123', displayName: 'TTS4' });
    const me = (await c4.get('/api/me')).data;
    assert.deepEqual(me.tts.voices, ['Frau 1 (Nvcc)', 'Mann 1 (Talesyntese)', 'Frau 2 (Nvcc)', 'Mann 2 (Nvcc)', 'Frau 3 (Nvcc)', 'Mann 3 (Nvcc)', 'Frau 4 (Nvcc)', 'Mann 4 (Nvcc)', 'Frau 5 (Nvcc)', 'Mann 5 (Nvcc)', 'Mann 6 (Nvcc)']);
    const log = (): string[] => fs.readFileSync(path.join(d, 'voices', 'calls.jsonl'), 'utf8').trim().split('\n').map((l) => (JSON.parse(l) as { args: string[] }).args.join(' '));
    await fetch(app4.base + `/api/tts?${new URLSearchParams({ text: 'Hei!', voice: '0' })}`, { headers: { cookie: c4.cookie } });
    assert.match(log().at(-1)!, /no_NO-nvcc-medium\.onnx.*--speaker 1/);
    await fetch(app4.base + `/api/tts?${new URLSearchParams({ text: 'Hei!', voice: '1' })}`, { headers: { cookie: c4.cookie } });
    assert.match(log().at(-1)!, /talesyntese/);
    assert.doesNotMatch(log().at(-1)!, /--speaker/);
  } finally {
    await app4.close();
    fs.rmSync(d, { recursive: true, force: true });
  }
});

test('Access protection and input validation', async () => {
  assert.equal((await fetch(app.base + '/api/tts?text=Hei')).status, 401);
  assert.equal((await fetch(app.base + '/api/tts?text=', { headers: { cookie: c.cookie } })).status, 400);
  assert.equal((await fetch(app.base + `/api/tts?text=${'a'.repeat(801)}`, { headers: { cookie: c.cookie } })).status, 400);
});

test('Broken additional voice: server falls back to the default voice', async () => {
  fs.renameSync(path.join(dir, 'voices', 'nb_NO-vox-medium.onnx'), path.join(dir, 'voices', 'nb_NO-vox-medium.onnx.bak'));
  fs.writeFileSync(path.join(dir, 'voices', 'nb_NO-kaputt.onnx'), 'x');
  fs.writeFileSync(path.join(dir, 'voices', 'nb_NO-kaputt.onnx.json'), '{}');
  const app2 = await startTestApp({ env: { PIPER_PATH: path.resolve('tests/fixtures/fake-piper.mjs'), PIPER_VOICES_DIR: path.join(dir, 'voices'), TTS_CACHE_DIR: path.join(dir, 'cache2') } });
  try {
    const c2 = new Client(app2.base);
    await c2.post('/api/auth/register', { username: 'tts2', password: 'geheim123', displayName: 'TTS2' });
    const r = await fetch(app2.base + `/api/tts?${new URLSearchParams({ text: 'Ha det bra!', voice: '1' })}`, { headers: { cookie: c2.cookie } });
    assert.equal(r.status, 200);
    const last2 = calls().slice(-2).map((x) => x.args.join(' '));
    assert.match(last2[0]!, /kaputt/);
    assert.match(last2[1]!, /talesyntese/);
  } finally {
    await app2.close();
  }
});

test('Without Piper: browser voices, the interface reports „not set up“', async () => {
  const app3 = await startTestApp({ env: { PIPER_PATH: path.join(dir, 'gibt-es-nicht.exe'), PIPER_VOICES_DIR: path.join(dir, 'voices') } });
  try {
    const c3 = new Client(app3.base);
    await c3.post('/api/auth/register', { username: 'tts3', password: 'geheim123', displayName: 'TTS3' });
    assert.deepEqual((await c3.get('/api/me')).data.tts, { server: false, voices: [] });
    const r = await fetch(app3.base + '/api/tts?text=Hei', { headers: { cookie: c3.cookie } });
    assert.equal(r.status, 404);
  } finally {
    await app3.close();
  }
});
