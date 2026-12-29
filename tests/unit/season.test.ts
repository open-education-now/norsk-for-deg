/** Winter design (0.19.0): season, Advent Sundays, Advent calendar and greetings by the device date. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adventCandles, calendarDay, fourthAdvent, isWinter, seasonalGreeting, seasonState, starSeason } from '../../src/client/lib/season.ts';
import { JULEKALENDER } from '../../src/content/julekalender.ts';

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day, 12);

test('Winter from 1 December to the end of February', () => {
  assert.equal(isWinter(d(2026, 11, 30)), false);
  assert.equal(isWinter(d(2026, 12, 1)), true);
  assert.equal(isWinter(d(2027, 2, 28)), true);
  assert.equal(isWinter(d(2027, 3, 1)), false);
});

test('4th Advent Sunday is the Sunday between 18 and 24 December', () => {
  assert.equal(fourthAdvent(2026).getDate(), 20); // 24.12.2026 is a Thursday
  assert.equal(fourthAdvent(2023).getDate(), 24); // 24.12.2023 was a Sunday
  assert.equal(fourthAdvent(2028).getDate(), 24);
  assert.equal(fourthAdvent(2027).getDate(), 19);
});

test('One more Advent candle per Advent Sunday, also when the 1st Advent is in November', () => {
  // 2026: Advent Sundays 29.11., 6.12., 13.12., 20.12.
  assert.equal(adventCandles(d(2026, 11, 28)), 0);
  assert.equal(adventCandles(d(2026, 11, 29)), 1);
  assert.equal(adventCandles(d(2026, 12, 5)), 1);
  assert.equal(adventCandles(d(2026, 12, 6)), 2);
  assert.equal(adventCandles(d(2026, 12, 10)), 2);
  assert.equal(adventCandles(d(2026, 12, 13)), 3);
  assert.equal(adventCandles(d(2026, 12, 20)), 4);
  assert.equal(adventCandles(d(2026, 12, 24)), 4);
  assert.equal(adventCandles(d(2026, 12, 27)), 0);
  assert.equal(adventCandles(d(2027, 1, 2)), 0);
});

test('Paper star from the 1st Advent until 13 January', () => {
  assert.equal(starSeason(d(2026, 11, 28)), false);
  assert.equal(starSeason(d(2026, 11, 29)), true);
  assert.equal(starSeason(d(2026, 12, 31)), true);
  assert.equal(starSeason(d(2027, 1, 13)), true);
  assert.equal(starSeason(d(2027, 1, 14)), false);
});

test('Advent calendar: today’s door in December, all doors until 6 January, otherwise none', () => {
  assert.equal(calendarDay(d(2026, 11, 30)), null);
  assert.equal(calendarDay(d(2026, 12, 1)), 1);
  assert.equal(calendarDay(d(2026, 12, 10)), 10);
  assert.equal(calendarDay(d(2026, 12, 31)), 24);
  assert.equal(calendarDay(d(2027, 1, 6)), 24);
  assert.equal(calendarDay(d(2027, 1, 7)), null);
  assert.deepEqual(JULEKALENDER.map((x) => x.day), Array.from({ length: 24 }, (_, i) => i + 1));
});

test('Greetings: Christmas until 26.12., New Year until 6.1., winter until the end of February', () => {
  assert.equal(seasonalGreeting(d(2026, 12, 1)), 'God jul');
  assert.equal(seasonalGreeting(d(2026, 12, 26)), 'God jul');
  assert.equal(seasonalGreeting(d(2026, 12, 27)), 'Godt nytt år');
  assert.equal(seasonalGreeting(d(2027, 1, 6)), 'Godt nytt år');
  assert.equal(seasonalGreeting(d(2027, 1, 7)), 'God vinter');
  assert.equal(seasonalGreeting(d(2027, 3, 1)), null);
});

test('Switched off in the settings: nothing of the winter design', () => {
  const off = seasonState(d(2026, 12, 10), false);
  assert.deepEqual(off, { winter: false, candles: 0, star: false, calendarDay: null, greeting: null });
  const on = seasonState(d(2026, 12, 10), true);
  assert.deepEqual(on, { winter: true, candles: 2, star: true, calendarDay: 10, greeting: 'God jul' });
});
