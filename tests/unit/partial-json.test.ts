/** Answer word by word: read a text field from incomplete JSON (0.15.0). */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { partialJsonString } from '../../src/domain/partial-json.ts';

const BS = String.fromCharCode(92); // backslash

test('Text field from half-finished JSON, with escape sequences', () => {
  assert.equal(partialJsonString('{"rep', 'reply'), null);
  assert.equal(partialJsonString('{"reply": "', 'reply'), '');
  assert.equal(partialJsonString('{"reply": "Hei! Jeg he', 'reply'), 'Hei! Jeg he');
  const escaped = `{"reply": "Linje 1${BS}nLinje 2 ${BS}"sitat${BS}" ${BS}u00e6${BS}u00f8`;
  assert.equal(partialJsonString(escaped, 'reply'), 'Linje 1\nLinje 2 "sitat" æø');
  assert.equal(partialJsonString(`{"reply": "slutt${BS}`, 'reply'), 'slutt', 'halbe Escape-Sequenz am Ende');
  assert.equal(partialJsonString(`{"reply": "halv ${BS}u00`, 'reply'), 'halv ', 'halbes Unicode-Zeichen am Ende');
  assert.equal(partialJsonString('{"reply": "ferdig", "corrections": []}', 'reply'), 'ferdig');
  assert.equal(partialJsonString('```json\n{"role_reply": "Hei", "x": 1', 'role_reply'), 'Hei');
});
