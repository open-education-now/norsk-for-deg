/**
 * Listening and speaking inside every lesson (0.30.0). Before, the lessons only had reading and writing; sound was a
 * separate area. From the example sentences of a lesson (already recorded for the phone app) three exercises are made:
 *
 * - `<lesson>.h1` listen and choose the meaning
 * - `<lesson>.s1` repeat a sentence aloud (speech recognition or typing)
 * - `<lesson>.d1` dictation of the shortest sentence
 *
 * They are optional: whoever cannot listen or speak right now can skip them and still completes the lesson
 * (`isOptionalExercise`, used by the lesson evaluation on the server and in the phone app).
 */
import type { Level } from '../domain/exercise-schema.ts';
import { exercises, type RawExercise } from './builders.ts';
import type { Example } from './schema.ts';

interface LessonDraft {
  id: string;
  level: string;
  skillIds: string[];
  subtitle: string;
  examples: Example[];
  exercises: unknown[];
}

/** One spoken sentence: no lists of forms („en bil – bilen“), no dialogue pairs, no placeholder name, no dialect. */
const DIALECT = /\b(eg|ikkje|itj|veit|æ)\b/i;
export function speakable(e: Example): boolean {
  const n = e.no.split(/\s+/).length;
  return n >= 2 && n <= 12 && !/[–…/()]|\.\.\./.test(e.no) && !e.no.includes('Maxim') && !DIALECT.test(e.no);
}

const words = (e: Example): number => e.no.split(/\s+/).length;

/** Position of the right answer – fixed per lesson, so that it is not always the first one. */
const spot = (id: string): number => [...id].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 3;

export function audioExercises(lesson: LessonDraft, spare: Example[]): { listen: RawExercise | null; speak: RawExercise | null; dictation: RawExercise | null } {
  const all = lesson.examples.filter(speakable);
  // Prefer sentences that no other exercise of the lesson asks for – the recording would give away the answer
  const norm = (s: string): string => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').trim();
  const asked = new Set(
    (lesson.exercises as RawExercise[]).flatMap((e) => {
      const p = e.payload as { source?: unknown; tokens?: unknown };
      const accepted = (e.solution as { accepted?: unknown }).accepted;
      return [p.source, ...(Array.isArray(p.tokens) ? [p.tokens.join(' ')] : []), ...(Array.isArray(accepted) ? accepted : [])].filter((x): x is string => typeof x === 'string').map(norm);
    }),
  );
  const fresh = all.filter((e) => !asked.has(norm(e.no)));
  const ok = [...fresh, ...all.filter((e) => !fresh.includes(e))].slice(0, Math.max(3, fresh.length));
  const make = exercises({ prefix: lesson.id, level: lesson.level as Level, skillId: lesson.skillIds[0]!, objective: lesson.subtitle, lessonId: lesson.id });
  const as = (e: RawExercise, suffix: string): RawExercise => ({ ...e, id: `${lesson.id}.${suffix}` });

  // Dictation: the shortest sentence with at least three words; the longest one is for listening
  const byLength = [...ok].sort((a, b) => words(a) - words(b));
  const dictated = ok.length >= 3 ? (byLength.find((e) => words(e) >= 3 && words(e) <= 9) ?? null) : null;
  const heard = [...byLength].reverse().find((e) => e !== dictated) ?? null;
  const spoken = ok.find((e) => e !== dictated && e !== heard && !/\b(Silje|heter)\b/.test(e.no)) ?? null;

  let listen: RawExercise | null = null;
  if (heard) {
    const wrong = [...new Set([...ok, ...spare].filter((e) => e.no !== heard.no && e.de !== heard.de).map((e) => e.de))].slice(0, 2);
    if (wrong.length === 2) {
      const at = spot(lesson.id);
      const options = [...wrong.slice(0, at), heard.de, ...wrong.slice(at)];
      listen = as(make.listenMc(heard.no, 'Was bedeutet der Satz, den du hörst?', options, at, { why: `„${heard.no}“` }), 'h1');
    }
  }
  return {
    listen,
    speak: spoken ? as(make.speak(spoken.no, spoken.de, { why: 'Hör dir den Satz ruhig mehrmals an und sprich ihn dann im gleichen Rhythmus nach.' }), 's1') : null,
    dictation: dictated ? as(make.dictation(dictated.no, dictated.de, { why: `„${dictated.no}“` }), 'd1') : null,
  };
}

/** Adds the sound exercises in between the others: listening early, speaking in the middle, dictation later. */
export function withAudio<L extends LessonDraft>(lesson: L, spare: Example[]): L {
  const a = audioExercises(lesson, spare);
  const list = [...lesson.exercises];
  // from back to front, so that the positions stay valid
  if (a.dictation) list.splice(Math.min(9, list.length), 0, a.dictation);
  if (a.speak) list.splice(Math.min(6, list.length), 0, a.speak);
  if (a.listen) list.splice(Math.min(3, list.length), 0, a.listen);
  return { ...lesson, exercises: list };
}

/** Sound exercises of a lesson: not necessary for completing it. */
export const isOptionalExercise = (id: string): boolean => /^[abc][0-9]-[0-9]{2}\.(h|s|d)[0-9]+$/.test(id);
