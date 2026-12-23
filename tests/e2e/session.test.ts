/**
 * End-to-end test in a real browser (Chromium/Playwright) against the built client:
 * registration → 15-minute session → introduction → exercises → reload → resume (AC-02),
 * keyboard operation, mobile view without horizontal overflow (AC-08),
 * no API key in the client bundle (AC-07).
 * Prerequisite: `npm run build` has been run.
 */
import '../../src/course/use-norwegian.ts';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { Browser, Page } from 'playwright';
import { launch } from './launch.ts';
import { throughIntro, toOverview } from './flow.ts';
import { startTestApp } from '../server-helpers.ts';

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
  browser = await launch();
  page = await browser.newPage({ viewport: { width: 1360, height: 900 }, reducedMotion: 'reduce' }); // without splash animation
});
after(async () => {
  await browser?.close();
  await app?.close();
});

const shot = (name: string) => page.screenshot({ path: path.join(shots, `${name}.png`), fullPage: true });

test('First start: registration and empty dashboard without invented data', async () => {
  await page.goto(`${app.base}/?kurs=no`);
  // 0.17.0: first start of the device – choose the language before the sign-in
  await page.getByTestId('choose-lang-en').waitFor();
  await shot('00-language');
  await page.getByTestId('choose-lang-de').click();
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
  // 0.29.0: straight into the first lesson, no tour in between
  await page.getByRole('heading', { name: 'Hei!' }).waitFor();
  assert.match(page.url(), /\/sitzung\//);
  assert.equal(await page.getByTestId('app-tour').count(), 0);
  await toOverview(page, 'keep');
  await page.getByRole('heading', { name: /Maxim/ }).waitFor();
  // 0.17.0: app tour after the welcome flow – step by step, the menu item is highlighted
  const tour = page.getByTestId('app-tour');
  await tour.getByRole('heading', { name: 'Willkommen bei Norsk for Deg!' }).waitFor();
  await shot('02a-tour-start');
  await tour.getByRole('button', { name: 'Tour starten' }).click();
  await tour.getByRole('heading', { name: 'Heute lernen' }).waitFor();
  await tour.getByRole('button', { name: 'Weiter' }).click();
  await tour.getByRole('heading', { name: 'Lernpfad' }).waitFor();
  await page.waitForTimeout(300);
  const ring = await tour.locator('div.ring-3').boundingBox();
  const navItem = await page.locator('aside a[href="/pfad"]').boundingBox();
  assert.ok(ring && navItem && Math.abs(ring.x + 6 - navItem.x) < 2 && Math.abs(ring.y + 6 - navItem.y) < 2, `highlight around the menu item: ${JSON.stringify({ ring, navItem })}`);
  await shot('02b-tour-path');
  for (let i = 0; i < 10 && (await tour.getByRole('button', { name: 'Tour beenden' }).count()) === 0; i++) await tour.getByRole('button', { name: 'Weiter' }).click();
  await tour.getByRole('heading', { name: 'Los geht’s!' }).waitFor();
  await tour.getByRole('button', { name: 'Tour beenden' }).click();
  await tour.waitFor({ state: 'detached' });
  const me = (await (await page.request.get(`${app.base}/api/me`)).json()) as { profile: { tourDone: boolean }; settings: { uiLanguage: string } };
  assert.equal(me.profile.tourDone, true);
  assert.equal(me.settings.uiLanguage, 'de');
  await page.reload();
  await page.getByText('Heute lernen').waitFor();
  assert.equal(await page.getByTestId('app-tour').count(), 0, 'the tour only appears once');
  // 0.29.0: short overview for beginners – cards without data wait
  const text = await page.locator('main').innerText();
  assert.match(text, /Deine erste Lektion: „Hei!“/);
  assert.doesNotMatch(text, /0 \/ 46|Noch keine Lernserie|Teilkompetenzen|So entsteht dein Plan/);
  await page.getByTestId('more-later').waitFor();
  await shot('02-dashboard-empty');
  await page.getByTestId('arrange-open').click();
  await page.getByTestId('arrange-panel').getByRole('button', { name: '„Teilkompetenzen“ einblenden' }).click();
  await page.getByTestId('arrange-panel').getByRole('button', { name: 'Fertig' }).click();
  // arranged by the person → every chosen card is shown, with real (empty) values
  const arranged = await page.locator('main').innerText();
  for (const re of [/unbekannt/, /0 \/ 46/, /0 Min\./, /0 \/ 15 Min\. heute/, /Noch keine Lernserie/]) assert.match(arranged, re);
  await page.getByTestId('arrange-open').click();
  await page.getByTestId('arrange-panel').getByRole('button', { name: 'Standard wiederherstellen' }).click();
  await page.getByTestId('arrange-panel').getByRole('button', { name: 'Fertig' }).click();
});

test('AC-02: choose 15 minutes, introduction, answer exercises, resume at the same place after reload', async () => {
  await page.getByRole('radio', { name: '15 Min.' }).click();
  await page.getByRole('button', { name: /Sitzung starten · 15 Min\./ }).click();
  // the first lesson is still open from the welcome flow
  await page.getByRole('button', { name: 'Neue Sitzung starten' }).click();
  await page.getByRole('heading', { name: 'Hei!' }).waitFor();
  // 0.29.0: introduction in parts, with a quick question; the part survives a reload
  await page.getByTestId('intro-next').click();
  await page.getByRole('heading', { name: 'Begrüßen', exact: true }).waitFor();
  const quick = page.getByTestId('quick-check');
  await quick.getByRole('button', { name: 'guten Morgen' }).click();
  await quick.getByText('Nicht ganz').waitFor();
  await shot('03-intro');
  await page.reload();
  await page.getByRole('heading', { name: 'Begrüßen', exact: true }).waitFor();
  assert.equal(await throughIntro(page), 5, 'six parts: five sections and the reading text');
  // Exercise 1: multiple choice
  await page.getByText('Was sagst du morgens zur Begrüßung?').waitFor();
  // 0.29.0: a click answers directly
  await page.getByRole('radio', { name: /God morgen/ }).click();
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
  assert.equal(await page.getByTestId('how-to').count(), 0, 'second multiple choice: „So geht’s“ is folded');
  // keyboard: choosing and checking stay two steps
  await page.locator('main').click({ position: { x: 5, y: 5 } });
  const wrong = await page.getByRole('radio').allInnerTexts();
  await page.keyboard.press(String(wrong.findIndex((x) => /Guten Tag/.test(x)) + 1));
  await page.waitForTimeout(200);
  assert.equal(await page.getByText('Noch nicht richtig').count(), 0);
  await page.keyboard.press('Enter');
  await page.getByText('Noch nicht richtig').waitFor();
  await page.getByText('Bitte sehr (beim Geben)', { exact: false }).first().waitFor();
  await shot('05-feedback-wrong');
  await page.getByRole('button', { name: 'Weiter' }).click();
  // 0.30.0: listening inside the lesson – hear the sentence, choose the meaning; it can be skipped without sound
  await page.getByText('Was bedeutet der Satz, den du hörst?').waitFor();
  assert.equal(await page.getByTestId('no-audio').count(), 1);
  assert.doesNotMatch(await page.locator('main').innerText(), /Vi ses/, 'the sentence is not shown before the answer');
  await page.getByRole('radio', { name: /Mach's gut! Bis bald!/ }).click();
  await page.getByText('Richtig', { exact: true }).waitFor();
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
  // 0.32.0: a beginner sees the short menu first, the rest is one click away
  const menu = page.getByRole('navigation', { name: 'Hauptnavigation' });
  await menu.getByTestId('menu-all').waitFor();
  assert.equal(await menu.getByRole('link', { name: /^Grammatik/ }).count(), 0);
  assert.equal(await menu.getByRole('link').count(), 6);
  await menu.getByTestId('menu-all').click();
  assert.equal(await menu.getByRole('link').count(), 14);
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

test('1.8.0 week review: card on the statistics page, picture as PNG', async () => {
  await page.goto(`${app.base}/fortschritt`);
  const card = page.getByTestId('week-review');
  await card.getByRole('heading', { name: 'Deine letzten 7 Tage' }).waitFor();
  assert.equal(await card.getByRole('list', { name: 'Lernminuten an den letzten 7 Tagen' }).getByRole('listitem').count(), 7);
  const share = card.getByRole('button', { name: 'Als Bild teilen' });
  assert.equal(await share.isEnabled(), true, 'earlier tests in this file have practised');
  const [download] = await Promise.all([page.waitForEvent('download'), share.click()]);
  assert.match(download.suggestedFilename(), /^norsk-woche-\d{4}-\d{2}-\d{2}\.png$/);
  const file = await download.path();
  const { readFileSync } = await import('node:fs');
  const png = readFileSync(file);
  assert.equal(png.subarray(1, 4).toString('latin1'), 'PNG');
  assert.equal(png.readUInt32BE(16), 1080);
  assert.equal(png.readUInt32BE(20), 1350);
  await download.saveAs(path.join(shots, 'week-review-picture.png'));
  await card.getByText('Das Bild wurde heruntergeladen.').waitFor();
  await shot('week-review');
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
  await page.goto(app.base + '/einstellungen/aussehen');
  await page.getByRole('radio', { name: 'Dunkel' }).click();
  await page.getByTestId('settings-saved').waitFor();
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

test('0.17.0: first start in English – sign-in and tour in English, account language English', async () => {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  try {
    await p.goto(`${app.base}/?kurs=no`);
    await p.getByTestId('choose-lang-en').click();
    await p.getByRole('heading', { name: 'Sign in' }).waitFor();
    await p.getByRole('button', { name: 'Create new account' }).click();
    await p.getByLabel('Display name').fill('Ingrid');
    await p.getByLabel('Username').fill('ingrid');
    await p.getByLabel('Password').fill('geheim123');
    await p.getByRole('button', { name: /Create account and start/ }).click();
    await p.getByRole('button', { name: 'Skip' }).click();
    const tour = p.getByTestId('app-tour');
    await tour.getByRole('heading', { name: 'Welcome to Norsk for Deg!' }).waitFor();
    // on the phone: the step „Practise“ points to „More“ in the bottom bar
    for (let i = 0; i < 5 && (await tour.getByRole('heading', { name: 'Practise' }).count()) === 0; i++) await tour.getByRole('button', { name: /Start tour|Next/ }).click();
    await tour.getByRole('heading', { name: 'Practise' }).waitFor();
    await p.waitForTimeout(300);
    const ring = await tour.locator('div.ring-3').boundingBox();
    const more = await p.getByRole('button', { name: 'Open menu' }).boundingBox();
    assert.ok(ring && more && Math.abs(ring.x + 6 - more.x) < 2, `highlight around „More“: ${JSON.stringify({ ring, more })}`);
    await p.screenshot({ path: path.join(shots, '02c-tour-phone-en.png') });
    await p.keyboard.press('Escape');
    await tour.waitFor({ state: 'detached' });
    const me = (await (await p.request.get(`${app.base}/api/me`)).json()) as { profile: { tourDone: boolean }; settings: { uiLanguage: string } };
    assert.equal(me.settings.uiLanguage, 'en', 'the language from the first start is the account default');
    assert.equal(me.profile.tourDone, true, 'Esc ends the tour for good');
  } finally {
    await p.close();
  }
});
