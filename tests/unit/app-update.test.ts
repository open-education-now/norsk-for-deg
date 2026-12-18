/**
 * Update notice of the phone app (0.18.2): a change of the service worker counts as an update only if the page was
 * already controlled when it loaded (not on the very first installation); coming back to the foreground checks for
 * a new version. Test doubles for window, document and the service worker container.
 */
import '../../src/course/use-norwegian.ts';
import { afterEach, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { UPDATE_READY_EVENT, updateReadyBeforeStart, watchForUpdates, watchFromStart } from '../../src/client/lib/app-update.ts';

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

test('1.0.0: a new version that takes over while the app is still loading is not missed', () => {
  const { sw } = fakeSw(true);
  let ready = 0;
  win.addEventListener(UPDATE_READY_EVENT, () => ready++);
  watchFromStart(sw);
  assert.equal(updateReadyBeforeStart(), false);
  sw.dispatchEvent(new Event('controllerchange'));
  assert.equal(ready, 1);
  assert.equal(updateReadyBeforeStart(), true, 'the notice shows it when it appears later');
});

test('1.0.0: the very first installation is not an update', () => {
  const { sw } = fakeSw(false);
  let ready = 0;
  win.addEventListener(UPDATE_READY_EVENT, () => ready++);
  watchFromStart(sw);
  sw.dispatchEvent(new Event('controllerchange'));
  assert.equal(ready, 0);
});
