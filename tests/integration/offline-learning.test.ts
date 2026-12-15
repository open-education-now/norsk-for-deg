/**
 * More to learn without AI (0.18.0): grammar bank, form training from the vocabulary, writing tasks with model text,
 * guided dialogues. Structure, server and HTML version (local backend).
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { Client, correctAnswer, reqId, startTestApp } from '../helpers.ts';
import { loadContent } from '../../src/content/index.ts';
import { FORMS_PRACTICE, IG_RULE } from '../../src/content/form-drills.ts';
import { WRITING_MODELS, writingModelFor } from '../../src/content/writing.ts';
import { GUIDED_DIALOGUES, dialogueFor } from '../../src/content/dialogues.ts';
import { emptyData, LocalBackend } from '../../src/client/local/backend.ts';
import { grade } from '../../src/domain/grading.ts';
import '../../src/client/i18n/en-pack.ts';
import { localizeContent } from '../../src/client/i18n/content.ts';
import { setLangValue } from '../../src/client/i18n/index.ts';

const c = loadContent();
const exById = new Map(c.exercises.map((e) => [e.id, e]));
/** first lesson whose words have forms (the greeting lesson a0-01 only has phrases) */
const formLesson = c.lessons.find((l) => c.exercises.some((e) => e.practiceId === `forms.${l.id}`))!;

test('Grammar bank: every topic has at least 14 exercises (before 2–5)', () => {
  for (const g of c.grammar) assert.ok(g.exercises.length >= 14, `${g.id}: ${g.exercises.length}`);
  assert.ok(c.grammar.reduce((n, g) => n + g.exercises.length, 0) >= 330);
});

test('Form training: generated from the vocabulary, all forms accepted, only words of a lesson', () => {
  const drills = c.exercises.filter((e) => e.id.startsWith('form.'));
  assert.ok(drills.length >= 500, String(drills.length));
  for (const d of drills) {
    assert.match(d.practiceId ?? '', /^forms\./);
    assert.equal(d.lessonId, null, 'not part of a lesson (lesson completion stays unchanged)');
  }
  // noun with feminine variants
  const skje = exById.get('form.v.skje.subst')!;
  const ok = grade(skje, { cells: ['en skje', 'skjeen', 'skjeer', 'skjeene'] });
  assert.equal(ok.result, 'correct', JSON.stringify(ok));
  // verb: infinitive without „å“, perfect without „har“
  const verb = drills.find((d) => d.type === 'conjugation' && d.errorCategory === 'verb_past')!;
  const cells = (verb.solution as { cells: { accepted: string[] }[] }).cells.map((x, i) => (i === 0 ? x.accepted.at(-1)! : i === 3 ? x.accepted.at(-1)! : x.accepted[0]!));
  assert.equal(grade(verb, { cells }).result, 'correct');
  const wrong = grade(skje, { cells: ['en skje', 'skjen', 'skjeer', 'skjeene'] });
  assert.notEqual(wrong.result, 'correct');
});

test('Form training: adjective labels say what the form stands before, -ig rule explained, comparison labelled as such (0.29.1)', () => {
  type Cells = { cells: { label: string; accepted: string[] }[] };
  const labels = (id: string): string[] => (exById.get(id)!.solution as Cells).cells.map((x) => x.label);
  const billig = exById.get('form.v.billig.adj')!;
  assert.deepEqual(labels('form.v.billig.adj'), ['vor en-Wort (en …)', 'vor et-Wort (et …)', 'Plural / bestimmt (-e)']);
  assert.equal(billig.explanation, `billig – billig – billige\n${IG_RULE}`);
  assert.equal(grade(billig, { cells: ['billig', 'billig', 'billige'] }).result, 'correct');
  assert.equal(exById.get('form.v.hvit.adj')!.explanation, 'hvit – hvitt – hvite', 'rule only for -ig');
  for (const id of ['form.v.bedre.adj', 'form.v.stoerre.adj', 'form.v.mindre.adj']) assert.deepEqual(labels(id), ['Grundform', 'Komparativ', 'Superlativ'], id);
  for (const e of c.exercises.filter((x) => x.id.startsWith('form.') && x.skillId === 'g.adjectives')) {
    const { cells } = e.solution as Cells;
    if (cells[0]!.label !== 'Grundform') assert.ok(cells[2]!.accepted.every((f) => f.endsWith('e')), e.id);
  }
  setLangValue('en');
  const en = localizeContent({ labels: labels('form.v.billig.adj'), explanation: billig.explanation });
  setLangValue('de');
  assert.deepEqual(en.labels, ['before an en-word (en …)', 'before an et-word (et …)', 'plural / definite (-e)']);
  assert.equal(en.explanation, 'billig – billig – billige\nAdjectives ending in -ig do not get a -t before et-words: „et billig hus“.');
});

test('Writing: every task (also from „Norwegen“) has a model text, checklist and phrases', () => {
  const ids = new Set<string>();
  for (const m of WRITING_MODELS) {
    assert.ok(!ids.has(m.id));
    ids.add(m.id);
    assert.ok(m.model.length > 40 && m.modelDe.length > 30, m.id);
    assert.ok(m.checklist.length >= 3, m.id);
    assert.ok(m.phrases.length >= 3, m.id);
  }
  for (const w of c.norway) for (const t of w.writingTasks) assert.ok(writingModelFor(t.task), `Norwegen ${w.id}: ${t.title}`);
});

test('Guided dialogues for every guided speaking scenario, at least two suggestions per turn', () => {
  for (const s of c.speakingScenarios.filter((x) => x.kind === 'guided')) assert.ok(dialogueFor(s.id), s.id);
  for (const d of GUIDED_DIALOGUES) {
    assert.ok(c.speakingScenarios.some((s) => s.id === d.scenarioId), d.scenarioId);
    assert.ok(d.turns.length >= 4, d.scenarioId);
    for (const t of d.turns) {
      assert.ok(t.partner[0] && t.partner[1] && t.task, d.scenarioId);
      assert.ok(t.answers.length >= 2, `${d.scenarioId}: ${t.task}`);
    }
  }
});

let app: Awaited<ReturnType<typeof startTestApp>>;
let cl: Client;
before(async () => {
  app = await startTestApp();
  cl = new Client(app.base);
  await cl.post('/api/auth/register', { username: 'former', password: 'geheim123', displayName: 'Former' });
});
after(async () => {
  await app.close();
});

test('Server: form training only with words of completed lessons and only after the path taught the forms (0.27.1)', async () => {
  const before = await cl.post('/api/sessions', { minutes: 10, mode: 'practice', practiceId: FORMS_PRACTICE });
  assert.equal(before.status, 404);
  assert.match(before.data.error, /Formentraining startet/);
  const me = (await cl.get('/api/me')).data;
  const done = (id: string): void => void app.db.run("INSERT INTO lesson_progress (user_id, lesson_id, status, accuracy, completed_at, updated_at) VALUES (?, ?, 'completed', 1, ?, ?)", me.user.id, id, new Date().toISOString(), new Date().toISOString());
  done(formLesson.id);
  // a completed lesson with words is not enough – the forms are taught in „Substantiv“ (a1-03)
  const early = await cl.post('/api/sessions', { minutes: 10, mode: 'practice', practiceId: FORMS_PRACTICE });
  assert.equal(early.status, 404, JSON.stringify(early.data));
  assert.equal((await cl.get('/api/vocabulary')).data.formsReady, false);
  done('a1-03');
  assert.equal((await cl.get('/api/vocabulary')).data.formsReady, true);
  const s = await cl.post('/api/sessions', { minutes: 10, mode: 'practice', practiceId: FORMS_PRACTICE });
  assert.equal(s.status, 200, JSON.stringify(s.data));
  assert.ok(s.data.steps.length > 0);
  const cur = (await cl.get(`/api/sessions/${s.data.id}`)).data.current;
  const e = exById.get(cur.exercise.id)!;
  assert.ok(e.id.startsWith('form.'), e.id);
  assert.ok([`forms.${formLesson.id}`, 'forms.a1-03'].includes(e.practiceId ?? ''), 'only words of completed lessons');
  const steps = (await cl.get(`/api/sessions/${s.data.id}`)).data.steps as { exerciseId?: string }[];
  assert.ok(steps.every((st) => !st.exerciseId || exById.get(st.exerciseId)?.skillId !== 'g.preterite'), 'no verb forms before „Flyttedagen“ (a2-02)');
  const r = await cl.post(`/api/sessions/${s.data.id}/steps/0/answer`, { requestId: reqId(), answer: correctAnswer(e, cur.exercise), durationMs: 900 });
  assert.equal(r.data.current.attempt.result, 'correct');
});

test('HTML version: form training the same way, without server', () => {
  const data = emptyData();
  data.lessonProgress[formLesson.id] = { status: 'completed', accuracy: 1, completedAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  const be = new LocalBackend(data);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const f = (m: string, p: string, b?: unknown): any => be.handle(m, p, b).data;
  assert.throws(() => f('POST', '/api/sessions', { minutes: 10, mode: 'practice', practiceId: FORMS_PRACTICE }), /Substantiv/);
  assert.equal(f('GET', '/api/vocabulary').formsReady, false);
  data.lessonProgress['a1-03'] = { status: 'completed', accuracy: 1, completedAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  assert.equal(f('GET', '/api/vocabulary').formsReady, true);
  const s = f('POST', '/api/sessions', { minutes: 10, mode: 'practice', practiceId: FORMS_PRACTICE });
  assert.ok(s.steps.length > 0);
  const cur = f('GET', `/api/sessions/${s.id}`).current;
  const e = exById.get(cur.exercise.id)!;
  assert.ok([`forms.${formLesson.id}`, 'forms.a1-03'].includes(e.practiceId ?? ''));
  const r = f('POST', `/api/sessions/${s.id}/steps/0/answer`, { requestId: 'local-forms-1-abc', answer: correctAnswer(e, cur.exercise), durationMs: 500 });
  assert.equal(r.current.attempt.result, 'correct');
});
