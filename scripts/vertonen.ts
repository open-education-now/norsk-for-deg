/**
 * Voices the texts of a course for the phone app. Result: public/app-audio[-de]/<key>.mp3 + index.json (copied into the app by
 * the build). Only new or changed texts are rendered, files no longer needed are removed.
 *
 *   npx tsx scripts/vertonen.ts de|no             # render missing files
 *   npx tsx scripts/vertonen.ts de --dry-run      # only count
 *   npx tsx scripts/vertonen.ts de --check        # check the length of all recordings against their texts
 *   … --limit=500                                 # at most so many new texts (the rest with the next run)
 *
 *   … --zeichen=500                               # ElevenLabs: spend at most so many characters
 *   … --probe                                     # ElevenLabs: only a sample – some dialogues with all voices, words and sentences (tools/probe-<lang>.html)
 *
 * With six voices for the course in scripts/eleven-voices.json: ElevenLabs (scripts/eleven.ts, paid, key ELEVENLABS_API_KEY in .env).
 * Otherwise CosyVoice 3 on the graphics card (scripts/cosy_render.py). Setup and licences: docs/VERTONUNG.md. MP3 with lamejs.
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
import { charsOf, joinParts, planRequests, PRICE, RATE as ELEVEN_RATE, sampleOf, soundOf, speak, StopError, type Answer, type Line, type Request } from './eleven.ts';
import { germanSpeech } from './german-speech.ts';
import { displayLemma } from '../src/domain/display-lemma.ts';
import { dialogueSpeech, guidedCast, LEARNER, parseDialogue, readingSpeech, withoutSpeakers } from '../src/domain/dialogue.ts';
import { readingParts } from '../src/domain/reading.ts';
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

const NAMES = ['Frau A', 'Mann A', 'Frau B', 'Mann B', 'Frau C', 'Mann C'];
/** Voices of ElevenLabs per course, chosen by the owner: „Frau A“ … „Mann C“ → voice id. */
const chosen = (JSON.parse(fs.readFileSync(path.join(root, 'scripts/eleven-voices.json'), 'utf8')) as Record<string, Record<string, string>>)[lang] ?? {};
/** Counting and planning is possible before the voices are chosen (--elevenlabs with --dry-run). */
const eleven = NAMES.every((n) => chosen[n]) || (dryRun && process.argv.includes('--elevenlabs'));
/** Voices (order also in scripts/cosy_render.py VOICES); the first one reads single texts. Another ElevenLabs voice gets other file names. */
const voices: PrerenderVoice[] = NAMES.map((n) => (eleven ? { id: `el-${lang}-${chosen[n] ?? n}`, label: `${n} (ElevenLabs)` } : { id: `cosy${de ? '-de' : ''}-${n.toLowerCase().replace(' ', '-')}`, label: `${n} (Cosy)` }));
const CREDITS = eleven
  ? 'ElevenLabs (elevenlabs.io), Eleven v4'
  : de
  ? 'Stimmen: CosyVoice 3 (Apache-2.0); Sprecherproben: Lesungen von LibriVox aus „Multilingual LibriSpeech“ (CC BY 4.0).'
  : 'Stimmen: CosyVoice 3 (Apache-2.0) mit „cosy-norwegian“ von AlexKjes (CC BY-NC 4.0); Sprecherproben aus dem NST-Korpus der Nasjonalbiblioteket (CC0).';

// ── texts, exactly as the app passes them to speak()/speakLines() ──
interface Item {
  key: string;
  voice: number;
  text: string;
}
const items = new Map<string, Item>();
/** Conversations in the order in which they are heard – ElevenLabs speaks them in one piece. */
const conversations: Item[][] = [];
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
  const talk: Item[] = [];
  for (const l of lines) {
    const vi = assignment.get(l.speaker) ?? DEFAULT_PRERENDER_VOICE;
    const key = audioKey(voices[vi]!.id, l.text);
    if (!spokenText(l.text)) continue;
    const item = { key, voice: vi, text: spokenText(l.text) };
    items.set(key, item);
    talk.push(item);
  }
  conversations.push(talk);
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
  dialogue(d.turns.flatMap((turn) => [{ speaker: d.partner, text: turn.partner[0] }, ...turn.answers.map((a) => ({ speaker: LEARNER, text: a[0] }))]).filter((l) => !personal(l.text)), guidedCast(d.partner));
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
  // 1.14.0: a second part has its own recording
  for (const part of l.reading ? readingParts(l.reading) : []) {
    const lines = parseDialogue(part.text);
    if (lines) dialogue(readingSpeech(lines));
    else single(withoutSpeakers(part.text));
  }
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
const spoken = (i: Item): Line => ({ ...i, text: de ? germanSpeech(i.text) : i.text });
const probe = eleven && process.argv.includes('--probe');
// the sample is chosen from everything, so that it stays the same when a part of it exists already
const sample = probe ? sampleOf(planRequests(all.map(spoken), conversations.map((x) => x.map(spoken)), () => false)) : [];
const requests = probe
  ? sample.filter((r) => r.lines.some((l) => !existing.has(l.key)))
  : eleven
  ? planRequests(missing.map(spoken), conversations.map((x) => x.map(spoken)), (key) => existing.has(key))
  : [];
if (eleven) {
  const n = charsOf(requests);
  const talks = requests.filter((r) => r.lines.length > 1);
  console.log(`ElevenLabs: ${requests.length} Anfragen, davon ${talks.length} Dialoge mit ${talks.reduce((m, r) => m + r.lines.length, 0)} Zeilen; ${n} Zeichen, ca. ${((n / 1000) * PRICE).toFixed(2)} US-Dollar ohne Steuer.`);
}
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

const toMp3 = (wav: Buffer): Buffer => {
  const { samples, rate } = readWav(wav);
  return encode(samples, rate);
};
function encode(samples: Int16Array, rate: number): Buffer {
  const enc = new lame.Mp3Encoder(1, rate, KBPS);
  const parts: Buffer[] = [];
  for (let i = 0; i < samples.length; i += 1152) parts.push(Buffer.from(enc.encodeBuffer(samples.subarray(i, i + 1152))));
  parts.push(Buffer.from(enc.flush()));
  return Buffer.concat(parts);
}

fs.mkdirSync(outDir, { recursive: true });
let failed = 0;

/** Page to listen to the sample; the recordings are the ones the app will use. */
function writeSample(): never {
  const esc = (s: string): string => s.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]!);
  const src = (l: Line): string => `../${path.relative(root, outDir).replaceAll('\\', '/')}/${l.key}.mp3`;
  const row = (l: Line): string =>
    fs.existsSync(path.join(outDir, `${l.key}.mp3`)) ? `<li><button data-src="${src(l)}">▶</button> <b>${NAMES[l.voice]}</b> ${esc(l.text)}</li>` : `<li>fehlt: ${esc(l.text)}</li>`;
  const talks = sample.filter((r) => r.lines.length > 1);
  const out = path.join(root, 'tools', `probe-${lang}.html`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(
    out,
    `<!doctype html><html lang="de"><meta charset="utf-8"><title>Probe ${lang}</title><style>body{font:17px/1.5 system-ui;max-width:48rem;margin:2rem auto;padding:0 1rem}ul{list-style:none;padding:0}li{margin:.4rem 0}button{font:inherit;min-width:44px;min-height:44px}.on{background:#fff1b8}</style><h1>${de ? 'Deutsch' : 'Norwegisch'}: Probe mit ElevenLabs</h1>${talks.map((r, i) => `<section><h2>Dialog ${i + 1}</h2><button class="all">▶ Ganzen Dialog anhören</button><ul>${r.lines.map(row).join('')}</ul></section>`).join('')}<section><h2>Einzelne Wörter und Sätze</h2><button class="all">▶ Alle anhören</button><ul>${sample.filter((r) => r.lines.length === 1).map((r) => row(r.lines[0]!)).join('')}</ul></section><script>
const a=new Audio();let q=[];const next=()=>{document.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));const b=q.shift();if(!b)return;b.parentNode.classList.add('on');a.src=b.dataset.src;a.play()};a.onended=()=>setTimeout(next,250);
document.querySelectorAll('[data-src]').forEach(b=>b.onclick=()=>{q=[b];next()});document.querySelectorAll('.all').forEach(b=>b.onclick=()=>{q=[...b.parentNode.querySelectorAll('[data-src]')];next()});</script></html>`,
  );
  console.log(`Probe zum Anhören: ${out}`);
  process.exit(0);
}

if (probe && !requests.length) writeSample();
if (eleven && requests.length) {
  const key = /^ELEVENLABS_API_KEY[ \t]*=[ \t]*["']?([^\s"'#]+)/m.exec(fs.readFileSync(path.join(root, '.env'), 'utf8'))?.[1];
  if (!key) throw new Error('In der Datei .env fehlt ELEVENLABS_API_KEY (siehe docs/VERTONUNG.md).');
  const most = Number(process.argv.find((a) => a.startsWith('--zeichen='))?.slice(10));
  if (!(most > 0)) throw new Error('Kostenpflichtig: bitte mit --zeichen=<höchstens so viele Zeichen> starten.');
  let spent = 0;
  let done = 0;
  let stop: string | null = null;
  const queue = [...requests];
  const parts = new Map<string, Int16Array[]>();
  // a first length check: cut off or endlessly repeated?
  const odd = (x: Int16Array, text: string): boolean => {
    const sec = x.length / ELEVEN_RATE;
    return text.length < 12 ? sec < 0.3 || sec > 4 : sec < text.length / 28 || sec > text.length / 6 + 2.5;
  };
  // the uncut dialogues stay on this PC (tools/eleven-<lang>, not in Git): cutting again costs nothing
  const rawDir = path.join(root, 'tools', `eleven-${lang}`);
  fs.mkdirSync(rawDir, { recursive: true });
  const rawFile = (r: Request): string => path.join(rawDir, `${crypto.createHash('sha256').update(JSON.stringify(r.lines.map((l) => [chosen[NAMES[l.voice]!], l.text]))).digest('hex').slice(0, 16)}.json`);
  const worker = async (): Promise<void> => {
    for (let r = queue.shift(); r && !stop; r = queue.shift()) {
      const n = charsOf([r]);
      try {
        for (let take = 1; ; take++) {
          const raw = r.lines.length > 1 ? rawFile(r) : null;
          let answer: Answer;
          if (raw && take === 1 && fs.existsSync(raw)) answer = JSON.parse(fs.readFileSync(raw, 'utf8')) as Answer;
          else {
            if (spent + n > most) throw new StopError(`Grenze von ${most} Zeichen erreicht.`);
            spent += n;
            answer = await speak(r, { key, lang, voiceIds: NAMES.map((x) => chosen[x]!) });
            if (raw) fs.writeFileSync(raw, JSON.stringify(answer));
          }
          const sound = soundOf(r, answer);
          if (take < 3 && r.lines.some((l, i) => odd(sound[i]!, l.text))) continue;
          r.lines.forEach((l, i) => {
            if (odd(sound[i]!, l.text)) console.log(`AUFFAELLIG ${l.key} ${l.text}`);
            if (!r!.join) return existing.has(l.key) ? undefined : fs.writeFileSync(path.join(outDir, `${l.key}.mp3`), encode(sound[i]!, ELEVEN_RATE));
            const all = parts.get(l.key) ?? [];
            all[r!.join.part] = sound[i]!;
            parts.set(l.key, all);
            if (Object.keys(all).length === r!.join.of) fs.writeFileSync(path.join(outDir, `${l.key}.mp3`), encode(joinParts(all), ELEVEN_RATE));
          });
          break;
        }
        if (++done % 50 === 0) console.log(`${done}/${requests.length} Anfragen · ${spent} Zeichen`);
      } catch (e) {
        if (e instanceof StopError) stop ??= e.message;
        else console.log(`FEHLER ${r.lines[0]!.text.slice(0, 60)}: ${(e as Error).message}`);
      }
    }
  };
  await Promise.all(Array.from({ length: 3 }, worker)); // the Starter plan allows three requests at the same time
  if (probe) console.log(`${done} von ${requests.length} Anfragen fertig, ${spent} Zeichen verbraucht.${stop ? ` ${stop}` : ''}`);
  if (probe) writeSample();
  const open = all.filter((i) => !fs.existsSync(path.join(outDir, `${i.key}.mp3`)));
  console.log(`${done} von ${requests.length} Anfragen fertig, ${spent} Zeichen verbraucht (ca. ${((spent / 1000) * PRICE).toFixed(2)} US-Dollar).${stop ? ` ${stop}` : ''}`);
  if (open.length) {
    // the app keeps the recordings it has (index.json unchanged, nothing removed) until everything is there
    console.log(`${open.length} Texte fehlen noch. Die App nutzt so lange die bisherigen Aufnahmen; ein neuer Aufruf macht weiter.`);
    process.exit(1);
  }
} else if (todo.length) {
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
