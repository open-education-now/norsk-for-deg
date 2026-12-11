/**
 * Voices the Norwegian texts of the app with Piper (0.23.0) – for the phone app, which otherwise only has the
 * device voice (on the iPhone only the built-in „Nora“). Result: public/app-audio/<key>.mp3 + index.json
 * (copied into the phone app by the build). Only new or changed texts are rendered, files no longer needed are removed.
 *
 *   npx tsx scripts/vertonen.ts                  # render missing files with Cosy (default since 0.24.0)
 *   npx tsx scripts/vertonen.ts --engine=piper   # with Piper (until 0.23.x)
 *   npx tsx scripts/vertonen.ts --dry-run        # only count
 *   npx tsx scripts/vertonen.ts --check          # check the length of all recordings against their texts
 *
 * 0.24.0: Cosy = CosyVoice 3 with the Norwegian fine-tune „cosy-norwegian“ (CC BY-NC 4.0), voices from six NST
 * speakers (Nasjonalbiblioteket, CC0), rendered by scripts/cosy_render.py in tools/cosyvoice (setup: docs/VERTONUNG.md).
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
import { NORSKPROVE } from '../src/content/norskprove.ts';
import { STORIES } from '../src/content/stories.ts';
import { CULTURE, PEOPLE, REGIONS, TIMELINE, YEAR } from '../src/content/kultur.ts';
import { displayLemma } from '../src/server/services/content.ts';
import { TtsService, asciiJson } from '../src/server/tts.ts';
import { dialogueSpeech, parseDialogue, readingSpeech, withoutSpeakers } from '../src/domain/dialogue.ts';
import { LEARNER_NAME } from '../src/domain/personalize.ts';
import { audioKey, DEFAULT_PRERENDER_VOICE, prerenderAssignment, spokenText, type PrerenderManifest, type PrerenderVoice } from '../src/domain/prerender.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public/app-audio');
const piperExe = path.join(root, process.platform === 'win32' ? 'tools/piper/piper.exe' : 'tools/piper/piper');
const dryRun = process.argv.includes('--dry-run');
const engine: 'cosy' | 'piper' = process.argv.includes('--engine=piper') ? 'piper' : 'cosy';
const PARALLEL = 4;
// natural voices profit from a bit more quality (owner: MP3, 2026-12-10)
const KBPS = engine === 'cosy' ? 48 : 32;
const cosyDir = path.join(root, 'tools/cosyvoice');

// ── voices: the same Piper voices and order as the server (server/tts.ts) ──
const piperVoices = engine === 'piper' ? TtsService.findVoices(path.join(root, 'tools/piper/voices')) : [];
if (engine === 'piper' && !piperVoices.length) throw new Error('Keine Piper-Stimmen in tools/piper/voices gefunden.');
/** Cosy voices (order = scripts/cosy_render.py VOICES); the first one reads single texts. */
const COSY_VOICES: PrerenderVoice[] = [
  { id: 'cosy-frau-a', label: 'Frau A (Cosy)' },
  { id: 'cosy-mann-a', label: 'Mann A (Cosy)' },
  { id: 'cosy-frau-b', label: 'Frau B (Cosy)' },
  { id: 'cosy-mann-b', label: 'Mann B (Cosy)' },
  { id: 'cosy-frau-c', label: 'Frau C (Cosy)' },
  { id: 'cosy-mann-c', label: 'Mann C (Cosy)' },
];
const voices: PrerenderVoice[] = engine === 'cosy' ? COSY_VOICES : piperVoices.map((v) => ({ id: v.id, label: v.label }));
const CREDITS =
  engine === 'cosy'
    ? 'Stimmen: CosyVoice 3 (Apache-2.0) mit „cosy-norwegian“ von AlexKjes (CC BY-NC 4.0); Sprecherproben aus dem NST-Korpus der Nasjonalbiblioteket (CC0).'
    : 'Stimmen: Piper (nvcc, Talesyntese; Sprachdaten CC0, Språkbanken).';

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
// 0.25.0: Norskprøve listening (as played by the exam page: speakLines) and stories (ReadAloud)
for (const set of NORSKPROVE) for (const l of set.listening) dialogue(l.lines.map((x) => ({ text: x.no, speaker: x.speaker })));
for (const st of STORIES) {
  const lines = parseDialogue(st.text);
  if (lines) dialogue(readingSpeech(lines));
  else single(withoutSpeakers(st.text));
}
// 0.26.0: „Norge kort fortalt“ – every field „no“ (words, examples, phrases, year moments, people)
walk([TIMELINE, CULTURE, REGIONS, YEAR, PEOPLE]);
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
// --check: length of every recording against its text (cut off or repeated?) – like scripts/cosy_render.py
if (process.argv.includes('--check')) {
  const plausible = (sec: number, n: number): boolean => (n < 12 ? sec > 0.15 && sec < 4 : sec > (0.5 * n) / 13.5 && sec < (2.2 * n) / 13.5 + 1);
  const bad = all.filter((i) => {
    const f = path.join(outDir, `${i.key}.mp3`);
    return !fs.existsSync(f) || !plausible((fs.statSync(f).size * 8) / (KBPS * 1000), i.text.length);
  });
  for (const b of bad) console.log(`${b.key} ${b.text}`);
  console.log(`${all.length - bad.length} von ${all.length} Aufnahmen plausibel, ${bad.length} auffällig.`);
  process.exit(bad.length ? 1 : 0);
}
if (engine === 'piper' && !fs.existsSync(piperExe)) throw new Error(`Piper nicht gefunden: ${piperExe}`);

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
const queue = engine === 'piper' ? [...todo] : [];

if (engine === 'cosy' && todo.length) {
  // one Python process renders all WAVs on the graphics card (model loaded once), then MP3 here
  const py = path.join(cosyDir, process.platform === 'win32' ? '.venv/Scripts/python.exe' : '.venv/bin/python');
  if (!fs.existsSync(py)) throw new Error(`CosyVoice nicht eingerichtet: ${py} (siehe docs/VERTONUNG.md)`);
  const wavDir = path.join(cosyDir, 'render-wav');
  const jobsFile = path.join(cosyDir, 'render-jobs.json');
  fs.writeFileSync(jobsFile, JSON.stringify(todo.map((i) => ({ key: i.key, voice: voices[i.voice]!.id, text: i.text }))));
  await new Promise<void>((resolve, reject) => {
    const child = spawn(py, [path.join(root, 'scripts/cosy_render.py'), jobsFile, wavDir], { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
    child.stdout.on('data', (d: Buffer) => {
      for (const line of d.toString().split('\n')) if (/übrig|FERTIG|AUFFAELLIG|FEHLER|zu vertonen/.test(line)) console.log(line.trim());
    });
    let err = '';
    child.stderr.on('data', (d: Buffer) => {
      err = (err + d.toString()).slice(-3000);
    });
    child.on('error', reject);
    child.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`CosyVoice Code ${code}: ${err.trim().split('\n').slice(-3).join(' | ')}`))));
  });
  for (const item of todo) {
    const wav = path.join(wavDir, `${item.key}.wav`);
    if (!fs.existsSync(wav)) {
      failed++;
      continue;
    }
    fs.writeFileSync(path.join(outDir, `${item.key}.mp3`), toMp3(fs.readFileSync(wav)));
    fs.rmSync(wav);
    done++;
  }
}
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
const manifest: PrerenderManifest = { version: 1, voices, files, bytes, credits: CREDITS };
fs.writeFileSync(path.join(outDir, 'index.json'), JSON.stringify(manifest));
console.log(`Fertig: ${files.length} Tondateien (${(bytes / 1024 / 1024).toFixed(1)} MB) in public/app-audio${failed ? `, ${failed} Fehler` : ''}.`);
