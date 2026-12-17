/** Filters in the error journal (0.14.3). */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { categoriesOf, EMPTY_ERROR_FILTER, filterErrors, isFilterActive } from '../../src/client/lib/error-filter.ts';

const now = new Date('2026-12-04T12:00:00Z');
const days = (n: number): string => new Date(now.getTime() - n * 86_400_000).toISOString();
const items = [
  { id: 1, category: 'verb_past', source: 'exercise', createdAt: days(1), original: 'jeg har jobbe', correction: 'jeg har jobbet', explanation: 'Perfekt', instruction: null },
  { id: 2, category: 'plural', source: 'tutor', createdAt: days(10), original: 'to bil', correction: 'to biler', explanation: 'Plural nach Zahlen', instruction: null },
  { id: 3, category: 'special_letters', source: 'writing', createdAt: days(40), original: 'ga', correction: 'gå', explanation: 'å nicht durch a ersetzen', instruction: null },
  { id: 4, category: 'word_order_v2', source: 'exercise', createdAt: days(100), original: 'I dag jeg jobber', correction: 'I dag jobber jeg', explanation: 'V2', instruction: 'Bringe die Wörter in die richtige Reihenfolge.' },
];
const ids = (f: Partial<typeof EMPTY_ERROR_FILTER>): number[] => filterErrors(items, { ...EMPTY_ERROR_FILTER, ...f }, now).map((e) => e.id);

test('Without filters everything; topic, error type, source and period narrow it down', () => {
  assert.deepEqual(ids({}), [1, 2, 3, 4]);
  assert.equal(isFilterActive(EMPTY_ERROR_FILTER), false);
  assert.deepEqual(ids({ group: 'Verben' }), [1]);
  assert.deepEqual(ids({ group: 'Wörter & Schreibweise' }), [3]);
  assert.deepEqual(ids({ group: 'Verben', category: 'plural' }), [2], 'Fehlerart hat Vorrang vor dem Thema');
  assert.deepEqual(ids({ source: 'exercise' }), [1, 4]);
  assert.deepEqual(ids({ period: '7' }), [1]);
  assert.deepEqual(ids({ period: '30' }), [1, 2]);
  assert.deepEqual(ids({ period: '90' }), [1, 2, 3]);
  assert.ok(isFilterActive({ ...EMPTY_ERROR_FILTER, period: '30' }));
});

test('Search in original, correction, explanation and exercise – æ/ø/å stay letters of their own', () => {
  assert.deepEqual(ids({ query: 'BILER' }), [2]);
  assert.deepEqual(ids({ query: 'gå' }), [3]);
  assert.deepEqual(ids({ query: 'reihenfolge' }), [4]);
  assert.deepEqual(ids({ query: '  ' }), [1, 2, 3, 4]);
  assert.deepEqual(ids({ query: 'jobbet', source: 'tutor' }), [], 'Filter werden kombiniert');
});

test('Error types for the topic selection', () => {
  assert.deepEqual(categoriesOf('Verben'), ['verb_present', 'verb_past', 'modal_verb']);
  assert.ok(categoriesOf('').length > 15, 'ohne Thema alle Fehlerarten');
});
