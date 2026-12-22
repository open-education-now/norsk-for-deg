/** 1.4.1: every station of both courses may be played in the PC version (the German ones were blocked by the CSP). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { german } from '../../src/course/german.ts';
import { norwegian } from '../../src/course/norwegian.ts';
import { RADIO_SOURCES } from '../../src/domain/radio.ts';

test('radio: the address of every station is an allowed source', () => {
  for (const s of [...german.radio.stations, ...norwegian.radio.stations])
    for (const url of [s.url, s.fallback]) assert.ok(RADIO_SOURCES.includes(new URL(url).origin), `${s.name}: ${url}`);
});

test('radio (1.4.2): AAC first – Microsoft Edge never starts endless MP3 streams', () => {
  for (const s of [...german.radio.stations, ...norwegian.radio.stations]) {
    assert.match(s.url, /aac/, s.name);
    assert.match(s.fallback, /mp3/, s.name);
  }
});
