/**
 * Norskprøve training (0.25.0): practice tests in the style of the official Norwegian test (Norskprøven, HK-dir) for
 * A2, B1 and B2 – reading, listening (recordings), writing and speaking. Written editorially for this app (no
 * official test items); review by a native speaker recommended (included in the review document).
 * Questions are answered in Norwegian like in the real test; hints and checklists are German (translated in the app).
 */

import { mixOptions } from '../domain/text.ts';
export type ExamLevel = 'A2' | 'B1' | 'B2';

export interface ExamQuestion {
  id: string;
  q: string;
  options: string[];
  /** index of the correct option – never sent to the client before the answer */
  correct: number;
}

export interface ExamReading {
  id: string;
  title: string;
  text: string;
  questions: ExamQuestion[];
}

export interface ExamListening {
  id: string;
  title: string;
  /** situation in Norwegian, shown before listening */
  situation: string;
  lines: { speaker: string; no: string }[];
  questions: ExamQuestion[];
}

export interface ExamWriting {
  id: string;
  task: string;
  /** German hint for the learner */
  hint: string;
  minWords: number;
  maxWords: number;
  /** German checklist for the self-assessment */
  checklist: string[];
  model: string;
}

export interface ExamSpeaking {
  id: string;
  task: string;
  hint: string;
  phrases: string[];
  seconds: number;
}

export interface ExamSet {
  level: ExamLevel;
  /** suggested time per part in minutes */
  minutes: { reading: number; listening: number; writing: number; speaking: number };
  reading: ExamReading[];
  listening: ExamListening[];
  writing: ExamWriting[];
  speaking: ExamSpeaking[];
}

const q = (id: string, text: string, options: string[], correct: number): ExamQuestion => ({ id, q: text, ...mixOptions(options, correct, id) });

export const NORSKPROVE: ExamSet[] = [
  // ───────────────────────────── A2 ─────────────────────────────
  {
    level: 'A2',
    minutes: { reading: 25, listening: 15, writing: 30, speaking: 10 },
    reading: [
      {
        id: 'np-a2-l1',
        title: 'Oppslag i oppgangen',
        text: 'Hei alle sammen!\nVi skal male trappeoppgangen neste uke, fra mandag til onsdag. Vær så snill å ikke sette sko, sykler eller barnevogner i gangen disse dagene. Malingen lukter litt, så det er lurt å holde døra til leiligheten lukket.\nHar du spørsmål, kan du ringe vaktmesteren, Ole, på telefon 412 33 908.\nHilsen styret',
        questions: [
          q('np-a2-l1-1', 'Hva skal skje neste uke?', ['Trappeoppgangen skal males.', 'Heisen skal repareres.', 'Det blir fest i gården.', 'Vaktmesteren skal flytte.'], 0),
          q('np-a2-l1-2', 'Hva skal beboerne gjøre?', ['Male sin egen dør.', 'Ikke ha ting i gangen.', 'Ringe styret hver dag.', 'Åpne vinduene i leiligheten.'], 1),
          q('np-a2-l1-3', 'Hvorfor bør man holde døra lukket?', ['Fordi det er kaldt.', 'Fordi barna sover.', 'Fordi malingen lukter.', 'Fordi det kommer tyver.'], 2),
        ],
      },
      {
        id: 'np-a2-l2',
        title: 'En melding fra Lise',
        text: 'Hei Karin!\nTakk for sist! Jeg lurer på om du vil være med på kino på lørdag. Filmen begynner klokka 19.30, men vi kan spise pizza først, kanskje klokka 18? Jeg har allerede kjøpt én billett, men det er mange ledige plasser.\nSi fra innen torsdag, så kjøper jeg billett til deg også.\nKlem fra Lise',
        questions: [
          q('np-a2-l2-1', 'Hva vil Lise?', ['Låne penger av Karin.', 'Gå på kino med Karin.', 'Lage pizza hjemme.', 'Selge en billett.'], 1),
          q('np-a2-l2-2', 'Når foreslår Lise at de spiser?', ['Klokka 18.', 'Klokka 19.30.', 'På torsdag.', 'Etter filmen.'], 0),
          q('np-a2-l2-3', 'Hva må Karin gjøre innen torsdag?', ['Kjøpe billett selv.', 'Ringe kinoen.', 'Svare Lise.', 'Bestille bord.'], 2),
        ],
      },
      {
        id: 'np-a2-l3',
        title: 'Åpningstider på biblioteket',
        text: 'Biblioteket i Storgata er åpent mandag til fredag fra klokka 10 til 19, og på lørdager fra 10 til 15. På søndager er det stengt. I sommerferien, fra 1. juli til 10. august, stenger vi klokka 16 alle hverdager.\nDu kan låne bøker, filmer og spill gratis med lånekort. Lånekort får du i skranken. Husk å ta med legitimasjon.',
        questions: [
          q('np-a2-l3-1', 'Når er biblioteket stengt?', ['På lørdager.', 'På søndager.', 'På mandager.', 'Hver kveld etter klokka 15.'], 1),
          q('np-a2-l3-2', 'Hva skjer i sommerferien?', ['Biblioteket er stengt hele tiden.', 'Biblioteket åpner klokka 16.', 'Biblioteket stenger tidligere.', 'Det koster penger å låne.'], 2),
          q('np-a2-l3-3', 'Hva trenger du for å få lånekort?', ['Legitimasjon.', 'Penger.', 'En bok.', 'Et brev fra jobben.'], 0),
        ],
      },
    ],
    listening: [
      {
        id: 'np-a2-h1',
        title: 'På legekontoret',
        situation: 'Du hører en samtale i resepsjonen på et legekontor.',
        lines: [
          { speaker: 'Hanne', no: 'Hei, jeg vil gjerne bestille time hos legen.' },
          { speaker: 'Per', no: 'Ja, hva gjelder det?' },
          { speaker: 'Hanne', no: 'Jeg har hatt vondt i halsen i en uke.' },
          { speaker: 'Per', no: 'Vi har en ledig time på tirsdag klokka ti. Passer det?' },
          { speaker: 'Hanne', no: 'Nei, da er jeg på jobb. Har dere noe på ettermiddagen?' },
          { speaker: 'Per', no: 'Ja, onsdag klokka halv fire.' },
          { speaker: 'Hanne', no: 'Det passer fint. Tusen takk!' },
        ],
        questions: [
          q('np-a2-h1-1', 'Hvorfor vil Hanne til legen?', ['Hun har vondt i magen.', 'Hun har vondt i halsen.', 'Hun trenger en attest.', 'Hun har brukket armen.'], 1),
          q('np-a2-h1-2', 'Når får Hanne time?', ['Tirsdag klokka ti.', 'Onsdag klokka halv fire.', 'Onsdag klokka ti.', 'Tirsdag klokka halv fire.'], 1),
        ],
      },
      {
        id: 'np-a2-h2',
        title: 'Melding på toget',
        situation: 'Du sitter på toget og hører en melding.',
        lines: [
          { speaker: '', no: 'Neste stasjon er Drammen. På grunn av sporarbeid er toget cirka femten minutter forsinket. Passasjerer som skal videre til Kongsberg, må bytte til buss i Drammen. Bussen går fra plassen foran stasjonen. Vi beklager forsinkelsen.' },
        ],
        questions: [
          q('np-a2-h2-1', 'Hvorfor er toget forsinket?', ['Det er snø på sporet.', 'Det er sporarbeid.', 'Toget er fullt.', 'Det er for få konduktører.'], 1),
          q('np-a2-h2-2', 'Hva må passasjerer til Kongsberg gjøre?', ['Bli sittende på toget.', 'Ta neste tog.', 'Bytte til buss i Drammen.', 'Kjøpe ny billett.'], 2),
        ],
      },
      {
        id: 'np-a2-h3',
        title: 'I butikken',
        situation: 'Du hører en samtale i en klesbutikk.',
        lines: [
          { speaker: 'Ola', no: 'Unnskyld, har dere denne jakka i størrelse large?' },
          { speaker: 'Kari', no: 'Et øyeblikk, jeg skal sjekke. Nei, dessverre, vi har bare medium og small.' },
          { speaker: 'Ola', no: 'Så synd. Kan dere bestille den?' },
          { speaker: 'Kari', no: 'Ja, den kommer om tre dager. Vil du betale nå eller når du henter den?' },
          { speaker: 'Ola', no: 'Jeg betaler når jeg henter den.' },
        ],
        questions: [
          q('np-a2-h3-1', 'Hva er problemet?', ['Jakka er for dyr.', 'Butikken har ikke riktig størrelse.', 'Jakka har feil farge.', 'Butikken er stengt.'], 1),
          q('np-a2-h3-2', 'Når betaler Ola?', ['Nå med en gang.', 'Om en uke.', 'Når han henter jakka.', 'Han betaler ikke.'], 2),
        ],
      },
    ],
    writing: [
      {
        id: 'np-a2-s1',
        task: 'Du kan ikke komme på jobb i dag fordi du er syk. Skriv en melding til sjefen din. Fortell hvorfor du ikke kommer, når du tror du er tilbake, og hva kollegene må gjøre i dag.',
        hint: 'Kurze Nachricht an die Chefin oder den Chef: Grund, voraussichtliche Rückkehr, was heute erledigt werden muss.',
        minWords: 40,
        maxWords: 70,
        checklist: ['Begrüßung und Abschluss', 'Grund für das Fehlen', 'Wann du zurück bist', 'Was die Kollegen heute tun müssen', 'Verb an zweiter Stelle im Hauptsatz'],
        model: 'Hei Anne!\nJeg er dessverre syk i dag og har feber, så jeg kan ikke komme på jobb. Jeg tror jeg er tilbake på torsdag. Kan noen sende rapporten til kunden i dag? Den ligger i mappen min. Ring meg gjerne hvis det er noe.\nHilsen Ahmed',
      },
      {
        id: 'np-a2-s2',
        task: 'Du har nettopp flyttet til en ny by. Skriv en e-post til en venn. Fortell om leiligheten din og byen, og om hva du gjør i fritiden.',
        hint: 'E-Mail an einen Freund: Wohnung, Stadt, Freizeit.',
        minWords: 60,
        maxWords: 100,
        checklist: ['Begrüßung und Abschluss', 'Wohnung beschreiben (Adjektive)', 'Etwas über die Stadt', 'Freizeit', 'Eine Frage an den Freund'],
        model: 'Hei Jonas!\nNå bor jeg i Trondheim. Leiligheten min er liten, men lys og fin, og den har en balkong med utsikt over fjorden. Byen er ikke så stor, og jeg sykler til jobben hver dag. I fritiden går jeg på tur i marka, og på onsdager trener jeg håndball. Det er mange hyggelige folk her.\nNår kommer du på besøk?\nHilsen Sara',
      },
    ],
    speaking: [
      {
        id: 'np-a2-m1',
        task: 'Fortell om deg selv: Hvor kommer du fra, hvor bor du, og hva gjør du til daglig?',
        hint: 'Sprich etwa eine Minute über dich: Herkunft, Wohnort, Alltag.',
        phrases: ['Jeg kommer fra …', 'Nå bor jeg i …', 'Til daglig jobber jeg som …', 'I fritiden liker jeg å …'],
        seconds: 60,
      },
      {
        id: 'np-a2-m2',
        task: 'Beskriv en vanlig dag for deg. Hva gjør du om morgenen, om ettermiddagen og om kvelden?',
        hint: 'Beschreibe deinen Tagesablauf – mit Zeitwörtern wie „først“, „så“, „etterpå“.',
        phrases: ['Først står jeg opp klokka …', 'Så spiser jeg frokost og …', 'Etterpå …', 'Om kvelden pleier jeg å …'],
        seconds: 60,
      },
    ],
  },
  // ───────────────────────────── B1 ─────────────────────────────
  {
    level: 'B1',
    minutes: { reading: 30, listening: 20, writing: 40, speaking: 12 },
    reading: [
      {
        id: 'np-b1-l1',
        title: 'Ny ordning for avfall',
        text: 'Fra 1. mars får alle husstander i kommunen en ny beholder for matavfall. Matavfallet blir brukt til å lage biogass, som driver kommunens busser. Beholderen blir tømt hver uke, mens restavfallet bare blir hentet annenhver uke.\nPoser til matavfall er gratis og kan hentes på biblioteket eller på servicetorget. Kommunen minner om at plast og papir fortsatt skal sorteres som før.\nDe som ikke sorterer riktig, kan få et varsel. Hvis feilen gjentar seg, kan avfallet bli stående igjen.',
        questions: [
          q('np-b1-l1-1', 'Hva blir matavfallet brukt til?', ['Til å gjødsle parker.', 'Til å lage drivstoff til busser.', 'Til å varme opp skoler.', 'Det blir kastet sammen med restavfallet.'], 1),
          q('np-b1-l1-2', 'Hvor ofte blir restavfallet hentet etter 1. mars?', ['Hver dag.', 'Hver uke.', 'Annenhver uke.', 'En gang i måneden.'], 2),
          q('np-b1-l1-3', 'Hva kan skje hvis man sorterer feil flere ganger?', ['Man får gratis poser.', 'Avfallet blir ikke hentet.', 'Man må flytte.', 'Man må betale for bussen.'], 1),
        ],
      },
      {
        id: 'np-b1-l2',
        title: 'Stillingsannonse',
        text: 'Kafé Fjordlys søker servitør i 60 prosents stilling fra august.\nVi er en travel kafé midt i sentrum med mange turister om sommeren. Arbeidstiden er hovedsakelig ettermiddag og kveld, og annenhver helg.\nVi ønsker oss en person som er serviceinnstilt, liker å jobbe i team og snakker godt norsk og engelsk. Erfaring fra restaurant er en fordel, men ikke et krav – vi gir opplæring.\nSøknad med CV sendes innen 15. juni til daglig leder Marit Hansen.',
        questions: [
          q('np-b1-l2-1', 'Hva slags stilling er det?', ['En fast heltidsstilling.', 'En deltidsstilling.', 'En sommerjobb i juni.', 'En lederstilling.'], 1),
          q('np-b1-l2-2', 'Hva er riktig om erfaring?', ['Man må ha jobbet i restaurant før.', 'Erfaring er ønsket, men ikke nødvendig.', 'Man må ha utdanning som kokk.', 'Erfaring er ikke viktig i det hele tatt.'], 1),
          q('np-b1-l2-3', 'Når jobber man vanligvis?', ['Bare om morgenen.', 'Mandag til fredag fra 8 til 16.', 'Ettermiddag, kveld og noen helger.', 'Bare i helgene.'], 2),
        ],
      },
      {
        id: 'np-b1-l3',
        title: 'Leserinnlegg: Mer lys i parken',
        text: 'Jeg går ofte gjennom Bjølsenparken når jeg kommer hjem fra jobb. Om vinteren er det helt mørkt der allerede klokka fire. Mange, både unge og eldre, sier at de føler seg utrygge, og flere velger derfor en lengre vei rundt parken.\nKommunen har lovet bedre belysning i flere år, men ingenting har skjedd. Det koster ikke mye å sette opp noen lyktestolper, og det ville gjort hverdagen tryggere for mange. Jeg håper politikerne tar dette på alvor før neste vinter.\nIngrid Solheim',
        questions: [
          q('np-b1-l3-1', 'Hva er Ingrids hovedpoeng?', ['Parken bør stenges om vinteren.', 'Parken trenger bedre lys.', 'Det er for mange folk i parken.', 'Kommunen bruker for mye penger.'], 1),
          q('np-b1-l3-2', 'Hvorfor går noen en lengre vei?', ['Fordi parken er stengt.', 'Fordi de føler seg utrygge.', 'Fordi veien er finere.', 'Fordi de vil trene.'], 1),
          q('np-b1-l3-3', 'Hva mener Ingrid om kostnaden?', ['Det blir veldig dyrt.', 'Det koster ikke så mye.', 'Beboerne må betale.', 'Hun vet ikke.'], 1),
        ],
      },
    ],
    listening: [
      {
        id: 'np-b1-h1',
        title: 'Samtale med sjefen',
        situation: 'Du hører en samtale mellom en ansatt og sjefen hennes.',
        lines: [
          { speaker: 'Silje', no: 'Har du tid et øyeblikk? Jeg lurte på om jeg kan få fri neste fredag.' },
          { speaker: 'Knut', no: 'Neste fredag? Da har vi jo møte med kunden fra Bergen.' },
          { speaker: 'Silje', no: 'Ja, jeg vet det. Men søsteren min gifter seg, og bryllupet er i Tromsø.' },
          { speaker: 'Knut', no: 'Det forstår jeg. Kan du forberede presentasjonen på torsdag, så kan Erik ta møtet?' },
          { speaker: 'Silje', no: 'Ja, det kan jeg gjøre. Jeg sender den til Erik torsdag ettermiddag.' },
          { speaker: 'Knut', no: 'Flott. Da får du fri. Og gratulerer til søsteren din!' },
        ],
        questions: [
          q('np-b1-h1-1', 'Hvorfor vil Silje ha fri?', ['Hun skal på ferie.', 'Søsteren hennes skal gifte seg.', 'Hun er syk.', 'Hun skal flytte til Tromsø.'], 1),
          q('np-b1-h1-2', 'Hva blir løsningen?', ['Møtet blir avlyst.', 'Silje tar møtet på telefon.', 'Erik tar møtet, og Silje forbereder presentasjonen.', 'Knut tar møtet alene.'], 2),
          q('np-b1-h1-3', 'Når sender Silje presentasjonen?', ['Fredag morgen.', 'Torsdag ettermiddag.', 'Etter bryllupet.', 'Med en gang.'], 1),
        ],
      },
      {
        id: 'np-b1-h2',
        title: 'Værmelding',
        situation: 'Du hører værmeldingen på radio.',
        lines: [
          { speaker: '', no: 'I morgen blir det skiftende vær på Østlandet. Det blir sol om morgenen, men utover dagen kommer det skyer og regnbyger fra vest. Temperaturen ligger mellom åtte og tolv grader. I fjellet kan regnet gå over i sludd, og det blåser kuling. Vi anbefaler ikke lange fjellturer i morgen. Til helgen blir det tørrere og mildere.' },
        ],
        questions: [
          q('np-b1-h2-1', 'Hvordan blir været i morgen?', ['Sol hele dagen.', 'Sol først, så skyer og regn.', 'Snø over hele Østlandet.', 'Tåke og vindstille.'], 1),
          q('np-b1-h2-2', 'Hva anbefaler meteorologen?', ['Å bade i sjøen.', 'Å ikke gå lange turer i fjellet.', 'Å bli hjemme hele helgen.', 'Å kjøre forsiktig i snøen.'], 1),
        ],
      },
      {
        id: 'np-b1-h3',
        title: 'På NAV-kontoret',
        situation: 'Du hører en samtale på et NAV-kontor.',
        lines: [
          { speaker: 'Anders', no: 'Hei, jeg mistet jobben forrige uke og lurer på hva jeg må gjøre nå.' },
          { speaker: 'Mette', no: 'Det første du må gjøre, er å registrere deg som arbeidssøker på nettsidene våre.' },
          { speaker: 'Anders', no: 'Kan jeg få dagpenger?' },
          { speaker: 'Mette', no: 'Det kommer an på hvor mye du har tjent det siste året. Du må sende en søknad, og så får du svar etter noen uker.' },
          { speaker: 'Anders', no: 'Må jeg sende noe hver måned?' },
          { speaker: 'Mette', no: 'Ja, du må sende et meldekort annenhver uke. Ellers stopper utbetalingen.' },
        ],
        questions: [
          q('np-b1-h3-1', 'Hva må Anders gjøre først?', ['Sende meldekort.', 'Registrere seg som arbeidssøker.', 'Ringe den gamle sjefen.', 'Søke om ny jobb hos NAV.'], 1),
          q('np-b1-h3-2', 'Hva skjer hvis han ikke sender meldekort?', ['Han får mer penger.', 'Han må komme på kontoret.', 'Utbetalingen stopper.', 'Ingenting.'], 2),
        ],
      },
    ],
    writing: [
      {
        id: 'np-b1-s1',
        task: 'Du har bestilt en sofa på nett. Den kom to uker for sent, og den har en flekk. Skriv en klage til butikken. Fortell hva som har skjedd, hvordan du opplevde det, og hva du ønsker at butikken skal gjøre.',
        hint: 'Formelle Beschwerde: Was ist passiert, wie hast du es erlebt, was erwartest du (z. B. Umtausch, Preisnachlass).',
        minWords: 100,
        maxWords: 150,
        checklist: ['Formelle Anrede und Gruß („Hei“ oder „Til …“, „Med vennlig hilsen“)', 'Bestellung genau beschreiben (Datum, Ware)', 'Beide Probleme nennen', 'Klarer Wunsch an das Geschäft', 'Nebensätze mit „fordi“, „selv om“ oder „da“', 'Verb an zweiter Stelle, auch nach Zeitangaben'],
        model: 'Til kundeservice\nJeg bestilte en grå sofa (varenummer 4471) i nettbutikken deres 3. mai. Dere lovet levering innen ti dager, men sofaen kom først 27. mai. Ingen ga meg beskjed om forsinkelsen på forhånd, og jeg måtte ta fri fra jobben to ganger fordi leveringen ble utsatt.\nDa jeg pakket ut sofaen, så jeg at den har en stor flekk på det ene setet. Jeg er veldig skuffet siden sofaen var en gave til meg selv etter flyttingen.\nJeg ønsker at dere bytter sofaen så snart som mulig, eller at jeg får et prisavslag på 30 prosent. Jeg legger ved bilder av flekken.\nMed vennlig hilsen\nNadia Rahimi',
      },
      {
        id: 'np-b1-s2',
        task: 'Mange mener at barn bruker for mye tid foran skjermen. Hva mener du? Skriv en tekst der du forteller om dine erfaringer og gir argumenter for din mening.',
        hint: 'Meinungstext: eigene Erfahrung, mindestens zwei Argumente, eine Schlussfolgerung.',
        minWords: 120,
        maxWords: 180,
        checklist: ['Einleitung mit deiner Meinung', 'Eigene Erfahrung oder ein Beispiel', 'Mindestens zwei Argumente („for det første …, for det andre …“)', 'Ein Gegenargument erwähnen', 'Schluss („Alt i alt …“)'],
        model: 'Jeg mener at mange barn bruker for mye tid foran skjermen, men at skjermen også kan være nyttig.\nMine egne barn er åtte og tolv år gamle. De spiller gjerne spill på nettbrettet etter skolen, og det er ikke alltid lett å få dem ut. For det første er det viktig at barn beveger seg, og det gjør de lite foran en skjerm. For det andre sover de dårligere hvis de ser på skjerm sent om kvelden.\nSamtidig lærer barn mye på nettet. Datteren min har for eksempel lært mye engelsk gjennom videoer og spill.\nAlt i alt tror jeg at foreldre bør sette klare grenser, for eksempel ingen skjerm etter klokka åtte, men at skjermen ikke trenger å være forbudt.',
      },
    ],
    speaking: [
      {
        id: 'np-b1-m1',
        task: 'Fortell om en reise du husker godt. Hvor dro du, hva opplevde du, og hvorfor husker du den?',
        hint: 'Erzähle in der Vergangenheit (Präteritum/Perfekt), etwa anderthalb Minuten.',
        phrases: ['For noen år siden reiste jeg til …', 'Det jeg husker best, er …', 'Det var spesielt fordi …', 'Hvis jeg kunne, ville jeg …'],
        seconds: 90,
      },
      {
        id: 'np-b1-m2',
        task: 'Er det bedre å bo i en stor by eller på et lite sted? Si hva du mener, og begrunn svaret.',
        hint: 'Meinung äußern, Vor- und Nachteile vergleichen.',
        phrases: ['Etter min mening …', 'En fordel med … er at …', 'På den andre siden …', 'Derfor foretrekker jeg …'],
        seconds: 90,
      },
    ],
  },
  // ───────────────────────────── B2 ─────────────────────────────
  {
    level: 'B2',
    minutes: { reading: 35, listening: 25, writing: 45, speaking: 15 },
    reading: [
      {
        id: 'np-b2-l1',
        title: 'Firedagersuke – en løsning for framtiden?',
        text: 'Flere norske bedrifter har de siste årene testet en arbeidsuke på fire dager med samme lønn. Erfaringene er blandet. Et regnskapsbyrå i Stavanger forteller at de ansatte er mindre syke og mer effektive, og at kundene ikke har merket noen forskjell. Samtidig peker kritikere på at modellen passer dårlig for yrker der noen må være til stede hele tiden, som i helsevesenet og i barnehager.\nForskere understreker at det er for tidlig å trekke bastante konklusjoner. Mange forsøk har vart under ett år, og bedriftene som melder seg på, er ofte allerede godt organisert. Det kan dermed være vanskelig å vite om resultatene gjelder for arbeidslivet generelt.',
        questions: [
          q('np-b2-l1-1', 'Hva er riktig om erfaringene med firedagersuke?', ['De er bare positive.', 'De er bare negative.', 'De er både positive og negative.', 'Ingen bedrifter har prøvd det.'], 2),
          q('np-b2-l1-2', 'Hvorfor mener kritikere at modellen ikke passer overalt?', ['Fordi lønnen blir lavere.', 'Fordi noen yrker krever at folk er til stede hele tiden.', 'Fordi kundene klager.', 'Fordi de ansatte blir syke.'], 1),
          q('np-b2-l1-3', 'Hva sier forskerne om resultatene?', ['De viser at modellen bør innføres overalt.', 'De er kanskje ikke representative for hele arbeidslivet.', 'De er helt sikre.', 'Forsøkene har vart for lenge.'], 1),
        ],
      },
      {
        id: 'np-b2-l2',
        title: 'Dugnad – en norsk tradisjon under press',
        text: 'Dugnad, frivillig og ulønnet arbeid for fellesskapet, har lenge vært en viktig del av norsk kultur. I borettslag rakes det løv og males benker, og i idrettslag selger foreldre vafler og kjører barn til kamper. Likevel melder mange foreninger om at det blir stadig vanskeligere å få folk til å stille opp.\nEn forklaring kan være at hverdagen har blitt mer travel, med lange arbeidsdager og mange aktiviteter. En annen er at flere velger å betale seg ut av dugnaden, for eksempel ved å kjøpe seg fri fra loddsalg. Noen foreninger har derfor begynt å gjøre dugnaden kortere og mer sosial, med mat og musikk, i håp om at flere vil delta.',
        questions: [
          q('np-b2-l2-1', 'Hva er dugnad?', ['Betalt arbeid i helgene.', 'Frivillig arbeid uten lønn for fellesskapet.', 'En type idrett.', 'Et møte i borettslaget.'], 1),
          q('np-b2-l2-2', 'Hvilken forklaring gir teksten på at færre deltar?', ['Folk har fått mer fritid.', 'Hverdagen er blitt mer travel.', 'Dugnad er blitt forbudt.', 'Foreningene betaler for lite.'], 1),
          q('np-b2-l2-3', 'Hva gjør noen foreninger for å få flere med?', ['De gjør dugnaden kortere og mer sosial.', 'De gir bøter til dem som ikke kommer.', 'De slutter med dugnad.', 'De betaler lønn.'], 0),
        ],
      },
      {
        id: 'np-b2-l3',
        title: 'Brev til redaktøren: Bilfritt sentrum',
        text: 'Kommunen foreslår å stenge hele sentrum for privatbiler fra neste år. Som butikkeier i Kirkegata er jeg bekymret. Mange av kundene mine er eldre og kommer fra bygdene rundt byen, der kollektivtilbudet er dårlig. Hvis de ikke kan parkere i nærheten, frykter jeg at de heller handler på kjøpesenteret utenfor byen.\nJeg er ikke imot et grønnere sentrum. Men før man stenger, må det komme flere bussavganger og gode parkeringsplasser ved bygrensen. Ellers risikerer vi et sentrum som er bilfritt, men også folketomt.\nTor Eriksen, Lillehammer',
        questions: [
          q('np-b2-l3-1', 'Hva er Tors holdning til forslaget?', ['Han støtter det uten forbehold.', 'Han er helt imot et grønnere sentrum.', 'Han er bekymret og vil ha tiltak først.', 'Han bryr seg ikke.'], 2),
          q('np-b2-l3-2', 'Hva frykter Tor?', ['At kundene handler andre steder.', 'At det blir for mange syklister.', 'At butikken hans må flytte til bygda.', 'At bussene blir for dyre.'], 0),
          q('np-b2-l3-3', 'Hva betyr «bilfritt, men også folketomt»?', ['Det blir mange folk og ingen biler.', 'Det blir verken biler eller folk.', 'Det blir flere biler.', 'Folk bor ikke lenger i sentrum.'], 1),
        ],
      },
    ],
    listening: [
      {
        id: 'np-b2-h1',
        title: 'Radiointervju om språklæring',
        situation: 'Du hører et intervju på radio med en forsker om å lære norsk som voksen.',
        lines: [
          { speaker: 'Hilde', no: 'Mange voksne innvandrere sier at det er vanskelig å lære norsk. Hvorfor er det slik?' },
          { speaker: 'Martin', no: 'Det handler ikke bare om språket. Mange har lite tid, de jobber mye, og de har få muligheter til å snakke norsk i hverdagen.' },
          { speaker: 'Hilde', no: 'Hva kan arbeidsgivere gjøre?' },
          { speaker: 'Martin', no: 'De kan for eksempel la ansatte bruke en time i uka av arbeidstiden på språkopplæring. Våre undersøkelser viser at det lønner seg fordi misforståelser og feil blir færre.' },
          { speaker: 'Hilde', no: 'Og hva med nordmenn flest?' },
          { speaker: 'Martin', no: 'Vi bytter ofte til engelsk for raskt. Det er godt ment, men det tar fra folk muligheten til å øve.' },
        ],
        questions: [
          q('np-b2-h1-1', 'Hva er ifølge forskeren en viktig grunn til at det er vanskelig å lære norsk?', ['Norsk grammatikk er umulig.', 'Mange har lite tid og få muligheter til å snakke norsk.', 'Kursene er for dyre.', 'Det finnes for få lærebøker.'], 1),
          q('np-b2-h1-2', 'Hva viser undersøkelsene om språkopplæring på jobben?', ['Det koster bedriftene for mye.', 'Det fører til færre feil og misforståelser.', 'De ansatte liker det ikke.', 'Det har ingen effekt.'], 1),
          q('np-b2-h1-3', 'Hva kritiserer forskeren nordmenn for?', ['At de snakker for fort.', 'At de bytter til engelsk for raskt.', 'At de bruker dialekt.', 'At de ikke vil hjelpe.'], 1),
        ],
      },
      {
        id: 'np-b2-h2',
        title: 'Diskusjon i borettslaget',
        situation: 'Du hører to naboer diskutere et forslag på årsmøtet i borettslaget.',
        lines: [
          { speaker: 'Ingrid', no: 'Jeg synes vi bør installere ladestasjoner for elbiler i garasjen. Halvparten av oss har jo elbil nå.' },
          { speaker: 'Lars', no: 'Ideen er god, men hvem skal betale? Jeg har ikke bil i det hele tatt, og jeg vil ikke at husleia skal øke.' },
          { speaker: 'Ingrid', no: 'Det kan vi løse ved at de som bruker laderne, betaler for strømmen og en del av installasjonen.' },
          { speaker: 'Lars', no: 'Da er jeg mer positiv. Men vi bør få et pristilbud før vi bestemmer oss.' },
        ],
        questions: [
          q('np-b2-h2-1', 'Hvorfor er Lars skeptisk først?', ['Han liker ikke elbiler.', 'Han er redd for at husleia skal øke.', 'Garasjen er for liten.', 'Han synes strømmen er for dyr.'], 1),
          q('np-b2-h2-2', 'Hva blir de enige om til slutt?', ['Å installere med en gang.', 'Å droppe forslaget.', 'Å hente inn et pristilbud først.', 'Å selge garasjen.'], 2),
        ],
      },
      {
        id: 'np-b2-h3',
        title: 'Nyheter',
        situation: 'Du hører en kort nyhetssak på radio.',
        lines: [
          { speaker: '', no: 'Antallet turister som besøker Lofoten om vinteren, er nesten doblet på fem år. Mange kommer for å se nordlyset. Reiselivet ønsker veksten velkommen, men lokalbefolkningen er delt. Flere klager over parkerte bobiler langs veiene og søppel i naturen. Kommunen vurderer nå å innføre en turistavgift, som skal brukes til toaletter, parkeringsplasser og renhold.' },
        ],
        questions: [
          q('np-b2-h3-1', 'Hvorfor kommer flere turister om vinteren?', ['For å gå på ski.', 'For å se nordlyset.', 'For å fiske.', 'For å feire jul.'], 1),
          q('np-b2-h3-2', 'Hva skal en eventuell turistavgift brukes til?', ['Til å bygge hoteller.', 'Til toaletter, parkering og renhold.', 'Til lavere skatt for innbyggerne.', 'Til reklame for Lofoten.'], 1),
        ],
      },
    ],
    writing: [
      {
        id: 'np-b2-s1',
        task: 'Kommunen vil legge ned den lokale barneskolen og flytte elevene til en større skole i nabobygda. Skriv et leserinnlegg til lokalavisa der du argumenterer for eller mot forslaget.',
        hint: 'Leserbrief: klare Position, mindestens drei Argumente, Gegenargument entkräften, Appell zum Schluss.',
        minWords: 200,
        maxWords: 280,
        checklist: ['Überschrift', 'Klare Position in der Einleitung', 'Drei Argumente mit Beispielen', 'Ein Gegenargument aufgreifen und entkräften', 'Bindewörter wie „dessuten“, „likevel“, „derfor“', 'Appell oder Forderung zum Schluss'],
        model: 'Behold skolen i bygda vår!\nKommunen foreslår å legge ned Nordby skole og flytte elevene til Sørvik. Jeg mener dette er en dårlig løsning, både for barna og for bygda.\nFor det første vil mange barn få over en time på bussen hver dag. Det er tid de heller burde bruke på lek, lekser og søvn. Dessuten blir det vanskeligere for barna å treffe venner etter skolen når de bor langt fra hverandre.\nFor det andre er skolen mer enn et sted for undervisning. Skolens gymsal brukes av idrettslaget, og foreldremøtene er ofte det eneste stedet der naboer møtes. Uten skolen mister bygda et viktig samlingspunkt.\nFor det tredje er jeg ikke overbevist om at kommunen sparer så mye som den tror. Skoleskyss for over hundre elever koster penger hvert eneste år, og en bygd uten skole blir mindre attraktiv for dem som vurderer å flytte hit.\nKommunen argumenterer med at en større skole gir et bedre faglig tilbud. Men undersøkelser viser at elevene på små skoler klarer seg minst like godt fordi lærerne kjenner hver enkelt elev.\nDerfor ber jeg politikerne om å tenke langsiktig. Hvis skolen forsvinner, flytter småbarnsfamiliene også. Behold skolen – og behold livet i bygda!\nLinn Berg, Nordby',
      },
      {
        id: 'np-b2-s2',
        task: 'Du har vært med på en språkkafé i ett år og skal skrive en kort rapport til frivilligsentralen. Beskriv hva som har fungert bra, hva som kan bli bedre, og kom med forslag til neste år.',
        hint: 'Sachlicher Bericht: Rückblick, Probleme, konkrete Vorschläge.',
        minWords: 180,
        maxWords: 250,
        checklist: ['Kurze Einleitung (Zweck des Berichts)', 'Positives mit Beispielen', 'Probleme sachlich beschreiben', 'Mindestens zwei konkrete Vorschläge', 'Passiv oder unpersönliche Formulierungen („det har blitt …“)'],
        model: 'Rapport fra språkkafeen 2026\nSpråkkafeen har vært holdt hver tirsdag på biblioteket, med i gjennomsnitt femten deltakere. Formålet er å gi innvandrere en uformell arena for å snakke norsk.\nDet som har fungert best, er de faste frivillige. Deltakerne sier at det er lettere å snakke når de kjenner samtalepartneren. Temakveldene, for eksempel om jul og om jobbsøking, har også vært populære. Flere deltakere forteller dessuten at de har fått nye venner, og at de nå tør å snakke norsk i butikken og på jobben.\nEt problem har vært at det noen ganger har kommet for få frivillige. Da har gruppene blitt for store, og de mest stille deltakerne har snakket lite. I tillegg har rommet vært for lite i vinterhalvåret.\nTil neste år foreslår vi derfor å rekruttere flere frivillige gjennom studentorganisasjonene og å dele deltakerne inn i grupper på maks fire personer. Vi foreslår også å be om et større rom på biblioteket. I tillegg bør det sendes ut en påminnelse til de frivillige dagen før hver samling.\nVi takker alle som har bidratt, og ser fram til et nytt år.',
      },
    ],
    speaking: [
      {
        id: 'np-b2-m1',
        task: 'Mange mener at hjemmekontor er framtiden. Diskuter fordeler og ulemper, og si hva du selv foretrekker.',
        hint: 'Abwägen: Vor- und Nachteile, eigene Haltung, Beispiele – etwa zwei Minuten.',
        phrases: ['Det er flere sider ved denne saken.', 'På den ene siden … på den andre siden …', 'Det avhenger av …', 'Personlig foretrekker jeg … fordi …'],
        seconds: 120,
      },
      {
        id: 'np-b2-m2',
        task: 'Hva kan gjøres for at nye innbyggere skal føle seg velkomne i lokalsamfunnet? Kom med konkrete forslag.',
        hint: 'Vorschläge machen und begründen, gern mit eigenen Erfahrungen.',
        phrases: ['Et godt tiltak kunne vært …', 'Etter min erfaring …', 'Det viktigste er kanskje …', 'Hvis kommunen …, ville flere …'],
        seconds: 120,
      },
    ],
  },
];
