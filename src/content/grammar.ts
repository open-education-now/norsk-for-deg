/**
 * Grammar academy (G-01, G-02): rule, German explanation, contrastive notes,
 * examples, typical mistakes and exercises. Unlocked via the linked lesson.
 */
import { exercises, WRONG_PLACE } from './builders.ts';
import { GRAMMAR_BANK } from './grammar-bank.ts';
import type { GrammarTopic } from './schema.ts';

type RawTopic = Omit<GrammarTopic, 'exercises'> & { exercises: unknown[] };

function topic(t: Omit<RawTopic, 'exercises'>, build: (x: ReturnType<typeof exercises>) => unknown[]): RawTopic {
  const x = exercises({ prefix: t.id, level: t.level, skillId: t.skillId, objective: t.title, grammarTopicId: t.id });
  // 0.18.0: the grammar bank is appended after the existing exercises (IDs continue)
  return { ...t, exercises: [...build(x), ...(GRAMMAR_BANK[t.id]?.(x) ?? [])] };
}

export const grammarTopics: RawTopic[] = [
  topic(
    {
      id: 'g-pronomen',
      level: 'A0',
      order: 1,
      title: 'ich, du, er, sie … (Personalpronomen)',
      category: 'Pronomen',
      skillId: 'g.pronouns',
      unlockLessonId: 'a0-04',
      rule: 'jeg, du, han, hun, den/det, vi, dere, de – Objektformen: meg, deg, ham/han, henne, oss, dere, dem.',
      explanation: [
        'Die Subjektpronomen lauten jeg (ich), du (du), han (er), hun (sie), den/det (es – für Dinge), vi (wir), dere (ihr), de (sie, Plural).',
        '„den“ steht für en-/ei-Wörter, „det“ für et-Wörter: „Bilen er ny. Den er rød.“ – „Huset er stort. Det er gammelt.“',
        'Als Objekt ändern sich die Formen: „Ser du meg?“ (Siehst du mich?), „Jeg ringer henne.“ (Ich rufe sie an.)',
      ],
      contrast: 'Anders als im Deutschen gibt es keine Höflichkeitsform „Sie“ im Alltag – man duzt fast jeden. „De“ (groß) als Höflichkeitsform ist veraltet.',
      examples: [
        { no: 'Vi bor i Oslo.', de: 'Wir wohnen in Oslo.' },
        { no: 'Kjenner du ham?', de: 'Kennst du ihn?' },
        { no: 'Huset er nytt. Det er fint.', de: 'Das Haus ist neu. Es ist schön.' },
      ],
      commonErrors: [
        { wrong: 'Jeg ser de.', right: 'Jeg ser dem.', note: 'Objektform von „de“ ist „dem“.' },
        { wrong: 'Bilen er ny. Det er rød.', right: 'Bilen er ny. Den er rød.', note: 'en-Wörter werden mit „den“ wieder aufgenommen.' },
      ],
    },
    (x) => [
      x.cloze('___ bor i Bergen. (wir)', [['Vi']], { why: 'wir = vi.', cat: 'pronoun', area: 'grammar' }),
      x.mc('Wie sagt man „ihr“?', ['de', 'dere', 'dem', 'vi'], 1, { why: 'ihr = dere. „de“ = sie (Plural), „dem“ = sie/ihnen (Objekt).', cat: 'pronoun', area: 'grammar' }),
      x.cloze('Bilen er ny. ___ er rød.', [['Den']], { why: '„bil“ ist ein en-Wort → „den“.', cat: 'pronoun', area: 'grammar', diff: 2 }, ['Den', 'Det', 'Han']),
    ],
  ),
  topic(
    {
      id: 'g-verb-presens',
      level: 'A0',
      order: 2,
      title: 'Verben in der Gegenwart (Präsens)',
      category: 'Verben',
      skillId: 'g.verb_present',
      unlockLessonId: 'a0-04',
      rule: 'Präsens = Infinitiv + r (snakke → snakker, bo → bor) – für alle Personen gleich.',
      explanation: [
        'Norwegische Verben werden nicht nach Person konjugiert. „jeg snakker, du snakker, de snakker“.',
        'Regel: An den Infinitiv wird -r angehängt. Endet der Infinitiv auf einen anderen Vokal als -e, kommt ebenfalls -r dazu: å bo → bor, å gå → går.',
        'Wichtige Ausnahmen: å være → er, å gjøre → gjør, å si → sier, å vite → vet, å spørre → spør.',
      ],
      contrast: 'Im Deutschen ändert sich das Verb ständig (ich spreche, du sprichst, er spricht). Im Norwegischen bleibt „snakker“ für alle gleich.',
      examples: [
        { no: 'Jeg snakker tysk.', de: 'Ich spreche Deutsch.' },
        { no: 'Hun bor i Tromsø.', de: 'Sie wohnt in Tromsø.' },
        { no: 'Hva gjør du?', de: 'Was machst du?' },
      ],
      commonErrors: [
        { wrong: 'Han snakke norsk.', right: 'Han snakker norsk.', note: 'Im Präsens braucht das Verb das -r.' },
        { wrong: 'Jeg gjører det.', right: 'Jeg gjør det.', note: '„gjøre“ ist unregelmäßig.' },
      ],
    },
    (x) => [
      x.conj('å bo', 'wohnen', [['Infinitiv', 'bo', 'å bo'], ['Präsens', 'bor'], ['Imperativ', 'bo']], { why: 'å bo → bor.' }),
      x.cloze('Hun ___ norsk. (snakke)', [['snakker']], { why: 'Infinitiv + r: snakker.', cat: 'verb_present' }),
      x.findError('Han snakke norsk', 1, 'snakker', { why: 'Präsens: „snakker“.', cat: 'verb_present' }),
    ],
  ),
  topic(
    {
      id: 'g-negasjon',
      level: 'A0',
      order: 3,
      title: 'Verneinen mit „ikke“ (nicht)',
      category: 'Verneinung',
      skillId: 'g.negation',
      unlockLessonId: 'a0-05',
      rule: 'Im Hauptsatz steht „ikke“ direkt nach dem konjugierten Verb; im Nebensatz vor dem Verb.',
      explanation: [
        'Hauptsatz: Subjekt – Verb – ikke: „Jeg snakker ikke norsk.“',
        'Bei Inversion: „I dag jobber jeg ikke.“ – „ikke“ folgt dem Subjekt, das hinter dem Verb steht.',
        '„kein/keine“ wird oft mit „ikke“ ausgedrückt: „Jeg har ikke bil.“ Es gibt auch „ingen“: „Jeg har ingen bil.“',
      ],
      contrast: 'Wie im Deutschen steht „nicht“ nach dem Verb. Aber: Im Nebensatz rückt „ikke“ vor das Verb – „fordi jeg ikke har tid“.',
      examples: [
        { no: 'Jeg forstår ikke.', de: 'Ich verstehe nicht.' },
        { no: 'I dag jobber jeg ikke.', de: 'Heute arbeite ich nicht.' },
        { no: 'Jeg har ikke tid.', de: 'Ich habe keine Zeit.' },
      ],
      commonErrors: [{ wrong: 'Jeg ikke snakker norsk.', right: 'Jeg snakker ikke norsk.', note: 'Im Hauptsatz kommt „ikke“ nach dem Verb.' }],
    },
    (x) => [
      x.order('Jeg forstår ikke norsk', { also: ['Norsk forstår jeg ikke'], translation: 'Ich verstehe kein Norwegisch.', why: 'Verb – dann „ikke“.', cat: 'negation' }),
      x.findError('Jeg ikke snakker norsk', 1, 'snakker ikke', { fixed: 'Jeg snakker ikke norsk', alsoAt: [2], why: 'Im Hauptsatz: Verb vor „ikke“.', cat: 'negation' }, WRONG_PLACE),
      x.toNo('Ich habe keine Zeit.', ['Jeg har ikke tid.', 'Jeg har ingen tid.'], { why: '„keine Zeit“ = „ikke tid“ (häufig) oder „ingen tid“.', cat: 'negation', area: 'writing' }),
    ],
  ),
  topic(
    {
      id: 'g-genus',
      level: 'A1',
      order: 4,
      title: 'en, ei, et – das Geschlecht der Nomen (Genus)',
      category: 'Genus',
      skillId: 'g.gender',
      unlockLessonId: 'a1-03',
      rule: 'en (maskulin), ei (feminin – darf auch „en“ sein), et (neutrum).',
      explanation: [
        'Jedes Substantiv hat ein Genus. Die meisten Wörter sind en-Wörter (ca. drei Viertel).',
        'Feminine Wörter (ei jente, ei bok) dürfen in Bokmål auch als en-Wörter verwendet werden. Für den Anfang ist „en“ also nie falsch, wo „ei“ möglich ist.',
        'Neutra (et hus, et barn) musst du besonders sorgfältig lernen, weil sie Artikel, Adjektiv und Pronomen beeinflussen.',
      ],
      contrast: 'Das norwegische Genus entspricht oft nicht dem deutschen: das Auto – en bil, die Tür – ei/en dør, das Haus – et hus.',
      examples: [
        { no: 'en stol, ei dør, et bord', de: 'ein Stuhl, eine Tür, ein Tisch' },
        { no: 'Jeg har en leilighet i Oslo.', de: 'Ich habe eine Wohnung in Oslo.' },
        { no: 'Det er et fint land.', de: 'Das ist ein schönes Land.' },
      ],
      commonErrors: [{ wrong: 'en hus', right: 'et hus', note: '„hus“ ist Neutrum.' }],
    },
    (x) => [
      x.mc('___ bord (Tisch)', ['en', 'ei', 'et'], 2, { why: '„et bord“ – Neutrum.', cat: 'gender_article', area: 'grammar' }),
      x.cloze('Jeg har ___ leilighet i Oslo.', [['en']], { why: '„leilighet“ ist ein en-Wort.', cat: 'gender_article' }, ['en', 'ei', 'et']),
      x.mc('Welche Form ist in Bokmål ebenfalls korrekt für „ei jente“?', ['et jente', 'en jente', 'jente ei', 'ein jente'], 1, { why: 'Feminine Wörter dürfen auch mit „en“ stehen.', cat: 'gender_article', area: 'grammar' }),
    ],
  ),
  topic(
    {
      id: 'g-bestemt',
      level: 'A1',
      order: 5,
      title: '„der/die/das“ als Endung: bilen, huset (bestimmte Form)',
      category: 'Artikel',
      skillId: 'g.definite',
      unlockLessonId: 'a1-03',
      rule: 'Der bestimmte Artikel wird angehängt: -en (en-Wörter), -a/-en (ei-Wörter), -et (et-Wörter).',
      explanation: [
        'en bil → bilen, ei jente → jenta (oder jenten), et hus → huset.',
        'Endet das Wort auf -e, fällt dieses weg: en jente → jenta, et eple → eplet, en pose → posen.',
        'Mit Adjektiv gibt es eine doppelte Bestimmung: den store bilen (das große Auto) – das lernst du auf A2.',
      ],
      contrast: 'Deutsch: Artikel davor („das Haus“). Norwegisch: Artikel hinten („huset“).',
      examples: [
        { no: 'Bilen er ny.', de: 'Das Auto ist neu.' },
        { no: 'Huset ligger i byen.', de: 'Das Haus liegt in der Stadt.' },
        { no: 'Jenta heter Sara.', de: 'Das Mädchen heißt Sara.' },
      ],
      commonErrors: [{ wrong: 'det hus', right: 'huset', note: 'Ohne Adjektiv wird nur angehängt.' }],
    },
    (x) => [
      x.noun('by', 'Stadt', [['en by'], ['byen'], ['byer'], ['byene']], { why: 'Regelmäßiges en-Wort.' }),
      x.cloze('Jeg ser ___. (das Haus)', [['huset']], { why: 'et hus → huset.', cat: 'definite_form' }),
      x.toNo('Die Tür ist neu.', ['Døra er ny.', 'Døren er ny.'], { why: 'ei dør → døra (oder døren).', cat: 'definite_form', area: 'writing' }),
    ],
  ),
  topic(
    {
      id: 'g-plural',
      level: 'A1',
      order: 6,
      title: 'Mehrzahl der Nomen (Plural)',
      category: 'Substantive',
      skillId: 'g.plural',
      unlockLessonId: 'a1-03',
      rule: 'Unbestimmt -er, bestimmt -ene. Einsilbige et-Wörter: unbestimmt ohne Endung.',
      explanation: [
        'en bil – biler – bilene; ei jente – jenter – jentene.',
        'et hus – hus – husene; et barn – barn – barna (auch barnene).',
        'Unregelmäßig: en mann – menn, ei bok – bøker, en bror – brødre, ei datter – døtre.',
      ],
      contrast: 'Im Deutschen gibt es viele Pluralendungen (-e, -er, -n, -s, Umlaut). Im Norwegischen ist -er der Normalfall.',
      examples: [
        { no: 'to biler', de: 'zwei Autos' },
        { no: 'Barna leker ute.', de: 'Die Kinder spielen draußen.' },
        { no: 'Jeg har mange bøker.', de: 'Ich habe viele Bücher.' },
      ],
      commonErrors: [{ wrong: 'to huser', right: 'to hus', note: 'Einsilbige et-Wörter bleiben im unbestimmten Plural gleich.' }],
    },
    (x) => [
      x.noun('bok', 'Buch', [['ei bok', 'en bok'], ['boka', 'boken'], ['bøker'], ['bøkene']], { why: 'Unregelmäßiger Plural mit Umlaut: bøker.', cat: 'plural', diff: 3 }),
      x.mc('Unbestimmter Plural von „et barn“?', ['barner', 'barn', 'barna', 'barnen'], 1, { why: 'Einsilbiges et-Wort: to barn.', cat: 'plural', area: 'grammar' }),
      x.cloze('Vi har tre ___. (bil)', [['biler']], { why: 'Unbestimmter Plural: -er.', cat: 'plural' }),
    ],
  ),
  topic(
    {
      id: 'g-adjektiv',
      level: 'A1',
      order: 7,
      title: 'Eigenschaftswörter: stor, stort, store (Adjektive)',
      category: 'Adjektive',
      skillId: 'g.adjectives',
      unlockLessonId: 'a1-03',
      rule: 'en stor bil · et stort hus · store biler (unbestimmt). Bestimmt: den store bilen.',
      explanation: [
        'Unbestimmt Singular: Grundform bei en/ei-Wörtern, + t bei et-Wörtern: en ny bil, et nytt hus.',
        'Plural und bestimmte Form: + e: nye biler, den nye bilen.',
        'Wichtige Ausnahmen: liten – lita – lite – små; gammel – gammelt – gamle; Adjektive auf -ig bekommen kein -t: et billig hus.',
      ],
      contrast: 'Ähnlich wie im Deutschen ändern sich Adjektive – aber es gibt viel weniger Formen (keine Fälle).',
      examples: [
        { no: 'en stor by', de: 'eine große Stadt' },
        { no: 'et stort land', de: 'ein großes Land' },
        { no: 'Jeg bor i et lite hus.', de: 'Ich wohne in einem kleinen Haus.' },
      ],
      commonErrors: [{ wrong: 'et stor hus', right: 'et stort hus', note: 'et-Wort → Adjektiv mit -t.' }],
    },
    (x) => [
      x.mc('et ___ hus (groß)', ['stor', 'stort', 'store'], 1, { why: 'et-Wort → stort.', cat: 'adjective', area: 'grammar' }),
      x.cloze('to ___ biler (groß)', [['store']], { why: 'Plural → store.', cat: 'adjective' }),
      x.cloze('et ___ hus (klein)', [['lite']], { why: '„liten“ ist unregelmäßig: et lite hus.', cat: 'adjective', diff: 3 }),
    ],
  ),
  topic(
    {
      id: 'g-possessiv',
      level: 'A1',
      order: 8,
      title: 'min, din, sin – wem gehört was? (Possessivpronomen)',
      category: 'Pronomen',
      skillId: 'g.possessive',
      unlockLessonId: 'a1-02',
      rule: 'min/mi/mitt/mine, din/di/ditt/dine, vår/vårt/våre … – meist nach dem Substantiv in bestimmter Form: bilen min.',
      explanation: [
        'Die Form richtet sich nach dem Substantiv: min bil, mi/min bok, mitt hus, mine barn.',
        'Normal ist die Stellung nach dem Substantiv (bestimmte Form): bilen min, huset mitt, barna mine.',
        'Seine/ihre (bezogen auf das Subjekt): sin/si/sitt/sine – „Ola besøker mora si.“ (seine eigene Mutter). Das vertiefst du später.',
      ],
      contrast: 'Im Deutschen steht „mein“ immer vorne. Im Norwegischen ist „huset mitt“ (wörtlich „das Haus mein“) die übliche Alltagsform.',
      examples: [
        { no: 'Broren min bor i Oslo.', de: 'Mein Bruder wohnt in Oslo.' },
        { no: 'Huset vårt er gammelt.', de: 'Unser Haus ist alt.' },
        { no: 'Er det boka di?', de: 'Ist das dein Buch?' },
      ],
      commonErrors: [{ wrong: 'bil min', right: 'bilen min', note: 'Nachgestelltes Possessiv braucht die bestimmte Form.' }],
    },
    (x) => [
      x.mc('huset ___ (mein)', ['min', 'mitt', 'mine', 'mi'], 1, { why: 'et hus → huset mitt.', cat: 'possessive', area: 'grammar' }),
      x.cloze('Bilene ___ er nye. (meine)', [['mine']], { why: 'Plural → mine.', cat: 'possessive' }),
      x.order('Huset vårt er gammelt', { translation: 'Unser Haus ist alt.', why: 'Bestimmte Form + Possessiv: huset vårt.', cat: 'possessive' }),
    ],
  ),
  topic(
    {
      id: 'g-preposisjoner',
      level: 'A1',
      order: 9,
      title: '„i“ oder „på“? (Präpositionen)',
      category: 'Präpositionen',
      skillId: 'g.prepositions',
      unlockLessonId: 'a1-01',
      rule: '„i“ für Länder, Städte und geschlossene Räume; „på“ für Flächen, Inseln, viele Institutionen und feste Wendungen.',
      explanation: [
        'i: i Norge, i Oslo, i huset, i bilen.',
        'på: på bordet, på jobb, på skolen, på kino, på butikken, auch bei vielen norwegischen Orten (på Hamar, på Lillehammer).',
        'Viele Verbindungen sind feste Wendungen – lerne sie am besten gleich mit einem Beispiel.',
      ],
      contrast: 'Deutsch „auf der Arbeit“ – Norwegisch „på jobb“ passt; aber „im Kino“ heißt „på kino“.',
      examples: [
        { no: 'Jeg bor i Norge.', de: 'Ich wohne in Norwegen.' },
        { no: 'Hun er på jobb.', de: 'Sie ist auf der Arbeit.' },
        { no: 'Vi går på kino.', de: 'Wir gehen ins Kino.' },
      ],
      commonErrors: [{ wrong: 'Jeg er i jobb.', right: 'Jeg er på jobb.', note: 'Feste Wendung: på jobb.' }],
    },
    (x) => [
      x.cloze('Jeg bor ___ Oslo og jobber ___ et kontor.', [['i'], ['på']], { why: 'Stadt → i; Arbeitsplatz/Büro → på.', cat: 'preposition' }, ['i', 'på', 'til']),
      x.mc('„Ich bin auf der Arbeit.“ → Jeg er ___ jobb.', ['i', 'på', 'til', 'med'], 1, { why: 'Feste Wendung: „på jobb“.', cat: 'preposition', area: 'grammar' }),
      x.mc('„Wir gehen ins Kino.“ → Vi går ___ kino.', ['i', 'på', 'til', 'inn'], 1, { why: 'Feste Wendung: „gå på kino“.', cat: 'preposition', area: 'grammar' }),
    ],
  ),
  topic(
    {
      id: 'g-modalverb',
      level: 'A1',
      order: 10,
      title: 'kan, må, vil, skal – Hilfsverben (Modalverben)',
      category: 'Modalverben',
      skillId: 'g.modal',
      unlockLessonId: 'a1-05',
      rule: 'vil, kan, må, skal, bør + Infinitiv ohne „å“.',
      explanation: [
        'vil (wollen), kan (können), må (müssen), skal (sollen/werden – Plan), bør (sollte).',
        'Danach steht der Infinitiv ohne „å“: „Jeg kan snakke litt norsk.“',
        '„skal“ drückt oft einen Plan aus: „Jeg skal flytte til Norge.“ – Ich werde nach Norwegen ziehen.',
      ],
      contrast: 'Wie im Deutschen bleibt der Infinitiv beim Modalverb – aber er steht direkt dahinter, nicht am Satzende: „Jeg vil bo i Norge“ (Ich will in Norwegen wohnen).',
      examples: [
        { no: 'Jeg vil bo i Norge.', de: 'Ich will in Norwegen wohnen.' },
        { no: 'Kan du hjelpe meg?', de: 'Kannst du mir helfen?' },
        { no: 'Vi må jobbe i morgen.', de: 'Wir müssen morgen arbeiten.' },
      ],
      commonErrors: [{ wrong: 'Jeg vil å lære norsk.', right: 'Jeg vil lære norsk.', note: 'Kein „å“ nach Modalverben.' }],
    },
    (x) => [
      x.cloze('Jeg kan ___ litt norsk. (snakke)', [['snakke']], { why: 'Modalverb + Infinitiv ohne „å“.', cat: 'modal_verb' }),
      x.order('Jeg vil bo i Norge', { also: ['I Norge vil jeg bo'], translation: 'Ich will in Norwegen wohnen.', why: 'Der Infinitiv folgt direkt auf das Modalverb.', cat: 'modal_verb' }),
      x.toNo('Kannst du mir helfen?', ['Kan du hjelpe meg?'], { why: 'Ja/Nein-Frage: Modalverb vorne; mir = meg.', cat: 'modal_verb', area: 'writing' }),
    ],
  ),
  topic(
    {
      id: 'g-v2',
      level: 'A1',
      order: 11,
      title: 'Das Verb steht an 2. Stelle (V2-Regel)',
      category: 'Satzstellung (V2)',
      skillId: 'g.v2',
      unlockLessonId: 'a1-06',
      rule: 'Im Hauptsatz steht das finite Verb an der zweiten Satzgliedposition.',
      explanation: [
        'Beispiel: „I morgen går jeg på jobb.“ Das finite Verb (går) steht im Hauptsatz an zweiter Satzgliedposition – auch wenn vorne eine Zeitangabe steht.',
        'Position 1 kann ein Subjekt, eine Zeitangabe, ein Ort oder ein Objekt sein. Danach folgt das Verb, dann (bei Inversion) das Subjekt.',
        'Konjunktionen wie og, men, eller zählen nicht als Position: „…, men i dag jobber jeg ikke.“',
      ],
      contrast: 'Das ist exakt wie im Deutschen („Morgen gehe ich zur Arbeit“). Unterschied: Mehrteilige Verben bleiben zusammen („Jeg står opp“), und im Nebensatz gibt es keine Verb-Endstellung.',
      examples: [
        { no: 'I morgen går jeg på jobb.', de: 'Morgen gehe ich zur Arbeit.' },
        { no: 'Om sommeren bor vi på hytta.', de: 'Im Sommer wohnen wir in der Hütte.' },
        { no: 'Norsk lærer jeg hver dag.', de: 'Norwegisch lerne ich jeden Tag.' },
      ],
      commonErrors: [{ wrong: 'I dag jeg jobber.', right: 'I dag jobber jeg.', note: 'Verb an Position 2.' }],
    },
    (x) => [
      x.order('I morgen går jeg på jobb', { translation: 'Morgen gehe ich zur Arbeit.', why: 'Zeitangabe – Verb – Subjekt.', cat: 'word_order_v2', also: ['Jeg går på jobb i morgen', 'På jobb går jeg i morgen'] }),
      x.findError('Nå jeg spiser frokost', 1, 'spiser (Nå spiser jeg frokost)', { fixed: 'Nå spiser jeg frokost', alsoAt: [2], why: 'Nach „Nå“ (jetzt) folgt das Verb.', cat: 'word_order_v2' }, WRONG_PLACE),
      x.toNo('Heute arbeite ich nicht.', ['I dag jobber jeg ikke.', 'Jeg jobber ikke i dag.'], { why: 'V2: „I dag jobber jeg …“; „ikke“ nach dem Subjekt.', cat: 'word_order_v2', area: 'writing', diff: 3 }),
    ],
  ),
  topic(
    {
      id: 'g-sporsmal',
      level: 'A1',
      order: 12,
      title: 'Fragen stellen',
      category: 'Fragen',
      skillId: 'g.questions',
      unlockLessonId: 'a1-07',
      rule: 'W-Frage: Fragewort – Verb – Subjekt. Ja/Nein-Frage: Verb – Subjekt.',
      explanation: [
        'Fragewörter: hva, hvem, hvor, når, hvordan, hvorfor, hvor mye, hvor mange, hvilken.',
        'Ja/Nein-Fragen beginnen mit dem Verb: „Bor du i Oslo?“',
        'Auf verneinte Fragen antwortet man widersprechend mit „jo“ (doch).',
      ],
      contrast: 'Identisch zur deutschen Satzstellung. Achtung bei „hvor“: Es bedeutet „wo“ und „wohin“.',
      examples: [
        { no: 'Hvorfor lærer du norsk?', de: 'Warum lernst du Norwegisch?' },
        { no: 'Bor du i Oslo?', de: 'Wohnst du in Oslo?' },
        { no: 'Hvor mye koster det?', de: 'Wie viel kostet das?' },
      ],
      commonErrors: [{ wrong: 'Hvor du bor?', right: 'Hvor bor du?', note: 'Verb direkt nach dem Fragewort.' }],
    },
    (x) => [
      x.order('Hvorfor lærer du norsk', { translation: 'Warum lernst du Norwegisch?', why: 'Fragewort – Verb – Subjekt.', cat: 'question' }),
      x.cloze('___ mye koster det?', [['Hvor']], { why: '„Hvor mye“ = wie viel.', cat: 'question' }),
      x.toNo('Wohnst du in Oslo?', ['Bor du i Oslo?'], { why: 'Ja/Nein-Frage: Verb zuerst.', cat: 'question', area: 'writing' }),
    ],
  ),
  topic(
    {
      id: 'g-perfektum',
      level: 'A2',
      order: 13,
      title: 'Vergangenheit mit „har“: har jobbet (Perfekt, Vorschau A2)',
      category: 'Zeitformen',
      skillId: 'g.perfect',
      unlockLessonId: 'a1-06',
      rule: 'har + Partizip: jobbe → har jobbet, spise → har spist, være → har vært.',
      explanation: [
        'Das Perfekt wird immer mit „har“ gebildet – auch bei Bewegungsverben: „Jeg har reist til Norge.“',
        'Partizip der großen Verbgruppe: Stamm + et (jobbe → jobbet, snakke → snakket). Andere Gruppen: spise → spist, bo → bodd. Starke Verben: drikke → drukket, gå → gått.',
        'Typischer Fehler: „Jeg har jobbe“ – nach „har“ steht das Partizip, nicht der Infinitiv: „Jeg har jobbet i dag.“',
      ],
      contrast: 'Im Deutschen „ich bin gefahren“ – im Norwegischen immer „har“: „jeg har kjørt“. Das Partizip steht nicht am Satzende: „Jeg har jobbet i hele dag.“',
      examples: [
        { no: 'Jeg har jobbet i dag.', de: 'Ich habe heute gearbeitet.' },
        { no: 'Har du spist?', de: 'Hast du gegessen?' },
        { no: 'Vi har vært i Bergen.', de: 'Wir sind in Bergen gewesen.' },
      ],
      commonErrors: [{ wrong: 'Jeg har jobbe i dag.', right: 'Jeg har jobbet i dag.', note: 'Nach „har“ steht das Partizip.' }],
    },
    (x) => [
      x.conj('å jobbe', 'arbeiten', [['Präsens', 'jobber'], ['Präteritum', 'jobbet'], ['Perfekt', 'har jobbet']], { why: 'jobbe – jobber – jobbet – har jobbet.', cat: 'verb_past' }),
      x.findError('Jeg har jobbe i dag', 2, 'jobbet', { why: 'Nach „har“ folgt das Partizip „jobbet“.', cat: 'verb_past' }),
      x.toNo('Hast du gegessen?', ['Har du spist?'], { why: 'Perfekt mit „har“; spise → spist.', cat: 'verb_past', area: 'writing' }),
    ],
  ),
  topic(
    {
      id: 'g-leddsetning',
      level: 'A2',
      order: 14,
      title: 'Sätze mit fordi, at, hvis (Nebensätze, Vorschau A2)',
      category: 'Nebensätze',
      skillId: 'g.subordinate',
      unlockLessonId: 'a1-07',
      rule: 'Kein Verb am Satzende. Satzadverbien wie „ikke“ stehen im Nebensatz vor dem finiten Verb.',
      explanation: [
        'Nebensätze werden mit at (dass), fordi (weil), når (wenn), da (als), hvis (falls), som (der/die/das) eingeleitet.',
        'Die Wortstellung ist wie im Hauptsatz ohne Inversion: „… fordi jeg vil bo i Norge.“',
        'Aber: „ikke“, „alltid“, „aldri“ rücken vor das Verb: „… fordi jeg ikke har tid.“',
        'Merksatz: „den gang da – hver gang når“. Einmal in der Vergangenheit steht „da“: „Da jeg kom til Norge, snakket jeg ikke norsk.“ (Als ich nach Norwegen kam, sprach ich kein Norwegisch.) Immer wenn, jetzt oder in der Zukunft steht „når“: „Når jeg kommer hjem, lager jeg mat.“ (Wenn ich nach Hause komme, koche ich.)',
      ],
      contrast: 'Deutsch: „weil ich keine Zeit habe“ (Verb am Ende). Norwegisch: „fordi jeg ikke har tid“ – Verb direkt nach Subjekt und „ikke“.',
      examples: [
        { no: 'Jeg lærer norsk fordi jeg vil bo i Norge.', de: 'Ich lerne Norwegisch, weil ich in Norwegen wohnen will.' },
        { no: 'Hun sier at hun ikke kommer.', de: 'Sie sagt, dass sie nicht kommt.' },
        { no: 'Når jeg er ferdig, ringer jeg deg.', de: 'Wenn ich fertig bin, rufe ich dich an.' },
      ],
      commonErrors: [{ wrong: '… fordi jeg har ikke tid.', right: '… fordi jeg ikke har tid.', note: 'Im Nebensatz steht „ikke“ vor dem Verb.' }],
    },
    (x) => [
      x.order('Jeg lærer norsk fordi jeg vil bo i Norge', { also: ['Fordi jeg vil bo i Norge, lærer jeg norsk'], translation: 'Ich lerne Norwegisch, weil ich in Norwegen wohnen will.', why: 'Kein Verb am Ende: „fordi jeg vil bo …“.', cat: 'subordinate_clause', diff: 3 }),
      // 0.15.4: own sentence – previously identical to lesson a2-06 (duplicate exercise in mixed sessions)
      x.mc('Welcher Nebensatz ist richtig? („…, dass er heute nicht kommt.“)', ['… at han kommer ikke i dag.', '… at ikke han kommer i dag.', '… at han ikke kommer i dag.', '… at han kommer i dag ikke.'], 2, { why: 'Im Nebensatz steht „ikke“ vor dem finiten Verb: „at han ikke kommer“.', cat: 'subordinate_clause', area: 'grammar', diff: 3 }),
    ],
  ),
];
