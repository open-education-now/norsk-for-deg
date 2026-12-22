/**
 * Recordings with ElevenLabs (owner's wish 2026-12-22), used by scripts/vertonen.ts. The key is only read from .env on the PC and only goes into
 * the header of the request to api.elevenlabs.io – never into the app, a log or an error message.
 *
 * Dialogues are spoken in one piece („Text to Dialogue“): the model hears the whole conversation, so question and answer fit together. The answer names
 * the time of every line; the recording is cut there, because the app plays and highlights line by line.
 */
export interface Line {
  key: string;
  /** index of the voice in the course */
  voice: number;
  text: string;
}
/** One paid request. `join`: a long single text in several parts that become one file. */
export interface Request {
  lines: Line[];
  join?: { part: number; of: number };
}
export interface Segment {
  start_time_seconds: number;
  end_time_seconds: number;
  dialogue_input_index: number;
}

export const RATE = 24000;
/** ElevenLabs recommends at most 2,000 characters per dialogue request. */
export const MAX_CHARS = 1900;
/** US dollars per 1,000 characters, Eleven v4 (elevenlabs.io/pricing/api, 2026-12-22, without tax). */
export const PRICE = 0.08;

const size = (lines: Line[]): number => lines.reduce((n, l) => n + l.text.length, 0);
export const charsOf = (requests: Request[]): number => requests.reduce((n, r) => n + size(r.lines), 0);

/** Splits a long text at the ends of sentences. */
export function splitText(text: string, max = MAX_CHARS): string[] {
  const out: string[] = [];
  let cur = '';
  for (const s of text.split(/(?<=[.!?…][“”"»)]?)\s+/)) {
    if (cur && cur.length + s.length + 1 > max) {
      out.push(cur);
      cur = s;
    } else cur = cur ? `${cur} ${s}` : s;
  }
  if (cur) out.push(cur);
  return out;
}

/**
 * Requests for everything that is missing: conversations first and as a whole (also lines that exist already – otherwise the answer would have no
 * question), then every other text on its own.
 */
export function planRequests(items: Line[], conversations: Line[][], has: (key: string) => boolean, max = MAX_CHARS): Request[] {
  const planned = new Set<string>();
  const missing = (l: Line): boolean => !has(l.key) && !planned.has(l.key);
  const out: Request[] = [];
  for (const c of [...conversations].sort((a, b) => b.length - a.length)) {
    if (c.length < 2) continue;
    const parts: Line[][] = [[]];
    for (const l of c) {
      if (parts.at(-1)!.length && size(parts.at(-1)!) + l.text.length > max) parts.push([]);
      parts.at(-1)!.push(l);
    }
    for (const p of parts) {
      if (!p.some(missing)) continue;
      out.push({ lines: p });
      for (const l of p) planned.add(l.key);
    }
  }
  for (const l of items) {
    if (!missing(l)) continue;
    planned.add(l.key);
    const parts = splitText(l.text, max);
    parts.forEach((text, part) => out.push({ lines: [{ ...l, text }], ...(parts.length > 1 ? { join: { part, of: parts.length } } : {}) }));
  }
  return out;
}

/**
 * A small sample: dialogues until every voice has been heard at least once, then some single words and sentences. Chosen by the fewest characters per
 * new voice; a conversation without two different voices is no dialogue to judge.
 */
export function sampleOf(requests: Request[], singles = 12): Request[] {
  const voicesOf = (r: Request): number[] => [...new Set(r.lines.map((l) => l.voice))];
  const talks = requests.filter((r) => r.lines.length >= 4 && voicesOf(r).length > 1);
  const heard = new Set<number>();
  const out: Request[] = [];
  for (;;) {
    const fresh = (r: Request): number => voicesOf(r).filter((v) => !heard.has(v)).length;
    const best = talks.filter((r) => fresh(r)).sort((a, b) => fresh(b) - fresh(a) || charsOf([a]) - charsOf([b]))[0];
    if (!best) break;
    out.push(best);
    voicesOf(best).forEach((v) => heard.add(v));
  }
  const one = requests.filter((r) => r.lines.length === 1 && !r.join);
  const spread = (list: Request[], n: number): Request[] => (list.length <= n ? list : Array.from({ length: n }, (_, i) => list[Math.floor(((i + 0.5) * list.length) / n)]!));
  const word = (r: Request): boolean => r.lines[0]!.text.split(/\s+/).length <= 2;
  return [...out, ...spread(one.filter(word), Math.ceil(singles / 2)), ...spread(one.filter((r) => !word(r)), Math.floor(singles / 2))];
}

/**
 * The quietest place near the boundary named by ElevenLabs (at most 0.2 s away): the named time is sometimes a little late, then the first sound of the
 * next person („S-upert“) would hang on the line before.
 */
export function quietest(samples: Int16Array, near: number, rate = RATE): number {
  const w = Math.round(rate / 100);
  const reach = 20;
  const levels: number[] = [];
  const first = near - reach * w;
  for (let f = 0; f < 2 * reach; f++) {
    let sum = 0;
    for (let k = 0; k < w; k++) sum += (samples[first + f * w + k] ?? 0) ** 2;
    levels.push(Math.sqrt(sum / w));
  }
  // 40 ms together, so that a single zero crossing is no pause
  const four = levels.slice(0, -3).map((_, i) => (levels[i]! + levels[i + 1]! + levels[i + 2]! + levels[i + 3]!) / 4);
  const low = Math.min(...four);
  const limit = Math.max(low * 1.5, 40);
  const best = four.map((v, i) => ({ v, i })).filter((x) => x.v === low).sort((a, b) => Math.abs(a.i + 2 - reach) - Math.abs(b.i + 2 - reach))[0]!.i;
  let a = best;
  let b = best;
  while (a > 0 && four[a - 1]! <= limit) a--;
  while (b < four.length - 1 && four[b + 1]! <= limit) b++;
  return Math.min(samples.length, Math.max(0, first + Math.round(((a + b) / 2 + 2) * w)));
}

/** Cuts the recording into its lines: in the pause between two of them. */
export function cutLines(samples: Int16Array, segments: Segment[], count: number, rate = RATE): Int16Array[] {
  const from: number[] = [];
  const to: number[] = [];
  for (let i = 0; i < count; i++) {
    const own = segments.filter((s) => s.dialogue_input_index === i);
    if (!own.length) throw new Error(`Zeile ${i + 1} fehlt in der Aufnahme`);
    from.push(Math.min(...own.map((s) => s.start_time_seconds)));
    to.push(Math.max(...own.map((s) => s.end_time_seconds)));
    if (i && from[i]! < from[i - 1]!) throw new Error('Zeilen in falscher Reihenfolge');
  }
  const at = (i: number): number => (i === 0 ? 0 : i === count ? samples.length : quietest(samples, Math.round(((to[i - 1]! + from[i]!) / 2) * rate), rate));
  return Array.from({ length: count }, (_, i) => samples.slice(at(i), at(i + 1)));
}

/** Silence at both ends away, same loudness for all voices, a short breath at the end. */
export function finish(samples: Int16Array, rate = RATE): Int16Array {
  const win = Math.round(rate / 100);
  const level = (i: number): number => {
    let sum = 0;
    const end = Math.min(samples.length, i + win);
    for (let k = i; k < end; k++) sum += samples[k]! ** 2;
    return Math.sqrt(sum / Math.max(1, end - i));
  };
  let loudest = 0;
  for (let i = 0; i < samples.length; i += win) loudest = Math.max(loudest, level(i));
  if (loudest < 50) throw new Error('Aufnahme ist stumm');
  const quiet = Math.max(30, loudest * 0.012);
  let a = 0;
  while (a < samples.length && level(a) < quiet) a += win;
  let b = samples.length;
  while (b > a && level(Math.max(0, b - win)) < quiet) b -= win;
  // soft consonants at the beginning and end are quieter than the threshold – leave some room
  a = Math.max(0, a - Math.round(rate * 0.06));
  b = Math.min(samples.length, b + Math.round(rate * 0.12));
  const cut = samples.slice(a, b);
  let sum = 0;
  let n = 0;
  let peak = 1;
  for (const s of cut) {
    peak = Math.max(peak, Math.abs(s));
    if (Math.abs(s) > quiet) {
      sum += s * s;
      n++;
    }
  }
  const gain = Math.min(3, 3400 / Math.max(1, Math.sqrt(sum / Math.max(1, n))), 31000 / peak);
  const tail = Math.round(rate * 0.12);
  const fade = Math.round(rate * 0.005);
  const out = new Int16Array(cut.length + tail);
  for (let i = 0; i < cut.length; i++) out[i] = Math.round(cut[i]! * gain * Math.min(1, i / fade, (cut.length - 1 - i) / fade));
  return out;
}

export function joinParts(parts: Int16Array[], rate = RATE): Int16Array {
  const gap = Math.round(rate * 0.35);
  const out = new Int16Array(parts.reduce((n, p) => n + p.length + gap, -gap));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length + gap;
  }
  return out;
}

/** Stops the whole run (wrong key, no credit left) – what is finished stays. */
export class StopError extends Error {}

export interface Speaker {
  key: string;
  lang: 'no' | 'de';
  /** voice ids of ElevenLabs, order = voices of the course */
  voiceIds: string[];
  model?: string;
  fetchFn?: typeof fetch;
  wait?: (ms: number) => Promise<void>;
}

/** What ElevenLabs answers. Kept for dialogues, so that cutting again costs nothing. */
export interface Answer {
  audio_base64: string;
  voice_segments: Segment[];
}

/** One recording per line. */
export function soundOf(r: Request, data: Answer): Int16Array[] {
  const buf = Buffer.from(data.audio_base64, 'base64');
  const samples = new Int16Array(buf.length >> 1);
  for (let i = 0; i < samples.length; i++) samples[i] = buf.readInt16LE(i * 2);
  return (r.lines.length === 1 ? [samples] : cutLines(samples, data.voice_segments, r.lines.length)).map((x) => finish(x));
}

/** Speaks one request (paid). */
export async function speak(r: Request, s: Speaker): Promise<Answer> {
  const fetchFn = s.fetchFn ?? fetch;
  const wait = s.wait ?? ((ms: number) => new Promise<void>((ok) => setTimeout(ok, ms)));
  const body = JSON.stringify({ model_id: s.model ?? 'eleven_v4', language_code: s.lang, inputs: r.lines.map((l) => ({ text: l.text, voice_id: s.voiceIds[l.voice] })) });
  for (let attempt = 1; ; attempt++) {
    const res = await fetchFn(`https://api.elevenlabs.io/v1/text-to-dialogue/with-timestamps?output_format=pcm_${RATE}`, { method: 'POST', headers: { 'xi-api-key': s.key, 'content-type': 'application/json' }, body });
    if (res.ok) return (await res.json()) as Answer;
    const detail = (await res.text()).replaceAll(s.key, '…').slice(0, 300);
    if (res.status === 402 || /quota_exceeded|insufficient/i.test(detail)) throw new StopError('Das Guthaben bei ElevenLabs ist aufgebraucht.');
    if (res.status === 401 || res.status === 403) throw new StopError(`ElevenLabs lehnt den Schlüssel oder eine Stimme ab (${res.status}): ${detail}`);
    // only answers that were not carried out are repeated
    if ((res.status !== 429 && res.status < 500) || attempt >= 5) throw new Error(`ElevenLabs ${res.status}: ${detail}`);
    await wait(2000 * 2 ** (attempt - 1));
  }
}
