/**
 * Review of 29 December 2026, interface (Norwegian course): praise from the course, dark mode contrast, reduced motion, plain layout
 * classes, coming back from the background, keyboard focus of layers, texts for English-speaking learners, whole sentences.
 */
import '../../src/course/use-norwegian.ts';
import fs from 'node:fs';
import path from 'node:path';
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { EN_PACK } from '../../src/client/i18n/en-pack.ts';
import { registerPack } from '../../src/client/i18n/registry.ts';
import { setLangValue, t } from '../../src/client/i18n/index.ts';
import { praise } from '../../src/client/lib/combo.ts';
import { tabEdge } from '../../src/client/lib/focus-trap.ts';
import { RESUME_AS_START_MS, resumeIsStart } from '../../src/client/lib/start-choice.ts';
import { norwegian } from '../../src/course/norwegian.ts';

const root = path.resolve(import.meta.dirname, '../..');
const read = (file: string): string => fs.readFileSync(path.join(root, file), 'utf8');
const css = read('src/client/styles.css');
const clientFiles = (dir = 'src/client'): string[] =>
  fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? clientFiles(`${dir}/${e.name}`) : /\.tsx?$/.test(e.name) ? [`${dir}/${e.name}`] : []));

registerPack('en', EN_PACK);
after(() => setLangValue('de'));

test('praise comes from the course: Norwegian words in the Norwegian course', () => {
  assert.equal(praise(2), null);
  assert.deepEqual([3, 5, 7, 10].map(praise), norwegian.praise.series);
  assert.deepEqual(norwegian.praise, { series: ['Bra jobba!', 'Kjempebra!', 'Imponerende!', 'Helt fantastisk!'], done: 'Bra jobba!', sorry: 'Beklager!' });
});

test('no praise or exclamation of one language is written into the pages', () => {
  for (const file of ['src/client/lib/combo.ts', 'src/client/pages/Session.tsx', 'src/client/pages/NotFound.tsx', 'src/client/components/exercises/Feedback.tsx']) {
    assert.doesNotMatch(read(file), /Bra jobba|Kjempebra|Imponerende|Helt fantastisk|Beklager|Gut gemacht!|Entschuldigung!/, file);
  }
});

// ── dark mode contrast (WCAG) from the colours in styles.css ──
const rgb = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
function luminance(c: number[]): number {
  const [r, g, b] = c.map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: number[], b: number[]): number => (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05);
const over = (fg: number[], bg: number[], alpha: number): number[] => fg.map((v, i) => Math.round(v * alpha + (bg[i] as number) * (1 - alpha)));
function palette(block: string): Record<string, number[]> {
  return Object.fromEntries([...block.matchAll(/--color-([\w-]+):\s*(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1] as string, rgb(m[2] as string)]));
}

test('dark mode: the places of the review reach 4.5:1 in both courses', () => {
  const base = palette(/@theme \{[\s\S]*?\n\}/.exec(css)![0]);
  const german = { ...base, ...palette(/:root\[data-course='de'\] \{[\s\S]*?\n\}/.exec(css)![0]) };
  for (const [name, p] of Object.entries({ norwegian: base, german })) {
    const c = (k: string): number[] => p[k] ?? assert.fail(`${name}: colour ${k} missing`);
    const dangerOnCard = over(c('danger'), c('night-card'), 0.25);
    const pairs: [string, number[], number[]][] = [
      ['selected word in „find the mistake“ (danger-bright on danger/25)', c('danger-bright'), dangerOnCard],
      ['hover of „Nochmal“ (night-text on danger/25)', c('night-text'), dangerOnCard],
      ['days below „Nochmal“ (night-muted on danger/25)', c('night-muted'), dangerOnCard],
      ['typo hint and uncertainty (sand on night-card)', c('sand'), c('night-card')],
      ['„Suche im Wörterbuch …“ (night-muted on night)', c('night-muted'), c('night')],
      ['word explanation (night-muted on night-line)', c('night-muted'), c('night-line')],
      ['delete button in the tutor (night-muted on night-card)', c('night-muted'), c('night-card')],
    ];
    for (const [what, fg, bg] of pairs) assert.ok(contrast(fg, bg) >= 4.5, `${name}: ${what} = ${contrast(fg, bg).toFixed(2)}:1`);
    assert.ok(contrast(c('danger-bright'), c('night-card')) >= 3, `${name}: border of the selected word`);
  }
});

test('dark mode: the classes of these places have their dark variant', () => {
  assert.match(read('src/client/components/exercises/ExerciseInput.tsx'), /'border-danger bg-danger-soft text-danger dark:border-danger-bright dark:bg-danger\/25'/);
  const session = read('src/client/pages/Session.tsx');
  assert.match(session, /'text-sand-strong dark:text-sand'\)/);
  assert.match(session, /'hover:bg-danger-soft dark:hover:bg-danger\/25'/);
  assert.match(read('src/client/pages/Writing.tsx'), /text-xs text-sand-strong dark:text-sand"/);
  assert.match(read('src/client/pages/Tutor.tsx'), /hover:text-danger dark:text-night-muted dark:hover:bg-danger\/25 dark:hover:text-danger-bright/);
  // text in the muted colour of the light design always names the one of the dark design (icons are decoration)
  for (const file of clientFiles().filter((f) => f.endsWith('.tsx'))) {
    const open = read(file).split(/\r?\n/).filter((line) => /<(p|span)\b[^>]*className="[^"]*\btext-(forest-soft|sand-strong)\b(?![^"]*dark:text-)/.test(line));
    assert.deepEqual(open, [], file);
  }
});

test('reduced motion: the landscape stands still everywhere, endless animations run once', () => {
  const scene = ['scene-star', 'scene-aurora', 'scene-waves', 'scene-boat', 'scene-smoke', 'scene-window', 'scene-light', 'scene-flag', 'scene-nisse', 'scene-pyramid', 'scene-dog', 'dog-tail'];
  const system = /\/\* Reduced motion: system setting or app setting \*\/\s*@media \(prefers-reduced-motion: reduce\) \{([\s\S]*?)\n\}/.exec(css)?.[1] ?? '';
  assert.match(system, /animation-iteration-count: 1 !important/);
  const systemRule = system.split(/\r?\n/).find((line) => line.includes('.scene-star')) ?? '';
  assert.match(systemRule, /animation: none !important/);
  const appRule = css.split(/\r?\n/).find((line) => line.startsWith('.reduce-motion .scene-star')) ?? '';
  assert.match(appRule, /animation: none !important/);
  for (const name of scene) {
    assert.ok(new RegExp(`\\.${name}[,\\s]`).test(systemRule), `system setting: ${name}`);
    assert.ok(appRule.includes(`.reduce-motion .${name}`), `app setting: ${name}`);
  }
  assert.match(/\.reduce-motion \*, \.reduce-motion \*::before, \.reduce-motion \*::after \{([\s\S]*?)\}/.exec(css)?.[1] ?? '', /animation-iteration-count: 1 !important/);
  // every endlessly moving part of the two landscapes is in the list
  const used = new Set(['FjordScene', 'RhineScene'].flatMap((f) => [...read(`src/client/components/${f}.tsx`).matchAll(/className="((?:scene|dog)-[a-z-]+)"/g)].map((m) => m[1] as string)));
  assert.deepEqual([...used].filter((name) => !scene.includes(name)), []);
});

test('layout: no Tailwind bracket value with round brackets or commas (the build cuts them apart), plain classes instead', () => {
  for (const file of clientFiles()) assert.deepEqual(read(file).match(/[\w:-]+-\[[^\]\s"'`]*[(,][^\]\s"'`]*\]/g) ?? [], [], file);
  assert.match(css, /@media \(min-width: 640px\) \{ \.cols-filter \{ grid-template-columns: minmax\(0, 1fr\) auto auto; \} \}/);
  assert.match(css, /\.cols-main-side \{ grid-template-columns: minmax\(0, 1fr\) var\(--side-col, 340px\); \}/);
  assert.match(css, /\.cols-side-320 \{ --side-col: 320px; \}/);
  assert.match(css, /\.cols-side-360 \{ --side-col: 360px; \}/);
  assert.match(read('src/client/pages/Grammar.tsx'), /"mb-6 grid gap-3 cols-filter"/);
  assert.match(read('src/client/pages/Listening.tsx'), /cols-main-side cols-side-320"/);
  assert.equal(read('src/client/pages/Reading.tsx').match(/cols-main-side cols-side-340"/g)?.length, 2);
  assert.match(read('src/client/pages/Speaking.tsx'), /cols-main-side cols-side-360"/);
  assert.match(read('src/client/components/ui.tsx'), /bg-paper p-5 shadow-soft dark:/);
});

test('coming back from the background is a new start after 10 seconds – but never in the middle of a session', () => {
  assert.equal(resumeIsStart(RESUME_AS_START_MS - 1, '/'), false);
  assert.equal(resumeIsStart(RESUME_AS_START_MS, '/'), true);
  assert.equal(resumeIsStart(60_000, '/wortschatz'), true);
  assert.equal(resumeIsStart(60_000, '/sitzung/abc'), false);
  assert.equal(resumeIsStart(3_600_000, '/sitzung/abc'), false);
});

test('layer over the page: Tab stays inside', () => {
  assert.equal(tabEdge(false, 0, 0, false), 'first', 'focus outside: into the layer');
  assert.equal(tabEdge(false, 0, 0, true), 'last');
  assert.equal(tabEdge(true, 2, 0, false), 'first', 'after the last control');
  assert.equal(tabEdge(true, 0, 2, true), 'last', 'before the first control');
  assert.equal(tabEdge(true, 1, 1, false), null);
  assert.equal(tabEdge(true, 1, 1, true), null);
  // heading with the focus (not a Tab stop itself) between the controls: the browser moves on
  assert.equal(tabEdge(true, 2, 3, false), null);
  const layout = read('src/client/components/Layout.tsx');
  assert.match(layout, /useFocusTrap\(menuRef, open\)/);
  assert.match(layout, /<div ref=\{menuRef\}[^>]*role="dialog" aria-modal="true"/);
  assert.match(layout, /data-autofocus onClick=\{\(\) => setOpen\(false\)\}/);
  const guide = read('src/client/pages/FirstSteps.tsx');
  assert.ok(guide.indexOf('useFocusTrap(box, true, false)') > 0 && guide.indexOf('useFocusTrap(box, true, false)') < guide.indexOf('heading.current?.focus()'), 'the trap remembers the opener before the heading takes the focus');
});

test('English for learners of Norwegian: explanations and meanings are English, not German', () => {
  setLangValue('en');
  assert.equal(t('Bedeutung (Deutsch)'), 'Meaning (English)');
  assert.equal(t('Beispielsatz Deutsch'), 'Example sentence (English)');
  assert.equal(t('A–Z (Deutsch)'), 'A–Z (English)');
  assert.match(t('Regeln mit deutscher Erklärung, kontrastiven Hinweisen und typischen Fehlern. Themen werden mit der passenden Lektion freigeschaltet.'), /^Rules with English explanations/);
  assert.match(t('Wörter, deren Karte Deutsch → Norwegisch zuletzt mindestens mit „Schwer“ abgerufen wurde.'), /English → Norwegian card/);
  assert.match(t('Wörter, deren Karte Norwegisch → Deutsch zuletzt mindestens mit „Schwer“ abgerufen wurde.'), /Norwegian → English card/);
  // the search does not look at the English meanings – the text must not promise it
  assert.equal(t('Suchen (Norwegisch oder Deutsch) …'), 'Search (Norwegian) …');
  const csv = t('Erste Spalte Norwegisch, zweite Spalte Deutsch – getrennt durch Semikolon, Komma oder Tabulator (in Excel: „Speichern unter → CSV“). Eine Kopfzeile wie „Norwegisch;Deutsch“ ist erlaubt, ebenso eine Datei aus dem CSV-Export. „en bil“ wird als Substantiv erkannt, „å lese“ als Verb. Höchstens 500 Wörter.');
  assert.doesNotMatch(csv, /German|Deutsch/);
  setLangValue('de');
});

test('flashcard: the button for the same card again is translated and the hint names it', () => {
  const session = read('src/client/pages/Session.tsx');
  assert.match(session, /data-testid="card-retry">[\s\S]{0,200}\{t\("Noch einmal versuchen"\)\}/);
  assert.doesNotMatch(session, /getLang\(\) === 'en' \? 'Try again'/);
  setLangValue('en');
  assert.equal(t('Noch einmal versuchen'), 'Try again');
  assert.match(t('„Noch einmal versuchen“ zeigt dieselbe Karte noch einmal. Die Karte kommt bald wieder dran.'), /^“Try again” shows/);
  setLangValue('de');
  assert.match(t('„Noch einmal versuchen“ zeigt dieselbe Karte noch einmal. Die Karte kommt bald wieder dran.'), /^„Noch einmal versuchen“/);
});

test('placement: whole sentences with singular and plural (English)', () => {
  setLangValue('en');
  assert.equal(t('Zurzeit sind **{0} Lektionen** per Einstufung übersprungen.', { 0: 3 }), '**3 lessons** are currently skipped via placement.');
  assert.equal(t('Zurzeit ist **1 Lektion** per Einstufung übersprungen.'), '**1 lesson** is currently skipped via placement.');
  assert.match(t('Die {0} übersprungenen Lektionen werden wieder gesperrt bzw. offen. Deine Antworten, Karten und selbst abgeschlossenen Lektionen bleiben erhalten.', { 0: 3 }), /^The 3 skipped lessons will be locked or open again\./);
  assert.equal(t('Niveau {0} sitzt', { 0: 'A2' }), 'Level A2 mastered');
  assert.match(
    t('Wenn du das Ergebnis übernimmst, werden **{0} Lektionen** bis einschließlich {1} als „per Einstufung übersprungen“ markiert und die nächste Lektion wird freigeschaltet.', { 0: 3, 1: 'A2' }),
    /^If you apply the result, \*\*3 lessons\*\* up to and including A2 will be marked/,
  );
  setLangValue('de');
  for (const file of ['src/client/components/PlacementSettings.tsx', 'src/client/pages/Placement.tsx']) {
    assert.doesNotMatch(read(file), /t\("(Die |Zurzeit sind | Lektionen| bis einschließlich | sitzt|Wenn du das Ergebnis übernimmst, werden )"\)/, file);
  }
});
