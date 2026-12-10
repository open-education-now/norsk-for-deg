/**
 * Dialogues in reading texts (0.14.2): lines of the form „Name: text“ are recognised as dialogue lines so that the
 * interface can highlight the speakers. A text only counts as a dialogue if at least three such
 * lines from at least two people occur – so normal texts („Tipp: …“) are not restructured.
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
  if (speakers.length < 3 || new Set(speakers).size < 2) return null;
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
