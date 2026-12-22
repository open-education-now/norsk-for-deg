/** Dialogues in reading texts with speaker names (0.14.2). */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dialogueSpeech, parseDialogue, speakerOrder, withoutSpeakers } from '../../src/domain/dialogue.ts';
import { loadContent } from '../../src/content/index.ts';

test('„Name: text“ lines are recognised as a dialogue, narration lines and blank lines are kept', () => {
  const lines = parseDialogue(['Læreren spør.', '', 'Lærer: Hvor kommer du fra?', 'Amir: Fra Syria.', 'Magnus (lørdag): Hei!', 'Lærer: Fint.'].join('\n'))!;
  assert.deepEqual(lines.map((l) => l.kind), ['text', 'break', 'speaker', 'speaker', 'speaker', 'speaker']);
  assert.deepEqual(lines[4], { kind: 'speaker', speaker: 'Magnus (lørdag)', text: 'Hei!' });
  assert.deepEqual([...speakerOrder(lines).entries()], [['Lærer', 0], ['Amir', 1], ['Magnus', 2]]);
});

test('Normal texts are not restructured (too few dialogue lines, only one person, digits)', () => {
  assert.equal(parseDialogue('Tipp: Lies langsam.\nDas ist alles.'), null);
  assert.equal(parseDialogue('Kari: a\nKari: b\nKari: c'), null, 'nur eine Person');
  assert.equal(parseDialogue('Melding 1: «Hei»\nMelding 2: «Ja»\nMelding 3: «Nei»'), null);
});

test('Read aloud without speaker names', () => {
  assert.equal(withoutSpeakers('Knut: Hei!\nSilje: Hei, Knut!\nKnut: Ha det!'), 'Hei!\nHei, Knut!\nHa det!');
  assert.equal(withoutSpeakers('Ganz normaler Text.'), 'Ganz normaler Text.');
});

test('The dialogue reading texts of the lessons have speaker names – also in the translation', () => {
  const lessons = loadContent().lessons;
  for (const id of ['a0-01', 'a0-05', 'a1-07', 'a2-04', 'a2-06', 'b2-02']) {
    const r = lessons.find((l) => l.id === id)!.reading!;
    assert.ok(parseDialogue(r.text), `${id}: Text`);
    assert.ok(parseDialogue(r.translation), `${id}: Übersetzung`);
    assert.ok(!/^– /m.test(r.text), `${id}: keine Gedankenstriche ohne Namen mehr`);
  }
});

test('the sections of a report are no conversation (1.6.0)', () => {
  const report = 'Kl. 09.15 ble det meldt om brudd.\nÅrsak: Kartet var gammelt.\nTiltak: Kartene skal oppdateres.\nVurdering: Samarbeidet var godt.';
  assert.equal(parseDialogue(report), null);
  assert.equal(dialogueSpeech(report), null);
  assert.equal(withoutSpeakers(report), report); // the headings are read too
  assert.ok(parseDialogue('Kari: Hei!\nHåkon: Hei, Kari!\nKari: Hvordan går det?'));
});
