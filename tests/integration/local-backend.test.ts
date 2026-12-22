/**
 * Tests of the browser backend of the HTML version (runs in Node here, without IndexedDB):
 * the same flows as the server API – session, lesson completion, FSRS, correction, backup.
 */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, LocalBackend, validateBackup } from '../../src/client/local/backend.ts';
import { loadContent } from '../../src/content/index.ts';
import { correctAnswer, wrongAnswer } from '../helpers.ts';
import { needsListening } from '../../src/domain/no-audio.ts';

const ex = new Map(loadContent().exercises.map((e) => [e.id, e]));
const be = new LocalBackend(emptyData());
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const call = (m: string, p: string, b?: unknown): any => be.handle(m, p, b).data;
let n = 0;
const rid = (): string => `local-req-${++n}-xyz`;

test('HTML version: first start without invented data, only the first lesson free', () => {
  const d = call('GET', '/api/dashboard');
  assert.equal(d.isFirstUse, true);
  assert.equal(d.dueCards, 0);
  assert.equal(d.accuracy30d, null);
  assert.deepEqual(call('GET', '/api/nav-counts'), { dueCards: 0, openErrors: 0, lessonsDone: 0 });
  assert.equal(call('GET', '/api/me').ai.configured, false);
  const path = call('GET', '/api/path');
  assert.equal(path.lessons[0].status, 'available');
  assert.equal(path.lessons[1].status, 'locked');
  assert.throws(() => call('POST', '/api/sessions', { minutes: 15, mode: 'lesson', lessonId: 'a0-03' }), /freigeschaltet/);
});

test('HTML version: complete 15-minute session incl. mistakes, lesson completion and „Wiederholen“ (0.15.0)', () => {
  let v = call('POST', '/api/sessions', { minutes: 15, mode: 'mixed' });
  assert.equal(v.current.kind, 'intro');
  v = call('POST', `/api/sessions/${v.id}/advance`, { from: 0, durationMs: 30_000 });
  let wrongDone = false;
  let guard = 0;
  while (v.status !== 'completed' && guard++ < 50) {
    const cur = v.current;
    if (cur.kind === 'exercise' && !cur.result) {
      const e = ex.get(cur.exercise.id)!;
      const answer = !wrongDone ? wrongAnswer(e, cur.exercise) : correctAnswer(e, cur.exercise);
      wrongDone = true;
      v = call('POST', `/api/sessions/${v.id}/steps/${cur.index}/answer`, { requestId: rid(), answer, durationMs: 10_000 });
      continue;
    }
    if (cur.kind === 'lesson_complete') assert.equal(cur.evaluation.status, 'completed');
    v = call('POST', `/api/sessions/${v.id}/advance`, { from: cur.index });
  }
  assert.equal(v.status, 'completed');
  assert.ok(!v.steps.some((s: { block: string }) => s.block === 'retry'), 'keine doppelte Aufgabe in derselben Sitzung');
  const sum = call('GET', `/api/sessions/${v.id}/summary`);
  assert.ok(sum.exercises.answered >= 9);
  assert.ok(sum.lessons[0].nextGrammar?.length >= 0);
  assert.equal(call('GET', '/api/path').lessons[1].status, 'available');
  assert.equal(call('GET', '/api/vocabulary').items.length, 15);
  assert.equal(call('GET', '/api/errors').length, 1, 'falsche Aufgabe bleibt offen');
  // „Wiederholen“ (repeat): only the open exercise, without introduction
  let r = call('POST', '/api/sessions', { minutes: 5, mode: 'lesson', lessonId: 'a0-01', lessonScope: 'open', skipIntro: true });
  assert.equal(r.steps.filter((s: { kind: string }) => s.kind === 'exercise').length, 1);
  assert.ok(!r.steps.some((s: { kind: string }) => s.kind === 'intro'));
  r = call('POST', `/api/sessions/${r.id}/steps/${r.cursor}/answer`, { requestId: rid(), answer: correctAnswer(ex.get(r.current.exercise.id)!, r.current.exercise) });
  call('POST', `/api/sessions/${r.id}/finish`, {});
  assert.equal(call('GET', '/api/errors').length, 0, 'durch „Wiederholen“ behoben');
  assert.equal(call('GET', '/api/errors?status=all').length, 1);
  // 1.8.0 week review: the lesson just finished is the lesson of the week
  const week = call('GET', '/api/stats').weekReview;
  assert.equal(week.days.length, 7);
  assert.ok(week.answers >= 10);
  assert.ok(week.correct < week.answers, 'die falsche Antwort zählt nicht als richtig');
  assert.equal(week.lessonsCompleted, 1);
  assert.equal(week.topLesson?.id, 'a0-01');
  assert.equal(week.newWords, 0, 'neue Wörter zählen erst mit der ersten Wiederholung');
});

test('HTML version: reviews idempotent and separated by direction (AC-03)', () => {
  const s = call('POST', '/api/sessions', { minutes: 5, mode: 'reviews' });
  const cardId = s.current.card.cardId;
  const r = rid();
  call('POST', `/api/sessions/${s.id}/steps/${s.current.index}/review`, { requestId: r, rating: 3 });
  call('POST', `/api/sessions/${s.id}/steps/${s.current.index}/review`, { requestId: r, rating: 3 });
  assert.equal(be.data.reviews.filter((x) => x.cardId === cardId).length, 1);
  const card = be.data.cards.find((c) => c.id === cardId)!;
  assert.equal(card.state, 'review');
  const other = be.data.cards.find((c) => c.vocabularyId === card.vocabularyId && c.direction !== card.direction)!;
  assert.equal(other.reps, 0);
  call('POST', `/api/sessions/${s.id}/finish`);
  assert.equal(call('GET', '/api/stats').weekReview.newWords, 1, '1.8.0: ein wiederholtes Wort zählt einmal');
});

test('HTML version: correcting a grading and planning with error weight', () => {
  const s = call('POST', '/api/sessions', { minutes: 15, mode: 'lesson', lessonId: 'a0-02', replace: true });
  let v = call('POST', `/api/sessions/${s.id}/advance`, { from: 0 });
  const e = ex.get(v.current.exercise.id)!;
  v = call('POST', `/api/sessions/${s.id}/steps/${v.cursor}/answer`, { requestId: rid(), answer: wrongAnswer(e, v.current.exercise) });
  const o = call('POST', `/api/attempts/${v.current.attempt.id}/override`, { correct: true });
  assert.equal(o.attempt.result, 'correct');
  assert.equal(call('GET', `/api/sessions/${s.id}`).steps[v.cursor].result, 'correct');
  assert.throws(() => call('POST', '/api/tutor/conversations/x/messages', { text: 'Hei' }), /KI-Funktion gibt es hier nicht/);
});

test('HTML version: backup export contains real data and can be restored', () => {
  const backup = JSON.parse(JSON.stringify(call('GET', '/api/export')));
  assert.equal(backup.format, 'norsk-local-backup');
  assert.ok(backup.attempts.length > 5);
  call('POST', '/api/account/delete', { scope: 'learning', confirm: 'LÖSCHEN' });
  assert.equal(call('GET', '/api/dashboard').lessonsCompleted, 0);
  be.data = validateBackup(backup);
  assert.equal(call('GET', '/api/dashboard').lessonsCompleted, 1);
  assert.throws(() => validateBackup({ format: 'anders' }), /keine Sicherungsdatei/);
  const csv = call('GET', '/api/vocabulary/export.csv');
  assert.match(csv, /lemma;wortart/);
});

test('HTML version: listening/speaking as practice set, word look-up, own texts (without AI)', () => {
  const fresh = new LocalBackend(emptyData());
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const f = (m: string, p: string, b?: unknown): any => fresh.handle(m, p, b).data;
  assert.equal(f('GET', '/api/listening').items.length, 13);
  assert.ok(f('GET', '/api/speaking').sets.length >= 8);
  const s = f('POST', '/api/sessions', { minutes: 10, mode: 'practice', practiceId: 'h-a0-01' });
  assert.equal(s.steps.length, 3);
  for (let i = 0; i < s.steps.length; i++) {
    const cur = f('GET', `/api/sessions/${s.id}`).current;
    const e = ex.get(cur.exercise.id)!;
    f('POST', `/api/sessions/${s.id}/steps/${i}/answer`, { requestId: rid(), answer: correctAnswer(e, cur.exercise), durationMs: 500 });
    f('POST', `/api/sessions/${s.id}/advance`, { from: i, durationMs: 500 });
  }
  assert.equal(f('GET', '/api/listening').items.find((x: { id: string }) => x.id === 'h-a0-01').stats.correct, 3);
  assert.equal(f('GET', '/api/reading/lookup?w=leiligheten').matches[0].lemma, 'leilighet');
  const t = f('POST', '/api/reading/texts', { title: 'Test', body: 'Jeg bor i Oslo.' });
  assert.equal(f('GET', '/api/reading').ownTexts.length, 1);
  assert.throws(() => f('POST', `/api/reading/texts/${t.id}/analyze`, {}), /KI-Funktion gibt es hier nicht/);
  f('DELETE', `/api/reading/texts/${t.id}`);
  assert.equal(f('GET', '/api/reading').ownTexts.length, 0);
});

test('HTML version: welcome, daily goal and placement test as on the server', () => {
  const fresh = new LocalBackend(emptyData());
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const c = (m: string, p: string, b?: unknown): any => fresh.handle(m, p, b).data;
  assert.equal(c('GET', '/api/me').profile.onboarded, false);
  c('POST', '/api/onboarding', { displayName: 'Kari', targetLevel: 'B1', goal: 'Reisen', profession: '', interests: ['Sport'], dailyGoalMinutes: 20 });
  const me = c('GET', '/api/me');
  assert.equal(me.profile.onboarded, true);
  assert.equal(me.settings.dailyGoalMinutes, 20);
  const d = c('GET', '/api/dashboard').daily;
  assert.equal(d.goalMinutes, 20);
  assert.equal(d.streak, 0);

  let t = c('POST', '/api/placement');
  assert.equal(t.level, 'A0');
  while (!t.done) {
    const e = ex.get(t.current.id)!;
    const right = t.level === 'A0'; // only A0 correct
    t = c('POST', `/api/placement/${t.id}/answer`, { exerciseId: e.id, answer: right ? correctAnswer(e, t.current) : wrongAnswer(e, t.current) });
  }
  assert.equal(t.resultLevel, 'A0');
  assert.equal(c('POST', `/api/placement/${t.id}/apply`).unlocked, 5);
  const path = c('GET', '/api/path');
  assert.equal(path.lessons.find((l: { id: string }) => l.id === 'a0-05').placed, true);
  assert.equal(path.lessons.find((l: { id: string }) => l.id === 'a1-01').status, 'available');
  assert.equal(c('GET', '/api/dashboard').lessonsPlaced, 5);
  assert.equal(c('POST', '/api/placement/undo').removed, 5);
  assert.equal(c('GET', '/api/path').lessons[1].status, 'locked');
});

test('HTML version: display name instead of placeholder in exercises; examples have a fixed name so that they can be recorded (0.13.0, 0.29.0)', () => {
  const fresh = new LocalBackend(emptyData());
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const c = (m: string, p: string, b?: unknown): any => fresh.handle(m, p, b).data;
  const source = (): string => {
    const v = c('POST', '/api/sessions', { minutes: 30, mode: 'lesson', lessonId: 'a0-01', lessonScope: 'all', skipIntro: true, replace: true });
    for (let i = 0; i < v.steps.length; i++) {
      const s = c('GET', `/api/sessions/${v.id}`).current;
      if (String(s.exercise?.view?.source ?? '').startsWith('Ich heiße')) return s.exercise.view.source;
      c('POST', `/api/sessions/${v.id}/steps/${s.index}/reveal`, { requestId: rid() });
      c('POST', `/api/sessions/${v.id}/advance`, { from: s.index });
    }
    return '';
  };
  // the default name „Du“ does not count as a name
  assert.equal(source(), 'Ich heiße Maxim.');
  c('POST', '/api/onboarding', { displayName: 'Ingrid', targetLevel: 'B1', goal: 'Reisen', profession: '', interests: [], dailyGoalMinutes: 10 });
  const lesson = JSON.stringify(c('GET', '/api/lessons/a0-01').examples);
  assert.ok(lesson.includes('Jeg heter Silje'));
  assert.equal(source(), 'Ich heiße Ingrid.');
  const hei = c('GET', '/api/vocabulary?scope=all&q=hei').items.find((i: { id: string }) => i.id === 'v.hei.interj');
  assert.equal(hei.examples[0].no, 'Hei! Jeg heter Silje.');
});

test('HTML version: competence check after a few days, passed → „gefestigt“ (DID-05)', () => {
  const lb = new LocalBackend(emptyData());
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const c = (m: string, p: string, b?: unknown): any => lb.handle(m, p, b).data;
  const past = new Date(Date.now() - 4 * 86_400_000).toISOString();
  lb.data.lessonProgress['a0-01'] = { status: 'completed', accuracy: 0.9, completedAt: past, updatedAt: past, checkDueAt: new Date(Date.now() - 86_400_000).toISOString() };
  assert.equal(c('GET', '/api/path').lessons[0].checkDue, true);
  let v = c('POST', '/api/sessions', { minutes: 15, mode: 'mixed' });
  assert.ok(v.steps.some((s: { block: string }) => s.block === 'check'));
  let guard = 0;
  while (v.status !== 'completed' && guard++ < 60) {
    const cur = v.current;
    if (cur.kind === 'exercise' && !cur.result) {
      v = c('POST', `/api/sessions/${v.id}/steps/${cur.index}/answer`, { requestId: rid(), answer: correctAnswer(ex.get(cur.exercise.id)!, cur.exercise), durationMs: 5000 });
      continue;
    }
    v = c('POST', `/api/sessions/${v.id}/advance`, { from: cur.index });
  }
  const sum = c('GET', `/api/sessions/${v.id}/summary`);
  assert.ok(sum.nextSteps.some((x: string) => /bestanden – die Lektion sitzt/.test(x)), JSON.stringify(sum.nextSteps));
  const p = c('GET', '/api/path').lessons[0];
  assert.equal(p.solid, true);
  assert.equal(p.checkDue, false);
});

test('HTML version: „Again“ card comes back in the same session, without a second review (0.14.0)', () => {
  // uses the backend of the previous tests (cards from the completed first lesson)
  const s = call('POST', '/api/sessions', { minutes: 5, mode: 'reviews', replace: true });
  assert.equal(s.current.kind, 'review');
  const total = s.steps.length;
  let v = call('POST', `/api/sessions/${s.id}/steps/${s.current.index}/review`, { requestId: rid(), rating: 1 });
  assert.equal(v.steps.length, total + 1);
  assert.equal(v.steps.at(-1).block, 'retry');
  v = call('POST', `/api/sessions/${s.id}/advance`, { from: v.cursor });
  while (v.current && v.current.block !== 'retry') {
    v = call('POST', `/api/sessions/${s.id}/steps/${v.current.index}/review`, { requestId: rid(), rating: 3 });
    v = call('POST', `/api/sessions/${s.id}/advance`, { from: v.cursor });
  }
  assert.equal(v.current.block, 'retry');
  assert.equal(v.current.card.cardId, s.current.card.cardId);
  const before = be.data.reviews.length;
  v = call('POST', `/api/sessions/${s.id}/steps/${v.current.index}/review`, { requestId: rid(), rating: 3 });
  assert.equal(be.data.reviews.length, before, 'Übungsrunde ändert den Wiederholungsplan nicht');
  assert.equal(v.steps.length, total + 1, 'keine weitere Runde');
});

test('HTML version: reading questions include the reading text of the lesson (0.15.0)', () => {
  const lb = new LocalBackend(emptyData());
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const c = (m: string, p: string, b?: unknown): any => lb.handle(m, p, b).data;
  let v = c('POST', '/api/sessions', { minutes: 30, mode: 'lesson', lessonId: 'a0-01', lessonScope: 'all', skipIntro: true });
  assert.notEqual(v.current.kind, 'intro', 'Einführung übersprungen');
  let found = false;
  for (let guard = 0; guard < 40 && v.current; guard++) {
    if (v.current.kind === 'exercise' && /^Lies/.test(String(v.current.exercise.view.question ?? ''))) {
      assert.equal(v.current.reading.title, 'God morgen!');
      found = true;
      break;
    }
    if (v.current.kind === 'exercise') assert.equal(v.current.reading ?? null, null, 'andere Aufgaben ohne Lesetext');
    v = c('POST', `/api/sessions/${v.id}/steps/${v.cursor}/swap`, {});
    v = c('POST', `/api/sessions/${v.id}/advance`, { from: v.cursor });
  }
  assert.ok(found, 'Lesefrage gefunden');
});

test('HTML version (0.17.0): app tour once for new data, not for older data that already did the welcome flow', () => {
  const fresh = new LocalBackend(emptyData());
  const me = (b: LocalBackend) => b.handle('GET', '/api/me', undefined).data as { profile: { tourDone: boolean; onboarded: boolean } };
  assert.equal(me(fresh).profile.tourDone, false);
  fresh.handle('POST', '/api/onboarding', { skip: true });
  fresh.handle('PUT', '/api/profile', { displayName: 'Kari', targetLevel: 'B1', goal: '', profession: '', interests: [] });
  assert.equal(me(fresh).profile.tourDone, false, 'saving the profile keeps the tour state');
  fresh.handle('POST', '/api/tour', { done: true });
  assert.equal(me(fresh).profile.tourDone, true);
  fresh.handle('POST', '/api/tour', { done: false });
  assert.equal(me(fresh).profile.tourDone, false);
  // older data (before 0.17.0): no tour field, welcome flow done → no tour
  const old = emptyData();
  delete (old.profile as { tourDoneAt?: unknown }).tourDoneAt;
  old.profile.onboardedAt = '2026-12-01T10:00:00Z';
  assert.equal(me(new LocalBackend(old)).profile.tourDone, true);
});

test('0.25.0: „Fehler üben“ – the exercise answered wrongly comes back in its own block (HTML version / phone app)', () => {
  const b = new LocalBackend(emptyData());
  const c = (m: string, p: string, body?: unknown): any => b.handle(m, p, body).data;
  let v = c('POST', '/api/sessions', { minutes: 15, mode: 'lesson', lessonId: 'a0-01', replace: true });
  v = c('POST', `/api/sessions/${v.id}/advance`, { from: 0 });
  const e = ex.get(v.current.exercise.id)!;
  c('POST', `/api/sessions/${v.id}/steps/${v.cursor}/answer`, { requestId: rid(), answer: wrongAnswer(e, v.current.exercise) });
  const m = c('POST', '/api/sessions', { minutes: 10, mode: 'mistakes', replace: true });
  const steps = c('GET', `/api/sessions/${m.id}`).steps;
  assert.equal(steps.length, 1, JSON.stringify(steps.map((s: any) => s.kind)));
  assert.equal(steps[0].block, 'mistake');
});

// ── 0.27.0 ──
const now = new Date().toISOString();
const completed = { status: 'completed' as const, accuracy: 1, completedAt: now, updatedAt: now };

test('0.27.0: „Kann ich gerade nicht anhören“ replaces a listening exercise with one without sound (not counted)', () => {
  const data = emptyData();
  data.lessonProgress['a0-01'] = completed;
  const b = new LocalBackend(data);
  const c = (m: string, p: string, body?: unknown): any => b.handle(m, p, body).data;
  const listening = loadContent().exercises.find((e) => e.practiceId && needsListening(e))!;
  let v = c('POST', '/api/sessions', { minutes: 10, mode: 'practice', practiceId: listening.practiceId, replace: true });
  if (v.current.kind !== 'exercise') v = c('POST', `/api/sessions/${v.id}/advance`, { from: v.cursor });
  const before = v.current.exercise.id;
  assert.ok(needsListening(ex.get(before)!), 'starts with a listening exercise');
  v = c('POST', `/api/sessions/${v.id}/steps/${v.cursor}/swap`, { noAudio: true });
  const after = v.current.exercise?.id;
  assert.ok(after && after !== before, 'another exercise takes its place');
  assert.ok(!needsListening(ex.get(after)!), 'the replacement needs no sound');
  assert.equal(v.current.result ?? null, null, 'nothing counted or skipped');
  // a beginner without a completed lesson gets an exercise of the current lesson
  const fresh = new LocalBackend(emptyData());
  const f = (m: string, p: string, body?: unknown): any => fresh.handle(m, p, body).data;
  let w = f('POST', '/api/sessions', { minutes: 10, mode: 'practice', practiceId: listening.practiceId, replace: true });
  if (w.current.kind !== 'exercise') w = f('POST', `/api/sessions/${w.id}/advance`, { from: w.cursor });
  w = f('POST', `/api/sessions/${w.id}/steps/${w.cursor}/swap`, { noAudio: true });
  assert.equal(ex.get(w.current.exercise.id)?.lessonId, 'a0-01', JSON.stringify(w.current.result));
});

test('0.27.0: flashcard exercise – the back side only comes when the card is turned over', () => {
  const b = new LocalBackend(emptyData());
  const c = (m: string, p: string, body?: unknown): any => b.handle(m, p, body).data;
  let v = c('POST', '/api/sessions', { minutes: 30, mode: 'lesson', lessonId: 'a0-01', lessonScope: 'all', skipIntro: true, replace: true });
  let guard = 0;
  while (v.current?.exercise?.type !== 'flashcard' && guard++ < 40) {
    const cur = v.current;
    if (cur.kind === 'exercise' && !cur.result) v = c('POST', `/api/sessions/${v.id}/steps/${cur.index}/answer`, { requestId: rid(), answer: correctAnswer(ex.get(cur.exercise.id)!, cur.exercise) });
    else v = c('POST', `/api/sessions/${v.id}/advance`, { from: cur.index });
  }
  const card = ex.get(v.current.exercise.id)!;
  assert.equal(JSON.stringify(v.current.exercise.view).includes((card.payload as { back: string }).back), false, 'back side not in the view (rule 6)');
  const r = c('POST', `/api/sessions/${v.id}/steps/${v.cursor}/card-back`, {});
  assert.equal(r.back, (card.payload as { back: string }).back);
});

test('0.27.0: „Wiederholen“ with nothing due practises the next cards (practice round, schedule unchanged)', () => {
  const data = emptyData();
  const b = new LocalBackend(data);
  const c = (m: string, p: string, body?: unknown): any => b.handle(m, p, body).data;
  // no cards at all → clear message
  assert.throws(() => c('POST', '/api/sessions', { minutes: 10, mode: 'reviews' }), /noch keine Karten/);
  // cards exist, but none is due
  c('POST', '/api/vocabulary', { lemma: 'kajakk', pos: 'subst', gender: 'm', meaningDe: 'Kajak', forms: [] });
  const later = new Date(Date.now() + 5 * 86_400_000).toISOString();
  for (const card of data.cards) Object.assign(card, { state: 'review', due: later });
  const v = c('POST', '/api/sessions', { minutes: 10, mode: 'reviews', replace: true });
  const steps = c('GET', `/api/sessions/${v.id}`).steps;
  assert.ok(steps.length > 0 && steps.every((s: { block: string }) => s.block === 'retry'), JSON.stringify(steps));
  assert.match(v.reasons.join(' '), /nichts fällig/);
});

test('0.27.0: „Heute lernen“ repeats mistakes only from completed lessons – „Fehler üben“ takes all', () => {
  const b = new LocalBackend(emptyData());
  const c = (m: string, p: string, body?: unknown): any => b.handle(m, p, body).data;
  let v = c('POST', '/api/sessions', { minutes: 15, mode: 'lesson', lessonId: 'a0-01', replace: true });
  v = c('POST', `/api/sessions/${v.id}/advance`, { from: 0 });
  const e = ex.get(v.current.exercise.id)!;
  c('POST', `/api/sessions/${v.id}/steps/${v.cursor}/answer`, { requestId: rid(), answer: wrongAnswer(e, v.current.exercise) });
  const mixed = c('POST', '/api/sessions', { minutes: 30, mode: 'mixed', replace: true });
  assert.ok(!c('GET', `/api/sessions/${mixed.id}`).steps.some((s: { block: string }) => s.block === 'mistake'), 'lesson a0-01 is still open');
  const m = c('POST', '/api/sessions', { minutes: 10, mode: 'mistakes', replace: true });
  assert.equal(c('GET', `/api/sessions/${m.id}`).steps[0].block, 'mistake');
});
