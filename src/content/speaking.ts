/**
 * Speaking (S-01, S-02, KI-04): repeat-aloud sets per level (speech recognition in the browser)
 * and speaking scenarios for the AI tutor (guided, free, exam simulation).
 * No pronunciation scoring: only what the speech recognition understood is assessed.
 */
import * as z from 'zod';
import { levelSchema, type Level } from '../domain/exercise-schema.ts';
import { exercises } from './builders.ts';

const t = z.string().trim().min(1);

export const speakingSetSchema = z.object({
  id: z.string().regex(/^s-[a-c][0-9]-[0-9]{2}$/),
  level: levelSchema,
  order: z.number().int(),
  title: t,
  topic: t,
  sentences: z.array(z.object({ no: t, de: t })).min(3),
  exerciseIds: z.array(t).min(3),
});
export type SpeakingSet = z.infer<typeof speakingSetSchema>;

export const speakingScenarioSchema = z.object({
  id: t,
  title: t,
  level: levelSchema,
  kind: z.enum(['guided', 'free', 'exam']),
  description: t,
  prompt: t,
});
export type SpeakingScenario = z.infer<typeof speakingScenarioSchema>;

interface Draft {
  id: string;
  level: Level;
  title: string;
  topic: string;
  sentences: [string, string][];
}

const skillFor = (level: Level): string => (level === 'A0' || level === 'A1' ? 'speak.basic' : level === 'A2' ? 'speak.everyday' : 'speak.work');

const drafts: Draft[] = [
  {
    id: 's-a0-01',
    level: 'A0',
    title: 'Erste Wörter',
    topic: 'Begrüßung',
    sentences: [
      ['Hei!', 'Hallo!'],
      ['God morgen.', 'Guten Morgen.'],
      ['Takk.', 'Danke.'],
      ['Ha det bra!', 'Mach’s gut!'],
      ['Jeg heter Astrid.', 'Ich heiße Astrid.'],
    ],
  },
  {
    id: 's-a0-02',
    level: 'A0',
    title: 'æ, ø, å',
    topic: 'Laute',
    sentences: [
      ['Jeg er glad.', 'Ich bin froh.'],
      ['Jeg spiser brød.', 'Ich esse Brot.'],
      ['Hun går på skolen.', 'Sie geht zur Schule.'],
      ['Det er kaldt i høst.', 'Es ist kalt diesen Herbst.'],
      ['Vi bor på Grünerløkka.', 'Wir wohnen in Grünerløkka.'],
      ['Jeg lærer norsk.', 'Ich lerne Norwegisch.'],
      ['Været er fint.', 'Das Wetter ist schön.'],
    ],
  },
  {
    id: 's-a1-01',
    level: 'A1',
    title: 'Mich vorstellen',
    topic: 'Vorstellung',
    sentences: [
      ['Jeg kommer fra Tyskland.', 'Ich komme aus Deutschland.'],
      ['Jeg bor i en liten by.', 'Ich wohne in einer kleinen Stadt.'],
      ['Jeg jobber som lærer.', 'Ich arbeite als Lehrer.'],
      ['Jeg snakker litt norsk.', 'Ich spreche ein bisschen Norwegisch.'],
      ['Hyggelig å treffe deg!', 'Schön, dich zu treffen!'],
    ],
  },
  {
    id: 's-a1-02',
    level: 'A1',
    title: 'Im Café und im Laden',
    topic: 'Einkaufen',
    sentences: [
      ['Jeg vil gjerne ha en kaffe.', 'Ich hätte gern einen Kaffee.'],
      ['Hva koster det?', 'Was kostet das?'],
      ['Kan jeg betale med kort?', 'Kann ich mit Karte bezahlen?'],
      ['Hvor er toalettet?', 'Wo ist die Toilette?'],
      ['Ha en fin dag!', 'Hab einen schönen Tag!'],
    ],
  },
  {
    id: 's-a2-01',
    level: 'A2',
    title: 'Wohnung & Termine',
    topic: 'Alltag',
    sentences: [
      ['Er leiligheten fortsatt ledig?', 'Ist die Wohnung noch frei?'],
      ['Når kan jeg komme på visning?', 'Wann kann ich zur Besichtigung kommen?'],
      ['Jeg vil gjerne bestille time hos legen.', 'Ich möchte gern einen Arzttermin vereinbaren.'],
      ['Jeg har vondt i halsen.', 'Ich habe Halsschmerzen.'],
      ['I fjor flyttet vi til Norge.', 'Letztes Jahr sind wir nach Norwegen gezogen.'],
    ],
  },
  {
    id: 's-a2-02',
    level: 'A2',
    title: 'Pläne & Verabredungen',
    topic: 'Verabredungen',
    sentences: [
      ['Skal vi ta en kaffe etter jobben?', 'Wollen wir nach der Arbeit einen Kaffee trinken?'],
      ['Det passer fint på fredag.', 'Freitag passt gut.'],
      ['Dessverre kan jeg ikke i dag.', 'Leider kann ich heute nicht.'],
      ['Hvis det regner, blir vi hjemme.', 'Falls es regnet, bleiben wir zu Hause.'],
      ['Jeg gleder meg til helgen.', 'Ich freue mich auf das Wochenende.'],
    ],
  },
  {
    id: 's-b1-01',
    level: 'B1',
    title: 'Am Arbeitsplatz',
    topic: 'Arbeit',
    sentences: [
      ['Jeg har ansvar for opplæringen av nye ansatte.', 'Ich bin für die Einarbeitung neuer Mitarbeiter verantwortlich.'],
      ['Kan du hjelpe meg med denne oppgaven?', 'Kannst du mir bei dieser Aufgabe helfen?'],
      ['Jeg er ferdig med rapporten.', 'Ich bin mit dem Bericht fertig.'],
      ['Etter min mening er det en god idé.', 'Meiner Meinung nach ist das eine gute Idee.'],
      ['Kan du gjenta det, er du snill?', 'Kannst du das bitte wiederholen?'],
    ],
  },
  {
    id: 's-b2-01',
    level: 'B2',
    title: 'Bewerbung & Meeting',
    topic: 'Beruf',
    sentences: [
      ['Jeg har lang erfaring med fiber og kobber.', 'Ich habe langjährige Erfahrung mit Glasfaser und Kupfer.'],
      ['En av mine styrker er at jeg er nøyaktig.', 'Eine meiner Stärken ist, dass ich sorgfältig bin.'],
      ['Jeg ser det litt annerledes.', 'Ich sehe das etwas anders.'],
      ['Jeg foreslår at vi tester løsningen først.', 'Ich schlage vor, dass wir die Lösung zuerst testen.'],
      ['Kan vi gå videre til neste sak?', 'Können wir zum nächsten Punkt übergehen?'],
    ],
  },
  {
    id: 's-c1-01',
    level: 'C1',
    title: 'Redewendungen sprechen',
    topic: 'Redewendungen',
    sentences: [
      ['Det er ikke bare bare.', 'Das ist nicht so einfach.'],
      ['Nå tror jeg du er på bærtur.', 'Jetzt glaube ich, du liegst daneben.'],
      ['Det er hipp som happ for meg.', 'Das ist mir egal.'],
      ['Vi slår to fluer i en smekk.', 'Wir schlagen zwei Fliegen mit einer Klappe.'],
      ['Det ordner seg nok.', 'Das wird sich schon regeln.'],
    ],
  },
];

function build(d: Draft, order: number) {
  const x = exercises({ prefix: d.id, level: d.level, skillId: skillFor(d.level), objective: `Sprechen: ${d.title}`, practiceId: d.id });
  const ex = d.sentences.map(([no, de]) => x.speak(no, de, { why: `Zielsatz: „${no}“ – ${de}` }));
  const set: SpeakingSet = { id: d.id, level: d.level, order, title: d.title, topic: d.topic, sentences: d.sentences.map(([no, de]) => ({ no, de })), exerciseIds: ex.map((e) => e.id) };
  return { set, exercises: ex };
}

const built = drafts.map((d, i) => build(d, i + 1));
export const speakingSets: SpeakingSet[] = built.map((b) => b.set);
export const speakingExercises = built.flatMap((b) => b.exercises);

const VOICE =
  'Wir üben Sprechen: Ich spreche meine Antworten ein, deshalb können Erkennungsfehler (fehlende Satzzeichen, falsch erkannte Wörter) vorkommen – ignoriere reine Erkennungsfehler und korrigiere nur echte Sprachfehler kurz auf Deutsch. Antworte in kurzen, gut sprechbaren Sätzen (höchstens drei pro Antwort).';

const scenario = (situation: string, role: string, goal: string): string =>
  `${VOICE} Rollenspiel – Situation: ${situation} Du spielst ${role}. Mein Ziel: ${goal} Beginne du auf Norwegisch, passend zu meinem Niveau, und warte dann auf meine Antwort.`;

/** Speaking scenarios according to S-02: café, supermarket, flat, doctor, application, workplace + exam simulation (KI-04). */
export const speakingScenarios: SpeakingScenario[] = [
  { id: 'kafe', title: 'Im Café bestellen', level: 'A1', kind: 'guided', description: 'Bestellen, nach dem Preis fragen, bezahlen.', prompt: scenario('Ich bin in einem Café in Oslo.', 'die Bedienung', 'Etwas bestellen, nach dem Preis fragen und mit Karte bezahlen.') },
  { id: 'butikk', title: 'Im Supermarkt', level: 'A1', kind: 'guided', description: 'Nach Produkten fragen und an der Kasse sprechen.', prompt: scenario('Ich kaufe im Supermarkt ein und finde einige Produkte nicht.', 'einen Mitarbeiter', 'Nach Milch, Brot und einer Tüte fragen und an der Kasse bezahlen.') },
  { id: 'leilighet', title: 'Wohnungsbesichtigung', level: 'A2', kind: 'guided', description: 'Fragen zu Miete, Kaution und Einzug stellen.', prompt: scenario('Ich besichtige eine Wohnung.', 'die Vermieterin', 'Nach Zimmern, Miete, Kaution, Strom und Einzugstermin fragen.') },
  { id: 'lege', title: 'Beim Arzt', level: 'A2', kind: 'guided', description: 'Beschwerden beschreiben, Fragen beantworten.', prompt: scenario('Ich bin bei meiner Hausärztin, weil ich seit Tagen Husten habe.', 'die Ärztin', 'Meine Symptome beschreiben und Fragen zu Dauer und Stärke beantworten.') },
  { id: 'jobbintervju', title: 'Vorstellungsgespräch', level: 'B2', kind: 'guided', description: 'Über Erfahrung, Stärken und Motivation sprechen.', prompt: scenario('Vorstellungsgespräch für eine Stelle in meinem Beruf (siehe Profil).', 'die Personalverantwortliche', 'Mich vorstellen, Stärken mit Beispielen belegen und eigene Fragen stellen.') },
  { id: 'arbeidsplass', title: 'Am Arbeitsplatz', level: 'B1', kind: 'guided', description: 'Kollegen um Hilfe bitten, Aufgaben absprechen.', prompt: scenario('Mein zweiter Arbeitstag. Ich verstehe eine Aufgabe nicht ganz.', 'meine Kollegin Kristin', 'Um Hilfe bitten, nachfragen und eine Lösung absprechen.') },
  { id: 'fri', title: 'Freies Gespräch', level: 'A2', kind: 'free', description: 'Über ein Thema deiner Wahl plaudern – der Tutor stellt Fragen.', prompt: `${VOICE} Lass uns ein freies Gespräch auf Norwegisch führen. Frag mich zuerst, worüber ich sprechen möchte, und stelle mir dann Fragen dazu. Passe dich meinem Niveau an.` },
  { id: 'eksamen', title: 'Prüfungssimulation (mündlich)', level: 'B1', kind: 'exam', description: 'Fünf Fragen wie in einer mündlichen Prüfung, am Ende eine Einschätzung.', prompt: `${VOICE} Simuliere eine mündliche Norwegischprüfung auf Niveau B1 (keine offizielle Prüfung). Stelle mir nacheinander fünf Fragen: 1) Vorstellung, 2) Wohnort und Alltag, 3) Arbeit oder Ausbildung, 4) ein Erlebnis in der Vergangenheit, 5) meine Meinung zu einem Alltagsthema mit Begründung. Stelle immer nur eine Frage und warte auf meine Antwort. Nach der fünften Antwort gib mir auf Deutsch eine Einschätzung zu Wortschatz, Grammatik und Zusammenhang mit drei konkreten Verbesserungstipps. Erfinde keine offiziellen Prüfungsregeln.` },
];
