/** Whole solution sentence with translation (0.15.4). */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadContent } from '../../src/content/index.ts';
import { solutionWithTranslation } from '../../src/content/solution-lookup.ts';
import { personalize } from '../../src/domain/personalize.ts';
import type { Exercise } from '../../src/domain/exercise-schema.ts';

const c = loadContent();
const byType = (type: string): Exercise[] => c.exercises.filter((e) => e.type === type);

test('Cloze: whole sentence with filled gaps and translation', () => {
  const ex = byType('cloze').find((e) => solutionWithTranslation(e)?.de)!;
  const s = solutionWithTranslation(ex)!;
  assert.ok(!s.no.includes('___'));
  assert.ok(s.de && s.de.length > 3);
});

test('Listening comprehension: the whole dialogue line by line with names and translation', () => {
  const ex = c.exercises.find((e) => e.id === 'h-a0-01.1')!;
  const s = solutionWithTranslation(ex)!;
  assert.match(s.no, /^Kari: Hei! Hvordan går det\?\nKnut: /);
  assert.match(s.de!, /^Kari: Hallo! Wie geht es\?/);
  assert.equal(s.no.split('\n').length, s.de!.split('\n').length);
});

test('Translation exercises use their own source sentence; German answer options show nothing', () => {
  const tr = byType('translation').find((e) => (e.payload as { direction: string }).direction === 'de_no')!;
  assert.equal(solutionWithTranslation(tr)!.de, (tr.payload as { source: string }).source);
  const germanMc = byType('multiple_choice').find((e) => {
    const p = e.payload as { options: string[]; listen?: string };
    const opt = p.options[(e.solution as { correctIndex: number }).correctIndex]!;
    return !p.listen && /^(danke|hallo|nein|ja)$/i.test(opt);
  });
  if (germanMc) assert.equal(solutionWithTranslation(germanMc), null);
});

test('personalised sentences („Maxim“ → display name) are translated, the name stays', () => {
  const ex = c.exercises.find((e) => /Maxim/.test(JSON.stringify(e.solution)) && solutionWithTranslation(e)?.de && /Maxim/.test(solutionWithTranslation(e)!.de!));
  if (!ex) return;
  const s = solutionWithTranslation(personalize(ex, 'Laura'), 'Laura')!;
  assert.match(s.no, /Laura/);
  assert.match(s.de!, /Laura/);
  assert.doesNotMatch(s.de!, /Maxim/);
});

test('„find the mistake“: the solution is a real sentence, also when the fix is more than one new word', () => {
  for (const e of c.exercises.filter((x) => x.type === 'error_detection')) {
    const shown = solutionWithTranslation(e)?.no ?? '';
    assert.ok(!/[()…]|streichen/.test(shown), `${e.id}: ${shown}`);
  }
  const neg = c.exercises.find((x) => x.id === 'g-negasjon.2');
  assert.equal(neg && solutionWithTranslation(neg)?.no, 'Jeg snakker ikke norsk');
});

test('most sentence exercises now have a translation', () => {
  const withSentence = c.exercises.filter((e) => ['cloze', 'word_order', 'error_detection', 'translation', 'dictation', 'speak'].includes(e.type));
  const translated = withSentence.filter((e) => solutionWithTranslation(e)?.de).length;
  assert.ok(translated / withSentence.length > 0.95, `${translated}/${withSentence.length}`);
});
