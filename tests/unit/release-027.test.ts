/** 0.27.0: typo tolerance, no-audio replacement, dictionary look-up, basic dictionary, grammar order and tables. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchAgainst } from '../../src/domain/grading.ts';
import { needsListening, noAudioReplacement } from '../../src/domain/no-audio.ts';
import { lookupWord } from '../../src/domain/lookup.ts';
import { loadContent } from '../../src/content/index.ts';
import { parseLexicon } from '../../src/content/lexicon.ts';
import { GRAMMAR_EN } from '../../src/content/grammar-more.ts';

test('Typo tolerance: German answers generously („weis“ → weiß), Norwegian carefully', () => {
  for (const [given, right] of [['weis', 'weiß'], ['ich weis', 'Ich weiß'], ['Strase', 'Straße'], ['nach hasue', 'nach Hause'], ['Entschludigung', 'Entschuldigung']]) {
    const m = matchAgainst(given!, [right!], 'de');
    assert.equal(m.kind, 'typo', given);
    assert.equal(m.best, right, 'the right spelling is shown');
  }
  assert.equal(matchAgainst('Haus', ['Hund'], 'de').kind, 'none', 'another word is not a typo');
  // Norwegian: short words and endings carry meaning, æ/ø/å are never folded into correct
  assert.equal(matchAgainst('tak', ['takk'], 'no').kind, 'none');
  assert.equal(matchAgainst('huset', ['husene'], 'no').kind, 'none');
  assert.equal(matchAgainst('gutt', ['gått'], 'no').kind, 'none');
  assert.equal(matchAgainst('biblotek', ['bibliotek'], 'no').kind, 'typo');
  assert.equal(matchAgainst('gatt', ['gått'], 'no').kind, 'special', 'å typed as a: „almost“, not correct');
});

test('No-audio replacement: same lesson first, never an exercise with sound or one already in the session', () => {
  const dict = { id: 'd', type: 'dictation', payload: { listen: 'Hei' }, lessonId: 'l1' };
  const mcListen = { id: 'm', type: 'multiple_choice', payload: { listen: 'Hei', options: [] }, lessonId: 'l1' };
  const cloze = { id: 'c', type: 'cloze', payload: {}, lessonId: 'l1' };
  const other = { id: 'o', type: 'cloze', payload: {}, lessonId: 'l2' };
  assert.ok(needsListening(dict) && needsListening(mcListen) && !needsListening(cloze));
  assert.equal(noAudioReplacement({ lessonId: 'l1' }, [dict, mcListen, cloze], [other], new Set(['d'])), 'c');
  assert.equal(noAudioReplacement({ lessonId: 'l1' }, [dict, cloze], [other], new Set(['d', 'c'])), 'o');
  assert.equal(noAudioReplacement({ lessonId: null }, [], [mcListen], new Set()), null);
});

test('Dictionary look-up finds the words of the learning texts (hjem/hjemme, object pronouns, forms)', () => {
  const v = loadContent().vocabulary;
  const first = (w: string): string => lookupWord(w, v, 1)[0]?.meaningDe ?? '';
  assert.match(first('hjemme'), /zu Hause/);
  assert.match(first('hjem'), /nach Hause/);
  assert.ok(lookupWord('hjemmet', v).some((e) => /Zuhause/.test(e.meaningDe)), 'noun „et hjem“');
  for (const w of ['meg', 'deg', 'ham', 'henne', 'oss', 'dem', 'kan', 'skrev', 'billigere', 'kantina', 'slitne', 'husk', 'mi', 'års']) assert.ok(lookupWord(w, v).length > 0, w);
  assert.ok(!lookupWord('en', v).some((e) => e.lemma === 'hvilken'), 'notes in brackets are no forms');
});

test('Basic dictionary: valid lines, no duplicate of a lesson word, English for every meaning', () => {
  const lines = parseLexicon();
  assert.ok(lines.length > 950);
  const c = loadContent();
  const lex = c.vocabulary.filter((x) => x.id.startsWith('v.lex.') && !x.lessonId); // 0.30.0: words taught in a lesson keep their dictionary id
  assert.ok(lex.length > 900);
  assert.ok(lex.every((x) => x.lessonId === null && x.topic === 'Grundwortschatz'));
  const lesson = new Set(c.vocabulary.filter((x) => x.lessonId).map((x) => `${x.lemma}|${x.pos}`));
  assert.ok(!lex.some((x) => lesson.has(`${x.lemma}|${x.pos}`)));
  for (const l of lines) assert.ok(l.en.trim().length > 0, l.lemma);
});

test('Grammar: ordered like the learning path, fuller explanations with tables, English for every addition', () => {
  const c = loadContent();
  const g = c.grammar;
  const rank = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];
  const lessonOrder = new Map(c.lessons.map((l) => [l.id, l.order]));
  for (let i = 1; i < g.length; i++) {
    const a = g[i - 1]!;
    const b = g[i]!;
    assert.ok(rank.indexOf(a.level) < rank.indexOf(b.level) || (a.level === b.level && lessonOrder.get(a.unlockLessonId)! <= lessonOrder.get(b.unlockLessonId)!), `${a.id} before ${b.id}`);
    assert.equal(b.order, i + 1);
  }
  assert.ok(g.length >= 28);
  for (const t of g) {
    assert.ok(t.explanation.length >= 3, `${t.id}: ${t.explanation.length} Absätze`);
    assert.ok(t.explanation.some((p) => p.startsWith('|')), `${t.id}: Tabelle`);
    assert.ok(t.exercises.length >= 14, t.id);
  }
  const pron = g.find((t) => t.id === 'g-pronomen')!.explanation.join('\n');
  for (const w of ['meg', 'deg', 'ham', 'henne', 'oss', 'dere', 'dem', 'seg']) assert.ok(pron.includes(w), w);
  for (const [de, en] of Object.entries(GRAMMAR_EN)) assert.ok(en && en !== de, de.slice(0, 50));
});
