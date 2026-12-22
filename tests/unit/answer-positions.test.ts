/** The position of the right answer must not give it away (1.5.1): every position about equally often, in both courses. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { german } from '../../src/course/german.ts';
import { norwegian } from '../../src/course/norwegian.ts';
import { mixOptions } from '../../src/domain/text.ts';

for (const course of [norwegian, german])
  test(`${course.product}: the right answer is spread over all positions`, () => {
    const count = new Map<number, number[]>();
    for (const e of course.loadContent().exercises) {
      if (e.type !== 'multiple_choice') continue;
      const n = (e.payload as { options: string[] }).options.length;
      const c = count.get(n) ?? Array<number>(n).fill(0);
      c[(e.solution as { correctIndex: number }).correctIndex]!++;
      count.set(n, c);
    }
    for (const [n, c] of count) {
      const all = c.reduce((a, b) => a + b, 0);
      if (all < 50) continue;
      for (const x of c) assert.ok(Math.abs(x / all - 1 / n) < 0.1, `${n} Antworten: ${c.join(' / ')}`);
    }
  });

test('mixing keeps the right answer and leaves „Alle drei“ at the end', () => {
  for (const seed of ['a', 'b', 'c', 'd']) {
    const m = mixOptions(['en', 'to', 'tre', 'fire'], 1, seed);
    assert.equal(m.options[m.correct], 'to');
    assert.deepEqual([...m.options].sort(), ['en', 'fire', 'to', 'tre']);
    assert.deepEqual(mixOptions(['en', 'to', 'tre', 'fire'], 1, seed), m, 'always the same order');
  }
  assert.deepEqual(mixOptions(['Per', 'Astrid', 'Niemand', 'Alle drei'], 3, 'x'), { options: ['Per', 'Astrid', 'Niemand', 'Alle drei'], correct: 3 });
});
