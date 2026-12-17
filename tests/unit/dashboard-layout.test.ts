/** Arrangeable overview (0.20.0): order, hiding, repair of stored layouts, balanced columns. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyCards, DASHBOARD_CARDS, DEFAULT_LAYOUT, moveCard, normalizeLayout, setHidden, splitColumns } from '../../src/client/lib/dashboard-layout.ts';

test('Default: actionable cards first, skill bars hidden', () => {
  const l = normalizeLayout(null);
  assert.deepEqual(l, DEFAULT_LAYOUT);
  assert.deepEqual(l.order.slice(0, 4), ['today', 'nextLesson', 'reviews', 'daily']);
  assert.deepEqual(l.hidden, ['areas']);
});

test('Stored layouts are repaired: unknown and duplicate cards dropped, missing ones added at their place', () => {
  const l = normalizeLayout({ order: ['radio', 'today', 'radio', 'gibtsnicht', 'progress'], hidden: ['radio', 'today', 'quatsch'] });
  assert.equal(l.order.length, DASHBOARD_CARDS.length);
  // the own order stays: radio before today before progress
  assert.ok(l.order.indexOf('radio') < l.order.indexOf('today') && l.order.indexOf('today') < l.order.indexOf('progress'));
  // "today" can never be hidden
  assert.deepEqual(l.hidden, ['radio']);
  // a card added later appears right after the card that precedes it by default
  const old = normalizeLayout({ order: DASHBOARD_CARDS.filter((x) => x !== 'calendar'), hidden: [] });
  assert.equal(old.order.indexOf('calendar'), old.order.indexOf('daily') + 1);
  assert.deepEqual(normalizeLayout('kaputt'), DEFAULT_LAYOUT);
});

test('Moving up/down swaps with the neighbour among the available cards', () => {
  const l = normalizeLayout(null);
  const up = moveCard(l, 'reviews', -1);
  assert.deepEqual(up.order.slice(0, 3), ['today', 'reviews', 'nextLesson']);
  assert.equal(moveCard(l, 'today', -1), l);
  // calendar not available (outside December): radio jumps over it
  const noCal = DASHBOARD_CARDS.filter((x) => x !== 'calendar');
  const m = moveCard(l, 'radio', -1, noCal);
  assert.ok(m.order.indexOf('radio') < m.order.indexOf('daily'));
});

test('Hiding and showing; „Heute lernen“ stays visible', () => {
  const l = setHidden(normalizeLayout(null), 'radio', true);
  assert.ok(l.hidden.includes('radio'));
  assert.ok(!setHidden(l, 'radio', false).hidden.includes('radio'));
  assert.equal(setHidden(l, 'today', true), l);
});

test('Columns keep the order and stay balanced', () => {
  const w: Record<string, number> = { a: 300, b: 200, c: 100, d: 500, e: 100 };
  const [left, right] = splitColumns(['a', 'b', 'c', 'd', 'e'], (x) => w[x]!);
  assert.deepEqual(left, ['a', 'd']);
  assert.deepEqual(right, ['b', 'c', 'e']);
});

test('0.29.0: beginners see a short overview – cards without data wait', () => {
  assert.deepEqual(emptyCards({ lessonsCompleted: 0, attempts: 0, cards: 0 }), ['nextLesson', 'reviews', 'daily', 'recommendation', 'progress', 'areas']);
  assert.ok(!emptyCards({ lessonsCompleted: 0, attempts: 0, cards: 2 }).includes('reviews'), 'own words can be reviewed');
  assert.deepEqual(emptyCards({ lessonsCompleted: 0, attempts: 3, cards: 0 }), ['reviews']);
  assert.deepEqual(emptyCards({ lessonsCompleted: 4, attempts: 0, cards: 0 }), [], 'lessons via placement');
});
