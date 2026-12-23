/** E2E (1.9.0): guide „first steps“ – first opening, comes back until it is finished, settings. Prerequisite: npm run build. */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { chromium, devices, type Browser, type BrowserContextOptions, type Page } from 'playwright';
import { serveApp } from '../../scripts/serve.ts';

let browser: Browser;
let app: Awaited<ReturnType<typeof serveApp>>;
before(async () => {
  app = await serveApp(path.resolve('dist/public/app'));
  browser = await chromium.launch();
});
after(async () => {
  await browser.close();
  await app.close();
});
async function fresh(options: BrowserContextOptions): Promise<{ page: Page; errors: string[] }> {
  const page = await (await browser.newContext({ locale: 'de-DE', reducedMotion: 'reduce', serviceWorkers: 'block', ...options, deviceScaleFactor: 1 })).newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return { page, errors };
}
const stepOf = async (page: Page): Promise<string | null> => page.getByTestId('first-steps').getAttribute('data-step');

test('phone: every step once, home screen included; „later“ brings it back at the same step – also after choosing a course – until it is finished', async () => {
  const { page, errors } = await fresh(devices['iPhone 13']);
  const guide = page.getByTestId('first-steps');
  const next = page.getByTestId('first-steps-next');
  await page.goto(app.url);
  await guide.waitFor();
  assert.equal(await page.getByTestId('start-page').count(), 0, 'before the start page');
  assert.match(await guide.innerText(), /Willkommen bei Vennskap[\s\S]*bis du sie abgeschlossen hast/);
  await next.click();
  assert.equal(await stepOf(page), 'install');
  await page.getByTestId('install-guide').waitFor();
  await next.click();
  assert.equal(await stepOf(page), 'course');
  // closed → start page → course chosen; opened again → the guide goes on where it stopped
  await page.getByTestId('first-steps-later').click();
  await page.getByTestId('choose-course-no').click();
  await page.locator('#ob-name').waitFor();
  assert.equal(await guide.count(), 0, 'not a second time in the same visit');
  await page.goto('about:blank');
  await page.goto(app.url);
  await guide.waitFor();
  assert.equal(await stepOf(page), 'course');
  const seen: string[] = [];
  for (;;) {
    seen.push((await stepOf(page))!);
    assert.equal(await page.evaluate(`document.querySelector('.first-steps').scrollWidth - window.innerWidth`), 0);
    await page.screenshot({ path: `test-results/first-steps-${seen.at(-1)}.png` });
    const last = /los geht/.test(await next.innerText());
    await next.click();
    if (last) break;
  }
  assert.deepEqual(seen, ['course', 'about-you', 'practise', 'daily']);
  await guide.waitFor({ state: 'detached' });
  await page.goto('about:blank');
  await page.goto(app.url);
  await page.getByTestId('start-page').waitFor();
  assert.equal(await guide.count(), 0, 'finished: never again by itself');
  assert.deepEqual(errors, []);
});

test('computer: no home-screen step; the language chosen in the guide is kept on the start page', async () => {
  const { page, errors } = await fresh({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' });
  await page.goto(app.url);
  await page.getByTestId('first-steps-lang-no').click();
  assert.equal(await page.getByTestId('first-steps-lang-no').getAttribute('aria-pressed'), 'true');
  await page.waitForTimeout(400); // colours fade
  await page.screenshot({ path: 'test-results/first-steps-pc.png' });
  assert.match(await page.getByTestId('first-steps-part').innerText(), /Del 1 av 5/);
  await page.getByTestId('first-steps-next').click();
  assert.equal(await stepOf(page), 'course');
  await page.getByTestId('first-steps-back').click();
  await page.getByTestId('first-steps-later').click();
  assert.equal(await page.getByTestId('start-lang-no').getAttribute('aria-pressed'), 'true');
  assert.deepEqual(errors, []);
});

test('people who already learn do not get it by itself, but find it in the settings', async () => {
  const { page, errors } = await fresh({ ...devices['Pixel 5'], locale: 'en-GB' });
  await page.addInitScript(`localStorage.setItem('fordeg.course', 'de')`);
  await page.goto(app.url);
  await page.getByTestId('choose-course-de').click();
  await page.getByRole('button', { name: 'Skip', exact: true }).click();
  await page.getByText('Learn today').first().waitFor();
  assert.equal(await page.getByTestId('first-steps').count(), 0);
  await page.getByTestId('app-tour').getByRole('button', { name: 'Skip', exact: true }).click();
  await page.evaluate(`location.hash = '#/einstellungen/info'`);
  await page.getByRole('button', { name: 'Show the first steps again' }).click();
  assert.equal(await stepOf(page), 'welcome');
  await page.getByTestId('first-steps-later').click();
  await page.getByTestId('first-steps').waitFor({ state: 'detached' });
  assert.equal(await page.evaluate(`localStorage.getItem('fordeg.firstSteps')`), null);
  assert.deepEqual(errors, []);
});
