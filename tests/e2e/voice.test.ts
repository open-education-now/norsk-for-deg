/**
 * Speech output via the server (Piper) in a real browser – with a TEST DOUBLE for Piper
 * (tests/fixtures/fake-piper.mjs). The browser has no Norwegian voice here:
 * exactly the case in which the server voices help (e.g. an iPhone without a Norwegian voice).
 * Prerequisite: `npm run build` has been run.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium, type Browser } from 'playwright';
import { startTestApp } from '../helpers.ts';

let app: Awaited<ReturnType<typeof startTestApp>>;
let browser: Browser;
let dir: string;
const calls = (): { args: string[]; input: string }[] =>
  fs.existsSync(path.join(dir, 'voices', 'calls.jsonl'))
    ? fs.readFileSync(path.join(dir, 'voices', 'calls.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l))
    : [];

before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'norsk-voice-'));
  fs.mkdirSync(path.join(dir, 'voices'));
  for (const id of ['no_NO-talesyntese-medium', 'nb_NO-vox-medium']) {
    fs.writeFileSync(path.join(dir, 'voices', `${id}.onnx`), 'x');
    fs.writeFileSync(path.join(dir, 'voices', `${id}.onnx.json`), '{}');
  }
  app = await startTestApp({
    staticDir: path.resolve('dist/public'),
    env: { PIPER_PATH: path.resolve('tests/fixtures/fake-piper.mjs'), PIPER_VOICES_DIR: path.join(dir, 'voices'), TTS_CACHE_DIR: path.join(dir, 'cache') },
  });
  browser = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] });
});
after(async () => {
  await browser?.close();
  await app?.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

test('Server voices: dialogue is played with two voices, speed applies, no voice hint', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); // without splash animation
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(app.base);
  // 0.17.0: first start of the device – choose the language before the sign-in
  await page.getByTestId('choose-lang-de').click();
  await page.getByRole('heading', { name: 'Konto anlegen' }).waitFor();
  await page.getByLabel('Anzeigename').fill('Ohr');
  await page.getByLabel('Benutzername').fill('ohr');
  await page.getByLabel('Passwort').fill('geheim123');
  await page.getByRole('button', { name: /Konto anlegen und starten/ }).click();
  // 0.21.0: complete the welcome flow (skipping it brings back the language page on every start)
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Weiter' }).click();
  await page.getByRole('button', { name: /Ich fange ganz neu an/ }).click();
  await page.getByText('Heute lernen').waitFor();
  // 0.17.0: the app tour appears once after the welcome flow – skipped here (tested in session.test.ts)
  await page.getByTestId('app-tour').getByRole('button', { name: 'Überspringen', exact: true }).click();

  await page.goto(`${app.base}/hoeren/h-a1-01`);
  await page.getByRole('button', { name: 'Dialog abspielen' }).waitFor();
  assert.equal(await page.getByText('Keine norwegische Stimme').count(), 0, 'kein Hinweis – der Server spricht');
  await page.getByRole('radiogroup', { name: 'Sprechtempo' }).getByRole('radio', { name: 'Langsam' }).click();
  await page.getByRole('button', { name: 'Dialog abspielen' }).click();
  // The (very short) test files play through, then the dialogue is over
  await page.getByRole('button', { name: 'Dialog abspielen' }).waitFor({ timeout: 20_000 });
  const lines = calls();
  assert.ok(lines.length >= 4, `mehrere Zeilen erzeugt (${lines.length})`);
  const models = new Set(lines.map((l) => (l.args.join(' ').includes('vox') ? 'vox' : 'talesyntese')));
  assert.deepEqual([...models].sort(), ['talesyntese', 'vox'], 'zwei Personen, zwei Stimmen');
  assert.ok(lines.every((l) => Number(l.args[l.args.indexOf('--length_scale') + 1]) > 1.2), 'Tempo „Langsam“');

  // The read-aloud button in a lesson is active and uses the server
  const before = calls().length;
  await page.goto(`${app.base}/lektion/a0-01`);
  const btn = page.getByRole('button', { name: /^Vorlesen: / }).first();
  assert.equal(await btn.isEnabled(), true);
  await btn.click();
  await page.waitForTimeout(1500);
  assert.ok(calls().length > before);
  assert.deepEqual(errors, []);
  await page.close();
});
