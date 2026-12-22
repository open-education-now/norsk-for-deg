/**
 * Update notice of the phone app (0.18.2): a change of the service worker counts as an update only if the page was
 * already controlled when it loaded (not on the very first installation); coming back to the foreground checks for
 * a new version. Test doubles for window, document and the service worker container.
 */
import '../../src/course/use-norwegian.ts';
import { afterEach, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { newerVersionStored, noticeDue, UPDATE_READY_EVENT, updateReady, watchForUpdates, watchFromStart } from '../../src/client/lib/app-update.ts';

const g = globalThis as unknown as { window?: unknown; document?: unknown };
let win: EventTarget & { setInterval: typeof setInterval; clearInterval: typeof clearInterval };
let doc: EventTarget & { visibilityState: string };

beforeEach(() => {
  win = Object.assign(new EventTarget(), { setInterval: ((fn: () => void, ms: number) => setInterval(fn, ms)) as typeof setInterval, clearInterval });
  doc = Object.assign(new EventTarget(), { visibilityState: 'visible' });
  g.window = win;
  g.document = doc;
});
afterEach(() => {
  delete g.window;
  delete g.document;
});

function fakeSw(controlled: boolean) {
  const sw = Object.assign(new EventTarget(), { controller: controlled ? {} : null }) as unknown as ServiceWorkerContainer;
  let checks = 0;
  const reg = { update: async () => void checks++ } as unknown as ServiceWorkerRegistration;
  return { sw, reg, checks: () => checks };
}

// first, because „ready“ stays true until the restart of the app
test('1.0.0: a new version that takes over while the app is still loading is not missed', () => {
  const { sw } = fakeSw(true);
  let ready = 0;
  win.addEventListener(UPDATE_READY_EVENT, () => ready++);
  watchFromStart(sw);
  assert.equal(updateReady(), false);
  sw.dispatchEvent(new Event('controllerchange'));
  assert.equal(ready, 1);
  assert.equal(updateReady(), true, 'the notice shows it when it appears later');
});

test('a new version shows the notice when the app was already installed', () => {
  const { sw, reg } = fakeSw(true);
  let ready = 0;
  win.addEventListener(UPDATE_READY_EVENT, () => ready++);
  const stop = watchForUpdates(reg, sw);
  sw.dispatchEvent(new Event('controllerchange'));
  assert.equal(ready, 1);
  stop();
});

test('the very first installation is not an update', () => {
  const { sw, reg } = fakeSw(false);
  let ready = 0;
  win.addEventListener(UPDATE_READY_EVENT, () => ready++);
  const stop = watchForUpdates(reg, sw);
  sw.dispatchEvent(new Event('controllerchange'));
  assert.equal(ready, 0);
  stop();
});

test('coming back to the foreground checks for a new version', () => {
  const { sw, reg, checks } = fakeSw(true);
  const stop = watchForUpdates(reg, sw);
  doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(checks(), 1);
  doc.visibilityState = 'hidden';
  doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(checks(), 1, 'no check while in the background');
  stop();
});

test('1.0.0: the very first installation is not an update', () => {
  const { sw } = fakeSw(false);
  let ready = 0;
  win.addEventListener(UPDATE_READY_EVENT, () => ready++);
  watchFromStart(sw);
  sw.dispatchEvent(new Event('controllerchange'));
  assert.equal(ready, 0);
});

test('a closed notice comes back: on returning after ten minutes, otherwise after an hour (1.7.1)', () => {
  const min = 60_000;
  assert.equal(noticeDue(0, 9 * min, true), false);
  assert.equal(noticeDue(0, 10 * min, true), true);
  assert.equal(noticeDue(0, 59 * min, false), false);
  assert.equal(noticeDue(0, 60 * min, false), true);
});

test('stored app files tell a missed update, but not while the new version is still loading (1.7.1)', () => {
  assert.equal(newerVersionStored(['norsk-app-1.7.1-aa', 'norsk-audio-1'], '1.7.0'), true);
  assert.equal(newerVersionStored(['norsk-app-1.7.0-bb', 'norsk-app-1.7.1-aa'], '1.7.0'), false);
  assert.equal(newerVersionStored(['norsk-app-1.7.0-bb'], '1.7.0'), false);
  assert.equal(newerVersionStored(['norsk-audio-1'], '1.7.0'), false);
});
