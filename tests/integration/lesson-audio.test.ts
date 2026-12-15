/**
 * Listening and speaking inside the lessons (0.30.0): every lesson has sound exercises, they are optional for the
 * completion – on the server and in the phone app – and words that moved from the dictionary into a lesson keep their id.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { Client, correctAnswer, reqId, startTestApp } from '../helpers.ts';
import { loadContent } from '../../src/content/index.ts';
import { isOptionalExercise, speakable } from '../../src/content/lesson-audio.ts';
import { vocabEveryday } from '../../src/content/lessons-everyday.ts';
import { emptyData, LocalBackend } from '../../src/client/local/backend.ts';
import { publicView } from '../../src/domain/grading.ts';
import { lookupWord, tokenize } from '../../src/domain/lookup.ts';

const c = loadContent();
const exById = new Map(c.exercises.map((e) => [e.id, e]));

test('Every lesson has a listening and a speaking exercise; almost all have a dictation', () => {
  let dictations = 0;
  for (const l of c.lessons) {
    const own = l.exercises.filter((e) => isOptionalExercise(e.id));
    assert.ok(own.some((e) => e.id.endsWith('.h1') && e.area === 'listening'), `${l.id}: listening`);
    assert.ok(own.some((e) => e.id.endsWith('.s1') && e.type === 'speak'), `${l.id}: speaking`);
    if (own.some((e) => e.type === 'dictation')) dictations++;
    // only recorded example sentences, each used once
    const said = own.map((e) => (e.payload as { listen?: string; text?: string }).listen ?? (e.payload as { text: string }).text);
    assert.equal(new Set(said).size, said.length, l.id);
    for (const s of said) assert.ok(l.examples.some((x) => x.no === s && speakable(x)), `${l.id}: ${s}`);
    const choice = own.find((e) => e.id.endsWith('.h1'))!;
    assert.equal(new Set((choice.payload as { options: string[] }).options).size, 3, l.id);
  }
  assert.ok(dictations >= c.lessons.length - 2, String(dictations));
});

test('The right answer of the listening exercises is not always in the same place', () => {
  const at = c.exercises.filter((e) => /\.h1$/.test(e.id)).map((e) => (e.solution as { correctIndex: number }).correctIndex);
  assert.deepEqual([...new Set(at)].sort(), [0, 1, 2]);
});

test('Dictionary words that became lesson words keep their id (cards of the learners stay valid)', () => {
  const kept = vocabEveryday.filter((v) => v.id.startsWith('v.lex.'));
  assert.ok(kept.length >= 60, String(kept.length));
  assert.ok(kept.some((v) => v.id === 'v.lex.subst.kafe'));
  for (const v of vocabEveryday) assert.equal(c.vocabulary.filter((x) => x.lemma === v.lemma && x.pos === v.pos).length, 1, `${v.lemma}: no word twice`);
});

test('Every word of the everyday lessons can be looked up (names excluded)', () => {
  const ids = new Set(vocabEveryday.map((v) => v.lessonId));
  const names = new Set('Ali Aisha Aksla Bergen David Emil Eva Hanna Havblikk Ingrid Jonas Kari Lena Lofoten Lukas Maria Mina Nora Omar Oslo Sara Stavanger Tom Trondheim Vik Ålesund'.split(' '));
  const missing = c.lessons
    .filter((l) => ids.has(l.id))
    .flatMap((l) => [l.reading!.text, ...l.examples.map((e) => e.no)].flatMap((t) => tokenize(t)))
    .filter((t) => t.word && !/^\d/.test(t.text) && !names.has(t.text) && !lookupWord(t.text, c.vocabulary).length)
    .map((t) => t.text);
  assert.deepEqual([...new Set(missing)], []);
});

/** Answers the lesson like a person without sound: sound exercises are skipped, everything else is correct. */
type View = { data: any; status: number };
async function silentLesson(post: (p: string, b: unknown) => Promise<View>, get: (p: string) => Promise<View>): Promise<{ skipped: number; status: string }> {
  const s = await post('/api/sessions', { minutes: 60, mode: 'lesson', lessonId: 'a0-01', lessonScope: 'all', skipIntro: true });
  assert.equal(s.status, 200, JSON.stringify(s.data));
  let view = s.data;
  let skipped = 0;
  for (let i = 0; i < 60 && view.current?.kind === 'exercise'; i++) {
    const { index, exercise } = view.current;
    if (isOptionalExercise(exercise.id)) {
      view = (await post(`/api/sessions/${s.data.id}/steps/${index}/swap`, {})).data;
      skipped++;
      // a skipped step stays the current one until „continue“
      if (view.current?.index === index) view = (await post(`/api/sessions/${s.data.id}/advance`, { from: index, durationMs: 0 })).data;
    } else {
      const e = exById.get(exercise.id)!;
      await post(`/api/sessions/${s.data.id}/steps/${index}/answer`, { requestId: reqId(), answer: correctAnswer(e, exercise ?? publicView(e)), durationMs: 500 });
      view = (await post(`/api/sessions/${s.data.id}/advance`, { from: index, durationMs: 0 })).data;
    }
  }
  const path = (await get('/api/path')).data;
  return { skipped, status: path.lessons[0].status };
}

let app: Awaited<ReturnType<typeof startTestApp>>;
before(async () => {
  app = await startTestApp();
});
after(async () => {
  await app.close();
});

test('Server: a lesson can be completed without sound', async () => {
  const cl = new Client(app.base);
  await cl.post('/api/auth/register', { username: 'stille', password: 'geheim123', displayName: 'Stille' });
  const r = await silentLesson((p, b) => cl.post(p, b), (p) => cl.get(p));
  assert.deepEqual(r, { skipped: 3, status: 'completed' });
});

test('Phone app: a lesson can be completed without sound', async () => {
  const be = new LocalBackend(emptyData());
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const call = async (m: string, p: string, b?: unknown): Promise<View> => ({ status: 200, data: (be.handle(m, p, b) as any).data });
  const r = await silentLesson((p, b) => call('POST', p, b), (p) => call('GET', p));
  assert.deepEqual(r, { skipped: 3, status: 'completed' });
});
