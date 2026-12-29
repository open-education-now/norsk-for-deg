/**
 * Speech output on the server with Piper (open source, runs locally, no costs).
 * The generated WAV files are cached; browsers and phones play them
 * as a normal audio file – regardless of whether the device has a voice for the language. German voices (de_DE-…) are
 * not part of the setup yet; the German course reads with its recordings and the device voices.
 * Voices: „Talesyntese“ (rhasspy/piper-voices, MIT; NST data, male) and „no_NO-nvcc-medium“ (CC0, Språkbanken,
 * 10 speakers in one file – 0.15.5: female and male voices from it, determined by pitch).
 */
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Config } from './config.ts';
import { course } from '../course/current.ts';

export interface TtsVoice {
  id: string;
  label: string;
  model: string;
  /** Speaker number for models with several voices (Piper `--speaker`) */
  speaker?: number;
}

/**
 * Voices per model file. Multi-speaker models are split into single voices. Gender measured by pitch
 * (2026-12-09, sentence „Hei! Jeg heter Kari …“): nvcc 0/1/3/8/9 ≈ 180–232 Hz (women), 2/4/5/6/7 ≈ 103–126 Hz (men).
 * The label contains „Frau“/„Mann“ (woman/man) – the client distributes the roles in dialogues by it (domain/voice-gender.ts).
 */
const MODEL_VOICES: Record<string, { label: string; speaker?: number; rank: number }[]> = {
  // 0.15.7: all ten nvcc voices – dialogues distribute them by name and gender (lib/tts.ts, domain/voice-gender.ts)
  'no_NO-nvcc-medium': [
    { label: 'Frau 1 (Nvcc)', speaker: 1, rank: 0 },
    { label: 'Frau 2 (Nvcc)', speaker: 8, rank: 2 },
    { label: 'Frau 3 (Nvcc)', speaker: 0, rank: 4 },
    { label: 'Frau 4 (Nvcc)', speaker: 3, rank: 6 },
    { label: 'Frau 5 (Nvcc)', speaker: 9, rank: 8 },
    { label: 'Mann 2 (Nvcc)', speaker: 6, rank: 3 },
    { label: 'Mann 3 (Nvcc)', speaker: 2, rank: 5 },
    { label: 'Mann 4 (Nvcc)', speaker: 4, rank: 7 },
    { label: 'Mann 5 (Nvcc)', speaker: 5, rank: 9 },
    { label: 'Mann 6 (Nvcc)', speaker: 7, rank: 10 },
  ],
  'no_NO-talesyntese-medium': [{ label: 'Mann 1 (Talesyntese)', rank: 1 }],
  'nb_NO-vox-medium': [{ label: 'Mann (Vox)', rank: 11 }],
};

export const MAX_TTS_CHARS = 800;
/** At most this many texts wait for one of the two Piper processes; more are refused (the route answers 429). */
export const MAX_TTS_WAITING = 20;
/** The cache is limited again after this many new files (before: only at the start of the server). */
const PRUNE_EVERY = 50;

/** Too many texts are waiting for Piper. */
export class TtsBusyError extends Error {
  constructor() {
    super('Sprachausgabe ausgelastet');
  }
}

/** Normal speed in the client is 0.9 → Piper default speed (length_scale 1). */
export function lengthScale(rate: number): number {
  const r = Math.min(1.3, Math.max(0.5, rate));
  return Math.round((0.9 / r) * 100) / 100;
}

/** Normalise text: remove markup, collapse whitespace, limit length. */
export function normalizeTtsText(text: string): string {
  return text
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_TTS_CHARS);
}

/** JSON with \u escapes for all non-ASCII characters – independent of the code page on Windows. */
export function asciiJson(value: unknown): string {
  return JSON.stringify(value).replace(/[\u007f-￿]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
}

export class TtsService {
  readonly exe: string;
  readonly voices: TtsVoice[];
  readonly cacheDir: string;
  private readonly maxBytes: number;
  private running = 0;
  private created = 0;
  private readonly waiting: (() => void)[] = [];
  private readonly inflight = new Map<string, Promise<string>>();

  constructor(config: Config) {
    const root = config.root;
    this.exe = path.resolve(root, config.PIPER_PATH ?? (process.platform === 'win32' ? './tools/piper/piper.exe' : './tools/piper/piper'));
    this.cacheDir = path.resolve(root, config.TTS_CACHE_DIR);
    this.maxBytes = config.TTS_CACHE_MAX_MB * 1024 * 1024;
    this.voices = config.TTS_PROVIDER === 'browser' ? [] : TtsService.findVoices(path.resolve(root, config.PIPER_VOICES_DIR));
    if (config.TTS_PROVIDER === 'browser' || !fs.existsSync(this.exe)) this.voices.length = 0;
    if (this.voices.length) this.pruneCache();
  }

  static findVoices(dir: string): TtsVoice[] {
    if (!fs.existsSync(dir)) return [];
    const ids = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.onnx') && fs.existsSync(path.join(dir, `${f}.json`)))
      .map((f) => f.slice(0, -'.onnx'.length))
      // 1.1.0: only voices of the language being learned (Piper names start with the language: no_NO, nb_NO, de_DE)
      .filter((id) => (course().id === 'de' ? /^de_/ : /^(no|nb|nn)_/).test(id));
    const voices = ids.flatMap((id) =>
      (MODEL_VOICES[id] ?? [{ label: id, rank: 9 }]).map((v) => ({
        id: v.speaker === undefined ? id : `${id}#${v.speaker}`,
        label: v.label,
        model: path.join(dir, `${id}.onnx`),
        ...(v.speaker === undefined ? {} : { speaker: v.speaker }),
        rank: v.rank,
      })),
    );
    // first voice = default for reading single sentences (female), then male, then more for dialogues
    return voices.sort((a, b) => a.rank - b.rank || a.id.localeCompare(b.id)).map(({ rank: _r, ...v }) => v);
  }

  get available(): boolean {
    return this.voices.length > 0;
  }

  private readonly broken = new Set<string>();

  /**
   * Returns the path of a WAV file (from the cache or newly generated).
   * If an additional voice fails, it is skipped for this run and the default voice is used.
   */
  async synthesize(rawText: string, voiceIndex = 0, rate = 0.9): Promise<string> {
    const voice = this.voices[Math.abs(voiceIndex) % Math.max(1, this.voices.length)];
    if (!voice) throw new Error('keine Stimme');
    const fallback = this.voices[0]!;
    if (voice !== fallback && this.broken.has(voice.id)) return this.synthesizeWith(fallback, rawText, rate);
    try {
      return await this.synthesizeWith(voice, rawText, rate);
    } catch (e) {
      if (voice === fallback || e instanceof TtsBusyError) throw e;
      this.broken.add(voice.id);
      process.stderr.write(`[tts] Stimme ${voice.id} funktioniert nicht – nutze ${fallback.id}\n`);
      return this.synthesizeWith(fallback, rawText, rate);
    }
  }

  private cacheKey(voice: TtsVoice, text: string, scale: number): string {
    return crypto.createHash('sha256').update(`${voice.id}|${scale}|${text}`).digest('hex').slice(0, 40);
  }

  /** True if the text needs no new work from Piper (file in the cache or already being generated) – such requests are not limited. */
  cached(rawText: string, voiceIndex = 0, rate = 0.9): boolean {
    const chosen = this.voices[Math.abs(voiceIndex) % Math.max(1, this.voices.length)];
    const voice = chosen && this.broken.has(chosen.id) ? this.voices[0] : chosen;
    if (!voice) return false;
    const key = this.cacheKey(voice, normalizeTtsText(rawText), lengthScale(rate));
    return this.inflight.has(key) || fs.existsSync(path.join(this.cacheDir, `${key}.wav`));
  }

  private async synthesizeWith(voice: TtsVoice, rawText: string, rate: number): Promise<string> {
    const text = normalizeTtsText(rawText);
    if (!text) throw new Error('leer');
    const scale = lengthScale(rate);
    const key = this.cacheKey(voice, text, scale);
    const file = path.join(this.cacheDir, `${key}.wav`);
    if (fs.existsSync(file)) {
      const now = new Date();
      fs.utimesSync(file, now, now);
      return file;
    }
    const existing = this.inflight.get(key);
    if (existing) return existing;
    const job = this.limited(() => this.run(voice, text, scale, file)).finally(() => this.inflight.delete(key));
    this.inflight.set(key, job);
    return job;
  }

  private async limited<T>(fn: () => Promise<T>): Promise<T> {
    // At most two Piper processes at the same time (the language model also needs CPU)
    if (this.running >= 2) {
      if (this.waiting.length >= MAX_TTS_WAITING) throw new TtsBusyError();
      await new Promise<void>((r) => this.waiting.push(r));
    }
    this.running++;
    try {
      return await fn();
    } finally {
      this.running--;
      this.waiting.shift()?.();
      // keep the cache below its limit while the server runs, not only at the next start
      if (++this.created % PRUNE_EVERY === 0) this.pruneCache(true);
    }
  }

  private run(voice: TtsVoice, text: string, scale: number, file: string): Promise<string> {
    fs.mkdirSync(this.cacheDir, { recursive: true });
    const tmp = `${file}.${process.pid}.${Date.now()}.tmp.wav`;
    return new Promise<string>((resolve, reject) => {
      const args = ['--model', voice.model, '--output_file', tmp, '--length_scale', String(scale), '--sentence_silence', '0.25', '--json-input', ...(voice.speaker === undefined ? [] : ['--speaker', String(voice.speaker)])];
      // Script instead of a program (test double): Windows cannot start .mjs directly → via Node
      const script = /\.(m?js)$/i.test(this.exe);
      const child = spawn(script ? process.execPath : this.exe, script ? [this.exe, ...args] : args, {
        cwd: path.dirname(this.exe),
        windowsHide: true,
        stdio: ['pipe', 'ignore', 'pipe'],
      });
      let stderr = '';
      child.stderr.on('data', (d: Buffer) => {
        if (stderr.length < 2000) stderr += d.toString();
      });
      const timer = setTimeout(() => child.kill(), 60_000);
      child.on('error', (e) => {
        clearTimeout(timer);
        reject(new Error(`Piper konnte nicht gestartet werden: ${e.message}`));
      });
      child.on('close', (code) => {
        clearTimeout(timer);
        try {
          if (code === 0 && fs.existsSync(tmp) && fs.statSync(tmp).size > 44) {
            fs.renameSync(tmp, file);
            resolve(file);
            return;
          }
          fs.rmSync(tmp, { force: true });
        } catch {
          // ignore – error below
        }
        // No user texts in the log – only the exit code and the last line from Piper
        const last = stderr.trim().split('\n').pop()?.slice(0, 200) ?? '';
        reject(new Error(`Piper beendet mit Code ${code ?? 'unbekannt'}${last ? `: ${last}` : ''}`));
      });
      child.stdin.end(`${asciiJson({ text })}\n`);
    });
  }

  /**
   * Limit the cache: delete the oldest files until it is below the limit. `running`: called while Piper may be writing –
   * unfinished files are then left alone (at the start they are leftovers and are removed).
   */
  pruneCache(running = false): void {
    try {
      if (!fs.existsSync(this.cacheDir)) return;
      const files = fs
        .readdirSync(this.cacheDir)
        .filter((f) => f.endsWith('.wav'))
        .map((f) => {
          const p = path.join(this.cacheDir, f);
          const st = fs.statSync(p);
          return { p, size: st.size, t: st.mtimeMs, tmp: f.includes('.tmp.') };
        });
      if (!running) for (const f of files.filter((x) => x.tmp)) fs.rmSync(f.p, { force: true });
      let total = files.filter((x) => !x.tmp).reduce((a, f) => a + f.size, 0);
      for (const f of files.filter((x) => !x.tmp).sort((a, b) => a.t - b.t)) {
        if (total <= this.maxBytes) break;
        fs.rmSync(f.p, { force: true });
        total -= f.size;
      }
    } catch {
      // cleaning up is optional
    }
  }
}

/** Sends a WAV file with byte-range support (Safari/iPhone requires this for audio). */
export function sendAudio(req: { headers: Record<string, string | string[] | undefined> }, res: import('node:http').ServerResponse, file: string): void {
  const size = fs.statSync(file).size;
  const base = { 'Content-Type': 'audio/wav', 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, max-age=604800' };
  const range = typeof req.headers.range === 'string' ? /^bytes=(\d*)-(\d*)$/.exec(req.headers.range) : null;
  if (range && (range[1] || range[2])) {
    let start = range[1] ? Number(range[1]) : size - Number(range[2]);
    let end = range[1] && range[2] ? Number(range[2]) : size - 1;
    start = Math.max(0, start);
    end = Math.min(size - 1, end);
    if (start > end || start >= size) {
      res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
      return;
    }
    res.writeHead(206, { ...base, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1) });
    fs.createReadStream(file, { start, end }).pipe(res);
    return;
  }
  res.writeHead(200, { ...base, 'Content-Length': String(size) });
  fs.createReadStream(file).pipe(res);
}
