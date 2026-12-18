/** 1.3.0: start page – language of the device, and the courses shown match what the courses really offer. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { german } from '../../src/course/german.ts';
import { norwegian } from '../../src/course/norwegian.ts';
import { COURSES_IN, deviceLang } from '../../src/client/lib/start-choice.ts';
import type { UiLang } from '../../src/course/types.ts';

test('language of the device: Norwegian in all its codes, German, otherwise English', () => {
  assert.equal(deviceLang(['nb-NO', 'en']), 'no');
  assert.equal(deviceLang(['nn']), 'no');
  assert.equal(deviceLang(['de-AT']), 'de');
  assert.equal(deviceLang(['fr-FR', 'de-DE']), 'de');
  assert.equal(deviceLang(['pl-PL']), 'en');
  assert.equal(deviceLang([]), 'en');
});

test('every language shows exactly the courses that are explained in it', () => {
  for (const lang of Object.keys(COURSES_IN) as UiLang[]) {
    assert.deepEqual([...COURSES_IN[lang]].sort(), [german, norwegian].filter((c) => c.uiLangs.includes(lang)).map((c) => c.id).sort(), lang);
  }
});
