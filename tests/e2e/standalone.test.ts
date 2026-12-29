/**
 * E2E of the HTML version: open the file via file:// (without server), study a session,
 * reload → same state (IndexedDB), hash routes, download and
 * restore a backup, mobile view. Prerequisite: npm run build.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { STORIES } from '../../src/content/stories.ts';
import type { Browser, BrowserContext, Page } from 'playwright';
import { launch } from './launch.ts';
import { throughIntro, toOverview } from './flow.ts';

const file = path.resolve('dist/vennskap.html');
const url = pathToFileURL(file).href + '?kurs=no';
const shots = path.resolve('test-results');
let browser: Browser;
let ctx: BrowserContext;
let page: Page;

before(async () => {
  assert.ok(fs.existsSync(file), 'Bitte zuerst npm run build ausführen');
  fs.mkdirSync(shots, { recursive: true });
  browser = await launch();
  ctx = await browser.newContext({ viewport: { width: 1360, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' }); // without splash animation
  page = await ctx.newPage();
});
after(async () => {
  await browser?.close();
});

test('0.21.0: welcome skipped → language page and welcome flow again on the next start, until completed', async () => {
  const c = await browser.newContext({ viewport: { width: 1360, height: 900 }, reducedMotion: 'reduce' });
  const p = await c.newPage();
  await p.clock.install();
  await p.goto(url);
  await p.getByTestId('choose-lang-de').click();
  await p.getByRole('button', { name: 'Überspringen' }).click();
  await p.getByText('Heute lernen').waitFor();
  // 0.22.1: back from the background after a while (the phone does not reload the app) – also a new start
  // as a string: tsx would otherwise insert a helper (__name) that does not exist in the page
  const visibility = (state: string) =>
    p.evaluate(`Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => '${state}' }); document.dispatchEvent(new Event('visibilitychange'));`);
  await visibility('hidden');
  await p.clock.fastForward(11_000);
  await visibility('visible');
  await p.getByTestId('choose-lang-de').click();
  await p.getByRole('button', { name: 'Überspringen' }).click();
  await p.getByText('Heute lernen').waitFor();
  await p.reload();
  // skipped = not completed: the language page comes again, then the welcome flow
  await p.getByTestId('choose-lang-en').click();
  await p.getByRole('heading', { name: 'Great to have you here' }).waitFor();
  for (let i = 0; i < 3; i++) await p.getByRole('button', { name: 'Next' }).click();
  await p.getByRole('button', { name: /I’m a complete beginner/ }).click();
  await toOverview(p, 'keep');
  await p.getByText('Learn today').first().waitFor();
  await p.reload();
  await p.getByText('Learn today').first().waitFor();
  assert.equal(await p.getByTestId('choose-lang-de').count(), 0, 'completed: no language page any more');
  await c.close();
});

test('0.23.3: flashcard – rating only after a correct answer; „Wiederholen“ shows the card again without counting on', async () => {
  const c = await browser.newContext({ viewport: { width: 1360, height: 900 }, reducedMotion: 'reduce' });
  const p = await c.newPage();
  await p.goto(url);
  await p.getByTestId('choose-lang-de').click();
  for (let i = 0; i < 3; i++) await p.getByRole('button', { name: 'Weiter' }).click();
  await p.getByRole('button', { name: /Ich fange ganz neu an/ }).click();
  await toOverview(p);
  // own word → two new flashcards
  await p.goto(`${url}#/wortschatz`);
  await p.getByRole('button', { name: 'Wort hinzufügen' }).click();
  await p.getByLabel('Norwegisch (Grundform)').fill('fjellhytte');
  await p.getByLabel('Bedeutung (Deutsch)').fill('Berghütte');
  await p.getByRole('button', { name: 'Hinzufügen', exact: true }).click();
  await p.waitForTimeout(500);
  await p.goto(`${url}#/`);
  await p.getByRole('button', { name: /Nur wiederholen/ }).click();
  await p.getByRole('button', { name: 'Neue Sitzung starten' }).click(); // the first lesson is still open
  const counter = p.getByText(/Schritt \d+ \/ \d+/).first();
  await counter.waitFor();
  const step = await counter.innerText();
  const answer = async (): Promise<string> => ((await p.locator('main').innerText()).includes('fjellhytte') && !(await p.locator('main').innerText()).includes('Berghütte') ? 'Berghütte' : 'fjellhytte');
  // wrong → no self-assessment, only „Wiederholen“/„Weiter“
  await p.locator('#typed').fill('xyz');
  await p.getByRole('button', { name: 'Prüfen' }).click();
  await p.getByTestId('card-wrong').waitFor();
  assert.equal(await p.getByText('Wie gut wusstest du es?').count(), 0, 'no rating after a wrong answer');
  // „Wiederholen“: same card again, counter unchanged
  await p.getByTestId('card-retry').click();
  await p.locator('#typed').waitFor();
  assert.equal(await counter.innerText(), step, 'the counter does not go up');
  await p.locator('#typed').fill(await answer());
  await p.getByRole('button', { name: 'Prüfen' }).click();
  await p.getByTestId('card-second-try').waitFor();
  assert.equal(await p.getByText('Wie gut wusstest du es?').count(), 0, 'after a mistake the card is rated „Nochmal“');
  await p.getByTestId('card-second-try').getByRole('button', { name: 'Weiter' }).click();
  // next card: correct at once → self-assessment
  await p.locator('#typed').waitFor();
  assert.notEqual(await counter.innerText(), step);
  await p.locator('#typed').fill(await answer());
  await p.getByRole('button', { name: 'Prüfen' }).click();
  await p.getByText('Wie gut wusstest du es?').waitFor();
  await c.close();
});

test('0.25.0: Norskprøve practice test A2 from start to result; story with questions', async () => {
  const c = await browser.newContext({ viewport: { width: 1360, height: 900 }, reducedMotion: 'reduce' });
  const p = await c.newPage();
  const errors: string[] = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(url);
  await p.getByTestId('choose-lang-de').click();
  for (let i = 0; i < 3; i++) await p.getByRole('button', { name: 'Weiter' }).click();
  await p.getByRole('button', { name: /Ich fange ganz neu an/ }).click();
  await toOverview(p);
  await p.getByTestId('menu-all').click();
  await p.getByRole('link', { name: 'Norskprøve' }).first().click();
  await p.getByTestId('exam-level-A2').getByRole('button', { name: 'Übungsprüfung starten' }).click();
  // reading: answer every question with the first option, hand in → solutions shown
  await p.getByTestId('question-np-a2-l1-1').waitFor();
  for (const g of await p.getByRole('radiogroup').all()) await g.getByRole('radio').first().click();
  await p.getByTestId('exam-hand-in').click();
  await p.getByText(/von 9 richtig/).waitFor();
  assert.equal(await p.getByTestId('question-np-a2-l1-1').getByLabel('richtige Antwort').count(), 1);
  await p.getByTestId('exam-next').click();
  // listening: hand in without answers (the solutions are still shown)
  await p.getByTestId('exam-hand-in').click();
  await p.getByText(/von 6 richtig/).waitFor();
  await p.getByTestId('exam-next').click();
  // writing: model text only after own text
  const w = p.getByTestId('writing-np-a2-s1');
  assert.ok(await w.getByRole('button', { name: 'Mustertext zeigen' }).isDisabled());
  await w.getByLabel('Dein Text').fill('Hei Anne! Jeg er syk i dag og har feber. Jeg kommer tilbake på torsdag. Kan noen sende rapporten til kunden? Hilsen Ahmed');
  await w.getByRole('button', { name: 'Mustertext zeigen' }).click();
  await w.getByText('Mustertext').waitFor();
  await p.getByTestId('exam-next').click();
  await p.getByTestId('speaking-np-a2-m1').getByRole('button', { name: /Sprechzeit starten/ }).click();
  await p.getByTestId('exam-next').click();
  const summary = p.getByTestId('exam-summary');
  await summary.waitFor();
  assert.match(await summary.innerText(), /Lesen\s+\d+ \/ 9/);
  await p.goto(`${url}#/norskprove`);
  await p.getByTestId('exam-results').waitFor();
  // story: questions are checked
  await p.goto(`${url}#/lesen`);
  await p.getByTestId('stories').getByRole('link', { name: /Den første vinteren/ }).click();
  const qs = p.getByTestId('story-questions');
  await qs.getByRole('radiogroup').first().waitFor();
  // the options are mixed (1.5.1) → choose the right one by its text
  for (const q of STORIES[0]!.questions) await qs.getByRole('radiogroup', { name: q.q }).getByRole('radio', { name: q.options[q.correct]!, exact: true }).click();
  await qs.getByRole('button', { name: 'Antworten prüfen' }).click();
  await qs.getByText('3 von 3 richtig').waitFor();
  assert.deepEqual(errors, []);
  await c.close();
});

test('0.26.0: „Kultur & Geschichte“ – timeline, flip card, quiz checked via the API', async () => {
  const c = await browser.newContext({ viewport: { width: 1360, height: 900 }, reducedMotion: 'reduce' });
  const p = await c.newPage();
  const errors: string[] = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(url);
  await p.getByTestId('choose-lang-de').click();
  for (let i = 0; i < 3; i++) await p.getByRole('button', { name: 'Weiter' }).click();
  await p.getByRole('button', { name: /Ich fange ganz neu an/ }).click();
  await toOverview(p);
  await p.getByTestId('menu-all').click();
  await p.getByRole('link', { name: 'Kultur & Geschichte' }).first().click();
  // 0.26.1: seven drop-down chapters, all closed at first
  await p.getByTestId('chapter-zeit').waitFor();
  const headers = p.locator('[data-testid^="chapter-"] > h2 > button');
  assert.equal(await headers.count(), 7);
  for (const h of await headers.all()) assert.equal(await h.getAttribute('aria-expanded'), 'false');
  assert.ok(!(await p.getByTestId('kultur-timeline').isVisible()));
  await p.getByTestId('chapter-zeit').getByRole('button', { name: /Zeitreise/ }).click();
  await p.getByTestId('kultur-timeline').waitFor();
  assert.equal(await p.getByTestId('kultur-timeline').locator('li').count(), 13);
  await p.getByTestId('chapter-typisch').getByRole('button', { name: /Typisch norsk/ }).first().click();
  // flip card: the back side is inert until flipped
  const card = p.getByTestId('flip-dugnad');
  assert.notEqual(await card.locator('.flip-back').getAttribute('inert'), null, 'back side not reachable before flipping');
  await card.getByRole('button', { name: /dugnad – umdrehen/ }).click();
  assert.equal(await card.locator('.flip-back').getAttribute('inert'), null);
  await card.getByRole('button', { name: 'Zurück zur Vorderseite' }).click();
  assert.notEqual(await card.locator('.flip-back').getAttribute('inert'), null, 'front side again');
  // quiz: answer everything with the first option
  await p.getByTestId('chapter-quiz').getByRole('button', { name: /Weißt du es noch/ }).click();
  const quiz = p.getByTestId('kultur-quiz');
  await quiz.getByRole('radiogroup').first().waitFor();
  for (const g of await quiz.getByRole('radiogroup').all()) await g.getByRole('radio').first().click();
  await quiz.getByRole('button', { name: 'Antworten prüfen' }).click();
  await quiz.getByText(/\d von 8 richtig/).waitFor();
  assert.equal(await quiz.getByLabel('richtige Antwort').count(), 8, 'the correct answer is shown for every question');
  // closing keeps the quiz result; the open chapters are remembered after reloading
  await p.getByTestId('chapter-quiz').getByRole('button', { name: /Weißt du es noch/ }).click();
  assert.ok(!(await quiz.isVisible()));
  await p.getByTestId('chapter-quiz').getByRole('button', { name: /Weißt du es noch/ }).click();
  await quiz.getByText(/\d von 8 richtig/).waitFor();
  await p.reload();
  await p.getByTestId('kultur-timeline').waitFor();
  assert.ok(!(await p.getByTestId('kultur-year').isVisible()), 'unopened chapters stay closed');
  await p.getByRole('button', { name: 'Alle aufklappen' }).click();
  await p.getByTestId('kultur-year').waitFor();
  assert.deepEqual(errors, []);
  await c.close();
});

test('0.27.0: grammar „Personalpronomen“ with the pronoun table; dictionary finds „hjemme“', async () => {
  const c = await browser.newContext({ viewport: { width: 1360, height: 900 }, reducedMotion: 'reduce' });
  const p = await c.newPage();
  const errors: string[] = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(url);
  await p.getByTestId('choose-lang-de').click();
  for (let i = 0; i < 3; i++) await p.getByRole('button', { name: 'Weiter' }).click();
  await p.getByRole('button', { name: /Ich fange ganz neu an/ }).click();
  await toOverview(p);
  await p.goto(`${url}#/grammatik/g-pronomen`);
  const table = p.getByTestId('grammar-table').first();
  await table.waitFor();
  const text = await table.innerText();
  for (const w of ['jeg', 'meg', 'dem', 'oss', 'henne']) assert.ok(text.includes(w), w);
  // basic dictionary: „Alle Wörter“ contains words that no lesson has
  await p.goto(`${url}#/wortschatz`);
  await p.getByRole('radio', { name: 'Alle Wörter' }).click();
  await p.getByLabel('Wortschatz durchsuchen').fill('hjemme');
  await p.getByText('zu Hause', { exact: false }).first().waitFor();
  assert.deepEqual(errors, []);
  await c.close();
});

test('HTML version starts without server and without sign-in', async () => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url);
  // 0.17.0: first start – choose the language, then the welcome flow
  await page.getByTestId('choose-lang-de').click();
  // 0.21.0: complete the welcome flow (skipping it brings back the language page on every start)
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Weiter' }).click();
  await page.getByRole('button', { name: /Ich fange ganz neu an/ }).click();
  await toOverview(page);
  await page.getByTestId('more-later').waitFor();
  assert.match(await page.locator('aside').innerText(), /HTML-Version/);
  assert.deepEqual(errors, []);
});

test('HTML version: study, reload, continue at the same place (AC-02)', async () => {
  await page.getByRole('button', { name: /Sitzung starten · 15 Min\./ }).click();
  await page.getByRole('button', { name: 'Neue Sitzung starten' }).click();
  await page.getByRole('heading', { name: 'Hei!' }).waitFor();
  assert.match(page.url(), /#\/sitzung\//);
  await throughIntro(page);
  await page.getByRole('radio', { name: /God morgen/ }).click();
  await page.getByText('Richtig', { exact: true }).waitFor();
  await page.reload();
  await page.getByText('Richtig', { exact: true }).waitFor();
  assert.match(await page.locator('main').innerText(), /Schritt 2 \/ \d+/);
  await page.getByRole('button', { name: 'Weiter' }).click();
  await page.getByText('Tippe links ein norwegisches Wort an').waitFor();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(shots, 'html-01-session.png') });
});

test('HTML version: navigation via hash routes incl. reload', async () => {
  await page.getByRole('link', { name: 'Zur Übersicht' }).click();
  await page.getByText('Heute lernen').waitFor();
  await page.getByTestId('menu-all').click();
  for (const [label, heading] of [
    ['Lernpfad', 'Lernpfad'],
    ['Grammatik', 'Grammatik'],
    ['Wortschatz', 'Dein Wörterbuch'],
    ['Fortschritt', 'Deine Statistik'],
    ['Einstellungen', 'Einstellungen'],
  ] as const) {
    // Since 0.12.0 the settings are in the footer of the sidebar, not in the main navigation
    const nav = label === 'Einstellungen' ? page.getByRole('complementary') : page.getByRole('navigation', { name: 'Hauptnavigation' });
    await nav.getByRole('link', { name: new RegExp(`^${label}`) }).click();
    await page.getByRole('heading', { level: 1, name: heading }).waitFor();
  }
  await page.goto(`${url}#/grammatik/g-v2`);
  await page.reload();
  await page.getByText('Deutsch ↔ Norwegisch').waitFor();
  // 0.31.0: without a key the tutor page leads to the set-up
  await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: /^KI-Tutor/ }).click();
  await page.getByRole('button', { name: 'KI-Tutor einrichten' }).waitFor();
});

test('HTML version: download backup, delete learning data, restore backup', async () => {
  await page.goto(`${url}#/einstellungen/daten`);
  await page.getByText('Deine Daten liegen nur in diesem Browser').waitFor();
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Backup herunterladen' }).click()]);
  const backupPath = path.join(shots, 'html-backup.json');
  await download.saveAs(backupPath);
  const backup = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
  assert.equal(backup.format, 'norsk-local-backup');
  assert.ok(backup.attempts.length >= 1 && backup.sessions.length >= 1);
  await page.getByLabel('Bestätigung').fill('LÖSCHEN');
  await page.getByRole('button', { name: 'Endgültig löschen' }).click();
  await page.getByText('Alle Lerndaten wurden gelöscht').waitFor();
  await page.goto(`${url}#/`);
  await page.getByText('Heute lernen').waitFor();
  assert.equal(await page.getByRole('button', { name: 'Fortsetzen' }).count(), 0);
  await page.goto(`${url}#/einstellungen/daten`);
  await page.locator('input[type=file]').setInputFiles(backupPath);
  // the file is checked first; it only replaces the learning data after the confirmation (review 2026-12-29)
  await page.getByText('Jetzigen Lernstand ersetzen?').waitFor();
  await page.getByRole('button', { name: 'Jetzt ersetzen' }).click();
  await page.getByText('Backup wiederhergestellt.').waitFor();
  await page.goto(`${url}#/`);
  await page.getByRole('button', { name: 'Fortsetzen' }).waitFor();
});

test('HTML version: mobile view without horizontal overflow', async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const r of ['#/', '#/pfad', '#/wortschatz', '#/einstellungen']) {
    await page.goto(url + r);
    await page.locator('main h1').first().waitFor();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(overflow <= 1, `Überlaufen auf ${r}: ${overflow}px`);
  }
});

test('HTML version (0.17.2): radio scene in the evening with northern lights, by day without; switches at 19:00 while open', async () => {
  for (const [time, night] of [['2026-12-10T21:30:00', 'true'], ['2026-12-10T12:00:00', 'false']] as const) {
    const p = await ctx.newPage();
    await p.clock.setFixedTime(new Date(time));
    await p.goto(url);
    const scene = p.getByTestId('radio-scene');
    await scene.waitFor();
    assert.equal(await scene.getAttribute('data-night'), night, time);
    assert.match((await p.locator('svg[data-night]').getAttribute('aria-label')) ?? '', night === 'true' ? /Nordlichter/ : /Berge/);
    if (night === 'true') await scene.screenshot({ path: path.join(shots, 'html-radio-evening.png') });
    await p.close();
  }
  // open shortly before 19:00 – the scene switches by itself (checked every minute)
  const p = await ctx.newPage();
  await p.clock.install({ time: new Date('2026-12-10T18:59:30') });
  await p.goto(url);
  const scene = p.getByTestId('radio-scene');
  await scene.waitFor();
  assert.equal(await scene.getAttribute('data-night'), 'false');
  await p.clock.runFor(61_000);
  await p.waitForFunction(() => document.querySelector('[data-testid="radio-scene"]')?.getAttribute('data-night') === 'true');
  await p.close();
});
