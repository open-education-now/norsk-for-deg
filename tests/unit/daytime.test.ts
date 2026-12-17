/** Common evening trigger (0.17.2): splash on a dark background and the evening radio scene from 19:00 to 7:00. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isNightTime, NIGHT_FROM, NIGHT_UNTIL } from '../../src/client/lib/daytime.ts';
import { isNightTime as splashNight } from '../../src/client/components/Splash.tsx';

const at = (h: number, m: number) => new Date(2026, 11, 10, h, m);

test('Evening from 19:00 to 7:00 – splash and radio use the same trigger', () => {
  assert.equal(NIGHT_FROM, 19);
  assert.equal(NIGHT_UNTIL, 7);
  for (const [h, m, night] of [[18, 59, false], [19, 0, true], [23, 59, true], [0, 0, true], [6, 59, true], [7, 0, false], [12, 0, false]] as const) {
    assert.equal(isNightTime(at(h, m)), night, `${h}:${m}`);
    assert.equal(splashNight(at(h, m)), night);
  }
});
