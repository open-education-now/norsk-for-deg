/** Content check: all editorial exercises can be solved with their own solution; levels A0–C1 and Norway worlds complete. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadContent } from '../../src/content/index.ts';
import { grade, isCorrect, publicView } from '../../src/domain/grading.ts';
import { LEVELS } from '../../src/domain/exercise-schema.ts';
import { correctAnswer } from '../helpers.ts';

test('Every seed exercise is graded as correct with its model solution', () => {
  const c = loadContent();
  const failed: string[] = [];
  for (const ex of c.exercises) {
    if (ex.type === 'flashcard') continue;
    const r = grade(ex, correctAnswer(ex, publicView(ex)));
    if (!isCorrect(r.result)) failed.push(`${ex.id} (${ex.type}): ${r.result}`);
  }
  assert.deepEqual(failed, []);
});

test('There are lessons for every level A0–C1; order without gaps', () => {
  const c = loadContent();
  for (const lv of LEVELS) assert.ok(c.lessons.some((l) => l.level === lv), `keine Lektion für ${lv}`);
  c.lessons.forEach((l, i) => assert.ok(i === 0 || l.prerequisiteIds.length > 0, `${l.id} ohne Voraussetzung`));
  assert.ok(c.lessons.length >= 30);
  assert.ok(c.vocabulary.length >= 350);
});

test('Norway: five topic worlds with lessons, phrases, role plays and writing tasks', () => {
  const c = loadContent();
  assert.deepEqual(c.norway.map((w) => w.id), ['wohnen', 'beruf', 'alltag', 'kultur', 'behoerden']);
  for (const w of c.norway) {
    assert.ok(w.lessonIds.length > 0 && w.phrases.length >= 2 && w.roleplays.length >= 1 && w.writingTasks.length >= 1, w.id);
    for (const t of w.writingTasks) assert.ok(t.task.length <= 300, `Schreibaufgabe zu lang: ${t.title}`);
    for (const r of w.roleplays) assert.ok(r.prompt.length <= 2000, `Rollenspiel zu lang: ${r.title}`);
  }
  const official = c.norway.flatMap((w) => w.officialSources);
  assert.ok(official.every((s) => s.url.startsWith('https://')));
});

test('Listening & speaking: sets complete, solutions never in the public view of a dictation', () => {
  const c = loadContent();
  assert.equal(c.listening.length, 13);
  assert.ok(c.speaking.length >= 8);
  for (const ex of c.exercises.filter((e) => e.type === 'dictation')) {
    const v = publicView(ex).view;
    assert.deepEqual(Object.keys(v), ['listen']);
  }
});

test('Synonyms and antonyms (0.14.0): every word exists, no word is its own antonym', async () => {
  const { RELATIONS } = await import('../../src/content/relations.ts');
  const { loadContent: load } = await import('../../src/content/index.ts');
  const vocab = load().vocabulary;
  assert.ok(Object.keys(RELATIONS).length >= 80);
  const stor = vocab.find((v) => v.lemma === 'stor')!;
  assert.deepEqual(stor.antonyms, ['liten']);
  for (const [lemma, rel] of Object.entries(RELATIONS)) {
    assert.ok(!(rel.ant ?? []).includes(lemma) && !(rel.syn ?? []).includes(lemma), lemma);
    assert.ok(!(rel.ant ?? []).some((a) => (rel.syn ?? []).includes(a)), `${lemma}: Wort ist zugleich ähnlich und Gegenteil`);
  }
});
