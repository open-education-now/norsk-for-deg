import '../../src/course/use-german.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchAgainst } from '../../src/domain/grading.ts';

const kind = (given: string, right: string, tolerance: 'no' | 'de' = 'no'): string => matchAgainst(given, [right], tolerance).kind;

test('German: numbers, prices, times, dates and abbreviations', () => {
  const same: [string, string][] = [
    ['Das kostet 25 €', 'Das kostet fünfundzwanzig Euro.'],
    ['Das kostet 1 €', 'Das kostet einen Euro.'],
    ['Es ist 15:30 Uhr', 'Es ist halb vier.'],
    ['Es ist 1 Uhr', 'Es ist ein Uhr.'],
    ['Der Bus kommt um 13:45 Uhr', 'Der Bus kommt um Viertel vor zwei.'],
    ['Er kommt am 3. Mai', 'Er kommt am dritten Mai.'],
    ['Es wurde neunzehnhundertneunzig gebaut', 'Es wurde 1990 gebaut.'],
    ['Der Zug hat 20 Min. Verspätung', 'Der Zug hat zwanzig Minuten Verspätung.'],
    ['Das ist z. B. gut', 'Das ist zum Beispiel gut.'],
  ];
  for (const [given, right] of same) assert.equal(kind(given, right), 'exact', given);
  assert.equal(kind('I have 3 books', 'I have three books.', 'de'), 'exact');
  assert.equal(kind('Jeg har 3 bøker', 'Jeg har tre bøker.', 'de'), 'exact');
});

test('German: what is being practised stays necessary', () => {
  assert.equal(kind('Ich habe 1 Hund', 'Ich habe einen Hund.'), 'none');
  assert.equal(kind('am dritte Mai', 'am dritten Mai'), 'none');
  assert.equal(kind('Es ist 4:30 Uhr', 'Es ist halb vier.'), 'none');
  assert.equal(kind('Das Museum wurde 1890 gebaut', 'Das Museum wurde 1990 gebaut.'), 'none');
  assert.equal(kind('12', 'zwölf'), 'written');
});
