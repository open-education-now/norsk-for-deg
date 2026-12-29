/**
 * Low findings of the review of 2026-12-29, lane „engineering and learning logic“ – phone backend and server side by side:
 * week labels as local Mondays, no saving for pure reads, a deleted word in an open session, the lower limit of the
 * FSRS stability, the back of a later card.
 */
process.env.TZ = 'Europe/Berlin'; // before the first date: the week tests need a fixed zone with summer time
import '../../src/course/use-norwegian.ts';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, LocalBackend } from '../../src/client/local/backend.ts';
import { lastWeeks } from '../../src/domain/weeks.ts';
import { isOptionalExercise } from '../../src/domain/optional-exercise.ts';
import { isOptionalExercise as contentRule } from '../../src/content/lesson-audio.ts';
import { loadContent } from '../../src/content/index.ts';
import { MIN_STABILITY, newCard, review } from '../../src/domain/fsrs.ts';
import { statistics } from '../../src/server/services/stats.ts';
import { Client, startTestApp } from '../server-helpers.ts';

let app: Awaited<ReturnType<typeof startTestApp>>;
let c: Client;
let userId = '';

before(async () => {
  app = await startTestApp();
  c = new Client(app.base);
  const reg = await c.post('/api/auth/register', { username: 'wochen', password: 'geheim123', displayName: 'Wochen' });
  assert.equal(reg.status, 200, JSON.stringify(reg.data));
  userId = reg.data.user.id;
});
after(async () => {
  await app.close();
});

test('weeks: the label is the local Monday, in winter time (CET) and in summer time (CEST)', () => {
  assert.equal(new Date('2026-12-30T12:00:00Z').getTimezoneOffset(), -60, 'the test runs in Europe/Berlin');
  // Wednesday 30 December 2026 – its week starts on Monday 28 December (in UTC that moment is still Sunday 27, 23:00)
  const winter = lastWeeks(new Date('2026-12-30T12:00:00Z'), 8);
  assert.equal(winter.length, 8);
  assert.equal(winter[7]!.weekStart, '2026-12-28');
  assert.equal(winter[7]!.start, '2026-12-27T23:00:00.000Z');
  assert.equal(winter[6]!.weekStart, '2026-12-21');
  // Wednesday 1 April 2026: the clocks changed on Sunday 29 March – both Mondays start at local midnight
  const summer = lastWeeks(new Date('2026-04-01T10:00:00Z'), 3);
  assert.deepEqual(summer.map((w) => w.weekStart), ['2026-03-16', '2026-03-23', '2026-03-30']);
  assert.equal(summer[1]!.start, '2026-03-22T23:00:00.000Z');
  assert.equal(summer[1]!.end, '2026-03-29T22:00:00.000Z', 'the week of the change has 167 hours and still ends at midnight');
  assert.equal(summer[2]!.start, '2026-03-29T22:00:00.000Z');
  for (const w of [...winter, ...summer]) assert.equal(new Date(`${w.weekStart}T12:00:00`).getDay(), 1, `${w.weekStart} is a Monday`);
  // a Sunday evening belongs to the week that started six days before, a Monday at 00:30 to the new one
  assert.equal(lastWeeks(new Date('2026-12-27T22:30:00Z'), 1)[0]!.weekStart, '2026-12-21');
  assert.equal(lastWeeks(new Date('2026-12-27T23:30:00Z'), 1)[0]!.weekStart, '2026-12-28');
});

test('weeks: server and phone app show Mondays in the statistics', () => {
  const server = statistics(app.db, userId, new Date('2026-12-30T12:00:00Z'));
  assert.deepEqual(server.weeks.map((w) => w.weekStart).slice(-2), ['2026-12-21', '2026-12-28']);
  const be = new LocalBackend(emptyData());
  const phone = be.handle('GET', '/api/stats', undefined).data as { weeks: { weekStart: string }[] };
  assert.equal(phone.weeks.length, 8);
  for (const w of phone.weeks) assert.equal(new Date(`${w.weekStart}T12:00:00`).getDay(), 1, `${w.weekStart} is a Monday`);
});

test('phone app: opening the overview or the menu does not store the learning data anew', () => {
  const be = new LocalBackend(emptyData());
  const snapshot = JSON.stringify(be.data);
  for (const path of ['/api/dashboard', '/api/nav-counts', '/api/sessions/active']) {
    assert.equal(be.handle('GET', path, undefined).mutated, false, path);
  }
  assert.equal(JSON.stringify(be.data), snapshot, 'reading changed nothing');
  // an open session without a pending lesson evaluation is read only as well
  const s = be.handle('POST', '/api/sessions', { minutes: 5, mode: 'lesson', lessonId: 'a0-01' }).data as { id: string };
  const before = JSON.stringify(be.data);
  assert.equal(be.handle('GET', `/api/sessions/${s.id}`, undefined).mutated, false);
  assert.equal(be.handle('GET', '/api/sessions/active', undefined).mutated, false);
  assert.equal(JSON.stringify(be.data), before);
});

test('optional sound exercises: the rule in src/domain is the one of the content', () => {
  const ids = loadContent().exercises.map((e) => e.id);
  assert.ok(ids.some((id) => isOptionalExercise(id)), 'there are optional exercises');
  for (const id of ids) assert.equal(isOptionalExercise(id), contentRule(id), id);
});

test('FSRS: the stability has a lower limit – after 30 times „Nochmal“ the intervals grow again', () => {
  let card = review(newCard(new Date('2026-01-01T08:00:00Z')), 1, new Date('2026-01-01T08:00:00Z')).card;
  for (let day = 2; day <= 31; day++) {
    card = review(card, 1, new Date(Date.UTC(2026, 0, day, 8))).card;
    assert.ok(card.stability >= MIN_STABILITY, `day ${day}: ${card.stability}`);
    assert.ok(Number.isFinite(card.stability) && Number.isFinite(card.difficulty));
  }
  assert.equal(card.stability, MIN_STABILITY);
  const good = review(card, 3, new Date(Date.UTC(2026, 1, 1, 8))).card;
  assert.ok(good.stability > 0.1, `one „Gut“ lifts the card again: ${good.stability}`);
});

interface View {
  id: string;
  status: string;
  cursor: number;
  steps: { kind: string; status: string }[];
  current: { kind: string; index: number; card?: { cardId: string } } | null;
}

test('phone app: a word deleted while its card is in the open session is stepped over', () => {
  const be = new LocalBackend(emptyData());
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const call = (m: string, p: string, b?: unknown): any => be.handle(m, p, b).data;
  const word = call('POST', '/api/vocabulary', { lemma: 'isbre', pos: 'subst', gender: 'm', meaningDe: 'Gletscher', forms: ['en isbre', 'isbreen', 'isbreer', 'isbreene'] }).item;
  const s: View = call('POST', '/api/sessions', { minutes: 5, mode: 'reviews' });
  assert.equal(s.current?.kind, 'review');
  assert.ok(s.steps.every((st) => st.kind === 'review'));
  // the back of a later card of the session is not given out (as on the server)
  assert.ok(s.steps.length > 1, 'both directions of the word are planned');
  assert.throws(() => call('POST', `/api/sessions/${s.id}/steps/1/card-back`, {}), /nicht der aktuelle/);
  assert.equal(typeof call('POST', `/api/sessions/${s.id}/steps/0/card-back`, {}).answer, 'string');
  call('DELETE', `/api/vocabulary/${word.id}`);
  const read = be.handle('GET', `/api/sessions/${s.id}`, undefined);
  assert.equal(read.mutated, true, 'stepping over is stored');
  const v = read.data as View;
  assert.equal(v.status, 'completed', 'only cards of the deleted word were planned');
  assert.equal(v.current, null);
  assert.ok(v.steps.every((st) => st.status === 'skipped'));
  assert.equal(call('GET', '/api/dashboard').activeSession, null);
});

test('server: a word deleted while its card is in the open session is stepped over', async () => {
  const word = (await c.post('/api/vocabulary', { lemma: 'isbre', pos: 'subst', gender: 'm', meaningDe: 'Gletscher', forms: ['en isbre', 'isbreen', 'isbreer', 'isbreene'] })).data.item;
  const s: View = (await c.post('/api/sessions', { minutes: 5, mode: 'reviews' })).data;
  assert.equal(s.current?.kind, 'review');
  assert.ok(s.steps.length > 1);
  assert.equal((await c.post(`/api/sessions/${s.id}/steps/1/card-back`, {})).status, 409);
  assert.equal((await c.req('DELETE', `/api/vocabulary/${word.id}`)).status, 200);
  const r = await c.get(`/api/sessions/${s.id}`);
  assert.equal(r.status, 200, JSON.stringify(r.data));
  const v = r.data as View;
  assert.equal(v.status, 'completed');
  assert.ok(v.steps.every((st) => st.status === 'skipped'));
  assert.equal((await c.get('/api/dashboard')).data.activeSession, null);
});
