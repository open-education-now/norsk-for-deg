/**
 * E2E of the phone app 0.31.0: set up the AI tutor with an own key, chat, key not in the backup, reminders, settings areas.
 * The AI provider is a test double (requests to api.anthropic.com are answered by the test) – no real provider is called.
 * Prerequisite: npm run build.
 */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { devices, type Browser, type BrowserContext, type Page } from 'playwright';
import { launch } from './launch.ts';

const TYPES: Record<string, string> = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };
const KEY = 'test-schluessel-abcd-1234';
const shots = path.resolve('test-results/shots');

let server: http.Server;
let browser: Browser;
let ctx: BrowserContext;
let page: Page;
let url = '';
const errors: string[] = [];
const toProvider: { path: string; key: string | undefined; body: string }[] = [];

before(async () => {
  const src = path.resolve('dist/public/app');
  assert.ok(fs.existsSync(path.join(src, 'sw.js')), 'Bitte zuerst npm run build ausführen');
  fs.mkdirSync(shots, { recursive: true });
  server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(src, p);
    if (!fs.existsSync(f)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] ?? 'application/octet-stream' });
    res.end(fs.readFileSync(f));
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  url = `http://localhost:${(server.address() as { port: number }).port}/?kurs=no`;
  browser = await launch();
  const { defaultBrowserType: _unused, ...phone } = devices['iPhone 14'];
  ctx = await browser.newContext({ ...phone, reducedMotion: 'reduce', locale: 'de-DE', permissions: ['notifications'] });
  await ctx.route('https://api.anthropic.com/**', async (route) => {
    const req = route.request();
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: cors });
    const key = req.headers()['x-api-key'];
    toProvider.push({ path: new URL(req.url()).pathname, key, body: req.postData() ?? '' });
    if (key !== KEY) return route.fulfill({ status: 401, headers: cors, json: { error: { message: 'invalid' } } });
    if (req.url().includes('/v1/models')) return route.fulfill({ headers: cors, json: { data: [{ id: 'claude-opus-5-5' }, { id: 'claude-sonnet-5-5' }, { id: 'claude-haiku-5-5' }] } });
    const reply = {
      reply: 'Fast richtig! Nach „har“ steht das Partizip: „Jeg har jobbet i dag.“',
      corrections: [{ original: 'Jeg har jobbe i dag', corrected: 'Jeg har jobbet i dag', explanation: 'Nach „har“ steht das Partizip.', category: 'verb_tense', kind: 'error' }],
      vocabulary_suggestions: [{ lemma: 'å jobbe', pos: 'verb', gender: null, meaning_de: 'arbeiten', example_no: 'Jeg jobber i dag.' }],
      exercise_suggestion: null,
      uncertainty: null,
    };
    return route.fulfill({ headers: cors, json: { content: [{ type: 'text', text: JSON.stringify(reply) }], stop_reason: 'end_turn', model: 'claude-sonnet-5-5', usage: { input_tokens: 900, output_tokens: 120 } } });
  });
  page = await ctx.newPage();
  page.setDefaultTimeout(15_000);
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url);
  await page.getByTestId('choose-lang-de').click();
  for (let i = 0; i < 4 && (await page.getByRole('button', { name: /Ich fange ganz neu an/ }).count()) === 0; i++) {
    await page.getByRole('button', { name: 'Weiter' }).first().click();
    await page.waitForTimeout(250);
  }
  await page.getByRole('button', { name: /Ich fange ganz neu an/ }).click();
  await page.getByTestId('intro-part').waitFor();
});

after(async () => {
  await browser?.close();
  server?.close();
});

const go = async (hash: string): Promise<void> => {
  await page.goto(`${url}#${hash}`);
  await page.locator('main h1').first().waitFor();
};

test('phone app: without a key the tutor page leads to the set-up; a wrong key is explained', async () => {
  await go('/tutor');
  await page.getByRole('button', { name: 'KI-Tutor einrichten' }).click();
  await page.getByTestId('ai-connect').waitFor();
  assert.equal(toProvider.length, 0, 'nothing is sent before the person does something');
  await page.getByLabel('3. Schlüssel hier einfügen').fill('falscher-schluessel');
  await page.getByRole('button', { name: 'Prüfen und verbinden' }).click();
  await page.getByText('Der API-Schlüssel wurde abgelehnt').waitFor();
  assert.equal(await page.evaluate(() => localStorage.getItem('norsk.ki')), null, 'a rejected key is not stored');
});

test('phone app: connect, chat with correction, conversation stays after a restart', async () => {
  await page.getByLabel('3. Schlüssel hier einfügen').fill(`  ${KEY}\n`);
  await page.getByRole('button', { name: 'Prüfen und verbinden' }).click();
  await page.getByTestId('ai-connected').waitFor();
  const text = await page.getByTestId('ai-connected').innerText();
  assert.match(text, /••••1234/);
  assert.match(text, /claude-sonnet-5-5/);
  assert.ok(!(await page.content()).includes(KEY), 'the key is never shown completely');
  await page.screenshot({ path: path.join(shots, 'phone-ai-settings.png'), fullPage: true });
  await page.getByRole('button', { name: 'Zum KI-Tutor' }).click();
  await page.getByRole('button', { name: 'Neues Gespräch' }).first().click();
  await page.getByLabel('Nachricht an den Tutor').fill('Korrigiere: Jeg har jobbe i dag.');
  await page.getByRole('button', { name: 'Senden' }).click();
  await page.getByText('Fast richtig!').waitFor();
  await page.getByText('Fehler', { exact: true }).first().waitFor();
  await page.screenshot({ path: path.join(shots, 'phone-ai-chat.png') });
  const last = toProvider.at(-1)!;
  assert.equal(last.path, '/v1/messages');
  assert.equal('temperature' in JSON.parse(last.body), false);
  await page.reload();
  await page.getByText('Fast richtig!').waitFor();
  // the tutor now stands in the bar at the bottom
  assert.equal(await page.getByRole('navigation', { name: 'Schnellzugriff' }).getByRole('link', { name: 'KI-Tutor' }).count(), 1);
  // the mistake is in the mistake journal
  await go('/fehlerjournal');
  await page.getByText('Jeg har jobbet i dag').first().waitFor();
});

test('phone app: the key is neither in the backup nor in the learning data; removing it switches the tutor off', async () => {
  await go('/einstellungen/daten');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Backup herunterladen' }).click()]);
  const file = fs.readFileSync(await download.path(), 'utf8');
  assert.ok(!file.includes(KEY));
  assert.equal(JSON.parse(file).conversations.length, 1);
  await go('/einstellungen/ki');
  await page.getByRole('button', { name: 'Schlüssel entfernen' }).click();
  await page.getByTestId('ai-connect').waitFor();
  assert.equal(await page.evaluate(() => localStorage.getItem('norsk.ki') ?? sessionStorage.getItem('norsk.ki')), null);
  await go('/tutor');
  await page.getByRole('button', { name: 'KI-Tutor einrichten' }).waitFor();
});

test('phone app: settings as a list of areas, changes save themselves', async () => {
  await go('/einstellungen');
  const areas = page.getByTestId('settings-areas').getByRole('link');
  assert.ok((await areas.count()) >= 8);
  await page.screenshot({ path: path.join(shots, 'phone-settings.png') });
  await page.getByRole('link', { name: /Aussehen & Sprache/ }).click();
  await page.getByRole('radio', { name: 'Dunkel' }).click();
  await page.getByTestId('settings-saved').waitFor();
  await page.reload();
  await page.getByTestId('settings-aussehen').waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('dark')), true);
  await page.getByRole('radio', { name: 'Hell' }).click();
  await page.getByTestId('back-button').click();
  await page.getByTestId('settings-areas').waitFor();
  for (const id of ['profil', 'lernen', 'erinnerungen', 'aussehen', 'vorlesen', 'ki', 'daten', 'info']) {
    await go(`/einstellungen/${id}`);
    await page.getByTestId(`settings-${id}`).waitFor();
    assert.ok((await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)) <= 1, `overflow in ${id}`);
  }
});

test('phone app: calendar reminder as a file with the chosen time and days', async () => {
  await go('/einstellungen/erinnerungen');
  // 0.31.1: the time field stays inside its card, also on very narrow phones
  const size = page.viewportSize()!;
  for (const width of [320, size.width]) {
    await page.setViewportSize({ width, height: size.height });
    const field = (await page.getByLabel('Uhrzeit').boundingBox())!;
    const card = (await page.getByTestId('reminder-calendar').boundingBox())!;
    assert.ok(field.x >= card.x && field.x + field.width <= card.x + card.width && field.width < 200, `${width}px: ${JSON.stringify({ field, card })}`);
  }
  await page.getByLabel('Uhrzeit').fill('18:15');
  await page.getByRole('button', { name: 'Sonntag' }).click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'In den Kalender eintragen' }).click()]);
  assert.equal(download.suggestedFilename(), 'norsk-erinnerung.ics');
  const ics = fs.readFileSync(await download.path(), 'utf8');
  assert.match(ics, /DTSTART:\d{8}T181500/);
  assert.match(ics, /BYDAY=MO,TU,WE,TH,FR,SA\r\n/);
  assert.match(ics, /SUMMARY:Norwegisch lernen/);
});

test('phone app: the service worker reminds once a day – only if switched on and nothing was practised', async () => {
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  const cdp = await ctx.newCDPSession(page);
  let registrationId = '';
  cdp.on('ServiceWorker.workerRegistrationUpdated', (e) => {
    registrationId = e.registrations[0]?.registrationId ?? registrationId;
  });
  await cdp.send('ServiceWorker.enable');
  for (let i = 0; i < 40 && !registrationId; i++) await page.waitForTimeout(100);
  const set = (key: string, value: object): Promise<void> =>
    page.evaluate(
      ([k, v]) =>
        new Promise<void>((resolve, reject) => {
          const open = indexedDB.open('norsk-sprakcoach', 1);
          open.onsuccess = () => {
            const tx = open.result.transaction('state', 'readwrite');
            tx.objectStore('state').put(v, k as string);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
          };
        }),
      [key, value] as const,
    );
  // 0.32.0: the headless test browser never allows notices, and the app stays quiet at night. So the notice itself is recorded
  // instead of shown and the time is given – before, the test only worked at night.
  const sw = ctx.serviceWorkers()[0] ?? (await ctx.waitForEvent('serviceworker'));
  await sw.evaluate(() => {
    const g = globalThis as unknown as { shown: number; registration: { showNotification: () => Promise<void> } };
    g.shown = 0;
    g.registration.showNotification = () => Promise.resolve(void g.shown++);
  });
  const fire = (hour = 12): Promise<number> =>
    sw.evaluate(async (h) => {
      const g = globalThis as unknown as { shown: number; remind: (now: Date) => Promise<void> };
      g.shown = 0;
      const now = new Date();
      now.setHours(h, 0, 0, 0);
      await g.remind(now);
      return g.shown;
    }, hour);
  const reminder = { on: true, title: 'Zeit für ein bisschen Norwegisch?', body: 'Fünf Minuten reichen.' };
  assert.equal(await fire(), 0, 'never switched on');
  await set('reminder', { ...reminder, on: false });
  assert.equal(await fire(), 0, 'switched off');
  await set('reminder', reminder);
  assert.equal(await fire(7), 0, 'quiet before 8');
  assert.equal(await fire(22), 0, 'quiet from 22');
  assert.equal(await fire(), 1, 'switched on, nothing practised');
  assert.equal(await fire(), 0, 'only once a day');
  // practised today → no reminder
  await set('reminder', reminder);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const open = indexedDB.open('norsk-sprakcoach', 1);
        open.onsuccess = () => {
          const s = open.result.transaction('state', 'readwrite').objectStore('state');
          const read = s.get('data');
          read.onsuccess = () => {
            const write = s.put({ ...read.result, attempts: [...read.result.attempts, { createdAt: new Date().toISOString() }] }, 'data');
            write.onsuccess = () => resolve();
          };
        };
      }),
  );
  assert.equal(await fire(), 0, 'already practised today');
  // the wake-up call of the browser really starts the check
  await sw.evaluate(() => {
    const g = globalThis as unknown as { woken: boolean; remind: () => Promise<void> };
    g.woken = false;
    g.remind = () => Promise.resolve(void (g.woken = true));
  });
  await cdp.send('ServiceWorker.dispatchPeriodicSyncEvent', { origin: new URL(url).origin, registrationId, tag: 'norsk-erinnerung' });
  for (let i = 0; i < 30 && !(await sw.evaluate(() => (globalThis as unknown as { woken: boolean }).woken)); i++) await page.waitForTimeout(100);
  assert.equal(await sw.evaluate(() => (globalThis as unknown as { woken: boolean }).woken), true, 'event starts the check');
  assert.deepEqual(errors, []);
});
