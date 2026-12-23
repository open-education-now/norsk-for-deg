/** E2E (1.5.0) „Übersicht anpassen“ by drag and drop: mouse on the PC, real touch events on the phone. Prerequisite: npm run build. */
import '../../src/course/use-norwegian.ts';
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { devices, type Browser, type Page } from 'playwright';
import { launch } from './launch.ts';
import { serveApp } from '../../scripts/serve.ts';

const shots = path.resolve('test-results');
let browser: Browser;
before(async () => {
  fs.mkdirSync(shots, { recursive: true });
  browser = await launch();
});
after(() => browser?.close());

const order = (page: Page): Promise<string[]> => page.locator('.arrange-row').evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')!.replace('arrange-', '')));
const box = async (page: Page, sel: string): Promise<{ x: number; y: number; width: number; height: number }> => (await page.locator(sel).boundingBox())!;

async function openPanel(page: Page, url: string, course: 'no' | 'de', lang: 'de' | 'en'): Promise<void> {
  await page.goto(url);
  await page.getByTestId(`start-lang-${lang}`).click();
  await page.getByTestId(`choose-course-${course}`).click();
  const fresh = page.getByRole('button', { name: /Ich fange ganz neu an|complete beginner/ });
  for (let i = 0; i < 4 && !(await fresh.isVisible().catch(() => false)); i++) await page.getByRole('button', { name: /^(Weiter|Next)$/ }).first().click();
  await fresh.click();
  await page.getByTestId('intro-part').waitFor();
  await page.waitForTimeout(500);
  await page.evaluate("location.hash = '#/'");
  const skip = page.getByTestId('app-tour').getByRole('button', { name: /^(Überspringen|Skip)$/ });
  await skip.click();
  await page.getByTestId('arrange-open').click();
  await page.getByTestId('arrange-panel').waitFor();
}

test('Mouse: drag a row by its name, Escape cancels, buttons and arrows still work', async () => {
  const app = await serveApp(path.resolve('dist/public/app'));
  const page = await browser.newPage({ viewport: { width: 1360, height: 1000 } });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await openPanel(page, app.url, 'no', 'de');
    const start = await order(page);
    assert.equal(start[0], 'today');
    const radio = await box(page, '[data-testid=arrange-radio]');
    const today = await box(page, '[data-testid=arrange-today]');
    const x = radio.x + 120;
    await page.mouse.move(x, radio.y + radio.height / 2);
    await page.mouse.down();
    await page.mouse.move(x, today.y + 4, { steps: 12 });
    await page.waitForTimeout(250);
    assert.match(await page.getByTestId('arrange-radio').innerText(), /^1\./, 'the number follows while dragging');
    assert.deepEqual(await order(page), start, 'nothing is stored before releasing');
    await page.screenshot({ path: path.join(shots, 'arrange-drag-pc.png') });
    await page.keyboard.press('Escape');
    await page.mouse.up();
    assert.ok(await page.getByTestId('arrange-panel').isVisible(), 'Escape only cancels the dragging');
    assert.deepEqual(await order(page), start);

    await page.mouse.move(x, radio.y + radio.height / 2);
    await page.mouse.down();
    await page.mouse.move(x, today.y + 4, { steps: 12 });
    await page.mouse.up();
    const moved = ['radio', ...start.filter((id) => id !== 'radio')];
    assert.deepEqual(await order(page), moved);
    // released outside the window of the dialog: dropped at the end, the dialog stays open
    const first = await box(page, '[data-testid=arrange-radio]');
    await page.mouse.move(x, first.y + first.height / 2);
    await page.mouse.down();
    await page.mouse.move(20, 995, { steps: 12 });
    await page.mouse.up();
    assert.ok(await page.getByTestId('arrange-panel').isVisible());
    assert.deepEqual(await order(page), start.filter((id) => id !== 'radio').concat('radio'));
    await page.getByRole('button', { name: /„Heute lernen“ nach unten/ }).click();
    assert.equal((await order(page))[1], 'today');
    const stored = await order(page);
    await page.getByRole('button', { name: 'Fertig' }).click();
    await page.reload();
    await page.getByTestId('arrange-open').click();
    assert.deepEqual(await order(page), stored, 'kept after a reload');
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
    await app.close();
  }
});

test('Phone: the handle drags with the finger (list scrolls along), a swipe on the name only scrolls', async () => {
  const app = await serveApp(path.resolve('dist/public/app'));
  const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 375, height: 560 }, deviceScaleFactor: 1, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  try {
    await openPanel(page, app.url, 'de', 'en');
    const cdp = await ctx.newCDPSession(page);
    const swipe = async (x: number, from: number, to: number, hold = 0): Promise<void> => {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: from }] });
      for (let i = 1; i <= 10; i++) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: from + ((to - from) * i) / 10 }] });
        await page.waitForTimeout(16);
      }
      await page.waitForTimeout(hold);
      if (hold) await page.screenshot({ path: path.join(shots, 'arrange-drag-phone.png') });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForTimeout(100);
    };
    const start = await order(page);
    const scrolled = (): Promise<number> => page.getByTestId('arrange-panel').evaluate((e) => e.scrollTop);
    assert.equal(await page.evaluate('document.documentElement.scrollWidth - window.innerWidth'), 0);
    const handle = await box(page, '[data-testid=arrange-today] [data-drag-handle]');
    assert.ok(handle.width >= 43.5 && handle.height >= 43.5, 'touch target');

    const name = await box(page, '[data-testid=arrange-reviews]');
    await swipe(name.x + 90, name.y + name.height / 2, name.y - 120);
    assert.ok((await scrolled()) > 30, 'swiping on the name scrolls');
    assert.deepEqual(await order(page), start, 'and moves nothing');
    await page.getByTestId('arrange-panel').evaluate((e) => e.scrollTo(0, 0));
    await page.waitForTimeout(300);

    const h = await box(page, '[data-testid=arrange-today] [data-drag-handle]');
    const footer = await box(page, '[data-drag-footer]');
    await swipe(h.x + h.width / 2, h.y + h.height / 2, footer.y - 5, 1800);
    assert.deepEqual(await order(page), start.filter((id) => id !== 'today').concat('today'), 'the list scrolled along to the end');
  } finally {
    await ctx.close();
    await app.close();
  }
});
