/**
 * UI test for new features in 0.14.0: CSV import with synonyms/antonyms in the dictionary,
 * „shorten“ with a custom number of minutes. Prerequisite: `npm run build`.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { chromium, type Browser, type Page } from 'playwright';
import { startTestApp } from '../helpers.ts';

let app: Awaited<ReturnType<typeof startTestApp>>;
let browser: Browser;
let page: Page;
const pageErrors: string[] = [];

before(async () => {
  app = await startTestApp({ staticDir: path.resolve('dist/public') });
  browser = await chromium.launch();
  page = await browser.newPage({ viewport: { width: 1360, height: 900 }, reducedMotion: 'reduce' });
  page.on('pageerror', (e) => pageErrors.push(e.message));
  await page.goto(app.base);
  // 0.17.0: first start of the device – choose the language before the sign-in
  await page.getByTestId('choose-lang-de').click();
  await page.getByRole('heading', { name: 'Konto anlegen' }).waitFor();
  await page.getByLabel('Anzeigename').fill('Kari');
  await page.getByLabel('Benutzername').fill('kari');
  await page.getByLabel('Passwort').fill('geheim123');
  await page.getByRole('button', { name: /Konto anlegen und starten/ }).click();
  // 0.21.0: complete the welcome flow (skipping it brings back the language page on every start)
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Weiter' }).click();
  await page.getByRole('button', { name: /Ich fange ganz neu an/ }).click();
  await page.getByText('Heute lernen').waitFor();
  // 0.17.0: the app tour appears once after the welcome flow – skipped here (tested in session.test.ts)
  await page.getByTestId('app-tour').getByRole('button', { name: 'Überspringen', exact: true }).click();
});
after(async () => {
  await browser?.close();
  await app?.close();
});

test('CSV import in the dictionary; the linked word shows its antonym', async () => {
  await page.goto(`${app.base}/wortschatz`);
  await page.getByRole('button', { name: 'CSV-Import' }).click();
  await page.locator('input[type=file]').setInputFiles({ name: 'liste.csv', mimeType: 'text/csv', buffer: Buffer.from('Norwegisch;Deutsch\nen sykkel;Fahrrad\nstor;groß\n;leer\n', 'utf8') });
  await page.getByText('1 neue Wörter angelegt, 1 schon vorhandene übernommen.').waitFor();
  await page.getByText('Zeile 4: Wort oder Bedeutung fehlt.').waitFor();
  await page.getByLabel('Wortschatz durchsuchen').fill('stor');
  // expand the entry – synonyms and antonyms are shown there
  await page.locator('li > button', { hasText: 'groß' }).first().click();
  await page.getByText('Gegenteil:').first().waitFor();
  assert.ok(await page.getByText('liten', { exact: true }).first().isVisible());
  await page.screenshot({ path: 'test-results/csv-import.png', fullPage: false });
  assert.deepEqual(pageErrors, []);
});

test('Shorten: remaining time freely selectable', async () => {
  const r = await page.request.post(`${app.base}/api/sessions`, { headers: { 'x-requested-with': 'norsk-app' }, data: { minutes: 30, mode: 'mixed', replace: true } });
  assert.equal(r.status(), 200, await r.text());
  const s = (await r.json()) as { id: string; steps: unknown[] };
  await page.goto(`${app.base}/sitzung/${s.id}`);
  await page.getByText('/ 30 Min.').waitFor();
  await page.getByRole('button', { name: 'Verkürzen' }).click();
  await page.getByLabel('Noch').fill('3');
  await page.getByRole('button', { name: 'Übernehmen' }).click();
  await page.getByText('/ 3 Min.').waitFor();
  const v = await (await page.request.get(`${app.base}/api/sessions/${s.id}`)).json() as { plannedMinutes: number; steps: unknown[] };
  assert.equal(v.plannedMinutes, 3);
  assert.ok(v.steps.length < s.steps.length, 'Schritte gekürzt');
  assert.deepEqual(pageErrors, []);
});

test('Error journal: filter by topic, source and search text, change status, reset (0.14.3)', async () => {
  const uid = app.db.get<{ id: string }>("SELECT id FROM users WHERE username = 'kari'")!.id;
  const now = new Date().toISOString();
  const ins = (id: string, source: string, category: string, original: string, correction: string, status = 'open'): void => {
    app.db.run('INSERT INTO error_events (id, user_id, attempt_id, source, category, skill_id, original, correction, explanation, status, created_at, updated_at) VALUES (?, ?, NULL, ?, ?, NULL, ?, ?, ?, ?, ?, ?)', id, uid, source, category, original, correction, 'Erklärung', status, now, now);
  };
  ins('e2e-1', 'tutor', 'verb_past', 'jeg har jobbe', 'jeg har jobbet');
  ins('e2e-2', 'exercise', 'plural', 'to bil', 'to biler');
  ins('e2e-3', 'writing', 'special_letters', 'ga', 'gå', 'resolved');
  await page.goto(`${app.base}/fehlerjournal`);
  await page.getByText('2 von 2 Einträgen').waitFor();
  await page.getByLabel('Thema', { exact: true }).selectOption('Verben');
  await page.getByText('1 von 2 Einträgen').waitFor();
  assert.equal(await page.getByText('jeg har jobbet').count(), 1);
  assert.equal(await page.getByText('to biler').count(), 0);
  await page.getByRole('button', { name: 'Filter zurücksetzen' }).first().click();
  await page.getByText('2 von 2 Einträgen').waitFor();
  await page.getByLabel('Herkunft').selectOption('exercise');
  await page.getByText('1 von 2 Einträgen').waitFor();
  await page.getByLabel('Herkunft').selectOption('');
  await page.getByLabel('Fehler durchsuchen').fill('biler');
  await page.getByText('1 von 2 Einträgen').waitFor();
  await page.getByLabel('Fehler durchsuchen').fill('gibt es nicht');
  await page.getByText('Keine Einträge für diese Auswahl').waitFor();
  await page.getByRole('button', { name: 'Filter zurücksetzen' }).first().click();
  await page.getByRole('radio', { name: 'Behoben' }).click();
  await page.getByText('1 von 1 Einträgen').waitFor();
  await page.getByText('gå', { exact: true }).waitFor();
  await page.screenshot({ path: 'test-results/fehlerjournal-filter.png', fullPage: false });
  assert.deepEqual(pageErrors, []);
});
