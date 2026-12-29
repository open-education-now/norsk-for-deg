/**
 * Additional lessons (0.13.0) – one per level A1–C1, each at the end of the level:
 * weather & clothing (A1), bank & money (A2), health system (B1), politics & society (B2),
 * debate & argumentation (C1).
 * They build on the last lesson of their level; the next level stays reachable as before
 * (anyone who is already further along is not sent back – see domain/next-lesson.ts).
 * Created editorially; a review by a Norwegian teacher is recommended.
 */
import { exercises, vocab, WRONG_PLACE } from './builders.ts';
import type { VocabItem } from './schema.ts';

const READ = 'Leseverstehen: Wähle die richtige Antwort.';

// ───────────────────────── a1-08 Weather & clothing ─────────────────────────
const va1 = vocab('a1-08', 'A1', 'Wetter & Kleidung');
export const vocabA1_08: VocabItem[] = [
  va1('regn', 'subst', 'n', 'Regen', { forms: ['et regn', 'regnet'] }),
  va1('vind', 'subst', 'm', 'Wind', { forms: ['en vind', 'vinden', 'vinder', 'vindene'] }),
  va1('sky', 'subst', 'm', 'Wolke', { forms: ['en sky', 'skyen', 'skyer', 'skyene'] }),
  va1('grad', 'subst', 'm', 'Grad (Temperatur)', { forms: ['en grad', 'graden', 'grader', 'gradene'], ex: [['Det er minus fem grader.', 'Es sind minus fünf Grad.']] }),
  va1('tåke', 'subst', 'f', 'Nebel', { forms: ['ei tåke / en tåke', 'tåka / tåken'] }),
  va1('paraply', 'subst', 'm', 'Regenschirm', { forms: ['en paraply', 'paraplyen', 'paraplyer', 'paraplyene'] }),
  va1('jakke', 'subst', 'f', 'Jacke', { forms: ['ei jakke / en jakke', 'jakka / jakken', 'jakker', 'jakkene'] }),
  va1('lue', 'subst', 'f', 'Mütze', { forms: ['ei lue / en lue', 'lua / luen', 'luer', 'luene'] }),
  va1('skjerf', 'subst', 'n', 'Schal', { forms: ['et skjerf', 'skjerfet', 'skjerf', 'skjerfene'] }),
  va1('vott', 'subst', 'm', 'Fäustling, Handschuh (ohne Finger)', { forms: ['en vott', 'votten', 'votter', 'vottene'] }),
  va1('støvel', 'subst', 'm', 'Stiefel', { forms: ['en støvel', 'støvelen', 'støvler', 'støvlene'] }),
  va1('vår', 'subst', 'm', 'Frühling', { forms: ['en vår', 'våren', 'vårer', 'vårene'], note: 'Nicht verwechseln mit „vår“ = unser.' }),
  va1('sommer', 'subst', 'm', 'Sommer', { forms: ['en sommer', 'sommeren', 'somrer', 'somrene'] }),
  va1('høst', 'subst', 'm', 'Herbst', { forms: ['en høst', 'høsten', 'høster', 'høstene'] }),
  va1('vinter', 'subst', 'm', 'Winter', { forms: ['en vinter', 'vinteren', 'vintrer', 'vintrene'], ex: [['Om vinteren er det mørkt.', 'Im Winter ist es dunkel.']] }),
  va1('værmelding', 'subst', 'f', 'Wetterbericht', { forms: ['ei værmelding / en værmelding', 'værmeldinga / værmeldingen', 'værmeldinger', 'værmeldingene'] }),
  va1('temperatur', 'subst', 'm', 'Temperatur', { forms: ['en temperatur', 'temperaturen', 'temperaturer', 'temperaturene'] }),
  va1('overskyet', 'adj', null, 'bewölkt', { forms: ['overskyet'] }),
  va1('våt', 'adj', null, 'nass', { forms: ['våt', 'vått', 'våte'] }),
  va1('tørr', 'adj', null, 'trocken', { forms: ['tørr', 'tørt', 'tørre'] }),
  va1('å blåse', 'verb', null, 'wehen; windig sein', { forms: ['å blåse', 'blåser', 'blåste', 'har blåst'], ex: [['Det blåser mye i dag.', 'Heute ist es sehr windig.']] }),
  va1('å fryse', 'verb', null, 'frieren', { forms: ['å fryse', 'fryser', 'frøs', 'har frosset'] }),
];

const ea1 = exercises({ prefix: 'a1-08', level: 'A1', skillId: 'a1.weather', objective: 'Über das Wetter sprechen und passende Kleidung nennen', lessonId: 'a1-08' });

export const lessonA1_08 = {
  id: 'a1-08',
  level: 'A1',
  order: 13,
  title: 'Været og klærne',
  subtitle: 'Wetter, Jahreszeiten, Kleidung',
  topic: 'Wetter & Kleidung',
  skillIds: ['a1.weather'],
  objectives: ['Das Wetter beschreiben', 'Jahreszeiten und Temperaturen nennen', 'Sagen, welche Kleidung man braucht'],
  prerequisiteIds: ['a1-07'],
  estimatedMinutes: 20,
  intro: [
    { heading: 'Wetter mit „det“', body: 'Wie im Deutschen „es“: „Det regner.“ (Es regnet.) „Det snør.“ (Es schneit.) „Det blåser.“ (Es ist windig – wörtlich: es bläst.) **Wetter-Sätze beginnen mit „det“.**' },
    { heading: 'Adjektiv nach „det er“', body: 'Nach „det er“ bekommt das Adjektiv ein **-t**: „Det er kaldt.“ (Es ist kalt.) „Det er varmt.“ (Es ist warm.) „Det er vått ute.“ (Es ist nass draußen.)' },
    { heading: 'Jahreszeiten', body: 'vår (Frühling), sommer, høst (Herbst), vinter. „Om vinteren“ heißt „im Winter“ (immer wieder), „i vinter“ heißt „diesen Winter“.' },
    { heading: 'Temperatur', body: '„Det er pluss tre grader.“ / „Det er minus ti grader.“ Nach Zahlen steht der Plural: **én grad, to grader**. Im Norden ist es im Winter oft lange dunkel, im Sommer dafür die ganze Nacht hell.' },
  ],
  examples: [
    { no: 'Det regner i dag.', de: 'Es regnet heute.' },
    { no: 'Det er kaldt, minus åtte grader.', de: 'Es ist kalt, minus acht Grad.' },
    { no: 'I morgen blåser det mye.', de: 'Morgen ist es sehr windig.' },
    { no: 'Om sommeren er det lyst hele natten.', de: 'Im Sommer ist es die ganze Nacht hell.' },
    { no: 'Jeg fryser. Hvor er lua mi?', de: 'Ich friere. Wo ist meine Mütze?' },
  ],
  reading: {
    title: 'En melding fra Kari',
    text: 'Hei, Ola! Hvordan er været i Bergen i dag? Her i Tromsø er det kaldt. Det er minus ti grader, og det snør. Jeg har på meg lue, skjerf, votter og gode støvler. I går var det tåke, og i morgen blåser det mye, sier værmeldingen. Om vinteren er det mørkt her, men jeg liker snøen. Om sommeren er det lyst hele natten. Hos deg regner det kanskje? Husk paraplyen og en varm jakke! Hilsen Kari',
    translation: 'Hallo, Ola! Wie ist das Wetter heute in Bergen? Hier in Tromsø ist es kalt. Es sind minus zehn Grad, und es schneit. Ich trage Mütze, Schal, Fäustlinge und gute Stiefel. Gestern war es neblig, und morgen wird es sehr windig, sagt der Wetterbericht. Im Winter ist es hier dunkel, aber ich mag den Schnee. Im Sommer ist es die ganze Nacht hell. Bei dir regnet es vielleicht? Denk an den Regenschirm und eine warme Jacke! Gruß, Kari',
  },
  vocabularyIds: vocabA1_08.map((v) => v.id),
  grammarTopicIds: ['g-det-formell', 'g-adjektiv'],
  exercises: [
    ea1.pairs(
      [
        ['regn', 'Regen'],
        ['vind', 'Wind'],
        ['sky', 'Wolke'],
        ['tåke', 'Nebel'],
        ['grad', 'Grad'],
      ],
      { why: 'Die wichtigsten Wetterwörter.' },
    ),
    ea1.mc('Wie sagt man „Es regnet.“?', ['Det regner.', 'Den regner.', 'Han regner.', 'Er regner.'], 0, { why: 'Wetter-Sätze beginnen mit „det“ – wie das deutsche „es“.', cat: 'pronoun' }),
    ea1.cloze('___ snør i Tromsø.', [['Det']], { why: 'Wetter: „Det snør.“ – Es schneit.', cat: 'pronoun' }, ['Det', 'Den', 'Han']),
    ea1.mc('„Det er ___ i dag.“ – Welche Form passt?', ['kald', 'kaldt', 'kalde'], 1, { why: 'Nach „det er“ steht das Adjektiv mit -t: kaldt, varmt, vått.', cat: 'adjective' }),
    ea1.toNo('Es ist kalt heute.', ['Det er kaldt i dag.', 'I dag er det kaldt.'], { why: '„kalt“ nach „det er“ = kaldt (mit -t).', cat: 'adjective' }),
    ea1.order('I morgen blåser det mye', { also: ['Det blåser mye i morgen'], translation: 'Morgen ist es sehr windig.', why: 'V2-Regel: Zeitangabe vorne → Verb an zweiter Stelle, dann „det“.', cat: 'word_order_v2', skill: 'g.v2' }),
    ea1.toDe('Om vinteren er det mørkt.', ['Im Winter ist es dunkel.'], { why: '„om vinteren“ = im Winter (jedes Jahr).' }),
    ea1.cloze('Det regner. Husk ___!', [['paraplyen']], { why: 'Bei Regen brauchst du den Regenschirm: paraplyen.', cat: 'vocabulary' }, ['paraplyen', 'lua', 'støvelen']),
    ea1.findError('Det er minus ti grad i dag', 4, 'grader', { why: 'Nach Zahlen steht der Plural: én grad, ti grader.', cat: 'plural' }),
    ea1.mc('Lies „En melding fra Kari“. Wie ist das Wetter heute in Tromsø?', ['warm und sonnig', 'kalt, minus zehn Grad, es schneit', 'neblig und windig', 'es regnet'], 1, { why: '„Det er minus ti grader, og det snør.“', area: 'reading' }, READ),
    ea1.mc('Lies „En melding fra Kari“. Woran soll Ola denken?', ['an Mütze und Schal', 'an Regenschirm und eine warme Jacke', 'an gute Stiefel', 'an den Wetterbericht'], 1, { why: '„Husk paraplyen og en varm jakke!“', area: 'reading' }, READ),
    ea1.pairs(
      [
        ['vår', 'Frühling'],
        ['sommer', 'Sommer'],
        ['høst', 'Herbst'],
        ['vinter', 'Winter'],
        ['værmelding', 'Wetterbericht'],
      ],
      { why: 'Die Jahreszeiten – „vår“ heißt auch „unser“; der Zusammenhang hilft.' },
    ),
    ea1.toNo('Ich friere.', ['Jeg fryser.'], { why: 'frieren = å fryse → jeg fryser.', cat: 'verb_present' }),
  ],
  summary: 'Du kannst jetzt über das Wetter sprechen, Temperaturen nennen und sagen, was du anziehst. Ein perfektes Thema für Small Talk!',
};

// ───────────────────────── a2-07 Bank & money ─────────────────────────
const va2 = vocab('a2-07', 'A2', 'Bank & Geld');
export const vocabA2_07: VocabItem[] = [
  va2('bank', 'subst', 'm', 'Bank (Geldinstitut)', { forms: ['en bank', 'banken', 'banker', 'bankene'] }),
  va2('konto', 'subst', 'm', 'Konto', { forms: ['en konto', 'kontoen', 'kontoer', 'kontoene'] }),
  va2('brukskonto', 'subst', 'm', 'Girokonto', { forms: ['en brukskonto', 'brukskontoen', 'brukskontoer', 'brukskontoene'] }),
  va2('sparekonto', 'subst', 'm', 'Sparkonto', { forms: ['en sparekonto', 'sparekontoen', 'sparekontoer', 'sparekontoene'] }),
  va2('kontonummer', 'subst', 'n', 'Kontonummer', { forms: ['et kontonummer', 'kontonummeret', 'kontonumre', 'kontonumrene'] }),
  va2('bankkort', 'subst', 'n', 'Bankkarte', { forms: ['et bankkort', 'bankkortet', 'bankkort', 'bankkortene'] }),
  va2('nettbank', 'subst', 'm', 'Onlinebanking', { forms: ['en nettbank', 'nettbanken', 'nettbanker', 'nettbankene'] }),
  va2('minibank', 'subst', 'm', 'Geldautomat', { forms: ['en minibank', 'minibanken', 'minibanker', 'minibankene'] }),
  va2('penger', 'subst', 'pl', 'Geld', { forms: ['penger', 'pengene'], note: 'Nur Plural: „Pengene er borte.“' }),
  va2('kontanter', 'subst', 'pl', 'Bargeld', { forms: ['kontanter', 'kontantene'], note: 'Nur Plural.' }),
  va2('mynt', 'subst', 'm', 'Münze', { forms: ['en mynt', 'mynten', 'mynter', 'myntene'] }),
  va2('seddel', 'subst', 'm', 'Geldschein', { forms: ['en seddel', 'seddelen', 'sedler', 'sedlene'] }),
  va2('regning', 'subst', 'm', 'Rechnung (im Alltag)', { forms: ['en regning', 'regningen', 'regninger', 'regningene'] }),
  va2('faktura', 'subst', 'm', 'Rechnung (mit Kontonummer und KID)', { forms: ['en faktura', 'fakturaen', 'fakturaer', 'fakturaene'] }),
  va2('forfallsdato', 'subst', 'm', 'Fälligkeitsdatum', { forms: ['en forfallsdato', 'forfallsdatoen', 'forfallsdatoer', 'forfallsdatoene'] }),
  va2('kvittering', 'subst', 'm', 'Quittung, Beleg', { forms: ['en kvittering', 'kvitteringen', 'kvitteringer', 'kvitteringene'] }),
  va2('lån', 'subst', 'n', 'Kredit, Darlehen', { forms: ['et lån', 'lånet', 'lån', 'lånene'] }),
  va2('rente', 'subst', 'm', 'Zins', { forms: ['en rente', 'renten', 'renter', 'rentene'] }),
  va2('gebyr', 'subst', 'n', 'Gebühr', { forms: ['et gebyr', 'gebyret', 'gebyrer', 'gebyrene'] }),
  va2('saldo', 'subst', 'm', 'Kontostand', { forms: ['en saldo', 'saldoen', 'saldoer', 'saldoene'] }),
  va2('svindel', 'subst', 'm', 'Betrug', { forms: ['en svindel', 'svindelen'] }),
  va2('passord', 'subst', 'n', 'Passwort', { forms: ['et passord', 'passordet', 'passord', 'passordene'] }),
  va2('å overføre', 'verb', null, 'überweisen', { forms: ['å overføre', 'overfører', 'overførte', 'har overført'] }),
  va2('å låne', 'verb', null, 'leihen, borgen; einen Kredit aufnehmen', { forms: ['å låne', 'låner', 'lånte', 'har lånt'] }),
  va2('å ta ut', 'phrase', null, '(Geld) abheben', { ex: [['Jeg tar ut penger i minibanken.', 'Ich hebe Geld am Automaten ab.']] }),
  va2('å sette inn', 'phrase', null, '(Geld) einzahlen'),
];

const ea2 = exercises({ prefix: 'a2-07', level: 'A2', skillId: 'a2.money', objective: 'Bankgeschäfte erledigen und Rechnungen sicher bezahlen', lessonId: 'a2-07' });

export const lessonA2_07 = {
  id: 'a2-07',
  level: 'A2',
  order: 20,
  title: 'I banken',
  subtitle: 'Konto, Karte, Rechnungen bezahlen',
  topic: 'Bank & Geld',
  skillIds: ['a2.money', 'g.preterite'],
  objectives: ['Ein Konto eröffnen und Bankwörter verstehen', 'Rechnungen im Onlinebanking bezahlen', 'Betrugsversuche erkennen'],
  prerequisiteIds: ['a2-06'],
  estimatedMinutes: 25,
  intro: [
    { heading: 'Konto und Karte', body: 'In Norwegen läuft fast alles über die Bank: Gehalt, Miete, Einkäufe. Du bekommst meist eine „brukskonto“ (Girokonto), ein „bankkort“ und Zugang zur „nettbank“. Zum Einloggen nutzt man in Norwegen meist „BankID“.' },
    { heading: 'Rechnungen bezahlen', body: 'Eine „faktura“ enthält Kontonummer, Betrag, „KID-nummer“ (Kundennummer für die Zahlung) und „forfallsdato“ (Fälligkeitsdatum). **Bezahle vor dem Fälligkeitsdatum**, sonst kommt ein „gebyr“ (Gebühr) dazu.' },
    { heading: 'Geld abheben und einzahlen', body: '„å ta ut penger“ = Geld abheben, „å sette inn penger“ = Geld einzahlen. „Penger“ und „kontanter“ (Bargeld) gibt es nur im Plural: „Pengene ligger i banken.“' },
    { heading: 'Achtung: Betrug', body: '**Deine Bank fragt nie nach Passwort oder Code** – weder am Telefon noch per E-Mail oder SMS. Solche Nachrichten sind „svindel“ (Betrug).' },
  ],
  examples: [
    { no: 'Jeg vil gjerne åpne en konto.', de: 'Ich möchte gern ein Konto eröffnen.' },
    { no: 'Hva er saldoen på kontoen min?', de: 'Wie ist der Stand auf meinem Konto?' },
    { no: 'Jeg betalte regningen i nettbanken i går.', de: 'Ich habe die Rechnung gestern im Onlinebanking bezahlt.' },
    { no: 'Hvor er nærmeste minibank?', de: 'Wo ist der nächste Geldautomat?' },
    { no: 'Renten på lånet er høy.', de: 'Der Zins für den Kredit ist hoch.' },
  ],
  reading: {
    title: 'Ingrids første bankkonto',
    text: 'Da Ingrid flyttet til Norge, trengte hun en bankkonto. Hun bestilte time i banken og tok med seg pass og arbeidskontrakt. Rådgiveren var hyggelig. – Du får en brukskonto og en sparekonto, sa han. Lønnen kommer inn på brukskontoen, og regningene betaler du i nettbanken. Ingrid fikk også et bankkort og en kode. – Ikke gi koden til noen, sa rådgiveren. Banken spør aldri om passordet ditt på telefon eller e-post. Det kan være svindel.\n\nFørste måned betalte Ingrid husleia med en faktura. Hun skrev inn kontonummeret, beløpet og KID-nummeret og passet på forfallsdatoen. Nå bruker hun nesten aldri kontanter. Hun betaler med kort eller med mobilen. Men når hun besøker bestemoren sin i Kristiansund, tar hun ut litt penger i minibanken. Bestemoren liker nemlig mynter og sedler best. Hver måned overfører Ingrid tusen kroner til sparekontoen. Hun vil spare til en ny sykkel.',
    translation: 'Als Ingrid nach Norwegen zog, brauchte sie ein Bankkonto. Sie machte einen Termin bei der Bank und nahm Pass und Arbeitsvertrag mit. Der Berater war freundlich. – Du bekommst ein Girokonto und ein Sparkonto, sagte er. Das Gehalt kommt auf das Girokonto, und die Rechnungen bezahlst du im Onlinebanking. Ingrid bekam auch eine Bankkarte und einen Code. – Gib den Code niemandem, sagte der Berater. Die Bank fragt nie am Telefon oder per E-Mail nach deinem Passwort. Das kann Betrug sein.\n\nIm ersten Monat bezahlte Ingrid die Miete mit einer Rechnung. Sie gab die Kontonummer, den Betrag und die KID-Nummer ein und achtete auf das Fälligkeitsdatum. Jetzt benutzt sie fast nie Bargeld. Sie bezahlt mit Karte oder mit dem Handy. Aber wenn sie ihre Großmutter in Kristiansund besucht, hebt sie am Automaten etwas Geld ab. Die Großmutter mag nämlich Münzen und Scheine am liebsten. Jeden Monat überweist Ingrid tausend Kronen auf das Sparkonto. Sie will für ein neues Fahrrad sparen.',
  },
  vocabularyIds: vocabA2_07.map((v) => v.id),
  grammarTopicIds: [],
  exercises: [
    ea2.pairs(
      [
        ['konto', 'Konto'],
        ['regning', 'Rechnung'],
        ['lån', 'Kredit'],
        ['rente', 'Zins'],
        ['gebyr', 'Gebühr'],
      ],
      { why: 'Grundwörter für die Bank.' },
    ),
    ea2.mc('Was macht man an einem „minibank“?', ['Geld abheben', 'Briefe abgeben', 'Medikamente kaufen', 'Fahrkarten kaufen'], 0, { why: '„minibank“ = Geldautomat.' }),
    ea2.cloze('Jeg trenger kontanter, så jeg ___ penger i minibanken.', [['tar ut']], { why: '„å ta ut penger“ = Geld abheben.', cat: 'vocabulary' }, ['tar ut', 'setter inn', 'låner']),
    ea2.toNo('Ich bezahle die Rechnung im Onlinebanking.', ['Jeg betaler regningen i nettbanken.', 'Jeg betaler fakturaen i nettbanken.'], { why: 'die Rechnung = regningen/fakturaen; im Onlinebanking = i nettbanken.', cat: 'definite_form' }),
    ea2.toDe('Banken spør aldri om passordet ditt.', ['Die Bank fragt nie nach deinem Passwort.', 'Die Bank fragt nie nach deinem Kennwort.', 'Die Bank fragt niemals nach deinem Passwort.'], { why: '„å spørre om“ = fragen nach; „passordet ditt“ = dein Passwort.' }),
    ea2.order('Hver måned overfører Ingrid penger til sparekontoen', { also: ['Ingrid overfører penger til sparekontoen hver måned', 'Ingrid overfører hver måned penger til sparekontoen', 'Til sparekontoen overfører Ingrid penger hver måned'], translation: 'Jeden Monat überweist Ingrid Geld auf das Sparkonto.', why: 'V2-Regel: „Hver måned“ steht vorne, das Verb folgt an zweiter Stelle.', cat: 'word_order_v2', skill: 'g.v2' }),
    ea2.mc('„Da Ingrid flyttet til Norge, ___ hun en bankkonto.“', ['trenger', 'trengte', 'har trengt', 'trenge'], 1, { why: 'Abgeschlossene Handlung in der Vergangenheit mit „da“ → Präteritum: trengte.', cat: 'verb_past', skill: 'g.preterite' }),
    ea2.findError('Jeg har to bankkonto', 3, 'bankkontoer', { why: 'Plural von „konto“: kontoer – also „to bankkontoer“.', cat: 'plural' }),
    ea2.mc('Lies „Ingrids første bankkonto“. Was soll Ingrid niemandem geben?', ['ihre Kontonummer', 'ihren Code', 'ihren Arbeitsvertrag', 'ihre Adresse'], 1, { why: '„Ikke gi koden til noen.“', area: 'reading' }, READ),
    ea2.mc('Lies „Ingrids første bankkonto“. Warum hebt Ingrid manchmal Bargeld ab?', ['für die Miete', 'für Besuche bei ihrer Großmutter, die Münzen und Scheine mag', 'für den Bus', 'für den Urlaub'], 1, { why: '„Bestemoren liker nemlig mynter og sedler best.“', area: 'reading' }, READ),
    ea2.mc('Lies „Ingrids første bankkonto“. Wofür spart Ingrid?', ['für ein neues Fahrrad', 'für ein Auto', 'für eine Reise', 'für eine Wohnung'], 0, { why: '„Hun vil spare til en ny sykkel.“', area: 'reading' }, READ),
    ea2.mc('Eine SMS: „Banken din: Kontoen er sperret. Logg inn her og skriv passordet ditt.“ Was ist das wahrscheinlich?', ['ein normaler Service der Bank', 'Betrug (svindel)', 'eine Rechnung', 'ein Kreditangebot'], 1, { why: 'Banken fragen nie per SMS oder E-Mail nach dem Passwort.' }),
    ea2.cloze('Husk å betale fakturaen før ___!', [['forfallsdatoen']], { why: 'Vor dem Fälligkeitsdatum bezahlen – sonst kostet es eine Gebühr.', cat: 'vocabulary' }, ['forfallsdatoen', 'saldoen', 'renten']),
  ],
  summary: 'Du kannst jetzt ein Konto eröffnen, Rechnungen bezahlen und erkennst Betrugsversuche. Damit hast du einen wichtigen Teil des Alltags in Norwegen im Griff.',
};

// ───────────────────────── b1-06 Health system ─────────────────────────
const vb1 = vocab('b1-06', 'B1', 'Gesundheitssystem');
export const vocabB1_06: VocabItem[] = [
  vb1('legevakt', 'subst', 'm', 'ärztlicher Notdienst', { forms: ['en legevakt', 'legevakten', 'legevakter', 'legevaktene'], note: 'Telefon 116 117.' }),
  vb1('sykehus', 'subst', 'n', 'Krankenhaus', { forms: ['et sykehus', 'sykehuset', 'sykehus', 'sykehusene'] }),
  vb1('henvisning', 'subst', 'm', 'Überweisung (zum Facharzt)', { forms: ['en henvisning', 'henvisningen', 'henvisninger', 'henvisningene'] }),
  vb1('å henvise', 'verb', null, 'überweisen (an einen Facharzt)', { forms: ['å henvise', 'henviser', 'henviste', 'har henvist'] }),
  vb1('spesialist', 'subst', 'm', 'Facharzt, Fachärztin', { forms: ['en spesialist', 'spesialisten', 'spesialister', 'spesialistene'] }),
  vb1('innkalling', 'subst', 'm', 'Einbestellung, Termin-Brief', { forms: ['en innkalling', 'innkallingen', 'innkallinger', 'innkallingene'] }),
  vb1('venteliste', 'subst', 'm', 'Warteliste', { forms: ['en venteliste', 'ventelisten', 'ventelister', 'ventelistene'] }),
  vb1('fritt sykehusvalg', 'phrase', null, 'freie Krankenhauswahl', { id: 'v.fritt_behandlingsvalg.phrase' }),
  vb1('egenandel', 'subst', 'm', 'Eigenanteil, Zuzahlung', { forms: ['en egenandel', 'egenandelen', 'egenandeler', 'egenandelene'] }),
  vb1('frikort', 'subst', 'n', 'Befreiungskarte (keine Zuzahlungen mehr)', { forms: ['et frikort', 'frikortet', 'frikort', 'frikortene'] }),
  vb1('helsestasjon', 'subst', 'm', 'Gesundheitsstation (für Kinder, Schwangere)', { forms: ['en helsestasjon', 'helsestasjonen', 'helsestasjoner', 'helsestasjonene'] }),
  vb1('tannlege', 'subst', 'm', 'Zahnarzt, Zahnärztin', { forms: ['en tannlege', 'tannlegen', 'tannleger', 'tannlegene'] }),
  vb1('pasient', 'subst', 'm', 'Patient(in)', { forms: ['en pasient', 'pasienten', 'pasienter', 'pasientene'] }),
  vb1('pårørende', 'subst', 'm', 'Angehörige(r)', { forms: ['en pårørende', 'den pårørende', 'pårørende', 'de pårørende'] }),
  vb1('journal', 'subst', 'm', 'Krankenakte', { forms: ['en journal', 'journalen', 'journaler', 'journalene'] }),
  vb1('taushetsplikt', 'subst', 'm', 'Schweigepflicht', { forms: ['en taushetsplikt', 'taushetsplikten'] }),
  vb1('tolk', 'subst', 'm', 'Dolmetscher(in)', { forms: ['en tolk', 'tolken', 'tolker', 'tolkene'] }),
  vb1('behandling', 'subst', 'm', 'Behandlung', { forms: ['en behandling', 'behandlingen', 'behandlinger', 'behandlingene'] }),
  vb1('diagnose', 'subst', 'm', 'Diagnose', { forms: ['en diagnose', 'diagnosen', 'diagnoser', 'diagnosene'] }),
  vb1('blodprøve', 'subst', 'm', 'Blutprobe', { forms: ['en blodprøve', 'blodprøven', 'blodprøver', 'blodprøvene'] }),
  vb1('ambulanse', 'subst', 'm', 'Krankenwagen', { forms: ['en ambulanse', 'ambulansen', 'ambulanser', 'ambulansene'] }),
  vb1('nødnummer', 'subst', 'n', 'Notrufnummer', { forms: ['et nødnummer', 'nødnummeret', 'nødnumre', 'nødnumrene'], note: '113 = medizinischer Notruf, 112 = Polizei, 110 = Feuerwehr.' }),
  vb1('akutt', 'adj', null, 'akut', { forms: ['akutt', 'akutt', 'akutte'] }),
  vb1('kronisk', 'adj', null, 'chronisch', { forms: ['kronisk', 'kronisk', 'kroniske'] }),
  vb1('å fornye', 'verb', null, 'erneuern, verlängern (z. B. ein Rezept)', { forms: ['å fornye', 'fornyer', 'fornyet', 'har fornyet'] }),
];

const eb1 = exercises({ prefix: 'b1-06', level: 'B1', skillId: 'b1.healthcare', objective: 'Sich im norwegischen Gesundheitswesen zurechtfinden und die eigenen Rechte kennen', lessonId: 'b1-06' });

export const lessonB1_06 = {
  id: 'b1-06',
  level: 'B1',
  order: 26,
  title: 'Helsevesenet',
  subtitle: 'Hausarzt, Notdienst, Zuzahlung, Rechte',
  topic: 'Gesundheitssystem',
  skillIds: ['b1.healthcare', 'g.relative'],
  objectives: ['Wissen, wohin man sich wann wendet', 'Eigenanteil und Befreiungskarte verstehen', 'Patientenrechte kennen: Schweigepflicht, Akteneinsicht, Dolmetscher'],
  prerequisiteIds: ['b1-05'],
  estimatedMinutes: 30,
  intro: [
    { heading: 'Der Weg durchs System', body: 'Erste Anlaufstelle ist der „fastlege“ (Hausarzt). Für Fachärzte braucht man eine „henvisning“ (Überweisung). Danach kommt eine „innkalling“ vom Krankenhaus.' },
    { heading: 'Wen rufe ich an?', body: '**113** bei Lebensgefahr (Krankenwagen). **116 117** für die „legevakt“, wenn es dringend ist, die Hausarztpraxis aber geschlossen hat. Sonst: Termin beim „fastlege“.' },
    { heading: 'Was kostet es?', body: 'Erwachsene zahlen einen „egenandel“ (Eigenanteil). Ist eine Jahresgrenze erreicht, bekommt man automatisch ein „frikort“ und zahlt für den Rest des Jahres nichts mehr. Kinder unter 16 zahlen beim Hausarzt nichts; den Zahnarzt zahlen Erwachsene meist selbst.' },
    { heading: 'Deine Rechte', body: 'Alle im Gesundheitswesen haben „taushetsplikt“ (Schweigepflicht). Du darfst deine „journal“ (Akte) lesen und hast Anspruch auf einen qualifizierten Dolmetscher – bestellt und bezahlt vom Gesundheitswesen. Relativsätze helfen beim Erklären: „Alle **som** jobber i helsevesenet, har taushetsplikt.“' },
  ],
  examples: [
    { no: 'Fastlegen henviste meg til en spesialist.', de: 'Die Hausärztin hat mich an einen Facharzt überwiesen.' },
    { no: 'Jeg har fått en innkalling fra sykehuset.', de: 'Ich habe einen Termin-Brief vom Krankenhaus bekommen.' },
    { no: 'Når legekontoret er stengt, kan du ringe legevakten.', de: 'Wenn die Praxis geschlossen ist, kannst du den Notdienst anrufen.' },
    { no: 'Jeg vil gjerne ha tolk under timen.', de: 'Ich hätte gern einen Dolmetscher beim Termin.' },
    { no: 'Han har en kronisk sykdom og må fornye resepten hver måned.', de: 'Er hat eine chronische Krankheit und muss das Rezept jeden Monat erneuern.' },
  ],
  reading: {
    title: 'Slik fungerer helsevesenet',
    text: 'Alle som bor fast i Norge, har rett til en fastlege. Fastlegen er det første stedet du går når du blir syk. Hvis du trenger hjelp fra en spesialist, for eksempel en hudlege eller en øyelege, skriver fastlegen en henvisning. Deretter får du en innkalling fra sykehuset. Noen ganger må man stå på venteliste i flere uker, men pasienter har fritt sykehusvalg og kan velge et annet sykehus med kortere ventetid.\n\nNår legekontoret er stengt, kan du ringe legevakten på 116 117. Legevakten hjelper deg når det haster, men ikke er livstruende. Ved akutt sykdom eller alvorlige skader skal du alltid ringe nødnummeret 113. Da kommer det en ambulanse.\n\nEt legebesøk er ikke gratis for voksne. Du betaler en egenandel, for eksempel for konsultasjonen eller en blodprøve. Når du har betalt et visst beløp i løpet av et år, får du automatisk frikort. Etter det slipper du å betale egenandel resten av året. Barn under 16 år betaler ikke hos fastlegen. Tannlegen må voksne derimot som regel betale selv.\n\nAlle som jobber i helsevesenet, har taushetsplikt. Det betyr at de ikke kan fortelle noe om deg eller behandlingen din til andre, heller ikke til pårørende, uten at du sier ja. Opplysningene står i journalen din, og du har rett til å lese den. Hvis du ikke forstår norsk godt nok, har du rett til en kvalifisert tolk. Det er helsetjenesten som bestiller og betaler tolken, ikke du.',
    translation: 'Alle, die dauerhaft in Norwegen wohnen, haben Anspruch auf einen Hausarzt. Der Hausarzt ist die erste Stelle, zu der du gehst, wenn du krank wirst. Wenn du Hilfe von einem Facharzt brauchst, zum Beispiel von einer Hautärztin oder einem Augenarzt, schreibt der Hausarzt eine Überweisung. Danach bekommst du einen Termin-Brief vom Krankenhaus. Manchmal muss man mehrere Wochen auf einer Warteliste stehen, aber Patienten haben freie Krankenhauswahl und können ein anderes Krankenhaus mit kürzerer Wartezeit wählen.\n\nWenn die Arztpraxis geschlossen ist, kannst du den ärztlichen Notdienst unter 116 117 anrufen. Der Notdienst hilft dir, wenn es eilt, aber nicht lebensgefährlich ist. Bei akuter Krankheit oder schweren Verletzungen sollst du immer die Notrufnummer 113 anrufen. Dann kommt ein Krankenwagen.\n\nEin Arztbesuch ist für Erwachsene nicht kostenlos. Du zahlst einen Eigenanteil, zum Beispiel für die Konsultation oder eine Blutprobe. Wenn du im Laufe eines Jahres einen bestimmten Betrag bezahlt hast, bekommst du automatisch eine Befreiungskarte. Danach musst du für den Rest des Jahres keinen Eigenanteil mehr zahlen. Kinder unter 16 Jahren zahlen beim Hausarzt nichts. Den Zahnarzt müssen Erwachsene dagegen in der Regel selbst bezahlen.\n\nAlle, die im Gesundheitswesen arbeiten, haben Schweigepflicht. Das bedeutet, dass sie anderen nichts über dich oder deine Behandlung erzählen dürfen, auch nicht den Angehörigen, ohne dass du zustimmst. Die Angaben stehen in deiner Krankenakte, und du hast das Recht, sie zu lesen. Wenn du nicht gut genug Norwegisch verstehst, hast du Anspruch auf einen qualifizierten Dolmetscher. Es ist der Gesundheitsdienst, der den Dolmetscher bestellt und bezahlt, nicht du.',
  },
  vocabularyIds: vocabB1_06.map((v) => v.id),
  grammarTopicIds: [],
  exercises: [
    eb1.pairs(
      [
        ['legevakt', 'ärztlicher Notdienst'],
        ['henvisning', 'Überweisung'],
        ['egenandel', 'Eigenanteil'],
        ['frikort', 'Befreiungskarte'],
        ['taushetsplikt', 'Schweigepflicht'],
      ],
      { why: 'Schlüsselwörter für Arztbesuche in Norwegen.' },
    ),
    eb1.mc('Du hast nachts hohes Fieber, es ist aber nicht lebensgefährlich. Wen rufst du an?', ['113', 'die „legevakt“ (116 117)', 'den Zahnarzt', 'die Apotheke'], 1, { why: 'Dringend, aber nicht lebensgefährlich → legevakt, 116 117.' }),
    eb1.mc('Jemand ist bewusstlos. Welche Nummer wählst du?', ['116 117', '113', '112', '110'], 1, { why: '113 ist der medizinische Notruf. 112 = Polizei, 110 = Feuerwehr.', cat: 'numbers' }),
    eb1.cloze('Fastlegen skriver en ___ til spesialisten.', [['henvisning']], { why: 'Für den Facharzt braucht man eine Überweisung: en henvisning.' }, ['henvisning', 'resept', 'faktura']),
    eb1.toNo('Ich brauche einen Dolmetscher.', ['Jeg trenger en tolk.', 'Jeg trenger tolk.'], { why: 'Dolmetscher = tolk.' }),
    eb1.toDe('Alle som jobber i helsevesenet, har taushetsplikt.', ['Alle, die im Gesundheitswesen arbeiten, haben Schweigepflicht.', 'Alle, die im Gesundheitswesen arbeiten, unterliegen der Schweigepflicht.', 'Alle, die im Gesundheitswesen arbeiten, haben eine Schweigepflicht.'], { why: 'Relativsatz mit „som“ = die/der/das.', skill: 'g.relative', cat: 'subordinate_clause' }),
    eb1.order('Pasienten blir henvist til sykehuset', { also: ['Til sykehuset blir pasienten henvist'], translation: 'Der Patient wird ans Krankenhaus überwiesen.', why: 'Passiv mit „bli“ + Partizip: blir henvist.', skill: 'g.passive', cat: 'verb_past' }),
    eb1.findError('Jeg ringte legevakten fordi fastlegen var ikke på kontoret', 5, 'ikke var (fordi fastlegen ikke var på kontoret)', { fixed: 'Jeg ringte legevakten fordi fastlegen ikke var på kontoret', alsoAt: [6], why: 'Im Nebensatz steht „ikke“ VOR dem Verb: „fordi fastlegen ikke var …“.', cat: 'subordinate_clause' }, WRONG_PLACE),
    eb1.mc('Lies „Slik fungerer helsevesenet“. Was passiert, wenn du im Jahr einen bestimmten Betrag an Eigenanteilen bezahlt hast?', ['Du bekommst automatisch eine Befreiungskarte (frikort).', 'Du musst einen Antrag stellen.', 'Du bekommst das Geld zurück.', 'Nichts – du zahlst weiter.'], 0, { why: '„… får du automatisk frikort.“', area: 'reading' }, READ),
    eb1.mc('Lies „Slik fungerer helsevesenet“. Wer bestellt und bezahlt den Dolmetscher?', ['du selbst', 'der Gesundheitsdienst', 'die Angehörigen', 'der Arbeitgeber'], 1, { why: '„Det er helsetjenesten som bestiller og betaler tolken, ikke du.“', area: 'reading' }, READ),
    eb1.mc('Lies „Slik fungerer helsevesenet“. Was kannst du tun, wenn die Wartezeit lang ist?', ['ein anderes Krankenhaus wählen', 'direkt zum Notdienst gehen', 'den Termin selbst verschieben', 'nichts – man muss warten'], 0, { why: '„… pasienter har fritt sykehusvalg og kan velge et annet sykehus med kortere ventetid.“', area: 'reading' }, READ),
    eb1.mc('Was bedeutet „en kronisk sykdom“?', ['eine akute Krankheit', 'eine chronische Krankheit', 'eine leichte Erkältung', 'eine ansteckende Krankheit'], 1, { why: 'kronisk = chronisch, also lang andauernd.' }),
    eb1.cloze('Jeg må ___ resepten min hos fastlegen.', [['fornye']], { why: 'Ein Rezept verlängern = å fornye en resept.', cat: 'vocabulary' }, ['fornye', 'henvise', 'betale']),
  ],
  summary: 'Du weißt jetzt, wie das norwegische Gesundheitswesen funktioniert, wen du wann anrufst und welche Rechte du als Patient hast.',
};

// ───────────────────────── b2-05 Politics & society ─────────────────────────
const vb2 = vocab('b2-05', 'B2', 'Politik & Gesellschaft');
export const vocabB2_05: VocabItem[] = [
  vb2('samfunn', 'subst', 'n', 'Gesellschaft', { forms: ['et samfunn', 'samfunnet', 'samfunn', 'samfunnene'] }),
  vb2('demokrati', 'subst', 'n', 'Demokratie', { forms: ['et demokrati', 'demokratiet', 'demokratier', 'demokratiene'] }),
  vb2('stortingsvalg', 'subst', 'n', 'Parlamentswahl', { forms: ['et stortingsvalg', 'stortingsvalget', 'stortingsvalg', 'stortingsvalgene'] }),
  vb2('lokalvalg', 'subst', 'n', 'Kommunal- und Regionalwahl', { forms: ['et lokalvalg', 'lokalvalget', 'lokalvalg', 'lokalvalgene'] }),
  vb2('fylke', 'subst', 'n', 'Provinz, Regierungsbezirk', { forms: ['et fylke', 'fylket', 'fylker', 'fylkene'] }),
  vb2('innbygger', 'subst', 'm', 'Einwohner(in)', { forms: ['en innbygger', 'innbyggeren', 'innbyggere', 'innbyggerne'] }),
  vb2('parti', 'subst', 'n', 'Partei', { forms: ['et parti', 'partiet', 'partier', 'partiene'] }),
  vb2('partiprogram', 'subst', 'n', 'Parteiprogramm', { forms: ['et partiprogram', 'partiprogrammet', 'partiprogrammer', 'partiprogrammene'] }),
  vb2('å stemme', 'verb', null, 'wählen, abstimmen', { forms: ['å stemme', 'stemmer', 'stemte', 'har stemt'], ex: [['Hvem stemte du på?', 'Wen hast du gewählt?']] }),
  vb2('stemmerett', 'subst', 'm', 'Wahlrecht', { forms: ['en stemmerett', 'stemmeretten'] }),
  vb2('velger', 'subst', 'm', 'Wähler(in)', { forms: ['en velger', 'velgeren', 'velgere', 'velgerne'] }),
  vb2('valgdeltakelse', 'subst', 'm', 'Wahlbeteiligung', { forms: ['en valgdeltakelse', 'valgdeltakelsen'] }),
  vb2('valgkamp', 'subst', 'm', 'Wahlkampf', { forms: ['en valgkamp', 'valgkampen', 'valgkamper', 'valgkampene'] }),
  vb2('kandidat', 'subst', 'm', 'Kandidat(in)', { forms: ['en kandidat', 'kandidaten', 'kandidater', 'kandidatene'] }),
  vb2('representant', 'subst', 'm', 'Abgeordnete(r)', { forms: ['en representant', 'representanten', 'representanter', 'representantene'] }),
  vb2('mandat', 'subst', 'n', 'Mandat, Sitz', { forms: ['et mandat', 'mandatet', 'mandater', 'mandatene'] }),
  vb2('meningsmåling', 'subst', 'm', 'Meinungsumfrage', { forms: ['en meningsmåling', 'meningsmålingen', 'meningsmålinger', 'meningsmålingene'] }),
  vb2('flertall', 'subst', 'n', 'Mehrheit', { forms: ['et flertall', 'flertallet'] }),
  vb2('mindretall', 'subst', 'n', 'Minderheit', { forms: ['et mindretall', 'mindretallet'] }),
  vb2('koalisjon', 'subst', 'm', 'Koalition', { forms: ['en koalisjon', 'koalisjonen', 'koalisjoner', 'koalisjonene'] }),
  vb2('opposisjon', 'subst', 'm', 'Opposition', { forms: ['en opposisjon', 'opposisjonen'] }),
  vb2('lov', 'subst', 'm', 'Gesetz', { forms: ['en lov', 'loven', 'lover', 'lovene'] }),
  vb2('å vedta', 'verb', null, 'beschließen, verabschieden', { forms: ['å vedta', 'vedtar', 'vedtok', 'har vedtatt'] }),
  vb2('ytringsfrihet', 'subst', 'm', 'Meinungsfreiheit', { forms: ['en ytringsfrihet', 'ytringsfriheten'] }),
  vb2('likestilling', 'subst', 'm', 'Gleichstellung', { forms: ['en likestilling', 'likestillingen'] }),
  vb2('velferdsstat', 'subst', 'm', 'Wohlfahrtsstaat', { forms: ['en velferdsstat', 'velferdsstaten', 'velferdsstater', 'velferdsstatene'] }),
];

const eb2 = exercises({ prefix: 'b2-05', level: 'B2', skillId: 'b2.society', objective: 'Politische Abläufe in Norwegen verstehen und sachlich darüber sprechen', lessonId: 'b2-05' });

export const lessonB2_05 = {
  id: 'b2-05',
  level: 'B2',
  order: 32,
  title: 'Politikk og samfunn',
  subtitle: 'Wahlen, Parteien, Demokratie',
  topic: 'Politik & Gesellschaft',
  skillIds: ['b2.society', 'g.passive'],
  objectives: ['Das politische System Norwegens in Grundzügen erklären', 'Nachrichten über Wahlen und Parteien verstehen', 'Die eigene Meinung sachlich äußern'],
  prerequisiteIds: ['b2-04'],
  estimatedMinutes: 35,
  intro: [
    { heading: 'Wahlen im Zwei-Jahres-Takt', body: 'Alle vier Jahre wird das „Storting“ (Parlament) gewählt, zwei Jahre später finden die „lokalvalg“ statt: Wahl von Kommune und „fylke“. Das Storting kann nicht aufgelöst werden – Neuwahlen mitten in der Periode gibt es nicht.' },
    { heading: 'Wer darf wählen?', body: 'Bei der Parlamentswahl alle norwegischen Staatsbürger, die im Wahljahr 18 werden. **Bei den Kommunalwahlen dürfen auch ausländische Staatsbürger wählen**, wenn sie in den letzten drei Jahren vor der Wahl in Norwegen gemeldet waren.' },
    { heading: 'Mehrheit und Minderheit', body: 'Weil viele Parteien im Storting sitzen, hat selten eine allein die Mehrheit („flertall“). Es gibt Koalitionen oder Minderheitsregierungen, die sich ihre Mehrheit von Fall zu Fall suchen. Die übrigen Parteien bilden die „opposisjon“.' },
    { heading: 'Sprache der Nachrichten', body: 'Politiktexte nutzen oft das Passiv: „Loven **ble vedtatt**.“ (Das Gesetz wurde beschlossen.) „Representantene **velges** fra 19 valgdistrikter.“ (Die Abgeordneten werden aus 19 Wahlkreisen gewählt.)' },
  ],
  examples: [
    { no: 'Valgdeltakelsen var høyere enn ved forrige valg.', de: 'Die Wahlbeteiligung war höher als bei der letzten Wahl.' },
    { no: 'Partiet fikk tolv mandater.', de: 'Die Partei bekam zwölf Sitze.' },
    { no: 'Forslaget ble vedtatt med knapt flertall.', de: 'Der Vorschlag wurde mit knapper Mehrheit angenommen.' },
    { no: 'Etter min mening bør kommunen satse mer på barnehager.', de: 'Meiner Meinung nach sollte die Kommune mehr auf Kitas setzen.' },
    { no: 'Ytringsfrihet er en grunnpilar i demokratiet.', de: 'Meinungsfreiheit ist ein Grundpfeiler der Demokratie.' },
  ],
  reading: {
    title: 'Valgåret',
    text: 'I Norge er det valg annethvert år. Hvert fjerde år velger vi representanter til Stortinget, og to år etter er det lokalvalg, der innbyggerne stemmer over hvem som skal styre kommunen og fylket. Alle norske statsborgere som fyller 18 år i løpet av valgåret, har stemmerett ved stortingsvalget. Ved lokalvalget kan også utenlandske statsborgere stemme hvis de har vært registrert som bosatt i Norge de siste tre årene før valget.\n\nStortinget har 169 representanter. De blir valgt fra 19 valgdistrikter, og antallet mandater per parti avhenger av hvor mange stemmer partiet får. Fordi mange partier er representert, får sjelden ett parti flertall alene. Derfor samarbeider partiene ofte i en koalisjon, eller det dannes en mindretallsregjering som må finne støtte i Stortinget sak for sak. Partiene som ikke sitter i regjering, utgjør opposisjonen. Stortinget kan ikke oppløses før perioden er over; det blir altså ikke nyvalg midt i en periode.\n\nFør et valg er det valgkamp. Partiene presenterer partiprogrammene sine, kandidatene deltar i debatter på TV, og på torget står det valgboder der velgerne kan stille spørsmål. Meningsmålingene blir fulgt nøye, men de viser bare et øyeblikksbilde. Mange velgere bestemmer seg ikke før de siste dagene.\n\nValgdeltakelsen i Norge er relativt høy, men den varierer mellom grupper. Unge velgere og innbyggere med innvandrerbakgrunn stemmer sjeldnere enn gjennomsnittet. Mange kommuner prøver derfor å informere bedre, for eksempel med informasjon på flere språk og skolevalg på videregående skoler. I tillegg kan man forhåndsstemme i flere uker før valgdagen, for eksempel på biblioteket eller på rådhuset. Det gjør det lettere for dem som jobber mye eller er på reise.\n\nDemokratiet bygger på mer enn valg. Ytringsfrihet, frie medier og et aktivt sivilsamfunn er like viktige. Den norske velferdsstaten, med gratis skole, et offentlig helsevesen og likestilling som mål, er resultatet av lover som Stortinget har vedtatt gjennom mange tiår – ofte etter lange debatter og kompromisser mellom flertall og mindretall.',
    translation: 'In Norwegen wird alle zwei Jahre gewählt. Alle vier Jahre wählen wir Abgeordnete ins Storting, und zwei Jahre danach finden die Kommunal- und Regionalwahlen statt, bei denen die Einwohner darüber abstimmen, wer die Kommune und die Provinz regieren soll. Alle norwegischen Staatsbürger, die im Laufe des Wahljahres 18 werden, haben bei der Parlamentswahl das Wahlrecht. Bei den Kommunalwahlen können auch ausländische Staatsbürger wählen, wenn sie in den letzten drei Jahren vor der Wahl in Norwegen gemeldet waren.\n\nDas Storting hat 169 Abgeordnete. Sie werden aus 19 Wahlkreisen gewählt, und die Zahl der Sitze pro Partei hängt davon ab, wie viele Stimmen die Partei bekommt. Weil viele Parteien vertreten sind, bekommt selten eine Partei allein die Mehrheit. Deshalb arbeiten die Parteien oft in einer Koalition zusammen, oder es wird eine Minderheitsregierung gebildet, die sich im Storting von Fall zu Fall Unterstützung suchen muss. Die Parteien, die nicht in der Regierung sitzen, bilden die Opposition. Das Storting kann nicht vor dem Ende der Periode aufgelöst werden; es gibt also keine Neuwahlen mitten in einer Periode.\n\nVor einer Wahl ist Wahlkampf. Die Parteien stellen ihre Parteiprogramme vor, die Kandidaten nehmen an Fernsehdebatten teil, und auf dem Marktplatz stehen Wahlstände, an denen die Wähler Fragen stellen können. Die Meinungsumfragen werden genau verfolgt, aber sie zeigen nur eine Momentaufnahme. Viele Wähler entscheiden sich erst in den letzten Tagen.\n\nDie Wahlbeteiligung in Norwegen ist relativ hoch, aber sie unterscheidet sich zwischen Gruppen. Junge Wähler und Einwohner mit Migrationshintergrund wählen seltener als der Durchschnitt. Viele Kommunen versuchen deshalb, besser zu informieren, zum Beispiel mit Informationen in mehreren Sprachen und Schulwahlen an weiterführenden Schulen. Außerdem kann man mehrere Wochen vor dem Wahltag vorab wählen, zum Beispiel in der Bibliothek oder im Rathaus. Das macht es leichter für alle, die viel arbeiten oder auf Reisen sind.\n\nDie Demokratie beruht auf mehr als Wahlen. Meinungsfreiheit, freie Medien und eine aktive Zivilgesellschaft sind genauso wichtig. Der norwegische Wohlfahrtsstaat mit kostenloser Schule, einem öffentlichen Gesundheitswesen und Gleichstellung als Ziel ist das Ergebnis von Gesetzen, die das Storting über viele Jahrzehnte beschlossen hat – oft nach langen Debatten und Kompromissen zwischen Mehrheit und Minderheit.',
  },
  vocabularyIds: vocabB2_05.map((v) => v.id),
  grammarTopicIds: ['g-indirekte-tale'],
  exercises: [
    eb2.pairs(
      [
        ['stemmerett', 'Wahlrecht'],
        ['flertall', 'Mehrheit'],
        ['mindretall', 'Minderheit'],
        ['valgkamp', 'Wahlkampf'],
        ['meningsmåling', 'Meinungsumfrage'],
      ],
      { why: 'Diese Wörter kommen in jeder Wahlberichterstattung vor.' },
    ),
    eb2.mc('Was ist „opposisjonen“?', ['die Parteien, die nicht in der Regierung sind', 'die Regierung', 'das Präsidium des Parlaments', 'alle Wähler'], 0, { why: '„Partiene som ikke sitter i regjering, utgjør opposisjonen.“' }),
    eb2.mc('Lies „Valgåret“. Wer darf bei den Kommunalwahlen zusätzlich wählen?', ['Jugendliche ab 16', 'ausländische Staatsbürger, die seit drei Jahren in Norwegen gemeldet sind', 'Touristen', 'alle EU-Bürger ab dem ersten Tag'], 1, { why: '„… hvis de har vært registrert som bosatt i Norge de siste tre årene før valget.“', area: 'reading' }, READ),
    eb2.mc('Lies „Valgåret“. Warum gibt es oft Koalitionen oder Minderheitsregierungen?', ['weil selten eine Partei allein die Mehrheit hat', 'weil das Gesetz es vorschreibt', 'weil es nur zwei Parteien gibt', 'weil der König es so will'], 0, { why: '„Fordi mange partier er representert, får sjelden ett parti flertall alene.“', area: 'reading' }, READ),
    eb2.mc('Lies „Valgåret“. Welche Gruppen wählen seltener als der Durchschnitt?', ['Rentnerinnen und Rentner', 'junge Wähler und Einwohner mit Migrationshintergrund', 'Beschäftigte im öffentlichen Dienst', 'Menschen auf dem Land'], 1, { why: '„Unge velgere og innbyggere med innvandrerbakgrunn stemmer sjeldnere enn gjennomsnittet.“', area: 'reading' }, READ),
    eb2.cloze('Representantene ___ fra 19 valgdistrikter.', [['blir valgt', 'velges']], { why: 'Passiv: „blir valgt“ oder „velges“ – die Abgeordneten werden gewählt.', skill: 'g.passive', cat: 'verb_present' }, ['blir valgt', 'velger', 'har valgt']),
    eb2.toNo('Ich habe das Recht zu wählen.', ['Jeg har rett til å stemme.', 'Jeg har stemmerett.'], { why: 'Wahlrecht = stemmerett; „das Recht zu …“ = rett til å …' }),
    eb2.toDe('Stortinget har vedtatt en ny lov.', ['Das Storting hat ein neues Gesetz beschlossen.', 'Das Parlament hat ein neues Gesetz beschlossen.', 'Das Storting hat ein neues Gesetz verabschiedet.', 'Das Parlament hat ein neues Gesetz verabschiedet.'], { why: 'å vedta – vedtok – har vedtatt = beschließen.' }),
    eb2.order('Partiene samarbeider ofte i en koalisjon', { also: ['Ofte samarbeider partiene i en koalisjon', 'I en koalisjon samarbeider partiene ofte'], translation: 'Die Parteien arbeiten oft in einer Koalition zusammen.', why: '„ofte“ steht im Hauptsatz nach dem Verb.', cat: 'word_order_v2' }),
    eb2.findError('Mange velgere bestemmer seg ikke før de siste dagen', 8, 'dagene', { why: 'Nach „de siste“ steht der bestimmte Plural: de siste dagene.', cat: 'definite_form' }),
    eb2.mc('Welcher Satz passt in einen sachlichen Leserbrief?', ['Politikerne bryr seg ikke om noen!', 'Etter min mening bør kommunen prioritere flere barnehageplasser.', 'Alle som stemmer på dem, er dumme.', 'Dette er jo helt idiotisk.'], 1, { why: '„Etter min mening bør …“ – Meinung klar, aber sachlich.' }),
    eb2.cloze('Valgdeltakelsen var høy: Nesten 80 prosent av ___ stemte.', [['velgerne']], { why: '„av velgerne“ – der Wählerinnen und Wähler (bestimmter Plural).', cat: 'definite_form' }, ['velgerne', 'partiene', 'lovene']),
    eb2.mc('Wie viele Abgeordnete hat das Storting?', ['150', '169', '199', '99'], 1, { why: '„Stortinget har 169 representanter.“', cat: 'numbers' }),
  ],
  summary: 'Du kannst jetzt erklären, wie in Norwegen gewählt wird, verstehst Nachrichten über Parteien und Mehrheiten und kannst deine Meinung sachlich äußern.',
};

// ───────────────────────── c1-04 Debate & argumentation ─────────────────────────
const vc1 = vocab('c1-04', 'C1', 'Debatte & Argumentation');
export const vocabC1_04: VocabItem[] = [
  vc1('påstand', 'subst', 'm', 'Behauptung', { forms: ['en påstand', 'påstanden', 'påstander', 'påstandene'] }),
  vc1('å hevde', 'verb', null, 'behaupten', { forms: ['å hevde', 'hevder', 'hevdet', 'har hevdet'] }),
  vc1('å underbygge', 'verb', null, 'untermauern, begründen', { forms: ['å underbygge', 'underbygger', 'underbygget', 'har underbygget'] }),
  vc1('motargument', 'subst', 'n', 'Gegenargument', { forms: ['et motargument', 'motargumentet', 'motargumenter', 'motargumentene'] }),
  vc1('innvending', 'subst', 'm', 'Einwand', { forms: ['en innvending', 'innvendingen', 'innvendinger', 'innvendingene'] }),
  vc1('å tilbakevise', 'verb', null, 'widerlegen, zurückweisen', { forms: ['å tilbakevise', 'tilbakeviser', 'tilbakeviste', 'har tilbakevist'] }),
  vc1('å imøtegå', 'verb', null, 'entgegnen, auf ein Argument eingehen', { forms: ['å imøtegå', 'imøtegår', 'imøtegikk', 'har imøtegått'] }),
  vc1('å avfeie', 'verb', null, 'abtun, vom Tisch wischen', { forms: ['å avfeie', 'avfeier', 'avfeide', 'har avfeid'] }),
  vc1('standpunkt', 'subst', 'n', 'Standpunkt', { forms: ['et standpunkt', 'standpunktet', 'standpunkter', 'standpunktene'] }),
  vc1('premiss', 'subst', 'm', 'Prämisse, Voraussetzung', { forms: ['en premiss', 'premissen', 'premisser', 'premissene'], note: 'Auch als Neutrum: et premiss, premisset.' }),
  vc1('å vektlegge', 'verb', null, 'betonen, gewichten', { forms: ['å vektlegge', 'vektlegger', 'vektla', 'har vektlagt'] }),
  vc1('å nyansere', 'verb', null, 'differenzieren, nuancieren', { forms: ['å nyansere', 'nyanserer', 'nyanserte', 'har nyansert'] }),
  vc1('saklig', 'adj', null, 'sachlich', { forms: ['saklig', 'saklig', 'saklige'] }),
  vc1('usaklig', 'adj', null, 'unsachlich', { forms: ['usaklig', 'usaklig', 'usaklige'] }),
  vc1('overbevisende', 'adj', null, 'überzeugend', { forms: ['overbevisende'] }),
  vc1('polarisert', 'adj', null, 'polarisiert', { forms: ['polarisert', 'polarisert', 'polariserte'] }),
  vc1('stråmann', 'subst', 'm', 'Strohmann(-Argument)', { forms: ['en stråmann', 'stråmannen', 'stråmenn', 'stråmennene'] }),
  vc1('generalisering', 'subst', 'm', 'Verallgemeinerung', { forms: ['en generalisering', 'generaliseringen', 'generaliseringer', 'generaliseringene'] }),
  vc1('kildekritikk', 'subst', 'm', 'Quellenkritik', { forms: ['en kildekritikk', 'kildekritikken'] }),
  vc1('retorikk', 'subst', 'm', 'Rhetorik', { forms: ['en retorikk', 'retorikken'] }),
  vc1('kompromiss', 'subst', 'n', 'Kompromiss', { forms: ['et kompromiss', 'kompromisset', 'kompromisser', 'kompromissene'] }),
  vc1('ordstyrer', 'subst', 'm', 'Moderator(in), Diskussionsleiter(in)', { forms: ['en ordstyrer', 'ordstyreren', 'ordstyrere', 'ordstyrerne'] }),
  vc1('innlegg', 'subst', 'n', 'Beitrag, Redebeitrag', { forms: ['et innlegg', 'innlegget', 'innlegg', 'innleggene'] }),
  vc1('replikk', 'subst', 'm', 'Erwiderung (kurze Antwort in einer Debatte)', { forms: ['en replikk', 'replikken', 'replikker', 'replikkene'] }),
  vc1('riktignok', 'adv', null, 'zwar, allerdings', { ex: [['Forsøket var riktignok kort, men resultatene er interessante.', 'Der Versuch war zwar kurz, aber die Ergebnisse sind interessant.']] }),
  vc1('følgelig', 'adv', null, 'folglich'),
];

const ec1 = exercises({ prefix: 'c1-04', level: 'C1', skillId: 'c1.debate', objective: 'In Debatten präzise argumentieren, Einwände entkräften und sachlich bleiben', lessonId: 'c1-04' });

export const lessonC1_04 = {
  id: 'c1-04',
  level: 'C1',
  order: 37,
  title: 'Debatt og argumentasjon',
  subtitle: 'Behaupten, begründen, widersprechen',
  topic: 'Debatte & Argumentation',
  skillIds: ['c1.debate', 'c1.register'],
  objectives: ['Behauptungen begründen und Einwände formulieren', 'Unsachliche Argumente (Strohmann, Verallgemeinerung) erkennen', 'Den eigenen Standpunkt differenzieren und Kompromisse vorschlagen'],
  prerequisiteIds: ['c1-03'],
  estimatedMinutes: 40,
  intro: [
    { heading: 'Behaupten und begründen', body: 'Eine „påstand“ (Behauptung) überzeugt erst, wenn man sie „underbygger“ (untermauert): mit Zahlen, Beispielen oder Quellen. Typisch: „Jeg vil hevde at …, fordi …“ / „Dette underbygges av …“.' },
    { heading: 'Zugeständnis und Widerspruch', body: '**„riktignok …, men …“** = zwar …, aber … – erst einräumen, dann widersprechen. Weitere Bindewörter: „følgelig“ (folglich), „derimot“ (dagegen), „likevel“ (trotzdem).' },
    { heading: 'Unsachliche Tricks erkennen', body: 'Ein „stråmann“ (Strohmann) verzerrt die Gegenposition, um sie leichter zu widerlegen. Eine „generalisering“ schließt von Einzelfällen auf alle. Wer „avfeier“ (abtut), statt zu „imøtegå“ (entgegnen), weicht dem Argument aus.' },
    { heading: 'Debattenkultur', body: 'In norwegischen Debatten leitet ein „ordstyrer“; man hält „innlegg“ (Beiträge) und kurze „replikker“ (Erwiderungen). Geschätzt wird, wer „saklig“ bleibt und seinen Standpunkt „nyanserer“ – Sturheit wirkt schnell unsympathisch.' },
  ],
  examples: [
    { no: 'Jeg vil hevde at forslaget er for dyrt.', de: 'Ich würde behaupten, dass der Vorschlag zu teuer ist.' },
    { no: 'Riktignok er tallene usikre, men tendensen er tydelig.', de: 'Zwar sind die Zahlen unsicher, aber die Tendenz ist deutlich.' },
    { no: 'Det er en stråmann – ingen har sagt det.', de: 'Das ist ein Strohmann – das hat niemand gesagt.' },
    { no: 'La meg nyansere standpunktet mitt litt.', de: 'Lass mich meinen Standpunkt etwas differenzieren.' },
    { no: 'Følgelig bør vi vente med en beslutning.', de: 'Folglich sollten wir mit einer Entscheidung warten.' },
  ],
  reading: {
    title: 'Firedagersuke – ja eller nei?',
    text: 'På et folkemøte i Drammen ble det i forrige uke debattert hvorvidt kommunen skal prøve ut firedagersuke for sine ansatte. Ordstyreren, Sigrid Aas, innledet med å minne om at alle innlegg skulle holdes under tre minutter, og at replikkene skulle være saklige.\n\nFørste innlegg kom fra Henrik Berg, som representerte de ansatte. Han hevdet at en kortere arbeidsuke ville gi mer motiverte medarbeidere og lavere sykefravær. Påstanden underbygget han med tall fra et forsøk i en nabokommune, der sykefraværet hadde gått ned med nesten en femtedel. «Når folk er uthvilte, gjør de en bedre jobb», sa han.\n\nLise Mo fra næringslivet var ikke overbevist. Hun påpekte riktignok at forsøket var interessant, men innvendte at det bare hadde vart i seks måneder og omfattet få ansatte. Følgelig var det for tidlig å trekke bastante konklusjoner. «Vi må skille mellom samvariasjon og årsakssammenheng», sa hun. «Kanskje gikk sykefraværet ned av helt andre grunner.»\n\nDeretter tok debatten en mindre heldig vending. En tilhører mente at tilhengerne av firedagersuke «bare vil slippe å jobbe». Ordstyreren grep inn og påpekte at det var en stråmann: Ingen på podiet hadde tatt til orde for mindre innsats, bare for en annen organisering av arbeidstiden. Hun ba deltakerne om å holde seg til saken og imøtegå de faktiske argumentene i stedet for å avfeie motparten.\n\nHenrik Berg fikk en replikk og nyanserte sitt eget standpunkt. Han innrømmet at forsøket hadde svakheter, og at firedagersuke ikke passer for alle yrker. På sykehjem og i barnehager må noen være til stede hver dag, og der vil en kortere uke kreve flere ansatte. «Premisset mitt er ikke at alle skal jobbe mindre, men at vi skal prøve ut noe nytt der det er mulig», sa han.\n\nLise Mo vektla på sin side kostnadene. Hvis kommunen må ansette flere for å opprettholde tilbudet, kan det gå ut over andre tjenester. Hun advarte også mot generaliseringer i begge retninger: Det finnes neppe én løsning som fungerer i alle sektorer.\n\nMot slutten av møtet var debatten mindre polarisert enn i starten. Flere tok til orde for et kompromiss: et nytt, lengre forsøk i noen utvalgte avdelinger, med en uavhengig evaluering. Ordstyreren oppsummerte med å understreke betydningen av kildekritikk: Tall fra ett enkelt forsøk må leses med et kritisk blikk, uansett hvilken side man står på.\n\nEtter møtet sa mange at de hadde endret mening underveis – ikke nødvendigvis om firedagersuke, men om hvordan en god debatt bør foregå. God retorikk handler ikke om å vinne for enhver pris, men om å være overbevisende, ærlig og lyttende.',
    translation: 'Auf einer Bürgerversammlung in Drammen wurde letzte Woche darüber debattiert, ob die Kommune die Vier-Tage-Woche für ihre Beschäftigten erproben soll. Die Moderatorin, Sigrid Aas, erinnerte zu Beginn daran, dass alle Beiträge unter drei Minuten bleiben und die Erwiderungen sachlich sein sollten.\n\nDer erste Beitrag kam von Henrik Berg, der die Beschäftigten vertrat. Er behauptete, eine kürzere Arbeitswoche würde zu motivierteren Mitarbeitenden und einem niedrigeren Krankenstand führen. Die Behauptung untermauerte er mit Zahlen aus einem Versuch in einer Nachbarkommune, wo der Krankenstand um fast ein Fünftel gesunken war. „Wenn die Leute ausgeruht sind, machen sie eine bessere Arbeit“, sagte er.\n\nLise Mo aus der Wirtschaft war nicht überzeugt. Sie räumte zwar ein, dass der Versuch interessant sei, wandte aber ein, dass er nur sechs Monate gedauert und wenige Beschäftigte umfasst habe. Folglich sei es zu früh, feste Schlüsse zu ziehen. „Wir müssen zwischen Zusammenhang und Ursache unterscheiden“, sagte sie. „Vielleicht ist der Krankenstand aus ganz anderen Gründen gesunken.“\n\nDanach nahm die Debatte eine weniger glückliche Wendung. Ein Zuhörer meinte, die Befürworter der Vier-Tage-Woche wollten „nur nicht arbeiten“. Die Moderatorin griff ein und wies darauf hin, dass das ein Strohmann sei: Niemand auf dem Podium habe sich für weniger Einsatz ausgesprochen, sondern für eine andere Organisation der Arbeitszeit. Sie bat die Teilnehmenden, bei der Sache zu bleiben und auf die tatsächlichen Argumente einzugehen, statt die Gegenseite abzutun.\n\nHenrik Berg bekam eine Erwiderung und differenzierte seinen eigenen Standpunkt. Er gab zu, dass der Versuch Schwächen hatte und dass die Vier-Tage-Woche nicht für alle Berufe passt. In Pflegeheimen und Kitas muss jeden Tag jemand anwesend sein, und dort würde eine kürzere Woche mehr Beschäftigte erfordern. „Meine Prämisse ist nicht, dass alle weniger arbeiten sollen, sondern dass wir dort etwas Neues ausprobieren, wo es möglich ist“, sagte er.\n\nLise Mo betonte ihrerseits die Kosten. Wenn die Kommune mehr Leute einstellen muss, um das Angebot aufrechtzuerhalten, kann das zulasten anderer Leistungen gehen. Sie warnte auch vor Verallgemeinerungen in beide Richtungen: Es gibt kaum eine Lösung, die in allen Bereichen funktioniert.\n\nGegen Ende der Versammlung war die Debatte weniger polarisiert als zu Beginn. Mehrere sprachen sich für einen Kompromiss aus: einen neuen, längeren Versuch in einigen ausgewählten Abteilungen, mit einer unabhängigen Evaluation. Die Moderatorin fasste zusammen und unterstrich die Bedeutung der Quellenkritik: Zahlen aus einem einzelnen Versuch müssen kritisch gelesen werden, egal auf welcher Seite man steht.\n\nNach der Versammlung sagten viele, sie hätten ihre Meinung unterwegs geändert – nicht unbedingt über die Vier-Tage-Woche, sondern darüber, wie eine gute Debatte ablaufen sollte. Gute Rhetorik bedeutet nicht, um jeden Preis zu gewinnen, sondern überzeugend, ehrlich und zuhörend zu sein.',
  },
  vocabularyIds: vocabC1_04.map((v) => v.id),
  grammarTopicIds: [],
  exercises: [
    ec1.pairs(
      [
        ['påstand', 'Behauptung'],
        ['innvending', 'Einwand'],
        ['standpunkt', 'Standpunkt'],
        ['stråmann', 'Strohmann-Argument'],
        ['ordstyrer', 'Moderatorin'],
      ],
      { why: 'Grundbegriffe jeder Debatte.' },
    ),
    ec1.mc('Welche Formulierung räumt etwas ein, bevor man widerspricht?', ['Riktignok …, men …', 'Følgelig …', 'Dessuten …', 'For eksempel …'], 0, { why: '„riktignok …, men …“ = zwar …, aber …' }),
    ec1.cloze('Forsøket var kort. ___ er det for tidlig å trekke konklusjoner.', [['Følgelig']], { why: '„Følgelig“ = folglich – zieht eine Schlussfolgerung. Danach V2: „Følgelig er det …“.', cat: 'word_order_v2' }, ['Følgelig', 'Riktignok', 'Derimot']),
    ec1.mc('Was ist ein „stråmann“ in einer Debatte?', ['eine verzerrte Version der Gegenposition, die man dann widerlegt', 'ein besonders starkes Argument', 'eine Statistik', 'ein Kompromissvorschlag'], 0, { why: 'Man greift eine Position an, die niemand vertreten hat.' }),
    ec1.mc('Lies „Firedagersuke – ja eller nei?“. Womit untermauerte Henrik Berg seine Behauptung?', ['mit Zahlen aus einem Versuch in einer Nachbarkommune', 'mit einer landesweiten Umfrage', 'mit einem neuen Gesetz', 'mit seiner eigenen Erfahrung'], 0, { why: '„Påstanden underbygget han med tall fra et forsøk i en nabokommune …“', area: 'reading' }, READ),
    ec1.mc('Lies „Firedagersuke – ja eller nei?“. Welchen Einwand hatte Lise Mo?', ['Der Versuch war zu kurz und umfasste wenige Beschäftigte.', 'Die Zahlen waren gefälscht.', 'Sie lehnt Freizeit grundsätzlich ab.', 'Der Versuch war zu teuer.'], 0, { why: '„… det bare hadde vart i seks måneder og omfattet få ansatte.“', area: 'reading' }, READ),
    ec1.mc('Lies „Firedagersuke – ja eller nei?“. Wofür sprachen sich am Ende mehrere aus?', ['für die sofortige Einführung', 'für einen neuen, längeren Versuch in ausgewählten Abteilungen mit unabhängiger Evaluation', 'für einen Abbruch der Debatte', 'für eine Volksabstimmung'], 1, { why: '„… et nytt, lengre forsøk i noen utvalgte avdelinger, med en uavhengig evaluering.“', area: 'reading' }, READ),
    ec1.toDe('Han nyanserte standpunktet sitt.', ['Er differenzierte seinen Standpunkt.', 'Er nuancierte seinen Standpunkt.', 'Er relativierte seinen Standpunkt.', 'Er hat seinen Standpunkt differenziert.'], { why: 'å nyansere = differenzieren, nuancieren.' }),
    ec1.toNo('Das ist eine Behauptung, keine Tatsache.', ['Det er en påstand, ikke et faktum.', 'Dette er en påstand, ikke et faktum.', 'Det er en påstand og ikke et faktum.'], { why: 'Behauptung = en påstand; Tatsache = et faktum.' }),
    ec1.mc('Welche Antwort ist sachlich (saklig)?', ['Det der er bare tull.', 'Jeg forstår argumentet, men tallene bygger på et lite utvalg.', 'Du skjønner ingenting.', 'Typisk deg å si noe sånt.'], 1, { why: 'Sachlich: auf das Argument eingehen, nicht auf die Person.' }),
    ec1.findError('Hun underbygget påstanden sitt med tall', 3, 'sin', { why: '„påstand“ ist maskulin → „påstanden sin“.', cat: 'possessive' }),
    ec1.cloze('Vi må skille mellom samvariasjon og ___.', [['årsakssammenheng', 'kausalitet']], { why: 'Ein Zusammenhang (samvariasjon) beweist noch keine Ursache (årsakssammenheng).' }, ['årsakssammenheng', 'kompromiss', 'retorikk']),
    ec1.order('Det finnes neppe én løsning som fungerer overalt', { translation: 'Es gibt kaum eine Lösung, die überall funktioniert.', why: '„neppe“ (kaum) steht wie „ikke“ nach dem Verb; Relativsatz mit „som“.', skill: 'g.relative', cat: 'subordinate_clause' }),
  ],
  summary: 'Du kannst jetzt in einer Debatte Behauptungen begründen, Einwände formulieren, unsachliche Argumente benennen und Kompromisse vorschlagen.',
};

export const vocabPlus: VocabItem[] = [...vocabA1_08, ...vocabA2_07, ...vocabB1_06, ...vocabB2_05, ...vocabC1_04];
export const lessonsPlus = [lessonA1_08, lessonA2_07, lessonB1_06, lessonB2_05, lessonC1_04];
