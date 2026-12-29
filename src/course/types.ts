/**
 * A course = one language to learn. The engine (planner, flashcards, grading, pages) is the same for all courses; everything
 * that depends on the language – content, spelling rules, voices, names, wording, design – comes from the course.
 * Field names `no`/`de` in the content are historical: `no` = the language being learned, `de` = the explanation.
 */
import type { NumberLang } from './number-words.ts';
import type { Content } from '../content/index.ts';
import type { CalendarDoor } from '../content/julekalender.ts';
import type { GuidedDialogue } from '../content/dialogues.ts';
import type { WritingModel } from '../content/writing.ts';
import type { ExamQuestion, ExamSet } from '../content/norskprove.ts';
import type { Story } from '../content/stories.ts';
import type { publicCulture } from '../content/kultur.ts';
import type { Exercise } from '../domain/exercise-schema.ts';
import type { SolutionText } from '../domain/solution-text.ts';

export type CourseId = 'no' | 'de';
export type UiLang = 'de' | 'en' | 'no';

/** Interface texts of a language: source text (German) → translation. */
export interface UiPack {
  ui: Record<string, string>;
  fixes: Record<string, string>;
  learning: Record<string, string>;
  meanings: Record<string, string>;
}

export interface RadioStation {
  id: string;
  name: string;
  hint: string;
  /** AAC stream: Microsoft Edge does not start endless MP3 streams (1.4.2) */
  url: string;
  /** MP3 stream of the same station, tried if the AAC one fails */
  fallback: string;
}

export interface Course {
  id: CourseId;
  /** „Norsk“ + „for Deg“ / „Deutsch“ + „für Dich“ */
  brand: [string, string];
  product: string;
  /** lang attribute of the language being learned */
  tag: 'nb' | 'de';
  /** speech recognition */
  speechLang: string;
  /** device voices for the language */
  voiceLang: RegExp;
  locale: string;
  /** interface languages, the first one is the default */
  uiLangs: UiLang[];
  /** language the content is written in (null = every text carries all languages, see course/text.ts) */
  contentLang: UiLang | null;
  loadPack(lang: UiLang): Promise<UiPack>;
  storage: { db: string; prefix: string; backup: string };
  audioBase: string;

  contentVersion: number;
  contentSource: string;
  loadContent(): Content;
  calendar: CalendarDoor[];
  culture(): ReturnType<typeof publicCulture>;
  cultureQuiz: ExamQuestion[];
  exams: ExamSet[];
  stories: Story[];
  dialogues: GuidedDialogue[];
  writing: WritingModel[];
  levels: { level: string; title: string; description: string; available: boolean }[];
  defaultGoal: string;
  forms: { ready(completed: ReadonlySet<string>): boolean; open(skillId: string, completed: ReadonlySet<string>): boolean; locked: string };
  solution(ex: Exercise, name?: string): SolutionText | null;
  exerciseForLang<E extends Pick<Exercise, 'type' | 'payload' | 'solution'>>(ex: E, lang: UiLang): E;
  meaningAnswers(meaning: string, lang: UiLang): string[];

  /** letters that are not on every keyboard */
  specialChars: string[];
  spelling: {
    /** reduces special letters to find „almost right“ */
    fold(s: string): string;
    special: RegExp;
    /** hint when only the special letters are wrong */
    note: string;
    /** other spelling that is fully accepted (ei/en in Bokmål; ae/ss in German) */
    same(expected: string, given: string): boolean;
    /** one letter away, but a different word (einen/keinen, mein/dein) – never a typo */
    otherWord?(expected: string, given: string): boolean;
    /** remark on a right answer, e.g. nouns without a capital letter */
    remark?(expected: string, given: string): string | null;
  };
  /** languages of the answers, for numbers and abbreviations (domain/written-forms.ts) */
  answerLangs: { learned: NumberLang; explained: NumberLang[] };
  lookup: { prefix: string; endings: string[] };
  /** hint on a flashcard when a noun is asked */
  nounHint: string;
  /**
   * Praise and exclamations in the language being learned (shown with lang={tag}): `series` for 3, 5, 7 and 10 right answers in a
   * row, `done` at the end of a session, `sorry` on a page that does not exist.
   */
  praise: { series: [string, string, string, string]; done: string; sorry: string };
  radio: { title: string; stations: RadioStation[] };
}
