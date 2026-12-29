/**
 * Grammar topics from A2 (G-01, G-02): preterite, reflexive verbs, comparison, future,
 * relative clauses, passive, reported speech, hypothetical sentences.
 * Created editorially; a review by a Norwegian teacher is recommended.
 */
import { exercises } from './builders.ts';
import { GRAMMAR_BANK } from './grammar-bank.ts';
import type { GrammarTopic } from './schema.ts';

type RawTopic = Omit<GrammarTopic, 'exercises'> & { exercises: unknown[] };

function topic(t: Omit<RawTopic, 'exercises'>, build: (x: ReturnType<typeof exercises>) => unknown[]): RawTopic {
  const x = exercises({ prefix: t.id, level: t.level, skillId: t.skillId, objective: t.title, grammarTopicId: t.id });
  // 0.18.0: the grammar bank is appended after the existing exercises (IDs continue)
  return { ...t, exercises: [...build(x), ...(GRAMMAR_BANK[t.id]?.(x) ?? [])] };
}

export const grammarTopicsPlus: RawTopic[] = [
  topic(
    {
      id: 'g-preteritum',
      level: 'A2',
      order: 15,
      title: 'Erzählen, was passiert ist (Präteritum)',
      category: 'Zeitformen',
      skillId: 'g.preterite',
      unlockLessonId: 'a2-02',
      rule: 'Vier regelmäßige Endungen (-et, -te, -de, -dde) plus unregelmäßige Verben. Mit Zeitpunkt in der Vergangenheit → Präteritum.',
      explanation: [
        '-et: snakke → snakket, flytte → flyttet (häufigste Gruppe; im Bokmål ist auch -a erlaubt: snakka).',
        '-te: spise → spiste, kjøpe → kjøpte, lese → leste. -de: leie → leide, prøve → prøvde. -dde: bo → bodde, tro → trodde.',
        'Unregelmäßig: være → var, ha → hadde, gå → gikk, komme → kom, få → fikk, ta → tok, se → så, si → sa, gjøre → gjorde, dra → dro.',
        'Präteritum oder Perfekt? Wird ein Zeitpunkt genannt (i går, i fjor, i 2020), steht das Präteritum. Ohne Zeitpunkt oder mit Bezug zur Gegenwart das Perfekt: „Jeg har bodd i Norge i to år“ (und wohne noch hier).',
      ],
      contrast: 'Deutsch: „Gestern habe ich gearbeitet“ (Perfekt). Norwegisch: „I går jobbet jeg“ (Präteritum). Das norwegische Perfekt ist kein allgemeines Erzähltempus.',
      examples: [
        { no: 'I går spiste vi fisk.', de: 'Gestern haben wir Fisch gegessen.' },
        { no: 'Hun bodde i Bergen i fem år.', de: 'Sie hat fünf Jahre in Bergen gewohnt (wohnt nicht mehr dort).' },
        { no: 'Jeg har bodd i Bergen i fem år.', de: 'Ich wohne seit fünf Jahren in Bergen.' },
      ],
      commonErrors: [
        { wrong: 'I går har jeg jobbet.', right: 'I går jobbet jeg.', note: 'Mit Zeitpunkt („i går“) steht das Präteritum.' },
        { wrong: 'Jeg gådde hjem.', right: 'Jeg gikk hjem.', note: '„gå“ ist unregelmäßig: gikk.' },
      ],
    },
    (x) => [
      x.conj('å kjøpe', 'kaufen', [['Präsens', 'kjøper'], ['Präteritum', 'kjøpte'], ['Perfekt', 'har kjøpt']], { why: 'kjøpe gehört zur -te-Gruppe.', cat: 'verb_past' }),
      x.conj('å gå', 'gehen', [['Präsens', 'går'], ['Präteritum', 'gikk'], ['Perfekt', 'har gått']], { why: 'gå ist unregelmäßig: går – gikk – har gått.', cat: 'verb_past' }),
      x.cloze('I fjor ___ vi i Tyskland.', [['bodde']], { why: 'Mit Zeitpunkt „i fjor“ → Präteritum; bo → bodde.', cat: 'verb_past' }, ['bor', 'bodde', 'har bodd']),
      x.mc('Was ist richtig? „Ich wohne seit drei Jahren in Oslo.“', ['Jeg bodde i Oslo i tre år.', 'Jeg har bodd i Oslo i tre år.', 'Jeg bor i Oslo for tre år.', 'Jeg bodde i Oslo for tre år siden.'], 1, { why: 'Die Handlung dauert bis heute an → Perfekt: „har bodd … i tre år“.', cat: 'verb_past', area: 'grammar', diff: 3 }),
      x.findError('I går har jeg spist fisk', 2, 'spiste (I går spiste jeg fisk)', { fixed: 'I går spiste jeg fisk', alsoAt: [4], why: 'Mit „i går“ steht das Präteritum: „I går spiste jeg fisk.“', cat: 'verb_past' }),
    ],
  ),
  topic(
    {
      id: 'g-refleksiv',
      level: 'A2',
      order: 16,
      title: 'Verben mit „seg“: sich freuen, sich setzen (reflexive Verben)',
      category: 'Verben',
      skillId: 'g.reflexive',
      unlockLessonId: 'a2-04',
      rule: 'meg, deg, seg, oss, dere, seg – „seg“ nur für die 3. Person (han, hun, de, man).',
      explanation: [
        'Reflexive Verben beziehen sich auf das Subjekt zurück: „Jeg vasker meg.“ (Ich wasche mich.)',
        'Viele entsprechen dem Deutschen: føle seg (sich fühlen), sette seg (sich setzen), legge seg (sich hinlegen), glede seg til (sich freuen auf).',
        'Wie im Deutschen auch: skynde seg (sich beeilen), forelske seg (sich verlieben), kle på seg (sich anziehen). Nur im Norwegischen reflexiv: gifte seg (heiraten).',
        'Im Hauptsatz mit Inversion steht das Reflexivpronomen nach dem Subjekt: „I dag føler jeg meg bedre.“',
      ],
      contrast: 'Deutsch „sich“ gilt für alle Personen der 3. Person und Höflichkeitsform; Norwegisch „seg“ entsprechend. Achtung: „Han vasker seg“ (sich selbst) ≠ „Han vasker ham“ (einen anderen Mann).',
      examples: [
        { no: 'Vi skal gifte oss i sommer.', de: 'Wir heiraten diesen Sommer.' },
        { no: 'Skynd deg, bussen går snart!', de: 'Beeil dich, der Bus fährt gleich!' },
        { no: 'De satte seg ved bordet.', de: 'Sie setzten sich an den Tisch.' },
      ],
      commonErrors: [
        { wrong: 'Vi gleder seg til ferien.', right: 'Vi gleder oss til ferien.', note: 'Zu „vi“ gehört „oss“.' },
        { wrong: 'Hun gifter i mai.', right: 'Hun gifter seg i mai.', note: '„gifte seg“ braucht das Reflexivpronomen.' },
      ],
    },
    (x) => [
      x.cloze('Dere må skynde ___!', [['dere']], { why: '„dere“ → Reflexivpronomen „dere“.', cat: 'pronoun' }, ['dere', 'seg', 'oss']),
      x.cloze('I dag føler jeg ___ mye bedre.', [['meg']], { why: 'Bei Inversion bleibt „meg“ nach dem Subjekt.', cat: 'pronoun' }, ['meg', 'seg', 'jeg']),
      x.toNo('Wir heiraten im Sommer.', ['Vi gifter oss i sommer.', 'Vi skal gifte oss i sommer.'], { why: 'heiraten = å gifte seg → vi gifter oss.', cat: 'pronoun', area: 'writing' }),
      x.findError('Han setter meg ved vinduet', 2, 'seg', { why: 'Bezieht sich auf „han“ → „seg“.', cat: 'pronoun' }, 'Er setzt sich selbst ans Fenster. Welches Wort ist falsch? Wähle es aus.'),
    ],
  ),
  topic(
    {
      id: 'g-komparasjon',
      level: 'A2',
      order: 17,
      title: 'Vergleichen: større, størst (Steigerung)',
      category: 'Adjektive',
      skillId: 'g.comparison',
      unlockLessonId: 'a2-05',
      rule: 'Grundform – Komparativ (-ere) – Superlativ (-est): fin – finere – finest. Vergleich mit „enn“, Gleichheit mit „like … som“.',
      explanation: [
        'Regelmäßig: kald – kaldere – kaldest, billig – billigere – billigst (Adjektive auf -ig bekommen -st).',
        'Unregelmäßig: god – bedre – best, stor – større – størst, liten – mindre – minst, gammel – eldre – eldst, ung – yngre – yngst, mye – mer – mest, mange – flere – flest, lang – lengre – lengst.',
        'Lange Adjektive (oft Lehnwörter, auf -isk) mit mer/mest: praktisk – mer praktisk – mest praktisk.',
        'Bestimmter Superlativ: „den/det/de“ + Superlativ + -e: „det høyeste fjellet“, „den beste dagen“.',
      ],
      contrast: 'Deutsch „als“ beim Vergleich = norwegisch „enn“ (nicht „som“!). „wie“ bei Gleichheit = „som“: „like stor som“.',
      examples: [
        { no: 'Kaffen her er billigere enn på flyplassen.', de: 'Der Kaffee hier ist billiger als am Flughafen.' },
        { no: 'Hun er eldre enn meg.', de: 'Sie ist älter als ich.' },
        { no: 'Det er den beste pizzaen i byen.', de: 'Das ist die beste Pizza der Stadt.' },
      ],
      commonErrors: [
        { wrong: 'Oslo er større som Bergen.', right: 'Oslo er større enn Bergen.', note: 'Vergleich mit „enn“.' },
        { wrong: 'Den godeste kaffen.', right: 'Den beste kaffen.', note: 'god – bedre – best.' },
      ],
    },
    (x) => [
      x.cloze('Hun er ___ enn broren sin.', [['eldre']], { why: 'gammel – eldre – eldst.', cat: 'adjective' }, ['gammelere', 'eldre', 'eldst']),
      x.cloze('Det er den ___ dagen i år.', [['beste']], { why: 'Bestimmter Superlativ von „god“: den beste.', cat: 'adjective' }, ['bedre', 'best', 'beste']),
      x.toNo('Norwegen ist größer als Deutschland.', ['Norge er større enn Tyskland.'], { why: 'stor → større; als = enn.', cat: 'adjective', area: 'writing' }),
      x.mc('Welche Form ist richtig?', ['mer praktisk', 'praktiskere', 'praktiskest', 'mer praktiskere'], 0, { why: 'Adjektive auf -isk steigern mit „mer/mest“.', cat: 'adjective', area: 'grammar' }),
    ],
  ),
  topic(
    {
      id: 'g-framtid',
      level: 'A2',
      order: 18,
      title: 'Über die Zukunft sprechen',
      category: 'Zeitformen',
      skillId: 'g.future',
      unlockLessonId: 'a2-06',
      rule: 'skal + Infinitiv (Plan), kommer til å + Infinitiv (Vorhersage), Präsens + Zeitangabe (feste Termine).',
      explanation: [
        '„skal“ für Pläne und Absprachen: „Vi skal flytte i august.“',
        '„kommer til å“ für Vorhersagen, die man nicht steuert: „Det kommer til å snø.“',
        'Präsens mit Zeitangabe wie im Deutschen: „Toget går klokka åtte i morgen.“',
        '„vil“ bedeutet in erster Linie „wollen“ – nicht wie das englische „will“ für die Zukunft verwenden.',
      ],
      contrast: 'Deutsch „werden“ hat keine direkte Entsprechung. „Jeg vil jobbe“ heißt „Ich will arbeiten“, nicht „Ich werde arbeiten“.',
      examples: [
        { no: 'Jeg skal begynne på en ny jobb i mars.', de: 'Ich fange im März eine neue Stelle an.' },
        { no: 'Det kommer til å bli travelt.', de: 'Es wird stressig werden.' },
        { no: 'Vi ses i morgen.', de: 'Wir sehen uns morgen.' },
      ],
      commonErrors: [
        { wrong: 'Det kommer til regne i morgen.', right: 'Det kommer til å regne i morgen.', note: 'Nach „kommer til“ steht immer „å“ + Infinitiv. („Det vil regne i morgen.“ ist auch richtig, klingt aber förmlich.)' },
        { wrong: 'I morgen jeg skal reise.', right: 'I morgen skal jeg reise.', note: 'Auch in der Zukunft: Das Verb steht an zweiter Stelle.' },
      ],
    },
    (x) => [
      x.cloze('Det ___ til å regne i kveld.', [['kommer']], { why: 'Vorhersage: kommer til å.', cat: 'verb_present' }, ['skal', 'kommer', 'vil']),
      x.cloze('Vi ___ flytte til Oslo i august.', [['skal']], { why: 'Plan: skal + Infinitiv.', cat: 'verb_present' }, ['skal', 'kommer', 'blir']),
      x.toNo('Ich werde morgen arbeiten (Plan).', ['Jeg skal jobbe i morgen.', 'I morgen skal jeg jobbe.', 'Jeg skal arbeide i morgen.', 'I morgen skal jeg arbeide.'], { why: 'Plan → „skal“.', cat: 'verb_present', area: 'writing' }),
    ],
  ),
  topic(
    {
      id: 'g-relativ',
      level: 'B1',
      order: 19,
      title: 'Sätze mit „som“: der Mann, der … (Relativsätze)',
      category: 'Nebensätze',
      skillId: 'g.relative',
      unlockLessonId: 'b1-04',
      rule: '„som“ leitet Relativsätze ein – für alle Genera und den Plural. Ist „som“ Objekt, kann es wegfallen.',
      explanation: [
        '„Naboen som bor over meg, heter Per.“ – „som“ = der/die/das/welche.',
        'Als Objekt darf „som“ entfallen: „Boka (som) jeg leser, er spennende.“ Als Subjekt muss es stehen: „Mannen som ringte …“.',
        'Wortstellung wie im Nebensatz: „ikke“ vor dem Verb: „Det er en film som jeg ikke har sett.“',
        'Präposition steht am Ende: „Byen som jeg kommer fra.“ (Die Stadt, aus der ich komme.)',
      ],
      contrast: 'Deutsch hat viele Relativpronomen (der, die, das, dem, deren …) und das Verb am Ende. Norwegisch: immer „som“ und kein Verb am Ende.',
      examples: [
        { no: 'Kollegaen som jeg jobber med, er fra Polen.', de: 'Die Kollegin, mit der ich arbeite, ist aus Polen.' },
        { no: 'Det er huset vi har kjøpt.', de: 'Das ist das Haus, das wir gekauft haben.' },
        { no: 'Har du noen som kan hjelpe meg?', de: 'Hast du jemanden, der mir helfen kann?' },
      ],
      commonErrors: [
        { wrong: 'Mannen hvem ringte …', right: 'Mannen som ringte …', note: 'Relativpronomen ist immer „som“.' },
        { wrong: 'Byen fra som jeg kommer.', right: 'Byen som jeg kommer fra.', note: 'Präposition ans Ende.' },
      ],
    },
    (x) => [
      x.cloze('Kvinnen ___ bor ved siden av, er lege.', [['som']], { why: 'Relativpronomen ist immer „som“; als Subjekt kann es nicht wegfallen.', cat: 'subordinate_clause' }, ['som', 'hvem', 'der']),
      x.order('Det er byen som jeg kommer fra', { translation: 'Das ist die Stadt, aus der ich komme.', why: 'Die Präposition „fra“ steht am Ende des Relativsatzes.', cat: 'subordinate_clause', diff: 3 }),
      x.mc('Wo darf „som“ wegfallen?', ['Mannen som ringte, var hyggelig.', 'Filmen som vi så, var lang.', 'Barna som leker ute, er glade.', 'Bussen som går til sentrum, er full.'], 1, { why: 'Nur wenn „som“ Objekt ist: „Filmen (som) vi så …“.', cat: 'subordinate_clause', area: 'grammar', diff: 3 }),
    ],
  ),
  topic(
    {
      id: 'g-passiv',
      level: 'B1',
      order: 20,
      title: 'Wenn etwas gemacht wird: „blir sendt“ (Passiv)',
      category: 'Verben',
      skillId: 'g.passive',
      unlockLessonId: 'b1-03',
      rule: 's-Passiv (Infinitiv/Präsens + s) für Regeln und Allgemeines; bli-Passiv (bli + Partizip) für konkrete Ereignisse.',
      explanation: [
        's-Passiv: „Butikken åpnes klokka ni.“ (Das Geschäft wird um neun geöffnet.) Besonders nach Modalverben: „Skjemaet må fylles ut.“',
        'bli-Passiv: „Veien ble stengt i går.“ (Die Straße wurde gestern gesperrt.) Präteritum „ble“, Perfekt „har blitt“.',
        'Der Handelnde mit „av“: „Saken ble behandlet av kommunen.“',
        'In Nachrichten und Behördentexten sehr häufig – im Gespräch nutzt man lieber „man“ oder „vi“.',
      ],
      contrast: 'Deutsch „werden“-Passiv entspricht meist dem bli-Passiv. Für das s-Passiv gibt es keine deutsche Form – oft „man“ oder „ist zu“: „Skjemaet må leveres“ = „Das Formular ist abzugeben“.',
      examples: [
        { no: 'Søknaden må sendes innen fredag.', de: 'Der Antrag muss bis Freitag geschickt werden.' },
        { no: 'Toget ble innstilt på grunn av snø.', de: 'Der Zug wurde wegen Schnee gestrichen.' },
        { no: 'Huset ble bygget i 1950.', de: 'Das Haus wurde 1950 gebaut.' },
      ],
      commonErrors: [
        { wrong: 'Skjemaet må bli fylle ut.', right: 'Skjemaet må fylles ut.', note: 'Nach Modalverb: s-Passiv.' },
        { wrong: 'Bilen blir reparere i dag.', right: 'Bilen blir reparert i dag.', note: '„bli“ + Partizip (reparert), nicht der Infinitiv.' },
      ],
    },
    (x) => [
      x.cloze('Skjemaet må ___ ut.', [['fylles']], { why: 'Nach Modalverb s-Passiv: fylle → fylles.', cat: 'other' }, ['fylle', 'fylles', 'fylt']),
      x.cloze('Veien ___ stengt i går.', [['ble']], { why: 'Konkretes Ereignis in der Vergangenheit: bli-Passiv „ble stengt“.', cat: 'verb_past' }, ['blir', 'ble', 'blitt']),
      x.toDe('Butikken åpnes klokka ti.', ['Das Geschäft wird um zehn geöffnet.', 'Der Laden wird um zehn geöffnet.', 'Das Geschäft öffnet um zehn.', 'Der Laden öffnet um zehn.', 'Das Geschäft öffnet um zehn Uhr.', 'Der Laden öffnet um zehn Uhr.', 'Das Geschäft wird um zehn Uhr geöffnet.'], { why: 's-Passiv: åpne → åpnes.', cat: 'other' }),
    ],
  ),
  topic(
    {
      id: 'g-indirekte-tale',
      level: 'B1',
      order: 21,
      title: 'Wiedergeben, was jemand gesagt hat (indirekte Rede)',
      category: 'Nebensätze',
      skillId: 'g.indirect',
      unlockLessonId: 'b1-05',
      rule: 'Einleitung mit „at“ (Aussage) bzw. „om“ (Ja/Nein-Frage) oder Fragewort; Zeitform rückt nach dem Präteritum oft zurück; kein Konjunktiv.',
      explanation: [
        'Aussage: „Hun sa: «Jeg er syk.»“ → „Hun sa at hun var syk.“',
        'Ja/Nein-Frage mit „om“: „Han spurte om jeg kunne komme.“ (Er fragte, ob ich kommen könne.)',
        'W-Frage mit Fragewort + „som“, wenn das Fragewort Subjekt ist: „Hun lurte på hvem som hadde ringt.“',
        'Wortstellung wie im Nebensatz: „ikke“ vor das Verb: „Han sa at han ikke hadde tid.“',
      ],
      contrast: 'Das Deutsche nutzt den Konjunktiv („er sei krank“). Norwegisch hat keinen Konjunktiv: Man verschiebt nur die Zeitform („var syk“).',
      examples: [
        { no: 'Sjefen sa at møtet var flyttet.', de: 'Der Chef sagte, die Besprechung sei verlegt worden.' },
        { no: 'Hun spurte om vi ville ha kaffe.', de: 'Sie fragte, ob wir Kaffee wollten.' },
        { no: 'Jeg lurer på hvor han bor.', de: 'Ich frage mich, wo er wohnt.' },
      ],
      commonErrors: [
        { wrong: 'Han spurte hvis jeg kunne komme.', right: 'Han spurte om jeg kunne komme.', note: '„ob“ = „om“, nicht „hvis“.' },
        { wrong: 'Hun sa at hun hadde ikke tid.', right: 'Hun sa at hun ikke hadde tid.', note: '„ikke“ vor dem Verb im Nebensatz.' },
      ],
    },
    (x) => [
      x.cloze('Han spurte ___ jeg hadde tid.', [['om']], { why: 'Indirekte Ja/Nein-Frage mit „om“ (= ob).', cat: 'subordinate_clause' }, ['om', 'hvis', 'at']),
      x.order('Hun sa at hun ikke kunne komme', { also: ['At hun ikke kunne komme, sa hun'], translation: 'Sie sagte, sie könne nicht kommen.', why: 'Nebensatz: „ikke“ vor dem finiten Verb „kunne“.', cat: 'subordinate_clause', diff: 3 }),
      x.toNo('Er sagte, dass er müde war.', ['Han sa at han var trøtt.', 'Han sa at han var sliten.', 'Han sa han var trøtt.', 'Han sa han var sliten.'], { why: 'Indirekte Rede mit „at“ (darf entfallen); Zeitform Präteritum.', cat: 'subordinate_clause', area: 'writing' }),
    ],
  ),
  topic(
    {
      id: 'g-hypotetisk',
      level: 'B2',
      order: 22,
      title: '„Wenn ich …, würde ich …“ (Konditional)',
      category: 'Zeitformen',
      skillId: 'g.hypothetical',
      unlockLessonId: 'b2-04',
      rule: 'Gegenwart: hvis + Präteritum, … ville/kunne + Infinitiv. Vergangenheit: hvis + hadde + Partizip, … ville/kunne + ha + Partizip.',
      explanation: [
        'Unwahrscheinlich in Gegenwart/Zukunft: „Hvis jeg hadde mer tid, ville jeg lære fransk.“ (Wenn ich mehr Zeit hätte, würde ich Französisch lernen.)',
        'Nicht eingetreten in der Vergangenheit: „Hvis vi hadde planlagt bedre, ville vi ha rukket fristen.“ In der Umgangssprache fällt „ha“ oft weg: „… ville vi rukket fristen.“',
        'Höfliche Vorschläge: „Det kunne vært lurt å …“ (Es wäre vielleicht klug, …), „Jeg ville ha …“ (Ich würde …).',
        'Wie bei allen vorangestellten Nebensätzen: danach V2 – „Hvis …, ville jeg …“.',
      ],
      contrast: 'Deutsch nutzt Konjunktiv II („hätte“, „wäre“, „würde“). Norwegisch nimmt die Präteritumform: „hadde“, „var“, „ville“.',
      examples: [
        { no: 'Hvis jeg var deg, ville jeg søkt på stillingen.', de: 'Wenn ich du wäre, würde ich mich auf die Stelle bewerben.' },
        { no: 'Det hadde vært fint om du kunne sende rapporten i dag.', de: 'Es wäre schön, wenn du den Bericht heute schicken könntest.' },
        { no: 'Hvis vi hadde hatt mer tid, kunne vi testet mer.', de: 'Wenn wir mehr Zeit gehabt hätten, hätten wir mehr testen können.' },
      ],
      commonErrors: [
        { wrong: 'Hvis jeg har tid, ville jeg komme.', right: 'Hvis jeg hadde tid, ville jeg komme.', note: 'Hypothetisch: Präteritum im hvis-Satz.' },
        { wrong: 'Hvis jeg var rik, jeg ville reise.', right: 'Hvis jeg var rik, ville jeg reise.', note: 'Nach dem hvis-Satz kommt zuerst das Verb (V2).' },
      ],
    },
    (x) => [
      x.cloze('Hvis jeg ___ mer penger, ville jeg kjøpt en hytte.', [['hadde']], { why: 'Hypothetisch → Präteritum im hvis-Satz.', cat: 'verb_past' }, ['har', 'hadde', 'ville']),
      // 0.15.4: own sentences – previously identical to lesson b2-04 (duplicate exercises in mixed sessions)
      x.order('Hvis vi hadde mer tid, ville vi reist til Lofoten', { also: ['Vi ville reist til Lofoten hvis vi hadde mer tid'], translation: 'Wenn wir mehr Zeit hätten, würden wir auf die Lofoten reisen.', why: 'Nebensatz vorn → „ville“ direkt danach (V2).', cat: 'word_order_v2', diff: 3 }),
      x.toNo('Es wäre besser, mit der Chefin zu sprechen.', ['Det ville vært bedre å snakke med sjefen.', 'Det hadde vært bedre å snakke med sjefen.', 'Det kunne vært bedre å snakke med sjefen.', 'Det ville ha vært bedre å snakke med sjefen.', 'Det ville vært bedre å snakke med lederen.', 'Det hadde vært bedre å snakke med lederen.'], { why: 'Höflicher Vorschlag: „Det ville/hadde vært bedre å …“.', cat: 'verb_past', area: 'writing', diff: 3 }),
    ],
  ),
];
