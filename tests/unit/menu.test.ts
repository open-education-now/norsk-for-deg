import '../../src/course/use-norwegian.ts';
import assert from 'node:assert/strict';
import test from 'node:test';
import { BASIC_AREAS, FULL_MENU_FROM, inShortMenu, isBeginner } from '../../src/client/lib/menu.ts';

// the menu and the tour build their links when they are loaded
Object.assign(globalThis, { window: { addEventListener: () => undefined, location: { protocol: 'http:', hash: '', pathname: '/' } }, document: { documentElement: { dataset: {} } } });
const { NAV } = await import('../../src/client/components/Layout.tsx');
const { tourSteps } = await import('../../src/client/components/Tour.tsx');

const counts = (lessonsDone: number) => ({ dueCards: 0, openErrors: 0, lessonsDone });

test('Short menu (0.32.0): only for beginners, every entry exists', () => {
  assert.equal(isBeginner(null), false, 'unknown: no jump from short to long');
  assert.equal(isBeginner(counts(0)), true);
  assert.equal(isBeginner(counts(FULL_MENU_FROM - 1)), true);
  assert.equal(isBeginner(counts(FULL_MENU_FROM)), false);
  for (const a of BASIC_AREAS) assert.ok(NAV.some((n) => n.to === a), a);
});

test('Short menu: the open page and a tutor that is set up stay visible', () => {
  assert.equal(inShortMenu('/kultur', { active: false, aiConfigured: false }), false);
  assert.equal(inShortMenu('/kultur', { active: true, aiConfigured: false }), true);
  assert.equal(inShortMenu('/tutor', { active: false, aiConfigured: false }), false);
  assert.equal(inShortMenu('/tutor', { active: false, aiConfigured: true }), true);
});

test('Tour: seven steps for beginners, everything later', () => {
  assert.equal(tourSteps(false, true).length, 7);
  assert.equal(tourSteps(false, false).length, 10);
});
