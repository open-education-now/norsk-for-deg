/**
 * End-to-end test of the AI tutor in a real browser against a local model server (mock in
 * OpenAI format, like Ollama). Regression test for the blank page after the first
 * tutor answer: a useEffect returned the Promise of scrollIntoView() as its „cleanup function“,
 * React aborted on the next render.
 * Prerequisite: `npm run build` has been run.
 */
import '../../src/course/use-norwegian.ts';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import type { Browser, Page } from 'playwright';
import { launch } from './launch.ts';
import { toOverview } from './flow.ts';
import { startTestApp } from '../server-helpers.ts';

const reply = {
  reply: 'Du har jobbet i dag.',
  corrections: [{ original: 'Jeg har jobbe i dag.', corrected: 'Jeg har jobbet i dag.', explanation: 'Nach „har“ steht das Partizip: jobbet.', category: 'verb_present', kind: 'error' }],
  vocabulary_suggestions: [],
  exercise_suggestion: { category: 'verb_present', description: 'Übe das Perfekt mit regelmäßigen Verben.' },
  uncertainty: null,
};

const roleplayReply = {
  role_reply: 'Hei! Jeg heter Sofie. Fortell litt om deg selv.',
  translation_de: 'Hallo! Ich heiße Sofie. Erzähl ein bisschen von dir.',
  help_de: null,
  corrections: [],
  vocabulary_suggestions: [],
  uncertainty: null,
};

let mock: http.Server;
let app: Awaited<ReturnType<typeof startTestApp>>;
let browser: Browser;
let page: Page;
const pageErrors: string[] = [];

before(async () => {
  mock = http.createServer((req, res) => {
    let body = '';
    req.on('data', (d: Buffer) => (body += d.toString()));
    req.on('end', () => {
      // Conversation exercises have their own system prompt and their own answer format
      const answer = body.includes('GESPR\u00c4CHS\u00dcBUNG') || body.includes('GESPRÄCHSÜBUNG') ? roleplayReply : reply;
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ model: 'mock', choices: [{ message: { role: 'assistant', content: JSON.stringify(answer) } }], usage: { prompt_tokens: 10, completion_tokens: 10 } }));
    });
  });
  await new Promise<void>((r) => mock.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${(mock.address() as AddressInfo).port}/v1`;
  app = await startTestApp({ staticDir: path.resolve('dist/public'), env: { AI_PROVIDER: 'ollama', AI_BASE_URL: baseUrl }, aiProvider: undefined });
  browser = await launch();
  page = await browser.newPage({ viewport: { width: 1360, height: 900 }, reducedMotion: 'reduce' }); // without splash animation
  page.on('pageerror', (e) => pageErrors.push(e.message));
});
after(async () => {
  await browser?.close();
  await app?.close();
  mock?.close();
});

test('AI tutor: answer with correction is shown, no blank page', async () => {
  await page.goto(`${app.base}/?kurs=no`);
  // 0.17.0: first start of the device – choose the language before the sign-in
  await page.getByTestId('choose-lang-de').click();
  await page.getByRole('heading', { name: 'Konto anlegen' }).waitFor();
  await page.getByLabel('Anzeigename').fill('Maxim');
  await page.getByLabel('Benutzername').fill('maxim');
  await page.getByLabel('Passwort').fill('geheim123');
  await page.getByRole('button', { name: /Konto anlegen und starten/ }).click();
  // 0.21.0: complete the welcome flow (skipping it brings back the language page on every start)
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Weiter' }).click();
  await page.getByRole('button', { name: /Ich fange ganz neu an/ }).click();
  await toOverview(page);

  await page.goto(`${app.base}/tutor`);
  await page.getByRole('button', { name: 'Neues Gespräch' }).first().click();
  await page.locator('textarea').fill('Korrigiere: Jeg har jobbe i dag.');
  await page.keyboard.press('Enter');
  await page.getByText('Jeg har jobbet i dag.').waitFor();
  // 0.15.4: before placement test/first lesson no exercise suggestion from the tutor
  assert.equal(await page.getByText('Übe das Perfekt mit regelmäßigen Verben.').count(), 0);

  // Second message: re-render including effect cleanup
  await page.locator('textarea').fill('Takk!');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelectorAll('textarea').length === 1 && document.body.innerText.split('Du har jobbet i dag.').length > 2);
  // The model (mock) repeats the old correction – it does not belong to „Takk!“ and is not shown again
  assert.equal(await page.getByText('Jeg har jobbet i dag.', { exact: true }).count(), 1);
  assert.deepEqual(pageErrors, []);
});

test('AI tutor: microphone language selectable (default German), choice is kept, no overflow on mobile', async () => {
  const group = page.getByRole('group', { name: 'Ich spreche' });
  await group.waitFor();
  assert.equal(await group.getByRole('button', { name: 'Deutsch' }).getAttribute('aria-pressed'), 'true');
  await group.getByRole('button', { name: 'Norwegisch' }).click();
  assert.equal(await group.getByRole('button', { name: 'Norwegisch' }).getAttribute('aria-pressed'), 'true');
  await page.reload();
  await page.getByRole('group', { name: 'Ich spreche' }).waitFor();
  assert.equal(await page.getByRole('group', { name: 'Ich spreche' }).getByRole('button', { name: 'Norwegisch' }).getAttribute('aria-pressed'), 'true');
  await page.getByRole('group', { name: 'Ich spreche' }).getByRole('button', { name: 'Deutsch' }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'test-results/tutor-mic-390.png', fullPage: false });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await page.setViewportSize({ width: 1360, height: 900 });
  await page.screenshot({ path: 'test-results/tutor-mic-desktop.png', fullPage: false });
  assert.deepEqual(pageErrors, []);
});

test('Norway: switch topic world, role play opens the tutor with prepared text, writing task is taken over', async () => {
  await page.goto(`${app.base}/norwegen`);
  await page.getByRole('tab', { name: 'Wohnen & Umzug' }).waitFor();
  assert.equal(await page.getByRole('tab', { name: 'Wohnen & Umzug' }).getAttribute('aria-selected'), 'true');
  await page.getByText('Når er det visning?').first().waitFor();
  await page.getByRole('tab', { name: 'Beruf & Karriere' }).click();
  // 1.6.0: the phrases are folded by situation
  await page.getByTestId('phrase-group').filter({ hasText: 'Jeg ser det litt annerledes.' }).locator('summary').click();
  await page.getByText('Jeg ser det litt annerledes.').first().waitFor();
  await page.locator('li', { hasText: 'Vorstellungsgespräch' }).getByRole('button', { name: 'Starten' }).click();
  await page.waitForURL(/\/tutor\/[0-9a-f-]+$/);
  // The tutor opens the role play itself – no prepared text, no lesson references
  await page.getByText('Hei! Jeg heter Sofie. Fortell litt om deg selv.').waitFor();
  await page.getByText(/Auf Deutsch: Hallo! Ich heiße Sofie/).waitFor();
  assert.equal(await page.locator('textarea').inputValue(), '');
  await page.getByText('Rollenspiel: Vorstellungsgespräch').first().waitFor();
  assert.equal(await page.getByRole('group', { name: 'Ich spreche' }).getByRole('button', { name: 'Norwegisch' }).getAttribute('aria-pressed'), 'true');
  await page.locator('textarea').fill('Jeg heter Maxim og jobber som fagopplærer.');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.body.innerText.split('Fortell litt om deg selv.').length > 2);
  await page.screenshot({ path: 'test-results/rollenspiel.png', fullPage: false });
  // No second opening after reload
  await page.reload();
  await page.getByText('Jeg heter Maxim og jobber som fagopplærer.').waitFor();
  await page.waitForTimeout(500);
  assert.equal(await page.getByText('Hei! Jeg heter Sofie. Fortell litt om deg selv.').count(), 2);

  await page.goto(`${app.base}/norwegen`);
  await page.locator('li', { hasText: 'Anfrage auf eine Wohnungsanzeige' }).getByRole('button', { name: 'Schreiben' }).click();
  await page.waitForURL(/\/schreiben$/);
  assert.match(await page.locator('#task').inputValue(), /Vermieter/);
  assert.deepEqual(pageErrors, []);
});

test('Listening, speaking, reading: no placeholders, practice set starts, words are clickable', async () => {
  // Navigation without „planned“/„partial“
  await page.goto(`${app.base}/`);
  const nav = await page.locator('nav').first().innerText();
  assert.doesNotMatch(nav, /geplant|teilweise/);

  await page.goto(`${app.base}/hoeren`);
  // 0.15.0: levels are collapsed – open A1 if it is not the current level
  const a1 = page.getByRole('button', { name: /Niveau A1/ });
  if ((await a1.getAttribute('aria-expanded')) === 'false') await a1.click();
  await page.getByText('På kafeen').click();
  await page.waitForURL(/\/hoeren\/h-a1-01$/);
  // The speed applies only to the current dialogue
  const tempo = page.getByRole('radiogroup', { name: 'Sprechtempo' });
  await tempo.getByRole('radio', { name: 'Langsam' }).click();
  assert.equal(await tempo.getByRole('radio', { name: 'Langsam' }).getAttribute('aria-checked'), 'true');
  await page.goto(`${app.base}/hoeren/h-a0-01`);
  assert.equal(await page.getByRole('radiogroup', { name: 'Sprechtempo' }).getByRole('radio', { name: 'Normal' }).getAttribute('aria-checked'), 'true');
  assert.equal(await page.evaluate(() => localStorage.getItem('norsk.ttsRate')), null);
  await page.goto(`${app.base}/hoeren/h-a1-01`);
  await page.getByRole('button', { name: 'Transkript anzeigen' }).click();
  await page.getByText('Jeg vil gjerne ha en kaffe og en vaffel.').waitFor();
  await page.getByRole('button', { name: 'Aufgaben starten' }).click();
  await page.getByRole('button', { name: 'Neue Sitzung starten' }).click(); // the first lesson is still open
  await page.waitForURL(/\/sitzung\//);
  await page.getByText('Was bestellt der Kunde?').waitFor();

  await page.goto(`${app.base}/sprechen`);
  // 1.6.0: folded by level – open all of them
  const closed = page.locator('[aria-controls^="sec-speaking-scenes"][aria-expanded="false"]');
  await page.locator('[aria-controls^="sec-speaking-scenes"]').first().waitFor();
  while (await closed.count()) await closed.first().click();
  await page.getByText('Prüfungssimulation (mündlich)').waitFor();
  await page.getByText('Im Café bestellen').waitFor();

  await page.goto(`${app.base}/lesen`);
  await page.getByRole('button', { name: 'Text einfügen' }).click();
  await page.getByLabel('Norwegischer Text').fill('Vi har en stor leilighet i sentrum.');
  await page.getByRole('button', { name: 'Text speichern und lesen' }).click();
  await page.waitForURL(/\/lesen\/text\//);
  await page.getByRole('button', { name: 'Wort „leilighet“ nachschlagen' }).click();
  await page.getByText('Wohnung').first().waitFor();
  await page.getByRole('button', { name: 'In Wortschatz übernehmen' }).first().click();
  await page.getByText('im Wortschatz').first().waitFor();
  assert.deepEqual(pageErrors, []);
});

test('Tutor in the study session (UX-05): open the sidebar, ask, see the answer, keys stay in the chat', async () => {
  const r = await page.request.post(`${app.base}/api/sessions`, { headers: { 'x-requested-with': 'norsk-app' }, data: { minutes: 15, mode: 'lesson', lessonId: 'a0-01', replace: true } });
  assert.equal(r.status(), 200, await r.text());
  const s = (await r.json()) as { id: string };
  await page.goto(`${app.base}/sitzung/${s.id}`);
  await page.getByRole('button', { name: 'Tutor fragen' }).click();
  const panel = page.getByRole('dialog', { name: 'Tutor fragen' });
  await panel.waitFor();
  const input = panel.getByLabel('Frage an den Tutor');
  // Digits and Enter in the chat trigger no action in the session
  await input.fill('1 Warum steht hier „Hei“?');
  await input.press('Enter');
  await panel.getByText('Du har jobbet i dag.').waitFor();
  await panel.getByRole('link', { name: 'Im Tutor öffnen' }).waitFor();
  await page.screenshot({ path: 'test-results/sitzung-tutor.png', fullPage: false });
  await page.keyboard.press('Escape');
  await panel.waitFor({ state: 'hidden' });
  // Phone: as a sheet from the bottom, without overflow
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Tutor fragen' }).click();
  await panel.waitFor();
  // The conversation so far is kept after closing
  await panel.getByText('Du har jobbet i dag.').waitFor();
  await page.screenshot({ path: 'test-results/sitzung-tutor-390.png', fullPage: false });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await page.setViewportSize({ width: 1360, height: 900 });
  assert.deepEqual(pageErrors, []);
});
