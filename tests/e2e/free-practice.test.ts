/** E2E (1.5.0) „Freies Üben“: PC version of the Norwegian course and phone app of the German one. Prerequisite: npm run build. */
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

test('PC version, Norwegian course: choose lessons and kind, practise, page is empty before the first completed lesson', async () => {
  const app = await startTestApp({ staticDir: path.resolve('dist/public') });
  try {
    const page = await browser.newPage({ viewport: { width: 1360, height: 900 }, reducedMotion: 'reduce' });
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
    await page.goto(`${app.base}/pfad`);
    await page.getByRole('heading', { name: 'Lernpfad' }).waitFor();
    assert.equal(await page.getByTestId('free-practice').count(), 0, 'nothing completed yet – no button');
    await page.goto(`${app.base}/pfad/ueben`);
    await page.getByText('Noch keine Lektion abgeschlossen').waitFor();

    const { id } = app.db.get<{ id: string }>('SELECT id FROM users')!;
    const at = new Date().toISOString();
    for (const l of ['a0-01', 'a0-02', 'a0-03']) app.db.run("INSERT OR REPLACE INTO lesson_progress (user_id, lesson_id, status, accuracy, completed_at, updated_at) VALUES (?, ?, 'completed', 1, ?, ?)", id, l, at, at);
    await page.goto(`${app.base}/pfad`);
    await page.getByTestId('free-practice').click();
    await page.getByText('3 von 3 gewählt').waitFor();
    await page.getByRole('button', { name: 'Auswahl leeren' }).click();
    assert.ok(await page.getByTestId('free-start').isDisabled());
    await page.getByText('Wähle mindestens eine Lektion aus.').waitFor();
    await page.getByTestId('free-a0-02').check();
    await page.getByText('1 von 3 gewählt').waitFor();
    await page.getByTestId('free-kind-mistakes').click();
    await page.getByText('In dieser Auswahl gibt es keine offenen Fehler.').waitFor();
    assert.ok(await page.getByTestId('free-start').isDisabled());
    await page.getByTestId('free-kind-write').click();
    await page.getByRole('radio', { name: '5 Min.', exact: true }).click();
    await page.screenshot({ path: path.join(shots, 'free-practice-pc.png'), fullPage: true });
    await page.getByTestId('free-start').click();
    // the first lesson from the welcome flow is still open
    await page.getByText('Es gibt noch eine offene Sitzung').waitFor();
    await page.getByRole('button', { name: 'Neue Sitzung starten' }).click();
    await page.waitForURL(/\/sitzung\//);
    await page.getByText('Anwendung', { exact: true }).first().waitFor();
    await page.screenshot({ path: path.join(shots, 'free-practice-session.png') });
    const s = app.db.get<{ mode: string; selection: string }>('SELECT mode, selection FROM learning_sessions ORDER BY created_at DESC LIMIT 1')!;
    assert.equal(s.mode, 'free');
    assert.deepEqual(JSON.parse(s.selection), { lessonIds: ['a0-02'], kind: 'write' });
    assert.deepEqual(errors, []);
    await page.close();
  } finally {
    await app.close();
  }
});

test('Phone app, German course, English and Norwegian: fits the screen, starts a session', async () => {
  const app = await serveApp(path.resolve('dist/public/app'));
  try {
    for (const [lang, w] of [['en', { next: /^Next$/, fresh: /complete beginner/, title: 'Free practice' }], ['no', { next: /^(Neste|Fortsett|Videre)$/, fresh: /helt nybegynner/, title: 'Fri øving' }]] as const) {
      const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, reducedMotion: 'reduce', serviceWorkers: 'block' });
      const page = await ctx.newPage();
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(app.url);
      await page.getByTestId(`start-lang-${lang}`).click();
      await page.getByTestId('choose-course-de').click();
      const fresh = page.getByRole('button', { name: w.fresh });
      for (let i = 0; i < 4 && !(await fresh.isVisible().catch(() => false)); i++) await page.getByRole('button', { name: w.next }).first().click();
      await fresh.click();
      await page.getByTestId('intro-part').waitFor();
      await page.waitForTimeout(500); // the first state is stored
      await page.evaluate(
        () =>
          new Promise<void>((resolve, reject) => {
            const open = indexedDB.open('deutsch-fuer-dich', 1);
            open.onsuccess = () => {
              const store = open.result.transaction('state', 'readwrite').objectStore('state');
              const get = store.get('data');
              get.onsuccess = () => {
                const d = get.result as { lessonProgress: Record<string, unknown>; sessions: { status: string }[]; profile: Record<string, unknown> };
                const at = new Date().toISOString();
                for (const id of ['a0-01', 'a0-02', 'a0-03', 'a0-04', 'a0-05', 'a1-01', 'a1-02']) d.lessonProgress[id] = { status: 'completed', accuracy: 1, completedAt: at, updatedAt: at };
                for (const s of d.sessions) s.status = 'completed';
                d.profile.tourDoneAt = at;
                const put = store.put(d, 'data');
                put.onsuccess = () => resolve();
                put.onerror = () => reject(put.error);
              };
            };
          }),
      );
      await page.reload();
      await page.evaluate("location.hash = '#/pfad'");
      await page.getByTestId('free-practice').click();
      await page.getByRole('heading', { name: w.title }).waitFor();
      const text = await page.locator('main').first().innerText();
      assert.doesNotMatch(text, /Lektion|Üben|Auswahl|Aufgaben|Norwegian|[\u2062-\u2064]/, lang);
      assert.equal(await page.evaluate('document.documentElement.scrollWidth - window.innerWidth'), 0);
      // more than six lessons: the levels start closed
      assert.ok(!(await page.getByTestId('free-a1-02').isVisible()));
      await page.getByTestId('free-open-A1').click();
      await page.getByTestId('free-a1-02').uncheck();
      assert.match(await page.locator('main').first().innerText(), /1 \/ 2/);
      // touch targets
      for (const box of await page.locator('main label, main button').evaluateAll((els) => els.filter((e) => e.checkVisibility()).map((e) => e.getBoundingClientRect().height))) assert.ok(box >= 43.5, `${box}px`);
      await page.screenshot({ path: path.join(shots, `free-practice-phone-${lang}.png`), fullPage: true });
      await page.getByTestId('free-kind-listen').click();
      await page.getByTestId('free-start').click();
      await page.waitForURL(/sitzung/);
      await page.locator('main').getByRole('button').first().waitFor();
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  } finally {
    await app.close();
  }
});
