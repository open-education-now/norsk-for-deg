/** CSV import of own words (V-03, 0.14.0). */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IMPORT_MAX_ROWS, parseCsv, parseVocabularyCsv } from '../../src/domain/csv-import.ts';

test('CSV: quotes, doubled "" and line breaks in a field', () => {
  assert.deepEqual(parseCsv('a;"b;c";"d ""x"""\r\n"zwei\nZeilen";e\n', ';'), [['a', 'b;c', 'd "x"'], ['zwei\nZeilen', 'e']]);
});

test('Simple Excel list without header: articles and „å“ are recognised', () => {
  const r = parseVocabularyCsv('en bil;Auto\nå lese;lesen\nstor;groß\nei bok;Buch\n;leer\n');
  assert.deepEqual(r.items.map((i) => [i.lemma, i.pos, i.gender, i.meaningDe]), [
    ['bil', 'subst', 'm', 'Auto'],
    ['å lese', 'verb', null, 'lesen'],
    ['stor', 'phrase', null, 'groß'],
    ['bok', 'subst', 'f', 'Buch'],
  ]);
  assert.deepEqual(r.errors, [{ line: 5, reason: 'Wort oder Bedeutung fehlt.' }]);
});

test('Header with comma and Excel BOM; the own export format is read back in', () => {
  const excel = parseVocabularyCsv('\uFEFFNorwegisch,Deutsch,Notiz\nhus,Haus,wichtig\n');
  assert.deepEqual(excel.items.map((i) => [i.lemma, i.meaningDe, i.note]), [['hus', 'Haus', 'wichtig']]);
  const exported = parseVocabularyCsv('\uFEFFlemma;wortart;genus;bedeutung;formen;notiz\n"hus";"subst";"n";"Haus";"et hus | huset | hus | husene";""\n');
  const it = exported.items[0]!;
  assert.equal(it.pos, 'subst');
  assert.equal(it.gender, 'n');
  assert.deepEqual(it.forms, ['et hus', 'huset', 'hus', 'husene']);
});

test('Tab separated, upper limit of 500 words', () => {
  assert.equal(parseVocabularyCsv('takk\tdanke\n').items[0]!.meaningDe, 'danke');
  const big = Array.from({ length: IMPORT_MAX_ROWS + 3 }, (_, i) => `ord${i};Wort${i}`).join('\n');
  const r = parseVocabularyCsv(big);
  assert.equal(r.items.length, IMPORT_MAX_ROWS);
  assert.equal(r.errors.length, 1);
  assert.match(r.errors[0]!.reason, /Mehr als 500/);
  assert.deepEqual(parseVocabularyCsv('   \n').errors, [{ line: 1, reason: 'Keine Wörter gefunden.' }]);
});
