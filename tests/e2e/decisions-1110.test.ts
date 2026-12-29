/** E2E (1.11.0): report a mistake, typed speaking exercise, words of skipped lessons, second round of the placement test. Prerequisite: npm run build. */
import '../../src/course/use-norwegian.ts';
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { Browser, Page } from 'playwright';
import { launch } from './launch.ts';
import { startTestApp } from '../server-helpers.ts';
import { getExercise } from '../../src/server/services/content.ts';
import { correctAnswer } from '../helpers.ts';

const shots = path.resolve('test-results');
let browser: Browser;
let app: Awaited<ReturnType<typeof startTestApp>>;
let page: Page;
let userId = '';
const errors: string[] = [];
const api = async <T>(method: 'get' | 'post', url: string, data?: unknown): Promise<T> => {
  const r = await page.request[method](`${app.base}${url}`, { headers: { 'x-requested-with': 'fetch', origin: app.base }, ...(data === undefined ? {} : { data }) });
  assert.ok(r.ok(), `${url}: ${r.status()} ${await r.text()}`);
  return (await r.json()) as T;
};
before(async () => {
  fs.mkdirSync(shots, { recursive: true });
  app = await startTestApp({ staticDir: path.resolve('dist/public') });
  browser = await launch();
  page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', locale: 'de-DE' });
  page.setDefaultTimeout(15_000);
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${app.base}/?kurs=no`);
  await page.getByTestId('choose-lang-de').click();
  await page.getByLabel('Anzeigename').fill('Kari');
  await page.getByLabel('Benutzername').fill('kari');
  await page.getByLabel('Passwort').fill('geheim123');
  await page.getByRole('button', { name: /Konto anlegen und starten/ }).click();
  await page.getByRole('heading', { name: 'Schön, dass du da bist' }).waitFor();
});
after(async () => {
  await browser?.close();
  await app?.close();
});

test('welcome: one page, two taps, no goal is made up', async () => {
  await page.screenshot({ path: path.join(shots, '1110-welcome.png'), fullPage: true });
  const fresh = page.getByRole('button', { name: /Ich fange ganz neu an/ });
  await page.locator('#ob-name').fill('');
  assert.equal(await fresh.isDisabled(), true, 'a name is needed');
  await page.locator('#ob-name').fill('Kari');
  await fresh.click();
  await page.getByTestId('intro-part').waitFor();
  const p = app.db.get<{ user_id: string; goal: string }>('SELECT user_id, goal FROM profiles')!;
  userId = p.user_id;
  assert.equal(p.goal, '');
});

test('speaking exercise typed: sentence hidden, no effect on „Sprechen“; then the report shows what it contains', async () => {
  const set = app.db.get<{ practice_id: string }>("SELECT practice_id FROM exercises WHERE type = 'speak' AND practice_id IS NOT NULL AND level = 'A0'") ?? app.db.get<{ practice_id: string }>("SELECT practice_id FROM exercises WHERE type = 'speak' AND practice_id IS NOT NULL")!;
  const s = await api<{ id: string; cursor: number; current: { exercise: { id: string; type: string; view: { text: string } } } }>('post', '/api/sessions', { minutes: 10, mode: 'practice', practiceId: set.practice_id, replace: true });
  const ex = s.current.exercise;
  assert.equal(ex.type, 'speak');
  await page.goto(`${app.base}/sitzung/${s.id}`);
  const input = page.locator(`[id="s-${ex.id}"]`);
  const rather = page.getByRole('button', { name: 'Lieber tippen' });
  await input.or(rather).first().waitFor();
  assert.equal(await page.getByTestId('report-open').count(), 0, 'not before the answer');
  if (await rather.count()) await rather.click();
  const sentence = page.locator('main').getByText(ex.view.text, { exact: true });
  await page.getByTestId('speak-peek').waitFor();
  assert.equal(await sentence.count(), 0, 'hidden while typing');
  await page.screenshot({ path: path.join(shots, '1110-speak.png'), fullPage: true });
  await page.getByTestId('speak-peek').click();
  await sentence.first().waitFor();
  await input.fill(ex.view.text);
  assert.equal(await page.getByTestId('speak-peek').count(), 1, 'hidden again');
  await page.getByRole('button', { name: 'Prüfen' }).click();
  await page.getByText('Getippt statt gesprochen').waitFor();
  assert.equal(app.db.get<{ n: number }>("SELECT COUNT(*) AS n FROM mastery WHERE user_id = ? AND area = 'speaking'", userId)!.n, 0);

  await page.getByTestId('report-open').click();
  assert.equal(await page.getByTestId('report-github').count(), 0, 'nothing to send without a note');
  await page.locator('#report-note').fill('Hier stimmt etwas nicht');
  const shown = await page.getByTestId('report-text').innerText();
  assert.ok(shown.includes(ex.id));
  assert.doesNotMatch(shown, /Kari/);
  const link = page.getByTestId('report-github');
  assert.equal(new URL((await link.getAttribute('href'))!).searchParams.get('body'), shown);
  assert.equal(await page.evaluate('document.documentElement.scrollWidth - window.innerWidth'), 0);
  await page.screenshot({ path: path.join(shots, '1110-report.png'), fullPage: true });
});

test('placement: 4 of 5 brings a second round; afterwards only the tapped words become flashcards', async () => {
  type T = { id: string; done: boolean; level: string; position: number; current: Parameters<typeof correctAnswer>[1] };
  let t = await api<T>('post', '/api/placement');
  const answer = async (right: boolean): Promise<void> => {
    t = await api<T>('post', `/api/placement/${t.id}/answer`, { exerciseId: t.current.id, answer: right ? correctAnswer(getExercise(app.db, userId, t.current.id), t.current) : null });
  };
  for (let i = 0; i < 5; i++) await answer(i > 0);
  await page.goto(`${app.base}/einstufung`);
  await page.getByText('Knappes Ergebnis').waitFor();
  await page.getByText(/Aufgabe 6 von 10/).waitFor();
  await page.screenshot({ path: path.join(shots, '1110-second-round.png'), fullPage: true });
  for (let i = 0; i < 5; i++) await answer(true);
  assert.equal(t.level, 'A1');
  for (let i = 0; i < 5; i++) await answer(false);
  assert.equal(t.done, true);
  await page.reload();
  await page.getByRole('button', { name: 'Übernehmen', exact: true }).click();
  await page.getByRole('heading', { name: 'Welche Wörter kennst du noch nicht?' }).waitFor();
  const lessons = page.getByTestId('placed-lesson');
  assert.equal(await lessons.count(), 5);
  const words = (): number => app.db.get<{ n: number }>('SELECT COUNT(*) AS n FROM user_vocabulary WHERE user_id = ?', userId)!.n;
  const before = words();
  await lessons.first().getByRole('button').first().click();
  const word = lessons.first().locator('li button');
  await word.first().waitFor();
  const only = await word.nth(0).innerText();
  await word.nth(0).click();
  assert.ok((await word.nth(0).innerText()).length > only.length, 'the meaning appears after the tap');
  await word.nth(2).click();
  await page.screenshot({ path: path.join(shots, '1110-words.png'), fullPage: true });
  await lessons.first().getByRole('button', { name: '2 Wörter in die Karteikarten' }).click();
  await lessons.first().getByText('2 übernommen').waitFor();
  assert.equal(words(), before + 2);
  await page.getByRole('button', { name: 'Weiter zum Lernpfad' }).click();
  await page.waitForURL(/\/pfad$/);
  assert.deepEqual(errors, []);
});
