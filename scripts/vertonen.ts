/**
 * Voices the texts of a course for the phone app. Result: public/app-audio[-de]/<key>.mp3 + index.json (copied into the app by
 * the build). Only new or changed texts are rendered, files no longer needed are removed.
 *
 *   npx tsx scripts/vertonen.ts de|no             # render missing files
 *   npx tsx scripts/vertonen.ts de --dry-run      # only count
 *   npx tsx scripts/vertonen.ts de --check        # check the length of all recordings against their texts
 *   … --limit=500                                 # at most so many new texts (the rest with the next run)
 *
 * CosyVoice 3 on the graphics card (scripts/cosy_render.py, setup and licences: docs/VERTONUNG.md), MP3 with lamejs.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { course, setCourse } from '../src/course/current.ts';
import { german } from '../src/course/german.ts';
import { norwegian } from '../src/course/norwegian.ts';
import { germanSpeech } from './german-speech.ts';
import { displayLemma } from '../src/domain/display-lemma.ts';
import { dialogueSpeech, guidedCast, LEARNER, parseDialogue, readingSpeech, withoutSpeakers } from '../src/domain/dialogue.ts';
import { LEARNER_NAME } from '../src/domain/personalize.ts';
import { audioKey, DEFAULT_PRERENDER_VOICE, prerenderAssignment, spokenText, type PrerenderManifest, type PrerenderVoice } from '../src/domain/prerender.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lang = process.argv[2];
if (lang !== 'de' && lang !== 'no') throw new Error('Aufruf: npx tsx scripts/vertonen.ts de|no [--dry-run|--check|--limit=n]');
setCourse(lang === 'de' ? german : norwegian);
const de = lang === 'de';
const outDir = path.join(root, de ? 'public/app-audio-de' : 'public/app-audio');
const dryRun = process.argv.includes('--dry-run');
const limit = Number(process.argv.find((a) => a.startsWith('--limit='))?.slice(8) ?? Infinity);
const KBPS = 48;
const cosyDir = [process.env.COSY_ROOT, path.join(root, 'tools/cosyvoice'), path.join(root, '../norsk-sprakcoach/tools/cosyvoice')].find((d) => d && fs.existsSync(path.join(d, 'CosyVoice'))) ?? path.join(root, 'tools/cosyvoice');

/** Voices (order = scripts/cosy_render.py VOICES); the first one reads single texts. */
const voices: PrerenderVoice[] = ['Frau A', 'Mann A', 'Frau B', 'Mann B', 'Frau C', 'Mann C'].map((n) => ({ id: `cosy${de ? '-de' : ''}-${n.toLowerCase().replace(' ', '-')}`, label: `${n} (Cosy)` }));
const CREDITS = de
  ? 'Stimmen: CosyVoice 3 (Apache-2.0); Sprecherproben: Lesungen von LibriVox aus „Multilingual LibriSpeech“ (CC BY 4.0).'
  : 'Stimmen: CosyVoice 3 (Apache-2.0) mit „cosy-norwegian“ von AlexKjes (CC BY-NC 4.0); Sprecherproben aus dem NST-Korpus der Nasjonalbiblioteket (CC0).';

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
  const several = dialogueSpeech(text); // like speakText() in the app
  if (several) return dialogue(several);
  const voice = voices[DEFAULT_PRERENDER_VOICE]!;
  const key = audioKey(voice.id, text);
  items.set(key, { key, voice: DEFAULT_PRERENDER_VOICE, text: spokenText(text) });
};
const dialogue = (lines: { text: string; speaker: string }[], cast = lines.map((l) => l.speaker)): void => {
  if (lines.some((l) => personal(l.text))) return;
  const assignment = prerenderAssignment(cast, voices);
  for (const l of lines) {
    const vi = assignment.get(l.speaker) ?? DEFAULT_PRERENDER_VOICE;
    const key = audioKey(voices[vi]!.id, l.text);
    if (spokenText(l.text)) items.set(key, { key, voice: vi, text: spokenText(l.text) });
  }
};
/** every string field „no“ (examples, phrases, …) */
const walk = (v: unknown): void => {
  if (Array.isArray(v)) return v.forEach(walk);
  if (!v || typeof v !== 'object') return;
  for (const [k, x] of Object.entries(v)) {
    if (k === 'no' && typeof x === 'string') single(x);
    else walk(x);
  }
};

const c = course().loadContent();
const k = course().culture();
walk([c.lessons, c.grammar, c.norway, c.speaking]);
// 1.2.1: guided dialogues – the other person and the learner's possible answers in two voices
for (const d of course().dialogues)
  for (const turn of d.turns) for (const [speaker, text] of [[d.partner, turn.partner[0]], ...turn.answers.map((a) => [LEARNER, a[0]])] as [string, string][]) dialogue([{ speaker, text }], guidedCast(d.partner));
for (const v of c.vocabulary) {
  single(displayLemma(v));
  single(v.forms[0] ?? v.lemma);
  for (const ex of v.examples ?? []) single(ex.no);
}
for (const set of c.listening) {
  for (const l of set.lines) single(l.no); // also read as a single sentence (solutions, dictation)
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
for (const m of course().writing) single(m.model);
// 0.25.0: Norskprøve listening (as played by the exam page: speakLines) and stories (ReadAloud)
for (const set of course().exams) for (const l of set.listening) dialogue(l.lines.map((x) => ({ text: x.no, speaker: x.speaker })));
for (const st of course().stories) {
  const lines = parseDialogue(st.text);
  if (lines) dialogue(readingSpeech(lines));
  else single(withoutSpeakers(st.text));
}
// 0.26.0: „Norge kort fortalt“ – every field „no“ (words, examples, phrases, year moments, people)
walk([k.timeline, k.culture, k.regions, k.year, k.people]);
for (const d of course().calendar) {
  single(d.word);
  single(d.example[0]);
}

const all = [...items.values()];
const chars = all.reduce((n, i) => n + i.text.length, 0);
const existing = new Set(fs.existsSync(outDir) ? fs.readdirSync(outDir).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)) : []);
const missing = all.filter((i) => !existing.has(i.key));
const todo = missing.slice(0, limit);
console.log(`${all.length} Texte (${chars} Zeichen, ca. ${Math.round(chars / 14 / 60)} Min. Ton, ca. ${Math.round((chars / 14) * (KBPS / 8) / 1024)} MB), davon ${missing.length} neu zu vertonen${todo.length < missing.length ? ` (jetzt ${todo.length})` : ''}.`);
// --liste: every text with its file (tools/vertonen-<lang>-liste.json) – for checking the recordings
if (process.argv.includes('--liste')) {
  const out = path.join(root, 'tools', `vertonen-${lang}-liste.json`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(all.map((i) => ({ key: i.key, voice: voices[i.voice]!.id, text: i.text }))));
  console.log(`Liste: ${out}`);
  process.exit(0);
}
if (dryRun) process.exit(0);
// --hoerprobe: two sentences of every voice in one file to listen to (tools/hoerprobe-<lang>.mp3, not part of the app)
if (process.argv.includes('--hoerprobe')) {
  const parts: Buffer[] = [];
  const lines: string[] = [];
  for (let v = 0; v < voices.length; v++) {
    for (const i of all.filter((x) => x.voice === v && x.text.length > 35 && x.text.length < 90 && fs.existsSync(path.join(outDir, `${x.key}.mp3`))).slice(0, 2)) {
      parts.push(fs.readFileSync(path.join(outDir, `${i.key}.mp3`)));
      lines.push(`${voices[v]!.label}: ${i.text}`);
    }
  }
  const out = path.join(root, 'tools', `hoerprobe-${lang}.mp3`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, Buffer.concat(parts));
  fs.writeFileSync(out.replace(/\.mp3$/, '.txt'), lines.join('\n') + '\n');
  console.log(lines.join('\n'));
  process.exit(0);
}
// --check: length of every recording against its text (cut off or repeated?) – like scripts/cosy_render.py
if (process.argv.includes('--check')) {
  const plausible = (sec: number, n: number): boolean => (n < 12 ? sec > 0.15 && sec < 4 : sec > (0.5 * n) / 13.5 && sec < (2.2 * n) / 13.5 + 1);
  // German: usual pace of each voice – RATE in scripts/cosy_render.py
  const RATE: Record<string, number> = { 'cosy-de-frau-a': 13.0, 'cosy-de-frau-b': 12.3, 'cosy-de-frau-c': 10.2, 'cosy-de-mann-a': 12.3, 'cosy-de-mann-b': 14.8, 'cosy-de-mann-c': 12.7 };
  const fits = (sec: number, i: (typeof all)[number]): boolean => {
    const text = de ? germanSpeech(i.text) : i.text;
    // 1.2.0: single words (dictionary) – calm and complete, see is_word/word_plausible in cosy_render.py
    if (de && !/[.!?…:;]/.test(text) && text.split(/\s+/).length <= 4) {
      const n = [...text].filter((ch) => /\p{L}/u.test(ch)).length;
      return sec >= Math.max(0.45, n / 16 + 0.2) - 0.05 && sec <= n / 6 + 1.1;
    }
    const rate = RATE[voices[i.voice]!.id];
    if (!rate || text.length < 12) return plausible(sec, text.length);
    const q = sec / (text.length / rate + 0.24 + 0.22 * (text.match(/[.!?:;,–…]\s/g) ?? []).length);
    return q >= 0.7 && q <= 1.6;
  };
  const bad = all.filter((i) => {
    const f = path.join(outDir, `${i.key}.mp3`);
    return !fs.existsSync(f) || !fits((fs.statSync(f).size * 8) / (KBPS * 1000), i);
  });
  for (const b of bad) console.log(`${b.key} ${b.text}`);
  console.log(`${all.length - bad.length} von ${all.length} Aufnahmen plausibel, ${bad.length} auffällig.`);
  process.exit(bad.length ? 1 : 0);
}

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

fs.mkdirSync(outDir, { recursive: true });
let failed = 0;

if (todo.length) {
  // one Python process renders all WAVs on the graphics card (model loaded once), then MP3 here
  const venv = path.join(cosyDir, process.platform === 'win32' ? '.venv/Scripts/python.exe' : '.venv/bin/python');
  // the environment knows its Python by an absolute path: after moving the project folder use the Python next to it directly
  const own = path.join(cosyDir, 'python/cpython-3.10.22-windows-x86_64-none/python.exe');
  const moved = spawnSync(venv, ['--version']).status !== 0 && fs.existsSync(own);
  const py = moved ? own : venv;
  const packages = moved ? { PYTHONPATH: path.join(cosyDir, '.venv/Lib/site-packages') } : {};
  if (!fs.existsSync(py)) throw new Error(`CosyVoice nicht eingerichtet: ${py} (siehe docs/VERTONUNG.md)`);
  const work = path.join(root, 'tools', `render-${lang}`);
  const wavDir = path.join(work, 'wav');
  const jobsFile = path.join(work, 'jobs.json');
  fs.mkdirSync(wavDir, { recursive: true });
  fs.writeFileSync(jobsFile, JSON.stringify(todo.map((i) => ({ key: i.key, voice: voices[i.voice]!.id, text: de ? germanSpeech(i.text) : i.text }))));
  await new Promise<void>((resolve, reject) => {
    const child = spawn(py, [path.join(root, 'scripts/cosy_render.py'), lang, jobsFile, wavDir], { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, ...packages, COSY_ROOT: cosyDir, PYTHONIOENCODING: 'utf-8' } });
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
  }
}
// remove files that are no longer needed, write the manifest
const keep = new Set(all.map((i) => i.key));
for (const f of fs.readdirSync(outDir)) if (f.endsWith('.mp3') && !keep.has(f.slice(0, -4))) fs.rmSync(path.join(outDir, f));
const files = fs.readdirSync(outDir).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)).sort();
const bytes = files.reduce((n, f) => n + fs.statSync(path.join(outDir, `${f}.mp3`)).size, 0);
// 1.2.0: a text voiced again keeps its file name – its revision makes the devices replace the stored file
const manifestFile = path.join(outDir, 'index.json');
const before = fs.existsSync(manifestFile) ? (JSON.parse(fs.readFileSync(manifestFile, 'utf8')) as PrerenderManifest) : null;
const fileHash = (dir: string, key: string): string => crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, `${key}.mp3`))).digest('hex').slice(0, 8);
const published = new Set(before?.files ?? []);
const revisions: Record<string, string> = {};
// --stand <folder>: compare with the recordings published before (otherwise: what this run has voiced again)
const standAt = process.argv.indexOf('--stand');
const stand = standAt > 0 ? process.argv[standAt + 1] : undefined;
const again = new Set(todo.map((i) => i.key).filter((x) => published.has(x)));
for (const f of files) {
  if (stand) {
    if (fs.existsSync(path.join(stand, `${f}.mp3`)) && fileHash(stand, f) !== fileHash(outDir, f)) revisions[f] = fileHash(outDir, f);
  } else if (again.has(f)) revisions[f] = fileHash(outDir, f);
  else if (before?.revisions?.[f]) revisions[f] = before.revisions[f];
}
const manifest: PrerenderManifest = { version: 1, voices, files, ...(Object.keys(revisions).length ? { revisions } : {}), bytes, credits: CREDITS };
fs.writeFileSync(manifestFile, JSON.stringify(manifest));
console.log(`Fertig: ${files.length} Tondateien (${(bytes / 1024 / 1024).toFixed(1)} MB) in ${path.relative(root, outDir)}${failed ? `, ${failed} Fehler` : ''}.`);
