/** Writes out numbers, times, dates and abbreviations so that the German voices read them correctly (scripts/vertonen.ts). */
const ONES = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const TENS = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

/** 0 … 999 999 999; `end` = the number stands alone („eins“) or before something („ein“). */
export function germanNumber(n: number, end = true): string {
  if (n === 1) return end ? 'eins' : 'ein';
  if (n < 20) return ONES[n]!;
  if (n < 100) return (n % 10 ? `${n % 10 === 1 ? 'ein' : ONES[n % 10]}und` : '') + TENS[Math.floor(n / 10)];
  if (n < 1000) return `${germanNumber(Math.floor(n / 100), false)}hundert${n % 100 ? germanNumber(n % 100, end) : ''}`;
  if (n < 1_000_000) return `${germanNumber(Math.floor(n / 1000), false)}tausend${n % 1000 ? germanNumber(n % 1000, end) : ''}`;
  const m = Math.floor(n / 1_000_000);
  return `${m === 1 ? 'eine Million' : `${germanNumber(m, false)} Millionen`}${n % 1_000_000 ? ` ${germanNumber(n % 1_000_000, end)}` : ''}`;
}
const year = (n: number): string => (n >= 1100 && n < 2000 ? `${germanNumber(Math.floor(n / 100), false)}hundert${n % 100 ? germanNumber(n % 100) : ''}` : germanNumber(n));
/** 3 → „dritte“ + ending n after prepositions and articles in dative/accusative. */
function ordinal(n: number, ending: string): string {
  const stem = n === 1 ? 'erst' : n === 3 ? 'dritt' : n === 7 ? 'siebt' : n === 8 ? 'acht' : n < 20 ? `${germanNumber(n)}t` : `${germanNumber(n)}st`;
  return stem + ending;
}

const ABBREVIATIONS: [RegExp, string][] = [
  [/\bz\. ?B\./g, 'zum Beispiel'], [/\bd\. ?h\./g, 'das heißt'], [/\bu\. ?a\./g, 'unter anderem'], [/\busw\./g, 'und so weiter'], [/\bbzw\./g, 'beziehungsweise'],
  [/\bca\./g, 'circa'], [/\bNr\./g, 'Nummer'], [/\bDr\./g, 'Doktor'], [/\bStr\./g, 'Straße'], [/\bLkw\b/g, 'L K W'], [/\bWLAN\b/g, 'W-LAN'], [/\bICE\b/g, 'I C E'], [/\bDDR\b/g, 'D D R'], [/\bPIN\b/g, 'Pin'], [/\bSMS\b/g, 'S M S'],
  [/\bqm\b|m²/g, 'Quadratmeter'], [/(\d)\s?km\b/g, '$1 Kilometer'], [/(\d)\s?kg\b/g, '$1 Kilo'], [/(\d)\s?g\b/g, '$1 Gramm'], [/(\d)\s?ml\b/g, '$1 Milliliter'], [/(\d)\s?cm\b/g, '$1 Zentimeter'], [/(\d)\s?m\b/g, '$1 Meter'],
];

/** Nouns that follow an ordinal number: „der 40. Geburtstag“, „2. Stock“. */
const COUNTED = /^(Jahrhundert|Jahrestag|Geburtstag|Stock|Etage|Klasse|Platz|Tag|Woche|Monat|Mal|Weltkrieg|Advent|Weihnachts|Kapitel|Teil|Lektion|Person|Bezirk|Auflage|Bundes)/;

export function germanSpeech(text: string): string {
  let s = text.replace(/\*\*/g, '').replace(/[„“”«»]/g, '').replace(/\s+/g, ' ');
  for (const [re, to] of ABBREVIATIONS) s = s.replace(re, to);
  // emergency numbers, levels (C1), numbered points („1. Umzug“), phone numbers digit by digit
  s = s.replace(/(?<!(?:Seite|Raum|Zimmer|Hausnummer) )\b(112|110|116117)\b/g, (m) => [...m].map((c) => ONES[Number(c)]).join(' ')).replace(/\b([ABC])([0-2])\b/g, (_m, l: string, d: string) => `${l} ${ONES[Number(d)]}`).replace(/(\p{Ll})(\d{4})\b/gu, '$1 $2');
  s = s.replace(/(^|[.:!?] )([1-9])\. (?=\p{Lu})/gu, (m, b: string, d: string, at: number) => (MONTHS.some((x) => s.startsWith(x, at + m.length)) ? m : `${b}${['', 'Erstens', 'Zweitens', 'Drittens', 'Viertens', 'Fünftens'][Number(d)] ?? germanNumber(Number(d))}: `));
  s = s.replace(/\b0\d{2,5}(?:[ /-]\d{2,})+\b/g, (m) => [...m].map((c) => (/\d/.test(c) ? ONES[Number(c)] : ',')).join(' ').replace(/ ,/g, ','));
  // times: 9:40 Uhr, 18.30 Uhr
  s = s.replace(/\b(\d{1,2})[:.](\d{2})(?: Uhr)?(?=\b|$)/g, (m, h: string, min: string) => (Number(h) < 25 && Number(min) < 60 && (m.includes(':') || m.includes('Uhr')) ? `${germanNumber(Number(h), false)} Uhr${Number(min) ? ` ${germanNumber(Number(min))}` : ''}` : m));
  s = s.replace(/\b(\d{1,2}) Uhr/g, (_m, h: string) => `${germanNumber(Number(h), false)} Uhr`);
  // dates: „am 3. Mai“, „der 17. Mai“, „12.5.“
  s = s.replace(/\b(\d{1,2})\.(\d{1,2})\.(\d{4})?/g, (m, d: string, mo: string, y: string | undefined) => (MONTHS[Number(mo) - 1] ? `${d}. ${MONTHS[Number(mo) - 1]}${y ? ` ${y}` : ''}` : m));
  s = s.replace(/\b(?:(\p{L}+) )?(\d{1,2})\.(?= (\p{L}+))/gu, (m, before: string | undefined, d: string, next: string) => {
    const n = Number(d);
    if (n < 1 || n > 99) return m;
    // „Ich glaube, 50. Aber …“: the full stop ends the sentence – an ordinal only before a small letter or a noun that is counted
    if (/^\p{Lu}/u.test(next) && !MONTHS.includes(next) && !COUNTED.test(next)) return m;
    const weak = before ? /^(am|vom|zum|beim|dem|den|im|bis|seit|ab|des|meinen|deinen|seinen)$/i.test(before) : false;
    return `${before ? `${before} ` : ''}${ordinal(n, before && /^(der|die|das|ins|diese[rs]?)$/i.test(before) ? 'e' : weak ? 'en' : 'er')}`;
  });
  // thousands and decimals
  s = s.replace(/\b\d{1,3}(?:[. ]\d{3})+\b/g, (m) => m.replace(/[. ]/g, ''));
  s = s.replace(/\b(\d+),(\d+)(?: ?(€|Euro))?/g, (_m, a: string, b: string, eur: string | undefined) => (eur ? `${germanNumber(Number(a), false)} Euro ${germanNumber(Number(b.padEnd(2, '0').slice(0, 2)))}` : `${germanNumber(Number(a))} Komma ${[...b].map((c) => ONES[Number(c)]).join(' ')}`));
  s = s.replace(/(\d) ?€/g, '$1 Euro').replace(/(\d) ?%/g, '$1 Prozent').replace(/(\d) ?°C?/g, '$1 Grad').replace(/(\d)\s?[–-]\s?(\d)/g, '$1 bis $2');
  s = s.replace(/\b(?:(im Jahr|seit|bis|von|um|Jahr|Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember) )?(\d{4})\b/g, (_m, b: string | undefined, y: string) => `${b ? `${b} ` : ''}${year(Number(y))}`);
  s = s.replace(/\d+/g, (d, at: number) => (d.length > 9 ? d : germanNumber(Number(d), !/^ (Euro|Prozent|Grad|Uhr|\p{Lu})/u.test(s.slice(at + d.length)))));
  // three dots, slashes and dashes: a short pause
  return s.replace(/\s*(?:…|\.\.\.)\s*([.!?]?)$/g, '$1').replace(/\s*…\s*/g, ', ').replace(/\s+[–—/]\s+/g, ', ').replace(/ \/ /g, ', ').replace(/\s+,/g, ',').replace(/,\s*,/g, ',').replace(/\s+/g, ' ').trim();
}
