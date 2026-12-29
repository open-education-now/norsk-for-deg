/**
 * One account for both courses (PC version, 1.2.0): the German course signs in with the accounts of the Norwegian course
 * (data/norsk.db), keeps its learning data apart, takes over its accounts from before once and follows deletions.
 */
import '../../src/course/use-german.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { createApp } from '../../src/server/app.ts';
import { hashPassword } from '../../src/server/auth.ts';
import { loadConfig } from '../../src/server/config.ts';
import { Db, migrate } from '../../src/server/db/database.ts';
import { HttpError } from '../../src/server/http.ts';
import { Client } from '../server-helpers.ts';

const config = loadConfig({ DATABASE_PATH: ':memory:', ANTHROPIC_API_KEY: '', AI_RATE_LIMIT_PER_MINUTE: '100' });

/** Accounts as the Norwegian course leaves them: users, profile, settings. */
function accountsWith(...people: [id: string, username: string, name: string][]): Db {
  const db = new Db(':memory:');
  migrate(db);
  people.forEach(([id, username, name], i) => {
    db.run('INSERT INTO users (id, username, password_hash, created_at, is_admin) VALUES (?, ?, ?, ?, ?)', id, username, hashPassword('geheim123'), '2026-12-01T00:00:00Z', i === 0 ? 1 : 0);
    db.run("INSERT INTO profiles (user_id, display_name, goal, created_at, updated_at) VALUES (?, ?, 'Leben und Arbeiten in Norwegen', '2026-12-01', '2026-12-01')", id, name);
    db.run("INSERT INTO user_settings (user_id, updated_at, ui_language) VALUES (?, '2026-12-01', 'de')", id);
  });
  return db;
}

async function start(accounts: Db, local = new Db(':memory:')) {
  const app = createApp({ config, db: local, accounts, aiProvider: null, staticDir: '/nonexistent' });
  await new Promise<void>((r) => app.server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${(app.server.address() as AddressInfo).port}`;
  return { ...app, base, close: () => new Promise<void>((r) => app.server.close(() => r())) };
}

test('an account of the Norwegian course signs in to the German course; name and password are the same everywhere', async () => {
  const accounts = accountsWith(['u1', 'kari', 'Kari']);
  const app = await start(accounts);
  try {
    const c = new Client(app.base);
    assert.equal((await c.get('/api/auth/status')).data.hasUsers, true);
    const login = await c.post('/api/auth/login', { username: 'kari', password: 'geheim123' });
    assert.equal(login.status, 200, JSON.stringify(login.data));
    assert.match(c.cookie, /^nsc_session=/, 'the same cookie as the Norwegian course');
    const me = (await c.get('/api/me')).data;
    assert.equal(me.course, 'de');
    assert.equal(me.user.isAdmin, true);
    assert.equal(me.profile.displayName, 'Kari');
    assert.match(me.profile.goal, /Germany/, 'the German course has its own goal');
    // learning data of the German course in its own database, the password only in the shared accounts
    assert.equal(app.db.get<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = 'u1'")?.password_hash, '!shared');
    // a new name in the German course is the name of the account
    const profile = { displayName: 'Kari N.', targetLevel: 'B2', goal: 'Reisen', profession: '', interests: [] };
    assert.equal((await c.req('PUT', '/api/profile', profile)).status, 200);
    assert.equal(accounts.get<{ display_name: string }>("SELECT display_name FROM profiles WHERE user_id = 'u1'")?.display_name, 'Kari N.');
    // a name changed in the Norwegian course shows in the German one
    accounts.run("UPDATE profiles SET display_name = 'Kari Nordmann' WHERE user_id = 'u1'");
    assert.equal((await c.get('/api/me')).data.profile.displayName, 'Kari Nordmann');
    // the password is changed once for both courses
    assert.equal((await c.post('/api/account/change-password', { current: 'geheim123', next: 'nochgeheimer1' })).status, 200);
    const again = new Client(app.base);
    assert.equal((await again.post('/api/auth/login', { username: 'kari', password: 'geheim123' })).status, 401);
    assert.equal((await again.post('/api/auth/login', { username: 'kari', password: 'nochgeheimer1' })).status, 200);
    // signing out ends the sign-in of both courses (one cookie, one session)
    await c.post('/api/auth/logout');
    assert.equal(accounts.get<{ n: number }>("SELECT COUNT(*) AS n FROM auth_sessions WHERE user_id = 'u1'")?.n, 1, 'only the other device is still signed in');
  } finally {
    await app.close();
  }
});

test('a new account from the German course is an account of both courses', async () => {
  const accounts = accountsWith(['u1', 'kari', 'Kari']);
  const app = await start(accounts);
  try {
    const c = new Client(app.base);
    const reg = await c.post('/api/auth/register', { username: 'ola', password: 'geheim123', displayName: 'Ola', uiLanguage: 'no' });
    assert.equal(reg.status, 200, JSON.stringify(reg.data));
    const id = reg.data.user.id as string;
    const shared = accounts.get<{ username: string; is_admin: number }>('SELECT username, is_admin FROM users WHERE id = ?', id);
    assert.deepEqual({ ...shared }, { username: 'ola', is_admin: 0 });
    // the Norwegian course gets a profile with its own goal; Norwegian is no interface language there
    assert.equal(accounts.get<{ display_name: string }>('SELECT display_name FROM profiles WHERE user_id = ?', id)?.display_name, 'Ola');
    assert.equal(accounts.get<{ ui_language: string }>('SELECT ui_language FROM user_settings WHERE user_id = ?', id)?.ui_language, 'de');
    assert.equal((await c.get('/api/me')).data.settings.uiLanguage, 'no');
    // the name is taken for both courses
    assert.equal((await new Client(app.base).post('/api/auth/register', { username: 'kari', password: 'geheim123', displayName: 'X' })).status, 409);
  } finally {
    await app.close();
  }
});

test('user management from the German course: admin rights and deletion work on the shared accounts', async () => {
  const accounts = accountsWith(['u1', 'kari', 'Kari'], ['u2', 'ola', 'Ola']);
  const app = await start(accounts);
  try {
    const admin = new Client(app.base);
    await admin.post('/api/auth/login', { username: 'kari', password: 'geheim123' });
    const ola = new Client(app.base);
    await ola.post('/api/auth/login', { username: 'ola', password: 'geheim123' });
    assert.equal((await ola.get('/api/me')).status, 200);
    const users = (await admin.get('/api/admin/users')).data as { username: string }[];
    assert.deepEqual(users.map((u) => u.username), ['kari', 'ola']);
    assert.equal((await admin.post('/api/admin/users/u2/admin', { isAdmin: true })).status, 200);
    assert.equal((await ola.get('/api/me')).data.user.isAdmin, true);
    assert.equal((await admin.post('/api/admin/users/u2/delete', { confirm: 'LÖSCHEN' })).status, 200);
    assert.equal(accounts.get("SELECT id FROM users WHERE id = 'u2'"), undefined);
    assert.equal(app.db.get("SELECT id FROM users WHERE id = 'u2'"), undefined, 'the German learning data are gone too');
    assert.equal((await ola.get('/api/me')).status, 401);
  } finally {
    await app.close();
  }
});

test('first start with shared accounts: German accounts from before are taken over (taken name → „-de“), later deletions are followed', async () => {
  const accounts = accountsWith(['u1', 'kari', 'Kari']);
  // German course of 1.1.0 with its own accounts
  const local = new Db(':memory:');
  migrate(local);
  for (const [id, username] of [['g1', 'hans'], ['g2', 'kari']] as const) {
    local.run('INSERT INTO users (id, username, password_hash, created_at, is_admin) VALUES (?, ?, ?, ?, 0)', id, username, hashPassword('passwort99'), '2026-12-18T00:00:00Z');
    local.run("INSERT INTO profiles (user_id, display_name, goal, created_at, updated_at) VALUES (?, ?, 'x', '2026-12-18', '2026-12-18')", id, username);
  }
  let app = await start(accounts, local);
  try {
    assert.deepEqual(app.sync.adopted.sort(), ['hans', 'kari-de']);
    assert.deepEqual(app.sync.renamed, ['kari → kari-de']);
    const c = new Client(app.base);
    assert.equal((await c.post('/api/auth/login', { username: 'kari-de', password: 'passwort99' })).status, 200, 'same password as before');
    assert.equal((await c.get('/api/me')).data.user.id, 'g2', 'same learning data as before');
  } finally {
    await app.close();
  }
  // the account „hans“ is deleted in the Norwegian course → at the next start the German data go too
  accounts.run("DELETE FROM users WHERE id = 'g1'");
  app = await start(accounts, local);
  try {
    assert.deepEqual(app.sync.removed, ['hans']);
    assert.equal(local.get("SELECT id FROM users WHERE id = 'g1'"), undefined);
    assert.ok(local.get("SELECT id FROM users WHERE id = 'g2'"), 'the others stay');
  } finally {
    await app.close();
  }
});

test('deleting the own account from the German course checks the password of the shared account (2026-12-29)', async () => {
  const accounts = accountsWith(['u1', 'kari', 'Kari'], ['u2', 'ola', 'Ola']);
  const app = await start(accounts);
  try {
    const ola = new Client(app.base);
    await ola.post('/api/auth/login', { username: 'ola', password: 'geheim123' });
    assert.equal((await ola.get('/api/me')).status, 200);
    assert.equal((await ola.post('/api/account/delete', { scope: 'account', confirm: 'LÖSCHEN' })).data.code, 'password_required');
    assert.equal((await ola.post('/api/account/delete', { scope: 'account', confirm: 'LÖSCHEN', password: 'falsch123' })).data.code, 'bad_password');
    assert.ok(accounts.get("SELECT id FROM users WHERE id = 'u2'"), 'still there');
    assert.equal((await ola.post('/api/account/delete', { scope: 'account', confirm: 'LÖSCHEN', password: 'geheim123' })).status, 200);
    assert.equal(accounts.get("SELECT id FROM users WHERE id = 'u2'"), undefined);
    assert.equal(app.db.get("SELECT id FROM users WHERE id = 'u2'"), undefined);
  } finally {
    await app.close();
  }
});

test('„Überall abmelden“ in the German course ends the sign-ins of the shared account (2026-12-29)', async () => {
  const accounts = accountsWith(['u1', 'kari', 'Kari']);
  const app = await start(accounts);
  try {
    const a = new Client(app.base);
    const b = new Client(app.base);
    for (const c of [a, b]) await c.post('/api/auth/login', { username: 'kari', password: 'geheim123' });
    assert.equal((await a.post('/api/account/sign-out-everywhere')).data.ended, 2);
    assert.equal(accounts.get<{ n: number }>("SELECT COUNT(*) AS n FROM auth_sessions WHERE user_id = 'u1'")!.n, 0);
    assert.equal((await b.get('/api/me')).status, 401);
  } finally {
    await app.close();
  }
});

test('budget of the whole PC: the German course also counts the AI usage of the Norwegian course (2026-12-29)', async () => {
  const accounts = accountsWith(['u1', 'kari', 'Kari']);
  // TEST MOCK provider that is never reached; paid provider simulated
  const paid = loadConfig({ DATABASE_PATH: ':memory:', AI_PROVIDER: 'anthropic', ANTHROPIC_API_KEY: 'test-key-not-used', AI_RATE_LIMIT_PER_MINUTE: '100', AI_BUDGET_MAX_USD: undefined, AI_BUDGET_TOTAL_USD: '2' });
  const app = createApp({ config: paid, db: new Db(':memory:'), accounts, aiProvider: { name: 'test-mock', complete: () => Promise.reject(new Error('not called')) }, staticDir: '/nonexistent' });
  const spend = (db: Db, id: string, usd: number): void => {
    db.run("INSERT INTO usage_events (id, user_id, feature, model, input_tokens, output_tokens, est_cost_usd, status, created_at) VALUES (?, 'u1', 'tutor', 'm', 1, 1, ?, 'ok', ?)", id, usd, new Date().toISOString());
  };
  try {
    spend(accounts, 'n1', 1.5); // in the Norwegian course
    assert.doesNotThrow(() => app.ai.assertAvailable('u1'));
    assert.equal(app.ai.status('u1').totalBudgetReached, false);
    // the German course needs the person in its own database before it can log usage for them
    app.db.run("INSERT INTO users (id, username, password_hash, created_at, is_admin) VALUES ('u1', 'kari', '!shared', '2026-12-01', 1)");
    spend(app.db, 'd1', 0.5); // in the German course
    assert.equal(app.ai.status('u1').totalBudgetReached, true);
    assert.throws(() => app.ai.assertAvailable('u1'), (e: unknown) => e instanceof HttpError && e.code === 'ai_budget_total' && e.status === 402);
  } finally {
    app.server.close();
  }
});

test('an admin creates an account in the German course: it is in the shared accounts and works at once (1.10.0)', async () => {
  const accounts = accountsWith(['u1', 'kari', 'Kari']);
  const app = await start(accounts);
  try {
    const admin = new Client(app.base);
    await admin.post('/api/auth/login', { username: 'kari', password: 'geheim123' });
    assert.equal((await admin.post('/api/admin/users', { username: 'ola', password: 'startwort1', displayName: 'Ola', uiLanguage: 'no' })).status, 200);
    const row = accounts.get<{ id: string; is_admin: number }>("SELECT id, is_admin FROM users WHERE username = 'ola'")!;
    assert.equal(row.is_admin, 0);
    assert.equal(app.db.get<{ password_hash: string }>('SELECT password_hash FROM users WHERE id = ?', row.id)?.password_hash, '!shared');
    const ola = new Client(app.base);
    assert.equal((await ola.post('/api/auth/login', { username: 'ola', password: 'startwort1' })).status, 200);
    assert.equal((await ola.get('/api/me')).data.profile.displayName, 'Ola');
  } finally {
    await app.close();
  }
});
