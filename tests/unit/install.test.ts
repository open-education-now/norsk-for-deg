/** 1.9.0: guide „add to the home screen“ – which device and which browser. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectBrowser, detectDevice } from '../../src/client/lib/install.ts';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko)';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15';
const CASES: [name: string, ua: string, touch: number, device: string, browser: string][] = [
  ['iPhone Safari', `${IPHONE} Version/18.5 Mobile/15E148 Safari/604.1`, 5, 'ios', 'safari'],
  ['iPhone Chrome', `${IPHONE} CriOS/140.0.0.0 Mobile/15E148 Safari/604.1`, 5, 'ios', 'other'],
  ['iPhone Instagram', `${IPHONE} Mobile/22F76 Instagram 390.0.0.0 (iPhone15,2; iOS 18_5)`, 5, 'ios', 'embedded'],
  ['iPhone, any app with its own browser', `${IPHONE} Mobile/15E148`, 5, 'ios', 'embedded'],
  ['iPad calls itself a Mac', MAC, 5, 'ios', 'safari'],
  ['real Mac', MAC, 0, 'other', 'other'],
  ['Android Chrome', `${ANDROID} Chrome/140.0.0.0 Mobile Safari/537.36`, 5, 'android', 'chrome'],
  ['Android Samsung', `${ANDROID} SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36`, 5, 'android', 'samsung'],
  ['Android Firefox', 'Mozilla/5.0 (Android 15; Mobile; rv:140.0) Gecko/140.0 Firefox/140.0', 5, 'android', 'other'],
  ['Android Facebook', `${ANDROID.replace('Pixel 9', 'Pixel 9; wv')} Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/500.0]`, 5, 'android', 'embedded'],
  ['Windows', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36', 0, 'other', 'other'],
];
for (const [name, ua, touch, device, browser] of CASES) {
  test(`install guide: ${name}`, () => {
    assert.equal(detectDevice(ua, touch), device);
    assert.equal(detectBrowser(ua, touch), browser);
  });
}
