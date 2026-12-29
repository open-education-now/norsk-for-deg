/**
 * Integration tests over HTTP against an in-memory database:
 * auth, ownership checks, complete study session (AC-02), FSRS reviews (AC-03),
 * variants/correction (AC-04), error journal → planning (AC-06), export, without AI (AC-07).
 */
import '../../src/course/use-norwegian.ts';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { Client, correctAnswer, reqId, startTestApp, wrongAnswer } from '../server-helpers.ts';
import { getExercise } from '../../src/server/services/content.ts';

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

test('Auth: no access without sign-in; registration creates profile and settings', async () => {
  assert.equal((await c.get('/api/dashboard')).status, 401);
  const st = await c.get('/api/auth/status');
  assert.equal(st.data.hasUsers, false);
  const reg = await c.post('/api/auth/register', { username: 'maxim', password: 'geheim123', displayName: 'Maxim' });
  assert.equal(reg.status, 200, JSON.stringify(reg.data));
  userId = reg.data.user.id;
  const me = await c.get('/api/me');
  assert.equal(me.data.profile.displayName, 'Maxim');
  assert.equal(me.data.settings.aiMode, 'balanced');
  assert.equal(me.data.ai.configured, false);
});

test('CSRF: foreign origin is rejected', async () => {
  const r = await c.req('POST', '/api/sessions', { minutes: 15 }, { origin: 'http://evil.example', 'x-requested-with': '' });
  assert.equal(r.status, 403);
});

test('Dashboard on first use: empty states, no invented values (UX-03, AC-01)', async () => {
  const d = (await c.get('/api/dashboard')).data;
  assert.equal(d.isFirstUse, true);
  assert.equal(d.dueCards, 0);
  assert.equal(d.lessonsCompleted, 0);
  assert.equal(d.totalActiveMinutes, 0);
  assert.equal(d.accuracy30d, null);
  assert.equal(d.nextLesson.id, 'a0-01');
  assert.ok(d.areas.every((a: { score: number | null; label: string }) => a.score === null && a.label === 'unbekannt'));
});

test('Learning path: only the first lesson is free; a locked lesson cannot be started (DID-01)', async () => {
  const p = (await c.get('/api/path')).data;
  assert.equal(p.lessons[0].status, 'available');
  assert.equal(p.lessons[1].status, 'locked');
  const r = await c.post('/api/sessions', { minutes: 15, mode: 'lesson', lessonId: 'a0-03' });
  assert.equal(r.status, 403);
});

let sessionId = '';

test('AC-02: A0 user chooses 15 minutes, gets a valid plan and resumes at the same place after „reload“', async () => {
  const r = await c.post('/api/sessions', { minutes: 15, mode: 'mixed' });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  const s = r.data;
  sessionId = s.id;
  assert.equal(s.steps[0].kind, 'intro');
  assert.equal(s.steps.at(-1).kind, 'lesson_complete');
  assert.equal(s.current.kind, 'intro');
  assert.equal(s.current.lesson.id, 'a0-01');
  // introduction read → continue
  let v = (await c.post(`/api/sessions/${sessionId}/advance`, { from: 0, durationMs: 60_000 })).data;
  assert.equal(v.cursor, 1);
  // answer the first exercise (correctly)
  const ex1 = getExercise(app.db, userId, v.current.exercise.id);
  const ans = (await c.post(`/api/sessions/${sessionId}/steps/1/answer`, { requestId: reqId(), answer: correctAnswer(ex1, v.current.exercise), durationMs: 20_000 })).data;
  assert.equal(ans.current.attempt.result, 'correct');
  // solutions are not delivered before the answer
  assert.equal(JSON.stringify(v.current.exercise).includes('correctIndex'), false);
  // „Reload“: reload the active session → same position, stored answer visible
  const reload = (await c.get('/api/sessions/active')).data.session;
  assert.equal(reload.id, sessionId);
  assert.equal(reload.cursor, 1);
  assert.equal(reload.current.attempt.result, 'correct');
  assert.equal(reload.activeSeconds, 80);
  // a duplicate advance with the same from is idempotent
  await c.post(`/api/sessions/${sessionId}/advance`, { from: 1 });
  v = (await c.post(`/api/sessions/${sessionId}/advance`, { from: 1 })).data;
  assert.equal(v.cursor, 2);
});

test('Session: an open exercise cannot be skipped; pause/resume without loss', async () => {
  const r = await c.post(`/api/sessions/${sessionId}/advance`, { from: 2 });
  assert.equal(r.status, 409);
  const p = (await c.post(`/api/sessions/${sessionId}/pause`)).data;
  assert.equal(p.status, 'paused');
  assert.equal(p.cursor, 2);
  const q = (await c.post(`/api/sessions/${sessionId}/resume`)).data;
  assert.equal(q.status, 'active');
});

test('Wrong answer: hint + explanation, error journal entry; since 0.15.0 no duplicate exercise in the same session (AC-04)', async () => {
  let v = (await c.get(`/api/sessions/${sessionId}`)).data;
  const ex = getExercise(app.db, userId, v.current.exercise.id);
  const before = v.steps.length;
  v = (await c.post(`/api/sessions/${sessionId}/steps/${v.cursor}/answer`, { requestId: reqId(), answer: wrongAnswer(ex, v.current.exercise) })).data;
  assert.notEqual(v.current.attempt.result, 'correct');
  assert.ok(v.current.attempt.feedback.explanation.length > 0);
  assert.ok(v.current.attempt.feedback.correctAnswers.length > 0);
  assert.equal(v.steps.length, before, 'falsche Aufgabe wird nicht erneut angehängt – dafür gibt es „Wiederholen“');
  assert.ok(!v.steps.some((s: { block: string }) => s.block === 'retry'));
  const errors = (await c.get('/api/errors')).data;
  assert.equal(errors.length, 1);
  assert.equal(errors[0].source, 'exercise');
});

test('Complete a whole lesson → cards in both directions, next lesson free', async () => {
  let v = (await c.get(`/api/sessions/${sessionId}`)).data;
  let guard = 0;
  while (v.status !== 'completed' && guard++ < 40) {
    const cur = v.current;
    if (cur.kind === 'exercise' && !cur.result) {
      const ex = getExercise(app.db, userId, cur.exercise.id);
      v = (await c.post(`/api/sessions/${sessionId}/steps/${cur.index}/answer`, { requestId: reqId(), answer: correctAnswer(ex, cur.exercise) })).data;
      continue;
    }
    if (cur.kind === 'lesson_complete') {
      assert.equal(cur.evaluation.status, 'completed');
      assert.ok(cur.evaluation.newCards > 0);
    }
    v = (await c.post(`/api/sessions/${sessionId}/advance`, { from: cur.index })).data;
  }
  assert.equal(v.status, 'completed');
  const sum = (await c.get(`/api/sessions/${sessionId}/summary`)).data;
  assert.ok(sum.exercises.answered >= 8);
  assert.equal(sum.lessons[0].status, 'completed');
  const path = (await c.get('/api/path')).data;
  assert.equal(path.lessons[0].status, 'completed');
  assert.equal(path.lessons[1].status, 'available');
  const vocab = (await c.get('/api/vocabulary')).data;
  assert.equal(vocab.items.length, 15);
  assert.ok(vocab.items.every((i: { cards: unknown[] }) => i.cards.length === 2));
  // The wrongly answered exercise stays open → „Wiederholen“ practises only it, without introduction
  assert.equal((await c.get('/api/errors')).data.length, 1);
  const lesson = (await c.get('/api/lessons/a0-01')).data;
  const open = lesson.exerciseStatus.filter((e: { last: string | null }) => e.last !== 'correct' && e.last !== 'correct_with_typo');
  assert.equal(open.length, 1);
  let r = (await c.post('/api/sessions', { minutes: 5, mode: 'lesson', lessonId: 'a0-01', lessonScope: 'open', skipIntro: true })).data;
  const exSteps = r.steps.filter((s: { kind: string }) => s.kind === 'exercise');
  assert.equal(exSteps.length, 1, 'nur die offene Aufgabe');
  assert.ok(!r.steps.some((s: { kind: string }) => s.kind === 'intro'), 'ohne Einführung');
  assert.equal(r.current.exercise.id, open[0].id);
  const rex = getExercise(app.db, userId, r.current.exercise.id);
  r = (await c.post(`/api/sessions/${r.id}/steps/${r.cursor}/answer`, { requestId: reqId(), answer: correctAnswer(rex, r.current.exercise) })).data;
  await c.post(`/api/sessions/${r.id}/finish`, {});
  assert.equal((await c.get('/api/errors')).data.length, 0, 'durch „Wiederholen“ behoben');
  // „Von vorne beginnen“ (start over): all exercises, also without introduction
  const all = (await c.post('/api/sessions', { minutes: 30, mode: 'lesson', lessonId: 'a0-01', lessonScope: 'all', skipIntro: true })).data;
  assert.equal(all.steps.filter((s: { kind: string }) => s.kind === 'exercise').length, lesson.exerciseStatus.length);
  assert.ok(!all.steps.some((s: { kind: string }) => s.kind === 'intro'));
  await c.post(`/api/sessions/${all.id}/finish`, {});
  const d = (await c.get('/api/dashboard')).data;
  assert.equal(d.lessonsCompleted, 1);
  assert.equal(d.isFirstUse, false);
  assert.ok(d.newCardsAvailable > 0);
});

test('AC-03: review changes FSRS state and due date; a duplicate request creates no second review; directions separate', async () => {
  const s = (await c.post('/api/sessions', { minutes: 5, mode: 'reviews' })).data;
  const step = s.current;
  assert.equal(step.kind, 'review');
  const cardId = step.card.cardId;
  const before = app.db.get<{ state: string; due_at: string; reps: number; vocabulary_id: string; direction: string }>('SELECT * FROM cards WHERE id = ?', cardId)!;
  const back = (await c.post(`/api/sessions/${s.id}/steps/${step.index}/card-back`, { typed: 'falsch' })).data;
  assert.equal(back.intervals.length, 4);
  const rid = reqId();
  const r1 = await c.post(`/api/sessions/${s.id}/steps/${step.index}/review`, { requestId: rid, rating: 3 });
  assert.equal(r1.status, 200);
  const r2 = await c.post(`/api/sessions/${s.id}/steps/${step.index}/review`, { requestId: rid, rating: 3 });
  assert.equal(r2.status, 200);
  const n = app.db.get<{ n: number }>('SELECT COUNT(*) AS n FROM reviews WHERE card_id = ?', cardId)!.n;
  assert.equal(n, 1);
  const after_ = app.db.get<{ state: string; due_at: string; reps: number }>('SELECT * FROM cards WHERE id = ?', cardId)!;
  assert.equal(before.state, 'new');
  assert.equal(after_.state, 'review');
  assert.equal(after_.reps, 1);
  assert.ok(after_.due_at > before.due_at);
  const other = app.db.get<{ state: string; reps: number }>('SELECT * FROM cards WHERE vocabulary_id = ? AND direction != ? AND user_id = ?', before.vocabulary_id, before.direction, userId)!;
  assert.equal(other.reps, 0);
  await c.post(`/api/sessions/${s.id}/finish`);
});

test('„Again“: the card comes back at the end of the same session; the practice round creates no second review (0.14.0)', async () => {
  const s = (await c.post('/api/sessions', { minutes: 5, mode: 'reviews', replace: true })).data;
  assert.equal(s.current.kind, 'review');
  const cardId = s.current.card.cardId;
  const total = s.steps.length;
  let v = (await c.post(`/api/sessions/${s.id}/steps/${s.current.index}/review`, { requestId: reqId(), rating: 1 })).data;
  assert.equal(v.steps.length, total + 1);
  assert.equal(v.steps.at(-1).block, 'retry');
  const reviewsAfterFirst = app.db.get<{ n: number }>('SELECT COUNT(*) AS n FROM reviews WHERE card_id = ?', cardId)!.n;
  v = (await c.post(`/api/sessions/${s.id}/advance`, { from: v.cursor })).data;
  while (v.current && v.current.block !== 'retry') {
    v = (await c.post(`/api/sessions/${s.id}/steps/${v.current.index}/review`, { requestId: reqId(), rating: 3 })).data;
    v = (await c.post(`/api/sessions/${s.id}/advance`, { from: v.cursor })).data;
  }
  assert.equal(v.current.card.cardId, cardId);
  await c.post(`/api/sessions/${s.id}/steps/${v.current.index}/review`, { requestId: reqId(), rating: 3 });
  assert.equal(app.db.get<{ n: number }>('SELECT COUNT(*) AS n FROM reviews WHERE card_id = ?', cardId)!.n, reviewsAfterFirst);
  await c.post(`/api/sessions/${s.id}/finish`, {});
});

test('AC-04: user can correct a grading; mastery is recomputed', async () => {
  const s = (await c.post('/api/sessions', { minutes: 15, mode: 'lesson', lessonId: 'a0-02', replace: true })).data;
  let v = (await c.post(`/api/sessions/${s.id}/advance`, { from: 0 })).data;
  const ex = getExercise(app.db, userId, v.current.exercise.id);
  v = (await c.post(`/api/sessions/${s.id}/steps/${v.cursor}/answer`, { requestId: reqId(), answer: wrongAnswer(ex, v.current.exercise) })).data;
  const attemptId = v.current.attempt.id;
  const before = app.db.get<{ weighted_correct: number }>('SELECT weighted_correct FROM mastery WHERE user_id = ? AND skill_id = ?', userId, ex.skillId)!;
  const o = (await c.post(`/api/attempts/${attemptId}/override`, { correct: true })).data;
  assert.equal(o.attempt.result, 'correct');
  assert.equal(o.attempt.gradedBy, 'user');
  const after_ = app.db.get<{ weighted_correct: number }>('SELECT weighted_correct FROM mastery WHERE user_id = ? AND skill_id = ?', userId, ex.skillId)!;
  assert.ok(after_.weighted_correct > before.weighted_correct);
  const errors = (await c.get('/api/errors?status=dismissed')).data;
  assert.ok(errors.some((e: { attemptId: string }) => e.attemptId === attemptId));
  const view = (await c.get(`/api/sessions/${s.id}`)).data;
  assert.equal(view.steps[view.cursor].result, 'correct');
});

test('AC-06: open mistakes increase the share of matching exercises in the next plan', async () => {
  // provoke mistakes in category „pronoun“ via the grammar exercise g-pronomen.2
  const ex = getExercise(app.db, userId, 'g-pronomen.2');
  app.db.run(
    "INSERT INTO error_events (id, user_id, attempt_id, source, category, skill_id, original, correction, explanation, status, created_at, updated_at) VALUES ('e-test', ?, NULL, 'tutor', 'pronoun', NULL, 'de', 'dere', 'Test', 'open', ?, ?)",
    userId, new Date().toISOString(), new Date().toISOString(),
  );
  const { buildPlannerInput } = await import('../../src/server/services/plan-input.ts');
  const input = buildPlannerInput(app.db, userId, { minutes: 15, mode: 'mixed', maxNewCards: 10 });
  assert.ok((input.errorWeights.pronoun ?? 0) > 0);
  assert.ok(ex.errorCategory === 'pronoun');
  app.db.run("DELETE FROM error_events WHERE id = 'e-test'");
});

test('Dictionary: create own word, duplicate detection, note, CSV export (V-03)', async () => {
  const a = (await c.post('/api/vocabulary', { lemma: 'isbre', pos: 'subst', gender: 'm', meaningDe: 'Gletscher', forms: ['en isbre', 'isbreen', 'isbreer', 'isbreene'] })).data;
  assert.equal(a.status, 'created');
  const b = (await c.post('/api/vocabulary', { lemma: 'Isbre', pos: 'subst', gender: 'm', meaningDe: 'Gletscher' })).data;
  assert.equal(b.status, 'existing');
  const dup = (await c.post('/api/vocabulary', { lemma: 'hei', pos: 'interj', gender: null, meaningDe: 'Tschüss (Test)' })).data;
  assert.equal(dup.status, 'possible_duplicate');
  assert.equal((await c.req('PUT', `/api/vocabulary/${a.item.id}/note`, { note: 'Merke: Isbre = Gletscher' })).status, 200);
  const search = (await c.get('/api/vocabulary?q=gletscher')).data;
  assert.ok(search.items.some((i: { lemma: string; userNote: string }) => i.lemma === 'isbre' && i.userNote.includes('Merke')));
  const csv = await c.get('/api/vocabulary/export.csv');
  assert.ok(String(csv.data).includes('isbre'));
});

test('CSV import: new words created, existing ones only linked, faulty rows reported (V-03, 0.14.0)', async () => {
  // words that are not in the content (0.27.0: the basic dictionary contains „sykkel“/„sykle“ now)
  const csv = ['Norwegisch;Deutsch', 'en kajakk;Kajak', 'hei;hallo', ';ohne Wort', 'å padle;paddeln', ''].join('\n');
  const r = (await c.post('/api/vocabulary/import', { csv })).data;
  assert.equal(r.created, 2, JSON.stringify(r));
  assert.equal(r.existing, 1, '„hei – hallo“ gibt es schon in den Inhalten');
  assert.deepEqual(r.errors, [{ line: 4, reason: 'Wort oder Bedeutung fehlt.' }]);
  // A second import of the same file creates no duplicates
  const again = (await c.post('/api/vocabulary/import', { csv })).data;
  assert.equal(again.created, 0);
  assert.equal(again.existing, 3);
  const stor = (await c.get('/api/vocabulary?scope=all&q=stor')).data.items.find((i: { lemma: string }) => i.lemma === 'stor');
  assert.deepEqual(stor.antonyms, ['liten'], 'Gegenteile kommen aus der Datenbank (Migration 9)');
  const mine = (await c.get('/api/vocabulary?scope=mine&q=kajakk')).data.items;
  assert.ok(mine.some((i: { lemma: string; pos: string; gender: string }) => i.lemma === 'kajakk' && i.pos === 'subst' && i.gender === 'm'));
});

test('Ownership check: a second user sees no foreign data (AC-07)', async () => {
  const other = new Client(app.base);
  await other.post('/api/auth/register', { username: 'anna', password: 'passwort99', displayName: 'Anna' });
  assert.equal((await other.get(`/api/sessions/${sessionId}`)).status, 404);
  const vocab = (await other.get('/api/vocabulary')).data;
  assert.equal(vocab.items.length, 0);
  const all = (await other.get('/api/vocabulary?scope=all&q=isbre')).data;
  assert.equal(all.items.length, 0, 'eigene Wörter anderer Nutzer sind unsichtbar');
  const anyAttempt = app.db.get<{ id: string }>('SELECT id FROM attempts WHERE user_id = ? LIMIT 1', userId)!;
  assert.equal((await other.post(`/api/attempts/${anyAttempt.id}/override`, { correct: true })).status, 404);
  const exp = (await other.get('/api/export')).data;
  assert.equal(exp.attempts.length, 0);
});

test('AC-07: without an API key AI functions return a configuration hint; core learning stays possible', async () => {
  const conv = (await c.post('/api/tutor/conversations', {})).data;
  const r = await c.post(`/api/tutor/conversations/${conv.id}/messages`, { text: 'Hei!' });
  assert.equal(r.status, 503);
  assert.match(r.data.error, /nicht konfiguriert/);
  assert.equal((await c.get('/api/dashboard')).status, 200);
  const st = (await c.get('/api/ai/status')).data;
  assert.equal(st.configured, false);
});

test('Export contains actual learning data; deletion requires confirmation (DATA-03, AC-06)', async () => {
  const exp = (await c.get('/api/export')).data;
  assert.equal(exp.format, 'norsk-sprakcoach-export');
  assert.ok(exp.attempts.length > 5);
  assert.ok(exp.reviews.length >= 1);
  assert.ok(exp.cards.length >= 30);
  assert.ok(!JSON.stringify(exp).includes('password_hash'));
  assert.equal((await c.post('/api/account/delete', { scope: 'learning', confirm: 'ja' })).status, 400);
  assert.equal((await c.post('/api/account/delete', { scope: 'learning', confirm: 'LÖSCHEN' })).status, 200);
  // the word of every interface language counts, upper or lower case (no Ö on an English or Norwegian keyboard)
  for (const word of ['DELETE', 'slett', ' Löschen ']) assert.equal((await c.post('/api/account/delete', { scope: 'learning', confirm: word })).status, 200, word);
  assert.equal((await c.post('/api/account/delete', { scope: 'learning', confirm: 'LOSCHEN' })).status, 400);
  const d = (await c.get('/api/dashboard')).data;
  assert.equal(d.lessonsCompleted, 0);
  assert.equal((await c.get('/api/me')).status, 200);
});

test('Menu counters: due cards and open mistakes (0.12.0)', async () => {
  const r = await c.get('/api/nav-counts');
  assert.equal(r.status, 200);
  assert.equal(typeof r.data.dueCards, 'number');
  assert.equal(typeof r.data.openErrors, 'number');
  const open = (await c.get('/api/errors?status=open')).data.length;
  assert.equal(r.data.openErrors, open);
  assert.equal((await new Client(app.base).get('/api/nav-counts')).status, 401);
});

test('„Practise mistakes“ plans no new lesson (0.15.0)', async () => {
  const { buildPlannerInput } = await import('../../src/server/services/plan-input.ts');
  const normal = buildPlannerInput(app.db, userId, { minutes: 10, mode: 'mixed', maxNewCards: 10 });
  const focused = buildPlannerInput(app.db, userId, { minutes: 10, mode: 'mixed', maxNewCards: 10, focusCategories: ['vocabulary'] });
  assert.ok(normal.nextLesson, 'ohne Fokus gibt es eine nächste Lektion');
  assert.equal(focused.nextLesson, null, 'mit Fokus keine neue Lektion');
});

test('0.27.0: server – „Kann ich gerade nicht anhören“ and turning a flashcard over', async () => {
  const { loadContent } = await import('../../src/content/index.ts');
  const { needsListening } = await import('../../src/domain/no-audio.ts');
  const now = new Date().toISOString();
  app.db.run(`INSERT OR REPLACE INTO lesson_progress (user_id, lesson_id, status, accuracy, completed_at, updated_at, placed) VALUES (?, 'a0-01', 'completed', 1, ?, ?, 0)`, userId, now, now);
  const listening = loadContent().exercises.find((e) => e.practiceId && needsListening(e))!;
  let v = (await c.post('/api/sessions', { minutes: 10, mode: 'practice', practiceId: listening.practiceId, replace: true })).data;
  if (v.current.kind !== 'exercise') v = (await c.post(`/api/sessions/${v.id}/advance`, { from: v.cursor })).data;
  const before = v.current.exercise.id;
  v = (await c.post(`/api/sessions/${v.id}/steps/${v.cursor}/swap`, { noAudio: true })).data;
  const after = v.current.exercise?.id;
  assert.ok(after && after !== before, JSON.stringify(v.current));
  assert.ok(!needsListening(getExercise(app.db, userId, after)), 'replacement needs no sound');
  assert.equal(v.current.result ?? null, null);
  // flashcard exercise of lesson a0-01: back side on request
  let s = (await c.post('/api/sessions', { minutes: 30, mode: 'lesson', lessonId: 'a0-01', lessonScope: 'all', skipIntro: true, replace: true })).data;
  let guard = 0;
  while (s.current?.exercise?.type !== 'flashcard' && guard++ < 40) {
    const cur = s.current;
    if (cur.kind === 'exercise' && !cur.result) s = (await c.post(`/api/sessions/${s.id}/steps/${cur.index}/answer`, { requestId: reqId(), answer: correctAnswer(getExercise(app.db, userId, cur.exercise.id), cur.exercise) })).data;
    else s = (await c.post(`/api/sessions/${s.id}/advance`, { from: cur.index })).data;
  }
  const back = (await c.post(`/api/sessions/${s.id}/steps/${s.cursor}/card-back`, {})).data.back;
  assert.equal(back, (getExercise(app.db, userId, s.current.exercise.id).payload as { back: string }).back);
});
