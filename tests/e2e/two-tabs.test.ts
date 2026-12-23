/** Phone app in two tabs (1.5.1): both work on the same learning data, neither wipes out what the other has saved. Prerequisite: npm run build. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import type { Page } from 'playwright';
import { launch } from './launch.ts';
import { serveApp } from '../../scripts/serve.ts';

test('two tabs of the phone app keep each other’s learning data', async () => {
  const app = await serveApp(path.resolve('dist/public/app'));
  const browser = await launch();
  try {
    const ctx = await browser.newContext({ locale: 'de-DE', reducedMotion: 'reduce', serviceWorkers: 'block' });
    ctx.setDefaultTimeout(8000);
    const base = app.url.replace(/#.*$/, '');
    const a = await ctx.newPage();
    await a.goto(app.url);
    await a.getByTestId('choose-course-no').click();
    await a.locator('#ob-name').fill('Kari');
    for (let i = 0; i < 3; i++) await a.getByRole('button', { name: 'Weiter' }).click();
    await a.getByRole('button', { name: /Ich fange ganz neu an/ }).click();
    await a.getByTestId('intro-part').waitFor();
    const b = await ctx.newPage();
    const open = async (p: Page): Promise<void> => {
      await p.goto(`${base}#/wortschatz`);
      await p.getByRole('button', { name: 'Wort hinzufügen' }).first().waitFor();
    };
    const add = async (p: Page, w: string): Promise<void> => {
      // the form stays open after saving
      if (!(await p.locator('#w-lemma').count())) await p.getByRole('button', { name: 'Wort hinzufügen' }).first().click();
      await p.locator('#w-lemma').fill(w);
      await p.locator('#w-mean').fill(`Test ${w}`);
      await p.locator('form button[type=submit]').last().click();
      await p.getByText(`Test ${w}`).first().waitFor();
    };
    await open(a);
    await open(b);
    await add(a, 'ordtabein');
    await add(b, 'ordtabto');
    // the second tab has taken over the word of the first one without reloading
    assert.ok((await b.getByText('Test ordtabein').count()) > 0, 'word of tab 1 in tab 2');
    await add(a, 'ordtabtre');
    await b.reload();
    for (const w of ['ordtabein', 'ordtabto', 'ordtabtre']) await b.getByText(`Test ${w}`).first().waitFor();
  } finally {
    await browser.close();
    await app.close();
  }
});
