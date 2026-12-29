/**
 * Review of 29 December 2026, step „client and tools“, German course: the tutor rules for beginners and for the scope arrive in
 * the prompts that are derived for German, and „delete everything of this course“ takes the German entries only.
 */
import '../../src/course/use-german.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clearCourseEntries } from '../../src/client/local/device-data.ts';
import { CORRECTION_LIMIT, scenarioSystem, scopeRule, tutorSystem } from '../../src/ai/prompts.ts';

test('tutor (German course): at most three corrections up to A2, language learning only, real help in an emergency', () => {
  for (const lang of ['en', 'no'] as const) {
    const now = tutorSystem('x', 'immediate', 'de', lang);
    assert.match(now, /Deutschlehrer/);
    assert.match(now, /Korrigiere Fehler in den deutschen Sätzen des Lernenden sofort/);
    // the replacements for the German course leave both rules as they are
    assert.ok(now.includes(CORRECTION_LIMIT), lang);
    assert.ok(now.includes(scopeRule('reply')), lang);
    assert.match(now, /höchstens drei Korrekturen pro Nachricht, die wichtigste zuerst/);
    assert.match(now, /keine medizinische, rechtliche oder behördliche Auskunft/);
    assert.match(now, /auf echte Hilfe: den örtlichen Notruf/);
    for (const mode of ['end', 'on_request'] as const) {
      assert.ok(!tutorSystem('x', mode, 'de', lang).includes(CORRECTION_LIMIT), `${lang} ${mode}`);
      assert.ok(tutorSystem('x', mode, 'de', lang).includes(scopeRule('reply')), `${lang} ${mode}`);
    }
    const role = scenarioSystem('x', { title: 'Beim Arzt', level: 'A2', prompt: 'x' }, 'immediate', 'de', lang);
    assert.ok(role.includes(CORRECTION_LIMIT) && role.includes(`- ${scopeRule('help_de')}`), lang);
    assert.doesNotMatch(`${now}\n${role}`, /orwegisch|Norwegen|Kari/);
  }
});

test('delete everything of this course (German): the Norwegian entries and the shared ones stay', () => {
  const map = new Map(Object.entries({ 'deutsch.sections': '{}', 'deutsch.uebersicht.local': '{}', 'deutsch.deviceVoice': 'x', 'deutsch.defaultLang': 'no', 'norsk.sections': '{}', 'norsk.uebersicht.local': '{}', 'norsk.ki': 'secret', 'norsk.erinnerung': '{}', 'vennskap.name': 'Lena', 'fordeg.firstSteps': '3:no' }));
  const removed = clearCourseEntries({
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    removeItem: (k: string) => void map.delete(k),
  });
  assert.equal(removed, 3);
  assert.deepEqual([...map.keys()].sort(), ['deutsch.defaultLang', 'fordeg.firstSteps', 'norsk.erinnerung', 'norsk.ki', 'norsk.sections', 'norsk.uebersicht.local', 'vennskap.name']);
});
