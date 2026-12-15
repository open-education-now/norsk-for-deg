/**
 * Language review of all content (0.30.1): mistakes that were found when reading everything once must not come back –
 * Norwegian punctuation and grammar traps, wrong machine translations of „ei/sin“, code in the English texts.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadContent } from '../../src/content/index.ts';
import { SOLUTION_DE } from '../../src/content/solution-translations.ts';
import { STORIES } from '../../src/content/stories.ts';
import { NORSKPROVE } from '../../src/content/norskprove.ts';
import { WRITING_MODELS } from '../../src/content/writing.ts';
import { GUIDED_DIALOGUES } from '../../src/content/dialogues.ts';
import { EN_LEARNING } from '../../src/client/i18n/en-learning.ts';
import { EN_FIXES, EN_MEANINGS } from '../../src/client/i18n/en-korrekturen.ts';
import { EN } from '../../src/client/i18n/en.ts';
import { registerEnglish } from '../../src/client/i18n/registry.ts';
import { getLang, setLangValue } from '../../src/client/i18n/index.ts';
import { localizeContent } from '../../src/client/i18n/content.ts';

const c = loadContent();

/** All running Norwegian text of the app (label, text). */
const norwegian: [string, string][] = [
  ...c.lessons.flatMap((l): [string, string][] => [[l.id, l.reading!.text], ...l.examples.map((e): [string, string] => [l.id, e.no])]),
  ...c.grammar.flatMap((g) => g.examples.map((e): [string, string] => [g.id, e.no])),
  ...c.vocabulary.flatMap((v) => v.examples.map((e): [string, string] => [v.id, e.no])),
  ...c.listening.flatMap((l) => l.lines.map((x): [string, string] => [l.id, x.no])),
  ...c.speaking.flatMap((s) => s.sentences.map((x): [string, string] => [s.id, x.no])),
  ...STORIES.map((s): [string, string] => [s.id, s.text]),
  ...NORSKPROVE.flatMap((n) => [...n.reading.map((r): [string, string] => [r.id, r.text]), ...n.listening.flatMap((l) => l.lines.map((x): [string, string] => [l.id, x.no])), ...n.writing.map((w): [string, string] => [w.id, w.model])]),
  ...WRITING_MODELS.map((w): [string, string] => [w.id, w.model]),
  ...GUIDED_DIALOGUES.flatMap((d) => d.turns.flatMap((t): [string, string][] => [[d.scenarioId, t.partner[0]], ...t.answers.map((a): [string, string] => [d.scenarioId, a[0]])])),
];

const find = (re: RegExp): string[] => norwegian.filter(([, t]) => re.test(t)).map(([id, t]) => `${id}: ${re.exec(t)![0]}`);

test('Norwegian: known mistakes do not come back', () => {
  assert.ok(norwegian.length > 600, String(norwegian.length));
  assert.deepEqual(find(/,»/), [], 'the comma stands after the closing quotation mark');
  assert.deepEqual(find(/[Gg]å(r)? (nok )?som hånd i hanske/), [], 'the idiom is „passe som hånd i hanske“');
  assert.deepEqual(find(/beklaget seg/), [], '„beklage seg“ = complain, „beklage“ = apologise');
  assert.deepEqual(find(/\b\d+ prosent stilling|hundre prosent stilling/), [], '„60 prosents stilling“');
  assert.deepEqual(find(/\b(står|ligger|rakes|males) (en|et|ei) [a-zæøå]+, (en|et|ei) /), [], 'presenting something new needs „det“');
  assert.deepEqual(find(/\b(er|har) (reist|gått|kommet|blitt|vært)\b(?=.*)/).filter((x) => /: er /.test(x)), [], 'perfect tense with „har“');
});

test('Solution sentences: „ei“ is not translated as „kein“', () => {
  for (const [no, de] of Object.entries(SOLUTION_DE)) {
    if (/\bei\b/.test(no) && !/\b(ikke|ingen)\b/.test(no)) assert.doesNotMatch(de, /\bkeine?\b/i, `${no} → ${de}`);
  }
  assert.equal(SOLUTION_DE['sin'], 'sein (eigenes)');
});

test('English: no code and no arrows written as code', () => {
  for (const [k, v] of Object.entries({ ...EN_LEARNING, ...EN_FIXES })) assert.doesNotMatch(v, /ightarrow|\\[a-z]+\{|\$[^$]*\$/, `${k} → ${v}`);
});

/** Everything the learner sees with the English interface goes through `localizeContent` – the same way as in the app. */
function englishView<T>(data: T): T {
  registerEnglish({ ui: EN, fixes: EN_FIXES, learning: EN_LEARNING, meanings: EN_MEANINGS });
  const before = getLang();
  setLangValue('en');
  try {
    return localizeContent(data);
  } finally {
    setLangValue(before);
  }
}

test('English interface: reading translations are English, also with several paragraphs or speakers', () => {
  const german = /\b(nicht|ist|und|ich|sie|wir|auch|weil|dass)\b/i;
  for (const l of loadContent().lessons) {
    if (!l.reading?.translation) continue;
    const en = englishView(l.reading.translation);
    assert.notEqual(en, l.reading.translation, `${l.id}: not translated`);
    assert.ok(!german.test(en.replace(/„[^“]*“/g, '')), `${l.id}: ${german.exec(en)?.[0]}`);
  }
});

test('English interface: no answer option stays German', () => {
  const german = /\b(nicht|ist|und|ich|mit|nur|darf|erst|wird|Kronen|kein|keine|gar)\b|ß/;
  for (const e of loadContent().exercises) {
    const options = (e.payload as { options?: string[] }).options;
    if (!options) continue;
    const en = englishView(options);
    for (const o of en) assert.ok(!german.test(o.replace(/„[^“]*“/g, '')), `${e.id}: ${o}`);
  }
});

test('English texts contain no German leftovers', () => {
  const german = /\b(nicht|ist|ich|wir|auch|oder|wenn|weil|dass|Kronen|haben|sind|Kitas?|Garbe|Laugenfisch|Einwanderer)\b|ß/;
  for (const [de, en] of Object.entries({ ...EN_LEARNING, ...EN_FIXES })) assert.ok(!german.test(en), `${de.slice(0, 60)} → ${en.slice(0, 120)}`);
});

test('English interface: every word meaning is English – also when the German word looks Norwegian („Käse“, „er“, „alt“)', () => {
  // really the same in both languages
  const same = new Set(['warm', 'Sofa', 'Film', 'Argument', 'Wind', 'Winter', 'Hobby', 'Café', 'Museum', 'Name', 'April', 'August', 'September', 'November', 'Internet', 'Router', 'Opposition', 'Installation', 'digital', 'mild', 'minus', 'modern', 'normal', 'neutral', 'regional', 'relevant', 'in', 'Pizza', 'Taco', 'Person', 'Problem', 'Humor']);
  for (const v of c.vocabulary) {
    const en = englishView({ meaningDe: v.meaningDe }).meaningDe;
    assert.ok(en !== v.meaningDe || same.has(v.meaningDe), `${v.lemma}: ${v.meaningDe}`);
  }
});

test('English interface: Norwegian „er/alt/du“ is never translated in sentences, only in meaning fields and on flashcards', () => {
  assert.deepEqual(englishView({ tokens: ['Hva', 'er', 'du'], options: ['er', 'alle'], meaningDe: 'er' }), { tokens: ['Hva', 'er', 'du'], options: ['er', 'alle'], meaningDe: 'he' });
  assert.equal(englishView({ cardId: '1', direction: 'de_no', prompt: 'alt' }).prompt, 'old');
  assert.equal(englishView({ cardId: '1', direction: 'no_de', prompt: 'alt' }).prompt, 'alt');
  assert.equal(englishView({ cardId: '1', answer: 'er', vocabulary: { meaningDe: 'er' } }).answer, 'he');
  assert.equal(englishView({ cardId: '1', answer: 'alt', vocabulary: { meaningDe: 'alles' } }).answer, 'alt');
});
