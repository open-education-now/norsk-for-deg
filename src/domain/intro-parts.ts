/**
 * 0.29.0: the introduction of a lesson in small parts – one section at a time, with the matching example sentences and a
 * quick question („Was bedeutet das?“). The question is made from the words and examples of the lesson itself; it is
 * only for trying out (not counted, not stored). Pure functions – used by the client, checked for all lessons in
 * tests/unit/intro-parts.test.ts.
 */
export interface IntroSource {
  intro: { heading: string; body: string }[];
  examples: { no: string; de: string; note?: string }[];
  /** words of the lesson: `no` as displayed (with article), `lemma` for finding them in the text */
  vocabulary?: { no: string; lemma: string; de: string }[];
}
export interface QuickCheck {
  no: string;
  options: string[];
  correct: number;
}
export interface IntroPart {
  heading: string;
  body: string;
  examples: IntroSource['examples'];
  check: QuickCheck | null;
}

const words = (s: string): string[] => s.toLowerCase().normalize('NFC').match(/[\p{L}\p{N}]+/gu) ?? [];
/** `part` occurs in `whole` as complete words */
const containsWords = (whole: string[], part: string[]): boolean => part.length > 0 && whole.some((_, i) => part.every((w, j) => whole[i + j] === w));
/** quoted terms („Hei“, „Vi ses!“) – in the introductions these are the Norwegian words (and some German meanings) */
const quoted = (s: string): string[][] => [...s.matchAll(/„([^“]+)“/gu)].map((m) => words(m[1]!)).filter((w) => w.length > 0);
/** single meanings of „hallo, hi“ / „bitte sehr (beim Geben)“ */
const meanings = (de: string): string[] => de.replace(/\([^)]*\)/g, ' ').split(/[,;/–]/).map((x) => words(x).join(' ')).filter(Boolean);

function hash(s: string): number {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619) >>> 0;
  return h;
}

/** Question with three options; wrong options never share a meaning or a Norwegian word with the right one. */
function makeCheck(item: { no: string; de: string }, pool: { no: string; de: string }[]): QuickCheck | null {
  const taken = new Set(meanings(item.de));
  if (!taken.size) return null;
  const own = new Set(words(item.no));
  const wrong: string[] = [];
  const start = hash(item.no) % Math.max(1, pool.length);
  for (let k = 0; k < pool.length && wrong.length < 2; k++) {
    const p = pool[(start + k) % pool.length]!;
    const ms = meanings(p.de);
    if (!ms.length || ms.some((m) => taken.has(m)) || words(p.no).some((w) => w.length > 2 && own.has(w))) continue;
    for (const m of ms) taken.add(m);
    wrong.push(p.de);
  }
  if (wrong.length < 2) return null;
  const correct = hash(`${item.no}|${item.de}`) % 3;
  const options = [...wrong];
  options.splice(correct, 0, item.de);
  return { no: item.no, options, correct };
}

export function introParts(l: IntroSource): IntroPart[] {
  const rest = [...l.examples];
  const vocab = l.vocabulary ?? [];
  const asked = new Set<string>();
  const parts: IntroPart[] = l.intro.map((s) => {
    const terms = quoted(s.body);
    const examples = rest.filter((e) => {
      const ew = words(e.no);
      return terms.some((x) => containsWords(ew, x));
    });
    for (const e of examples) rest.splice(rest.indexOf(e), 1);
    return { heading: s.heading, body: s.body, examples, check: null };
  });
  // examples that match no section stay together at the end
  if (parts.length) parts[parts.length - 1]!.examples.push(...rest);
  for (const p of parts) {
    const terms = quoted(p.body);
    const inText = vocab.filter((v) => !asked.has(v.no) && terms.some((x) => containsWords(x, words(v.lemma))));
    const word = inText.map((v) => makeCheck(v, vocab)).find(Boolean);
    const sentence = word ? null : p.examples.filter((e) => !asked.has(e.no)).map((e) => makeCheck(e, l.examples)).find(Boolean);
    p.check = word ?? sentence ?? null;
    if (p.check) asked.add(p.check.no);
  }
  return parts;
}
