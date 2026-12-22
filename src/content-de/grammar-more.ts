/** Second round of hand-written exercises per grammar topic (format: dsl.ts). Appended, so the ids of the first round stay. */
export const GRAMMAR_MORE = String.raw`
@ g-sein
conj: sein = {to be|å være} : ich=bin ; du=bist ; er/sie/es=ist ; wir=sind ; ihr=seid ; sie/Sie=sind
gap: Meine Eltern ___ im Urlaub. = sind & bin, ist, sind, seid
gap: Wo ___ du gerade? = bist & bin, bist, ist, seid
gap: ___ ihr müde? = Seid & Sind, Seid, Ist, Bist
@ g-haben
conj: haben = {to have|å ha} : ich=habe ; du=hast ; er/sie/es=hat ; wir=haben ; ihr=habt ; sie/Sie=haben
gap: ___ ihr Kinder? = Habt & Haben, Habt, Hat, Hast
gap: Meine Schwester ___ ein Auto. = hat & habe, hast, hat, haben
gap: Wir ___ heute keine Zeit. = haben & haben, habt, hat, habe
@ g-nicht
gap: Ich trinke ___ Kaffee. = keinen & nicht, keinen, kein
gap: Ich komme heute ___. = nicht & nicht, kein, keine
gap: Das ist ___ Bahnhof, das ist ein Museum. = kein & nicht, kein, keine
gap: Er wohnt ___ in Berlin. = nicht & nicht, kein, keine
gap: Wir haben ___ Milch mehr. = keine & nicht, kein, keine
@ g-v2
gap: Am Samstag ___ wir ins Kino. (gehen) = gehen
gap: Morgen ___ er nicht. (arbeiten) = arbeitet
mc: {What is correct?|Hva er riktig?} = Manchmal koche ich abends. ; Manchmal ich koche abends. ; Manchmal abends ich koche. ; Koche manchmal ich abends.
ord: Nach der Arbeit trinkt sie einen Tee = {After work she drinks a tea.|Etter jobben drikker hun en te.} ; Sie trinkt nach der Arbeit einen Tee ; Einen Tee trinkt sie nach der Arbeit ; Sie trinkt einen Tee nach der Arbeit
ord: Im Sommer fahren wir nach Norwegen = {In summer we go to Norway.|Om sommeren reiser vi til Norge.} ; Wir fahren im Sommer nach Norwegen ; Nach Norwegen fahren wir im Sommer
mc: {What is correct?|Hva er riktig?} = Heute habe ich Geburtstag. ; Heute ich habe Geburtstag. ; Ich heute habe Geburtstag. ; Heute Geburtstag ich habe.
@ g-zeit
gap: Der Film beginnt ___ 20 Uhr. = um & um, am, im
gap: ___ Montag habe ich frei. = Am & Um, Am, Im
gap: Ich habe ___ Mai Geburtstag. = im & um, am, im
gap: ___ Herbst werden die Blätter bunt. = Im & Um, Am, Im
gap: Wir arbeiten ___ neun bis fünf. = von & von, um, ab
mc: „Es ist halb acht.“ = 7:30 ; 8:30 ; 7:15 ; 8:15
@ g-trennbar
gap: Ich rufe dich morgen ___. (anrufen) = an
gap: Der Zug kommt um zehn ___. (ankommen) = an
gap: Wann ___ du auf? (aufstehen) = stehst
gap: Sie ___ im Supermarkt ein. (einkaufen) = kauft
ord: Ich räume heute mein Zimmer auf = {I’m tidying my room today.|Jeg rydder rommet mitt i dag.} ; Heute räume ich mein Zimmer auf ; Mein Zimmer räume ich heute auf ; Ich räume mein Zimmer heute auf
mc: {Which verb is separable?|Hvilket verb er løst sammensatt?} = einkaufen ; verkaufen ; bezahlen ; verstehen
@ g-fragen
gap: ___ heißt du? = Wie & Wie, Wer, Was, Wo
gap: ___ kommst du? – Aus Irland. = Woher & Wohin, Woher, Wo, Wie
gap: ___ gehst du? – Nach Hause. = Wohin & Wohin, Woher, Wo, Wann
gap: ___ kostet das? = Wie viel / Was & Wie viel, Wie, Wer, Wo
ord: Sprichst du auch Englisch = {Do you speak English too?|Snakker du engelsk også?}
mc: {Question for „Sie kommt **morgen**.“|Spørsmål til „Sie kommt **morgen**.“} = Wann kommt sie? ; Wo kommt sie? ; Wer kommt? ; Wie kommt sie?
@ g-modal
conj: können = {can, to be able to|å kunne} : ich=kann ; du=kannst ; er/sie/es=kann ; wir=können ; ihr=könnt ; sie/Sie=können
conj: müssen = {must, to have to|å måtte} : ich=muss ; du=musst ; er/sie/es=muss ; wir=müssen ; ihr=müsst ; sie/Sie=müssen
conj: wollen = {to want to|å ville} : ich=will ; du=willst ; er/sie/es=will ; wir=wollen ; ihr=wollt ; sie/Sie=wollen
gap: Hier ___ man nicht rauchen. (verboten) = darf & darf, muss, will
gap: Der Arzt sagt, ich ___ viel trinken. (sein Rat) = soll & soll, will, darf
ord: Kannst du mir bitte helfen = {Can you help me, please?|Kan du hjelpe meg, er du snill?} ; Kannst du bitte mir helfen ; Kannst du mir helfen, bitte
@ g-pronomen-akk
gap: Der Film ist gut. Kennst du ___? = ihn & er, ihn, es, sie
gap: Die Tasche ist schön. Ich nehme ___. = sie & ihn, es, sie, er
gap: Das Buch ist neu. Ich lese ___ gerade. = es & ihn, es, sie, er
gap: Wir sind hier! Siehst du ___? = uns & wir, uns, euch, sie
gap: Ich rufe ___ heute Abend an, Paul. = dich & du, dich, ihn, euch
@ g-imperativ
gap: ___ vorsichtig, Kinder! (sein) = Seid
gap: ___ doch Platz, Frau Roth! (nehmen) = Nehmen Sie
gap: Paul, ___ mir bitte! (helfen) = hilf
gap: ___ das Fenster zu, Lea! (machen) = Mach / Mache
mc: {Polite to a stranger:|Høflig til en fremmed:} = Warten Sie bitte! ; Wart bitte! ; Wartet bitte! ; Warte bitte!
@ g-dativ-pron
gap: Ich helfe ___, Anna. = dir & dich, dir, du
gap: Wie geht es ___, Frau Berger? = Ihnen & Sie, Ihnen, Ihr
gap: Die Jacke gefällt ___. (ich) = mir
gap: Paul hat Geburtstag. Ich schenke ___ ein Buch. = ihm & ihn, ihm, ihr
gap: Meine Oma ist krank. Ich bringe ___ Suppe. = ihr & sie, ihm, ihr
gap: Könnt ihr ___ helfen? (wir) = uns
@ g-weil-dass
gap: Ich komme nicht, weil ich krank ___. (sein) = bin
gap: Er sagt, dass er keine Zeit ___. (haben) = hat / habe
gap: Wir bleiben hier, ___ es regnet. = weil & weil, dass, denn
gap: Ich glaube, ___ sie recht hat. = dass & weil, dass, denn
ord: Ich lerne Deutsch, weil ich in Wien wohne = {I’m learning German because I live in Vienna.|Jeg lærer tysk fordi jeg bor i Wien.} ; Weil ich in Wien wohne, lerne ich Deutsch
mc: {What is correct?|Hva er riktig?} = Ich bin müde, weil ich viel gearbeitet habe. ; Ich bin müde, weil ich habe viel gearbeitet. ; Ich bin müde, weil habe ich viel gearbeitet. ; Ich bin müde, weil viel gearbeitet ich habe.
@ g-wenn-als
gap: ___ ich acht war, zogen wir um. = Als & Als, Wenn, Wann
gap: ___ es regnet, nehme ich den Bus. = Wenn & Als, Wenn, Wann
gap: Weißt du, ___ der Zug fährt? = wann & als, wenn, wann
gap: Immer ___ sie lachte, lachten alle. = wenn & als, wenn, wann
ord: Wenn du Zeit hast, rufe mich an = {If you have time, call me.|Ring meg hvis du har tid.} ; Rufe mich an, wenn du Zeit hast
mc: {Once in the past → …|Én gang i fortiden → …} = als ; wenn ; wann ; ob
@ g-reflexiv
conj: sich freuen = {to be pleased|å glede seg} : ich=freue mich ; du=freust dich ; er/sie=freut sich ; wir=freuen uns ; ihr=freut euch ; sie/Sie=freuen sich
gap: Wir treffen ___ um acht. = uns & sich, uns, euch, wir
gap: Beeil ___! = dich & dir, dich, sich, du
gap: Ich wasche ___ die Hände. = mir & mich, mir, sich, ich
gap: Kinder, habt ihr ___ ausgeruht? = euch & sich, uns, euch, ihr
@ g-satzbau
ord: Ich fahre morgen mit dem Zug nach Bonn = {I’m going to Bonn by train tomorrow.|Jeg tar toget til Bonn i morgen.} ; Morgen fahre ich mit dem Zug nach Bonn ; Nach Bonn fahre ich morgen mit dem Zug
ord: Sie arbeitet heute allein zu Hause = {She’s working at home alone today.|Hun jobber alene hjemme i dag.} ; Heute arbeitet sie allein zu Hause ; Zu Hause arbeitet sie heute allein ; Allein arbeitet sie heute zu Hause
ord: Er gibt dem Kind einen Apfel = {He gives the child an apple.|Han gir barnet et eple.} ; Dem Kind gibt er einen Apfel ; Einen Apfel gibt er dem Kind
mc: {Best word order?|Best ordstilling?} = Wir gehen am Freitag zusammen ins Theater. ; Wir gehen ins Theater zusammen am Freitag. ; Wir am Freitag gehen zusammen ins Theater. ; Wir gehen zusammen am Freitag Theater ins.
mc: „Ich gebe dem Mann das Buch.“ → {with pronouns|med pronomen} = Ich gebe es ihm. ; Ich gebe ihm es das. ; Ich gebe ihn es. ; Ich es gebe ihm.
gap: Kannst du ___ es erklären? (ich: mir/mich) = mir
@ g-indir-fragen
gap: Weißt du, ___ sie kommt? (ja oder nein?) = ob & ob, wenn, dass
gap: Können Sie mir sagen, ___ der Bahnhof ist? = wo & wo, ob, dass
gap: Ich frage mich, wie das ___. (funktionieren) = funktioniert
ord: Ich weiß nicht, ob er heute arbeitet = {I don’t know whether he’s working today.|Jeg vet ikke om han jobber i dag.} ; Ob er heute arbeitet, weiß ich nicht
mc: {What is correct?|Hva er riktig?} = Weißt du, wo mein Schlüssel ist? ; Weißt du, wo ist mein Schlüssel? ; Weißt du, mein Schlüssel wo ist? ; Weißt du, ist wo mein Schlüssel?
mc: {Indirect question for „Wann beginnt der Film?“|Indirekte spørsmål til „Wann beginnt der Film?“} = Weißt du, wann der Film beginnt? ; Weißt du, wann beginnt der Film? ; Weißt du, wenn der Film beginnt? ; Weißt du, ob der Film beginnt wann?
@ g-dieser
gap: ___ Mann dort ist mein Lehrer. = Dieser & Dieser, Diese, Dieses, Diesen
gap: ___ Tag lerne ich zehn Wörter. = Jeden & Jeder, Jeden, Jedes, Jede
gap: ___ Bus fährt zum Zoo? = Welcher & Welcher, Welche, Welches, Welchen
gap: Kaufst du ___ Jacke hier? = diese & dieser, diese, dieses, diesen
gap: Ich kenne ___ Wort nicht. = dieses & dieser, diese, dieses, diesen
gap: Mit ___ Zug fahren wir? = welchem & welcher, welchen, welchem, welches
@ g-war-hatte
conj: sein = {to be (simple past)|å være (preteritum)} : ich=war ; du=warst ; er/sie/es=war ; wir=waren ; ihr=wart ; sie/Sie=waren
conj: haben = {to have (simple past)|å ha (preteritum)} : ich=hatte ; du=hattest ; er/sie/es=hatte ; wir=hatten ; ihr=hattet ; sie/Sie=hatten
gap: Gestern ___ ich krank. = war & war, hatte, bin
gap: Früher ___ wir einen Hund. = hatten & waren, hatten, haben
gap: Ich ___ gestern nicht kommen. (können) = konnte
@ g-infinitiv-zu
gap: Es ist wichtig, genug ___ schlafen. = zu
gap: Sie möchte Ärztin ___. (werden) = werden :: {No „zu“ after „möchte“.|Ikke „zu“ etter „möchte“.}
gap: Hast du Lust, ___? (mitkommen) = mitzukommen
gap: Er hat versprochen, pünktlich ___ sein. = zu
mc: {What is correct?|Hva er riktig?} = Ich hoffe, dich bald zu sehen. ; Ich hoffe dich bald sehen. ; Ich hoffe, zu dich bald sehen. ; Ich hoffe, dich zu bald sehen.
@ g-verben-praep
gap: Ich warte schon lange ___ deine Antwort. = auf & auf, für, an
gap: Er erinnert sich nicht ___ mich. = an & an, auf, von
gap: ___ habt ihr gesprochen? – Über Politik. = Worüber & Worüber, Über wen, Wofür
gap: Interessierst du dich ___ Geschichte? = für & für, auf, an
gap: Nimmst du ___ dem Kurs teil? = an & an, in, bei
@ g-passiv
gap: In Österreich ___ Deutsch gesprochen. = wird & wird, ist, hat
gap: Die Briefe ___ gestern geschrieben. = wurden & wurden, wurde, worden
gap: Das Fenster muss geputzt ___. = werden & werden, wird, worden
gap: Von wem ___ das Telefon erfunden? = wurde & wurde, hat, worden
mc: {Process, not result:|Prosess, ikke resultat:} = Das Brot wird gebacken. ; Das Brot ist gebacken. ; Das Brot bäckt. ; Das Brot hat gebacken.
@ g-relativ
gap: Die Frau, ___ dort steht, ist meine Chefin. = die & die, der, den
gap: Der Mann, ___ ich gestern traf, ist Arzt. = den & der, den, dem
gap: Die Kinder, ___ wir helfen, freuen sich. = denen & die, den, denen
gap: Das Haus, in ___ ich wohne, ist alt. = dem & das, dem, den
gap: Ein Nachbar, ___ Hund immer bellt, zieht um. = dessen & dessen, deren, dem
@ g-plusquam
gap: Ich ___ schon gegessen, als du kamst. = hatte & hatte, war, habe
gap: Nachdem wir angekommen ___, aßen wir. = waren & waren, hatten, sind
gap: ___ ich einschlief, las ich noch. = Bevor & Bevor, Nachdem, Seitdem
gap: ___ er in Bonn wohnt, sehe ich ihn oft. = Seitdem & Seitdem, Bevor, Bis
ord: Nachdem sie gegessen hatte, ging sie spazieren = {After she had eaten, she went for a walk.|Etter at hun hadde spist, gikk hun en tur.} ; Sie ging spazieren, nachdem sie gegessen hatte
@ g-n-dekl
gap: Guten Tag, ich möchte zu ___ Müller. (Herr) = Herrn
gap: Der Artikel ist über einen ___. (Präsident) = Präsidenten
gap: Ich schreibe dem ___ eine E-Mail. (Kollege) = Kollegen
gap: Das Auto des ___ ist rot. (Nachbar) = Nachbarn
mc: {What is correct?|Hva er riktig?} = Ich frage den Polizisten. ; Ich frage den Polizist. ; Ich frage dem Polizist. ; Ich frage der Polizisten.
pair: der Junge=den Jungen ; der Herr=den Herrn ; der Student=den Studenten ; der Mann=den Mann ; der Löwe=den Löwen
@ g-konj2
conj: sein = {to be (Konjunktiv II)|å være (konjunktiv II)} : ich=wäre ; du=wärst / wärest ; er/sie/es=wäre ; wir=wären ; ihr=wärt / wäret ; sie/Sie=wären
conj: haben = {to have (Konjunktiv II)|å ha (konjunktiv II)} : ich=hätte ; du=hättest ; er/sie/es=hätte ; wir=hätten ; ihr=hättet ; sie/Sie=hätten
gap: An deiner Stelle ___ ich warten. = würde & würde, wäre, hätte
gap: ___ du mir kurz helfen? (höflich: können) = Könntest
gap: Wenn ich reich ___, hätte ich ein Boot. = wäre & wäre, war, würde
@ g-futur
conj: werden = {will (future)|kommer til å (framtid)} : ich=werde ; du=wirst ; er/sie/es=wird ; wir=werden ; ihr=werdet ; sie/Sie=werden
gap: Wann ___ du mich besuchen? = wirst & wirst, bist, hast
gap: Ihr ___ das schon schaffen! = werdet & werdet, werden, wird
gap: Sie ist nicht da. Sie ___ wohl Urlaub haben. = wird & wird, ist, hat
err: Wir werden morgen *kommt* = kommen
@ g-umzu
gap: Er spart Geld, um ein Haus ___ kaufen. = zu
gap: Ich gebe dir den Schlüssel, ___ du reinkommst. = damit & damit, um, ohne
gap: Sie ging, ohne etwas ___ sagen. = zu
gap: ___ zu Fuß zu gehen, nahm er ein Taxi. = Statt / Anstatt & Statt, Damit, Um
mc: {Why? „Wir fahren früh los, um nicht im Stau zu stehen.“|Hvorfor? „Wir fahren früh los, um nicht im Stau zu stehen.“} = {to avoid the traffic jam|for å unngå køen} ; {because of the traffic jam|på grunn av køen} ; {in spite of the traffic jam|til tross for køen}
@ g-konnektoren
gap: Wir gehen spazieren, ___ es regnet. = obwohl & obwohl, trotzdem, deshalb
gap: Es regnet. ___ gehen wir spazieren. = Trotzdem & Obwohl, Trotzdem, Weil
gap: Ich habe kein Auto, ___ fahre ich Bus. = deshalb & deshalb, weil, obwohl
gap: Sie kommt nicht am Montag, ___ am Dienstag. = sondern & oder, sondern, denn
ord: Er war krank, trotzdem kam er = {He was ill but came anyway.|Han var syk, likevel kom han.} ; Er war krank, er kam trotzdem
@ g-adj-ohne
gap: Ich trinke gern ___ Kaffee. (stark) = starken
gap: ___ Milch ist gut fürs Müsli. (frisch) = Frische
gap: Mit ___ Grüßen (freundlich) = freundlichen
gap: ___ Paul, wie geht es dir? (lieb) = Lieber
gap: Wir haben zwei ___ Katzen. (klein) = kleine
@ g-zweiteilig
gap: Ich spreche ___ Deutsch als auch Englisch. = sowohl & sowohl, weder, entweder
gap: Er ist weder reich ___ berühmt. = noch & noch, oder, und
gap: Je länger ich warte, ___ nervöser werde ich. = desto / umso & desto, je, als
gap: Entweder Tee ___ Kaffee, beides geht nicht. = oder & oder, noch, und
ord: Es ist zwar teuer, aber sehr gut = {It’s expensive but very good.|Det er riktignok dyrt, men veldig bra.} ; Zwar ist es teuer, aber sehr gut ; Teuer ist es zwar, aber sehr gut
@ g-konj2-verg
gap: Ich ___ beinahe den Zug verpasst. = hätte & hätte, wäre, würde
gap: Wir ___ länger geblieben, wenn du gefragt hättest. = wären & wären, hätten, würden
gap: Du hättest mich ___ sollen! (anrufen) = anrufen
gap: Ohne Karte ___ wir uns verlaufen. = hätten & hätten, wären, würden
mc: „Das wäre nicht passiert.“ {means|betyr} = {It happened, sadly.|Det skjedde, dessverre.} ; {It did not happen.|Det skjedde ikke.} ; {It will happen.|Det kommer til å skje.} ; {It may happen.|Det kan skje.}
@ g-passiv-ersatz
gap: Diese Pilze sind nicht ___. (essen) = essbar
gap: Das ___ sich leicht ändern. = lässt & lässt, ist, wird
gap: Der Brief ist heute noch ___ beantworten. = zu
gap: ___ sagt, hier spukt es. (people) = Man & Man, Es, Wer
mc: „Das Formular ist auszufüllen.“ = Man muss es ausfüllen. ; Man hat es ausgefüllt. ; Man darf es nicht ausfüllen. ; Es füllt sich aus.
@ g-nomen-verb
gap: Darf ich Ihnen eine Frage ___? = stellen & stellen, machen, geben
gap: Wir müssen eine Entscheidung ___. = treffen & treffen, machen, nehmen
gap: Das kommt für mich nicht in ___. = Frage & Frage, Rolle, Verfügung
gap: Sie nahm Abschied ___ ihren Freunden. = von & von, an, mit
gap: Die Räume stehen ab Mai zur ___. = Verfügung & Verfügung, Frage, Rolle
@ g-konj1
gap: Er meint, er ___ kommen. (müssen) = müsse
gap: Sie behauptet, sie ___ es nicht. (wissen) = wisse
gap: Die Firma teilte mit, der Chef ___ krank. (sein) = sei
gap: Er sagte, er ___ gestern gearbeitet. = habe & habe, sei, werde
mc: „Sie sagt, sie seien müde.“ {Who is tired?|Hvem er trøtte?} = {several people|flere personer} ; {she alone|bare hun} ; {the speaker|den som snakker}
@ g-partizip-adj
gap: die ___ Sonne (aufgehen, gerade jetzt) = aufgehende
gap: ein gut ___ Auto (reparieren, fertig) = repariertes
gap: die ___ Gäste (ankommen, schon da) = angekommenen
mc: „das sinkende Schiff“ = das Schiff, das gerade sinkt ; das Schiff, das gesunken ist ; das Schiff, das versenkt wurde ; das Schiff, das sinken soll
mc: „die gesunkenen Preise“ = die Preise, die gesunken sind ; die Preise, die gerade sinken ; die Preise, die jemand senkt ; die Preise, die sinken sollen
@ g-modal-subjektiv
gap: Er hat nicht geantwortet. Er ___ die Mail übersehen haben. (50 %) = könnte & könnte, will, soll
gap: Die Schauspielerin ___ heimlich geheiratet haben, heißt es. = soll & soll, will, darf
gap: Sie ___ die Beste gewesen sein. Das sagt nur sie selbst. = will & will, soll, muss
gap: Er muss es vergessen ___. = haben & haben, sein, werden
mc: {What is most certain?|Hva er sikrest?} = Er muss es wissen. ; Er dürfte es wissen. ; Er könnte es wissen. ; Er soll es wissen.
@ g-partikeln
gap: Was ist ___ passiert? (besorgte Frage) = denn & denn, halt, bloß
gap: Das ist ___ nicht wahr! (Überraschung, Protest) = doch & doch, denn, mal
gap: Kannst du mir ___ das Salz geben? = mal & mal, ja, wohl
mc: „Mach dir bloß keine Sorgen!“ – „bloß“ {makes the sentence|gjør setningen} = {more insistent|mer inntrengende} ; {a question|til et spørsmål} ; {negative|negativ} ; {more formal|mer formell}
mc: {Reply to „Du kommst nicht mit, oder?“ if you are coming:|Svar på „Du kommst nicht mit, oder?“ hvis du blir med:} = Doch! ; Ja! ; Nein! ; Nicht!
@ g-konjunktionaladverbien
gap: Das Konzert war ausverkauft, ___ gab es noch Karten an der Abendkasse. = allerdings / jedoch & allerdings, folglich, somit
gap: Er ist Koch; sein Bruder ___ kann nicht einmal Eier kochen. = hingegen / jedoch & hingegen, folglich, zudem
gap: Die Brücke ist gesperrt. ___ müssen wir einen Umweg fahren. = Infolgedessen / Folglich & Infolgedessen, Dennoch, Zudem
gap: Es klingelte. ___ öffnete sie die Tür. = Daraufhin & Daraufhin, Dennoch, Andernfalls
mc: {Which word adds information?|Hvilket ord legger til informasjon?} = darüber hinaus ; dennoch ; andernfalls ; folglich
@ g-nominalstil
gap: um die Kosten zu senken → ___ Senkung der Kosten = zur & zur, beim, wegen
gap: während sie studierte → während ihres ___ = Studiums
gap: als er ankam → bei seiner ___ = Ankunft
mc: „nach dem Verlassen des Hauses“ = nachdem man das Haus verlassen hat ; bevor man das Haus verlässt ; weil man das Haus verlässt ; obwohl man das Haus verlässt
mc: „Der Arzt untersucht den Patienten.“ → = die Untersuchung des Patienten durch den Arzt ; die Untersuchung des Arztes durch den Patienten ; der Patient der Untersuchung ; das Untersuchen dem Arzt
@ g-konzessiv
gap: So reich er ___ ist, glücklich ist er nicht. = auch & auch, zwar, obwohl
gap: ___ auch immer anruft, ich bin nicht da. = Wer & Wer, Was, So
gap: ___ du auch gehst, ich gehe mit. = Wohin & Wohin, Wer, So
gap: Auch ___ es teuer ist, kaufe ich es. = wenn & wenn, zwar, obwohl
mc: „So leid es mir tut, ich muss gehen.“ {means|betyr} = {I’m sorry, but I must go.|Jeg er lei for det, men jeg må gå.} ; {I’m sorry, so I’ll stay.|Jeg er lei for det, så jeg blir.} ; {I’m glad to go.|Jeg går gjerne.}
@ g-varianten
gap: In Bayern grüßt man mit „Grüß ___!“ = Gott & Gott, Tag, Moin
gap: In Hamburg sagt man zu jeder Tageszeit ___. = Moin & Moin, Servus, Grüezi
mc: {Where do people ride a „Velo“?|Hvor kjører man „Velo“?} = {in Switzerland|i Sveits} ; {in Berlin|i Berlin} ; {in Vienna|i Wien} ; {in Hamburg|i Hamburg}
mc: „drei viertel neun“ = 8:45 ; 9:45 ; 9:15 ; 8:15
mc: {„Paradeiser“ are …|„Paradeiser“ er …} = {tomatoes|tomater} ; {apples|epler} ; {potatoes|poteter} ; {bread rolls|rundstykker}
@ g-partizipialattribut
gap: die Gäste, die zu spät gekommen sind → die zu spät ___ Gäste = gekommenen
gap: ein Buch, das viel gelesen wird → ein viel ___ Buch = gelesenes
gap: das Kind, das im Auto schläft → das im Auto ___ Kind = schlafende
mc: „die noch zu bezahlende Rechnung“ = die Rechnung, die man noch bezahlen muss ; die Rechnung, die schon bezahlt ist ; die Rechnung, die jemand bezahlt hat ; die Rechnung, die nicht bezahlt wird
mc: {Find the noun: „der seit drei Jahren in Rom lebende, aus Kiel stammende **…**“|Finn substantivet: „der seit drei Jahren in Rom lebende, aus Kiel stammende **…**“} = Architekt ; Architektin ; Architekten ; Haus
`;
