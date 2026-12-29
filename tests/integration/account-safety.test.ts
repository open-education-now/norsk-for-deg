/**
 * PC version (review 2026-12-29, sec-server-3): deleting the own account needs the password, and „Überall abmelden“ ends
 * every sign-in of the account. The phone app has neither accounts nor passwords – both controls are PC only.
 */
import '../../src/course/use-norwegian.ts';
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { EN } from '../../src/client/i18n/en.ts';
import { NO } from '../../src/client/i18n/no.ts';
import { Client, startTestApp } from '../server-helpers.ts';

let app: Awaited<ReturnType<typeof startTestApp>>;
before(async () => {
  app = await startTestApp({ env: { ALLOW_REGISTRATION: 'true' } });
  // the first account is the admin; the tests below use ordinary accounts
  await new Client(app.base).post('/api/auth/register', { username: 'chefin', password: 'geheim123', displayName: 'Chefin' });
});
after(() => app.close());

async function account(username: string): Promise<{ c: Client; id: string }> {
  const c = new Client(app.base);
  const reg = await c.post('/api/auth/register', { username, password: 'geheim123', displayName: username });
  assert.equal(reg.status, 200, JSON.stringify(reg.data));
  return { c, id: reg.data.user.id as string };
}
const exists = (id: string): boolean => app.db.get('SELECT id FROM users WHERE id = ?', id) !== undefined;

test('Deleting the own account needs the password; deleting only the learning data does not', async () => {
  const { c, id } = await account('loeschen');
  const without = await c.post('/api/account/delete', { scope: 'account', confirm: 'LÖSCHEN' });
  assert.equal(without.status, 400);
  assert.equal(without.data.code, 'password_required');
  const wrong = await c.post('/api/account/delete', { scope: 'account', confirm: 'LÖSCHEN', password: 'falsch123' });
  assert.equal(wrong.status, 400);
  assert.equal(wrong.data.code, 'bad_password');
  assert.equal(exists(id), true, 'nothing was deleted');
  assert.equal((await c.get('/api/me')).status, 200, 'still signed in');
  // the confirmation word is still needed as well
  assert.equal((await c.post('/api/account/delete', { scope: 'account', confirm: 'ja', password: 'geheim123' })).status, 400);
  assert.equal(exists(id), true);
  // learning data only: as before, without a password
  assert.equal((await c.post('/api/account/delete', { scope: 'learning', confirm: 'LÖSCHEN' })).status, 200);
  assert.equal(exists(id), true);
  const ok = await c.post('/api/account/delete', { scope: 'account', confirm: 'LÖSCHEN', password: 'geheim123' });
  assert.equal(ok.status, 200, JSON.stringify(ok.data));
  assert.equal(exists(id), false);
  assert.equal((await c.get('/api/me')).status, 401);
  assert.equal((await new Client(app.base).post('/api/auth/login', { username: 'loeschen', password: 'geheim123' })).status, 401);
});

test('The password for deleting the account cannot be tried without limit', async () => {
  const { c, id } = await account('probieren');
  for (let i = 0; i < 10; i++) assert.equal((await c.post('/api/account/delete', { scope: 'account', confirm: 'LÖSCHEN', password: `falsch${i}` })).status, 400);
  const blocked = await c.post('/api/account/delete', { scope: 'account', confirm: 'LÖSCHEN', password: 'geheim123' });
  assert.equal(blocked.status, 429, JSON.stringify(blocked.data));
  assert.equal(exists(id), true);
});

test('„Überall abmelden“ ends every sign-in of the account, this one included; other accounts stay signed in', async () => {
  const { c: here, id } = await account('ueberall');
  const phone = new Client(app.base);
  const tablet = new Client(app.base);
  for (const c of [phone, tablet]) assert.equal((await c.post('/api/auth/login', { username: 'ueberall', password: 'geheim123' })).status, 200);
  const { c: stranger } = await account('daneben');
  const sessions = (): number => app.db.get<{ n: number }>('SELECT COUNT(*) AS n FROM auth_sessions WHERE user_id = ?', id)!.n;
  assert.equal(sessions(), 3);

  const res = await fetch(`${app.base}/api/account/sign-out-everywhere`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-requested-with': 'norsk-app', cookie: here.cookie }, body: '{}' });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, ended: 3 });
  assert.match(res.headers.get('set-cookie') ?? '', /^nsc_session=; .*Max-Age=0/, 'the cookie of this device is removed');
  assert.equal(sessions(), 0);
  for (const c of [here, phone, tablet]) assert.equal((await c.get('/api/me')).status, 401);
  assert.equal((await stranger.get('/api/me')).status, 200, 'other accounts are untouched');
  // nothing but the sign-ins is gone: the account and its password still work
  assert.equal(exists(id), true);
  assert.equal((await phone.post('/api/auth/login', { username: 'ueberall', password: 'geheim123' })).status, 200);
  assert.equal(sessions(), 1);
});

test('„Überall abmelden“ needs a sign-in', async () => {
  assert.equal((await new Client(app.base).post('/api/account/sign-out-everywhere')).status, 401);
});

test('Settings: both controls are only in the PC branch of „Daten & Sicherung“ and their texts are translated', () => {
  const src = fs.readFileSync(new URL('../../src/client/components/settings/DataSection.tsx', import.meta.url), 'utf8');
  // the block that the phone app never renders: {local ? null : ( … )}
  const start = src.indexOf('{local ? null : (');
  const end = src.indexOf('<p className="text-sm font-medium text-danger">');
  assert.ok(start > 0 && end > start, 'structure of DataSection changed – adjust this test');
  const pcOnly = src.slice(start, end);
  assert.match(pcOnly, /\/api\/account\/sign-out-everywhere/);
  assert.equal(src.split('/api/account/sign-out-everywhere').length, 2, 'only one place calls it');
  // the password field of the deletion depends on „not the phone app“
  assert.match(src, /const needsPassword = !local && del\.scope === 'account';/);
  assert.match(src, /\{needsPassword \? \(\s*<Input type="password" data-testid="delete-password"/);
  assert.match(src, /needsPassword \? del : \{ scope: del\.scope, confirm: del\.confirm \}/, 'the phone app never sends a password');
  for (const key of [
    'Überall abmelden',
    'Beendet jede Anmeldung dieses Kontos: auf diesem Gerät und auf allen anderen (Handy, Tablet, anderer Browser). Danach meldest du dich mit deinem Passwort neu an. Dein Lernstand bleibt erhalten.',
    'Dein Passwort (zum Löschen des Kontos)',
    'Bitte gib dein Passwort ein, um dein Konto zu löschen.',
    'Das aktuelle Passwort stimmt nicht.',
  ]) {
    assert.ok(src.includes(key) || key.startsWith('Bitte gib') || key.startsWith('Das aktuelle'), key);
    assert.ok(EN[key], `English: ${key}`);
    assert.ok(NO[key], `Norwegian: ${key}`);
  }
});
