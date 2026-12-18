/**
 * Competence check with delayed review (DID-05, 0.13.0):
 * due a few days after completing the lesson, scheduled into mixed sessions, passed → „gefestigt“ (consolidated).
 */
import '../../src/course/use-norwegian.ts';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { Client, correctAnswer, reqId, startTestApp, wrongAnswer } from '../server-helpers.ts';
import { loadContent } from '../../src/content/index.ts';
import { CHECK_SIZE, checkOutcome, pickCheckExercises } from '../../src/domain/check.ts';

const exById = new Map([...loadContent().lessons.flatMap((l) => l.exercises), ...loadContent().exercises].map((e) => [e.id, e]));
let app: Awaited<ReturnType<typeof startTestApp>>;
let c: Client;
let uid = '';

before(async () => {
  app = await startTestApp();
  c = new Client(app.base);
  await c.post('/api/auth/register', { username: 'check', password: 'geheim123', displayName: 'Silje' });
  uid = app.db.get<{ id: string }>("SELECT id FROM users WHERE username = 'check'")!.id;
});
after(async () => {
  await app.close();
});

test('Rules: only automatically gradable exercises, at most four; passed from 75 %', () => {
  const ids = pickCheckExercises(
    [
      { id: 'a', type: 'multiple_choice' },
      { id: 'b', type: 'flashcard' },
      { id: 'c', type: 'cloze' },
      { id: 'd', type: 'speak' },
      { id: 'e', type: 'word_order' },
      { id: 'f', type: 'translation' },
      { id: 'g', type: 'error_detection' },
    ],
    'seed',
  );
  assert.equal(ids.length, CHECK_SIZE);
  assert.ok(!ids.includes('b') && !ids.includes('d'));
  const ok = { status: 'answered', result: 'correct' };
  const bad = { status: 'answered', result: 'incorrect' };
  assert.equal(checkOutcome([ok, ok, ok, bad])!.passed, true);
  assert.equal(checkOutcome([ok, ok, bad, bad])!.passed, false);
  assert.equal(checkOutcome([ok, undefined]), null, 'noch nicht fertig');
  assert.equal(checkOutcome([ok, ok, ok, { status: 'skipped' }])!.passed, true, 'übersprungene zählen nicht');
});

async function runCheck(answer: 'right' | 'wrong'): Promise<{ checked: string[]; summary: { nextSteps: string[] } }> {
  const s = (await c.post('/api/sessions', { minutes: 15, mode: 'mixed', replace: true })).data;
  const checkIdx = s.steps.flatMap((x: { block: string }, i: number) => (x.block === 'check' ? [i] : []));
  assert.ok(checkIdx.length > 0, 'Sitzung enthält einen Kompetenz-Check');
  let v = s;
  const checked: string[] = [];
  for (let i = 0; i < s.steps.length && v.cursor <= checkIdx.at(-1); i++) {
    const cur = v.current;
    if (cur.kind === 'exercise' && v.steps[v.cursor].block === 'check') {
      checked.push(cur.exercise.id);
      const ex = exById.get(cur.exercise.id)!;
      const a = answer === 'right' ? correctAnswer(ex, cur.exercise) : wrongAnswer(ex, cur.exercise);
      v = (await c.post(`/api/sessions/${s.id}/steps/${v.cursor}/answer`, { requestId: reqId(), answer: a, durationMs: 5000 })).data;
    }
    v = (await c.post(`/api/sessions/${s.id}/advance`, { from: v.cursor, durationMs: 1000 })).data;
  }
  const summary = (await c.get(`/api/sessions/${s.id}/summary`)).data;
  await c.post(`/api/sessions/${s.id}/finish`, {});
  return { checked, summary };
}

test('A due check ends up in the mixed session; wrong → comes back, correct → „gefestigt“', async () => {
  // lesson a0-01 completed four days ago (check due since yesterday)
  const past = new Date(Date.now() - 4 * 86_400_000).toISOString();
  const due = new Date(Date.now() - 86_400_000).toISOString();
  app.db.run(
    "INSERT INTO lesson_progress (user_id, lesson_id, status, accuracy, completed_at, updated_at, check_due_at) VALUES (?, 'a0-01', 'completed', 0.9, ?, ?, ?)",
    uid, past, past, due,
  );
  let path = (await c.get('/api/path')).data;
  assert.equal(path.lessons[0].checkDue, true);
  assert.equal(path.lessons[0].solid, false);

  const first = await runCheck('wrong');
  assert.ok(first.checked.length > 0 && first.checked.every((id) => id.startsWith('a0-01.')), first.checked.join());
  assert.ok(first.summary.nextSteps.some((n) => /noch nicht bestanden/.test(n)), JSON.stringify(first.summary.nextSteps));
  const p1 = app.db.get<{ check_due_at: string; check_passed_at: string | null; check_attempts: number }>("SELECT check_due_at, check_passed_at, check_attempts FROM lesson_progress WHERE user_id = ? AND lesson_id = 'a0-01'", uid)!;
  assert.equal(p1.check_passed_at, null);
  assert.ok(p1.check_due_at > new Date().toISOString(), 'neu eingeplant');
  assert.equal(p1.check_attempts, 1);

  // make it due again and pass
  app.db.run("UPDATE lesson_progress SET check_due_at = ? WHERE user_id = ? AND lesson_id = 'a0-01'", due, uid);
  const second = await runCheck('right');
  assert.ok(second.summary.nextSteps.some((n) => /bestanden – die Lektion sitzt/.test(n)), JSON.stringify(second.summary.nextSteps));
  path = (await c.get('/api/path')).data;
  assert.equal(path.lessons[0].solid, true);
  assert.equal(path.lessons[0].checkDue, false);

  // consolidated → no further check
  const s3 = (await c.post('/api/sessions', { minutes: 15, mode: 'mixed', replace: true })).data;
  assert.ok(!s3.steps.some((x: { block: string }) => x.block === 'check'));
});
