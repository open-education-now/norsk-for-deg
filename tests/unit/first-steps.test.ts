/** 1.9.0: guide „first steps“ – when it appears, where it goes on, and whether it names the buttons as the interface does. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIRST_STEPS_TEXTS } from '../../src/client/pages/FirstSteps.tsx';
import { firstStepsDue, OPENING_IDS, parseFirstSteps, resumeAt, STEP_IDS, stepsFor } from '../../src/client/lib/first-steps.ts';
import { EN } from '../../src/client/i18n/en.ts';
import { NO } from '../../src/client/i18n/no.ts';

test('appears for new people and comes back until it is finished', () => {
  assert.equal(firstStepsDue(null, false), true, 'first opening');
  assert.equal(firstStepsDue(null, true), false, 'already learning before 1.9.0');
  for (const step of OPENING_IDS) assert.equal(firstStepsDue(parseFirstSteps(`${step}:de`), true), true, step);
  assert.equal(firstStepsDue(parseFirstSteps('practise:de'), true), false, 'stopped in the long guide before 1.11.0: the opening is behind them');
  assert.equal(firstStepsDue(parseFirstSteps('done:de'), false), false);
  assert.equal(parseFirstSteps('something'), null);
  assert.deepEqual(parseFirstSteps('course:xx'), { step: 'course', lang: null });
});

test('goes on where it stopped; the step „home screen“ disappears once the app is installed', () => {
  assert.deepEqual(stepsFor(false), ['welcome']);
  assert.deepEqual(stepsFor(true), ['welcome', 'install']);
  assert.deepEqual(stepsFor(true, true), [...STEP_IDS], 'settings: the whole guide');
  assert.ok(!stepsFor(false, true).includes('install'));
  assert.equal(resumeAt(stepsFor(true), 'install'), 1);
  assert.equal(stepsFor(false)[resumeAt(stepsFor(false), 'install')], 'welcome');
  assert.equal(resumeAt(stepsFor(true), undefined), 0);
});

test('buttons are called what they are called in the interface', () => {
  const NAMES = ['Konto anlegen', 'Einstellungen', 'Daten & Sicherung', 'Ich fange ganz neu an', 'Ich kann schon etwas', 'Prüfen', 'Weiter', 'Heute lernen', 'Sitzung starten'];
  const all = (lang: 'en' | 'no' | 'de'): string => JSON.stringify(FIRST_STEPS_TEXTS[lang]);
  for (const name of NAMES) {
    assert.ok(all('de').includes(name), name);
    assert.ok(all('en').includes(EN[name]!), `${name}: ${EN[name]}`);
    assert.ok(all('no').includes(NO[name]!), `${name}: ${NO[name]}`);
  }
});

test('every language explains the same steps', () => {
  for (const l of ['en', 'no'] as const) assert.equal(FIRST_STEPS_TEXTS[l].opening.todo.length, FIRST_STEPS_TEXTS.de.opening.todo.length);
  for (const id of STEP_IDS.filter((s) => s !== 'install')) for (const l of ['en', 'no'] as const) assert.equal(FIRST_STEPS_TEXTS[l].steps[id].todo.length, FIRST_STEPS_TEXTS.de.steps[id].todo.length, `${l} ${id}`);
});
