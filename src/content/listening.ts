/**
 * Listening comprehension (H-01): level-appropriate dialogues with comprehension questions and dictations.
 * Played back via the Norwegian speech output of the browser/operating system.
 * Created editorially; a review by a Norwegian teacher is recommended.
 */
import * as z from 'zod';
import { levelSchema, type Level } from '../domain/exercise-schema.ts';
import { exercises } from './builders.ts';
import { tr } from './grammar-more.ts';
import { newListeningDrafts } from './listening-new.ts';

const t = z.string().trim().min(1);

export const listeningItemSchema = z.object({
  id: z.string().regex(/^h-[a-c][0-9]-[0-9]{2}$/),
  level: levelSchema,
  order: z.number().int(),
  title: t,
  topic: t,
  situation: t,
  lines: z.array(z.object({ speaker: t, no: t, de: t })).min(2).max(14),
  exerciseIds: z.array(t).min(3),
});
export type ListeningItem = z.infer<typeof listeningItemSchema>;

export interface ListeningDraft {
  id: string;
  level: Level;
  title: string;
  topic: string;
  situation: string;
  lines: [string, string, string][];
  questions: [string, string[], number, string][];
  dictation: [string, string, string[]?][];
}

const skillFor = (level: Level): string => (level === 'A0' || level === 'A1' ? 'listen.basic' : level === 'A2' ? 'listen.everyday' : level === 'B1' ? 'listen.social' : 'listen.work');

/** „Deutsch ¦ English“ → German text, English registered (1.13.0); older texts have their English in the lists of the interface. */
function both(s: string, wrap = (x: string, _en: boolean): string => x): string {
  const [de, en] = s.split(' ¦ ') as [string, string?];
  return en && en !== de ? tr(wrap(de, false), wrap(en, true)) : wrap(de, false);
}

function build(d: ListeningDraft, order: number) {
  const x = exercises({ prefix: d.id, level: d.level, skillId: skillFor(d.level), objective: `Hörverstehen: ${d.title}`, practiceId: d.id });
  // 0.15.4: with names per line so that the dialogue is played with distributed voices (previously continuous text, one voice)
  const listen = d.lines.map((l) => `${l[0]}: ${l[1]}`).join('\n');
  const ex = [
    ...d.questions.map(([q, opts, i, why]) => x.listenMc(listen, both(q), opts.map((o) => both(o)), i, { why: both(why), diff: d.level === 'A0' || d.level === 'A1' ? 1 : 2 })),
    ...d.dictation.map(([s, de, also]) => x.dictation(s, both(de), { why: both(de, (y, en) => `${en ? 'The sentence is' : 'Der Satz lautet'}: „${s}“ – ${y}`) }, also ?? [])),
  ];
  const item: ListeningItem = {
    id: d.id,
    level: d.level,
    order,
    title: d.title,
    topic: both(d.topic),
    situation: both(d.situation),
    lines: d.lines.map(([speaker, no, de]) => ({ speaker, no, de: both(de) })),
    exerciseIds: ex.map((e) => e.id),
  };
  return { item, exercises: ex };
}

const drafts: ListeningDraft[] = [
  {
    id: 'h-a0-01',
    level: 'A0',
    title: 'Hei og hå!',
    topic: 'Begrüßung',
    situation: 'Zwei Personen begrüßen sich auf der Straße.',
    lines: [
      ['Kari', 'Hei! Hvordan går det?', 'Hallo! Wie geht es?'],
      ['Knut', 'Hei! Det går bra, takk. Og med deg?', 'Hallo! Gut, danke. Und dir?'],
      ['Kari', 'Fint, takk!', 'Gut, danke!'],
      ['Knut', 'Ha det bra!', 'Mach’s gut!'],
    ],
    questions: [
      ['Wie geht es Knut?', ['gut', 'schlecht', 'Er ist müde.', 'Das sagt er nicht.'], 0, 'Knut sagt: „Det går bra, takk.“'],
      ['Womit verabschiedet sich Knut?', ['God morgen', 'Ha det bra', 'Takk for maten', 'Hei'], 1, '„Ha det bra!“ – Mach’s gut!'],
    ],
    dictation: [['Hvordan går det?', 'Wie geht es?']],
  },
  {
    id: 'h-a0-02',
    level: 'A0',
    title: 'På hotellet',
    topic: 'Zahlen',
    situation: 'Jemand nennt eine Zimmernummer und eine Uhrzeit.',
    lines: [
      ['Resepsjon', 'Hei og velkommen! Du har rom nummer tolv.', 'Hallo und willkommen! Du hast Zimmer Nummer zwölf.'],
      ['Gjest', 'Takk! Når er frokosten?', 'Danke! Wann ist das Frühstück?'],
      ['Resepsjon', 'Frokosten er klokka sju.', 'Das Frühstück ist um sieben Uhr.'],
      ['Gjest', 'Supert, tusen takk.', 'Super, vielen Dank.'],
    ],
    questions: [
      ['Welche Zimmernummer hat der Gast?', ['2', '12', '20', '7'], 1, '„rom nummer tolv“ – tolv = 12.'],
      ['Wann gibt es Frühstück?', ['um 6 Uhr', 'um 7 Uhr', 'um 8 Uhr', 'um 12 Uhr'], 1, '„klokka sju“ = um sieben Uhr.'],
    ],
    dictation: [['Tusen takk.', 'Vielen Dank.']],
  },
  {
    id: 'h-a1-01',
    level: 'A1',
    title: 'På kafeen',
    topic: 'Café',
    situation: 'Bestellung in einem Café in Oslo.',
    lines: [
      ['Servitør', 'Hei! Hva skal det være?', 'Hallo! Was darf es sein?'],
      ['Kunde', 'Jeg vil gjerne ha en kaffe og en vaffel.', 'Ich hätte gern einen Kaffee und eine Waffel.'],
      ['Servitør', 'Med syltetøy og rømme?', 'Mit Marmelade und Sauerrahm?'],
      ['Kunde', 'Ja takk. Hva koster det?', 'Ja, bitte. Was kostet das?'],
      ['Servitør', 'Det blir åtti kroner.', 'Das macht achtzig Kronen.'],
      ['Kunde', 'Kan jeg betale med kort?', 'Kann ich mit Karte zahlen?'],
      ['Servitør', 'Selvfølgelig!', 'Selbstverständlich!'],
    ],
    questions: [
      ['Was bestellt der Kunde?', ['Tee und Kuchen', 'Kaffee und eine Waffel', 'Kaffee und ein Brötchen', 'nur Kaffee'], 1, '„en kaffe og en vaffel“.'],
      ['Wie viel kostet es?', ['18 Kronen', '80 Kronen', '88 Kronen', '8 Kronen'], 1, '„åtti kroner“ = 80 Kronen.'],
      ['Wie bezahlt der Kunde?', ['mit Bargeld', 'mit Karte', 'per App', 'gar nicht'], 1, '„Kan jeg betale med kort?“ – „Selvfølgelig!“'],
    ],
    dictation: [
      ['Jeg vil gjerne ha en kaffe.', 'Ich hätte gern einen Kaffee.'],
      ['Kan jeg betale med kort?', 'Kann ich mit Karte bezahlen?'],
    ],
  },
  {
    id: 'h-a1-02',
    level: 'A1',
    title: 'Hvem er du?',
    topic: 'Vorstellung',
    situation: 'Zwei neue Kursteilnehmende lernen sich kennen.',
    lines: [
      ['Silje', 'Hei, jeg heter Silje. Hva heter du?', 'Hallo, ich heiße Silje. Wie heißt du?'],
      ['Marco', 'Jeg heter Marco. Jeg kommer fra Italia.', 'Ich heiße Marco. Ich komme aus Italien.'],
      ['Silje', 'Hyggelig! Jeg kommer fra Tyskland. Hva jobber du med?', 'Freut mich! Ich komme aus Deutschland. Was arbeitest du?'],
      ['Marco', 'Jeg er kokk. Og du?', 'Ich bin Koch. Und du?'],
      ['Silje', 'Jeg er sykepleier. Jeg bor i Bergen nå.', 'Ich bin Krankenpflegerin. Ich wohne jetzt in Bergen.'],
    ],
    questions: [
      ['Woher kommt Marco?', ['aus Deutschland', 'aus Italien', 'aus Norwegen', 'aus Spanien'], 1, '„Jeg kommer fra Italia.“'],
      ['Was ist Silje von Beruf?', ['Köchin', 'Lehrerin', 'Krankenpflegerin', 'Ingenieurin'], 2, '„Jeg er sykepleier.“'],
      ['Wo wohnt Silje jetzt?', ['in Oslo', 'in Bergen', 'in Tromsø', 'in Deutschland'], 1, '„Jeg bor i Bergen nå.“'],
    ],
    dictation: [
      ['Jeg kommer fra Tyskland.', 'Ich komme aus Deutschland.'],
      ['Hva heter du?', 'Wie heißt du?'],
    ],
  },
  {
    id: 'h-a1-03',
    level: 'A1',
    title: 'I butikken',
    topic: 'Einkaufen',
    situation: 'Einkauf im Supermarkt.',
    lines: [
      ['Kunde', 'Unnskyld, hvor er melken?', 'Entschuldigung, wo ist die Milch?'],
      ['Ansatt', 'Melken står der borte, ved siden av osten.', 'Die Milch steht dort drüben, neben dem Käse.'],
      ['Kunde', 'Takk. Har dere også brød?', 'Danke. Haben Sie auch Brot?'],
      ['Ansatt', 'Ja, brødet er rett fram.', 'Ja, das Brot ist geradeaus.'],
      ['Kunde', 'Trenger jeg en pose?', 'Brauche ich eine Tüte?'],
      ['Ansatt', 'En pose koster tre kroner.', 'Eine Tüte kostet drei Kronen.'],
    ],
    questions: [
      ['Wo steht die Milch?', ['neben dem Brot', 'neben dem Käse', 'an der Kasse', 'geradeaus'], 1, '„ved siden av osten“ = neben dem Käse.'],
      ['Was kostet eine Tüte?', ['3 Kronen', '13 Kronen', '30 Kronen', 'nichts'], 0, '„tre kroner“ = drei Kronen.'],
    ],
    dictation: [
      ['Hvor er melken?', 'Wo ist die Milch?'],
      ['Har dere brød?', 'Haben Sie Brot?'],
    ],
  },
  {
    id: 'h-a2-01',
    level: 'A2',
    title: 'Visning',
    topic: 'Wohnen',
    situation: 'Besichtigung einer Wohnung in Trondheim.',
    lines: [
      ['Utleier', 'Velkommen! Her er stua. Den er ganske stor og lys.', 'Willkommen! Hier ist das Wohnzimmer. Es ist ziemlich groß und hell.'],
      ['Leietaker', 'Så fint! Hvor mange soverom er det?', 'Wie schön! Wie viele Schlafzimmer gibt es?'],
      ['Utleier', 'Det er to soverom. Kjøkkenet ble pusset opp i fjor.', 'Es gibt zwei Schlafzimmer. Die Küche wurde letztes Jahr renoviert.'],
      ['Leietaker', 'Er strøm inkludert i husleia?', 'Ist Strom in der Miete enthalten?'],
      ['Utleier', 'Nei, strøm kommer i tillegg. Internett er inkludert.', 'Nein, Strom kommt dazu. Internet ist inklusive.'],
      ['Leietaker', 'Når kan jeg flytte inn?', 'Wann kann ich einziehen?'],
      ['Utleier', 'Leiligheten er ledig fra første april.', 'Die Wohnung ist ab dem ersten April frei.'],
    ],
    questions: [
      ['Wie viele Schlafzimmer hat die Wohnung?', ['eins', 'zwei', 'drei', 'keins'], 1, '„Det er to soverom.“'],
      ['Was ist in der Miete enthalten?', ['Strom', 'Internet', 'Strom und Internet', 'nichts'], 1, '„Nei, strøm kommer i tillegg. Internett er inkludert.“'],
      ['Ab wann ist die Wohnung frei?', ['ab 1. März', 'ab 1. April', 'sofort', 'ab Mai'], 1, '„ledig fra første april“.'],
    ],
    dictation: [
      ['Når kan jeg flytte inn?', 'Wann kann ich einziehen?'],
      ['Er strøm inkludert?', 'Ist Strom inklusive?'],
    ],
  },
  {
    id: 'h-a2-02',
    level: 'A2',
    title: 'Hos legen',
    topic: 'Gesundheit',
    situation: 'Gespräch in der Arztpraxis.',
    lines: [
      ['Lege', 'Hei, hva kan jeg hjelpe deg med?', 'Hallo, wie kann ich dir helfen?'],
      ['Pasient', 'Jeg har hatt vondt i ryggen i en uke.', 'Ich habe seit einer Woche Rückenschmerzen.'],
      ['Lege', 'Har du løftet noe tungt?', 'Hast du etwas Schweres gehoben?'],
      ['Pasient', 'Ja, jeg hjalp en venn med flyttingen.', 'Ja, ich habe einem Freund beim Umzug geholfen.'],
      ['Lege', 'Du må hvile deg noen dager og gå små turer.', 'Du musst dich ein paar Tage ausruhen und kleine Spaziergänge machen.'],
      ['Lege', 'Hvis det ikke blir bedre, kan du komme tilbake om to uker.', 'Wenn es nicht besser wird, kannst du in zwei Wochen wiederkommen.'],
    ],
    questions: [
      ['Wo hat der Patient Schmerzen?', ['im Kopf', 'im Rücken', 'im Bauch', 'im Hals'], 1, '„vondt i ryggen“ = Rückenschmerzen.'],
      ['Woher kommen die Schmerzen vermutlich?', ['vom Sport', 'vom Umzug eines Freundes', 'vom Sitzen im Büro', 'von einem Unfall'], 1, '„Jeg hjalp en venn med flyttingen.“'],
      ['Was rät die Ärztin?', ['sofort operieren', 'ausruhen und kleine Spaziergänge', 'viel Sport treiben', 'zur Arbeit gehen'], 1, '„hvile deg noen dager og gå små turer“.'],
    ],
    dictation: [
      ['Jeg har vondt i ryggen.', 'Ich habe Rückenschmerzen.'],
      ['Du må hvile deg.', 'Du musst dich ausruhen.'],
    ],
  },
  {
    id: 'h-a2-03',
    level: 'A2',
    title: 'Toget er forsinket',
    topic: 'Verkehr',
    situation: 'Durchsage am Bahnhof und kurzes Gespräch.',
    lines: [
      ['Høyttaler', 'Toget til Bergen er dessverre forsinket med tjue minutter.', 'Der Zug nach Bergen hat leider zwanzig Minuten Verspätung.'],
      ['Reisende', 'Unnskyld, betyr det at jeg ikke rekker bussen på Voss?', 'Entschuldigung, heißt das, dass ich den Bus in Voss nicht schaffe?'],
      ['Konduktør', 'Bussen venter vanligvis på toget. Du kan spørre sjåføren.', 'Der Bus wartet normalerweise auf den Zug. Du kannst den Fahrer fragen.'],
      ['Reisende', 'Takk! Fra hvilket spor går toget?', 'Danke! Von welchem Gleis fährt der Zug?'],
      ['Konduktør', 'Spor fire.', 'Gleis vier.'],
    ],
    questions: [
      ['Wie viel Verspätung hat der Zug?', ['2 Minuten', '12 Minuten', '20 Minuten', '1 Stunde'], 2, '„forsinket med tjue minutter“.'],
      ['Von welchem Gleis fährt der Zug?', ['Gleis 2', 'Gleis 4', 'Gleis 14', 'Gleis 40'], 1, '„Spor fire.“'],
    ],
    dictation: [
      ['Toget er forsinket.', 'Der Zug hat Verspätung.'],
      ['Fra hvilket spor går toget?', 'Von welchem Gleis fährt der Zug?'],
    ],
  },
  {
    id: 'h-b1-01',
    level: 'B1',
    title: 'Første dag på jobb',
    topic: 'Arbeit',
    situation: 'Eine neue Kollegin wird eingearbeitet.',
    lines: [
      ['Leder', 'Velkommen, Astrid! Jeg skal vise deg rundt.', 'Willkommen, Astrid! Ich zeige dir alles.'],
      ['Leder', 'Her er kontoret ditt. Kristin, som sitter ved vinduet, blir fadderen din.', 'Hier ist dein Büro. Kristin, die am Fenster sitzt, wird deine Patin.'],
      ['Astrid', 'Så fint. Når har vi lunsj?', 'Schön. Wann ist Mittagspause?'],
      ['Leder', 'Vi spiser sammen i kantina klokka halv tolv.', 'Wir essen um halb zwölf zusammen in der Kantine.'],
      ['Leder', 'På fredag har vi avdelingsmøte. Der kan du presentere deg selv.', 'Am Freitag haben wir eine Abteilungsbesprechung. Dort kannst du dich vorstellen.'],
      ['Astrid', 'Det gleder jeg meg til.', 'Darauf freue ich mich.'],
    ],
    questions: [
      ['Wer wird Astrids Patin?', ['die Chefin', 'Kristin', 'eine Kollegin aus der Kantine', 'niemand'], 1, '„Kristin, som sitter ved vinduet, blir fadderen din.“'],
      ['Wann ist Mittagspause?', ['um 11 Uhr', 'um halb zwölf', 'um 12 Uhr', 'um halb eins'], 1, '„klokka halv tolv“ = 11:30 Uhr (halb zwölf).'],
      ['Was passiert am Freitag?', ['Ein Ausflug', 'Eine Abteilungsbesprechung', 'Ein Firmenfest', 'Ein Kurs'], 1, '„På fredag har vi avdelingsmøte.“'],
    ],
    dictation: [
      ['Jeg skal vise deg rundt.', 'Ich zeige dir alles.'],
      ['Det gleder jeg meg til.', 'Darauf freue ich mich.'],
    ],
  },
  {
    id: 'h-b1-02',
    level: 'B1',
    title: 'Værmelding',
    topic: 'Nachrichten',
    situation: 'Wetterbericht im Radio.',
    lines: [
      ['Radio', 'Her er værmeldingen for morgendagen.', 'Hier ist die Wettervorhersage für morgen.'],
      ['Radio', 'På Østlandet blir det sol og opptil åtte grader.', 'Im Osten des Landes gibt es Sonne und bis zu acht Grad.'],
      ['Radio', 'På Vestlandet ventes det mye regn og sterk vind.', 'Im Westen werden viel Regen und starker Wind erwartet.'],
      ['Radio', 'I Nord-Norge kan det komme snø i fjellet.', 'In Nordnorwegen kann es in den Bergen schneien.'],
      ['Radio', 'Bilister bes om å kjøre forsiktig.', 'Autofahrer werden gebeten, vorsichtig zu fahren.'],
    ],
    questions: [
      ['Wie wird das Wetter im Osten (Østlandet)?', ['Regen und Wind', 'Sonne, bis zu 8 Grad', 'Schnee', 'Nebel'], 1, '„sol og opptil åtte grader“.'],
      ['Wo wird viel Regen erwartet?', ['im Osten', 'im Westen', 'im Norden', 'überall'], 1, '„På Vestlandet ventes det mye regn“.'],
      ['Worum werden Autofahrer gebeten?', ['zu Hause zu bleiben', 'vorsichtig zu fahren', 'Winterreifen zu kaufen', 'den Zug zu nehmen'], 1, '„Bilister bes om å kjøre forsiktig.“ (s-Passiv: bes = werden gebeten)'],
    ],
    dictation: [['Det blir sol og åtte grader.', 'Es gibt Sonne und acht Grad.', ['Det blir sol og 8 grader.']]],
  },
  {
    id: 'h-b2-01',
    level: 'B2',
    title: 'Jobbintervju',
    topic: 'Bewerbung',
    situation: 'Ausschnitt aus einem Vorstellungsgespräch.',
    lines: [
      ['Intervjuer', 'Kan du fortelle litt om hvorfor du søker denne stillingen?', 'Kannst du ein bisschen erzählen, warum du dich auf diese Stelle bewirbst?'],
      ['Søker', 'Jeg har jobbet med nettverk i mange år, og nå ønsker jeg mer ansvar.', 'Ich arbeite seit vielen Jahren mit Netzwerken und möchte jetzt mehr Verantwortung.'],
      ['Søker', 'Dessuten har jeg lyst til å bo i Norge med familien min.', 'Außerdem möchte ich mit meiner Familie in Norwegen leben.'],
      ['Intervjuer', 'Hva ser du på som din største styrke?', 'Was siehst du als deine größte Stärke?'],
      ['Søker', 'Jeg er flink til å forklare tekniske ting enkelt fordi jeg har lært opp mange lærlinger.', 'Ich kann technische Dinge gut einfach erklären, weil ich viele Auszubildende ausgebildet habe.'],
      ['Intervjuer', 'Det høres relevant ut. Vi kommer tilbake til deg innen en uke.', 'Das klingt relevant. Wir melden uns innerhalb einer Woche bei dir.'],
    ],
    questions: [
      ['Warum bewirbt sich die Person?', ['Sie möchte weniger arbeiten.', 'Sie möchte mehr Verantwortung.', 'Sie wurde gekündigt.', 'Sie möchte studieren.'], 1, '„nå ønsker jeg mer ansvar“.'],
      ['Was nennt die Person als größte Stärke?', ['Pünktlichkeit', 'Technische Dinge einfach erklären', 'Verkaufstalent', 'Sprachkenntnisse'], 1, '„flink til å forklare tekniske ting enkelt“.'],
      ['Wann gibt es eine Rückmeldung?', ['sofort', 'innerhalb einer Woche', 'in einem Monat', 'gar nicht'], 1, '„innen en uke“.'],
    ],
    dictation: [['Jeg ønsker mer ansvar.', 'Ich möchte mehr Verantwortung.']],
  },
  {
    id: 'h-b2-02',
    level: 'B2',
    title: 'Møte om ny turnus',
    topic: 'Meeting',
    situation: 'Teambesprechung über einen neuen Schichtplan.',
    lines: [
      ['Leder', 'Første sak på dagsordenen er den nye turnusen.', 'Der erste Punkt auf der Tagesordnung ist der neue Schichtplan.'],
      ['Ola', 'Jeg ser det litt annerledes. Hvis vi jobber tolv timer, blir mange for slitne.', 'Ich sehe das etwas anders. Wenn wir zwölf Stunden arbeiten, werden viele zu müde.'],
      ['Aisha', 'Det er et godt poeng. Kanskje vi kunne teste den i en måned først?', 'Das ist ein guter Punkt. Vielleicht könnten wir ihn erst einen Monat testen?'],
      ['Leder', 'Jeg foreslår at vi tester den i fire uker og evaluerer etterpå.', 'Ich schlage vor, dass wir ihn vier Wochen testen und danach auswerten.'],
      ['Leder', 'Er alle enige? Da går vi videre til neste sak.', 'Sind alle einverstanden? Dann gehen wir zum nächsten Punkt.'],
    ],
    questions: [
      ['Welche Sorge hat Ola?', ['zu wenig Geld', 'dass viele zu müde werden', 'zu wenig Personal', 'dass es zu teuer ist'], 1, '„… blir mange for slitne.“'],
      ['Was wird entschieden?', ['Der Plan wird abgelehnt.', 'Der Plan wird vier Wochen getestet.', 'Der Plan gilt sofort dauerhaft.', 'Es wird nichts entschieden.'], 1, '„… at vi tester den i fire uker og evaluerer etterpå.“'],
    ],
    dictation: [['Jeg ser det litt annerledes.', 'Ich sehe das etwas anders.']],
  },
  {
    id: 'h-c1-01',
    level: 'C1',
    title: 'Det er ikke bare bare',
    topic: 'Redewendungen',
    situation: 'Zwei Freunde unterhalten sich über einen Neuanfang.',
    lines: [
      ['Per', 'Så du har sagt opp jobben og skal flytte nordover?', 'Du hast also gekündigt und ziehst in den Norden?'],
      ['Maja', 'Ja, men det er ikke bare bare. Jeg holdt på å kaste inn håndkleet flere ganger.', 'Ja, aber das ist nicht so einfach. Ich hätte fast mehrmals das Handtuch geworfen.'],
      ['Per', 'Du har jo alltid hatt is i magen.', 'Du hast ja immer einen kühlen Kopf bewahrt.'],
      ['Maja', 'Kanskje. Og med ny jobb og nærhet til fjellet slår jeg to fluer i en smekk.', 'Vielleicht. Und mit neuem Job und Nähe zu den Bergen schlage ich zwei Fliegen mit einer Klappe.'],
      ['Per', 'Det går nok på skinner!', 'Das läuft bestimmt wie geschmiert!'],
    ],
    questions: [
      ['Was bedeutet Majas „det er ikke bare bare“?', ['Es ist ganz einfach.', 'Es ist nicht so einfach.', 'Es ist egal.', 'Es ist schon erledigt.'], 1, '„ikke bare bare“ = nicht so einfach.'],
      ['Was sagt Per über Maja?', ['Sie ist oft nervös.', 'Sie bewahrt immer einen kühlen Kopf.', 'Sie gibt schnell auf.', 'Sie mag keine Berge.'], 1, '„is i magen“ = kühler Kopf, Ruhe.'],
    ],
    dictation: [['Det er ikke bare bare.', 'Das ist nicht so einfach.']],
  },
];

const built = [...drafts, ...newListeningDrafts].map((d, i) => build(d, i + 1));
export const listeningItems: ListeningItem[] = built.map((b) => b.item);
export const listeningExercises = built.flatMap((b) => b.exercises);
