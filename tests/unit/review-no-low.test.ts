/** Norwegian course, review 2026-12-29, low findings: accepted translations, unambiguous tasks, genders, translations. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadContent } from '../../src/content/index.ts';
import { EXAMPLES_NO } from '../../src/content/examples-no.ts';
import { SOLUTION_DE } from '../../src/content/solution-translations.ts';
import { grade } from '../../src/domain/grading.ts';
import type { Exercise } from '../../src/domain/exercise-schema.ts';
import { EN_FIXES } from '../../src/client/i18n/en-korrekturen.ts';
import { EN_LEARNING } from '../../src/client/i18n/en-learning.ts';

const c = loadContent();
const en = (de: string): string | undefined => EN_FIXES[de] ?? EN_LEARNING[de];
const all = JSON.stringify(c);
const translation = (source: string): Exercise =>
  c.exercises.find((e) => e.type === 'translation' && JSON.stringify(e.payload).includes(source)) ?? assert.fail(`no exercise: ${source}`);
const withText = (part: string): Exercise => c.exercises.find((e) => JSON.stringify(e.payload).includes(part)) ?? assert.fail(`no exercise: ${part}`);
const tokens = (sentence: string): Exercise =>
  c.exercises.find((e) => e.type === 'error_detection' && (e.payload as { tokens: string[] }).tokens.join(' ') === sentence) ?? assert.fail(`no exercise: ${sentence}`);

test('Other correct translations into Norwegian count', () => {
  const cases: [string, string[]][] = [
    ['Ich habe Kopfschmerzen.', ['Jeg har vondt i hodet.', 'Jeg har hodepine.']],
    ['Ich habe Bauchschmerzen.', ['Jeg har vondt i magen.', 'Jeg har magesmerter.', 'Jeg har magevondt.']],
    ['Gute Norwegischkenntnisse sind eine Voraussetzung.', ['Gode norskkunnskaper er et krav.', 'Gode norskkunnskaper er en forutsetning.']],
    ['Dann dusche ich.', ['Så dusjer jeg.', 'Deretter dusjer jeg.', 'Etterpå dusjer jeg.', 'Da dusjer jeg.']],
  ];
  for (const [source, answers] of cases) {
    const ex = translation(source);
    for (const text of answers) assert.equal(grade(ex, { text }).result, 'correct', text);
  }
  assert.notEqual(grade(translation('Dann dusche ich.'), { text: 'Så jeg dusjer.' }).result, 'correct', 'wrong word order stays wrong');
});

test('Tasks with two possible readings say which one is meant, in German and in English', () => {
  const tasks = [
    withText('Jonas ___ Nora i barnehagen klokka fire.'),
    withText('Om morgenen ___ han henne i barnehagen.'),
    tokens('Hun er stolt av dialekten hennes'),
    tokens('Han setter meg ved vinduet'),
  ];
  const standard = new Set(['Welches Wort ist falsch? Wähle es aus.', 'Wähle das passende Wort aus der Wortliste für die Lücke.']);
  for (const ex of tasks) {
    assert.equal(standard.has(ex.instruction), false, ex.instruction);
    assert.ok(en(ex.instruction), `English missing: ${ex.instruction}`);
  }
});

test('Explanations: stå opp, ett/et, typical mistake, genders and time expressions', () => {
  assert.equal(all.includes('Trennbare Verben bleiben zusammen hinter dem Subjekt'), false);
  assert.ok(all.includes('Der Artikel „ein“ heißt bei diesen Wörtern „et“'));
  assert.ok(en('Als Zahl vor et-Wörtern: ett (ett år). Der Artikel heißt et.'));
  const future = c.grammar.flatMap((g) => g.commonErrors);
  assert.equal(future.some((m) => m.wrong === 'Det vil regne i morgen.'), false, 'a correct sentence is not listed as a mistake');
  assert.ok(future.some((m) => m.wrong === 'Det kommer til regne i morgen.' && m.right === 'Det kommer til å regne i morgen.'));
  assert.equal(all.includes('„en avis“ (die Zeitung)'), false);
  assert.ok(all.includes('i sommer (diesen Sommer)'));
  assert.equal(all.includes('i mai, i 2020, i sommer'), false);
});

test('Words: kvart is masculine, vest (the direction) is not „en vest“, morgen has a sentence about the morning', () => {
  const word = (lemma: string) => c.vocabulary.filter((v) => v.lemma === lemma && v.pos === 'subst');
  assert.deepEqual(word('kvart').map((v) => v.gender), ['m']);
  assert.deepEqual(word('vest').map((v) => v.gender), ['n']);
  assert.ok(EXAMPLES_NO.includes('morgen.subst | Det var en kald [morgen]. |'));
  assert.equal(EXAMPLES_NO.includes('I [morgen] blåser det mye.'), false);
});

test('Translations follow the Norwegian text', () => {
  assert.ok(all.includes('Sofie spielt mit der Katze der Großeltern.'));
  assert.equal(all.includes('Sie wird sieben Jahre alt.'), false);
  assert.equal(all.includes('nach Lofoten'), false);
  assert.equal(SOLUTION_DE['Hvis vi hadde mer tid, ville vi reist til Lofoten'], 'Wenn wir mehr Zeit hätten, würden wir auf die Lofoten reisen.');
  assert.ok(EXAMPLES_NO.includes('Do you have anything available next week?'));
  assert.ok(EXAMPLES_NO.includes('David chose the black one. | David wählte die schwarze.'));
});
