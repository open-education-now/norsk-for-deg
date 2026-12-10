/** Distribute voices by gender (0.15.2, feedback „the male counterpart is missing“). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assignVoices, speakerGender, voiceGender, voicePitch } from '../../src/domain/voice-gender.ts';

test('Gender from first names and voice names', () => {
  assert.equal(speakerGender('Kari'), 'f');
  assert.equal(speakerGender('Knut'), 'm');
  assert.equal(speakerGender('Lege'), null);
  assert.equal(voiceGender('Nora'), 'f');
  assert.equal(voiceGender('Henrik (Enhanced)'), 'm');
  assert.equal(voiceGender('Microsoft Finn Online (Natural) - Norwegian (Bokmål, Norway)'), 'm');
  assert.equal(voiceGender('Microsoft Pernille Online (Natural) - Norwegian (Bokmål, Norway)'), 'f');
  assert.equal(voiceGender('Google norsk'), null);
});

test('Woman and man get matching voices – regardless of the order', () => {
  const voices = [{ gender: 'f' as const }, { gender: 'm' as const }];
  const a = assignVoices(['Knut', 'Silje'], voices);
  assert.equal(a.get('Knut')!.voice, 1);
  assert.equal(a.get('Silje')!.voice, 0);
});

test('only one female voice: the man gets it with a lower pitch', () => {
  const a = assignVoices(['Silje', 'Knut'], [{ gender: 'f' }]);
  assert.equal(a.get('Knut')!.voice, 0);
  assert.ok(voicePitch(a.get('Knut')!.gender, 'f', a.get('Knut')!.shared) < 1);
  assert.equal(voicePitch(a.get('Silje')!.gender, 'f', a.get('Silje')!.shared), 1);
});

test('Device voice (female) and Piper (male) mixed', () => {
  const a = assignVoices(['Lege', 'Pasient', 'Kari', 'Ola'], [{ gender: 'm' }, { gender: 'm' }, { gender: 'f' }]);
  // roles without names: first female, then alternating
  assert.equal(a.get('Lege')!.voice, 2);
  assert.equal(a.get('Pasient')!.gender, 'm');
  assert.notEqual(a.get('Pasient')!.voice, 2);
});

test('every name keeps its voice, two people in a dialogue never share the same one (0.15.7)', () => {
  const voices = [{ gender: 'f' as const }, { gender: 'm' as const }, { gender: 'f' as const }, { gender: 'm' as const }, { gender: 'f' as const }, { gender: 'm' as const }];
  const a = assignVoices(['Kari', 'Knut'], voices);
  const b = assignVoices(['Kari', 'Ola'], voices);
  assert.equal(a.get('Kari')!.voice, b.get('Kari')!.voice);
  for (const d of [['Kari', 'Silje', 'Ingrid'], ['Ola', 'Per', 'Magnus']]) {
    const m = assignVoices(d, voices);
    const used = d.map((n) => m.get(n)!.voice);
    assert.equal(new Set(used).size, 3);
    for (const n of d) assert.equal(voices[m.get(n)!.voice]!.gender, m.get(n)!.gender);
  }
});
