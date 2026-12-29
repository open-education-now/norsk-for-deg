/**
 * Feminine nouns in Bokmål (feedback 2026-12-06: „ei/en words are corrected wrongly“).
 * In Bokmål feminine words may also be inflected as masculine:
 *   ei bok = en bok · boka = boken · boka mi = boken min
 * Both variants are correct, even if an exercise only lists one of them.
 * `feminineEquivalent` compares two normalised answers word by word and allows exactly these
 * differences – nothing else (no „et“, no other words, plural unchanged).
 */

/** Common feminine words (indefinite singular). Content with `gender: 'f'` must be listed here (test). */
const LEMMAS = [
  // family and people
  'jente', 'kvinne', 'dame', 'mor', 'søster', 'datter', 'kone', 'bestemor', 'oldemor', 'mormor', 'farmor', 'tante', 'kusine', 'niese', 'svigermor', 'svigerdatter', 'stemor', 'jentunge',
  // house and everyday life
  'grøft', 'fiskesuppe', 'reke', 'grav', 'linje', 'jul', 'påske', 'havn', 'bro', 'gulrot', 'stekepanne', 'strand', 'nettside',
  'bok', 'dør', 'hytte', 'uke', 'side', 'klokke', 'avis', 'seng', 'stue', 'trapp', 'hylle', 'lampe', 'pute', 'dyne', 'tavle', 'veske', 'lue', 'jakke', 'skjorte', 'bukse', 'truse', 'strømpe', 'flaske', 'kanne', 'panne', 'gryte', 'skje', 'kake', 'suppe', 'pære', 'plomme', 'melk', 'mus', 'ku', 'geit', 'høne',
  // place, nature, time
  'gate', 'bru', 'øy', 'elv', 'bygd', 'ferje', 'hånd', 'tå', 'natt', 'sol', 'jord', 'helg', 'tid', 'vik', 'li', 'myr', 'øks', 'pipe', 'stripe', 'eng', 'grind',
  // work, school
  'lekse', 'rute', 'liste', 'ordbok', 'lærebok', 'kladdebok', 'notatbok', 'kirke', 'mappe', 'plate', 'bøtte', 'kiste', 'vekt', 'eske', 'krone', 'husleie', 'pølse', 'tåke',
  'værmelding', 'fagforening', 'avdeling', 'utdanning', 'regning', 'ordning', 'melding', 'kunngjøring', 'bestilling',
  // 0.27.0: basic dictionary (content/lexicon-data.ts)
  'arbeidsuke', 'firedagersuke', 'barnevogn', 'bestevenninne', 'bokhylle', 'bønne', 'elgjakt', 'fjellbygd', 'nabobygd', 'fredagskake', 'lysløype', 'postkasse',
  // 1.12.0: words of the B2 and C1 grammar
  'sommernatt', 'kartlegging', 'økning', 'utvikling', 'programvare', 'gjennomføring',
];

/** irregular definite forms (stressed ending -e) */
const IRREGULAR: Record<string, [string, string]> = {
  skje: ['skjea', 'skjeen'],
  tå: ['tåa', 'tåen'],
  li: ['lia', 'lien'],
  bru: ['brua', 'bruen'],
  ku: ['kua', 'kuen'],
  øy: ['øya', 'øyen'],
};

const indefinite = new Set<string>();
/** definite form → both variants */
const definite = new Map<string, [string, string]>();

for (const lemma of LEMMAS) {
  indefinite.add(lemma);
  const forms = IRREGULAR[lemma] ?? (lemma.endsWith('e') ? [lemma.slice(0, -1) + 'a', lemma.slice(0, -1) + 'en'] : [lemma + 'a', lemma + 'en']);
  definite.set(forms[0], forms as [string, string]);
  definite.set(forms[1], forms as [string, string]);
}

export function isFeminine(lemma: string): boolean {
  return indefinite.has(lemma.toLocaleLowerCase('nb-NO'));
}

const ARTICLE = new Set(['ei', 'en']);
const POSSESSIVE: [string, string][] = [
  ['mi', 'min'],
  ['di', 'din'],
  ['si', 'sin'],
];

/** feminine word (indefinite) within the next two words – „ei stor jente“ */
function feminineAhead(words: string[], i: number): boolean {
  return [words[i + 1], words[i + 2]].some((w) => w !== undefined && indefinite.has(w));
}

function nearFeminine(words: string[], i: number): boolean {
  return [words[i - 1], words[i + 1], words[i + 2]].some((w) => w !== undefined && (indefinite.has(w) || definite.has(w)));
}

function sameDefinite(a: string, b: string): boolean {
  const pair = definite.get(a);
  return Boolean(pair && pair.includes(b));
}

/**
 * true if two (already normalised) answers only differ in allowed ei/en variants.
 */
export function feminineEquivalent(expected: string, given: string): boolean {
  if (expected === given) return true;
  const a = expected.split(' ');
  const b = given.split(' ');
  if (a.length !== b.length) return false;
  let changed = false;
  for (let i = 0; i < a.length; i++) {
    const x = a[i]!;
    const y = b[i]!;
    if (x === y) continue;
    const ok =
      (ARTICLE.has(x) && ARTICLE.has(y) && feminineAhead(a, i) && feminineAhead(b, i)) ||
      sameDefinite(x, y) ||
      (POSSESSIVE.some(([f, m]) => (x === f && y === m) || (x === m && y === f)) && nearFeminine(a, i) && nearFeminine(b, i));
    if (!ok) return false;
    changed = true;
  }
  return changed;
}
