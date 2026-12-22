/**
 * Writing tasks with model text, checklist and useful phrases (0.18.0).
 * Without AI (HTML version, phone app) the learner writes, compares with the model text and checks the own text with the
 * checklist. With AI the model text is shown in addition to the feedback.
 * `tasks`: the first text is shown in the list; further texts (e.g. the same task from „Norwegen“) find the same model.
 * Model texts written editorially (no real persons; names are examples) – review by a native speaker recommended.
 */
import type { Level } from '../domain/exercise-schema.ts';

export interface WritingModel {
  id: string;
  level: Level;
  /** task texts (German) – the first is shown in the list */
  tasks: string[];
  /** model text (Norwegian) */
  model: string;
  /** German translation of the model text */
  modelDe: string;
  /** what a good text contains (German) – for checking the own text */
  checklist: string[];
  /** useful phrases: Norwegian – German */
  phrases: [string, string][];
  /** what the app recognises by itself, one entry per checklist item (1.6.0, writing-needs.ts); null = the learner checks it */
  needs?: (string | null)[] | undefined;
}

export const WRITING_MODELS: WritingModel[] = [
  {
    id: 'presentasjon',
    level: 'A1',
    tasks: ['Stell dich in 3–5 Sätzen vor.'],
    model: 'Hei! Jeg heter Anna. Jeg kommer fra Tyskland, men nå bor jeg i Bergen. Jeg jobber som ingeniør. På fritiden liker jeg å gå på tur og lage mat.',
    modelDe: 'Hallo! Ich heiße Anna. Ich komme aus Deutschland, aber jetzt wohne ich in Bergen. Ich arbeite als Ingenieurin. In meiner Freizeit wandere ich gern und koche gern.',
    checklist: ['Begrüßung (z. B. „Hei!“)', 'Name, Herkunft und Wohnort', 'Beruf oder Ausbildung', 'Verb an 2. Stelle: „Nå bor jeg …“', 'Jeder Satz endet mit einem Punkt'],
    phrases: [['Jeg heter …', 'Ich heiße …'], ['Jeg kommer fra …', 'Ich komme aus …'], ['Jeg bor i …', 'Ich wohne in …'], ['Jeg jobber som …', 'Ich arbeite als …']],
  },
  {
    id: 'dagen-min',
    level: 'A1',
    tasks: ['Beschreibe deinen Tagesablauf.'],
    model: 'Jeg står opp klokka sju. Først dusjer jeg, og så spiser jeg frokost. Klokka åtte tar jeg bussen til jobben. Jeg jobber til klokka fire. Om kvelden lager jeg middag og ser på TV. Klokka elleve legger jeg meg.',
    modelDe: 'Ich stehe um sieben auf. Zuerst dusche ich, und dann frühstücke ich. Um acht nehme ich den Bus zur Arbeit. Ich arbeite bis vier Uhr. Abends koche ich und sehe fern. Um elf gehe ich ins Bett.',
    checklist: ['Uhrzeiten mit „klokka …“', 'Reihenfolge: først, så, etterpå', 'Nach einer Zeitangabe am Satzanfang: Verb vor Subjekt („Klokka åtte tar jeg …“)', 'Verben im Präsens mit -r', 'Mindestens fünf Sätze'],
    phrases: [['Jeg står opp klokka …', 'Ich stehe um … auf'], ['Først … så …', 'Zuerst … dann …'], ['Om kvelden …', 'Abends …'], ['Jeg legger meg klokka …', 'Ich gehe um … ins Bett']],
  },
  {
    id: 'familien-min',
    level: 'A1',
    tasks: ['Schreibe über deine Familie.'],
    model: 'Jeg har en liten familie. Jeg er gift, og vi har to barn. Sønnen vår heter Jonas og er åtte år gammel. Datteren vår heter Mia og er fem. Foreldrene mine bor i Tyskland. Jeg har også en bror. Han bor i Berlin.',
    modelDe: 'Ich habe eine kleine Familie. Ich bin verheiratet, und wir haben zwei Kinder. Unser Sohn heißt Jonas und ist acht Jahre alt. Unsere Tochter heißt Mia und ist fünf. Meine Eltern wohnen in Deutschland. Ich habe auch einen Bruder. Er wohnt in Berlin.',
    checklist: ['Familienmitglieder mit Possessiv („foreldrene mine“, „sønnen vår“)', 'Alter: „… er åtte år gammel“', 'Plural richtig: to barn, to brødre', 'Wo die Familie wohnt'],
    phrases: [['Jeg er gift / singel.', 'Ich bin verheiratet / Single.'], ['Vi har to barn.', 'Wir haben zwei Kinder.'], ['Han/Hun er … år gammel.', 'Er/Sie ist … Jahre alt.'], ['Foreldrene mine bor i …', 'Meine Eltern wohnen in …']],
  },
  {
    id: 'forsinket',
    level: 'A1',
    tasks: ['Schreibe eine kurze Nachricht: Du kommst 10 Minuten später.'],
    model: 'Hei Kari! Beklager, bussen er forsinket. Jeg kommer ti minutter senere. Vi ses snart! Hilsen Anna',
    modelDe: 'Hallo Kari! Entschuldige, der Bus hat Verspätung. Ich komme zehn Minuten später. Bis gleich! Gruß, Anna',
    checklist: ['Anrede mit Namen', 'Entschuldigung („Beklager, …“)', 'Grund und neue Zeit', 'Gruß am Ende („Hilsen …“)'],
    phrases: [['Beklager, …', 'Entschuldige, …'], ['Jeg kommer … minutter senere.', 'Ich komme … Minuten später.'], ['Vi ses snart!', 'Bis gleich!'], ['Hilsen …', 'Gruß …']],
  },
  {
    id: 'helgen',
    level: 'A2',
    tasks: ['Erzähle im Präteritum, was du am letzten Wochenende gemacht hast.'],
    model: 'På lørdag sov jeg lenge. Etterpå gikk jeg en tur i parken med en venninne. Om kvelden lagde vi pizza og så en film. På søndag besøkte jeg foreldrene mine. Vi spiste middag sammen og snakket lenge. Det var en fin helg.',
    modelDe: 'Am Samstag habe ich lange geschlafen. Danach bin ich mit einer Freundin im Park spazieren gegangen. Abends haben wir Pizza gemacht und einen Film gesehen. Am Sonntag habe ich meine Eltern besucht. Wir haben zusammen zu Abend gegessen und lange geredet. Es war ein schönes Wochenende.',
    checklist: ['Verben im Präteritum (gikk, spiste, var …)', 'Zeitangaben: på lørdag, om kvelden, etterpå', 'Verb an 2. Stelle nach der Zeitangabe', 'Ein Schlusssatz: „Det var …“'],
    phrases: [['På lørdag …', 'Am Samstag …'], ['Etterpå …', 'Danach …'], ['Jeg besøkte …', 'Ich besuchte …'], ['Det var en fin helg.', 'Es war ein schönes Wochenende.']],
  },
  {
    id: 'visning',
    level: 'A2',
    tasks: [
      'Schreibe eine Anfrage auf eine Wohnungsanzeige und bitte um einen Besichtigungstermin.',
      'Schreibe eine kurze Nachricht an einen Vermieter: Stell dich vor, sag, dass du dich für die Wohnung interessierst, und frag nach einem Besichtigungstermin.',
    ],
    model: 'Hei! Jeg så annonsen deres, og jeg er veldig interessert i leiligheten. Jeg heter Anna, jeg er 32 år og jobber som sykepleier. Jeg røyker ikke og har ingen dyr. Er leiligheten fortsatt ledig? Kan jeg komme på visning denne uken? Med vennlig hilsen Anna Schmidt',
    modelDe: 'Hallo! Ich habe Ihre Anzeige gesehen und interessiere mich sehr für die Wohnung. Ich heiße Anna, bin 32 Jahre alt und arbeite als Krankenpflegerin. Ich rauche nicht und habe keine Haustiere. Ist die Wohnung noch frei? Kann ich diese Woche zu einer Besichtigung kommen? Mit freundlichen Grüßen, Anna Schmidt',
    checklist: ['Bezug auf die Anzeige', 'Kurze Vorstellung (Beruf, Nichtraucher …)', 'Frage, ob die Wohnung noch frei ist', 'Bitte um einen Besichtigungstermin („visning“)', 'Höflicher Schluss: „Med vennlig hilsen“'],
    phrases: [['Jeg er interessert i leiligheten.', 'Ich interessiere mich für die Wohnung.'], ['Er leiligheten fortsatt ledig?', 'Ist die Wohnung noch frei?'], ['Kan jeg komme på visning?', 'Kann ich zur Besichtigung kommen?'], ['Med vennlig hilsen', 'Mit freundlichen Grüßen']],
  },
  {
    id: 'varmtvann',
    level: 'B1',
    tasks: ['Schreibe deinem Vermieter: Das Warmwasser funktioniert nicht. Bitte um einen Reparaturtermin.'],
    model: 'Hei Ola, jeg skriver fordi det ikke er varmt vann i leiligheten min (Storgata 12, 2. etasje). Problemet begynte i går kveld, og det har ikke kommet varmt vann siden. Kan du sende en rørlegger så snart som mulig? Jeg er hjemme etter klokka fire alle hverdager. Takk på forhånd! Vennlig hilsen Anna Schmidt',
    modelDe: 'Hallo Ola, ich schreibe, weil es in meiner Wohnung (Storgata 12, 1. Stock) kein warmes Wasser gibt. Das Problem hat gestern Abend angefangen, und seitdem kommt kein warmes Wasser mehr. Kannst du so bald wie möglich einen Installateur schicken? Ich bin an allen Werktagen ab vier Uhr zu Hause. Danke im Voraus! Freundliche Grüße, Anna Schmidt',
    checklist: ['Was kaputt ist und seit wann', 'Adresse bzw. Wohnung nennen', 'Bitte um Reparatur mit Zeitvorschlag', 'Nebensatz mit „fordi“: „ikke“ vor dem Verb („fordi det ikke er …“)', 'Höflicher Dank und Gruß'],
    phrases: [['Jeg skriver fordi …', 'Ich schreibe, weil …'], ['… fungerer ikke.', '… funktioniert nicht.'], ['så snart som mulig', 'so bald wie möglich'], ['Takk på forhånd!', 'Danke im Voraus!']],
  },
  {
    id: 'avlyse-lege',
    level: 'A2',
    tasks: ['Sag einen Arzttermin per Nachricht ab und bitte um einen neuen Termin.'],
    model: 'Hei! Jeg har time hos dr. Berg på torsdag klokka ti, men dessverre kan jeg ikke komme. Kan jeg få en ny time neste uke? Jeg kan best om morgenen. Mvh Anna Schmidt, født 12.03.1990',
    modelDe: 'Hallo! Ich habe am Donnerstag um zehn einen Termin bei Dr. Berg, kann aber leider nicht kommen. Kann ich nächste Woche einen neuen Termin bekommen? Am besten passt es mir morgens. MfG Anna Schmidt, geboren am 12.03.1990',
    checklist: ['Welcher Termin (Tag, Uhrzeit)', 'Absage: „dessverre kan jeg ikke komme“', 'Bitte um einen neuen Termin mit Zeitwunsch', 'Name und ggf. Geburtsdatum'],
    phrases: [['Jeg har time hos …', 'Ich habe einen Termin bei …'], ['Dessverre kan jeg ikke komme.', 'Leider kann ich nicht kommen.'], ['Kan jeg få en ny time?', 'Kann ich einen neuen Termin bekommen?'], ['Mvh (med vennlig hilsen)', 'MfG (mit freundlichen Grüßen)']],
  },
  {
    id: 'hjemmekontor',
    level: 'B2',
    tasks: ['Beschreibe Vor- und Nachteile von Homeoffice und begründe deine Meinung.'],
    model: 'Mange jobber hjemmefra i dag, og det har både fordeler og ulemper. En stor fordel er at man sparer tid fordi man ikke trenger å reise til kontoret. Dessuten kan man ofte jobbe mer konsentrert. På den andre siden kan det bli ensomt å sitte alene hele dagen, og det er vanskeligere å skille mellom jobb og fritid. Etter min mening er en blanding best: to eller tre dager hjemme og resten på kontoret. Da får man både ro og kontakt med kollegaene.',
    modelDe: 'Viele arbeiten heute von zu Hause aus, und das hat sowohl Vor- als auch Nachteile. Ein großer Vorteil ist, dass man Zeit spart, weil man nicht ins Büro fahren muss. Außerdem kann man oft konzentrierter arbeiten. Andererseits kann es einsam werden, den ganzen Tag allein zu sitzen, und es ist schwieriger, Arbeit und Freizeit zu trennen. Meiner Meinung nach ist eine Mischung am besten: zwei oder drei Tage zu Hause und den Rest im Büro. Dann hat man sowohl Ruhe als auch Kontakt zu den Kollegen.',
    checklist: ['Einleitung zum Thema', 'Mindestens zwei Vorteile und zwei Nachteile', 'Verbindungswörter: dessuten, på den andre siden, derfor', 'Eigene Meinung mit Begründung („Etter min mening … fordi …“)', 'Schlusssatz'],
    phrases: [['En fordel er at …', 'Ein Vorteil ist, dass …'], ['En ulempe er at …', 'Ein Nachteil ist, dass …'], ['På den andre siden …', 'Andererseits …'], ['Etter min mening …', 'Meiner Meinung nach …']],
  },
  {
    id: 'soknad',
    level: 'B2',
    tasks: [
      'Schreibe ein kurzes Anschreiben auf eine Stelle in deinem Beruf.',
      'Schreibe ein kurzes Anschreiben (5–8 Sätze) auf eine Stelle in deinem Beruf: Bezug auf die Anzeige, deine Erfahrung, warum du passt, Schlussformel.',
    ],
    model: 'Jeg viser til stillingsannonsen deres og søker herved stillingen som sykepleier ved medisinsk avdeling. Jeg er utdannet sykepleier fra Tyskland og har seks års erfaring fra et universitetssykehus. Jeg har norsk autorisasjon og har bestått norskprøven på B2-nivå. Jeg trives med å jobbe i team, og jeg er vant til å ta ansvar i travle situasjoner. Jeg ser frem til å høre fra dere og forteller gjerne mer i et intervju. Med vennlig hilsen Anna Schmidt',
    modelDe: 'Ich beziehe mich auf Ihre Stellenanzeige und bewerbe mich hiermit um die Stelle als Krankenpflegerin in der medizinischen Abteilung. Ich bin in Deutschland ausgebildete Krankenpflegerin und habe sechs Jahre Erfahrung an einer Universitätsklinik. Ich habe die norwegische Zulassung und die Norwegischprüfung auf B2-Niveau bestanden. Ich arbeite gern im Team und bin es gewohnt, in hektischen Situationen Verantwortung zu übernehmen. Ich freue mich darauf, von Ihnen zu hören, und erzähle gern mehr in einem Vorstellungsgespräch. Mit freundlichen Grüßen, Anna Schmidt',
    checklist: ['Bezug auf die Anzeige („Jeg viser til …“)', 'Ausbildung und Erfahrung', 'Warum du passt (Stärken mit Beispiel)', 'Abschluss: Wunsch nach einem Gespräch', 'Formeller Gruß'],
    phrases: [['Jeg viser til annonsen …', 'Ich beziehe mich auf die Anzeige …'], ['Jeg søker herved stillingen som …', 'Hiermit bewerbe ich mich um die Stelle als …'], ['Jeg har … års erfaring med …', 'Ich habe … Jahre Erfahrung mit …'], ['Jeg ser frem til å høre fra dere.', 'Ich freue mich, von Ihnen zu hören.']],
  },
  {
    id: 'motereferat',
    level: 'B2',
    tasks: [
      'Fasse eine Teambesprechung in einer E-Mail an deine Kollegen zusammen.',
      'Fasse ein Meeting in einer E-Mail an dein Team zusammen: Was wurde beschlossen, wer kümmert sich um was, wann ist das nächste Treffen?',
    ],
    model: 'Hei alle sammen, her er en kort oppsummering av møtet i dag. Vi ble enige om å flytte lanseringen av den nye nettsiden til 1. mars. Kari har ansvar for tekstene, og Per tar seg av testingen. Budsjettet ble godkjent uten endringer. Neste møte blir tirsdag 14. februar klokka ti. Gi beskjed hvis jeg har glemt noe! Hilsen Anna',
    modelDe: 'Hallo zusammen, hier ist eine kurze Zusammenfassung der heutigen Besprechung. Wir haben uns darauf geeinigt, den Start der neuen Webseite auf den 1. März zu verschieben. Kari ist für die Texte zuständig, und Per kümmert sich um das Testen. Das Budget wurde ohne Änderungen genehmigt. Die nächste Besprechung ist am Dienstag, dem 14. Februar, um zehn Uhr. Sagt Bescheid, falls ich etwas vergessen habe! Gruß, Anna',
    checklist: ['Anrede an das Team', 'Beschlüsse im Präteritum oder Passiv („ble godkjent“)', 'Wer übernimmt was („har ansvar for“)', 'Nächster Termin', 'Abschluss mit Bitte um Rückmeldung'],
    phrases: [['Her er en kort oppsummering av …', 'Hier ist eine kurze Zusammenfassung von …'], ['Vi ble enige om å …', 'Wir haben uns darauf geeinigt, …'], ['… har ansvar for …', '… ist zuständig für …'], ['Gi beskjed hvis …', 'Sagt Bescheid, falls …']],
  },
  {
    id: 'ovn',
    level: 'B1',
    tasks: ['Schreibe dem Vermieter eine E-Mail: Die Heizung im Schlafzimmer funktioniert nicht. Beschreibe das Problem und bitte um einen Termin.'],
    model: 'Hei, jeg leier leiligheten i Fjellveien 8. Jeg skriver fordi ovnen på soverommet ikke fungerer. Den har vært kald siden mandag, og det blir veldig kaldt om natten. Jeg har sjekket sikringen, men det hjalp ikke. Kan du eller en elektriker komme og se på den? Jeg er hjemme onsdag og torsdag etter klokka fem. Takk på forhånd! Vennlig hilsen Anna Schmidt',
    modelDe: 'Hallo, ich miete die Wohnung im Fjellveien 8. Ich schreibe, weil der Heizkörper im Schlafzimmer nicht funktioniert. Er ist seit Montag kalt, und nachts wird es sehr kalt. Ich habe die Sicherung geprüft, aber das hat nicht geholfen. Kannst du oder ein Elektriker kommen und ihn dir ansehen? Ich bin Mittwoch und Donnerstag ab fünf Uhr zu Hause. Danke im Voraus! Freundliche Grüße, Anna Schmidt',
    checklist: ['Wer du bist (Wohnung/Adresse)', 'Was nicht funktioniert und seit wann', 'Was du schon versucht hast', 'Bitte um einen Termin mit Zeitvorschlag', 'Höflicher Dank und Gruß'],
    phrases: [['Jeg leier leiligheten i …', 'Ich miete die Wohnung in …'], ['… har vært kald siden …', '… ist seit … kalt'], ['Kan du komme og se på den?', 'Kannst du kommen und ihn dir ansehen?'], ['Jeg er hjemme etter klokka …', 'Ich bin ab … Uhr zu Hause']],
  },
  {
    id: 'sykemelding',
    level: 'A2',
    tasks: ['Schreibe deiner Chefin eine kurze Nachricht: Du bist krank und kommst heute nicht zur Arbeit.'],
    model: 'Hei Hanne! Jeg er dessverre syk i dag og har feber. Jeg kommer ikke på jobb. Jeg går til legen i morgen tidlig og sier fra igjen etterpå. Beklager! Hilsen Anna',
    modelDe: 'Hallo Hanne! Ich bin heute leider krank und habe Fieber. Ich komme nicht zur Arbeit. Ich gehe morgen früh zum Arzt und melde mich danach wieder. Tut mir leid! Gruß, Anna',
    checklist: ['Anrede', '„Jeg er syk“ und ein kurzer Grund', 'Dass du heute nicht kommst', 'Wann du dich wieder meldest', 'Gruß'],
    phrases: [['Jeg er dessverre syk.', 'Ich bin leider krank.'], ['Jeg har feber.', 'Ich habe Fieber.'], ['Jeg kommer ikke på jobb i dag.', 'Ich komme heute nicht zur Arbeit.'], ['Jeg sier fra i morgen.', 'Ich melde mich morgen.']],
  },
  {
    id: 'avlyse-tannlege',
    level: 'A2',
    tasks: ['Schreibe der Zahnarztpraxis eine Nachricht: Du musst deinen Termin am Donnerstag absagen und möchtest einen neuen Termin.'],
    model: 'Hei! Jeg har time hos tannlegen på torsdag klokka to. Dessverre må jeg avlyse timen fordi jeg må jobbe. Har dere en ledig time neste uke? Jeg kan mandag eller onsdag. Vennlig hilsen Anna Schmidt',
    modelDe: 'Hallo! Ich habe am Donnerstag um zwei einen Termin beim Zahnarzt. Leider muss ich den Termin absagen, weil ich arbeiten muss. Haben Sie nächste Woche einen freien Termin? Ich kann Montag oder Mittwoch. Freundliche Grüße, Anna Schmidt',
    checklist: ['Welcher Termin (Tag, Uhrzeit)', 'Absage mit kurzem Grund', 'Frage nach einem neuen Termin', 'Wann du kannst', 'Gruß mit vollem Namen'],
    phrases: [['Jeg må avlyse timen.', 'Ich muss den Termin absagen.'], ['Har dere en ledig time?', 'Haben Sie einen freien Termin?'], ['Jeg kan mandag eller onsdag.', 'Ich kann Montag oder Mittwoch.'], ['Vennlig hilsen', 'Freundliche Grüße']],
  },
  {
    id: 'reklamasjon',
    level: 'B1',
    tasks: ['Du hast online Kopfhörer bestellt, aber sie funktionieren nicht. Schreibe eine höfliche Reklamation an den Online-Shop.'],
    model: 'Hei! Jeg bestilte et par hodetelefoner i nettbutikken deres 3. mai (ordrenummer 45821). Dessverre fungerer de ikke: Lyden kommer bare på den ene siden. Jeg har prøvd med to forskjellige telefoner. Jeg ønsker derfor å returnere varen og få pengene tilbake, eventuelt et nytt par. Kan dere sende meg en returlapp? Med vennlig hilsen Anna Schmidt',
    modelDe: 'Hallo! Ich habe am 3. Mai in Ihrem Onlineshop Kopfhörer bestellt (Bestellnummer 45821). Leider funktionieren sie nicht: Der Ton kommt nur auf einer Seite. Ich habe es mit zwei verschiedenen Telefonen versucht. Ich möchte die Ware deshalb zurückschicken und das Geld zurückbekommen, eventuell ein neues Paar. Können Sie mir einen Rücksendeschein schicken? Mit freundlichen Grüßen, Anna Schmidt',
    checklist: ['Was und wann bestellt (Bestellnummer)', 'Problem genau beschreiben', 'Was du möchtest (Geld zurück oder Ersatz)', 'Höfliche Bitte um den nächsten Schritt', 'Formeller Gruß'],
    phrases: [['Jeg bestilte …', 'Ich habe … bestellt'], ['Dessverre fungerer … ikke.', 'Leider funktioniert … nicht.'], ['Jeg ønsker å returnere varen.', 'Ich möchte die Ware zurückschicken.'], ['få pengene tilbake', 'das Geld zurückbekommen']],
  },
  {
    id: 'takk-for-sist',
    level: 'A2',
    tasks: ['Schreibe deinen Gastgebern am nächsten Tag eine kurze Dankesnachricht für den schönen Abend („Takk for sist …“).'],
    model: 'Hei Ingrid og Lars! Takk for sist! Det var en veldig hyggelig kveld, og maten var nydelig. Takk for at dere inviterte meg. Neste gang er det min tur – dere må komme til meg! Klem fra Anna',
    modelDe: 'Hallo Ingrid und Lars! Danke für den schönen Abend! Es war ein sehr netter Abend, und das Essen war köstlich. Danke, dass ihr mich eingeladen habt. Nächstes Mal bin ich dran – ihr müsst zu mir kommen! Liebe Grüße, Anna',
    checklist: ['„Takk for sist!“', 'Was dir gefallen hat', 'Dank für die Einladung', 'Gegeneinladung oder herzlicher Gruß („Klem fra …“)'],
    phrases: [['Takk for sist!', 'Danke für das letzte Mal!'], ['Det var en hyggelig kveld.', 'Es war ein netter Abend.'], ['Maten var nydelig.', 'Das Essen war köstlich.'], ['Neste gang er det min tur.', 'Nächstes Mal bin ich dran.']],
  },
  {
    id: 'hoytider',
    level: 'B1',
    tasks: ['Vergleiche in 6–8 Sätzen einen deutschen Feiertag mit einem norwegischen (z. B. Weihnachten oder Nationalfeiertag).'],
    model: 'I Tyskland feirer vi julaften 24. desember, akkurat som i Norge. Men tradisjonene er litt forskjellige. I Tyskland spiser mange pølser med potetsalat, mens nordmenn ofte spiser ribbe eller pinnekjøtt. I begge land får barna gaver på julaften. I Norge går familien ofte rundt juletreet og synger, og det gjør vi vanligvis ikke i Tyskland. I Tyskland er julemarkedene veldig viktige, og de finnes i nesten alle byer. Jeg synes begge tradisjonene er koselige.',
    modelDe: 'In Deutschland feiern wir Heiligabend am 24. Dezember, genau wie in Norwegen. Aber die Traditionen sind etwas unterschiedlich. In Deutschland essen viele Würstchen mit Kartoffelsalat, während Norweger oft Rippchen oder Pinnekjøtt essen. In beiden Ländern bekommen die Kinder an Heiligabend Geschenke. In Norwegen geht die Familie oft um den Weihnachtsbaum herum und singt, und das machen wir in Deutschland normalerweise nicht. In Deutschland sind die Weihnachtsmärkte sehr wichtig, und es gibt sie in fast allen Städten. Ich finde beide Traditionen gemütlich.',
    checklist: ['Beide Feiertage nennen (wann, was)', 'Vergleich: „mens“, „akkurat som“, „i begge land“', 'Mindestens zwei Unterschiede und eine Gemeinsamkeit', 'Eigene Meinung am Ende'],
    phrases: [['akkurat som i Norge', 'genau wie in Norwegen'], ['…, mens …', '…, während …'], ['I begge land …', 'In beiden Ländern …'], ['Jeg synes … er koselig.', 'Ich finde … gemütlich.']],
  },
  {
    id: 'brev-kommunen',
    level: 'B1',
    tasks: ['Du hast einen Brief bekommen, verstehst aber nicht, welche Unterlagen du schicken sollst. Schreibe eine höfliche E-Mail und bitte um eine Erklärung.'],
    model: 'Hei! Jeg har fått et brev fra kommunen datert 2. mai (saksnummer 1188). I brevet står det at jeg må sende inn dokumentasjon, men jeg forstår ikke helt hvilke dokumenter dere trenger. Kan dere forklare hva jeg skal sende, og hva fristen er? Jeg snakker litt norsk, så jeg setter pris på en enkel forklaring. På forhånd takk. Med vennlig hilsen Anna Schmidt',
    modelDe: 'Hallo! Ich habe einen Brief der Gemeinde vom 2. Mai bekommen (Aktenzeichen 1188). Im Brief steht, dass ich Unterlagen einreichen muss, aber ich verstehe nicht ganz, welche Dokumente Sie brauchen. Können Sie erklären, was ich schicken soll und was die Frist ist? Ich spreche etwas Norwegisch, deshalb wäre ich für eine einfache Erklärung dankbar. Vielen Dank im Voraus. Mit freundlichen Grüßen, Anna Schmidt',
    checklist: ['Bezug auf den Brief (Datum, Aktenzeichen)', 'Was du nicht verstehst', 'Konkrete Fragen (welche Unterlagen, bis wann)', 'Höflicher Ton und Gruß'],
    phrases: [['Jeg har fått et brev fra …', 'Ich habe einen Brief von … bekommen'], ['Jeg forstår ikke helt …', 'Ich verstehe nicht ganz …'], ['Hva er fristen?', 'Was ist die Frist?'], ['Jeg setter pris på …', 'Ich weiß … zu schätzen']],
  },
];

/** Model for a task text (also for tasks handed over from „Norwegen“). */
export function writingModelFor(task: string): WritingModel | null {
  const t = task.trim();
  return WRITING_MODELS.find((m) => m.tasks.includes(t)) ?? null;
}
