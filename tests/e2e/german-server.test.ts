/**
 * PC version of the German course in a real browser (1.1.0): first start in Norwegian, own account, welcome flow, first
 * lesson, settings areas of the PC (accounts, phone app), sign-out. Prerequisite: `npm run build`.
 */
import '../../src/course/use-german.ts';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { Browser, Page } from 'playwright';
import { launch } from './launch.ts';
import { startTestApp } from '../server-helpers.ts';

const dist = path.resolve('dist/public');
const shots = path.resolve('test-results');
let app: Awaited<ReturnType<typeof startTestApp>>;
let browser: Browser;
let page: Page;

before(async () => {
  assert.ok(fs.existsSync(path.join(dist, 'app.js')), 'Bitte zuerst npm run build ausführen');
  fs.mkdirSync(shots, { recursive: true });
  app = await startTestApp({ staticDir: dist });
  browser = await launch();
  page = await browser.newPage({ viewport: { width: 1360, height: 900 }, reducedMotion: 'reduce' });
});
after(async () => {
  await browser?.close();
  await app?.close();
});

test('PC version, German course: Norwegian interface, own account, welcome flow, first lesson', async () => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${app.base}/?kurs=de`);
  await page.getByTestId('choose-lang-no').click();
  await page.getByRole('heading', { name: 'Opprett konto' }).waitFor();
  assert.match(await page.title(), /Deutsch für Dich/);
  await page.getByText('Schritt für Schritt zum Deutschen.').waitFor();
  await page.screenshot({ path: path.join(shots, 'pc-de-01-register.png') });
  await page.getByLabel('Visningsnavn').fill('Ingrid');
  await page.getByLabel('Brukernavn').fill('ingrid');
  await page.getByLabel('Passord').fill('geheim123');
  await page.getByRole('button', { name: /Opprett konto og start/ }).click();
  // welcome flow in Norwegian, then straight into the first German lesson
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Neste', exact: true }).click();
  await page.getByRole('button', { name: /helt fra begynnelsen|nybegynner/i }).click();
  await page.getByTestId('intro-part').waitFor();
  await page.getByRole('heading', { name: 'Hallo!' }).waitFor();
  const me = (await (await page.request.get(`${app.base}/api/me`)).json()) as { course: string; settings: { uiLanguage: string } };
  assert.equal(me.course, 'de');
  assert.equal(me.settings.uiLanguage, 'no');
  assert.deepEqual(errors, []);
});

test('PC version, German course: accounts and phone app in the settings, sign-out', async () => {
  await page.goto(`${app.base}/einstellungen`);
  await page.getByRole('link', { name: /Brukeradministrasjon/ }).waitFor();
  await page.getByRole('link', { name: /Mobilapp/ }).first().click();
  await page.getByText('Som app på mobilen').first().waitFor();
  await page.screenshot({ path: path.join(shots, 'pc-de-02-phone-app.png') });
  await page.goto(`${app.base}/`);
  // the app tour of new accounts first
  const skip = page.getByTestId('app-tour').getByRole('button', { name: 'Hopp over', exact: true });
  await skip.waitFor({ timeout: 5000 }).then(() => skip.click(), () => undefined);
  await page.getByTestId('app-tour').waitFor({ state: 'detached' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(shots, 'pc-de-03-overview.png') });
  await page.locator('aside').getByRole('button', { name: /Logg ut/ }).click();
  await page.getByRole('heading', { name: 'Logg inn' }).waitFor();
  await page.getByText('Én konto for begge kursene.').waitFor();
});
