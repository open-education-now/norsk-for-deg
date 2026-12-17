/** Splash animation: background by device time (dark from 7 pm to 7 am). */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isNightTime } from '../../src/client/components/Splash.tsx';

const at = (h: number, m = 0): Date => new Date(2026, 11, 3, h, m);

test('Splash animation: white during the day, dark in the evening and at night', () => {
  assert.equal(isNightTime(at(7, 0)), false);
  assert.equal(isNightTime(at(12, 30)), false);
  assert.equal(isNightTime(at(18, 59)), false);
  assert.equal(isNightTime(at(19, 0)), true);
  assert.equal(isNightTime(at(23, 45)), true);
  assert.equal(isNightTime(at(0, 10)), true);
  assert.equal(isNightTime(at(6, 59)), true);
});
