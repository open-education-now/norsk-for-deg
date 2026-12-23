/** 1.6.0: flashcard with a gap, Norwegian questions with translation, check of a text without AI, folded pages. Prerequisite: npm run build. */
import '../../src/course/use-norwegian.ts';
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { devices, type Browser } from 'playwright';
import { launch } from './launch.ts';
import { serveApp } from '../../scripts/serve.ts';
import { startTestApp } from '../server-helpers.ts';
import { toOverview } from './flow.ts';

const shots = path.resolve('test-results');
let browser: Browser;
before(async () => {
  fs.mkdirSync(shots, { recursive: true });
  browser = await launch();
});
after(() => browser?.close());

test('PC version: gap card and Norwegian question with translation', async () => {
  const app = await startTestApp({ staticDir: path.resolve('dist/public') });
  try {
    const page = await browser.newPage({ viewport: { width: 1360, height: 900 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(8000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${app.base}/?kurs=no`);
    await page.getByTestId('choose-lang-de').click();
    await page.getByLabel('Anzeigename').fill('Kari');
    await page.getByLabel('Benutzername').fill('kari');
    await page.getByLabel('Passwort').fill('geheim123');
    await page.getByRole('button', { name: /Konto anlegen und starten/ }).click();
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Weiter' }).click();
    await page.getByRole('button', { name: /Ich fange ganz neu an/ }).click();
    await toOverview(page);
    const { id } = app.db.get<{ id: string }>('SELECT id FROM users')!;
    const past = new Date(Date.now() - 86_400_000).toISOString();

    // a word that has been reviewed once: the next question shows its sentence
    const v = app.db.get<{ id: string; examples: string }>("SELECT id, examples FROM vocabulary WHERE examples LIKE '%\"gap\"%' ORDER BY id LIMIT 1")!;
    const word = (JSON.parse(v.examples) as { gap?: string }[]).find((e) => e.gap)!.gap!;
    app.db.run("INSERT INTO cards (id, user_id, vocabulary_id, direction, state, stability, difficulty, due_at, last_review_at, reps, lapses, scheduled_days, created_at) VALUES ('k1', ?, ?, 'de_no', 'review', 3, 5, ?, ?, 1, 0, 3, ?)", id, v.id, past, past, past);
    const start = (body: object): Promise<string> =>
      page.evaluate(async (b) => ((await (await fetch('/api/sessions', { method: 'POST', headers: { 'content-type': 'application/json', 'x-requested-with': 'fetch' }, body: JSON.stringify(b) })).json()) as { id: string }).id, body);
    app.db.run('DELETE FROM learning_sessions');
    await page.goto(`${app.base}/sitzung/${await start({ minutes: 10, mode: 'reviews' })}`);
    const gap = page.getByTestId('card-gap');
    await gap.waitFor();
    assert.equal(await gap.getByRole('img', { name: 'Lücke' }).count(), 1);
    await page.screenshot({ path: path.join(shots, '160-gap-card.png') });
    await page.locator('#typed').fill(word);
    await page.getByRole('button', { name: 'Prüfen' }).click();
    await gap.getByText(word, { exact: true }).waitFor();
    await page.screenshot({ path: path.join(shots, '160-gap-card-back.png') });

    // comprehension question of a B1 lesson
    app.db.run('DELETE FROM learning_sessions');
    for (const l of app.db.all<{ id: string }>("SELECT id FROM lessons WHERE level IN ('A0','A1','A2')")) app.db.run("INSERT OR REPLACE INTO lesson_progress (user_id, lesson_id, status, accuracy, completed_at, updated_at) VALUES (?, ?, 'completed', 1, ?, ?)", id, l.id, past, past);
    app.db.run("INSERT OR REPLACE INTO lesson_progress (user_id, lesson_id, status, accuracy, completed_at, updated_at) VALUES (?, 'b1-02', 'completed', 1, ?, ?)", id, past, past);
    await page.goto(`${app.base}/sitzung/${await start({ minutes: 30, mode: 'free', free: { lessonIds: ['b1-02'], kind: 'mixed' } })}`);
    const button = page.getByTestId('translate-question');
    for (let i = 0; i < 25 && !(await button.count()); i++) {
      await page.getByRole('button', { name: 'Lösung zeigen' }).click();
      await page.getByRole('button', { name: 'Ja, Lösung zeigen' }).click();
      await page.getByRole('button', { name: /^Weiter/ }).first().click();
      await page.waitForTimeout(150);
    }
    assert.equal(await page.getByTestId('question-translation').count(), 0);
    await page.screenshot({ path: path.join(shots, '160-question.png') });
    await button.click();
    await page.getByTestId('question-translation').first().waitFor();
    await page.screenshot({ path: path.join(shots, '160-question-translated.png') });
    assert.deepEqual(errors, []);
    await page.close();
  } finally {
    await app.close();
  }
});

for (const [course, lang, skip, text, better] of [
  ['no', 'de-DE', 'Überspringen', 'Hei! Jeg heter Kari og jeg kommer fra Bremen. I dag jeg jobber hjemme.', 'I dag jobber jeg …'],
  ['de', 'nb-NO', 'Hopp over', 'Hallo! Ich heiße Kari und bin 30 Jahre alt. Heute ich arbeite zu Hause.', 'Heute arbeite ich …'],
] as const)
  test(`phone, course ${course}: text is checked without AI, speaking is folded, start button in view with a wide font`, async () => {
    const app = await serveApp(path.resolve('dist/public/app'));
    try {
      const page = await (await browser.newContext({ ...devices['iPhone 13'], locale: lang, reducedMotion: 'reduce', serviceWorkers: 'block' })).newPage();
      page.setDefaultTimeout(8000);
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(app.url);
      await page.getByTestId(`choose-course-${course}`).click();
      await page.locator('#ob-name').waitFor();
      await page.getByRole('button', { name: skip }).first().click();
      await page.getByTestId('app-tour').getByRole('button', { name: skip, exact: true }).click();
      assert.match(await page.getByTestId('language-switch').filter({ visible: true }).first().innerText(), /^(DE|NO)$/);
      // Linux and people with other fonts: letters are wider than on Windows
      await page.addStyleTag({ content: '* { font-family: Verdana, "DejaVu Sans", sans-serif !important; }' });
      const start = (await page.getByTestId('start-session').first().boundingBox())!;
      await page.screenshot({ path: path.join(shots, `160-start-${course}.png`) });
      const bar = (await page.locator('nav').last().boundingBox())!;
      assert.ok(start.y + start.height <= bar.y, `button to ${start.y + start.height}, bar from ${bar.y}`);

      await page.evaluate("location.hash = '#/schreiben'");
      await page.locator('#text').fill(text);
      await page.locator('form button[type=submit]').click();
      await page.getByTestId('writing-check').waitFor();
      await page.getByTestId('writing-hints').getByText(better).waitFor();
      await page.getByTestId('writing-check').screenshot({ path: path.join(shots, `160-writing-${course}.png`) });

      await page.evaluate("location.hash = '#/sprechen'");
      await page.locator('[aria-controls^="sec-speaking-repeat"]').first().waitFor();
      const state = await page.locator('[aria-controls^="sec-speaking-repeat"]').evaluateAll((l) => l.map((b) => b.getAttribute('aria-expanded')));
      assert.equal(state.filter((x) => x === 'true').length, 1, 'only the current level is open');
      await page.screenshot({ path: path.join(shots, `160-speaking-${course}.png`), fullPage: true });
      const screens = await page.evaluate(() => document.documentElement.scrollHeight / window.innerHeight);
      assert.ok(screens < 4, `${screens} screens`);
      assert.ok((await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)) <= 0);
      assert.deepEqual(errors, []);
    } finally {
      await app.close();
    }
  });
