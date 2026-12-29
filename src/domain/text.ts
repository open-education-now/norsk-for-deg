/** Text normalisation and comparison helpers for deterministic grading (UE-02). */

const QUOTES: [RegExp, string][] = [
  [/[‘’‚′`´]/g, "'"],
  [/[“”„«»]/g, '"'],
  [/[–—]/g, '-'],
  [/ /g, ' '],
];

/**
 * Normalises an answer for comparison:
 * Unicode NFC, uniform quotes, lower case, punctuation
 * (. , ! ? ; : ") removed, whitespace collapsed.
 * æ, ø and å are explicitly preserved.
 */
export function normalizeAnswer(input: string): string {
  let s = input.normalize('NFC');
  for (const [re, rep] of QUOTES) s = s.replace(re, rep);
  s = s.toLocaleLowerCase('nb-NO');
  s = s.replace(/[.,!?;:"¿¡()]/g, ' ');
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

/**
 * Folds Norwegian special characters and common transliterations. Only for detecting
 * "almost right" – never to count an answer as correct.
 */
export function foldSpecialLetters(s: string): string {
  return s
    .replace(/æ/g, 'a')
    .replace(/ä/g, 'a')
    .replace(/ø/g, 'o')
    .replace(/ö/g, 'o')
    .replace(/å/g, 'a')
    .replace(/ae/g, 'a')
    .replace(/oe/g, 'o')
    .replace(/aa/g, 'a');
}

export function hasSpecialLetters(s: string): boolean {
  return /[æøå]/i.test(s);
}

/** Levenshtein distance (capped at max+1 for efficiency). */
export function levenshtein(a: string, b: string, max = 3): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const v = Math.min((prev[j] ?? 0) + 1, (cur[j - 1] ?? 0) + 1, (prev[j - 1] ?? 0) + cost);
      cur.push(v);
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length] ?? max + 1;
}

/** Deterministic PRNG (mulberry32) with a string seed – for stable shuffle orders. */
export function seededRandom(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Answers that refer to the other answers („Alle drei“, „Beide“, „Keine“) only make sense in the written order. */
const REFERS_TO_OTHERS = /^(alle drei|beide|beides|begge|keine|keiner|ingen av)(?![\p{L}])/iu;

/**
 * Mixes the options of a question, always the same way for the same question (1.5.1): written by hand, the right answer
 * stood in second place far too often.
 */
export function mixOptions(options: string[], correct: number, seed: string): { options: string[]; correct: number } {
  if (options.some((o) => REFERS_TO_OTHERS.test(o))) return { options, correct };
  const rnd = seededRandom(`options:${seed}`);
  const order = options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j] as number, order[i] as number];
  }
  return { options: order.map((i) => options[i] as string), correct: order.indexOf(correct) };
}

/** Sentence with the wrong word replaced; a comma behind it stays („Wenn ich du bin, …“ → „Wenn ich du wäre, …“). */
export function correctedTokens(tokens: string[], index: number, correction: string): string[] {
  return tokens.map((t, i) => (i === index ? (t.endsWith(',') && !correction.endsWith(',') ? `${correction},` : correction) : t));
}

/**
 * The whole right sentence of a „find the mistake“ exercise: the one the content names, otherwise the sentence with the
 * wrong word replaced. Without it a fix such as „snakker ikke“ for „ikke“ gave „Jeg snakker ikke snakker norsk“.
 */
export function correctedSentence(tokens: string[], solution: { errorIndex: number; correction: string; sentence?: string | undefined }): string {
  return solution.sentence ?? correctedTokens(tokens, solution.errorIndex, solution.correction).join(' ');
}

/** Shuffles deterministically; returns the permutation (new position → old index). */
export function seededPermutation(n: number, seed: string): number[] {
  const idx = Array.from({ length: n }, (_, i) => i);
  const rnd = seededRandom(seed);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [idx[i], idx[j]] = [idx[j] as number, idx[i] as number];
  }
  // Avoid the shuffled order being the same as the original order
  if (n > 1 && idx.every((v, i) => v === i)) idx.push(idx.shift() as number);
  return idx;
}
