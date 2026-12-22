/**
 * 0.28.0: server (SQLite) and HTML version/phone app (device storage) share the planning rules. This test checks the
 * remaining part – that both storage sides give the same answers for the same progress.
 */
import '../../src/course/use-norwegian.ts';
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { Client, startTestApp } from '../server-helpers.ts';
import { emptyData, LocalBackend } from '../../src/client/local/backend.ts';
import { assemblePlannerInput, type PlanPort, type PlanRequestCore } from '../../src/domain/plan-input-core.ts';
import type { PlannerInput } from '../../src/domain/planner.ts';
import { serverPlanPort } from '../../src/server/services/plan-input.ts';

let app: Awaited<ReturnType<typeof startTestApp>>;
before(async () => {
  app = await startTestApp();
});
after(() => app.close());

const ids = (xs: { id: string }[]): string[] => xs.map((x) => x.id).sort();
const summary = (i: PlannerInput) => ({
  mode: i.mode,
  lesson: i.nextLesson?.id ?? null,
  pending: i.nextLesson?.pendingExerciseIds ?? [],
  hasAttempts: i.nextLesson?.hasAttempts ?? null,
  grammar: ids(i.grammarPool),
  application: ids(i.applicationPool),
  mistakes: ids(i.mistakePool ?? []),
  free: i.free ? { ...i.free, pool: ids(i.free.pool) } : null,
  check: i.check ?? null,
  dupKeys: i.dupKeys,
});
const run = (port: PlanPort, req: PlanRequestCore, now: Date): unknown => {
  try {
    return summary(assemblePlannerInput(port, req, now));
  } catch (e) {
    return { error: (e as Error).message };
  }
};

const STATES: Record<string, string[]> = {
  fresh: [],
  'first lessons': ['a0-01', 'a0-02', 'a0-03', 'a0-04'],
  'up to „Substantiv“': ['a0-01', 'a0-02', 'a0-03', 'a0-04', 'a0-05', 'a1-01', 'a1-02', 'a1-03'],
};
const REQUESTS: PlanRequestCore[] = [
  { minutes: 20, mode: 'mixed', maxNewCards: 10 },
  { minutes: 20, mode: 'mixed', maxNewCards: 10, excludeExerciseIds: new Set(['a0-01.1', 'a0-05.1']) },
  { minutes: 20, mode: 'lesson', lessonId: 'a0-01', lessonScope: 'all', maxNewCards: 10 },
  { minutes: 20, mode: 'lesson', lessonId: 'b1-01', maxNewCards: 10 },
  { minutes: 20, mode: 'lesson', lessonId: 'gibt-es-nicht', maxNewCards: 10 },
  { minutes: 20, mode: 'grammar', grammarTopicId: 'g-pronomen', maxNewCards: 10 },
  { minutes: 10, mode: 'practice', practiceId: 'h-a0-01', maxNewCards: 10 },
  { minutes: 10, mode: 'practice', practiceId: 'forms', maxNewCards: 10 },
  { minutes: 10, mode: 'mistakes', maxNewCards: 10 },
  { minutes: 10, mode: 'reviews', maxNewCards: 10 },
  { minutes: 10, mode: 'free', free: { lessonIds: ['a0-01', 'a0-03'], kind: 'mixed' }, maxNewCards: 10 },
  { minutes: 10, mode: 'free', free: { lessonIds: ['a0-01', 'a0-03'], kind: 'listen' }, excludeExerciseIds: new Set(['a0-01.h1']), maxNewCards: 10 },
];

let n = 0;
for (const [name, done] of Object.entries(STATES)) {
  test(`Same plan on server and device: ${name}`, async () => {
    const c = new Client(app.base);
    const reg = await c.post('/api/auth/register', { username: `gleich${++n}`, password: 'passwort99', displayName: 'Kari' });
    const userId = reg.data.user.id as string;
    const now = new Date();
    const due = new Date(now.getTime() - 86_400_000).toISOString();
    const data = emptyData();
    for (const id of done) {
      app.db.run("INSERT INTO lesson_progress (user_id, lesson_id, status, accuracy, completed_at, updated_at, check_due_at) VALUES (?, ?, 'completed', 1, ?, ?, ?)", userId, id, due, due, id === 'a0-02' ? due : null);
      data.lessonProgress[id] = { status: 'completed', accuracy: 1, completedAt: due, updatedAt: due, ...(id === 'a0-02' ? { checkDueAt: due } : {}) };
    }
    const server = serverPlanPort(app.db, userId);
    const device = (new LocalBackend(data) as unknown as { planPort(): PlanPort }).planPort();
    for (const req of REQUESTS) {
      assert.deepEqual(run(device, req, now), run(server, req, now), `${req.mode} ${req.lessonId ?? req.practiceId ?? req.grammarTopicId ?? ''}`);
    }
  });
}

test('0.29.0: the introduction (with the words for the quick questions) is the same on server and device', async () => {
  const c = new Client(app.base);
  await c.post('/api/auth/register', { username: 'gleich-intro', password: 'passwort99', displayName: 'Kari' });
  const data = emptyData();
  data.profile.displayName = 'Kari';
  const server = (await c.post('/api/sessions', { minutes: 15, mode: 'lesson', lessonId: 'a0-01' })).data.current;
  const device = (new LocalBackend(data).handle('POST', '/api/sessions', { minutes: 15, mode: 'lesson', lessonId: 'a0-01' }).data as { current: unknown }).current;
  assert.equal(server.lesson.vocabulary.length, 15);
  assert.deepEqual(server, JSON.parse(JSON.stringify(device)));
});

test('1.6.0: flashcards with a gap in the sentence look the same on server and device, before and after the rating', async () => {
  const c = new Client(app.base);
  const reg = await c.post('/api/auth/register', { username: 'gleich-karte', password: 'passwort99', displayName: 'Kari' });
  const userId = reg.data.user.id as string;
  const past = new Date(Date.now() - 86_400_000).toISOString();
  const vid = app.db.get<{ id: string }>("SELECT id FROM vocabulary WHERE examples LIKE '%\"gap\"%' ORDER BY id LIMIT 1")!.id;
  app.db.run("INSERT INTO cards (id, user_id, vocabulary_id, direction, state, stability, difficulty, due_at, last_review_at, reps, lapses, scheduled_days, created_at) VALUES ('k1', ?, ?, 'de_no', 'review', 3, 5, ?, ?, 1, 0, 3, ?)", userId, vid, past, past, past);
  const data = emptyData();
  data.cards.push({ id: 'k1', vocabularyId: vid, direction: 'de_no', state: 'review', stability: 3, difficulty: 5, due: past, lastReview: past, reps: 1, lapses: 0, scheduledDays: 3, createdAt: past } as never);
  const device = new LocalBackend(data);
  const start = { minutes: 10, mode: 'reviews' };
  const s = (await c.post('/api/sessions', start)).data;
  const d = device.handle('POST', '/api/sessions', start).data as typeof s;
  assert.ok(s.current.card.gap, JSON.stringify(s.current));
  assert.equal(s.current.card.hint, null);
  assert.deepEqual(JSON.parse(JSON.stringify(d.current.card)), s.current.card);
  const both = async (path: string, body: object) => [(await c.post(`/api/sessions/${s.id}/steps/${s.current.index}/${path}`, body)).data, JSON.parse(JSON.stringify(device.handle('POST', `/api/sessions/${d.id}/steps/${d.current.index}/${path}`, body).data))];
  const word = JSON.parse(app.db.get<{ examples: string }>('SELECT examples FROM vocabulary WHERE id = ?', vid)!.examples).find((e: { gap?: string }) => e.gap).gap as string;
  const [sb, db] = await both('card-back', { typed: word });
  assert.equal(sb.answer, word);
  assert.equal(sb.check.kind, 'exact');
  assert.deepEqual({ answer: db.answer, check: db.check }, { answer: sb.answer, check: sb.check });
  await both('review', { requestId: 'r-karte-1', rating: 3, typed: word, durationMs: 1000 });
  assert.equal(app.db.get<{ reps: number }>("SELECT reps FROM cards WHERE id = 'k1'")!.reps, 2);
});
