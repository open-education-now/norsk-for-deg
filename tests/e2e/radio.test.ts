/**
 * Radio on the start page (1.4.2): AAC stream first, MP3 if it fails, a message if neither works. The stations are replaced by a
 * short sound of our own, so the test needs no internet. Prerequisite: `npm run build`.
 */
import '../../src/course/use-german.ts';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import type { Browser, Page } from 'playwright';
import { launch } from './launch.ts';
import { startTestApp } from '../server-helpers.ts';

let app: Awaited<ReturnType<typeof startTestApp>>;
let browser: Browser;
let page: Page;
let asked: string[] = [];
let working: RegExp = /aac|mp3/;
let hanging = false;

/** 20 s of silence as WAV */
function silence(): Buffer {
  const bytes = 8000 * 2 * 20;
  const b = Buffer.alloc(44 + bytes);
  b.write('RIFF', 0);
  b.writeUInt32LE(36 + bytes, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(8000, 24);
  b.writeUInt32LE(16000, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(bytes, 40);
  return b;
}

before(async () => {
  app = await startTestApp({ staticDir: path.resolve('dist/public') });
  browser = await launch();
  page = await browser.newPage({ viewport: { width: 1360, height: 900 }, reducedMotion: 'reduce' });
  await page.route(/sslstream\.dlf\.de/, (r) => {
    const kind = /aac/.test(r.request().url()) ? 'aac' : 'mp3';
    if (asked.at(-1) !== kind) asked.push(kind);
    if (hanging) return; // connected, but nothing ever plays
    return working.test(kind) ? r.fulfill({ contentType: 'audio/wav', body: silence() }) : r.fulfill({ status: 404, body: '' });
  });
  await page.goto(`${app.base}/?kurs=de`);
  await page.getByTestId('choose-lang-en').click();
  await page.getByLabel('Display name').fill('Ingrid');
  await page.getByLabel('Username').fill('ingrid');
  await page.getByLabel('Password').fill('geheim123');
  await page.getByRole('button', { name: /Create account and start/ }).click();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.getByRole('button', { name: /from the very beginning|beginner/i }).click();
  await page.getByTestId('intro-part').waitFor();
  await page.goto(`${app.base}/`);
  const skip = page.getByTestId('app-tour').getByRole('button', { name: 'Skip', exact: true });
  await skip.waitFor({ timeout: 5000 }).then(() => skip.click(), () => undefined);
  await page.getByTestId('app-tour').waitFor({ state: 'detached' });
});
after(async () => {
  await browser?.close();
  await app?.close();
});

const scene = () => page.getByTestId('radio-scene');
const card = () => page.locator('div', { has: scene() }).last();

test('radio: AAC plays; stopping is not an error', async () => {
  await scene().click();
  await card().getByText('live', { exact: true }).waitFor();
  assert.deepEqual(asked, ['aac']);
  await scene().click();
  await card().getByText('live', { exact: true }).waitFor({ state: 'detached' });
  assert.equal(await card().getByRole('alert').count(), 0);
});

test('radio: MP3 takes over if AAC fails; if both fail there is a message', async () => {
  asked = [];
  working = /mp3/;
  await scene().click();
  await card().getByText('live', { exact: true }).waitFor();
  assert.deepEqual(asked, ['aac', 'mp3']);
  await scene().click();
  asked = [];
  working = /none/;
  await scene().click();
  await card().getByRole('alert').waitFor();
  assert.deepEqual(asked, ['aac', 'mp3']);
});

test('radio: a stream that never starts does not load forever', async () => {
  asked = [];
  hanging = true;
  await page.clock.install();
  await page.reload();
  await scene().click();
  await page.waitForTimeout(300);
  assert.deepEqual(asked, ['aac']);
  await page.clock.runFor(15_500);
  await page.waitForTimeout(300);
  assert.deepEqual(asked, ['aac', 'mp3']);
  assert.equal(await card().getByRole('alert').count(), 0);
  await page.clock.runFor(15_500);
  await card().getByRole('alert').waitFor();
});
