/**
 * Checks a text written without AI (1.6.0, request „Prüfliste, die Verbstellung, Länge und geforderte Wörter erkennt“).
 * Few rules with a high hit rate instead of a grammar check: whatever is reported should really be worth a look. Nothing found
 * does not mean that everything is right – the interface says so. Pure, the same for both courses and all versions.
 */
export type WritingHint =
  /** the verb must stand before the subject after a time or adverb at the beginning */
  | { kind: 'second'; found: string; better: string | null }
  /** German: verb at the end of the subordinate clause; Norwegian: „ikke“ before the verb */
  | { kind: 'clause'; found: string; better: string }
  | { kind: 'noun'; found: string; better: string }
  | { kind: 'start'; found: string }
  | { kind: 'long'; found: string; words: number };

export interface WritingCheck {
  words: number;
  /** length of the model text; null without a model */
  target: number | null;
  longEnough: boolean;
  /** per checklist item: true/false = recognised or not, null = the learner decides */
  items: { ok: boolean | null; found: string | null }[];
  hints: WritingHint[];
}

export type WritingLang = 'no' | 'de';

const L = '[\\p{L}\\p{N}]';
const whole = (inner: string): RegExp => new RegExp(`(?<!${L})(?:${inner})(?!${L})`, 'iu');

export const countWords = (s: string): number => s.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;

/** „heter|bor & fra“ → first word found per group; null if a group is missing. */
export function findNeed(text: string, need: string): string | null {
  const found: string[] = [];
  for (const group of need.split('&')) {
    const inner = group
      .split('|')
      .map((w) => w.trim())
      .filter(Boolean)
      .map((w) => w.replace(/[.+?^${}()[\]\\]/g, '\\$&').replace(/#/g, '\\d+').replace(/\*/g, '\\p{L}*').replace(/ /g, '\\s+'))
      .join('|');
    const m = whole(inner).exec(text);
    if (!m) return null;
    found.push(m[0]);
  }
  return found.join(', ');
}

/** Lines „id ; need ; need“ → need per checklist item. */
export function parseNeeds(text: string): Map<string, (string | null)[]> {
  return new Map(
    text
      .trim()
      .split('\n')
      .map((line) => {
        const [id, ...needs] = line.split(' ; ').map((x) => x.trim());
        return [id as string, needs.map((n) => (n === '-' ? null : n))] as const;
      }),
  );
}

/** Beginnings after which a declarative sentence goes on with the verb – never with „jeg“ or „ich“. */
const FRONT: Record<WritingLang, string> = {
  no:
    'i (?:dag|går|morgen|kveld|natt|helgen|helga|sommer|vinter|høst|vår|fjor|år|ferien)|nå|etterpå|deretter|derfor|dessverre|dessuten|likevel|vanligvis|ofte|noen ganger|av og til|' +
    'på (?:mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag)(?:er)?|på (?:fritiden|jobben|skolen|kvelden|ettermiddagen)|om (?:morgenen|kvelden|natten|natta|dagen|sommeren|vinteren|høsten|våren|ettermiddagen)|' +
    '(?:klokka|klokken|kl\\.?) [\\p{L}\\d.:]+|etter (?:jobb|jobben|skolen|frokost|lunsj|middag)|hver (?:dag|morgen|kveld|uke|helg)|først|til slutt',
  de:
    'heute|gestern|morgen|jetzt|dann|danach|zuerst|später|leider|deshalb|deswegen|trotzdem|außerdem|manchmal|oft|normalerweise|natürlich|abends|morgens|' +
    '(?:am|im) \\p{Lu}\\p{L}+|um [\\p{L}\\d.:]+(?: Uhr)?|nach (?:der|dem) \\p{Lu}\\p{L}+|in (?:meiner|der) \\p{Lu}\\p{L}+|jeden (?:Tag|Morgen|Abend)|(?:letztes|nächstes|dieses) \\p{Lu}\\p{L}+|(?:letzte|nächste|diese) Woche|zum Schluss',
};
const SUBJECT: Record<WritingLang, string> = { no: 'jeg|du|han|hun|vi|dere|man', de: 'ich|du|er|wir|man' };
/** words that stand between subject and verb, not the verb itself */
const NO_VERB = new Set('ikke aldri alltid også bare ofte nesten kanskje egentlig heller fortsatt dessverre og eller nicht nie immer auch nur oft und oder'.split(' '));

/** German forms that must not follow the subject directly in a subordinate clause (common verbs only, clearly finite). */
const FINITE_ONE =
  'bin bist ist habe hast hat kann kannst muss musst will willst soll sollst darf darfst mag magst möchte möchtest war warst hatte hattest konnte musste wollte sollte durfte wird wirst werde wurde ' +
  'gehe gehst geht komme kommst kommt arbeite arbeitest arbeitet lerne lernst lernt wohne wohnst wohnt mache machst macht spreche sprichst spricht brauche brauchst braucht fahre fährst fährt kaufe kauft lebe lebt finde findet';
const FINITE_MORE = 'sind seid haben habt können könnt müssen müsst wollen wollt sollen dürfen waren hatten';
/** Nouns of everyday texts whose small spelling is no other word (not „essen“, „morgen“, „arbeit(en)“). */
const NOUNS =
  'arbeit wohnung haus zimmer küche bahnhof stadt straße freund freundin freunde familie mutter vater bruder schwester eltern kinder kind sohn tochter frau mann urlaub wochenende montag dienstag mittwoch donnerstag freitag samstag sonntag ' +
  'uhr tag woche monat jahr jahre zeit termin problem heizung auto bus zug schule kurs sprache deutschland norwegen frühstück abendessen mittagessen kaffee tee wasser brot kuchen geburtstag buch bücher film musik sport garten arzt ärztin krankenhaus fieber ' +
  'firma chef chefin kollege kollegin kollegen büro anzeige antwort brief entschuldigung hilfe geld rechnung telefon nummer adresse vermieter paket gerät foto fotos bescheinigung unterlagen frist antrag meinung vorteil nachteil verspätung minuten stunde stunden';

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** Sentences – numbers („3. mai“) and abbreviations („dr. Berg“, „z. B.“) do not end one. */
export function sentencesOf(text: string): string[] {
  const out: string[] = [];
  for (const line of text.split(/\n+/)) {
    let from = 0;
    for (const m of line.matchAll(/[.!?]+["“”»)]*\s+/g)) {
      const before = line.slice(from, m.index);
      const last = /(\S+)$/.exec(before)?.[1] ?? '';
      if (m[0].startsWith('.') && !m[0].startsWith('..') && (/^\(?\d+$/.test(last) || /^\(?(?:dr|nr|kl|ca|bl|etc|usw|bzw|ggf|str|st|mvh|\p{L}|\p{L}\.\p{L}|f\.eks)$/iu.test(last))) continue;
      out.push(line.slice(from, m.index + m[0].length).trim());
      from = m.index + m[0].length;
    }
    if (line.slice(from).trim()) out.push(line.slice(from).trim());
  }
  return out;
}

export function checkWriting(text: string, lang: WritingLang, model: { model: string; checklist: string[]; needs?: (string | null)[] | undefined } | null): WritingCheck {
  const words = countWords(text);
  const target = model ? countWords(model.model) : null;
  const hints: WritingHint[] = [];
  const front = new RegExp(`^(${FRONT[lang]}),?\\s+(${SUBJECT[lang]})\\s+([\\p{L}]+)`, 'iu');
  const finite = [
    [new RegExp(`(?<!\\p{L})(weil|dass|wenn|ob|obwohl|damit|bevor|nachdem)\\s+(ich|du|er|sie|es|man)\\s+(${FINITE_ONE.replace(/ /g, '|')})\\s+([^,.;:!?()]+)`, 'giu')],
    [new RegExp(`(?<!\\p{L})(weil|dass|wenn|ob|obwohl|damit|bevor|nachdem)\\s+(wir|ihr|sie)\\s+(${FINITE_MORE.replace(/ /g, '|')})\\s+([^,.;:!?()]+)`, 'giu')],
  ].flat();
  const nouns = new Set(NOUNS.split(' '));
  const sentences = sentencesOf(text);
  const reported = new Set<string>();

  for (const s of sentences) {
    const n = countWords(s);
    if (n > 35) hints.push({ kind: 'long', found: `${s.split(/\s+/).slice(0, 6).join(' ')} …`, words: n });
    if (/^\p{Ll}/u.test(s) && s !== sentences[0]) hints.push({ kind: 'start', found: s.split(/\s+/).slice(0, 4).join(' ') });

    const f = front.exec(s);
    if (f && !/\?\s*$/.test(s)) {
      const verb = f[3]!;
      hints.push({ kind: 'second', found: f[0], better: NO_VERB.has(verb.toLowerCase()) ? null : `${cap(f[1]!)} ${verb.toLowerCase()} ${f[2]!.toLowerCase()} …` });
    }
    if (lang === 'no')
      for (const m of s.matchAll(/(?<!\p{L})(fordi|hvis|når|at|selv om|mens|ettersom|siden)\s+(jeg|du|han|hun|vi|dere|de|man|det|den)\s+(\p{L}+)\s+(ikke|aldri)(?!\p{L})/giu))
        if (!NO_VERB.has(m[3]!.toLowerCase())) hints.push({ kind: 'clause', found: m[0], better: `${m[1]} ${m[2]} ${m[4]} ${m[3]}` });
    if (lang === 'de') {
      for (const re of finite)
        for (const m of s.matchAll(re)) {
          const rest = m[4]!.split(/\s+(?:und|oder|aber|sondern|denn)\s+/)[0]!.trim();
          const w = rest.split(/\s+/);
          if (/^(?:und|oder|aber|sondern)$/i.test(w[0]!)) continue;
          // „weil er hat arbeiten müssen“ is right; „wenn du willst komme ich“ only lacks a comma
          if (/^(?:ha|wir|wer|wur)/i.test(m[3]!) && w.length >= 2 && w.slice(-2).every((x) => /en$/.test(x))) continue;
          if (new RegExp(`^(?:${FINITE_ONE.replace(/ /g, '|')})$`, 'i').test(w[0]!)) continue;
          hints.push({ kind: 'clause', found: `${m[1]} ${m[2]} ${m[3]} ${rest}`, better: `${m[1]} ${m[2]} ${rest} ${m[3]}` });
        }
      for (const m of s.matchAll(/(?<![\p{L}@./-])\p{Ll}[\p{L}]+(?![\p{L}@/-])/gu)) {
        if (!nouns.has(m[0]) || reported.has(m[0])) continue;
        reported.add(m[0]);
        hints.push({ kind: 'noun', found: m[0], better: cap(m[0]) });
      }
    }
  }
  const items = (model?.checklist ?? []).map((_, i) => {
    const need = model?.needs?.[i] ?? null;
    const found = need ? findNeed(text, need) : null;
    return { ok: need ? found !== null : null, found };
  });
  return { words, target, longEnough: target === null || words >= Math.round(target * 0.6), items, hints };
}
