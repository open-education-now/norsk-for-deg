/**
 * B1 lessons: authorities (fictional scenarios), workplace, news (passive),
 * social contacts (relative clauses), narrating and arguing coherently (reported speech).
 * The authority scenarios are deliberately fictional and not legal or procedural advice (NO-04).
 * Created editorially; a review by a Norwegian teacher is recommended.
 */
import { exercises, vocab, WRONG_PLACE } from './builders.ts';
import type { VocabItem } from './schema.ts';

// ───────────────────────── b1-01 Authorities ─────────────────────────
const v1 = vocab('b1-01', 'B1', 'Behörden');
export const vocabB1_01: VocabItem[] = [
  v1('skjema', 'subst', 'n', 'Formular', { forms: ['et skjema', 'skjemaet', 'skjemaer', 'skjemaene'] }),
  v1('å fylle ut', 'verb', null, 'ausfüllen', { forms: ['å fylle ut', 'fyller ut', 'fylte ut', 'har fylt ut'] }),
  v1('søknad', 'subst', 'm', 'Antrag; Bewerbung', { forms: ['en søknad', 'søknaden', 'søknader', 'søknadene'] }),
  v1('å søke om', 'verb', null, 'beantragen', { forms: ['å søke om', 'søker om', 'søkte om', 'har søkt om'] }),
  v1('frist', 'subst', 'm', 'Frist', { forms: ['en frist', 'fristen', 'frister', 'fristene'] }),
  v1('legitimasjon', 'subst', 'm', 'Ausweis(dokument)', { forms: ['en legitimasjon', 'legitimasjonen'] }),
  v1('saksbehandler', 'subst', 'm', 'Sachbearbeiter(in)', { forms: ['en saksbehandler', 'saksbehandleren', 'saksbehandlere', 'saksbehandlerne'] }),
  v1('vedtak', 'subst', 'n', 'Bescheid, Entscheidung (einer Behörde)', { forms: ['et vedtak', 'vedtaket', 'vedtak', 'vedtakene'] }),
  v1('kommune', 'subst', 'm', 'Gemeinde, Kommune', { forms: ['en kommune', 'kommunen', 'kommuner', 'kommunene'] }),
  v1('dokumentasjon', 'subst', 'm', 'Nachweise, Unterlagen', { forms: ['en dokumentasjon', 'dokumentasjonen'] }),
  v1('å legge ved', 'verb', null, 'beilegen, anhängen', { forms: ['å legge ved', 'legger ved', 'la ved', 'har lagt ved'] }),
  v1('å gjenta', 'verb', null, 'wiederholen', { forms: ['å gjenta', 'gjentar', 'gjentok', 'har gjentatt'] }),
  v1('underskrift', 'subst', 'm', 'Unterschrift', { forms: ['en underskrift', 'underskriften', 'underskrifter', 'underskriftene'] }),
  v1('klage', 'subst', 'm', 'Beschwerde, Widerspruch', { forms: ['en klage', 'klagen', 'klager', 'klagene'], note: '„å klage på et vedtak“ = Widerspruch gegen einen Bescheid einlegen' }),
  v1('bekreftelse', 'subst', 'm', 'Bestätigung', { forms: ['en bekreftelse', 'bekreftelsen', 'bekreftelser', 'bekreftelsene'] }),
  v1('kopi', 'subst', 'm', 'Kopie', { forms: ['en kopi', 'kopien', 'kopier', 'kopiene'] }),
  v1('saksnummer', 'subst', 'n', 'Aktenzeichen', { forms: ['et saksnummer', 'saksnummeret', 'saksnumre', 'saksnumrene'] }),
  v1('å behandle', 'verb', null, 'bearbeiten; behandeln', { forms: ['å behandle', 'behandler', 'behandlet', 'har behandlet'] }),
  v1('å kontakte', 'verb', null, 'kontaktieren', { forms: ['å kontakte', 'kontakter', 'kontaktet', 'har kontaktet'] }),
  v1('skriftlig', 'adj', null, 'schriftlich', { forms: ['skriftlig', 'skriftlig', 'skriftlige'] }),
  v1('innen', 'prep', null, 'bis (spätestens), innerhalb von', { ex: [['Svar innen fredag.', 'Antworte bis spätestens Freitag.']] }),
  v1('å motta', 'verb', null, 'erhalten, empfangen', { forms: ['å motta', 'mottar', 'mottok', 'har mottatt'] }),
  v1('barnehageplass', 'subst', 'm', 'Kindergartenplatz', { forms: ['en barnehageplass', 'barnehageplassen', 'barnehageplasser', 'barnehageplassene'] }),
  v1('opplysning', 'subst', 'm', 'Angabe, Auskunft', { forms: ['en opplysning', 'opplysningen', 'opplysninger', 'opplysningene'] }),
];

const e1 = exercises({ prefix: 'b1-01', level: 'B1', skillId: 'b1.authorities', objective: 'Bei einer Behörde Anliegen erklären, Formulare verstehen und nachfragen', lessonId: 'b1-01' });

export const lessonB1_01 = {
  id: 'b1-01',
  level: 'B1',
  order: 21,
  title: 'På offentlig kontor',
  subtitle: 'Behörden, Formulare, nachfragen (fiktive Szenarien)',
  topic: 'Behörden',
  skillIds: ['b1.authorities', 'g.modal'],
  objectives: ['Ein Anliegen höflich und klar erklären', 'Typische Formular- und Bescheidwörter verstehen', 'Nachfragen, wenn man etwas nicht versteht'],
  prerequisiteIds: ['a2-06'],
  estimatedMinutes: 30,
  intro: [
    { heading: 'Wichtig vorab', body: 'Diese Lektion übt die Sprache in fiktiven Situationen. Welche Behörde wofür zuständig ist und welche Regeln gelten, ändert sich – **prüfe Sachfragen immer auf den offiziellen Seiten der jeweiligen Stelle**.' },
    { heading: 'Ein Anliegen erklären', body: '„Jeg har et spørsmål om …“ – „Jeg vil gjerne søke om …“ – „Hvilken dokumentasjon trenger jeg?“ – „Hva er fristen?“ Modalverben machen es höflich: „Kunne du hjelpe meg med skjemaet?“' },
    { heading: 'Formular-Wörter', body: '„fyll ut“ (ausfüllen), „legg ved“ (beilegen), „underskrift“ (Unterschrift), „frist“ (Frist), „vedtak“ (Bescheid), „saksbehandler“ (Sachbearbeiter), „klage“ (Widerspruch/Beschwerde).' },
    { heading: 'Nachfragen', body: '„Unnskyld, kan du gjenta det?“ – „Kan du snakke litt saktere?“ – „Betyr det at …?“ – „Kan jeg få det skriftlig?“ Das ist kein Zeichen von Schwäche, sondern völlig normal.' },
  ],
  examples: [
    { no: 'Jeg har et spørsmål om skjemaet.', de: 'Ich habe eine Frage zum Formular.' },
    { no: 'Hvilken dokumentasjon må jeg legge ved?', de: 'Welche Nachweise muss ich beilegen?' },
    { no: 'Fristen er 15. mai.', de: 'Die Frist ist der 15. Mai.' },
    { no: 'Kan du snakke litt saktere, er du snill?', de: 'Kannst du bitte etwas langsamer sprechen?' },
    { no: 'Du får et vedtak i posten.', de: 'Du bekommst einen Bescheid per Post.' },
  ],
  reading: {
    title: 'Brev fra kommunen (fiktivt)',
    text: 'Vi har mottatt søknaden din om barnehageplass. For å behandle søknaden trenger vi mer dokumentasjon. Vennligst legg ved kopi av legitimasjon og bekreftelse på adresse. Dokumentasjonen må sendes inn innen 1. april. Har du spørsmål, kan du kontakte saksbehandleren din på telefon.\n\nDu finner saksnummeret øverst i dette brevet. Oppgi alltid saksnummeret når du kontakter oss, slik at vi raskt finner saken din. Dokumentasjonen kan lastes opp digitalt på kommunens nettside, eller du kan levere den på servicetorget i rådhuset. Servicetorget er åpent mandag til fredag fra klokka ni til tre.\n\nHvis du nylig har flyttet, må den nye adressen være registrert før vi kan behandle søknaden. Søker du om redusert foreldrebetaling, må du sende en egen søknad med opplysninger om inntekten til husstanden. Vi gjør oppmerksom på at ufullstendige søknader ikke blir behandlet.\n\nHvis vi ikke mottar dokumentasjonen innen fristen, kan vi dessverre ikke behandle søknaden din i år. Du vil få et skriftlig vedtak innen fire uker etter at søknaden er komplett. Barnehageplassene fordeles i mai, og nye barn begynner vanligvis i august. Er du uenig i vedtaket, kan du klage. Klagen må være skriftlig og sendes innen tre uker etter at du har mottatt vedtaket.\n\nMed vennlig hilsen Oppvekstetaten, Fjordvik kommune',
    translation: 'Wir haben deinen Antrag auf einen Kindergartenplatz erhalten. Um den Antrag zu bearbeiten, brauchen wir weitere Nachweise. Bitte lege eine Kopie deines Ausweises und eine Adressbestätigung bei. Die Unterlagen müssen bis zum 1. April eingereicht werden. Bei Fragen kannst du deinen Sachbearbeiter telefonisch kontaktieren.\n\nDas Aktenzeichen findest du oben in diesem Brief. Gib immer das Aktenzeichen an, wenn du uns kontaktierst, damit wir deinen Vorgang schnell finden. Die Unterlagen können digital auf der Website der Gemeinde hochgeladen werden, oder du kannst sie im Bürgerbüro im Rathaus abgeben. Das Bürgerbüro ist montags bis freitags von 9 bis 15 Uhr geöffnet.\n\nWenn du vor Kurzem umgezogen bist, muss die neue Adresse registriert sein, bevor wir den Antrag bearbeiten können. Wenn du einen ermäßigten Elternbeitrag beantragst, musst du einen eigenen Antrag mit Angaben zum Einkommen des Haushalts schicken. Wir weisen darauf hin, dass unvollständige Anträge nicht bearbeitet werden.\n\nWenn wir die Unterlagen nicht fristgerecht erhalten, können wir deinen Antrag in diesem Jahr leider nicht bearbeiten. Du bekommst innerhalb von vier Wochen, nachdem der Antrag vollständig ist, einen schriftlichen Bescheid. Die Kindergartenplätze werden im Mai vergeben, und neue Kinder fangen normalerweise im August an. Wenn du mit dem Bescheid nicht einverstanden bist, kannst du Widerspruch einlegen. Der Widerspruch muss schriftlich sein und innerhalb von drei Wochen nach Erhalt des Bescheids geschickt werden.\n\nMit freundlichen Grüßen, Amt für Kinder und Jugend, Gemeinde Fjordvik',
  },
  vocabularyIds: vocabB1_01.map((v) => v.id),
  grammarTopicIds: ['g-modalverb'],
  exercises: [
    e1.pairs(
      [
        ['skjema', 'Formular'],
        ['frist', 'Frist'],
        ['vedtak', 'Bescheid'],
        ['søknad', 'Antrag'],
        ['legitimasjon', 'Ausweis'],
      ],
      { why: 'Kernwörter jeder Behördenkommunikation.' },
    ),
    e1.toNo('Ich habe eine Frage zum Formular.', ['Jeg har et spørsmål om skjemaet.', 'Jeg har et spørsmål angående skjemaet.'], { why: '„Frage zu“ = „spørsmål om“.', cat: 'preposition' }),
    e1.toNo('Kannst du das bitte wiederholen?', ['Kan du gjenta det?', 'Kan du gjenta det, er du snill?', 'Kan du være så snill å gjenta det?', 'Kunne du gjenta det?'], { why: '„wiederholen“ = „å gjenta“; „bitte“ in Fragen oft „er du snill“.', cat: 'modal_verb' }),
    e1.cloze('Skjemaet må fylles ___ og sendes innen fredag.', [['ut']], { why: '„å fylle ut“ = ausfüllen – die Partikel „ut“ gehört dazu.' }, ['ut', 'av', 'på']),
    e1.mc('Welche Bitte ist am höflichsten?', ['Hjelp meg!', 'Du må hjelpe meg.', 'Kunne du hjelpe meg med skjemaet?', 'Jeg vil ha hjelp nå.'], 2, { why: '„Kunne du …?“ (Präteritum des Modalverbs) wirkt besonders höflich.', cat: 'modal_verb', skill: 'g.modal', area: 'grammar' }),
    e1.toDe('Du får et vedtak i posten.', ['Du bekommst einen Bescheid per Post.', 'Du bekommst einen Bescheid mit der Post.', 'Du erhältst einen Bescheid per Post.', 'Du erhältst einen Bescheid mit der Post.'], { why: 'vedtak = Bescheid; i posten = per Post.' }),
    e1.mc('Lies den Brief. Was soll man beilegen?', ['Einen Arbeitsvertrag', 'Eine Ausweiskopie und eine Adressbestätigung', 'Ein Foto', 'Nichts, alles ist vollständig.'], 1, { why: '„… legg ved kopi av legitimasjon og bekreftelse på adresse.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e1.mc('Lies den Brief. Bis wann muss man die Unterlagen schicken?', ['Bis 1. April', 'Bis 15. Mai', 'Sofort', 'Es gibt keine Frist.'], 0, { why: '„… må sendes inn innen 1. april.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e1.mc('Lies den Brief. Wann bekommt man einen schriftlichen Bescheid?', ['Sofort', 'Innerhalb von vier Wochen, nachdem der Antrag vollständig ist', 'Im August', 'Drei Wochen nach dem Widerspruch'], 1, { why: '„Du vil få et skriftlig vedtak innen fire uker etter at søknaden er komplett.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e1.pairs([['underskrift', 'Unterschrift'], ['klage', 'Widerspruch'], ['bekreftelse', 'Bestätigung'], ['kopi', 'Kopie'], ['saksnummer', 'Aktenzeichen']], { why: 'Wörter aus Behördenbriefen.' }),
    e1.toNo('Ich möchte gegen den Bescheid Widerspruch einlegen.', ['Jeg vil klage på vedtaket.', 'Jeg vil gjerne klage på vedtaket.', 'Jeg ønsker å klage på vedtaket.'], { why: 'Widerspruch einlegen = „å klage på“; der Bescheid = vedtaket.', cat: 'preposition' }),
    e1.cloze('Dokumentasjonen må sendes inn ___ 1. april.', [['innen']], { why: '„innen“ = bis spätestens.', cat: 'preposition', skill: 'g.prepositions' }, ['innen', 'siden', 'etter']),
  ],
  summary: 'Du kannst jetzt Behördenbriefe grob verstehen, dein Anliegen erklären und nachfragen. Für Sachfragen nutzt du immer die offizielle Quelle.',
};

// ───────────────────────── b1-02 Workplace ─────────────────────────
const v2 = vocab('b1-02', 'B1', 'Arbeit');
export const vocabB1_02: VocabItem[] = [
  v2('kollega', 'subst', 'm', 'Kollege, Kollegin', { forms: ['en kollega', 'kollegaen', 'kolleger / kollegaer', 'kollegene / kollegaene'] }),
  v2('leder', 'subst', 'm', 'Vorgesetzte(r), Leiter(in)', { forms: ['en leder', 'lederen', 'ledere', 'lederne'] }),
  v2('avdeling', 'subst', 'm', 'Abteilung', { forms: ['en avdeling', 'avdelingen', 'avdelinger', 'avdelingene'] }),
  v2('oppgave', 'subst', 'm', 'Aufgabe', { forms: ['en oppgave', 'oppgaven', 'oppgaver', 'oppgavene'] }),
  v2('ansvar', 'subst', 'n', 'Verantwortung', { forms: ['et ansvar', 'ansvaret'], ex: [['Jeg har ansvar for opplæringen.', 'Ich bin für die Ausbildung verantwortlich.']] }),
  v2('møte', 'subst', 'n', 'Besprechung, Treffen', { forms: ['et møte', 'møtet', 'møter', 'møtene'] }),
  v2('lunsj', 'subst', 'm', 'Mittagessen', { forms: ['en lunsj', 'lunsjen', 'lunsjer', 'lunsjene'], note: 'In Norwegen oft kurz und früh (ca. 11–12 Uhr), mit Brotzeit („matpakke“).' }),
  v2('matpakke', 'subst', 'm', 'mitgebrachtes Butterbrot-Paket', { forms: ['en matpakke', 'matpakken', 'matpakker', 'matpakkene'] }),
  v2('turnus', 'subst', 'm', 'Schichtplan, Turnus', { forms: ['en turnus', 'turnusen'] }),
  v2('fleksitid', 'subst', 'm', 'Gleitzeit', { forms: ['en fleksitid', 'fleksitiden'] }),
  v2('å samarbeide', 'verb', null, 'zusammenarbeiten', { forms: ['å samarbeide', 'samarbeider', 'samarbeidet', 'har samarbeidet'] }),
  v2('å være ferdig med', 'phrase', null, 'fertig sein mit'),
  v2('arbeidstid', 'subst', 'm', 'Arbeitszeit', { forms: ['en arbeidstid', 'arbeidstiden'] }),
  v2('overtid', 'subst', 'm', 'Überstunden', { forms: ['overtid', 'overtiden'] }),
  v2('fadder', 'subst', 'm', 'Pate/Patin (bei der Einarbeitung)', { forms: ['en fadder', 'fadderen', 'faddere', 'fadderne'] }),
  v2('kantine', 'subst', 'm', 'Kantine', { forms: ['en kantine', 'kantinen', 'kantiner', 'kantinene'], note: 'Auch „kantina“ (ei-Form) ist üblich.' }),
  v2('ansatt', 'subst', 'm', 'Angestellte(r), Beschäftigte(r)', { forms: ['en ansatt', 'den ansatte', 'ansatte', 'de ansatte'] }),
  v2('sjef', 'subst', 'm', 'Chef(in)', { forms: ['en sjef', 'sjefen', 'sjefer', 'sjefene'] }),
  v2('arbeidskontrakt', 'subst', 'm', 'Arbeitsvertrag', { forms: ['en arbeidskontrakt', 'arbeidskontrakten', 'arbeidskontrakter', 'arbeidskontraktene'] }),
  v2('opplæring', 'subst', 'm', 'Einarbeitung, Schulung', { forms: ['en opplæring', 'opplæringen'] }),
  v2('å vise rundt', 'verb', null, 'herumführen', { forms: ['å vise rundt', 'viser rundt', 'viste rundt', 'har vist rundt'] }),
  v2('uvant', 'adj', null, 'ungewohnt', { forms: ['uvant', 'uvant', 'uvante'] }),
  v2('direktør', 'subst', 'm', 'Direktor(in), Geschäftsführer(in)', { forms: ['en direktør', 'direktøren', 'direktører', 'direktørene'] }),
  v2('pause', 'subst', 'm', 'Pause', { forms: ['en pause', 'pausen', 'pauser', 'pausene'] }),
];

const e2 = exercises({ prefix: 'b1-02', level: 'B1', skillId: 'b1.work', objective: 'Über Arbeit, Aufgaben und Kollegen sprechen', lessonId: 'b1-02' });

export const lessonB1_02 = {
  id: 'b1-02',
  level: 'B1',
  order: 22,
  title: 'På arbeidsplassen',
  subtitle: 'Kollegen, Aufgaben, Arbeitskultur',
  topic: 'Arbeit',
  skillIds: ['b1.work', 'g.prepositions'],
  objectives: ['Den eigenen Job und Verantwortungsbereich beschreiben', 'Um Hilfe bitten und Hilfe anbieten', 'Typische norwegische Arbeitskultur kennen (Du-Kultur, flache Hierarchie, Lunsj)'],
  prerequisiteIds: ['b1-01'],
  estimatedMinutes: 30,
  intro: [
    { heading: 'Flache Hierarchie', body: 'Am Arbeitsplatz duzt man sich – auch die Chefin. Entscheidungen werden oft gemeinsam getroffen; Fragen und eigene Vorschläge sind erwünscht: „Hva tenker du om det?“' },
    { heading: 'Den Job beschreiben', body: '„Jeg jobber i IT-avdelingen.“ – „Jeg har ansvar for …“ – „Oppgavene mine er …“ – „Jeg jobber turnus / har fleksitid.“' },
    { heading: 'Verben mit Präposition', body: '„å jobbe med“ (an etw. arbeiten), „å ha ansvar for“ (zuständig sein für), „å være ferdig med“ (fertig sein mit), „å spørre om“ (fragen nach), „å hjelpe til med“ (mithelfen bei).' },
    { heading: 'Lunsj', body: 'Die Mittagspause ist kurz und früh, viele bringen ihre „matpakke“ mit. Small Talk in der Kantine: „Hva gjorde du i helgen?“' },
  ],
  examples: [
    { no: 'Jeg har ansvar for kundeservice.', de: 'Ich bin für den Kundenservice zuständig.' },
    { no: 'Kan du hjelpe meg med denne oppgaven?', de: 'Kannst du mir bei dieser Aufgabe helfen?' },
    { no: 'Jeg er ferdig med rapporten.', de: 'Ich bin mit dem Bericht fertig.' },
    { no: 'Vi har møte hver mandag klokka ni.', de: 'Wir haben jeden Montag um neun eine Besprechung.' },
    { no: 'Skal vi spise lunsj sammen?', de: 'Wollen wir zusammen Mittag essen?' },
  ],
  reading: {
    title: 'Første uke på jobben',
    text: 'Sindre begynte i en ny jobb som tekniker i et energiselskap. Den første dagen fikk han en fadder, Kristin, som viste ham rundt. Alle sa «du» til hverandre, også direktøren. Klokka halv tolv spiste alle lunsj sammen i kantina. Sindre syntes det var uvant at mange gikk hjem allerede klokka fire.\n\nKristin forklarte at mange har barn i barnehagen og henter dem før fem. Til gjengjeld svarer de ofte på e-post senere på kvelden hvis det er nødvendig. Sindre har fleksitid, så han kan selv velge når han begynner, så lenge han er på jobb mellom ni og tre.\n\nPå onsdag hadde avdelingen et møte. Lederen, Siri, spurte hva Sindre tenkte om et nytt prosjekt. Han ble overrasket, for i den forrige jobben hans i Tyskland var det bare sjefen som bestemte. Her ville alle høre hans mening.\n\nPå fredag var det fredagskake i kantina, og flere kolleger kom bort og presenterte seg. Etter den første uka følte Sindre seg allerede som en del av teamet. Han var bare litt sliten av å snakke norsk hele dagen. Kristin sa at det er helt normalt, og at det blir lettere for hver uke. Neste uke skal han begynne på et kurs i sikkerhet, og etter det får han sine egne oppgaver.',
    translation: 'Sindre hat eine neue Stelle als Techniker bei einem Energieunternehmen angefangen. Am ersten Tag bekam er eine Patin, Kristin, die ihn herumführte. Alle duzten sich, auch der Direktor. Um halb zwölf aßen alle zusammen in der Kantine zu Mittag. Sindre fand es ungewohnt, dass viele schon um vier nach Hause gingen.\n\nKristin erklärte, dass viele Kinder im Kindergarten haben und sie vor fünf abholen. Dafür beantworten sie oft später am Abend E-Mails, wenn es nötig ist. Sindre hat Gleitzeit, also kann er selbst wählen, wann er anfängt, solange er zwischen neun und drei bei der Arbeit ist.\n\nAm Mittwoch hatte die Abteilung eine Besprechung. Die Leiterin, Siri, fragte, was Sindre von einem neuen Projekt halte. Er war überrascht, denn bei seiner vorherigen Stelle in Deutschland hatte nur der Chef entschieden. Hier wollten alle seine Meinung hören.\n\nAm Freitag gab es in der Kantine Freitagskuchen, und mehrere Kolleginnen und Kollegen kamen vorbei und stellten sich vor. Nach der ersten Woche fühlte sich Sindre schon als Teil des Teams. Er war nur etwas müde davon, den ganzen Tag Norwegisch zu sprechen. Kristin sagte, das sei ganz normal und es werde mit jeder Woche leichter. Nächste Woche beginnt er einen Sicherheitskurs, und danach bekommt er seine eigenen Aufgaben.',
  },
  vocabularyIds: vocabB1_02.map((v) => v.id),
  grammarTopicIds: ['g-preposisjoner'],
  exercises: [
    e2.cloze('Jeg har ansvar ___ opplæringen av nye ansatte.', [['for']], { why: '„å ha ansvar for“ = zuständig sein für.', cat: 'preposition', skill: 'g.prepositions' }, ['for', 'med', 'om']),
    e2.cloze('Er du ferdig ___ rapporten?', [['med']], { why: '„å være ferdig med“ = fertig sein mit.', cat: 'preposition', skill: 'g.prepositions' }, ['med', 'til', 'for']),
    e2.toNo('Ich arbeite in der IT-Abteilung.', ['Jeg jobber i IT-avdelingen.', 'Jeg arbeider i IT-avdelingen.'], { why: '„in der Abteilung“ = „i avdelingen“.', cat: 'preposition' }),
    e2.toNo('Kannst du mir bei dieser Aufgabe helfen?', ['Kan du hjelpe meg med denne oppgaven?', 'Kunne du hjelpe meg med denne oppgaven?'], { why: '„helfen bei“ = „hjelpe med“; „diese Aufgabe“ = „denne oppgaven“ (bestimmte Form!).', cat: 'preposition' }),
    e2.mc('Wie sprichst du in Norwegen deine Chefin normalerweise an?', ['Mit „De“ und Nachnamen', 'Mit „du“ und Vornamen', 'Mit „frue“', 'Nur mit Titel'], 1, { why: 'Am Arbeitsplatz duzt man sich in der Regel – auch Vorgesetzte.' }),
    e2.order('Vi har møte hver mandag', { translation: 'Wir haben jeden Montag eine Besprechung.', why: 'Subjekt – Verb – Objekt – Zeit.', also: ['Hver mandag har vi møte', 'Møte har vi hver mandag'] }),
    e2.mc('Was ist eine „matpakke“?', ['Ein Paket vom Chef', 'Mitgebrachtes belegtes Brot', 'Ein Kantinengericht', 'Eine Gehaltsabrechnung'], 1, { why: 'Die „matpakke“ ist das klassische mitgebrachte Pausenbrot.' }),
    e2.mc('Lies „Første uke på jobben“. Was fand Sindre ungewohnt?', ['Dass alle sich duzen', 'Dass viele schon um vier nach Hause gehen', 'Dass es keine Kantine gibt', 'Dass er eine Patin hat'], 1, { why: '„Sindre syntes det var uvant at mange gikk hjem allerede klokka fire.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e2.mc('Lies „Første uke på jobben“. Was überraschte Sindre in der Besprechung?', ['Dass sie so lang war', 'Dass die Leiterin nach seiner Meinung fragte', 'Dass sie auf Englisch war', 'Dass der Chef allein entschied'], 1, { why: '„Lederen, Siri, spurte hva Sindre tenkte …“ – in Deutschland hatte nur der Chef entschieden.', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e2.mc('Lies „Første uke på jobben“. Warum gehen viele Kollegen früh nach Hause?', ['Sie arbeiten weniger als andere.', 'Sie holen ihre Kinder aus dem Kindergarten ab.', 'Die Kantine schließt um vier.', 'Sie haben keine Aufgaben.'], 1, { why: '„… mange har barn i barnehagen og henter dem før fem.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e2.pairs([['arbeidstid', 'Arbeitszeit'], ['overtid', 'Überstunden'], ['kantine', 'Kantine'], ['ansatt', 'Angestellte(r)'], ['opplæring', 'Einarbeitung']], { why: 'Wortschatz rund um den Arbeitsplatz.' }),
    e2.toNo('Ich habe Gleitzeit.', ['Jeg har fleksitid.'], { why: 'Gleitzeit = fleksitid (ohne Artikel).' }),
  ],
  summary: 'Du kannst jetzt deinen Arbeitsalltag beschreiben, im Team um Hilfe bitten und kennst die wichtigsten Eigenheiten der norwegischen Arbeitskultur.',
};

// ───────────────────────── b1-03 News, passive ─────────────────────────
const v3 = vocab('b1-03', 'B1', 'Nachrichten');
export const vocabB1_03: VocabItem[] = [
  v3('nyhet', 'subst', 'm', 'Nachricht, Neuigkeit', { forms: ['en nyhet', 'nyheten', 'nyheter', 'nyhetene'] }),
  v3('avis', 'subst', 'm', 'Zeitung', { forms: ['en avis', 'avisen', 'aviser', 'avisene'] }),
  v3('overskrift', 'subst', 'm', 'Überschrift, Schlagzeile', { forms: ['en overskrift', 'overskriften', 'overskrifter', 'overskriftene'] }),
  v3('regjering', 'subst', 'm', 'Regierung', { forms: ['en regjering', 'regjeringen', 'regjeringer', 'regjeringene'] }),
  v3('ifølge', 'prep', null, 'laut, gemäß', { ex: [['Ifølge politiet var det ingen skadde.', 'Laut Polizei gab es keine Verletzten.']] }),
  v3('å øke', 'verb', null, 'steigen; erhöhen', { forms: ['å øke', 'øker', 'økte', 'har økt'] }),
  v3('å synke', 'verb', null, 'sinken', { forms: ['å synke', 'synker', 'sank', 'har sunket'] }),
  v3('undersøkelse', 'subst', 'm', 'Umfrage, Untersuchung', { forms: ['en undersøkelse', 'undersøkelsen', 'undersøkelser', 'undersøkelsene'] }),
  v3('å stenge', 'verb', null, 'schließen, sperren', { forms: ['å stenge', 'stenger', 'stengte', 'har stengt'] }),
  v3('uvær', 'subst', 'n', 'Unwetter', { forms: ['et uvær', 'uværet'] }),
  v3('prosent', 'subst', 'm', 'Prozent', { forms: ['en prosent', 'prosenten', 'prosent'] }),
  v3('bilist', 'subst', 'm', 'Autofahrer(in)', { forms: ['en bilist', 'bilisten', 'bilister', 'bilistene'] }),
  v3('skadet', 'adj', null, 'verletzt; beschädigt', { forms: ['skadet', 'skadet', 'skadde'] }),
  v3('å åpne', 'verb', null, 'öffnen', { forms: ['å åpne', 'åpner', 'åpnet', 'har åpnet'] }),
  v3('politi', 'subst', 'n', 'Polizei', { forms: ['politi', 'politiet'] }),
  v3('statsminister', 'subst', 'm', 'Ministerpräsident(in)', { forms: ['en statsminister', 'statsministeren', 'statsministre', 'statsministrene'] }),
  v3('valg', 'subst', 'n', 'Wahl', { forms: ['et valg', 'valget', 'valg', 'valgene'] }),
  v3('skatt', 'subst', 'm', 'Steuer', { forms: ['en skatt', 'skatten', 'skatter', 'skattene'] }),
  v3('arbeidsledighet', 'subst', 'm', 'Arbeitslosigkeit', { forms: ['en arbeidsledighet', 'arbeidsledigheten'] }),
  v3('strømpris', 'subst', 'm', 'Strompreis', { forms: ['en strømpris', 'strømprisen', 'strømpriser', 'strømprisene'] }),
  v3('på grunn av', 'phrase', null, 'wegen'),
  v3('å melde', 'verb', null, 'melden', { forms: ['å melde', 'melder', 'meldte', 'har meldt'] }),
  v3('varsel', 'subst', 'n', 'Warnung, Benachrichtigung', { forms: ['et varsel', 'varselet', 'varsler', 'varslene'] }),
  v3('ulykke', 'subst', 'm', 'Unfall, Unglück', { forms: ['en ulykke', 'ulykken', 'ulykker', 'ulykkene'] }),
];

const e3 = exercises({ prefix: 'b1-03', level: 'B1', skillId: 'b1.news', objective: 'Kurze Nachrichten verstehen und das Passiv erkennen', lessonId: 'b1-03' });

export const lessonB1_03 = {
  id: 'b1-03',
  level: 'B1',
  order: 23,
  title: 'Nyheter',
  subtitle: 'Nachrichten lesen, Passiv',
  topic: 'Nachrichten',
  skillIds: ['b1.news', 'g.passive'],
  objectives: ['Schlagzeilen und kurze Meldungen verstehen', 's-Passiv und bli-Passiv erkennen und bilden', 'Zahlen und Entwicklungen wiedergeben (øke, synke, prosent)'],
  prerequisiteIds: ['b1-02'],
  estimatedMinutes: 30,
  intro: [
    { heading: 'Nachrichtenstil', body: 'Meldungen sind kurz und sachlich. Typisch: „ifølge“ (laut), Zahlen und Entwicklungen („prisene økte med fem prosent“) und das Passiv, weil oft nicht wichtig ist, wer handelt.' },
    { heading: 's-Passiv', body: '**Für Regeln, Gewohnheiten und nach Modalverben**: „Veien stenges i natt.“ (Die Straße wird heute Nacht gesperrt.) „Søknaden må sendes digitalt.“' },
    { heading: 'bli-Passiv', body: '**Für konkrete, abgeschlossene Ereignisse**: „Tre personer ble skadet.“ (Drei Personen wurden verletzt.) „Skolen har blitt stengt.“' },
    { heading: 'Schlagzeilen', body: 'Schlagzeilen lassen Artikel und Hilfsverben weg: „Uvær stenger fjellovergang“ (Unwetter sperrt Passstraße). Das Präsens steht oft für gerade Geschehenes.' },
  ],
  examples: [
    { no: 'Ifølge en ny undersøkelse trener nordmenn mer enn før.', de: 'Laut einer neuen Umfrage trainieren Norweger mehr als früher.' },
    { no: 'Strømprisene økte med ti prosent i fjor.', de: 'Die Strompreise stiegen letztes Jahr um zehn Prozent.' },
    { no: 'Veien ble stengt på grunn av uvær.', de: 'Die Straße wurde wegen eines Unwetters gesperrt.' },
    { no: 'Butikkene holdes stengt på søndager.', de: 'Die Geschäfte bleiben sonntags geschlossen.' },
    { no: 'Arbeidsledigheten har sunket.', de: 'Die Arbeitslosigkeit ist gesunken.' },
  ],
  reading: {
    title: 'Uvær stenger fjellovergang (fiktiv melding)',
    text: 'Riksvei 7 over Hardangervidda ble stengt i går kveld på grunn av sterk vind og snø. Ifølge Statens vegvesen kan veien bli åpnet igjen i morgen tidlig. Bilister blir bedt om å velge en annen vei. Ingen personer ble skadet.\n\nUværet har også skapt problemer andre steder i Sør-Norge. Over 3000 husstander var uten strøm i natt, ifølge nettselskapet. De fleste fikk strømmen tilbake i løpet av morgenen, men noen må vente til i kveld. Flere skoler i fjellbygdene holdes stengt i dag, og foreldrene fikk melding om det sent i går kveld. Meteorologene venter at vinden vil avta i løpet av dagen. Likevel ble det sendt ut et nytt farevarsel for fjellet i natt, og Statens vegvesen ber folk om å holde seg oppdatert før de kjører.\n\nEn lastebil som kjørte seg fast i snøen, ble hentet ut av redningsmannskaper tidlig i morges. Sjåføren var uskadd. Ifølge politiet hadde bilen ikke kjettinger.\n\nDet er ikke første gang i år at veien blir stengt: Siden november har den vært stengt elleve ganger. Lokalpolitikere krever nå at staten bygger en tunnel. Samferdselsministeren sier at saken skal vurderes, men at en tunnel vil koste flere milliarder kroner. Før dette skjer, kan det gå mange år.',
    translation: 'Die Reichsstraße 7 über die Hardangervidda wurde gestern Abend wegen starken Windes und Schnees gesperrt. Laut Straßenverwaltung kann die Straße morgen früh wieder geöffnet werden. Autofahrer werden gebeten, eine andere Strecke zu wählen. Niemand wurde verletzt.\n\nDas Unwetter hat auch an anderen Orten in Südnorwegen Probleme verursacht. Laut Netzbetreiber waren heute Nacht über 3000 Haushalte ohne Strom. Die meisten bekamen den Strom im Laufe des Morgens zurück, aber manche müssen bis heute Abend warten. Mehrere Schulen in den Bergdörfern bleiben heute geschlossen, und die Eltern wurden gestern spät per Nachricht benachrichtigt. Die Meteorologen erwarten, dass der Wind im Laufe des Tages nachlässt. Trotzdem wurde heute Nacht eine neue Unwetterwarnung für das Gebirge herausgegeben, und die Straßenverwaltung bittet die Leute, sich vor der Fahrt zu informieren.\n\nEin Lastwagen, der sich im Schnee festgefahren hatte, wurde heute früh von Rettungskräften geborgen. Der Fahrer blieb unverletzt. Laut Polizei hatte das Fahrzeug keine Schneeketten.\n\nEs ist nicht das erste Mal in diesem Jahr, dass die Straße gesperrt wird: Seit November war sie elfmal gesperrt. Lokalpolitiker fordern jetzt, dass der Staat einen Tunnel baut. Der Verkehrsminister sagt, die Sache werde geprüft, ein Tunnel werde aber mehrere Milliarden Kronen kosten. Bis dahin können viele Jahre vergehen.',
  },
  vocabularyIds: vocabB1_03.map((v) => v.id),
  grammarTopicIds: ['g-passiv'],
  exercises: [
    e3.cloze('Veien ___ stengt i går kveld.', [['ble']], { why: 'Konkretes Ereignis in der Vergangenheit → bli-Passiv „ble stengt“.', cat: 'verb_past', skill: 'g.passive' }, ['blir', 'ble', 'blitt']),
    e3.cloze('Søknaden må ___ digitalt.', [['sendes']], { why: 'Nach Modalverb → s-Passiv: sende → sendes.', cat: 'other', skill: 'g.passive' }, ['sende', 'sendes', 'sendt']),
    e3.mc('Was bedeutet „ifølge“?', ['obwohl', 'laut, gemäß', 'folglich', 'trotzdem'], 1, { why: '„ifølge“ = laut/gemäß („ifølge politiet“ = laut Polizei).' }),
    e3.toDe('Prisene økte med fem prosent.', ['Die Preise stiegen um fünf Prozent.', 'Die Preise sind um fünf Prozent gestiegen.', 'Die Preise erhöhten sich um fünf Prozent.', 'Die Preise haben sich um fünf Prozent erhöht.'], { why: 'øke = steigen; „med“ = um (bei Zahlen).' }),
    e3.toNo('Niemand wurde verletzt.', ['Ingen ble skadet.', 'Ingen personer ble skadet.', 'Ingen ble skada.'], { why: 'bli-Passiv im Präteritum: „ble skadet“.', cat: 'verb_past', skill: 'g.passive' }),
    e3.pairs(
      [
        ['å øke', 'steigen'],
        ['å synke', 'sinken'],
        ['regjering', 'Regierung'],
        ['overskrift', 'Schlagzeile'],
        ['undersøkelse', 'Umfrage'],
      ],
      { why: 'Typischer Nachrichtenwortschatz.' },
    ),
    e3.mc('Lies die Meldung. Warum wurde die Straße gesperrt?', ['Wegen eines Unfalls', 'Wegen starken Windes und Schnees', 'Wegen Bauarbeiten', 'Wegen einer Demonstration'], 1, { why: '„… på grunn av sterk vind og snø.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e3.mc('Lies die Meldung. Was wird Autofahrern geraten?', ['Zu warten', 'Eine andere Strecke zu wählen', 'Schneeketten zu nutzen', 'Den Zug zu nehmen'], 1, { why: '„Bilister blir bedt om å velge en annen vei.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e3.mc('Lies die Meldung. Was fordern Lokalpolitiker?', ['Eine neue Straße', 'Einen Tunnel', 'Mehr Schneepflüge', 'Eine Brücke'], 1, { why: '„Lokalpolitikere krever nå at staten bygger en tunnel.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e3.pairs([['bilist', 'Autofahrer(in)'], ['ulykke', 'Unfall'], ['valg', 'Wahl'], ['skatt', 'Steuer'], ['varsel', 'Warnung']], { why: 'Häufige Wörter in Nachrichten.' }),
    e3.cloze('Tre personer ___ skadet i ulykken.', [['ble']], { why: 'Konkretes Ereignis in der Vergangenheit → bli-Passiv „ble skadet“.', cat: 'verb_past', skill: 'g.passive' }, ['ble', 'blir', 'blitt']),
    e3.toNo('Die Schule bleibt heute geschlossen.', ['Skolen holdes stengt i dag.', 'Skolen er stengt i dag.', 'Skolen holder stengt i dag.', 'I dag er skolen stengt.'], { why: 's-Passiv „holdes stengt“ ist typisch für Meldungen; „er stengt“ geht auch.', skill: 'g.passive' }),
  ],
  summary: 'Du kannst jetzt kurze Nachrichten verstehen und das Passiv in beiden Formen erkennen und bilden.',
};

// ───────────────────────── b1-04 Social contacts ─────────────────────────
const v4 = vocab('b1-04', 'B1', 'Soziale Kontakte');
export const vocabB1_04: VocabItem[] = [
  v4('invitasjon', 'subst', 'm', 'Einladung', { forms: ['en invitasjon', 'invitasjonen', 'invitasjoner', 'invitasjonene'] }),
  v4('å invitere', 'verb', null, 'einladen', { forms: ['å invitere', 'inviterer', 'inviterte', 'har invitert'] }),
  v4('å bli kjent med', 'phrase', null, 'kennenlernen'),
  v4('dugnad', 'subst', 'm', 'gemeinschaftlicher Arbeitseinsatz (ehrenamtlich)', { forms: ['en dugnad', 'dugnaden', 'dugnader', 'dugnadene'], note: 'Typisch norwegisch: Nachbarn, Vereine oder Schulen arbeiten gemeinsam, z. B. im Frühling im Hof.' }),
  v4('forening', 'subst', 'm', 'Verein', { forms: ['en forening', 'foreningen', 'foreninger', 'foreningene'] }),
  v4('hyggelig', 'adj', null, 'nett, angenehm, gemütlich', { forms: ['hyggelig', 'hyggelig', 'hyggelige'] }),
  v4('felles', 'adj', null, 'gemeinsam', { forms: ['felles'] }),
  v4('å takke ja', 'phrase', null, 'zusagen'),
  v4('å takke nei', 'phrase', null, 'absagen'),
  v4('selskap', 'subst', 'n', 'Feier, Gesellschaft; Firma', { forms: ['et selskap', 'selskapet', 'selskaper', 'selskapene'] }),
  v4('borettslag', 'subst', 'n', 'Wohnungsgenossenschaft', { forms: ['et borettslag', 'borettslaget', 'borettslag', 'borettslagene'] }),
  v4('idrettslag', 'subst', 'n', 'Sportverein', { forms: ['et idrettslag', 'idrettslaget', 'idrettslag', 'idrettslagene'] }),
  v4('kor', 'subst', 'n', 'Chor', { forms: ['et kor', 'koret', 'kor', 'korene'] }),
  v4('å male', 'verb', null, 'streichen, malen', { forms: ['å male', 'maler', 'malte', 'har malt'] }),
  v4('benk', 'subst', 'm', 'Bank (zum Sitzen)', { forms: ['en benk', 'benken', 'benker', 'benkene'] }),
  v4('hage', 'subst', 'm', 'Garten', { forms: ['en hage', 'hagen', 'hager', 'hagene'] }),
  v4('å rydde', 'verb', null, 'aufräumen', { forms: ['å rydde', 'rydder', 'ryddet', 'har ryddet'] }),
  v4('å grille', 'verb', null, 'grillen', { forms: ['å grille', 'griller', 'grillet', 'har grillet'] }),
  v4('pølse', 'subst', 'f', 'Würstchen', { forms: ['ei pølse / en pølse', 'pølsa / pølsen', 'pølser', 'pølsene'] }),
  v4('takk for maten', 'phrase', null, 'danke für das Essen (nach jeder Mahlzeit)'),
  v4('takk for i dag', 'phrase', null, 'danke für heute (am Ende eines Tages/Kurses)'),
  v4('å ha lyst til', 'phrase', null, 'Lust haben auf/zu', { ex: [['Har du lyst til å bli med?', 'Hast du Lust mitzukommen?']] }),
  v4('vennskap', 'subst', 'n', 'Freundschaft', { forms: ['et vennskap', 'vennskapet', 'vennskap', 'vennskapene'] }),
  v4('å flytte inn', 'verb', null, 'einziehen', { forms: ['å flytte inn', 'flytter inn', 'flyttet inn', 'har flyttet inn'] }),
];

const e4 = exercises({ prefix: 'b1-04', level: 'B1', skillId: 'b1.social', objective: 'Kontakte knüpfen, einladen, zu- und absagen; Relativsätze nutzen', lessonId: 'b1-04' });

export const lessonB1_04 = {
  id: 'b1-04',
  level: 'B1',
  order: 24,
  title: 'Sosiale kontakter',
  subtitle: 'Kontakte knüpfen, Einladungen, Relativsätze',
  topic: 'Soziale Kontakte',
  skillIds: ['b1.social', 'g.relative'],
  objectives: ['Einladungen aussprechen, zu- und absagen', 'Typische Höflichkeitsformeln (takk for sist, takk for maten) anwenden', 'Personen und Dinge mit „som“-Sätzen beschreiben'],
  prerequisiteIds: ['b1-03'],
  estimatedMinutes: 30,
  intro: [
    { heading: 'Kontakte finden', body: 'Viele Norweger lernt man über gemeinsame Aktivitäten kennen: im Verein („forening“, „idrettslag“), im Chor, beim „dugnad“ oder über Kinder und Kollegen. Eigeninitiative wird geschätzt: „Har du lyst til å bli med på tur på søndag?“' },
    { heading: 'Einladen und antworten', body: '„Vil du komme på middag på lørdag?“ – Zusagen: „Ja takk, gjerne!“ / „Jeg takker ja.“ – Absagen: „Dessverre kan jeg ikke, men takk for invitasjonen!“' },
    { heading: 'Höflichkeitsformeln', body: '„Takk for maten!“ nach jedem Essen. „Takk for sist!“ beim nächsten Wiedersehen – für das letzte Treffen. „Takk for i dag!“ am Ende eines Arbeitstags oder Kurses.' },
    { heading: 'Relativsätze', body: '**Mit „som“ beschreibst du Personen und Dinge genauer**: „Naboen som bor over meg, er veldig hyggelig.“ **Als Objekt darf „som“ fehlen**: „Kaka (som) du lagde, var god.“' },
  ],
  examples: [
    { no: 'Har du lyst til å bli med på tur?', de: 'Hast du Lust, mit auf eine Wanderung zu kommen?' },
    { no: 'Takk for invitasjonen, jeg kommer gjerne!', de: 'Danke für die Einladung, ich komme gern!' },
    { no: 'Naboen som bor ved siden av, heter Per.', de: 'Der Nachbar, der nebenan wohnt, heißt Per.' },
    { no: 'Takk for sist! Det var veldig hyggelig.', de: 'Danke für das letzte Mal! Es war sehr schön.' },
    { no: 'Vi har dugnad i borettslaget på lørdag.', de: 'Wir haben am Samstag einen Arbeitseinsatz in der Wohnanlage.' },
  ],
  reading: {
    title: 'Dugnad i borettslaget',
    text: 'Hver vår har borettslaget dugnad. Alle som bor der, hjelper til: Noen maler benkene, andre rydder hagen. Etterpå griller man pølser sammen. For Silje, som flyttet inn i fjor, var dugnaden den beste måten å bli kjent med naboene på.\n\nSilje kommer fra Tyskland og jobber som sykepleier. I starten syntes hun det var vanskelig å få norske venner. Folk var hyggelige, men litt reserverte, og samtalene på jobben handlet mest om været og helgen.\n\nUnder dugnaden fikk hun ansvar for å male en benk sammen med Per, som bor i etasjen over. Han fortalte at han synger i et kor, og at koret trenger nye medlemmer. Silje hadde sunget i kor i Tyskland, så hun takket ja med en gang. Nå øver hun med koret hver tirsdag, og etter øvelsen drikker de ofte kaffe sammen. Gjennom koret har hun blitt kjent med mange mennesker i nabolaget.\n\nI mai inviterte hun noen av dem på middag. Alle tok med seg noe, og kvelden ble lang og hyggelig. Da gjestene gikk, sa de «Takk for maten!» og «Takk for i kveld!». En uke senere møtte hun en av dem på butikken, og han sa: «Takk for sist!» Da forsto Silje at hun hadde funnet sin plass i Norge.',
    translation: 'Jedes Frühjahr veranstaltet die Wohnanlage einen gemeinsamen Arbeitseinsatz. Alle, die dort wohnen, helfen mit: Manche streichen die Bänke, andere räumen den Garten auf. Danach grillt man zusammen Würstchen. Für Silje, die letztes Jahr eingezogen ist, war der Arbeitseinsatz die beste Möglichkeit, die Nachbarn kennenzulernen.\n\nSilje kommt aus Deutschland und arbeitet als Krankenpflegerin. Am Anfang fand sie es schwierig, norwegische Freunde zu finden. Die Leute waren nett, aber etwas zurückhaltend, und die Gespräche bei der Arbeit drehten sich meist um das Wetter und das Wochenende.\n\nBeim Arbeitseinsatz sollte sie zusammen mit Per, der im Stockwerk darüber wohnt, eine Bank streichen. Er erzählte, dass er in einem Chor singt und dass der Chor neue Mitglieder braucht. Silje hatte in Deutschland im Chor gesungen, also sagte sie sofort zu. Jetzt probt sie jeden Dienstag mit dem Chor, und nach der Probe trinken sie oft zusammen Kaffee. Durch den Chor hat sie viele Menschen in der Nachbarschaft kennengelernt.\n\nIm Mai lud sie einige von ihnen zum Abendessen ein. Alle brachten etwas mit, und der Abend wurde lang und gemütlich. Als die Gäste gingen, sagten sie „Danke für das Essen!“ und „Danke für den Abend!“. Eine Woche später traf sie einen von ihnen im Laden, und er sagte: „Danke für das letzte Mal!“ Da verstand Silje, dass sie ihren Platz in Norwegen gefunden hatte.',
  },
  vocabularyIds: vocabB1_04.map((v) => v.id),
  grammarTopicIds: ['g-relativ'],
  exercises: [
    e4.cloze('Kollegaen ___ jeg jobber med, kommer fra Polen.', [['som']], { why: 'Relativpronomen: immer „som“ (hier dürfte es als Objekt auch fehlen).', cat: 'subordinate_clause', skill: 'g.relative' }, ['som', 'hvem', 'hva']),
    e4.mc('Was sagst du nach dem Essen bei Gastgebern?', ['Takk for sist!', 'Takk for maten!', 'Takk for i dag!', 'Velkommen!'], 1, { why: '„Takk for maten“ – nach jeder Mahlzeit, auch zu Hause.' }),
    e4.mc('Du triffst jemanden wieder, bei dem du letzte Woche zu Gast warst. Was sagst du?', ['Takk for sist!', 'Takk for maten!', 'Ha det bra!', 'God bedring!'], 0, { why: '„Takk for sist“ bedankt sich für das letzte Treffen.' }),
    e4.toNo('Danke für die Einladung!', ['Takk for invitasjonen!'], { why: '„für“ = „for“; Einladung = invitasjon (bestimmt).' }),
    e4.order('Naboen som bor over meg, er hyggelig', { translation: 'Der Nachbar, der über mir wohnt, ist nett.', why: 'Relativsatz direkt nach dem Bezugswort, danach geht der Hauptsatz weiter.', cat: 'subordinate_clause', skill: 'g.relative', diff: 3 }),
    e4.toNo('Hast du Lust, mitzukommen?', ['Har du lyst til å bli med?', 'Har du lyst å bli med?', 'Vil du bli med?'], { why: '„Lust haben“ = „ha lyst til“; „mitkommen“ = „bli med“.' }),
    e4.mc('Was ist ein „dugnad“?', ['Ein Feiertag', 'Ein gemeinsamer, freiwilliger Arbeitseinsatz', 'Ein Grillfest', 'Eine Mieterversammlung'], 1, { why: 'Beim „dugnad“ packen alle gemeinsam an – ein zentraler Teil der norwegischen Kultur.' }),
    e4.mc('Lies den Text. Warum war der dugnad für Silje wichtig?', ['Sie hat Geld verdient.', 'Sie hat die Nachbarn kennengelernt.', 'Sie musste den Garten allein aufräumen.', 'Sie hat ihre Wohnung gestrichen.'], 1, { why: '„… den beste måten å bli kjent med naboene på.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e4.mc('Lies den Text „Dugnad i borettslaget“. Wie hat Silje Per kennengelernt?', ['Bei der Arbeit', 'Beim Streichen einer Bank beim Arbeitseinsatz', 'Im Laden', 'Bei ihrem Abendessen'], 1, { why: '„Under dugnaden fikk hun ansvar for å male en benk sammen med Per …“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e4.mc('Lies den Text „Dugnad i borettslaget“. Wann probt der Chor?', ['montags', 'dienstags', 'freitags', 'am Wochenende'], 1, { why: '„Nå øver hun med koret hver tirsdag …“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e4.pairs([['borettslag', 'Wohnungsgenossenschaft'], ['kor', 'Chor'], ['hage', 'Garten'], ['å rydde', 'aufräumen'], ['pølse', 'Würstchen']], { why: 'Wortschatz rund um Nachbarschaft und Freizeit.' }),
    e4.toNo('Die Frau, die neben mir wohnt, heißt Kari.', ['Kvinnen som bor ved siden av meg, heter Kari.', 'Kvinnen som bor ved siden av meg heter Kari.', 'Damen som bor ved siden av meg, heter Kari.', 'Damen som bor ved siden av meg heter Kari.'], { why: 'Relativsatz mit „som“ direkt nach dem Bezugswort.', cat: 'subordinate_clause', skill: 'g.relative', diff: 3 }),
  ],
  summary: 'Du kannst jetzt einladen, zu- und absagen, kennst die wichtigsten Dankesformeln und beschreibst Menschen mit Relativsätzen.',
};

// ───────────────────────── b1-05 Narrating & arguing ─────────────────────────
const v5 = vocab('b1-05', 'B1', 'Texte & Meinung');
export const vocabB1_05: VocabItem[] = [
  v5('først', 'adv', null, 'zuerst'),
  v5('deretter', 'adv', null, 'danach, anschließend'),
  v5('til slutt', 'phrase', null, 'zum Schluss'),
  v5('dessuten', 'adv', null, 'außerdem'),
  v5('derfor', 'adv', null, 'deshalb'),
  v5('likevel', 'adv', null, 'trotzdem'),
  v5('etter min mening', 'phrase', null, 'meiner Meinung nach'),
  v5('å mene', 'verb', null, 'meinen, der Meinung sein', { forms: ['å mene', 'mener', 'mente', 'har ment'] }),
  v5('fordel', 'subst', 'm', 'Vorteil', { forms: ['en fordel', 'fordelen', 'fordeler', 'fordelene'] }),
  v5('ulempe', 'subst', 'm', 'Nachteil', { forms: ['en ulempe', 'ulempen', 'ulemper', 'ulempene'] }),
  v5('på den ene siden', 'phrase', null, 'einerseits'),
  v5('på den andre siden', 'phrase', null, 'andererseits'),
  v5('å lure på', 'verb', null, 'sich fragen, überlegen', { forms: ['å lure på', 'lurer på', 'lurte på', 'har lurt på'] }),
  v5('å pendle', 'verb', null, 'pendeln', { forms: ['å pendle', 'pendler', 'pendlet', 'har pendlet'] }),
  v5('å spare', 'verb', null, 'sparen', { forms: ['å spare', 'sparer', 'sparte', 'har spart'] }),
  v5('ensom', 'adj', null, 'einsam', { forms: ['ensom', 'ensomt', 'ensomme'] }),
  v5('å savne', 'verb', null, 'vermissen', { forms: ['å savne', 'savner', 'savnet', 'har savnet'] }),
  v5('løsning', 'subst', 'm', 'Lösung', { forms: ['en løsning', 'løsningen', 'løsninger', 'løsningene'] }),
  v5('blanding', 'subst', 'm', 'Mischung', { forms: ['en blanding', 'blandingen', 'blandinger', 'blandingene'] }),
  v5('konsentrert', 'adj', null, 'konzentriert', { forms: ['konsentrert', 'konsentrert', 'konsentrerte'] }),
  v5('hjemmekontor', 'subst', 'n', 'Homeoffice', { forms: ['et hjemmekontor', 'hjemmekontoret', 'hjemmekontorer', 'hjemmekontorene'] }),
  v5('å påvirke', 'verb', null, 'beeinflussen', { forms: ['å påvirke', 'påvirker', 'påvirket', 'har påvirket'] }),
  v5('for eksempel', 'phrase', null, 'zum Beispiel'),
  v5('samtidig', 'adv', null, 'gleichzeitig'),
];

const e5 = exercises({ prefix: 'b1-05', level: 'B1', skillId: 'b1.texts', objective: 'Zusammenhängend erzählen, Meinung begründen, wiedergeben, was andere gesagt haben', lessonId: 'b1-05' });

export const lessonB1_05 = {
  id: 'b1-05',
  level: 'B1',
  order: 25,
  title: 'Å fortelle og argumentere',
  subtitle: 'Zusammenhängende Texte, Meinung, indirekte Rede',
  topic: 'Texte & Meinung',
  skillIds: ['b1.texts', 'g.indirect', 'g.v2'],
  objectives: ['Texte mit Konnektoren gliedern (først, deretter, til slutt)', 'Eine Meinung begründen und abwägen', 'Indirekte Rede mit „at“ und „om“ bilden'],
  prerequisiteIds: ['b1-04'],
  estimatedMinutes: 30,
  intro: [
    { heading: 'Gliedern', body: 'Erzählung: „først“ (zuerst), „deretter / så“ (danach), „til slutt“ (zum Schluss). **Diese Adverbien am Satzanfang lösen V2 aus**: „Deretter dro vi hjem.“' },
    { heading: 'Begründen und abwägen', body: '„Jeg mener at …“, „Etter min mening …“, „På den ene siden …, på den andre siden …“, „Dessuten …“ (außerdem), „Derfor …“ (deshalb), „Likevel …“ (trotzdem).' },
    { heading: 'Indirekte Rede', body: '„Hun sa at hun var sliten.“ – „Han spurte om jeg ville bli med.“ (**ob = om, nicht hvis!**) **Norwegisch hat keinen Konjunktiv**; nach einem Verb im Präteritum rückt die Zeitform meist zurück.' },
    { heading: 'Achtung V2', body: '**Viele Konnektoren sind Adverbien und stehen auf Position 1 → Verb auf Position 2**: „Derfor lærer jeg norsk.“ Konjunktionen wie „og, men, for, så“ dagegen ändern nichts: „…, så jeg lærer norsk.“' },
  ],
  examples: [
    { no: 'Først pakket vi, deretter kjørte vi til flyplassen.', de: 'Zuerst haben wir gepackt, danach sind wir zum Flughafen gefahren.' },
    { no: 'Etter min mening er det en god idé.', de: 'Meiner Meinung nach ist das eine gute Idee.' },
    { no: 'Det er dyrt å bo i Oslo. Likevel vil mange bo der.', de: 'Es ist teuer, in Oslo zu wohnen. Trotzdem wollen viele dort wohnen.' },
    { no: 'Hun sa at hun ikke hadde tid.', de: 'Sie sagte, sie habe keine Zeit.' },
    { no: 'Jeg lurer på om vi rekker toget.', de: 'Ich frage mich, ob wir den Zug schaffen.' },
  ],
  reading: {
    title: 'Hjemmekontor – ja eller nei?',
    text: 'Mange jobber hjemmefra noen dager i uka. På den ene siden sparer man tid fordi man slipper å pendle. Dessuten kan man jobbe mer konsentrert. På den andre siden savner mange kollegene sine. En kollega sa til meg at hun følte seg ensom hjemme. Etter min mening er en blanding av kontor og hjemmekontor den beste løsningen.\n\nLa meg fortelle om min egen erfaring for å forklare hvorfor. Først jobbet jeg hjemme fem dager i uka. Det gikk fint i noen måneder, men etter hvert merket jeg at jeg nesten ikke snakket med noen. Små spørsmål som før tok ett minutt ved kaffemaskinen, ble til lange e-poster. Deretter begynte jeg å dra på kontoret to dager i uka. Da fikk jeg både ro til å jobbe hjemme og kontakt med kollegene på kontoret.\n\nLederen min mener dessuten at nye medarbeidere lærer mest når de sitter sammen med erfarne kolleger. Likevel er det ikke alle som har mulighet til å velge. En sykepleier eller en butikkmedarbeider kan ikke jobbe hjemmefra. Derfor synes jeg det er viktig at vi ikke glemmer dem når vi diskuterer fleksibilitet.\n\nTil slutt vil jeg si at det ikke finnes én løsning som passer for alle, men at både arbeidsgivere og ansatte bør være åpne for å prøve nye ordninger.',
    translation: 'Viele arbeiten einige Tage pro Woche von zu Hause. Einerseits spart man Zeit, weil man nicht pendeln muss. Außerdem kann man konzentrierter arbeiten. Andererseits vermissen viele ihre Kollegen. Eine Kollegin sagte mir, sie fühle sich zu Hause einsam. Meiner Meinung nach ist eine Mischung aus Büro und Homeoffice die beste Lösung.\n\nUm zu erklären, warum, möchte ich von meiner eigenen Erfahrung erzählen. Zuerst habe ich fünf Tage pro Woche zu Hause gearbeitet. Das ging ein paar Monate gut, aber mit der Zeit merkte ich, dass ich fast mit niemandem sprach. Kleine Fragen, die früher an der Kaffeemaschine eine Minute dauerten, wurden zu langen E-Mails. Danach habe ich angefangen, zwei Tage pro Woche ins Büro zu fahren. So hatte ich sowohl Ruhe zum Arbeiten zu Hause als auch Kontakt mit den Kollegen im Büro.\n\nMeine Chefin meint außerdem, dass neue Mitarbeitende am meisten lernen, wenn sie mit erfahrenen Kollegen zusammensitzen. Trotzdem haben nicht alle die Möglichkeit zu wählen. Eine Krankenpflegerin oder ein Verkäufer kann nicht von zu Hause arbeiten. Deshalb finde ich es wichtig, dass wir sie nicht vergessen, wenn wir über Flexibilität diskutieren.\n\nZum Schluss möchte ich sagen, dass es nicht die eine Lösung für alle gibt, dass aber Arbeitgeber und Beschäftigte offen dafür sein sollten, neue Regelungen auszuprobieren.',
  },
  vocabularyIds: vocabB1_05.map((v) => v.id),
  grammarTopicIds: ['g-indirekte-tale'],
  exercises: [
    e5.order('Derfor lærer jeg norsk', { also: ['Jeg lærer derfor norsk'], translation: 'Deshalb lerne ich Norwegisch.', why: '„Derfor“ auf Position 1 → Verb „lærer“ auf Position 2.', cat: 'word_order_v2', skill: 'g.v2' }),
    e5.findError('Likevel jeg vil bo i Oslo', 1, 'vil (Likevel vil jeg …)', { fixed: 'Likevel vil jeg bo i Oslo', alsoAt: [2], why: 'Nach „Likevel“ (Position 1) kommt sofort das Verb.', cat: 'word_order_v2', skill: 'g.v2' }, WRONG_PLACE),
    e5.cloze('Han spurte ___ jeg ville bli med.', [['om']], { why: 'Indirekte Ja/Nein-Frage mit „om“ (= ob).', cat: 'subordinate_clause', skill: 'g.indirect' }, ['om', 'hvis', 'at']),
    e5.order('Hun sa at hun ikke hadde tid', { also: ['At hun ikke hadde tid, sa hun'], translation: 'Sie sagte, sie habe keine Zeit.', why: 'Nebensatz: „ikke“ vor dem finiten Verb „hadde“.', cat: 'subordinate_clause', skill: 'g.indirect', diff: 3 }),
    e5.pairs(
      [
        ['først', 'zuerst'],
        ['deretter', 'danach'],
        ['dessuten', 'außerdem'],
        ['derfor', 'deshalb'],
        ['likevel', 'trotzdem'],
      ],
      { why: 'Konnektoren machen aus Einzelsätzen einen zusammenhängenden Text.' },
    ),
    e5.toNo('Meiner Meinung nach ist das eine gute Idee.', ['Etter min mening er det en god idé.', 'Etter min mening er det en god ide.', 'Etter min mening er dette en god idé.', 'Etter min mening er dette en god ide.'], { why: '„Etter min mening“ steht auf Position 1 → „er“ auf Position 2.', cat: 'word_order_v2' }),
    e5.mc('Lies den Text. Was ist laut Text ein Nachteil des Homeoffice?', ['Man muss pendeln.', 'Man vermisst die Kollegen.', 'Man arbeitet weniger konzentriert.', 'Es ist teurer.'], 1, { why: '„På den andre siden savner mange kollegene sine.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e5.mc('Lies den Text. Welche Meinung hat der Autor?', ['Nur Büro ist gut.', 'Nur Homeoffice ist gut.', 'Eine Mischung ist am besten.', 'Er hat keine Meinung.'], 2, { why: '„… en blanding av kontor og hjemmekontor den beste løsningen.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e5.mc('Lies den Text „Hjemmekontor – ja eller nei?“. Wie oft geht der Autor heute ins Büro?', ['nie', 'zwei Tage pro Woche', 'fünf Tage pro Woche', 'einmal im Monat'], 1, { why: '„Deretter begynte jeg å dra på kontoret to dager i uka.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e5.pairs([['å pendle', 'pendeln'], ['å spare', 'sparen'], ['ensom', 'einsam'], ['å savne', 'vermissen'], ['løsning', 'Lösung']], { why: 'Wörter zum Argumentieren über Arbeit und Alltag.' }),
    e5.findError('Hun sa at hun hadde ikke tid', 5, 'ikke vor „hadde“ (… at hun ikke hadde tid)', { fixed: 'Hun sa at hun ikke hadde tid', alsoAt: [4], why: 'Im Nebensatz steht „ikke“ vor dem finiten Verb.', cat: 'subordinate_clause', skill: 'g.indirect' }, WRONG_PLACE),
    e5.toNo('Trotzdem arbeite ich gern im Büro.', ['Likevel jobber jeg gjerne på kontoret.', 'Likevel arbeider jeg gjerne på kontoret.', 'Likevel liker jeg å jobbe på kontoret.'], { why: '„Likevel“ auf Position 1 → Verb auf Position 2.', cat: 'word_order_v2', skill: 'g.v2', diff: 3 }),
  ],
  summary: 'Du kannst jetzt zusammenhängend erzählen, eine Meinung begründen und wiedergeben, was andere gesagt haben – das Kernstück von B1.',
};

export const vocabB1: VocabItem[] = [...vocabB1_01, ...vocabB1_02, ...vocabB1_03, ...vocabB1_04, ...vocabB1_05];
export const lessonsB1 = [lessonB1_01, lessonB1_02, lessonB1_03, lessonB1_04, lessonB1_05];
