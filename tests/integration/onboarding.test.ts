/**
 * Welcome flow, daily goal/streak and placement test (DID-05) over HTTP.
 */
import '../../src/course/use-norwegian.ts';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { Client, correctAnswer, startTestApp, wrongAnswer } from '../server-helpers.ts';
import { getExercise } from '../../src/server/services/content.ts';

let app: Awaited<ReturnType<typeof startTestApp>>;
let c: Client;
let userId = '';

before(async () => {
  app = await startTestApp();
  c = new Client(app.base);
  const reg = await c.post('/api/auth/register', { username: 'neu', password: 'geheim123', displayName: 'Neu' });
  userId = reg.data.user.id;
});
after(async () => {
  await app.close();
});

test('Welcome: a new account is not set up; the answers are saved', async () => {
  assert.equal((await c.get('/api/me')).data.profile.onboarded, false);
  assert.equal((await c.get('/api/me')).data.profile.welcomeDone, false);
  const bad = await c.post('/api/onboarding', { displayName: '', targetLevel: 'B2', goal: '', profession: '', interests: [], dailyGoalMinutes: 10 });
  assert.equal(bad.status, 400);
  const r = await c.post('/api/onboarding', { displayName: 'Ola', targetLevel: 'B1', goal: 'Arbeit in Norwegen', profession: 'Pflege', interests: ['Natur'], dailyGoalMinutes: 15 });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  const me = (await c.get('/api/me')).data;
  assert.equal(me.profile.onboarded, true);
  assert.equal(me.profile.welcomeDone, true, '0.21.0: completed welcome flow');
  assert.equal(me.profile.displayName, 'Ola');
  assert.equal(me.profile.targetLevel, 'B1');
  assert.deepEqual(me.profile.interests, ['Natur']);
  assert.equal(me.settings.dailyGoalMinutes, 15);
});

test('Daily goal: without practice no streak and 0 minutes – no invented values', async () => {
  const d = (await c.get('/api/dashboard')).data.daily;
  assert.equal(d.goalMinutes, 15);
  assert.equal(d.todayMinutes, 0);
  assert.equal(d.streak, 0);
  assert.equal(d.activeToday, false);
  assert.equal(d.week.length, 7);
});

/** Answers the current test exercise correctly or wrongly. */
async function answer(testId: string, view: any, right: boolean) {
  const ex = getExercise(app.db, userId, view.current.id);
  const a = right ? correctAnswer(ex, view.current) : wrongAnswer(ex, view.current);
  const r = await c.post(`/api/placement/${testId}/answer`, { exerciseId: ex.id, answer: a });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  return r.data;
}

test('Placement: A0 and A1 passed, A2 not → lessons up to A1 skipped, can be undone', async () => {
  let t = (await c.post('/api/placement')).data;
  assert.equal(t.status, 'active');
  assert.equal(t.level, 'A0');
  assert.equal(t.total, 5);
  // the view contains no solution
  assert.equal(JSON.stringify(t.current).includes('correctIndex'), false);

  for (let i = 0; i < 10; i++) t = await answer(t.id, t, true); // A0 + A1 correct
  assert.equal(t.level, 'A2');
  for (let i = 0; i < 5; i++) t = await answer(t.id, t, i === 0); // A2: only 1 of 5
  assert.equal(t.done, true);
  assert.equal(t.status, 'finished');
  assert.equal(t.resultLevel, 'A1');
  assert.equal(t.unlockCount, 17); // A0 (5) + A1 (12 since 0.30.0)
  assert.deepEqual(t.blocks.map((b: any) => b.passed), [true, true, false]);

  // an answer after the end of the test is rejected
  assert.equal((await c.post(`/api/placement/${t.id}/answer`, { exerciseId: 'x', answer: {} })).status, 409);

  const applied = (await c.post(`/api/placement/${t.id}/apply`)).data;
  assert.equal(applied.unlocked, 17);
  const path = (await c.get('/api/path')).data;
  const byId = new Map(path.lessons.map((l: any) => [l.id, l]));
  assert.equal((byId.get('a1-07') as any).status, 'completed');
  assert.equal((byId.get('a1-07') as any).placed, true);
  assert.equal((byId.get('a2-01') as any).status, 'available');
  const dash = (await c.get('/api/dashboard')).data;
  assert.equal(dash.nextLesson.id, 'a2-01');
  assert.equal(dash.lessonsPlaced, 17);
  // there are no flashcards for skipped lessons
  assert.equal(dash.newCardsAvailable, 0);
  // A1 grammar is unlocked
  const ov = (await c.get('/api/placement')).data;
  assert.equal(ov.test, null);
  assert.equal(ov.placedLessons, 17);

  const undo = (await c.post('/api/placement/undo')).data;
  assert.equal(undo.removed, 17);
  const after = (await c.get('/api/path')).data;
  assert.equal(after.lessons.find((l: any) => l.id === 'a0-02').status, 'locked');
});

test('Placement: cancel and other users\' tests', async () => {
  const t = (await c.post('/api/placement')).data;
  const other = new Client(app.base);
  await other.post('/api/auth/register', { username: 'fremd', password: 'geheim123', displayName: 'Fremd' }).catch(() => undefined);
  // Registration may be closed after the first account – then the 401/404 check is enough
  const r = await other.post(`/api/placement/${t.id}/apply`);
  assert.ok(r.status === 404 || r.status === 401, String(r.status));
  assert.equal((await c.post(`/api/placement/${t.id}/cancel`)).status, 200);
  assert.equal((await c.get('/api/placement')).data.test, null);
});

// ───────────── 0.17.0: language from the first start, app tour ─────────────

test('Registration takes over the language chosen on the first start', async () => {
  const en = new Client(app.base);
  const r = await en.post('/api/auth/register', { username: 'ingrid', password: 'geheim123', displayName: 'Ingrid', uiLanguage: 'en' });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.equal((await en.get('/api/me')).data.settings.uiLanguage, 'en');
  const de = new Client(app.base);
  await de.post('/api/auth/register', { username: 'ohne', password: 'geheim123', displayName: 'Ohne' });
  assert.equal((await de.get('/api/me')).data.settings.uiLanguage, 'de', 'without a choice German as before');
  const bad = await new Client(app.base).post('/api/auth/register', { username: 'xx', password: 'geheim123', displayName: 'X', uiLanguage: 'fr' });
  assert.equal(bad.status, 400);
});

test('App tour: open for a new account, done after finishing, can be started again', async () => {
  const n = new Client(app.base);
  await n.post('/api/auth/register', { username: 'tour', password: 'geheim123', displayName: 'Tour' });
  assert.equal((await n.get('/api/me')).data.profile.tourDone, false);
  await n.post('/api/onboarding', { skip: true });
  assert.equal((await n.get('/api/me')).data.profile.tourDone, false, 'the welcome flow does not end the tour');
  // 0.21.0: skipping is not completing – the language page and welcome flow come again at the next start
  assert.equal((await n.get('/api/me')).data.profile.onboarded, true);
  assert.equal((await n.get('/api/me')).data.profile.welcomeDone, false);
  assert.equal((await n.post('/api/tour', { done: true })).status, 200);
  assert.equal((await n.get('/api/me')).data.profile.tourDone, true);
  assert.equal((await n.post('/api/tour', { done: false })).status, 200);
  assert.equal((await n.get('/api/me')).data.profile.tourDone, false, 'settings: show the tour again');
  assert.equal((await n.post('/api/tour', { done: 'ja' })).status, 400);
  assert.equal((await new Client(app.base).post('/api/tour', { done: true })).status, 401);
});
