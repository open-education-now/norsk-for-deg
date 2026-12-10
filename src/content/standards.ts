/**
 * Minimum scope per lesson by level – derived from public standards
 * (reasons and sources: docs/NIVEAUSTANDARDS.md). Checked by tests/unit/content-levels.test.ts.
 *
 * Reading text lengths in words (Bokmål text without title). A0 corresponds to „Pre-A1“ of the CEFR Companion Volume.
 */
import type { Level } from '../domain/exercise-schema.ts';

export interface LevelStandard {
  /** Minimum number of words/phrases in the lesson vocabulary. */
  vocab: number;
  /** Minimum number of exercises in the lesson. */
  exercises: number;
  /** Minimum number of reading comprehension questions about the reading text. */
  readingQuestions: number;
  /** Target range for the length of the reading text in words. */
  readingWords: [number, number];
}

export const LEVEL_STANDARDS: Record<Level, LevelStandard> = {
  A0: { vocab: 15, exercises: 12, readingQuestions: 1, readingWords: [25, 60] },
  A1: { vocab: 20, exercises: 12, readingQuestions: 2, readingWords: [60, 110] },
  A2: { vocab: 22, exercises: 12, readingQuestions: 2, readingWords: [120, 190] },
  B1: { vocab: 24, exercises: 12, readingQuestions: 3, readingWords: [200, 300] },
  B2: { vocab: 24, exercises: 12, readingQuestions: 3, readingWords: [300, 420] },
  C1: { vocab: 24, exercises: 12, readingQuestions: 3, readingWords: [400, 560] },
};

export const wordCount = (text: string): number => text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
