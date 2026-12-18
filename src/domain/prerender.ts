/**
 * Pre-rendered audio for the phone app (0.23.0): Norwegian texts are voiced once with Piper on the PC
 * (scripts/vertonen.ts) and shipped as MP3 files. Safari on the iPhone only gives web apps the built-in „Nora“ –
 * with the recordings dialogues get real female and male voices, offline on every device.
 * Pure functions, shared by the script and the client (same keys, same voice assignment).
 */
import { assignVoices, voiceGender, type Gender } from './voice-gender.ts';

/** Voice used for single texts (words, example sentences, texts without speakers). */
export const DEFAULT_PRERENDER_VOICE = 0;

/** A Piper voice of the recordings (order = order of the manifest). */
export interface PrerenderVoice {
  id: string;
  label: string;
}

/** Manifest `audio/index.json` of the phone app. */
export interface PrerenderManifest {
  version: 1;
  voices: PrerenderVoice[];
  /** keys of all existing files (`audio/<key>.mp3`) */
  files: string[];
  /** recordings made again under the same key (1.2.0): key → revision; devices then replace their stored file */
  revisions?: Record<string, string>;
  /** total size of the files in bytes (for „offline speichern“) */
  bytes?: number;
  /** origin and licences of the voices (shown in the settings, 0.24.0) */
  credits?: string;
}

/** Text as it is spoken: without markup, whitespace collapsed (like the server, server/tts.ts). */
export function spokenText(text: string): string {
  return text.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
}

function fnv(s: string, seed: number): string {
  let h = seed >>> 0;
  for (const ch of s) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619) >>> 0;
  return h.toString(16).padStart(8, '0');
}

/** File key of a text in a voice (64 bit from two FNV-1a hashes – collisions are practically impossible here). */
export function audioKey(voiceId: string, text: string): string {
  const s = `${voiceId}|${spokenText(text)}`;
  return fnv(s, 2166136261) + fnv(s, 0x9e3779b9);
}

/** File name of a recording as it is requested – a new recording of the same text has a revision, so no stored old file is played. */
export function audioFile(key: string, revisions?: Record<string, string>): string {
  const r = revisions?.[key];
  return r ? `${key}.mp3?r=${r}` : `${key}.mp3`;
}

/** Gender of a recording voice from its label („Frau 1 (Nvcc)“ / „Mann 2 (Nvcc)“), unknown counts as male like on the server. */
export function prerenderGender(v: PrerenderVoice): Gender {
  return voiceGender(v.label) ?? 'm';
}

/** Voice index per speaker of a dialogue – the same distribution as with Piper on the PC (domain/voice-gender.ts). */
export function prerenderAssignment(speakers: string[], voices: PrerenderVoice[]): Map<string, number> {
  const assigned = assignVoices([...new Set(speakers)], voices.map((v) => ({ gender: prerenderGender(v), tier: 0 })));
  return new Map([...assigned].map(([sp, a]) => [sp, a.voice]));
}

/** Keys of the lines of a dialogue; cast = all speakers if only a part of it is played (null if a line is not voiced – then the device voice reads the whole dialogue). */
export function dialogueKeys(lines: { text: string; speaker: string }[], voices: PrerenderVoice[], has: (key: string) => boolean, cast: string[] = lines.map((l) => l.speaker)): string[] | null {
  if (!voices.length) return null;
  const assignment = prerenderAssignment(cast, voices);
  const keys: string[] = [];
  for (const l of lines) {
    const v = voices[assignment.get(l.speaker) ?? DEFAULT_PRERENDER_VOICE];
    if (!v) return null;
    const key = audioKey(v.id, l.text);
    if (!has(key)) return null;
    keys.push(key);
  }
  return keys;
}
