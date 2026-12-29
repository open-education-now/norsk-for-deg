/**
 * Exam training (practice tests in the style of the usual German certificates for A2, B1, B2) and stories. Written for this
 * app, no official test items. Questions and answers are in German like in a real test.
 */
import { T } from '../course/text.ts';
import type { ExamQuestion, ExamSet } from '../content/norskprove.ts';
import type { Story } from '../content/stories.ts';
import { seededPermutation } from '../domain/text.ts';

/** The right option is written first; its position is mixed, but always the same. */
const q = (id: string, text: string, ...options: string[]): ExamQuestion => {
  const perm = seededPermutation(options.length, id);
  return { id, q: text, options: perm.map((i) => options[i]!), correct: perm.indexOf(0) };
};
const l = (...lines: [string, string][]): { speaker: string; no: string }[] => lines.map(([speaker, no]) => ({ speaker, no }));

export const exams: ExamSet[] = [
  {
    level: 'A2',
    minutes: { reading: 25, listening: 15, writing: 30, speaking: 10 },
    reading: [
      {
        id: 'de-a2-l1', title: 'Aushang im Treppenhaus',
        text: 'Liebe Nachbarn,\nam Samstag, dem 14. Juni, feiere ich meinen 40. Geburtstag. Die Party beginnt um 19 Uhr in meiner Wohnung im zweiten Stock. Leider kann es etwas lauter werden. Ab 23 Uhr machen wir die Musik leiser, versprochen!\nWenn Sie Lust haben, kommen Sie doch auf ein Glas vorbei. Bei Problemen rufen Sie mich bitte direkt an: 0160 44 17 203.\nViele Grüße\nMarkus Reinhardt',
        questions: [
          q('de-a2-l1-1', 'Warum schreibt Herr Reinhardt?', 'Er möchte die Nachbarn über seine Party informieren.', 'Er sucht eine neue Wohnung.', 'Er beschwert sich über laute Musik.', 'Er verkauft seine Möbel.'),
          q('de-a2-l1-2', 'Was passiert um 23 Uhr?', 'Die Musik wird leiser.', 'Die Party beginnt.', 'Die Nachbarn kommen.', 'Es gibt Essen.'),
          q('de-a2-l1-3', 'Was sollen die Nachbarn tun, wenn es ein Problem gibt?', 'ihn anrufen', 'die Polizei rufen', 'einen Zettel schreiben', 'zum Vermieter gehen'),
        ],
      },
      {
        id: 'de-a2-l2', title: 'Anzeige: Deutsch im Café',
        text: 'Sie lernen Deutsch und möchten mehr sprechen? Unser Sprachcafé trifft sich jeden Mittwoch von 17 bis 19 Uhr in der Stadtbibliothek, Raum 3. Wir trinken Tee, spielen Spiele und unterhalten uns über ein Thema. Sie brauchen keine Anmeldung und es kostet nichts. Bücher und Hausaufgaben gibt es bei uns nicht!\nIm August machen wir Pause. Wir suchen übrigens noch Deutsche, die uns helfen möchten.',
        questions: [
          q('de-a2-l2-1', 'Was macht man im Sprachcafé?', 'sprechen und spielen', 'Grammatik schreiben', 'Bücher kaufen', 'eine Prüfung machen'),
          q('de-a2-l2-2', 'Wie viel kostet es?', 'nichts', 'zwei Euro pro Stunde', 'nur den Tee', 'Das steht nicht im Text.'),
          q('de-a2-l2-3', 'Wann gibt es kein Sprachcafé?', 'im August', 'am Mittwoch', 'abends', 'in den Winterferien'),
        ],
      },
      {
        id: 'de-a2-l3', title: 'E-Mail von Oma',
        text: 'Lieber Finn,\nvielen Dank für deine Karte aus Österreich! Das Bild von dem Berg hängt jetzt an meinem Kühlschrank. Mir geht es wieder gut. Letzte Woche war ich erkältet, aber Frau Schuster von nebenan hat mir Suppe gebracht.\nWann kommst du mich besuchen? Im Garten sind die Kirschen reif, und ich kann sie nicht allein pflücken. Bring doch deine Freundin mit, ich möchte sie so gern kennenlernen. Der Zug um 9:40 Uhr ist am besten, dann hole ich euch mit dem Auto ab.\nDeine Oma',
        questions: [
          q('de-a2-l3-1', 'Wie geht es der Oma jetzt?', 'gut', 'Sie ist erkältet.', 'Sie ist im Krankenhaus.', 'Sie ist traurig.'),
          q('de-a2-l3-2', 'Wobei braucht sie Hilfe?', 'beim Pflücken der Kirschen', 'beim Kochen', 'beim Autofahren', 'beim Einkaufen'),
          q('de-a2-l3-3', 'Wen kennt die Oma noch nicht?', 'Finns Freundin', 'Frau Schuster', 'Finn', 'den Nachbarn'),
        ],
      },
    ],
    listening: [
      { id: 'de-a2-h1', title: 'Im Schuhgeschäft', situation: 'Eine Kundin spricht mit einem Verkäufer.', lines: l(['Verkäufer', 'Guten Tag, kann ich Ihnen helfen?'], ['Nora', 'Ja, ich suche warme Schuhe für den Winter, Größe 39.'], ['Verkäufer', 'Diese hier sind sehr beliebt. Sie kosten 89 Euro.'], ['Nora', 'Schön, aber ein bisschen eng. Haben Sie die auch in 40?'], ['Verkäufer', 'In Braun leider nicht. Nur noch in Schwarz.'], ['Nora', 'Schwarz ist auch gut. Dann nehme ich die.']),
        questions: [q('de-a2-h1-1', 'Welche Schuhe kauft Nora?', 'schwarze in Größe 40', 'braune in Größe 39', 'schwarze in Größe 39', 'keine'), q('de-a2-h1-2', 'Warum nimmt sie nicht Größe 39?', 'Die Schuhe sind zu eng.', 'Die Schuhe sind zu teuer.', 'Es gibt keine mehr.')] },
      { id: 'de-a2-h2', title: 'Ansage auf dem Anrufbeantworter', situation: 'Sie hören eine Nachricht von einer Werkstatt.', lines: l(['Werkstatt', 'Guten Tag, Herr Petrov, hier ist die Autowerkstatt Lindner. Ihr Auto ist fertig. Sie können es heute bis 18 Uhr oder morgen ab 8 Uhr abholen. Die Reparatur kostet 240 Euro. Bitte bringen Sie den Fahrzeugschein mit. Auf Wiederhören!']),
        questions: [q('de-a2-h2-1', 'Was kann Herr Petrov tun?', 'sein Auto abholen', 'sein Auto bringen', 'ein neues Auto kaufen', 'einen Termin machen'), q('de-a2-h2-2', 'Was soll er mitbringen?', 'den Fahrzeugschein', 'den Führerschein', 'nur Bargeld', 'den alten Schlüssel')] },
      { id: 'de-a2-h3', title: 'Pläne fürs Wochenende', situation: 'Zwei Freunde sprechen über das Wochenende.', lines: l(['Lukas', 'Fahren wir am Samstag an den See?'], ['Emma', 'Gern, aber das Radio hat Regen gemeldet.'], ['Lukas', 'Schade. Dann vielleicht ins Museum?'], ['Emma', 'Da war ich letzte Woche. Wollen wir nicht lieber zusammen kochen?'], ['Lukas', 'Gute Idee! Ich bringe den Nachtisch mit.']),
        questions: [q('de-a2-h3-1', 'Was machen Lukas und Emma am Samstag?', 'Sie kochen zusammen.', 'Sie fahren an den See.', 'Sie gehen ins Museum.', 'Sie bleiben allein zu Hause.'), q('de-a2-h3-2', 'Warum fahren sie nicht an den See?', 'Es soll regnen.', 'Emma hat keine Lust.', 'Das Auto ist kaputt.')] },
    ],
    writing: [
      { id: 'de-a2-s1', task: 'Sie können am Freitag nicht zum Deutschkurs kommen. Schreiben Sie Ihrer Lehrerin: Warum kommen Sie nicht? Was möchten Sie wissen?', hint: T('Short and polite, with „Sie“. Give a reason with „weil“.', 'Kort og høflig, med „Sie“. Gi en grunn med „weil“.'), minWords: 30, maxWords: 60, checklist: [T('Greeting and closing', 'Hilsen først og sist'), T('Reason', 'Grunn'), T('Question about homework', 'Spørsmål om lekser'), T('Nouns with capital letters', 'Substantiv med stor bokstav')], model: 'Liebe Frau Arnold,\nleider kann ich am Freitag nicht zum Kurs kommen, weil meine Tochter krank ist und ich mit ihr zum Arzt gehen muss. Können Sie mir bitte sagen, welche Hausaufgaben ich machen soll? Am Montag bin ich wieder da.\nMit freundlichen Grüßen\nAna Costa' },
      { id: 'de-a2-s2', task: 'Ihr Freund Paul hat eine neue Wohnung. Schreiben Sie ihm: Gratulieren Sie, fragen Sie nach der Wohnung und bieten Sie Hilfe an.', hint: T('Informal, with „du“.', 'Uformelt, med „du“.'), minWords: 30, maxWords: 60, checklist: [T('Congratulate', 'Gratuler'), T('At least two questions', 'Minst to spørsmål'), T('Offer help', 'Tilby hjelp'), T('Verb in second position', 'Verbet på andreplass')], model: 'Lieber Paul,\nherzlichen Glückwunsch zur neuen Wohnung! Ich freue mich sehr für dich. Wie groß ist sie, und hast du auch einen Balkon? Am Samstag habe ich Zeit und kann dir beim Umzug helfen. Ich bringe auch Werkzeug mit. Wann soll ich kommen?\nLiebe Grüße\nMilan' },
    ],
    speaking: [
      { id: 'de-a2-p1', task: 'Stellen Sie sich vor: Name, Herkunft, Wohnort, Beruf, Sprachen, Hobbys.', hint: T('Speak for about a minute. Start sentences in different ways.', 'Snakk i omtrent ett minutt. Begynn setningene på forskjellige måter.'), phrases: ['Ich komme aus …', 'Seit … wohne ich in …', 'Ich arbeite als …', 'In meiner Freizeit …'], seconds: 60 },
      { id: 'de-a2-p2', task: 'Planen Sie mit einem Freund einen Ausflug. Wohin? Wann? Wie? Was nehmen Sie mit?', hint: T('Suggest, agree, refuse.', 'Foreslå, si ja, si nei.'), phrases: ['Wollen wir …?', 'Das finde ich gut.', 'Da kann ich leider nicht.', 'Wie wäre es mit …?'], seconds: 60 },
    ],
  },
  {
    level: 'B1',
    minutes: { reading: 35, listening: 20, writing: 40, speaking: 12 },
    reading: [
      {
        id: 'de-b1-l1', title: 'Ein Garten für alle',
        text: 'Noch vor drei Jahren lag auf dem Grundstück hinter dem Bahnhof nur Müll. Heute wachsen dort Tomaten, Bohnen und sogar Weintrauben. „Wir hatten keine Ahnung von Gärten“, gibt Hülya Demirtaş zu, die das Projekt mit zwei Nachbarinnen gegründet hat. „Wir wollten nur, dass unsere Kinder nicht mehr zwischen alten Reifen spielen.“\nDie Stadt stellte ihnen die Fläche kostenlos zur Verfügung, unter einer Bedingung: Der Garten muss für jeden offen sein. Deshalb gibt es keinen Zaun und kein Schloss. Natürlich verschwinden manchmal ein paar Erdbeeren. „Das gehört dazu“, meint Hülya. Inzwischen kümmern sich über vierzig Menschen um die Beete. Wer gießt, darf auch ernten.',
        questions: [
          q('de-b1-l1-1', 'Warum haben die Frauen den Garten angelegt?', 'Die Kinder sollten einen besseren Platz zum Spielen haben.', 'Sie waren erfahrene Gärtnerinnen.', 'Sie wollten Gemüse verkaufen.', 'Die Stadt hatte sie darum gebeten.'),
          q('de-b1-l1-2', 'Welche Bedingung stellte die Stadt?', 'Der Garten muss für alle zugänglich sein.', 'Es muss einen Zaun geben.', 'Die Frauen müssen Miete zahlen.', 'Es dürfen nur Kinder hinein.'),
          q('de-b1-l1-3', 'Wie reagiert Hülya, wenn Erdbeeren fehlen?', 'Sie nimmt es gelassen.', 'Sie ruft die Polizei.', 'Sie baut einen Zaun.', 'Sie hört mit dem Projekt auf.'),
        ],
      },
      {
        id: 'de-b1-l2', title: 'Leserfrage: Darf mein Kollege mithören?',
        text: 'Frage: Mein Kollege sitzt mir direkt gegenüber und hört jedes meiner Telefongespräche. Danach kommentiert er sie sogar! Was kann ich tun? (Birte, 34)\nAntwort unserer Expertin: Liebe Birte, vermutlich merkt Ihr Kollege gar nicht, wie unangenehm Ihnen das ist. Sprechen Sie ihn deshalb zuerst freundlich und unter vier Augen an. Sagen Sie nicht „Sie hören immer zu!“, sondern beschreiben Sie, wie es Ihnen geht: „Ich kann mich schlecht konzentrieren, wenn meine Gespräche kommentiert werden.“ Für private Telefonate suchen Sie sich am besten einen anderen Raum. Erst wenn sich nach einigen Wochen nichts ändert, sollten Sie mit Ihrer Vorgesetzten reden.',
        questions: [
          q('de-b1-l2-1', 'Was soll Birte zuerst tun?', 'allein mit dem Kollegen sprechen', 'die Chefin informieren', 'einen Brief schreiben', 'den Arbeitsplatz wechseln'),
          q('de-b1-l2-2', 'Wie soll sie das Problem formulieren?', 'aus ihrer eigenen Sicht', 'als Vorwurf', 'als Witz', 'schriftlich'),
          q('de-b1-l2-3', 'Wann ist ein Gespräch mit der Vorgesetzten sinnvoll?', 'wenn das erste Gespräch nichts ändert', 'sofort', 'nie', 'vor dem Gespräch mit dem Kollegen'),
        ],
      },
      {
        id: 'de-b1-l3', title: 'Aus der Hausordnung',
        text: 'Waschküche: Die Maschinen dürfen von 7 bis 21 Uhr benutzt werden, sonntags gar nicht. Bitte tragen Sie sich vorher in die Liste ein. Wäsche, die länger als zwei Stunden in der Maschine liegt, darf von anderen Mietern herausgenommen werden.\nFahrräder gehören in den Keller, nicht in den Hausflur. Im Flur versperren sie den Fluchtweg.\nMüll: Große Gegenstände wie Möbel oder Matratzen werden von der Stadt kostenlos abgeholt. Melden Sie sie mindestens zwei Wochen vorher an. Wer Möbel einfach neben die Tonnen stellt, muss die Kosten selbst tragen.',
        questions: [
          q('de-b1-l3-1', 'Wann darf man nicht waschen?', 'am Sonntag', 'um 8 Uhr morgens', 'am Samstagabend um 20 Uhr', 'am Nachmittag'),
          q('de-b1-l3-2', 'Warum dürfen Fahrräder nicht im Flur stehen?', 'Bei Gefahr muss der Weg frei sein.', 'Sie werden dort gestohlen.', 'Sie machen den Boden schmutzig.', 'Der Keller ist zu klein.'),
          q('de-b1-l3-3', 'Was muss man tun, wenn man ein altes Sofa loswerden will?', 'es rechtzeitig bei der Stadt anmelden', 'es neben die Tonnen stellen', 'es in den Keller bringen', 'dafür immer bezahlen'),
        ],
      },
    ],
    listening: [
      { id: 'de-b1-h1', title: 'Umfrage: Wie kommst du zur Arbeit?', situation: 'Ein Reporter spricht mit einer Frau auf der Straße.', lines: l(['Reporter', 'Entschuldigung, wie kommen Sie morgens zur Arbeit?'], ['Frauke', 'Seit einem halben Jahr mit dem Rad. Vorher bin ich immer Auto gefahren.'], ['Reporter', 'Und warum haben Sie gewechselt?'], ['Frauke', 'Ehrlich gesagt nicht wegen der Umwelt. Mein Auto war kaputt, und die Reparatur war mir zu teuer.'], ['Reporter', 'Und im Winter?'], ['Frauke', 'Im Januar habe ich manchmal den Bus genommen, als es glatt war. Aber ich bin seitdem nicht ein einziges Mal krank gewesen!']),
        questions: [q('de-b1-h1-1', 'Warum fährt die Frau jetzt Rad?', 'Die Autoreparatur war zu teuer.', 'Sie möchte die Umwelt schützen.', 'Der Arzt hat es empfohlen.'), q('de-b1-h1-2', 'Wann hat sie den Bus genommen?', 'wenn es glatt war', 'wenn sie krank war', 'jeden Tag im Winter'), q('de-b1-h1-3', 'Was hat sich für sie verbessert?', 'ihre Gesundheit', 'ihr Gehalt', 'ihr Auto')] },
      { id: 'de-b1-h2', title: 'Durchsage im Kaufhaus', situation: 'Sie hören eine Durchsage.', lines: l(['Ansage', 'Liebe Kundinnen und Kunden, wegen einer technischen Störung sind unsere Rolltreppen zurzeit außer Betrieb. Bitte benutzen Sie die Aufzüge neben der Parfümerie oder die Treppen am Südeingang. Das Restaurant im fünften Stock bleibt geöffnet. Als kleine Entschädigung erhalten Sie dort heute jeden Kaffee zum halben Preis.']),
        questions: [q('de-b1-h2-1', 'Was funktioniert nicht?', 'die Rolltreppen', 'die Aufzüge', 'die Kassen', 'das Restaurant'), q('de-b1-h2-2', 'Was bekommen die Kunden?', 'billigeren Kaffee', 'einen kostenlosen Kaffee', 'einen Gutschein für Parfüm', 'Geld zurück')] },
      { id: 'de-b1-h3', title: 'Die Wohngemeinschaft', situation: 'Zwei Mitbewohner unterhalten sich.', lines: l(['Aylin', 'Du, Jonas, wir müssen mal über die Küche reden.'], ['Jonas', 'Oh je. Ist es wieder so schlimm?'], ['Aylin', 'Seit Dienstag steht da dein Geschirr. Ich habe dir sogar einen Zettel geschrieben.'], ['Jonas', 'Den habe ich gesehen. Tut mir leid, ich hatte zwei Prüfungen. Ich mache es sofort.'], ['Aylin', 'Danke. Vielleicht brauchen wir doch einen Putzplan.'], ['Jonas', 'Einverstanden, wenn ich montags nicht dran bin.']),
        questions: [q('de-b1-h3-1', 'Worüber beschwert sich Aylin?', 'über schmutziges Geschirr', 'über laute Musik', 'über die Miete', 'über Jonas’ Prüfungen'), q('de-b1-h3-2', 'Was schlägt sie vor?', 'einen Putzplan', 'eine neue Küche', 'einen Umzug', 'mehr Zettel')] },
    ],
    writing: [
      { id: 'de-b1-s1', task: 'In einem Online-Forum wird gefragt: „Sollten Geschäfte auch am Sonntag öffnen?“ Schreiben Sie Ihre Meinung und begründen Sie sie.', hint: T('Opinion, two reasons, an example, conclusion.', 'Mening, to begrunnelser, et eksempel, konklusjon.'), minWords: 80, maxWords: 140, checklist: [T('Clear opinion', 'Tydelig mening'), T('Two reasons', 'To begrunnelser'), T('One sentence with obwohl or trotzdem', 'En setning med obwohl eller trotzdem'), T('Conclusion', 'Konklusjon')], model: 'Ich bin dagegen, dass Geschäfte am Sonntag öffnen. Natürlich wäre es praktisch, wenn man jederzeit einkaufen könnte. Trotzdem finde ich einen gemeinsamen freien Tag wichtiger. Viele Familien haben nur am Sonntag Zeit füreinander, weil die Eltern in der Woche zu verschiedenen Zeiten arbeiten. Meine Schwester ist zum Beispiel Verkäuferin und müsste dann auch sonntags weg, während ihre Kinder zu Hause sind.\nAußerdem glaube ich nicht, dass die Leute mehr kaufen würden. Sie hätten ja nicht mehr Geld, sondern nur mehr Zeit zum Ausgeben. Wer etwas vergessen hat, kann zum Bahnhof gehen oder die Nachbarn fragen. Das ist vielleicht sogar schöner!' },
      { id: 'de-b1-s2', task: 'Sie haben im Zug Ihre Jacke vergessen. Schreiben Sie an das Fundbüro der Bahn: Wann und wo? Wie sieht sie aus? Was war darin? Was sollen sie tun?', hint: T('Formal email, precise details.', 'Formell e-post, nøyaktige opplysninger.'), minWords: 60, maxWords: 110, checklist: [T('Train, date, seat', 'Tog, dato, plass'), T('Description with adjectives', 'Beskrivelse med adjektiv'), T('What was in it?', 'Hva var i den?'), T('Request and contact', 'Ønske og kontakt')], model: 'Sehr geehrte Damen und Herren,\nam 8. Oktober bin ich mit dem ICE 571 von Hannover nach Frankfurt gefahren und habe in Wagen 7 meine Jacke vergessen. Ich saß auf Platz 42 am Fenster.\nEs ist eine dunkelblaue Regenjacke mit einer gelben Kapuze. In der linken Tasche waren ein Schlüssel mit einem roten Band und eine Lesebrille, die ich dringend brauche.\nKönnten Sie bitte nachsehen, ob die Jacke abgegeben wurde? Wenn ja, würde ich sie gern in Frankfurt abholen. Sie erreichen mich unter 0152 3381 907.\nVielen Dank für Ihre Mühe!\nMit freundlichen Grüßen\nTomasz Zieliński' },
    ],
    speaking: [
      { id: 'de-b1-p1', task: 'Halten Sie einen kurzen Vortrag zum Thema „Brauchen Kinder Haustiere?“. Nennen Sie Vor- und Nachteile und Ihre eigene Erfahrung.', hint: T('Introduction – pros – cons – opinion.', 'Innledning – fordeler – ulemper – mening.'), phrases: ['Ich möchte über … sprechen.', 'Ein Vorteil ist, dass …', 'Andererseits …', 'Meiner Meinung nach …'], seconds: 120 },
      { id: 'de-b1-p2', task: 'Ihre Kollegin geht in Rente. Planen Sie eine Abschiedsfeier: Ort, Geschenk, Programm, Kosten.', hint: T('Suggest, react, agree.', 'Foreslå, reager, bli enige.'), phrases: ['Ich schlage vor, dass …', 'Das ist eine gute Idee, aber …', 'Wer kümmert sich um …?', 'Dann machen wir es so.'], seconds: 120 },
    ],
  },
  {
    level: 'B2',
    minutes: { reading: 45, listening: 25, writing: 60, speaking: 15 },
    reading: [
      {
        id: 'de-b2-l1', title: 'Das Ende der Faxgeräte?',
        text: 'Kaum etwas wird im Ausland so gern belächelt wie die Treue deutscher Behörden zum Faxgerät. Als während der Pandemie Gesundheitsämter ihre Zahlen per Fax übermittelten, staunte halb Europa. Dabei hat die Sache einen nüchternen Hintergrund: Lange galt ein Fax vor Gericht als Nachweis, dass ein Schreiben fristgerecht eingegangen war, eine einfache E-Mail hingegen nicht.\nInzwischen bröckelt diese Begründung. Telefonleitungen sind digital, und Datenschützer weisen darauf hin, dass ein Fax kaum sicherer ist als eine Postkarte. Mehrere Parlamente haben ihre Geräte abgeschafft. In manchen Arztpraxen und Kanzleien piept es dennoch weiter. „Das Gerät ist nicht das Problem“, sagt die Verwaltungsforscherin Jutta Reimers. „Es ist ein Symptom. Solange zwei Ämter unterschiedliche Programme verwenden, bleibt das Fax die einzige Sprache, die beide verstehen.“',
        questions: [
          q('de-b2-l1-1', 'Warum wurde das Fax so lange benutzt?', 'Es galt rechtlich als Nachweis.', 'Es war billiger als die Post.', 'Es war besonders modern.', 'Andere Länder verlangten es.'),
          q('de-b2-l1-2', 'Was sagen Datenschützer?', 'Ein Fax ist nicht besonders sicher.', 'E-Mails sind verboten.', 'Faxgeräte sind die sicherste Lösung.', 'Postkarten sollte man abschaffen.'),
          q('de-b2-l1-3', 'Worin sieht Frau Reimers das eigentliche Problem?', 'Die Systeme der Ämter passen nicht zusammen.', 'Die Mitarbeiter sind zu alt.', 'Die Geräte sind kaputt.', 'Die Telefonleitungen sind digital.'),
        ],
      },
      {
        id: 'de-b2-l2', title: 'Pfand auf Kaffeebecher',
        text: 'Seit 2023 müssen größere Cafés in Deutschland neben Einwegbechern auch Mehrwegbecher anbieten, gegen Pfand und ohne Aufpreis. Die Bilanz fällt gemischt aus. Zwar kennen die meisten Kunden das Angebot, genutzt wird es jedoch selten: Schätzungen zufolge geht nur ein kleiner Teil der Getränke in Mehrwegbechern über die Theke.\nAn der Qualität der Becher liegt es offenbar nicht. Vielmehr scheitert das System an der Bequemlichkeit. Wer den Becher nicht überall zurückgeben kann, müsste ihn den ganzen Tag mit sich herumtragen. Erfolgreicher sind deshalb Städte, in denen sich viele Betriebe auf ein gemeinsames System geeinigt haben. In einer süddeutschen Universitätsstadt führte zudem eine Abgabe von fünfzig Cent auf jeden Einwegbecher zu einem Umdenken: Plötzlich brachten viele ihren eigenen Becher mit.',
        questions: [
          q('de-b2-l2-1', 'Wie wird das Angebot angenommen?', 'Es ist bekannt, wird aber wenig genutzt.', 'Niemand kennt es.', 'Fast alle nutzen es.', 'Es wurde wieder verboten.'),
          q('de-b2-l2-2', 'Woran scheitert es vor allem?', 'an der umständlichen Rückgabe', 'am Geschmack des Kaffees', 'am hohen Preis der Getränke', 'an schlechten Bechern'),
          q('de-b2-l2-3', 'Was hat in einer Stadt gewirkt?', 'eine Abgabe auf Einwegbecher', 'kostenloser Kaffee', 'ein Verbot von Cafés', 'mehr Werbung'),
        ],
      },
      {
        id: 'de-b2-l3', title: 'Leserbrief: Mehr Mut zur Lücke',
        text: 'Mit Kopfschütteln habe ich Ihren Artikel über den „idealen Lebenslauf“ gelesen. Angeblich, so Ihr Autor, müsse jede Pause erklärt werden, sonst werde man aussortiert. Ich leite seit zwanzig Jahren einen Betrieb mit sechzig Angestellten und kann nur sagen: Die interessantesten Menschen, die ich eingestellt habe, hatten Lücken. Einer hatte seinen Vater gepflegt, eine andere war ein Jahr lang auf einem Frachtschiff gewesen. Beide wussten, was sie wollten und was nicht.\nFreilich gibt es Personalabteilungen, die stur nach Schema auswählen. Aber wollen wir Bewerber wirklich dazu erziehen, ihr Leben passend zu lügen? Mir ist ein ehrliches „Da habe ich nachgedacht“ lieber als zehn Zertifikate.\nKonrad Wieland, Gießen',
        questions: [
          q('de-b2-l3-1', 'Wie steht der Schreiber zum Artikel?', 'Er widerspricht ihm.', 'Er stimmt ihm zu.', 'Er hat ihn nicht verstanden.', 'Er bleibt neutral.'),
          q('de-b2-l3-2', 'Womit begründet er seine Meinung?', 'mit eigener Erfahrung als Arbeitgeber', 'mit einer Studie', 'mit einem Gesetz', 'mit seinem eigenen Lebenslauf'),
          q('de-b2-l3-3', 'Was wünscht er sich von Bewerbern?', 'Ehrlichkeit', 'viele Zertifikate', 'lückenlose Lebensläufe', 'Erfahrung auf Schiffen'),
        ],
      },
    ],
    listening: [
      { id: 'de-b2-h1', title: 'Im Gespräch: Die Glockengießerin', situation: 'Ein Interview im Kulturradio.', lines: l(['Moderator', 'Frau Albers, Sie gießen Kirchenglocken. Wie viele Menschen in Deutschland können das noch?'], ['Frau Albers', 'Es gibt nur noch eine Handvoll Betriebe. Zu Zeiten meines Großvaters waren es über hundert.'], ['Moderator', 'Was ist das Schwierigste daran?'], ['Frau Albers', 'Die Geduld. Die Form bauen wir über Wochen, der Guss selbst dauert wenige Minuten. Wenn dann etwas schiefgeht, beginnt man von vorn.'], ['Moderator', 'Und woran merken Sie, ob es gelungen ist?'], ['Frau Albers', 'Man hört es erst, wenn die Glocke abgekühlt und geputzt ist. Dann schlägt man sie zum ersten Mal an. In diesem Moment atmet niemand.']),
        questions: [q('de-b2-h1-1', 'Wie hat sich der Beruf entwickelt?', 'Es gibt viel weniger Betriebe als früher.', 'Er wird immer beliebter.', 'Er ist ausgestorben.'), q('de-b2-h1-2', 'Was dauert am längsten?', 'der Bau der Form', 'der Guss', 'das Putzen'), q('de-b2-h1-3', 'Wann weiß man, ob die Glocke gut ist?', 'beim ersten Anschlagen', 'während des Gusses', 'nach einem Jahr')] },
      { id: 'de-b2-h2', title: 'Auf der Eigentümerversammlung', situation: 'Zwei Eigentümer diskutieren über eine Solaranlage.', lines: l(['Frau Hinz', 'Ich bin ja nicht gegen Solarstrom, aber vierzigtausend Euro sind viel Geld.'], ['Herr Balta', 'Sicher, doch nach etwa zwölf Jahren hätte sich die Anlage bezahlt gemacht.'], ['Frau Hinz', 'In zwölf Jahren bin ich achtundachtzig, Herr Balta.'], ['Herr Balta', 'Und wenn wir die Kosten über einen Kredit verteilen? Dann wären es nur dreißig Euro im Monat, und der Strom fürs Treppenhaus wäre umsonst.'], ['Frau Hinz', 'Darüber ließe sich reden. Aber ich möchte vorher ein zweites Angebot sehen.']),
        questions: [q('de-b2-h2-1', 'Welches Argument hat Frau Hinz?', 'Für sie lohnt es sich wegen ihres Alters kaum.', 'Solarstrom sei gefährlich.', 'Das Dach sei zu klein.'), q('de-b2-h2-2', 'Wie endet das Gespräch?', 'Sie ist offen, will aber ein weiteres Angebot.', 'Sie stimmt sofort zu.', 'Sie lehnt endgültig ab.')] },
      { id: 'de-b2-h3', title: 'Nachrichten aus der Region', situation: 'Sie hören eine Meldung im Radio.', lines: l(['Sprecherin', 'Nach monatelangem Streit hat der Kreistag gestern Abend beschlossen, die Bahnstrecke nach Altenbrück wieder in Betrieb zu nehmen. Sie war 1984 stillgelegt worden. Die Kosten werden auf rund neunzehn Millionen Euro geschätzt, von denen das Land drei Viertel übernimmt. Kritiker bezweifeln, dass genügend Fahrgäste umsteigen werden. Die ersten Züge sollen in vier Jahren fahren.']),
        questions: [q('de-b2-h3-1', 'Was wurde beschlossen?', 'Eine alte Bahnstrecke wird wieder eröffnet.', 'Eine Bahnstrecke wird stillgelegt.', 'Eine neue Straße wird gebaut.'), q('de-b2-h3-2', 'Wer bezahlt den größten Teil?', 'das Land', 'der Kreis', 'die Fahrgäste', 'die Bahn')] },
    ],
    writing: [
      { id: 'de-b2-s1', task: 'Schreiben Sie einen Beitrag für eine Zeitung: „Sollte man in Schulen Noten abschaffen?“ Wägen Sie Argumente ab und nehmen Sie Stellung.', hint: T('Introduction, arguments on both sides, your position, outlook.', 'Innledning, argumenter på begge sider, ditt standpunkt, utblikk.'), minWords: 150, maxWords: 250, checklist: [T('Interesting start', 'Interessant start'), T('Both sides', 'Begge sider'), T('Linking words', 'Bindeord'), T('Reasoned opinion', 'Begrunnet mening')], model: 'Eine Zwei in Mathematik – was sagt sie eigentlich aus? Seit Jahren wird darüber gestritten, ob Schulnoten noch zeitgemäß sind.\nBefürworter betonen, Noten seien leicht verständlich und machten Leistungen vergleichbar. Wer sich um einen Ausbildungsplatz bewirbt, brauche einen Nachweis, den jeder Betrieb lesen kann. Zudem spornten sie manche Schüler an.\nDagegen lässt sich einwenden, dass diese Vergleichbarkeit oft nur scheinbar besteht. Dieselbe Arbeit wird von zwei Lehrkräften nicht selten unterschiedlich bewertet. Schwerer wiegt für mich ein anderer Punkt: Eine Vier verrät einem Kind zwar, dass etwas fehlt, aber nicht, was es tun kann. Ein kurzer, ehrlicher Text leistet hier deutlich mehr.\nIch halte deshalb einen Mittelweg für sinnvoll. In den ersten sechs Schuljahren sollten Kinder ausschließlich schriftliche Rückmeldungen bekommen; danach könnten Noten hinzukommen, sofern sie erläutert werden. Das kostet Zeit, und die müsste man den Schulen auch geben. Wer an dieser Stelle spart, darf sich über das Ergebnis nicht beschweren – egal, mit welcher Note man es bewertet.' },
      { id: 'de-b2-s2', task: 'Ihr Sprachkurs hatte weniger Stunden als vereinbart. Schreiben Sie eine Beschwerde an die Sprachschule und fordern Sie eine Lösung.', hint: T('Factual, with dates, a clear demand and a deadline.', 'Saklig, med datoer, et tydelig krav og en frist.'), minWords: 100, maxWords: 180, checklist: [T('Contract details', 'Opplysninger om avtalen'), T('What went wrong?', 'Hva gikk galt?'), T('Demand and deadline', 'Krav og frist'), T('Polite tone', 'Høflig tone')], model: 'Sehr geehrte Damen und Herren,\nvom 2. März bis zum 30. April habe ich an Ihrem Intensivkurs B2 (Kursnummer 417) teilgenommen. Laut Vertrag umfasst der Kurs 120 Unterrichtsstunden. Tatsächlich fanden jedoch nur 98 Stunden statt, da der Unterricht an fünf Tagen ohne Ersatz ausfiel.\nFür eine Erkrankung der Lehrkraft habe ich selbstverständlich Verständnis. Allerdings wurden wir mehrfach erst vor verschlossener Tür informiert, obwohl einige von uns über eine Stunde Anfahrt haben. Auf meine Nachfrage vom 24. April habe ich bis heute keine Antwort erhalten.\nIch bitte Sie daher, mir entweder die fehlenden 22 Stunden in einem anderen Kurs anzubieten oder den entsprechenden Teil der Gebühr, also 187 Euro, zu erstatten. Bitte teilen Sie mir bis zum 20. Mai mit, welche Lösung Sie vorschlagen.\nMit freundlichen Grüßen\nLeila Haddad' },
    ],
    speaking: [
      { id: 'de-b2-p1', task: 'Halten Sie einen Vortrag: „Ehrenamt – Bereicherung oder Ausbeutung?“ Beschreiben Sie Formen, Vor- und Nachteile und geben Sie ein Beispiel.', hint: T('Clear structure with signposts, about four minutes.', 'Tydelig struktur med vegvisere, omtrent fire minutter.'), phrases: ['Zunächst möchte ich …', 'Ein weiterer Aspekt ist …', 'Nicht zu vergessen ist …', 'Zusammenfassend lässt sich sagen, …'], seconds: 240 },
      { id: 'de-b2-p2', task: 'Diskutieren Sie: „Sollte der öffentliche Nahverkehr kostenlos sein?“ Vertreten Sie Ihren Standpunkt und reagieren Sie auf Gegenargumente.', hint: T('Concede, then refute.', 'Innrøm, så tilbakevis.'), phrases: ['Da gebe ich Ihnen recht, allerdings …', 'Das überzeugt mich nicht ganz, weil …', 'Man darf nicht übersehen, dass …', 'Können wir uns darauf einigen, dass …?'], seconds: 240 },
    ],
  },
];

export const stories: Story[] = [
  {
    id: 'de-st-b1-1', level: 'B1', title: 'Der Koffer am Gleis',
    teaser: T('Malik finds a suitcase that belongs to nobody – and inside it a whole life.', 'Malik finner en koffert som ingen eier – og inni den et helt liv.'),
    text: 'Der letzte Zug nach Görlitz war schon weg, als Malik den Koffer sah. Er stand ganz allein auf Gleis 2, alt und braun, mit einem Band darum. Malik wartete zehn Minuten. Niemand kam.\nEr trug den Koffer zum Schalter, aber der war geschlossen. Also nahm er ihn mit nach Hause. Auf dem Band stand ein Name: „E. Lorenz“. Keine Adresse, keine Nummer.\n„Du musst ihn öffnen“, sagte seine Mitbewohnerin. Im Koffer lagen keine Kleider, sondern Hefte. Hunderte von Rezepten, mit der Hand geschrieben, das älteste von 1958. Neben jedem Rezept stand ein Satz: „Für Papas Geburtstag.“ – „Als wir kein Geld hatten.“ – „Das hat Karl nie gemocht, aber immer gegessen.“\nMalik ist Koch. Er las die ganze Nacht. Am nächsten Morgen schrieb er eine Anzeige und kochte, während er wartete, die Linsensuppe von Seite 112. Nach drei Tagen klingelte es. Vor der Tür stand eine kleine alte Dame. Sie roch die Suppe, bevor sie ihn sah. „Da fehlt Essig“, sagte sie. Dann fing sie an zu weinen, und dann lachte sie.\nHeute hängt in Maliks Restaurant ein kleines Schild: „Suppe nach Frau Lorenz“. Sie kommt jeden Donnerstag und probiert. Meistens fehlt Salz.',
    questions: [
      q('de-st-b1-1-1', 'Was war in dem Koffer?', 'Hefte mit Rezepten', 'alte Kleider', 'Geld', 'Bücher über Karl'),
      q('de-st-b1-1-2', 'Was bedeutet „Das hat Karl nie gemocht, aber immer gegessen“?', 'Karl wollte sie nicht verletzen.', 'Karl hatte immer Hunger.', 'Karl konnte nicht kochen.', 'Karl war nie zu Hause.'),
      q('de-st-b1-1-3', 'Woran erkennt die alte Dame ihr Rezept?', 'am Geruch', 'am Schild', 'am Koffer', 'an der Anzeige'),
    ],
  },
  {
    id: 'de-st-b1-2', level: 'B1', title: 'Null Komma fünf Grad',
    teaser: T('A swimmer, an ice-cold lake and a bet that gets out of hand.', 'En svømmer, en iskald innsjø og et veddemål som går over styr.'),
    text: 'Alles begann mit einem Satz, den Renate an ihrem sechzigsten Geburtstag sagte: „Im Januar schwimme ich durch den Schliersee.“ Ihre Kollegen lachten. Nur Tobias aus der Buchhaltung lachte nicht. „Wetten, dass nicht?“, sagte er. „Um eine Kiste Wein.“\nRenate war im Leben noch nie im kalten Wasser gewesen. Am nächsten Morgen duschte sie kalt, zwölf Sekunden lang. Sie schrie so laut, dass der Nachbar klopfte. Im September ging sie jeden Tag in den See, im Oktober wurde sie fast süchtig danach. Im November hatte sie eine Gruppe um sich: eine Lehrerin, zwei Rentner und einen schweigsamen Polizisten.\nAm 20. Januar hatte das Wasser null Komma fünf Grad. Tobias stand in einer dicken Jacke am Ufer, mit dem Wein unter dem Arm. Renate ging hinein, schwamm dreißig Meter hinaus, und dann drehte sie um. Es wurde still. Durch den ganzen See? Unmöglich, das hatte sie schon im Oktober verstanden.\n„Du hast verloren“, sagte Tobias leise. Renate stand rot wie ein Krebs im Schnee und strahlte. „Ja“, sagte sie. „Gib mir ein Handtuch. Und nächsten Samstag kommst du mit.“\nDen Wein haben sie zusammen getrunken. Tobias schafft inzwischen vier Minuten. Er schreit immer noch.',
    questions: [
      q('de-st-b1-2-1', 'Warum geht Renate zuerst kalt duschen?', 'Sie bereitet sich vor.', 'Die Heizung ist kaputt.', 'Der Arzt hat es gesagt.', 'Sie will den Nachbarn ärgern.'),
      q('de-st-b1-2-2', 'Wer gewinnt die Wette?', 'Tobias', 'Renate', 'der Polizist', 'niemand'),
      q('de-st-b1-2-3', 'Warum strahlt Renate trotzdem?', 'Sie hat etwas Schöneres gefunden als den Sieg.', 'Sie hat den ganzen See geschafft.', 'Tobias hat sich entschuldigt.', 'Sie mag keinen Wein.'),
    ],
  },
  {
    id: 'de-st-b2-1', level: 'B2', title: 'Die Frau, die zu spät kam',
    teaser: T('In a city that is always on time, one clock goes its own way.', 'I en by som alltid er presis, går én klokke sin egen gang.'),
    text: 'In der ganzen Stadt war bekannt, dass die Uhr am Alten Markt sieben Minuten nachging. Niemand wusste, seit wann, und niemand hatte sie je gestellt. Wer am Alten Markt wohnte, rechnete eben um.\nAls der neue Bürgermeister davon erfuhr, war er entsetzt. Eine moderne Stadt, erklärte er, könne sich keine falsche Uhr leisten. Er beauftragte eine Firma aus Nürnberg. Am Tag vor der Reparatur betrat eine Frau in den Siebzigern das Rathaus, Frau Wieczorek, Schneiderin, und bat um ein Gespräch.\n„Am 3. Oktober 1971“, begann sie, „war ich um sechs mit jemandem unter dieser Uhr verabredet. Wir wollten zusammen weggehen, über die Grenze. Er hatte gesagt, er werde genau bis sechs warten, keine Minute länger, es sei zu gefährlich. Ich habe den Bus verpasst. Ich bin gerannt. Als ich ankam, war es sieben Minuten nach sechs, aber die Uhr zeigte Punkt sechs. Und er stand noch da.“\nDer Bürgermeister schwieg. „Der Uhrmacher von damals“, fuhr sie fort, „hatte uns vom Fenster aus beobachtet. Das hat er mir Jahre später erzählt. Er hatte die Zeiger angehalten. Danach hat er es nie übers Herz gebracht, sie wieder vorzustellen.“\nDie Firma aus Nürnberg wurde abbestellt. Auf der Rechnung für die Anfahrt steht als Begründung: „Uhr geht richtig.“',
    questions: [
      q('de-st-b2-1-1', 'Warum ging die Uhr nach?', 'Der Uhrmacher hatte sie angehalten, um zu helfen.', 'Sie war alt und kaputt.', 'Der Bürgermeister wollte es so.', 'Eine Firma hatte einen Fehler gemacht.'),
      q('de-st-b2-1-2', 'Was wäre ohne den Uhrmacher passiert?', 'Der Mann wäre schon gegangen.', 'Die Frau hätte den Bus bekommen.', 'Die Grenze wäre offen gewesen.', 'Die Uhr wäre repariert worden.'),
      q('de-st-b2-1-3', 'Was bedeutet „Uhr geht richtig“ am Ende?', 'Man lässt sie so, weil ihre Geschichte wichtiger ist.', 'Die Firma hat sie repariert.', 'Sie zeigt jetzt die genaue Zeit.', 'Der Bürgermeister hat sich geirrt.'),
    ],
  },
  {
    id: 'de-st-b2-2', level: 'B2', title: 'Nachtschicht',
    teaser: T('Two strangers share a desk and never meet – except on yellow slips of paper.', 'To fremmede deler skrivebord og møtes aldri – unntatt på gule lapper.'),
    text: 'Tagsüber gehörte der Schreibtisch im dritten Stock Herrn Kühn, nachts gehörte er Samira. Er prüfte Versicherungsfälle, sie überwachte die Server. Gesehen hatten sie sich nie.\nDer erste Zettel klebte im März am Bildschirm: „Bitte Stuhl nicht verstellen! K.“ Samira, die um zehn Uhr abends müde und einen Kopf kleiner war als er, schrieb darunter: „Dann bitte kürzere Beine mitbringen. S.“ Am nächsten Abend lag auf der Tastatur eine Schraube mit einem Pfeil: „Damit geht es schneller. K.“\nSo fing es an. Aus Beschwerden wurden Fragen, aus Fragen wurden Geschichten. Er schrieb über seinen Sohn, der nicht mehr anrief. Sie schrieb über die Prüfung, für die sie zwischen zwei und vier Uhr morgens lernte. Als sie durchfiel, fand sie einen Apfelkuchen und den Satz: „Beim zweiten Mal kennt man wenigstens die Fragen.“ Als sein Sohn doch anrief, stand da nur: „!!!“\nIm Dezember wurde die Abteilung verlegt. Auf dem letzten Zettel schlug Herr Kühn ein Treffen vor, Café Brandt, Samstag um drei. Samira saß pünktlich dort und erkannte ihn sofort, obwohl sie ihn noch nie gesehen hatte. Er verstellte gerade seinen Stuhl.\nSie redeten zehn Minuten, dann wussten beide nicht weiter. Schließlich zog er einen gelben Block aus der Tasche, schob ihn über den Tisch und legte einen Stift dazu. „Besser?“, fragte er. „Viel besser“, schrieb sie.',
    questions: [
      q('de-st-b2-2-1', 'Warum kannten sich die beiden nicht persönlich?', 'Sie arbeiteten zu verschiedenen Zeiten.', 'Sie arbeiteten in verschiedenen Städten.', 'Sie mochten sich nicht.', 'Samira war neu in der Firma.'),
      q('de-st-b2-2-2', 'Was will Herr Kühn mit dem Satz über „das zweite Mal“?', 'Samira Mut machen', 'Samira kritisieren', 'die Fragen verraten', 'von seinem Sohn erzählen'),
      q('de-st-b2-2-3', 'Warum holt er am Ende den Block heraus?', 'Schreiben fällt ihnen leichter als Reden.', 'Er kann nicht sprechen.', 'Er möchte die Rechnung schreiben.', 'Das Café ist zu laut.'),
    ],
  },
  {
    id: 'de-st-c1-1', level: 'C1', title: 'Das Wörterbuch meines Vaters',
    teaser: T('A daughter inherits a dictionary in which some words have been crossed out.', 'En datter arver en ordbok der noen ord er strøket over.'),
    text: 'Mein Vater besaß, als er starb, sechs Hemden, eine Taschenuhr und ein Wörterbuch. Die Hemden waren zu groß, die Uhr blieb stehen, sobald man sie trug. Blieb das Wörterbuch.\nEr war 1969 aus Anatolien gekommen, um ein Jahr in einer Zementfabrik bei Beckum zu arbeiten, und dann hatte er es gemacht wie alle: Er verlängerte das Jahr vierzigmal. Deutsch lernte er abends, Wort für Wort, mit einem Bleistift, der so kurz war, dass er ihn kaum noch halten konnte.\nErst als ich das Buch durchblätterte, bemerkte ich die Striche. Manche Wörter waren sorgfältig durchgestrichen, offenbar über Jahre hinweg. „Gastarbeiter“ fehlte, „Rückkehr“ ebenso. „Danke“ war durchgestrichen und später wieder eingefügt worden. Neben „Heimat“ standen drei Fragezeichen in unterschiedlicher Schrift, als hätte er alle zehn Jahre nachgesehen, ob es eine Antwort gebe.\nUnterstrichen hingegen waren nur wenige Wörter: „Feierabend“, „Quitte“, „umständlich“, „doch“. An den Rand von „doch“ hatte er geschrieben: „Das beste Wort. Man kann damit nein zum Nein sagen.“\nAuf der letzten Seite, wo sonst die Abkürzungen stehen, klebte ein Zettel mit meinem Namen und dem Datum meiner Geburt. Darunter die übliche Form eines Eintrags, mit Artikel und Plural, so wie er es gelernt hatte: „Tochter, die. Ohne Plural. Bedeutung: siehe alles.“\nIch habe das Buch nicht ins Regal gestellt. Es liegt neben meinem Bett. Manchmal schlage ich ein Wort nach, das ich längst kenne, nur um zu sehen, ob er etwas dazu gesagt hat.',
    questions: [
      q('de-st-c1-1-1', 'Worauf deutet das durchgestrichene „Rückkehr“ hin?', 'Er hatte sich entschieden zu bleiben.', 'Er kannte das Wort nicht.', 'Er wollte sofort zurück.', 'Das Wort war falsch geschrieben.'),
      q('de-st-c1-1-2', 'Was zeigen die drei Fragezeichen neben „Heimat“?', 'Die Frage beschäftigte ihn ein Leben lang.', 'Er fand das Wort im Buch nicht.', 'Die Tochter hatte sie gemalt.', 'Er hatte drei Wohnorte.'),
      q('de-st-c1-1-3', 'Was drückt der Eintrag „Bedeutung: siehe alles“ aus?', 'wie viel ihm seine Tochter bedeutete', 'dass er das Wort nicht erklären konnte', 'dass er viele Kinder hatte', 'dass das Buch unvollständig war'),
    ],
  },
  {
    id: 'de-st-c1-2', level: 'C1', title: 'Protokoll einer Stille',
    teaser: T('A sound engineer is hired to record something that cannot be heard.', 'En lydtekniker får i oppdrag å ta opp noe som ikke kan høres.'),
    text: 'Der Auftrag war so ungewöhnlich, dass ich ihn zunächst für einen Scherz hielt. Das Museum, schrieb die Kuratorin, benötige zwölf Minuten Stille, aufgenommen im Kernkraftwerk Lubmin, dessen letzte Turbine 1990 abgeschaltet worden war. Stille gebe es überall umsonst, antwortete ich. Nein, schrieb sie zurück, überall gebe es nur Ruhe.\nIch fuhr also an die Ostsee. Ein ehemaliger Maschinist namens Krohn führte mich durch die Halle, die länger war als jede Kathedrale, in der ich je gearbeitet hatte. Ich baute meine Mikrofone auf und bat ihn, den Raum zu verlassen. Er schüttelte den Kopf. „Dann fehlt was“, sagte er.\nAlso setzte er sich auf einen umgedrehten Eimer, und wir schwiegen. Nach vier Minuten begann ich zu hören, was er meinte. Irgendwo tropfte Wasser, in großen Abständen. Das Dach knackte, weil die Sonne dagegenschien. Und dann war da noch etwas Unmerkliches, eine Art Nicht-Geräusch, wie die Stelle an der Wand, an der jahrzehntelang ein Bild gehangen hat.\n„Hundertfünf Dezibel“, sagte Krohn, als ich das Gerät ausschaltete. „Sechzehn Jahre lang, jede Schicht. Meine Frau behauptet, ich rede heute noch zu laut.“ Er stand auf und klopfte sich den Staub von der Hose. „Das Schlimmste war nicht der Lärm. Das Schlimmste war der Moment, als er aufhörte.“\nDie Aufnahme läuft inzwischen in Saal drei. Die meisten Besucher gehen nach wenigen Sekunden weiter, weil sie glauben, die Anlage sei defekt. Einige aber bleiben stehen. Man erkennt sie daran, dass sie unwillkürlich leiser atmen.',
    questions: [
      q('de-st-c1-2-1', 'Worin sieht die Kuratorin den Unterschied zwischen Ruhe und Stille?', 'Stille hat eine Geschichte, an deren Stelle früher etwas war.', 'Ruhe ist leiser.', 'Stille gibt es überall.', 'Ruhe kostet Geld.'),
      q('de-st-c1-2-2', 'Warum will Krohn im Raum bleiben?', 'Er gehört für ihn zu dem, was hier fehlt und war.', 'Er traut dem Techniker nicht.', 'Er will Geräusche machen.', 'Er ist müde.'),
      q('de-st-c1-2-3', 'Was war für Krohn am schlimmsten?', 'das Ende des Lärms', 'der Lärm', 'die Schichtarbeit', 'seine Frau'),
    ],
  },
];
