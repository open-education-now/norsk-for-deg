/**
 * Reads the value of a text field from a still incomplete JSON answer (0.15.0 – tutor answers word by word).
 * Example: `{"reply": "Hei! Jeg he` becomes `Hei! Jeg he`. Incomplete escape sequences at the end are dropped.
 */
const BACKSLASH = '\\';
const ESCAPES: Record<string, string> = { n: '\n', t: '\t', r: '', '"': '"', [BACKSLASH]: BACKSLASH, '/': '/', b: '', f: '' };

export function partialJsonString(raw: string, key: string): string | null {
  const m = new RegExp(`"${key}"\\s*:\\s*"`).exec(raw);
  if (!m) return null;
  let out = '';
  for (let i = m.index + m[0].length; i < raw.length; i++) {
    const ch = raw[i]!;
    if (ch === '"') return out;
    if (ch !== BACKSLASH) {
      out += ch;
      continue;
    }
    const next = raw[i + 1];
    if (next === undefined) return out;
    if (next === 'u') {
      const hex = raw.slice(i + 2, i + 6);
      if (hex.length < 4) return out;
      out += String.fromCharCode(Number.parseInt(hex, 16));
      i += 5;
      continue;
    }
    out += ESCAPES[next] ?? next;
    i += 1;
  }
  return out;
}
