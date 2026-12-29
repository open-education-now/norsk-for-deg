/**
 * Fuller grammar explanations (0.27.0, owner's feedback: „Grammatik-Lektionen … mit sehr wenig Inhalt. Personalpronomen
 * wie meg oder dem werden nicht richtig erklärt“). Per topic: tables (explanation paragraphs that start with „|“ are
 * shown as a table on the grammar page), further paragraphs, examples and typical mistakes – appended to the topic.
 * Every German text carries its English version (`GRAMMAR_EN`, used by i18n/content.ts).
 */

export const GRAMMAR_EN: Record<string, string> = {};
/** German text with its English translation. */
export function tr(de: string, en: string): string {
  GRAMMAR_EN[de] = en;
  return de;
}

export interface GrammarMore {
  explanation?: string[];
  examples?: { no: string; de: string }[];
  commonErrors?: { wrong: string; right: string; note: string }[];
}

const ex = (no: string, de: string, en: string): { no: string; de: string } => ({ no, de: tr(de, en) });
const err = (wrong: string, right: string, note: string, en: string): { wrong: string; right: string; note: string } => ({ wrong, right, note: tr(note, en) });

export const GRAMMAR_MORE: Record<string, GrammarMore> = {
  'g-pronomen': {
    explanation: [
      tr(
        '| Person | Subjekt | Objekt | Deutsch |\n| 1. Person Einzahl | jeg | meg | ich – mich, mir |\n| 2. Person Einzahl | du | deg | du – dich, dir |\n| 3. Person (Mann) | han | ham (auch: han) | er – ihn, ihm |\n| 3. Person (Frau) | hun | henne | sie – sie, ihr |\n| 3. Person (Ding) | den / det | den / det | es (en-/ei-Wort / et-Wort) |\n| 1. Person Mehrzahl | vi | oss | wir – uns |\n| 2. Person Mehrzahl | dere | dere | ihr – euch |\n| 3. Person Mehrzahl | de | dem | sie – sie, ihnen |',
        '| Person | Subject | Object | English |\n| 1st person singular | jeg | meg | I – me |\n| 2nd person singular | du | deg | you – you |\n| 3rd person (man) | han | ham (also: han) | he – him |\n| 3rd person (woman) | hun | henne | she – her |\n| 3rd person (thing) | den / det | den / det | it (en/ei word / et word) |\n| 1st person plural | vi | oss | we – us |\n| 2nd person plural | dere | dere | you (plural) – you |\n| 3rd person plural | de | dem | they – them |',
      ),
      tr(
        '**Subjekt oder Objekt?** Das Subjekt tut etwas: „**Jeg** ser Ola.“ Das Objekt bekommt die Handlung ab: „Ola ser **meg**.“ Nach Präpositionen steht immer die Objektform: „til **meg**“, „med **deg**“, „for **oss**“, „hos **dem**“.',
        '**Subject or object?** The subject does something: „**Jeg** ser Ola.“ The object receives the action: „Ola ser **meg**.“ After prepositions you always use the object form: „til **meg**“, „med **deg**“, „for **oss**“, „hos **dem**“.',
      ),
      tr(
        'Norwegisch unterscheidet nicht zwischen „mich“ und „mir“ – beides heißt „meg“: „Hun ser meg.“ (Sie sieht mich.) – „Kan du hjelpe meg?“ (Kannst du mir helfen?) Genauso: deg = dich/dir, ham = ihn/ihm, henne = sie/ihr, dem = sie/ihnen.',
        'Norwegian has only one object form – „meg“ means „me“ in every position: „Hun ser meg.“ (She sees me.) – „Kan du hjelpe meg?“ (Can you help me?) Likewise: deg, ham, henne, oss, dem.',
      ),
      tr(
        '**„sich“ = „seg“** – aber nur in der 3. Person (er, sie, es, sie Plural): „Han vasker seg.“ – „De setter seg.“ In der 1. und 2. Person nimmt man die normale Objektform: „Jeg vasker meg.“ – „Vi setter oss.“ – „Dere setter dere.“',
        '**Reflexive „seg“** – only in the 3rd person (he, she, it, they): „Han vasker seg.“ – „De setter seg.“ In the 1st and 2nd person you use the normal object form: „Jeg vasker meg.“ – „Vi setter oss.“ – „Dere setter dere.“',
      ),
      tr(
        'Merke: Im Gesprochenen hört man oft „dem“ auch als Subjekt („Dem kommer i morgen.“). Schreiben solltest du aber: Subjekt „de“, Objekt „dem“. „ham“ und „han“ sind als Objekt beide richtig; „ham“ ist etwas förmlicher.',
        'Note: in speech you often hear „dem“ as a subject too („Dem kommer i morgen.“). In writing, use subject „de“ and object „dem“. As an object, both „ham“ and „han“ are correct; „ham“ is slightly more formal.',
      ),
    ],
    examples: [
      ex('Kan du hjelpe meg?', 'Kannst du mir helfen?', 'Can you help me?'),
      ex('Jeg ringer deg i kveld.', 'Ich rufe dich heute Abend an.', 'I will call you this evening.'),
      ex('Vi besøker henne på søndag.', 'Wir besuchen sie am Sonntag.', 'We are visiting her on Sunday.'),
      ex('Kommer du med oss?', 'Kommst du mit uns?', 'Are you coming with us?'),
      ex('Jeg snakker med dem i morgen.', 'Ich spreche morgen mit ihnen.', 'I will talk to them tomorrow.'),
      ex('Han vasker seg.', 'Er wäscht sich.', 'He is washing (himself).'),
    ],
    commonErrors: [
      err('Kan du hjelpe jeg?', 'Kan du hjelpe meg?', 'Als Objekt heißt es „meg“, nie „jeg“.', 'As an object it is „meg“, never „jeg“.'),
      err('Hun kommer med vi.', 'Hun kommer med oss.', 'Nach einer Präposition steht die Objektform: „med oss“.', 'After a preposition you use the object form: „med oss“.'),
      err('Han vasker ham.', 'Han vasker seg.', 'Wäscht er sich selbst, heißt es „seg“. „Han vasker ham“ = er wäscht einen anderen Mann.', 'If he washes himself, it is „seg“. „Han vasker ham“ = he washes another man.'),
    ],
  },
  'g-verb-presens': {
    explanation: [
      tr(
        '| Infinitiv | Präsens | Deutsch |\n| å snakke | snakker | sprechen |\n| å bo | bor | wohnen |\n| å gå | går | gehen |\n| å være | er | sein |\n| å ha | har | haben |\n| å gjøre | gjør | machen, tun |\n| å si | sier | sagen |\n| å vite | vet | wissen |\n| å spørre | spør | fragen |\n| å kunne | kan | können |',
        '| Infinitive | Present | English |\n| å snakke | snakker | to speak |\n| å bo | bor | to live |\n| å gå | går | to go, to walk |\n| å være | er | to be |\n| å ha | har | to have |\n| å gjøre | gjør | to do |\n| å si | sier | to say |\n| å vite | vet | to know (a fact) |\n| å spørre | spør | to ask |\n| å kunne | kan | can |',
      ),
      tr(
        'Das Präsens benutzt du für jetzt, für Gewohnheiten („Jeg jobber hver dag.“) und oft auch für die Zukunft: „Jeg kommer i morgen.“ (Ich komme morgen.)',
        'You use the present tense for now, for habits („Jeg jobber hver dag.“) and often for the future too: „Jeg kommer i morgen.“ (I am coming tomorrow.)',
      ),
      tr(
        'Eine eigene Verlaufsform wie im Englischen gibt es nicht: „Hva gjør du?“ – „Jeg leser.“ (Ich lese gerade.) Wer betonen will, dass etwas gerade läuft, sagt „Jeg holder på å lese.“',
        'There is no separate continuous form: „Hva gjør du?“ – „Jeg leser.“ (I am reading.) To stress that something is going on right now, say „Jeg holder på å lese.“',
      ),
    ],
    examples: [
      ex('Vi spiser middag klokka fem.', 'Wir essen um fünf Uhr zu Abend.', 'We have dinner at five.'),
      ex('Hun vet ikke svaret.', 'Sie weiß die Antwort nicht.', 'She does not know the answer.'),
      ex('Jeg holder på å lage mat.', 'Ich koche gerade.', 'I am cooking right now.'),
    ],
    commonErrors: [
      err('Jeg er snakker norsk.', 'Jeg snakker norsk.', 'Kein „er“ vor dem Verb – „snakker“ allein reicht.', 'No „er“ before the verb – „snakker“ alone is enough.'),
      err('Han viter det.', 'Han vet det.', '„å vite“ ist unregelmäßig: vet.', '„å vite“ is irregular: vet.'),
    ],
  },
  'g-negasjon': {
    explanation: [
      tr(
        '| Satz | Wo steht „ikke“? | Beispiel |\n| Hauptsatz | nach dem Verb | Jeg snakker **ikke** fransk. |\n| mit Hilfsverb | nach dem Hilfsverb | Jeg kan **ikke** komme. |\n| Pronomen als Objekt | nach dem Pronomen | Jeg kjenner ham **ikke**. |\n| Frage | nach dem Subjekt | Kommer du **ikke**? |\n| Nebensatz | vor dem Verb | … fordi jeg **ikke** har tid. |',
        '| Sentence | Where does „ikke“ go? | Example |\n| main clause | after the verb | Jeg snakker **ikke** fransk. |\n| with an auxiliary | after the auxiliary | Jeg kan **ikke** komme. |\n| pronoun as object | after the pronoun | Jeg kjenner ham **ikke**. |\n| question | after the subject | Kommer du **ikke**? |\n| subordinate clause | before the verb | … fordi jeg **ikke** har tid. |',
      ),
      tr(
        'Im Nebensatz (nach fordi, at, hvis, når, som …) rückt „ikke“ **vor** das Verb: „Hun sier at hun **ikke kommer**.“ Das gilt auch für „aldri“ und „alltid“.',
        'In a subordinate clause (after fordi, at, hvis, når, som …) „ikke“ moves **in front of** the verb: „Hun sier at hun **ikke kommer**.“ The same goes for „aldri“ and „alltid“.',
      ),
      tr(
        'Weitere Verneinungen: „aldri“ (nie), „ingen“ (kein, keine), „ingenting“ (nichts), „heller ikke“ (auch nicht). „Jeg har **ingen** bil.“ – „Jeg forstår **ingenting**.“ – „Jeg liker **heller ikke** kaffe.“',
        'More negative words: „aldri“ (never), „ingen“ (no, none), „ingenting“ (nothing), „heller ikke“ (not … either). „Jeg har **ingen** bil.“ – „Jeg forstår **ingenting**.“ – „Jeg liker **heller ikke** kaffe.“',
      ),
      tr(
        'Auf eine verneinte Frage antwortet man mit **„jo“**, wenn man widerspricht – wie das deutsche „doch“: „Kommer du ikke?“ – „Jo, jeg kommer!“',
        'To contradict a negative question, answer **„jo“** („yes, I do“): „Kommer du ikke?“ – „Jo, jeg kommer!“',
      ),
    ],
    examples: [
      ex('Jeg drikker ikke kaffe.', 'Ich trinke keinen Kaffee.', 'I do not drink coffee.'),
      ex('Hun sier at hun ikke har tid.', 'Sie sagt, dass sie keine Zeit hat.', 'She says that she has no time.'),
      ex('Har du ikke sett filmen? – Jo!', 'Hast du den Film nicht gesehen? – Doch!', 'Haven’t you seen the film? – Yes, I have!'),
      ex('Vi har ingen barn.', 'Wir haben keine Kinder.', 'We have no children.'),
    ],
    commonErrors: [
      err('Hun sier at hun kommer ikke.', 'Hun sier at hun ikke kommer.', 'Im Nebensatz steht „ikke“ vor dem Verb.', 'In a subordinate clause „ikke“ comes before the verb.'),
      err('Kommer du ikke? – Ja!', 'Kommer du ikke? – Jo!', 'Widerspruch auf eine verneinte Frage: „jo“ (doch).', 'Contradicting a negative question: „jo“.'),
    ],
  },
  'g-genus': {
    explanation: [
      tr(
        '| Genus | Artikel | Beispiele |\n| maskulin | en | en bil, en stol, en gutt |\n| feminin | ei (oder en) | ei bok, ei jente, ei seng |\n| neutrum | et | et hus, et bord, et eple |',
        '| Gender | Article | Examples |\n| masculine | en | en bil, en stol, en gutt |\n| feminine | ei (or en) | ei bok, ei jente, ei seng |\n| neuter | et | et hus, et bord, et eple |',
      ),
      tr(
        'Das Genus musst du mit jedem Wort mitlernen – es passt oft nicht zum Deutschen: „et bord“ (der Tisch), „ei jente“ (das Mädchen), „en bil“ (das Auto).',
        'You have to learn the gender with every word – there is no reliable rule: „et bord“ (table), „ei jente“ (girl), „en bil“ (car).',
      ),
      tr(
        'Tipp: Lerne Wörter immer mit Artikel, also nicht „bil“, sondern „en bil“. Wenn du unsicher bist, nimm „en“ – das ist am häufigsten und bei femininen Wörtern ebenfalls richtig.',
        'Tip: always learn words with their article – not „bil“ but „en bil“. If you are unsure, use „en“ – it is the most common and also correct for feminine words.',
      ),
      tr(
        'Das Genus bestimmt auch andere Wörter: „en stor bil“, aber „et stort hus“; „bilen min“, aber „huset mitt“.',
        'The gender also changes other words: „en stor bil“ but „et stort hus“; „bilen min“ but „huset mitt“.',
      ),
    ],
    examples: [
      ex('en stol, ei seng, et bord', 'ein Stuhl, ein Bett, ein Tisch', 'a chair, a bed, a table'),
      ex('Vi har en hund og et hus på landet.', 'Wir haben einen Hund und ein Haus auf dem Land.', 'We have a dog and a house in the country.'),
    ],
    commonErrors: [err('en bord', 'et bord', '„bord“ ist ein et-Wort, obwohl es im Deutschen „der Tisch“ heißt.', '„bord“ is an et word.')],
  },
  'g-bestemt': {
    explanation: [
      tr(
        '| | en-Wort | ei-Wort | et-Wort |\n| unbestimmt | en bil | ei bok | et hus |\n| bestimmt | bilen | boka (auch: boken) | huset |\n| Mehrzahl | biler | bøker | hus |\n| Mehrzahl bestimmt | bilene | bøkene | husene |',
        '| | en word | ei word | et word |\n| indefinite | en bil | ei bok | et hus |\n| definite | bilen | boka (also: boken) | huset |\n| plural | biler | bøker | hus |\n| plural definite | bilene | bøkene | husene |',
      ),
      tr(
        'Der bestimmte Artikel wird ans Wort **angehängt**: „en bil“ (ein Auto) → „bilen“ (das Auto), „et hus“ → „huset“. Wörter auf -e verlieren dabei ein e: „ei jente“ → „jenta“, „et eple“ → „eplet“.',
        'The definite article is **added to the end** of the word: „en bil“ (a car) → „bilen“ (the car), „et hus“ → „huset“. Words ending in -e lose one e: „ei jente“ → „jenta“, „et eple“ → „eplet“.',
      ),
      tr(
        '**Doppelte Bestimmtheit:** Steht ein Adjektiv davor, kommt zusätzlich „den/det/de“ nach vorne: „den store bilen“ (das große Auto), „det nye huset“, „de gamle bøkene“.',
        '**Double definiteness:** with an adjective in front, „den/det/de“ is added at the beginning as well: „den store bilen“ (the big car), „det nye huset“, „de gamle bøkene“.',
      ),
    ],
    examples: [
      ex('Bilen står ute.', 'Das Auto steht draußen.', 'The car is outside.'),
      ex('Hvor er boka mi?', 'Wo ist mein Buch?', 'Where is my book?'),
      ex('Det nye huset er stort.', 'Das neue Haus ist groß.', 'The new house is big.'),
    ],
    commonErrors: [
      err('den bil', 'bilen', 'Ohne Adjektiv: nur die Endung, kein „den“ davor.', 'Without an adjective: only the ending, no „den“ in front.'),
      err('den store bil', 'den store bilen', 'Mit Adjektiv: „den“ vorne UND -en hinten.', 'With an adjective: „den“ in front AND -en at the end.'),
    ],
  },
  'g-plural': {
    explanation: [
      tr(
        '| Typ | Einzahl | Mehrzahl | Mehrzahl bestimmt |\n| die meisten Wörter | en bil | biler | bilene |\n| kurze et-Wörter (eine Silbe) | et hus | hus | husene |\n| längere et-Wörter | et eple | epler | eplene |\n| Wörter auf -er | en lærer | lærere | lærerne |\n| unregelmäßig | en mann | menn | mennene |\n| unregelmäßig | ei bok | bøker | bøkene |\n| unregelmäßig | et barn | barn | barna |',
        '| Type | Singular | Plural | Plural definite |\n| most words | en bil | biler | bilene |\n| short et words (one syllable) | et hus | hus | husene |\n| longer et words | et eple | epler | eplene |\n| words in -er | en lærer | lærere | lærerne |\n| irregular | en mann | menn | mennene |\n| irregular | ei bok | bøker | bøkene |\n| irregular | et barn | barn | barna |',
      ),
      tr(
        'Grundregel: Mehrzahl mit **-er**, bestimmte Mehrzahl mit **-ene**. Einsilbige et-Wörter bekommen in der unbestimmten Mehrzahl **keine** Endung: „et hus – mange hus“.',
        'Basic rule: plural with **-er**, definite plural with **-ene**. One-syllable et words get **no** ending in the indefinite plural: „et hus – mange hus“.',
      ),
      tr(
        'Wichtige Ausnahmen lernst du am besten auswendig: mann – menn, bok – bøker, fot – føtter, hånd – hender, barn – barn – barna, sko – sko.',
        'Learn the most important exceptions by heart: mann – menn, bok – bøker, fot – føtter, hånd – hender, barn – barn – barna, sko – sko.',
      ),
    ],
    examples: [
      ex('Vi har to barn.', 'Wir haben zwei Kinder.', 'We have two children.'),
      ex('Husene i gata er gamle.', 'Die Häuser in der Straße sind alt.', 'The houses in the street are old.'),
      ex('Lærerne er på møte.', 'Die Lehrer sind in einer Besprechung.', 'The teachers are in a meeting.'),
    ],
    commonErrors: [
      err('to huser', 'to hus', 'Kurze et-Wörter: Mehrzahl ohne Endung.', 'Short et words: plural without an ending.'),
      err('mange mann', 'mange menn', '„mann“ hat eine unregelmäßige Mehrzahl.', '„mann“ has an irregular plural.'),
    ],
  },
  'g-adjektiv': {
    explanation: [
      tr(
        '| | en-/ei-Wort | et-Wort | Mehrzahl |\n| unbestimmt | en stor bil | et stort hus | store biler |\n| bestimmt | den store bilen | det store huset | de store bilene |\n| nach „er“ | Bilen er stor. | Huset er stort. | Bilene er store. |',
        '| | en/ei word | et word | plural |\n| indefinite | en stor bil | et stort hus | store biler |\n| definite | den store bilen | det store huset | de store bilene |\n| after „er“ | Bilen er stor. | Huset er stort. | Bilene er store. |',
      ),
      tr(
        'Das Adjektiv richtet sich nach dem Nomen: **-t** bei et-Wörtern, **-e** in der Mehrzahl und in der bestimmten Form. Das gilt auch hinter „er“: „Huset er stort.“ – „Husene er store.“',
        'The adjective agrees with the noun: **-t** with et words, **-e** in the plural and in the definite form. This also applies after „er“: „Huset er stort.“ – „Husene er store.“',
      ),
      tr(
        'Ausnahmen: Adjektive auf -ig und die meisten auf -sk bekommen kein -t („et viktig møte“, „et norsk ord“). Einige ändern sich nie („moderne“, „bra“). „liten“ ist unregelmäßig: en liten bil, ei lita jente, et lite hus, små biler.',
        'Exceptions: adjectives ending in -ig and most in -sk get no -t („et viktig møte“, „et norsk ord“). Some never change („moderne“, „bra“). „liten“ is irregular: en liten bil, ei lita jente, et lite hus, små biler.',
      ),
    ],
    examples: [
      ex('Jeg har en ny jobb.', 'Ich habe einen neuen Job.', 'I have a new job.'),
      ex('Det er et lite rom.', 'Das ist ein kleines Zimmer.', 'It is a small room.'),
      ex('De små barna sover.', 'Die kleinen Kinder schlafen.', 'The small children are asleep.'),
    ],
    commonErrors: [
      err('et stor hus', 'et stort hus', 'et-Wort → Adjektiv mit -t.', 'et word → adjective with -t.'),
      err('Bilene er stor.', 'Bilene er store.', 'Mehrzahl → -e, auch nach „er“.', 'Plural → -e, also after „er“.'),
    ],
  },
  'g-possessiv': {
    explanation: [
      tr(
        '| | en-Wort | ei-Wort | et-Wort | Mehrzahl |\n| mein | min | mi | mitt | mine |\n| dein | din | di | ditt | dine |\n| sein/ihr (eigenes) | sin | si | sitt | sine |\n| unser | vår | vår | vårt | våre |\n| euer | deres | deres | deres | deres |',
        '| | en word | ei word | et word | plural |\n| my | min | mi | mitt | mine |\n| your | din | di | ditt | dine |\n| his/her own | sin | si | sitt | sine |\n| our | vår | vår | vårt | våre |\n| your (plural) | deres | deres | deres | deres |',
      ),
      tr(
        'Meist steht das Possessiv **hinter** dem Nomen, das dann bestimmt ist: „bilen min“ (mein Auto), „huset vårt“ (unser Haus). Vor dem Nomen („min bil“) klingt es betont oder förmlich.',
        'The possessive usually comes **after** the noun, which is then definite: „bilen min“ (my car), „huset vårt“ (our house). In front of the noun („min bil“) it sounds emphatic or formal.',
      ),
      tr(
        '„hans“ (sein), „hennes“ (ihr) und „deres“ (ihr/euer) ändern sich nie: „bilen hans“, „huset hennes“, „barna deres“.',
        '„hans“ (his), „hennes“ (her) and „deres“ (their/your) never change: „bilen hans“, „huset hennes“, „barna deres“.',
      ),
      tr(
        '**sin/si/sitt/sine** zeigt zurück auf das Subjekt desselben Satzes: „Per vasker bilen **sin**.“ (sein eigenes Auto) – „Per vasker bilen **hans**.“ (das Auto eines anderen Mannes). Im Deutschen ist beides „sein“.',
        '**sin/si/sitt/sine** refers back to the subject of the same sentence: „Per vasker bilen **sin**.“ (his own car) – „Per vasker bilen **hans**.“ (another man’s car).',
      ),
    ],
    examples: [
      ex('Hvor er nøklene mine?', 'Wo sind meine Schlüssel?', 'Where are my keys?'),
      ex('Kari besøker moren sin.', 'Kari besucht ihre (eigene) Mutter.', 'Kari is visiting her (own) mother.'),
      ex('Huset vårt er gult.', 'Unser Haus ist gelb.', 'Our house is yellow.'),
    ],
    commonErrors: [
      err('huset min', 'huset mitt', '„hus“ ist ein et-Wort → „mitt“.', '„hus“ is an et word → „mitt“.'),
      err('Ola liker jobben hans.', 'Ola liker jobben sin.', 'Meint man Olas eigene Arbeit, heißt es „sin“.', 'If you mean Ola’s own job, it is „sin“.'),
    ],
  },
  'g-preposisjoner': {
    explanation: [
      tr(
        '| Präposition | Bedeutung | Beispiele |\n| i | in (Länder, Städte, Räume, Monate) | i Norge, i Oslo, i stua, i juli |\n| på | auf, an; bei vielen Orten | på bordet, på jobb, på kino, på skolen |\n| til | zu, nach (Richtung) | til Bergen, til legen |\n| fra | aus, von | fra Tyskland, fra jobb |\n| med | mit | med bussen, med deg |\n| hos | bei (Personen) | hos legen, hos meg |\n| om | über; in (Zeit) | om Norge, om en uke |',
        '| Preposition | Meaning | Examples |\n| i | in (countries, cities, rooms, months) | i Norge, i Oslo, i stua, i juli |\n| på | on, at; with many places | på bordet, på jobb, på kino, på skolen |\n| til | to (direction) | til Bergen, til legen |\n| fra | from | fra Tyskland, fra jobb |\n| med | with | med bussen, med deg |\n| hos | at (someone’s place) | hos legen, hos meg |\n| om | about; in (time) | om Norge, om en uke |',
      ),
      tr(
        '„i“ und „på“ folgen eher Gewohnheiten als festen Regeln. Faustregel: **i** für Länder, Städte und geschlossene Räume, **på** für Oberflächen, Inseln und viele Orte, an denen man etwas tut: „på skolen“, „på jobb“, „på butikken“, „på kino“.',
        '„i“ and „på“ follow habits more than fixed rules. Rule of thumb: **i** for countries, cities and enclosed rooms, **på** for surfaces, islands and many places where you do something: „på skolen“, „på jobb“, „på butikken“, „på kino“.',
      ),
      tr(
        'Bei Zeitangaben: „i juli“, „i 2024“, „i helgen“ (am Wochenende), aber „på mandag“ (am Montag), „om morgenen“ (morgens), „om en uke“ (in einer Woche), „for to år siden“ (vor zwei Jahren).',
        'With time expressions: „i juli“, „i 2024“, „i helgen“ (at the weekend), but „på mandag“ (on Monday), „om morgenen“ (in the morning), „om en uke“ (in a week), „for to år siden“ (two years ago).',
      ),
    ],
    examples: [
      ex('Jeg bor i Tromsø, men jobber på et sykehus.', 'Ich wohne in Tromsø, arbeite aber in einem Krankenhaus.', 'I live in Tromsø but work at a hospital.'),
      ex('Vi drar til Bergen med toget.', 'Wir fahren mit dem Zug nach Bergen.', 'We are going to Bergen by train.'),
      ex('Hun er hos tannlegen.', 'Sie ist beim Zahnarzt.', 'She is at the dentist’s.'),
    ],
    commonErrors: [
      err('Jeg er i jobb.', 'Jeg er på jobb.', 'Arbeitsplatz → „på jobb“.', 'Workplace → „på jobb“.'),
      err('Vi kommer på juli.', 'Vi kommer i juli.', 'Monate → „i“.', 'Months → „i“.'),
    ],
  },
  'g-modalverb': {
    explanation: [
      tr(
        '| Infinitiv | Präsens | Bedeutung |\n| å kunne | kan | können |\n| å måtte | må | müssen |\n| å ville | vil | wollen |\n| å skulle | skal | sollen; werden (Plan) |\n| å burde | bør | sollte |\n| å få | får | dürfen; bekommen |',
        '| Infinitive | Present | Meaning |\n| å kunne | kan | can |\n| å måtte | må | must, have to |\n| å ville | vil | want |\n| å skulle | skal | shall; will (plan) |\n| å burde | bør | should |\n| å få | får | may, be allowed to; get |',
      ),
      tr(
        'Nach einem Modalverb folgt der Infinitiv **ohne „å“**: „Jeg kan svømme.“ – nicht „Jeg kan å svømme.“',
        'After a modal verb, the infinitive comes **without „å“**: „Jeg kan svømme.“ – not „Jeg kan å svømme.“',
      ),
      tr(
        'Achtung, falsche Freunde: „Jeg vil …“ heißt „ich will“, nicht „ich werde“. Für Pläne sagt man „skal“: „Jeg skal reise i morgen.“ „Du må ikke …“ bedeutet „du darfst nicht“; „du musst nicht“ heißt „du trenger ikke å …“.',
        'Careful: „Jeg vil …“ means „I want“, not „I will“. For plans use „skal“: „Jeg skal reise i morgen.“ „Du må ikke …“ means „you must not“; „you don’t have to“ is „du trenger ikke å …“.',
      ),
    ],
    examples: [
      ex('Jeg må jobbe i morgen.', 'Ich muss morgen arbeiten.', 'I have to work tomorrow.'),
      ex('Du bør gå til legen.', 'Du solltest zum Arzt gehen.', 'You should see a doctor.'),
      ex('Får jeg sitte her?', 'Darf ich hier sitzen?', 'May I sit here?'),
      ex('Du trenger ikke å komme.', 'Du musst nicht kommen.', 'You don’t have to come.'),
    ],
    commonErrors: [
      err('Jeg kan å snakke norsk.', 'Jeg kan snakke norsk.', 'Nach Modalverben steht kein „å“.', 'No „å“ after modal verbs.'),
      err('Jeg vil reise i morgen (= ich werde).', 'Jeg skal reise i morgen.', 'Für einen Plan nimmt man „skal“.', 'For a plan, use „skal“.'),
    ],
  },
  'g-v2': {
    explanation: [
      tr(
        '| Platz 1 | Platz 2: Verb | Subjekt | Rest |\n| Jeg | spiser | – | frokost klokka sju. |\n| Klokka sju | spiser | jeg | frokost. |\n| I dag | jobber | hun | hjemme. |\n| Hvorfor | kommer | du | ikke? |',
        '| Position 1 | Position 2: verb | Subject | Rest |\n| Jeg | spiser | – | frokost klokka sju. |\n| Klokka sju | spiser | jeg | frokost. |\n| I dag | jobber | hun | hjemme. |\n| Hvorfor | kommer | du | ikke? |',
      ),
      tr(
        'Was auch immer am Satzanfang steht – eine Zeit, ein Ort, ein Objekt –, das Verb kommt **direkt danach**, das Subjekt rutscht dahinter. Das ist wie im Deutschen: „Heute arbeitet sie.“',
        'Whatever comes first in the sentence – a time, a place, an object – the verb comes **right after it**, and the subject moves behind the verb: „I dag jobber hun.“',
      ),
      tr(
        '„ikke“ und andere kurze Adverbien stehen hinter dem Subjekt, wenn dieses hinter dem Verb steht: „I dag jobber hun **ikke**.“ Im Nebensatz gilt die V2-Regel nicht: „… fordi hun **ikke jobber** i dag.“',
        '„ikke“ and other short adverbs come after the subject when the subject follows the verb: „I dag jobber hun **ikke**.“ The V2 rule does not apply in subordinate clauses: „… fordi hun **ikke jobber** i dag.“',
      ),
    ],
    examples: [
      ex('På lørdag spiller vi fotball.', 'Am Samstag spielen wir Fußball.', 'On Saturday we play football.'),
      ex('Etter jobb handler jeg mat.', 'Nach der Arbeit kaufe ich Lebensmittel ein.', 'After work I buy groceries.'),
    ],
    commonErrors: [
      err('I dag jeg jobber.', 'I dag jobber jeg.', 'Das Verb steht an 2. Stelle.', 'The verb is in second position.'),
      err('Etter skolen vi spiser.', 'Etter skolen spiser vi.', 'Zeitangabe vorne → Verb, dann Subjekt.', 'Time first → verb, then subject.'),
    ],
  },
  'g-sporsmal': {
    explanation: [
      tr(
        '| Fragewort | Bedeutung | Beispiel |\n| hva | was | Hva heter du? |\n| hvem | wer | Hvem er det? |\n| hvor | wo | Hvor bor du? |\n| hvor … fra | woher | Hvor kommer du fra? |\n| hvordan | wie | Hvordan har du det? |\n| når | wann | Når kommer bussen? |\n| hvorfor | warum | Hvorfor lærer du norsk? |\n| hvilken / hvilket / hvilke | welcher / welches / welche | Hvilken buss tar du? |\n| hvor mye / hvor mange | wie viel / wie viele | Hvor mye koster det? |',
        '| Question word | Meaning | Example |\n| hva | what | Hva heter du? |\n| hvem | who | Hvem er det? |\n| hvor | where | Hvor bor du? |\n| hvor … fra | where … from | Hvor kommer du fra? |\n| hvordan | how | Hvordan har du det? |\n| når | when | Når kommer bussen? |\n| hvorfor | why | Hvorfor lærer du norsk? |\n| hvilken / hvilket / hvilke | which | Hvilken buss tar du? |\n| hvor mye / hvor mange | how much / how many | Hvor mye koster det? |',
      ),
      tr(
        'Ja/Nein-Fragen beginnen mit dem Verb: „**Snakker** du norsk?“ W-Fragen: Fragewort – Verb – Subjekt: „Hvor **bor** du?“',
        'Yes/no questions start with the verb: „**Snakker** du norsk?“ Wh-questions: question word – verb – subject: „Hvor **bor** du?“',
      ),
      tr(
        'Präpositionen wandern gern ans Satzende: „Hvor kommer du **fra**?“ (Woher kommst du?), „Hva tenker du **på**?“ (Woran denkst du?), „Hvem snakker du **med**?“ (Mit wem sprichst du?)',
        'Prepositions like to go to the end: „Hvor kommer du **fra**?“ (Where are you from?), „Hva tenker du **på**?“ (What are you thinking about?), „Hvem snakker du **med**?“ (Who are you talking to?)',
      ),
    ],
    examples: [
      ex('Hvem snakker du med?', 'Mit wem sprichst du?', 'Who are you talking to?'),
      ex('Hvor mange barn har dere?', 'Wie viele Kinder habt ihr?', 'How many children do you have?'),
    ],
    commonErrors: [
      err('Hvor du bor?', 'Hvor bor du?', 'Nach dem Fragewort kommt sofort das Verb.', 'The verb comes right after the question word.'),
      err('Fra hvor kommer du?', 'Hvor kommer du fra?', 'Die Präposition steht meist am Ende.', 'The preposition usually goes at the end.'),
    ],
  },
  'g-perfektum': {
    explanation: [
      tr(
        '| Gruppe | Infinitiv | Präteritum | Perfekt |\n| 1: -et | å jobbe | jobbet | har jobbet |\n| 2: -te | å lese | leste | har lest |\n| 3: -de | å prøve | prøvde | har prøvd |\n| 4: -dde | å bo | bodde | har bodd |\n| unregelmäßig | å gå | gikk | har gått |\n| unregelmäßig | å være | var | har vært |\n| unregelmäßig | å se | så | har sett |',
        '| Group | Infinitive | Past | Perfect |\n| 1: -et | å jobbe | jobbet | har jobbet |\n| 2: -te | å lese | leste | har lest |\n| 3: -de | å prøve | prøvde | har prøvd |\n| 4: -dde | å bo | bodde | har bodd |\n| irregular | å gå | gikk | har gått |\n| irregular | å være | var | har vært |\n| irregular | å se | så | har sett |',
      ),
      tr(
        'Das Perfekt wird **immer mit „har“** gebildet – auch bei Bewegungsverben, wo das Deutsche „sein“ nimmt: „Jeg **har** reist.“ (Ich **bin** gereist.)',
        'The perfect is **always formed with „har“**, also with verbs of movement: „Jeg **har** reist.“ (I have travelled.)',
      ),
      tr(
        'Perfekt, wenn etwas Vergangenes für jetzt wichtig ist oder keine genaue Zeit genannt wird: „Jeg har vært i Bergen.“ Mit einer genauen Zeit in der Vergangenheit nimmt man das Präteritum: „Jeg var i Bergen i fjor.“',
        'Use the perfect when something past matters now or no exact time is given: „Jeg har vært i Bergen.“ With an exact time in the past, use the simple past: „Jeg var i Bergen i fjor.“',
      ),
    ],
    examples: [
      ex('Har du spist?', 'Hast du gegessen?', 'Have you eaten?'),
      ex('Vi har bodd her i tre år.', 'Wir wohnen seit drei Jahren hier.', 'We have lived here for three years.'),
    ],
    commonErrors: [
      err('Jeg er reist til Oslo.', 'Jeg har reist til Oslo.', 'Perfekt mit „har“.', 'Perfect with „har“.'),
      err('Jeg har vært i Bergen i fjor.', 'Jeg var i Bergen i fjor.', 'Genaue Zeit in der Vergangenheit → Präteritum.', 'Exact time in the past → simple past.'),
    ],
  },
  'g-leddsetning': {
    explanation: [
      tr(
        '| Bindewort | Bedeutung | Beispiel |\n| at | dass | Jeg tror at hun kommer. |\n| fordi | weil | Jeg blir hjemme fordi jeg er syk. |\n| hvis | wenn, falls | Hvis det regner, tar vi bussen. |\n| når | wenn (immer wenn, sobald) | Når jeg kommer hjem, lager jeg mat. |\n| da | als (einmal in der Vergangenheit) | Da jeg kom til Norge, snakket jeg ikke norsk. |\n| selv om | obwohl | Hun jobber selv om hun er sliten. |\n| om | ob | Jeg vet ikke om han kommer. |',
        '| Conjunction | Meaning | Example |\n| at | that | Jeg tror at hun kommer. |\n| fordi | because | Jeg blir hjemme fordi jeg er syk. |\n| hvis | if | Hvis det regner, tar vi bussen. |\n| når | when (whenever, as soon as) | Når jeg kommer hjem, lager jeg mat. |\n| da | when (one event in the past) | Da jeg kom til Norge, snakket jeg ikke norsk. |\n| selv om | although | Hun jobber selv om hun er sliten. |\n| om | whether | Jeg vet ikke om han kommer. |',
      ),
      tr(
        'Im Nebensatz steht das Verb **nicht am Ende** wie im Deutschen, sondern direkt hinter dem Subjekt: „… fordi jeg **er** syk.“ (… weil ich krank **bin**.)',
        'In a subordinate clause the verb comes right after the subject: „… fordi jeg **er** syk.“ (… because I am ill.)',
      ),
      tr(
        'Kurze Wörter wie „ikke“, „alltid“, „aldri“ stehen im Nebensatz **vor** dem Verb: „… fordi jeg **ikke har** tid.“ Beginnt der Satz mit dem Nebensatz, folgt im Hauptsatz sofort das Verb: „Hvis det regner, **tar** vi bussen.“',
        'Short words like „ikke“, „alltid“, „aldri“ go **before** the verb in a subordinate clause: „… fordi jeg **ikke har** tid.“ If the sentence starts with the subordinate clause, the main clause continues with the verb: „Hvis det regner, **tar** vi bussen.“',
      ),
    ],
    examples: [
      ex('Jeg vet at du har rett.', 'Ich weiß, dass du recht hast.', 'I know that you are right.'),
      ex('Når jeg kommer hjem, lager jeg mat.', 'Wenn ich nach Hause komme, koche ich.', 'When I get home, I cook.'),
    ],
    commonErrors: [
      err('… fordi jeg syk er.', '… fordi jeg er syk.', 'Das Verb steht nicht am Ende wie im Deutschen.', 'The verb does not go to the end.'),
      err('… fordi jeg har ikke tid.', '… fordi jeg ikke har tid.', 'Im Nebensatz steht „ikke“ vor dem Verb.', 'In a subordinate clause „ikke“ comes before the verb.'),
    ],
  },
  'g-preteritum': {
    explanation: [
      tr(
        '| Infinitiv | Präteritum | Perfekt | Deutsch |\n| å være | var | har vært | sein |\n| å ha | hadde | har hatt | haben |\n| å gå | gikk | har gått | gehen |\n| å komme | kom | har kommet | kommen |\n| å se | så | har sett | sehen |\n| å si | sa | har sagt | sagen |\n| å gjøre | gjorde | har gjort | machen |\n| å få | fikk | har fått | bekommen |\n| å ta | tok | har tatt | nehmen |\n| å drikke | drakk | har drukket | trinken |\n| å skrive | skrev | har skrevet | schreiben |\n| å sitte | satt | har sittet | sitzen |',
        '| Infinitive | Past | Perfect | English |\n| å være | var | har vært | to be |\n| å ha | hadde | har hatt | to have |\n| å gå | gikk | har gått | to go |\n| å komme | kom | har kommet | to come |\n| å se | så | har sett | to see |\n| å si | sa | har sagt | to say |\n| å gjøre | gjorde | har gjort | to do |\n| å få | fikk | har fått | to get |\n| å ta | tok | har tatt | to take |\n| å drikke | drakk | har drukket | to drink |\n| å skrive | skrev | har skrevet | to write |\n| å sitte | satt | har sittet | to sit |',
      ),
      tr(
        'Das Präteritum erzählt abgeschlossene Ereignisse, oft mit Zeitangabe: „I går **var** jeg på kino.“ In Erzählungen und Nachrichten ist es die wichtigste Zeitform.',
        'The simple past tells about finished events, often with a time expression: „I går **var** jeg på kino.“ It is the main tense in stories and the news.',
      ),
    ],
    examples: [
      ex('I fjor flyttet vi til Norge.', 'Letztes Jahr sind wir nach Norwegen gezogen.', 'Last year we moved to Norway.'),
      ex('Hun kom hjem klokka sju.', 'Sie kam um sieben nach Hause.', 'She came home at seven.'),
    ],
    commonErrors: [err('Han drikket kaffe i går.', 'Han drakk kaffe i går.', '„drikke“ ist unregelmäßig: drakk.', '„drikke“ is irregular: drakk.')],
  },
  'g-refleksiv': {
    explanation: [
      tr(
        '| Person | Pronomen | Beispiel |\n| jeg | meg | Jeg setter meg. |\n| du | deg | Du setter deg. |\n| han / hun / den / det | seg | Hun setter seg. |\n| vi | oss | Vi setter oss. |\n| dere | dere | Dere setter dere. |\n| de | seg | De setter seg. |',
        '| Person | Pronoun | Example |\n| jeg | meg | Jeg setter meg. |\n| du | deg | Du setter deg. |\n| han / hun / den / det | seg | Hun setter seg. |\n| vi | oss | Vi setter oss. |\n| dere | dere | Dere setter dere. |\n| de | seg | De setter seg. |',
      ),
      tr(
        'Häufige reflexive Verben: glede seg (sich freuen), sette seg (sich setzen), kle på seg (sich anziehen), føle seg (sich fühlen), skynde seg (sich beeilen). Manche sind im Deutschen nicht reflexiv: „legge seg“ = ins Bett gehen, „gifte seg“ = heiraten.',
        'Common reflexive verbs: glede seg (look forward), sette seg (sit down), kle på seg (get dressed), føle seg (feel), skynde seg (hurry). Some are not reflexive in English: „legge seg“ = go to bed, „gifte seg“ = get married.',
      ),
    ],
    examples: [
      ex('Vi gleder oss til ferien.', 'Wir freuen uns auf die Ferien.', 'We are looking forward to the holidays.'),
      ex('Barna legger seg klokka åtte.', 'Die Kinder gehen um acht ins Bett.', 'The children go to bed at eight.'),
    ],
  },
  'g-komparasjon': {
    explanation: [
      tr(
        '| Grundform | Komparativ | Superlativ | Deutsch |\n| stor | større | størst | groß |\n| liten | mindre | minst | klein |\n| god / bra | bedre | best | gut |\n| dårlig | verre | verst | schlecht |\n| gammel | eldre | eldst | alt |\n| ung | yngre | yngst | jung |\n| mange | flere | flest | viele |\n| mye | mer | mest | viel |\n| billig | billigere | billigst | billig |\n| interessant | mer interessant | mest interessant | interessant |',
        '| Base form | Comparative | Superlative | English |\n| stor | større | størst | big |\n| liten | mindre | minst | small |\n| god / bra | bedre | best | good |\n| dårlig | verre | verst | bad |\n| gammel | eldre | eldst | old |\n| ung | yngre | yngst | young |\n| mange | flere | flest | many |\n| mye | mer | mest | much |\n| billig | billigere | billigst | cheap |\n| interessant | mer interessant | mest interessant | interesting |',
      ),
      tr(
        'Regel: **-ere** und **-est**. Lange Adjektive und Wörter auf -isk nehmen „mer“ und „mest“: „mer praktisk“, „mest typisk“. Vergleich mit „enn“: „Hun er eldre **enn** meg.“ Gleichheit mit „like … som“: „Han er like høy som broren sin.“',
        'Rule: **-ere** and **-est**. Long adjectives and words ending in -isk use „mer“ and „mest“: „mer praktisk“, „mest typisk“. Comparison with „enn“: „Hun er eldre **enn** meg.“ Equality with „like … som“: „Han er like høy som broren sin.“',
      ),
    ],
    examples: [
      ex('Oslo er større enn Bergen.', 'Oslo ist größer als Bergen.', 'Oslo is bigger than Bergen.'),
      ex('Det er den beste kaffen i byen.', 'Das ist der beste Kaffee der Stadt.', 'That is the best coffee in town.'),
    ],
  },
  'g-framtid': {
    explanation: [
      tr(
        '| Form | Bedeutung | Beispiel |\n| skal + Infinitiv | Plan, Absicht | Jeg skal besøke mormor i helgen. |\n| kommer til å + Infinitiv | Vorhersage | Det kommer til å regne. |\n| vil + Infinitiv | Vermutung (eher förmlich) | Det vil bli kaldt i morgen. |\n| Präsens + Zeitangabe | feste Zukunft | Toget går klokka åtte. |',
        '| Form | Meaning | Example |\n| skal + infinitive | plan, intention | Jeg skal besøke mormor i helgen. |\n| kommer til å + infinitive | prediction | Det kommer til å regne. |\n| vil + infinitive | assumption (rather formal) | Det vil bli kaldt i morgen. |\n| present + time expression | fixed future | Toget går klokka åtte. |',
      ),
      tr(
        'Im Alltag reicht oft das Präsens mit einer Zeitangabe: „Jeg kommer i morgen.“ „skal“ nimmt man, wenn man etwas vorhat, „kommer til å“, wenn man etwas erwartet, das man nicht selbst plant.',
        'In everyday speech the present tense with a time expression is often enough: „Jeg kommer i morgen.“ Use „skal“ for something you plan, „kommer til å“ for something you expect but do not plan yourself.',
      ),
    ],
    examples: [
      ex('Vi skal flytte i august.', 'Wir ziehen im August um.', 'We are moving in August.'),
      ex('Du kommer til å like Norge.', 'Norwegen wird dir gefallen.', 'You are going to like Norway.'),
    ],
  },
  'g-relativ': {
    explanation: [
      tr(
        '| Satz | Erklärung |\n| Mannen **som** bor der, er lege. | „som“ ist Subjekt im Relativsatz – muss stehen |\n| Boka (**som**) jeg leser, er spennende. | „som“ ist Objekt – darf wegfallen |\n| Byen (**som**) jeg kommer **fra**, er liten. | die Präposition steht am Ende |',
        '| Sentence | Explanation |\n| Mannen **som** bor der, er lege. | „som“ is the subject of the relative clause – must be there |\n| Boka (**som**) jeg leser, er spennende. | „som“ is the object – can be left out |\n| Byen (**som**) jeg kommer **fra**, er liten. | the preposition goes at the end |',
      ),
      tr(
        '„som“ ist das einzige Relativpronomen – es ändert sich nie (der, die, das, den, dem …). Im Relativsatz steht „ikke“ vor dem Verb: „en bil som **ikke** starter“.',
        '„som“ is the only relative pronoun – it never changes. In the relative clause „ikke“ comes before the verb: „en bil som **ikke** starter“.',
      ),
    ],
    examples: [
      ex('Kvinnen som snakker, er sjefen min.', 'Die Frau, die spricht, ist meine Chefin.', 'The woman who is speaking is my boss.'),
      ex('Huset vi kjøpte, er gammelt.', 'Das Haus, das wir gekauft haben, ist alt.', 'The house we bought is old.'),
    ],
  },
  'g-passiv': {
    explanation: [
      tr(
        '| Form | Bildung | Beispiel |\n| s-Passiv | Infinitiv + s | Brevet sendes i dag. |\n| bli-Passiv | blir + Partizip | Brevet blir sendt i dag. |\n| Vergangenheit | ble + Partizip | Brevet ble sendt i går. |\n| Perfekt | har blitt + Partizip | Brevet har blitt sendt. |',
        '| Form | How to form it | Example |\n| s-passive | infinitive + s | Brevet sendes i dag. |\n| bli-passive | blir + participle | Brevet blir sendt i dag. |\n| past | ble + participle | Brevet ble sendt i går. |\n| perfect | har blitt + participle | Brevet har blitt sendt. |',
      ),
      tr(
        'Das s-Passiv ist typisch für Regeln, Schilder und Anzeigen: „Billetter selges her.“ (Hier werden Karten verkauft.) Im Alltag ist das bli-Passiv häufiger. Wer die Handlung ausführt, kommt mit „av“: „Huset ble bygget **av** bestefaren min.“',
        'The s-passive is typical of rules, signs and notices: „Billetter selges her.“ (Tickets sold here.) In everyday speech the bli-passive is more common. The doer is introduced with „av“: „Huset ble bygget **av** bestefaren min.“',
      ),
    ],
    examples: [
      ex('Butikken åpnes klokka ni.', 'Das Geschäft wird um neun geöffnet.', 'The shop opens at nine.'),
      ex('Han ble kjørt til sykehuset.', 'Er wurde ins Krankenhaus gefahren.', 'He was driven to the hospital.'),
    ],
  },
  'g-indirekte-tale': {
    explanation: [
      tr(
        '| Direkte Rede | Indirekte Rede |\n| Hun sier: «Jeg er syk.» | Hun sier at hun er syk. |\n| Han sa: «Jeg kommer i morgen.» | Han sa at han skulle komme dagen etter. |\n| Hun spør: «Har du tid?» | Hun spør om jeg har tid. |\n| Han spurte: «Hvor bor du?» | Han spurte hvor jeg bodde. |',
        '| Direct speech | Reported speech |\n| Hun sier: «Jeg er syk.» | Hun sier at hun er syk. |\n| Han sa: «Jeg kommer i morgen.» | Han sa at han skulle komme dagen etter. |\n| Hun spør: «Har du tid?» | Hun spør om jeg har tid. |\n| Han spurte: «Hvor bor du?» | Han spurte hvor jeg bodde. |',
      ),
      tr(
        'Einen Konjunktiv wie im Deutschen („er sei“) gibt es nicht. Man nimmt „at“ (oder bei Ja/Nein-Fragen „om“) und die Wortstellung des Nebensatzes. Steht das einleitende Verb in der Vergangenheit (sa, spurte), rückt die Zeit meist eine Stufe zurück: er → var, kommer → kom.',
        'Norwegian has no special verb form for reported speech. You use „at“ (or „om“ for yes/no questions) and subordinate-clause word order. If the reporting verb is in the past (sa, spurte), the tense usually moves one step back: er → var, kommer → kom.',
      ),
    ],
    examples: [
      ex('Hun sa at hun ikke hadde tid.', 'Sie sagte, sie habe keine Zeit.', 'She said she had no time.'),
      ex('Han spurte om vi ville bli med.', 'Er fragte, ob wir mitkommen wollten.', 'He asked if we wanted to come along.'),
    ],
  },
  'g-hypotetisk': {
    explanation: [
      tr(
        '| Teil | Form | Beispiel |\n| Bedingung | hvis + Präteritum | Hvis jeg hadde tid, … |\n| Folge | ville + Infinitiv | … ville jeg reise mer. |\n| Vergangenheit | hvis + hadde + Partizip … ville ha + Partizip | Hvis jeg hadde visst det, ville jeg ha kommet. |',
        '| Part | Form | Example |\n| condition | hvis + simple past | Hvis jeg hadde tid, … |\n| consequence | ville + infinitive | … ville jeg reise mer. |\n| past | hvis + hadde + participle … ville ha + participle | Hvis jeg hadde visst det, ville jeg ha kommet. |',
      ),
      tr(
        'Wünsche: „Jeg skulle ønske at …“ (Ich wünschte, …). Höfliche Bitten: „Kunne du …?“ (Könntest du …?), „Jeg vil gjerne ha …“ (Ich hätte gern …).',
        'Wishes: „Jeg skulle ønske at …“ (I wish …). Polite requests: „Kunne du …?“ (Could you …?), „Jeg vil gjerne ha …“ (I would like …).',
      ),
    ],
    examples: [
      ex('Hvis jeg var deg, ville jeg ringe legen.', 'Wenn ich du wäre, würde ich den Arzt anrufen.', 'If I were you, I would call the doctor.'),
      ex('Kunne du lukke vinduet?', 'Könntest du das Fenster schließen?', 'Could you close the window?'),
    ],
  },
};

/** Appends the additional texts to a topic (duplicates of existing mistakes are skipped). */
export function withMore<T extends { id: string; explanation: string[]; examples: { no: string; de: string }[]; commonErrors: { wrong: string; right: string; note: string }[] }>(t: T): T {
  const m = GRAMMAR_MORE[t.id];
  if (!m) return t;
  const knownErrors = new Set(t.commonErrors.map((e) => e.wrong));
  const knownExamples = new Set(t.examples.map((e) => e.no));
  return {
    ...t,
    explanation: [...t.explanation, ...(m.explanation ?? [])],
    examples: [...t.examples, ...(m.examples ?? []).filter((e) => !knownExamples.has(e.no))],
    commonErrors: [...t.commonErrors, ...(m.commonErrors ?? []).filter((e) => !knownErrors.has(e.wrong))],
  };
}
