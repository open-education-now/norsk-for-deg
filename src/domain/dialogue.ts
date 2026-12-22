/**
 * Dialogues in reading texts (0.14.2): lines of the form „Name: text“ are recognised as dialogue lines so that the
 * interface can highlight the speakers. A text only counts as a dialogue if at least three such
 * lines from at least two people occur – so normal texts („Tipp: …“) are not restructured. Somebody must speak twice (1.6.0): the sections
 * of a report („Årsak: …“, „Tiltak: …“) come once each and are no people – they were read by five different voices.
 */
export type ReadingLine = { kind: 'speaker'; speaker: string; text: string } | { kind: 'text'; text: string } | { kind: 'break' };

/** „Knut: …“, „Håkon Weber: …“, „Magnus (lørdag): …“ – name with capital letters, no digits. */
const SPEAKER = /^([\p{Lu}][\p{L}-]*(?: [\p{Lu}][\p{L}-]*)?(?: \([^)\n]{1,40}\))?):\s+(\S.*)$/u;

export function parseDialogue(text: string): ReadingLine[] | null {
  const lines: ReadingLine[] = text.split(/\r?\n/).map((raw) => {
    const line = raw.trim();
    if (!line) return { kind: 'break' };
    const m = SPEAKER.exec(line);
    return m ? { kind: 'speaker', speaker: m[1]!, text: m[2]! } : { kind: 'text', text: line };
  });
  const speakers = lines.flatMap((l) => (l.kind === 'speaker' ? [l.speaker.replace(/ \(.*\)$/, '')] : []));
  const people = new Set(speakers).size;
  if (speakers.length < 3 || people < 2 || people === speakers.length) return null;
  return lines;
}

/** Text to read aloud without speaker names (otherwise the names would be read too). */
export function withoutSpeakers(text: string): string {
  const lines = parseDialogue(text);
  if (!lines) return text;
  return lines.map((l) => (l.kind === 'break' ? '' : l.text)).join('\n');
}

/** Order of the speakers – for alternating colours. */
export function speakerOrder(lines: ReadingLine[]): Map<string, number> {
  const order = new Map<string, number>();
  for (const l of lines) {
    if (l.kind !== 'speaker') continue;
    const name = l.speaker.replace(/ \(.*\)$/, '');
    if (!order.has(name)) order.set(name, order.size);
  }
  return order;
}

const EXCHANGE = /^([^–\n]{2,80}[?!]) – (\p{Lu}[^–\n]{0,80})$/u;

/** The learner in a guided dialogue. */
export const LEARNER = 'Du';

/** People of a guided dialogue, in the order in which they get their voices (other person first). */
export const guidedCast = (partner: string): string[] => [partner, LEARNER];

/**
 * Lines to read aloud for a text (0.23.0, before inline in components/Speech.tsx): a dialogue with speakers
 * („Kari: …“) as lines with speaker, narration lines without; null = no dialogue (read as one text).
 * Also used by scripts/vertonen.ts so that the recordings match exactly what the app reads.
 */
export function dialogueSpeech(text: string): { text: string; speaker: string }[] | null {
  // 1.2.1: question and answer in one example („Kommst du nicht mit? – Doch!“) are two people
  const pair = EXCHANGE.exec(text.trim());
  if (pair) return [{ text: pair[1]!, speaker: '1' }, { text: pair[2]!, speaker: '2' }];
  const lines = parseDialogue(text);
  const rows = text.split(/\r?\n/).map((r) => r.trim()).filter(Boolean);
  const spoken = lines
    ? lines.flatMap((l) => (l.kind === 'speaker' ? [{ text: l.text, speaker: l.speaker }] : l.kind === 'text' ? [{ text: l.text, speaker: '' }] : []))
    : rows.length > 1 && rows.every((r) => /^[\p{Lu}][\p{L}. ]{0,24}: \S/u.test(r))
      ? rows.map((r) => ({ speaker: r.slice(0, r.indexOf(':')), text: r.slice(r.indexOf(':') + 1).trim() }))
      : null;
  return spoken?.some((l) => l.speaker) ? spoken : null;
}

/** Lines of a reading text for „Dialog vorlesen“ (components/ReadingText.tsx). */
export function readingSpeech(lines: ReadingLine[]): { text: string; speaker: string }[] {
  return lines.flatMap((l) => (l.kind === 'speaker' ? [{ text: l.text, speaker: l.speaker }] : l.kind === 'text' ? [{ text: l.text, speaker: '' }] : []));
}
