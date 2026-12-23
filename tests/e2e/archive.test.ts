/** Phone app with a long history (1.7.0): data of the old form are taken over in the real IndexedDB, nothing is lost, also with two tabs. Prerequisite: npm run build. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import type { Page } from 'playwright';
import { launch } from './launch.ts';
import { serveApp } from '../../scripts/serve.ts';
import { unpack } from '../../src/client/local/archive.ts';
import { emptyData, LocalBackend, type LocalData } from '../../src/client/local/backend.ts';
import { simulateDays } from '../simulate.ts';

/** Everything the app has saved. */
const readAll = (p: Page): Promise<[string, unknown][]> =>
  p.evaluate(
    () =>
      new Promise<[string, unknown][]>((resolve) => {
        const open = indexedDB.open('norsk-sprakcoach', 1);
        open.onsuccess = () => {
          const store = open.result.transaction('state').objectStore('state');
          const keys = store.getAllKeys();
          const values = store.getAll();
          values.onsuccess = () => {
            open.result.close();
            resolve(keys.result.map((k, i) => [String(k), values.result[i] as unknown]));
          };
        };
      }),
  );

test('long history: put away without loss, both tabs see everything, deleting removes the pieces', async () => {
  const be = new LocalBackend(emptyData());
  simulateDays(be, 120);
  be.data.settings.uiLanguage = 'de';
  be.data.profile.onboardedAt = be.data.createdAt;
  be.data.profile.tourDoneAt = be.data.createdAt;
  be.data.profile.welcomeDoneAt = be.data.createdAt;
  const before = JSON.parse(JSON.stringify(be.data)) as LocalData;
  const app = await serveApp(path.resolve('dist/public/app'));
  const browser = await launch();
  try {
    const ctx = await browser.newContext({ locale: 'de-DE', reducedMotion: 'reduce', serviceWorkers: 'block' });
    ctx.setDefaultTimeout(8000);
    const base = app.url.replace(/#.*$/, '');
    const a = await ctx.newPage();
    const errors: string[] = [];
    a.on('pageerror', (e) => errors.push(e.message));
    await a.goto(app.url);
    await a.getByTestId('choose-course-no').click();
    await a.locator('#ob-name').waitFor();
    // the state as 1.6.0 saved it: everything in one entry
    await a.evaluate(
      (data) =>
        new Promise<void>((resolve) => {
          const open = indexedDB.open('norsk-sprakcoach', 1);
          open.onsuccess = () => {
            const tx = open.result.transaction('state', 'readwrite');
            tx.objectStore('state').put(data, 'data');
            tx.objectStore('state').put('from-1.6.0', 'revision');
            tx.oncomplete = () => {
              open.result.close();
              resolve();
            };
          };
        }),
      before,
    );
    const add = async (p: Page, w: string): Promise<void> => {
      if (!(await p.locator('#w-lemma').count())) await p.getByRole('button', { name: 'Wort hinzufügen' }).first().click();
      await p.locator('#w-lemma').fill(w);
      await p.locator('#w-mean').fill(`Test ${w}`);
      await p.locator('form button[type=submit]').last().click();
      await p.getByText(`Test ${w}`).first().waitFor();
    };
    const check = async (words: string[], what: string): Promise<void> => {
      const all = new Map(await readAll(a));
      const saved = all.get('data') as LocalData;
      assert.ok(saved.attempts.length < 500, `${what}: ${saved.attempts.length} answers in the entry that is always saved`);
      const full = unpack(saved, (k) => all.get(k) as unknown[] | undefined) as unknown as LocalData;
      for (const k of ['attempts', 'reviews', 'sessions', 'errors', 'mastery', 'lessonProgress'] as const) assert.deepEqual(full[k], before[k], `${what}: ${k}`);
      assert.deepEqual(full.ownVocab.map((v) => v.lemma), words, what);
    };
    await a.goto(`${base}#/wortschatz`);
    await a.reload();
    await add(a, 'ordlangein');
    await check(['ordlangein'], 'first save');
    const b = await ctx.newPage();
    await b.goto(`${base}#/wortschatz`);
    await add(b, 'ordlangto');
    await add(a, 'ordlangtre');
    await check(['ordlangein', 'ordlangto', 'ordlangtre'], 'two tabs');
    await a.reload();
    await a.getByText('Test ordlangto').first().waitFor();
    await b.close();

    // 1.7.1: a new version is ready – after closing the notice the settings still offer the restart
    await a.goto(`${base}#/einstellungen/info`);
    await a.getByText(/App-Version/).waitFor();
    assert.equal(await a.getByTestId('update-in-settings').count(), 0);
    await a.evaluate(() => window.dispatchEvent(new Event('norsk:update-ready')));
    await a.getByTestId('update-notice').getByRole('button', { name: 'Hinweis schließen' }).click();
    await a.getByTestId('update-notice').waitFor({ state: 'detached' });
    await a.getByTestId('update-in-settings').getByRole('button', { name: 'Neu starten' }).click();
    await a.getByTestId('update-in-settings').waitFor({ state: 'detached' });

    // everything deleted: no old answers may stay behind on the device
    assert.ok((await readAll(a)).some(([k]) => k.startsWith('old:')));
    await a.goto(`${base}#/einstellungen/daten`);
    await a.getByLabel('Bestätigung', { exact: true }).fill('LÖSCHEN');
    await a.getByRole('button', { name: 'Endgültig löschen' }).click();
    await a.waitForFunction(
      () =>
        new Promise<boolean>((resolve) => {
          const open = indexedDB.open('norsk-sprakcoach', 1);
          open.onsuccess = () => {
            const get = open.result.transaction('state').objectStore('state').get('data');
            get.onsuccess = () => {
              open.result.close();
              resolve((get.result as { attempts: unknown[] }).attempts.length === 0);
            };
          };
        }),
    );
    assert.deepEqual((await readAll(a)).map(([k]) => k).filter((k) => k.startsWith('old:')), []);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await app.close();
  }
});
