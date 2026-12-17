import '../../src/course/use-norwegian.ts';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { keyboardOpen } from '../../src/client/lib/keyboard.ts';

test('Keyboard (0.32.1): recognised by the smaller view, not by zooming or the address bar', () => {
  // measured on Android 16: 784 px high, 472 px with keyboard
  assert.equal(keyboardOpen({ height: 472, scale: 1 }, 784, true), true);
  assert.equal(keyboardOpen({ height: 472, scale: 1 }, 784, false), false, 'no text field');
  assert.equal(keyboardOpen({ height: 392, scale: 2 }, 784, true), false, 'zoomed in');
  assert.equal(keyboardOpen({ height: 728, scale: 1 }, 784, true), false, 'address bar');
});

test('No page may be translated by the browser – Norwegian sentences and answers would be changed too', () => {
  const pages = fs.readFileSync('scripts/build-lib.ts', 'utf8').split('<!doctype html>').slice(1);
  assert.equal(pages.length, 2); // single file and phone app
  for (const p of pages) {
    assert.match(p, /<html [^>]*translate="no"/);
    assert.match(p, /<meta name="google" content="notranslate" \/>/);
  }
});
