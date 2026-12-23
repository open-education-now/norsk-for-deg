/** E2E (1.3.0): the start page in the language of the device, one tap to the course, nothing stored before. Prerequisite: npm run build. */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { devices, type Browser, type Page } from 'playwright';
import { launch } from './launch.ts';
import { serveApp } from '../../scripts/serve.ts';

let browser: Browser;
let app: Awaited<ReturnType<typeof serveApp>>;
before(async () => {
  app = await serveApp(path.resolve('dist/public/app'));
  browser = await launch();
});
after(async () => {
  await browser.close();
  await app.close();
});
async function open(locale: string, colorScheme: 'light' | 'dark' = 'light'): Promise<{ page: Page; errors: string[] }> {
  const page = await (await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, locale, colorScheme, reducedMotion: 'reduce', serviceWorkers: 'block' })).newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(app.url);
  await page.getByTestId('start-page').waitFor();
  return { page, errors };
}
const courses = (page: Page): Promise<string[]> => page.locator('[data-testid^="choose-course-"]').evaluateAll((l) => l.map((x) => x.getAttribute('data-testid')!.slice(-2)));

test('Norwegian phone: everything in Norwegian, one tap to German explained in Norwegian', async () => {
  const { page, errors } = await open('nb-NO');
  assert.match(await page.getByTestId('start-what').innerText(), /Lær tysk/);
  assert.deepEqual(await courses(page), ['de']);
  await page.screenshot({ path: 'test-results/start-no.png' });
  await page.getByTestId('choose-course-de').click();
  await page.locator('#ob-name').waitFor();
  assert.match(await page.locator('main').innerText(), /Willkommen!/i);
  assert.equal(await page.evaluate('document.documentElement.lang'), 'nb');
  assert.equal(await page.getByTestId('choose-lang-no').count(), 0, 'no second question');
  // the choice stays the default of the learning data
  await page.getByRole('button', { name: 'Hopp over' }).click();
  await page.getByText('Lær i dag').first().waitFor();
  assert.equal(await page.evaluate(`localStorage.getItem('deutsch.defaultLang') ?? Object.entries(localStorage).find(([k]) => k.endsWith('.defaultLang'))?.[1]`), 'no');
  assert.deepEqual(errors, []);
});

test('German phone: Norwegian course; whoever wants German finds it in English', async () => {
  const { page, errors } = await open('de-DE');
  assert.deepEqual(await courses(page), ['no']);
  await page.getByTestId('start-other').click();
  assert.deepEqual(await courses(page), ['de', 'no']);
  await page.getByTestId('start-lang-de').click();
  await page.getByTestId('choose-course-no').click();
  await page.getByRole('heading', { name: 'Schön, dass du da bist' }).waitFor();
  assert.match(await page.locator('main').innerText(), /Velkommen!/i);
  assert.deepEqual(errors, []);
});

test('privacy notice before choosing: nothing is stored, the way back leads to the start page', async () => {
  const { page, errors } = await open('nb-NO');
  await page.getByRole('button', { name: 'Personvern' }).click();
  await page.getByTestId('privacy').waitFor();
  assert.equal(await page.evaluate('document.documentElement.lang'), 'nb');
  assert.equal(await page.evaluate(`localStorage.getItem('fordeg.course')`), null);
  await page.getByRole('button', { name: 'Tilbake' }).click();
  await page.getByTestId('start-page').waitFor();
  assert.deepEqual(errors, []);
});

test('1.3.1: welcome skipped → the start page comes again, also to change the course; done → never again', async () => {
  const { page, errors } = await open('en-GB');
  await page.getByTestId('choose-course-de').click();
  await page.getByRole('button', { name: 'Skip', exact: true }).click();
  await page.getByText('Learn today').first().waitFor();
  await page.reload();
  await page.getByTestId('start-page').waitFor();
  assert.equal(await page.locator('[data-testid^="choose-lang-"]').count(), 0, 'not the old language page');
  // privacy and back
  await page.getByRole('button', { name: 'Privacy' }).click();
  await page.getByTestId('privacy').waitFor();
  await page.getByRole('button', { name: 'Back' }).click();
  // the other course this time, in German – one tap, no further question
  await page.getByTestId('start-lang-de').click();
  await page.getByTestId('choose-course-no').click();
  await page.getByRole('heading', { name: 'Schön, dass du da bist' }).waitFor();
  assert.equal(await page.evaluate('document.documentElement.dataset.course'), 'no');
  const fresh = page.getByRole('button', { name: /Ich fange ganz neu an/ });
  for (let i = 0; i < 4 && !(await fresh.isVisible().catch(() => false)); i++) await page.getByRole('button', { name: 'Weiter', exact: true }).click();
  await fresh.click();
  await page.getByTestId('intro-part').waitFor();
  await page.reload();
  await page.getByTestId('intro-part').waitFor();
  assert.equal(await page.getByTestId('start-page').count(), 0);
  assert.deepEqual(errors, []);
});

test('1.3.2: the animation plays after every choice on the start page, for both courses, not before', async () => {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, locale: 'en-GB', reducedMotion: 'no-preference', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const splash = page.getByTestId('splash');
  const opening = page.getByTestId('opening');
  const skipOpening = async (): Promise<void> => {
    await opening.waitFor();
    await opening.click();
    await opening.waitFor({ state: 'detached' });
  };
  const choose = async (id: 'de' | 'no', name: RegExp): Promise<void> => {
    await page.getByTestId(`choose-course-${id}`).click();
    await splash.waitFor();
    assert.equal(await opening.count(), 0, 'no opening between choice and course');
    assert.match((await splash.textContent()) ?? '', name);
    await splash.click(); // skips the rest
    await splash.waitFor({ state: 'detached' });
    await page.locator('#ob-name').waitFor();
  };
  const again = async (): Promise<void> => {
    await page.reload();
    await skipOpening();
    await page.getByTestId('start-page').waitFor();
    assert.equal(await splash.count(), 0, 'start page first');
  };
  await page.goto(app.url);
  await skipOpening();
  await choose('de', /Dich/);
  await again();
  await choose('de', /Dich/); // the course that is already running – was missing
  await again();
  await choose('no', /Deg/);
  await again();
  await choose('no', /Deg/);
  await again();
  await choose('de', /Dich/);
  await ctx.close();
});

test('1.4.0: opening of „Vennskap“ at every start – both languages, name, ends by itself; off with reduced motion', async () => {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, locale: 'en-GB', reducedMotion: 'no-preference', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const opening = page.getByTestId('opening');
  await page.goto(app.url);
  await opening.waitFor();
  assert.match((await opening.textContent()) ?? '', /Hei![\s\S]*Hallo![\s\S]*Vennskap[\s\S]*Freundschaft/);
  await page.getByTestId('start-page').waitFor(); // loads underneath
  await opening.waitFor({ state: 'detached', timeout: 8000 });
  // somebody who already learns: opening again, then the overview – without the animation of the course
  await page.evaluate(`localStorage.setItem('fordeg.course', 'de')`);
  await page.reload();
  await opening.waitFor();
  assert.equal(await page.getByTestId('splash').count(), 0);
  await page.keyboard.press('Escape');
  await opening.waitFor({ state: 'detached' });
  await page.getByTestId('start-page').waitFor();
  await page.evaluate(`localStorage.setItem('norsk.reducedMotion', '1')`);
  await page.reload();
  await page.getByTestId('start-page').waitFor();
  assert.equal(await opening.count(), 0);
  await ctx.close();
});

test('1.3.1: a new version arriving on the start page shows at once', async () => {
  const { page } = await open('en-GB');
  await page.evaluate(`window.before = true; window.dispatchEvent(new Event('norsk:update-ready'))`);
  await page.waitForFunction('!window.before');
  await page.getByTestId('start-page').waitFor();
});

test('fits on a phone without scrolling sideways, light and dark', async () => {
  for (const scheme of ['light', 'dark'] as const) {
    const { page } = await open('en-GB', scheme);
    assert.deepEqual(await courses(page), ['de', 'no']);
    assert.equal(await page.evaluate('document.documentElement.scrollWidth - window.innerWidth'), 0);
    // both courses visible without scrolling
    const last = await page.getByTestId('choose-course-no').boundingBox();
    assert.ok(last && last.y + last.height <= (page.viewportSize()?.height ?? 0), `Norwegian card ends at ${last && last.y + last.height}`);
    await page.screenshot({ path: `test-results/start-en-${scheme}.png`, fullPage: true });
  }
  const desk = await browser.newPage({ viewport: { width: 1280, height: 800 }, locale: 'en-GB' });
  await desk.goto(app.url);
  await desk.getByTestId('start-page').waitFor();
  await desk.screenshot({ path: 'test-results/start-desktop.png' });
  await desk.close();
});
