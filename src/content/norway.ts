/**
 * Topic worlds „Living & working in Norway“ (NO-01 … NO-04).
 * Per world: matching lessons, phrases to read aloud, role plays for the AI tutor
 * and writing tasks. Factual information (taxes, residence, administration) is deliberately
 * not given here – only references to the responsible official bodies (NO-04).
 */
import * as z from 'zod';
import { levelSchema } from '../domain/exercise-schema.ts';

const t = z.string().trim().min(1);

export const norwayWorldSchema = z.object({
  id: z.string().regex(/^[a-z-]+$/),
  title: t,
  subtitle: t,
  icon: z.enum(['home', 'briefcase', 'cart', 'users', 'landmark']),
  intro: t,
  lessonIds: z.array(t),
  phrases: z.array(z.object({ situation: t, items: z.array(z.object({ no: t, de: t })).min(2) })).min(2),
  roleplays: z.array(z.object({ id: t, title: t, level: levelSchema, prompt: t })).min(1),
  writingTasks: z.array(z.object({ title: t, level: levelSchema, task: t })).min(1),
  officialSources: z.array(z.object({ name: t, url: z.string().url(), topic: t })).default([]),
});
export type NorwayWorld = z.infer<typeof norwayWorldSchema>;

const rp = (situation: string, role: string, goal: string): string =>
  `Lass uns ein Rollenspiel auf Norwegisch üben. Situation: ${situation} Du spielst ${role}. Mein Ziel: ${goal} Beginne du mit dem ersten Satz auf Norwegisch, passend zu meinem Niveau, und warte dann auf meine Antwort. Korrigiere meine Fehler kurz auf Deutsch.`;

export const norwayWorlds: NorwayWorld[] = [
  {
    id: 'wohnen',
    title: 'Wohnen & Umzug',
    subtitle: 'Wohnungssuche, Besichtigung, Mietkommunikation, Nachbarschaft',
    icon: 'home',
    intro: 'Von der Anzeige über die Besichtigung bis zur Nachricht an den Vermieter: Hier übst du alles, was du für eine Wohnung in Norwegen sprachlich brauchst.',
    lessonIds: ['a2-01', 'a2-02', 'b1-04'],
    phrases: [
      {
        situation: 'Anfrage auf eine Anzeige',
        items: [
          { no: 'Hei! Jeg er interessert i leiligheten. Er den fortsatt ledig?', de: 'Hallo! Ich interessiere mich für die Wohnung. Ist sie noch frei?' },
          { no: 'Når er det visning?', de: 'Wann ist die Besichtigung?' },
          { no: 'Er strøm og internett inkludert i husleia?', de: 'Sind Strom und Internet in der Miete enthalten?' },
          { no: 'Hvor stort er depositumet?', de: 'Wie hoch ist die Kaution?' },
        ],
      },
      {
        situation: 'Bei der Besichtigung',
        items: [
          { no: 'Når kan jeg flytte inn?', de: 'Wann kann ich einziehen?' },
          { no: 'Er det lov å ha husdyr?', de: 'Sind Haustiere erlaubt?' },
          { no: 'Hvor lang er oppsigelsestiden?', de: 'Wie lang ist die Kündigungsfrist?' },
          { no: 'Jeg er veldig interessert. Hva er neste steg?', de: 'Ich bin sehr interessiert. Was ist der nächste Schritt?' },
        ],
      },
      {
        situation: 'Probleme melden',
        items: [
          { no: 'Vasken på badet er tett.', de: 'Das Waschbecken im Bad ist verstopft.' },
          { no: 'Varmtvannet fungerer ikke.', de: 'Das Warmwasser funktioniert nicht.' },
          { no: 'Når kan noen komme og se på det?', de: 'Wann kann jemand vorbeikommen und es sich ansehen?' },
        ],
      },
    ],
    roleplays: [
      { id: 'visning', title: 'Wohnungsbesichtigung', level: 'A2', prompt: rp('Ich besichtige eine 2-Zimmer-Wohnung in Oslo.', 'die Vermieterin Kari', 'Fragen zu Miete, Kaution, Einzugstermin und Haustieren stellen und Interesse zeigen.') },
      { id: 'utleier-feil', title: 'Defekt beim Vermieter melden', level: 'B1', prompt: rp('In meiner Mietwohnung funktioniert seit zwei Tagen das Warmwasser nicht.', 'den Vermieter Per, der wenig Zeit hat', 'Das Problem höflich, aber bestimmt erklären und einen Reparaturtermin vereinbaren.') },
      { id: 'nabo', title: 'Neue Nachbarn kennenlernen', level: 'A2', prompt: rp('Ich bin gerade eingezogen und treffe im Treppenhaus meine Nachbarin.', 'die freundliche Nachbarin Ingrid', 'Mich vorstellen, Smalltalk führen und nach dem nächsten „dugnad“ fragen.') },
    ],
    writingTasks: [
      { title: 'Anfrage auf eine Wohnungsanzeige', level: 'A2', task: 'Schreibe eine kurze Nachricht an einen Vermieter: Stell dich vor, sag, dass du dich für die Wohnung interessierst, und frag nach einem Besichtigungstermin.' },
      { title: 'Defekt melden', level: 'B1', task: 'Schreibe dem Vermieter eine E-Mail: Die Heizung im Schlafzimmer funktioniert nicht. Beschreibe das Problem und bitte um einen Termin.' },
    ],
    officialSources: [],
  },
  {
    id: 'beruf',
    title: 'Beruf & Karriere',
    subtitle: 'Stellenanzeigen, Bewerbung, Interview, Meetings, E-Mails, Small Talk',
    icon: 'briefcase',
    intro: 'Sprachlich fit für den norwegischen Arbeitsmarkt: Anzeigen lesen, Bewerbung schreiben, im Interview überzeugen und im Team mitreden.',
    lessonIds: ['a1-01', 'b1-02', 'b2-01', 'b2-02', 'b2-03', 'b2-04', 'c1-03'],
    phrases: [
      {
        situation: 'Bewerbung & Interview',
        items: [
          { no: 'Jeg viser til stillingsannonsen og søker herved på stillingen som …', de: 'Ich beziehe mich auf die Stellenanzeige und bewerbe mich hiermit auf die Stelle als …' },
          { no: 'Jeg har lang erfaring med …', de: 'Ich habe langjährige Erfahrung mit …' },
          { no: 'En av mine styrker er at jeg er løsningsorientert.', de: 'Eine meiner Stärken ist, dass ich lösungsorientiert bin.' },
          { no: 'Hvordan ser en vanlig arbeidsdag ut?', de: 'Wie sieht ein normaler Arbeitstag aus?' },
        ],
      },
      {
        situation: 'Im Meeting',
        items: [
          { no: 'Jeg er enig med deg.', de: 'Ich stimme dir zu.' },
          { no: 'Jeg ser det litt annerledes.', de: 'Ich sehe das etwas anders.' },
          { no: 'Kan vi gå videre til neste sak?', de: 'Können wir zum nächsten Punkt kommen?' },
          { no: 'Hvem følger opp dette?', de: 'Wer kümmert sich darum?' },
        ],
      },
      {
        situation: 'Small Talk mit Kollegen',
        items: [
          { no: 'Hva gjorde du i helgen?', de: 'Was hast du am Wochenende gemacht?' },
          { no: 'Skal du noe gøy i ferien?', de: 'Hast du in den Ferien etwas Schönes vor?' },
          { no: 'For et vær i dag!', de: 'Was für ein Wetter heute!' },
        ],
      },
    ],
    roleplays: [
      { id: 'intervju', title: 'Vorstellungsgespräch', level: 'B2', prompt: rp('Vorstellungsgespräch für eine Stelle in meinem Beruf (siehe mein Profil).', 'die Personalverantwortliche Sofie', 'Mich vorstellen, Stärken mit Beispielen belegen und am Ende eigene Fragen stellen.') },
      { id: 'mote', title: 'Meinung im Meeting vertreten', level: 'B2', prompt: rp('Teambesprechung: Es geht um die Einführung eines neuen Schichtplans.', 'den Teamleiter Ola, der eine andere Meinung hat als ich', 'Höflich widersprechen, einen Vorschlag machen und einen Kompromiss finden.') },
      { id: 'smalltalk', title: 'Small Talk in der Mittagspause', level: 'A2', prompt: rp('Mittagspause in der Kantine an meinem ersten Arbeitstag.', 'die Kollegin Aisha', 'Mich vorstellen und Small Talk über Wochenende, Wetter und Hobbys führen.') },
    ],
    writingTasks: [
      { title: 'Anschreiben (Kurzfassung)', level: 'B2', task: 'Schreibe ein kurzes Anschreiben (5–8 Sätze) auf eine Stelle in deinem Beruf: Bezug auf die Anzeige, deine Erfahrung, warum du passt, Schlussformel.' },
      { title: 'E-Mail nach einem Meeting', level: 'B2', task: 'Fasse ein Meeting in einer E-Mail an dein Team zusammen: Was wurde beschlossen, wer kümmert sich um was, wann ist das nächste Treffen?' },
      { title: 'Krankmeldung an die Chefin', level: 'A2', task: 'Schreibe deiner Chefin eine kurze Nachricht: Du bist krank und kommst heute nicht zur Arbeit.' },
    ],
    officialSources: [],
  },
  {
    id: 'alltag',
    title: 'Alltag & Versorgung',
    subtitle: 'Einkauf, Verkehr, Arzt, Bank, Termine',
    icon: 'cart',
    intro: 'Die Situationen, die jeden Tag vorkommen: einkaufen, unterwegs sein, Termine machen, zum Arzt gehen.',
    lessonIds: ['a1-04', 'a1-05', 'a1-06', 'a2-03', 'a2-04', 'a2-06'],
    phrases: [
      {
        situation: 'Termine',
        items: [
          { no: 'Jeg vil gjerne bestille time.', de: 'Ich möchte gern einen Termin vereinbaren.' },
          { no: 'Har dere noe ledig i neste uke?', de: 'Haben Sie nächste Woche etwas frei?' },
          { no: 'Jeg må dessverre avbestille timen min.', de: 'Ich muss meinen Termin leider absagen.' },
        ],
      },
      {
        situation: 'Beim Arzt & in der Apotheke',
        items: [
          { no: 'Jeg har hatt vondt i ryggen i en uke.', de: 'Ich habe seit einer Woche Rückenschmerzen.' },
          { no: 'Trenger jeg resept på dette?', de: 'Brauche ich dafür ein Rezept?' },
          { no: 'Hvor ofte skal jeg ta medisinen?', de: 'Wie oft soll ich das Medikament nehmen?' },
        ],
      },
      {
        situation: 'Unterwegs',
        items: [
          { no: 'Hvor kjøper jeg billett?', de: 'Wo kaufe ich eine Fahrkarte?' },
          { no: 'Går denne bussen til sentrum?', de: 'Fährt dieser Bus ins Zentrum?' },
          { no: 'Hvor må jeg bytte?', de: 'Wo muss ich umsteigen?' },
        ],
      },
    ],
    roleplays: [
      { id: 'legetime', title: 'Arzttermin am Telefon', level: 'A2', prompt: rp('Ich rufe in der Arztpraxis an, weil ich seit Tagen Fieber und Halsschmerzen habe.', 'die Sprechstundenhilfe Kari', 'Meine Beschwerden beschreiben und einen Termin vereinbaren.') },
      { id: 'butikk', title: 'Reklamation im Geschäft', level: 'B1', prompt: rp('Ich bringe eine defekte Jacke zurück ins Geschäft und habe den Kassenbon dabei.', 'den Verkäufer Lars', 'Das Problem erklären und um Umtausch oder Geld zurück bitten.') },
      { id: 'vei', title: 'Nach dem Weg fragen', level: 'A2', prompt: rp('Ich stehe am Bahnhof in Bergen und suche den Weg zum Fischmarkt.', 'eine hilfsbereite Passantin', 'Nach dem Weg fragen, nachfragen, wenn ich etwas nicht verstehe, und mich bedanken.') },
    ],
    writingTasks: [
      { title: 'Termin absagen', level: 'A2', task: 'Schreibe der Zahnarztpraxis eine Nachricht: Du musst deinen Termin am Donnerstag absagen und möchtest einen neuen Termin.' },
      { title: 'Reklamation per E-Mail', level: 'B1', task: 'Du hast online Kopfhörer bestellt, aber sie funktionieren nicht. Schreibe eine höfliche Reklamation an den Online-Shop.' },
    ],
    officialSources: [],
  },
  {
    id: 'kultur',
    title: 'Kultur & soziale Integration',
    subtitle: 'Feiertage, Friluftsliv, Dugnad, Redewendungen, Dialekte',
    icon: 'users',
    intro: 'Sprache ist mehr als Grammatik: Hier geht es um das, was man in Norwegen „einfach weiß“ – vom 17. Mai über „Takk for maten“ bis zu Redewendungen.',
    lessonIds: ['a2-05', 'b1-04', 'c1-01', 'c1-02'],
    phrases: [
      {
        situation: 'Höflichkeitsformeln',
        items: [
          { no: 'Takk for maten!', de: 'Danke für das Essen! (nach jeder Mahlzeit)' },
          { no: 'Takk for sist!', de: 'Danke für das letzte Mal! (beim Wiedersehen)' },
          { no: 'Takk for i dag!', de: 'Danke für heute! (am Ende des Tages)' },
          { no: 'Velbekomme!', de: 'Gern geschehen! / Wohl bekomm’s! (Antwort auf „Takk for maten“)' },
        ],
      },
      {
        situation: 'Feiertage',
        items: [
          { no: 'Gratulerer med dagen!', de: 'Herzlichen Glückwunsch! (auch am 17. Mai, dem Nationalfeiertag)' },
          { no: 'God jul og godt nytt år!', de: 'Frohe Weihnachten und ein gutes neues Jahr!' },
          { no: 'God påske!', de: 'Frohe Ostern! (viele fahren dann zur Hütte)' },
        ],
      },
      {
        situation: 'Natur & Freizeit',
        items: [
          { no: 'Ut på tur, aldri sur!', de: 'Raus auf Tour, nie schlecht gelaunt!' },
          { no: 'Det finnes ikke dårlig vær, bare dårlige klær.', de: 'Es gibt kein schlechtes Wetter, nur schlechte Kleidung.' },
          { no: 'Skal vi gå en tur?', de: 'Wollen wir eine Runde spazieren gehen?' },
        ],
      },
    ],
    roleplays: [
      { id: 'middag', title: 'Abendessen bei norwegischen Freunden', level: 'B1', prompt: rp('Ich bin zum ersten Mal zum Abendessen bei norwegischen Freunden eingeladen.', 'die Gastgeberin Marte', 'Mich bedanken, Komplimente machen, Smalltalk führen und mich am Ende korrekt verabschieden („Takk for maten“, „Takk for i kveld“).') },
      { id: 'syttende-mai', title: 'Der 17. Mai', level: 'A2', prompt: rp('Es ist der 17. Mai, der Nationalfeiertag. Ich schaue mir den Kinderumzug an.', 'einen Norweger namens Erik, der mir die Traditionen erklärt', 'Fragen zu den Traditionen stellen und von Feiertagen in Deutschland erzählen.') },
      { id: 'dialekt', title: 'Redewendungen & Dialekt verstehen', level: 'C1', prompt: rp('Gespräch mit einer Kollegin aus Bergen, die gern Redewendungen benutzt.', 'die Kollegin Solveig', 'Redewendungen verstehen, nachfragen und selbst passend einsetzen. Erkläre mir am Ende die verwendeten Wendungen.') },
    ],
    writingTasks: [
      { title: 'Dankesnachricht', level: 'A2', task: 'Schreibe deinen Gastgebern am nächsten Tag eine kurze Dankesnachricht für den schönen Abend („Takk for sist …“).' },
      { title: 'Feiertage vergleichen', level: 'B1', task: 'Vergleiche in 6–8 Sätzen einen deutschen Feiertag mit einem norwegischen (z. B. Weihnachten oder Nationalfeiertag).' },
    ],
    officialSources: [],
  },
  {
    id: 'behoerden',
    title: 'Behörden & Verwaltung',
    subtitle: 'Anliegen erklären, Formulare, Briefe verstehen – fiktive Sprachszenarien',
    icon: 'landmark',
    intro: 'Hier übst du die Sprache für Behördengänge in fiktiven Szenarien. Sachauskünfte zu Steuern, Aufenthalt oder Sozialleistungen gibt die App bewusst nicht – sie ändern sich und gehören zur zuständigen Stelle.',
    lessonIds: ['b1-01', 'b1-03'],
    phrases: [
      {
        situation: 'Anliegen erklären',
        items: [
          { no: 'Jeg har et spørsmål om …', de: 'Ich habe eine Frage zu …' },
          { no: 'Hvilken dokumentasjon trenger jeg?', de: 'Welche Unterlagen brauche ich?' },
          { no: 'Hva er fristen for å søke?', de: 'Was ist die Antragsfrist?' },
          { no: 'Kan jeg få det skriftlig?', de: 'Kann ich das schriftlich bekommen?' },
        ],
      },
      {
        situation: 'Nachfragen',
        items: [
          { no: 'Unnskyld, kan du gjenta det?', de: 'Entschuldigung, kannst du das wiederholen?' },
          { no: 'Kan du snakke litt saktere?', de: 'Kannst du etwas langsamer sprechen?' },
          { no: 'Betyr det at jeg må komme tilbake?', de: 'Heißt das, dass ich wiederkommen muss?' },
        ],
      },
    ],
    roleplays: [
      { id: 'kontor', title: 'Am Schalter einer Behörde (fiktiv)', level: 'B1', prompt: rp('Fiktives Szenario: Ich bin im Servicebüro der Gemeinde (servicetorget) und möchte mein Kind für einen Kindergartenplatz anmelden. Erfinde keine echten Regeln oder Fristen, sondern bleib allgemein.', 'die Sachbearbeiterin Hanne', 'Mein Anliegen erklären, nach benötigten Unterlagen fragen und nachfragen, wenn ich etwas nicht verstehe.') },
      { id: 'brev', title: 'Einen Behördenbrief verstehen (fiktiv)', level: 'B1', prompt: 'Schreibe mir einen kurzen, fiktiven Brief einer norwegischen Gemeinde (5–6 Sätze, Niveau B1) mit einer Bitte um fehlende Unterlagen und einer Frist. Erfinde keine echten Vorschriften. Stelle mir danach drei Verständnisfragen auf Deutsch und warte auf meine Antworten.' },
    ],
    writingTasks: [
      { title: 'Nachfrage per E-Mail (fiktiv)', level: 'B1', task: 'Du hast einen Brief bekommen, verstehst aber nicht, welche Unterlagen du schicken sollst. Schreibe eine höfliche E-Mail und bitte um eine Erklärung.' },
    ],
    officialSources: [
      { name: 'Skatteetaten', url: 'https://www.skatteetaten.no/', topic: 'Steuern, Steuerkarte, Personennummern' },
      { name: 'UDI', url: 'https://www.udi.no/', topic: 'Aufenthalt und Einwanderung' },
      { name: 'NAV', url: 'https://www.nav.no/', topic: 'Arbeit, Sozialleistungen' },
      { name: 'Norge.no', url: 'https://www.norge.no/', topic: 'Übersicht über öffentliche Dienste' },
      { name: 'helsenorge.no', url: 'https://www.helsenorge.no/', topic: 'Gesundheit, Hausarzt (fastlege)' },
    ],
  },
];

/** Exercise for the personal job profile (NO-03): specialist vocabulary from one's own job. */
export function professionPrompt(profession: string, level: string): string {
  return `Ich arbeite als ${profession} und möchte in Norwegen in meinem Beruf arbeiten. Mein Niveau ist etwa ${level}. Bitte gib mir 10 wichtige norwegische Fachwörter für meinen Beruf (mit Artikel, Bedeutung auf Deutsch und je einem Beispielsatz) und stelle mir danach eine kurze, typische Arbeitssituation als Übung. Erfinde keine Firmen oder realen Daten.`;
}
