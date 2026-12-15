/**
 * Guided dialogues without AI (0.18.0) for the guided speaking scenarios (content/speaking.ts → speakingScenarios).
 * The other person says a line (can be read aloud), the learner answers by speaking or typing, then sees possible
 * answers with translation. No grading – a script for practising, especially for the HTML version and the phone app.
 * Written editorially; review by a native speaker recommended.
 */
import type { Level } from '../domain/exercise-schema.ts';

export interface DialogueTurn {
  /** what the other person says: Norwegian, German */
  partner: [string, string];
  /** what the learner should say (German instruction) */
  task: string;
  /** possible answers: Norwegian, German */
  answers: [string, string][];
}

export interface GuidedDialogue {
  /** id of the speaking scenario */
  scenarioId: string;
  level: Level;
  /** role of the other person (Norwegian) */
  partner: string;
  turns: DialogueTurn[];
}

export const GUIDED_DIALOGUES: GuidedDialogue[] = [
  {
    scenarioId: 'kafe',
    level: 'A1',
    partner: 'Servitør',
    turns: [
      { partner: ['Hei! Hva skal det være?', 'Hallo! Was darf es sein?'], task: 'Bestelle einen Kaffee und ein Stück Kuchen.', answers: [['Jeg vil gjerne ha en kaffe og et stykke kake.', 'Ich hätte gern einen Kaffee und ein Stück Kuchen.'], ['Kan jeg få en kaffe og et kakestykke?', 'Kann ich einen Kaffee und ein Stück Kuchen bekommen?']] },
      { partner: ['Vil du ha melk i kaffen?', 'Möchtest du Milch in den Kaffee?'], task: 'Sag: Ja, gern ein bisschen Milch.', answers: [['Ja takk, litt melk.', 'Ja, danke, ein bisschen Milch.'], ['Ja, gjerne litt melk.', 'Ja, gern ein bisschen Milch.']] },
      { partner: ['Skal du sitte her eller ta det med?', 'Möchtest du hier sitzen oder es mitnehmen?'], task: 'Sag, dass du hier sitzen möchtest.', answers: [['Jeg sitter her.', 'Ich sitze hier.'], ['Jeg vil gjerne sitte her.', 'Ich möchte gern hier sitzen.']] },
      { partner: ['Det blir 89 kroner.', 'Das macht 89 Kronen.'], task: 'Frag, ob du mit Karte bezahlen kannst.', answers: [['Kan jeg betale med kort?', 'Kann ich mit Karte bezahlen?'], ['Tar dere kort?', 'Nehmt ihr Karte?']] },
      { partner: ['Ja, selvfølgelig. Vær så god!', 'Ja, natürlich. Bitte schön!'], task: 'Bedanke dich und verabschiede dich.', answers: [['Takk! Ha en fin dag!', 'Danke! Schönen Tag noch!'], ['Tusen takk, ha det!', 'Vielen Dank, tschüss!']] },
    ],
  },
  {
    scenarioId: 'butikk',
    level: 'A1',
    partner: 'Butikkansatt',
    turns: [
      { partner: ['Hei! Kan jeg hjelpe deg?', 'Hallo! Kann ich dir helfen?'], task: 'Frag, wo die Milch steht.', answers: [['Hvor står melken?', 'Wo steht die Milch?'], ['Unnskyld, hvor finner jeg melk?', 'Entschuldigung, wo finde ich Milch?']] },
      { partner: ['Melken står bakerst i butikken, ved kjøledisken.', 'Die Milch steht hinten im Laden, bei der Kühltheke.'], task: 'Bedanke dich und frag nach frischem Brot.', answers: [['Takk! Har dere ferskt brød?', 'Danke! Habt ihr frisches Brot?'], ['Tusen takk. Hvor er brødet?', 'Vielen Dank. Wo ist das Brot?']] },
      { partner: ['Var det alt?', 'War das alles?'], task: 'Sag ja und dass du eine Tüte brauchst.', answers: [['Ja, og jeg trenger en pose.', 'Ja, und ich brauche eine Tüte.'], ['Ja takk, og en pose, takk.', 'Ja, danke, und eine Tüte, bitte.']] },
      { partner: ['Det blir 154 kroner. Har du medlemskort?', 'Das macht 154 Kronen. Hast du eine Mitgliedskarte?'], task: 'Sag, dass du keine Mitgliedskarte hast.', answers: [['Nei, det har jeg ikke.', 'Nein, die habe ich nicht.'], ['Nei, jeg har ikke medlemskort.', 'Nein, ich habe keine Mitgliedskarte.']] },
      { partner: ['Greit. Vil du ha kvitteringen?', 'Gut. Möchtest du den Kassenbon?'], task: 'Sag: Ja, bitte.', answers: [['Ja takk.', 'Ja, danke.'], ['Ja, gjerne.', 'Ja, gern.']] },
    ],
  },
  {
    scenarioId: 'leilighet',
    level: 'A2',
    partner: 'Utleier',
    turns: [
      { partner: ['Velkommen! Dette er stua. Leiligheten er på 55 kvadratmeter.', 'Willkommen! Das ist das Wohnzimmer. Die Wohnung hat 55 Quadratmeter.'], task: 'Frag, wie hoch die Miete ist.', answers: [['Hvor mye er husleia?', 'Wie hoch ist die Miete?'], ['Hva koster leiligheten i måneden?', 'Was kostet die Wohnung im Monat?']] },
      { partner: ['Husleia er 12 000 kroner i måneden, inkludert strøm.', 'Die Miete beträgt 12 000 Kronen im Monat, inklusive Strom.'], task: 'Frag nach der Kaution.', answers: [['Hvor stort er depositumet?', 'Wie hoch ist die Kaution?'], ['Må jeg betale depositum?', 'Muss ich eine Kaution bezahlen?']] },
      { partner: ['Depositumet er tre månedsleier.', 'Die Kaution beträgt drei Monatsmieten.'], task: 'Frag, wann du einziehen kannst.', answers: [['Når kan jeg flytte inn?', 'Wann kann ich einziehen?'], ['Fra når er leiligheten ledig?', 'Ab wann ist die Wohnung frei?']] },
      { partner: ['Den er ledig fra 1. april. Har du noen andre spørsmål?', 'Sie ist ab dem 1. April frei. Hast du noch andere Fragen?'], task: 'Frag, ob Haustiere erlaubt sind.', answers: [['Er det lov å ha dyr?', 'Sind Haustiere erlaubt?'], ['Kan jeg ha katt i leiligheten?', 'Darf ich in der Wohnung eine Katze haben?']] },
      { partner: ['Nei, dessverre ikke. Er du interessert?', 'Nein, leider nicht. Bist du interessiert?'], task: 'Sag, dass du interessiert bist und morgen Bescheid gibst.', answers: [['Ja, jeg er interessert. Jeg gir beskjed i morgen.', 'Ja, ich bin interessiert. Ich gebe morgen Bescheid.'], ['Ja, veldig. Jeg sier fra i morgen.', 'Ja, sehr. Ich melde mich morgen.']] },
    ],
  },
  {
    scenarioId: 'lege',
    level: 'A2',
    partner: 'Lege',
    turns: [
      { partner: ['Hei, hva kan jeg hjelpe deg med i dag?', 'Hallo, wobei kann ich dir heute helfen?'], task: 'Sag, dass du Halsschmerzen und Fieber hast.', answers: [['Jeg har feber og vondt i halsen.', 'Ich habe Halsschmerzen und Fieber.'], ['Jeg har feber, og halsen gjør vondt.', 'Ich habe Fieber, und der Hals tut weh.']] },
      { partner: ['Hvor lenge har du hatt det sånn?', 'Wie lange geht es dir schon so?'], task: 'Sag: seit drei Tagen.', answers: [['I tre dager.', 'Seit drei Tagen.'], ['Jeg har hatt det sånn i tre dager.', 'Es geht mir seit drei Tagen so.']] },
      { partner: ['Har du hostet også?', 'Hast du auch gehustet?'], task: 'Sag: ja, ein bisschen, vor allem nachts.', answers: [['Ja, litt, mest om natten.', 'Ja, ein bisschen, vor allem nachts.'], ['Ja, litt. Det er verst om natten.', 'Ja, ein bisschen. Nachts ist es am schlimmsten.']] },
      { partner: ['Jeg skal se i halsen din. Det ser ut som en halsbetennelse.', 'Ich schaue mir deinen Hals an. Es sieht nach einer Halsentzündung aus.'], task: 'Frag, ob du Medikamente brauchst.', answers: [['Trenger jeg medisin?', 'Brauche ich Medizin?'], ['Må jeg ta noen medisiner?', 'Muss ich Medikamente nehmen?']] },
      { partner: ['Jeg skriver ut en resept. Du bør hvile og drikke mye. Trenger du sykmelding?', 'Ich stelle dir ein Rezept aus. Du solltest dich ausruhen und viel trinken. Brauchst du eine Krankschreibung?'], task: 'Sag: ja, für drei Tage.', answers: [['Ja takk, for tre dager.', 'Ja, danke, für drei Tage.'], ['Ja, gjerne for tre dager.', 'Ja, gern für drei Tage.']] },
    ],
  },
  {
    scenarioId: 'arbeidsplass',
    level: 'B1',
    partner: 'Kollega',
    turns: [
      { partner: ['Hei! Har du tid et øyeblikk?', 'Hallo! Hast du einen Moment Zeit?'], task: 'Sag, dass du ein paar Minuten hast, und frag, worum es geht.', answers: [['Ja, jeg har noen minutter. Hva gjelder det?', 'Ja, ich habe ein paar Minuten. Worum geht es?'], ['Ja da, hva gjelder det?', 'Ja, klar, worum geht es?']] },
      { partner: ['Kunden har ringt. De vil ha rapporten innen fredag i stedet for neste uke.', 'Der Kunde hat angerufen. Er will den Bericht bis Freitag statt nächste Woche.'], task: 'Sag, dass es knapp wird, und frag, ob jemand helfen kann.', answers: [['Det blir knapt med tid. Kan noen hjelpe meg?', 'Das wird knapp. Kann mir jemand helfen?'], ['Det rekker jeg ikke alene. Kan noen hjelpe til?', 'Das schaffe ich allein nicht. Kann jemand mithelfen?']] },
      { partner: ['Jeg kan ta tabellene hvis du skriver konklusjonen.', 'Ich kann die Tabellen übernehmen, wenn du das Fazit schreibst.'], task: 'Nimm an und schlag vor, morgen früh den Stand zu besprechen.', answers: [['Det høres bra ut. Skal vi ta en status i morgen tidlig?', 'Das klingt gut. Sollen wir morgen früh den Stand besprechen?'], ['Flott! La oss snakke om hvordan det går i morgen tidlig.', 'Super! Lass uns morgen früh besprechen, wie es läuft.']] },
      { partner: ['Klokka ni passer bra for meg.', 'Neun Uhr passt mir gut.'], task: 'Bestätige und bedanke dich.', answers: [['Klokka ni passer for meg også. Takk for hjelpen!', 'Neun Uhr passt mir auch. Danke für die Hilfe!'], ['Supert, da sier vi klokka ni. Tusen takk!', 'Super, dann sagen wir neun Uhr. Vielen Dank!']] },
    ],
  },
  {
    scenarioId: 'jobbintervju',
    level: 'B2',
    partner: 'Intervjuer',
    turns: [
      { partner: ['Velkommen! Kan du fortelle litt om deg selv?', 'Willkommen! Kannst du ein bisschen von dir erzählen?'], task: 'Stell dich beruflich kurz vor (Beruf, Erfahrung).', answers: [['Jeg heter Anna og er utdannet sykepleier. Jeg har jobbet seks år på et universitetssykehus i Tyskland.', 'Ich heiße Anna und bin ausgebildete Krankenpflegerin. Ich habe sechs Jahre an einer Universitätsklinik in Deutschland gearbeitet.'], ['Jeg er ingeniør og har ti års erfaring fra byggebransjen.', 'Ich bin Ingenieur und habe zehn Jahre Erfahrung in der Baubranche.']] },
      { partner: ['Hvorfor søker du på denne stillingen?', 'Warum bewirbst du dich auf diese Stelle?'], task: 'Begründe: interessante Aufgaben, du willst in Norwegen arbeiten.', answers: [['Jeg synes arbeidsoppgavene er spennende, og jeg ønsker å bygge en karriere i Norge.', 'Ich finde die Aufgaben spannend und möchte in Norwegen Karriere machen.'], ['Stillingen passer godt til erfaringen min, og jeg vil gjerne bli en del av teamet deres.', 'Die Stelle passt gut zu meiner Erfahrung, und ich möchte gern Teil eures Teams werden.']] },
      { partner: ['Hva er dine sterkeste sider?', 'Was sind deine größten Stärken?'], task: 'Nenne zwei Stärken mit einem Beispiel.', answers: [['Jeg er strukturert og samarbeider godt. For eksempel ledet jeg et prosjekt med åtte kolleger.', 'Ich bin strukturiert und arbeite gut im Team. Zum Beispiel habe ich ein Projekt mit acht Kollegen geleitet.'], ['Jeg er fleksibel og løsningsorientert, og jeg holder hodet kaldt når det er travelt.', 'Ich bin flexibel und lösungsorientiert, und ich behalte einen kühlen Kopf, wenn viel los ist.']] },
      { partner: ['Hvordan vil du beskrive norskkunnskapene dine?', 'Wie würdest du deine Norwegischkenntnisse beschreiben?'], task: 'Sag, dass du auf B2-Niveau bist und weiter lernst.', answers: [['Jeg har bestått norskprøven på B2-nivå, og jeg fortsetter å lære hver dag.', 'Ich habe die Norwegischprüfung auf B2-Niveau bestanden und lerne jeden Tag weiter.'], ['Jeg snakker norsk på B2-nivå og jobber med å bli enda bedre.', 'Ich spreche Norwegisch auf B2-Niveau und arbeite daran, noch besser zu werden.']] },
      { partner: ['Har du noen spørsmål til oss?', 'Hast du Fragen an uns?'], task: 'Frag nach der Einarbeitung.', answers: [['Hvordan foregår opplæringen de første ukene?', 'Wie läuft die Einarbeitung in den ersten Wochen ab?'], ['Får nye ansatte en fadder eller mentor?', 'Bekommen neue Mitarbeiter einen Paten oder Mentor?']] },
    ],
  },
];

export function dialogueFor(scenarioId: string): GuidedDialogue | null {
  return GUIDED_DIALOGUES.find((d) => d.scenarioId === scenarioId) ?? null;
}
