/**
 * E2E of the German course and the switch between the courses (as served by GitHub Pages). Prerequisite: npm run build.
 * Screenshots: test-results/german-*.png
 */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { devices, type Browser, type BrowserContext, type Page } from 'playwright';
import { launch } from './launch.ts';
import { serveApp } from '../../scripts/serve.ts';

const src = path.resolve('dist/public/app');
const shots = path.resolve('test-results');
let browser: Browser;
let app: Awaited<ReturnType<typeof serveApp>>;
before(async () => {
  assert.ok(fs.existsSync(path.join(src, 'app.js')), 'Bitte zuerst npm run build ausführen');
  fs.mkdirSync(shots, { recursive: true });
  app = await serveApp(src);
  browser = await launch();
});
after(async () => {
  await browser.close();
  await app.close();
});

async function phone(): Promise<{ ctx: BrowserContext; page: Page; errors: string[] }> {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, reducedMotion: 'reduce', serviceWorkers: 'block', locale: 'en-GB' });
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return { ctx, page, errors };
}
const go = (page: Page, hash: string): Promise<unknown> => page.evaluate(`location.hash = '#${hash}'`);
const main = (page: Page): Promise<string> => page.locator('main').first().innerText();

/** Course, language, welcome flow as a complete beginner, then the overview. */
async function begin(page: Page, lang: 'en' | 'no', until: 'lesson' | 'overview' = 'overview'): Promise<void> {
  const W = { en: { next: 'Next', fresh: /complete beginner/, skip: 'Skip', today: 'Learn today' }, no: { next: 'Neste|Fortsett|Videre', fresh: /helt nybegynner/, skip: 'Hopp over', today: 'Lær i dag' } }[lang];
  await page.goto(app.url);
  await page.getByTestId(`start-lang-${lang}`).click();
  await page.getByTestId('choose-course-de').click();
  const fresh = page.getByRole('button', { name: W.fresh });
  await fresh.click();
  await page.getByTestId('intro-part').waitFor();
  if (until === 'lesson') return;
  await go(page, '/');
  await page.getByTestId('app-tour').getByRole('button', { name: W.skip, exact: true }).click();
  await page.getByText(W.today).first().waitFor();
}

test('first start: choose German, learn in English; greeting, colours and landscape of the German course', async () => {
  const { ctx, page, errors } = await phone();
  await page.goto(app.url);
  assert.match(await main(page), /Learn German or Norwegian/);
  assert.equal(await page.getByTestId('start-lang-en').getAttribute('aria-pressed'), 'true');
  await begin(page, 'en');
  assert.equal(await page.evaluate('document.documentElement.dataset.course'), 'de');
  assert.match(await page.title(), /Deutsch für Dich/);
  assert.match(await page.getByTestId('hero').innerText(), /Guten Morgen|Hallo|Guten Abend|Adventszeit|Weihnachten|Rutsch|Jahr|Alaaf|Ostern|Herbst|Laterne/);
  assert.equal(await page.getByTestId('rhine-scene').count(), 1);
  assert.equal(await page.evaluate('document.documentElement.scrollWidth - window.innerWidth'), 0);
  await page.screenshot({ path: path.join(shots, 'german-overview.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('German course: every area opens without errors, in English and in Norwegian, and never talks about Norwegian', async () => {
  for (const lang of ['en', 'no'] as const) {
    const { ctx, page, errors } = await phone();
    await begin(page, lang);
    for (const p of ['/pfad', '/pfad/ueben', '/lektion/a0-01', '/grammatik', '/grammatik/g-wechsel', '/wortschatz', '/hoeren', '/hoeren/h-a1-01', '/sprechen', '/lesen', '/lesen/geschichte/de-st-b1-1', '/schreiben', '/tutor', '/norwegen', '/kultur', '/norskprove', '/norskprove/A2', '/fortschritt', '/fehlerjournal', '/einstellungen', '/einstellungen/aussehen', '/einstellungen/vorlesen', '/einstellungen/ki', '/einstellungen/erinnerungen', '/einstellungen/daten', '/datenschutz']) {
      await go(page, p);
      await page.waitForTimeout(200);
      for (let i = 0; i < 20 && (await main(page)).trim().length <= 40; i++) await page.waitForTimeout(100);
      const text = await main(page);
      assert.ok(text.trim().length > 40, `${lang} ${p}: leer`);
      assert.doesNotMatch(text, /[\u2062-\u2064]/, `${lang} ${p}: Sprachmarkierung sichtbar`);
      // the Norwegian course may only be named where it belongs
      if (!/einstellungen|datenschutz/.test(p)) assert.doesNotMatch(text, lang === 'en' ? /Norwegian|Norway|Norskprøve|\bæ\b/ : /Norskprøve|Norwegisch|på norsk tastatur/, `${lang} ${p}: spricht von Norwegisch`);
      // German interface texts must not shine through
      assert.doesNotMatch(text, /\b(Übungen|Einstellungen|Lernpfad|Zurück|Wortschatz|Karteikarten|Fortschritt|Lektion)\b/, `${lang} ${p}: deutscher Oberflächentext`);
      assert.equal(await page.evaluate('document.documentElement.scrollWidth - window.innerWidth'), 0, `${lang} ${p}: ragt seitlich heraus`);
    }
    assert.deepEqual(errors, [], lang);
    await ctx.close();
  }
});

test('German course: an answer is graded, the progress survives a restart', async () => {
  const { ctx, page, errors } = await phone();
  await begin(page, 'en', 'lesson');
  const check = page.getByRole('button', { name: 'Check', exact: true });
  for (let i = 0; i < 12 && !(await check.isVisible().catch(() => false)); i++) {
    const next = page.getByTestId('intro-next').or(page.getByRole('button', { name: 'To the exercises' })).first();
    if (await next.isVisible().catch(() => false)) await next.click();
    await page.waitForTimeout(150);
  }
  // first exercise: match the greetings with their meaning
  for (const [de, en] of [['hallo', 'hello'], ['Guten Morgen', 'good morning'], ['Guten Tag', 'hello, good day'], ['Guten Abend', 'good evening'], ['Gute Nacht', 'good night']] as const) {
    await page.getByRole('button', { name: de, exact: true }).tap();
    await page.getByRole('button', { name: en, exact: true }).tap();
  }
  await check.tap();
  await page.getByText('Correct', { exact: true }).waitFor();
  await page.screenshot({ path: path.join(shots, 'german-exercise.png') });
  await page.reload();
  await page.waitForTimeout(400);
  const attempts = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const open = indexedDB.open('deutsch-fuer-dich', 1);
        open.onsuccess = () => {
          const get = open.result.transaction('state').objectStore('state').get('data');
          get.onsuccess = () => resolve((get.result as { attempts: unknown[] }).attempts.length);
        };
      }),
  );
  assert.equal(attempts, 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('switching the course: own progress for each, the choice is remembered', async () => {
  const { ctx, page, errors } = await phone();
  await begin(page, 'en');
  await go(page, '/einstellungen/aussehen');
  await page.getByTestId('course-no').click();
  await page.getByTestId('choose-lang-de').waitFor();
  assert.equal(await page.evaluate('document.documentElement.dataset.course'), 'no');
  assert.match(await page.locator('body').innerText(), /Norsk for Deg/);
  // back again: the German course is where it was (no welcome flow)
  await page.getByTestId('course-switch').click();
  await page.getByText('Learn today').first().waitFor();
  assert.equal(await page.evaluate('document.documentElement.dataset.course'), 'de');
  await page.reload();
  await page.getByText('Learn today').first().waitFor();
  assert.equal(await page.evaluate('document.documentElement.dataset.course'), 'de');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('1.2.0: the second course takes over the name of the first one – nothing else', async () => {
  const { ctx, page, errors } = await phone();
  await page.goto(app.url);
  await page.getByTestId('choose-course-de').click();
  await page.locator('#ob-name').fill('Ingrid');
  const fresh = page.getByRole('button', { name: /complete beginner/ });
  await fresh.click();
  await page.getByTestId('intro-part').waitFor();
  await go(page, '/einstellungen/aussehen');
  await page.getByTestId('course-no').click();
  await page.getByTestId('choose-lang-en').click();
  // the welcome flow of the Norwegian course asks again – with the name already filled in
  assert.equal(await page.locator('#ob-name').inputValue(), 'Ingrid');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('people who already learn Norwegian are not asked and keep their progress', async () => {
  const { ctx, page } = await phone();
  await page.addInitScript(() => window.localStorage.setItem('norsk.langChosen', '1'));
  await page.goto(app.url);
  // a function, not a string: a string is evaluated in the page as soon as it has to wait, and the content security policy forbids that
  await page.waitForFunction(() => document.documentElement.dataset.course === 'no');
  assert.equal(await page.getByTestId('choose-course-no').count(), 0);
  await ctx.close();
});

test('German course: runs without internet after the first visit', async () => {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await begin(page, 'no');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await ctx.setOffline(true);
  await page.reload();
  await page.getByText('Lær i dag').first().waitFor();
  // pages with their own files, not opened before
  for (const [p, text] of [['/grammatik/g-dativ', /Dativ/], ['/kultur', /Deutschland – kurz erzählt/], ['/norskprove', /tyskprøven/]] as const) {
    await go(page, p);
    await page.getByText(text).first().waitFor();
  }
  await ctx.close();
});

test('German course: own word list in and out again', async () => {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, reducedMotion: 'reduce', serviceWorkers: 'block', acceptDownloads: true });
  const page = await ctx.newPage();
  await begin(page, 'en');
  await go(page, '/wortschatz');
  await page.getByRole('button', { name: 'More', exact: true }).last().click();
  await page.getByRole('button', { name: 'CSV import' }).click();
  await page.locator('input[type=file]').setInputFiles({ name: 'list.csv', mimeType: 'text/csv', buffer: Buffer.from('German;English\ndie Schraubenmutter;nut (for a bolt)\n') });
  await page.getByText('die Schraubenmutter').first().waitFor();
  // a word of the lessons too: its meaning is stored in both languages
  await page.locator('input[type=file]').setInputFiles({ name: 'list.csv', mimeType: 'text/csv', buffer: Buffer.from('German;English\nder Apfel;apple\n') });
  await page.getByText('der Apfel').first().waitFor();
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'CSV export' }).click()]);
  const csv = fs.readFileSync(await download.path(), 'utf8');
  assert.match(csv, /"Schraubenmutter";"subst";"f";"nut \(for a bolt\)";"die Schraubenmutter"/);
  assert.match(csv, /"Apfel";"subst";"m";"apple"/);
  assert.doesNotMatch(csv, /[\u2062-\u2064]/, 'no hidden language marks in the file');
  await ctx.close();
});

test('1.14.0: reading text in two parts – own title, clickable words and translation for each', async () => {
  for (const lang of ['en', 'no'] as const) {
    const { ctx, page, errors } = await phone();
    await begin(page, lang);
    const W = { en: { second: 'Second part: Ein halbes Jahr später', show: 'Show translation', line: /Presenter:\s*Six months have passed/ }, no: { second: 'Andre del: Ein halbes Jahr später', show: 'Vis oversettelse', line: /Programleder:\s*Seks måneder har gått/ } }[lang];
    await go(page, '/lektion/c1-04');
    const second = page.getByRole('heading', { name: W.second });
    await second.scrollIntoViewIfNeeded();
    const show = page.getByRole('button', { name: W.show, exact: true });
    assert.equal(await show.count(), 2);
    await show.nth(1).click();
    assert.match(await main(page), W.line);
    assert.equal(await show.count(), 1, 'the first translation stays closed');
    await second.scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(shots, `reading-two-parts-${lang}.png`) });
    assert.equal(await page.evaluate('document.documentElement.scrollWidth - window.innerWidth'), 0);
    await go(page, '/lektion/c1-03');
    await page.getByRole('heading', { name: /Aushang am Kaffeeautomaten/ }).scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(shots, `reading-notice-${lang}.png`) });
    await page.getByRole('button', { name: /^(Look up|Slå opp).*Belegschaft/ }).first().click();
    await page.getByText(lang === 'en' ? /\bstaff\b/ : /\bansatte\b/).first().waitFor();
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});
