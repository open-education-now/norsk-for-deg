/**
 * Review of 29 December 2026, low findings of the interface: New Year greeting, singular forms, texts in English and Norwegian,
 * borders and contrast, pair exercise, splash in the dark design, order of the overview, arrow keys in option groups.
 */
import '../../src/course/use-norwegian.ts';
import fs from 'node:fs';
import path from 'node:path';
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { EN_PACK } from '../../src/client/i18n/en-pack.ts';
import { registerPack } from '../../src/client/i18n/registry.ts';
import { setLangValue, t } from '../../src/client/i18n/index.ts';
import { EN } from '../../src/client/i18n/en.ts';
import { NO } from '../../src/client/i18n/no.ts';
import { seasonalGreeting } from '../../src/client/lib/season.ts';
import { arrowTarget } from '../../src/client/components/exercises/ExerciseInput.tsx';

const root = path.resolve(import.meta.dirname, '../..');
const read = (file: string): string => fs.readFileSync(path.join(root, file), 'utf8');
const css = read('src/client/styles.css');

registerPack('en', EN_PACK);
after(() => setLangValue('de'));

test('New Year wish in three words, as in the learning content', () => {
  assert.equal(seasonalGreeting(new Date(2026, 11, 29)), 'Godt nytt år');
  assert.equal(seasonalGreeting(new Date(2027, 0, 2)), 'Godt nytt år');
  assert.match(read('src/content/julekalender.ts'), /godt nytt år/);
});

test('singular for exactly one card, mistake, word and lesson', () => {
  setLangValue('en');
  assert.equal(t('1 Karte fällig'), '1 card due');
  assert.equal(t(' · 1 Karte fällig'), ' · 1 card due');
  assert.equal(t('1 offener Fehler'), '1 open mistake');
  assert.match(t('1 Wort wartet auf dich. Ein paar Minuten reichen – genau jetzt bleibt es am besten im Gedächtnis.'), /^1 word is waiting/);
  assert.match(t('Schon 1 Lektion geschafft. Jede kurze Einheit macht das Gelernte fester.'), /^1 lesson done/);
  setLangValue('de');
  for (const key of ['1 Karte fällig', '· 1 Karte fällig', '1 offener Fehler', 'Schon 1 Lektion geschafft. Jede kurze Einheit macht das Gelernte fester.']) assert.ok(NO[key], `Norwegian: ${key}`);
  assert.match(read('src/client/components/Layout.tsx'), /n === 1 \? t\('1 Karte fällig'\)/);
  assert.match(read('src/client/components/ReviewNotice.tsx'), /due === 1 \? t\('1 Wort wartet auf dich\./);
  assert.match(read('src/client/pages/Dashboard.tsx'), /lessonsCompleted === 1\) return t\('Schon 1 Lektion geschafft\./);
});

test('placement: the word between the speakers is translated', () => {
  assert.doesNotMatch(read('src/client/pages/Placement.tsx'), /join\(', dann '\)/);
  setLangValue('en');
  assert.equal(['Anna', 'Tom'].join(t(', dann ')), 'Anna, then Tom');
  setLangValue('de');
  assert.equal(['Anna', 'Tom'].join(t(', dann ')), 'Anna, dann Tom');
  assert.equal(NO[', dann'], ', så');
  assert.equal(NO['Es sprechen nacheinander:'], 'Disse snakker etter tur:');
});

test('English values use English quotation marks and typographic apostrophes', () => {
  // interface texts of en.ts and en-de.ts (titles of lessons come from other files and quote Norwegian words)
  for (const file of ['src/client/i18n/en.ts', 'src/client/i18n/en-de.ts']) {
    const values = read(file).split(/\r?\n/).filter((line) => !line.trim().startsWith('//')).map((line) => /^\s+(['"]).*?\1:\s*(.*)$/.exec(line)?.[2] ?? line);
    assert.deepEqual(values.filter((v) => v.includes('„')), [], file);
    assert.deepEqual(values.filter((v) => v.trim().startsWith('"') && /[A-Za-z]'[a-z]/.test(v)), [], file);
  }
  assert.match(EN['Tipp: Starte mit „Heute lernen“. Schon zehn Minuten am Tag bringen dich spürbar weiter.'] ?? '', /“Learn today”/);
});

test('texts corrected in the review', () => {
  assert.equal(EN['Nachsprechen'], 'Repeat aloud');
  assert.equal(EN['Lernsprache, hell oder dunkel, Schrift, Jahreszeit'], 'Course, light or dark, text size, season');
  assert.equal(EN['Tage Lernserie'], 'days in a row');
  assert.equal(NO['Passende Übung'], 'Passende oppgave');
  assert.equal(NO['{0} Karten fällig'], '{0} kort til repetisjon');
  assert.equal(NO['Erst vorherige Lektion abschließen'], 'Fullfør den forrige leksjonen først');
  assert.deepEqual(Object.values(NO).filter((no) => /før først|Finn par/.test(no)), []);
  assert.match(NO['„Erkläre mir den Unterschied zwischen dem und den.“'] ?? '', /„dem“ og „den“ på tysk/);
  // passwords are hashed, not encrypted – the same wording as in the privacy notice
  const admin = 'Nur für Admins sichtbar. Passwörter werden nur als Prüfwert (Hash) gespeichert und können nicht angezeigt, nur neu gesetzt werden.';
  assert.ok(read('src/client/components/UserAdmin.tsx').includes(admin));
  assert.match(EN[admin] ?? '', /only as a hash/);
  assert.match(NO[admin] ?? '', /kontrollverdi \(hash\)/);
  // the cue before the speech recognition is spoken in the interface language
  assert.match(read('src/client/lib/stt.ts'), /u\.lang = locale\(\);/);
});

test('buttons have a border of at least 3:1 (line-strong), not the card line', () => {
  assert.match(read('src/client/pages/LanguageChoice.tsx'), /border border-line-strong bg-paper[^"]*dark:border-night-line-strong/);
  assert.equal(read('src/client/pages/Onboarding.tsx').match(/border border-line-strong bg-paper p-6/g)?.length, 2);
  assert.match(read('src/client/pages/Session.tsx'), /'border-line-strong dark:border-night-line-strong'/);
  assert.match(read('src/client/components/CourseSwitch.tsx'), /'border-line-strong hover:bg-sage-soft dark:border-night-line-strong /);
});

test('contrast: progress bar, switch, focus ring, counter and next lesson in the dark design', () => {
  const ui = read('src/client/components/ui.tsx');
  assert.match(ui, /bg-fjord transition-\[width\] duration-500 dark:bg-sage/);
  assert.match(ui, /ring-1 ring-line-strong\/70 dark:bg-night-line dark:ring-night-line-strong\/70/);
  assert.match(css, /\.dark \.switch\[aria-checked='true'\] \{ background: var\(--color-fjord\); \}/);
  assert.match(css, /:focus-visible \{\s*outline: 3px solid var\(--color-fjord-strong\);/);
  assert.match(css, /\.dark :focus-visible \{\s*outline-color: var\(--color-sage\);/);
  assert.match(css, /\.dark \.path-item\.is-next \{[^}]*border-color: var\(--color-sand\);/);
  assert.doesNotMatch(read('src/client/components/Layout.tsx'), /dark:bg-sand\/20/);
});

test('locked lesson: the reason is visible text, the texts are not dimmed', () => {
  const page = read('src/client/pages/Path.tsx');
  assert.doesNotMatch(page, /is-locked" aria-label/);
  assert.match(page, /locked \? <span[^>]*>\{t\('Erst vorherige Lektion abschließen'\)\}<\/span>/);
  assert.doesNotMatch(css, /\.path-item\.is-locked \{ opacity/);
});

test('small links get the touch size', () => {
  for (const [file, part] of [
    ['src/client/pages/Lesson.tsx', 'className="tap-link rounded-full bg-sage-soft'],
    ['src/client/components/SessionTutor.tsx', 'className="tap-link text-xs'],
    ['src/client/pages/Story.tsx', 'className="tap-link mb-4'],
    ['src/client/pages/Norskprove.tsx', 'className="tap-link inline-flex'],
    ['src/client/pages/Dashboard.tsx', 'to="/fehlerjournal" className="tap-link'],
  ] as const) {
    assert.ok(read(file).includes(part), file);
  }
});

test('option groups: arrow keys move the focus, the ends wrap around', () => {
  assert.equal(arrowTarget('ArrowRight', 0, 4), 1);
  assert.equal(arrowTarget('ArrowDown', 3, 4), 0);
  assert.equal(arrowTarget('ArrowLeft', 0, 4), 3);
  assert.equal(arrowTarget('ArrowUp', -1, 4), 3);
  assert.equal(arrowTarget('ArrowRight', -1, 4), 0);
  assert.equal(arrowTarget('Home', 2, 4), 0);
  assert.equal(arrowTarget('End', 0, 4), 3);
  assert.equal(arrowTarget('a', 0, 4), null);
  assert.equal(arrowTarget('ArrowRight', 0, 0), null);
  assert.equal(read('src/client/components/exercises/ExerciseInput.tsx').match(/role="radiogroup" onKeyDown=\{onGroupKey\}/g)?.length, 2);
});

test('pair exercise: right and wrong pairs are marked with colour, sign and text after checking', () => {
  const input = read('src/client/components/exercises/ExerciseInput.tsx');
  assert.match(input, /function MatchPairs\(\{ ex, disabled, onSubmit, graded \}: Props\)/);
  assert.match(input, /data-testid=\{ok \? 'pair-right' : 'pair-wrong'\}/);
  assert.match(input, /<span className="sr-only">\(\{ok \? tr\('richtig'\) : tr\('falsch'\)\}\)<\/span>/);
  assert.match(input, /'border-danger bg-danger-soft text-forest dark:border-danger-bright dark:bg-danger\/25 dark:text-night-text'/);
  assert.match(read('src/client/pages/Session.tsx'), /details: cur\.attempt\.feedback\.details \}/);
});

test('course splash follows the dark design; backup notice stays below the learning cards', () => {
  assert.match(css, /\.dark \.splash-day \{ background: var\(--color-night\); \}/);
  assert.match(css, /\.dark \.splash-day \.splash-title \{ color: var\(--color-night-text\); \}/);
  const page = read('src/client/pages/Dashboard.tsx');
  assert.ok(page.indexOf('data-testid="dashboard-cards"') < page.indexOf("{notice('mt-6')}"), 'notice after the cards');
  assert.doesNotMatch(page, /notice\('mb-6'\)/);
});

test('guide: the last button stays on one line on a narrow phone', () => {
  assert.match(css, /\.first-steps-nav \.nav-finish \{[^}]*white-space: nowrap; \}/);
  assert.match(read('src/client/pages/FirstSteps.tsx'), /last && 'nav-finish'/);
});

test('phone app may turn to landscape; the text size follows the browser setting', () => {
  assert.match(read('scripts/build-lib.ts'), /orientation: 'any'/);
  assert.match(css, /font-size: calc\(100% \* var\(--font-scale, 1\)\);/);
});
