/** E2E (1.2.1): the buttons next to single sentences and the speaking dialogues use the voice of the person. Prerequisite: npm run build. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, devices } from 'playwright';
import { serveApp } from '../../scripts/serve.ts';
import { audioFile, audioKey, type PrerenderManifest } from '../../src/domain/prerender.ts';

const src = path.resolve('dist/public/app');

test('German dialogues: every person has their own voice, also sentence by sentence', { skip: !fs.existsSync(path.join(src, 'audio-de/index.json')) }, async () => {
  const m = JSON.parse(fs.readFileSync(path.join(src, 'audio-de/index.json'), 'utf8')) as PrerenderManifest;
  const voiceOf = (file: string, text: string): string => m.voices.find((v) => audioFile(audioKey(v.id, text), m.revisions) === file)?.label[0] ?? '?';
  const app = await serveApp(src);
  const browser = await chromium.launch();
  try {
    const page = await (await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, reducedMotion: 'reduce', serviceWorkers: 'block' })).newPage();
    await page.addInitScript(`window.played = []; HTMLMediaElement.prototype.play = function () { window.played.push(this.src.split('/').pop()); return Promise.resolve(); };`);
    await page.goto(app.url);
    await page.getByTestId('choose-course-de').click();
    await page.getByTestId('choose-lang-en').click();
    const fresh = page.getByRole('button', { name: /complete beginner/ });
    for (let i = 0; i < 4 && !(await fresh.isVisible().catch(() => false)); i++) await page.getByRole('button', { name: /^Next$/ }).first().click();
    await fresh.click();
    await page.getByTestId('intro-part').waitFor();

    // listening „Die Verhandlung“: sentence by sentence
    await page.evaluate(`location.hash = '#/hoeren/h-b2-01'`);
    await page.getByRole('button', { name: /Show transcript/ }).click();
    const rows = page.locator('main ol > li');
    const heard: string[] = [];
    for (let i = 0; i < 4; i++) {
      await rows.nth(i).getByRole('button').first().click();
      const text = (await rows.nth(i).locator('[lang="de"]').first().innerText()).trim();
      heard.push(voiceOf(String(await page.evaluate('window.played.at(-1)')), text));
    }
    assert.deepEqual(heard, ['F', 'M', 'F', 'M']);

    // speaking dialogue in the café: the waiter and the suggested answers
    await page.evaluate(`location.hash = '#/sprechen'`);
    await page.getByRole('button', { name: /dialogue/i }).first().click();
    const dialogue = page.getByTestId('guided-dialogue');
    await dialogue.getByRole('button', { name: /^Read aloud/ }).first().click();
    const partner = voiceOf(String(await page.evaluate('window.played.at(-1)')), 'Guten Tag! Was darf es sein?');
    await dialogue.getByRole('button', { name: 'Show suggested answers' }).click();
    const answer = dialogue.locator('ul > li').filter({ has: page.locator('[lang="de"]') }).first();
    await answer.getByRole('button').click();
    const own = voiceOf(String(await page.evaluate('window.played.at(-1)')), (await answer.locator('[lang="de"]').first().innerText()).trim());
    assert.deepEqual([partner, own], ['M', 'F']);
  } finally {
    await browser.close();
    await app.close();
  }
});
