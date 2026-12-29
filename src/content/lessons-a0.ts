/**
 * A0 lessons (start before A1): greetings, alphabet/sounds, numbers, first sentences, how are you.
 * Created editorially; a review by a Norwegian teacher is recommended.
 */
import { exercises, vocab } from './builders.ts';
import type { VocabItem } from './schema.ts';

// ───────────────────────── a0-01 Hei! ─────────────────────────
const v1 = vocab('a0-01', 'A0', 'Begrüßung & Höflichkeit');
export const vocabA0_01: VocabItem[] = [
  v1('hei', 'interj', null, 'hallo, hi', { ex: [['Hei! Jeg heter Silje.', 'Hallo! Ich heiße Silje.']] }),
  v1('hallo', 'interj', null, 'hallo', { note: 'Auch am Telefon üblich.' }),
  v1('god morgen', 'phrase', null, 'guten Morgen'),
  v1('god kveld', 'phrase', null, 'guten Abend'),
  v1('ha det', 'phrase', null, 'tschüss', { note: 'Gesprochen etwa „hadde“.' }),
  v1('ha det bra', 'phrase', null, "mach's gut"),
  v1('vi ses', 'phrase', null, 'wir sehen uns, bis bald'),
  v1('takk', 'interj', null, 'danke'),
  v1('tusen takk', 'phrase', null, 'vielen Dank (wörtlich: tausend Dank)'),
  v1('vær så god', 'phrase', null, 'bitte sehr (beim Geben/Anbieten)', { note: 'Kein „bitte“ beim Bitten – dafür z. B. „Kan jeg få …, takk?“' }),
  v1('unnskyld', 'interj', null, 'Entschuldigung'),
  v1('ja', 'interj', null, 'ja'),
  v1('nei', 'interj', null, 'nein'),
  v1('jeg heter', 'phrase', null, 'ich heiße', { ex: [['Jeg heter Astrid.', 'Ich heiße Astrid.']] }),
  v1('hva heter du', 'phrase', null, 'wie heißt du?'),
];

const e1 = exercises({ prefix: 'a0-01', level: 'A0', skillId: 'a0.greetings', objective: 'Begrüßen, verabschieden, sich bedanken', lessonId: 'a0-01' });

export const lessonA0_01 = {
  id: 'a0-01',
  level: 'A0',
  order: 1,
  title: 'Hei!',
  subtitle: 'Begrüßen, verabschieden und höflich sein',
  topic: 'Begrüßung',
  skillIds: ['a0.greetings'],
  objectives: ['Menschen zu jeder Tageszeit begrüßen', 'Sich verabschieden und bedanken', 'Den eigenen Namen nennen und nach dem Namen fragen'],
  prerequisiteIds: [],
  estimatedMinutes: 15,
  intro: [
    {
      heading: 'Willkommen beim Norwegischen',
      body: 'Norwegisch hat zwei offizielle Schriftsprachen: Bokmål und Nynorsk. **Du lernst Bokmål** – die Schriftsprache, die die große Mehrheit der Menschen in Norwegen verwendet. Gesprochen wird in Norwegen in vielen Dialekten; davon lässt du dich am Anfang nicht verunsichern.',
    },
    {
      heading: 'Begrüßen',
      body: '„Hei“ passt fast immer – bei Kolleginnen, im Laden, sogar bei der Chefin. **Norweger duzen sich praktisch immer, auch im Beruf.** Zur Tageszeit passend sagst du „God morgen“ (morgens) oder „God kveld“ (abends). „God dag“ gibt es auch, es klingt aber sehr förmlich.',
    },
    {
      heading: 'Verabschieden',
      body: '„Ha det!“ (gesprochen etwa „hadde“) ist das normale „Tschüss“. „Ha det bra!“ bedeutet „Mach’s gut!“. Wenn ihr euch bald wiederseht: „Vi ses!“',
    },
    {
      heading: 'Danke, bitte, Entschuldigung',
      body: '„Takk“ heißt danke, „Tusen takk“ vielen Dank. Ein Wort für „bitte“ beim Bitten gibt es nicht direkt – man hängt einfach „takk“ an: „En kaffe, takk.“ Wenn du etwas überreichst, sagst du „Vær så god“ (bitte sehr). „Unnskyld“ heißt Entschuldigung.',
    },
    {
      heading: 'Sich vorstellen',
      body: 'Mit „Jeg heter …“ nennst du deinen Namen. Fragen kannst du mit „Hva heter du?“ – wörtlich „Was heißt du?“.',
    },
  ],
  examples: [
    { no: 'Hei! Jeg heter Silje.', de: 'Hallo! Ich heiße Silje.' },
    { no: 'Hva heter du?', de: 'Wie heißt du?' },
    { no: 'God morgen!', de: 'Guten Morgen!' },
    { no: 'Tusen takk! – Vær så god.', de: 'Vielen Dank! – Bitte sehr.' },
    { no: 'Ha det bra! Vi ses!', de: "Mach's gut! Bis bald!" },
  ],
  reading: {
    title: 'God morgen!',
    text: 'Knut: Hei! Jeg heter Knut. Hva heter du?\nSilje: Hei, Knut! Jeg heter Silje.\nKnut: God morgen, Silje! En kaffe?\nSilje: Ja, takk!\nKnut: Vær så god.\nSilje: Tusen takk!\nKnut: Ha det bra, Silje!\nSilje: Ha det, Knut! Vi ses!',
    translation: 'Knut: Hallo! Ich heiße Knut. Wie heißt du?\nSilje: Hallo, Knut! Ich heiße Silje.\nKnut: Guten Morgen, Silje! Einen Kaffee?\nSilje: Ja, gern (danke)!\nKnut: Bitte sehr.\nSilje: Vielen Dank!\nKnut: Mach’s gut, Silje!\nSilje: Tschüss, Knut! Bis bald!',
  },
  vocabularyIds: vocabA0_01.map((v) => v.id),
  grammarTopicIds: [],
  exercises: [
    e1.mc('Was sagst du morgens zur Begrüßung?', ['God kveld', 'God morgen', 'Ha det', 'Takk'], 1, { why: '„God morgen“ = Guten Morgen. „God kveld“ sagt man abends, „Ha det“ zum Abschied.' }),
    e1.pairs(
      [
        ['hei', 'hallo, hi'],
        ['takk', 'danke'],
        ['nei', 'nein'],
        ['unnskyld', 'Entschuldigung'],
        ['ha det', 'tschüss'],
      ],
      { why: 'Diese fünf Wörter brauchst du jeden Tag.' },
    ),
    e1.mc('Was bedeutet „Vær så god“?', ['Sei vorsichtig', 'Bitte sehr (beim Geben)', 'Guten Tag', 'Wie geht’s?'], 1, { why: '„Vær så god“ sagst du, wenn du etwas überreichst oder anbietest – wie „bitte sehr“.' }),
    e1.toNo('Ich heiße Maxim.', ['Jeg heter Maxim.', 'Mitt navn er Maxim.'], { why: '„Jeg heter …“ ist die übliche Form. „Mitt navn er …“ (Mein Name ist …) ist ebenfalls korrekt, aber förmlicher.', hints: ['ich = jeg', 'heißen = å hete → heter'] }),
    e1.cloze('Hva ___ du?', [['heter']], { why: '„Hva heter du?“ – wörtlich „Was heißt du?“.', cat: 'verb_present' }, ['heter', 'hei', 'ha']),
    e1.order('Hva heter du?', { translation: 'Wie heißt du?', why: 'Das Fragewort steht vorne, danach das Verb, dann das Subjekt.', cat: 'question' }),
    e1.toDe('Tusen takk!', ['Vielen Dank!', 'Tausend Dank!', 'Danke vielmals!', 'Vielen herzlichen Dank!', 'Herzlichen Dank!', 'Danke schön!', 'Vielen lieben Dank!'], { why: 'Wörtlich „tausend Dank“ – gemeint ist „vielen Dank“.' }),
    e1.flash('Mach’s gut! (zum Abschied)', 'Ha det bra!', { why: '„Ha det bra“ – wörtlich „Hab es gut“.' }),
    e1.mc('Lies „God morgen!“. Was bekommt Silje?', ['Tee', 'Kaffee', 'Wasser', 'Brot'], 1, { why: 'Knut fragt „En kaffe?“, Silje sagt „Ja, takk!“.', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e1.mc('Was sagst du abends zur Begrüßung?', ['God morgen', 'God kveld', 'Ha det bra', 'Unnskyld'], 1, { why: '„God kveld“ = Guten Abend.' }),
    e1.toNo('Danke!', ['Takk!'], { why: 'danke = takk.' }),
    e1.cloze('___ det bra!', [['Ha']], { why: '„Ha det bra!“ – Mach’s gut!', cat: 'other' }, ['Ha', 'Har', 'Hei']),
  ],
  summary: 'Du kannst jetzt grüßen, dich verabschieden, dich bedanken und deinen Namen nennen. Die Wörter dieser Lektion landen ab jetzt in deinen Wiederholungen.',
};

// ───────────────────────── a0-02 Alphabet & sounds ─────────────────────────
const v2 = vocab('a0-02', 'A0', 'Laute & Schrift');
export const vocabA0_02: VocabItem[] = [
  v2('år', 'subst', 'n', 'Jahr', { forms: ['et år', 'året', 'år', 'årene'] }),
  v2('bær', 'subst', 'n', 'Beere', { forms: ['et bær', 'bæret', 'bær', 'bærene'] }),
  v2('skje', 'subst', 'f', 'Löffel', { forms: ['ei skje / en skje', 'skjea / skjeen', 'skjeer', 'skjeene'], note: 'skj → „sch“' }),
  v2('sjø', 'subst', 'm', 'See, Meer', { forms: ['en sjø', 'sjøen', 'sjøer', 'sjøene'] }),
  v2('ski', 'subst', 'm', 'Ski', { forms: ['en ski', 'skien', 'ski', 'skiene'], note: 'sk vor i → „sch“' }),
  v2('kino', 'subst', 'm', 'Kino', { forms: ['en kino', 'kinoen', 'kinoer', 'kinoene'], note: 'k vor i → wie „ch“ in „ich“' }),
  v2('kjøkken', 'subst', 'n', 'Küche', { forms: ['et kjøkken', 'kjøkkenet', 'kjøkken', 'kjøkkenene'], note: 'kj → wie „ch“ in „ich“' }),
  v2('hva', 'pron', null, 'was', { note: 'hv → v, das h ist stumm' }),
  v2('hvor', 'adv', null, 'wo; wie (in „hvor mye“)'),
  v2('hjem', 'adv', null, 'nach Hause', { note: 'hj → j · wohin? → hjem (nach Hause); wo? → hjemme (zu Hause)', ex: [['Jeg går hjem nå.', 'Ich gehe jetzt nach Hause.']] }),
  v2('å kjøre', 'verb', null, 'fahren (Auto, Bus)', { forms: ['å kjøre', 'kjører', 'kjørte', 'har kjørt'], note: 'kj → wie „ch“ in „ich“' }),
  v2('sjokolade', 'subst', 'm', 'Schokolade', { forms: ['en sjokolade', 'sjokoladen', 'sjokolader', 'sjokoladene'], note: 'sj → „sch“' }),
  v2('skjorte', 'subst', 'f', 'Hemd', { forms: ['ei skjorte / en skjorte', 'skjorta / skjorten', 'skjorter', 'skjortene'], note: 'skj → „sch“' }),
  v2('hjerte', 'subst', 'n', 'Herz', { forms: ['et hjerte', 'hjertet', 'hjerter', 'hjertene'], note: 'hj → j' }),
  v2('hvit', 'adj', null, 'weiß', { forms: ['hvit', 'hvitt', 'hvite'], note: 'hv → v' }),
  // 0.27.0: „hjemme“ (wo?) and the noun „et hjem“ were missing – look-ups of „hjemme“/„hjemmet“ found only „nach Hause“
  v2('hjemme', 'adv', null, 'zu Hause', { note: 'wo? → hjemme (zu Hause); wohin? → hjem (nach Hause)', ex: [['Er du hjemme i kveld?', 'Bist du heute Abend zu Hause?']] }),
  v2('hjem', 'subst', 'n', 'Zuhause, Heim', { forms: ['et hjem', 'hjemmet', 'hjem', 'hjemmene'], note: 'als Substantiv: et hjem = ein Zuhause', ex: [['De har et koselig hjem.', 'Sie haben ein gemütliches Zuhause.']] }),
];

const e2 = exercises({ prefix: 'a0-02', level: 'A0', skillId: 'a0.sounds', objective: 'Buchstaben æ, ø, å und wichtige Laute erkennen', lessonId: 'a0-02' });

export const lessonA0_02 = {
  id: 'a0-02',
  level: 'A0',
  order: 2,
  title: 'Alfabetet',
  subtitle: 'æ, ø, å und das norwegische Lautsystem',
  topic: 'Alphabet & Aussprache',
  skillIds: ['a0.sounds'],
  objectives: ['Die Buchstaben æ, ø und å kennen und schreiben', 'Typische Lautregeln (hv, kj, skj, sk, o) erkennen'],
  prerequisiteIds: ['a0-01'],
  estimatedMinutes: 15,
  intro: [
    {
      heading: '29 Buchstaben',
      body: 'Das norwegische Alphabet hat 29 Buchstaben: a bis z und am Ende æ, ø, å – genau in dieser Reihenfolge. **Diese drei sind eigene Buchstaben, keine Varianten von a oder o.** „år“ (Jahr) und „ar“ sind verschiedene Wörter.',
    },
    {
      heading: 'Die drei Sonderbuchstaben',
      body: 'æ klingt ähnlich wie das deutsche „ä“ (bær – Beere). ø klingt wie „ö“ (sjø – See). å klingt wie ein „o“ (år – Jahr). Tipp: Unter jedem Eingabefeld in dieser App findest du Knöpfe für æ, ø und å.',
    },
    {
      heading: 'Vokale, die anders klingen',
      body: 'Das norwegische „o“ wird oft wie ein deutsches „u“ gesprochen: „god“ (gut) klingt etwa wie „gu“. Das „y“ klingt wie ein deutsches „ü“. Ein „e“ am Wortende wird ausgesprochen, nicht verschluckt.',
    },
    {
      heading: 'Konsonanten-Regeln',
      body: '**hv- am Wortanfang: das h ist stumm** (hva → „va“). hj- ebenso (hjem → „jem“). kj und k vor i/y klingen wie „ch“ in „ich“ (kjøkken, kino). skj, sj und sk vor i/y klingen wie „sch“ (skje, sjø, ski). In „god“ ist das d stumm.',
    },
    {
      heading: 'Hören statt nur lesen',
      body: 'Bei Beispielen kannst du dir die Aussprache vorlesen lassen (Lautsprecher-Symbol), wenn dein Browser eine norwegische Stimme anbietet. Audio startet nie automatisch.',
    },
  ],
  examples: [
    { no: 'Hva er det?', de: 'Was ist das?', note: 'hva → „va“' },
    { no: 'Et år', de: 'ein Jahr' },
    { no: 'Kjøkkenet er lite.', de: 'Die Küche ist klein.', note: 'kj → „ch“ wie in „ich“' },
    { no: 'Skien er ny.', de: 'Der Ski ist neu.', note: 'sk vor i → „sch“' },
    { no: 'Jeg går hjem.', de: 'Ich gehe nach Hause.', note: 'hj → „j“' },
  ],
  reading: {
    title: 'En melding fra Ida',
    text: 'Hei! Jeg er hjemme nå. Kjøkkenet er lite, men fint. Jeg har bær og sjokolade. Hva gjør du? Kjører du hjem? Ta med en skje, takk! Vi ses! Hilsen Ida',
    translation: 'Hallo! Ich bin jetzt zu Hause. Die Küche ist klein, aber schön. Ich habe Beeren und Schokolade. Was machst du? Fährst du nach Hause? Bring einen Löffel mit, bitte! Bis bald! Gruß, Ida',
  },
  vocabularyIds: vocabA0_02.map((v) => v.id),
  grammarTopicIds: [],
  exercises: [
    e2.mc('Wie viele Buchstaben hat das norwegische Alphabet?', ['26', '27', '29', '30'], 2, { why: 'a–z (26) plus æ, ø, å = 29.', cat: 'special_letters' }),
    e2.mc('Welcher Buchstabe klingt ähnlich wie das deutsche „ö“?', ['æ', 'ø', 'å', 'y'], 1, { why: 'ø ≈ ö, æ ≈ ä, å ≈ o, y ≈ ü.', cat: 'special_letters' }),
    e2.mc('Wie wird „hv“ in „hva“ ausgesprochen?', ['wie „hw“', 'wie „v“ – das h ist stumm', 'wie „f“', 'wie „ch“'], 1, { why: 'Bei hv- am Wortanfang ist das h stumm: hva → „va“, hvor → „vur“.' }),
    e2.pairs(
      [
        ['år', 'Jahr'],
        ['bær', 'Beere'],
        ['skje', 'Löffel'],
        ['sjø', 'See, Meer'],
        ['kjøkken', 'Küche'],
      ],
      { why: 'Achte beim Lesen auf æ, ø und å.' },
    ),
    e2.cloze('Jahr: et ___ · Beere: et ___', [['år'], ['bær']], { why: '„år“ schreibt sich mit å, „bær“ mit æ.', cat: 'special_letters', area: 'writing' }, undefined, 'Schreibe die Wörter mit dem richtigen Sonderbuchstaben.'),
    e2.mc('Welches Wort spricht man am Anfang mit „sch“ aus?', ['ski', 'kake', 'hva', 'god'], 0, { why: '„sk“ vor i klingt wie „sch“: ski → „schi“. „kake“ beginnt mit einem normalen k.' }),
    e2.toNo('Was?', ['Hva?'], { why: '„Was“ heißt „hva“ – mit stummem h.', cat: 'spelling' }),
    e2.flash('Wie spricht man „god“ (gut) aus?', 'Etwa „gu“ – das o klingt wie u, das d ist stumm.', { why: 'Viele norwegische o klingen wie ein deutsches u.' }),
    e2.mc('Lies die Nachricht von Ida. Was hat Ida zu Hause?', ['Ski und einen Löffel', 'Beeren und Schokolade', 'Brot und Käse', 'Kaffee und Milch'], 1, { why: '„Jeg har bær og sjokolade.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e2.pairs(
      [
        ['sjokolade', 'Schokolade'],
        ['skjorte', 'Hemd'],
        ['hjerte', 'Herz'],
        ['hvit', 'weiß'],
        ['å kjøre', 'fahren'],
      ],
      { why: 'Achte auf die Lautregeln: sj/skj → „sch“, hj/hv → h stumm, kj → „ch“.' },
    ),
    e2.mc('Wie klingt „kj“ in „kjøre“?', ['wie „k“', 'wie „ch“ in „ich“', 'wie „ts“', 'wie „j“'], 1, { why: 'kj klingt wie das „ch“ in „ich“: kjøre, kjøkken. Viele Jüngere sprechen es inzwischen fast wie „sch“.' }),
    e2.mc('In welchem Wort ist das h stumm?', ['hei', 'hjerte', 'hallo', 'han'], 1, { why: 'Bei hj- und hv- am Wortanfang ist das h stumm: hjerte → „jerte“.' }),
  ],
  summary: 'Du kennst jetzt æ, ø und å und die wichtigsten Ausspracheregeln. Sie helfen dir bei jedem neuen Wort.',
};

// ───────────────────────── a0-03 Numbers ─────────────────────────
const v3 = vocab('a0-03', 'A0', 'Zahlen');
export const vocabA0_03: VocabItem[] = [
  v3('null', 'num', null, 'null'),
  v3('en', 'num', null, 'eins', { id: 'v.en.num', note: 'Als Zahl vor et-Wörtern: ett (ett år). Der Artikel heißt et.' }),
  v3('to', 'num', null, 'zwei'),
  v3('tre', 'num', null, 'drei'),
  v3('fire', 'num', null, 'vier', { note: 'Falscher Freund: nicht „Feuer“!' }),
  v3('fem', 'num', null, 'fünf'),
  v3('seks', 'num', null, 'sechs'),
  v3('sju', 'num', null, 'sieben', { note: 'Auch „syv“ ist korrekt.' }),
  v3('åtte', 'num', null, 'acht'),
  v3('ni', 'num', null, 'neun'),
  v3('ti', 'num', null, 'zehn'),
  v3('elleve', 'num', null, 'elf'),
  v3('tolv', 'num', null, 'zwölf'),
  v3('femten', 'num', null, 'fünfzehn'),
  v3('tjue', 'num', null, 'zwanzig', { note: 'Gesprochen etwa „chüe“ (tj → ich-Laut).' }),
  v3('hvor mange', 'phrase', null, 'wie viele'),
];

const e3 = exercises({ prefix: 'a0-03', level: 'A0', skillId: 'a0.numbers', objective: 'Zahlen von 0 bis 20 verstehen und schreiben', lessonId: 'a0-03' });

export const lessonA0_03 = {
  id: 'a0-03',
  level: 'A0',
  order: 3,
  title: 'Tallene',
  subtitle: 'Zahlen von 0 bis 20',
  topic: 'Zahlen',
  skillIds: ['a0.numbers'],
  objectives: ['Zahlen von 0 bis 20 verstehen und schreiben', 'Nach Mengen fragen'],
  prerequisiteIds: ['a0-02'],
  estimatedMinutes: 15,
  intro: [
    { heading: '0 bis 12', body: 'null, en, to, tre, fire, fem, seks, sju (oder syv), åtte, ni, ti, elleve, tolv. Achtung: „fire“ heißt vier, nicht Feuer!' },
    { heading: '13 bis 20', body: 'tretten, fjorten, femten, seksten, sytten, atten, nitten, tjue. Die Endung -ten entspricht dem deutschen „-zehn“. „tjue“ (20) beginnt mit einem ich-Laut.' },
    { heading: 'en oder ett?', body: 'Beim Zählen sagst du „en“. **Vor einem et-Wort (Neutrum) heißt die Zahl „ett“** (zwei t): ett år = genau ein Jahr. Der Artikel „ein“ heißt bei diesen Wörtern „et“ (ein t): et år = ein Jahr. Mehr zu en/et lernst du in der Lektion über Substantive.' },
    { heading: 'Nach Mengen fragen', body: '„Hvor mange?“ heißt „Wie viele?“. Zum Alter: „Jeg er tjue år (gammel).“ – Ich bin zwanzig (Jahre alt).' },
  ],
  examples: [
    { no: 'Hvor mange? – Tre.', de: 'Wie viele? – Drei.' },
    { no: 'Jeg er tjue år.', de: 'Ich bin zwanzig.' },
    { no: 'Ett år har tolv måneder.', de: 'Ein Jahr hat zwölf Monate.' },
    { no: 'Rom nummer elleve.', de: 'Zimmer Nummer elf.' },
  ],
  reading: {
    title: 'Hotell Fjord',
    text: 'Velkommen til Hotell Fjord! Du har rom nummer elleve. Frokosten er fra sju til ti. Hotellet har tre etasjer og tjue rom. Ring ni for resepsjonen. Ha det bra!',
    translation: 'Willkommen im Hotel Fjord! Du hast Zimmer Nummer elf. Frühstück gibt es von sieben bis zehn. Das Hotel hat drei Stockwerke und zwanzig Zimmer. Wähle die Neun für die Rezeption. Mach’s gut!',
  },
  vocabularyIds: vocabA0_03.map((v) => v.id),
  grammarTopicIds: [],
  exercises: [
    e3.pairs(
      [
        ['tre', '3'],
        ['fem', '5'],
        ['åtte', '8'],
        ['tolv', '12'],
        ['tjue', '20'],
      ],
      { why: 'Schreibe die Zahlen laut mit – so prägen sie sich am besten ein.', cat: 'numbers' },
    ),
    e3.mc('Wie heißt „7“?', ['sju', 'seks', 'ni', 'sjø'], 0, { why: '7 = sju. Die ältere Form „syv“ ist ebenfalls korrekt. „sjø“ heißt See.', cat: 'numbers' }),
    e3.toNo('vier', ['fire', '4'], { why: '4 = fire – sieht aus wie das englische „fire“ (Feuer), heißt aber „vier“.', cat: 'numbers' }),
    e3.cloze('en, to, ___, fire, ___, seks', [['tre'], ['fem']], { why: 'en, to, tre, fire, fem, seks.', cat: 'numbers', area: 'writing' }),
    e3.toDe('elleve', ['elf', '11'], { why: 'elleve = elf.', cat: 'numbers' }),
    e3.mc('Was bedeutet „fire“?', ['Feuer', 'vier', 'fünf', 'frei'], 1, { why: '„fire“ = vier. Feuer heißt „ild“.', cat: 'numbers' }),
    e3.cloze('ti + to = ___', [['tolv', '12']], { why: '10 + 2 = 12 = tolv.', cat: 'numbers' }),
    e3.order('Jeg er tjue år', { translation: 'Ich bin zwanzig (Jahre alt).', why: 'Subjekt – Verb – Zahl – „år“.', cat: 'numbers' }),
    e3.mc('Lies „Hotell Fjord“. Welche Zimmernummer hast du?', ['7', '10', '11', '12'], 2, { why: '„Du har rom nummer elleve.“ – elleve = 11.', area: 'reading', cat: 'numbers' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e3.mc('Wie heißt „15“?', ['femti', 'femten', 'fem', 'fjorten'], 1, { why: '15 = femten. „femti“ ist 50, „fjorten“ 14.', cat: 'numbers' }),
    e3.toNo('zwanzig', ['tjue', '20'], { why: '20 = tjue (gesprochen etwa „chüe“).', cat: 'numbers' }),
    e3.cloze('seksten, sytten, ___, nitten, tjue', [['atten', '18']], { why: '16, 17, 18 (atten), 19, 20.', cat: 'numbers', area: 'writing' }),
  ],
  summary: 'Du kannst jetzt bis 20 zählen. Zahlen begegnen dir ab sofort bei Uhrzeit, Preisen und Telefonnummern.',
};

// ───────────────────────── a0-04 First sentences ─────────────────────────
const v4 = vocab('a0-04', 'A0', 'Erste Sätze');
export const vocabA0_04: VocabItem[] = [
  v4('jeg', 'pron', null, 'ich'),
  v4('du', 'pron', null, 'du'),
  v4('han', 'pron', null, 'er'),
  v4('hun', 'pron', null, 'sie (Singular)'),
  v4('vi', 'pron', null, 'wir'),
  v4('dere', 'pron', null, 'ihr'),
  v4('de', 'pron', null, 'sie (Plural)', { note: 'Gesprochen „di“.' }),
  v4('å være', 'verb', null, 'sein', { forms: ['å være', 'er', 'var', 'har vært'] }),
  v4('å bo', 'verb', null, 'wohnen', { forms: ['å bo', 'bor', 'bodde', 'har bodd'], ex: [['Jeg bor i Köln.', 'Ich wohne in Köln.']] }),
  v4('å komme', 'verb', null, 'kommen', { forms: ['å komme', 'kommer', 'kom', 'har kommet'] }),
  v4('å snakke', 'verb', null, 'sprechen', { forms: ['å snakke', 'snakker', 'snakket', 'har snakket'] }),
  v4('fra', 'prep', null, 'aus, von'),
  v4('i', 'prep', null, 'in'),
  v4('Tyskland', 'subst', null, 'Deutschland', { id: 'v.tyskland.subst' }),
  v4('Norge', 'subst', null, 'Norwegen', { id: 'v.norge.subst' }),
  v4('tysk', 'adj', null, 'deutsch; Deutsch (Sprache)', { note: '**Sprachen und Nationalitäten schreibt man klein**.' }),
  v4('norsk', 'adj', null, 'norwegisch; Norwegisch (Sprache)'),
  v4('engelsk', 'adj', null, 'englisch; Englisch (Sprache)'),
];

const e4 = exercises({ prefix: 'a0-04', level: 'A0', skillId: 'a0.first_sentences', objective: 'Einfache Aussagen über sich machen', lessonId: 'a0-04' });

export const lessonA0_04 = {
  id: 'a0-04',
  level: 'A0',
  order: 4,
  title: 'Første setninger',
  subtitle: 'Ich bin, ich wohne, ich komme aus …',
  topic: 'Erste Sätze',
  skillIds: ['a0.first_sentences', 'g.pronouns', 'g.verb_present'],
  objectives: ['Personalpronomen verwenden', 'Sagen, woher man kommt, wo man wohnt und welche Sprache man spricht'],
  prerequisiteIds: ['a0-03'],
  estimatedMinutes: 18,
  intro: [
    {
      heading: 'Eine gute Nachricht',
      body: '**Norwegische Verben ändern sich nicht nach der Person.** Es heißt „jeg er, du er, hun er, vi er, de er“ – immer „er“. **Im Präsens hängst du an den Infinitiv meistens nur ein -r an**: å snakke → snakker, å bo → bor.',
    },
    {
      heading: 'Personalpronomen',
      body: 'jeg (ich), du (du), han (er), hun (sie), vi (wir), dere (ihr), de (sie, Plural – gesprochen „di“). Eine Höflichkeitsform wie „Sie“ wird im Alltag praktisch nicht verwendet.',
    },
    {
      heading: 'Herkunft und Wohnort',
      body: '„Jeg kommer fra Tyskland.“ – Ich komme aus Deutschland. „Jeg bor i Köln.“ – Ich wohne in Köln. Für „aus“ nimmst du „fra“, für „in“ (Land, Stadt) nimmst du „i“.',
    },
    {
      heading: 'Sprachen klein schreiben',
      body: '**Sprachen und Nationalitäten schreibt man klein**: „Jeg snakker tysk og norsk.“ Ländernamen werden großgeschrieben: Tyskland, Norge, Østerrike, Sveits.',
    },
  ],
  examples: [
    { no: 'Jeg kommer fra Tyskland.', de: 'Ich komme aus Deutschland.' },
    { no: 'Hun bor i Bergen.', de: 'Sie wohnt in Bergen.' },
    { no: 'Vi snakker tysk.', de: 'Wir sprechen Deutsch.' },
    { no: 'Er du fra Norge?', de: 'Bist du aus Norwegen?' },
    { no: 'De er i Oslo.', de: 'Sie sind in Oslo.' },
  ],
  reading: {
    title: 'Jeg heter Sara',
    text: 'Hei! Jeg heter Sara. Jeg kommer fra Tyskland, men jeg bor i Norge nå. Jeg bor i Tromsø. Jeg snakker tysk og engelsk. Jeg snakker litt norsk også. Mannen min heter Ola. Han er fra Norge. Vi snakker norsk og engelsk hjemme.',
    translation: 'Hallo! Ich heiße Sara. Ich komme aus Deutschland, aber ich wohne jetzt in Norwegen. Ich wohne in Tromsø. Ich spreche Deutsch und Englisch. Ich spreche auch ein bisschen Norwegisch. Mein Mann heißt Ola. Er ist aus Norwegen. Wir sprechen zu Hause Norwegisch und Englisch.',
  },
  vocabularyIds: vocabA0_04.map((v) => v.id),
  grammarTopicIds: ['g-pronomen', 'g-verb-presens'],
  exercises: [
    e4.pairs(
      [
        ['jeg', 'ich'],
        ['han', 'er (Mann)'],
        ['hun', 'sie (Singular)'],
        ['vi', 'wir'],
        ['de', 'sie (Plural)'],
      ],
      { why: 'Die Personalpronomen brauchst du in fast jedem Satz.', cat: 'pronoun', area: 'grammar', skill: 'g.pronouns' },
    ),
    e4.cloze('Jeg ___ fra Tyskland. Hun ___ i Oslo.', [['kommer', 'er'], ['bor', 'er']], { why: '„kommer fra“ (kommt aus) bzw. „er fra“; „bor i“ (wohnt in) bzw. „er i“ (ist in).', cat: 'verb_present', skill: 'g.verb_present' }, ['kommer', 'bor', 'heter']),
    e4.mc('„Vi ___ norsk.“ – Welche Form ist richtig?', ['snakke', 'snakker', 'snakkes', 'snakket'], 1, { why: 'Präsens = Infinitiv + r, für alle Personen gleich: vi snakker.', cat: 'verb_present', area: 'grammar', skill: 'g.verb_present' }),
    e4.toNo('Ich wohne in Deutschland.', ['Jeg bor i Tyskland.'], { why: 'wohnen = å bo → bor; in = i; Deutschland = Tyskland.' }),
    e4.toNo('Er spricht Norwegisch.', ['Han snakker norsk.'], { why: 'er = han; spricht = snakker; Norwegisch = norsk (klein).', hints: ['Sprachen schreibt man klein.'] }),
    e4.order('Hun kommer fra Norge', { also: ['Fra Norge kommer hun'], translation: 'Sie kommt aus Norwegen.', why: 'Subjekt – Verb – Rest, wie im Deutschen.' }),
    e4.findError('Jeg snakker Tysk', 2, 'tysk', { why: 'Sprachen werden im Norwegischen kleingeschrieben: tysk, norsk, engelsk.', cat: 'spelling' }),
    e4.conj(
      'å være',
      'sein',
      [
        ['jeg', 'er'],
        ['hun', 'er'],
        ['vi', 'er'],
        ['de', 'er'],
      ],
      { why: '„å være“ heißt im Präsens für alle Personen „er“.', skill: 'g.verb_present' },
    ),
    e4.mc('Lies den Text über Sara. Wo wohnt Sara jetzt?', ['In Deutschland', 'In Oslo', 'In Tromsø', 'In Bergen'], 2, { why: '„Jeg bor i Tromsø.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e4.cloze('Vi ___ i Norge. De ___ fra Tyskland.', [['bor', 'er'], ['kommer', 'er']], { why: '„bo i“ = wohnen in, „komme fra“ = kommen aus.', cat: 'verb_present', skill: 'g.verb_present' }, ['bor', 'kommer', 'snakker']),
    e4.toNo('Wir sprechen Deutsch und Englisch.', ['Vi snakker tysk og engelsk.', 'Vi snakker engelsk og tysk.'], { why: 'wir = vi, sprechen = snakker; Sprachen klein: tysk, engelsk.' }),
    e4.mc('„Jeg snakker ___.“ – Wie schreibt man die Sprache „Norwegisch“?', ['Norsk', 'norsk', 'Norge', 'norge'], 1, { why: 'Sprachen schreibt man klein: norsk. „Norge“ ist das Land.', cat: 'spelling' }),
  ],
  summary: 'Du kannst dich jetzt mit einfachen Sätzen vorstellen. Merke: Verben ändern sich nicht nach Person – das macht Norwegisch angenehm.',
};

// ───────────────────────── a0-05 How are you? ─────────────────────────
const v5 = vocab('a0-05', 'A0', 'Befinden');
export const vocabA0_05: VocabItem[] = [
  v5('hvordan har du det', 'phrase', null, 'wie geht es dir?'),
  v5('hvordan', 'adv', null, 'wie'),
  v5('bra', 'adj', null, 'gut'),
  v5('fint', 'adv', null, 'gut, prima'),
  v5('ikke', 'adv', null, 'nicht', { ex: [['Jeg er ikke sliten.', 'Ich bin nicht müde.']] }),
  v5('ikke så verst', 'phrase', null, 'nicht schlecht, ganz gut'),
  v5('sliten', 'adj', null, 'müde, erschöpft'),
  v5('glad', 'adj', null, 'froh, fröhlich'),
  v5('syk', 'adj', null, 'krank'),
  v5('og', 'konj', null, 'und', { note: 'Gesprochen meist „å“.' }),
  v5('også', 'adv', null, 'auch'),
  v5('takk for sist', 'phrase', null, 'danke für das letzte Mal', { note: 'Typisch norwegisch beim Wiedersehen.' }),
  v5('trøtt', 'adj', null, 'müde, schläfrig', { forms: ['trøtt', 'trøtt', 'trøtte'], note: '„sliten“ = erschöpft, „trøtt“ = schläfrig.' }),
  v5('sulten', 'adj', null, 'hungrig', { forms: ['sulten', 'sultent', 'sultne'] }),
  v5('god bedring', 'phrase', null, 'gute Besserung'),
];

const e5 = exercises({ prefix: 'a0-05', level: 'A0', skillId: 'a0.feelings', objective: 'Nach dem Befinden fragen und antworten', lessonId: 'a0-05' });

export const lessonA0_05 = {
  id: 'a0-05',
  level: 'A0',
  order: 5,
  title: 'Hvordan har du det?',
  subtitle: 'Nach dem Befinden fragen und verneinen',
  topic: 'Befinden',
  skillIds: ['a0.feelings', 'g.negation'],
  objectives: ['Fragen, wie es jemandem geht', 'Über das eigene Befinden sprechen', 'Sätze mit „ikke“ verneinen'],
  prerequisiteIds: ['a0-04'],
  estimatedMinutes: 15,
  intro: [
    { heading: 'Wie geht’s?', body: '„Hvordan har du det?“ – wörtlich „Wie hast du es?“ – ist die übliche Frage. Locker geht auch „Hvordan går det?“ (Wie läuft’s?).' },
    { heading: 'Antworten', body: '„Bra, takk!“ oder „Fint, takk!“ – Gut, danke! Sehr norwegisch ist „Ikke så verst“ (nicht so schlecht) – das bedeutet eigentlich „ganz gut“. Zurückfragen: „Og du?“ – Und du?' },
    { heading: 'Verneinung mit „ikke“', body: '**„ikke“ steht im Hauptsatz direkt nach dem Verb**: „Jeg er ikke sliten.“ (Ich bin nicht müde.) „Jeg snakker ikke norsk.“ Das funktioniert wie das deutsche „nicht“ nach dem Verb.' },
    { heading: 'Takk for sist!', body: 'Wenn du jemanden wiedersiehst, sagst du in Norwegen gern „Takk for sist!“ – Danke für das letzte Mal. Das ist ein typisches Höflichkeitsritual.' },
  ],
  examples: [
    { no: 'Hei! Hvordan har du det?', de: 'Hallo! Wie geht es dir?' },
    { no: 'Bra, takk! Og du?', de: 'Gut, danke! Und du?' },
    { no: 'Ikke så verst.', de: 'Nicht schlecht.' },
    { no: 'Jeg er litt sliten i dag.', de: 'Ich bin heute ein bisschen müde.' },
    { no: 'Hun er ikke syk.', de: 'Sie ist nicht krank.' },
  ],
  reading: {
    title: 'Takk for sist!',
    text: 'Lise: Hei, Per! Takk for sist!\nPer: Takk for sist! Hvordan har du det?\nLise: Ikke så verst, takk. Jeg er litt sliten. Og du?\nPer: Jeg er glad i dag. Men Astrid er syk.\nLise: Å nei! God bedring til Astrid!\nPer: Takk! Ha det bra!',
    translation: 'Lise: Hallo, Per! Danke für das letzte Mal!\nPer: Danke für das letzte Mal! Wie geht es dir?\nLise: Ganz gut, danke. Ich bin ein bisschen müde. Und dir?\nPer: Ich bin heute froh. Aber Astrid ist krank.\nLise: Oh nein! Gute Besserung an Astrid!\nPer: Danke! Mach’s gut!',
  },
  vocabularyIds: vocabA0_05.map((v) => v.id),
  grammarTopicIds: ['g-negasjon'],
  exercises: [
    e5.mc('Wie fragst du „Wie geht es dir?“', ['Hva heter du?', 'Hvordan har du det?', 'Hvor bor du?', 'Hva er klokka?'], 1, { why: '„Hvordan har du det?“ – wörtlich „Wie hast du es?“.', cat: 'question' }),
    e5.pairs(
      [
        ['bra', 'gut'],
        ['sliten', 'müde'],
        ['glad', 'froh'],
        ['syk', 'krank'],
        ['også', 'auch'],
      ],
      { why: 'Achtung: „glad“ heißt froh, nicht glatt.' },
    ),
    e5.cloze('Jeg er ___ sliten.', [['ikke']], { why: '„ikke“ (nicht) steht direkt nach dem Verb.', cat: 'negation', skill: 'g.negation' }, ['ikke', 'nei', 'ingen']),
    e5.toNo('Gut, danke! Und du?', ['Bra, takk! Og du?', 'Fint, takk! Og du?'], { why: 'gut = bra/fint, danke = takk, und = og.' }),
    e5.order('Jeg er ikke syk', { also: ['Syk er jeg ikke'], translation: 'Ich bin nicht krank.', why: '„ikke“ steht nach dem Verb „er“.', cat: 'negation', skill: 'g.negation' }),
    e5.toDe('Ikke så verst.', ['Nicht so schlecht.', 'Nicht schlecht.', 'Gar nicht schlecht.', 'Ganz gut.'], { why: 'Wörtlich „nicht so schlecht“ – gemeint ist meist „ganz gut“.' }),
    e5.flash('Danke für das letzte Mal! (beim Wiedersehen)', 'Takk for sist!', { why: 'Ein typisch norwegisches Ritual beim Wiedersehen.' }),
    e5.findError('Hvordan er du det', 1, 'har', { why: 'Die feste Wendung lautet „Hvordan har du det?“ – mit „har“ (hast).', cat: 'question' }),
    e5.mc('Lies den Dialog „Takk for sist!“. Wer ist krank?', ['Per', 'Astrid', 'Niemand', 'Alle drei'], 1, { why: '„Men Astrid er syk.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e5.pairs(
      [
        ['trøtt', 'müde, schläfrig'],
        ['sulten', 'hungrig'],
        ['god bedring', 'gute Besserung'],
        ['glad', 'froh'],
        ['ikke', 'nicht'],
      ],
      { why: 'Mit diesen Wörtern sagst du, wie es dir geht.' },
    ),
    e5.toNo('Ich bin nicht hungrig.', ['Jeg er ikke sulten.'], { why: '„ikke“ steht nach dem Verb: Jeg er ikke sulten.', cat: 'negation', skill: 'g.negation' }),
    e5.mc('Jemand ist krank. Was wünschst du?', ['God bedring!', 'Takk for sist!', 'Vær så god!', 'God kveld!'], 0, { why: '„God bedring!“ = Gute Besserung!' }),
  ],
  summary: 'Du kannst jetzt nach dem Befinden fragen, antworten und verneinen. Damit ist der A0-Einstieg geschafft – weiter geht es mit A1.',
};

export const vocabA0: VocabItem[] = [...vocabA0_01, ...vocabA0_02, ...vocabA0_03, ...vocabA0_04, ...vocabA0_05];
export const lessonsA0 = [lessonA0_01, lessonA0_02, lessonA0_03, lessonA0_04, lessonA0_05];
