/** Review 2026-12-29, low findings of the German course outside the lessons: ordinals, generated drills, form training, dictionary. */
import '../../src/course/use-german.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NUMBER_WORDS } from '../../src/course/number-words.ts';
import { writeLike } from '../../src/domain/written-forms.ts';
import { loc } from '../../src/course/text.ts';
import { loadContent } from '../../src/content-de/index.ts';

const content = loadContent();
type Cloze = { text: string; wordBank?: string[] };
const clozes = (topic: string): { id: string; text: string; bank: string[]; right: string[] }[] =>
  content.grammar.find((g) => g.id === topic)!.exercises.filter((e) => e.type === 'cloze').map((e) => ({
    id: e.id, text: (e.payload as Cloze).text, bank: (e.payload as Cloze).wordBank ?? [], right: (e.solution as { blanks: string[][] }).blanks[0]!,
  }));
const drills = ['g-akkusativ', 'g-praep-akk', 'g-wechsel', 'g-praep-dat', 'g-dativ', 'g-genitiv', 'g-ein-kein', 'g-adj-best', 'g-adj-unbest'].flatMap(clozes);

test('German ordinals: „sechste“ is 6 like its neighbours (de-kurs-3-1)', () => {
  const ordinal = NUMBER_WORDS.de.ordinal;
  for (const w of ['sechste', 'sechsten', 'sechster', 'sechstes', 'sechstem']) assert.equal(ordinal(w), 'sechs', w);
  assert.equal(ordinal('fuenfte'), 'fuenf');
  assert.equal(ordinal('siebte'), 'sieben');
  assert.equal(ordinal('dritte'), 'drei');
  assert.equal(ordinal('achte'), 'acht');
  assert.equal(ordinal('sechzehnte'), 'sechzehn');
  assert.equal(ordinal('sechzigste'), 'sechzig');
  assert.equal(ordinal('sechsundzwanzigste'), 'sechsundzwanzig');
  assert.equal(ordinal('hundertsechste'), 'hundertsechs');
});

test('„6.“ and „sechste“ are the same answer, like „5.“ and „7.“', () => {
  for (const [word, digit] of [['sechste', '6.'], ['sechsten', '6.'], ['fünfte', '5.'], ['siebte', '7.'], ['sechsundzwanzigste', '26.']] as const) {
    const a = writeLike(`Heute ist der ${word} Mai.`, `Heute ist der ${digit} Mai.`, 'de');
    const b = writeLike(`Heute ist der ${word} Mai.`, `Heute ist der ${word} Mai.`, 'de');
    assert.equal(a.given, b.given, `${word} = ${digit}`);
  }
});

test('generated drills never ask for „bei dem / von dem / in dem“ (said as beim, vom, im) (de-kurs-2-3)', () => {
  const fused = drills.filter((d) => /(^| )(bei|von|in) ___ /.test(d.text) && d.right[0] === 'dem');
  assert.deepEqual(fused.map((d) => d.text), []);
});

test('the genitive topic generates genitive drills, „des“ is in the word list (de-kurs-2-6)', () => {
  const generated = clozes('g-genitiv').filter((d) => d.bank.length === 5);
  assert.equal(generated.length, 12);
  assert.deepEqual(generated.map((d) => d.id), Array.from({ length: 12 }, (_, i) => `g-genitiv.${i + 12}`));
  for (const d of generated) {
    assert.ok(d.bank.includes('des'), d.text);
    assert.ok(['der', 'des'].includes(d.right[0]!), d.text);
  }
  assert.ok(generated.some((d) => d.right[0] === 'des') && generated.some((d) => d.right[0] === 'der'));
  // masculine and neuter nouns carry their genitive ending
  for (const d of generated.filter((x) => x.right[0] === 'des')) assert.match(d.text, /___ \p{Lu}\p{L}+s[ .]/u, d.text);
});

test('two-way drill for „where to?“ is unambiguous; no baby, no „vor der Stadt“ (de-kurs-2-11, 2-16)', () => {
  assert.equal(drills.filter((d) => d.text.includes('versteckt sich')).length, 0);
  assert.ok(clozes('g-wechsel').some((d) => d.text.startsWith('Er stellt das Fahrrad hinter ___')));
  assert.deepEqual(drills.filter((d) => /___ Baby/.test(d.text) && !d.text.startsWith('Das ist für')).map((d) => d.text), []);
  assert.deepEqual(drills.filter((d) => /^Er steht vor ___ (Küche|Stadt)/.test(d.text)).map((d) => d.text), []);
  assert.equal(new Set(drills.map((d) => d.id)).size, drills.length);
  for (const topic of ['g-wechsel', 'g-praep-dat', 'g-genitiv']) {
    const texts = clozes(topic).map((d) => d.text);
    assert.equal(new Set(texts).size, texts.length, `${topic}: no sentence twice`);
  }
});

test('form training accepts the second correct verb form (de-kurs-2-4)', () => {
  const cells = (lemma: string): string[][] => {
    const e = content.exercises.find((x) => x.id === `form.${content.vocabulary.find((v) => v.lemma === lemma && v.pos === 'verb')!.id}`)!;
    return (e.solution as { cells: { accepted: string[] }[] }).cells.map((c) => c.accepted);
  };
  assert.deepEqual(cells('backen'), [['backt', 'bäckt'], ['backte', 'buk'], ['hat gebacken']]);
  assert.deepEqual(cells('schwimmen')[2], ['ist geschwommen', 'hat geschwommen']);
  assert.deepEqual(cells('stehen')[2], ['hat gestanden', 'ist gestanden']);
  assert.deepEqual(cells('einwenden').slice(1), [['wendete ein', 'wandte ein'], ['hat eingewendet', 'hat eingewandt']]);
  assert.deepEqual(cells('gehen'), [['geht'], ['ging'], ['ist gegangen']]);
});

test('dictionary: „der Grad“, and „die Band“ next to „das Band“ (de-kurs-3-2, 3-9)', () => {
  const by = (lemma: string) => content.vocabulary.filter((v) => v.lemma === lemma && v.pos === 'subst');
  assert.deepEqual(by('Grad').map((v) => v.forms[0]), ['der Grad']);
  assert.deepEqual(by('Band').map((v) => [v.id, v.forms[0], v.gender]), [['v.de.subst.band', 'das Band', 'n'], ['v.de.subst.band_die', 'die Band', 'f']]);
  assert.equal(new Set(content.vocabulary.map((v) => v.id)).size, content.vocabulary.length);
});

test('opposites of „laut“ belong to the adjective only (de-kurs-3-10)', () => {
  const laut = content.vocabulary.filter((v) => v.lemma === 'laut');
  assert.deepEqual(laut.find((v) => v.pos === 'adj')!.antonyms, ['leise', 'ruhig']);
  assert.equal(laut.find((v) => v.pos === 'prep')!.antonyms, undefined);
});

test('texts corrected in the review (de-kurs-2-8, 2-10, 2-12, 2-13, 2-15, 3-6)', () => {
  const all = content.grammar.flatMap((g) => g.exercises);
  const brot = all.find((e) => e.type === 'cloze' && (e.payload as Cloze).text === '___ Brot')!;
  assert.doesNotMatch(brot.explanation, /-chen/);
  assert.ok(all.some((e) => e.type === 'cloze' && (e.payload as Cloze).text.startsWith('Kannst du es ___ erklären?')));
  assert.ok(!all.some((e) => e.type === 'cloze' && (e.payload as Cloze).text.startsWith('Kannst du ___ es erklären?')));
  const surprise = all.find((e) => e.type === 'cloze' && (e.payload as Cloze).text === 'Das ist ___ eine Überraschung!')!;
  assert.ok(!(surprise.payload as Cloze).wordBank!.includes('mal'));
  const key = all.find((e) => e.type === 'multiple_choice' && (e.payload as { options: string[] }).options.includes('Wo ist der Schlüssel? Ich suche ihn.'))!;
  assert.deepEqual([...(key.payload as { options: string[] }).options].sort(), ['Wo ist der Schlüssel? Ich suche es.', 'Wo ist der Schlüssel? Ich suche ihn.']);
  const example = (id: string): string => loc(content.vocabulary.find((v) => v.id === id)!.examples[0]!.de, 'no');
  assert.match(example('v.de.det.sein'), /hans/);
  assert.match(example('v.de.det.dein'), /helga di\b/);
});
