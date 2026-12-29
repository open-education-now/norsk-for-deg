/** 1.2.1 (owner's feedback: voices in German dialogues do not always alternate): every person has a voice that fits, everywhere. */
import '../../src/course/use-german.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { course } from '../../src/course/current.ts';
import { dialogueSpeech, guidedCast, LEARNER, parseDialogue, readingSpeech } from '../../src/domain/dialogue.ts';
import { audioKey, dialogueKeys, prerenderAssignment, prerenderGender } from '../../src/domain/prerender.ts';
import { readingParts } from '../../src/domain/reading.ts';
import { speakerGender } from '../../src/domain/voice-gender.ts';

const voices = ['Frau A', 'Mann A', 'Frau B', 'Mann B', 'Frau C', 'Mann C'].map((label) => ({ id: label, label }));
const c = course().loadContent();

test('every speaker of the German course is known as a woman or a man and gets an own, fitting voice', () => {
  const dialogues: [string, string[]][] = [
    ...c.listening.map((s): [string, string[]] => [s.id, s.lines.map((l) => l.speaker)]),
    ...course().exams.flatMap((e) => e.listening.map((l): [string, string[]] => [l.title, l.lines.map((x) => x.speaker)])),
    ...[...c.lessons.flatMap((l) => readingParts(l.reading!).map((p) => ({ id: `${l.id} ${p.title}`, text: p.text }))), ...course().stories].flatMap((x): [string, string[]][] => {
      const lines = parseDialogue(x.text);
      return lines ? [[x.id, readingSpeech(lines).map((l) => l.speaker)]] : [];
    }),
    ...course().dialogues.map((d): [string, string[]] => [d.scenarioId, guidedCast(d.partner)]),
  ];
  assert.ok(dialogues.length > 30);
  for (const [id, cast] of dialogues) {
    const people = [...new Set(cast)];
    const a = prerenderAssignment(cast, voices);
    assert.equal(new Set(people.map((p) => a.get(p))).size, people.length, `${id}: two people with one voice`);
    for (const p of people.filter((x) => x && x !== LEARNER)) {
      assert.ok(speakerGender(p), `${id}: „${p}“ – woman or man? (domain/voice-gender.ts)`);
      assert.equal(prerenderGender(voices[a.get(p)!]!), speakerGender(p), `${id}: ${p}`);
    }
    if (people.length === 2) assert.equal(new Set(people.map((p) => prerenderGender(voices[a.get(p)!]!))).size, 2, `${id}: ${people.join(' / ')} sound alike`);
  }
});

test('exercises with several speakers are read with distributed voices – also „Frau Dr. Kern“', () => {
  const texts = c.exercises.map((e) => (e.payload as { listen?: unknown }).listen).filter((x): x is string => typeof x === 'string' && /\n/.test(x));
  assert.ok(texts.length > 10);
  for (const t of texts) assert.ok(dialogueSpeech(t), t.slice(0, 80));
  assert.deepEqual(dialogueSpeech('Frau Dr. Kern: Guten Tag.\nHerr Nowak: Hallo.')?.map((l) => l.speaker), ['Frau Dr. Kern', 'Herr Nowak']);
});

test('question and answer in one example are two people, a dash inside a sentence is not', () => {
  assert.deepEqual(dialogueSpeech('Kommst du nicht mit? – Doch!')?.map((l) => l.text), ['Kommst du nicht mit?', 'Doch!']);
  assert.equal(dialogueSpeech('Er stieg hinauf – und lag auf dem Boden.'), null);
});

test('one line of a dialogue keeps the voice it has in the whole dialogue', () => {
  const lines = [{ speaker: 'Petra', text: 'Hallo!' }, { speaker: 'Dieter', text: 'Guten Tag!' }];
  const all = dialogueKeys(lines, voices, () => true)!;
  const one = dialogueKeys([lines[1]!], voices, () => true, lines.map((l) => l.speaker))!;
  assert.deepEqual(one, [all[1]]);
  assert.notEqual(one[0], audioKey(voices[0]!.id, 'Guten Tag!'));
});
