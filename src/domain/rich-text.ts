/**
 * Light text markup for learning content and AI answers – without HTML (no XSS risk):
 * - „…“      term/example (in the content almost always Norwegian) → highlighted in colour
 * - **…**    important statement → bold
 * - Achtung:, Wichtig:, Merke: … at the start of a sentence → hint label
 */
export type RichNode =
  | { t: 'text'; v: string }
  | { t: 'term'; v: string }
  | { t: 'strong'; c: RichNode[] }
  | { t: 'label'; v: string; tone: 'warn' | 'info' };

const WARN = ['Achtung', 'Vorsicht', 'Wichtig', 'Denk dran', 'Wichtige Ausnahmen', 'Ausnahmen', 'Ausnahme'];
const INFO = ['Merke', 'Tipp', 'Hinweis', 'Regel', 'Faustregel'];
const LABELS = [...WARN, ...INFO].sort((a, b) => b.length - a.length);

// group 1: term in „…“ · group 2: character before the label · group 3: label
const INLINE = new RegExp(`„([^„“\\n]{1,300})“|(^|[\\s(–—])(${LABELS.join('|')}):`, 'gu');

function inline(s: string): RichNode[] {
  const out: RichNode[] = [];
  let last = 0;
  const push = (v: string): void => {
    if (!v) return;
    const prev = out[out.length - 1];
    if (prev?.t === 'text') prev.v += v;
    else out.push({ t: 'text', v });
  };
  for (const m of s.matchAll(INLINE)) {
    const at = m.index ?? 0;
    push(s.slice(last, at));
    if (m[1] !== undefined) out.push({ t: 'term', v: m[1] });
    else {
      push(m[2] ?? '');
      const v = m[3]!;
      out.push({ t: 'label', v: `${v}:`, tone: WARN.includes(v) ? 'warn' : 'info' });
    }
    last = at + m[0].length;
  }
  push(s.slice(last));
  return out;
}

export function parseRich(text: string): RichNode[] {
  const out: RichNode[] = [];
  const re = /\*\*([^*\n]+?)\*\*/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    const at = m.index ?? 0;
    out.push(...inline(text.slice(last, at)));
    out.push({ t: 'strong', c: inline(m[1]!) });
    last = at + m[0].length;
  }
  out.push(...inline(text.slice(last)));
  return out.filter((n) => n.t !== 'text' || n.v !== '');
}

/** Without markup – e.g. for reading aloud. */
export function plainText(text: string): string {
  return text.replace(/\*\*([^*\n]+?)\*\*/g, '$1');
}
