/**
 * End-to-end test in a real browser (Chromium/Playwright) against the built client:
 * registration → 15-minute session → introduction → exercises → reload → resume (AC-02),
 * keyboard operation, mobile view without horizontal overflow (AC-08),
 * no API key in the client bundle (AC-07).
 * Prerequisite: `npm run build` has been run.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, type Browser, type Page } from 'playwright';
import { startTestApp } from '../helpers.ts';

const dist = path.resolve('dist/public');
const shots = path.resolve('test-results');
const FAKE_KEY = 'sk-ant-test-THIS-MUST-NOT-LEAK-1234567890';
let app: Awaited<ReturnType<typeof startTestApp>>;
let browser: Browser;
let page: Page;

before(async () => {
  assert.ok(fs.existsSync(path.join(dist, 'app.js')), 'Bitte zuerst npm run build ausführen');
  fs.mkdirSync(shots, { recursive: true });
  // A (fake) key is set so that we can check that it is never delivered.
  app = await startTestApp({ staticDir: dist, env: { ANTHROPIC_API_KEY: FAKE_KEY } });
  browser = await chromium.launch();
  page = await browser.newPage({ viewport: { width: 1360, height: 900 }, reducedMotion: 'reduce' }); // without splash animation
});
after(async () => {
  await browser?.close();
  await app?.close();
});

const shot = (name: string) => page.screenshot({ path: path.join(shots, `${name}.png`), fullPage: true });

test('First start: registration and empty dashboard without invented data', async () => {
  await page.goto(app.base);
  await page.getByRole('heading', { name: 'Konto anlegen' }).waitFor();
  await shot('01-register');
  await page.getByLabel('Anzeigename').fill('Maxim');
  await page.getByLabel('Benutzername').fill('maxim');
  await page.getByLabel('Passwort').fill('geheim123');
  await page.getByRole('button', { name: /Konto anlegen und starten/ }).click();
  // Welcome flow: name, goal, interests/daily goal, prior knowledge
  await page.getByRole('heading', { name: 'Schön, dass du da bist' }).waitFor();
  await shot('01b-welcome');
  await page.getByRole('button', { name: 'Weiter' }).click();
  await page.getByRole('button', { name: 'Arbeit in Norwegen' }).click();
  await page.getByRole('button', { name: 'Weiter' }).click();
  await page.getByRole('button', { name: '15 Min.' }).click();
  await page.getByRole('button', { name: 'Weiter' }).click();
  await page.getByRole('button', { name: /Ich fange ganz neu an/ }).click();
  await page.getByRole('heading', { name: /Maxim/ }).waitFor();
  await page.getByText('Heute lernen').waitFor();
  const text = await page.locator('main').innerText();
  assert.match(text, /0 \/ 38/);
  assert.match(text, /0 Min\./);
  assert.match(text, /unbekannt/);
  assert.match(text, /0 \/ 15 Min\. heute/);
  assert.match(text, /Noch keine Lernserie/);
  await shot('02-dashboard-empty');
});

test('AC-02: choose 15 minutes, introduction, answer exercises, resume at the same place after reload', async () => {
  await page.getByRole('radio', { name: '15 Min.' }).click();
  await page.getByRole('button', { name: /Sitzung starten · 15 Min\./ }).click();
  await page.getByRole('heading', { name: 'Hei!' }).waitFor();
  await shot('03-intro');
  await page.getByRole('button', { name: 'Zu den Übungen' }).click();
  // Exercise 1: multiple choice
  await page.getByText('Was sagst du morgens zur Begrüßung?').waitFor();
  await page.getByRole('radio', { name: /God morgen/ }).click();
  await page.getByRole('button', { name: 'Prüfen' }).click();
  await page.getByText('Richtig', { exact: true }).waitFor();
  await shot('04-feedback-correct');
  // Reload: same position, stored answer visible
  await page.reload();
  await page.getByText('Richtig', { exact: true }).waitFor();
  assert.match(await page.locator('main').innerText(), /Schritt 2 \/ \d+/);
  // Continue with the keyboard (focus is on „Weiter“)
  await page.getByRole('button', { name: 'Weiter' }).focus();
  await page.keyboard.press('Enter');
  // Exercise 2: match word pairs by clicking
  await page.getByText('Tippe links ein norwegisches Wort an').waitFor();
  const pairs: [string, string][] = [
    ['hei', 'hallo'],
    ['takk', 'danke'],
    ['nei', 'nein'],
    ['unnskyld', 'Entschuldigung'],
    ['ha det', 'tschüss'],
  ];
  for (const [l, r] of pairs) {
    await page.getByRole('list', { name: 'Norwegisch' }).getByRole('button', { name: l, exact: true }).click();
    await page.getByRole('list', { name: 'Bedeutungen' }).getByRole('button', { name: new RegExp(`^${r}`) }).click();
  }
  await page.getByRole('button', { name: 'Prüfen' }).click();
  await page.getByText('Richtig', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Weiter' }).click();
  // Exercise 3: answer wrongly → hint + explanation + solution
  await page.getByText('Was bedeutet „Vær så god“?').waitFor();
  await page.getByRole('radio', { name: /Guten Tag/ }).click();
  await page.getByRole('button', { name: 'Prüfen' }).click();
  await page.getByText('Noch nicht richtig').waitFor();
  await page.getByText('Bitte sehr (beim Geben)', { exact: false }).first().waitFor();
  await shot('05-feedback-wrong');
  await page.getByRole('button', { name: 'Weiter' }).click();
  // Exercise 4: translation with the æøå bar and an alternative solution
  await page.getByText('Ich heiße Maxim.').first().waitFor();
  await page.getByLabel('Deine Übersetzung').fill('Mitt navn er Maxim');
  await page.keyboard.press('Enter');
  await page.getByText('Richtig', { exact: true }).waitFor();
  await shot('06-translation');
  // Pause + resume
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByText('Sitzung pausiert').waitFor();
  await page.reload();
  await page.getByText('Sitzung pausiert').waitFor();
  await page.getByRole('button', { name: 'Fortsetzen' }).click();
  await page.getByText('Ich heiße Maxim.').first().waitFor();
});

test('Learning path, grammar, vocabulary and settings are reachable (no dead navigation items)', async () => {
  // The study session runs in focus mode without sidebar
  assert.equal(await page.getByRole('navigation', { name: 'Hauptnavigation' }).count(), 0);
  await page.getByRole('link', { name: 'Zur Übersicht' }).click();
  await page.getByText('Heute lernen').waitFor();
  for (const [label, heading] of [
    ['Lernpfad', 'Lernpfad'],
    ['Grammatik', 'Grammatik'],
    ['Wortschatz', 'Dein Wörterbuch'],
    ['Hören', 'Hören'],
    ['Sprechen', 'Sprechen'],
    ['Lesen', 'Lesen'],
    ['Schreiben', 'Schreibtraining'],
    ['Norwegen', 'Norwegen'],
    ['Fortschritt', 'Deine Statistik'],
    ['KI-Tutor', 'KI-Tutor'],
    ['Einstellungen', 'Einstellungen'],
  ] as const) {
    // Since 0.12.0 the settings are in the footer of the sidebar, not in the main navigation
    const nav = label === 'Einstellungen' ? page.getByRole('complementary') : page.getByRole('navigation', { name: 'Hauptnavigation' });
    await nav.getByRole('link', { name: new RegExp(`^${label}`) }).click();
    await page.getByRole('heading', { level: 1, name: heading }).waitFor();
  }
  await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: /^Lernpfad/ }).click();
  await shot('07-path');
  await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: /^Grammatik/ }).click();
  // 0.15.0: levels are collapsed (only the current one open) – the search opens all matches
  await page.getByRole('textbox', { name: 'Grammatik durchsuchen' }).fill('V2');
  await page.getByRole('link', { name: /V2-Regel/ }).click();
  await page.getByText('Deutsch ↔ Norwegisch').waitFor();
  await shot('08-grammar-topic');
});

test('AC-07: the API key appears neither in the bundle nor in API responses', async () => {
  const js = await (await fetch(`${app.base}/app.js`)).text();
  assert.equal(js.includes(FAKE_KEY), false);
  const html = await page.content();
  assert.equal(html.includes(FAKE_KEY), false);
  const status = await page.evaluate(async () => (await fetch('/api/ai/status')).text());
  assert.equal(status.includes(FAKE_KEY), false);
  const exp = await page.evaluate(async () => (await fetch('/api/export')).text());
  assert.equal(exp.includes(FAKE_KEY), false);
});

test('AC-08: mobile view without horizontal overflow, navigation collapsible', async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ['/', '/pfad', '/wortschatz', '/grammatik/g-v2', '/fortschritt', '/einstellungen']) {
    await page.goto(app.base + route);
    await page.locator('main h1').first().waitFor();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(overflow <= 1, `horizontales Überlaufen auf ${route}: ${overflow}px`);
  }
  await page.goto(app.base + '/');
  await page.locator('main h1').first().waitFor();
  await shot('09-mobile-dashboard');
  await page.getByRole('button', { name: 'Menü öffnen' }).click();
  await page.getByRole('dialog', { name: 'Navigation' }).waitFor();
  await page.keyboard.press('Escape');
  await page.getByRole('dialog', { name: 'Navigation' }).waitFor({ state: 'detached' });
  // Resume an open session on the phone
  await page.getByRole('button', { name: 'Fortsetzen' }).click();
  await page.getByText('Ich heiße Maxim.').first().waitFor();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflow <= 1);
  await shot('10-mobile-session');
});

test('Dark mode and keyboard focus visible (UX-04, UX-05)', async () => {
  await page.setViewportSize({ width: 1360, height: 900 });
  await page.goto(app.base + '/einstellungen');
  await page.getByLabel('Farbschema').selectOption('dark');
  await page.getByRole('button', { name: 'Einstellungen speichern' }).click();
  await page.getByText('Einstellungen gespeichert.').waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('dark')), true);
  await page.goto(app.base + '/');
  await page.locator('main h1').first().waitFor();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement as Element).outlineStyle);
  assert.notEqual(outline, 'none');
  await shot('11-dark-dashboard');
});

test('Placement test: without prior knowledge it ends after A0 and unlocks nothing (DID-05)', async () => {
  await page.goto(`${app.base}/einstufung`);
  await page.getByRole('heading', { name: /Was kannst du schon/ }).waitFor();
  await page.getByRole('button', { name: 'Test starten' }).click();
  for (let i = 0; i < 5; i++) {
    await page.getByText(`Aufgabe ${i + 1} von 5`).waitFor();
    await page.getByRole('button', { name: 'Weiß ich nicht' }).click();
  }
  await page.getByRole('heading', { name: 'Am besten von vorn' }).waitFor();
  await shot('09-placement-result');
  await page.getByRole('button', { name: 'Mit A0 starten' }).click();
  await page.getByText('Heute lernen').waitFor();
});
