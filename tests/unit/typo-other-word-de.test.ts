/** German course: typo tolerance never accepts an answer that is itself another word (review 2026-12-29, engineering-1 and -2). */
import '../../src/course/use-german.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchAgainst } from '../../src/domain/grading.ts';

const kind = (given: string, right: string, tolerance: 'no' | 'de'): string => matchAgainst(given, [right], tolerance).kind;

test('Meanings in English and Norwegian: another real word is wrong, not a typo', () => {
  for (const [given, right] of [['kjøre', 'kjøpe'], ['å kjøre', 'å kjøpe'], ['then', 'than'], ['wife', 'life'], ['cold', 'gold']]) {
    assert.equal(kind(given!, right!, 'de'), 'none', `${given} for ${right}`);
  }
  for (const [given, right] of [['beautifull', 'beautiful'], ['to undrstand', 'to understand'], ['å forstå', 'å forstå'].map((x, i) => (i ? x : 'å forsstå'))]) {
    assert.equal(kind(given!, right!, 'de'), 'typo', `${given} for ${right}`);
  }
});

test('German answers: another German word is wrong, a slip in a long word is still a typo', () => {
  assert.equal(kind('kaufen', 'laufen', 'no'), 'none');
  assert.equal(kind('Butter', 'Mutter', 'no'), 'none');
  assert.equal(kind('Ich kaufe eine Kertoffel', 'Ich kaufe eine Kartoffel', 'no'), 'typo');
});
