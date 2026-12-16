/**
 * AI tutor of the phone app with the person's own key (0.31.0). No real provider is called: a test double answers for the
 * model, and for the request format `fetch` is replaced. Real keys/providers were not tested.
 */
import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { AnthropicProvider, type AiProvider, type AiRequest } from '../../src/server/ai/provider.ts';
import { AiUnavailableError } from '../../src/server/ai/provider.ts';
import { LocalAi } from '../../src/client/local/ai.ts';
import { createProvider, listModels, suggestModel } from '../../src/client/local/ai-provider.ts';
import { cleanKey, maskKey } from '../../src/client/local/ai-settings.ts';
import { emptyData, LocalBackend, validateBackup } from '../../src/client/local/backend.ts';
import { phoneBackupSchema } from '../../src/server/services/phone-import.ts';

class FakeModel implements AiProvider {
  readonly name = 'test double';
  requests: AiRequest[] = [];
  constructor(private answers: (object | string | Error)[]) {}
  async complete(req: AiRequest) {
    this.requests.push(req);
    const a = this.answers.shift();
    if (a === undefined) throw new Error('no answer prepared');
    if (a instanceof Error) throw a;
    return { text: typeof a === 'string' ? a : JSON.stringify(a), inputTokens: 10, outputTokens: 5, model: 'test-model' };
  }
}

function setup(answers: (object | string | Error)[]) {
  const backend = new LocalBackend(emptyData());
  backend.data.profile.displayName = 'Kari';
  const model = new FakeModel(answers);
  let saves = 0;
  const ai = new LocalAi(backend, async (change) => (saves++, change(backend)), () => 'de', () => ({ provider: model, model: 'test-model' }));
  const call = <T,>(method: string, path: string, body?: unknown): Promise<T> => {
    const r = ai.handle(method, path, body);
    assert.ok(r, `${method} ${path} is an AI route`);
    return r as Promise<T>;
  };
  return { backend, model, call, ai, saves: () => saves };
}

const reply = (text: string, extra: object = {}) => ({ reply: text, corrections: [], vocabulary_suggestions: [], exercise_suggestion: null, uncertainty: null, ...extra });
const mistake = { original: 'Jeg har jobbe', corrected: 'Jeg har jobbet', explanation: 'Nach „har“ steht das Partizip.', category: 'verb_tense', kind: 'error' };
type Shown = { conversation: { title: string; scenario: object | null }; messages: { role: string; content: string; structured: { corrections?: object[]; exercise_suggestion?: object | null } | null }[] };

test('phone tutor: message, correction and mistake journal – with the same instructions as on the PC', async () => {
  const { backend, model, call } = setup([reply('Fast richtig! Nach „har“ kommt das Partizip.', { corrections: [mistake] })]);
  const { id } = await call<{ id: string }>('POST', '/api/tutor/conversations', { mode: 'free' });
  await call('POST', `/api/tutor/conversations/${id}/messages`, { text: 'Korrigiere: Jeg har jobbe i dag.' });
  const c = await call<Shown>('GET', `/api/tutor/conversations/${id}`);
  assert.deepEqual(c.messages.map((m) => m.role), ['user', 'assistant']);
  assert.equal(c.messages[1]!.structured?.corrections?.length, 1);
  assert.match(c.conversation.title, /^Korrigiere/);
  assert.equal(backend.data.errors.length, 1, 'the mistake is in the mistake journal');
  assert.equal(backend.data.errors[0]!.source, 'tutor');
  const sys = model.requests[0]!.system;
  assert.match(sys, /Kari/);
  assert.match(sys, /noch keine Lektion abgeschlossen/, 'before the first lesson no exercises (as on the server)');
  assert.match(sys, /a0-01/, 'lesson list is part of the context');
});

test('phone tutor: the history goes along, the newest message only once', async () => {
  const { model, call } = setup([reply('Hei! Wie kann ich dir helfen?'), reply('„Takk“ heißt danke.')]);
  const { id } = await call<{ id: string }>('POST', '/api/tutor/conversations', {});
  await call('POST', `/api/tutor/conversations/${id}/messages`, { text: 'Hallo Tutor' });
  await call('POST', `/api/tutor/conversations/${id}/messages`, { text: 'Was heißt danke?' });
  const m = model.requests[1]!.messages;
  assert.deepEqual(m.map((x) => x.role), ['user', 'assistant', 'user']);
  assert.equal(m.filter((x) => x.content.includes('Was heißt danke?')).length, 1);
});

test('phone tutor: no answer → understandable error, the own message is taken back (no duplicate on „send again“)', async () => {
  const { call, backend } = setup([new AiUnavailableError('Die KI ist nicht erreichbar. Für den KI-Tutor brauchst du Internet.', 'network')]);
  const { id } = await call<{ id: string }>('POST', '/api/tutor/conversations', {});
  await assert.rejects(call('POST', `/api/tutor/conversations/${id}/messages`, { text: 'Hei' }), /brauchst du Internet/);
  assert.equal(backend.data.conversations![0]!.messages.length, 0);
});

test('phone tutor: invalid output is repaired once and never stored', async () => {
  const ok = setup(['kein JSON', reply('Gern!')]);
  const a = await ok.call<{ id: string }>('POST', '/api/tutor/conversations', {});
  await ok.call('POST', `/api/tutor/conversations/${a.id}/messages`, { text: 'Hei' });
  assert.equal(ok.model.requests.length, 2);
  const bad = setup(['kein JSON', '{"falsch":1}']);
  const b = await bad.call<{ id: string }>('POST', '/api/tutor/conversations', {});
  await assert.rejects(bad.call('POST', `/api/tutor/conversations/${b.id}/messages`, { text: 'Hei' }), /ungültig/);
  assert.equal(bad.backend.data.conversations![0]!.messages.length, 0);
});

test('phone tutor: a suggested lesson respects the learning path', async () => {
  const sug = (lesson_id: string | null) => reply('Das passt zu einer Lektion.', { exercise_suggestion: { category: 'other', description: 'Mehr dazu in der Lektion.', lesson_id } });
  const { call } = setup([sug('c1-05'), sug('a0-01'), sug(null)]);
  const { id } = await call<{ id: string }>('POST', '/api/tutor/conversations', {});
  const ask = async (text: string) => (await call<{ structured: { exercise_suggestion: { locked: boolean; startLesson: boolean } | null } }>('POST', `/api/tutor/conversations/${id}/messages`, { text })).structured.exercise_suggestion;
  assert.equal((await ask('Dialekte?'))?.locked, true);
  const open = await ask('Begrüßung?');
  assert.equal(open?.locked, false);
  assert.equal(open?.startLesson, true, 'leads to the lesson – the phone app makes no AI exercises');
  assert.equal(await ask('Irgendwas?'), null);
});

test('phone tutor: role play starts by itself, review at the end, unknown exercises are rejected', async () => {
  const role = { role_reply: 'Hei! Hva vil du ha?', translation_de: 'Hallo! Was möchtest du haben?', help_de: null, corrections: [], vocabulary_suggestions: [], uncertainty: null };
  const { call, model, ai } = setup([role, { ...role, role_reply: 'Det blir førti kroner.', translation_de: 'Das macht vierzig Kronen.' }, { summary: 'Du hast höflich bestellt.', corrections: [], strengths: [], next_steps: [], focus_categories: [] }]);
  await assert.rejects(async () => ai.handle('POST', '/api/tutor/conversations', { scenarioId: 'sp:gibtsnicht' }), /nicht gefunden/);
  const { id } = await call<{ id: string }>('POST', '/api/tutor/conversations', { scenarioId: 'sp:kafe' });
  await call('POST', `/api/tutor/conversations/${id}/start`);
  await assert.rejects(call('POST', `/api/tutor/conversations/${id}/start`), /bereits begonnen/);
  await call('POST', `/api/tutor/conversations/${id}/messages`, { text: 'Jeg vil gjerne ha en kaffe.' });
  assert.equal(model.requests[1]!.messages[0]!.role, 'user', 'providers require the history to start with the person');
  await call('POST', `/api/tutor/conversations/${id}/review`);
  const c = await call<Shown>('GET', `/api/tutor/conversations/${id}`);
  assert.ok(c.conversation.scenario);
  assert.deepEqual(c.messages.map((m) => m.role), ['assistant', 'user', 'assistant', 'system_note']);
  await call('DELETE', `/api/tutor/conversations/${id}`);
  assert.equal((await call<object[]>('GET', '/api/tutor/conversations')).length, 0);
});

test('phone AI: conversations survive a backup, the PC accepts such a backup, other routes stay local', async () => {
  const { backend, call, ai } = setup([reply('Hei!')]);
  const { id } = await call<{ id: string }>('POST', '/api/tutor/conversations', {});
  await call('POST', `/api/tutor/conversations/${id}/messages`, { text: 'Hei' });
  const file = JSON.parse(JSON.stringify(backend.handle('GET', '/api/export', undefined).data));
  assert.equal(validateBackup(file).conversations?.[0]?.messages.length, 2);
  assert.ok(phoneBackupSchema.safeParse(file).success);
  for (const p of ['/api/dashboard', '/api/vocabulary', '/api/reading/texts']) assert.equal(ai.handle('GET', p, undefined), null);
  // AI exercises and specialist vocabulary only exist on the PC – no route here
  assert.equal(ai.handle('POST', '/api/ai/exercises', {}), null);
});

// ───────────── Request format and key ─────────────

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});
function captureFetch(status: number, body: object) {
  const calls: { url: string; init: RequestInit }[] = [];
  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
  }) as typeof fetch;
  return calls;
}
const KEY = 'test-schluessel-1234';
const req: AiRequest = { model: 'claude-sonnet-5-5', system: 'S', messages: [{ role: 'user', content: 'Hei' }], maxTokens: 1000, temperature: 0.5 };

test('Claude: no temperature (rejected since 2026-10-21), low effort with room for thinking, thinking blocks are ignored', async () => {
  const calls = captureFetch(200, { content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: '{"a":1}' }], stop_reason: 'end_turn', usage: { input_tokens: 3, cache_read_input_tokens: 7, output_tokens: 2 }, model: 'claude-sonnet-5-5' });
  const r = await new AnthropicProvider(KEY, 'https://api.anthropic.com', 1000).complete(req);
  assert.equal(r.text, '{"a":1}');
  assert.equal(r.inputTokens, 10);
  const body = JSON.parse(String(calls[0]!.init.body));
  assert.equal('temperature' in body, false);
  assert.deepEqual(body.output_config, { effort: 'low' });
  assert.ok(body.max_tokens > req.maxTokens);
  const headers = calls[0]!.init.headers as Record<string, string>;
  assert.equal('anthropic-dangerous-direct-browser-access' in headers, false, 'only the phone app calls from the browser');
  await new AnthropicProvider(KEY, 'https://api.anthropic.com', 1000).complete({ ...req, model: 'claude-haiku-4-5' });
  assert.equal('output_config' in JSON.parse(String(calls[1]!.init.body)), false, 'older model without effort');
});

test('Claude: a refusal becomes an understandable message', async () => {
  captureFetch(200, { content: [], stop_reason: 'refusal' });
  await assert.rejects(new AnthropicProvider(KEY, 'https://api.anthropic.com', 1000).complete(req), /nicht antworten/);
});

test('all providers: exact addresses; the key is only in a header, never in the address or the body', async () => {
  const addresses = {
    anthropic: ['https://api.anthropic.com/v1/messages', 'https://api.anthropic.com/v1/models?limit=100'],
    openai: ['https://api.openai.com/v1/chat/completions', 'https://api.openai.com/v1/models'],
    google: ['https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=200'],
    mistral: ['https://api.mistral.ai/v1/chat/completions', 'https://api.mistral.ai/v1/models'],
  };
  for (const provider of ['anthropic', 'openai', 'google', 'mistral'] as const) {
    const calls = captureFetch(200, { choices: [{ message: { content: '{"a":1}' } }], content: [{ type: 'text', text: '{"a":1}' }], data: [{ id: 'm' }], models: [] });
    assert.equal((await createProvider({ provider, key: KEY }).complete(req)).text, '{"a":1}');
    await listModels(provider, KEY);
    assert.deepEqual(calls.map((c) => c.url), addresses[provider]);
    for (const c of calls) {
      assert.ok(!c.url.includes(KEY), `${provider}: key in the address`);
      assert.ok(!String(c.init.body ?? '').includes(KEY), `${provider}: key in the body`);
      assert.ok(JSON.stringify(c.init.headers).includes(KEY));
      if (c.init.credentials !== undefined) assert.equal(c.init.credentials, 'omit');
    }
  }
});

test('model list: only chat models, sensible suggestion, wrong key is explained', async () => {
  captureFetch(200, { data: [{ id: 'gpt-5.2', created: 3 }, { id: 'gpt-5.2-mini', created: 4 }, { id: 'gpt-image-2', created: 5 }, { id: 'text-embedding-3', created: 1 }, { id: 'gpt-realtime', created: 6 }] });
  const openai = await listModels('openai', KEY);
  assert.deepEqual(openai, ['gpt-5.2-mini', 'gpt-5.2']);
  assert.equal(suggestModel('openai', openai), 'gpt-5.2');
  captureFetch(200, { models: [{ name: 'models/gemini-flash-latest', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemini-embedding-001', supportedGenerationMethods: ['embedContent'] }] });
  assert.deepEqual(await listModels('google', KEY), ['gemini-flash-latest']);
  assert.equal(suggestModel('anthropic', ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5']), 'claude-sonnet-5-5');
  captureFetch(401, { error: 'no' });
  await assert.rejects(listModels('mistral', KEY), /Schlüssel wurde abgelehnt/);
});

test('key: copying mistakes are removed, only the end is ever shown', () => {
  assert.equal(cleanKey(' abc-123\n​'), 'abc-123');
  assert.equal(maskKey(KEY), '••••1234');
});
