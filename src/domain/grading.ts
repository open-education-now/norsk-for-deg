/**
 * Deterministic grading of closed exercises (UE-02) and the public
 * exercise view without solutions (UE-03).
 */
import type * as z from 'zod';
import {
  answerSchemas,
  type ErrorCategory,
  type Exercise,
  type ExerciseType,
  type GradeResult,
  clozePayload,
  clozeSolution,
  dictationPayload,
  dictationSolution,
  speakPayload,
  speakSolution,
  conjugationPayload,
  conjugationSolution,
  errorDetectionPayload,
  errorDetectionSolution,
  flashcardPayload,
  matchPairsPayload,
  mcPayload,
  mcSolution,
  nounInflectionPayload,
  translationPayload,
  translationSolution,
  wordOrderPayload,
  wordOrderSolution,
} from './exercise-schema.ts';
import { course } from '../course/current.ts';
import { correctedSentence, levenshtein, normalizeAnswer, seededPermutation } from './text.ts';
import { toBritish } from './english-spelling.ts';
import { otherNumbers, writeLike } from './written-forms.ts';

export interface CellFeedback {
  label: string;
  given: string;
  expected: string;
  ok: boolean;
}

export interface GradeFeedback {
  result: GradeResult;
  /** 0..1 – share of correct parts */
  score: number;
  /** model solution(s) for display */
  correctAnswers: string[];
  message: string;
  details?: CellFeedback[];
  /** hint for a typo or special characters */
  note?: string;
  /** true if an open answer may be re-graded by AI/user */
  reviewable: boolean;
  errorCategory?: ErrorCategory;
}

/** What the client sees before answering – without solutions. */
export interface PublicExercise {
  id: string;
  type: ExerciseType;
  level: string;
  area: string;
  skillId: string;
  objective: string;
  instruction: string;
  hints: string[];
  difficulty: number;
  source: string;
  lessonId: string | null;
  grammarTopicId: string | null;
  view: Record<string, unknown>;
}

export function publicView(ex: Exercise): PublicExercise {
  let view: Record<string, unknown>;
  switch (ex.type) {
    case 'multiple_choice': {
      const p = mcPayload.parse(ex.payload);
      view = { question: p.question, options: p.options, ...(p.translation ? { translation: p.translation } : {}) };
      break;
    }
    case 'translation': {
      const p = translationPayload.parse(ex.payload);
      view = { source: p.source, direction: p.direction };
      break;
    }
    case 'cloze': {
      const p = clozePayload.parse(ex.payload);
      view = { parts: p.text.split('___'), wordBank: p.wordBank ?? null };
      break;
    }
    case 'word_order': {
      const p = wordOrderPayload.parse(ex.payload);
      const perm = seededPermutation(p.tokens.length, ex.id);
      view = { tokens: perm.map((i) => p.tokens[i]), translation: p.translation ?? null };
      break;
    }
    case 'match_pairs': {
      const p = matchPairsPayload.parse(ex.payload);
      const perm = seededPermutation(p.pairs.length, ex.id);
      view = { left: p.pairs.map((x) => x.left), right: perm.map((i) => p.pairs[i]?.right) };
      break;
    }
    case 'flashcard': {
      const p = flashcardPayload.parse(ex.payload);
      view = { front: p.front };
      break;
    }
    case 'error_detection': {
      const p = errorDetectionPayload.parse(ex.payload);
      view = { tokens: p.tokens };
      break;
    }
    case 'conjugation': {
      const p = conjugationPayload.parse(ex.payload);
      view = { verb: p.verb, meaning: p.meaning, labels: p.labels };
      break;
    }
    case 'noun_inflection': {
      const p = nounInflectionPayload.parse(ex.payload);
      view = { lemma: p.lemma, meaning: p.meaning, labels: p.labels };
      break;
    }
    case 'dictation': {
      // The text must be available for speech output in the browser; it is not displayed.
      const p = dictationPayload.parse(ex.payload);
      view = { listen: p.listen };
      break;
    }
    case 'speak': {
      const p = speakPayload.parse(ex.payload);
      view = { text: p.text, translation: p.translation };
      break;
    }
  }
  if (ex.type === 'multiple_choice') {
    const listen = mcPayload.parse(ex.payload).listen;
    if (listen) view.listen = listen;
  }
  return {
    id: ex.id,
    type: ex.type,
    level: ex.level,
    area: ex.area,
    skillId: ex.skillId,
    objective: ex.objective,
    instruction: ex.instruction,
    hints: ex.hints,
    difficulty: ex.difficulty,
    source: ex.source,
    lessonId: ex.lessonId,
    grammarTopicId: ex.grammarTopicId,
    view,
  };
}

/** Model solution(s) for display after an answer or deliberate reveal. */
export function solutionDisplay(ex: Exercise): string[] {
  switch (ex.type) {
    case 'multiple_choice': {
      const p = mcPayload.parse(ex.payload);
      return [p.options[mcSolution.parse(ex.solution).correctIndex] ?? ''];
    }
    case 'translation':
      return translationSolution.parse(ex.solution).accepted;
    case 'cloze': {
      const p = clozePayload.parse(ex.payload);
      const s = clozeSolution.parse(ex.solution);
      const parts = p.text.split('___');
      return [parts.map((part, i) => part + (i < s.blanks.length ? (s.blanks[i]?.[0] ?? '') : '')).join('')];
    }
    case 'word_order':
      // the most usual orders come first; the rest is accepted but would only confuse here
      return wordOrderSolution.parse(ex.solution).accepted.slice(0, 3);
    case 'match_pairs':
      return matchPairsPayload.parse(ex.payload).pairs.map((p) => `${p.left} – ${p.right}`);
    case 'flashcard':
      return [flashcardPayload.parse(ex.payload).back];
    case 'error_detection': {
      const p = errorDetectionPayload.parse(ex.payload);
      const s = errorDetectionSolution.parse(ex.solution);
      return [`„${p.tokens[s.errorIndex]?.replace(/,$/, '')}“ → „${s.correction}“: ${correctedSentence(p.tokens, s)}`];
    }
    case 'conjugation':
      return conjugationSolution.parse(ex.solution).cells.map((c) => `${c.label}: ${c.accepted.join(' / ')}`);
    case 'noun_inflection':
      return conjugationSolution.parse(ex.solution).cells.map((c) => `${c.label}: ${c.accepted.join(' / ')}`);
    case 'dictation':
      return dictationSolution.parse(ex.solution).accepted;
    case 'speak':
      return speakSolution.parse(ex.solution).accepted;
  }
}

/** Length of the longest common word sequence (for repeat-aloud). */
function lcsWords(a: string[], b: string[]): number {
  const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i]![j] = a[i - 1] === b[j - 1] ? dp[i - 1]![j - 1]! + 1 : Math.max(dp[i - 1]![j]!, dp[i]![j - 1]!);
  return dp[a.length]![b.length]!;
}

/**
 * Grading repeat-aloud: how many words of the target sentence did speech recognition understand in the right
 * order? This is NOT a pronunciation score – only an indication of intelligibility.
 */
export function speechMatch(recognized: string, target: string): { ratio: number; missing: string[] } {
  // speech recognition writes „50 kr“ for „femti kroner“
  const same = writeLike(target, recognized, course().answerLangs.learned, true);
  const t = same.expected.split(' ').filter(Boolean);
  const r = same.given.split(' ').filter(Boolean);
  if (!t.length) return { ratio: 0, missing: [] };
  const rs = new Set(r);
  return { ratio: lcsWords(t, r) / t.length, missing: t.filter((w) => !rs.has(w)) };
}

export type MatchKind = 'exact' | 'typo' | 'special' | 'written' | 'none';

/**
 * Typo tolerance (0.27.0, owner's request „weis“ → right, show „weiß“):
 * - 'de': German/English answers – ß/ss/s and ä/ae spellings are the same; per word one missing, extra or swapped
 *   letter from 4 letters, one wrong letter from 6 letters, two slips from 9 letters. Endings do not matter here.
 * - 'no': Norwegian answers – one letter from 6 letters, never at the word ending (huset/husene) and never æ/ø/å.
 * - false: no tolerance (gaps, word order – the form itself is being practised).
 * Never a typo: an answer that is itself another word the course knows („Hand“ for „Hund“, „kjøper“ for „kjører“).
 */
export type Tolerance = false | 'no' | 'de';

/** German spelling variants that are no mistake for a learner: ß = ss, ä/ö/ü = ae/oe/ue. */
function foldGerman(s: string): string {
  return s.replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue');
}

/** Damerau distance (adjacent swap counts as one) with an upper bound. */
function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2]![j - 2]! + 1);
      d[i]![j] = v;
    }
  }
  return d[a.length]![b.length]!;
}

/**
 * Words the course knows, per course: `learned` = words and forms of the language being learned (vocabulary, example
 * sentences), `meanings` = the words of all meanings in the languages of the explanations. An answer that differs from
 * the solution by one letter but is one of these words is another word, not a typo (review 2026-12-29: „Hand“ counted
 * for „Hund“, „kjøper“ for „kjører“). Built on first use – only when an answer is within the tolerance at all.
 */
const knownWords = new Map<string, { learned: Set<string>; meanings: Set<string> }>();
function known(): { learned: Set<string>; meanings: Set<string> } {
  const c = course();
  const ready = knownWords.get(c.id);
  if (ready) return ready;
  const k = { learned: new Set<string>(), meanings: new Set<string>() };
  const add = (set: Set<string>, text: string): void => {
    for (const w of normalizeAnswer(text).split(' ')) {
      if (!w) continue;
      set.add(w);
      set.add(foldGerman(w));
    }
  };
  const content = c.loadContent();
  for (const v of content.vocabulary) {
    add(k.learned, v.lemma);
    for (const f of v.forms) add(k.learned, f);
    for (const e of v.examples) add(k.learned, e.no);
    for (const lang of c.uiLangs) for (const m of c.meaningAnswers(v.meaningDe, lang)) add(k.meanings, m);
  }
  for (const l of content.lessons) for (const e of l.examples) add(k.learned, e.no);
  for (const g of content.grammar) for (const e of g.examples) add(k.learned, e.no);
  knownWords.set(c.id, k);
  return k;
}

/** The answer in the language being learned has, where it differs from the solution, another word the course knows. */
function otherKnownWord(expected: string, given: string): boolean {
  const e = expected.split(' ');
  const g = given.split(' ');
  return e.length === g.length && g.some((w, i) => w !== e[i] && known().learned.has(w));
}

/** German answer within the tolerance: word by word, the same number of words. */
function germanTypo(expected: string, given: string): boolean {
  const e = foldGerman(expected).split(' ');
  const g = foldGerman(given).split(' ');
  if (e.length !== g.length) return false;
  let errors = 0;
  for (let i = 0; i < e.length; i++) {
    const x = e[i] ?? '';
    const y = g[i] ?? '';
    if (x === y) continue;
    // „weis“ ↔ „weiss“: s/ss counts as the same spelling
    if (x.replace(/ss/g, 's') === y.replace(/ss/g, 's')) continue;
    const len = Math.max(x.length, y.length);
    const allowed = len >= 9 ? 2 : len >= 4 ? 1 : 0;
    const dist = editDistance(x, y, allowed);
    if (dist > allowed) return false;
    // short words: one changed letter mostly gives another word (Maus/Haus, then/than) – only a missing, extra or swapped letter is a slip
    if (len < 6 && x.length === y.length && [...x].filter((ch, k) => ch !== y[k]).length === 1) return false;
    // the answer is another word of the course (lesen/leben, kaufen/laufen): a wrong meaning, not a typo
    if (known().meanings.has(y)) return false;
    errors += dist;
  }
  // a long answer may contain a few slips, a short one only one
  return errors <= Math.max(1, Math.floor(expected.length / 8));
}

/**
 * Compares an answer with all allowed variants.
 * - exact: identical after normalisation
 * - typo: small slip within the tolerance (see `Tolerance`) – counts as correct, the right spelling is shown
 * - special: identical only after folding æ/ø/å (NOT counted as correct)
 * - written: the whole answer is only a number or an abbreviation where the word is being learned („50“ for „femti“)
 * `rewritten`: right, but numbers, times or abbreviations are written differently from the solution („50 kr“, 1.5.0)
 */
export function matchAgainst(given: string, accepted: string[], allowTypo: boolean | Tolerance): { kind: MatchKind; best: string; rewritten?: boolean } {
  const plain = compareTexts(given, accepted, allowTypo);
  if (plain.kind === 'exact' || !normalizeAnswer(given)) return plain;
  const { learned, explained } = course().answerLangs;
  const meaning = allowTypo === 'de';
  const langs = meaning ? explained : [learned];
  if (meaning && explained.includes('en')) {
    const g = normalizeAnswer(toBritish(given));
    const same = accepted.find((a) => normalizeAnswer(toBritish(a)) === g);
    if (same !== undefined) return { kind: 'exact', best: same };
  }
  let near: { kind: MatchKind; best: string } | null = null;
  for (const lang of langs) {
    for (const a of accepted) {
      for (const form of /\(/.test(a) ? [a, a.replace(/\([^)]*\)/g, ' ')] : [a]) {
        const w = writeLike(form, given, lang);
        if (!w.changed) continue;
        const m = compareTexts(w.given, [w.expected], allowTypo);
        if (m.kind === 'exact') return w.single && !meaning ? { kind: 'written', best: a } : { kind: 'exact', best: a, rewritten: true };
        if (m.kind !== 'none' && !near) near = { kind: m.kind, best: a };
      }
    }
  }
  if (plain.kind === 'typo' && langs.some((lang) => otherNumbers(plain.best, given, lang))) return near ?? { kind: 'none', best: accepted[0] ?? '' };
  return plain.kind === 'none' && near ? near : plain;
}

function compareTexts(given: string, accepted: string[], allowTypo: boolean | Tolerance): { kind: MatchKind; best: string } {
  const tolerance: Tolerance = allowTypo === true ? 'no' : allowTypo;
  const g = normalizeAnswer(given);
  if (!g) return { kind: 'none', best: accepted[0] ?? '' };
  for (const a of accepted) if (normalizeAnswer(a) === g) return { kind: 'exact', best: a };
  // 0.23.2: notes in brackets in a solution („Bitte sehr (beim Geben)“) do not have to be typed
  for (const a of accepted) if (/\(/.test(a) && normalizeAnswer(a.replace(/\([^)]*\)/g, ' ')) === g) return { kind: 'exact', best: a };
  // ei/en for feminine words: both variants are Bokmål (ei bok = en bok, boka = boken)
  for (const a of accepted) if (course().spelling.same(normalizeAnswer(a), g)) return { kind: 'exact', best: a };
  for (const a of accepted) {
    const n = normalizeAnswer(a);
    if (course().spelling.fold(n) === course().spelling.fold(g) && course().spelling.special.test(n + g)) return { kind: 'special', best: a };
  }
  if (tolerance === 'de') {
    for (const a of accepted) {
      const n = normalizeAnswer(a);
      if (foldGerman(n) === foldGerman(g) || germanTypo(n, g) || (/\(/.test(a) && germanTypo(normalizeAnswer(a.replace(/\([^)]*\)/g, ' ')), g))) return { kind: 'typo', best: a };
    }
  }
  if (tolerance === 'no') {
    for (const a of accepted) {
      const n = normalizeAnswer(a);
      if (n.length >= 6 && levenshtein(n, g, 1) === 1) {
        // the deviation must not involve special letters and must not be a word ending
        const diffInvolvesSpecial = course().spelling.special.test(diffChars(n, g));
        if (!diffInvolvesSpecial && !endingChanged(n, g) && !course().spelling.otherWord?.(n, g) && !otherKnownWord(n, g)) return { kind: 'typo', best: a };
      }
    }
  }
  return { kind: 'none', best: accepted[0] ?? '' };
}

/**
 * Gap with „en“ instead of „ei“ (or „boken“ instead of „boka“): check in the whole sentence whether only the
 * feminine variant differs – then the input counts as another allowed answer for this gap.
 */
function withFeminineGap(parts: string[], blanks: string[][], gap: number, given: string): string[] {
  const accepted = blanks[gap] ?? [];
  if (!given.trim() || accepted.some((x) => normalizeAnswer(x) === normalizeAnswer(given))) return accepted;
  const fill = (value: string): string => normalizeAnswer(parts.map((p, i) => p + (i < blanks.length ? (i === gap ? value : (blanks[i]?.[0] ?? '')) : '')).join(''));
  const given1 = fill(given);
  return accepted.some((x) => course().spelling.same(fill(x), given1)) ? [...accepted, given] : accepted;
}

function diffChars(a: string, b: string): string {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return (a[i] ?? '') + (b[i] ?? '');
}

/** Grammatically relevant endings (e.g. huset/husene, jobber/jobbet) are not typos. */
function endingChanged(a: string, b: string): boolean {
  const wa = a.split(' ');
  const wb = b.split(' ');
  if (wa.length !== wb.length) return true;
  for (let i = 0; i < wa.length; i++) {
    const x = wa[i] ?? '';
    const y = wb[i] ?? '';
    if (x === y) continue;
    // a difference in the last 2 characters of a word counts as a change of ending
    let k = 0;
    while (k < x.length && k < y.length && x[k] === y[k]) k++;
    if (k >= Math.min(x.length, y.length) - 2) return true;
    if (Math.min(x.length, y.length) <= 3) return true;
  }
  return false;
}

function messageFor(result: GradeResult): string {
  switch (result) {
    case 'correct':
      return 'Richtig.';
    case 'correct_with_typo':
      return 'Richtig – mit kleinem Tippfehler.';
    case 'almost':
      return 'Fast richtig – achte auf die Schreibweise.';
    case 'incorrect':
      return 'Noch nicht richtig.';
    case 'revealed':
      return 'Lösung aufgedeckt.';
  }
}

function build(result: GradeResult, score: number, ex: Exercise, extra: Partial<GradeFeedback> = {}): GradeFeedback {
  return {
    result,
    score,
    correctAnswers: solutionDisplay(ex),
    message: messageFor(result),
    reviewable: false,
    ...(result === 'correct' ? {} : { errorCategory: ex.errorCategory }),
    ...extra,
  };
}

function gradeCells(ex: Exercise, given: string[], cells: { label: string; accepted: string[] }[]): GradeFeedback {
  let ok = 0;
  let special = 0;
  let written = '';
  let digits = 0;
  const details: CellFeedback[] = cells.map((c, i) => {
    const m = matchAgainst(given[i] ?? '', c.accepted, false);
    if (m.kind === 'exact') ok++;
    else if (m.kind === 'special') special++;
    else if (m.kind === 'written') {
      digits++;
      written ||= m.best;
    }
    return { label: c.label, given: given[i] ?? '', expected: c.accepted.join(' / '), ok: m.kind === 'exact' };
  });
  const score = ok / cells.length;
  const result: GradeResult = score === 1 ? 'correct' : special + digits > 0 && ok + special + digits === cells.length ? 'almost' : 'incorrect';
  return build(result, score, ex, {
    details,
    ...(special > 0 ? { note: course().spelling.note, errorCategory: 'special_letters' as ErrorCategory } : digits > 0 ? asWord(written) : {}),
  });
}

const otherWriting = (best: string): Partial<GradeFeedback> => ({ note: `Richtig – in der Lösung steht: „${best}“.` });
const asWord = (best: string): Partial<GradeFeedback> => ({ note: `Das stimmt – schreib es hier aber als Wort: „${best}“.`, reviewable: false });

/** Right answer with a remark of the course on the spelling (German: nouns with a capital letter). */
function spellingNote(expected: string, given: string): Partial<GradeFeedback> {
  const note = course().spelling.remark?.(expected, given);
  return note ? { note } : {};
}

/** Grades an answer. Throws ZodError for an invalid answer format. */
export function grade(ex: Exercise, rawAnswer: unknown): GradeFeedback {
  switch (ex.type) {
    case 'multiple_choice': {
      const a = answerSchemas.multiple_choice.parse(rawAnswer);
      const ok = a.index === mcSolution.parse(ex.solution).correctIndex;
      return build(ok ? 'correct' : 'incorrect', ok ? 1 : 0, ex);
    }
    case 'translation': {
      const a = answerSchemas.translation.parse(rawAnswer);
      // 0.27.0: German answers (no → de) more tolerant than Norwegian ones
      const direction = translationPayload.safeParse(ex.payload).data?.direction;
      const m = matchAgainst(a.text, translationSolution.parse(ex.solution).accepted, direction === 'no_de' ? 'de' : 'no');
      if (m.kind === 'exact') return build('correct', 1, ex, m.rewritten ? otherWriting(m.best) : direction === 'no_de' ? {} : spellingNote(m.best, a.text));
      if (m.kind === 'written') return build('almost', 0.5, ex, asWord(m.best));
      if (m.kind === 'typo') return build('correct_with_typo', 1, ex, { note: `Richtig – so schreibt man es: „${m.best}“.` });
      if (m.kind === 'special') return build('almost', 0.5, ex, { note: course().spelling.note, errorCategory: 'special_letters', reviewable: false });
      // Open translation: other correct wordings are possible → can be re-graded
      return build('incorrect', 0, ex, { reviewable: normalizeAnswer(a.text).length > 0 });
    }
    case 'cloze': {
      const a = answerSchemas.cloze.parse(rawAnswer);
      const s = clozeSolution.parse(ex.solution);
      const parts = clozePayload.safeParse(ex.payload).data?.text.split('___');
      return gradeCells(
        ex,
        a.blanks,
        s.blanks.map((acc, i) => ({ label: `Lücke ${i + 1}`, accepted: parts ? withFeminineGap(parts, s.blanks, i, a.blanks[i] ?? '') : acc })),
      );
    }
    case 'word_order': {
      const a = answerSchemas.word_order.parse(rawAnswer);
      const p = wordOrderPayload.parse(ex.payload);
      const perm = seededPermutation(p.tokens.length, ex.id);
      const shown = perm.map((i) => p.tokens[i] ?? '');
      if (new Set(a.order).size !== a.order.length || a.order.some((i) => i >= shown.length)) return build('incorrect', 0, ex);
      const sentence = a.order.map((i) => shown[i]).join(' ');
      const complete = a.order.length === shown.length;
      const m = matchAgainst(sentence, wordOrderSolution.parse(ex.solution).accepted, false);
      const ok = complete && m.kind === 'exact';
      return build(ok ? 'correct' : 'incorrect', ok ? 1 : 0, ex, ok ? {} : { note: complete ? `Deine Reihenfolge: „${sentence}“` : 'Es wurden nicht alle Bausteine verwendet.' });
    }
    case 'match_pairs': {
      const a = answerSchemas.match_pairs.parse(rawAnswer);
      const p = matchPairsPayload.parse(ex.payload);
      const perm = seededPermutation(p.pairs.length, ex.id);
      // a.mapping[leftIndex] = index in the displayed right column
      let ok = 0;
      const details: CellFeedback[] = p.pairs.map((pair, li) => {
        const shownIdx = a.mapping[li] ?? -1;
        const original = shownIdx >= 0 ? perm[shownIdx] : -1;
        const good = original === li;
        if (good) ok++;
        return { label: pair.left, given: shownIdx >= 0 ? (p.pairs[original ?? 0]?.right ?? '') : '', expected: pair.right, ok: good };
      });
      const score = ok / p.pairs.length;
      return build(score === 1 ? 'correct' : 'incorrect', score, ex, { details });
    }
    case 'flashcard': {
      const a = answerSchemas.flashcard.parse(rawAnswer);
      return build(a.knew ? 'correct' : 'incorrect', a.knew ? 1 : 0, ex, { note: 'Selbsteinschätzung' });
    }
    case 'error_detection': {
      const a = answerSchemas.error_detection.parse(rawAnswer);
      const s = errorDetectionSolution.parse(ex.solution);
      // swapped words: either one is in the wrong place (`also`)
      const ok = a.index === s.errorIndex || (s.also ?? []).includes(a.index);
      return build(ok ? 'correct' : 'incorrect', ok ? 1 : 0, ex);
    }
    case 'conjugation': {
      const a = answerSchemas.conjugation.parse(rawAnswer);
      return gradeCells(ex, a.cells, conjugationSolution.parse(ex.solution).cells);
    }
    case 'noun_inflection': {
      const a = answerSchemas.noun_inflection.parse(rawAnswer);
      return gradeCells(ex, a.cells, conjugationSolution.parse(ex.solution).cells);
    }
    case 'dictation': {
      const a = answerSchemas.dictation.parse(rawAnswer);
      const m = matchAgainst(a.text, dictationSolution.parse(ex.solution).accepted, true);
      if (m.kind === 'exact') return build('correct', 1, ex, m.rewritten ? otherWriting(m.best) : spellingNote(m.best, a.text));
      if (m.kind === 'written') return build('almost', 0.5, ex, asWord(m.best));
      if (m.kind === 'typo') return build('correct_with_typo', 1, ex, { note: `Fast perfekt – richtig geschrieben: „${m.best}“.` });
      if (m.kind === 'special') return build('almost', 0.5, ex, { note: course().spelling.note, errorCategory: 'special_letters', reviewable: false });
      return build('incorrect', 0, ex);
    }
    case 'speak': {
      const a = answerSchemas.speak.parse(rawAnswer);
      const targets = speakSolution.parse(ex.solution).accepted;
      if (a.typed) {
        // 1.11.0: written from memory – checked like a dictation, and no words about speech recognition
        const w = matchAgainst(a.text, targets, true);
        const note = 'Getippt statt gesprochen: Die Aufgabe zählt als erledigt, aber nicht für „Sprechen“.';
        if (w.kind === 'exact') return build('correct', 1, ex, { note });
        if (w.kind === 'typo') return build('correct_with_typo', 1, ex, { note });
        const almost = w.kind !== 'none' || Math.max(...targets.map((x) => speechMatch(a.text, x).ratio)) >= 0.5;
        return almost ? build('almost', 0.5, ex, { note, reviewable: false }) : build('incorrect', 0, ex, { note, reviewable: false });
      }
      const best = targets.map((t) => ({ t, ...speechMatch(a.text, t) })).sort((x, y) => y.ratio - x.ratio)[0]!;
      const heard = a.text.trim() ? `Erkannt: „${a.text.trim()}“.` : 'Es wurde nichts erkannt.';
      const miss = best.missing.length ? ` Nicht erkannt: ${best.missing.map((w) => `„${w}“`).join(', ')}.` : '';
      const disclaimer = ' (Das ist keine Aussprachebewertung, sondern zeigt, was die Spracherkennung verstanden hat.)';
      if (best.ratio >= 0.85) return build('correct', 1, ex, { note: heard + miss + disclaimer });
      if (best.ratio >= 0.5) return build('almost', 0.5, ex, { note: heard + miss + disclaimer, reviewable: false });
      return build('incorrect', 0, ex, { note: heard + miss + disclaimer, reviewable: false });
    }
  }
}

export function isCorrect(result: GradeResult): boolean {
  return result === 'correct' || result === 'correct_with_typo';
}

export type AnswerFor<T extends ExerciseType> = z.infer<(typeof answerSchemas)[T]>;

/**
 * Reading comprehension questions about a lesson text („Lies „…“. …“) – the reading text is shown in the exercise (0.15.0).
 * Only multiple-choice questions referring to the reading text; translations etc. (also area „reading“) are not included.
 */
export function needsLessonReading(ex: { type: string; area: string; lessonId: string | null; payload: unknown; instruction?: string }): boolean {
  if (ex.type !== 'multiple_choice' || ex.area !== 'reading' || !ex.lessonId) return false;
  // German course: marked by the instruction, the question is in the language of the interface
  if (ex.instruction?.startsWith('Leseverstehen')) return true;
  const q = (ex.payload as { question?: unknown }).question;
  return typeof q === 'string' && /^Lies\b/.test(q.trim());
}
