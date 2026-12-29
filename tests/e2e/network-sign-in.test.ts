/**
 * 1.10.0, the real PC version (dist/server.mjs) with http and https: another device signs in only encrypted; an admin creates an
 * account in the interface while the registration is closed. Temporary databases and certificates, only on 127.x (nothing is
 * opened to the network). The „other device“ is a connection from 127.0.0.2: a different address than the PC's 127.0.0.1.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import type { Browser } from 'playwright';
import { findOpenssl } from '../../src/server/certs.ts';
import { launch } from './launch.ts';

const skip = !findOpenssl() && 'OpenSSL nicht gefunden';
const server = path.resolve('dist/server.mjs');
let proc: ChildProcess | undefined;
let browser: Browser | undefined;
let tmp = '';
let port = 0;
let securePort = 0;

const freePort = (): Promise<number> =>
  new Promise((resolve) => {
    const s = net.createServer().listen(0, '127.0.0.1', () => {
      const p = (s.address() as net.AddressInfo).port;
      s.close(() => resolve(p));
    });
  });

interface Answer {
  status: number;
  text: string;
  cookie: string;
}
/** Request of another device (source address 127.0.0.2), over http or https with the installed certificate. */
function device(secure: boolean, method: string, url: string, body?: unknown, cookie = ''): Promise<Answer> {
  return new Promise((resolve, reject) => {
    const options = {
      host: '127.0.0.1',
      port: secure ? securePort : port,
      localAddress: '127.0.0.2',
      method,
      path: url,
      headers: { 'content-type': 'application/json', 'x-requested-with': 'norsk-app', ...(cookie ? { cookie } : {}) },
    };
    const on = (res: http.IncomingMessage): void => {
      let text = '';
      res.setEncoding('utf8');
      res.on('data', (d: string) => (text += d));
      res.on('end', () => resolve({ status: res.statusCode ?? 0, text, cookie: res.headers['set-cookie']?.[0] ?? '' }));
    };
    const req = secure ? https.request({ ...options, ca: fs.readFileSync(path.join(tmp, 'certs', 'ca.crt')) }, on) : http.request(options, on);
    req.on('error', reject);
    req.end(body === undefined ? undefined : JSON.stringify(body));
  });
}

before(async () => {
  if (skip) return;
  assert.ok(fs.existsSync(server), 'Bitte zuerst npm run build ausführen');
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vennskap-lan-'));
  port = await freePort();
  securePort = await freePort();
  const started = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', server], {
    env: {
      ...process.env,
      HOST: '127.0.0.1',
      PORT: String(port),
      HTTPS: 'on',
      HTTPS_PORT: String(securePort),
      LAN_HTTP: 'false',
      CERTS_DIR: path.join(tmp, 'certs'),
      ALLOW_REGISTRATION: 'false',
      BACKUP_KEEP: '0',
      AI_PROVIDER: 'none',
      ANTHROPIC_API_KEY: '',
      TTS_PROVIDER: 'browser',
      DATABASE_PATH: path.join(tmp, 'norsk.db'),
      DATABASE_PATH_DE: path.join(tmp, 'deutsch.db'),
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc = started;
  let out = '';
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Server startet nicht:\n${out}`)), 60_000);
    const on = (d: Buffer): void => {
      out += d.toString();
      if (out.includes('läuft auf') && out.includes('  KI: ')) {
        clearTimeout(timer);
        resolve();
      }
    };
    started.stdout.on('data', on);
    started.stderr.on('data', on);
    started.on('exit', (code) => reject(new Error(`Server beendet (${code}):\n${out}`)));
  });
  browser = await launch();
});

after(async () => {
  await browser?.close();
  proc?.kill();
  await new Promise((r) => setTimeout(r, 500));
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
});

test('Admin creates an account although the registration is closed; the person signs in from another device, only encrypted', { skip }, async () => {
  const ctx = await browser!.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // on the PC itself: http as before
  await page.goto(`http://127.0.0.1:${port}`);
  await page.getByTestId('start-lang-de').click();
  await page.getByTestId('choose-course-no').click();
  await page.getByLabel('Anzeigename').fill('Chefin');
  await page.getByLabel('Benutzername').fill('chefin');
  await page.getByLabel('Passwort').fill('geheim123');
  await page.getByRole('button', { name: /Konto anlegen und starten/ }).click();
  await page.getByRole('heading', { name: 'Schön, dass du da bist' }).waitFor();
  const api = { headers: { 'x-requested-with': 'norsk-app' } };
  assert.equal((await page.request.post(`http://127.0.0.1:${port}/api/onboarding`, { ...api, data: { displayName: 'Chefin', targetLevel: 'B2', goal: 'Reisen', profession: '', interests: [], dailyGoalMinutes: 10 } })).status(), 200);
  await page.request.post(`http://127.0.0.1:${port}/api/tour`, { ...api, data: { done: true } });

  await page.goto(`http://127.0.0.1:${port}/einstellungen/benutzer`);
  await page.getByRole('button', { name: 'Konto für jemanden anlegen' }).click();
  const form = page.locator('form').filter({ has: page.getByLabel('Startpasswort') });
  await form.getByLabel('Benutzername').fill('gast');
  await form.getByLabel('Anzeigename').fill('Gast');
  await form.getByLabel('Startpasswort').fill('startwort1');
  if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, 'admin.png') });
  await form.getByRole('button', { name: 'Konto anlegen' }).click();
  await page.getByText('Konto „gast“ angelegt.').waitFor();
  await page.getByText('· Gast').waitFor();
  // the same name again: understandable message, the form stays
  await page.getByRole('button', { name: 'Konto für jemanden anlegen' }).click();
  await form.getByLabel('Benutzername').fill('gast');
  await form.getByLabel('Startpasswort').fill('startwort1');
  await form.getByRole('button', { name: 'Konto anlegen' }).click();
  await page.getByText('Dieser Benutzername ist bereits vergeben.').waitFor();
  assert.deepEqual(errors, []);

  // another device over http: page with the steps, certificate, phone app – no sign-in
  const login = { username: 'gast', password: 'startwort1' };
  const start = await device(false, 'GET', '/');
  assert.equal(start.status, 403);
  assert.ok(start.text.includes(`https://127.0.0.1:${securePort}/`), start.text.slice(0, 300));
  const refused = await device(false, 'POST', '/api/auth/login', login);
  assert.equal(refused.status, 403);
  assert.match(refused.text, /https_required/);
  assert.match(refused.cookie, /^nsc_session=;/, 'no sign-in cookie over http');
  assert.match((await device(false, 'GET', '/zertifikat.crt')).text, /BEGIN CERTIFICATE/);
  assert.equal((await device(false, 'GET', '/app/')).status, 200);

  // over https with the certificate: signed in, cookie „Secure“, no admin
  const ok = await device(true, 'POST', '/api/auth/login', login);
  assert.equal(ok.status, 200, ok.text);
  assert.match(ok.cookie, /; Secure$/);
  const cookie = ok.cookie.split(';')[0]!;
  const me = JSON.parse((await device(true, 'GET', '/api/me', undefined, cookie)).text) as { user: { username: string; isAdmin: boolean } };
  assert.deepEqual([me.user.username, me.user.isAdmin], ['gast', false]);
  // even with a valid cookie http answers nothing
  assert.equal((await device(false, 'GET', '/api/me', undefined, cookie)).status, 403);
  // registering is still closed
  assert.equal((await device(true, 'POST', '/api/auth/register', { username: 'fremd', password: 'geheim123', displayName: 'Fremd' })).status, 403);

  // the sign-in page says who creates accounts
  const guest = await browser!.newContext({ ignoreHTTPSErrors: true, reducedMotion: 'reduce' });
  const p2 = await guest.newPage();
  await p2.goto(`https://127.0.0.1:${securePort}`);
  await p2.getByTestId('start-lang-de').click();
  await p2.getByTestId('choose-course-no').click();
  await p2.getByText('Noch kein Konto? Ein Admin kann dir eins anlegen').waitFor();
  if (process.env.SHOTS) {
    await p2.setViewportSize({ width: 390, height: 844 });
    await p2.waitForTimeout(4000); // opening picture
    await p2.screenshot({ path: path.join(process.env.SHOTS, 'login.png') });
    await p2.setContent(start.text);
    await p2.screenshot({ path: path.join(process.env.SHOTS, 'notice.png'), fullPage: true });
  }
  await guest.close();
  await ctx.close();
});
