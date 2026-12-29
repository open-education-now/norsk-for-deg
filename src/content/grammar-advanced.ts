/**
 * Helpers for the grammar topics of B2 and C1 (1.12.0). Texts are written „German ¦ English“ in one string, so no translation
 * can be forgotten; the English half goes to GRAMMAR_EN via `tr`. Every sentence exercise brings the translation of its whole
 * solution sentence (`SOLUTION_DE_ADVANCED`, shown after the answer).
 */
import type { ErrorCategory } from '../domain/exercise-schema.ts';
import { solutionNorwegian } from '../domain/solution-text.ts';
import { exercises, WORD_MISSING, WRONG_PLACE, type Opts, type RawExercise } from './builders.ts';
import { tr } from './grammar-more.ts';
import type { GrammarTopic } from './schema.ts';

export const SOLUTION_DE_ADVANCED: Record<string, string> = {};

/** „Deutsch ¦ English“ → German text, English registered. */
export function b(both: string): string {
  const [de, en, more] = both.split(' ¦ ');
  if (!de || !en || more !== undefined) throw new Error(`Grammatik: „Deutsch ¦ English“ erwartet: ${both.slice(0, 80)}`);
  return de === en ? de : tr(de, en); // the same in both languages: nothing to translate
}
const maybe = (s: string): string => (s.includes(' ¦ ') ? b(s) : s);

type TopicHead = Pick<GrammarTopic, 'id' | 'level' | 'order' | 'category' | 'skillId' | 'unlockLessonId'> & {
  title: string;
  rule: string;
  explanation: string[];
  contrast: string;
  /** [Norwegian, „German ¦ English“] */
  examples: [string, string][];
  /** [wrong, right, „German ¦ English“] */
  commonErrors: [string, string, string][];
  /** kind of mistake the exercises of this topic stand for */
  cat: ErrorCategory;
};
export type RawTopic = Omit<GrammarTopic, 'exercises'> & { exercises: RawExercise[] };

export function advancedTopic({ cat, ...t }: TopicHead, build: (x: ReturnType<typeof short>) => RawExercise[]): RawTopic {
  const title = b(t.title);
  return {
    ...t,
    title,
    rule: b(t.rule),
    explanation: t.explanation.map(b),
    contrast: b(t.contrast),
    examples: t.examples.map(([no, de]) => ({ no, de: b(de) })),
    commonErrors: t.commonErrors.map(([wrong, right, note]) => ({ wrong, right, note: b(note) })),
    exercises: build(short(exercises({ prefix: t.id, level: t.level, skillId: t.skillId, objective: title, grammarTopicId: t.id }), cat)),
  };
}

function short(x: ReturnType<typeof exercises>, cat: ErrorCategory) {
  const o = (why: string, more: Partial<Opts> = {}): Opts => ({ why: b(why), cat, diff: 2, ...more });
  const said = (e: RawExercise, meaning: string): RawExercise => {
    SOLUTION_DE_ADVANCED[solutionNorwegian(e as never)!.trim()] = b(meaning);
    return e;
  };
  return {
    /** gap(s); `bank` = words to choose from */
    gap: (text: string, accepted: string[], why: string, meaning: string, bank?: string[]) => said(x.cloze(text, [accepted], o(why), bank), meaning),
    /** The first option is the right one (they are shuffled); `meaning` when the options are Norwegian sentences. */
    pick: (question: string, options: string[], why: string, meaning?: string) => {
      const e = x.mc(b(question), options.map(maybe), 0, o(why, { area: 'grammar' }));
      return meaning ? said(e, meaning) : e;
    },
    order: (sentence: string, meaning: string, why: string, also: string[] = []) => said(x.order(sentence, { ...o(why), translation: b(meaning), also }), meaning),
    wrong: (sentence: string, index: number, correction: string, why: string, meaning: string) => said(x.findError(sentence, index, correction, o(why)), meaning),
    /** Two words swapped: both positions count. */
    swapped: (sentence: string, index: number, correction: string, fixed: string, why: string, meaning: string) =>
      said(x.findError(sentence, index, correction, o(why, { fixed, alsoAt: [index + 1] }), WRONG_PLACE), meaning),
    /** A word is missing between `index` and the next one. */
    missing: (sentence: string, index: number, correction: string, fixed: string, why: string, meaning: string) =>
      said(x.findError(sentence, index, correction, o(why, { fixed, alsoAt: [index + 1] }), WORD_MISSING), meaning),
    toNo: (source: string, accepted: string[], why: string) => x.toNo(b(source), accepted, o(why, { area: 'writing' })),
    pairs: (pairs: [string, string][], why: string) => x.pairs(pairs, o(why, { area: 'grammar' })),
  };
}

/** Table as one „German ¦ English“ text: cells separated by „ | “, a cell may itself be „German ¦ English“. First row = headings. */
export function table(...rows: string[]): string {
  const side = (n: 0 | 1): string =>
    rows.map((r) => `| ${r.split(' | ').map((cell) => { const [de, en] = cell.split(' ¦ '); return n === 1 ? (en ?? de) : de; }).join(' | ')} |`).join('\n');
  return `${side(0)} ¦ ${side(1)}`;
}
