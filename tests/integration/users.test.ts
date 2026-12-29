/** User management: the first account is admin, reset password, admin right, deletion with protection rules. */
import '../../src/course/use-norwegian.ts';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { Client, startTestApp } from '../server-helpers.ts';
import { Db, migrate } from '../../src/server/db/database.ts';
import { migrations } from '../../src/server/db/migrations.ts';
import { hashPassword } from '../../src/server/auth.ts';
import { deleteUser, listUsers, resetPassword } from '../../src/server/services/users.ts';

let app: Awaited<ReturnType<typeof startTestApp>>;
let a: Client;
let b: Client;

before(async () => {
  app = await startTestApp();
  a = new Client(app.base);
  b = new Client(app.base);
  assert.equal((await a.post('/api/auth/register', { username: 'chef', password: 'geheim123', displayName: 'Chef' })).status, 200);
  assert.equal((await b.post('/api/auth/register', { username: 'maxim', password: 'vergessen1', displayName: 'Maxim' })).status, 200);
});
after(async () => {
  await app.close();
});

test('The first account is admin, further ones not; non-admins see no user list', async () => {
  assert.equal((await a.get('/api/me')).data.user.isAdmin, true);
  assert.equal((await b.get('/api/me')).data.user.isAdmin, false);
  assert.equal((await b.get('/api/admin/users')).status, 403);
  const list = (await a.get('/api/admin/users')).data as { username: string; isAdmin: boolean; isSelf: boolean; displayName: string }[];
  assert.deepEqual(list.map((u) => [u.username, u.isAdmin, u.isSelf]), [['chef', true, true], ['maxim', false, false]]);
  assert.equal(list[1]!.displayName, 'Maxim');
  assert.ok(!JSON.stringify(list).includes('scrypt'), 'keine Passwort-Hashes in der Liste');
});

test('Admin resets a forgotten password: the old sign-in ends, the new password works', async () => {
  const id = ((await a.get('/api/admin/users')).data as { id: string; username: string }[]).find((u) => u.username === 'maxim')!.id;
  assert.equal((await a.post(`/api/admin/users/${id}/password`, { password: 'kurz' })).status, 400);
  assert.equal((await a.post(`/api/admin/users/${id}/password`, { password: 'NeuesPasswort1' })).status, 200);
  assert.equal((await b.get('/api/me')).status, 401, 'bestehende Sitzung wurde beendet');
  const fresh = new Client(app.base);
  assert.equal((await fresh.post('/api/auth/login', { username: 'maxim', password: 'vergessen1' })).status, 401);
  assert.equal((await fresh.post('/api/auth/login', { username: 'maxim', password: 'NeuesPasswort1' })).status, 200);
  b = fresh;
});

test('Protection rules: no deletion without confirmation, not oneself, the last admin stays', async () => {
  const users = (await a.get('/api/admin/users')).data as { id: string; username: string }[];
  const self = users.find((u) => u.username === 'chef')!.id;
  const maxim = users.find((u) => u.username === 'maxim')!.id;
  assert.equal((await a.post(`/api/admin/users/${maxim}/delete`, { confirm: 'ja' })).status, 400);
  assert.equal((await a.post(`/api/admin/users/${self}/delete`, { confirm: 'LÖSCHEN' })).status, 400);
  assert.equal((await a.post(`/api/admin/users/${self}/admin`, { isAdmin: false })).status, 400, 'letzter Admin');
  // The only admin cannot delete their own account while others exist
  assert.equal((await a.post('/api/account/delete', { scope: 'account', confirm: 'LÖSCHEN' })).status, 400);
  // a non-admin cannot manage anything
  assert.equal((await b.post(`/api/admin/users/${self}/delete`, { confirm: 'LÖSCHEN' })).status, 403);
});

test('Grant admin right and delete an account with all its data', async () => {
  const maxim = ((await a.get('/api/admin/users')).data as { id: string; username: string }[]).find((u) => u.username === 'maxim')!.id;
  assert.equal((await a.post(`/api/admin/users/${maxim}/admin`, { isAdmin: true })).status, 200);
  assert.equal((await b.get('/api/me')).data.user.isAdmin, true);
  assert.equal((await a.post(`/api/admin/users/${maxim}/admin`, { isAdmin: false })).status, 200);
  assert.equal((await a.post(`/api/admin/users/${maxim}/delete`, { confirm: 'LÖSCHEN' })).status, 200);
  assert.equal((await b.get('/api/me')).status, 401);
  const left = ((await a.get('/api/admin/users')).data as { username: string }[]).map((u) => u.username);
  assert.deepEqual(left, ['chef']);
});

test('An admin creates an account, also while the registration is closed (1.10.0)', async () => {
  const own = await startTestApp({ env: { ALLOW_REGISTRATION: 'false' } });
  try {
    const admin = new Client(own.base);
    await admin.post('/api/auth/register', { username: 'chef', password: 'geheim123', displayName: 'Chef' });
    const person = { username: 'kari', password: 'startwort1', displayName: 'Kari', uiLanguage: 'en' };
    assert.equal((await new Client(own.base).post('/api/admin/users', person)).status, 401);
    const before = admin.cookie;
    assert.equal((await admin.post('/api/admin/users', person)).status, 200);
    assert.equal(admin.cookie, before, 'the admin stays signed in as themselves');
    const kari = new Client(own.base);
    assert.equal((await kari.post('/api/auth/login', { username: 'kari', password: 'startwort1' })).status, 200);
    const me = (await kari.get('/api/me')).data;
    assert.deepEqual([me.user.isAdmin, me.profile.displayName, me.settings.uiLanguage, me.profile.onboarded], [false, 'Kari', 'en', false]);
    // others may not, and the rules of the registration apply
    assert.equal((await kari.post('/api/admin/users', { ...person, username: 'ola' })).status, 403);
    assert.equal((await admin.post('/api/admin/users', person)).data.code, 'username_taken');
    assert.equal((await admin.post('/api/admin/users', { ...person, username: 'ola', password: 'kurz' })).status, 400);
    assert.equal((await admin.post('/api/admin/users', { ...person, username: 'o la' })).status, 400);
    assert.equal(((await admin.get('/api/admin/users')).data as unknown[]).length, 2);
    // the created account is not signed in anywhere until the person does it
    assert.equal(own.db.get<{ n: number }>("SELECT COUNT(*) AS n FROM auth_sessions s JOIN users u ON u.id = s.user_id WHERE u.username = 'kari'")!.n, 1);
  } finally {
    await own.close();
  }
});

test('Migration 3 makes the oldest account admin in an existing database; tool functions', () => {
  const db = new Db(':memory:');
  // State before migration 3: only apply migrations 1 and 2
  db.exec('CREATE TABLE schema_migrations (id INTEGER PRIMARY KEY, name TEXT NOT NULL, applied_at TEXT NOT NULL)');
  for (const m of migrations.filter((x) => x.id < 3)) {
    db.exec(m.sql);
    db.run('INSERT INTO schema_migrations (id, name, applied_at) VALUES (?, ?, ?)', m.id, m.name, '2026-01-01');
  }
  db.run("INSERT INTO users (id, username, password_hash, created_at) VALUES ('u2', 'spaeter', ?, '2026-02-01T00:00:00Z')", hashPassword('geheim123'));
  db.run("INSERT INTO users (id, username, password_hash, created_at) VALUES ('u1', 'erst', ?, '2026-01-01T00:00:00Z')", hashPassword('geheim123'));
  assert.deepEqual(migrate(db), [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
  assert.deepEqual(listUsers(db).map((u) => [u.username, u.isAdmin]), [['erst', true], ['spaeter', false]]);
  resetPassword(db, 'SPAETER', 'NeuesPasswort1');
  assert.throws(() => deleteUser(db, 'erst', null), /letzte Admin/);
  deleteUser(db, 'spaeter', null);
  assert.deepEqual(listUsers(db).map((u) => u.username), ['erst']);
  db.close();
});

test('Migration 11 (0.17.0): accounts that already did the welcome flow do not get the app tour', () => {
  const db = new Db(':memory:');
  db.exec('CREATE TABLE schema_migrations (id INTEGER PRIMARY KEY, name TEXT NOT NULL, applied_at TEXT NOT NULL)');
  for (const m of migrations.filter((x) => x.id < 11)) {
    db.exec(m.sql);
    db.run('INSERT INTO schema_migrations (id, name, applied_at) VALUES (?, ?, ?)', m.id, m.name, '2026-01-01');
  }
  for (const [id, onboarded] of [['alt', '2026-12-01T10:00:00Z'], ['neu', null]] as const) {
    db.run("INSERT INTO users (id, username, password_hash, created_at) VALUES (?, ?, 'x', '2026-12-01T00:00:00Z')", id, id);
    db.run("INSERT INTO profiles (user_id, display_name, goal, created_at, updated_at, onboarded_at) VALUES (?, ?, 'Reisen', '2026-12-01', '2026-12-01', ?)", id, id, onboarded);
  }
  assert.deepEqual(migrate(db), [11, 12, 13, 14]);
  const tour = (id: string) => db.get<{ tour_done_at: string | null }>('SELECT tour_done_at FROM profiles WHERE user_id = ?', id)?.tour_done_at;
  assert.equal(tour('alt'), '2026-12-01T10:00:00Z');
  assert.equal(tour('neu'), null);
  // Migration 12 (0.21.0): accounts onboarded before count as „welcome completed“ (no language page again)
  const welcome = (id: string) => db.get<{ welcome_done_at: string | null }>('SELECT welcome_done_at FROM profiles WHERE user_id = ?', id)?.welcome_done_at;
  assert.equal(welcome('alt'), '2026-12-01T10:00:00Z');
  assert.equal(welcome('neu'), null);
  db.close();
});

test('Migration 13 (1.1.0): settings are kept, Norwegian becomes an allowed interface language', () => {
  const db = new Db(':memory:');
  db.exec('CREATE TABLE schema_migrations (id INTEGER PRIMARY KEY, name TEXT NOT NULL, applied_at TEXT NOT NULL)');
  for (const m of migrations.filter((x) => x.id < 13)) {
    db.exec(m.sql);
    db.run('INSERT INTO schema_migrations (id, name, applied_at) VALUES (?, ?, ?)', m.id, m.name, '2026-01-01');
  }
  db.run("INSERT INTO users (id, username, password_hash, created_at) VALUES ('u1', 'kari', 'x', '2026-12-01T00:00:00Z')");
  db.run("INSERT INTO user_settings (user_id, updated_at, ui_language, ai_mode, theme, daily_goal_minutes, tutor_language, tutor_language_auto, max_new_cards) VALUES ('u1', '2026-12-01', 'en', 'intensive', 'dark', 20, 'mixed', 1, 7)");
  const before = db.get('SELECT * FROM user_settings');
  assert.throws(() => db.run("UPDATE user_settings SET ui_language = 'no'"));
  assert.deepEqual(migrate(db), [13, 14]);
  assert.deepEqual({ ...(db.get('SELECT * FROM user_settings') as object) }, { ...(before as object) });
  db.run("UPDATE user_settings SET ui_language = 'no'");
  assert.throws(() => db.run("UPDATE user_settings SET ui_language = 'fr'"));
  // deleting the account still removes the settings (the reference to the users stays)
  db.run("DELETE FROM users WHERE id = 'u1'");
  assert.equal(db.get<{ n: number }>('SELECT COUNT(*) AS n FROM user_settings')!.n, 0);
  db.close();
});
