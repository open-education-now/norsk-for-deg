/**
 * Speech output. Never starts automatically (UX-04).
 * 1. Preferred: the recordings (phone app and PC version, 1.7.3), if there is one for the text.
 * 2. Otherwise Piper on your own PC (open source). The server returns a WAV file
 *    that every device can play – including phones without a Norwegian voice.
 * 3. Otherwise: the browser's Web Speech API, only if a Norwegian voice is available.
 * Selectable per device (0.12.3): „Automatic“ (this order), always Piper, or a specific device voice –
 * e.g. the female voice „Nora“ on the iPhone. The choice is stored in the browser (localStorage) because every
 * device has different voices.
 */
import { course } from '../../course/current.ts';
import { dialogueSpeech } from '../../domain/dialogue.ts';
import { assignVoices, voiceFamily, voiceGender, voicePitch, type Gender } from '../../domain/voice-gender.ts';
import { audioFile, audioKey, DEFAULT_PRERENDER_VOICE, dialogueKeys, type PrerenderManifest } from '../../domain/prerender.ts';

const VOICE_KEY = `${course().storage.prefix}.deviceVoice`;
const AUTO_KEY = 'norsk.autoRead';

/**
 * „Always read aloud“ (feedback 2026-12-06), only for this device, off by default (design rule: audio never
 * unasked). On: the Norwegian sentence of an exercise/card is read aloud once when it appears.
 */
export function autoReadEnabled(): boolean {
  try {
    return window.localStorage.getItem(AUTO_KEY) === '1';
  } catch {
    return false;
  }
}

export function setAutoRead(on: boolean): void {
  try {
    if (on) window.localStorage.setItem(AUTO_KEY, '1');
    else window.localStorage.removeItem(AUTO_KEY);
  } catch {
    /* without storage: stays off */
  }
}

/** Chosen device voice (voiceURI) or null = automatic (Piper, if available). */
export function preferredDeviceVoice(): string | null {
  try {
    return window.localStorage.getItem(VOICE_KEY) || null;
  } catch {
    return null;
  }
}

/** Set the voice for this device (null = automatic). */
export function setPreferredDeviceVoice(voiceURI: string | null): void {
  try {
    if (voiceURI) window.localStorage.setItem(VOICE_KEY, voiceURI);
    else window.localStorage.removeItem(VOICE_KEY);
  } catch {
    /* without storage the choice only lasts until reload */
  }
  cachedVoice = undefined;
  for (const l of listeners) l();
}
let cachedVoice: SpeechSynthesisVoice | null | undefined;
const NB = course().voiceLang;

/**
 * Quality of a device voice (0.21.0): downloaded high-quality voices first. On the iPhone e.g. „Nora (Erweitert)“ /
 * „Nora (Enhanced)“ (voiceURI …enhanced…) or „Premium“ – before, „automatic“ took the first voice of the list, usually
 * the plain „Nora“, even if a better one had been downloaded.
 */
export function voiceQuality(v: Pick<SpeechSynthesisVoice, 'name' | 'voiceURI'>): number {
  const s = `${v.name} ${v.voiceURI}`;
  if (/premium/i.test(s)) return 3;
  if (/enhanced|erweitert|verbessert|forbedret|neural|natural/i.test(s)) return 2;
  if (/compact|kompakt/i.test(s)) return 0;
  return 1;
}

/** Norwegian voices of the device, best quality first (stable within the same quality). */
function sortedNorwegian(all: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  return all
    .filter((v) => NB.test(v.lang))
    .map((v, i) => ({ v, i }))
    .sort((a, b) => voiceQuality(b.v) - voiceQuality(a.v) || a.i - b.i)
    .map((x) => x.v);
}

/** Piper voices reported by the server (empty = no server speech output). */
let serverVoices: string[] = [];
const listeners = new Set<() => void>();

/** Called after /api/me has been loaded. */
export function configureServerTts(info: { server: boolean; voices: string[] } | undefined): void {
  const next = info?.server ? info.voices : [];
  if (next.join('|') === serverVoices.join('|')) return;
  serverVoices = next;
  for (const l of listeners) l();
}

export function serverTts(): boolean {
  return serverVoices.length > 0;
}

/** Names of the Piper voices from the PC, e.g. „Frau (Nvcc)“, „Mann (Talesyntese)“ (0.15.5). */
export function serverVoiceNames(): string[] {
  return [...serverVoices];
}

const SERVER_VOICE_KEY = 'norsk.serverVoice';

/** Piper voice for single sentences on this device (index; default 0 = first voice of the server). */
export function preferredServerVoice(): number {
  try {
    const n = Number(window.localStorage.getItem(SERVER_VOICE_KEY));
    return Number.isInteger(n) && n >= 0 && n < serverVoices.length ? n : 0;
  } catch {
    return 0;
  }
}

export function setPreferredServerVoice(index: number | null): void {
  try {
    if (index === null || index === 0) window.localStorage.removeItem(SERVER_VOICE_KEY);
    else window.localStorage.setItem(SERVER_VOICE_KEY, String(index));
  } catch {
    /* without storage: default */
  }
}

const PIPER_ONLY_KEY = 'norsk.piperOnly';

/** Piper reads everything, also texts with a recording (1.7.3, chosen in the settings of this device). */
export function piperOnly(): boolean {
  try {
    return serverTts() && window.localStorage.getItem(PIPER_ONLY_KEY) === '1';
  } catch {
    return false;
  }
}

export function setPiperOnly(on: boolean): void {
  try {
    if (on) window.localStorage.setItem(PIPER_ONLY_KEY, '1');
    else window.localStorage.removeItem(PIPER_ONLY_KEY);
  } catch {
    /* without storage: recordings first */
  }
}

type DialogueVoice = ({ kind: 'device'; voice: SpeechSynthesisVoice; gender: Gender | null } | { kind: 'server'; index: number; name: string; gender: Gender | null }) & { tier?: number };

/**
 * Voices for dialogues: the Norwegian device voices – one per person, the best quality (0.22.0) – and, if Piper is
 * running, the server voices. Two speakers always sound different: other voice, or the same voice with a clearly
 * different pitch.
 */
function dialogueVoices(): DialogueVoice[] {
  const families = new Map<string, SpeechSynthesisVoice>();
  // norwegianVoices is sorted by quality – one voice per person
  for (const v of norwegianVoices()) {
    const fam = voiceFamily(v.name) || v.voiceURI;
    if (!families.has(fam)) families.set(fam, v);
  }
  const device: DialogueVoice[] = [...families.values()].map((v) => ({ kind: 'device', voice: v, gender: voiceGender(v.name) }));
  const server: DialogueVoice[] = serverTts() ? serverVoices.map((name, index) => ({ kind: 'server', index, name, gender: voiceGender(name) ?? 'm' })) : [];
  // preferred source first (tier 0) – the other one only fills in if no suitable voice is free there
  const [first, second] = useServer() ? [server, device] : [device, server];
  return [...first.map((v) => ({ ...v, tier: 0 })), ...second.map((v) => ({ ...v, tier: 1 }))];
}


/** Which voice speaks whom? (for the display under „Hören“ and in the settings) */
export function dialogueVoiceSummary(): { female: number; male: number; unknown: number } {
  const v = dialogueVoices();
  return { female: v.filter((x) => x.gender === 'f').length, male: v.filter((x) => x.gender === 'm').length, unknown: v.filter((x) => x.gender === null).length };
}

/**
 * Phone app (0.23.1): reads only from the Piper recordings – the device voices are not used there
 * (on the iPhone Safari only offers the built-in „Nora“).
 */
export function isPhoneApp(): boolean {
  return typeof document !== 'undefined' && document.documentElement.dataset.app === 'mobile';
}

function browserTts(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && !isPhoneApp();
}

function findVoice(): SpeechSynthesisVoice | null {
  if (!browserTts()) return null;
  const all = sortedNorwegian(window.speechSynthesis.getVoices());
  const wanted = preferredDeviceVoice();
  return all.find((v) => v.voiceURI === wanted) ?? all[0] ?? null;
}

/** Use a device voice instead of Piper? Only if one is chosen and it exists on this device. */
function useDeviceVoice(): boolean {
  const wanted = preferredDeviceVoice();
  return !!wanted && browserTts() && window.speechSynthesis.getVoices().some((v) => v.voiceURI === wanted && NB.test(v.lang));
}

/** Use the server voice (Piper): available and no device voice chosen. */
function useServer(): boolean {
  return serverTts() && !useDeviceVoice();
}

export function ttsSupported(): boolean {
  return serverTts() || browserTts() || !!prerender;
}

export function norwegianVoice(): SpeechSynthesisVoice | null {
  if (cachedVoice === undefined || cachedVoice === null) cachedVoice = findVoice();
  return cachedVoice;
}

/** Can Norwegian be read aloud (server voice or Norwegian browser voice)? */
export function hasNorwegianVoice(): boolean {
  return serverTts() || (!!prerender && !useDeviceVoice()) || norwegianVoice() !== null;
}

/** Can this text be read aloud? Phone app: only if there is a recording (0.23.1). */
export function canSpeak(text: string): boolean {
  return isPhoneApp() ? singleKey(text) !== null : hasNorwegianVoice();
}

/** Can this dialogue be read aloud? Phone app: only if every line is recorded (0.23.1). */
export function canSpeakLines(lines: { text: string; speaker: string }[], cast?: string[]): boolean {
  if (!isPhoneApp()) return hasNorwegianVoice();
  return usePrerender() && dialogueKeys(lines, prerender!.manifest.voices, (k) => prerender!.files.has(k), cast) !== null;
}

/** Like canSpeak, but a text with several speakers needs the recordings of all of them (1.2.1). */
export function canSpeakText(text: string): boolean {
  const lines = dialogueSpeech(text);
  return lines ? canSpeakLines(lines) : canSpeak(text);
}

/** Reads any text: with several speakers in distributed voices, otherwise in one voice (1.2.1). */
export function speakText(text: string, rate = getRate(), opts: { onEnd?: () => void } = {}): boolean {
  const lines = dialogueSpeech(text);
  if (!lines) return speak(text, rate, opts);
  if (!canSpeakLines(lines)) return false;
  speakLines(lines, { rate, onEnd: opts.onEnd });
  return true;
}

export function onVoicesChanged(cb: () => void): () => void {
  listeners.add(cb);
  if (!browserTts()) return () => listeners.delete(cb);
  const handler = (): void => {
    cachedVoice = findVoice();
    cb();
  };
  window.speechSynthesis.addEventListener('voiceschanged', handler);
  // 0.21.0: a voice downloaded in the iPhone settings – check again when the app comes back to the foreground
  const onVisible = (): void => {
    if (document.visibilityState === 'visible') handler();
  };
  document.addEventListener('visibilitychange', onVisible);
  return () => {
    listeners.delete(cb);
    window.speechSynthesis.removeEventListener('voiceschanged', handler);
    document.removeEventListener('visibilitychange', onVisible);
  };
}

/** All Norwegian browser voices (for different speakers in dialogues); the chosen one first. */
export function norwegianVoices(): SpeechSynthesisVoice[] {
  if (!browserTts()) return [];
  const all = sortedNorwegian(window.speechSynthesis.getVoices());
  const wanted = preferredDeviceVoice();
  return [...all.filter((v) => v.voiceURI === wanted), ...all.filter((v) => v.voiceURI !== wanted)];
}

/** Normal speech speed. A chosen speed only applies to the respective listening text or exercise. */
export const DEFAULT_RATE = 0.9;

export function getRate(): number {
  return DEFAULT_RATE;
}

// The speed used to be stored browser-wide – remove the old value once
try {
  if (typeof window !== 'undefined') window.localStorage.removeItem('norsk.ttsRate');
} catch {
  // without storage there is nothing to do
}

// ───────────── Playback via the server (Piper) ─────────────

/** A single audio element: on the iPhone it stays unlocked after the first play in a click. */
let audio: HTMLAudioElement | null = null;
let playToken = 0;
/** Stops the running server playback and reports its end (onEnd) */
let current: (() => void) | null = null;

function audioElement(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio();
    audio.preload = 'auto';
  }
  return audio;
}

export function ttsUrl(text: string, voice: number, rate: number): string {
  const q = new URLSearchParams({ text: text.replace(/\*\*/g, '').trim().slice(0, 800), voice: String(voice), rate: String(Math.round(rate * 100) / 100) });
  return `/api/tts?${q.toString()}`;
}

/** Plays sections one after another through one audio element; the next ones are generated in advance. */
function playServer(items: { text: string; voice: number }[], rate: number, opts: { onLine?: (i: number) => void; onEnd?: () => void }): () => void {
  current?.();
  const el = audioElement();
  const token = ++playToken;
  let finished = false;
  const finish = (): void => {
    if (finished) return;
    finished = true;
    if (current === finish) current = null;
    if (token === playToken) {
      el.onended = null;
      el.onerror = null;
    }
    opts.onEnd?.();
  };
  current = finish;
  // Have the next lines generated already (the server caches them)
  const warm = (from: number): void => {
    for (const it of items.slice(from, from + 2)) void fetch(ttsUrl(it.text, it.voice, rate), { credentials: 'same-origin' }).catch(() => undefined);
  };
  const playAt = (i: number): void => {
    if (token !== playToken || finished) return;
    const item = items[i];
    if (!item) return finish();
    warm(i + 1);
    el.onended = () => playAt(i + 1);
    el.onerror = () => finish();
    el.src = ttsUrl(item.text, item.voice, rate);
    // Piper already speaks at the wanted speed – do not keep the playback rate of a recording played before (1.7.3)
    el.defaultPlaybackRate = 1;
    el.playbackRate = 1;
    opts.onLine?.(i);
    // play() must happen directly in the click the first time (iPhone) – therefore no await before it
    void el.play().catch(() => finish());
  };
  playAt(0);
  return () => {
    if (token === playToken) {
      playToken++;
      el.pause();
    }
    finish();
  };
}

// ───────────── Recordings of the phone app (0.23.0, scripts/vertonen.ts) ─────────────

let prerender: { manifest: PrerenderManifest; files: Set<string>; base: string } | null = null;

/** Loads the list of recordings (phone app: ./audio/index.json). Without it the device voice reads as before. */
export async function loadPrerender(base = course().audioBase): Promise<void> {
  try {
    const r = await fetch(`${base}index.json`);
    if (!r.ok) return;
    const m = (await r.json()) as PrerenderManifest;
    if (m?.version !== 1 || !Array.isArray(m.files) || !Array.isArray(m.voices) || !m.voices.length) return;
    prerender = { manifest: m, files: new Set(m.files), base };
    cachedVoice = undefined;
    for (const l of listeners) l();
  } catch {
    // offline without stored list or no recordings – device voice
  }
}

/** Recordings of the app (for „offline laden“ in the settings; files = names as requested); null = none. */
export function prerenderInfo(): { base: string; files: string[]; bytes: number | null; credits: string | null } | null {
  return prerender ? { base: prerender.base, files: [...prerender.files].map((k) => audioFile(k, prerender!.manifest.revisions)), bytes: prerender.manifest.bytes ?? null, credits: prerender.manifest.credits ?? null } : null;
}

/** Cache of the recordings in the service worker (scripts/build-lib.ts, sw.js). */
export const AUDIO_CACHE = 'norsk-audio-1';

/** Recordings are used unless Piper or a device voice was chosen explicitly. */
function usePrerender(): boolean {
  return !!prerender && !piperOnly() && !useDeviceVoice();
}

function singleKey(text: string): string | null {
  if (!usePrerender()) return null;
  const v = prerender!.manifest.voices[DEFAULT_PRERENDER_VOICE];
  const key = v ? audioKey(v.id, text) : null;
  return key && prerender!.files.has(key) ? key : null;
}

/** Plays recordings one after another through the shared audio element (unlocked on the iPhone after the first tap). */
function playFiles(keys: string[], rate: number, opts: { onLine?: (i: number) => void; onEnd?: () => void }): () => void {
  current?.();
  const el = audioElement();
  const token = ++playToken;
  let finished = false;
  const finish = (): void => {
    if (finished) return;
    finished = true;
    if (current === finish) current = null;
    if (token === playToken) {
      el.onended = null;
      el.onerror = null;
    }
    opts.onEnd?.();
  };
  current = finish;
  // recorded at normal speed (0.9) – other speeds via the playback rate, pitch stays the same
  const speed = Math.min(2, Math.max(0.5, rate / DEFAULT_RATE));
  const playAt = (i: number): void => {
    if (token !== playToken || finished) return;
    const key = keys[i];
    if (!key) return finish();
    el.onended = () => playAt(i + 1);
    el.onerror = () => finish();
    el.src = `${prerender?.base ?? course().audioBase}${audioFile(key, prerender?.manifest.revisions)}`;
    el.defaultPlaybackRate = speed;
    el.playbackRate = speed;
    opts.onLine?.(i);
    // play() directly in the click the first time (iPhone) – no await before it
    void el.play().catch(() => finish());
  };
  playAt(0);
  return () => {
    if (token === playToken) {
      playToken++;
      el.pause();
    }
    finish();
  };
}

/** Running dialogue (speakLines): every new playback or a stop ends it completely, not just the current line. */
let dialogToken = 0;

export function stopSpeaking(): void {
  dialogToken++;
  playToken++;
  audio?.pause();
  current?.();
  if (browserTts()) window.speechSynthesis.cancel();
}

/**
 * Before the microphone starts (0.16.3): stop all output and detach the audio source. On the iPhone a paused
 * audio element keeps the audio session in playback mode, and the next speech recognition then often hears nothing.
 * The element itself is kept, so it stays unlocked for later playback.
 */
export function releaseAudio(): void {
  stopSpeaking();
  if (audio) {
    audio.removeAttribute('src');
    try {
      audio.load();
    } catch {
      // nothing to release
    }
  }
}

// ───────────── Public functions ─────────────

export function speak(text: string, rate = getRate(), opts: { voice?: SpeechSynthesisVoice; pitch?: number; onEnd?: () => void; serverVoice?: number } = {}): boolean {
  // 0.23.0: recording of the phone app, if there is one for this text
  const key = opts.voice ? null : singleKey(text);
  if (key) {
    dialogToken++;
    if (browserTts()) window.speechSynthesis.cancel();
    playFiles([key], rate, { onEnd: opts.onEnd });
    return true;
  }
  if (useServer()) {
    if (browserTts()) window.speechSynthesis.cancel();
    playServer([{ text, voice: opts.serverVoice ?? preferredServerVoice() }], rate, { onEnd: opts.onEnd });
    return true;
  }
  const voice = opts.voice ?? norwegianVoice();
  if (!voice) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/\*\*/g, ''));
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = rate;
  if (opts.pitch) u.pitch = opts.pitch;
  if (opts.onEnd) {
    u.onend = opts.onEnd;
    u.onerror = opts.onEnd;
  }
  window.speechSynthesis.speak(u);
  return true;
}

/**
 * Plays dialogue lines one after another (feedback 2026-12-07): women get a female voice, men a male voice,
 * as far as available – also mixed from device voices and Piper. If a suitable voice is missing, the pitch is changed.
 * cast = all speakers of the dialogue if only a part is played, so that everyone keeps their voice (1.2.1).
 * Returns a stop function.
 */
export function speakLines(lines: { text: string; speaker: string }[], opts: { rate?: number; cast?: string[]; onLine?: (i: number) => void; onEnd?: () => void } = {}): () => void {
  // 0.23.0: recordings with female and male voices – only if every line of the dialogue is recorded
  const keys = usePrerender() ? dialogueKeys(lines, prerender!.manifest.voices, (k) => prerender!.files.has(k), opts.cast) : null;
  if (keys) {
    stopSpeaking();
    const token = ++dialogToken;
    let ended = false;
    const stop = playFiles(keys, opts.rate ?? getRate(), {
      onLine: (i) => {
        if (token === dialogToken) opts.onLine?.(i);
      },
      onEnd: () => {
        if (ended) return;
        ended = true;
        opts.onEnd?.();
      },
    });
    return stop;
  }
  const voices = dialogueVoices();
  if (!voices.length || !lines.length) return () => undefined;
  const assigned = assignVoices([...new Set(opts.cast ?? lines.map((l) => l.speaker))], voices);
  const rate = opts.rate ?? getRate();
  let stopped = false;
  let ended = false;
  const end = (): void => {
    if (ended) return;
    ended = true;
    opts.onEnd?.();
  };
  stopSpeaking();
  // 0.15.6: a stop from outside (e.g. the pause button of the listening exercise) ends the whole dialogue
  const token = ++dialogToken;
  const active = (): boolean => !stopped && token === dialogToken;
  const playAt = (i: number): void => {
    if (!active()) return end();
    const line = lines[i];
    if (!line) return end();
    const a = assigned.get(line.speaker)!;
    const v = voices[a.voice]!;
    const next = (): void => {
      if (active()) playAt(i + 1);
      else end();
    };
    opts.onLine?.(i);
    if (v.kind === 'server') {
      playServer([{ text: line.text, voice: v.index }], rate, { onEnd: next });
      return;
    }
    const u = new SpeechSynthesisUtterance(line.text.replace(/\*\*/g, ''));
    u.voice = v.voice;
    u.lang = v.voice.lang;
    u.rate = rate;
    u.pitch = voicePitch(a.gender, v.gender, a.shared);
    u.onend = next;
    u.onerror = next;
    window.speechSynthesis.speak(u);
  };
  playAt(0);
  return () => {
    stopped = true;
    stopSpeaking();
    end();
  };
}
