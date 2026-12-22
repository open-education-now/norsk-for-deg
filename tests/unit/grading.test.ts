import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exerciseSchema, type Exercise } from '../../src/domain/exercise-schema.ts';
import { grade, publicView, matchAgainst } from '../../src/domain/grading.ts';
import { normalizeAnswer } from '../../src/domain/text.ts';

function ex(partial: Partial<Exercise> & Pick<Exercise, 'type' | 'payload' | 'solution'>): Exercise {
  return exerciseSchema.parse({
    id: 'test.' + partial.type,
    level: 'A0',
    skillId: 'a0.test',
    area: 'vocabulary',
    objective: 'Test',
    instruction: 'Test',
    explanation: 'Erklärung',
    difficulty: 1,
    errorCategory: 'vocabulary',
    ...partial,
  });
}

test('Normalisation: case, punctuation, whitespace, typographic apostrophes', () => {
  assert.equal(normalizeAnswer('  Hei,   jeg HETER Maxim! '), 'hei jeg heter maxim');
  assert.equal(normalizeAnswer('Hvordan går det?'), 'hvordan går det');
  assert.equal(normalizeAnswer('Ha det’s'), "ha det's");
  // NFC: å as a + combining ring
  assert.equal(normalizeAnswer('år'), 'år');
});

test('Translation: stored variants are accepted (AC-04)', () => {
  const e = ex({ type: 'translation', payload: { source: 'Ich heiße Maxim.', direction: 'de_no' }, solution: { accepted: ['Jeg heter Maxim.', 'Mitt navn er Maxim.'] } });
  assert.equal(grade(e, { text: 'jeg heter maxim' }).result, 'correct');
  assert.equal(grade(e, { text: 'Mitt navn er Maxim' }).result, 'correct');
  const wrong = grade(e, { text: 'Jeg er Maxim' });
  assert.equal(wrong.result, 'incorrect');
  assert.equal(wrong.reviewable, true);
  assert.deepEqual(wrong.correctAnswers, ['Jeg heter Maxim.', 'Mitt navn er Maxim.']);
});

test('æ/ø/å are not simply equated with a/o (UE-02)', () => {
  const e = ex({ type: 'translation', payload: { source: 'Ich wohne in Norwegen.', direction: 'de_no' }, solution: { accepted: ['Jeg bor i Norge.'] } });
  const e2 = ex({ type: 'translation', payload: { source: 'Ich verstehe.', direction: 'de_no' }, solution: { accepted: ['Jeg forstår.'] } });
  const r = grade(e2, { text: 'Jeg forstar' });
  assert.equal(r.result, 'almost');
  assert.equal(r.errorCategory, 'special_letters');
  assert.equal(grade(e2, { text: 'Jeg forstaar' }).result, 'almost');
  assert.equal(grade(e, { text: 'Jeg bor i Norge' }).result, 'correct');
});

test('Typo tolerance only for longer answers and not for endings', () => {
  assert.equal(matchAgainst('jeg kommer fra tyskand', ['Jeg kommer fra Tyskland.'], true).kind, 'typo');
  // huset vs husene: grammatically relevant → not a typo
  assert.equal(matchAgainst('jeg ser huse', ['Jeg ser huset.'], true).kind, 'none');
  assert.equal(matchAgainst('jeg har jobbe i dag', ['Jeg har jobbet i dag.'], true).kind, 'none');
});

test('Cloze: every gap separately, variants per gap', () => {
  const e = ex({ type: 'cloze', payload: { text: 'Jeg ___ i ___.' }, solution: { blanks: [['bor'], ['Bergen', 'Oslo']] } });
  assert.equal(grade(e, { blanks: ['bor', 'oslo'] }).result, 'correct');
  const half = grade(e, { blanks: ['bo', 'Bergen'] });
  assert.equal(half.result, 'incorrect');
  assert.equal(half.score, 0.5);
  assert.equal(half.details?.[0]?.ok, false);
});

test('Word order: order via shuffled tiles, solution only after the answer', () => {
  const e = ex({ type: 'word_order', payload: { tokens: ['I', 'dag', 'jobber', 'jeg'] }, solution: { accepted: ['I dag jobber jeg'] } });
  const view = publicView(e);
  assert.equal('solution' in view, false);
  const shown = view.view.tokens as string[];
  const order = ['I', 'dag', 'jobber', 'jeg'].map((t) => shown.indexOf(t));
  assert.equal(grade(e, { order }).result, 'correct');
  const wrongOrder = ['I', 'dag', 'jeg', 'jobber'].map((t) => shown.indexOf(t));
  assert.equal(grade(e, { order: wrongOrder }).result, 'incorrect');
  assert.equal(grade(e, { order: [0, 0, 1, 2] }).result, 'incorrect');
});

test('Word pairs: matching via the displayed order', () => {
  const pairs = [
    { left: 'hei', right: 'hallo' },
    { left: 'takk', right: 'danke' },
    { left: 'ja', right: 'ja' },
  ];
  const e = ex({ type: 'match_pairs', payload: { pairs }, solution: {} });
  const right = publicView(e).view.right as string[];
  const mapping = pairs.map((p) => right.indexOf(p.right));
  assert.equal(grade(e, { mapping }).result, 'correct');
  const r = grade(e, { mapping: [mapping[1] as number, mapping[0] as number, mapping[2] as number] });
  assert.equal(r.result, 'incorrect');
  assert.ok(Math.abs(r.score - 1 / 3) < 1e-9);
});

test('Multiple choice, error detection, noun inflection', () => {
  const mc = ex({ type: 'multiple_choice', payload: { question: '?', options: ['a', 'b', 'c'] }, solution: { correctIndex: 2 } });
  assert.equal(publicView(mc).view.options instanceof Array, true);
  assert.equal(grade(mc, { index: 2 }).result, 'correct');
  assert.equal(grade(mc, { index: 0 }).result, 'incorrect');
  const ed = ex({ type: 'error_detection', payload: { tokens: ['Jeg', 'har', 'jobbe', 'i', 'dag'] }, solution: { errorIndex: 2, correction: 'jobbet' } });
  assert.equal(grade(ed, { index: 2 }).result, 'correct');
  assert.match(grade(ed, { index: 1 }).correctAnswers[0] ?? '', /jobbet/);
  const noun = ex({
    type: 'noun_inflection',
    payload: { lemma: 'hus', meaning: 'Haus', labels: ['unbestimmt Sg.', 'bestimmt Sg.', 'unbestimmt Pl.', 'bestimmt Pl.'] },
    solution: { cells: [{ label: 'unbestimmt Sg.', accepted: ['et hus'] }, { label: 'bestimmt Sg.', accepted: ['huset'] }, { label: 'unbestimmt Pl.', accepted: ['hus'] }, { label: 'bestimmt Pl.', accepted: ['husene'] }] },
  });
  assert.equal(grade(noun, { cells: ['et hus', 'huset', 'hus', 'husene'] }).result, 'correct');
  const r = grade(noun, { cells: ['et hus', 'husen', 'hus', 'husene'] });
  assert.equal(r.result, 'incorrect');
  assert.equal(r.score, 0.75);
});

test('Schema rejects inconsistent exercises (UE-03)', () => {
  assert.throws(() => ex({ type: 'multiple_choice', payload: { question: '?', options: ['a', 'b'] }, solution: { correctIndex: 5 } }));
  assert.throws(() => ex({ type: 'cloze', payload: { text: 'Jeg ___ i ___.' }, solution: { blanks: [['bor']] } }));
  assert.throws(() => ex({ type: 'word_order', payload: { tokens: ['a', 'b'] }, solution: { accepted: ['a c'] } }));
});

test('0.23.2: notes in brackets in the solution do not have to be typed („Bitte sehr (beim Geben)“)', () => {
  assert.equal(matchAgainst('Bitte sehr', ['Bitte sehr (beim Geben)'], true).kind, 'exact');
  assert.equal(matchAgainst('bitte sehr', ['Bitte sehr (beim Geben)'], false).kind, 'exact');
  assert.equal(matchAgainst('Bitte', ['Bitte sehr (beim Geben)'], true).kind, 'none');
});

test('Word order: several right orders, commas only in the solution, a comma stays behind the corrected word (1.5.1)', () => {
  const e = ex({ type: 'word_order', payload: { tokens: ['Hvis', 'det', 'regner', 'blir', 'vi', 'hjemme'] }, solution: { accepted: ['Hvis det regner, blir vi hjemme', 'Vi blir hjemme hvis det regner'] } });
  const shown = publicView(e).view.tokens as string[];
  assert.ok(!shown.join('').includes(','), 'the tiles do not give away the comma');
  const order = (s: string): number[] => s.split(' ').map((w) => shown.findIndex((x) => x.toLowerCase() === w.toLowerCase()));
  for (const s of ['Hvis det regner blir vi hjemme', 'Vi blir hjemme hvis det regner']) assert.equal(grade(e, { order: order(s) }).result, 'correct', s);
  assert.equal(grade(e, { order: order('Hvis det regner vi blir hjemme') }).result, 'incorrect');
  const err = ex({ type: 'error_detection', payload: { tokens: ['Wenn', 'ich', 'du', 'bin,', 'würde', 'ich', 'schlafen'] }, solution: { errorIndex: 3, correction: 'wäre' } });
  assert.deepEqual(grade(err, { index: 3 }).correctAnswers, ['„bin“ → „wäre“: Wenn ich du wäre, würde ich schlafen']);
});
