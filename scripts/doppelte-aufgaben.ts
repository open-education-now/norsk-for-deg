/**
 * Finds duplicate lesson exercises (review task 2026-12-09):
 *  A) identical exercises (type + instruction + content) – within a lesson and across lessons
 *  B) same question/source text within a lesson (different type or different options)
 *  C) same solution sentence within a lesson (e.g. cloze and word order for the same sentence)
 *   npx tsx scripts/doppelte-aufgaben.ts [--json]
 */
import { loadContent } from '../src/content/index.ts';
import { solutionNorwegian } from '../src/domain/solution-text.ts';
import { normalizeAnswer } from '../src/domain/text.ts';
import type { Exercise } from '../src/domain/exercise-schema.ts';

const c = loadContent();
const lessonOf = new Map<string, string>();
for (const l of c.lessons) for (const ex of l.exercises) lessonOf.set(ex.id, l.id);
const lessonExercises = c.exercises.filter((e) => lessonOf.has(e.id));

const norm = (s: unknown): string => normalizeAnswer(typeof s === 'string' ? s : JSON.stringify(s));
const fingerprint = (e: Exercise): string => `${e.type}|${norm(e.payload)}|${norm(e.solution)}`;
const question = (e: Exercise): string | null => {
  const p = e.payload as Record<string, unknown>;
  const q = p.question ?? p.source ?? p.text ?? p.front ?? null;
  return typeof q === 'string' ? norm(q) : null;
};

type Group = { kind: 'A' | 'B' | 'C'; scope: string; key: string; ids: string[] };
const groups: Group[] = [];
const collect = (kind: Group['kind'], key: (e: Exercise) => string | null, perLesson: boolean): void => {
  const map = new Map<string, string[]>();
  for (const e of lessonExercises) {
    const k = key(e);
    if (!k) continue;
    const full = perLesson ? `${lessonOf.get(e.id)}::${k}` : k;
    map.set(full, [...(map.get(full) ?? []), e.id]);
  }
  for (const [k, ids] of map) if (ids.length > 1) groups.push({ kind, scope: perLesson ? lessonOf.get(ids[0]!)! : 'lektionsübergreifend', key: k.replace(/^[^:]+::/, ''), ids });
};
collect('A', fingerprint, false);
collect('B', question, true);
collect('C', (e) => {
  const s = solutionNorwegian(e);
  return s && s.split(' ').length >= 3 ? norm(s) : null; // sentences only, no single words
}, true);

const byId = new Map(c.exercises.map((e) => [e.id, e]));
if (process.argv.includes('--json')) console.log(JSON.stringify(groups, null, 1));
else {
  for (const kind of ['A', 'B', 'C'] as const) {
    const gs = groups.filter((g) => g.kind === kind);
    console.log(`\n== ${kind === 'A' ? 'A) identische Übungen' : kind === 'B' ? 'B) gleiche Frage in einer Lektion' : 'C) gleicher Lösungssatz in einer Lektion'}: ${gs.length}`);
    for (const g of gs) console.log(`- ${g.scope}: ${g.ids.map((id) => `${id} (${byId.get(id)!.type})`).join(', ')} · „${g.key.slice(0, 70)}“`);
  }
}
