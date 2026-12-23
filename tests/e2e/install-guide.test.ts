/** E2E (1.9.0): guide „add to the home screen“ – recognises iPhone and Android, start page and settings. Prerequisite: npm run build. */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { devices, type Browser, type BrowserContextOptions, type Page } from 'playwright';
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
async function open(options: BrowserContextOptions, script?: string): Promise<{ page: Page; errors: string[] }> {
  const page = await (await browser.newContext({ locale: 'en-GB', reducedMotion: 'reduce', serviceWorkers: 'block', ...options, deviceScaleFactor: 1 })).newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  if (script) await page.addInitScript(script);
  await page.goto(app.url);
  await page.getByTestId('start-page').waitFor();
  return { page, errors };
}
const steps = (page: Page): Promise<string> => page.getByTestId('install-steps').innerText();
const wide = (page: Page): Promise<unknown> => page.evaluate('document.documentElement.scrollWidth - window.innerWidth');

test('iPhone: recognised on the start page, in all three languages; Android is one tap away; nothing stored', async () => {
  const { page, errors } = await open(devices['iPhone 13']);
  for (const [lang, add] of [['en', /Add to Home Screen/], ['no', /Legg til på Hjem-skjerm/], ['de', /Zum Home-Bildschirm/]] as const) {
    await page.getByTestId(`start-lang-${lang}`).click();
    await page.getByTestId('start-install-open').click();
    assert.equal(await page.getByTestId('install-ios').getAttribute('aria-pressed'), 'true');
    assert.match(await steps(page), add);
    assert.equal(await page.getByTestId('install-embedded').count(), 0);
    assert.equal(await page.getByTestId('install-now').count(), 0, 'no button that Safari cannot fulfil');
    assert.equal(await wide(page), 0);
    await page.screenshot({ path: `test-results/install-ios-${lang}.png`, fullPage: true });
    await page.getByTestId('install-android').click();
    assert.match(await steps(page), /⋮/);
    await page.getByTestId('start-install').getByRole('button').first().click();
    await page.getByTestId('start-page').waitFor();
  }
  assert.equal(await page.evaluate(`localStorage.getItem('fordeg.course')`), null);
  assert.deepEqual(errors, []);
});

test('Android: recognised; „Install now“ appears when the browser offers it and opens its window', async () => {
  const { page, errors } = await open(devices['Pixel 5']);
  await page.getByTestId('start-install-open').click();
  assert.equal(await page.getByTestId('install-android').getAttribute('aria-pressed'), 'true');
  assert.match(await steps(page), /Install app/);
  const offered = page.getByTestId('install-now');
  // a real browser fires this event by itself; here it is imitated
  await page.evaluate(`{ const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => { window.asked = true; return Promise.resolve(); }; e.userChoice = Promise.resolve({ outcome: 'accepted' }); window.dispatchEvent(e); }`);
  await offered.waitFor();
  await page.screenshot({ path: 'test-results/install-android.png', fullPage: true });
  await offered.click();
  await page.waitForFunction('window.asked === true');
  await page.evaluate(`window.dispatchEvent(new Event('appinstalled'))`);
  await page.getByTestId('install-done').waitFor();
  assert.deepEqual(errors, []);
});

test('Instagram: says to open the browser first and shows the address without personal choices', async () => {
  const { page } = await open({ ...devices['iPhone 13'], userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22F76 Instagram 390.0.0.0' });
  await page.getByTestId('start-install-open').click();
  await page.getByTestId('install-embedded').waitFor();
  assert.equal(await page.getByTestId('install-address').innerText(), app.url);
  await page.screenshot({ path: 'test-results/install-instagram.png', fullPage: true });
});

test('in the app: the notice on the overview leads to the guide in the settings', async () => {
  const { page, errors } = await open({ ...devices['iPhone 13'], colorScheme: 'dark' });
  await page.getByTestId('choose-course-de').click();
  await page.getByRole('button', { name: 'Skip', exact: true }).click();
  await page.getByText('Learn today').first().waitFor();
  await page.getByTestId('app-tour').getByRole('button', { name: 'Skip', exact: true }).click();
  await page.getByTestId('install-hint').getByRole('link', { name: 'Step-by-step guide' }).click();
  await page.getByTestId('settings-installieren').waitFor();
  assert.match(await steps(page), /Add to Home Screen/);
  await page.screenshot({ path: 'test-results/install-settings-dark.png', fullPage: true });
  assert.deepEqual(errors, []);
});

test('opened from the home screen or on a computer: no button on the start page', async () => {
  const installed = await open(devices['iPhone 13'], `Object.defineProperty(navigator, 'standalone', { value: true })`);
  assert.equal(await installed.page.getByTestId('start-install-open').count(), 0);
  const pc = await open({ viewport: { width: 1280, height: 800 } });
  assert.equal(await pc.page.getByTestId('start-install-open').count(), 0);
});
