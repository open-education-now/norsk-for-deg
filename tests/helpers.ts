/** Test helpers: sample answers from solutions. */
import type { Exercise } from '../src/domain/exercise-schema.ts';
import type { PublicExercise } from '../src/domain/grading.ts';

let rid = 0;
export const reqId = (): string => `test-req-${Date.now()}-${++rid}`;

/** Creates a correct answer from the stored solution (tests only). */
export function correctAnswer(ex: Exercise, view: PublicExercise): unknown {
  const sol = ex.solution as any;
  const v = view.view as any;
  switch (ex.type) {
    case 'multiple_choice':
      return { index: sol.correctIndex };
    case 'translation':
    case 'dictation':
    case 'speak':
      return { text: sol.accepted[0] };
    case 'cloze':
      return { blanks: sol.blanks.map((b: string[]) => b[0]) };
    case 'word_order': {
      const target: string[] = sol.accepted[0].replace(/,/g, '').split(' ');
      const used = new Set<number>();
      return {
        order: target.map((t) => {
          const i = (v.tokens as string[]).findIndex((x, idx) => !used.has(idx) && x.toLowerCase() === t.toLowerCase());
          used.add(i);
          return i;
        }),
      };
    }
    case 'match_pairs': {
      const pairs = (ex.payload as any).pairs as { left: string; right: string }[];
      return { mapping: pairs.map((p) => (v.right as string[]).indexOf(p.right)) };
    }
    case 'flashcard':
      return { knew: true };
    case 'error_detection':
      return { index: sol.errorIndex };
    case 'conjugation':
    case 'noun_inflection':
      return { cells: sol.cells.map((c: { accepted: string[] }) => c.accepted[0]) };
  }
}

/** Wrong answer matching the type. */
export function wrongAnswer(ex: Exercise, view: PublicExercise): unknown {
  const v = view.view as any;
  switch (ex.type) {
    case 'multiple_choice':
      return { index: ((ex.solution as any).correctIndex + 1) % (v.options as string[]).length };
    case 'translation':
    case 'dictation':
    case 'speak':
      return { text: 'helt feil svar' };
    case 'cloze':
      return { blanks: (ex.solution as any).blanks.map(() => 'xyz') };
    case 'word_order':
      return { order: [] };
    case 'match_pairs':
      return { mapping: (v.left as string[]).map(() => -1) };
    case 'flashcard':
      return { knew: false };
    case 'error_detection':
      // swapped words: the other one counts too (`also`) – take a place that is really wrong
      return { index: (v.tokens as string[]).findIndex((_, i) => i !== (ex.solution as any).errorIndex && !((ex.solution as any).also ?? []).includes(i)) };
    case 'conjugation':
    case 'noun_inflection':
      return { cells: (v.labels as string[]).map(() => 'xyz') };
  }
}
