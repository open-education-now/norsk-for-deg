import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchAgainst, speechMatch, grade } from '../../src/domain/grading.ts';
import { exerciseSchema, type Exercise } from '../../src/domain/exercise-schema.ts';

const kind = (given: string, right: string, tolerance: 'no' | 'de' | false = 'no'): string => matchAgainst(given, [right], tolerance).kind;

function ex(partial: Pick<Exercise, 'type' | 'payload' | 'solution'>): Exercise {
  return exerciseSchema.parse({ id: 't', level: 'A0', skillId: 's', area: 'vocabulary', objective: 'x', instruction: 'x', explanation: 'x', difficulty: 1, errorCategory: 'vocabulary', ...partial });
}

test('The phone keyboard writes „50 kr“ for „femti kroner“ (owner’s report)', () => {
  for (const given of ['Det koster 50 kr.', 'Det koster 50 kr', 'Det koster 50kr', 'Det koster kr 50', 'Det koster 50,-', 'Det koster 50 kroner', 'Det koster femti kr']) {
    const m = matchAgainst(given, ['Det koster femti kroner.'], 'no');
    assert.deepEqual([m.kind, m.rewritten], ['exact', true], given);
    assert.equal(speechMatch(given, 'Det koster femti kroner.').ratio, 1, given);
  }
});

test('Another number stays wrong', () => {
  for (const given of ['Det koster 15 kr', 'Det koster 500 kr', 'Det koster femten kroner', 'Det koster 50 prosent', 'Det koster kr']) assert.equal(kind(given, 'Det koster femti kroner.'), 'none', given);
  assert.equal(kind('Huset ble bygd i 1890 av staten', 'Huset ble bygd i 1990 av staten'), 'none', 'a wrong year is not a typo');
  assert.equal(kind('Vi har 3 katter og 2 hunder', 'Vi har to katter og tre hunder'), 'none');
});

test('Large numbers, ordinals, decimals, abbreviations', () => {
  const same: [string, string][] = [
    ['Det koster 1 250 kr', 'Det koster tusen to hundre og femti kroner.'],
    ['Jeg er 21 år', 'Jeg er tjueen år.'],
    ['Vi feirer 17. mai', 'Vi feirer syttende mai.'],
    ['Den 23. juni', 'Den tjuetredje juni'],
    ['Det er 2,5 km', 'Det er to og en halv kilometer'],
    ['Det tar 20 min.', 'Det tar tjue minutter.'],
    ['Det tar 1 time', 'Det tar en time.'],
    ['Det er 10 % rabatt', 'Det er ti prosent rabatt.'],
    ['Det er 20 °C ute', 'Det er tjue grader ute.'],
    ['Jeg liker f.eks. fisk', 'Jeg liker for eksempel fisk.'],
    ['Jeg har sju bøker', 'Jeg har syv bøker.'],
  ];
  for (const [given, right] of same) assert.equal(kind(given, right), 'exact', given);
  assert.equal(kind('Vi feirer sytten mai', 'Vi feirer syttende mai.'), 'none', 'sytten is not syttende');
  assert.equal(kind('Det er min bil', 'Det er minutter bil'), 'none', '„min“ is a word of its own');
  assert.equal(kind('nok', 'krone'), 'none', '„nok“ also means „enough“');
  assert.equal(kind('Det koster NOK 50', 'Det koster femti kroner.'), 'exact');
});

test('Times', () => {
  for (const given of ['Klokka er 15.30', 'Klokka er 3:30', 'Klokka er halv 4']) assert.equal(kind(given, 'Klokka er halv fire.'), 'exact', given);
  assert.equal(kind('Klokka er 4.30', 'Klokka er halv fire.'), 'none', 'halv fire is not 4.30');
  assert.equal(kind('Klokka er 2.50', 'Klokka er ti på tre.'), 'exact');
  assert.equal(kind('Klokka er 9.15', 'Klokka er kvart over ni.'), 'exact');
  assert.equal(kind('Vi møtes kl. 15.00', 'Vi møtes klokka tre.'), 'exact');
});

test('Where the word itself is asked for, a digit is not enough', () => {
  assert.equal(kind('50', 'femti'), 'written');
  assert.equal(kind('50', 'fünfzig', 'de'), 'exact', 'the meaning is understood');
  assert.equal(kind('1', 'en'), 'none');
  assert.equal(kind('Jeg har 1 bil', 'Jeg har en bil.'), 'none', 'the article shows the gender');
  assert.equal(speechMatch('Jeg har 1 bil', 'Jeg har en bil.').ratio, 1, 'speech recognition chooses the digit itself');
  const gap = grade(ex({ type: 'cloze', payload: { text: 'Det koster ___ kroner.' }, solution: { blanks: [['femti']] } }), { blanks: ['50'] });
  assert.equal(gap.result, 'almost');
  assert.match(gap.note ?? '', /femti/);
});

test('The answer shows how the solution writes it', () => {
  const r = grade(ex({ type: 'translation', payload: { source: 'Es kostet fünfzig Kronen.', direction: 'de_no' }, solution: { accepted: ['Det koster femti kroner.'] } }), { text: 'Det koster 50 kr' });
  assert.equal(r.result, 'correct');
  assert.equal(r.note, 'Richtig – in der Lösung steht: „Det koster femti kroner.“.');
});
