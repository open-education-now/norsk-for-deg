/**
 * Interface language: every fixed text in t()/tr()/useDocumentTitle() has an English translation,
 * placeholders and server messages are translated, learning content stays unchanged.
 */
import '../../src/course/use-norwegian.ts';
import { EN_PACK } from '../../src/client/i18n/en-pack.ts';
import { registerPack } from '../../src/client/i18n/registry.ts';
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { usedKeys } from '../ui-keys.ts';
import { norwegian } from '../../src/course/norwegian.ts';
import { EN } from '../../src/client/i18n/en.ts';
import { loadContent } from '../../src/content/index.ts';
import { initialLang, setLangValue, t, tText, translated } from '../../src/client/i18n/index.ts';

registerPack('en', EN_PACK);

after(() => setLangValue('de'));

test('every fixed interface text has an English translation', () => {
  const keys = usedKeys('no');
  assert.ok(keys.size > 500, `nur ${keys.size} Schlüssel gefunden – Suche defekt?`);
  const missing = [...keys].filter(([k]) => EN[k] === undefined).map(([k, f]) => `${f}: ${k}`);
  assert.deepEqual(missing, []);
});

test('Headings of every lesson, every level and every listening text have an English translation', () => {
  const content = loadContent();
  const levelTexts = norwegian.levels.flatMap((l) => [l.title, l.description]);
  const texts = [
    ...levelTexts,
    ...content.lessons.flatMap((l) => [l.topic, l.subtitle, ...l.objectives]),
    ...content.listening.map((i) => i.topic),
  ];
  const missing = [...new Set(texts)].filter((k) => EN[k] === undefined);
  assert.deepEqual(missing, []);
});

test('Headings in grammar, vocabulary, Norway, listening, speaking and above every exercise are translated', () => {
  const c = loadContent();
  const texts = [
    ...c.grammar.flatMap((g) => [g.title, g.category]),
    ...c.vocabulary.map((v) => v.topic),
    ...c.norway.flatMap((w) => [w.title, w.subtitle, ...w.phrases.map((p) => p.situation), ...w.roleplays.map((r) => r.title), ...w.writingTasks.map((x) => x.title)]),
    ...c.listening.map((l) => l.situation),
    ...c.speaking.map((s) => s.title),
    ...c.speakingScenarios.flatMap((s) => [s.title, s.description]),
    ...[...c.exercises, ...c.lessons.flatMap((l) => l.exercises)].map((e) => e.objective),
  ];
  setLangValue('en');
  // via t() so that patterns like „Hörverstehen: {0}“ also count
  const missing = [...new Set(texts)].filter((k) => t(k) === k && EN[k] === undefined);
  assert.deepEqual(missing, []);
});

test('English translations keep their placeholders', () => {
  const ph = (s: string): string[] => (s.match(/\{\w+\}/g) ?? []).sort();
  const wrong = Object.entries(EN).filter(([de, en]) => ph(de).join() !== ph(en).join()).map(([de]) => de);
  assert.deepEqual(wrong, []);
});

test('German is unchanged, English translates and fills in placeholders', () => {
  setLangValue('de');
  assert.equal(t('Übersicht'), 'Übersicht');
  assert.equal(t('Noch {0} Min. bis zum Ziel.', { 0: 5 }), 'Noch 5 Min. bis zum Ziel.');
  setLangValue('en');
  assert.equal(t('Übersicht'), 'Overview');
  assert.equal(t('Noch {0} Min. bis zum Ziel.', { 0: 5 }), '5 min left to reach your goal.');
  // spaces at the edges (JSX sentence parts) are kept
  assert.equal(t(' von '), ' of ');
  // unknown texts appear in German
  assert.equal(t('Ein Satz ohne Übersetzung'), 'Ein Satz ohne Übersetzung');
});

test('finished texts from the server are translated via patterns', () => {
  setLangValue('en');
  assert.equal(t('Das Passwort braucht mindestens 8 Zeichen.'), 'The password needs at least 8 characters.');
  assert.equal(t('Lektion „Hei!“ beginnen.'), 'Start lesson “Hei!”.');
  assert.equal(t('Hören: På kafé'), 'Listening: På kafé');
  assert.equal(t('A1 · Lektion 3'), 'A1 · Lesson 3');
  assert.equal(
    tText('Viele fällige Wiederholungen – Wiederholungsanteil erhöht. 4 fällige Karte(n) priorisiert.'),
    'Many reviews due – review share increased. 4 due card(s) prioritised.',
  );
});

test('learning content is not half translated', () => {
  setLangValue('en');
  // short patterns like „{0} Tage“ only match numbers
  assert.equal(t('zwei Tage'), 'zwei Tage');
  assert.equal(t('3 Tage'), '3 days');
  // the lesson summary (content) stays German, the result sentence is translated
  assert.equal(tText('Du kannst dich vorstellen. Ergebnis: 80 %.'), 'Du kannst dich vorstellen. Result: 80 %.');
});

test('label lists are translated when read', () => {
  const labels = translated({ vocabulary: 'Wortschatz' });
  setLangValue('de');
  assert.equal(labels.vocabulary, 'Wortschatz');
  setLangValue('en');
  assert.equal(labels.vocabulary, 'Vocabulary');
});

test('Start language: account default, otherwise English (first language of the course)', () => {
  // without a browser (no window) only the account default and the fallback apply
  assert.equal(initialLang('en'), 'en');
  assert.equal(initialLang(null), 'en');
  assert.equal(initialLang('fr'), 'en');
});
