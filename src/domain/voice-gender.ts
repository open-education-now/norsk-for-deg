/**
 * Distribute voices in dialogues by gender (feedback 2026-12-07: „only one voice, the male counterpart is missing“).
 * Speakers are recognised by the (Norwegian) first names in the content, voices by their known names
 * (iPhone: Nora/Henrik, Edge: Pernille/Iselin/Finn, Windows: Jon, Piper: male).
 */
import { course } from '../course/current.ts';

export type Gender = 'f' | 'm';

const FEMALE_NAMES = new Set(
  'kari ingrid sigrid astrid silje marit solveig nora emma ida sofie anne hanne liv ragnhild ane mari kristin berit hilde ingeborg tone lene camilla maja thea ella frida tuva eva lise aisha sara sofia nina heidi randi kjersti mette elin linn amalie julie vilde karin tove anna julia lena hannah mia lea laura sarah katharina sabine petra monika claudia susanne birgit andrea ursula renate helga gisela christina stefanie nicole melanie sandra franziska johanna clara klara greta frieda charlotte marie luise paula leonie lina amira fatma elif olga natalia maria eva jana nele antonia theresa lotte erna gerda ulrike frauke aylin samira hülya renate greta lucía jasmin theresa amira irmgard nadia elif katrin hanna ellen rieger'.split(' '),
);
const MALE_NAMES = new Set(
  'ola lars bjørn knut magnus håkon per erik jonas emil henrik ole arne nils jon tor sindre anders martin kristian even petter amir marco ahmed jan geir trond odd rune stian thomas espen morten kjetil fredrik sander paul lukas leon finn felix jakob max moritz tim tom niklas david simon florian sebastian michael stefan andreas markus matthias christian peter klaus wolfgang jürgen dieter hans heinz uwe frank ralf bernd günter günther karl kurt otto fritz emil anton theo mehmet ali yusuf karim pedro igor ivan luca marek ben daniel philipp tobias jens kai malik bilal kofi tariq moritz anton bernd john samuel emil marek rafael holger jörg hamdan'.split(' '),
);

/** German roles and forms of address („Frau Berger“, „Kellnerin“, „Verkäufer“); a text without a person (announcement) stays open. */
const FEMALE_ROLE = /^(frau|ansage|computerstimme|ärztin|kollegin|chefin|nachbarin|touristin)$|^(?!(?:kevin|martin|edwin|erwin|collin)$).{2,}(?:erin|orin|ärztin|ärtnerin|chefin|kollegin|sprecherin|autorin|nachbarin)$/;
const MALE_ROLE = /^(herr|praxis|reporter|interviewer|moderator|zuhörer|verkäufer|kellner|vermieter|werkstatt|sprecher|nachbar|kollege|chef|arzt)$/;

/** Gender of a speaker from the first name; roles like „Lege“ or „Kunde“ stay open. */
export function speakerGender(speaker: string): Gender | null {
  const first = speaker.trim().split(/\s+/)[0]?.toLocaleLowerCase('nb-NO') ?? '';
  if (FEMALE_NAMES.has(first)) return 'f';
  if (MALE_NAMES.has(first)) return 'm';
  if (course().id === 'de') {
    if (FEMALE_ROLE.test(first)) return 'f';
    if (MALE_ROLE.test(first)) return 'm';
  }
  return null;
}

const FEMALE_VOICES = /\b(nora|pernille|iselin|hulda|liv|ingrid|kari|female|kvinne|woman|frau)\b/i;
const MALE_VOICES = /\b(henrik|finn|jon|magnus|male|mann|man|talesyntese|vox)\b/i;

/** Gender of a voice from its name (unknown → null). */
export function voiceGender(name: string): Gender | null {
  if (FEMALE_VOICES.test(name)) return 'f';
  if (MALE_VOICES.test(name)) return 'm';
  return null;
}

/**
 * Assigns a voice to every speaker: matching gender first, each voice only once if possible.
 * Unknown roles alternately get the other gender than the person before.
 * Returned per speaker: index of the voice, how often it was already assigned (then change pitch) and the gender.
 */
export function assignVoices(speakers: string[], voices: { gender: Gender | null; /** 0 = preferred source (e.g. chosen device voices), 1 = supplement */ tier?: number }[]): Map<string, { voice: number; shared: number; gender: Gender }> {
  const out = new Map<string, { voice: number; shared: number; gender: Gender }>();
  const uses = voices.map(() => 0);
  // 0.22.0: „shared“ counts earlier speakers of the same gender on this voice – a woman after a man on „Nora“
  // keeps the natural pitch (the man already sounds lower)
  const sameGenderUses = voices.map(() => ({ f: 0, m: 0 }));
  const people = [...new Set(speakers)];
  let last: Gender | null = null;
  for (const sp of speakers) {
    if (out.has(sp)) continue;
    // 1.2.1: two people, only one of them known → the role gets the other gender, whoever speaks first
    const other = people.length === 2 ? speakerGender(people.find((p) => p !== sp)!) : null;
    const wanted: Gender = speakerGender(sp) ?? (other ? (other === 'f' ? 'm' : 'f') : last === 'f' ? 'm' : last === 'm' ? 'f' : 'f');
    // 0.15.7: every name gets „its“ voice (computed from the name) – Kari always sounds the same, Silje different.
    // Precedence: matching gender, still free in the dialogue; among several candidates the name decides.
    const order = voices
      .map((v, i) => ({ i, score: (v.gender === wanted ? 0 : v.gender === null ? 1 : 2) + uses[i]! * 3 }))
      .sort((a, b) => a.score - b.score || a.i - b.i);
    const top = order.filter((o) => o.score === order[0]?.score);
    const minTier = Math.min(...top.map((o) => voices[o.i]!.tier ?? 0));
    const best = top.filter((o) => (voices[o.i]!.tier ?? 0) === minTier);
    const pick = best.length ? best[nameHash(sp) % best.length]!.i : 0;
    out.set(sp, { voice: pick, shared: sameGenderUses[pick]![wanted], gender: wanted });
    uses[pick]!++;
    sameGenderUses[pick]![wanted]++;
    last = wanted;
  }
  return out;
}

/**
 * The „person“ behind a voice (0.22.0): „Nora“, „Nora (Erweitert)“ and „Nora (Premium)“ are the same speaker in
 * different quality. In dialogues only the best of them is used – otherwise two roles could get „Nora“ and
 * „Nora (Erweitert)“ and sound like one person.
 */
export function voiceFamily(name: string): string {
  return name
    .replace(/\(.*?\)/g, ' ')
    .replace(/\b(enhanced|premium|compact|erweitert|verbessert|forbedret|kompakt)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('nb-NO');
}

/** Stable number from a name (same name → same voice, on every device). */
export function nameHash(name: string): number {
  let h = 2166136261;
  for (const ch of name.trim().toLocaleLowerCase('nb-NO')) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619) >>> 0;
  return h;
}

/**
 * Pitch when a voice does not fit or is shared: men with a female voice lower, women with a male voice higher,
 * further people on the same voice alternately higher/lower. Some online voices (e.g. Edge) ignore this.
 */
export function voicePitch(speaker: Gender, voice: Gender | null, shared: number): number {
  // 0.22.0: a second person of the same gender on a voice of the other gender is shifted further
  if (voice && voice !== speaker) return speaker === 'm' ? (shared ? 0.55 : 0.7) : shared ? 1.5 : 1.35;
  return shared ? ([1.25, 0.8, 1.45][(shared - 1) % 3] ?? 1) : 1;
}
