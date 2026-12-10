/**
 * Voices the Norwegian texts of the app with Piper (0.23.0) – for the phone app, which otherwise only has the
 * device voice (on the iPhone only the built-in „Nora“). Result: public/app-audio/<key>.mp3 + index.json
 * (copied into the phone app by the build). Only new or changed texts are rendered, files no longer needed are removed.
 *
 *   npx tsx scripts/vertonen.ts            # render missing files
 *   npx tsx scripts/vertonen.ts --dry-run  # only count
 *
 * Needs Piper in tools/piper (scripts/setup-stimmen.ps1) and lamejs (dev dependency, MP3 encoder).
 * Voices: nvcc and Talesyntese, datasets CC0 (Språkbanken) – the recordings may be published.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadContent } from '../src/content/index.ts';
import { GUIDED_DIALOGUES } from '../src/content/dialogues.ts';
import { WRITING_MODELS } from '../src/content/writing.ts';
import { JULEKALENDER } from '../src/content/julekalender.ts';
import { displayLemma } from '../src/server/services/content.ts';
import { TtsService, asciiJson } from '../src/server/tts.ts';
import { dialogueSpeech, parseDialogue, readingSpeech, withoutSpeakers } from '../src/domain/dialogue.ts';
import { LEARNER_NAME } from '../src/domain/personalize.ts';
import { audioKey, DEFAULT_PRERENDER_VOICE, prerenderAssignment, spokenText, type PrerenderManifest, type PrerenderVoice } from '../src/domain/prerender.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public/app-audio');
const piperExe = path.join(root, process.platform === 'win32' ? 'tools/piper/piper.exe' : 'tools/piper/piper');
const dryRun = process.argv.includes('--dry-run');
const PARALLEL = 4;
const KBPS = 32;

// ── voices: the same Piper voices and order as the server (server/tts.ts) ──
const piperVoices = TtsService.findVoices(path.join(root, 'tools/piper/voices'));
if (!piperVoices.length) throw new Error('Keine Piper-Stimmen in tools/piper/voices gefunden.');
const voices: PrerenderVoice[] = piperVoices.map((v) => ({ id: v.id, label: v.label }));

// ── texts, exactly as the app passes them to speak()/speakLines() ──
interface Item {
  key: string;
  voice: number;
  text: string;
}
const items = new Map<string, Item>();
const personal = (t: string): boolean => t.includes(LEARNER_NAME); // personalised at runtime → would not match
const single = (text: unknown): void => {
  if (typeof text !== 'string' || !spokenText(text) || personal(text)) return;
  const voice = voices[DEFAULT_PRERENDER_VOICE]!;
  const key = audioKey(voice.id, text);
  items.set(key, { key, voice: DEFAULT_PRERENDER_VOICE, text: spokenText(text) });
};
const dialogue = (lines: { text: string; speaker: string }[]): void => {
  if (lines.some((l) => personal(l.text))) return;
  const assignment = prerenderAssignment(lines.map((l) => l.speaker), voices);
  for (const l of lines) {
    const vi = assignment.get(l.speaker) ?? DEFAULT_PRERENDER_VOICE;
    const key = audioKey(voices[vi]!.id, l.text);
    if (spokenText(l.text)) items.set(key, { key, voice: vi, text: spokenText(l.text) });
  }
};
/** every string field „no“ (examples, phrases, …) and the first element of „partner“ (guided dialogues) */
const walk = (v: unknown): void => {
  if (Array.isArray(v)) return v.forEach(walk);
  if (!v || typeof v !== 'object') return;
  for (const [k, x] of Object.entries(v)) {
    if (k === 'no' && typeof x === 'string') single(x);
    else if (k === 'partner' && Array.isArray(x)) single(x[0]);
    else walk(x);
  }
};

const c = loadContent();
walk([c.lessons, c.grammar, c.norway, c.speaking, c.speakingScenarios, GUIDED_DIALOGUES]);
for (const v of c.vocabulary) {
  single(displayLemma(v));
  single(v.forms[0] ?? v.lemma);
  for (const ex of v.examples ?? []) single(ex.no);
}
for (const set of c.listening) {
  for (const l of set.lines) single(l.no);
  dialogue(set.lines.map((l) => ({ text: l.no, speaker: l.speaker })));
}
for (const l of c.lessons) {
  if (!l.reading) continue;
  const lines = parseDialogue(l.reading.text);
  if (lines) dialogue(readingSpeech(lines));
  else single(withoutSpeakers(l.reading.text));
}
for (const e of c.exercises) {
  const listen = (e.payload as { listen?: unknown }).listen;
  if (typeof listen !== 'string') continue;
  const lines = dialogueSpeech(listen);
  if (lines) dialogue(lines);
  else single(listen);
}
for (const m of WRITING_MODELS) single(m.model);
for (const d of JULEKALENDER) {
  single(d.word);
  single(d.example[0]);
}

const all = [...items.values()];
const chars = all.reduce((n, i) => n + i.text.length, 0);
const existing = new Set(fs.existsSync(outDir) ? fs.readdirSync(outDir).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)) : []);
const todo = all.filter((i) => !existing.has(i.key));
console.log(`${all.length} Texte (${chars} Zeichen, ca. ${Math.round(chars / 14 / 60)} Min. Ton, ca. ${Math.round((chars / 14) * (KBPS / 8) / 1024)} MB), davon ${todo.length} neu zu vertonen.`);
if (dryRun) process.exit(0);
if (!fs.existsSync(piperExe)) throw new Error(`Piper nicht gefunden: ${piperExe}`);

// ── MP3 encoder: lamejs' prebuilt file (the npm sources of 1.2.1 have a bug: „MPEGMode is not defined“) ──
const lameCtx: { lamejs?: { Mp3Encoder: new (ch: number, rate: number, kbps: number) => { encodeBuffer(s: Int16Array): Int8Array; flush(): Int8Array } } } = {};
vm.createContext(lameCtx);
vm.runInContext(`${fs.readFileSync(path.join(root, 'node_modules/lamejs/lame.all.js'), 'utf8')};this.lamejs=lamejs;`, lameCtx);
const lame = lameCtx.lamejs!;

/** PCM samples (16 bit mono) and sample rate from a WAV file. */
function readWav(buf: Buffer): { samples: Int16Array; rate: number } {
  let pos = 12;
  let rate = 22050;
  while (pos + 8 <= buf.length) {
    const id = buf.toString('ascii', pos, pos + 4);
    const size = buf.readUInt32LE(pos + 4);
    if (id === 'fmt ') rate = buf.readUInt32LE(pos + 12);
    if (id === 'data') {
      const data = buf.subarray(pos + 8, pos + 8 + size);
      return { samples: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + data.length - (data.length % 2))), rate };
    }
    pos += 8 + size + (size % 2);
  }
  throw new Error('WAV ohne Daten');
}

function toMp3(wav: Buffer): Buffer {
  const { samples, rate } = readWav(wav);
  const enc = new lame.Mp3Encoder(1, rate, KBPS);
  const parts: Buffer[] = [];
  for (let i = 0; i < samples.length; i += 1152) parts.push(Buffer.from(enc.encodeBuffer(samples.subarray(i, i + 1152))));
  parts.push(Buffer.from(enc.flush()));
  return Buffer.concat(parts);
}

function render(item: Item): Promise<void> {
  const v = piperVoices[item.voice]!;
  const tmp = path.join(os.tmpdir(), `norsk-vertonen-${process.pid}-${item.key}.wav`);
  return new Promise<void>((resolve, reject) => {
    const args = ['--model', v.model, '--output_file', tmp, '--length_scale', '1', '--sentence_silence', '0.25', '--json-input', ...(v.speaker === undefined ? [] : ['--speaker', String(v.speaker)])];
    const child = spawn(piperExe, args, { cwd: path.dirname(piperExe), windowsHide: true, stdio: ['pipe', 'ignore', 'pipe'] });
    let err = '';
    child.stderr.on('data', (d: Buffer) => {
      if (err.length < 2000) err += d.toString();
    });
    child.on('error', reject);
    child.on('close', (code) => {
      try {
        if (code !== 0 || !fs.existsSync(tmp)) throw new Error(`Piper Code ${code}: ${err.trim().split('\n').pop() ?? ''}`);
        fs.writeFileSync(path.join(outDir, `${item.key}.mp3`), toMp3(fs.readFileSync(tmp)));
        resolve();
      } catch (e) {
        reject(e);
      } finally {
        fs.rmSync(tmp, { force: true });
      }
    });
    child.stdin.end(`${asciiJson({ text: item.text })}\n`);
  });
}

fs.mkdirSync(outDir, { recursive: true });
let done = 0;
let failed = 0;
const started = Date.now();
const queue = [...todo];
await Promise.all(
  Array.from({ length: PARALLEL }, async () => {
    for (let item = queue.shift(); item; item = queue.shift()) {
      try {
        await render(item);
      } catch (e) {
        failed++;
        console.error(`Fehler bei „${item.text.slice(0, 40)}…“: ${e instanceof Error ? e.message : String(e)}`);
      }
      done++;
      if (done % 50 === 0 || done === todo.length) {
        const min = (Date.now() - started) / 60000;
        console.log(`${done}/${todo.length} · ca. ${Math.round((min / done) * (todo.length - done))} Min. übrig`);
      }
    }
  }),
);

// remove files that are no longer needed, write the manifest
const keep = new Set(all.map((i) => i.key));
for (const f of fs.readdirSync(outDir)) if (f.endsWith('.mp3') && !keep.has(f.slice(0, -4))) fs.rmSync(path.join(outDir, f));
const files = fs.readdirSync(outDir).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)).sort();
const bytes = files.reduce((n, f) => n + fs.statSync(path.join(outDir, `${f}.mp3`)).size, 0);
const manifest: PrerenderManifest = { version: 1, voices, files, bytes };
fs.writeFileSync(path.join(outDir, 'index.json'), JSON.stringify(manifest));
console.log(`Fertig: ${files.length} Tondateien (${(bytes / 1024 / 1024).toFixed(1)} MB) in public/app-audio${failed ? `, ${failed} Fehler` : ''}.`);
