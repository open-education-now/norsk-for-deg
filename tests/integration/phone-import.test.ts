/** 0.29.0: backup of the phone app → account of the PC version (adds, never replaces). */
import '../../src/course/use-norwegian.ts';
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { Client, correctAnswer, startTestApp, wrongAnswer } from '../server-helpers.ts';
import { emptyData, LocalBackend, type LocalData } from '../../src/client/local/backend.ts';
import { loadContent } from '../../src/content/index.ts';
import { MAX_BODY_BYTES } from '../../src/server/http.ts';

const ex = new Map(loadContent().exercises.map((e) => [e.id, e]));
let app: Awaited<ReturnType<typeof startTestApp>>;
before(async () => {
  app = await startTestApp();
});
after(() => app.close());
let n = 0;
const account = async (): Promise<{ c: Client; id: string }> => {
  const c = new Client(app.base);
  const r = await c.post('/api/auth/register', { username: `import${++n}`, password: 'passwort99', displayName: 'Kari' });
  return { c, id: r.data.user.id as string };
};

/** Real phone progress: the first lesson through the real backend, one mistake, one own word, some cards reviewed. */
function phone(): LocalBackend {
  const b = new LocalBackend(emptyData());
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const call = (m: string, p: string, body?: unknown): any => b.handle(m, p, body).data;
  let v = call('POST', '/api/sessions', { minutes: 15, mode: 'lesson', lessonId: 'a0-01' });
  let wrong = false;
  for (let i = 0; i < 60 && v.status !== 'completed'; i++) {
    const cur = v.current;
    if (cur.kind === 'exercise' && !cur.result) {
      const e = ex.get(cur.exercise.id)!;
      v = call('POST', `/api/sessions/${v.id}/steps/${cur.index}/answer`, { requestId: `phone-request-${++n}`, answer: wrong ? correctAnswer(e, cur.exercise) : wrongAnswer(e, cur.exercise), durationMs: 9000 });
      wrong = true;
    } else v = call('POST', `/api/sessions/${v.id}/advance`, { from: cur.index, durationMs: 5000 });
  }
  assert.equal(v.status, 'completed');
  call('POST', '/api/vocabulary', { lemma: 'fjellhytte', pos: 'subst', gender: 'f', meaningDe: 'Berghütte', forms: [], example: null, note: 'Urlaub', source: 'user' });
  let r = call('POST', '/api/sessions', { minutes: 5, mode: 'reviews' });
  for (let i = 0; i < 4; i++) {
    call('POST', `/api/sessions/${r.id}/steps/${r.current.index}/review`, { requestId: `phone-review-${++n}`, rating: 3, typed: null, durationMs: 2000 });
    r = call('POST', `/api/sessions/${r.id}/advance`, { from: r.current.index });
  }
  return b;
}
const copy = (b: LocalBackend): LocalData => JSON.parse(JSON.stringify(b.data)) as LocalData;
const count = (table: string, user: string): number => app.db.get<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table} WHERE user_id = ?`, user)!.n;

test('Progress from the phone arrives: lesson, answers, words, cards, mistakes – the next lesson is free', async () => {
  const { c, id } = await account();
  const b = phone();
  const r = await c.post('/api/import/phone', copy(b));
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.equal(r.data.lessons, 1);
  assert.equal(r.data.answers, b.data.attempts.length);
  assert.equal(r.data.words, 16);
  const path = (await c.get('/api/path')).data;
  assert.equal(path.lessons[0].status, 'completed');
  assert.equal(path.lessons[1].status, 'available');
  assert.equal(count('cards', id), b.data.cards.length);
  assert.equal(count('reviews', id), 4);
  assert.equal((await c.get('/api/errors')).data.length, b.data.errors.filter((e) => e.status === 'open').length);
  const words = (await c.get('/api/vocabulary?q=fjellhytte')).data.items;
  assert.equal(words.length, 1);
  // mastery recomputed from the answers = the same value as on the phone
  for (const [k, m] of Object.entries(b.data.mastery)) {
    const [skill, area] = k.split('|') as [string, string];
    const s = app.db.get<{ attempts: number; weighted_total: number }>('SELECT attempts, weighted_total FROM mastery WHERE user_id = ? AND skill_id = ? AND area = ?', id, skill, area)!;
    assert.equal(s.attempts, m.attempts, k);
    assert.ok(Math.abs(s.weighted_total - m.weightedTotal) < 1e-6, k);
  }
  // everything that reads the imported rows works
  for (const p of ['/api/dashboard', '/api/stats', '/api/me', '/api/nav-counts', '/api/export']) assert.equal((await c.get(p)).status, 200, p);
  assert.equal((await c.get('/api/dashboard')).data.activeSession, null, 'a session open on the phone stays on the phone');
  assert.equal((await c.post('/api/sessions', { minutes: 15, mode: 'mixed' })).status, 200);
});

test('Importing again changes nothing; a newer backup only adds what is new; two accounts can use the same file', async () => {
  const a = await account();
  const b = phone();
  await a.c.post('/api/import/phone', copy(b));
  const before = ['attempts', 'reviews', 'cards', 'user_vocabulary', 'learning_sessions', 'error_events'].map((t) => count(t, a.id));
  const again = await a.c.post('/api/import/phone', copy(b));
  assert.deepEqual(again.data, { lessons: 0, answers: 0, words: 0, cards: 0 });
  assert.deepEqual(['attempts', 'reviews', 'cards', 'user_vocabulary', 'learning_sessions', 'error_events'].map((t) => count(t, a.id)), before);
  const other = await account();
  const r = await other.c.post('/api/import/phone', copy(b));
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.equal(r.data.lessons, 1);
  assert.equal(count('attempts', a.id), before[0], 'the first account is untouched');
});

test('PC progress is kept: completed lessons stay, the card reviewed last wins', async () => {
  const { c, id } = await account();
  const now = new Date().toISOString();
  app.db.run("INSERT INTO lesson_progress (user_id, lesson_id, status, accuracy, completed_at, updated_at) VALUES (?, 'a0-02', 'completed', 0.95, ?, ?)", id, now, now);
  const b = phone();
  await c.post('/api/import/phone', copy(b));
  // the PC reviews one card later than the phone …
  const card = app.db.get<{ id: string }>('SELECT id FROM cards WHERE user_id = ? AND last_review_at IS NOT NULL', id)!;
  const later = new Date(Date.now() + 3_600_000).toISOString();
  app.db.run('UPDATE cards SET last_review_at = ?, reps = 9 WHERE id = ?', later, card.id);
  // … and the phone has only started lesson 2
  const d = copy(b);
  d.lessonProgress['a0-02'] = { status: 'in_progress', accuracy: 0.2, completedAt: null, updatedAt: now };
  assert.equal((await c.post('/api/import/phone', d)).status, 200);
  assert.equal(app.db.get<{ reps: number }>('SELECT reps FROM cards WHERE id = ?', card.id)!.reps, 9);
  const l2 = app.db.get<{ status: string; accuracy: number }>("SELECT status, accuracy FROM lesson_progress WHERE user_id = ? AND lesson_id = 'a0-02'", id)!;
  assert.deepEqual({ ...l2 }, { status: 'completed', accuracy: 0.95 });
});

test('Foreign or damaged files are refused completely; unknown content is ignored; sign-in required', async () => {
  const { c, id } = await account();
  const good = copy(phone());
  assert.equal((await c.post('/api/import/phone', { hallo: 1 })).status, 400);
  assert.equal((await c.post('/api/import/phone', { ...good, cards: [{ ...good.cards[0], stability: 'viel' }] })).status, 400);
  assert.equal(count('attempts', id), 0, 'nothing half imported');
  const odd = { ...good, lessonProgress: { ...good.lessonProgress, 'gibt-es-nicht': good.lessonProgress['a0-01'] }, attempts: [{ ...good.attempts[0], id: 'x', requestId: 'x-fremd', exerciseId: 'gibt-es-nicht' }] };
  const r = await c.post('/api/import/phone', odd);
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.equal(r.data.answers, 0);
  assert.equal((await new Client(app.base).post('/api/import/phone', good)).status, 401);
});

test('A large backup is accepted here, other routes keep the general limit', async () => {
  const { c } = await account();
  const d = copy(phone());
  const a = d.attempts[0]!;
  d.attempts = Array.from({ length: 2500 }, (_, i) => ({ ...a, id: `gross-${i}`, requestId: `gross-req-${i}` }));
  assert.ok(JSON.stringify(d).length > MAX_BODY_BYTES * 2);
  const r = await c.post('/api/import/phone', d);
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.equal(r.data.answers, 2500);
  assert.equal((await c.post('/api/tour', { x: 'y'.repeat(MAX_BODY_BYTES + 10) })).status, 413);
});

test('An own word that only has a plural (gender „pl“) does not make the whole backup fail', async () => {
  const { c } = await account();
  const d = copy(phone());
  const own = d.ownVocab[0]!;
  const createdAt = new Date().toISOString();
  d.ownVocab.push({ ...own, id: 'own-plural', lemma: 'foreldre', gender: 'pl', meaningDe: 'Eltern' });
  d.userVocab['own-plural'] = { note: '', addedFrom: 'user', createdAt };
  const r = await c.post('/api/import/phone', d);
  assert.equal(r.status, 200, JSON.stringify(r.data));
  const words = (await c.get('/api/vocabulary?q=foreldre')).data.items as { lemma: string; gender: string | null }[];
  assert.deepEqual(words.map((w) => [w.lemma, w.gender]), [['foreldre', 'pl']]);
});
