/** Norwegian course, review 2026-12-29: fair „find the mistake“, når/da, adjective rule, advent song, English corrections. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadContent } from '../../src/content/index.ts';
import { WORD_MISSING, WRONG_PLACE } from '../../src/content/builders.ts';
import { JULEKALENDER } from '../../src/content/julekalender.ts';
import { GRAMMAR_EN } from '../../src/content/grammar-more.ts';
import { grade, publicView } from '../../src/domain/grading.ts';
import { exerciseSchema, type Exercise } from '../../src/domain/exercise-schema.ts';
import { EN_FIXES } from '../../src/client/i18n/en-korrekturen.ts';
import { EN_LEARNING } from '../../src/client/i18n/en-learning.ts';

const c = loadContent();
const en = (de: string): string | undefined => EN_FIXES[de] ?? EN_LEARNING[de];
const findErrors = c.exercises.filter((e) => e.type === 'error_detection');
const sentenceOf = (e: Exercise): string => (e.payload as { tokens: string[] }).tokens.join(' ');
const bySentence = (s: string): Exercise => findErrors.find((e) => sentenceOf(e) === s) ?? assert.fail(`no exercise: ${s}`);
const result = (e: Exercise, word: string): string => grade(e, { index: (e.payload as { tokens: string[] }).tokens.indexOf(word) }).result;

test('Find the mistake: further positions count, and the schema keeps them inside the sentence', () => {
  const base = { id: 't.1', level: 'A1', skillId: 's', area: 'grammar', objective: 'o', instruction: 'i', hints: [], explanation: 'e', difficulty: 1, errorCategory: 'other', type: 'error_detection', payload: { tokens: ['Nå', 'jeg', 'spiser', 'frokost'] } };
  const ex = exerciseSchema.parse({ ...base, solution: { errorIndex: 1, correction: 'spiser', sentence: 'Nå spiser jeg frokost', also: [2] } });
  assert.equal(grade(ex, { index: 1 }).result, 'correct');
  assert.equal(grade(ex, { index: 2 }).result, 'correct');
  assert.equal(grade(ex, { index: 0 }).result, 'incorrect');
  assert.equal(grade(ex, { index: 3 }).result, 'incorrect');
  assert.equal(JSON.stringify(publicView(ex)).includes('also'), false, 'the public view does not give the positions away');
  assert.equal(exerciseSchema.safeParse({ ...base, solution: { errorIndex: 1, correction: 'x', also: [4] } }).success, false, 'outside the sentence');
  assert.equal(exerciseSchema.safeParse({ ...base, solution: { errorIndex: 1, correction: 'x', also: [0, 2, 3] } }).success, false, 'every word would be right');
});

test('Swapped words: both words count and the task asks for the wrong place', () => {
  const swapped: [string, string, string][] = [
    ['Jeg ikke snakker norsk', 'ikke', 'snakker'],
    ['Nå jeg spiser frokost', 'jeg', 'spiser'],
    ['I dag jeg jobber hjemme', 'jeg', 'jobber'],
    ['Om kvelden vi lager middag', 'vi', 'lager'],
    ['Hvor du bor', 'du', 'bor'],
    ['I går jeg pakket alle eskene', 'jeg', 'pakket'],
    ['Likevel jeg vil bo i Oslo', 'jeg', 'vil'],
    ['Hun sa at hun hadde ikke tid', 'hadde', 'ikke'],
    ['Jeg ringte legevakten fordi fastlegen var ikke på kontoret', 'var', 'ikke'],
    ['Hun meldte seg inn i fagforeningen fordi hun ville ikke stå alene', 'ville', 'ikke'],
  ];
  for (const [s, a, b] of swapped) {
    const e = bySentence(s);
    assert.equal(e.instruction, WRONG_PLACE, s);
    assert.equal(result(e, a), 'correct', `${s}: ${a}`);
    assert.equal(result(e, b), 'correct', `${s}: ${b}`);
    assert.equal(grade(e, { index: 0 }).result, 'incorrect', s);
  }
  // two words together are wrong: either one counts
  for (const [s, a, b] of [['Bergen er mer stor enn Stavanger', 'mer', 'stor'], ['I går har jeg spist fisk', 'har', 'spist']] as const) {
    assert.equal(result(bySentence(s), a), 'correct', s);
    assert.equal(result(bySentence(s), b), 'correct', s);
    assert.equal(grade(bySentence(s), { index: 0 }).result, 'incorrect', s);
  }
});

test('Missing word: the task says so, both neighbours count', () => {
  for (const [s, a, b] of [['Det kommer til regne', 'til', 'regne'], ['Det er vanskelig forstå norsk', 'vanskelig', 'forstå']] as const) {
    const e = bySentence(s);
    assert.equal(e.instruction, WORD_MISSING, s);
    assert.equal(result(e, a), 'correct', s);
    assert.equal(result(e, b), 'correct', s);
    assert.equal(grade(e, { index: 0 }).result, 'incorrect', s);
  }
  assert.ok(en(WRONG_PLACE) && en(WORD_MISSING), 'both tasks have an English version');
});

test('når is „wenn/wann“, da is „als“ – in German and in English', () => {
  const texts = JSON.stringify([c.lessons, c.grammar, c.vocabulary]);
  assert.equal(/når \(wenn\/als\)|wenn, als \(/.test(texts), false, 'når is no longer explained as „als“');
  const naar = c.vocabulary.find((v) => v.lemma === 'når' && v.pos === 'konj')!;
  assert.equal(naar.meaningDe.includes('als'), false);
  assert.ok(en(naar.meaningDe), 'English meaning of når');
  const a206 = c.lessons.find((l) => l.id === 'a2-06')!.intro.find((i) => i.heading === 'Nebensätze')!.body;
  assert.match(a206, /da \(als\)/);
  assert.match(a206, /den gang da – hver gang når/);
  assert.match(en(a206) ?? '', /den gang da – hver gang når/);
  const sub = c.grammar.find((g) => g.id === 'g-leddsetning')!;
  const all = sub.explanation.join('\n');
  assert.match(all, /\| da \| als \(einmal in der Vergangenheit\) \|/);
  assert.match(all, /den gang da – hver gang når/);
  for (const line of sub.explanation) assert.ok(GRAMMAR_EN[line] ?? en(line), `English: ${line.slice(0, 50)}`);
  assert.match(sub.explanation.map((l) => GRAMMAR_EN[l] ?? en(l)).join('\n'), /\| da \| when \(one event in the past\) \|/);
});

test('The gap „(wenn)“ and „Wenn du Zeit hast“ also take „når“', () => {
  const gap = c.exercises.find((e) => e.type === 'cloze' && (e.payload as { text: string }).text === '___ det regner, blir vi hjemme. (wenn)')!;
  for (const word of ['Hvis', 'Når', 'Om']) assert.equal(grade(gap, { blanks: [word] }).result, 'correct', word);
  assert.equal(grade(gap, { blanks: ['Fordi'] }).result, 'incorrect');
  assert.ok(en(gap.explanation), 'English explanation');
  const tr = c.exercises.find((e) => e.type === 'translation' && (e.payload as { source: string }).source === 'Wenn du Zeit hast, komm!')!;
  assert.equal(grade(tr, { text: 'Når du har tid, kom!' }).result, 'correct');
});

test('The adjective agrees with the noun – it does not „follow“ it', () => {
  const body = c.lessons.find((l) => l.id === 'a2-01')!.intro.find((i) => i.heading === 'Adjektive richtig anpassen')!.body;
  assert.match(body, /Das Adjektiv richtet sich nach dem Substantiv/);
  assert.match(en(body) ?? '', /The adjective agrees with the noun/);
  assert.equal(Object.values(EN_LEARNING).some((v) => v.includes('adjective follows the noun')), false);
});

test('Advent door 2: the song is by Sigurd Muri (Store norske leksikon), in German and in English', () => {
  const fact = JULEKALENDER.find((d) => d.day === 2)!.fact;
  assert.match(fact, /Adventslied „Nå tenner vi det første lys“ von Sigurd Muri/);
  assert.equal(fact.includes('Hagerup'), false);
  assert.match(en(fact) ?? '', /„Nå tenner vi det første lys“ by Sigurd Muri/);
});

test('English corrections: „dem“ is them, and no „like in English“ where English needs „do“', () => {
  assert.equal(en('Ich mag sie sehr gerne.'), 'I like them very much.');
  const questions = c.lessons.flatMap((l) => l.intro).find((i) => i.body.startsWith('**Fragewort – Verb – Subjekt**'))!.body;
  assert.match(en(questions) ?? '', /without „do“/);
  assert.equal(/like in English/i.test(en(questions) ?? ''), false);
  const negation = c.lessons.flatMap((l) => l.intro).find((i) => i.body.startsWith('**„ikke“ steht im Hauptsatz'))!.body;
  assert.match(en(negation) ?? '', /needs no „do“/);
  const contrast = c.grammar.find((g) => g.contrast.startsWith('Wie im Deutschen steht „nicht“'))!.contrast;
  assert.match(en(contrast) ?? '', /without „do“/);
});
