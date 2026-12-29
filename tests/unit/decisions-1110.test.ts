/** 1.11.0: typed speaking exercises, firm lessons, British English, reports without personal data. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadContent } from '../../src/content/index.ts';
import { EN_LEARNING } from '../../src/client/i18n/en-learning.ts';
import { githubReport, mailReport, NOTE_MAX, reportText } from '../../src/client/lib/report.ts';
import { toBritish } from '../../src/domain/english-spelling.ts';
import { grade, matchAgainst } from '../../src/domain/grading.ts';
import { firmNote, isShaky } from '../../src/domain/lesson-pass.ts';
import { typedInstead } from '../../src/domain/mastery.ts';

const content = loadContent();
const speak = [...content.exercises, ...content.lessons.flatMap((l) => l.exercises)].find((e) => e.type === 'speak' && (e.payload as { text: string }).text.split(' ').length >= 4)!;
const text = (speak.payload as { text: string }).text;

test('typed speaking exercise: checked as writing, says so, no word about speech recognition', () => {
  const spoken = grade(speak, { text });
  const typed = grade(speak, { text, typed: true });
  assert.equal(spoken.result, 'correct');
  assert.match(spoken.note ?? '', /Erkannt/);
  assert.equal(typed.result, 'correct');
  assert.match(typed.note ?? '', /Getippt statt gesprochen/);
  assert.doesNotMatch(typed.note ?? '', /Spracherkennung|Erkannt/);
  assert.equal(grade(speak, { text: text.split(' ').slice(0, -1).join(' '), typed: true }).result, 'almost');
  assert.equal(grade(speak, { text: 'noe helt annet', typed: true }).result, 'incorrect');
  assert.equal(typedInstead('speak', { text, typed: true }), true);
  assert.equal(typedInstead('speak', { text }), false);
  assert.equal(typedInstead('dictation', { text, typed: true }), false);
});

test('lesson completed below 80 %: advice to repeat; firm or nothing open: none', () => {
  assert.equal(isShaky(0.6, 3), true);
  assert.equal(isShaky(0.8, 2), false);
  assert.equal(isShaky(0.7, 0), false);
  assert.match(firmNote(0.7, 2), /^ Sicher sitzt/);
  assert.equal(firmNote(0.9, 2), '');
});

test('English of the Norwegian course is British', () => {
  const plain = (s: string): string => s.replace(/„[^“]*“/g, '').replace(/\bstore\b(?= (hus|biler|bilen|soverom)|\.? ?\()/g, '');
  // dictionary entries may name the American word as a second meaning
  const wrong = Object.entries(EN_LEARNING).filter(([, v]) => !/^[^.!?]{1,60}, [^.!?]{1,60}$/.test(v) && toBritish(plain(v)) !== plain(v)).map(([k, v]) => `${k.slice(0, 50)} => ${v.slice(0, 200)}`);
  assert.deepEqual(wrong, []);
});

test('American answers stay right', () => {
  for (const [given, solution] of [['cozy', 'cosy'], ['a gray sweater', 'a grey sweater'], ['The neighbor helped us.', 'The neighbour helped us.'], ['I have an apartment in Oslo.', 'I have a flat in Oslo.'], ['to apologize', 'to apologise'], ['The train was canceled.', 'The train was cancelled.']] as const) assert.equal(matchAgainst(given, [solution], 'de').kind, 'exact', given);
  assert.equal(matchAgainst('cozy', ['cosy'], 'no').kind, 'none', 'only for answers in the language of the explanations');
  assert.equal(toBritish('the size of the prize'), 'the size of the prize');
});

test('report: exactly what is shown, special characters survive, length limited', () => {
  const info = { course: 'no', exerciseId: 'a1-03.5', type: 'cloze', appVersion: '1.11.0', contentVersion: 23, lang: 'de' };
  const note = 'Hier fehlt „å“ & 100 % #1';
  const url = new URL(githubReport(info, note));
  assert.equal(url.origin + url.pathname, 'https://github.com/open-education-now/norsk-for-deg/issues/new');
  assert.equal(url.searchParams.get('body'), reportText(info, note));
  assert.deepEqual([...url.searchParams.keys()], ['title', 'body']);
  assert.match(reportText(info, note), /^Hier fehlt[\s\S]*Exercise: a1-03\.5 \(cloze\)/);
  assert.ok(mailReport('a@example.org', info, note).startsWith('mailto:a@example.org?subject='));
  assert.ok(reportText(info, 'x'.repeat(5000)).length < NOTE_MAX + 200);
});
