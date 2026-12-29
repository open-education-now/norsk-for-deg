/**
 * PC version of the German course (1.1.0): own accounts and sign-in cookie, German content from the course, a whole lesson
 * over HTTP, word lists with der/die/das, backups of the German phone app, the interface languages of the course.
 */
import '../../src/course/use-german.ts';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { Client, correctAnswer, reqId, startTestApp } from '../server-helpers.ts';
import { getExercise } from '../../src/server/services/content.ts';
import { emptyData } from '../../src/client/local/backend.ts';
import { loc, locDeep } from '../../src/course/text.ts';
import { german } from '../../src/course/german.ts';

let app: Awaited<ReturnType<typeof startTestApp>>;
let c: Client;
let userId = '';

before(async () => {
  app = await startTestApp();
  c = new Client(app.base);
});
after(async () => {
  await app.close();
});

test('German course: registration with its own cookie, Norwegian as interface language, German as goal', async () => {
  const reg = await c.post('/api/auth/register', { username: 'ola', password: 'geheim123', displayName: 'Ola', uiLanguage: 'no' });
  assert.equal(reg.status, 200, JSON.stringify(reg.data));
  userId = reg.data.user.id;
  assert.match(c.cookie, /^nsc_session=/, 'one account and one sign-in for both courses (1.2.0)');
  const me = (await c.get('/api/me')).data;
  assert.equal(me.course, 'de');
  assert.equal(me.settings.uiLanguage, 'no');
  assert.match(loc(me.profile.goal, 'en'), /Germany/);
  // German is not an interface language of the German course
  const { tutorLanguageAuto: _auto, ...settings } = me.settings;
  const put = await c.req('PUT', '/api/settings', { ...settings, tutorLanguage: 'de', uiLanguage: 'de' });
  assert.equal(put.status, 200, JSON.stringify(put.data));
  assert.equal((await c.get('/api/me')).data.settings.uiLanguage, 'en');
  await c.req('PUT', '/api/settings', { ...settings, tutorLanguage: 'de', uiLanguage: 'no' });
});

test('German course: 50 lessons, the first one free; a whole lesson gives cards with der/die/das', async () => {
  const path = (await c.get('/api/path')).data;
  assert.ok(path.lessons.length >= 50);
  assert.equal(path.lessons[0].id, 'a0-01');
  assert.equal(path.lessons[0].status, 'available');
  let v = (await c.post('/api/sessions', { minutes: 15, mode: 'lesson', lessonId: 'a0-01', skipIntro: true })).data;
  const sessionId = v.id ?? v.session?.id;
  v = (await c.get(`/api/sessions/${sessionId}`)).data;
  let guard = 0;
  while (v.status !== 'completed' && guard++ < 60) {
    const cur = v.current;
    if (cur.kind === 'exercise' && !cur.result) {
      // answers in the language of the account (Norwegian): the solutions of the German course carry all languages
      const ex = german.exerciseForLang(getExercise(app.db, userId, cur.exercise.id), 'no');
      v = (await c.post(`/api/sessions/${sessionId}/steps/${cur.index}/answer`, { requestId: reqId(), answer: correctAnswer(ex, locDeep(cur.exercise, 'no')) })).data;
      continue;
    }
    v = (await c.post(`/api/sessions/${sessionId}/advance`, { from: cur.index })).data;
  }
  assert.equal(v.status, 'completed');
  const after = (await c.get('/api/path')).data;
  assert.equal(after.lessons[0].status, 'completed');
  assert.equal(after.lessons[1].status, 'available');
  assert.equal((await c.get('/api/errors')).data.length, 0, 'every correct answer of the German course is accepted');
  const vocab = (await c.get('/api/vocabulary')).data;
  assert.ok(vocab.items.length > 0);
  assert.ok(vocab.items.every((i: { cards: unknown[] }) => i.cards.length === 2));
});

test('German course: the levels of the learning path carry the texts of the German course', async () => {
  const levels = (await c.get('/api/path')).data.levels as { level: string; title: string; description: string; available: boolean }[];
  assert.deepEqual(levels.map((l) => [l.level, l.title, l.description]), german.levels.map((l) => [l.level, l.title, l.description]));
  assert.doesNotMatch(JSON.stringify(levels), /æ|Einstieg/, 'no texts of the Norwegian course');
  assert.match(loc(levels[0]!.description, 'en'), /Umlauts/);
  assert.ok(levels.every((l) => l.available));
});

test('German course: culture, practice tests and grammar come from the German course', async () => {
  const k = (await c.get('/api/kultur')).data;
  assert.match(JSON.stringify(k), /Deutschland – kurz erzählt|Rhein|Bundesl/);
  const exams = (await c.get('/api/norskprove')).data;
  assert.deepEqual(exams.levels.map((l: { level: string }) => l.level), ['A2', 'B1', 'B2']);
  const g = (await c.get('/api/grammar')).data;
  assert.ok(JSON.stringify(g).includes('Dativ'));
});

test('German course: word list with articles; CSV export named after the course', async () => {
  const r = await c.post('/api/vocabulary/import', { csv: 'German;English\ndie Schraubenmutter;nut (for a bolt)\nsich freuen;to be glad\n' });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.equal(r.data.created, 2);
  const res = await fetch(`${app.base}/api/vocabulary/export.csv`, { headers: { cookie: c.cookie } });
  assert.match(res.headers.get('content-disposition') ?? '', /deutsch-wortschatz\.csv/);
  const csv = await res.text();
  assert.match(csv, /"Schraubenmutter";"subst";"f";"nut \(for a bolt\)";"die Schraubenmutter"/);
});

test('German course: a backup of the German phone app is taken over, one of the Norwegian app is refused', async () => {
  const backup = { ...emptyData(), format: 'deutsch-local-backup' };
  const ok = await c.post('/api/import/phone', backup);
  assert.equal(ok.status, 200, JSON.stringify(ok.data));
  const wrong = await c.post('/api/import/phone', { ...backup, format: 'norsk-local-backup' });
  assert.equal(wrong.status, 400);
});
