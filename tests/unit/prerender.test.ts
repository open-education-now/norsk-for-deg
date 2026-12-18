/** 0.23.0: recordings of the phone app – same keys and voice distribution in the script and in the app. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { audioFile, audioKey, dialogueKeys, prerenderAssignment, prerenderGender, spokenText } from '../../src/domain/prerender.ts';
import { dialogueSpeech } from '../../src/domain/dialogue.ts';

const voices = [
  { id: 'nvcc#1', label: 'Frau 1 (Nvcc)' },
  { id: 'talesyntese', label: 'Mann 1 (Talesyntese)' },
  { id: 'nvcc#8', label: 'Frau 2 (Nvcc)' },
  { id: 'nvcc#6', label: 'Mann 2 (Nvcc)' },
];

test('Keys: markup and whitespace do not matter, voice and text do', () => {
  assert.equal(spokenText(' Hei   **du**! '), 'Hei du!');
  assert.equal(audioKey('nvcc#1', 'Hei **du**!'), audioKey('nvcc#1', ' Hei  du! '));
  assert.notEqual(audioKey('nvcc#1', 'Hei!'), audioKey('nvcc#8', 'Hei!'));
  assert.match(audioKey('nvcc#1', 'Hei!'), /^[0-9a-f]{16}$/);
});

test('Dialogues: women get a female, men a male recording voice, each person their own', () => {
  assert.equal(prerenderGender(voices[0]!), 'f');
  assert.equal(prerenderGender(voices[1]!), 'm');
  const a = prerenderAssignment(['Kari', 'Ola', 'Silje', 'Kari'], voices);
  assert.equal(prerenderGender(voices[a.get('Kari')!]!), 'f');
  assert.equal(prerenderGender(voices[a.get('Silje')!]!), 'f');
  assert.equal(prerenderGender(voices[a.get('Ola')!]!), 'm');
  assert.notEqual(a.get('Kari'), a.get('Silje'));
});

test('A dialogue is played from recordings only if every line exists', () => {
  const lines = dialogueSpeech('Kari: Hei!\nOla: Hei, Kari!\nKari: Hvordan går det?')!;
  assert.equal(lines.length, 3);
  const a = prerenderAssignment(lines.map((l) => l.speaker), voices);
  const all = new Set(lines.map((l) => audioKey(voices[a.get(l.speaker)!]!.id, l.text)));
  assert.deepEqual(dialogueKeys(lines, voices, (k) => all.has(k))?.length, 3);
  const missing = [...all].slice(1);
  assert.equal(dialogueKeys(lines, voices, (k) => missing.includes(k)), null);
  assert.equal(dialogueKeys(lines, [], () => true), null);
});

test('1.2.0: a recording made again is requested with its revision, all others as before', () => {
  assert.equal(audioFile('abc'), 'abc.mp3');
  assert.equal(audioFile('abc', { xyz: '1' }), 'abc.mp3');
  assert.equal(audioFile('abc', { abc: '1a2b3c4d' }), 'abc.mp3?r=1a2b3c4d');
});
