/**
 * „Norge kort fortalt“ (0.26.0): history and culture of Norway, short and to the point for learners.
 * German explanation texts (English via i18n/en-korrekturen.ts), Norwegian in the fields „no“ (spoken, recordings
 * via scripts/vertonen.ts). Facts were chosen to be stable and checkable; numbers are rounded on purpose.
 * The quiz questions are Norwegian (A2) – their solutions only come from POST /api/questions/:id/check (rule 6).
 */
import { mixOptions } from '../domain/text.ts';
import type { ExamQuestion } from './norskprove.ts';

export type StationIcon = 'ice' | 'ship' | 'crown' | 'church' | 'skull' | 'handshake' | 'scroll' | 'flag' | 'vote' | 'shield' | 'fuel' | 'globe' | 'heart';
export interface Station {
  id: string;
  year: string;
  era: string;
  title: string;
  text: string;
  icon: StationIcon;
  /** word of the station */
  word: { no: string; de: string };
}

export interface CultureCard {
  id: string;
  /** the Norwegian term (front of the card) */
  no: string;
  de: string;
  text: string;
  example: { no: string; de: string };
  tip?: string;
}

export interface Region {
  id: 'nord' | 'trondelag' | 'vest' | 'ost' | 'sor' | 'west' | 'mitte' | 'sued';
  name: string;
  direction: string;
  text: string;
  sound: string;
  sights: string[];
  phrase: { no: string; de: string };
}

export type MomentIcon = 'snow' | 'sun-flag' | 'egg' | 'flag' | 'flame' | 'tent' | 'leaf' | 'gift' | 'mask';
export interface YearMoment {
  id: string;
  when: string;
  no: string;
  de: string;
  text: string;
  icon: MomentIcon;
}

export interface Person {
  id: string;
  name: string;
  years: string;
  role: string;
  text: string;
  line: { no: string; de: string };
}

export interface Fact {
  value: string;
  label: string;
  note: string;
}

export const TIMELINE: Station[] = [
  {
    id: 'steinzeit',
    year: 'vor 11 000 Jahren',
    era: 'Steinzeit',
    title: 'Die ersten Menschen kommen',
    text: 'Als das Eis der letzten Eiszeit schmilzt, ziehen Jäger und Fischer an die Küste. Tausende Jahre später ritzen Menschen in Alta Elche, Boote und Rentiere in den Fels.',
    icon: 'ice',
    word: { no: 'helleristning', de: 'Felszeichnung' },
  },
  {
    id: 'wikinger',
    year: '793',
    era: 'Wikingerzeit',
    title: 'Die Wikinger brechen auf',
    text: 'Mit dem Überfall auf das Kloster Lindisfarne in England beginnt die Wikingerzeit. Norweger segeln bis nach Island, Grönland und Nordamerika – als Händler, Siedler und Krieger.',
    icon: 'ship',
    word: { no: 'vikingskip', de: 'Wikingerschiff' },
  },
  {
    id: 'reich',
    year: 'um 872',
    era: 'Reichseinigung',
    title: 'Ein Reich entsteht',
    text: 'Der Sage nach siegt Harald Hårfagre (Schönhaar) am Hafrsfjord bei Stavanger und vereint viele kleine Königreiche. Der Name des Landes bedeutet „der Weg nach Norden“.',
    icon: 'crown',
    word: { no: 'kongerike', de: 'Königreich' },
  },
  {
    id: 'olav',
    year: '1030',
    era: 'Christianisierung',
    title: 'Olav der Heilige',
    text: 'König Olav Haraldsson fällt in der Schlacht bei Stiklestad. Bald wird er als Heiliger verehrt, und das Christentum setzt sich durch. Über seinem Grab in Trondheim entsteht der Nidarosdom.',
    icon: 'church',
    word: { no: 'kirke', de: 'Kirche' },
  },
  {
    id: 'pest',
    year: '1349',
    era: 'Mittelalter',
    title: 'Der Schwarze Tod',
    text: 'Ein Schiff bringt die Pest nach Bergen. Etwa die Hälfte der Menschen stirbt, viele Höfe stehen leer. Norwegen verliert an Macht und Reichtum.',
    icon: 'skull',
    word: { no: 'svartedauden', de: 'der Schwarze Tod' },
  },
  {
    id: 'daenemark',
    year: '1397',
    era: 'Union',
    title: 'Unter Dänemark',
    text: 'In der Kalmarer Union werden Dänemark, Norwegen und Schweden vereint. Norwegen bleibt danach über 400 Jahre mit Dänemark verbunden – Dänisch wird die Schriftsprache. Deshalb ähnelt Bokmål bis heute dem Dänischen.',
    icon: 'handshake',
    word: { no: 'skriftspråk', de: 'Schriftsprache' },
  },
  {
    id: 'grunnlov',
    year: '1814',
    era: 'Verfassung',
    title: 'Die Verfassung von Eidsvoll',
    text: 'Dänemark muss Norwegen an Schweden abgeben. Doch am 17. Mai beschließen 112 gewählte Männer in Eidsvoll eine eigene Verfassung – eine der freiesten ihrer Zeit. Bis 1905 bleibt Norwegen in einer Union mit Schweden.',
    icon: 'scroll',
    word: { no: 'grunnloven', de: 'die Verfassung' },
  },
  {
    id: 'selvstendig',
    year: '1905',
    era: 'Unabhängigkeit',
    title: 'Endlich ein eigener Staat',
    text: 'Das Parlament, das Storting, löst die Union mit Schweden auf – ohne Krieg. Ein dänischer Prinz wird als Haakon VII. König, und das Volk stimmt in einer Abstimmung zu.',
    icon: 'flag',
    word: { no: 'selvstendig', de: 'unabhängig' },
  },
  {
    id: 'stemmerett',
    year: '1913',
    era: 'Demokratie',
    title: 'Wahlrecht für Frauen',
    text: 'Norwegen führt als eines der ersten Länder der Welt das allgemeine Wahlrecht für Frauen ein. Vorkämpferinnen wie Gina Krog hatten jahrzehntelang dafür gestritten.',
    icon: 'vote',
    word: { no: 'stemmerett', de: 'Wahlrecht' },
  },
  {
    id: 'krieg',
    year: '1940–1945',
    era: 'Krieg',
    title: 'Fünf Jahre Besatzung',
    text: 'Am 9. April 1940 greift Deutschland an. König und Regierung gehen nach London, im Land kämpft der Widerstand. Am 8. Mai 1945 ist Norwegen frei – dieser Tag heißt heute „frigjøringsdagen“.',
    icon: 'shield',
    word: { no: 'motstandsbevegelsen', de: 'die Widerstandsbewegung' },
  },
  {
    id: 'olje',
    year: '1969',
    era: 'Ölzeitalter',
    title: 'Öl in der Nordsee',
    text: 'Kurz vor Weihnachten wird das Ölfeld Ekofisk gefunden. Norwegen wird reich – und spart einen großen Teil der Einnahmen im staatlichen Ölfonds, damit auch künftige Generationen etwas davon haben.',
    icon: 'fuel',
    word: { no: 'oljefondet', de: 'der Ölfonds' },
  },
  {
    id: 'eu',
    year: '1994',
    era: 'Europa',
    title: 'Zweimal Nein zur EU',
    text: 'Wie schon 1972 stimmt eine knappe Mehrheit gegen den Beitritt zur EU. Über den Europäischen Wirtschaftsraum ist Norwegen trotzdem eng mit Europa verbunden.',
    icon: 'globe',
    word: { no: 'folkeavstemning', de: 'Volksabstimmung' },
  },
  {
    id: 'juli',
    year: '2011',
    era: 'Gegenwart',
    title: 'Der 22. Juli',
    text: 'Ein rechtsextremer Terrorist tötet in Oslo und auf der Insel Utøya 77 Menschen, die meisten von ihnen Jugendliche. Norwegen antwortet mit Rosenzügen und dem Versprechen: mehr Offenheit, mehr Demokratie.',
    icon: 'heart',
    word: { no: 'åpenhet', de: 'Offenheit' },
  },
];

export const CULTURE: CultureCard[] = [
  {
    id: 'friluftsliv',
    no: 'friluftsliv',
    de: 'Leben an der frischen Luft',
    text: 'Raus in die Natur – wandern, Ski fahren, angeln, im Zelt schlafen. Für viele Norweger ist das kein Hobby, sondern ein Lebensgefühl.',
    example: { no: 'Skal vi gå på tur i helgen?', de: 'Wollen wir am Wochenende eine Tour machen?' },
    tip: 'Eine Einladung zu einer Tour ist ein Zeichen von Freundschaft – sag Ja!',
  },
  {
    id: 'allemannsretten',
    no: 'allemannsretten',
    de: 'das Jedermannsrecht',
    text: 'Du darfst fast überall in der Natur wandern, zelten und Beeren pflücken – auch auf privatem Land. Halte mindestens 150 Meter Abstand zu Häusern.',
    example: { no: 'Her kan vi telte i natt.', de: 'Hier können wir heute Nacht zelten.' },
    tip: 'Was du mitbringst, nimmst du auch wieder mit.',
  },
  {
    id: 'koselig',
    no: 'koselig',
    de: 'gemütlich',
    text: 'Kerzen, Wolldecke, Kaffee und gute Gesellschaft. „Kos“ ist das Mittel gegen dunkle Winter – und eines der wichtigsten norwegischen Wörter.',
    example: { no: 'Så koselig å se deg!', de: 'Wie schön, dich zu sehen!' },
    tip: 'Beim nächsten Treffen bedankt man sich für das letzte: „Takk for sist!“',
  },
  {
    id: 'dugnad',
    no: 'dugnad',
    de: 'gemeinsamer Arbeitseinsatz',
    text: 'Nachbarn räumen zusammen den Hof auf, Eltern streichen den Kindergarten. Wer mitmacht, gehört dazu – danach gibt es Kaffee und Waffeln.',
    example: { no: 'Det er dugnad på lørdag.', de: 'Am Samstag ist Arbeitseinsatz.' },
    tip: 'Geh hin, auch wenn du nur eine Stunde Zeit hast – so lernst du die Nachbarn kennen.',
  },
  {
    id: 'janteloven',
    no: 'janteloven',
    de: 'das Gesetz von Jante',
    text: 'Eine ungeschriebene Regel aus einem Roman von Aksel Sandemose: Glaub nicht, dass du etwas Besseres bist. Angeben gilt als unhöflich, Bescheidenheit als Tugend.',
    example: { no: 'Han skryter aldri.', de: 'Er gibt nie an.' },
    tip: 'Erzähle von deinen Erfolgen lieber nüchtern – das kommt besser an.',
  },
  {
    id: 'matpakke',
    no: 'matpakke',
    de: 'das Pausenbrot',
    text: 'Mittags essen viele mitgebrachte Brote, oft mit Käse oder Leberpastete, sorgfältig in Butterbrotpapier gewickelt. Schlicht, praktisch, typisch.',
    example: { no: 'Har du med deg matpakke?', de: 'Hast du ein Pausenbrot dabei?' },
    tip: 'Die Mittagspause ist oft nur eine halbe Stunde – dafür endet der Arbeitstag früh.',
  },
  {
    id: 'brunost',
    no: 'brunost',
    de: 'brauner Käse',
    text: 'Süßlicher Käse aus Molke, karamellbraun. Man schneidet ihn hauchdünn mit dem Käsehobel – einer norwegischen Erfindung.',
    example: { no: 'Kan du sende meg osten?', de: 'Kannst du mir den Käse reichen?' },
  },
  {
    id: 'hytte',
    no: 'hytta',
    de: 'die Hütte',
    text: 'Rund die Hälfte der Norweger hat Zugang zu einer Hütte – in den Bergen oder am Meer. Manche haben weder Strom noch fließendes Wasser, und genau das ist der Reiz.',
    example: { no: 'Vi drar på hytta i påsken.', de: 'Wir fahren an Ostern in die Hütte.' },
  },
  {
    id: 'klaer',
    no: 'Det finnes ikke dårlig vær, bare dårlige klær.',
    de: 'Es gibt kein schlechtes Wetter, nur schlechte Kleidung.',
    text: 'Das Lieblingssprichwort aller Eltern. Kinder spielen bei jedem Wetter draußen – auch im Kindergarten.',
    example: { no: 'Husk regntøyet!', de: 'Denk an die Regenkleidung!' },
    tip: 'Kauf dir Unterwäsche aus Wolle – sie wärmt auch, wenn sie nass ist.',
  },
  {
    id: 'takk',
    no: 'Takk for maten!',
    de: 'Danke für das Essen!',
    text: 'Nach jeder Mahlzeit bedankt man sich bei der Person, die gekocht hat – auch Kinder bei ihren Eltern.',
    example: { no: 'Velbekomme!', de: 'Gern geschehen! (Antwort darauf)' },
  },
  {
    id: 'fredagstaco',
    no: 'fredagstaco',
    de: 'Freitags-Taco',
    text: 'Ja, wirklich: Tacos sind am Freitagabend das norwegische Familienessen schlechthin – gemütlich, mit allen am Tisch.',
    example: { no: 'Det er fredag – vi lager taco!', de: 'Es ist Freitag – wir machen Tacos!' },
  },
  {
    id: 'paaskekrim',
    no: 'påskekrim',
    de: 'Oster-Krimi',
    text: 'Zu Ostern lesen Norweger Krimis, im Fernsehen laufen Krimiserien, und sogar auf Milchpackungen stehen Kriminalgeschichten. Dazu gehören Apfelsinen und der Schokoriegel „Kvikk Lunsj“ auf der Skitour.',
    example: { no: 'Hvem er morderen?', de: 'Wer ist der Mörder?' },
  },
  {
    id: 'russ',
    no: 'russen',
    de: 'die Abschlussschüler',
    text: 'Im Frühling feiern Schulabgänger wochenlang in roten oder blauen Overalls – bis zum großen Umzug am 17. Mai.',
    example: { no: 'Russen feirer fram til 17. mai.', de: 'Die Abschlussschüler feiern bis zum 17. Mai.' },
  },
];

export const REGIONS: Region[] = [
  {
    id: 'nord',
    name: 'Nord-Norge',
    direction: 'Norden',
    text: 'Nordlicht, Mitternachtssonne und Fischerdörfer auf den Lofoten. Im Winter bleibt die Sonne wochenlang unter dem Horizont – die Dunkelzeit heißt „mørketid“.',
    sound: 'Statt „jeg“ hörst du oft „æ“: „Æ e fra Tromsø.“',
    sights: ['Lofoten', 'Tromsø', 'Nordkapp'],
    phrase: { no: 'Har du sett nordlyset?', de: 'Hast du das Nordlicht gesehen?' },
  },
  {
    id: 'trondelag',
    name: 'Trøndelag',
    direction: 'Mitte',
    text: 'Das historische Herz des Landes. In Trondheim steht der Nidarosdom, die größte mittelalterliche Kirche im Norden.',
    sound: 'Auch hier „æ“ statt „jeg“, und viele Wortenden werden verschluckt: „Æ e trønder.“',
    sights: ['Trondheim', 'Røros'],
    phrase: { no: 'Vi skal besøke Nidarosdomen.', de: 'Wir besuchen den Nidarosdom.' },
  },
  {
    id: 'vest',
    name: 'Vestlandet',
    direction: 'Westen',
    text: 'Fjorde, steile Berge und viel Regen. Bergen war eine wichtige Hansestadt – die bunten Holzhäuser von Bryggen sind Welterbe der UNESCO.',
    sound: '„Eg“ statt „jeg“ und ein R im Rachen wie im Deutschen: „Eg e fra Bergen.“',
    sights: ['Bergen', 'Geirangerfjorden', 'Preikestolen'],
    phrase: { no: 'Det regner igjen i Bergen.', de: 'In Bergen regnet es schon wieder.' },
  },
  {
    id: 'ost',
    name: 'Østlandet',
    direction: 'Osten',
    text: 'Hier lebt etwa die Hälfte der Menschen. Oslo ist die Hauptstadt, dahinter liegen Wälder, Seen und Skigebiete wie Lillehammer.',
    sound: 'Nah am Bokmål, das du in dieser App lernst: „Jeg er fra Oslo.“',
    sights: ['Oslo', 'Lillehammer'],
    phrase: { no: 'Skal vi ta trikken til sentrum?', de: 'Nehmen wir die Straßenbahn ins Zentrum?' },
  },
  {
    id: 'sor',
    name: 'Sørlandet',
    direction: 'Süden',
    text: 'Weiße Holzhäuser, Schären und Badebuchten. Im Sommer ist der Süden der wärmste und sonnigste Teil des Landes.',
    sound: 'Eine weiche Melodie und das R im Rachen – für deutsche Ohren oft gut zu verstehen.',
    sights: ['Kristiansand', 'Lillesand'],
    phrase: { no: 'Vi bader i sjøen hver dag.', de: 'Wir baden jeden Tag im Meer.' },
  },
];

export const YEAR: YearMoment[] = [
  { id: 'vinter', when: 'Januar', no: 'mørketid og nordlys', de: 'Dunkelzeit und Nordlicht', text: 'Im hohen Norden kehrt die Sonne erst im Januar zurück – dafür tanzt das Nordlicht. Im Süden ist Skisaison.', icon: 'snow' },
  { id: 'samefolket', when: '6. Februar', no: 'samefolkets dag', de: 'Tag des samischen Volkes', text: 'Feiertag der Samen, des indigenen Volkes im Norden. Überall weht die samische Fahne.', icon: 'sun-flag' },
  { id: 'paaske', when: 'März/April', no: 'påske', de: 'Ostern', text: 'Ostern heißt Ferien: ab in die Berge, Ski fahren, Krimis lesen.', icon: 'egg' },
  { id: 'syttende', when: '17. Mai', no: 'syttende mai', de: 'Nationalfeiertag', text: 'Kinderumzüge statt Militärparaden, festliche Trachten, Fahnen und sehr viel Eis.', icon: 'flag' },
  { id: 'sankthans', when: '23. Juni', no: 'sankthansaften', de: 'Mittsommerabend', text: 'Am hellsten Abend des Jahres brennen Feuer am Wasser.', icon: 'flame' },
  { id: 'ferie', when: 'Juli', no: 'fellesferie', de: 'gemeinsame Sommerferien', text: 'Drei Wochen im Juli macht das halbe Land Urlaub, viele Firmen schließen. Ab in die Hütte!', icon: 'tent' },
  { id: 'hoest', when: 'Herbst', no: 'bærtur og elgjakt', de: 'Beerensammeln und Elchjagd', text: 'Pilze und Beeren sammeln, Elche jagen und die Hütte winterfest machen.', icon: 'leaf' },
  { id: 'jul', when: 'Dezember', no: 'julebord og julaften', de: 'Weihnachtsfeier und Heiligabend', text: 'Lichter in allen Fenstern, Weihnachtsfeiern mit Kollegen – und am 24. Dezember Rippenbraten oder Lammrippen.', icon: 'gift' },
];

export const PEOPLE: Person[] = [
  { id: 'ibsen', name: 'Henrik Ibsen', years: '1828–1906', role: 'Dramatiker', text: 'Sein Stück „Et dukkehjem“ über eine Frau, die ihre Familie verlässt, war 1879 ein Skandal – heute ist es Weltliteratur.', line: { no: 'Ibsen skrev skuespill.', de: 'Ibsen schrieb Theaterstücke.' } },
  { id: 'munch', name: 'Edvard Munch', years: '1863–1944', role: 'Maler', text: 'Sein Bild „Skrik“ (Der Schrei) gehört zu den bekanntesten Gemälden der Welt. Du siehst es in Oslo im Nationalmuseum und im Munch-Museum.', line: { no: 'Munch malte «Skrik».', de: 'Munch malte „Der Schrei“.' } },
  { id: 'grieg', name: 'Edvard Grieg', years: '1843–1907', role: 'Komponist', text: 'Seine Musik zu „Peer Gynt“ kennst du bestimmt: „In der Halle des Bergkönigs“. Sein Haus Troldhaugen steht bei Bergen.', line: { no: 'Grieg kom fra Bergen.', de: 'Grieg kam aus Bergen.' } },
  { id: 'nansen', name: 'Fridtjof Nansen', years: '1861–1930', role: 'Polarforscher und Diplomat', text: 'Er durchquerte 1888 Grönland auf Ski und half später Hunderttausenden Flüchtlingen mit dem „Nansen-Pass“. Friedensnobelpreis 1922.', line: { no: 'Nansen gikk over Grønland på ski.', de: 'Nansen durchquerte Grönland auf Skiern.' } },
  { id: 'amundsen', name: 'Roald Amundsen', years: '1872–1928', role: 'Polarforscher', text: 'Am 14. Dezember 1911 erreichte er als erster Mensch den Südpol – mit Hundeschlitten und sehr guter Planung.', line: { no: 'Amundsen kom først til Sydpolen.', de: 'Amundsen kam als Erster zum Südpol.' } },
  { id: 'undset', name: 'Sigrid Undset', years: '1882–1949', role: 'Schriftstellerin', text: 'Ihr Roman über Kristin Lavransdatter, eine Frau im Mittelalter, brachte ihr 1928 den Nobelpreis für Literatur.', line: { no: 'Undset fikk Nobelprisen i litteratur.', de: 'Undset bekam den Nobelpreis für Literatur.' } },
  { id: 'heyerdahl', name: 'Thor Heyerdahl', years: '1914–2002', role: 'Abenteurer', text: 'Er segelte 1947 mit dem Floß „Kon-Tiki“ in 101 Tagen über den Pazifik – rund 7000 Kilometer.', line: { no: 'Heyerdahl seilte over Stillehavet.', de: 'Heyerdahl segelte über den Pazifik.' } },
  { id: 'bjorgen', name: 'Marit Bjørgen', years: 'geboren 1980', role: 'Skilangläuferin', text: 'Mit 15 olympischen Medaillen gehört sie zu den erfolgreichsten Wintersportlerinnen aller Zeiten.', line: { no: 'Hun vant mange gull i langrenn.', de: 'Sie gewann viele Goldmedaillen im Langlauf.' } },
];

export const FACTS: Fact[] = [
  { value: '5,6 Mio.', label: 'Einwohner', note: 'etwa so viele wie Berlin und Hamburg zusammen' },
  { value: '385 000 km²', label: 'Fläche mit Svalbard', note: 'etwas größer als Deutschland' },
  { value: '≈ 100 000 km', label: 'Küste mit allen Inseln', note: 'zweieinhalbmal um die Erde' },
  { value: '2469 m', label: 'Galdhøpiggen', note: 'der höchste Berg Nordeuropas' },
  { value: '205 km', label: 'Sognefjorden', note: 'der längste Fjord des Landes' },
  { value: '≈ 90 %', label: 'Strom aus Wasserkraft', note: 'Flüsse und Wasserfälle gibt es genug' },
  { value: '2 + 1', label: 'Schriftsprachen', note: 'Bokmål und Nynorsk – dazu Samisch' },
];

export const CULTURE_QUIZ: ExamQuestion[] = ([
  { id: 'ku-q1', q: 'Når er Norges nasjonaldag?', options: ['1. mai', '17. mai', '23. juni', '6. februar'], correct: 1 },
  { id: 'ku-q2', q: 'I hvilken by står Nidarosdomen?', options: ['Bergen', 'Tromsø', 'Trondheim', 'Stavanger'], correct: 2 },
  { id: 'ku-q3', q: 'Hvem kom først til Sydpolen?', options: ['Roald Amundsen', 'Fridtjof Nansen', 'Thor Heyerdahl', 'Edvard Grieg'], correct: 0 },
  { id: 'ku-q4', q: 'Hva er en dugnad?', options: ['En type ost', 'En fest om sommeren', 'En båt fra vikingtiden', 'Naboer som jobber sammen gratis'], correct: 3 },
  { id: 'ku-q5', q: 'Hvilket år fikk Norge grunnloven?', options: ['1349', '1814', '1905', '1969'], correct: 1 },
  { id: 'ku-q6', q: 'Hva fant man i Nordsjøen i 1969?', options: ['olje', 'gull', 'et vikingskip', 'en ny øy'], correct: 0 },
  { id: 'ku-q7', q: 'Hvem malte «Skrik»?', options: ['Henrik Ibsen', 'Sigrid Undset', 'Edvard Grieg', 'Edvard Munch'], correct: 3 },
  { id: 'ku-q8', q: 'Hva sier du etter middagen?', options: ['God morgen!', 'Takk for maten!', 'Ha det bra!', 'Unnskyld!'], correct: 1 },
] satisfies ExamQuestion[]).map((q) => ({ ...q, ...mixOptions(q.options, q.correct, q.id) }));

/** View for the client: everything except the quiz solutions. */
export function publicCulture() {
  return {
    timeline: TIMELINE,
    culture: CULTURE,
    regions: REGIONS,
    year: YEAR,
    people: PEOPLE,
    facts: FACTS,
    quiz: CULTURE_QUIZ.map((q) => ({ id: q.id, q: q.q, options: q.options })),
  };
}
