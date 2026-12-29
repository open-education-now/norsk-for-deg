/**
 * A1 lessons: introducing yourself, family, nouns, time, shopping, everyday life/V2, questions.
 * Created editorially; a review by a Norwegian teacher is recommended.
 */
import { exercises, vocab, WRONG_PLACE } from './builders.ts';
import type { VocabItem } from './schema.ts';

// ───────────────────────── a1-01 Introducing yourself ─────────────────────────
const v1 = vocab('a1-01', 'A1', 'Vorstellung & Beruf');
export const vocabA1_01: VocabItem[] = [
  v1('å jobbe', 'verb', null, 'arbeiten', { forms: ['å jobbe', 'jobber', 'jobbet', 'har jobbet'], ex: [['Jeg jobber som lærer.', 'Ich arbeite als Lehrer.']] }),
  v1('som', 'konj', null, 'als (bei Berufen); wie'),
  v1('lærer', 'subst', 'm', 'Lehrer, Lehrerin', { forms: ['en lærer', 'læreren', 'lærere', 'lærerne'] }),
  v1('ingeniør', 'subst', 'm', 'Ingenieur(in)', { forms: ['en ingeniør', 'ingeniøren', 'ingeniører', 'ingeniørene'] }),
  v1('elektriker', 'subst', 'm', 'Elektriker(in)', { forms: ['en elektriker', 'elektrikeren', 'elektrikere', 'elektrikerne'] }),
  v1('yrke', 'subst', 'n', 'Beruf', { forms: ['et yrke', 'yrket', 'yrker', 'yrkene'] }),
  v1('å lære', 'verb', null, 'lernen; lehren', { forms: ['å lære', 'lærer', 'lærte', 'har lært'], note: '„å lære“ bedeutet lernen und (mit Objekt-Person) lehren.' }),
  v1('å forstå', 'verb', null, 'verstehen', { forms: ['å forstå', 'forstår', 'forsto', 'har forstått'] }),
  v1('litt', 'adv', null, 'ein bisschen, etwas'),
  v1('men', 'konj', null, 'aber'),
  v1('gammel', 'adj', null, 'alt', { forms: ['gammel', 'gammelt', 'gamle'] }),
  v1('tretti', 'num', null, 'dreißig'),
  v1('førti', 'num', null, 'vierzig'),
  v1('hundre', 'num', null, 'hundert'),
  v1('språk', 'subst', 'n', 'Sprache', { forms: ['et språk', 'språket', 'språk', 'språkene'] }),
  v1('sykepleier', 'subst', 'm', 'Krankenpfleger(in), Pflegefachkraft', { forms: ['en sykepleier', 'sykepleieren', 'sykepleiere', 'sykepleierne'] }),
  v1('kokk', 'subst', 'm', 'Koch, Köchin', { forms: ['en kokk', 'kokken', 'kokker', 'kokkene'] }),
  v1('student', 'subst', 'm', 'Student(in)', { forms: ['en student', 'studenten', 'studenter', 'studentene'] }),
  v1('å studere', 'verb', null, 'studieren', { forms: ['å studere', 'studerer', 'studerte', 'har studert'] }),
  v1('arbeidsledig', 'adj', null, 'arbeitslos', { forms: ['arbeidsledig', 'arbeidsledig', 'arbeidsledige'] }),
];

const e1 = exercises({ prefix: 'a1-01', level: 'A1', skillId: 'a1.introduce', objective: 'Sich mit Alter, Herkunft, Beruf und Sprachen vorstellen', lessonId: 'a1-01' });

export const lessonA1_01 = {
  id: 'a1-01',
  level: 'A1',
  order: 6,
  title: 'Presentere seg',
  subtitle: 'Sich vorstellen: Alter, Beruf, Sprachen',
  topic: 'Vorstellung',
  skillIds: ['a1.introduce', 'g.prepositions'],
  objectives: ['Alter, Herkunft und Wohnort nennen', 'Den Beruf nennen (ohne Artikel!)', 'Sagen, welche Sprachen man spricht und lernt'],
  prerequisiteIds: ['a0-05'],
  estimatedMinutes: 20,
  intro: [
    { heading: 'Alter', body: '„Jeg er tretti år (gammel).“ – Ich bin dreißig (Jahre alt). Zehner: tretti (30), førti (40), femti (50), seksti (60), sytti (70), åtti (80), nitti (90), hundre (100). 31 = trettien.' },
    { heading: 'Beruf – ohne Artikel', body: 'Wie im Deutschen **steht beim Beruf kein Artikel**: „Jeg er lærer.“ (Ich bin Lehrer.) Alternativ: „Jeg jobber som elektriker.“ – Ich arbeite als Elektriker.' },
    { heading: 'Sprachen', body: '„Jeg snakker tysk og litt norsk.“ – Ich spreche Deutsch und ein bisschen Norwegisch. „Jeg lærer norsk.“ – Ich lerne Norwegisch. Wenn du etwas nicht verstehst: „Unnskyld, jeg forstår ikke.“' },
    { heading: 'Verbinden mit „men“', body: '„Jeg kommer fra Tyskland, men jeg bor i Norge.“ – Ich komme aus Deutschland, aber ich wohne in Norwegen. „men“ = aber, „og“ = und.' },
  ],
  examples: [
    { no: 'Jeg heter Silje og er tretti år.', de: 'Ich heiße Silje und bin dreißig.' },
    { no: 'Jeg jobber som elektriker.', de: 'Ich arbeite als Elektriker.' },
    { no: 'Hun er ingeniør.', de: 'Sie ist Ingenieurin.' },
    { no: 'Jeg lærer norsk, men jeg forstår ikke alt.', de: 'Ich lerne Norwegisch, aber ich verstehe nicht alles.' },
    { no: 'Hva jobber du med?', de: 'Was machst du beruflich?' },
  ],
  reading: {
    title: 'Hei, jeg heter Magnus',
    text: 'Hei! Jeg heter Magnus, og jeg er trettito år. Jeg kommer fra Tyskland, men nå bor jeg i Bergen. Jeg jobber som ingeniør. Jeg snakker tysk og engelsk, og jeg lærer norsk. Norsk er ikke så vanskelig! Kona mi heter Mira. Hun er sykepleier og jobber på et sykehus. Hun kommer fra Polen og snakker polsk, tysk og litt norsk. Vi har ingen barn. På mandager og onsdager går vi på norskkurs. Læreren vår heter Kari.',
    translation: 'Hallo! Ich heiße Magnus und bin zweiunddreißig Jahre alt. Ich komme aus Deutschland, aber jetzt wohne ich in Bergen. Ich arbeite als Ingenieur. Ich spreche Deutsch und Englisch, und ich lerne Norwegisch. Norwegisch ist nicht so schwer! Meine Frau heißt Mira. Sie ist Krankenpflegerin und arbeitet in einem Krankenhaus. Sie kommt aus Polen und spricht Polnisch, Deutsch und ein bisschen Norwegisch. Wir haben keine Kinder. Montags und mittwochs gehen wir zum Norwegischkurs. Unsere Lehrerin heißt Kari.',
  },
  vocabularyIds: vocabA1_01.map((v) => v.id),
  grammarTopicIds: ['g-preposisjoner'],
  exercises: [
    e1.mc('Wie sagst du korrekt „Ich bin Lehrer“?', ['Jeg er lærer.', 'Jeg har lærer.', 'Jeg lærer er.', 'Er jeg lærer.'], 0, { why: 'Beim Beruf steht kein Artikel: „Jeg er lærer.“', area: 'grammar', cat: 'gender_article' }),
    e1.toNo('Ich arbeite als Lehrer.', ['Jeg jobber som lærer.', 'Jeg arbeider som lærer.'], { why: '„als“ bei Berufen = „som“. „arbeide“ ist ein Synonym zu „jobbe“.' }),
    e1.toNo('Ich lerne ein bisschen Norwegisch.', ['Jeg lærer litt norsk.'], { why: 'lernen = lære → lærer; ein bisschen = litt.' }),
    e1.cloze('Jeg kommer fra Tyskland, ___ jeg bor i Norge.', [['men']], { why: '„men“ = aber.', cat: 'other' }, ['men', 'at', 'som']),
    e1.pairs(
      [
        ['tretti', '30'],
        ['førti', '40'],
        ['femti', '50'],
        ['åtti', '80'],
        ['hundre', '100'],
      ],
      { why: 'Die Zehner enden fast alle auf -ti.', cat: 'numbers' },
    ),
    e1.order('Jeg er tretti år gammel', { translation: 'Ich bin dreißig Jahre alt.', why: 'Wie im Deutschen: Ich – bin – dreißig – Jahre – alt.', cat: 'numbers' }),
    e1.toDe('Jeg forstår ikke.', ['Ich verstehe nicht.', 'Ich verstehe das nicht.', 'Das verstehe ich nicht.', 'Ich verstehe es nicht.'], { why: 'forstår = verstehe; ikke = nicht.' }),
    e1.mc('Lies den Text „Hei, jeg heter Magnus“. Wo wohnt Magnus jetzt?', ['In Deutschland', 'In Oslo', 'In Bergen', 'In Tromsø'], 2, { why: '„… men nå bor jeg i Bergen.“ – aber jetzt wohne ich in Bergen.', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e1.mc('Lies den Text „Hei, jeg heter Magnus“. Was ist Mira von Beruf?', ['Lehrerin', 'Krankenpflegerin', 'Ingenieurin', 'Studentin'], 1, { why: '„Hun er sykepleier og jobber på et sykehus.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e1.pairs(
      [
        ['språk', 'Sprache'],
        ['sykepleier', 'Krankenpfleger(in)'],
        ['kokk', 'Koch, Köchin'],
        ['student', 'Student(in)'],
        ['arbeidsledig', 'arbeitslos'],
      ],
      { why: 'Berufe und Lebenssituationen für die Vorstellung.' },
    ),
    e1.toNo('Sie studiert in Oslo.', ['Hun studerer i Oslo.'], { why: 'studieren = å studere → studerer; in = i.' }),
    e1.cloze('Jeg er ___ år gammel. (40)', [['førti', '40']], { why: '40 = førti.', cat: 'numbers' }),
  ],
  summary: 'Du kannst dich jetzt ausführlich vorstellen – mit Alter, Beruf und Sprachen. Das ist die Basis für jedes erste Gespräch in Norwegen.',
};

// ───────────────────────── a1-02 Family ─────────────────────────
const v2 = vocab('a1-02', 'A1', 'Familie');
export const vocabA1_02: VocabItem[] = [
  v2('familie', 'subst', 'm', 'Familie', { forms: ['en familie', 'familien', 'familier', 'familiene'] }),
  v2('mor', 'subst', 'f', 'Mutter', { forms: ['ei mor / en mor', 'mora / moren', 'mødre', 'mødrene'] }),
  v2('far', 'subst', 'm', 'Vater', { forms: ['en far', 'faren', 'fedre', 'fedrene'] }),
  v2('foreldre', 'subst', 'pl', 'Eltern', { forms: ['foreldre', 'foreldrene'] }),
  v2('bror', 'subst', 'm', 'Bruder', { forms: ['en bror', 'broren', 'brødre', 'brødrene'] }),
  v2('søster', 'subst', 'f', 'Schwester', { forms: ['ei søster / en søster', 'søstera / søsteren', 'søstre', 'søstrene'] }),
  v2('barn', 'subst', 'n', 'Kind', { forms: ['et barn', 'barnet', 'barn', 'barna / barnene'] }),
  v2('sønn', 'subst', 'm', 'Sohn', { forms: ['en sønn', 'sønnen', 'sønner', 'sønnene'] }),
  v2('datter', 'subst', 'f', 'Tochter', { forms: ['ei datter / en datter', 'dattera / datteren', 'døtre', 'døtrene'] }),
  v2('kone', 'subst', 'f', 'Ehefrau', { forms: ['ei kone / en kone', 'kona / konen', 'koner', 'konene'] }),
  v2('mann', 'subst', 'm', 'Mann; Ehemann', { forms: ['en mann', 'mannen', 'menn', 'mennene'] }),
  v2('samboer', 'subst', 'm', 'Lebensgefährte, Lebensgefährtin', { forms: ['en samboer', 'samboeren', 'samboere', 'samboerne'], note: 'In Norwegen sehr verbreitet.' }),
  v2('å ha', 'verb', null, 'haben', { forms: ['å ha', 'har', 'hadde', 'har hatt'] }),
  v2('min', 'det', null, 'mein (Possessiv)', { forms: ['min (en-Wörter)', 'mi (ei-Wörter, optional)', 'mitt (et-Wörter)', 'mine (Plural)'] }),
  v2('bestemor', 'subst', 'f', 'Großmutter', { forms: ['ei bestemor / en bestemor', 'bestemora / bestemoren', 'bestemødre', 'bestemødrene'] }),
  v2('bestefar', 'subst', 'm', 'Großvater', { forms: ['en bestefar', 'bestefaren', 'bestefedre', 'bestefedrene'] }),
  v2('onkel', 'subst', 'm', 'Onkel', { forms: ['en onkel', 'onkelen', 'onkler', 'onklene'] }),
  v2('tante', 'subst', 'f', 'Tante', { forms: ['ei tante / en tante', 'tanta / tanten', 'tanter', 'tantene'] }),
  v2('søsken', 'subst', 'pl', 'Geschwister', { forms: ['søsken', 'søsknene'] }),
  v2('gift', 'adj', null, 'verheiratet', { forms: ['gift', 'gift', 'gifte'], ex: [['Er du gift?', 'Bist du verheiratet?']] }),
];

const e2 = exercises({ prefix: 'a1-02', level: 'A1', skillId: 'a1.family', objective: 'Über die Familie sprechen und Possessivpronomen nutzen', lessonId: 'a1-02' });

export const lessonA1_02 = {
  id: 'a1-02',
  level: 'A1',
  order: 7,
  title: 'Familien',
  subtitle: 'Familie und Possessivpronomen',
  topic: 'Familie',
  skillIds: ['a1.family', 'g.possessive'],
  objectives: ['Familienmitglieder benennen', 'Possessivpronomen min/mitt/mine verwenden'],
  prerequisiteIds: ['a1-01'],
  estimatedMinutes: 20,
  intro: [
    { heading: 'Familienwörter', body: 'mor (Mutter), far (Vater), foreldre (Eltern), bror (Bruder), søster (Schwester), barn (Kind), sønn (Sohn), datter (Tochter), kone (Ehefrau), mann (Mann/Ehemann). „Samboer“ ist der Lebenspartner ohne Trauschein – in Norwegen sehr verbreitet.' },
    { heading: 'Mein, meine …', body: '**Das Possessivpronomen richtet sich nach dem Genus des Substantivs**: min (en-Wörter), mi (ei-Wörter, darf auch „min“ sein), mitt (et-Wörter), mine (Plural). Beispiel: min bror, mitt barn, mine foreldre.' },
    { heading: 'Typisch norwegisch: hinten', body: 'Im Alltag **steht das Possessivpronomen meistens nach dem Substantiv**, das dann in der bestimmten Form steht: „broren min“ (mein Bruder), „barnet mitt“ (mein Kind). „min bror“ ist ebenfalls richtig, klingt aber betonter.' },
    { heading: '„Ich habe …“', body: '„å ha“ (haben) → „har“: „Jeg har en bror og ei søster.“ „barn“ bleibt im Plural gleich: „to barn“ (zwei Kinder).' },
  ],
  examples: [
    { no: 'Jeg har en bror og ei søster.', de: 'Ich habe einen Bruder und eine Schwester.' },
    { no: 'Faren min bor i Bayern.', de: 'Mein Vater wohnt in Bayern.' },
    { no: 'Har du barn?', de: 'Hast du Kinder?' },
    { no: 'Foreldrene mine heter Hilde og Petter.', de: 'Meine Eltern heißen Hilde und Petter.' },
    { no: 'Datteren min er fem år.', de: 'Meine Tochter ist fünf Jahre alt.' },
  ],
  reading: {
    title: 'Familien til Ingrid',
    text: 'Ingrid bor i Trondheim med samboeren sin, Ola. De har to barn: en sønn og ei datter. Sønnen heter Emil og er sju år. Dattera heter Sofie og er fire år. Foreldrene til Ingrid bor i Ålesund. Ingrid har også en bror. Han heter Lars og er gift med Nina. De har ingen barn ennå. Hver sommer besøker familien besteforeldrene i Ålesund. Bestemor lager god mat, og bestefar fisker med Emil. Sofie leker med katten deres.',
    translation: 'Ingrid wohnt in Trondheim mit ihrem Lebensgefährten Ola. Sie haben zwei Kinder: einen Sohn und eine Tochter. Der Sohn heißt Emil und ist sieben Jahre alt. Die Tochter heißt Sofie und ist vier. Ingrids Eltern wohnen in Ålesund. Ingrid hat auch einen Bruder. Er heißt Lars und ist mit Nina verheiratet. Sie haben noch keine Kinder. Jeden Sommer besucht die Familie die Großeltern in Ålesund. Die Oma kocht gutes Essen, und der Opa angelt mit Emil. Sofie spielt mit der Katze der Großeltern.',
  },
  vocabularyIds: vocabA1_02.map((v) => v.id),
  grammarTopicIds: ['g-possessiv'],
  exercises: [
    e2.pairs(
      [
        ['mor', 'Mutter'],
        ['far', 'Vater'],
        ['bror', 'Bruder'],
        ['søster', 'Schwester'],
        ['barn', 'Kind'],
      ],
      { why: 'Die Kernfamilie auf Norwegisch.' },
    ),
    e2.cloze('Jeg ___ en bror og ei søster.', [['har']], { why: '„å ha“ → „har“ (habe).', cat: 'verb_present' }, ['har', 'er', 'heter']),
    e2.mc('„et barn“ – Wie heißt „mein Kind“?', ['min barn', 'mitt barn', 'mine barn', 'mi barn'], 1, { why: '„barn“ ist ein et-Wort → „mitt barn“ oder „barnet mitt“.', area: 'grammar', cat: 'possessive', skill: 'g.possessive' }),
    e2.toNo('Mein Vater wohnt in Bayern.', ['Faren min bor i Bayern.', 'Min far bor i Bayern.'], { why: 'Beide Stellungen sind korrekt; „faren min“ ist alltäglicher.', cat: 'possessive' }),
    e2.toNo('Ich habe zwei Kinder.', ['Jeg har to barn.'], { why: '„barn“ hat im Plural dieselbe Form: et barn – to barn.', cat: 'plural' }),
    e2.order('Søsteren min heter Astrid', { also: ['Astrid heter søsteren min'], translation: 'Meine Schwester heißt Astrid.', why: 'Bestimmte Form + Possessiv dahinter: „søsteren min“.', cat: 'possessive', skill: 'g.possessive' }),
    e2.findError('Broren mitt bor i Oslo', 1, 'min', { why: '„bror“ ist ein en-Wort → „broren min“.', cat: 'possessive', skill: 'g.possessive' }),
    e2.mc('Lies „Familien til Ingrid“. Wie alt ist Emil?', ['vier', 'fünf', 'sieben', 'acht'], 2, { why: '„Sønnen heter Emil og er sju år.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e2.mc('Lies „Familien til Ingrid“. Wer ist Lars?', ['Ingrids Vater', 'Ingrids Bruder', 'Olas Sohn', 'Ingrids Lebensgefährte'], 1, { why: '„Ingrid har også en bror. Han heter Lars …“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e2.pairs(
      [
        ['bestemor', 'Großmutter'],
        ['bestefar', 'Großvater'],
        ['onkel', 'Onkel'],
        ['tante', 'Tante'],
        ['søsken', 'Geschwister'],
      ],
      { why: 'Die erweiterte Familie.' },
    ),
    e2.toNo('Meine Großmutter wohnt in Ålesund.', ['Bestemora mi bor i Ålesund.', 'Bestemoren min bor i Ålesund.', 'Min bestemor bor i Ålesund.', 'Mi bestemor bor i Ålesund.'], { why: '„bestemor“ ist ein ei-Wort: „bestemora mi“ oder „bestemoren min“ – beides richtig.', cat: 'possessive', skill: 'g.possessive' }),
    e2.mc('Wie fragst du „Bist du verheiratet?“', ['Er du gift?', 'Har du gift?', 'Gift du er?', 'Er du gifte?'], 0, { why: 'Ja/Nein-Frage mit „være“: „Er du gift?“', cat: 'question' }),
  ],
  summary: 'Du kannst jetzt über deine Familie sprechen und kennst min/mitt/mine. Achte darauf, ob ein Wort en, ei oder et ist.',
};

// ───────────────────────── a1-03 Nouns ─────────────────────────
const v3 = vocab('a1-03', 'A1', 'Dinge & Orte');
export const vocabA1_03: VocabItem[] = [
  v3('bil', 'subst', 'm', 'Auto', { forms: ['en bil', 'bilen', 'biler', 'bilene'] }),
  v3('jente', 'subst', 'f', 'Mädchen', { forms: ['ei jente / en jente', 'jenta / jenten', 'jenter', 'jentene'] }),
  v3('gutt', 'subst', 'm', 'Junge', { forms: ['en gutt', 'gutten', 'gutter', 'guttene'] }),
  v3('hus', 'subst', 'n', 'Haus', { forms: ['et hus', 'huset', 'hus', 'husene'], ex: [['Jeg bor i et lite hus.', 'Ich wohne in einem kleinen Haus.']] }),
  v3('bok', 'subst', 'f', 'Buch', { forms: ['ei bok / en bok', 'boka / boken', 'bøker', 'bøkene'], note: 'Unregelmäßiger Plural.' }),
  v3('leilighet', 'subst', 'm', 'Wohnung', { forms: ['en leilighet', 'leiligheten', 'leiligheter', 'leilighetene'] }),
  v3('dør', 'subst', 'f', 'Tür', { forms: ['ei dør / en dør', 'døra / døren', 'dører', 'dørene'] }),
  v3('vindu', 'subst', 'n', 'Fenster', { forms: ['et vindu', 'vinduet', 'vinduer', 'vinduene'] }),
  v3('stol', 'subst', 'm', 'Stuhl', { forms: ['en stol', 'stolen', 'stoler', 'stolene'] }),
  v3('bord', 'subst', 'n', 'Tisch', { forms: ['et bord', 'bordet', 'bord', 'bordene'] }),
  v3('by', 'subst', 'm', 'Stadt', { forms: ['en by', 'byen', 'byer', 'byene'] }),
  v3('land', 'subst', 'n', 'Land', { forms: ['et land', 'landet', 'land', 'landene'] }),
  v3('stor', 'adj', null, 'groß', { forms: ['stor', 'stort', 'store'] }),
  v3('liten', 'adj', null, 'klein', { forms: ['liten', 'lita (f)', 'lite', 'små'] }),
  v3('ny', 'adj', null, 'neu', { forms: ['ny', 'nytt', 'nye'] }),
  v3('seng', 'subst', 'f', 'Bett', { forms: ['ei seng / en seng', 'senga / sengen', 'senger', 'sengene'] }),
  v3('sofa', 'subst', 'm', 'Sofa', { forms: ['en sofa', 'sofaen', 'sofaer', 'sofaene'] }),
  v3('lampe', 'subst', 'm', 'Lampe', { forms: ['en lampe', 'lampen', 'lamper', 'lampene'] }),
  v3('rom', 'subst', 'n', 'Zimmer, Raum', { forms: ['et rom', 'rommet', 'rom', 'rommene'] }),
  v3('gate', 'subst', 'f', 'Straße', { forms: ['ei gate / en gate', 'gata / gaten', 'gater', 'gatene'] }),
];

const e3 = exercises({ prefix: 'a1-03', level: 'A1', skillId: 'a1.nouns', objective: 'Genus und bestimmte Form von Substantiven bilden', lessonId: 'a1-03' });

export const lessonA1_03 = {
  id: 'a1-03',
  level: 'A1',
  order: 8,
  title: 'Substantiv',
  subtitle: 'en, ei, et – und der Artikel am Ende',
  topic: 'Substantive & Artikel',
  skillIds: ['a1.nouns', 'g.gender', 'g.definite', 'g.plural'],
  objectives: ['Die drei Genera erkennen', 'Die bestimmte Form bilden (bilen, huset)', 'Regelmäßige Pluralformen bilden'],
  prerequisiteIds: ['a1-02'],
  estimatedMinutes: 22,
  intro: [
    { heading: 'Drei Genera', body: 'Norwegisch hat drei Genera: maskulin (en bil), feminin (ei jente) und neutrum (et hus). In Bokmål darfst du bei femininen Wörtern statt „ei“ auch „en“ sagen – „en jente“ ist korrekt. **Das Genus musst du mit jedem Wort lernen**; es entspricht oft nicht dem Deutschen (et hus, aber: en bil).' },
    { heading: 'Der Artikel wandert nach hinten', body: '**Der bestimmte Artikel wird angehängt**: en bil → bilen (das Auto), et hus → huset (das Haus), ei jente → jenta oder jenten (das Mädchen). Das ist der größte Unterschied zum Deutschen.' },
    { heading: 'Plural', body: 'Regelmäßig: unbestimmt -er, bestimmt -ene: biler, bilene. **Einsilbige et-Wörter bleiben im unbestimmten Plural gleich**: et hus – to hus – husene. Es gibt Ausnahmen wie ei bok – bøker, en mann – menn.' },
    { heading: 'Adjektive passen sich an', body: '**Ein Adjektiv bekommt bei et-Wörtern meist ein -t und im Plural ein -e**: en stor bil, et stort hus, store biler. Ausnahmen: „liten“ → et lite hus, små hus. Das vertiefst du in der Grammatikakademie.' },
  ],
  examples: [
    { no: 'en bil – bilen – biler – bilene', de: 'ein Auto – das Auto – Autos – die Autos' },
    { no: 'et hus – huset – hus – husene', de: 'ein Haus – das Haus – Häuser – die Häuser' },
    { no: 'ei jente – jenta – jenter – jentene', de: 'ein Mädchen – das Mädchen – Mädchen – die Mädchen' },
    { no: 'Jeg bor i et lite hus.', de: 'Ich wohne in einem kleinen Haus.' },
    { no: 'Bilen er ny.', de: 'Das Auto ist neu.' },
    { no: 'Huset er stort og gammelt.', de: 'Das Haus ist groß und alt.' },
  ],
  reading: {
    title: 'Leiligheten min',
    text: 'Jeg bor i en liten leilighet i byen. Leiligheten har to rom og et lite kjøkken. I stua står det en sofa, et bord og to stoler. Soverommet er lite, men senga er stor og ny. Vinduet er stort, og jeg ser gata og mange biler. Døra er gammel. Jeg har mange bøker. Bøkene står på gulvet fordi jeg ikke har bokhylle. Kanskje kjøper jeg en på lørdag.',
    translation: 'Ich wohne in einer kleinen Wohnung in der Stadt. Die Wohnung hat zwei Zimmer und eine kleine Küche. Im Wohnzimmer stehen ein Sofa, ein Tisch und zwei Stühle. Das Schlafzimmer ist klein, aber das Bett ist groß und neu. Das Fenster ist groß, und ich sehe die Straße und viele Autos. Die Tür ist alt. Ich habe viele Bücher. Die Bücher stehen auf dem Boden, weil ich kein Bücherregal habe. Vielleicht kaufe ich am Samstag eins.',
  },
  vocabularyIds: vocabA1_03.map((v) => v.id),
  grammarTopicIds: ['g-genus', 'g-bestemt', 'g-plural', 'g-adjektiv'],
  exercises: [
    e3.mc('Welcher Artikel gehört zu „hus“?', ['en', 'ei', 'et'], 2, { why: 'Es heißt „et hus“ – ein Neutrum.', area: 'grammar', cat: 'gender_article', skill: 'g.gender' }),
    e3.noun('bil', 'Auto', [['en bil'], ['bilen'], ['biler'], ['bilene']], { why: 'Regelmäßiges en-Wort: -en, -er, -ene.', skill: 'g.definite' }),
    e3.noun('hus', 'Haus', [['et hus'], ['huset'], ['hus'], ['husene']], { why: 'Einsilbiges et-Wort: unbestimmter Plural ohne Endung.', skill: 'g.plural', cat: 'plural' }),
    e3.noun('jente', 'Mädchen', [['ei jente', 'en jente'], ['jenta', 'jenten'], ['jenter'], ['jentene']], { why: 'ei-Wort: jenta (oder jenten). Beides ist korrektes Bokmål.', skill: 'g.definite' }),
    e3.cloze('Jeg har en bil. ___ er ny.', [['Bilen']], { why: 'Wenn wir über ein bestimmtes Auto sprechen: „bilen“.', cat: 'definite_form', skill: 'g.definite' }),
    e3.toNo('Das Haus ist groß.', ['Huset er stort.'], { why: '„Das Haus“ = huset. „stor“ bekommt bei et-Wörtern ein -t: stort.', hints: ['groß = stor', 'et-Wort → Adjektiv mit -t'], cat: 'adjective', diff: 3 }),
    e3.findError('Jeg ser en hus', 2, 'et', { why: '„hus“ ist ein et-Wort: „et hus“.', cat: 'gender_article', skill: 'g.gender' }),
    e3.pairs(
      [
        ['bilen', 'das Auto'],
        ['huset', 'das Haus'],
        ['jenta', 'das Mädchen'],
        ['gutten', 'der Junge'],
        ['byen', 'die Stadt'],
      ],
      { why: 'Die bestimmte Form erkennst du an der Endung -en, -a oder -et.', cat: 'definite_form', skill: 'g.definite' },
    ),
    e3.mc('Lies „Leiligheten min“. Wo stehen die Bücher?', ['Im Regal', 'Auf dem Tisch', 'Auf dem Boden', 'Auf dem Sofa'], 2, { why: '„Bøkene står på gulvet …“ – auf dem Boden.', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e3.mc('Lies „Leiligheten min“. Wie ist das Bett?', ['klein und alt', 'groß und neu', 'klein und neu', 'groß und alt'], 1, { why: '„… men senga er stor og ny.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e3.noun('seng', 'Bett', [['ei seng', 'en seng'], ['senga', 'sengen'], ['senger'], ['sengene']], { why: 'ei-Wort: senga (oder sengen).', skill: 'g.definite' }),
    e3.toNo('Das Zimmer ist klein.', ['Rommet er lite.'], { why: '„et rom“ → „rommet“; „liten“ wird bei et-Wörtern zu „lite“.', cat: 'adjective', diff: 3 }),
  ],
  summary: 'Du kennst jetzt das Herz der norwegischen Grammatik: Genus und angehängter Artikel. Lerne Substantive ab jetzt immer mit en/ei/et.',
};

// ───────────────────────── a1-04 Time & days ─────────────────────────
const v4 = vocab('a1-04', 'A1', 'Zeit');
export const vocabA1_04: VocabItem[] = [
  v4('klokke', 'subst', 'f', 'Uhr', { forms: ['ei klokke / en klokke', 'klokka / klokken', 'klokker', 'klokkene'] }),
  v4('mandag', 'subst', 'm', 'Montag'),
  v4('tirsdag', 'subst', 'm', 'Dienstag'),
  v4('onsdag', 'subst', 'm', 'Mittwoch'),
  v4('torsdag', 'subst', 'm', 'Donnerstag'),
  v4('fredag', 'subst', 'm', 'Freitag'),
  v4('lørdag', 'subst', 'm', 'Samstag'),
  v4('søndag', 'subst', 'm', 'Sonntag'),
  v4('i dag', 'adv', null, 'heute'),
  v4('i morgen', 'adv', null, 'morgen'),
  v4('i går', 'adv', null, 'gestern'),
  v4('halv', 'adj', null, 'halb', { note: '„halv fire“ = 3:30 – wie im Deutschen!' }),
  v4('kvart', 'subst', 'm', 'Viertel', { note: 'kvart over = Viertel nach, kvart på = Viertel vor' }),
  v4('over', 'prep', null, 'über; nach (bei Uhrzeit)'),
  v4('på', 'prep', null, 'auf; vor (bei Uhrzeit); am (Wochentag)'),
  v4('uke', 'subst', 'f', 'Woche', { forms: ['ei uke / en uke', 'uka / uken', 'uker', 'ukene'] }),
  v4('måned', 'subst', 'm', 'Monat', { forms: ['en måned', 'måneden', 'måneder', 'månedene'] }),
  v4('helg', 'subst', 'f', 'Wochenende', { forms: ['ei helg / en helg', 'helga / helgen', 'helger', 'helgene'], note: '„i helgen“ = am (diesem) Wochenende' }),
  v4('minutt', 'subst', 'n', 'Minute', { forms: ['et minutt', 'minuttet', 'minutter', 'minuttene'] }),
  v4('tidlig', 'adj', null, 'früh', { forms: ['tidlig', 'tidlig', 'tidlige'] }),
];

const e4 = exercises({ prefix: 'a1-04', level: 'A1', skillId: 'a1.time', objective: 'Uhrzeiten und Wochentage verstehen', lessonId: 'a1-04' });

export const lessonA1_04 = {
  id: 'a1-04',
  level: 'A1',
  order: 9,
  title: 'Klokka og dagene',
  subtitle: 'Uhrzeit und Wochentage',
  topic: 'Zeit',
  skillIds: ['a1.time'],
  objectives: ['Nach der Uhrzeit fragen und sie angeben', 'Wochentage und Zeitangaben (i dag, i morgen) verwenden'],
  prerequisiteIds: ['a1-03'],
  estimatedMinutes: 20,
  intro: [
    { heading: 'Wie spät ist es?', body: '„Hva er klokka?“ oder „Hvor mye er klokka?“ – Antwort: „Klokka er tre.“ (Es ist drei Uhr.) „klokka“ und „klokken“ sind beide richtig.' },
    { heading: 'halb, Viertel, nach, vor', body: '„halv fire“ = 3:30 – genau wie das deutsche „halb vier“. „kvart over tre“ = 3:15, „kvart på fire“ = 3:45. „ti over tre“ = 3:10, „fem på halv fire“ = 3:25. Offiziell (Fahrpläne, Termine) wird oft die 24-Stunden-Zeit genutzt: „klokka 15.30“.' },
    { heading: 'Wochentage', body: 'mandag, tirsdag, onsdag, torsdag, fredag, lørdag, søndag – **kleingeschrieben!** „på mandag“ = am (kommenden) Montag, „på mandager“ = montags.' },
    { heading: 'Heute, morgen, gestern', body: '„i dag“ (heute), „i morgen“ (morgen), „i går“ (gestern). **Steht so eine Zeitangabe am Satzanfang, folgt sofort das Verb**: „I dag jobber jeg.“ – wie im Deutschen „Heute arbeite ich.“' },
  ],
  examples: [
    { no: 'Hva er klokka? – Klokka er halv fire.', de: 'Wie spät ist es? – Es ist halb vier.' },
    { no: 'Bussen går kvart over sju.', de: 'Der Bus fährt um Viertel nach sieben.' },
    { no: 'I dag er det mandag.', de: 'Heute ist Montag.' },
    { no: 'Vi ses på fredag!', de: 'Wir sehen uns am Freitag!' },
    { no: 'I morgen jobber jeg ikke.', de: 'Morgen arbeite ich nicht.' },
  ],
  reading: {
    title: 'Uka til Mehmet',
    text: 'Mehmet jobber på et hotell i Oslo. På mandager, tirsdager og onsdager jobber han fra klokka sju til tre. På torsdager begynner han klokka to og jobber til halv elleve om kvelden. Fredag er fridagen hans. Da trener han og handler mat. I helgene jobber han også, men bare fire timer. Søndag kveld ringer han til familien i Tyrkia. Han snakker lenge med mora si.',
    translation: 'Mehmet arbeitet in einem Hotel in Oslo. Montags, dienstags und mittwochs arbeitet er von sieben bis drei Uhr. Donnerstags fängt er um zwei an und arbeitet bis halb elf am Abend. Freitag ist sein freier Tag. Dann trainiert er und kauft Lebensmittel ein. An den Wochenenden arbeitet er auch, aber nur vier Stunden. Am Sonntagabend ruft er seine Familie in der Türkei an. Er spricht lange mit seiner Mutter.',
  },
  vocabularyIds: vocabA1_04.map((v) => v.id),
  grammarTopicIds: ['g-preposisjoner', 'g-negasjon'],
  exercises: [
    e4.pairs(
      [
        ['mandag', 'Montag'],
        ['onsdag', 'Mittwoch'],
        ['fredag', 'Freitag'],
        ['lørdag', 'Samstag'],
        ['søndag', 'Sonntag'],
      ],
      { why: 'Wochentage werden im Norwegischen kleingeschrieben.', cat: 'time' },
    ),
    e4.mc('„Klokka er halv fire.“ Wie spät ist es?', ['4:30', '3:30', '3:15', '4:15'], 1, { why: '„halv fire“ = halb vier = 3:30 – wie im Deutschen.', cat: 'time' }),
    e4.mc('Wie sagst du 7:15?', ['kvart på sju', 'kvart over sju', 'halv sju', 'sju og femten'], 1, { why: 'Viertel nach sieben = „kvart over sju“ (oder „kvart over syv“).', cat: 'time' }),
    e4.cloze('2:15 → Klokka er ___ over to.', [['kvart']], { why: '„kvart over to“ = Viertel nach zwei.', cat: 'time' }),
    e4.toNo('Heute ist Montag.', ['I dag er det mandag.', 'Det er mandag i dag.'], { why: 'Norwegisch braucht hier ein Subjekt „det“: „I dag er det mandag.“ – Verb an zweiter Stelle.', cat: 'word_order_v2', diff: 3 }),
    e4.toNo('Wie spät ist es?', ['Hva er klokka?', 'Hvor mye er klokka?', 'Hva er klokken?', 'Hvor mye er klokken?'], { why: 'Wörtlich „Was ist die Uhr?“.', cat: 'time' }),
    e4.order('I morgen jobber jeg', { also: ['Jeg jobber i morgen'], translation: 'Morgen arbeite ich.', why: 'Zeitangabe vorne → Verb an Position 2 → Subjekt (V2-Regel).', skill: 'g.v2' }),
    e4.toDe('på fredag', ['am Freitag', 'diesen Freitag', 'kommenden Freitag'], { why: '„på fredag“ = am (kommenden) Freitag.', cat: 'time' }),
    e4.mc('Lies „Uka til Mehmet“. Welcher Tag ist Mehmets freier Tag?', ['Montag', 'Donnerstag', 'Freitag', 'Sonntag'], 2, { why: '„Fredag er fridagen hans.“', area: 'reading', cat: 'time' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e4.mc('Lies „Uka til Mehmet“. Bis wann arbeitet Mehmet am Donnerstag?', ['15:00', '22:30', '21:30', '14:00'], 1, { why: '„… til halv elleve om kvelden“ = 22:30.', area: 'reading', cat: 'time' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e4.pairs(
      [
        ['måned', 'Monat'],
        ['helg', 'Wochenende'],
        ['minutt', 'Minute'],
        ['tidlig', 'früh'],
        ['uke', 'Woche'],
      ],
      { why: 'Zeitwörter für Termine und Pläne.', cat: 'time' },
    ),
    e4.toNo('Am Wochenende arbeite ich nicht.', ['I helgen jobber jeg ikke.', 'Jeg jobber ikke i helgen.'], { why: '„i helgen“ vorne → Verb an Position 2, „ikke“ nach dem Subjekt.', cat: 'word_order_v2', skill: 'g.v2', diff: 3 }),
  ],
  summary: 'Uhrzeit und Wochentage sitzen. Du hast außerdem gesehen, dass nach einer Zeitangabe am Satzanfang das Verb folgt – die V2-Regel.',
};

// ───────────────────────── a1-05 Shopping ─────────────────────────
const v5 = vocab('a1-05', 'A1', 'Einkaufen');
export const vocabA1_05: VocabItem[] = [
  v5('butikk', 'subst', 'm', 'Laden, Geschäft', { forms: ['en butikk', 'butikken', 'butikker', 'butikkene'] }),
  v5('brød', 'subst', 'n', 'Brot', { forms: ['et brød', 'brødet', 'brød', 'brødene'] }),
  v5('melk', 'subst', 'f', 'Milch', { forms: ['ei melk / en melk', 'melka / melken'] }),
  v5('ost', 'subst', 'm', 'Käse', { forms: ['en ost', 'osten', 'oster', 'ostene'] }),
  v5('egg', 'subst', 'n', 'Ei', { forms: ['et egg', 'egget', 'egg', 'eggene'] }),
  v5('eple', 'subst', 'n', 'Apfel', { forms: ['et eple', 'eplet', 'epler', 'eplene'] }),
  v5('kaffe', 'subst', 'm', 'Kaffee', { forms: ['en kaffe', 'kaffen'] }),
  v5('vann', 'subst', 'n', 'Wasser', { forms: ['et vann', 'vannet'] }),
  v5('å koste', 'verb', null, 'kosten', { forms: ['å koste', 'koster', 'kostet', 'har kostet'] }),
  v5('krone', 'subst', 'f', 'Krone (Währung)', { forms: ['ei krone / en krone', 'krona / kronen', 'kroner', 'kronene'] }),
  v5('å betale', 'verb', null, 'bezahlen', { forms: ['å betale', 'betaler', 'betalte', 'har betalt'] }),
  v5('kort', 'subst', 'n', 'Karte', { forms: ['et kort', 'kortet', 'kort', 'kortene'] }),
  v5('pose', 'subst', 'm', 'Tüte', { forms: ['en pose', 'posen', 'poser', 'posene'] }),
  v5('å kjøpe', 'verb', null, 'kaufen', { forms: ['å kjøpe', 'kjøper', 'kjøpte', 'har kjøpt'] }),
  v5('gjerne', 'adv', null, 'gern', { note: '„Jeg vil gjerne ha …“ = Ich hätte gern …' }),
  v5('dyr', 'adj', null, 'teuer', { forms: ['dyr', 'dyrt', 'dyre'], note: 'Auch: „et dyr“ = ein Tier.' }),
  v5('billig', 'adj', null, 'billig, günstig', { forms: ['billig', 'billig', 'billige'] }),
  v5('å trenge', 'verb', null, 'brauchen', { forms: ['å trenge', 'trenger', 'trengte', 'har trengt'] }),
  v5('smør', 'subst', 'n', 'Butter', { forms: ['et smør', 'smøret'] }),
  v5('kasse', 'subst', 'm', 'Kasse', { forms: ['en kasse', 'kassen', 'kasser', 'kassene'], note: 'Auch „ved kassa“ (ei-Form) ist üblich.' }),
];

const e5 = exercises({ prefix: 'a1-05', level: 'A1', skillId: 'a1.shopping', objective: 'Einkaufen, nach Preisen fragen und bezahlen', lessonId: 'a1-05' });

export const lessonA1_05 = {
  id: 'a1-05',
  level: 'A1',
  order: 10,
  title: 'Å handle',
  subtitle: 'Einkaufen, Preise, bezahlen',
  topic: 'Einkaufen',
  skillIds: ['a1.shopping', 'g.modal'],
  objectives: ['Lebensmittel benennen', 'Nach dem Preis fragen', 'Höflich etwas bestellen und bezahlen'],
  prerequisiteIds: ['a1-04'],
  estimatedMinutes: 20,
  intro: [
    { heading: 'Was kostet das?', body: '„Hva koster det?“ oder „Hvor mye koster det?“ – Antwort: „Det koster tretti kroner.“ Die Währung ist die norwegische Krone (NOK, „kr“).' },
    { heading: 'Höflich bestellen', body: '„Jeg vil gjerne ha en kaffe.“ – Ich hätte gern einen Kaffee. Oder: „Kan jeg få et brød, takk?“ – Kann ich ein Brot bekommen? „takk“ am Ende ersetzt das deutsche „bitte“.' },
    { heading: 'Modalverb + Infinitiv ohne „å“', body: 'Nach Modalverben wie vil (will), kan (kann), må (muss), skal (soll/werde) **steht der Infinitiv ohne „å“**: „Jeg vil kjøpe melk.“ – nicht „vil å kjøpe“.' },
    { heading: 'An der Kasse', body: '„Vil du ha pose?“ – Möchtest du eine Tüte? „Kan jeg betale med kort?“ – Kann ich mit Karte zahlen? In Norwegen wird fast überall mit Karte oder per App bezahlt.' },
  ],
  examples: [
    { no: 'Hvor mye koster osten?', de: 'Wie viel kostet der Käse?' },
    { no: 'Den koster femti kroner.', de: 'Er kostet fünfzig Kronen.' },
    { no: 'Jeg vil gjerne ha to epler.', de: 'Ich hätte gern zwei Äpfel.' },
    { no: 'Kan jeg betale med kort?', de: 'Kann ich mit Karte zahlen?' },
    { no: 'Nei takk, jeg trenger ikke pose.', de: 'Nein danke, ich brauche keine Tüte.' },
  ],
  reading: {
    title: 'I butikken',
    text: 'Lise handler etter jobb. Hun trenger brød, melk, ost og egg. Melka koster tjueto kroner, og brødet koster førtini. Osten er dyr i dag, så hun kjøper en liten ost. Hun vil også ha epler, men eplene er ikke gode. Ved kassa spør kassereren: «Trenger du pose?» «Nei takk, jeg har en.» Lise betaler med kort. Til sammen blir det to hundre og tolv kroner.',
    translation: 'Lise kauft nach der Arbeit ein. Sie braucht Brot, Milch, Käse und Eier. Die Milch kostet zweiundzwanzig Kronen, und das Brot kostet neunundvierzig. Der Käse ist heute teuer, also kauft sie einen kleinen Käse. Sie möchte auch Äpfel, aber die Äpfel sind nicht gut. An der Kasse fragt die Kassiererin: „Brauchst du eine Tüte?“ „Nein danke, ich habe eine.“ Lise zahlt mit Karte. Insgesamt macht das zweihundertzwölf Kronen.',
  },
  vocabularyIds: vocabA1_05.map((v) => v.id),
  grammarTopicIds: ['g-modalverb'],
  exercises: [
    e5.pairs(
      [
        ['brød', 'Brot'],
        ['melk', 'Milch'],
        ['ost', 'Käse'],
        ['eple', 'Apfel'],
        ['vann', 'Wasser'],
      ],
      { why: 'Grundwortschatz für den Supermarkt.' },
    ),
    e5.toNo('Was kostet das Brot?', ['Hva koster brødet?', 'Hvor mye koster brødet?'], { why: '„das Brot“ = brødet (bestimmte Form).', cat: 'definite_form' }),
    e5.cloze('Jeg vil ___ ha en kaffe, takk.', [['gjerne']], { why: '„Jeg vil gjerne ha …“ = Ich hätte gern …', cat: 'modal_verb', skill: 'g.modal' }, ['gjerne', 'veldig', 'mye']),
    e5.mc('Wie fragst du, ob du mit Karte zahlen kannst?', ['Kan jeg betale med kort?', 'Jeg betaler kort.', 'Betale kort jeg?', 'Har du kort?'], 0, { why: 'Ja/Nein-Frage: Verb zuerst – „Kan jeg betale med kort?“', cat: 'question' }),
    e5.toDe('Det er for dyrt.', ['Das ist zu teuer.', 'Es ist zu teuer.'], { why: '„for“ vor einem Adjektiv = zu. „dyrt“ ist die Form nach „det“.' }),
    e5.order('Kan jeg få en pose', { translation: 'Kann ich eine Tüte bekommen?', why: 'Ja/Nein-Frage: Modalverb zuerst, dann Subjekt.', cat: 'question' }),
    e5.noun('eple', 'Apfel', [['et eple'], ['eplet'], ['epler'], ['eplene']], { why: 'Auf -e endende Wörter: eple → eplet, epler, eplene.', cat: 'definite_form', skill: 'g.definite' }),
    e5.findError('Jeg vil å kjøpe melk', 2, 'streichen (Jeg vil kjøpe melk)', { fixed: 'Jeg vil kjøpe melk', why: 'Nach Modalverben (vil, kan, må, skal) **steht der Infinitiv ohne „å“**.', cat: 'modal_verb', skill: 'g.modal' }),
    e5.mc('Lies „I butikken“. Warum kauft Lise einen kleinen Käse?', ['Sie mag keinen Käse.', 'Der Käse ist heute teuer.', 'Der Laden hat nur kleine.', 'Sie hat keine Karte.'], 1, { why: '„Osten er dyr i dag, så hun kjøper en liten ost.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e5.mc('Lies „I butikken“. Wie bezahlt Lise?', ['mit Bargeld', 'mit Karte', 'mit einer App', 'gar nicht'], 1, { why: '„Lise betaler med kort.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e5.toNo('Ich brauche Butter.', ['Jeg trenger smør.'], { why: 'brauchen = å trenge → trenger; Butter = smør.' }),
    e5.cloze('Hvor mye ___ osten?', [['koster']], { why: '„Hvor mye koster …?“ – Wie viel kostet …?', cat: 'verb_present' }, ['koster', 'betaler', 'kjøper']),
  ],
  summary: 'Du kommst jetzt im Supermarkt zurecht: Waren, Preise, höfliche Bitten und Bezahlen.',
};

// ───────────────────────── a1-06 Everyday life & V2 ─────────────────────────
const v6 = vocab('a1-06', 'A1', 'Alltag');
export const vocabA1_06: VocabItem[] = [
  v6('å stå opp', 'verb', null, 'aufstehen', { forms: ['å stå opp', 'står opp', 'sto opp', 'har stått opp'] }),
  v6('å spise', 'verb', null, 'essen', { forms: ['å spise', 'spiser', 'spiste', 'har spist'] }),
  v6('å drikke', 'verb', null, 'trinken', { forms: ['å drikke', 'drikker', 'drakk', 'har drukket'] }),
  v6('å sove', 'verb', null, 'schlafen', { forms: ['å sove', 'sover', 'sov', 'har sovet'] }),
  v6('å gå', 'verb', null, 'gehen', { forms: ['å gå', 'går', 'gikk', 'har gått'] }),
  v6('å gjøre', 'verb', null, 'machen, tun', { forms: ['å gjøre', 'gjør', 'gjorde', 'har gjort'], note: 'Präsens unregelmäßig: gjør.' }),
  v6('å lese', 'verb', null, 'lesen', { forms: ['å lese', 'leser', 'leste', 'har lest'] }),
  v6('å trene', 'verb', null, 'trainieren', { forms: ['å trene', 'trener', 'trente', 'har trent'] }),
  v6('frokost', 'subst', 'm', 'Frühstück', { forms: ['en frokost', 'frokosten', 'frokoster', 'frokostene'] }),
  v6('middag', 'subst', 'm', 'Abendessen (warme Hauptmahlzeit)', { forms: ['en middag', 'middagen', 'middager', 'middagene'], note: 'Norwegischer „middag“ wird meist am Nachmittag/frühen Abend gegessen.' }),
  v6('jobb', 'subst', 'm', 'Arbeit, Job', { forms: ['en jobb', 'jobben', 'jobber', 'jobbene'], note: '„på jobb“ = bei der Arbeit / zur Arbeit' }),
  v6('morgen', 'subst', 'm', 'Morgen', { forms: ['en morgen', 'morgenen', 'morgener', 'morgenene'], note: '„om morgenen“ = morgens' }),
  v6('kveld', 'subst', 'm', 'Abend', { forms: ['en kveld', 'kvelden', 'kvelder', 'kveldene'] }),
  v6('etter', 'prep', null, 'nach'),
  v6('før', 'prep', null, 'vor'),
  v6('å dusje', 'verb', null, 'duschen', { forms: ['å dusje', 'dusjer', 'dusjet', 'har dusjet'] }),
  v6('å lage', 'verb', null, 'machen, zubereiten', { forms: ['å lage', 'lager', 'laget', 'har laget'], ex: [['Vi lager middag.', 'Wir kochen das Abendessen.']] }),
  v6('mat', 'subst', 'm', 'Essen, Lebensmittel', { forms: ['mat', 'maten'] }),
  v6('å vaske', 'verb', null, 'waschen, putzen', { forms: ['å vaske', 'vasker', 'vasket', 'har vasket'] }),
  v6('så', 'adv', null, 'dann, danach; so', { note: '„Først … så …“ = Zuerst … dann …' }),
];

const e6 = exercises({ prefix: 'a1-06', level: 'A1', skillId: 'a1.daily', objective: 'Den Tagesablauf im Präsens beschreiben (V2)', lessonId: 'a1-06' });

export const lessonA1_06 = {
  id: 'a1-06',
  level: 'A1',
  order: 11,
  title: 'Hverdagen',
  subtitle: 'Tagesablauf, Präsens und die V2-Regel',
  topic: 'Alltag',
  skillIds: ['a1.daily', 'g.verb_present', 'g.v2'],
  objectives: ['Den eigenen Tagesablauf beschreiben', 'Präsensformen bilden', 'Die V2-Regel anwenden'],
  prerequisiteIds: ['a1-05'],
  estimatedMinutes: 22,
  intro: [
    { heading: 'Präsens', body: 'Infinitiv + r: å spise → spiser, å lese → leser, å trene → trener. Endet der Infinitiv nicht auf -e, kommt nur -r dazu: å gå → går, å bo → bor. Ausnahmen musst du lernen: å være → er, å gjøre → gjør, å si → sier, å vite → vet.' },
    { heading: 'Die V2-Regel', body: '**Im Hauptsatz steht das konjugierte Verb immer an zweiter Stelle** – genau wie im Deutschen: „Jeg står opp klokka sju.“ → „Klokka sju står jeg opp.“ (Um sieben stehe ich auf.) Was vorne steht, kann ein Wort oder eine ganze Wortgruppe sein.' },
    { heading: 'Unterschied zum Deutschen', body: '**Das kleine Wort (opp, av, på …) wandert nicht ans Satzende wie im Deutschen**, sondern bleibt vorn beim Verb: „Jeg står opp klokka sju“, nicht „Jeg står klokka sju opp“. Nur kurze Wörter wie das Subjekt oder „ikke“ können dazwischen stehen: „Klokka sju står jeg opp“, „Jeg står ikke opp“. Und: Norwegisch hat kein Verb am Satzende im Nebensatz – das lernst du später.' },
    { heading: 'Imperativ', body: '**Der Imperativ ist der Infinitiv ohne -e**: spis! (iss!), les! (lies!), gå! (geh!). Diese Formen siehst du oft in Arbeitsanweisungen.' },
  ],
  examples: [
    { no: 'Jeg står opp klokka sju.', de: 'Ich stehe um sieben Uhr auf.' },
    { no: 'Etter frokost går jeg på jobb.', de: 'Nach dem Frühstück gehe ich zur Arbeit.' },
    { no: 'Om kvelden trener jeg.', de: 'Abends trainiere ich.' },
    { no: 'Hva gjør du i dag?', de: 'Was machst du heute?' },
    { no: 'Vi spiser middag klokka fem.', de: 'Wir essen um fünf zu Abend.' },
  ],
  reading: {
    title: 'En vanlig dag',
    text: 'Jeg står opp klokka halv sju. Først drikker jeg kaffe, og så spiser jeg frokost. Klokka åtte går jeg på jobb. Etter jobb trener jeg, og om kvelden leser jeg en bok. Jeg legger meg klokka elleve. I helgene er dagen annerledes. På lørdager sover jeg lenge, til klokka ni. Så dusjer jeg og lager en stor frokost med egg og brød. Om ettermiddagen går jeg en tur med en venn. Om kvelden lager vi middag sammen og ser en film.',
    translation: 'Ich stehe um halb sieben auf. Zuerst trinke ich Kaffee, und dann frühstücke ich. Um acht gehe ich zur Arbeit. Nach der Arbeit trainiere ich, und abends lese ich ein Buch. Um elf gehe ich ins Bett. An den Wochenenden ist der Tag anders. Samstags schlafe ich lange, bis neun Uhr. Dann dusche ich und mache ein großes Frühstück mit Eiern und Brot. Am Nachmittag gehe ich mit einem Freund spazieren. Am Abend kochen wir zusammen und sehen einen Film.',
  },
  vocabularyIds: vocabA1_06.map((v) => v.id),
  grammarTopicIds: ['g-v2', 'g-verb-presens', 'g-perfektum'],
  exercises: [
    e6.conj('å spise', 'essen', [['Infinitiv', 'spise', 'å spise'], ['Präsens', 'spiser'], ['Imperativ', 'spis']], { why: 'Präsens = Infinitiv + r; Imperativ = Infinitiv ohne -e.', skill: 'g.verb_present' }),
    e6.conj('å gjøre', 'machen, tun', [['Infinitiv', 'gjøre', 'å gjøre'], ['Präsens', 'gjør'], ['Imperativ', 'gjør']], { why: '„gjøre“ ist unregelmäßig: Präsens „gjør“.', skill: 'g.verb_present' }),
    e6.cloze('Jeg ___ opp klokka sju.', [['står']], { why: '„å stå opp“ → „står opp“; „opp“ bleibt beim Verb.', cat: 'verb_present', skill: 'g.verb_present' }),
    e6.order('Klokka sju står jeg opp', { translation: 'Um sieben stehe ich auf.', why: 'Zeitangabe vorne → Verb an Position 2 → Subjekt.', skill: 'g.v2', also: ['Jeg står opp klokka sju'] }),
    e6.findError('I dag jeg jobber hjemme', 2, 'jobber (I dag jobber jeg hjemme)', { fixed: 'I dag jobber jeg hjemme', alsoAt: [3], why: 'V2: Nach „I dag“ muss sofort das Verb kommen.', cat: 'word_order_v2', skill: 'g.v2' }, WRONG_PLACE),
    e6.toNo('Nach dem Frühstück lese ich.', ['Etter frokost leser jeg.', 'Etter frokosten leser jeg.'], { why: '„Etter frokost“ steht vorne → Verb „leser“ an Position 2.', cat: 'word_order_v2', skill: 'g.v2', diff: 3 }),
    e6.mc('Welcher Satz ist richtig?', ['I kveld jeg trener.', 'I kveld trener jeg.', 'Trener i kveld jeg.', 'Jeg i kveld trener.'], 1, { why: 'V2: „I kveld“ (Pos. 1) – „trener“ (Pos. 2) – „jeg“.', area: 'grammar', cat: 'word_order_v2', skill: 'g.v2' }),
    e6.mc('Lies „En vanlig dag“. Was macht die Person nach der Arbeit?', ['Sie liest.', 'Sie trainiert.', 'Sie schläft.', 'Sie frühstückt.'], 1, { why: '„Etter jobb trener jeg“ – nach der Arbeit trainiere ich.', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e6.mc('Lies „En vanlig dag“. Was macht die Person am Samstagmorgen?', ['Sie trainiert.', 'Sie schläft lange.', 'Sie geht zur Arbeit.', 'Sie liest ein Buch.'], 1, { why: '„På lørdager sover jeg lenge, til klokka ni.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e6.pairs(
      [
        ['å dusje', 'duschen'],
        ['å lage', 'zubereiten, machen'],
        ['mat', 'Essen'],
        ['å vaske', 'waschen, putzen'],
        ['så', 'dann'],
      ],
      { why: 'Wörter für den Tagesablauf.' },
    ),
    e6.toNo('Dann dusche ich.', ['Så dusjer jeg.', 'Deretter dusjer jeg.', 'Etterpå dusjer jeg.', 'Da dusjer jeg.'], { why: '„Så“ steht vorne → Verb an Position 2: „Så dusjer jeg.“', cat: 'word_order_v2', skill: 'g.v2', diff: 3 }),
    e6.findError('Om kvelden vi lager middag', 2, 'lager (Om kvelden lager vi middag)', { fixed: 'Om kvelden lager vi middag', alsoAt: [3], why: 'V2: Nach „Om kvelden“ kommt sofort das Verb.', cat: 'word_order_v2', skill: 'g.v2' }, WRONG_PLACE),
  ],
  summary: 'Du kannst deinen Alltag beschreiben und kennst die V2-Regel – eine der wichtigsten Regeln überhaupt, und für Deutschsprachige zum Glück vertraut.',
};

// ───────────────────────── a1-07 Questions ─────────────────────────
const v7 = vocab('a1-07', 'A1', 'Fragen');
export const vocabA1_07: VocabItem[] = [
  v7('hvem', 'pron', null, 'wer'),
  v7('når', 'adv', null, 'wann'),
  v7('hvorfor', 'adv', null, 'warum'),
  v7('hvor mye', 'phrase', null, 'wie viel'),
  v7('hvilken', 'det', null, 'welcher, welche, welches', { forms: ['hvilken (en/ei)', 'hvilket (et)', 'hvilke (Plural)'] }),
  v7('jo', 'interj', null, 'doch (Antwort auf verneinte Frage)'),
  v7('kanskje', 'adv', null, 'vielleicht'),
  v7('selvfølgelig', 'adv', null, 'natürlich, selbstverständlich'),
  v7('å spørre', 'verb', null, 'fragen', { forms: ['å spørre', 'spør', 'spurte', 'har spurt'] }),
  v7('å svare', 'verb', null, 'antworten', { forms: ['å svare', 'svarer', 'svarte', 'har svart'] }),
  v7('spørsmål', 'subst', 'n', 'Frage', { forms: ['et spørsmål', 'spørsmålet', 'spørsmål', 'spørsmålene'] }),
  v7('fordi', 'konj', null, 'weil'),
  v7('eller', 'konj', null, 'oder'),
  v7('å vite', 'verb', null, 'wissen', { forms: ['å vite', 'vet', 'visste', 'har visst'], note: 'Präsens unregelmäßig: vet.' }),
  v7('tid', 'subst', 'm', 'Zeit', { forms: ['en tid', 'tiden', 'tider', 'tidene'], ex: [['Har du tid i dag?', 'Hast du heute Zeit?']] }),
  v7('hvor lenge', 'phrase', null, 'wie lange'),
  v7('hvor gammel', 'phrase', null, 'wie alt'),
  v7('noen', 'pron', null, 'jemand; einige'),
  v7('ingen', 'pron', null, 'niemand; kein(e)'),
  v7('alle', 'pron', null, 'alle'),
];

const e7 = exercises({ prefix: 'a1-07', level: 'A1', skillId: 'a1.questions', objective: 'W-Fragen und Ja/Nein-Fragen stellen und verneinen', lessonId: 'a1-07' });

export const lessonA1_07 = {
  id: 'a1-07',
  level: 'A1',
  order: 12,
  title: 'Spørsmål',
  subtitle: 'Fragen stellen und beantworten',
  topic: 'Fragen',
  skillIds: ['a1.questions', 'g.questions', 'g.negation'],
  objectives: ['W-Fragen stellen', 'Ja/Nein-Fragen bilden', 'Mit „jo“ widersprechen'],
  prerequisiteIds: ['a1-06'],
  estimatedMinutes: 20,
  intro: [
    { heading: 'Fragewörter', body: 'hva (was), hvem (wer), hvor (wo/wohin), når (wann), hvordan (wie), hvorfor (warum), hvor mye (wie viel), hvor mange (wie viele), hvilken/hvilket/hvilke (welche). Fast alle beginnen mit „hv“ – das h ist stumm.' },
    { heading: 'W-Fragen', body: '**Fragewort – Verb – Subjekt**, wie im Deutschen: „Hvor bor du?“ (Wo wohnst du?) „Når kommer bussen?“ (Wann kommt der Bus?)' },
    { heading: 'Ja/Nein-Fragen', body: '**Das Verb steht vorne**: „Snakker du norsk?“ – Sprichst du Norwegisch? Antwort: „Ja.“ / „Nei.“ **Bei einer verneinten Frage widersprichst du mit „jo“** – wie das deutsche „doch“: „Snakker du ikke norsk? – Jo, litt!“' },
    { heading: 'Begründen mit „fordi“', body: '„Hvorfor lærer du norsk? – Fordi jeg vil bo i Norge.“ Im Nebensatz mit „fordi“ steht das Verb nicht am Ende wie im Deutschen – **aber „ikke“ rückt vor das Verb**: „fordi jeg ikke har tid“.' },
  ],
  examples: [
    { no: 'Hvor bor du?', de: 'Wo wohnst du?' },
    { no: 'Snakker du norsk? – Ja, litt.', de: 'Sprichst du Norwegisch? – Ja, ein bisschen.' },
    { no: 'Har du ikke tid? – Jo!', de: 'Hast du keine Zeit? – Doch!' },
    { no: 'Hvorfor lærer du norsk?', de: 'Warum lernst du Norwegisch?' },
    { no: 'Fordi jeg vil jobbe i Norge.', de: 'Weil ich in Norwegen arbeiten will.' },
    { no: 'Hvor kommer du fra?', de: 'Woher kommst du?' },
  ],
  reading: {
    title: 'Et intervju på norskkurset',
    text: 'Læreren spør, og Amir svarer.\n\nLærer: Hvor kommer du fra?\nAmir: Jeg kommer fra Syria.\nLærer: Hvor lenge har du vært i Norge?\nAmir: I to år.\nLærer: Hvorfor lærer du norsk?\nAmir: Fordi jeg vil jobbe som elektriker.\nLærer: Snakker du ikke engelsk?\nAmir: Jo, litt. Men jeg vil snakke norsk med kollegaene mine.\nLærer: Hvilket språk snakker du hjemme?\nAmir: Arabisk.\nLærer: Når har du tid til lekser?\nAmir: Om kvelden, når barna sover.\nLærer: Takk, Amir!',
    translation: 'Die Lehrerin fragt, und Amir antwortet.\n\nLehrerin: Woher kommst du?\nAmir: Ich komme aus Syrien.\nLehrerin: Wie lange bist du schon in Norwegen?\nAmir: Seit zwei Jahren.\nLehrerin: Warum lernst du Norwegisch?\nAmir: Weil ich als Elektriker arbeiten will.\nLehrerin: Sprichst du kein Englisch?\nAmir: Doch, ein bisschen. Aber ich will mit meinen Kollegen Norwegisch sprechen.\nLehrerin: Welche Sprache sprichst du zu Hause?\nAmir: Arabisch.\nLehrerin: Wann hast du Zeit für Hausaufgaben?\nAmir: Abends, wenn die Kinder schlafen.\nLehrerin: Danke, Amir!',
  },
  vocabularyIds: vocabA1_07.map((v) => v.id),
  grammarTopicIds: ['g-sporsmal', 'g-leddsetning'],
  exercises: [
    e7.pairs(
      [
        ['hvem', 'wer'],
        ['når', 'wann'],
        ['hvorfor', 'warum'],
        ['hvor', 'wo'],
        ['hva', 'was'],
      ],
      { why: 'Fast alle Fragewörter beginnen mit „hv“.', cat: 'question' },
    ),
    e7.mc('„Snakker du ikke tysk?“ – „___! Jeg er fra Tyskland.“', ['Ja', 'Jo', 'Nei', 'Du'], 1, { why: 'Auf eine verneinte Frage widerspricht man mit „jo“ (= doch).', cat: 'question', skill: 'g.questions' }),
    e7.order('Hvor bor du', { translation: 'Wo wohnst du?', why: '**Fragewort – Verb – Subjekt**.', cat: 'question', skill: 'g.questions' }),
    e7.order('Snakker du norsk', { translation: 'Sprichst du Norwegisch?', why: 'Ja/Nein-Frage: Verb an Position 1.', cat: 'question', skill: 'g.questions' }),
    e7.toNo('Wann kommst du?', ['Når kommer du?'], { why: 'wann = når; **Fragewort – Verb – Subjekt**.', cat: 'question' }),
    e7.cloze('___ heter du? – Jeg heter Ola.', [['Hva']], { why: '„Hva heter du?“ – Wie heißt du?', cat: 'question' }, ['Hva', 'Hvem', 'Hvor']),
    e7.toNo('Ich spreche kein Norwegisch.', ['Jeg snakker ikke norsk.'], { why: '„kein“ vor Sprachen = „ikke“ nach dem Verb.', cat: 'negation', skill: 'g.negation' }),
    e7.findError('Hvor du bor', 1, 'bor (Hvor bor du?)', { fixed: 'Hvor bor du?', alsoAt: [2], why: 'Nach dem Fragewort kommt sofort das Verb.', cat: 'word_order_v2', skill: 'g.questions' }, WRONG_PLACE),
    e7.mc('Lies das Interview auf dem Norwegischkurs. Warum lernt Amir Norwegisch?', ['Er will studieren.', 'Er will als Elektriker arbeiten.', 'Seine Frau ist Norwegerin.', 'Er mag Sprachen.'], 1, { why: '„Fordi jeg vil jobbe som elektriker.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e7.mc('Lies das Interview auf dem Norwegischkurs. Wann macht Amir Hausaufgaben?', ['morgens', 'abends, wenn die Kinder schlafen', 'in der Mittagspause', 'am Wochenende'], 1, { why: '„Om kvelden, når barna sover.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e7.toNo('Weißt du, wann der Bus kommt?', ['Vet du når bussen kommer?'], { why: 'wissen = å vite → vet. Im Nebensatz bleibt die Wortstellung „når bussen kommer“.', cat: 'question', diff: 3 }),
    e7.mc('„Vil du ha kaffe ___ te?“ – Du lässt die Wahl zwischen beidem. Welches Wort passt?', ['eller', 'og', 'men', 'fordi'], 0, { why: '„eller“ = oder: Kaffee oder Tee? „og“ (und) hieße: beides zusammen.' }),
  ],
  summary: 'Du kannst jetzt Fragen stellen, beantworten und mit „jo“ widersprechen. Damit kannst du in einfachen Gesprächen aktiv mitmachen.',
};

export const vocabA1: VocabItem[] = [...vocabA1_01, ...vocabA1_02, ...vocabA1_03, ...vocabA1_04, ...vocabA1_05, ...vocabA1_06, ...vocabA1_07];
export const lessonsA1 = [lessonA1_01, lessonA1_02, lessonA1_03, lessonA1_04, lessonA1_05, lessonA1_06, lessonA1_07];
