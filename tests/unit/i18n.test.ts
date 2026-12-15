/**
 * Interface language: every fixed text in t()/tr()/useDocumentTitle() has an English translation,
 * placeholders and server messages are translated, learning content stays unchanged.
 */
import '../../src/client/i18n/en-pack.ts'; // 0.28.0: English is loaded on demand in the app
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { EN } from '../../src/client/i18n/en.ts';
import { loadContent } from '../../src/content/index.ts';
import { initialLang, setLangValue, t, tText, translated } from '../../src/client/i18n/index.ts';

const CLIENT = path.resolve(import.meta.dirname, '../../src/client');

function clientFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'local' || e.name === 'i18n' ? [] : clientFiles(p);
    return /\.tsx?$/.test(e.name) ? [p] : [];
  });
}

/** Key of an argument: text or template with {0}, {1} … at the places of the expressions. */
function keyOf(n: ts.Node): string | null {
  if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return n.text;
  if (ts.isTemplateExpression(n)) {
    let s = n.head.text;
    n.templateSpans.forEach((sp, i) => (s += `{${i}}${sp.literal.text}`));
    return s;
  }
  return null;
}

function usedKeys(): Map<string, string> {
  const keys = new Map<string, string>();
  for (const file of clientFiles(CLIENT)) {
    const src = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const visit = (n: ts.Node): void => {
      if (ts.isCallExpression(n) && ts.isIdentifier(n.expression)) {
        const name = n.expression.text;
        const arg = n.arguments[0];
        const add = (a: ts.Node): void => {
          const k = keyOf(a)?.trim();
          if (k && /[A-Za-zÄÖÜäöüß]/.test(k)) keys.set(k, path.relative(CLIENT, file));
        };
        if (arg && (name === 't' || name === 'tr' || name === 'useDocumentTitle')) {
          add(arg);
          if (ts.isConditionalExpression(arg)) [arg.whenTrue, arg.whenFalse].forEach(add);
          if (ts.isBinaryExpression(arg) && arg.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken) add(arg.right);
        }
        if (arg && name === 'translated' && ts.isObjectLiteralExpression(arg)) {
          for (const p of arg.properties) if (ts.isPropertyAssignment(p)) add(p.initializer);
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(src);
  }
  return keys;
}

after(() => setLangValue('de'));

test('every fixed interface text has an English translation', () => {
  const keys = usedKeys();
  assert.ok(keys.size > 500, `nur ${keys.size} Schlüssel gefunden – Suche defekt?`);
  const missing = [...keys].filter(([k]) => EN[k] === undefined).map(([k, f]) => `${f}: ${k}`);
  assert.deepEqual(missing, []);
});

test('Headings of every lesson, every level and every listening text have an English translation', () => {
  const content = loadContent();
  const levels = fs.readFileSync(path.resolve(import.meta.dirname, '../../src/server/routes.ts'), 'utf8');
  const levelTexts = [...levels.matchAll(/\{ level: '[ABC]\d', title: '([^']+)', description: '([^']+)'/g)].flatMap((m) => [m[1]!, m[2]!]);
  assert.equal(levelTexts.length, 12, 'Niveau-Liste in routes.ts nicht gefunden');
  const texts = [
    ...levelTexts,
    ...content.lessons.flatMap((l) => [l.topic, l.subtitle, ...l.objectives]),
    ...content.listening.map((i) => i.topic),
  ];
  const missing = [...new Set(texts)].filter((k) => EN[k] === undefined);
  assert.deepEqual(missing, []);
});

test('Headings in grammar, vocabulary, Norway, listening, speaking and above every exercise are translated', () => {
  const c = loadContent();
  const texts = [
    ...c.grammar.flatMap((g) => [g.title, g.category]),
    ...c.vocabulary.map((v) => v.topic),
    ...c.norway.flatMap((w) => [w.title, w.subtitle, ...w.phrases.map((p) => p.situation), ...w.roleplays.map((r) => r.title), ...w.writingTasks.map((x) => x.title)]),
    ...c.listening.map((l) => l.situation),
    ...c.speaking.map((s) => s.title),
    ...c.speakingScenarios.flatMap((s) => [s.title, s.description]),
    ...[...c.exercises, ...c.lessons.flatMap((l) => l.exercises)].map((e) => e.objective),
  ];
  setLangValue('en');
  // via t() so that patterns like „Hörverstehen: {0}“ also count
  const missing = [...new Set(texts)].filter((k) => t(k) === k && EN[k] === undefined);
  assert.deepEqual(missing, []);
});

test('English translations keep their placeholders', () => {
  const ph = (s: string): string[] => (s.match(/\{\w+\}/g) ?? []).sort();
  const wrong = Object.entries(EN).filter(([de, en]) => ph(de).join() !== ph(en).join()).map(([de]) => de);
  assert.deepEqual(wrong, []);
});

test('German is unchanged, English translates and fills in placeholders', () => {
  setLangValue('de');
  assert.equal(t('Übersicht'), 'Übersicht');
  assert.equal(t('Noch {0} Min. bis zum Ziel.', { 0: 5 }), 'Noch 5 Min. bis zum Ziel.');
  setLangValue('en');
  assert.equal(t('Übersicht'), 'Overview');
  assert.equal(t('Noch {0} Min. bis zum Ziel.', { 0: 5 }), '5 min left to reach your goal.');
  // spaces at the edges (JSX sentence parts) are kept
  assert.equal(t(' von '), ' of ');
  // unknown texts appear in German
  assert.equal(t('Ein Satz ohne Übersetzung'), 'Ein Satz ohne Übersetzung');
});

test('finished texts from the server are translated via patterns', () => {
  setLangValue('en');
  assert.equal(t('Das Passwort braucht mindestens 8 Zeichen.'), 'The password needs at least 8 characters.');
  assert.equal(t('Lektion „Hei!“ beginnen.'), 'Start lesson “Hei!”.');
  assert.equal(t('Hören: På kafé'), 'Listening: På kafé');
  assert.equal(t('A1 · Lektion 3'), 'A1 · Lesson 3');
  assert.equal(
    tText('Viele fällige Wiederholungen – Wiederholungsanteil erhöht. 4 fällige Karte(n) priorisiert.'),
    'Many reviews due – review share increased. 4 due card(s) prioritised.',
  );
});

test('learning content is not half translated', () => {
  setLangValue('en');
  // short patterns like „{0} Tage“ only match numbers
  assert.equal(t('zwei Tage'), 'zwei Tage');
  assert.equal(t('3 Tage'), '3 days');
  // the lesson summary (content) stays German, the result sentence is translated
  assert.equal(tText('Du kannst dich vorstellen. Ergebnis: 80 %.'), 'Du kannst dich vorstellen. Result: 80 %.');
});

test('label lists are translated when read', () => {
  const labels = translated({ vocabulary: 'Wortschatz' });
  setLangValue('de');
  assert.equal(labels.vocabulary, 'Wortschatz');
  setLangValue('en');
  assert.equal(labels.vocabulary, 'Vocabulary');
});

test('Start language: account default, otherwise German', () => {
  // without a browser (no window) only the account default and the fallback apply
  assert.equal(initialLang('en'), 'en');
  assert.equal(initialLang(null), 'de');
  assert.equal(initialLang('fr'), 'de');
});
