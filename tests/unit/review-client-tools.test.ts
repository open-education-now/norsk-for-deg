/**
 * Review of 29 December 2026, step „client and tools“ (Norwegian course): what „delete everything of this course“ removes on
 * the device, the reason on locked lessons, the tutor rules for beginners and for the scope, the new lint rules, arrow keys in
 * the choice groups of the settings.
 */
import '../../src/course/use-norwegian.ts';
import fs from 'node:fs';
import path from 'node:path';
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { clearCourseEntries, COURSE_ENTRIES, courseEntryKeys, KEPT_ENTRIES } from '../../src/client/local/device-data.ts';
import { onRadioGroupKey } from '../../src/client/components/settings/common.tsx';
import { CORRECTION_LIMIT, scenarioSystem, scopeRule, tutorSystem } from '../../src/ai/prompts.ts';
import { brokenBracketClass, CONTENT_IMPORT_FILES, contentImportLines } from '../../scripts/lint.ts';
import { EN } from '../../src/client/i18n/en.ts';
import { NO } from '../../src/client/i18n/no.ts';

const root = path.resolve(import.meta.dirname, '../..');
const read = (file: string): string => fs.readFileSync(path.join(root, file), 'utf8');
function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : /\.(ts|tsx)$/.test(e.name) ? [p] : [];
  });
}

/** Storage of a browser, as far as the deletion uses it. */
function fakeStorage(entries: Record<string, string>): { store: Pick<Storage, 'length' | 'key' | 'removeItem'>; keys: () => string[] } {
  const map = new Map(Object.entries(entries));
  return {
    store: {
      get length() {
        return map.size;
      },
      key: (i: number) => [...map.keys()][i] ?? null,
      removeItem: (k: string) => void map.delete(k),
    },
    keys: () => [...map.keys()].sort(),
  };
}

const DEVICE = {
  // this course (Norwegian)
  'norsk.sections': '{}',
  'norsk.radio': 'nrk-p1',
  'norsk.reviewNotice.local': '2026-12-29',
  'norsk.julekalender.2026': '[1,2]',
  'norsk.julekalender.2026.zu': '1',
  'norsk.uebersicht.local': '{}',
  'norsk.lastBackup': '1',
  'norsk.safetySnooze': '1',
  'norsk.menu.alles': '1',
  'norsk.deviceVoice': 'x',
  'norsk.kultur.offen': '[]',
  'norsk.norskprove': '{}',
  // shared by both courses although they are called „norsk.…“ (history), and app-wide entries
  'norsk.ki': 'secret',
  'norsk.ki.verbrauch': '{}',
  'norsk.erinnerung': '{}',
  'norsk.reducedMotion': '1',
  'norsk.autoRead': '1',
  'norsk.sttConsent.v2': 'yes',
  'norsk.defaultLang': 'en',
  'norsk.langChosen': '1',
  'norsk.radiosender': 'not ours: only the name starts the same',
  'fordeg.firstSteps': '3:en',
  'fordeg.course': 'no',
  'vennskap.name': 'Kari',
  // the other course
  'deutsch.sections': '{}',
  'deutsch.uebersicht.local': '{}',
  'deutsch.lastBackup': '1',
  'deutsch.defaultLang': 'no',
};

test('delete everything of this course: its own entries go, the other course and the shared ones stay', () => {
  const s = fakeStorage(DEVICE);
  assert.equal(clearCourseEntries(s.store), 12);
  assert.deepEqual(s.keys(), ['deutsch.defaultLang', 'deutsch.lastBackup', 'deutsch.sections', 'deutsch.uebersicht.local', 'fordeg.course', 'fordeg.firstSteps', 'norsk.autoRead', 'norsk.defaultLang', 'norsk.erinnerung', 'norsk.ki', 'norsk.ki.verbrauch', 'norsk.langChosen', 'norsk.radiosender', 'norsk.reducedMotion', 'norsk.sttConsent.v2', 'vennskap.name']);
  // a second run finds nothing more; a storage that refuses does not stop the deletion
  assert.equal(clearCourseEntries(s.store), 0);
  assert.equal(clearCourseEntries({ get length(): number { throw new Error('blocked'); }, key: () => null, removeItem: () => undefined }), 0);
  // the same rule for the German course
  assert.deepEqual(courseEntryKeys('deutsch', Object.keys(DEVICE)).sort(), ['deutsch.lastBackup', 'deutsch.sections', 'deutsch.uebersicht.local']);
});

test('every entry the client stores under the prefix of the course is either deleted or kept on purpose', () => {
  const found = new Set<string>();
  for (const file of walk(path.join(root, 'src/client'))) {
    for (const m of fs.readFileSync(file, 'utf8').matchAll(/storage\.prefix\}\.([A-Za-z][A-Za-z.]*)/g)) found.add(m[1]!.replace(/\.$/, ''));
  }
  assert.ok(found.size >= 10, `found only ${[...found].join(', ')}`);
  const known = new Set([...COURSE_ENTRIES, ...KEPT_ENTRIES]);
  assert.deepEqual([...found].filter((n) => !known.has(n)), [], 'new entry: add it to COURSE_ENTRIES or KEPT_ENTRIES in local/device-data.ts');
  assert.deepEqual([...known].filter((n) => !found.has(n)), [], 'entry no longer used: remove it from the list');
  assert.deepEqual(COURSE_ENTRIES.filter((n) => KEPT_ENTRIES.includes(n)), []);
});

test('the deletion is wired up in the phone app and the text says what stays', () => {
  const page = read('src/client/components/settings/DataSection.tsx');
  assert.match(page, /if \(local && del\.scope === 'account'\) \{[^}]*await forgetCourseOnDevice\(\);[^}]*window\.location\.reload\(\);/s);
  const text = 'Löscht Lernstand, Namen und Einstellungen dieses Kurses auf diesem Gerät, dazu den gespeicherten KI-Schlüssel (er gilt für beide Kurse). Die Lerndaten des anderen Kurses bleiben erhalten. Auch die gewählte Sprache der App und heruntergeladene Aufnahmen bleiben auf dem Gerät.';
  assert.ok(page.includes(`t("${text}")`));
  assert.match(EN[text] ?? '', /chosen language of the app and downloaded recordings also stay/);
  assert.match(NO[text] ?? '', /nedlastede opptak blir også liggende/);
  // the reminder record of this course goes with it; the recordings are one cache for both courses and are left alone
  assert.match(read('src/client/local/device-data.ts'), /await forgetReminderState\(\)/);
  assert.doesNotMatch(read('src/client/local/device-data.ts'), /caches\.|indexedDB\.deleteDatabase|\.clear\(\)/);
  assert.match(read('src/client/local/storage.ts'), /objectStore\(STORE\)\.delete\('reminder'\)/);
});

test('learning path: only the first locked lesson shows the reason, the others keep it for screen readers', () => {
  const page = read('src/client/pages/Path.tsx');
  assert.match(page, /locked \? <span className=\{reason \? '[^']*block[^']*' : 'sr-only'\}[^>]*>\{t\('Erst vorherige Lektion abschließen'\)\}<\/span> : null/);
  assert.match(page, /const firstLockedId = data\.lessons\.find\(\(l\) => l\.status === 'locked' && matches\(l\)\)\?\.id;/);
  assert.match(page, /<Station l=\{l\} next=\{l\.id === nextId\} reason=\{l\.id === firstLockedId\} \/>/);
  // the status „gesperrt“ is still read aloud on every lesson
  assert.match(page, /<span className="sr-only">\{t\('Lektion \{0\}', \{ 0: l\.order \}\)\}, \{t\(STATUS_TEXT\[l\.status\] \?\? ''\)\}<\/span>/);
});

test('tutor (Norwegian course): at most three corrections up to A2, language learning only, real help in an emergency', () => {
  for (const lang of ['de', 'en', 'no'] as const) {
    const now = tutorSystem('x', 'immediate', 'de', lang);
    assert.ok(now.includes(CORRECTION_LIMIT), lang);
    assert.match(now, /Bis einschließlich Niveau A2 \(A0, A1, A2\) höchstens drei Korrekturen pro Nachricht, die wichtigste zuerst/);
    assert.ok(now.includes(scopeRule('reply')), lang);
    assert.match(now, /Rollenspiele \(z\. B\. beim Arzt, auf dem Amt, bei der Bank\) sind Sprachübung – keine medizinische, rechtliche oder behördliche Auskunft/);
    assert.match(now, /echten Notfall[^.]*verweise im Feld "reply" kurz und freundlich auf echte Hilfe: den örtlichen Notruf/);
    // no limit where nothing is corrected during the conversation – but the scope applies in every mode
    for (const mode of ['end', 'on_request'] as const) {
      assert.ok(!tutorSystem('x', mode, 'de', lang).includes(CORRECTION_LIMIT), `${lang} ${mode}`);
      assert.ok(tutorSystem('x', mode, 'de', lang).includes(scopeRule('reply')), `${lang} ${mode}`);
    }
    const role = scenarioSystem('x', { title: 'Hos legen', level: 'A2', prompt: 'x' }, 'immediate', 'de', lang);
    assert.ok(role.includes(CORRECTION_LIMIT) && role.includes(`- ${scopeRule('help_de')}`), lang);
    assert.match(role, /verweise im Feld "help_de"/);
    assert.ok(scenarioSystem('x', { title: 'x', level: 'A2', prompt: 'x' }, 'end', 'de', lang).includes(scopeRule('help_de')), lang);
  }
  // the rules stand before the learning context and the schema; the language rule stays the last thing a small model reads
  const p = tutorSystem('x', 'immediate', 'de', 'de');
  assert.ok(p.indexOf('Bleib beim Sprachenlernen') < p.indexOf('<kontext>') && p.indexOf('<kontext>') < p.lastIndexOf('WICHTIG – Sprache'));
});

test('lint: runtime imports of course content in the client are found, type imports and the language pack are not', () => {
  const file = 'src/client/pages/X.tsx';
  assert.deepEqual(contentImportLines(file, "import { LESSONS } from '../../content/index.ts';\n"), [1]);
  assert.deepEqual(contentImportLines(file, "import x from 'y';\nimport { A, type B } from '../../content-de/exam.ts';\n"), [2]);
  assert.deepEqual(contentImportLines(file, "import {\n  A,\n  B,\n} from '../../content/kultur.ts';\n"), [4]);
  assert.deepEqual(contentImportLines(file, "import '../../content/grammar-new.ts';\n"), [1]);
  assert.deepEqual(contentImportLines(file, "const m = await import('../../content-de/lexicon.ts');\n"), [1]);
  assert.deepEqual(contentImportLines(file, "export { A } from '../../content/writing.ts';\n"), [1]);
  assert.deepEqual(contentImportLines(file, "import type { Lesson, VocabItem } from '../../content/schema.ts';\nimport { course } from '../../course/current.ts';\nimport { Card } from '../components/content/Card.tsx';\n"), []);
  assert.deepEqual(contentImportLines(file, "export type { A } from '../../content/writing.ts';\n"), []);
  // outside the client the rule does not apply; the language pack is the one exception
  assert.deepEqual(contentImportLines('src/server/routes.ts', "import { LESSONS } from '../content/index.ts';\n"), []);
  assert.deepEqual(CONTENT_IMPORT_FILES, ['src/client/i18n/en-pack.ts']);
  assert.deepEqual(contentImportLines('src/client/i18n/en-pack.ts', "import { LEXICON_EN } from '../../content/lexicon.ts';\n"), []);
  assert.match(read('src/course/norwegian.ts'), /import\('\.\.\/client\/i18n\/en-pack\.ts'\)/);
});

test('lint: bracket values with round brackets or commas are found, plain ones are not', () => {
  assert.equal(brokenBracketClass('<div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">'), 'lg:grid-cols-[minmax(0,1fr)_340px]');
  assert.equal(brokenBracketClass("cx('rounded-xl shadow-[var(--shadow-soft)]', className)"), 'shadow-[var(--shadow-soft)]');
  assert.equal(brokenBracketClass('<div className="grid-cols-[1fr,auto]">'), 'grid-cols-[1fr,auto]');
  for (const fine of ['<span className="h-[18px] w-[18px]">', '<div className="lg:grid-cols-[260px_1fr] max-w-[85vw]">', 'const a = list[fn(1, 2)];', 'options[next]?.focus();', "s.replace(/-[a-z(,]/g, '')", 'const [a, b] = pair(x);']) assert.equal(brokenBracketClass(fine), null, fine);
  // both rules are part of the run
  const lint = read('scripts/lint.ts');
  assert.match(lint, /for \(const n of contentImportLines\(unix\(file\), text\)\) problems\.push/);
  assert.match(lint, /const broken = brokenBracketClass\(line\);\s*if \(broken\) problems\.push/);
});

const globals = globalThis as { document?: unknown };
const documentBefore = globals.document;
after(() => {
  globals.document = documentBefore;
});

test('settings: arrow keys, Home and End move the focus in a radio group, other keys do nothing', () => {
  let focused = 1;
  const options = [0, 1, 2].map((i) => ({ focus: () => void (focused = i) }));
  const press = (key: string): boolean => {
    let prevented = false;
    globals.document = { activeElement: options[focused] };
    const event = { key, preventDefault: () => void (prevented = true), currentTarget: { querySelectorAll: (sel: string) => (assert.equal(sel, '[role="radio"]:not(:disabled)'), options) } };
    onRadioGroupKey(event as unknown as Parameters<typeof onRadioGroupKey>[0]);
    return prevented;
  };
  assert.equal(press('ArrowRight'), true);
  assert.equal(focused, 2);
  assert.equal(press('ArrowDown'), true);
  assert.equal(focused, 0);
  assert.equal(press('ArrowLeft'), true);
  assert.equal(focused, 2);
  assert.equal(press('Home'), true);
  assert.equal(focused, 0);
  assert.equal(press('End'), true);
  assert.equal(focused, 2);
  // Enter, Space and Tab stay with the browser: choosing and leaving the group work as before
  for (const key of ['Enter', ' ', 'Tab', 'a']) assert.equal(press(key), false, key);
  assert.equal(focused, 2);
  // every group with role="radiogroup" in the settings has the handler
  for (const file of fs.readdirSync(path.join(root, 'src/client/components/settings'))) {
    for (const m of read(`src/client/components/settings/${file}`).matchAll(/<[a-z]+[^>]*role="radiogroup"[^>]*>/g)) assert.match(m[0], /onKeyDown=\{onRadioGroupKey\}/, file);
  }
});
