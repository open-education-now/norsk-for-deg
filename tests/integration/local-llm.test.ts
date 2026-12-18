/**
 * Open-source AI via an OpenAI-compatible interface (Ollama, LM Studio, llama.cpp).
 * A TEST MOCK HTTP server imitates the interface. A real model (e.g. Gemma
 * or Llama in Ollama) was NOT run here – checked are the adapter including
 * configuration, error handling and free operation without budget lock.
 */
import '../../src/course/use-norwegian.ts';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { Client, startTestApp } from '../server-helpers.ts';
import { loadConfig } from '../../src/server/config.ts';
import { createProvider } from '../../src/server/app.ts';
import { extractJson, OpenAICompatibleProvider } from '../../src/ai/provider.ts';

interface Captured {
  url: string;
  body: { model: string; messages: { role: string; content: string }[]; response_format?: { type: string }; max_tokens: number; stream?: boolean; reasoning_effort?: string };
}
const captured: Captured[] = [];
let reply: { status: number; body: unknown } = { status: 200, body: {} };
let mockServer: http.Server;
let mockUrl = '';

const tutorJson = {
  reply: 'Nesten! Etter «har» kommer partisippet: «Jeg har jobbet i dag.»',
  corrections: [{ original: 'Jeg har jobbe i dag', corrected: 'Jeg har jobbet i dag', explanation: 'Perfekt = har + Partizip.', category: 'verb_past', kind: 'error' }],
  vocabulary_suggestions: [],
  exercise_suggestion: { category: 'verb_past', description: 'Perfekt üben' },
  uncertainty: null,
};
const ok = (content: string) => ({ status: 200, body: { model: 'borealis-test', choices: [{ message: { role: 'assistant', content } }], usage: { prompt_tokens: 900, completion_tokens: 300 } } });

before(async () => {
  mockServer = http.createServer((req, res) => {
    let raw = '';
    req.on('data', (c: Buffer) => (raw += c.toString()));
    req.on('end', () => {
      const parsed = JSON.parse(raw || '{}');
      captured.push({ url: req.url ?? '', body: parsed });
      // Streaming (0.15.0): answer in small pieces as server-sent events, like Ollama with stream: true
      const content = (reply.body as { choices?: { message?: { content?: string } }[] }).choices?.[0]?.message?.content;
      if (parsed.stream && reply.status === 200 && typeof content === 'string') {
        res.writeHead(200, { 'content-type': 'text/event-stream' });
        void (async () => {
          for (let i = 0; i < content.length; i += 7) {
            res.write(`data: ${JSON.stringify({ model: 'borealis-test', choices: [{ delta: { content: content.slice(i, i + 7) } }] })}\n\n`);
            await new Promise((r) => setTimeout(r, 3));
          }
          res.write(`data: ${JSON.stringify({ choices: [], usage: { prompt_tokens: 900, completion_tokens: 300 } })}\n\n`);
          res.end('data: [DONE]\n\n');
        })();
        return;
      }
      res.writeHead(reply.status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(reply.body));
    });
  });
  await new Promise<void>((r) => mockServer.listen(0, '127.0.0.1', r));
  mockUrl = `http://127.0.0.1:${(mockServer.address() as AddressInfo).port}/v1`;
});
after(async () => {
  await new Promise<void>((r) => mockServer.close(() => r()));
});

test('Configuration: AI_PROVIDER=ollama uses local defaults, free, no key needed', () => {
  const c = loadConfig({ AI_PROVIDER: 'ollama', ANTHROPIC_API_KEY: '', AI_MODEL: undefined, AI_BASE_URL: undefined });
  assert.equal(c.aiConfigured, true);
  assert.equal(c.ai.baseUrl, 'http://127.0.0.1:11434/v1');
  assert.equal(c.ai.model, 'gemma3:12b');
  assert.equal(c.ai.free, true);
  assert.ok(createProvider(c) instanceof OpenAICompatibleProvider);
  const none = loadConfig({ AI_PROVIDER: undefined, ANTHROPIC_API_KEY: '' });
  assert.equal(none.aiConfigured, false);
  assert.equal(createProvider(none), null);
});

test('Adapter: request format (system message, JSON mode) and answer parsing', async () => {
  reply = ok('{"a": 1}');
  const p = new OpenAICompatibleProvider('ollama', mockUrl, 5000, undefined, true);
  const r = await p.complete({ model: 'llama3.1:8b', system: 'SYS', messages: [{ role: 'user', content: 'Hei' }], maxTokens: 100, temperature: 0.2 });
  const last = captured.at(-1)!;
  assert.equal(last.url, '/v1/chat/completions');
  assert.equal(last.body.model, 'llama3.1:8b');
  assert.deepEqual(last.body.messages[0], { role: 'system', content: 'SYS' });
  assert.equal(last.body.response_format?.type, 'json_object');
  // 0.15.0: thinking off for Ollama (gemma4 otherwise returned truncated JSON)
  assert.equal(last.body.reasoning_effort, 'none');
  assert.equal(r.text, '{"a": 1}');
  assert.equal(r.inputTokens, 900);
});

test('Adapter: understandable errors for a missing model and a server that is not running', async () => {
  reply = { status: 404, body: { error: { message: 'model "borealis" not found, try pulling it first' } } };
  const p = new OpenAICompatibleProvider('ollama', mockUrl, 5000, undefined, true);
  await assert.rejects(p.complete({ model: 'borealis', system: '', messages: [], maxTokens: 10 }), /ollama pull borealis/);
  const down = new OpenAICompatibleProvider('ollama', 'http://127.0.0.1:1/v1', 2000, undefined, true);
  await assert.rejects(down.complete({ model: 'x', system: '', messages: [], maxTokens: 10 }), /Läuft Ollama\?/);
});

test('JSON extraction ignores <think> sections of reasoning models', () => {
  assert.deepEqual(extractJson('<think>Ich denke {nach}…</think>\n{"ok": true}'), { ok: true });
});

test('Whole app with Ollama configuration: tutor works, no budget lock, costs 0', async () => {
  const app = await startTestApp({ aiProvider: undefined, env: { AI_PROVIDER: 'ollama', AI_BASE_URL: mockUrl, AI_MODEL: 'borealis-test', AI_MODEL_LIGHT: 'borealis-test-small' } });
  try {
    // startTestApp sets aiProvider to null by default – here use the real adapter from the configuration
    const c = new Client(app.base);
    await c.post('/api/auth/register', { username: 'llama', password: 'geheim123', displayName: 'Llama' });
    const me = (await c.get('/api/me')).data;
    assert.equal(me.ai.configured, true);
    const settings = me.settings;
    await c.req('PUT', '/api/settings', { ...settings, monthlyBudgetUsd: 0 });
    const conv = (await c.post('/api/tutor/conversations', {})).data;
    reply = ok('```json\n' + JSON.stringify(tutorJson) + '\n```');
    const r = await c.post(`/api/tutor/conversations/${conv.id}/messages`, { text: 'Jeg har jobbe i dag.' });
    assert.equal(r.status, 200, JSON.stringify(r.data));
    assert.match(r.data.reply, /jobbet/);
    assert.equal(captured.at(-1)!.body.model, 'borealis-test');
    const st = (await c.get('/api/ai/status')).data;
    assert.equal(st.free, true);
    assert.equal(st.budgetReached, false);
    assert.equal(st.monthSpentUsd, 0);
    assert.equal(st.provider, 'ollama');
    assert.equal((await c.get('/api/errors')).data[0].category, 'verb_past');
  } finally {
    await app.close();
  }
});

test('Streaming (0.15.0): adapter returns intermediate states, final text and tokens match', async () => {
  reply = ok(JSON.stringify(tutorJson));
  const p = new OpenAICompatibleProvider('ollama', mockUrl, 5000, undefined, true);
  const seen: string[] = [];
  const r = await p.complete({ model: 'x', system: 'S', messages: [{ role: 'user', content: 'Hei' }], maxTokens: 100, onDelta: (t) => seen.push(t) });
  assert.equal(captured.at(-1)!.body.stream, true);
  assert.ok(seen.length > 5, 'mehrere Zwischenstände');
  assert.ok(seen.every((t, i) => i === 0 || t.length >= seen[i - 1]!.length), 'Text wächst');
  assert.equal(r.text, JSON.stringify(tutorJson));
  assert.equal(r.outputTokens, 300);
});

test('Streaming (0.15.0): tutor answer word by word via ?stream=1, checked result at the end', async () => {
  const app = await startTestApp({ aiProvider: undefined, env: { AI_PROVIDER: 'ollama', AI_BASE_URL: mockUrl, AI_MODEL: 'borealis-test', AI_MODEL_LIGHT: 'borealis-test-small' } });
  try {
    const c = new Client(app.base);
    await c.post('/api/auth/register', { username: 'stream', password: 'geheim123', displayName: 'Silje' });
    await c.req('PUT', '/api/settings', { ...(await c.get('/api/me')).data.settings, tutorLanguage: 'no' });
    const conv = (await c.post('/api/tutor/conversations', {})).data;
    reply = ok(JSON.stringify(tutorJson));
    const res = await fetch(`${app.base}/api/tutor/conversations/${conv.id}/messages?stream=1`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-requested-with': 'norsk-app', cookie: c.cookie },
      body: JSON.stringify({ text: 'Jeg har jobbe i dag.' }),
    });
    assert.match(res.headers.get('content-type') ?? '', /ndjson/);
    const events = (await res.text()).trim().split('\n').map((l) => JSON.parse(l) as { t: string; text?: string; result?: { reply: string } });
    const deltas = events.filter((e) => e.t === 'delta');
    assert.ok(deltas.length > 3, `Zwischenstände: ${deltas.length}`);
    assert.ok(tutorJson.reply.startsWith(deltas[0]!.text!), 'erster Zwischenstand ist der Anfang der Antwort');
    assert.equal(deltas.at(-1)!.text, tutorJson.reply);
    const done = events.at(-1)!;
    assert.equal(done.t, 'done');
    assert.equal(done.result!.reply, tutorJson.reply);
    // unchanged without stream
    reply = ok(JSON.stringify(tutorJson));
    assert.equal((await c.post(`/api/tutor/conversations/${conv.id}/messages`, { text: 'Takk' })).data.reply, tutorJson.reply);
  } finally {
    await app.close();
  }
});

