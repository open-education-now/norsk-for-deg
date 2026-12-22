/** Arrangeable overview (0.20.0): order, hiding, repair of stored layouts, balanced columns. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dropIndex } from '../../src/client/lib/use-drag-order.ts';
import { emptyCards, DASHBOARD_CARDS, DEFAULT_LAYOUT, moveCard, moveCardTo, normalizeLayout, setHidden, splitColumns } from '../../src/client/lib/dashboard-layout.ts';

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

test('Drag and drop (1.5.0): to a position, cards that are not shown keep their place', () => {
  const l = normalizeLayout(null);
  assert.deepEqual(moveCardTo(l, 'radio', 0).order.slice(0, 3), ['radio', 'today', 'nextLesson']);
  assert.equal(moveCardTo(l, 'today', 0), l);
  assert.equal(moveCardTo(l, 'today', 99), l);
  const noCal = DASHBOARD_CARDS.filter((x) => x !== 'calendar');
  const m = moveCardTo(l, 'today', noCal.length - 1, noCal);
  assert.equal(m.order.at(-1), 'today');
  assert.equal(m.order.indexOf('calendar'), l.order.indexOf('calendar'));
  assert.deepEqual([...m.order].sort(), [...l.order].sort());
});

test('Drag and drop: the row changes place when its front edge passes the middle of a neighbour, also with different heights', () => {
  const rows = [{ top: 0, height: 40 }, { top: 50, height: 80 }, { top: 140, height: 40 }];
  assert.equal(dropIndex(rows, 0, 0), 0);
  assert.equal(dropIndex(rows, 0, 49), 0);
  assert.equal(dropIndex(rows, 0, 51), 1);
  assert.equal(dropIndex(rows, 0, 140), 2, 'the last place can be reached');
  assert.equal(dropIndex(rows, 2, -49), 2);
  assert.equal(dropIndex(rows, 2, -51), 1);
  assert.equal(dropIndex(rows, 1, -50), 0, 'the first place too, also with a taller row');
});
