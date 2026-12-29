/**
 * Whole solution sentence with translation for the server and HTML version (0.15.4).
 * Translations: the exercise's own fields, the machine-made list `SOLUTION_DE`, lines of the listening dialogues.
 * Content is personalised („Maxim“ → display name) – for the look-up the name is swapped back.
 */
import { SOLUTION_DE_ADVANCED } from './grammar-advanced.ts';
import { SOLUTION_DE_MORE } from './solution-translations-more.ts';
import type { Exercise } from '../domain/exercise-schema.ts';
import { LEARNER_NAME } from '../domain/personalize.ts';
import { solutionText, type SolutionText } from '../domain/solution-text.ts';
import { loadContent } from './index.ts';
import { SOLUTION_DE } from './solution-translations.ts';

let listenDe: Map<string, string> | null = null;

function listeningLines(): Map<string, string> {
  if (!listenDe) listenDe = new Map(loadContent().listening.flatMap((li) => li.lines.map((l) => [l.no.trim(), l.de] as const)));
  return listenDe;
}

export function solutionWithTranslation(ex: Exercise, name: string = LEARNER_NAME): SolutionText | null {
  const swap = (s: string, from: string, to: string): string => (from && from !== to ? s.split(from).join(to) : s);
  return solutionText(ex, (no) => {
    const key = swap(no, name, LEARNER_NAME);
    const de = SOLUTION_DE[key] ?? SOLUTION_DE_MORE[key] ?? SOLUTION_DE_ADVANCED[key] ?? listeningLines().get(key);
    return de === undefined ? undefined : swap(de, LEARNER_NAME, name);
  });
}
