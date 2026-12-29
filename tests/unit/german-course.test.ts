/** German course: content complete, unambiguous and gradable; interface in English and Norwegian; tutor prompts; feasts of the year. */
import '../../src/course/use-german.ts';
import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { dialogueFor, writingModelFor } from '../../src/course/find.ts';
import { german } from '../../src/course/german.ts';
import { isDual, loc, locDeep, T_CLOSE, T_MID, T_OPEN } from '../../src/course/text.ts';
import { seededPermutation } from '../../src/domain/text.ts';
import { grade, isCorrect, matchAgainst, needsLessonReading, publicView } from '../../src/domain/grading.ts';
import { exerciseSchema, type Exercise } from '../../src/domain/exercise-schema.ts';
import { LEVEL_STANDARDS, wordCount } from '../../src/content/standards.ts';
import { grammarDrills, mixed, strong, weak } from '../../src/content-de/drills.ts';
import { lookupWord } from '../../src/domain/lookup.ts';
import { readingParts } from '../../src/domain/reading.ts';
import { NO } from '../../src/client/i18n/no.ts';
import { NO_PACK } from '../../src/client/i18n/no-pack.ts';
import { EN_DE_PACK } from '../../src/client/i18n/en-de-pack.ts';
import { registerPack } from '../../src/client/i18n/registry.ts';
import { setLangValue, t } from '../../src/client/i18n/index.ts';
import { easter, germanFeast, seasonalGreeting, starSeason } from '../../src/client/lib/season.ts';
import { germanNumber, germanSpeech } from '../../scripts/german-speech.ts';
import { parseVocabularyCsv } from '../../src/domain/csv-import.ts';
import { usedKeys } from '../ui-keys.ts';

registerPack('en', EN_DE_PACK);
registerPack('no', NO_PACK);
afterEach(() => setLangValue('en'));
const c = german.loadContent();
const LANGS = ['en', 'no'] as const;

test('scope: lessons, grammar topics, words and exercises', () => {
  assert.ok(c.lessons.length >= 50, `${c.lessons.length} Lektionen`);
  assert.ok(c.grammar.length >= 60, `${c.grammar.length} Grammatikthemen`);
  assert.ok(c.vocabulary.length >= 2000, `${c.vocabulary.length} Wörter`);
  for (const g of c.grammar) assert.ok(g.exercises.length >= 14, `${g.id}: ${g.exercises.length} Übungen`);
  for (const l of c.lessons) {
    assert.ok(l.exercises.length >= 12, `${l.id}: ${l.exercises.length} Übungen`);
    assert.ok(l.vocabularyIds.length >= 14, `${l.id}: ${l.vocabularyIds.length} Wörter`);
    // 1.14.0: the documented standard of docs/NIVEAUSTANDARDS.md holds for both courses
    const [min, max] = LEVEL_STANDARDS[l.level].readingWords;
    const n = readingParts(l.reading!).reduce((sum, p) => sum + wordCount(p.text), 0);
    assert.ok(n >= min && n <= max, `${l.id}: Lesetext ${n} Wörter`);
    assert.ok(l.exercises.filter((e) => needsLessonReading(e)).length >= 1, `${l.id}: keine Frage zum Lesetext`);
  }
});

test('every explanation exists in English and Norwegian, no marker is left over', () => {
  const problems: string[] = [];
  const walk = (v: unknown, path: string): void => {
    if (typeof v === 'string') {
      if (!isDual(v)) {
        if (/[\u2062-\u2064]/.test(v)) problems.push(`${path}: Markierung übrig`);
        return;
      }
      for (const l of LANGS) if (/[\u2062-\u2064]/.test(loc(v, l))) problems.push(`${path}: Markierung übrig (${l})`);
      const n = (ch: string): number => v.split(ch).length;
      if (n(T_OPEN) !== n(T_MID) || n(T_MID) !== n(T_CLOSE)) problems.push(`${path}: unvollständig`);
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`);
  };
  walk({ ...c, culture: german.culture(), calendar: german.calendar, dialogues: german.dialogues, writing: german.writing, exams: german.exams, stories: german.stories, levels: german.levels }, '');
  assert.deepEqual(problems, []);
  // meanings and translations must really be there in both languages
  for (const v of c.vocabulary) assert.ok(isDual(v.meaningDe), v.id);
  for (const l of c.lessons) for (const e of [...l.examples, { de: l.summary, no: l.id }, ...readingParts(l.reading!).map((p) => ({ de: p.translation, no: `${l.id} ${p.title}` }))]) assert.ok(isDual(e.de), `${l.id}: ${e.no}`);
});

/** The answer the app itself calls right. */
function rightAnswer(ex: Exercise): unknown {
  const s = ex.solution as Record<string, unknown>;
  const p = ex.payload as { tokens?: string[]; pairs?: unknown[] };
  switch (ex.type) {
    case 'multiple_choice': return { index: s.correctIndex };
    case 'translation':
    case 'dictation':
    case 'speak': return { text: (s.accepted as string[])[0] };
    case 'cloze': return { blanks: (s.blanks as string[][]).map((b) => b[0]) };
    case 'error_detection': return { index: s.errorIndex };
    case 'conjugation':
    case 'noun_inflection': return { cells: (s.cells as { accepted: string[] }[]).map((x) => x.accepted[0]) };
    case 'word_order': {
      const perm = seededPermutation(p.tokens!.length, ex.id);
      return { order: p.tokens!.map((_t, i) => perm.indexOf(i)) };
    }
    case 'match_pairs': {
      const perm = seededPermutation(p.pairs!.length, ex.id);
      return { mapping: p.pairs!.map((_x, i) => perm.indexOf(i)) };
    }
    default: return { knew: true };
  }
}

test('every exercise is valid in both languages and accepts its own solution', () => {
  const problems: string[] = [];
  for (const raw of c.exercises)
    for (const lang of LANGS) {
      const ex = locDeep(raw, lang) as Exercise;
      const parsed = exerciseSchema.safeParse(ex);
      if (!parsed.success) problems.push(`${ex.id} (${lang}): ${parsed.error.issues[0]?.message}`);
      else if (!isCorrect(grade(ex, rightAnswer(ex)).result)) problems.push(`${ex.id} (${lang}): eigene Lösung gilt als falsch`);
      publicView(ex);
    }
  assert.deepEqual(problems, []);
});

test('multiple choice, pairs and word lists are unambiguous in both languages', () => {
  const problems: string[] = [];
  const same = (list: string[]): boolean => new Set(list.map((x) => x.trim().toLowerCase())).size !== list.length;
  for (const raw of c.exercises)
    for (const lang of LANGS) {
      const ex = locDeep(raw, lang) as Exercise;
      const p = ex.payload as { options?: string[]; pairs?: { left: string; right: string }[]; wordBank?: string[]; tokens?: string[]; question?: string };
      if (p.options && new Set(p.options).size !== p.options.length) problems.push(`${ex.id} (${lang}): gleiche Antworten ${p.options.join(' | ')}`);
      if (p.pairs && (same(p.pairs.map((x) => x.left)) || same(p.pairs.map((x) => x.right)))) problems.push(`${ex.id} (${lang}): gleiche Paare ${p.pairs.map((x) => x.right).join(' | ')}`);
      if (p.wordBank && same(p.wordBank)) problems.push(`${ex.id}: Wortliste doppelt`);
      if (ex.type === 'cloze' && p.wordBank) {
        const blanks = (ex.solution as { blanks: string[][] }).blanks;
        for (const b of blanks) if (!b.some((x) => p.wordBank!.includes(x))) problems.push(`${ex.id}: Lösung nicht in der Wortliste`);
      }
      if (ex.type === 'word_order')
        for (const a of (ex.solution as { accepted: string[] }).accepted) if (a.toLowerCase().replace(/,/g, '').split(' ').sort().join(' ') !== p.tokens!.map((x) => x.toLowerCase()).sort().join(' ')) problems.push(`${ex.id}: „${a}“ passt nicht zu den Bausteinen`);
    }
  assert.deepEqual([...new Set(problems)], []);
});

test('guided dialogues for every situation, model texts for every writing task', () => {
  for (const s of c.speakingScenarios.filter((x) => x.kind === 'guided')) {
    const d = dialogueFor(s.id);
    assert.ok(d, s.id);
    for (const turn of d.turns) assert.ok(turn.answers.length >= 2, `${s.id}: ${turn.partner[0]}`);
  }
  for (const w of c.norway) for (const task of w.writingTasks) for (const l of LANGS) assert.ok(writingModelFor(loc(task.task, l)), loc(task.title, l));
});

test('adjective endings of the generated exercises', () => {
  // der gute Mann, den guten Mann, dem guten Mann …
  assert.deepEqual([weak('nom', 'm'), weak('acc', 'm'), weak('dat', 'm'), weak('acc', 'f'), weak('dat', 'f'), weak('nom', 'pl')], ['e', 'en', 'en', 'e', 'en', 'en']);
  assert.deepEqual([mixed('nom', 'm'), mixed('nom', 'n'), mixed('acc', 'n'), mixed('acc', 'm'), mixed('dat', 'n')], ['er', 'es', 'es', 'en', 'en']);
  assert.deepEqual([strong('dat', 'm'), strong('dat', 'f'), strong('gen', 'n'), strong('nom', 'pl')], ['em', 'er', 'en', 'e']);
  assert.equal(typeof grammarDrills, 'function');
});

test('German spelling: umlauts, ß, look-alike words and capital letters', () => {
  assert.equal(matchAgainst('Maedchen', ['Mädchen'], 'no').kind, 'exact');
  assert.equal(matchAgainst('Strasse', ['Straße'], false).kind, 'exact');
  assert.equal(matchAgainst('schon', ['schön'], 'no').kind, 'special');
  // one letter away, but a different meaning – never a typo
  assert.equal(matchAgainst('Ich habe keinen Hund', ['Ich habe einen Hund'], 'no').kind, 'none');
  assert.equal(matchAgainst('Ich sehe dem Mann', ['Ich sehe den Mann'], 'no').kind, 'none');
  assert.equal(matchAgainst('Das ist dein Auto', ['Das ist mein Auto'], 'no').kind, 'none');
  assert.equal(matchAgainst('Ich kaufe eine Kertoffel', ['Ich kaufe eine Kartoffel'], 'no').kind, 'typo');
  const ex = c.exercises.find((e) => e.type === 'translation' && (e.payload as { direction: string }).direction === 'de_no' && /^\p{L}+ \p{L}+ .*\p{Lu}/u.test((e.solution as { accepted: string[] }).accepted[0]!))!;
  const answer = (ex.solution as { accepted: string[] }).accepted[0]!;
  assert.match(loc(grade(ex, { text: answer.toLowerCase() }).note ?? '', 'en'), /capital letter/);
  assert.equal(grade(ex, { text: answer }).note, undefined);
});

test('look-up finds inflected forms', () => {
  const find = (w: string): string[] => lookupWord(w, c.vocabulary).map((v) => v.lemma);
  for (const [form, lemma] of [['Häusern', 'Haus'], ['kleinen', 'klein'], ['gegangen', 'gehen'], ['schönste', 'schön'], ['Frauen', 'Frau'], ['arbeitest', 'arbeiten'], ['trinkst', 'trinken']] as const) assert.ok(find(form).includes(lemma), `${form} → ${find(form).join(', ')}`);
});

test('every interface text of the course exists in Norwegian and English, with the same placeholders', () => {
  // texts of pictures that only the Norwegian course shows
  const other = /^Fjordlandschaft|„kos“/;
  const ph = (s: string): string => (s.match(/\{\w+\}/g) ?? []).sort().join();
  const problems: string[] = [];
  for (const [key, file] of usedKeys('de')) {
    if (other.test(key)) continue;
    const en = EN_DE_PACK.fixes[key] ?? EN_DE_PACK.ui[key];
    if (NO[key] === undefined) problems.push(`Norwegisch fehlt: ${file}: ${key}`);
    if (en === undefined) problems.push(`Englisch fehlt: ${file}: ${key}`);
    else if (/Norwegian|Norway(?!\))|\bæ\b|NRK(?! \()/.test(en) && !/^Norwegisch lernen$/.test(key)) problems.push(`spricht von Norwegisch: ${file}: ${en}`);
  }
  for (const [k, v] of Object.entries(NO)) if (ph(k) !== ph(v)) problems.push(`Platzhalter: ${k}`);
  assert.deepEqual(problems, []);
});

test('the interface follows the language', () => {
  setLangValue('no');
  assert.equal(t('Übersicht'), 'Oversikt');
  assert.equal(t('Norwegen'), 'Tyskland');
  setLangValue('en');
  assert.equal(t('Übersetze ins Norwegische.'), 'Translate into German.');
  assert.equal(t('Norskprøve'), 'German exam');
});

test('tutor prompts teach German and explain in the language of the learner', async () => {
  const P = await import('../../src/ai/prompts.ts');
  for (const lang of LANGS) {
    const all = [P.tutorSystem('x', 'immediate', 'de', lang), P.tutorSystem('x', 'end', 'mixed', lang), P.conversationReviewSystem(lang), P.openGradeSystem(lang), P.generateSystem(lang), P.writingSystem(lang), P.recommendationSystem(lang), P.readingAnalysisSystem(lang), P.wordExplainSystem(lang), P.scenarioSystem('x', { title: 'x', level: 'A2', prompt: 'x' }, 'immediate', 'de', lang)].join('\n');
    assert.doesNotMatch(all, /orwegisch|Bokmål(?!\))|Norwegen(?!\.")|Jeg |snakker|kommer"|Kari/);
    assert.match(all, /Deutschlehrer/);
    assert.match(all, lang === 'en' ? /The learner reads ENGLISH/ : /Eleven leser NORSK/);
  }
});

test('feasts of the German year', () => {
  const d = (y: number, m: number, day: number): Date => new Date(y, m - 1, day, 12);
  for (const [y, m, day] of [[2026, 4, 5], [2027, 3, 28], [2028, 4, 16], [2030, 4, 21]] as const) assert.deepEqual([easter(y).getMonth() + 1, easter(y).getDate()], [m, day]);
  assert.equal(germanFeast(d(2027, 2, 8)), 'carnival'); // Rose Monday
  assert.equal(germanFeast(d(2027, 2, 10)), null); // Ash Wednesday
  assert.equal(germanFeast(d(2027, 3, 29)), 'easter'); // Easter Monday
  assert.equal(germanFeast(d(2026, 10, 3)), 'harvest');
  assert.equal(germanFeast(d(2026, 11, 11)), 'lanterns');
  assert.equal(germanFeast(d(2026, 7, 1)), null);
  assert.equal(starSeason(d(2027, 1, 6)), true);
  assert.equal(starSeason(d(2027, 1, 7)), false);
  assert.equal(seasonalGreeting(d(2026, 12, 24)), 'Frohe Weihnachten');
});

test('numbers are written out for the voices', () => {
  assert.equal(germanNumber(21), 'einundzwanzig');
  assert.equal(germanNumber(1234), 'eintausendzweihundertvierunddreißig');
  assert.equal(germanSpeech('Am 3. Mai 1989 um 9:40 Uhr.'), 'Am dritten Mai neunzehnhundertneunundachtzig um neun Uhr vierzig.');
  assert.equal(germanSpeech('Das kostet 2,50 €.'), 'Das kostet zwei Euro fünfzig.');
  assert.equal(germanSpeech('Wählen Sie die 112!'), 'Wählen Sie die eins eins zwei!');
  assert.equal(germanSpeech('Der 17. Mai ist ein Feiertag.'), 'Der siebzehnte Mai ist ein Feiertag.');
  // 1.12.0: a number at the end of a sentence is no ordinal number
  assert.equal(germanSpeech('Ich glaube, 50. Aber in England ist das anders.'), 'Ich glaube, fünfzig. Aber in England ist das anders.');
  assert.equal(germanSpeech('Bis ins 19. Jahrhundert, bis zum 28. Geburtstag.'), 'Bis ins neunzehnte Jahrhundert, bis zum achtundzwanzigsten Geburtstag.');
  assert.equal(germanSpeech('Die Suppe von Seite 112. Danach Kuchen.'), 'Die Suppe von Seite einhundertzwölf. Danach Kuchen.');
});

test('word lists from Excel: German first, articles give noun and gender', () => {
  const plain = parseVocabularyCsv('das Haus;house\nsich freuen;to be glad\ngestern;yesterday\nDas ist gut;that is good\n', 'de');
  assert.deepEqual(plain.items.map((i) => [i.lemma, i.pos, i.gender, i.meaningDe, i.forms]), [
    ['Haus', 'subst', 'n', 'house', ['das Haus']],
    ['sich freuen', 'verb', null, 'to be glad', []],
    ['gestern', 'phrase', null, 'yesterday', []],
    ['Das ist gut', 'phrase', null, 'that is good', []],
  ]);
  const swapped = parseVocabularyCsv('English;German;Gender;POS\ntable;Tisch;der;noun\n', 'de').items[0]!;
  assert.deepEqual([swapped.lemma, swapped.meaningDe, swapped.gender, swapped.forms], ['Tisch', 'table', 'm', ['der Tisch']]);
  const own = parseVocabularyCsv('lemma;wortart;genus;bedeutung;formen;notiz\n"Tür";"subst";"f";"door";"die Tür | die Türen";"x"\n', 'de').items[0]!;
  assert.deepEqual([own.lemma, own.forms, own.note], ['Tür', ['die Tür', 'die Türen'], 'x']);
});

test('German lessons: every exercise that has a rule behind it says why (1.9.1) – only reading questions and word pairs may go without', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const dir = new URL('../../src/content-de/', import.meta.url);
  const open: string[] = [];
  for (const file of readdirSync(dir).filter((f) => /^lessons-.+\.ts$/.test(f))) {
    for (const line of readFileSync(new URL(file, dir), 'utf8').split(/\r?\n/)) {
      if (/^(gap|err|mc|ord|conj|de|to)(\[\w+\])?:/.test(line) && !/ :: \S/.test(line)) open.push(`${file}: ${line.slice(0, 80)}`);
    }
  }
  assert.deepEqual(open, []);
});

test('generated grammar drills only ask words known when the topic opens, and no modal verbs under vowel change or perfect (review 2026-12-29)', () => {
  const at = new Map(c.lessons.map((l) => [l.id, l.order]));
  const texts = (id: string): string[] => c.grammar.find((g) => g.id === id)!.exercises.map((e) => {
    const p = (locDeep(e, 'en') as Exercise).payload as { text?: string; question?: string };
    return p.text ?? p.question ?? '';
  });
  const lessonOf = (lemma: string, pos: string): number => {
    const v = c.vocabulary.find((x) => x.lemma === lemma && x.pos === pos && x.lessonId);
    assert.ok(v, lemma);
    return at.get(v.lessonId!)!;
  };
  // enough words exist before these topics open: nothing from a later lesson
  const strict: [string, RegExp, string, number][] = [
    ['g-genus', /^___ (\S+)$/, 'subst', 16],
    ['g-plural', /^(?:der|die|das) (\S+) – zwei ___$/, 'subst', 16],
    ['g-perfekt', /^Perfect of „(\S+)“/, 'verb', 12],
    ['g-partizip', /^(\S+) – er (?:hat|ist) ___$/, 'verb', 16],
    ['g-praeteritum', /^(\S+) – er ___ \(Präteritum\)$/, 'verb', 16],
  ];
  for (const [id, pattern, pos, n] of strict) {
    const topic = c.grammar.find((g) => g.id === id)!;
    // the generated exercises are the last ones of a topic; their number (and with it their ids) stays the same
    const words = texts(id).slice(-n).map((x) => pattern.exec(x)?.[1]).filter((x): x is string => !!x);
    assert.equal(words.length, n, id);
    for (const w of words) assert.ok(lessonOf(w, pos) <= at.get(topic.unlockLessonId)!, `${id}: „${w}“ comes after ${topic.unlockLessonId}`);
  }
  const present = (id: string): string[] => texts(id).map((x) => /^(\S+) – er ___ \(Präsens\)$/.exec(x)?.[1]).filter((x): x is string => !!x);
  assert.equal(present('g-praesens').length, 8);
  const changing = present('g-vokalwechsel');
  assert.equal(changing.length, 10);
  const modal = ['können', 'müssen', 'dürfen', 'wollen', 'sollen', 'mögen', 'möchten'];
  for (const w of [...modal, 'wissen', 'werden']) assert.ok(!changing.includes(w), `g-vokalwechsel: ${w}`);
  for (const id of ['g-perfekt', 'g-partizip']) for (const w of modal) assert.ok(!texts(id).some((x) => x.includes(`„${w}“`) || x.startsWith(`${w} –`)), `${id}: ${w}`);
  // every verb with a vowel change known at a1-08 is used before later ones fill up
  for (const w of ['sprechen', 'treffen', 'nehmen', 'essen', 'schlafen', 'tragen']) assert.ok(changing.includes(w), w);
});

test('corrections of the review 2026-12-29: one right answer, floors and flatmates in Norwegian', () => {
  const all = (lang: 'en' | 'no'): string => JSON.stringify(locDeep({ lessons: c.lessons, grammar: c.grammar, vocabulary: c.vocabulary, exercises: c.exercises, listening: c.listening, writing: german.writing }, lang));
  const no = all('no');
  const en = all('en');
  // „Wir treffen euch um acht.“ is correct German as well
  const meet = c.exercises.filter((e) => (e.payload as { text?: string }).text === 'Wir treffen ___ um acht.');
  assert.equal(meet.length, 2);
  for (const e of meet) assert.ok(!(e.payload as { wordBank: string[] }).wordBank.includes('euch'), e.id);
  // weil or denn: the position of the verb has to show it
  assert.ok(!c.exercises.some((e) => (e.payload as { text?: string }).text === 'Wir bleiben hier, ___ es regnet.'));
  assert.ok(c.exercises.some((e) => (e.payload as { text?: string }).text === 'Wir bleiben hier, ___ es draußen kalt ist.'));
  // a „samboer“ is a partner, not a flatmate
  assert.ok(!/samboer/i.test(no));
  // the ground floor is „første etasje“ in Norway: dritter Stock = fjerde etasje
  assert.ok(!no.includes('tredje etasje') && !no.includes('(2. etasje'));
  assert.ok(no.includes('herr Brandt i fjerde etasje') && no.includes('(3. etasje til venstre)'));
  // the greeting is „Guten Tag, Herr Müller“
  assert.ok(!en.includes('Guten Tag, **Herrn**') && en.includes('Guten Tag, Herr Müller'));
  // matching: München lies in Bavaria – no place may fit two words
  for (const e of c.exercises.filter((x) => x.type === 'match_pairs')) {
    const right = (e.payload as { pairs: { right: string }[] }).pairs.map((p) => p.right);
    assert.ok(!(right.some((r) => /München/.test(r)) && right.some((r) => /Bayern|Österreich/.test(r))), e.id);
  }
  // „die Semmel“ is said in Bavaria and Austria too: beside it no right side may be a region alone
  const dialect = (locDeep(c.exercises.find((x) => x.id === 'c1-05.1')!, 'en') as Exercise).payload as { pairs: { left: string; right: string }[] };
  assert.ok(dialect.pairs.some((p) => p.left === 'die Semmel'));
  assert.deepEqual(dialect.pairs.filter((p) => /^(northern Germany|Bavaria and Austria|Bavaria|Austria|Switzerland)$/.test(p.right)), []);
  assert.equal(dialect.pairs.find((p) => p.left === 'servus')!.right, 'hello, bye (Bavaria, Austria)');
});
