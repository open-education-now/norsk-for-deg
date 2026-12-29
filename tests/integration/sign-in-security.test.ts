/**
 * Sign-in of the PC version: the cookie is „Secure“ when the front door reports https, a password change signs out the
 * other devices, and the current password cannot be guessed without limit.
 */
import '../../src/course/use-norwegian.ts';
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import type { IncomingMessage } from 'node:http';
import { viaHttps } from '../../src/server/auth.ts';
import { Client, startTestApp } from '../server-helpers.ts';

let app: Awaited<ReturnType<typeof startTestApp>>;
before(async () => {
  app = await startTestApp();
});
after(() => app.close());

const HEADERS = { 'content-type': 'application/json', 'x-requested-with': 'norsk-app' };
/** Raw Set-Cookie of a request (the test client only keeps name and value). */
async function setCookie(path: string, body: unknown, extra: Record<string, string> = {}): Promise<string> {
  const res = await fetch(app.base + path, { method: 'POST', headers: { ...HEADERS, ...extra }, body: JSON.stringify(body) });
  assert.equal(res.status, 200, await res.clone().text());
  return res.headers.get('set-cookie') ?? '';
}

test('The sign-in cookie is „Secure“ over https (header of the front door), not over http', async () => {
  const viaFrontHttps = { 'x-vennskap-https': '1' };
  assert.match(await setCookie('/api/auth/register', { username: 'sicher', password: 'geheim123', displayName: 'Siri' }, viaFrontHttps), /; Secure/);
  const login = { username: 'sicher', password: 'geheim123' };
  const secure = await setCookie('/api/auth/login', login, viaFrontHttps);
  assert.match(secure, /^nsc_session=[^;]+; Path=\/; HttpOnly; SameSite=Strict; .*; Secure$/);
  assert.match(await setCookie('/api/auth/logout', {}, { ...viaFrontHttps, cookie: secure.split(';')[0]! }), /Max-Age=0; Secure$/);
  // http (the front door removes the header): signing in still works, without „Secure“
  assert.doesNotMatch(await setCookie('/api/auth/login', login), /Secure/);
  assert.doesNotMatch(await setCookie('/api/auth/login', login, { 'x-vennskap-https': '0' }), /Secure/);
});

test('The https header only counts when the request comes from this PC', () => {
  const req = (remoteAddress: string, value?: string): IncomingMessage => ({ socket: { remoteAddress }, headers: value === undefined ? {} : { 'x-vennskap-https': value } }) as unknown as IncomingMessage;
  assert.equal(viaHttps(req('127.0.0.1', '1')), true);
  assert.equal(viaHttps(req('::ffff:127.0.0.1', '1')), true);
  assert.equal(viaHttps(req('192.168.178.20', '1')), false, 'a device in the network cannot claim https');
  assert.equal(viaHttps(req('127.0.0.1')), false);
});

test('COOKIE_SECURE=true still sets „Secure“ without the header', async () => {
  const own = await startTestApp({ env: { COOKIE_SECURE: 'true' } });
  try {
    const res = await fetch(`${own.base}/api/auth/register`, { method: 'POST', headers: HEADERS, body: JSON.stringify({ username: 'immer', password: 'geheim123', displayName: 'Ida' }) });
    assert.match(res.headers.get('set-cookie') ?? '', /; Secure$/);
  } finally {
    await own.close();
  }
});

test('Changing the password signs out every other device, this one stays signed in', async () => {
  const here = new Client(app.base);
  const reg = await here.post('/api/auth/register', { username: 'wechsel', password: 'geheim123', displayName: 'Wenche' });
  const id = reg.data.user.id as string;
  const phone = new Client(app.base);
  const tablet = new Client(app.base);
  for (const c of [phone, tablet]) assert.equal((await c.post('/api/auth/login', { username: 'wechsel', password: 'geheim123' })).status, 200);
  const stranger = new Client(app.base);
  await stranger.post('/api/auth/register', { username: 'andere', password: 'geheim123', displayName: 'Anne' });
  // a wrong current password changes nothing
  assert.equal((await here.post('/api/account/change-password', { current: 'falsch', next: 'nochgeheimer1' })).status, 400);
  assert.equal((await phone.get('/api/me')).status, 200);
  assert.equal((await here.post('/api/account/change-password', { current: 'geheim123', next: 'nochgeheimer1' })).status, 200);
  assert.equal((await here.get('/api/me')).status, 200);
  assert.equal((await phone.get('/api/me')).status, 401);
  assert.equal((await tablet.get('/api/me')).status, 401);
  assert.equal(app.db.get<{ n: number }>('SELECT COUNT(*) AS n FROM auth_sessions WHERE user_id = ?', id)!.n, 1);
  assert.equal((await stranger.get('/api/me')).status, 200, 'other accounts are untouched');
  assert.equal((await phone.post('/api/auth/login', { username: 'wechsel', password: 'nochgeheimer1' })).status, 200);
});

test('The current password cannot be tried without limit; other accounts are not slowed down', async () => {
  const c = new Client(app.base);
  await c.post('/api/auth/register', { username: 'raten', password: 'geheim123', displayName: 'Rune' });
  const other = new Client(app.base);
  await other.post('/api/auth/register', { username: 'ruhig', password: 'geheim123', displayName: 'Randi' });
  for (let i = 0; i < 10; i++) assert.equal((await c.post('/api/account/change-password', { current: `falsch${i}`, next: 'nochgeheimer1' })).status, 400);
  const blocked = await c.post('/api/account/change-password', { current: 'geheim123', next: 'nochgeheimer1' });
  assert.equal(blocked.status, 429, JSON.stringify(blocked.data));
  assert.equal((await other.post('/api/account/change-password', { current: 'geheim123', next: 'nochgeheimer1' })).status, 200);
  // the password is unchanged
  assert.equal((await new Client(app.base).post('/api/auth/login', { username: 'raten', password: 'geheim123' })).status, 200);
});
