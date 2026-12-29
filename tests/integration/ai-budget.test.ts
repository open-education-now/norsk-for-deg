/**
 * AI budget limits of the PC version (review 2026-12-29, sec-server-2): AI_BUDGET_MAX_USD = highest budget an account may
 * choose, AI_BUDGET_TOTAL_USD = budget of all accounts (and both courses) together. Defaults: 500 and „no limit“ – as before.
 * TEST MOCK provider, no real AI.
 */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import type { AiProvider, AiRequest, AiResponse } from '../../src/ai/provider.ts';
import { EN } from '../../src/client/i18n/en.ts';
import { NO } from '../../src/client/i18n/no.ts';
import { loadConfig } from '../../src/server/config.ts';
import { createApp } from '../../src/server/app.ts';
import { usageOfFile, type UsageSource } from '../../src/server/ai/service.ts';
import { Db, migrate } from '../../src/server/db/database.ts';
import { Client } from '../server-helpers.ts';

/** TEST MOCK: must never be reached – the tests below check the lock that comes before any request to the model. */
class MockProvider implements AiProvider {
  readonly name = 'test-mock';
  calls = 0;
  async complete(_req: AiRequest): Promise<AiResponse> {
    this.calls++;
    throw new Error('the mock provider must not be called in these tests');
  }
}

const PAID = { AI_PROVIDER: 'anthropic', ANTHROPIC_API_KEY: 'test-key-not-used' };
/** Whatever the owner has set in the .env of this PC must not decide these tests: not set = the defaults. */
const NOT_SET = { AI_BUDGET_MAX_USD: undefined, AI_BUDGET_TOTAL_USD: undefined };

async function setup(env: Record<string, string | undefined>, otherUsage: UsageSource[] = []) {
  const mock = new MockProvider();
  const config = loadConfig({ DATABASE_PATH: ':memory:', ANTHROPIC_API_KEY: '', AI_RATE_LIMIT_PER_MINUTE: '100', ALLOW_REGISTRATION: 'true', ...NOT_SET, ...env });
  const created = createApp({ config, db: new Db(':memory:'), aiProvider: mock, staticDir: '/nonexistent', otherUsage });
  await new Promise<void>((resolve) => created.server.listen(0, '127.0.0.1', resolve));
  const app = { ...created, base: `http://127.0.0.1:${(created.server.address() as AddressInfo).port}`, close: () => new Promise<void>((resolve) => created.server.close(() => resolve())) };
  const signUp = async (username: string): Promise<{ c: Client; id: string }> => {
    const c = new Client(app.base);
    const reg = await c.post('/api/auth/register', { username, password: 'geheim123', displayName: username });
    assert.equal(reg.status, 200, JSON.stringify(reg.data));
    return { c, id: reg.data.user.id as string };
  };
  /** AI usage as the service logs it (this month). */
  const spend = (db: Db, userId: string, usd: number, status = 'ok'): void => {
    db.run('INSERT INTO usage_events (id, user_id, feature, model, input_tokens, output_tokens, est_cost_usd, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', `u-${Math.random()}`, userId, 'tutor', 'm', 1, 1, usd, status, new Date().toISOString());
  };
  /** The check every AI feature runs before it asks the model: does not throw = the request would go out. */
  const allowed = (userId: string): void => assert.doesNotThrow(() => created.ai.assertAvailable(userId));
  return { app, mock, signUp, spend, allowed };
}
/** A real AI request over HTTP (word explanation while reading) – only used where the lock must answer. */
const ask = (c: Client) => c.post('/api/reading/explain', { word: 'hei', sentence: 'Hei, jeg heter Kari.' });
const saveBudget = async (c: Client, monthlyBudgetUsd: number, more: Record<string, unknown> = {}) => {
  const me = (await c.get('/api/me')).data.settings;
  return c.req('PUT', '/api/settings', { ...me, monthlyBudgetUsd, ...more });
};

test('Defaults are as before: an account may choose up to 500 USD and there is no budget for all accounts together', async () => {
  const config = loadConfig({ DATABASE_PATH: ':memory:', ...NOT_SET });
  assert.equal(config.AI_BUDGET_MAX_USD, 500);
  assert.equal(config.AI_BUDGET_TOTAL_USD, 0);
  const { app, signUp, spend, allowed } = await setup(PAID);
  try {
    const { c, id } = await signUp('vorgabe');
    assert.equal((await saveBudget(c, 500)).status, 200);
    assert.equal((await saveBudget(c, 501)).status, 400);
    assert.equal((await saveBudget(c, -1)).status, 400);
    const { c: other, id: otherId } = await signUp('nebenan');
    // one account has spent a lot: without a total budget nobody else is affected
    spend(app.db, id, 400);
    const st = (await other.get('/api/ai/status')).data;
    assert.equal(st.budgetMaxUsd, 500);
    assert.equal(st.totalBudgetUsd, 0);
    assert.equal(st.totalBudgetReached, false);
    assert.equal(st.budgetReached, false);
    allowed(otherId);
  } finally {
    await app.close();
  }
});

test('AI_BUDGET_MAX_USD: a higher budget is refused with an understandable text; a budget saved earlier counts only up to the limit', async () => {
  const { app, mock, signUp, spend } = await setup({ ...PAID, AI_BUDGET_MAX_USD: '5' });
  try {
    const { c, id } = await signUp('sparsam');
    assert.equal((await saveBudget(c, 5)).status, 200);
    const tooMuch = await saveBudget(c, 10);
    assert.equal(tooMuch.status, 400);
    assert.equal(tooMuch.data.code, 'ai_budget_max');
    assert.equal(tooMuch.data.error, 'Das monatliche KI-Budget darf hier höchstens 5.00 USD betragen.');
    assert.equal((await c.get('/api/me')).data.settings.monthlyBudgetUsd, 5, 'unchanged');

    // saved before the owner lowered the limit: other settings can still be saved, the old value is not raised further
    app.db.run('UPDATE user_settings SET monthly_budget_usd = 50 WHERE user_id = ?', id);
    assert.equal((await saveBudget(c, 50, { theme: 'dark' })).status, 200);
    assert.equal((await c.get('/api/me')).data.settings.theme, 'dark');
    assert.equal((await saveBudget(c, 60)).status, 400);
    const st = (await c.get('/api/ai/status')).data;
    assert.equal(st.monthlyBudgetUsd, 5, 'the service counts the old 50 only up to the limit');
    assert.equal(st.budgetMaxUsd, 5);
    // … and locks at the limit, not at the saved 50
    spend(app.db, id, 5);
    const r = await ask(c);
    assert.equal(r.status, 402);
    assert.equal(r.data.code, 'ai_budget');
    assert.equal(mock.calls, 0);
  } finally {
    await app.close();
  }
});

test('AI_BUDGET_TOTAL_USD: when all accounts together have used it up, paid requests are locked for everybody', async () => {
  const { app, mock, signUp, spend, allowed } = await setup({ ...PAID, AI_BUDGET_TOTAL_USD: '2' });
  try {
    const { c: a, id: idA } = await signUp('anna');
    const { c: b, id: idB } = await signUp('bjorn');
    spend(app.db, idA, 1.2);
    allowed(idB); // below the total
    // discarded answers cost money too and count for the total
    spend(app.db, idB, 0.9, 'invalid_output');
    const st = (await b.get('/api/ai/status')).data;
    assert.equal(st.totalBudgetUsd, 2);
    assert.equal(st.totalBudgetReached, true);
    assert.equal(st.budgetReached, true);
    for (const c of [a, b]) {
      const r = await ask(c);
      assert.equal(r.status, 402, JSON.stringify(r.data));
      assert.equal(r.data.code, 'ai_budget_total');
      assert.match(r.data.error, /^Das gemeinsame KI-Budget aller Konten für diesen Monat \(2\.00 USD, geschätzt\) ist aufgebraucht\./);
    }
    assert.equal(mock.calls, 0, 'no request reached the provider');
    // usage of last month does not count
    app.db.run("UPDATE usage_events SET created_at = '2000-01-15T00:00:00.000Z' WHERE user_id = ?", idA);
    allowed(idA);
  } finally {
    await app.close();
  }
});

test('AI_BUDGET_TOTAL_USD: a free local model is never locked', async () => {
  const { app, signUp, spend, allowed } = await setup({ AI_PROVIDER: 'ollama', AI_BUDGET_TOTAL_USD: '1' });
  try {
    const { c, id } = await signUp('lokal');
    spend(app.db, id, 50);
    const st = (await c.get('/api/ai/status')).data;
    assert.equal(st.free, true);
    assert.equal(st.totalBudgetReached, false);
    assert.equal(st.budgetReached, false);
    allowed(id);
  } finally {
    await app.close();
  }
});

test('AI_BUDGET_TOTAL_USD counts the AI usage of the other course (its database file is only read)', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vennskap-budget-'));
  const file = path.join(dir, 'other-course.db');
  // no file yet (the other course was never started): no costs, no error
  assert.equal(usageOfFile(file)('2000-01-01T00:00:00.000Z'), 0);
  const other = new Db(file);
  migrate(other);
  other.run("INSERT INTO users (id, username, password_hash, created_at, is_admin) VALUES ('x1', 'drueben', '!', '2026-12-01', 0)");
  other.run("INSERT INTO usage_events (id, user_id, feature, model, input_tokens, output_tokens, est_cost_usd, status, created_at) VALUES ('e1', 'x1', 'tutor', 'm', 1, 1, 1.5, 'ok', ?)", new Date().toISOString());
  const { app, mock, signUp, spend, allowed } = await setup({ ...PAID, AI_BUDGET_TOTAL_USD: '2' }, [usageOfFile(file)]);
  try {
    // read while the other course server still has its file open
    assert.equal(usageOfFile(file)('2000-01-01T00:00:00.000Z'), 1.5);
    const { c, id } = await signUp('hier');
    allowed(id); // 1.5 of 2 USD used in the other course
    spend(app.db, id, 0.5);
    const r = await ask(c);
    assert.equal(r.status, 402);
    assert.equal(r.data.code, 'ai_budget_total');
    assert.equal(mock.calls, 0);
    // the file was not changed by reading
    assert.equal(other.get<{ n: number }>('SELECT COUNT(*) AS n FROM usage_events')!.n, 1);
  } finally {
    await app.close();
    other.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('.env.example documents both settings; the new messages are translated', () => {
  const example = fs.readFileSync(new URL('../../.env.example', import.meta.url), 'utf8');
  assert.match(example, /^AI_BUDGET_MAX_USD=500\r?$/m);
  assert.match(example, /^AI_BUDGET_TOTAL_USD=0\r?$/m);
  for (const key of [
    'Das monatliche KI-Budget darf hier höchstens {0} USD betragen.',
    'Das gemeinsame KI-Budget aller Konten für diesen Monat ({0} USD, geschätzt) ist aufgebraucht. Ab dem nächsten Monat geht es weiter. Wer Vennskap eingerichtet hat, kann es in der Datei .env erhöhen (AI_BUDGET_TOTAL_USD). Das Lernen ohne KI funktioniert weiterhin.',
  ]) {
    assert.ok(EN[key]?.includes('{0}'), `English: ${key}`);
    assert.ok(NO[key]?.includes('{0}'), `Norwegian: ${key}`);
  }
});
