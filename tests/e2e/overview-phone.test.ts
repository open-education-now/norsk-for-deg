/** Overview on a phone (1.5.1): follows light/dark of the device, „Sitzung starten“ visible without scrolling, 44 px arrows. Prerequisite: npm run build. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { devices } from 'playwright';
import { launch } from './launch.ts';
import { serveApp } from '../../scripts/serve.ts';

test('phone: design of the device, start button in view, own choice stays', async () => {
  const app = await serveApp(path.resolve('dist/public/app'));
  const browser = await launch();
  try {
    const page = await (await browser.newContext({ ...devices['iPhone 13'], locale: 'de-DE', colorScheme: 'dark', reducedMotion: 'reduce', serviceWorkers: 'block' })).newPage();
    page.setDefaultTimeout(8000);
    const dark = (): Promise<boolean> => page.evaluate(() => document.documentElement.classList.contains('dark'));
    await page.goto(app.url);
    await page.getByTestId('choose-course-no').click();
    await page.locator('#ob-name').waitFor();
    await page.getByRole('button', { name: 'Überspringen' }).first().click();
    await page.getByTestId('app-tour').getByRole('button', { name: 'Überspringen', exact: true }).click();
    const button = await page.getByRole('button', { name: /Sitzung starten/ }).first().boundingBox();
    const bar = await page.locator('nav').last().boundingBox();
    assert.ok(button && bar && button.y + button.height <= bar.y, `Startknopf bis ${button?.y}+${button?.height}, Leiste ab ${bar?.y}`);
    assert.equal(await dark(), true, 'dark device → dark');
    await page.emulateMedia({ colorScheme: 'light' });
    await page.waitForFunction(() => !document.documentElement.classList.contains('dark'));
    // an own choice counts more than the device
    await page.getByTestId('theme-switch').filter({ visible: true }).first().click();
    await page.waitForFunction(() => document.documentElement.classList.contains('dark'));
    await page.getByTestId('arrange-open').click();
    const sizes = await page.locator('.arrange-btn').evaluateAll((list) => list.map((b) => [b.getBoundingClientRect().width, b.getBoundingClientRect().height]));
    assert.ok(sizes.length > 0 && sizes.every(([w, h]) => w! >= 44 && h! >= 44), JSON.stringify(sizes));
    assert.ok((await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)) <= 0, 'no sideways scrolling');
  } finally {
    await browser.close();
    await app.close();
  }
});
