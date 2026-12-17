/** Learning content in English (0.15.0): central replacement in API responses. */
import '../../src/course/use-norwegian.ts';
import { EN_PACK } from '../../src/client/i18n/en-pack.ts';
import { registerPack } from '../../src/client/i18n/registry.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { localizeContent, setContentName } from '../../src/client/i18n/content.ts';
import { EN_LEARNING } from '../../src/client/i18n/en-learning.ts';
import { setLangValue } from '../../src/client/i18n/index.ts';
import { loadContent } from '../../src/content/index.ts';
import { SOLUTION_DE } from '../../src/content/solution-translations.ts';
import { WRITING_MODELS } from '../../src/content/writing.ts';
import { GUIDED_DIALOGUES } from '../../src/content/dialogues.ts';
import { JULEKALENDER } from '../../src/content/julekalender.ts';
import { NORSKPROVE } from '../../src/content/norskprove.ts';
import { STORIES } from '../../src/content/stories.ts';
import { publicCulture } from '../../src/content/kultur.ts';
import { germanLeftover, isNorwegianSegment, quotedSegments } from '../norwegian-text.ts';

registerPack('en', EN_PACK);

const [de, en] = Object.entries(EN_LEARNING).find(([k]) => !k.includes('Maxim')) ?? ['', ''];

test('German stays unchanged, English only replaces known content texts', () => {
  assert.ok(de, 'en-learning.ts enthält Übersetzungen');
  const data = { a: de, list: [de, 'Jeg heter Kari.'], n: 3, nested: { x: de } };
  setLangValue('de');
  assert.deepEqual(localizeContent(data), data);
  setLangValue('en');
  assert.deepEqual(localizeContent(data), { a: en, list: [en, 'Jeg heter Kari.'], n: 3, nested: { x: en } });
  setLangValue('de');
});

test('personalised texts („Maxim“ → display name) are found', () => {
  const entry = Object.entries(EN_LEARNING).find(([k]) => k.includes('Maxim'));
  if (!entry) return; // no such translation generated yet
  setContentName('Kari');
  setLangValue('en');
  assert.equal(localizeContent(entry[0].split('Maxim').join('Kari')), entry[1].split('Maxim').join('Kari'));
  setLangValue('de');
  setContentName(null);
});

test('Translations: Norwegian in „…“ stays, German sentences in „…“ are translated, only real content texts', () => {
  const c = loadContent();
  const all = JSON.stringify([c.lessons, c.grammar, c.exercises, c.vocabulary, c.listening, c.speaking, c.norway, Object.values(SOLUTION_DE), WRITING_MODELS, GUIDED_DIALOGUES, JULEKALENDER, NORSKPROVE, STORIES.map((s) => s.teaser), publicCulture()]);
  for (const [k, v] of Object.entries(EN_LEARNING)) {
    for (const q of quotedSegments(k)) {
      // Norwegian stays unchanged; German in „…“ is translated – the English version is for non-German speakers (0.15.2)
      if (isNorwegianSegment(q)) assert.ok(v.includes(q), `„${q}“ fehlt in der Übersetzung von: ${k}`);
    }
    assert.equal(germanLeftover(k, v), null, `deutsche Reste in: ${v.slice(0, 80)}`);
    assert.ok(all.includes(JSON.stringify(k).slice(1, -1)), `kein Inhaltstext: ${k.slice(0, 60)}`);
  }
});

test('Norwegian or German in „…“ is recognised', () => {
  for (const no of ['Hvordan går det?', 'ikke', 'Ikke så verst', 'Takk for sist!', 'enn']) assert.equal(isNorwegianSegment(no), true, no);
  for (const de of ['Wie hast du es?', 'ganz gut', 'Wir gehen ins Kino.', 'Tschüss', 'nicht']) assert.equal(isNorwegianSegment(de), false, de);
});

test('Display name spelled differently than in the profile (the server turns „laura“ into „Laura“) – the sentence is translated anyway', () => {
  setContentName('laura');
  setLangValue('en');
  assert.equal(localizeContent('Ich heiße Laura.'), 'My name is Laura.');
  assert.equal(localizeContent('Ich heiße Anna-Lena Berg.'), 'My name is Anna-Lena Berg.');
  // nothing else is changed
  assert.equal(localizeContent('Hallo! Ich heiße Laura und mag Kaffee.'), 'Hallo! Ich heiße Laura und mag Kaffee.');
  setLangValue('de');
  setContentName(null);
});
