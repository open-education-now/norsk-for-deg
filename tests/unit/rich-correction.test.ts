import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRich, plainText } from '../../src/domain/rich-text.ts';
import { belongsToMessage, correctionsForMessage } from '../../src/domain/correction-filter.ts';

test('Highlighting: terms in „…“, **statements** with terms in them, hint labels', () => {
  assert.deepEqual(parseRich('Mieten heißt „å leie“, vermieten „å leie ut“.'), [
    { t: 'text', v: 'Mieten heißt ' },
    { t: 'term', v: 'å leie' },
    { t: 'text', v: ', vermieten ' },
    { t: 'term', v: 'å leie ut' },
    { t: 'text', v: '.' },
  ]);
  assert.deepEqual(parseRich('**Vor einem et-Wort heißt es „ett“**: ett år'), [
    { t: 'strong', c: [{ t: 'text', v: 'Vor einem et-Wort heißt es ' }, { t: 'term', v: 'ett' }] },
    { t: 'text', v: ': ett år' },
  ]);
  assert.deepEqual(parseRich('elleve, tolv. Achtung: „fire“ heißt vier.'), [
    { t: 'text', v: 'elleve, tolv. ' },
    { t: 'label', v: 'Achtung:', tone: 'warn' },
    { t: 'text', v: ' ' },
    { t: 'term', v: 'fire' },
    { t: 'text', v: ' heißt vier.' },
  ]);
  assert.equal(parseRich('Tipp: Übe täglich.')[0]!.t, 'label');
  // no label in the middle of a word, incomplete markup stays text
  assert.deepEqual(parseRich('Bautipp: x **offen'), [{ t: 'text', v: 'Bautipp: x **offen' }]);
  assert.equal(plainText('Das ist **wichtig** und **klar**.'), 'Das ist wichtig und klar.');
});

test('Corrections: only passages from the newest message, no repetition of old mistakes', () => {
  const latest = 'Ja, jeg vil se stua gjerne. Hvor stort er badet';
  assert.ok(belongsToMessage('Jeg vil se stua gjerne', latest));
  assert.ok(belongsToMessage('jeg vil se stua gjerne!', latest), 'Satzzeichen/Groß-klein egal');
  assert.ok(belongsToMessage('Hvor stort er badet?', latest));
  assert.ok(!belongsToMessage('Jeg har jobbe i dag', latest), 'Fehler aus früherer Nachricht');
  assert.ok(!belongsToMessage('', latest));
  const kept = correctionsForMessage(
    [
      { original: 'Jeg har jobbe i dag', corrected: 'Jeg har jobbet i dag' },
      { original: 'jeg vil se stua gjerne', corrected: 'jeg vil gjerne se stua' },
      { original: 'Jeg vil se stua gjerne.', corrected: 'Jeg vil gjerne se stua.' },
    ],
    latest,
  );
  assert.deepEqual(kept.map((k) => k.corrected), ['jeg vil gjerne se stua']);
});
