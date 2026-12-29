/**
 * Number words, times and abbreviations of the languages that answers are given in (1.5.0). Phone keyboards write „50 kr“ when
 * somebody says „femti kroner“; `domain/written-forms.ts` uses these tables to recognise both as the same.
 */
export type NumberLang = 'no' | 'de' | 'en';

export interface Abbreviation {
  long: string[];
  short: string[];
  /** the short form is also a normal word or a single letter („min“, „m“) – it only counts directly after a number */
  unit?: boolean;
  /** may stand before the amount („kr 50“, „€50“) */
  money?: boolean;
}

export interface NumberWords {
  /** spelling used in the tables (German: ae/oe/ue/ss) */
  fold(s: string): string;
  /** 0 and 2–9 */
  units: Record<string, number>;
  /** „one“ as a number (always the same as 1) */
  one: string[];
  /** „one“ that is also an article – only the same as 1 before a unit („en time“, „ein Euro“) */
  article: string[];
  teens: Record<string, number>;
  tens: Record<string, number>;
  hundred: string[];
  thousand: string[];
  and: string[];
  /** order inside a word: „fünfundzwanzig“ (unit first), „tjuefem“ (ten first), „twenty five“ (also as two words) */
  compound: 'unit-first' | 'ten-first' | 'ten-first-spaced';
  /** German numbers are one word; in Norwegian and English „to hundre og fem“ */
  severalWords: boolean;
  /** cardinal number of an ordinal word („syttende“ → „sytten“), or null */
  ordinal(word: string): string | null;
  comma: string[];
  /** words after a number that add a half („og en halv“) */
  andHalf: string[];
  /** whole words with a half */
  halves: Record<string, string>;
  time: { half: string[]; /** „halv fire“ = 3:30 (true) or „half past three“ (false) */ halfBefore: boolean; quarter: string[]; past: string[]; to: string[]; hour: string[] };
  abbreviations: Abbreviation[];
}

const same = (s: string): string => s;

const NO_ORDINALS: Record<string, string> = {
  første: 'en', andre: 'to', annen: 'to', tredje: 'tre', fjerde: 'fire', femte: 'fem', sjette: 'seks', sjuende: 'sju', syvende: 'sju', åttende: 'åtte', niende: 'ni', tiende: 'ti',
  ellevte: 'elleve', tolvte: 'tolv', trettende: 'tretten', fjortende: 'fjorten', femtende: 'femten', sekstende: 'seksten', syttende: 'sytten', attende: 'atten', nittende: 'nitten',
};

const NORWEGIAN: NumberWords = {
  fold: same,
  units: { null: 0, to: 2, tre: 3, fire: 4, fem: 5, seks: 6, sju: 7, syv: 7, åtte: 8, ni: 9 },
  one: ['ett', 'én', 'éi', 'étt'],
  article: ['en', 'ei', 'et'],
  teens: { ti: 10, elleve: 11, tolv: 12, tretten: 13, fjorten: 14, femten: 15, seksten: 16, sytten: 17, atten: 18, nitten: 19 },
  tens: { tjue: 20, tyve: 20, tretti: 30, tredve: 30, førti: 40, femti: 50, seksti: 60, sytti: 70, åtti: 80, nitti: 90 },
  hundred: ['hundre'],
  thousand: ['tusen'],
  and: ['og'],
  compound: 'ten-first',
  severalWords: true,
  ordinal: (w) => {
    if (NO_ORDINALS[w]) return NO_ORDINALS[w];
    // „tjuende“, „trettiende“ – and „tjueførste“, „trettifemte“
    const ten = /^(tjue|tretti|førti|femti|seksti|sytti|åtti|nitti)(e?nde|.+)$/.exec(w);
    if (!ten) return null;
    if (/^e?nde$/.test(ten[2]!)) return ten[1]!;
    const unit = NO_ORDINALS[ten[2]!];
    return unit ? ten[1]! + unit : null;
  },
  comma: ['komma'],
  andHalf: ['og en halv', 'og et halvt', 'og ei halv'],
  halves: { halvannen: '1,5', halvannet: '1,5' },
  time: { half: ['halv'], halfBefore: true, quarter: ['kvart'], past: ['over'], to: ['på'], hour: [] },
  abbreviations: [
    { long: ['kroner', 'krone'], short: ['kr', 'nok'], money: true },
    { long: ['euro'], short: ['€', 'eur'], money: true },
    { long: ['dollar'], short: ['$', 'usd'], money: true },
    { long: ['klokka', 'klokken'], short: ['kl'] },
    { long: ['prosent'], short: ['%', 'pst'] },
    { long: ['grader', 'grad'], short: ['°'] },
    { long: ['for eksempel'], short: ['f eks', 'feks'] },
    { long: ['blant annet'], short: ['bl a'] },
    { long: ['og så videre'], short: ['osv'] },
    { long: ['det vil si'], short: ['dvs'] },
    { long: ['cirka', 'sirka'], short: ['ca'] },
    { long: ['nummer'], short: ['nr'] },
    { long: ['telefon'], short: ['tlf'] },
    { long: ['doktor'], short: ['dr'] },
    { long: ['millioner', 'million'], short: ['mill'] },
    { long: ['milliarder', 'milliard'], short: ['mrd'] },
    { long: ['kilometer i timen'], short: ['km/t', 'km/h'] },
    { long: ['kilometer'], short: ['km'] },
    { long: ['meter'], short: ['m'], unit: true },
    { long: ['centimeter'], short: ['cm'] },
    { long: ['kilo', 'kilogram'], short: ['kg'] },
    { long: ['gram'], short: ['g'], unit: true },
    { long: ['liter'], short: ['l'], unit: true },
    { long: ['desiliter'], short: ['dl'] },
    { long: ['timer', 'time'], short: ['t', 'h'], unit: true },
    { long: ['minutter', 'minutt'], short: ['min'], unit: true },
    { long: ['sekunder', 'sekund'], short: ['sek', 's'], unit: true },
    { long: ['og'], short: ['&'] },
    { long: ['pluss'], short: ['+'] },
  ],
};

const DE_ORDINALS: Record<string, string> = { erst: 'ein', dritt: 'drei', sechst: 'sechs', siebt: 'sieben', acht: 'acht' };

const GERMAN: NumberWords = {
  fold: (s) => s.replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue'),
  units: { null: 0, zwei: 2, zwo: 2, drei: 3, vier: 4, fuenf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9 },
  one: ['eins'],
  article: ['ein', 'eine', 'einen', 'einem', 'einer'],
  teens: { zehn: 10, elf: 11, zwoelf: 12, dreizehn: 13, vierzehn: 14, fuenfzehn: 15, sechzehn: 16, siebzehn: 17, achtzehn: 18, neunzehn: 19 },
  tens: { zwanzig: 20, dreissig: 30, vierzig: 40, fuenfzig: 50, sechzig: 60, siebzig: 70, achtzig: 80, neunzig: 90 },
  hundred: ['hundert'],
  thousand: ['tausend'],
  and: ['und'],
  compound: 'unit-first',
  severalWords: false,
  ordinal: (w) => {
    const m = /^(.+t)e[nrsm]?$/.exec(w);
    if (!m) return null;
    const stem = m[1]!;
    const irregular = /^(.*?)(erst|dritt|sechst|siebt|acht)$/.exec(stem);
    if (irregular) return irregular[1]! + DE_ORDINALS[irregular[2]!]!;
    return stem.endsWith('st') ? stem.slice(0, -2) : stem.slice(0, -1);
  },
  comma: ['komma'],
  andHalf: [],
  halves: { anderthalb: '1,5', eineinhalb: '1,5', zweieinhalb: '2,5', dreieinhalb: '3,5', viereinhalb: '4,5', fuenfeinhalb: '5,5' },
  time: { half: ['halb'], halfBefore: true, quarter: ['viertel'], past: ['nach'], to: ['vor'], hour: ['uhr'] },
  abbreviations: [
    { long: ['euro'], short: ['€', 'eur'], money: true },
    { long: ['kronen', 'krone'], short: ['kr', 'nok'], money: true },
    { long: ['dollar'], short: ['$', 'usd'], money: true },
    { long: ['cent'], short: ['ct'] },
    { long: ['uhr'], short: ['h'], unit: true },
    { long: ['prozent'], short: ['%'] },
    { long: ['grad'], short: ['°'] },
    { long: ['zum beispiel'], short: ['z b', 'zb'] },
    { long: ['unter anderem'], short: ['u a'] },
    { long: ['und so weiter'], short: ['usw'] },
    { long: ['das heisst'], short: ['d h', 'dh'] },
    { long: ['beziehungsweise'], short: ['bzw'] },
    { long: ['circa', 'zirka'], short: ['ca'] },
    { long: ['nummer'], short: ['nr'] },
    { long: ['telefon'], short: ['tel'] },
    { long: ['strasse'], short: ['str'] },
    { long: ['doktor'], short: ['dr'] },
    { long: ['millionen', 'million'], short: ['mio'] },
    { long: ['milliarden', 'milliarde'], short: ['mrd'] },
    { long: ['kilometer pro stunde', 'stundenkilometer'], short: ['km/h'] },
    { long: ['kilometer', 'kilometern'], short: ['km'] },
    { long: ['meter', 'metern'], short: ['m'], unit: true },
    { long: ['zentimeter'], short: ['cm'] },
    { long: ['kilo', 'kilogramm'], short: ['kg'] },
    { long: ['gramm'], short: ['g'], unit: true },
    { long: ['liter'], short: ['l'], unit: true },
    { long: ['stunden', 'stunde'], short: ['std', 'h'], unit: true },
    { long: ['minuten', 'minute'], short: ['min'], unit: true },
    { long: ['sekunden', 'sekunde'], short: ['sek', 's'], unit: true },
    { long: ['und'], short: ['&'] },
    { long: ['plus'], short: ['+'] },
  ],
};

const EN_ORDINALS: Record<string, string> = { first: 'one', second: 'two', third: 'three', fifth: 'five', eighth: 'eight', ninth: 'nine', twelfth: 'twelve' };

const ENGLISH: NumberWords = {
  fold: same,
  units: { zero: 0, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 },
  one: ['one'],
  article: ['a', 'an'],
  teens: { ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 },
  tens: { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 },
  hundred: ['hundred'],
  thousand: ['thousand'],
  and: ['and'],
  compound: 'ten-first-spaced',
  severalWords: true,
  ordinal: (w) => {
    const m = /^((?:\w+-)?)(\w+)$/.exec(w);
    if (!m) return null;
    if (EN_ORDINALS[m[2]!]) return m[1]! + EN_ORDINALS[m[2]!]!;
    if (w.endsWith('tieth')) return `${w.slice(0, -4)}y`;
    return w.endsWith('th') ? w.slice(0, -2) : null;
  },
  comma: ['point'],
  andHalf: ['and a half'],
  halves: {},
  time: { half: ['half past'], halfBefore: false, quarter: ['quarter', 'a quarter'], past: ['past', 'after'], to: ['to'], hour: ["o'clock"] },
  abbreviations: [
    { long: ['kroner', 'crowns', 'krone'], short: ['kr', 'nok'], money: true },
    { long: ['euros', 'euro'], short: ['€', 'eur'], money: true },
    { long: ['dollars', 'dollar'], short: ['$', 'usd'], money: true },
    { long: ['pounds', 'pound'], short: ['£', 'gbp'], money: true },
    { long: ['per cent', 'percent'], short: ['%'] },
    { long: ['degrees', 'degree'], short: ['°'] },
    { long: ['for example'], short: ['e g', 'eg'] },
    { long: ['that is'], short: ['i e', 'ie'] },
    { long: ['and so on'], short: ['etc'] },
    { long: ['doctor'], short: ['dr'] },
    { long: ['kilometres per hour', 'kilometers per hour'], short: ['km/h', 'kph'] },
    { long: ['kilometres', 'kilometers', 'kilometre', 'kilometer'], short: ['km'] },
    { long: ['metres', 'meters', 'metre', 'meter'], short: ['m'], unit: true },
    { long: ['kilos', 'kilograms', 'kilo', 'kilogram'], short: ['kg'] },
    { long: ['grams', 'gram'], short: ['g'], unit: true },
    { long: ['litres', 'liters', 'litre', 'liter'], short: ['l'], unit: true },
    { long: ['hours', 'hour'], short: ['h', 'hrs', 'hr'], unit: true },
    { long: ['minutes', 'minute'], short: ['min', 'mins'], unit: true },
    { long: ['seconds', 'second'], short: ['sec', 's'], unit: true },
    { long: ['and'], short: ['&'] },
    { long: ['plus'], short: ['+'] },
  ],
};

export const NUMBER_WORDS: Record<NumberLang, NumberWords> = { no: NORWEGIAN, de: GERMAN, en: ENGLISH };
