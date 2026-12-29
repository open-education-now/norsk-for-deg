/**
 * New grammar topics (0.27.0, owner's feedback „Grammatik … nicht vollständig“): formal „det“, demonstratives,
 * infinitive/imperative, coordinating conjunctions, indefinite pronouns, time expressions. Every German text carries
 * its English version via `tr` (grammar-more.ts). A review by a Norwegian teacher is recommended.
 */
import { exercises, WORD_MISSING } from './builders.ts';
import { tr } from './grammar-more.ts';
import type { GrammarTopic } from './schema.ts';

type RawTopic = Omit<GrammarTopic, 'exercises'> & { exercises: unknown[] };

function topic(t: Omit<RawTopic, 'exercises'>, build: (x: ReturnType<typeof exercises>) => unknown[]): RawTopic {
  const x = exercises({ prefix: t.id, level: t.level, skillId: t.skillId, objective: t.title, grammarTopicId: t.id });
  return { ...t, exercises: build(x) };
}
const ex = (no: string, de: string, en: string): { no: string; de: string } => ({ no, de: tr(de, en) });
const err = (wrong: string, right: string, note: string, en: string): { wrong: string; right: string; note: string } => ({ wrong, right, note: tr(note, en) });
const ANY = tr('Was ist richtig?', 'Which is correct?');

export const grammarTopicsNew: RawTopic[] = [
  topic(
    {
      id: 'g-det-formell',
      level: 'A1',
      order: 100,
      title: tr('„det“ als Platzhalter: det er, det regner, det finnes', '„det“ as a placeholder: det er, det regner, det finnes'),
      category: 'Pronomen',
      skillId: 'g.pronouns',
      unlockLessonId: 'a1-08',
      rule: tr(
        'Ein norwegischer Satz braucht immer ein Subjekt – wo im Deutschen „es“ steht, steht „det“: det regner, det er kaldt, det finnes …',
        'A Norwegian sentence always needs a subject – for weather, time and general statements this is „det“: det regner, det er kaldt, det finnes …',
      ),
      explanation: [
        tr(
          'Bei Wetter, Zeit und allgemeinen Aussagen übernimmt „det“ die Rolle des Subjekts: „Det regner.“ (Es regnet.) – „Det er sent.“ (Es ist spät.) – „Det går bra.“ (Es geht gut.)',
          'With weather, time and general statements „det“ is the subject: „Det regner.“ (It is raining.) – „Det er sent.“ (It is late.) – „Det går bra.“ (It is going well.)',
        ),
        tr(
          '| Ausdruck | Bedeutung | Beispiel |\n| det er | es ist, das ist | Det er kaldt i dag. |\n| det regner / det snør | es regnet / es schneit | Det snør i fjellet. |\n| det er … (an einem Ort) | es gibt … (hier, dort) | Det er en kafé på hjørnet. |\n| det finnes | es gibt (allgemein) | Det finnes mange fjorder i Norge. |\n| det tar … | es dauert … | Det tar ti minutter. |\n| det går bra | es geht gut | Det går bra med meg. |',
          '| Expression | Meaning | Example |\n| det er | it is, that is | Det er kaldt i dag. |\n| det regner / det snør | it is raining / snowing | Det snør i fjellet. |\n| det er … (at a place) | there is … (here, there) | Det er en kafé på hjørnet. |\n| det finnes | there is/are (in general) | Det finnes mange fjorder i Norge. |\n| det tar … | it takes … | Det tar ti minutter. |\n| det går bra | it is going well | Det går bra med meg. |',
        ),
        tr(
          '„es gibt“ heißt „det er“, wenn es um einen Ort geht („Det er en kafé på hjørnet.“), und „det finnes“, wenn etwas überhaupt existiert („Det finnes ingen enkel løsning.“).',
          '„there is/are“ is „det er“ for a place („Det er en kafé på hjørnet.“) and „det finnes“ when something exists at all („Det finnes ingen enkel løsning.“).',
        ),
        tr(
          'Steht etwas anderes am Satzanfang, rückt „det“ hinter das Verb (V2-Regel): „I dag **regner det**.“ – „Her **er det** kaldt.“',
          'If something else comes first, „det“ moves behind the verb (V2 rule): „I dag **regner det**.“ – „Her **er det** kaldt.“',
        ),
      ],
      contrast: tr(
        'Das deutsche „es gibt“ hat kein Wort-für-Wort-Gegenstück: „det gir …“ ist falsch – man sagt „det er“ oder „det finnes“.',
        'Don’t translate “there” word for word: say „det er“ or „det finnes“ – „det gir …“ is wrong here.',
      ),
      examples: [
        ex('Det regner i Bergen.', 'Es regnet in Bergen.', 'It is raining in Bergen.'),
        ex('Det er mange turister i Oslo om sommeren.', 'Im Sommer gibt es viele Touristen in Oslo.', 'There are many tourists in Oslo in summer.'),
        ex('Hvor lang tid tar det?', 'Wie lange dauert es?', 'How long does it take?'),
        ex('I kveld blir det kaldt.', 'Heute Abend wird es kalt.', 'It is going to be cold this evening.'),
      ],
      commonErrors: [
        err('Regner i dag.', 'Det regner i dag.', 'Ein Subjekt muss immer da sein.', 'There must always be a subject.'),
        err('Det gir mange fjorder i Norge.', 'Det finnes mange fjorder i Norge.', '„es gibt“ = „det finnes“ oder „det er“ – nie „det gir“.', '„there is“ = „det finnes“ or „det er“ – never „det gir“.'),
        err('I dag det regner.', 'I dag regner det.', 'V2: zuerst das Verb, dann „det“.', 'V2: first the verb, then „det“.'),
      ],
    },
    (x) => [
      x.cloze('___ regner i dag.', [['Det']], { why: tr('Wetter: „det“ ist das Subjekt.', 'Weather: „det“ is the subject.'), cat: 'pronoun' }),
      x.mc(tr('Wie sagt man „Es gibt viele Seen in Norwegen“?', 'How do you say „There are many lakes in Norway“?'), ['Det finnes mange innsjøer i Norge.', 'Det gir mange innsjøer i Norge.', 'Er mange innsjøer i Norge.', 'Den finnes mange innsjøer i Norge.'], 0, { why: tr('„es gibt“ (allgemein) = „det finnes“.', '„there are“ (in general) = „det finnes“.'), cat: 'pronoun', area: 'grammar' }),
      x.order('I dag er det kaldt', { also: ['Det er kaldt i dag'], translation: tr('Heute ist es kalt.', 'It is cold today.'), why: tr('Zeitangabe vorne → Verb → „det“.', 'Time first → verb → „det“.'), cat: 'word_order_v2' }),
      x.cloze('Hvor lang tid tar ___?', [['det']], { why: tr('„Wie lange dauert es?“ – „det“ ist das Subjekt.', '„How long does it take?“ – „det“ is the subject.'), cat: 'pronoun' }),
      x.findError('Det gir en kafé her', 1, 'er', { why: tr('„es gibt“ an einem Ort = „det er“.', '„there is“ at a place = „det er“.'), cat: 'pronoun' }),
      x.toNo(tr('Es ist spät.', 'It is late.'), ['Det er sent.', 'Det er seint.'], { why: tr('es = det; spät = sent.', 'it = det; late = sent.'), cat: 'pronoun', area: 'writing' }),
      x.toNo(tr('Es schneit in den Bergen.', 'It is snowing in the mountains.'), ['Det snør i fjellet.', 'I fjellet snør det.', 'Det snør på fjellet.'], { why: tr('Wetter mit „det“: det snør.', 'Weather with „det“: det snør.'), cat: 'pronoun', area: 'writing' }),
      x.cloze('Her ___ det mange butikker.', [['er']], { why: tr('„Hier gibt es …“ = „Her er det …“ – nach „her“ kommt sofort das Verb.', '„Here there are …“ = „Her er det …“ – after „her“ the verb comes right away.'), cat: 'word_order_v2' }, ['er', 'gir', 'har']),
      x.cloze('___ er kaldt ute.', [['Det']], { why: tr('Wetter und Temperatur: „det“ ist das Subjekt.', 'Weather and temperature: „det“ is the subject.'), cat: 'pronoun' }),
      x.cloze('I morgen ___ det. (regnen)', [['regner']], { why: tr('Zeitangabe vorne → erst das Verb, dann „det“: I morgen regner det.', 'Time first → verb first, then „det“: I morgen regner det.'), cat: 'word_order_v2' }),
      x.mc(tr('Wie sagt man „Wie geht es?“', 'How do you say „How is it going?“'), ['Hvordan går det?', 'Hvordan går?', 'Hvordan det går?', 'Hvordan går den?'], 0, { why: tr('Auch hier braucht der Satz „det“ als Subjekt.', 'Here too the sentence needs „det“ as its subject.'), cat: 'pronoun', area: 'grammar' }),
      x.cloze('___ tar to timer med tog.', [['Det']], { why: tr('„Es dauert …“ = „Det tar …“.', '„It takes …“ = „Det tar …“.'), cat: 'pronoun' }),
      x.order('Nå snør det i fjellet', { also: ['Det snør i fjellet nå', 'Det snør nå i fjellet', 'I fjellet snør det nå'], translation: tr('Jetzt schneit es in den Bergen.', 'It is snowing in the mountains now.'), why: tr('„Nå“ vorne → Verb → „det“.', '„Nå“ first → verb → „det“.'), cat: 'word_order_v2' }),
      x.toNo(tr('Gibt es hier ein Café?', 'Is there a café here?'), ['Er det en kafé her?', 'Finnes det en kafé her?'], { why: tr('Frage: Verb zuerst – „Er det …?“', 'Question: verb first – „Er det …?“'), cat: 'pronoun', area: 'writing' }),
      x.mc(tr('Welcher Satz ist richtig?', 'Which sentence is correct?'), ['Det finnes mange muligheter.', 'Det gir mange muligheter.', 'Finnes mange muligheter.', 'Er mange muligheter det.'], 0, { why: tr('„es gibt“ (allgemein) = „det finnes“.', '„there are“ (in general) = „det finnes“.'), cat: 'pronoun', area: 'grammar' }),
    ],
  ),
  topic(
    {
      id: 'g-demonstrativ',
      level: 'A1',
      order: 101,
      title: tr('denne, dette, disse – auf etwas zeigen (Demonstrativpronomen)', 'denne, dette, disse – pointing at things (demonstratives)'),
      category: 'Pronomen',
      skillId: 'g.definite',
      unlockLessonId: 'a1-05',
      rule: tr(
        'denne (en-/ei-Wort), dette (et-Wort), disse (Mehrzahl) + bestimmte Form: denne jakka, dette huset, disse skoene.',
        'denne (en/ei word), dette (et word), disse (plural) + definite form: denne jakka, dette huset, disse skoene.',
      ),
      explanation: [
        tr(
          '| | en-/ei-Wort | et-Wort | Mehrzahl |\n| dieser, diese, dieses (hier) | denne jakka | dette huset | disse skoene |\n| der, die, das (dort) | den jakka | det huset | de skoene |',
          '| | en/ei word | et word | plural |\n| this, these (here) | denne jakka | dette huset | disse skoene |\n| that, those (there) | den jakka | det huset | de skoene |',
        ),
        tr(
          'Nach „denne/dette/disse“ steht das Nomen in der **bestimmten Form**: „denne bilen“ (dieses Auto) – nicht „denne bil“. Das ist anders als im Deutschen.',
          'After „denne/dette/disse“ the noun is in the **definite form**: „denne bilen“ (this car) – not „denne bil“.',
        ),
        tr(
          'Für „der/die/das dort“ nimmt man „den/det/de“, oft mit „der“ (dort) oder „her“ (hier): „Den jakka der er fin.“ – „Det huset her er vårt.“',
          'For „that/those“ use „den/det/de“, often with „der“ (there) or „her“ (here): „Den jakka der er fin.“ – „Det huset her er vårt.“',
        ),
        tr(
          'Allein stehend: „Hva er dette?“ (Was ist das?) – „Dette er Kari.“ (Das ist Kari.) – „Disse er mine.“ (Die gehören mir.)',
          'On their own: „Hva er dette?“ (What is this?) – „Dette er Kari.“ (This is Kari.) – „Disse er mine.“ (These are mine.)',
        ),
      ],
      contrast: tr(
        'Im Deutschen folgt auf „dieser“ die einfache Form („dieses Haus“), im Norwegischen die bestimmte: „dette huset“.',
        'After „denne/dette/disse“ Norwegian uses the definite form: „dette huset“ (this house).',
      ),
      examples: [
        ex('Hvor mye koster denne jakka?', 'Wie viel kostet diese Jacke?', 'How much is this jacket?'),
        ex('Dette huset er fra 1900.', 'Dieses Haus ist von 1900.', 'This house is from 1900.'),
        ex('Disse skoene er for små.', 'Diese Schuhe sind zu klein.', 'These shoes are too small.'),
        ex('Hva er dette?', 'Was ist das?', 'What is this?'),
      ],
      commonErrors: [
        err('denne bil', 'denne bilen', 'Nach „denne“ steht die bestimmte Form.', 'After „denne“ comes the definite form.'),
        err('denne huset', 'dette huset', '„hus“ ist ein et-Wort → „dette“.', '„hus“ is an et word → „dette“.'),
        err('dette skoene', 'disse skoene', 'Mehrzahl → „disse“.', 'Plural → „disse“.'),
      ],
    },
    (x) => [
      x.cloze('Hvor mye koster ___ jakka?', [['denne']], { why: tr('„jakke“ ist ein en-/ei-Wort → „denne“.', '„jakke“ is an en/ei word → „denne“.'), cat: 'gender_article' }, ['denne', 'dette', 'disse']),
      x.cloze('___ huset er gammelt.', [['Dette']], { why: tr('„hus“ ist ein et-Wort → „dette“.', '„hus“ is an et word → „dette“.'), cat: 'gender_article' }, ['Denne', 'Dette', 'Disse']),
      x.cloze('Jeg liker ___ skoene.', [['disse']], { why: tr('Mehrzahl → „disse“.', 'Plural → „disse“.'), cat: 'gender_article' }, ['denne', 'dette', 'disse']),
      x.mc(ANY, ['denne bilen', 'denne bil', 'dette bilen', 'disse bil'], 0, { why: tr('en-Wort → „denne“ + bestimmte Form „bilen“.', 'en word → „denne“ + definite form „bilen“.'), cat: 'definite_form', area: 'grammar' }),
      x.findError('Dette boka er spennende', 0, 'Denne', { why: tr('„bok“ ist ein ei-Wort → „denne“ (nicht „dette“).', '„bok“ is an ei word → „denne“ (not „dette“).'), cat: 'gender_article' }),
      x.toNo(tr('Diese Wohnung ist schön.', 'This flat is nice.'), ['Denne leiligheten er fin.', 'Denne leiligheten er pen.', 'Denne leiligheten er flott.'], { why: tr('„leilighet“ ist ein en-Wort: denne + leiligheten.', '„leilighet“ is an en word: denne + leiligheten.'), cat: 'definite_form', area: 'writing' }),
      x.cloze('Hva er ___? – Det er en ostehøvel.', [['dette']], { why: tr('„Was ist das?“ = „Hva er dette?“', '„What is this?“ = „Hva er dette?“'), cat: 'pronoun' }),
      x.order('Disse eplene er søte', { translation: tr('Diese Äpfel sind süß.', 'These apples are sweet.'), why: tr('disse + bestimmte Mehrzahl „eplene“.', 'disse + definite plural „eplene“.'), cat: 'definite_form' }),
      x.cloze('___ bilen er ny. (dieser/diese/dieses)', [['Denne']], { why: tr('„bil“ ist ein en-Wort → „denne“ + bilen.', '„bil“ is an en word → „denne“ + bilen.'), cat: 'gender_article' }, ['Denne', 'Dette', 'Disse']),
      x.cloze('Hvem er ___ mannen der? (der dort)', [['den']], { why: tr('„der … dort“ = „den … der“.', '„that … there“ = „den … der“.'), cat: 'gender_article' }, ['den', 'det', 'de']),
      x.cloze('Jeg tar ___ to. (diese)', [['disse']], { why: tr('Mehrzahl → „disse“.', 'Plural → „disse“.'), cat: 'gender_article' }, ['denne', 'dette', 'disse']),
      x.mc(tr('Wie sagt man „dieses Buch“?', 'How do you say „this book“?'), ['denne boka', 'dette boka', 'denne bok', 'disse boka'], 0, { why: tr('„bok“ ist ein ei-Wort → „denne“ + boka.', '„bok“ is an ei word → „denne“ + boka.'), cat: 'definite_form', area: 'grammar' }),
      x.toNo(tr('Diese Schuhe sind teuer.', 'These shoes are expensive.'), ['Disse skoene er dyre.'], { why: tr('disse + bestimmte Mehrzahl; das Adjektiv steht in der Mehrzahl: dyre.', 'disse + definite plural; the adjective is plural: dyre.'), cat: 'definite_form', area: 'writing' }),
      x.cloze('___ er broren min. (das)', [['Dette', 'Det']], { why: tr('Beim Vorstellen: „Dette er …“ (oder „Det er …“).', 'Introducing someone: „Dette er …“ (or „Det er …“).'), cat: 'pronoun' }),
      x.order('Liker du denne jakka', { translation: tr('Gefällt dir diese Jacke?', 'Do you like this jacket?'), why: tr('Frage: Verb zuerst; denne + bestimmte Form.', 'Question: verb first; denne + definite form.'), cat: 'definite_form' }),
    ],
  ),
  topic(
    {
      id: 'g-infinitiv-imperativ',
      level: 'A1',
      order: 102,
      title: tr('å lese, les! – Infinitiv und Befehlsform', 'å lese, les! – infinitive and imperative'),
      category: 'Verben',
      skillId: 'g.verb_present',
      unlockLessonId: 'a1-06',
      rule: tr(
        'Infinitiv mit „å“ (å lese), nach Modalverben ohne „å“ (kan lese). Befehlsform = Infinitiv ohne -e: Les! Kom! Vent!',
        'Infinitive with „å“ (å lese), without „å“ after modal verbs (kan lese). Imperative = infinitive without -e: Les! Kom! Vent!',
      ),
      explanation: [
        tr(
          '| Infinitiv | Befehlsform | Deutsch |\n| å lese | les! | lies! / lest! |\n| å komme | kom! | komm! / kommt! |\n| å vente | vent! | warte! |\n| å spise | spis! | iss! |\n| å gå | gå! | geh! |\n| å være | vær! | sei! |\n| å huske | husk! | denk dran! |',
          '| Infinitive | Imperative | English |\n| å lese | les! | read! |\n| å komme | kom! | come! |\n| å vente | vent! | wait! |\n| å spise | spis! | eat! |\n| å gå | gå! | go! |\n| å være | vær! | be! |\n| å huske | husk! | remember! |',
        ),
        tr(
          '**Infinitiv mit „å“** steht nach den meisten Verben und Ausdrücken: „Jeg liker å lese.“ – „Det er vanskelig å forstå.“ – „Hun begynner å jobbe.“ „å“ entspricht dem deutschen „zu“, kommt aber viel häufiger vor.',
          '**Infinitive with „å“** follows most verbs and expressions: „Jeg liker å lese.“ – „Det er vanskelig å forstå.“ – „Hun begynner å jobbe.“ „å“ is like „to“ in English.',
        ),
        tr(
          '**Ohne „å“** nach Modalverben (kan, må, vil, skal, bør) und nach „la“: „Jeg kan lese.“ – „La oss gå!“ (Lass uns gehen!)',
          '**Without „å“** after modal verbs (kan, må, vil, skal, bør) and after „la“: „Jeg kan lese.“ – „La oss gå!“ (Let’s go!)',
        ),
        tr(
          '**Befehlsform:** Infinitiv ohne das -e am Ende – für eine oder mehrere Personen gleich: „Kom inn!“ (Komm/Kommt herein!) Endet der Infinitiv nicht auf -e, bleibt er gleich: „Gå!“, „Bo!“. Freundlicher wird es mit „gjerne“ oder „vær så snill“: „Sett deg gjerne!“ (Setz dich ruhig!)',
          '**Imperative:** the infinitive without the final -e – the same for one or several people: „Kom inn!“ (Come in!) If the infinitive does not end in -e, it stays the same: „Gå!“, „Bo!“. It sounds friendlier with „gjerne“ or „vær så snill“: „Sett deg gjerne!“ (Do sit down!)',
        ),
      ],
      contrast: tr('Eine Sie-Form wie „Kommen Sie!“ gibt es nicht – „Kom!“ passt für alle.', 'There is no special polite form – „Kom!“ works for everyone.'),
      examples: [
        ex('Jeg liker å gå på tur.', 'Ich gehe gern wandern.', 'I like going hiking.'),
        ex('Vent litt!', 'Warte kurz!', 'Wait a moment!'),
        ex('Husk nøklene!', 'Denk an die Schlüssel!', 'Remember the keys!'),
        ex('La oss spise!', 'Lass uns essen!', 'Let’s eat!'),
      ],
      commonErrors: [
        err('Jeg liker lese.', 'Jeg liker å lese.', 'Nach „liker“ kommt „å“ + Infinitiv.', 'After „liker“ comes „å“ + infinitive.'),
        err('Jeg må å gå.', 'Jeg må gå.', 'Nach Modalverben steht kein „å“.', 'No „å“ after modal verbs.'),
        err('Komme inn!', 'Kom inn!', 'Befehlsform ohne -e.', 'Imperative without -e.'),
      ],
    },
    (x) => [
      x.cloze('Jeg liker ___ lese.', [['å']], { why: tr('„liker“ + å + Infinitiv.', '„liker“ + å + infinitive.'), cat: 'verb_present' }),
      x.cloze('___ inn! (komme)', [['Kom']], { why: tr('Befehlsform = Infinitiv ohne -e: kom.', 'Imperative = infinitive without -e: kom.'), cat: 'verb_present' }),
      x.cloze('___ litt! (vente)', [['Vent']], { why: tr('Befehlsform von „vente“: vent.', 'Imperative of „vente“: vent.'), cat: 'verb_present' }),
      x.mc(ANY, ['Jeg kan svømme.', 'Jeg kan å svømme.', 'Jeg kan svømmer.', 'Jeg kan å svømmer.'], 0, { why: tr('Nach „kan“ steht der Infinitiv ohne „å“.', 'After „kan“ the infinitive comes without „å“.'), cat: 'modal_verb', area: 'grammar' }),
      x.findError('Det er vanskelig forstå norsk', 3, 'å forstå', { alsoAt: [2], why: tr('Nach „Det er vanskelig“ kommt „å“ + Infinitiv.', 'After „Det er vanskelig“ comes „å“ + infinitive.'), cat: 'verb_present' }, WORD_MISSING),
      x.toNo(tr('Denk an die Schlüssel!', 'Remember the keys!'), ['Husk nøklene!', 'Husk nøklene dine!'], { why: tr('Befehlsform von „huske“: husk.', 'Imperative of „huske“: husk.'), cat: 'verb_present', area: 'writing' }),
      x.order('La oss gå på kino', { translation: tr('Lass uns ins Kino gehen.', 'Let’s go to the cinema.'), why: tr('Nach „la oss“ steht der Infinitiv ohne „å“.', 'After „la oss“ the infinitive comes without „å“.'), cat: 'verb_present' }),
      x.cloze('Hun begynner ___ jobbe klokka åtte.', [['å']], { why: tr('„begynne“ + å + Infinitiv.', '„begynne“ + å + infinitive.'), cat: 'verb_present' }),
      x.cloze('Det er hyggelig ___ treffe deg.', [['å']], { why: tr('„Schön, dich zu treffen“ – å + Infinitiv.', '„Nice to meet you“ – å + infinitive.'), cat: 'verb_present' }),
      x.cloze('___ deg! (sette seg)', [['Sett']], { why: tr('Befehlsform von „sette“: sett.', 'Imperative of „sette“: sett.'), cat: 'verb_present' }),
      x.cloze('Vi må ___ nå. (gå)', [['gå']], { why: tr('Nach „må“ steht der Infinitiv ohne „å“.', 'After „må“ the infinitive comes without „å“.'), cat: 'modal_verb' }),
      x.mc(ANY, ['Husk å ringe mamma!', 'Huske å ringe mamma!', 'Husk ringe mamma!', 'Husker å ringe mamma!'], 0, { why: tr('Befehlsform „husk“ + å + Infinitiv.', 'Imperative „husk“ + å + infinitive.'), cat: 'verb_present', area: 'grammar' }),
      x.toNo(tr('Ich versuche, Norwegisch zu sprechen.', 'I am trying to speak Norwegian.'), ['Jeg prøver å snakke norsk.'], { why: tr('prøve + å + Infinitiv.', 'prøve + å + infinitive.'), cat: 'verb_present', area: 'writing' }),
      x.findError('Vær så snill og vente her', 4, 'vent', { why: tr('Befehlsform ohne -e: vent.', 'Imperative without -e: vent.'), cat: 'verb_present' }),
      x.order('Jeg har lyst til å reise', { translation: tr('Ich habe Lust zu verreisen.', 'I feel like travelling.'), why: tr('„ha lyst til“ + å + Infinitiv.', '„ha lyst til“ + å + infinitive.'), cat: 'verb_present' }),
    ],
  ),
  topic(
    {
      id: 'g-konjunksjoner',
      level: 'A1',
      order: 103,
      title: tr('og, men, eller, for, så – Sätze verbinden', 'og, men, eller, for, så – joining sentences'),
      category: 'Satzstellung (V2)',
      skillId: 'g.v2',
      unlockLessonId: 'a1-07',
      rule: tr(
        'og (und), men (aber), eller (oder), for (denn), så (also) verbinden zwei Hauptsätze – danach geht es normal weiter: Subjekt – Verb.',
        'og (and), men (but), eller (or), for (because), så (so) join two main clauses – the word order stays normal: subject – verb.',
      ),
      explanation: [
        tr(
          '| Bindewort | Bedeutung | Beispiel |\n| og | und | Jeg heter Ali, og jeg kommer fra Syria. |\n| men | aber | Det er kaldt, men sola skinner. |\n| eller | oder | Vil du ha kaffe eller te? |\n| for | denn | Jeg tar bussen, for bilen er på verkstedet. |\n| så | also, deshalb | Det regner, så vi blir hjemme. |',
          '| Conjunction | Meaning | Example |\n| og | and | Jeg heter Ali, og jeg kommer fra Syria. |\n| men | but | Det er kaldt, men sola skinner. |\n| eller | or | Vil du ha kaffe eller te? |\n| for | because, for | Jeg tar bussen, for bilen er på verkstedet. |\n| så | so | Det regner, så vi blir hjemme. |',
        ),
        tr(
          'Nach diesen Wörtern geht der Satz ganz normal weiter: „Det regner, så **vi blir** hjemme.“ Anders bei „derfor“ (deshalb): Es gehört zum Satz und zieht das Verb nach vorne: „Det regner. Derfor **blir vi** hjemme.“',
          'After these words the sentence continues normally: „Det regner, så **vi blir** hjemme.“ „derfor“ (therefore) is different: it belongs to the sentence and pulls the verb forward: „Det regner. Derfor **blir vi** hjemme.“',
        ),
        tr(
          'Vorsicht mit „så“: Als Bindewort heißt es „also“. Als Wort für „dann“ zieht es das Verb nach vorne: „Først spiser vi, så **går vi** en tur.“',
          'Careful with „så“: as a conjunction it means „so“. Meaning „then“, it pulls the verb forward: „Først spiser vi, så **går vi** en tur.“',
        ),
      ],
      contrast: tr(
        'Wie im Deutschen bleibt die Wortstellung nach „og, men, eller, for“ normal. Nur „så“ hat zwei Gesichter: „also“ (ohne Umstellung) und „dann“ (mit Umstellung).',
        'The word order after „og, men, eller, for“ stays normal. Only „så“ has two faces: „so“ (no inversion) and „then“ (with inversion).',
      ),
      examples: [
        ex('Jeg er trøtt, men jeg må jobbe.', 'Ich bin müde, aber ich muss arbeiten.', 'I am tired, but I have to work.'),
        ex('Skal vi gå på kino eller bli hjemme?', 'Gehen wir ins Kino oder bleiben wir zu Hause?', 'Shall we go to the cinema or stay at home?'),
        ex('Bussen var sen, så jeg kom for sent.', 'Der Bus war spät dran, also kam ich zu spät.', 'The bus was late, so I was late.'),
        ex('Hun lærer norsk, for hun vil jobbe i Norge.', 'Sie lernt Norwegisch, denn sie will in Norwegen arbeiten.', 'She is learning Norwegian because she wants to work in Norway.'),
      ],
      commonErrors: [
        err('Jeg er trøtt, men må jeg jobbe.', 'Jeg er trøtt, men jeg må jobbe.', 'Nach „men“ bleibt die Wortstellung normal.', 'After „men“ the word order stays normal.'),
        err('Det regner. Derfor vi blir hjemme.', 'Det regner. Derfor blir vi hjemme.', '„derfor“ gehört zum Satz → das Verb kommt direkt danach.', '„derfor“ belongs to the sentence → the verb comes right after it.'),
      ],
    },
    (x) => [
      x.cloze('Vil du ha kaffe ___ te?', [['eller']], { why: tr('„oder“ = eller.', '„or“ = eller.'), cat: 'word_order_v2' }, ['og', 'men', 'eller']),
      x.cloze('Det er kaldt, ___ sola skinner.', [['men']], { why: tr('„aber“ = men.', '„but“ = men.'), cat: 'word_order_v2' }, ['og', 'men', 'eller']),
      x.cloze('Jeg tar bussen, ___ bilen er på verkstedet.', [['for']], { why: tr('„denn“ = for.', '„because“ = for.'), cat: 'word_order_v2' }, ['for', 'så', 'eller']),
      x.mc(ANY, ['Det regner, så vi blir hjemme.', 'Det regner, så blir hjemme vi.', 'Det regner, vi så blir hjemme.', 'Det regner så, vi blir hjemme.'], 0, { why: tr('„så“ (also) + normale Wortstellung: vi blir.', '„så“ (so) + normal word order: vi blir.'), cat: 'word_order_v2', area: 'grammar' }),
      x.mc(ANY, ['Derfor blir vi hjemme.', 'Derfor vi blir hjemme.', 'Derfor hjemme blir vi.', 'Hjemme derfor vi blir.'], 0, { why: tr('„derfor“ am Anfang → das Verb steht an 2. Stelle.', '„derfor“ first → the verb is in 2nd position.'), cat: 'word_order_v2', area: 'grammar' }),
      x.order('Jeg er trøtt, men jeg må jobbe', { translation: tr('Ich bin müde, aber ich muss arbeiten.', 'I am tired, but I have to work.'), why: tr('Nach „men“: Subjekt – Verb.', 'After „men“: subject – verb.'), cat: 'word_order_v2' }),
      x.toNo(tr('Ich lerne Norwegisch, denn ich wohne in Norwegen.', 'I am learning Norwegian because I live in Norway.'), ['Jeg lærer norsk, for jeg bor i Norge.', 'Jeg lærer norsk fordi jeg bor i Norge.', 'Jeg lærer norsk, fordi jeg bor i Norge.'], { why: tr('„denn“ = for (oder: fordi = weil).', '„because“ = for (or: fordi).'), cat: 'word_order_v2', area: 'writing' }),
      x.cloze('Jeg heter Ali, ___ jeg kommer fra Syria.', [['og']], { why: tr('„und“ = og.', '„and“ = og.'), cat: 'word_order_v2' }, ['og', 'men', 'eller']),
      x.cloze('Vi kan gå nå, ___ vi kan vente litt.', [['eller']], { why: tr('„oder“ = eller.', '„or“ = eller.'), cat: 'word_order_v2' }, ['og', 'eller', 'for']),
      x.cloze('Hun er syk, ___ hun blir hjemme.', [['så']], { why: tr('„also“ = så – danach normale Wortstellung.', '„so“ = så – normal word order after it.'), cat: 'word_order_v2' }, ['så', 'men', 'eller']),
      x.mc(ANY, ['Jeg vil gjerne komme, men jeg har ikke tid.', 'Jeg vil gjerne komme, men har jeg ikke tid.', 'Jeg vil gjerne komme, men jeg ikke har tid.', 'Jeg vil gjerne komme, men ikke jeg har tid.'], 0, { why: tr('Nach „men“ wie im Hauptsatz: Subjekt – Verb – ikke.', 'After „men“ like a main clause: subject – verb – ikke.'), cat: 'word_order_v2', area: 'grammar' }),
      x.order('Først spiser vi, så går vi en tur', { also: ['Vi spiser først, så går vi en tur'], translation: tr('Zuerst essen wir, dann gehen wir spazieren.', 'First we eat, then we go for a walk.'), why: tr('„så“ im Sinn von „dann“ → das Verb kommt vor das Subjekt.', '„så“ meaning „then“ → the verb comes before the subject.'), cat: 'word_order_v2' }),
      x.toNo(tr('Es ist spät, also gehe ich nach Hause.', 'It is late, so I am going home.'), ['Det er sent, så jeg går hjem.', 'Det er seint, så jeg går hjem.'], { why: tr('„also“ = så + normale Wortstellung.', '„so“ = så + normal word order.'), cat: 'word_order_v2', area: 'writing' }),
      x.cloze('Han bor i Oslo, ___ han jobber i Drammen.', [['men']], { why: tr('„aber“ = men.', '„but“ = men.'), cat: 'word_order_v2' }, ['men', 'så', 'for']),
    ],
  ),
  topic(
    {
      id: 'g-ubestemte-pronomen',
      level: 'A2',
      order: 104,
      title: tr('noen, noe, ingen, alle – unbestimmte Pronomen', 'noen, noe, ingen, alle – indefinite pronouns'),
      category: 'Pronomen',
      skillId: 'g.pronouns',
      unlockLessonId: 'a2-01',
      rule: tr(
        'noen (jemand; einige), noe (etwas), ingen (niemand; kein), ingenting (nichts), alle (alle), alt (alles), hver (jeder).',
        'noen (someone; some), noe (something), ingen (nobody; no), ingenting (nothing), alle (everyone), alt (everything), hver (every).',
      ),
      explanation: [
        tr(
          '| Wort | Bedeutung | Beispiel |\n| noen | jemand; einige, ein paar | Er det noen hjemme? – Jeg har noen spørsmål. |\n| noe | etwas | Vil du ha noe å drikke? |\n| ingen | niemand; kein, keine | Ingen svarte. – Jeg har ingen bil. |\n| ingenting | nichts | Jeg hørte ingenting. |\n| alle | alle | Alle er velkomne. |\n| alt | alles | Alt er klart. |\n| hver / hvert | jeder, jede, jedes | Hver dag går jeg en tur. |',
          '| Word | Meaning | Example |\n| noen | someone; some, a few | Er det noen hjemme? – Jeg har noen spørsmål. |\n| noe | something | Vil du ha noe å drikke? |\n| ingen | nobody; no | Ingen svarte. – Jeg har ingen bil. |\n| ingenting | nothing | Jeg hørte ingenting. |\n| alle | everyone, all | Alle er velkomne. |\n| alt | everything | Alt er klart. |\n| hver / hvert | every, each | Hver dag går jeg en tur. |',
        ),
        tr(
          'In Fragen und verneinten Sätzen steht oft „noen/noe“, wo das Deutsche „kein“ sagt: „Har du **noen** søsken?“ (Hast du Geschwister?) – „Jeg har **ikke noe** brød.“ (Ich habe kein Brot.)',
          'Questions and negative sentences often use „noen/noe“: „Har du **noen** søsken?“ (Do you have any siblings?) – „Jeg har **ikke noe** brød.“ (I have no bread.)',
        ),
        tr(
          '„ingen“ und „ingenting“ stehen meist in einfachen Hauptsätzen. Mit Hilfsverb oder im Nebensatz sagt man lieber „ikke noen“ / „ikke noe“: „Jeg har **ikke sett noen**.“ (Ich habe niemanden gesehen.)',
          '„ingen“ and „ingenting“ are mostly used in simple main clauses. With an auxiliary or in a subordinate clause, say „ikke noen“ / „ikke noe“: „Jeg har **ikke sett noen**.“ (I haven’t seen anyone.)',
        ),
      ],
      contrast: tr(
        '„noen“ hat zwei Bedeutungen: „jemand“ („Er det noen her?“) und „einige“ („noen dager“). Der Zusammenhang zeigt, was gemeint ist.',
        '„noen“ has two meanings: „someone“ („Er det noen her?“) and „some“ („noen dager“). The context shows which is meant.',
      ),
      examples: [
        ex('Er det noen der?', 'Ist da jemand?', 'Is anyone there?'),
        ex('Jeg har ikke noe imot det.', 'Ich habe nichts dagegen.', 'I don’t mind.'),
        ex('Ingen vet svaret.', 'Niemand weiß die Antwort.', 'Nobody knows the answer.'),
        ex('Alle snakker om været.', 'Alle reden über das Wetter.', 'Everyone talks about the weather.'),
      ],
      commonErrors: [
        err('Jeg har ikke ingen bil.', 'Jeg har ingen bil.', 'Keine doppelte Verneinung: „ingen“ oder „ikke noen“.', 'No double negative: „ingen“ or „ikke noen“.'),
        err('Jeg har sett ingen.', 'Jeg har ikke sett noen.', 'Mit Hilfsverb: „ikke … noen“.', 'With an auxiliary: „ikke … noen“.'),
      ],
    },
    (x) => [
      x.cloze('Er det ___ hjemme? (jemand)', [['noen']], { why: tr('„jemand“ = noen.', '„someone“ = noen.'), cat: 'pronoun' }),
      x.cloze('Vil du ha ___ å spise? (etwas)', [['noe']], { why: tr('„etwas“ = noe.', '„something“ = noe.'), cat: 'pronoun' }),
      x.cloze('___ svarte på telefonen. (niemand)', [['Ingen']], { why: tr('„niemand“ = ingen.', '„nobody“ = ingen.'), cat: 'pronoun' }),
      x.cloze('Jeg forstår ___. (nichts)', [['ingenting', 'ikke noe']], { why: tr('„nichts“ = ingenting (oder: ikke noe).', '„nothing“ = ingenting (or: ikke noe).'), cat: 'negation' }),
      x.mc(tr('Was ist richtig? (Ich habe niemanden gesehen.)', 'Which is correct? (I haven’t seen anyone.)'), ['Jeg har ikke sett noen.', 'Jeg har sett ingen.', 'Jeg har ikke sett ingen.', 'Jeg har noen ikke sett.'], 0, { why: tr('Mit Hilfsverb: „ikke … noen“.', 'With an auxiliary: „ikke … noen“.'), cat: 'negation', area: 'grammar' }),
      x.cloze('___ er velkomne! (alle)', [['Alle']], { why: tr('„alle“ = alle.', '„everyone“ = alle.'), cat: 'pronoun' }),
      x.toNo(tr('Hast du Geschwister?', 'Do you have any siblings?'), ['Har du noen søsken?', 'Har du søsken?'], { why: tr('In Fragen oft mit „noen“: Har du noen søsken?', 'Questions often use „noen“: Har du noen søsken?'), cat: 'pronoun', area: 'writing' }),
      x.findError('Jeg har ikke ingen penger', 3, 'noen', { why: tr('Keine doppelte Verneinung: „ikke noen“ oder nur „ingen“.', 'No double negative: „ikke noen“ or just „ingen“.'), cat: 'negation' }),
      x.cloze('Jeg har ___ spørsmål. (einige)', [['noen']], { why: tr('„einige“ = noen.', '„some“ = noen.'), cat: 'pronoun' }),
      x.cloze('___ er klart! (alles)', [['Alt']], { why: tr('„alles“ = alt.', '„everything“ = alt.'), cat: 'pronoun' }),
      x.cloze('___ dag går jeg en tur. (jeden)', [['Hver']], { why: tr('„jeden Tag“ = hver dag.', '„every day“ = hver dag.'), cat: 'pronoun' }),
      x.mc(tr('Wie sagt man „Ich habe kein Geld“?', 'How do you say „I have no money“?'), ['Jeg har ingen penger.', 'Jeg har ikke ingen penger.', 'Jeg har noen penger.', 'Jeg ingen har penger.'], 0, { why: tr('„kein“ = ingen (ohne zusätzliches „ikke“).', '„no“ = ingen (without an extra „ikke“).'), cat: 'negation', area: 'grammar' }),
      x.toNo(tr('Niemand ist zu Hause.', 'Nobody is at home.'), ['Ingen er hjemme.', 'Det er ingen hjemme.'], { why: tr('„niemand“ = ingen.', '„nobody“ = ingen.'), cat: 'pronoun', area: 'writing' }),
      x.cloze('Har du sett ___ av vennene mine? (einen/jemanden)', [['noen']], { why: tr('In Fragen: noen.', 'In questions: noen.'), cat: 'pronoun' }),
    ],
  ),
  topic(
    {
      id: 'g-tidsuttrykk',
      level: 'A2',
      order: 105,
      title: tr('i, på, om, for … siden – Zeitangaben', 'i, på, om, for … siden – time expressions'),
      category: 'Präpositionen',
      skillId: 'g.prepositions',
      unlockLessonId: 'a2-06',
      rule: tr(
        'i juli · på mandag · om morgenen · om en uke (in einer Woche) · for en uke siden (vor einer Woche) · i tre år (seit drei Jahren)',
        'i juli · på mandag · om morgenen · om en uke (in a week) · for en uke siden (a week ago) · i tre år (for three years)',
      ),
      explanation: [
        tr(
          '| Ausdruck | Bedeutung | Beispiel |\n| i + Monat, Jahr | im … | i mai, i 2020 |\n| i + Jahreszeit | diesen … | i sommer (diesen Sommer) |\n| om + Jahreszeit | im … (allgemein) | om sommeren |\n| på + Wochentag | am … | på fredag |\n| i dag / i morgen / i går | heute / morgen / gestern | Jeg jobber i dag. |\n| om morgenen / om kvelden | morgens / abends (regelmäßig) | Om kvelden leser jeg. |\n| om + Zeitspanne | in (Zukunft) | Toget går om fem minutter. |\n| for … siden | vor (Vergangenheit) | Jeg kom for to år siden. |\n| i + Zeitspanne | seit, lang | Jeg har bodd her i tre år. |\n| siden + Zeitpunkt | seit | Jeg har bodd her siden 2022. |\n| til + Zeitpunkt | bis | Butikken er åpen til ni. |',
          '| Expression | Meaning | Example |\n| i + month, year | in … | i mai, i 2020 |\n| i + season | this … | i sommer (this summer) |\n| om + season | in … (in general) | om sommeren |\n| på + day of the week | on … | på fredag |\n| i dag / i morgen / i går | today / tomorrow / yesterday | Jeg jobber i dag. |\n| om morgenen / om kvelden | in the morning / in the evening (regularly) | Om kvelden leser jeg. |\n| om + period | in (future) | Toget går om fem minutter. |\n| for … siden | … ago | Jeg kom for to år siden. |\n| i + period | for (duration) | Jeg har bodd her i tre år. |\n| siden + point in time | since | Jeg har bodd her siden 2022. |\n| til + point in time | until | Butikken er åpen til ni. |',
        ),
        tr(
          '„seit“ mit einer Dauer heißt „i“ + Perfekt: „Jeg har lært norsk **i** ett år.“ (Ich lerne seit einem Jahr Norwegisch.) Mit einem Zeitpunkt nimmt man „siden“: „Jeg har bodd her **siden** 2022.“',
          'Duration up to now is „i“ + perfect: „Jeg har lært norsk **i** ett år.“ (I have been learning Norwegian for a year.) With a point in time, use „siden“: „Jeg har bodd her **siden** 2022.“',
        ),
        tr(
          'Für vergangene oder kommende Wochentage ist „på mandag“ meist eindeutig. Genauer: „sist mandag“ (letzten Montag) und „neste mandag“ (nächsten Montag).',
          'For past or coming days „på mandag“ is usually clear. More precisely: „sist mandag“ (last Monday) and „neste mandag“ (next Monday).',
        ),
      ],
      contrast: tr(
        'Achtung: „om en uke“ = in einer Woche (Zukunft), „for en uke siden“ = vor einer Woche (Vergangenheit). Das deutsche „vor“ wird also zu „for … siden“.',
        'Careful: „om en uke“ = in a week (future), „for en uke siden“ = a week ago (past).',
      ),
      examples: [
        ex('Vi ses om en time.', 'Wir sehen uns in einer Stunde.', 'See you in an hour.'),
        ex('Jeg flyttet hit for tre år siden.', 'Ich bin vor drei Jahren hierhergezogen.', 'I moved here three years ago.'),
        ex('Hun har jobbet her i fem år.', 'Sie arbeitet seit fünf Jahren hier.', 'She has worked here for five years.'),
        ex('Om morgenen drikker jeg kaffe.', 'Morgens trinke ich Kaffee.', 'In the morning I drink coffee.'),
      ],
      commonErrors: [
        err('Jeg kom før to år.', 'Jeg kom for to år siden.', '„vor zwei Jahren“ = „for to år siden“.', '„two years ago“ = „for to år siden“.'),
        err('Jeg har bodd her siden tre år.', 'Jeg har bodd her i tre år.', 'Dauer → „i“; „siden“ nur mit einem Zeitpunkt.', 'Duration → „i“; „siden“ only with a point in time.'),
        err('på juli', 'i juli', 'Monate mit „i“.', 'Months take „i“.'),
      ],
    },
    (x) => [
      x.cloze('Toget går ___ ti minutter. (in)', [['om']], { why: tr('„in zehn Minuten“ (Zukunft) = om ti minutter.', '„in ten minutes“ (future) = om ti minutter.'), cat: 'preposition' }, ['i', 'om', 'for']),
      x.cloze('Jeg kom til Norge ___ to år ___. (vor zwei Jahren)', [['for'], ['siden']], { why: tr('„vor … Jahren“ = for … siden.', '„… years ago“ = for … siden.'), cat: 'time' }),
      x.cloze('Vi har bodd her ___ fem år. (seit)', [['i']], { why: tr('Dauer mit Perfekt → „i“.', 'Duration with the perfect → „i“.'), cat: 'time' }, ['i', 'siden', 'for']),
      x.cloze('Hun har jobbet her ___ 2021. (seit)', [['siden']], { why: tr('Zeitpunkt → „siden“.', 'Point in time → „siden“.'), cat: 'time' }, ['i', 'siden', 'om']),
      x.mc(tr('Wie sagt man „am Freitag“?', 'How do you say „on Friday“?'), ['på fredag', 'i fredag', 'om fredag', 'til fredag'], 0, { why: tr('Wochentage mit „på“.', 'Days of the week take „på“.'), cat: 'preposition', area: 'grammar' }),
      x.mc(tr('Wie sagt man „im Mai“?', 'How do you say „in May“?'), ['i mai', 'på mai', 'om mai', 'for mai'], 0, { why: tr('Monate mit „i“.', 'Months take „i“.'), cat: 'preposition', area: 'grammar' }),
      x.toNo(tr('Wir sehen uns in einer Woche.', 'See you in a week.'), ['Vi ses om en uke.', 'Vi ses om ei uke.'], { why: tr('„in“ (Zukunft) = om.', '„in“ (future) = om.'), cat: 'time', area: 'writing' }),
      x.findError('Jeg flyttet hit før tre år siden', 3, 'for', { why: tr('„vor … Jahren“ = „for … siden“ (nicht „før“).', '„… years ago“ = „for … siden“ (not „før“).'), cat: 'time' }),
      x.cloze('Butikken er åpen ___ klokka ni. (bis)', [['til']], { why: tr('„bis“ = til.', '„until“ = til.'), cat: 'preposition' }, ['til', 'om', 'på']),
      x.cloze('___ morgenen drikker jeg kaffe. (morgens)', [['Om']], { why: tr('„morgens“ (regelmäßig) = om morgenen.', '„in the morning“ (regularly) = om morgenen.'), cat: 'time' }, ['Om', 'På', 'I']),
      x.cloze('Vi skal til Spania ___ sommer. (diesen Sommer)', [['i']], { why: tr('„diesen Sommer“ = i sommer.', '„this summer“ = i sommer.'), cat: 'time' }, ['i', 'på', 'om']),
      x.mc(tr('Wie sagt man „vor einer Woche“?', 'How do you say „a week ago“?'), ['for en uke siden', 'før en uke', 'om en uke', 'i en uke'], 0, { why: tr('„vor“ (Vergangenheit) = for … siden.', '„ago“ = for … siden.'), cat: 'time', area: 'grammar' }),
      x.toNo(tr('Ich lerne seit zwei Jahren Norwegisch.', 'I have been learning Norwegian for two years.'), ['Jeg har lært norsk i to år.'], { why: tr('Dauer bis jetzt: Perfekt + „i“.', 'Duration up to now: perfect + „i“.'), cat: 'time', area: 'writing' }),
      x.order('Toget går om fem minutter', { also: ['Om fem minutter går toget'], translation: tr('Der Zug fährt in fünf Minuten.', 'The train leaves in five minutes.'), why: tr('„in fünf Minuten“ = om fem minutter.', '„in five minutes“ = om fem minutter.'), cat: 'time' }),
    ],
  ),
];
