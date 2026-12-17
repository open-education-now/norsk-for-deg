import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectLanguage, hasGermanPart, hasLanguagePart } from '../../src/domain/language.ts';

test('Language detection: Norwegian explanation (real model answer) is recognised', () => {
  assert.equal(detectLanguage('Du har jobbet er presens perfektum, som brukes om en handling som er fullført i fortiden, men med relevans for nåtiden.'), 'no');
  assert.equal(detectLanguage("Feil: 'jobbe' er infinitiv, men her trengs perfektum partisipp."), 'no');
});

test('Language detection: German explanation with Norwegian quotes stays German', () => {
  assert.equal(detectLanguage('Nach „har“ steht das Partizip Perfekt, also „jobbet“ statt „jobbe“.'), 'de');
  assert.equal(detectLanguage("'jobbe' ist der Infinitiv. Nach 'har' brauchst du das Partizip: 'jobbet'."), 'de');
});

test('Language detection: short texts are unclear and trigger no repair', () => {
  assert.equal(detectLanguage('Sehr gut!'), 'unclear');
  assert.equal(detectLanguage('Bra jobbet!'), 'unclear');
});

test('Language detection: English explanation is recognised as English, not as German or Norwegian', () => {
  assert.equal(detectLanguage('After „har“ you need the past participle, so „jobbet“ is correct and not „jobbe“.'), 'en');
  assert.equal(detectLanguage('The perfect tense is har + past participle, not the infinitive.'), 'en');
  // German and Norwegian explanations stay what they were
  assert.equal(detectLanguage('Nach „har“ steht das Partizip Perfekt, also „jobbet“ statt „jobbe“.'), 'de');
  assert.equal(detectLanguage('Du har jobbet er presens perfektum, som brukes om en handling som er fullført.'), 'no');
});

test('Bilingual answer contains an English part', () => {
  assert.equal(hasLanguagePart('Hei! Hvordan går det med deg?\n\nIn English: Hi! How are you? This is a typical greeting.', 'en'), true);
  assert.equal(hasLanguagePart('Hei! Hvordan går det med deg i dag?', 'en'), false);
});

test('Bilingual answer contains a German part', () => {
  assert.equal(hasGermanPart('Hei! Hvordan går det med deg?\n\nAuf Deutsch: Hallo! Wie geht es dir? Das ist eine typische Begrüßung.'), true);
  assert.equal(hasGermanPart('Hei! Hvordan går det med deg i dag?'), false);
});
