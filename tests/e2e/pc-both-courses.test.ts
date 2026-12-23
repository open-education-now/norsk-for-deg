/**
 * The real PC version (dist/server.mjs): one address, both courses, one account for both (1.2.0). Started with temporary
 * databases – never with the learning data in data/. Prerequisite: `npm run build`.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import type { Browser } from 'playwright';
import { launch } from './launch.ts';

const server = path.resolve('dist/server.mjs');
let proc: ChildProcess;
let base = '';
let tmp = '';
let browser: Browser;

const freePort = (): Promise<number> =>
  new Promise((resolve) => {
    const s = net.createServer().listen(0, '127.0.0.1', () => {
      const p = (s.address() as net.AddressInfo).port;
      s.close(() => resolve(p));
    });
  });

before(async () => {
  assert.ok(fs.existsSync(server), 'Bitte zuerst npm run build ausführen');
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vennskap-pc-'));
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', server], {
    env: {
      ...process.env,
      HOST: '127.0.0.1',
      PORT: String(port),
      HTTPS: 'off',
      BACKUP_KEEP: '0',
      AI_PROVIDER: 'none',
      ANTHROPIC_API_KEY: '',
      TTS_PROVIDER: 'browser',
      DATABASE_PATH: path.join(tmp, 'norsk.db'),
      DATABASE_PATH_DE: path.join(tmp, 'deutsch.db'),
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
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
    proc.stdout!.on('data', on);
    proc.stderr!.on('data', on);
    proc.on('exit', (code) => reject(new Error(`Server beendet (${code}):\n${out}`)));
  });
  assert.match(out, /Norsk for Deg: Datenbank .*norsk\.db/);
  assert.match(out, /Deutsch für Dich: Datenbank .*deutsch\.db/);
  browser = await launch();
});

after(async () => {
  await browser?.close();
  proc?.kill();
  await new Promise((r) => setTimeout(r, 500));
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('PC version: one address, two courses, one account; switching keeps the sign-in', async () => {
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 }, reducedMotion: 'reduce' });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const me = async (): Promise<{ course: string; user: { username: string } }> => (await (await page.request.get(`${base}/api/me`)).json()) as never;

  // first start: start page, Norwegian with German explanations – one page, no second question
  await page.goto(base);
  await page.getByTestId('start-lang-de').click();
  await page.getByTestId('choose-course-no').click();
  await page.getByRole('heading', { name: 'Konto anlegen' }).waitFor();
  await page.getByLabel('Anzeigename').fill('Kari');
  await page.getByLabel('Benutzername').fill('kari');
  await page.getByLabel('Passwort').fill('geheim123');
  await page.getByRole('button', { name: /Konto anlegen und starten/ }).click();
  await page.getByRole('heading', { name: 'Schön, dass du da bist' }).waitFor();
  assert.deepEqual([(await me()).course, (await me()).user.username], ['no', 'kari']);

  // to the German course (1.2.0): the same account – no second sign-in, the name is already there
  await page.goto(`${base}/?kurs=de`);
  await page.getByTestId('choose-lang-en').click();
  await page.getByRole('heading', { name: 'Great to have you here' }).waitFor();
  assert.equal(await page.locator('#ob-name').inputValue(), 'Kari');
  assert.deepEqual([(await me()).course, (await me()).user.username], ['de', 'kari']);

  // back to Norwegian: still signed in as kari (each course has its own cookie)
  await page.goto(`${base}/?kurs=no`);
  // welcome flow not finished: the language page comes first again (0.21.0) – but no sign-in
  await page.getByTestId('choose-lang-de').waitFor();
  assert.equal(await page.getByRole('heading', { name: 'Anmelden' }).count(), 0);
  assert.deepEqual([(await me()).course, (await me()).user.username], ['no', 'kari']);
  // the phone app is served too
  assert.equal((await page.request.get(`${base}/app/`)).status(), 200);
  assert.equal((await page.request.get(`${base}/app/audio-de/index.json`)).status(), 200);
  assert.deepEqual(errors, []);
});
