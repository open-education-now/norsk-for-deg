/** German course, review 2026-12-29 (level „niedrig“): lessons – texts, word lists and accepted answers. */
import '../../src/course/use-german.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadContent } from '../../src/content-de/index.ts';
import { grade } from '../../src/domain/grading.ts';
import type { Exercise } from '../../src/domain/exercise-schema.ts';

const c = loadContent();
const everything = JSON.stringify([c.lessons, c.exercises]);
const translation = (start: string): Exercise =>
  c.exercises.find((e) => e.type === 'translation' && (e.payload as { source: string }).source.includes(start)) ?? assert.fail(`no exercise: ${start}`);
const cloze = (start: string): { text: string; wordBank?: string[] } =>
  (c.exercises.find((e) => e.type === 'cloze' && (e.payload as { text: string }).text.startsWith(start)) ?? assert.fail(`no exercise: ${start}`)).payload as { text: string; wordBank?: string[] };
const reading = (id: string): string => c.lessons.find((l) => l.id === id || l.reading?.text.includes(id))?.reading?.text ?? assert.fail(`no text: ${id}`);

test('reading texts use the usual German wording', () => {
  for (const gone of ['an einer Baustelle', 'Alle Plätze sind besetzt', 'Er war 240 Euro', 'Können Sie bitte langsam sprechen', 'Swabian Alps']) {
    assert.equal(everything.includes(gone), false, gone);
  }
  assert.match(reading('Rafael'), /allein auf einer Baustelle gearbeitet/);
  assert.match(reading('Nordnetz'), /Alle Leitungen sind besetzt/);
  assert.match(reading('Nadia'), /Kannst du bitte langsam sprechen\?/);
});

test('the coat dialogue names both prices, so the comparison can be followed', () => {
  const text = reading('reine Wolle');
  assert.match(text, /Er kostet 210 Euro\./);
  assert.match(text, /Er hat 240 Euro gekostet\. Heute gibt es zwanzig Prozent Rabatt\./);
  assert.ok(240 * 0.8 < 210);
});

test('word lists leave exactly one defensible answer', () => {
  assert.deepEqual([...(cloze('Trotz ___ Schmerzen').wordBank ?? [])].sort(), ['das', 'der', 'die']);
  assert.deepEqual([...(cloze('Das ist ___ teuer, aber').wordBank ?? [])].sort(), ['obwohl', 'weil', 'zwar']);
});

test('the cooking pairs fit only one way', () => {
  const pairs = c.exercises.filter((e) => e.type === 'match_pairs').map((e) => (e.payload as { pairs: { left: string; right: string }[] }).pairs);
  const cooking = pairs.find((p) => p.some((x) => x.right === 'backen') && p.some((x) => x.right === 'mischen')) ?? assert.fail('no cooking pairs');
  assert.deepEqual(cooking.map((x) => x.left), ['die Zwiebel', 'das Wasser', 'der Kuchen', 'das Ei', 'der Salat']);
});

test('further correct German answers count', () => {
  const right: [string, string][] = [
    ['Nobody was injured.', 'Niemand war verletzt.'],
    ['Nobody was injured.', 'Niemand wurde verletzt.'],
    ['Do you have any questions for us?', 'Hast du noch Fragen an uns?'],
    ['Do you have any questions for us?', 'Haben Sie noch Fragen an uns?'],
    ['The share is thirty per cent.', 'Der Anteil ist dreißig Prozent.'],
    ['The fault has been remedied.', 'Der Fehler ist behoben.'],
  ];
  for (const [source, answer] of right) assert.equal(grade(translation(source), { text: answer }).result, 'correct', answer);
});

test('explanations: genitive of „Patient“, „nicht gern“, both past forms of „hängen“', () => {
  assert.match(everything, /des Patienten“, „des Kollegen“/);
  assert.equal(everything.includes('Not at all: „nicht gern“'), false);
  assert.equal(everything.includes('Ikke i det hele tatt: „nicht gern“'), false);
  assert.match(everything, /an der Wand gehangen/);
  assert.match(everything, /an die Wand gehängt/);
});

test('Norwegian and English translations say what the German says', () => {
  for (const gone of ['Det er altfor dyrt.', 'Han ber vennene sine.', 'Jeg synes filmen var kjedelig.', 'Det måtte du ha sagt til meg.', 'å falle ned fra skyene']) {
    assert.equal(everything.includes(gone), false, gone);
  }
  assert.ok(everything.includes('They have to sign here.'));
});
