/** 1.3.0: the number of lessons on the start page is the real one. */
import '../../src/course/use-german.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { course } from '../../src/course/current.ts';
import { LESSONS } from '../../src/client/lib/start-choice.ts';

test('number of lessons on the start page (de)', () => {
  assert.equal(LESSONS.de, course().loadContent().lessons.length);
});
