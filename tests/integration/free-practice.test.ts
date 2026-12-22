/** 1.5.0 „Freies Üben“ on the server and on the device: only completed lessons; extending and swapping stay within the choice. */
import '../../src/course/use-norwegian.ts';
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { correctAnswer, wrongAnswer } from '../helpers.ts';
import { Client, startTestApp } from '../server-helpers.ts';
import { emptyData, LocalBackend } from '../../src/client/local/backend.ts';
import { loadContent } from '../../src/content/index.ts';
import { FREE_KINDS } from '../../src/domain/free-practice.ts';
import { needsListening } from '../../src/domain/no-audio.ts';

const DONE = ['a0-01', 'a0-02', 'a0-03'];
const ex = new Map(loadContent().exercises.map((e) => [e.id, e]));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Call = (method: 'GET' | 'POST', path: string, body?: unknown) => Promise<{ status: number; data: any }>;
let app: Awaited<ReturnType<typeof startTestApp>>;
const sides: Record<string, { call: Call; steps: (id: string) => string[] }> = {};
let n = 0;

before(async () => {
  app = await startTestApp();
  const c = new Client(app.base);
  const userId = (await c.post('/api/auth/register', { username: 'frei', password: 'passwort99', displayName: 'Kari' })).data.user.id as string;
  const data = emptyData();
  const at = new Date(Date.now() - 86_400_000).toISOString();
  for (const id of DONE) {
    app.db.run("INSERT INTO lesson_progress (user_id, lesson_id, status, accuracy, completed_at, updated_at) VALUES (?, ?, 'completed', 1, ?, ?)", userId, id, at, at);
    data.lessonProgress[id] = { status: 'completed', accuracy: 1, completedAt: at, updatedAt: at };
  }
  const be = new LocalBackend(data);
  const ids = (steps: { exerciseId?: string; kind: string }[]): string[] => steps.map((s) => s.exerciseId ?? s.kind);
  sides.server = { call: (m, p, b) => c.req(m, p, b), steps: (id) => ids(JSON.parse(app.db.get<{ steps: string }>('SELECT steps FROM learning_sessions WHERE id = ?', id)!.steps)) };
  sides.device = {
    call: async (m, p, b) => {
      try {
        return { status: 200, data: be.handle(m, p, b).data };
      } catch (e) {
        return { status: (e as { status: number }).status, data: { error: (e as Error).message } };
      }
    },
    steps: (id) => ids(be.data.sessions.find((s) => s.id === id)!.steps as { kind: string }[]),
  };
});
after(() => app.close());

const start = (call: Call, lessonIds: string[], kind: string, minutes = 5) => call('POST', '/api/sessions', { minutes, mode: 'free', free: { lessonIds, kind }, replace: true });
const lessonOf = (id: string): string | undefined => ex.get(id)?.lessonId ?? undefined;

test('server and device offer the same completed lessons with the same numbers', async () => {
  const [a, b] = [(await sides.server!.call('GET', '/api/free-practice')).data, (await sides.device!.call('GET', '/api/free-practice')).data];
  assert.deepEqual(a, JSON.parse(JSON.stringify(b)));
  assert.deepEqual(a.lessons.map((l: { id: string }) => l.id), DONE);
  for (const l of a.lessons) for (const k of ['mixed', 'listen', 'write']) assert.ok(l.counts[k] > 0, `${l.id} ${k}`);
});

for (const side of ['server', 'device']) {
  test(`${side}: only completed lessons, never an empty choice`, async () => {
    const { call } = sides[side]!;
    assert.equal((await start(call, ['a0-01', 'a0-05'], 'mixed')).status, 403);
    assert.equal((await start(call, ['gibt-es-nicht'], 'mixed')).status, 403);
    assert.equal((await start(call, [], 'mixed')).status, 400);
    assert.equal((await call('POST', '/api/sessions', { minutes: 5, mode: 'free', replace: true })).status, 400);
    assert.equal((await start(call, ['a0-01'], 'mistakes')).status, 422);
  });

  test(`${side}: every kind contains only its exercises from the chosen lessons`, async () => {
    const { call, steps } = sides[side]!;
    for (const kind of FREE_KINDS.filter((k) => k !== 'mistakes')) {
      const s = (await start(call, ['a0-01', 'a0-03'], kind)).data;
      const ids = steps(s.id);
      assert.ok(ids.length, kind);
      for (const id of ids) {
        assert.ok(['a0-01', 'a0-03'].includes(lessonOf(id)!), `${kind}: ${id}`);
        if (kind === 'listen') assert.ok(needsListening(ex.get(id)!), id);
        if (kind === 'write') assert.equal(ex.get(id)!.type, 'translation');
        if (kind === 'gaps') assert.ok(['cloze', 'conjugation', 'noun_inflection'].includes(ex.get(id)!.type), id);
      }
      if (kind === 'mixed') assert.equal(new Set(ids.map(lessonOf)).size, 2, 'both lessons take part');
    }
  });

  test(`${side}: extending and swapping stay within the choice; mistakes can be practised afterwards`, async () => {
    const { call, steps } = sides[side]!;
    let s = (await start(call, ['a0-02'], 'mixed', 2)).data;
    const first = steps(s.id);
    s = (await call('POST', `/api/sessions/${s.id}/steps/0/swap`, {})).data;
    const swapped = steps(s.id);
    assert.notEqual(swapped[0], first[0]);
    s = (await call('POST', `/api/sessions/${s.id}/extend`, { minutes: 3 })).data;
    const longer = steps(s.id);
    assert.ok(longer.length > first.length);
    assert.equal(new Set(longer).size, longer.length);
    assert.ok(longer.every((id) => lessonOf(id) === 'a0-02'), longer.join());
    // no progress of a lesson changes, no lesson is completed by it
    assert.ok(!longer.includes('lesson_complete') && !longer.includes('intro'));

    const cur = s.current.exercise;
    const answer = wrongAnswer(ex.get(cur.id)!, cur);
    assert.equal((await call('POST', `/api/sessions/${s.id}/steps/${s.current.index}/answer`, { requestId: `frei-${side}-${++n}`, answer, durationMs: 1000 })).status < 300, true);
    const m = (await start(call, ['a0-02'], 'mistakes')).data;
    assert.deepEqual(steps(m.id), [cur.id]);
    assert.equal(m.current.block, 'mistake');
    assert.equal((await call('GET', '/api/free-practice')).data.lessons.find((l: { id: string }) => l.id === 'a0-02').counts.mistakes, 1);
    assert.ok(correctAnswer(ex.get(cur.id)!, m.current.exercise));
  });
}
