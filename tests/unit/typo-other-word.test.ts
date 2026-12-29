/** Typo tolerance never accepts an answer that is itself another word (review 2026-12-29, engineering-1 and -2). */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchAgainst } from '../../src/domain/grading.ts';

const kind = (given: string, right: string, tolerance: 'no' | 'de'): string => matchAgainst(given, [right], tolerance).kind;

test('Meanings: another real word is wrong, not a typo', () => {
  for (const [given, right] of [['Hand', 'Hund'], ['Maus', 'Haus'], ['lesen', 'leben'], ['then', 'than'], ['wife', 'life'], ['kaufen', 'laufen'], ['Butter', 'Mutter'], ['Fisch', 'Tisch'], ['nicht', 'Nacht'], ['wann', 'wenn']]) {
    assert.equal(kind(given!, right!, 'de'), 'none', `${given} for ${right}`);
  }
});

test('Meanings: real typos stay tolerated', () => {
  for (const [given, right] of [['weis', 'weiß'], ['ich weis', 'Ich weiß'], ['Strase', 'Straße'], ['nach hasue', 'nach Hause'], ['Huas', 'Haus'], ['Hauss', 'Haus'], ['beautifull', 'beautiful'], ['kaufn', 'kaufen'], ['kaugen', 'kaufen'], ['Entschludigung', 'Entschuldigung']]) {
    assert.equal(kind(given!, right!, 'de'), 'typo', `${given} for ${right}`);
  }
});

test('Norwegian answers: another Norwegian word is wrong, a slip in a long word is still a typo', () => {
  assert.equal(kind('kjøper', 'kjører', 'no'), 'none');
  assert.equal(kind('Jeg kjøper bil', 'Jeg kjører bil', 'no'), 'none');
  assert.equal(kind('jeg kommer fra tyskand', 'Jeg kommer fra Tyskland.', 'no'), 'typo');
  assert.equal(kind('biblotek', 'bibliotek', 'no'), 'typo');
});
