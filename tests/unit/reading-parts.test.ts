/** 1.14.0: reading texts of the German course with a second part of another text type. */
import '../../src/course/use-german.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadContent } from '../../src/content-de/index.ts';
import { isDual } from '../../src/course/text.ts';
import { parseDialogue } from '../../src/domain/dialogue.ts';
import { needsLessonReading } from '../../src/domain/grading.ts';
import { lookupWord } from '../../src/domain/lookup.ts';
import { buildPlacementSources } from '../../src/domain/placement.ts';
import { prerenderAssignment } from '../../src/domain/prerender.ts';
import { readingParts, wholeReading } from '../../src/domain/reading.ts';

const c = loadContent();
const two = c.lessons.filter((l) => l.reading?.more);

test('twelve lessons of B2 and C1 have a second part with its own title and translation', () => {
  assert.equal(two.length, 12);
  for (const l of two) {
    const [a, b] = readingParts(l.reading!);
    assert.notEqual(a!.title, b!.title, l.id);
    assert.ok(isDual(b!.translation), l.id);
    assert.equal(b!.text.split('\n').length, b!.translation.split('\n').length / 2 + 0.5, `${l.id}: paragraphs of text and translations`);
    assert.ok(l.exercises.filter(needsLessonReading).length >= 4, `${l.id}: a question about the second part`);
  }
});

test('the placement test shows both parts, because a question can be about either', () => {
  const src = buildPlacementSources(c.exercises, c.lessons, c.listening);
  for (const l of two) for (const p of readingParts(l.reading!)) assert.ok(src.readings.get(l.id)!.text.includes(p.text), l.id);
  assert.deepEqual(wholeReading({ title: 'A', text: 'B' }), { title: 'A', text: 'B' });
});

test('the people of the debate keep their voices in the second part', () => {
  const voices = ['Frau A', 'Mann A', 'Frau B', 'Mann B', 'Frau C', 'Mann C'].map((label) => ({ id: label, label }));
  const cast = readingParts(c.lessons.find((l) => l.id === 'c1-04')!.reading!).map((p) => prerenderAssignment(parseDialogue(p.text)!.flatMap((x) => (x.kind === 'speaker' ? [x.speaker] : [])), voices));
  for (const name of ['Moderatorin', 'Rieger', 'Hamdan']) assert.equal(cast[0]!.get(name), cast[1]!.get(name), name);
});

test('the most frequent words of the texts can be looked up', () => {
  for (const w of ['die', 'der', 'den', 'im', 'am', 'sind', 'bin', 'schreibt', 'schrieb', 'geschrieben', 'sieht', 'wäre', 'lässt', 'jeden', 'nächsten', 'Gespräche']) assert.ok(lookupWord(w, c.vocabulary).length, w);
});
