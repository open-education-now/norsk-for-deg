/**
 * B2 lessons: application & CV, job interview, meetings & e-mails,
 * presenting & discussing (hypothetical sentences).
 * Created editorially; a review by a Norwegian teacher is recommended.
 */
import { exercises, vocab } from './builders.ts';
import type { VocabItem } from './schema.ts';

// ───────────────────────── b2-01 Application ─────────────────────────
const v1 = vocab('b2-01', 'B2', 'Bewerbung');
export const vocabB2_01: VocabItem[] = [
  v1('stilling', 'subst', 'm', 'Stelle, Position', { forms: ['en stilling', 'stillingen', 'stillinger', 'stillingene'] }),
  v1('stillingsannonse', 'subst', 'm', 'Stellenanzeige', { forms: ['en stillingsannonse', 'stillingsannonsen', 'stillingsannonser', 'stillingsannonsene'] }),
  v1('å søke på', 'verb', null, 'sich bewerben auf', { forms: ['å søke på', 'søker på', 'søkte på', 'har søkt på'] }),
  v1('søknadsfrist', 'subst', 'm', 'Bewerbungsfrist', { forms: ['en søknadsfrist', 'søknadsfristen'] }),
  v1('CV', 'subst', 'm', 'Lebenslauf', { forms: ['en CV', 'CV-en', 'CV-er', 'CV-ene'], id: 'v.cv.subst' }),
  v1('erfaring', 'subst', 'm', 'Erfahrung', { forms: ['en erfaring', 'erfaringen', 'erfaringer', 'erfaringene'] }),
  v1('utdanning', 'subst', 'm', 'Ausbildung, Bildung', { forms: ['en utdanning', 'utdanningen', 'utdanninger', 'utdanningene'] }),
  v1('kvalifikasjon', 'subst', 'm', 'Qualifikation', { forms: ['en kvalifikasjon', 'kvalifikasjonen', 'kvalifikasjoner', 'kvalifikasjonene'] }),
  v1('attest', 'subst', 'm', 'Arbeitszeugnis', { forms: ['en attest', 'attesten', 'attester', 'attestene'] }),
  v1('referanse', 'subst', 'm', 'Referenz(person)', { forms: ['en referanse', 'referansen', 'referanser', 'referansene'] }),
  v1('å vise til', 'verb', null, 'sich beziehen auf', { forms: ['å vise til', 'viser til', 'viste til', 'har vist til'], ex: [['Jeg viser til stillingsannonsen på finn.no.', 'Ich beziehe mich auf die Stellenanzeige auf finn.no.']] }),
  v1('motivert', 'adj', null, 'motiviert', { forms: ['motivert', 'motivert', 'motiverte'] }),
  v1('fagbrev', 'subst', 'n', 'Gesellenbrief, Facharbeiterbrief', { forms: ['et fagbrev', 'fagbrevet', 'fagbrev', 'fagbrevene'] }),
  v1('arbeidsoppgave', 'subst', 'm', 'Arbeitsaufgabe', { forms: ['en arbeidsoppgave', 'arbeidsoppgaven', 'arbeidsoppgaver', 'arbeidsoppgavene'] }),
  v1('egenskap', 'subst', 'm', 'Eigenschaft', { forms: ['en egenskap', 'egenskapen', 'egenskaper', 'egenskapene'], ex: [['personlige egenskaper', 'persönliche Eigenschaften']] }),
  v1('førerkort', 'subst', 'n', 'Führerschein', { forms: ['et førerkort', 'førerkortet', 'førerkort', 'førerkortene'] }),
  v1('krav', 'subst', 'n', 'Anforderung, Voraussetzung', { forms: ['et krav', 'kravet', 'krav', 'kravene'] }),
  v1('å tilby', 'verb', null, 'anbieten', { forms: ['å tilby', 'tilbyr', 'tilbød', 'har tilbudt'] }),
  v1('fast stilling', 'phrase', null, 'Festanstellung'),
  v1('tilsvarende', 'adj', null, 'entsprechend, vergleichbar', { note: 'Unveränderlich: „eller tilsvarende“ = oder Vergleichbares.' }),
  v1('utviklingsmulighet', 'subst', 'm', 'Entwicklungsmöglichkeit', { forms: ['en utviklingsmulighet', 'utviklingsmuligheten', 'utviklingsmuligheter', 'utviklingsmulighetene'] }),
  v1('søknadsbrev', 'subst', 'n', 'Anschreiben (Bewerbung)', { forms: ['et søknadsbrev', 'søknadsbrevet', 'søknadsbrev', 'søknadsbrevene'] }),
  v1('arbeidsmiljø', 'subst', 'n', 'Arbeitsumfeld, Betriebsklima', { forms: ['et arbeidsmiljø', 'arbeidsmiljøet', 'arbeidsmiljøer', 'arbeidsmiljøene'] }),
  v1('videreutdanning', 'subst', 'm', 'Weiterbildung', { forms: ['en videreutdanning', 'videreutdanningen'] }),
  v1('vaktordning', 'subst', 'm', 'Bereitschaftsdienst', { forms: ['en vaktordning', 'vaktordningen', 'vaktordninger', 'vaktordningene'] }),
];

const e1 = exercises({ prefix: 'b2-01', level: 'B2', skillId: 'b2.application', objective: 'Stellenanzeigen verstehen und eine Bewerbung strukturieren', lessonId: 'b2-01' });

export const lessonB2_01 = {
  id: 'b2-01',
  level: 'B2',
  order: 28,
  title: 'Jobbsøknad og CV',
  subtitle: 'Stellenanzeige, Anschreiben, Lebenslauf',
  topic: 'Bewerbung',
  skillIds: ['b2.application', 'g.perfect'],
  objectives: ['Die Anforderungen einer Stellenanzeige herauslesen', 'Ein Anschreiben (søknadsbrev) aufbauen', 'Erfahrung und Ausbildung präzise darstellen'],
  prerequisiteIds: ['b1-05'],
  estimatedMinutes: 35,
  intro: [
    { heading: 'Stellenanzeige lesen', body: 'Typischer Aufbau: „Arbeidsoppgaver“ (Aufgaben), „Kvalifikasjoner“ (Anforderungen), „Personlige egenskaper“ (persönliche Eigenschaften), „Vi tilbyr“ (wir bieten), „Søknadsfrist“. „Det er en fordel med …“ = von Vorteil ist …' },
    { heading: 'Anschreiben', body: '**Kurz (max. eine Seite), persönlich und konkret.** Einstieg: „Jeg viser til stillingsannonsen …“ oder direkter: „Jeg søker på stillingen som … fordi …“. Schluss: „Jeg ser frem til å høre fra dere.“ – „Med vennlig hilsen“.' },
    { heading: 'Perfekt vs. Präteritum im CV', body: 'Andauernde Erfahrung: „Jeg har jobbet som elektriker i ti år.“ Abgeschlossene Station mit Zeitangabe: „I 2017 tok jeg fagbrev som elektriker.“' },
    { heading: 'Ton', body: 'Norwegische Bewerbungen sind sachlich und bescheiden-selbstbewusst. Übertreibungen wirken schnell unglaubwürdig; **konkrete Beispiele überzeugen mehr als Adjektive**.' },
  ],
  examples: [
    { no: 'Jeg viser til stillingsannonsen på finn.no.', de: 'Ich beziehe mich auf die Stellenanzeige auf finn.no.' },
    { no: 'Jeg har ti års erfaring fra telekombransjen.', de: 'Ich habe zehn Jahre Erfahrung in der Telekommunikationsbranche.' },
    { no: 'I 2017 tok jeg fagbrev som elektriker.', de: '2017 habe ich meinen Facharbeiterbrief als Elektriker gemacht.' },
    { no: 'Jeg er vant til å jobbe selvstendig og i team.', de: 'Ich bin es gewohnt, selbstständig und im Team zu arbeiten.' },
    { no: 'Jeg ser frem til å høre fra dere.', de: 'Ich freue mich darauf, von Ihnen zu hören.' },
  ],
  reading: {
    title: 'Stillingsannonse: Servicetekniker (fiktiv)',
    text: 'Vi søker en servicetekniker til vår avdeling i Stavanger. Arbeidsoppgaver: installasjon og feilsøking hos kunder. Kvalifikasjoner: fagbrev som elektriker eller tilsvarende, førerkort klasse B. Det er en fordel med erfaring fra fiberinstallasjon. Gode norskkunnskaper er et krav. Vi tilbyr fast stilling og gode utviklingsmuligheter. Søknadsfrist: 20. januar.\n\nOm oss: Fjordnett AS er en regional leverandør av internett og TV med rundt 120 ansatte. Vi bygger ut fibernett i hele Rogaland og har kunder både i byene og på bygda. Vi har et uformelt og inkluderende arbeidsmiljø der kollegene hjelper hverandre.\n\nOm stillingen: Som servicetekniker vil du jobbe både selvstendig og i team. En vanlig arbeidsdag starter klokka sju på lageret, der du henter utstyr og får dagens oppdrag. Deretter kjører du ut til kunder, installerer utstyr, finner feil og forklarer kundene hvordan alt fungerer. Noen ganger må du jobbe i høyden eller under krevende værforhold. Du vil også delta i en vaktordning, omtrent én uke hver åttende uke. Arbeidstiden er i hovedsak dagtid, mandag til fredag, men ved større feil kan det bli aktuelt med overtid, som kompenseres etter tariff. Stillingen krever at du kan løfte og bære utstyr, og at du har godt fargesyn, ettersom fiberkabler er fargekodet.\n\nPersonlige egenskaper: Vi ser etter deg som er nøyaktig, serviceinnstilt og flink til å kommunisere. Du liker å løse problemer og tar ansvar for egne oppgaver. Det er viktig at du kan forklare teknikk på en enkel måte, ettersom mange kunder ikke er vant til teknisk språk.\n\nVi tilbyr også: lønn etter avtale, gode pensjons- og forsikringsordninger, mobiltelefon og arbeidsklær, samt et grundig opplæringsprogram de første seks ukene. Du får en fast fadder som følger deg opp i prøvetiden. Vi legger til rette for videreutdanning, for eksempel kurs i fiberskjøting.\n\nSpørsmål om stillingen kan rettes til avdelingsleder Kjersti Nilsen. Søknad med CV og attester sendes via vår nettside. Vi behandler søknadene fortløpende, så send gjerne søknaden din før fristen.',
    translation: 'Wir suchen einen Servicetechniker für unsere Abteilung in Stavanger. Aufgaben: Installation und Fehlersuche bei Kunden. Anforderungen: Facharbeiterbrief als Elektriker oder Vergleichbares, Führerschein Klasse B. Von Vorteil ist Erfahrung mit Glasfaserinstallation. Gute Norwegischkenntnisse sind Voraussetzung. Wir bieten eine Festanstellung und gute Entwicklungsmöglichkeiten. Bewerbungsfrist: 20. Januar.\n\nÜber uns: Fjordnett AS ist ein regionaler Anbieter von Internet und Fernsehen mit rund 120 Beschäftigten. Wir bauen in ganz Rogaland das Glasfasernetz aus und haben Kunden sowohl in den Städten als auch auf dem Land. Wir haben ein lockeres und offenes Arbeitsumfeld, in dem sich die Kollegen gegenseitig helfen.\n\nÜber die Stelle: Als Servicetechniker arbeitest du sowohl selbstständig als auch im Team. Ein normaler Arbeitstag beginnt um sieben im Lager, wo du Material abholst und die Aufträge des Tages bekommst. Danach fährst du zu Kunden, installierst Geräte, suchst Fehler und erklärst den Kunden, wie alles funktioniert. Manchmal musst du in der Höhe oder bei schwierigem Wetter arbeiten. Du nimmst außerdem an einem Bereitschaftsdienst teil, etwa eine Woche alle acht Wochen. Die Arbeitszeit liegt hauptsächlich tagsüber, montags bis freitags, bei größeren Störungen können aber Überstunden anfallen, die nach Tarif vergütet werden. Die Stelle setzt voraus, dass du Material heben und tragen kannst und gutes Farbsehen hast, da Glasfaserkabel farbcodiert sind.\n\nPersönliche Eigenschaften: Wir suchen jemanden, der sorgfältig, serviceorientiert und kommunikationsstark ist. Du löst gern Probleme und übernimmst Verantwortung für deine Aufgaben. Wichtig ist, dass du Technik einfach erklären kannst, da viele Kunden keine Fachsprache gewohnt sind.\n\nWir bieten außerdem: Gehalt nach Vereinbarung, gute Renten- und Versicherungsleistungen, Mobiltelefon und Arbeitskleidung sowie ein gründliches Einarbeitungsprogramm in den ersten sechs Wochen. Du bekommst einen festen Paten, der dich in der Probezeit begleitet. Wir fördern Weiterbildung, zum Beispiel Kurse im Glasfaserspleißen.\n\nFragen zur Stelle richtest du an die Abteilungsleiterin Kjersti Nilsen. Bewerbungen mit Lebenslauf und Zeugnissen werden über unsere Website geschickt. Wir bearbeiten die Bewerbungen fortlaufend, schick deine Bewerbung also gern vor Fristende.',
  },
  vocabularyIds: vocabB2_01.map((v) => v.id),
  grammarTopicIds: ['g-perfektum', 'g-preteritum'],
  exercises: [
    e1.pairs(
      [
        ['stilling', 'Stelle'],
        ['erfaring', 'Erfahrung'],
        ['utdanning', 'Ausbildung'],
        ['attest', 'Arbeitszeugnis'],
        ['søknadsfrist', 'Bewerbungsfrist'],
      ],
      { why: 'Kernwortschatz jeder Bewerbung.' },
    ),
    e1.cloze('Jeg ___ som tekniker i åtte år, og jeg jobber fortsatt der.', [['har jobbet', 'har jobba']], { why: 'Andauernd bis heute → Perfekt.', cat: 'verb_past', skill: 'g.perfect' }, ['jobbet', 'har jobbet', 'jobber']),
    e1.cloze('I 2017 ___ jeg fagbrev.', [['tok']], { why: 'Abgeschlossen mit Zeitangabe → Präteritum; ta → tok.', cat: 'verb_past', skill: 'g.preterite' }, ['tar', 'tok', 'har tatt']),
    e1.toNo('Ich bewerbe mich auf die Stelle als Servicetechniker.', ['Jeg søker på stillingen som servicetekniker.', 'Jeg søker stillingen som servicetekniker.'], { why: '„sich bewerben auf“ = „søke på“; „als“ = „som“.', cat: 'preposition' }),
    e1.toNo('Ich freue mich darauf, von Ihnen zu hören.', ['Jeg ser frem til å høre fra dere.', 'Jeg ser fram til å høre fra dere.', 'Jeg gleder meg til å høre fra dere.'], { why: 'Feste Schlussformel: „Jeg ser frem til å høre fra dere.“ – „Ihnen“ wird mit „dere“ wiedergegeben.' }),
    e1.mc('Was bedeutet „Det er en fordel med erfaring fra fiberinstallasjon“?', ['Glasfasererfahrung ist Pflicht.', 'Glasfasererfahrung ist von Vorteil.', 'Glasfasererfahrung ist unerwünscht.', 'Man bekommt eine Glasfaserschulung.'], 1, { why: '„Det er en fordel med …“ = … ist von Vorteil (kein Muss).' }),
    e1.mc('Lies die Anzeige. Was ist eine zwingende Voraussetzung?', ['Erfahrung mit Glasfaser', 'Gute Norwegischkenntnisse', 'Ein Studium', 'Wohnsitz in Stavanger'], 1, { why: '„Gode norskkunnskaper er et krav.“ – „krav“ = Anforderung/Pflicht.', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e1.mc('Lies die Anzeige. Was bietet der Arbeitgeber?', ['Homeoffice', 'Eine Festanstellung und Entwicklungsmöglichkeiten', 'Ein Firmenauto', 'Einen Umzugszuschuss'], 1, { why: '„Vi tilbyr fast stilling og gode utviklingsmuligheter.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e1.mc('Lies die Anzeige „Servicetekniker“. Wie lange dauert das Einarbeitungsprogramm?', ['zwei Wochen', 'sechs Wochen', 'ein halbes Jahr', 'ein Jahr'], 1, { why: '„… et grundig opplæringsprogram de første seks ukene.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e1.pairs([['arbeidsoppgave', 'Arbeitsaufgabe'], ['førerkort', 'Führerschein'], ['krav', 'Anforderung'], ['arbeidsmiljø', 'Arbeitsumfeld'], ['videreutdanning', 'Weiterbildung']], { why: 'Wörter aus Stellenanzeigen.' }),
    e1.toNo('Gute Norwegischkenntnisse sind eine Voraussetzung.', ['Gode norskkunnskaper er et krav.', 'Gode norskkunnskaper er en forutsetning.'], { why: 'Voraussetzung (Pflicht) = „et krav“.' }),
    e1.mc('Was bedeutet „fagbrev som elektriker eller tilsvarende“?', ['… oder Vergleichbares', '… oder besser', '… oder später', '… oder ohne Abschluss'], 0, { why: '„tilsvarende“ = entsprechend, vergleichbar.' }),
  ],
  summary: 'Du kannst jetzt Stellenanzeigen gezielt lesen und eine norwegische Bewerbung sinnvoll aufbauen. Im Schreibtraining kannst du dein eigenes Anschreiben prüfen lassen.',
};

// ───────────────────────── b2-02 Job interview ─────────────────────────
const v2 = vocab('b2-02', 'B2', 'Vorstellungsgespräch');
export const vocabB2_02: VocabItem[] = [
  v2('jobbintervju', 'subst', 'n', 'Vorstellungsgespräch', { forms: ['et jobbintervju', 'jobbintervjuet', 'jobbintervjuer', 'jobbintervjuene'] }),
  v2('styrke', 'subst', 'm', 'Stärke', { forms: ['en styrke', 'styrken', 'styrker', 'styrkene'] }),
  v2('svakhet', 'subst', 'm', 'Schwäche', { forms: ['en svakhet', 'svakheten', 'svakheter', 'svakhetene'] }),
  v2('utfordring', 'subst', 'm', 'Herausforderung', { forms: ['en utfordring', 'utfordringen', 'utfordringer', 'utfordringene'] }),
  v2('å løse', 'verb', null, 'lösen', { forms: ['å løse', 'løser', 'løste', 'har løst'] }),
  v2('lønn', 'subst', 'm', 'Lohn, Gehalt', { forms: ['en lønn', 'lønnen / lønna'] }),
  v2('lønnsforventning', 'subst', 'm', 'Gehaltsvorstellung', { forms: ['en lønnsforventning', 'lønnsforventningen', 'lønnsforventninger', 'lønnsforventningene'] }),
  v2('arbeidsgiver', 'subst', 'm', 'Arbeitgeber(in)', { forms: ['en arbeidsgiver', 'arbeidsgiveren', 'arbeidsgivere', 'arbeidsgiverne'] }),
  v2('selvstendig', 'adj', null, 'selbstständig', { forms: ['selvstendig', 'selvstendig', 'selvstendige'] }),
  v2('nøyaktig', 'adj', null, 'genau, sorgfältig', { forms: ['nøyaktig', 'nøyaktig', 'nøyaktige'] }),
  v2('prøvetid', 'subst', 'm', 'Probezeit', { forms: ['en prøvetid', 'prøvetiden'] }),
  v2('å trives', 'verb', null, 'sich wohlfühlen', { forms: ['å trives', 'trives', 'trivdes', 'har trivdes'], note: 'Nur in der s-Form gebräuchlich.' }),
  v2('grundig', 'adj', null, 'gründlich', { forms: ['grundig', 'grundig', 'grundige'] }),
  v2('overgang', 'subst', 'm', 'Übergang, Umstellung', { forms: ['en overgang', 'overgangen', 'overganger', 'overgangene'] }),
  v2('å stå fast', 'phrase', null, 'nicht weiterkommen, feststecken'),
  v2('nåværende', 'adj', null, 'derzeitig, jetzig', { note: 'Unveränderlich.' }),
  v2('avhengig av', 'phrase', null, 'abhängig von'),
  v2('gjennomsnitt', 'subst', 'n', 'Durchschnitt', { forms: ['et gjennomsnitt', 'gjennomsnittet', 'gjennomsnitt', 'gjennomsnittene'] }),
  v2('å forvente', 'verb', null, 'erwarten', { forms: ['å forvente', 'forventer', 'forventet', 'har forventet'] }),
  v2('samtale', 'subst', 'm', 'Gespräch', { forms: ['en samtale', 'samtalen', 'samtaler', 'samtalene'] }),
  v2('tilbakemelding', 'subst', 'm', 'Rückmeldung, Feedback', { forms: ['en tilbakemelding', 'tilbakemeldingen', 'tilbakemeldinger', 'tilbakemeldingene'] }),
  v2('å presentere', 'verb', null, 'vorstellen, präsentieren', { forms: ['å presentere', 'presenterer', 'presenterte', 'har presentert'] }),
  v2('relevant', 'adj', null, 'relevant', { forms: ['relevant', 'relevant', 'relevante'] }),
  v2('å forberede seg', 'verb', null, 'sich vorbereiten', { forms: ['å forberede seg', 'forbereder seg', 'forberedte seg', 'har forberedt seg'] }),
];

const e2 = exercises({ prefix: 'b2-02', level: 'B2', skillId: 'b2.interview', objective: 'Im Vorstellungsgespräch überzeugend über sich sprechen', lessonId: 'b2-02' });

export const lessonB2_02 = {
  id: 'b2-02',
  level: 'B2',
  order: 29,
  title: 'Jobbintervjuet',
  subtitle: 'Stärken, Beispiele, Rückfragen',
  topic: 'Vorstellungsgespräch',
  skillIds: ['b2.interview', 'g.subordinate'],
  objectives: ['Typische Interviewfragen verstehen und beantworten', 'Stärken mit konkreten Beispielen belegen', 'Eigene Fragen stellen (Arbeitszeit, Probezeit, Einarbeitung)'],
  prerequisiteIds: ['b2-01'],
  estimatedMinutes: 35,
  intro: [
    { heading: 'Typische Fragen', body: '„Fortell litt om deg selv.“ – „Hvorfor søker du denne stillingen?“ – „Hva er dine styrker og svakheter?“ – „Fortell om en utfordring du har løst.“ – „Hvor ser du deg selv om fem år?“' },
    { heading: 'Mit Beispielen antworten', body: '**Situation – Aufgabe – Handlung – Ergebnis**: „Da vi hadde mange feil i nettet, fikk jeg ansvar for feilsøkingen. Jeg laget en sjekkliste, og etter to uker hadde vi halvert antallet feil.“' },
    { heading: 'Eigene Fragen', body: '„Hvordan ser en vanlig arbeidsdag ut?“ – „Hvordan er opplæringen organisert?“ – „Er det prøvetid?“ – „Når kan jeg forvente svar?“ **Eigene Fragen zeigen Interesse.**' },
    { heading: 'Nebensätze für Begründungen', body: '„Jeg søker fordi jeg ønsker mer ansvar.“ – „Selv om jeg ikke har jobbet i Norge før, …“ (Obwohl …). Denk dran: „ikke“ vor dem Verb im Nebensatz.' },
  ],
  examples: [
    { no: 'Jeg søker denne stillingen fordi jeg ønsker nye utfordringer.', de: 'Ich bewerbe mich auf diese Stelle, weil ich neue Herausforderungen suche.' },
    { no: 'En av mine styrker er at jeg er nøyaktig.', de: 'Eine meiner Stärken ist, dass ich sorgfältig bin.' },
    { no: 'Selv om jeg ikke har jobbet i Norge før, har jeg mye relevant erfaring.', de: 'Obwohl ich noch nicht in Norwegen gearbeitet habe, habe ich viel relevante Erfahrung.' },
    { no: 'Hvordan er opplæringen organisert?', de: 'Wie ist die Einarbeitung organisiert?' },
    { no: 'Hva er lønnsforventningene dine?', de: 'Was sind deine Gehaltsvorstellungen?' },
  ],
  reading: {
    title: 'Fra et intervju',
    text: 'Hilde Nygaard er avdelingsleder. Hun intervjuer Lars, som søker jobb som tekniker.\n\nHilde: Fortell om en utfordring du har løst.\nLars: I min forrige jobb hadde kundene ofte problemer med internettforbindelsen. Jeg analyserte feilene og så at mange skyldtes feil kobling i huset. Derfor laget jeg en enkel guide for kundene. Etter tre måneder fikk vi tretti prosent færre klager.\nHilde: Det høres bra ut. Hvordan samarbeider du med andre?\nLars: Jeg liker å dele kunnskap, og jeg har lært opp mange nye kolleger.\nHilde: Hvorfor søker du akkurat denne stillingen?\nLars: Jeg har jobbet med feilsøking i mange år, og jeg trives best når jeg kan hjelpe kunder direkte. Hos dere får jeg i tillegg jobbe med fiber, som jeg synes er spennende. Dessuten ønsker familien min å bo på Vestlandet.\nHilde: Hva vil du si er din største svakhet?\nLars: Jeg kan være litt for grundig. Tidligere brukte jeg noen ganger for mye tid på små detaljer. Nå setter jeg meg tydelige frister, og jeg spør kollegene om hjelp når jeg står fast.\nHilde: Du har ikke jobbet i Norge før. Hvordan tror du det blir?\nLars: Det blir sikkert en overgang, men jeg har tatt norskkurs i to år, og jeg har snakket mye med norske kunder på telefon i min nåværende jobb. Jeg er vant til å lære nye systemer raskt. Og når jeg ikke forstår noe, spør jeg heller én gang for mye enn én gang for lite.\nHilde: Har du noen spørsmål til oss?\nLars: Ja, hvordan er opplæringen organisert de første ukene?\nHilde: Du får en fadder og følger en erfaren kollega i seks uker.\nLars: Og er det prøvetid?\nHilde: Ja, seks måneder, slik det er vanlig i Norge. Hva er lønnsforventningene dine?\nLars: Jeg har sjekket lønnsstatistikken for teknikere i regionen, og jeg tenker meg en lønn på samme nivå, avhengig av ansvar og vaktordning.\nHilde: Takk, det var et godt svar. Vi gir deg beskjed innen to uker.\nLars: Tusen takk for samtalen, jeg ser fram til å høre fra dere.',
    translation: 'Hilde Nygaard ist Abteilungsleiterin. Sie führt ein Gespräch mit Lars, der sich als Techniker bewirbt.\n\nHilde: Erzähl von einer Herausforderung, die du gelöst hast.\nLars: In meinem letzten Job hatten die Kunden oft Probleme mit der Internetverbindung. Ich habe die Fehler analysiert und gesehen, dass viele an falschen Anschlüssen im Haus lagen. Deshalb habe ich eine einfache Anleitung für die Kunden erstellt. Nach drei Monaten hatten wir dreißig Prozent weniger Beschwerden.\nHilde: Das klingt gut. Wie arbeitest du mit anderen zusammen?\nLars: Ich teile gern Wissen und habe viele neue Kollegen eingearbeitet.\nHilde: Warum bewirbst du dich genau auf diese Stelle?\nLars: Ich arbeite seit vielen Jahren in der Fehlersuche und fühle mich am wohlsten, wenn ich Kunden direkt helfen kann. Bei euch kann ich außerdem mit Glasfaser arbeiten, was ich spannend finde. Außerdem möchte meine Familie an der Westküste wohnen.\nHilde: Was würdest du als deine größte Schwäche bezeichnen?\nLars: Ich kann etwas zu gründlich sein. Früher habe ich manchmal zu viel Zeit mit kleinen Details verbracht. Jetzt setze ich mir klare Fristen und bitte die Kollegen um Hilfe, wenn ich nicht weiterkomme.\nHilde: Du hast noch nicht in Norwegen gearbeitet. Wie wird das deiner Meinung nach?\nLars: Das wird sicher eine Umstellung, aber ich habe zwei Jahre lang einen Norwegischkurs gemacht und in meinem jetzigen Job viel mit norwegischen Kunden telefoniert. Ich bin es gewohnt, neue Systeme schnell zu lernen. Und wenn ich etwas nicht verstehe, frage ich lieber einmal zu viel als einmal zu wenig.\nHilde: Hast du Fragen an uns?\nLars: Ja, wie ist die Einarbeitung in den ersten Wochen organisiert?\nHilde: Du bekommst einen Paten und begleitest sechs Wochen lang einen erfahrenen Kollegen.\nLars: Und gibt es eine Probezeit?\nHilde: Ja, sechs Monate, wie in Norwegen üblich. Was sind deine Gehaltsvorstellungen?\nLars: Ich habe mir die Lohnstatistik für Techniker in der Region angesehen und denke an ein Gehalt auf demselben Niveau, abhängig von Verantwortung und Bereitschaftsdienst.\nHilde: Danke, das war eine gute Antwort. Wir melden uns innerhalb von zwei Wochen.\nLars: Vielen Dank für das Gespräch, ich freue mich darauf, von euch zu hören.',
  },
  vocabularyIds: vocabB2_02.map((v) => v.id),
  grammarTopicIds: ['g-leddsetning'],
  exercises: [
    e2.mc('Was bedeutet „Fortell litt om deg selv“?', ['Erzähl ein bisschen von dir.', 'Erzähl von deiner Familie.', 'Was sind deine Schwächen?', 'Warum willst du wechseln?'], 0, { why: 'Klassische Einstiegsfrage in jedem Interview.' }),
    e2.order('Jeg søker fordi jeg ønsker mer ansvar', { also: ['Fordi jeg ønsker mer ansvar, søker jeg'], translation: 'Ich bewerbe mich, weil ich mehr Verantwortung möchte.', why: 'Nebensatz mit „fordi“: Subjekt – Verb – Rest.', cat: 'subordinate_clause', skill: 'g.subordinate' }),
    e2.order('Selv om jeg ikke har jobbet i Norge, har jeg mye erfaring', { also: ['Jeg har mye erfaring selv om jeg ikke har jobbet i Norge'], translation: 'Obwohl ich nicht in Norwegen gearbeitet habe, habe ich viel Erfahrung.', why: 'Nebensatz vorn mit „ikke“ vor dem Verb; danach V2: „har jeg“.', cat: 'subordinate_clause', skill: 'g.subordinate', diff: 3 }),
    e2.toNo('Eine meiner Stärken ist, dass ich sorgfältig bin.', ['En av mine styrker er at jeg er nøyaktig.', 'En av styrkene mine er at jeg er nøyaktig.'], { why: '„eine meiner“ = „en av mine“ / „en av … mine“; „dass“ = „at“.', cat: 'subordinate_clause' }),
    e2.toNo('Wie ist die Einarbeitung organisiert?', ['Hvordan er opplæringen organisert?'], { why: 'Einarbeitung = opplæring (bestimmt: opplæringen).', cat: 'question' }),
    e2.pairs(
      [
        ['styrke', 'Stärke'],
        ['svakhet', 'Schwäche'],
        ['utfordring', 'Herausforderung'],
        ['prøvetid', 'Probezeit'],
        ['lønn', 'Gehalt'],
      ],
      { why: 'Wörter, die im Interview garantiert fallen.' },
    ),
    e2.mc('Lies das Interview. Was hat der Bewerber gegen die Kundenprobleme getan?', ['Er hat neue Kabel verlegt.', 'Er hat eine einfache Anleitung für Kunden erstellt.', 'Er hat die Kunden besucht.', 'Er hat die Abteilung gewechselt.'], 1, { why: '„Derfor laget jeg en enkel guide for kundene.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e2.mc('Lies das Interview. Welches Ergebnis nennt er?', ['30 % mehr Kunden', '30 % weniger Beschwerden', 'Drei neue Kollegen', 'Eine Beförderung'], 1, { why: '„… fikk vi tretti prosent færre klager.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e2.mc('Lies das Interview „Fra et intervju“. Wie lange dauert die Probezeit?', ['drei Monate', 'sechs Monate', 'ein Jahr', 'Es gibt keine Probezeit.'], 1, { why: '„Ja, seks måneder, slik det er vanlig i Norge.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e2.pairs([['å trives', 'sich wohlfühlen'], ['grundig', 'gründlich'], ['overgang', 'Umstellung'], ['tilbakemelding', 'Rückmeldung'], ['nåværende', 'derzeitig']], { why: 'Wörter für das Vorstellungsgespräch.' }),
    e2.toNo('Ich fühle mich in meinem Job wohl.', ['Jeg trives i jobben min.', 'Jeg trives i jobben.', 'Jeg trives på jobben.', 'Jeg trives godt i jobben min.'], { why: 'sich wohlfühlen = „å trives“ (immer mit -s).' }),
    e2.cloze('Lønnen er avhengig ___ ansvar og erfaring.', [['av']], { why: '„avhengig av“ = abhängig von.', cat: 'preposition', skill: 'g.prepositions' }, ['av', 'på', 'for']),
  ],
  summary: 'Du kannst jetzt im Vorstellungsgespräch strukturiert antworten, Stärken belegen und eigene Fragen stellen. Übe das Gespräch als Rollenspiel im KI-Tutor.',
};

// ───────────────────────── b2-03 Meetings & e-mails ─────────────────────────
const v3 = vocab('b2-03', 'B2', 'Meetings & E-Mails');
export const vocabB2_03: VocabItem[] = [
  v3('dagsorden', 'subst', 'm', 'Tagesordnung', { forms: ['en dagsorden', 'dagsordenen'] }),
  v3('referat', 'subst', 'n', 'Protokoll', { forms: ['et referat', 'referatet', 'referater', 'referatene'] }),
  v3('sak', 'subst', 'm', 'Angelegenheit, Punkt, Sache', { forms: ['en sak', 'saken', 'saker', 'sakene'] }),
  v3('å foreslå', 'verb', null, 'vorschlagen', { forms: ['å foreslå', 'foreslår', 'foreslo', 'har foreslått'] }),
  v3('forslag', 'subst', 'n', 'Vorschlag', { forms: ['et forslag', 'forslaget', 'forslag', 'forslagene'] }),
  v3('å være enig', 'phrase', null, 'einverstanden sein, zustimmen'),
  v3('å være uenig', 'phrase', null, 'anderer Meinung sein'),
  v3('beslutning', 'subst', 'm', 'Entscheidung', { forms: ['en beslutning', 'beslutningen', 'beslutninger', 'beslutningene'] }),
  v3('vedlegg', 'subst', 'n', 'Anhang', { forms: ['et vedlegg', 'vedlegget', 'vedlegg', 'vedleggene'] }),
  v3('å følge opp', 'verb', null, 'nachverfolgen, sich kümmern um', { forms: ['å følge opp', 'følger opp', 'fulgte opp', 'har fulgt opp'] }),
  v3('frist', 'subst', 'm', 'Deadline, Frist', { forms: ['en frist', 'fristen', 'frister', 'fristene'], id: 'v.frist.subst.b2' }),
  v3('å avklare', 'verb', null, 'klären', { forms: ['å avklare', 'avklarer', 'avklarte', 'har avklart'] }),
  v3('leverandør', 'subst', 'm', 'Lieferant(in), Anbieter', { forms: ['en leverandør', 'leverandøren', 'leverandører', 'leverandørene'] }),
  v3('budsjett', 'subst', 'n', 'Budget', { forms: ['et budsjett', 'budsjettet', 'budsjetter', 'budsjettene'] }),
  v3('tilgang', 'subst', 'm', 'Zugang, Zugriff', { forms: ['en tilgang', 'tilgangen', 'tilganger', 'tilgangene'] }),
  v3('å forhandle', 'verb', null, 'verhandeln', { forms: ['å forhandle', 'forhandler', 'forhandlet', 'har forhandlet'] }),
  v3('tilbud', 'subst', 'n', 'Angebot', { forms: ['et tilbud', 'tilbudet', 'tilbud', 'tilbudene'] }),
  v3('møteinnkalling', 'subst', 'm', 'Einladung zur Besprechung', { forms: ['en møteinnkalling', 'møteinnkallingen', 'møteinnkallinger', 'møteinnkallingene'] }),
  v3('å gi beskjed', 'phrase', null, 'Bescheid geben'),
  v3('i mellomtiden', 'phrase', null, 'in der Zwischenzeit'),
  v3('permanent', 'adj', null, 'dauerhaft, permanent', { forms: ['permanent', 'permanent', 'permanente'] }),
  v3('kostnad', 'subst', 'm', 'Kosten(punkt)', { forms: ['en kostnad', 'kostnaden', 'kostnader', 'kostnadene'] }),
  v3('å sette opp', 'verb', null, 'ansetzen, einrichten (Termin, Liste)', { forms: ['å sette opp', 'setter opp', 'satte opp', 'har satt opp'] }),
  v3('oversikt', 'subst', 'm', 'Übersicht', { forms: ['en oversikt', 'oversikten', 'oversikter', 'oversiktene'] }),
];

const e3 = exercises({ prefix: 'b2-03', level: 'B2', skillId: 'b2.meetings', objective: 'In Besprechungen mitreden und berufliche E-Mails schreiben', lessonId: 'b2-03' });

export const lessonB2_03 = {
  id: 'b2-03',
  level: 'B2',
  order: 30,
  title: 'Møter og e-post',
  subtitle: 'Besprechungen leiten und berufliche E-Mails schreiben',
  topic: 'Meetings & E-Mails',
  skillIds: ['b2.meetings', 'g.modal'],
  objectives: ['Zustimmen, widersprechen und Vorschläge machen', 'Eine Besprechung strukturieren (Tagesordnung, Protokoll)', 'Berufliche E-Mails im passenden Ton verfassen'],
  prerequisiteIds: ['b2-02'],
  estimatedMinutes: 35,
  intro: [
    { heading: 'Im Meeting', body: 'Struktur: „Første sak på dagsordenen er …“ – „Kan vi gå videre til neste sak?“ – „Hvem følger opp dette?“ – „Hvem skriver referat?“' },
    { heading: 'Zustimmen und widersprechen', body: '„Jeg er helt enig.“ – „Det er et godt poeng.“ – Weich widersprechen (sehr norwegisch!): „Jeg ser det litt annerledes.“ – „Jeg er ikke helt sikker på det.“ – „Kan vi vurdere en annen løsning?“' },
    { heading: 'Vorschläge', body: '„Jeg foreslår at vi …“ (Nebensatz-Stellung!), „Hva om vi …?“, „Skal vi …?“, „Kanskje vi kunne …?“ – **Modalverben im Präteritum machen Vorschläge weicher.**' },
    { heading: 'E-Mails', body: 'Anrede meist „Hei Kari,“; formeller „Hei,“ oder „Til …“. Einstieg ohne Floskeln, klares Anliegen. Wendungen: „Takk for raskt svar.“ – „Vedlagt finner du …“ – „Gi beskjed hvis du har spørsmål.“ – Gruß: „Med vennlig hilsen“ oder kurz „Hilsen“.' },
  ],
  examples: [
    { no: 'Kan vi gå videre til neste sak?', de: 'Können wir zum nächsten Punkt übergehen?' },
    { no: 'Jeg ser det litt annerledes.', de: 'Ich sehe das etwas anders.' },
    { no: 'Jeg foreslår at vi flytter fristen til fredag.', de: 'Ich schlage vor, dass wir die Frist auf Freitag verschieben.' },
    { no: 'Vedlagt finner du referatet fra møtet.', de: 'Im Anhang findest du das Protokoll der Besprechung.' },
    { no: 'Gi beskjed hvis du har spørsmål.', de: 'Sag Bescheid, wenn du Fragen hast.' },
  ],
  reading: {
    title: 'E-post etter møtet',
    text: 'Hei alle sammen, takk for et godt møte i dag. Vedlagt finner dere referatet. Kort oppsummert: Vi ble enige om å teste den nye løsningen i to uker før vi tar en endelig beslutning. Magnus følger opp leverandøren, og Aisha avklarer budsjettet. Neste møte blir tirsdag 14. mars klokka ti. Gi beskjed hvis jeg har glemt noe. Vennlig hilsen Marit\n\n– Svar fra Magnus: Hei Marit, takk for referatet! Jeg har snakket med leverandøren i dag. De kan levere testversjonen allerede på mandag, men de trenger tilgang til serverne våre innen fredag. Kan IT-avdelingen ordne det? Ellers må vi utsette testperioden med en uke. Jeg har også bedt om en oversikt over hvilke andre kunder som bruker løsningen, slik at vi kan kontakte dem og høre om erfaringene deres. Hilsen Magnus\n\n– Svar fra Aisha: Hei begge to, jeg har gått gjennom budsjettet. Testperioden kan vi dekke innenfor årets budsjett, men hvis vi velger den nye løsningen permanent, blir kostnadene omtrent tjue prosent høyere enn i dag. Jeg ser derfor litt annerledes på saken enn vi gjorde i møtet. Før vi tar en endelig beslutning, foreslår jeg at vi også vurderer om vi kan forhandle om prisen. Kanskje vi kunne be leverandøren om et tilbud for tre år? Jeg setter gjerne opp et kort møte om dette på torsdag hvis det passer for dere. Vennlig hilsen Aisha\n\n– Svar fra Marit: Takk, begge to! Godt poeng, Aisha. Jeg setter saken på dagsordenen for neste møte og ber IT-avdelingen om å gi Magnus tilgang innen fredag. Torsdag passer dessverre ikke for meg, men vi kan ta det på tirsdag som planlagt. Magnus, kan du i mellomtiden sende meg navnene på referansekundene? Da kan jeg ringe et par av dem før tirsdag. Fint om alle leser gjennom referatet og gir beskjed innen onsdag hvis noe mangler eller er feil. Hilsen Marit',
    translation: 'Hallo zusammen, danke für die gute Besprechung heute. Im Anhang findet ihr das Protokoll. Kurz zusammengefasst: Wir haben uns geeinigt, die neue Lösung zwei Wochen zu testen, bevor wir endgültig entscheiden. Magnus kümmert sich um den Lieferanten, und Aisha klärt das Budget. Die nächste Besprechung ist am Dienstag, 14. März, um zehn Uhr. Sagt Bescheid, falls ich etwas vergessen habe. Viele Grüße, Marit\n\n– Antwort von Magnus: Hallo Marit, danke für das Protokoll! Ich habe heute mit dem Lieferanten gesprochen. Sie können die Testversion schon am Montag liefern, brauchen aber bis Freitag Zugang zu unseren Servern. Kann die IT-Abteilung das einrichten? Sonst müssen wir den Testzeitraum um eine Woche verschieben. Ich habe auch um eine Übersicht gebeten, welche anderen Kunden die Lösung nutzen, damit wir sie kontaktieren und nach ihren Erfahrungen fragen können. Gruß, Magnus\n\n– Antwort von Aisha: Hallo ihr beiden, ich habe das Budget durchgesehen. Den Testzeitraum können wir im Rahmen des diesjährigen Budgets abdecken, aber wenn wir die neue Lösung dauerhaft wählen, werden die Kosten etwa zwanzig Prozent höher sein als heute. Ich sehe die Sache deshalb etwas anders als in der Besprechung diskutiert. Bevor wir endgültig entscheiden, schlage ich vor, dass wir auch prüfen, ob wir über den Preis verhandeln können. Vielleicht könnten wir den Lieferanten um ein Angebot für drei Jahre bitten? Ich setze dazu gern am Donnerstag eine kurze Besprechung an, wenn es euch passt. Viele Grüße, Aisha\n\n– Antwort von Marit: Danke, ihr beiden! Guter Punkt, Aisha. Ich setze das Thema auf die Tagesordnung der nächsten Besprechung und bitte die IT-Abteilung, Magnus bis Freitag Zugang zu geben. Donnerstag passt mir leider nicht, aber wir können es wie geplant am Dienstag besprechen. Magnus, kannst du mir in der Zwischenzeit die Namen der Referenzkunden schicken? Dann kann ich vor Dienstag ein paar von ihnen anrufen. Es wäre schön, wenn alle das Protokoll durchlesen und bis Mittwoch Bescheid geben, falls etwas fehlt oder falsch ist. Gruß, Marit',
  },
  vocabularyIds: vocabB2_03.map((v) => v.id),
  grammarTopicIds: ['g-modalverb', 'g-leddsetning'],
  exercises: [
    e3.mc('Wie widersprichst du höflich?', ['Det er feil.', 'Nei, absolutt ikke.', 'Jeg ser det litt annerledes.', 'Du tar feil.'], 2, { why: 'In Norwegen widerspricht man meist weich: „Jeg ser det litt annerledes.“' }),
    e3.order('Jeg foreslår at vi tester løsningen først', { also: ['Jeg foreslår at vi først tester løsningen'], translation: 'Ich schlage vor, dass wir die Lösung zuerst testen.', why: 'Nach „at“ Nebensatzstellung: Subjekt – Verb – Rest.', cat: 'subordinate_clause', skill: 'g.subordinate' }),
    e3.toNo('Im Anhang findest du das Protokoll.', ['Vedlagt finner du referatet.', 'I vedlegget finner du referatet.', 'Referatet ligger vedlagt.'], { why: 'Feste Wendung: „Vedlagt finner du …“ – V2 nach „Vedlagt“.', cat: 'word_order_v2' }),
    e3.toNo('Sag Bescheid, wenn du Fragen hast.', ['Gi beskjed hvis du har spørsmål.', 'Si fra hvis du har spørsmål.', 'Gi beskjed om du har spørsmål.', 'Si ifra hvis du har spørsmål.'], { why: '„Bescheid sagen“ = „gi beskjed“ / „si fra“.' }),
    e3.cloze('Kan vi gå videre til neste ___?', [['sak']], { why: '„sak“ = Punkt auf der Tagesordnung.' }, ['sak', 'ansatt', 'referat']),
    e3.pairs(
      [
        ['dagsorden', 'Tagesordnung'],
        ['referat', 'Protokoll'],
        ['vedlegg', 'Anhang'],
        ['beslutning', 'Entscheidung'],
        ['forslag', 'Vorschlag'],
      ],
      { why: 'Wortschatz für Besprechungen und Büro-E-Mails.' },
    ),
    e3.mc('Lies die E-Mail. Worauf haben sie sich geeinigt?', ['Die Lösung sofort einzuführen', 'Die Lösung zwei Wochen zu testen', 'Den Lieferanten zu wechseln', 'Das Budget zu kürzen'], 1, { why: '„… å teste den nye løsningen i to uker før vi tar en endelig beslutning.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e3.mc('Lies die E-Mail. Wer kümmert sich um das Budget?', ['Marit', 'Magnus', 'Aisha', 'Der Lieferant'], 2, { why: '„… og Aisha avklarer budsjettet.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e3.mc('Lies die E-Mails „E-post etter møtet“. Was schlägt Aisha vor, bevor endgültig entschieden wird?', ['Die Lösung sofort zu kaufen', 'Über den Preis zu verhandeln', 'Den Test abzubrechen', 'Einen neuen Lieferanten zu suchen'], 1, { why: '„… foreslår jeg at vi også vurderer om vi kan forhandle om prisen.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e3.pairs([['leverandør', 'Lieferant'], ['budsjett', 'Budget'], ['tilgang', 'Zugang'], ['tilbud', 'Angebot'], ['kostnad', 'Kosten']], { why: 'Wortschatz für Projekt-E-Mails.' }),
    e3.toNo('Ich schlage vor, dass wir über den Preis verhandeln.', ['Jeg foreslår at vi forhandler om prisen.'], { why: 'Nach „at“ Nebensatzstellung; verhandeln über = „forhandle om“.', cat: 'subordinate_clause', skill: 'g.subordinate' }),
    e3.mc('Welche Formulierung passt in einer E-Mail, um höflich zu widersprechen?', ['Det er feil, Aisha.', 'Jeg ser litt annerledes på saken.', 'Nei.', 'Du har misforstått alt.'], 1, { why: 'Weicher Widerspruch ist im norwegischen Berufsleben üblich.' }),
  ],
  summary: 'Du kannst jetzt in Besprechungen mitreden, höflich widersprechen und klare berufliche E-Mails schreiben.',
};

// ───────────────────────── b2-04 Presenting & discussing ─────────────────────────
const v4 = vocab('b2-04', 'B2', 'Präsentation & Diskussion');
export const vocabB2_04: VocabItem[] = [
  v4('presentasjon', 'subst', 'm', 'Präsentation', { forms: ['en presentasjon', 'presentasjonen', 'presentasjoner', 'presentasjonene'] }),
  v4('lysbilde', 'subst', 'n', 'Folie (Präsentation)', { forms: ['et lysbilde', 'lysbildet', 'lysbilder', 'lysbildene'] }),
  v4('poeng', 'subst', 'n', 'Punkt, Argument', { forms: ['et poeng', 'poenget', 'poeng', 'poengene'] }),
  v4('å oppsummere', 'verb', null, 'zusammenfassen', { forms: ['å oppsummere', 'oppsummerer', 'oppsummerte', 'har oppsummert'] }),
  v4('argument', 'subst', 'n', 'Argument', { forms: ['et argument', 'argumentet', 'argumenter', 'argumentene'] }),
  v4('å påstå', 'verb', null, 'behaupten', { forms: ['å påstå', 'påstår', 'påsto', 'har påstått'] }),
  v4('derimot', 'adv', null, 'dagegen, hingegen'),
  v4('ettersom', 'konj', null, 'da, weil'),
  v4('lurt', 'adj', null, 'klug, schlau (Idee)', { forms: ['lur', 'lurt', 'lure'], ex: [['Det er lurt å starte tidlig.', 'Es ist klug, früh anzufangen.']] }),
  v4('å vurdere', 'verb', null, 'erwägen, beurteilen', { forms: ['å vurdere', 'vurderer', 'vurderte', 'har vurdert'] }),
  v4('konsekvens', 'subst', 'm', 'Folge, Konsequenz', { forms: ['en konsekvens', 'konsekvensen', 'konsekvenser', 'konsekvensene'] }),
  v4('tilhenger', 'subst', 'm', 'Befürworter(in), Anhänger(in)', { forms: ['en tilhenger', 'tilhengeren', 'tilhengere', 'tilhengerne'] }),
  v4('kritiker', 'subst', 'm', 'Kritiker(in)', { forms: ['en kritiker', 'kritikeren', 'kritikere', 'kritikerne'] }),
  v4('produktiv', 'adj', null, 'produktiv', { forms: ['produktiv', 'produktivt', 'produktive'] }),
  v4('å innføre', 'verb', null, 'einführen', { forms: ['å innføre', 'innfører', 'innførte', 'har innført'] }),
  v4('ordning', 'subst', 'm', 'Regelung, Modell', { forms: ['en ordning', 'ordningen', 'ordninger', 'ordningene'] }),
  v4('sykefravær', 'subst', 'n', 'krankheitsbedingte Fehlzeit', { forms: ['et sykefravær', 'sykefraværet'] }),
  v4('bransje', 'subst', 'm', 'Branche', { forms: ['en bransje', 'bransjen', 'bransjer', 'bransjene'] }),
  v4('behov', 'subst', 'n', 'Bedarf, Bedürfnis', { forms: ['et behov', 'behovet', 'behov', 'behovene'] }),
  v4('å måle', 'verb', null, 'messen', { forms: ['å måle', 'måler', 'målte', 'har målt'] }),
  v4('uansett', 'adv', null, 'jedenfalls, egal wie'),
  v4('etter mitt syn', 'phrase', null, 'meiner Ansicht nach'),
  v4('å påpeke', 'verb', null, 'hinweisen auf, betonen', { forms: ['å påpeke', 'påpeker', 'påpekte', 'har påpekt'] }),
  v4('forsøk', 'subst', 'n', 'Versuch', { forms: ['et forsøk', 'forsøket', 'forsøk', 'forsøkene'] }),
];

const e4 = exercises({ prefix: 'b2-04', level: 'B2', skillId: 'b2.presentation', objective: 'Präsentieren, argumentieren und hypothetisch denken', lessonId: 'b2-04' });

export const lessonB2_04 = {
  id: 'b2-04',
  level: 'B2',
  order: 31,
  title: 'Presentasjon og diskusjon',
  subtitle: 'Präsentieren, argumentieren, Konditional',
  topic: 'Präsentation & Diskussion',
  skillIds: ['b2.presentation', 'g.hypothetical'],
  objectives: ['Eine kurze Präsentation strukturieren', 'Argumente gewichten und auf Einwände reagieren', 'Hypothetische Sätze mit „hvis … ville …“ bilden'],
  prerequisiteIds: ['b2-03'],
  estimatedMinutes: 35,
  intro: [
    { heading: 'Präsentation gliedern', body: '„I dag skal jeg snakke om …“ – „Presentasjonen består av tre deler.“ – „Som dere ser på lysbildet …“ – „For å oppsummere …“ – „Har dere noen spørsmål?“' },
    { heading: 'Argumentieren', body: '„Et viktig argument er at …“ – „Derimot …“ (dagegen) – „Det er riktig at …, men …“ – „Ettersom …“ (da) – „Konsekvensen er at …“' },
    { heading: 'Hypothetisch', body: '„Hvis vi hadde mer tid, ville vi testet grundigere.“ – „Det hadde vært lurt å …“ – **Das Norwegische nimmt das Präteritum (hadde, var, ville) statt eines Konjunktivs.**' },
    { heading: 'Mit Einwänden umgehen', body: '„Takk, det er et godt spørsmål.“ – „Det har jeg ikke tenkt på, det skal jeg se nærmere på.“ – Ehrlichkeit kommt besser an als Ausweichen.' },
  ],
  examples: [
    { no: 'I dag skal jeg snakke om den nye løsningen.', de: 'Heute spreche ich über die neue Lösung.' },
    { no: 'Som dere ser på lysbildet, har kostnadene sunket.', de: 'Wie ihr auf der Folie seht, sind die Kosten gesunken.' },
    { no: 'Hvis vi hadde mer tid, ville vi testet grundigere.', de: 'Wenn wir mehr Zeit hätten, würden wir gründlicher testen.' },
    { no: 'Det er riktig at det koster mer, men det sparer tid.', de: 'Es stimmt, dass es mehr kostet, aber es spart Zeit.' },
    { no: 'For å oppsummere: Vi anbefaler alternativ B.', de: 'Zusammenfassend: Wir empfehlen Alternative B.' },
  ],
  reading: {
    title: 'Diskusjon: Firedagersuke?',
    text: 'Noen bedrifter tester en arbeidsuke på fire dager. Tilhengerne påstår at de ansatte blir mer motiverte og produktive. Kritikerne mener derimot at det blir vanskelig å gi kundene god service. Hvis alle ansatte hadde fri på fredager, ville kundene ikke nå noen. En løsning kunne vært at teamene har fri på ulike dager.\n\nErfaringene fra bedriftene som har prøvd ordningen, er blandede. I et konsulentfirma (fiktivt eksempel) jobbet de ansatte fire dager i uka i et halvt år, men med like mye arbeid som før. Resultatet var at sykefraværet sank, og at flere sa at de var mer fornøyde med jobben. Samtidig ble mange av dagene lengre, og noen syntes det var stressende å rekke alt på fire dager. I en barnehage var situasjonen en helt annen. Ettersom barna må passes fem dager i uka, måtte barnehagen ansette flere folk for å få turnusen til å gå opp. Det ble dyrt, og forsøket ble avsluttet etter tre måneder.\n\nOgså i offentlig sektor har det vært forsøk. Enkelte kommuner har latt ansatte i administrasjonen jobbe kortere uker, mens de som jobber i helse og omsorg, fortsatt har vanlig turnus. Kritikere påpeker at dette kan skape et A- og et B-lag blant de ansatte.\n\nDisse eksemplene viser at det ikke finnes et enkelt svar. Hvis man skal innføre en firedagersuke, må man vurdere bransjen, kundene og de ansattes behov. Det er riktig at mange ønsker mer fritid, men det er like viktig at arbeidet blir gjort.\n\nEtter mitt syn ville det vært lurt å teste ordningen i noen avdelinger først og måle konsekvensene nøye. Hvis resultatene er gode, kan flere avdelinger følge etter. Hvis ikke, har man i det minste lært noe, uten at det har kostet for mye. Uansett bør de ansatte bli tatt med i diskusjonen fra starten av, ettersom det er de som kjenner arbeidshverdagen best.',
    translation: 'Einige Unternehmen testen eine Viertagewoche. Die Befürworter behaupten, die Beschäftigten würden motivierter und produktiver. Die Kritiker meinen dagegen, dass es schwierig wird, den Kunden guten Service zu bieten. Wenn alle Beschäftigten freitags frei hätten, würden die Kunden niemanden erreichen. Eine Lösung könnte sein, dass die Teams an unterschiedlichen Tagen frei haben.\n\nDie Erfahrungen der Unternehmen, die das Modell ausprobiert haben, sind gemischt. In einer Beratungsfirma (fiktives Beispiel) arbeiteten die Beschäftigten ein halbes Jahr lang vier Tage pro Woche, aber mit genauso viel Arbeit wie vorher. Das Ergebnis war, dass der Krankenstand sank und mehr Beschäftigte sagten, sie seien zufriedener mit ihrer Arbeit. Gleichzeitig wurden viele Tage länger, und manche fanden es stressig, alles in vier Tagen zu schaffen. In einem Kindergarten sah es ganz anders aus. Da die Kinder fünf Tage pro Woche betreut werden müssen, musste der Kindergarten mehr Personal einstellen, damit der Dienstplan aufging. Das wurde teuer, und der Versuch wurde nach drei Monaten beendet.\n\nAuch im öffentlichen Dienst gab es Versuche. Einzelne Kommunen ließen Beschäftigte in der Verwaltung kürzere Wochen arbeiten, während die Beschäftigten in Gesundheit und Pflege weiterhin im normalen Schichtdienst arbeiten. Kritiker weisen darauf hin, dass dadurch eine Zwei-Klassen-Belegschaft entstehen kann.\n\nDiese Beispiele zeigen, dass es keine einfache Antwort gibt. Wenn man eine Viertagewoche einführen will, muss man die Branche, die Kunden und die Bedürfnisse der Beschäftigten berücksichtigen. Es stimmt, dass viele sich mehr Freizeit wünschen, aber es ist genauso wichtig, dass die Arbeit erledigt wird.\n\nMeiner Ansicht nach wäre es klug, das Modell zuerst in einigen Abteilungen zu testen und die Folgen genau zu messen. Wenn die Ergebnisse gut sind, können weitere Abteilungen folgen. Wenn nicht, hat man zumindest etwas gelernt, ohne dass es zu viel gekostet hat. Jedenfalls sollten die Beschäftigten von Anfang an in die Diskussion einbezogen werden, da sie den Arbeitsalltag am besten kennen.',
  },
  vocabularyIds: vocabB2_04.map((v) => v.id),
  grammarTopicIds: ['g-hypotetisk'],
  exercises: [
    e4.cloze('Hvis vi ___ mer tid, ville vi testet grundigere.', [['hadde']], { why: 'Hypothetisch → Präteritum im hvis-Satz.', cat: 'verb_past', skill: 'g.hypothetical' }, ['har', 'hadde', 'ville ha']),
    e4.order('Hvis jeg var deg, ville jeg spurt sjefen', { also: ['Jeg ville spurt sjefen hvis jeg var deg'], translation: 'Wenn ich du wäre, würde ich den Chef fragen.', why: 'Nebensatz vorn → danach V2 mit „ville“.', cat: 'word_order_v2', skill: 'g.hypothetical', diff: 3 }),
    e4.toNo('Zusammenfassend empfehlen wir Alternative B.', ['For å oppsummere anbefaler vi alternativ B.', 'Oppsummert anbefaler vi alternativ B.', 'Kort oppsummert anbefaler vi alternativ B.'], { why: '„For å oppsummere …“ auf Position 1 → V2: „anbefaler vi“.', cat: 'word_order_v2', diff: 3 }),
    e4.mc('Was bedeutet „derimot“?', ['deshalb', 'dagegen, hingegen', 'außerdem', 'trotzdem'], 1, { why: '„derimot“ stellt eine Gegenposition dar.' }),
    e4.toNo('Es wäre klug, früher anzufangen.', ['Det ville vært lurt å begynne tidligere.', 'Det hadde vært lurt å begynne tidligere.', 'Det ville ha vært lurt å begynne tidligere.', 'Det kunne vært lurt å begynne tidligere.'], { why: 'Höflicher hypothetischer Vorschlag: „Det hadde/ville vært lurt å …“.', cat: 'verb_past', skill: 'g.hypothetical', diff: 3 }),
    e4.pairs(
      [
        ['lysbilde', 'Folie'],
        ['poeng', 'Punkt'],
        ['å oppsummere', 'zusammenfassen'],
        ['konsekvens', 'Folge'],
        ['å påstå', 'behaupten'],
      ],
      { why: 'Wortschatz für Präsentationen und Diskussionen.' },
    ),
    e4.mc('Lies den Text. Was befürchten die Kritiker der Viertagewoche?', ['Weniger Motivation', 'Schlechteren Kundenservice', 'Zu wenig Freizeit', 'Mehr Krankmeldungen'], 1, { why: '„… vanskelig å gi kundene god service.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e4.mc('Lies den Text. Welche Lösung wird für den Kundenservice vorgeschlagen?', ['Gar keine Viertagewoche', 'Teams haben an unterschiedlichen Tagen frei', 'Alle arbeiten am Freitag', 'Die Kunden nur online bedienen'], 1, { why: '„… at teamene har fri på ulike dager.“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e4.mc('Lies den Text „Diskusjon: Firedagersuke?“. Warum wurde der Versuch im Kindergarten beendet?', ['Die Eltern beschwerten sich.', 'Er wurde zu teuer, weil mehr Personal nötig war.', 'Die Kinder waren unzufrieden.', 'Die Beschäftigten wollten fünf Tage arbeiten.'], 1, { why: '„… måtte barnehagen ansette flere folk … Det ble dyrt …“', area: 'reading' }, 'Leseverstehen: Wähle die richtige Antwort.'),
    e4.pairs([['tilhenger', 'Befürworter(in)'], ['kritiker', 'Kritiker(in)'], ['ordning', 'Regelung'], ['behov', 'Bedarf'], ['forsøk', 'Versuch']], { why: 'Wortschatz für Erörterungen.' }),
    e4.cloze('Hvis resultatene ___ gode, kan flere avdelinger følge etter.', [['er', 'blir']], { why: 'Reale Bedingung → Präsens im hvis-Satz.', cat: 'subordinate_clause', skill: 'g.subordinate' }, ['er', 'var', 'ville']),
    e4.toNo('Meiner Ansicht nach wäre es klug, die Regelung zuerst zu testen.', ['Etter mitt syn ville det vært lurt å teste ordningen først.', 'Etter mitt syn hadde det vært lurt å teste ordningen først.', 'Etter min mening ville det vært lurt å teste ordningen først.', 'Etter min mening hadde det vært lurt å teste ordningen først.'], { why: '„Etter mitt syn“ auf Position 1 → V2; hypothetisch: „ville/hadde vært“.', cat: 'verb_past', skill: 'g.hypothetical', diff: 3 }),
  ],
  summary: 'Du kannst jetzt präsentieren, Argumente abwägen und hypothetisch sprechen – damit bist du im norwegischen Berufsalltag handlungsfähig.',
};

export const vocabB2: VocabItem[] = [...vocabB2_01, ...vocabB2_02, ...vocabB2_03, ...vocabB2_04];
export const lessonsB2 = [lessonB2_01, lessonB2_02, lessonB2_03, lessonB2_04];
