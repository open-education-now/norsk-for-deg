/** Check of a text without AI (1.6.0): every model text passes, typical mistakes are found, right sentences are left alone. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../../src/course/use-norwegian.ts';
import { german } from '../../src/course/german.ts';
import { norwegian } from '../../src/course/norwegian.ts';
import { checkWriting, findNeed, sentencesOf } from '../../src/domain/writing-check.ts';

test('every model text fulfils its own checklist and gets no hint', () => {
  for (const c of [norwegian, german])
    for (const m of c.writing) {
      assert.equal(m.needs?.length, m.checklist.length, `${m.id}: one entry per checklist item`);
      const r = checkWriting(m.model, c.id, m);
      assert.deepEqual(r.items.flatMap((x, i) => (x.ok === false ? [`${m.id}: ${m.checklist[i]}`] : [])), []);
      assert.deepEqual(r.hints, [], m.id);
      assert.ok(r.longEnough);
    }
});

test('right sentences of the courses get no hint', () => {
  for (const c of [norwegian, german]) {
    const content = c.loadContent();
    const texts = [...content.lessons.flatMap((l) => (l.reading ? [l.reading.text] : [])), ...content.vocabulary.flatMap((v) => v.examples.map((e) => e.no)), ...content.grammar.flatMap((g) => g.examples.map((e) => e.no))];
    const wrong = texts.flatMap((x) => checkWriting(x, c.id, null).hints.filter((h) => h.kind !== 'long' && h.kind !== 'start').map((h) => `${h.kind}: ${h.found}`));
    assert.deepEqual(wrong, [], c.id);
    assert.ok(texts.length > 1000);
  }
});

const hints = (text: string, lang: 'no' | 'de'): (string | null)[] => checkWriting(text, lang, null).hints.map((h) => ('better' in h ? h.better : h.kind));

test('Norwegian: verb second and „ikke“ in the subordinate clause', () => {
  assert.deepEqual(hints('I dag jeg jobber hjemme.', 'no'), ['I dag jobber jeg …']);
  assert.deepEqual(hints('Klokka åtte jeg tar bussen.', 'no'), ['Klokka åtte tar jeg …']);
  assert.deepEqual(hints('På lørdag, vi gikk på tur.', 'no'), ['På lørdag gikk vi …']);
  assert.deepEqual(hints('Jeg blir hjemme fordi jeg kan ikke komme.', 'no'), ['fordi jeg ikke kan']);
  assert.deepEqual(hints('Jeg blir hjemme fordi jeg ikke kan komme. I dag jobber jeg.', 'no'), []);
});

test('German: verb second, verb at the end, nouns', () => {
  assert.deepEqual(hints('Heute ich arbeite zu Hause.', 'de'), ['Heute arbeite ich …']);
  assert.deepEqual(hints('Am Montag ich habe keine Zeit.', 'de'), ['Am Montag habe ich …']);
  assert.deepEqual(hints('Ich bleibe hier, weil ich bin krank.', 'de'), ['weil ich krank bin']);
  assert.deepEqual(hints('Ich komme nicht, weil ich habe keine Zeit und bin müde.', 'de'), ['weil ich keine Zeit habe']);
  assert.deepEqual(hints('Ich habe keine zeit.', 'de'), ['Zeit']);
  assert.deepEqual(hints('Ich bin müde, weil ich habe arbeiten müssen. Ich frage dich, ob er kommt.', 'de'), []);
});

test('length, beginnings of sentences, numbers and abbreviations', () => {
  const m = norwegian.writing.find((x) => x.id === 'presentasjon')!;
  const r = checkWriting('Hei! jeg heter Per.', 'no', m);
  assert.equal(r.longEnough, false);
  assert.deepEqual(r.hints.map((h) => h.kind), ['start']);
  assert.equal(r.items[0]!.ok, true);
  assert.equal(r.items[1]!.ok, false);
  assert.equal(r.items[3]!.ok, null);
  assert.deepEqual(sentencesOf('Jeg har time 3. mai hos dr. Berg. Passer det?'), ['Jeg har time 3. mai hos dr. Berg.', 'Passer det?']);
  assert.equal(findNeed('Vi bor på Hamar', 'bor & hamar|oslo'), 'bor, Hamar');
  assert.equal(findNeed('arbor', 'bor'), null);
});
