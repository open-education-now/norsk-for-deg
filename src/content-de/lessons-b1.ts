/** German B1: authorities, workplace, news, neighbours, storytelling, health system, school & training, environment. */
import { parseLessons } from './dsl.ts';

export const b1 = parseLessons('B1', String.raw`
@ b1-01 | Auf dem Amt | {Forms, appointments, official German|Skjemaer, timer, offisiell tysk} | {Authorities|Myndigheter} | b1.authorities | g-infinitiv-zu
! {Register your address|Melde flytting} ; {Understand official letters|Forstå offisielle brev} ; {Use infinitives with zu|Bruke infinitiv med zu}
# {Registering|Registrere seg} : {If you move to Germany you must register at the „Bürgeramt“ within two weeks: „sich anmelden“. You need your ID and a form from the landlord, the „Wohnungsgeberbestätigung“. Long words are simply several words in one – read them from the back.|Flytter du til Tyskland, må du melde deg hos „Bürgeramt“ innen to uker: „sich anmelden“. Du trenger legitimasjon og et skjema fra utleieren, „Wohnungsgeberbestätigung“. Lange ord er bare flere ord satt sammen, som på norsk – les dem bakfra.}
# {Infinitive with zu|Infinitiv med zu} : {After many verbs and expressions the second verb has „zu“ and stands at the end: „Ich versuche, einen Termin **zu bekommen**.“ – „Es ist wichtig, pünktlich **zu sein**.“ With separable verbs „zu“ is in the middle: „aus**zu**füllen“.|Etter mange verb og uttrykk får det andre verbet „zu“ og står til slutt: „Ich versuche, einen Termin **zu bekommen**.“ – „Es ist wichtig, pünktlich **zu sein**.“ Ved løst sammensatte verb står „zu“ i midten: „aus**zu**füllen“. Det er norsk «å».}
# {No zu after modal verbs|Ikke zu etter modalverb} : {„Ich muss das Formular ausfüllen.“ – without „zu“.|„Ich muss das Formular ausfüllen.“ – uten „zu“, akkurat som «må fylle ut» uten «å».}
# {Official language|Offisielt språk} : {Letters from authorities love nouns: „Wir bitten um Zusendung der Unterlagen“ simply means “please send us the papers”.|Brev fra myndighetene elsker substantiv: „Wir bitten um Zusendung der Unterlagen“ betyr bare «send oss papirene».}
> Ich versuche seit Wochen, einen Termin zu bekommen. = {I’ve been trying to get an appointment for weeks.|Jeg har prøvd å få time i ukevis.}
> Sie haben vergessen, das Formular zu unterschreiben. = {You forgot to sign the form.|Du har glemt å skrive under skjemaet.}
> Bringen Sie bitte alle Unterlagen mit. = {Please bring all the documents.|Ta med alle papirene.}
> Es ist möglich, den Antrag online zu stellen. = {It is possible to submit the application online.|Det er mulig å sende søknaden på nett.}
> Die Frist endet am fünfzehnten März. = {The deadline is the fifteenth of March.|Fristen går ut femtende mars.}
+ das Amt, Ämter = {office, authority|kontor, etat}
+ die Behörde, Behörden = {authority|myndighet}
+ der Antrag, Anträge = {application|søknad}
+ die Unterlagen, pl = {documents|papirer, dokumenter}
+ die Frist, Fristen = {deadline|frist}
+ die Bescheinigung, Bescheinigungen = {certificate|bekreftelse, attest}
+ die Aufenthaltserlaubnis, Aufenthaltserlaubnisse = {residence permit|oppholdstillatelse}
+ die Staatsangehörigkeit, Staatsangehörigkeiten = {nationality|statsborgerskap}
+ der Wohnsitz, Wohnsitze = {place of residence|bosted}
+ die Steuer, Steuern = {tax|skatt}
+ die Öffnungszeiten, pl = {opening hours|åpningstider}
+ der Sachbearbeiter, Sachbearbeiter = {clerk in charge|saksbehandler}
+ das Schreiben, Schreiben = {(official) letter|brev (offisielt)}
+ beantragen, beantragt, beantragte, hat beantragt = {to apply for|å søke om}
+ versuchen, versucht, versuchte, hat versucht = {to try|å prøve}
+ einreichen, reicht ein, reichte ein, hat eingereicht = {to submit|å levere inn}
+ verlängern, verlängert, verlängerte, hat verlängert = {to extend|å forlenge}
+ ablehnen, lehnt ab, lehnte ab, hat abgelehnt = {to reject|å avslå}
+ genehmigen, genehmigt, genehmigte, hat genehmigt = {to approve|å godkjenne}
+ sich anmelden #verb = {to register|å melde seg, å registrere seg}
+ sich kümmern um #verb = {to take care of|å ta seg av}
+ notwendig #adj = {necessary|nødvendig}
+ gültig #adj = {valid|gyldig}
+ zuständig #adj = {responsible, in charge|ansvarlig (for en sak)}
+ innerhalb #prep = {within|innen, innenfor}
+ möglich #adj = {possible|mulig}
R Nummer 347 = Seit sechs Wochen wohnt Lucía in Frankfurt, aber sie hat sich noch nicht angemeldet. Sie hat mehrmals versucht, online einen Termin zu bekommen, doch es war nie einer frei. Deshalb beschließt sie, morgens um sieben direkt zum Bürgeramt zu gehen.\nVor der Tür stehen schon zwanzig Leute. Ein älterer Herr lächelt. „Das erste Mal hier? Dann ist es gut, ein Buch dabeizuhaben.“ Lucía zieht eine Nummer: 347. Auf der Anzeige steht 312.\nNach zwei Stunden ist sie endlich an der Reihe. Der Sachbearbeiter, Herr Sommer, ist überraschend freundlich. „Haben Sie Ihren Ausweis und die Wohnungsgeberbestätigung?“ Lucía erschrickt. Sie hat den Mietvertrag mitgebracht, aber nicht daran gedacht, den Vermieter um dieses Formular zu bitten.\n„Der Mietvertrag reicht leider nicht“, erklärt Herr Sommer. „Aber wissen Sie was? Viele Vermieter schicken das Formular per E-Mail. Rufen Sie ihn doch kurz an.“\nLucía hat Glück: Ihr Vermieter geht sofort ans Telefon, und zehn Minuten später ist das Dokument da. Herr Sommer druckt es aus, stempelt ein Papier und gibt es ihr. „Herzlich willkommen in Frankfurt, jetzt auch offiziell! Ihre Steuer-ID kommt in den nächsten Wochen mit der Post.“\nAls Lucía geht, kommt der ältere Herr gerade an die Reihe. „Und?“, fragt er. „Ich habe es geschafft!“, ruft sie. „Aber das Buch habe ich auch fast geschafft.“
r {Lucía has been living in Frankfurt for six weeks, but she hasn’t registered yet. She has tried several times to get an appointment online, but there was never one free. So she decides to go straight to the citizens’ office at seven in the morning.\nTwenty people are already standing outside the door. An elderly gentleman smiles. “Your first time here? Then it’s good to have a book with you.” Lucía takes a number: 347. The display shows 312.\nAfter two hours it’s finally her turn. The clerk, Mr Sommer, is surprisingly friendly. “Do you have your ID and the landlord’s confirmation?” Lucía is startled. She has brought the rental contract but didn’t think of asking her landlord for this form.\n“Unfortunately the rental contract isn’t enough,” Mr Sommer explains. “But you know what? Many landlords send the form by email. Why don’t you give him a quick call.”\nLucía is lucky: her landlord answers straight away, and ten minutes later the document is there. Mr Sommer prints it out, stamps a paper and gives it to her. “Welcome to Frankfurt, now officially too! Your tax ID will come by post in the next few weeks.”\nAs Lucía leaves, it’s just the elderly gentleman’s turn. “Well?” he asks. “I did it!” she calls. “But I’ve almost finished the book too.”|Lucía har bodd i Frankfurt i seks uker, men hun har ikke registrert seg ennå. Hun har prøvd flere ganger å få time på nett, men det var aldri noen ledig. Derfor bestemmer hun seg for å gå rett til Bürgeramt klokka sju om morgenen.\nForan døra står det allerede tjue mennesker. En eldre herre smiler. «Første gang her? Da er det lurt å ha med en bok.» Lucía trekker et nummer: 347. På tavla står det 312.\nEtter to timer er det endelig hennes tur. Saksbehandleren, herr Sommer, er overraskende vennlig. «Har du legitimasjon og bekreftelsen fra utleieren?» Lucía skvetter. Hun har tatt med leiekontrakten, men ikke tenkt på å be utleieren om dette skjemaet.\n«Leiekontrakten er dessverre ikke nok», forklarer herr Sommer. «Men vet du hva? Mange utleiere sender skjemaet på e-post. Ring ham, da vel.»\nLucía har flaks: Utleieren tar telefonen med en gang, og ti minutter senere er dokumentet der. Herr Sommer skriver det ut, stempler et papir og gir det til henne. «Velkommen til Frankfurt, nå også offisielt! Skatte-ID-en din kommer i posten de neste ukene.»\nIdet Lucía går, er det den eldre herrens tur. «Nå?» spør han. «Jeg klarte det!» roper hun. «Men boka klarte jeg nesten også.»}
gap[oth]: Ich versuche, dich morgen ___. (anrufen) = anzurufen :: {Separable verb: „zu“ goes in the middle.|Løst sammensatt verb: „zu“ i midten.}
gap[oth]: Es ist wichtig, pünktlich ___ sein. = zu & zu, für, um
mc[oth]: {Where is „zu“ **wrong**?|Hvor er „zu“ **feil**?} = Ich muss zu arbeiten. ; Ich versuche zu schlafen. ; Ich hoffe, dich zu sehen. ; Es ist schön, hier zu sein. :: {No „zu“ after modal verbs.|Ikke „zu“ etter modalverb.}
ord[oth]: Er hat vergessen, das Formular zu unterschreiben = {He forgot to sign the form.|Han glemte å skrive under skjemaet.} ; Das Formular zu unterschreiben hat er vergessen
mc[voc]: {Your application was „abgelehnt“. What happened?|Søknaden din ble „abgelehnt“. Hva har skjedd?} = {It was rejected.|Den ble avslått.} ; {It was approved.|Den ble godkjent.} ; {It got lost.|Den ble borte.} ; {It was extended.|Den ble forlenget.}
de[voc]: {The deadline ends tomorrow.|Fristen går ut i morgen.} = Die Frist endet morgen. ; Morgen endet die Frist. ; Die Frist läuft morgen ab.
de[oth]: {I hope to get an appointment soon.|Jeg håper å få time snart.} = Ich hoffe, bald einen Termin zu bekommen. ; Ich hoffe, dass ich bald einen Termin bekomme.
to[voc]: Wer ist für meinen Antrag zuständig? = {Who is responsible for my application?|Hvem er ansvarlig for søknaden min?} ; {Who is in charge of my application?|Hvem behandler søknaden min?}
err[oth]: Es ist nicht erlaubt, hier *rauchen* = zu rauchen
rq: Welches Dokument fehlt Lucía zuerst? = die Wohnungsgeberbestätigung ; der Ausweis ; der Mietvertrag ; die Steuer-ID
rq: Wie löst Lucía das Problem? = Der Vermieter schickt das Formular per E-Mail. ; Sie kommt am nächsten Tag wieder. ; Der ältere Herr hilft ihr. ; Sie schreibt einen Brief.
rq: Warum war es gut, ein Buch dabeizuhaben? = Man muss lange warten. ; Herr Sommer liest gern. ; Man bekommt dafür einen Stempel. ; Im Amt ist es verboten zu sprechen.
= {You can deal with authorities and use infinitives with zu.|Du kan ordne ting hos myndighetene og bruke infinitiv med zu.}

@ b1-02 | Am Arbeitsplatz | {Colleagues, tasks, holidays|Kolleger, oppgaver, ferie} | {Workplace|Arbeidsplass} | b1.work | g-verben-praep
! {Describe your tasks|Beskrive arbeidsoppgaver} ; {Use verbs with fixed prepositions|Bruke verb med faste preposisjoner} ; {Ask with worauf and wofür|Spørre med worauf og wofür}
# {Verbs with fixed prepositions|Verb med faste preposisjoner} : {Many verbs belong to one preposition **and** one case: „warten auf“ + accusative, „arbeiten an“ + dative, „sich kümmern um“ + accusative, „teilnehmen an“ + dative. Learn the three together.|Mange verb hører sammen med én preposisjon **og** ett kasus: „warten auf“ + akkusativ, „arbeiten an“ + dativ, „sich kümmern um“ + akkusativ, „teilnehmen an“ + dativ. Lær alle tre sammen.}
# {Things: worauf? darauf|Ting: worauf? darauf} : {Asking about a **thing**: „wo(r)-“ + preposition: „**Worauf** wartest du?“ – „Auf den Bus.“ Referring back: „da(r)-“: „Ich warte auch **darauf**.“|Spør du om en **ting**: „wo(r)-“ + preposisjon: „**Worauf** wartest du?“ – „Auf den Bus.“ Viser du tilbake: „da(r)-“: „Ich warte auch **darauf**.“ Som norsk «derpå».}
# {People: auf wen? auf ihn|Personer: auf wen? auf ihn} : {With people you keep the preposition: „**Auf wen** wartest du?“ – „Auf meine Chefin.“ – „Ich warte auch **auf sie**.“|Ved personer beholder du preposisjonen: „**Auf wen** wartest du?“ – „Auf meine Chefin.“ – „Ich warte auch **auf sie**.“}
# {Work culture|Arbeidskultur} : {„Feierabend“ is the moment work ends – and a small celebration every day. „Schönen Feierabend!“ is what colleagues wish each other. Often people say „Sie“ with the surname until someone offers the „du“.|„Feierabend“ er øyeblikket når arbeidsdagen slutter – og en liten fest hver dag. „Schönen Feierabend!“ ønsker kolleger hverandre. Ofte sier man „Sie“ og etternavn til noen tilbyr „du“.}
> Ich kümmere mich um die neuen Kunden. = {I look after the new customers.|Jeg tar meg av de nye kundene.}
> Worauf wartest du noch? = {What are you still waiting for?|Hva venter du på?}
> Wir arbeiten seit März an diesem Projekt. = {We have been working on this project since March.|Vi har jobbet med dette prosjektet siden mars.}
> Ich freue mich schon auf den Feierabend. = {I’m already looking forward to finishing work.|Jeg gleder meg allerede til arbeidsdagen er over.}
> Können Sie morgen an der Besprechung teilnehmen? = {Can you take part in the meeting tomorrow?|Kan du være med på møtet i morgen?}
+ der Arbeitgeber, Arbeitgeber = {employer|arbeidsgiver}
+ der Mitarbeiter, Mitarbeiter = {employee, member of staff|medarbeider, ansatt}
+ die Kollegin, Kolleginnen = {colleague (woman)|kollega (kvinne)}
+ die Chefin, Chefinnen = {boss (woman)|sjef (kvinne)}
+ die Abteilung, Abteilungen = {department|avdeling}
+ die Aufgabe, Aufgaben = {task|oppgave}
+ die Besprechung, Besprechungen = {meeting|møte}
+ das Gehalt, Gehälter = {salary|lønn}
+ die Überstunde, Überstunden = {overtime (hour)|overtid(stime)}
+ der Feierabend, Feierabende = {end of the working day|slutt på arbeidsdagen}
+ die Schicht, Schichten = {shift|skift}
+ die Teilzeit = {part-time (work)|deltid}
+ die Erfahrung, Erfahrungen = {experience|erfaring}
+ der Kunde, Kunden = {customer|kunde}
+ die Baustelle, Baustellen = {building site|byggeplass}
+ teilnehmen, nimmt teil, nahm teil, hat teilgenommen = {to take part|å delta}
+ erledigen, erledigt, erledigte, hat erledigt = {to get done, to deal with|å ordne, å gjøre ferdig}
+ vertreten, vertritt, vertrat, hat vertreten = {to stand in for|å vikariere for}
+ sich verlassen auf #verb = {to rely on|å stole på}
+ sich gewöhnen an #verb = {to get used to|å venne seg til}
+ verantwortlich #adj = {responsible|ansvarlig}
+ selbstständig #adj = {independent; self-employed|selvstendig}
+ anstrengend, anstrengender, am anstrengendsten = {exhausting|anstrengende}
+ abwechslungsreich, abwechslungsreicher, am abwechslungsreichsten = {varied|variert}
+ worauf #adv = {what … for/on|hva … på}
+ darüber #adv = {about it|om det}
R Der Neue in der Werkstatt = Als Rafael seine Stelle als Elektriker in Stuttgart angefangen hat, war vieles neu für ihn. An das frühe Aufstehen hat er sich schnell gewöhnt, denn die Arbeit beginnt um halb sieben. Schwieriger war die Sprache. „In der Schule haben wir über Umweltschutz diskutiert“, sagt er, „aber niemand hat mir erklärt, wie der Schraubenzieher heißt!“\nSeine Chefin, Frau Öztürk, hat ihm am ersten Tag einen Kollegen vorgestellt: Wolfgang, 61 Jahre alt, seit vierzig Jahren im Betrieb. Wolfgang kümmert sich um alle neuen Mitarbeiter. Er redet wenig, aber man kann sich auf ihn verlassen. Jeden Morgen hat er Rafael fünf Werkzeuge gezeigt und langsam die Namen gesagt. Am nächsten Morgen hat er ihn danach gefragt.\nNach drei Monaten hat Rafael zum ersten Mal allein an einer Baustelle gearbeitet. Am Abend hat Wolfgang alles kontrolliert. Rafael hat nervös gewartet. „Nicht schlecht“, hat Wolfgang gesagt. Später hat Frau Öztürk gelacht: „Bei Wolfgang ist das das größte Kompliment, das es gibt. In Schwaben sagt man: Nicht geschimpft ist genug gelobt.“\nAm Freitag nach Feierabend sitzen jetzt alle zusammen im Hof. Letzte Woche hat Wolfgang seine Flasche gehoben und gesagt: „Übrigens, ich bin der Wolfgang.“ Rafael hat nicht verstanden, warum alle plötzlich still waren. Jetzt weiß er es: Wolfgang hat ihm das Du angeboten.
r {When Rafael started his job as an electrician in Stuttgart, a lot was new to him. He quickly got used to getting up early, because work starts at half past six. The language was harder. “At school we discussed environmental protection,” he says, “but nobody told me what a screwdriver is called!”\nOn the first day his boss, Mrs Öztürk, introduced him to a colleague: Wolfgang, 61 years old, with the company for forty years. Wolfgang looks after all new employees. He doesn’t talk much, but you can rely on him. Every morning he showed Rafael five tools and said the names slowly. The next morning he asked him about them.\nAfter three months Rafael worked alone on a building site for the first time. In the evening Wolfgang checked everything. Rafael waited nervously. “Not bad,” said Wolfgang. Later Mrs Öztürk laughed: “From Wolfgang that’s the biggest compliment there is. In Swabia people say: not being told off is praise enough.”\nOn Fridays after work they all sit together in the yard now. Last week Wolfgang raised his bottle and said: “By the way, I’m Wolfgang.” Rafael didn’t understand why everyone suddenly went quiet. Now he knows: Wolfgang had offered him the informal “du”.|Da Rafael begynte i jobben som elektriker i Stuttgart, var mye nytt for ham. Å stå opp tidlig vente han seg raskt til, for arbeidsdagen begynner halv sju. Språket var vanskeligere. «På skolen diskuterte vi miljøvern», sier han, «men ingen fortalte meg hva skrutrekkeren heter!»\nSjefen hans, fru Öztürk, presenterte ham for en kollega den første dagen: Wolfgang, 61 år, førti år i bedriften. Wolfgang tar seg av alle nye medarbeidere. Han sier ikke mye, men man kan stole på ham. Hver morgen viste han Rafael fem verktøy og sa navnene langsomt. Neste morgen spurte han ham om dem.\nEtter tre måneder jobbet Rafael alene på en byggeplass for første gang. Om kvelden kontrollerte Wolfgang alt. Rafael ventet nervøst. «Ikke dårlig», sa Wolfgang. Senere lo fru Öztürk: «Hos Wolfgang er det den største komplimenten som finnes. I Schwaben sier man: Ikke kjeft er ros nok.»\nPå fredager etter jobb sitter alle sammen i gården nå. Forrige uke løftet Wolfgang flaska si og sa: «Forresten, jeg er Wolfgang.» Rafael forsto ikke hvorfor alle plutselig ble stille. Nå vet han det: Wolfgang hadde tilbudt ham å være dus.}
gap[prep]: Ich warte ___ den Techniker. = auf & auf, für, an :: {„warten auf“ + accusative.|„warten auf“ + akkusativ.}
gap[prep]: Sie kümmert sich ___ die Kinder. = um & um, für, auf :: {„sich kümmern um“ + accusative.|„sich kümmern um“ + akkusativ.}
gap[prep]: ___ freust du dich? – Auf den Urlaub. = Worauf & Worauf, Wofür, Auf wen :: {A thing → „worauf“.|En ting → „worauf“.}
gap[prep]: ___ wartest du? – Auf meine Kollegin. = Auf wen & Worauf, Auf wen, Woran :: {A person → „auf wen“.|En person → „auf wen“.}
pair[prep]: denken=an ; warten=auf ; sich kümmern=um ; träumen=von ; sich interessieren=für
mc[voc]: {What do colleagues say at the end of the working day?|Hva sier kolleger når arbeidsdagen er over?} = Schönen Feierabend! ; Gute Besserung! ; Guten Appetit! ; Herzlichen Glückwunsch!
de[prep]: {I’m interested in the job.|Jeg er interessert i jobben.} = Ich interessiere mich für die Stelle. ; Ich interessiere mich für den Job. ; Ich bin an der Stelle interessiert.
de[prep]: {You can rely on me. (informal)|Du kan stole på meg.} = Du kannst dich auf mich verlassen.
ord[prep]: Ich kümmere mich morgen darum = {I’ll take care of it tomorrow.|Jeg tar meg av det i morgen.} ; Morgen kümmere ich mich darum ; Darum kümmere ich mich morgen
to[prep]: Ich habe mich an die Arbeit gewöhnt. = {I have got used to the work.|Jeg har vent meg til jobben.} ; {I've got used to the work.|Jeg har blitt vant til arbeidet.} ; {I have gotten used to the work.|Jeg har vent meg til arbeidet.} ; {I got used to the work.|Jeg har blitt vant til jobben.}
err[prep]: Denkst du oft *über* deine Familie = an :: {„denken an“ – to have someone in mind.|„denken an“ – å tenke på noen.}
rq: Wie hat Wolfgang Rafael geholfen? = Er hat ihm jeden Tag Werkzeuge erklärt. ; Er hat für ihn gearbeitet. ; Er hat ihm ein Wörterbuch gekauft. ; Er hat mit ihm über Umweltschutz diskutiert.
rq: Was bedeutet „Ich bin der Wolfgang“ in dieser Situation? = Er bietet Rafael das Du an. ; Rafael hat seinen Namen vergessen. ; Er ist jetzt der Chef. ; Er verlässt den Betrieb.
rq: Was war für Rafael am Anfang besonders schwer? = die Wörter für die Arbeit ; das frühe Aufstehen ; die Chefin ; der Weg zur Baustelle
= {You can talk about work and use verbs with prepositions.|Du kan snakke om jobb og bruke verb med preposisjoner.}

@ b1-03 | In den Nachrichten | {Media, events, the passive|Medier, hendelser, passiv} | {News|Nyheter} | b1.news | g-passiv
! {Understand news reports|Forstå nyheter} ; {Say what is or was done|Si hva som blir eller ble gjort} ; {Judge information|Vurdere informasjon}
# {The passive: what happens matters|Passiv: det som skjer, er viktig} : {„werden“ + participle: „Die Straße **wird gesperrt**.“ You don’t say who does it. Past: „Die Straße **wurde gesperrt**.“|„werden“ + partisipp: „Die Straße **wird gesperrt**.“ Du sier ikke hvem som gjør det. Fortid: „Die Straße **wurde gesperrt**.“ Norsk bruker «bli»: «Veien blir stengt».}
# {By whom? – von|Av hvem? – von} : {If it matters: „von“ + dative: „Das Feuer wurde **von der** Feuerwehr gelöscht.“|Hvis det er viktig: „von“ + dativ: „Das Feuer wurde **von der** Feuerwehr gelöscht.“}
# {Three jobs of werden|Tre oppgaver for werden} : {Become: „Es wird dunkel.“ Future: „Es wird regnen.“ Passive: „Es wird gebaut.“ Look at the word at the end of the sentence!|Bli: „Es wird dunkel.“ Framtid: „Es wird regnen.“ Passiv: „Es wird gebaut.“ Se på ordet til slutt i setningen!}
# {Is it true?|Er det sant?} : {Check: Who wrote it? When? Do other sources say the same? „Laut Polizei …“ means “according to the police”.|Sjekk: Hvem har skrevet det? Når? Sier andre kilder det samme? „Laut Polizei …“ betyr «ifølge politiet».}
> Die Brücke wird im Sommer gesperrt. = {The bridge will be closed in summer.|Broen blir stengt om sommeren.}
> Bei dem Unfall wurde niemand verletzt. = {Nobody was injured in the accident.|Ingen ble skadet i ulykken.}
> Das Rathaus wurde 1905 gebaut. = {The town hall was built in 1905.|Rådhuset ble bygd i 1905.}
> Laut Polizei war die Straße glatt. = {According to the police the road was slippery.|Ifølge politiet var veien glatt.}
> Der Täter wurde schnell gefunden. = {The offender was found quickly.|Gjerningsmannen ble raskt funnet.}
+ die Zeitung, Zeitungen = {newspaper|avis}
+ die Nachrichten, pl = {news (programme)|nyheter}
+ der Bericht, Berichte = {report|rapport, reportasje}
+ die Schlagzeile, Schlagzeilen = {headline|overskrift}
+ die Quelle, Quellen = {source|kilde}
+ der Unfall, Unfälle = {accident|ulykke}
+ die Polizei = {police|politi}
+ die Feuerwehr, Feuerwehren = {fire brigade|brannvesen}
+ das Feuer, Feuer = {fire|brann, ild}
+ der Täter, Täter = {offender|gjerningsmann}
+ der Schaden, Schäden = {damage|skade}
+ das Ereignis, Ereignisse = {event|hendelse}
+ die Veranstaltung, Veranstaltungen = {event (organised)|arrangement}
+ berichten, berichtet, berichtete, hat berichtet = {to report|å rapportere, å melde}
+ passieren, passiert, passierte, ist passiert = {to happen|å skje}
+ sperren, sperrt, sperrte, hat gesperrt = {to close off|å sperre, å stenge}
+ bauen, baut, baute, hat gebaut = {to build|å bygge}
+ retten, rettet, rettete, hat gerettet = {to rescue|å redde}
+ verletzen, verletzt, verletzte, hat verletzt = {to injure|å skade}
+ stehlen, stiehlt, stahl, hat gestohlen = {to steal|å stjele}
+ werden, wird, wurde, ist geworden = {to become|å bli}
+ veröffentlichen, veröffentlicht, veröffentlichte, hat veröffentlicht = {to publish|å publisere}
+ laut #prep = {according to|ifølge}
+ angeblich #adv = {allegedly|angivelig}
+ aktuell #adj = {current|aktuell}
+ betroffen #adj = {affected|rammet, berørt}
R Das Schwein von Gleis 3 = Reutlingen. Am Dienstagmorgen wurde der Zugverkehr am Hauptbahnhof für fast zwei Stunden unterbrochen – von einem Schwein. Das Tier wurde gegen sechs Uhr von einer Reisenden auf Gleis 3 entdeckt. Sie informierte sofort die Bahn, und alle Züge wurden gestoppt. Rund 800 Pendler waren betroffen.\nLaut Polizei war das Schwein in der Nacht von einem Transporter gesprungen, der an einer Ampel gewartet hatte. Wie es auf die Gleise kam, ist nicht bekannt. „Es war völlig ruhig“, berichtet die Polizistin Nina Haas. „Als wir kamen, hat es gerade ein Käsebrötchen gefressen.“\nEs wurde zuerst versucht, das Tier mit Äpfeln anzulocken. Erfolg hatte aber erst ein Landwirt aus der Nachbarschaft, der einen Eimer mit Kartoffelschalen mitbrachte. Gegen acht Uhr wurde das Schwein gefangen und der Verkehr wieder freigegeben. Verletzt wurde niemand.\nEigentlich sollte das Tier an diesem Tag zum Schlachthof gebracht werden. Doch ein Video von der Aktion wurde im Internet mehr als zwei Millionen Mal angesehen, und schon am Nachmittag meldeten sich viele Menschen, die das Schwein retten wollten. Der Besitzer war einverstanden. „Gleis“, so wurde es von den Polizisten getauft, lebt jetzt auf einem Gnadenhof auf der Schwäbischen Alb. Dort wird es von Schulklassen besucht. Zug fahren muss es nie wieder.
r {Reutlingen. On Tuesday morning rail traffic at the main station was interrupted for almost two hours – by a pig. The animal was discovered on platform 3 at about six o’clock by a passenger. She immediately informed the railway, and all trains were stopped. Around 800 commuters were affected.\nAccording to the police, the pig had jumped off a lorry during the night while it was waiting at traffic lights. How it got onto the tracks is not known. “It was completely calm,” reports police officer Nina Haas. “When we arrived, it was just eating a cheese roll.”\nAt first they tried to lure the animal with apples. But it was a farmer from the neighbourhood who succeeded, bringing a bucket of potato peelings. At about eight o’clock the pig was caught and traffic was allowed to run again. Nobody was injured.\nActually the animal was supposed to be taken to the slaughterhouse that day. But a video of the operation was watched more than two million times on the internet, and by the afternoon many people had got in touch who wanted to save the pig. The owner agreed. “Gleis”, as it was named by the police officers, now lives at an animal sanctuary in the Swabian Alps. There it is visited by school classes. It will never have to take a train again.|Reutlingen. Tirsdag morgen ble togtrafikken på hovedstasjonen stanset i nesten to timer – av en gris. Dyret ble oppdaget på spor 3 rundt klokka seks av en reisende. Hun varslet straks jernbanen, og alle tog ble stoppet. Rundt 800 pendlere ble rammet.\nIfølge politiet hadde grisen hoppet av en lastebil om natta mens den ventet på grønt lys. Hvordan den kom ut på sporet, er ikke kjent. «Den var helt rolig», forteller politibetjent Nina Haas. «Da vi kom, spiste den akkurat et rundstykke med ost.»\nFørst prøvde man å lokke dyret med epler. Men det var en bonde fra nabolaget som lyktes; han tok med en bøtte med potetskrell. Rundt klokka åtte ble grisen fanget og trafikken satt i gang igjen. Ingen ble skadet.\nEgentlig skulle dyret bli kjørt til slakteriet den dagen. Men en video av aksjonen ble sett over to millioner ganger på internett, og allerede om ettermiddagen meldte det seg mange som ville redde grisen. Eieren gikk med på det. «Gleis», som politiet døpte den, bor nå på en dyregård på Schwäbische Alb. Der får den besøk av skoleklasser. Toget trenger den aldri å ta igjen.}
gap[oth]: Das Haus ___ gerade gebaut. = wird & wird, ist, hat :: {Passive present: „wird“ + participle.|Passiv presens: „wird“ + partisipp.}
gap[oth]: Das Auto wurde gestern ___. (stehlen) = gestohlen
gap[case]: Das Feuer wurde von ___ Feuerwehr gelöscht. = der & die, der, den :: {„von“ + dative.|„von“ + dativ.}
mc[oth]: {Make it passive: „Man sperrt die Straße.“|Gjør om til passiv: „Man sperrt die Straße.“} = Die Straße wird gesperrt. ; Die Straße hat gesperrt. ; Die Straße sperrt sich. ; Die Straße ist sperren.
mc[oth]: {What does „wird“ mean here: „Es wird kalt.“?|Hva betyr „wird“ her: „Es wird kalt.“?} = {It is getting cold.|Det blir kaldt.} ; {It is being cooled.|Det blir avkjølt.} ; {It was cold.|Det var kaldt.}
ord[oth]: Im Sommer wird die Brücke gesperrt = {In summer the bridge will be closed.|Om sommeren blir broen stengt.} ; Die Brücke wird im Sommer gesperrt ; Gesperrt wird die Brücke im Sommer
de[oth]: {Nobody was injured.|Ingen ble skadet.} = Niemand wurde verletzt. ; Es wurde niemand verletzt.
de[oth]: {The museum was built in 1990.|Museet ble bygd i 1990.} = Das Museum wurde 1990 gebaut. ; Das Museum ist 1990 gebaut worden.
to[voc]: Der Täter wurde nicht gefunden. = {The offender was not found.|Gjerningsmannen ble ikke funnet.} ; {The culprit was not found.|Gjerningspersonen ble ikke funnet.} ; {The perpetrator was not found.|De fant ikke gjerningsmannen.}
err[oth]: Der Brief *hat* gestern geschickt = wurde
rq: Warum wurden die Züge gestoppt? = Ein Schwein war auf den Gleisen. ; Es gab einen Unfall mit einem Transporter. ; Die Polizei suchte einen Täter. ; Das Wetter war schlecht.
rq: Womit hat man das Schwein gefangen? = mit Kartoffelschalen ; mit Äpfeln ; mit einem Käsebrötchen ; mit einem Netz
rq: Was ist am Ende mit dem Schwein passiert? = Es lebt jetzt auf einem Hof. ; Es wurde zum Schlachthof gebracht. ; Es ist wieder weggelaufen. ; Die Polizistin hat es gekauft.
= {You can follow the news and use the passive.|Du kan følge med på nyheter og bruke passiv.}

@ b1-04 | Nachbarn und Freunde | {Describing people, house rules, conflicts|Beskrive folk, husregler, konflikter} | {Living together|Samvær} | b1.social | g-relativ
! {Describe people with relative clauses|Beskrive folk med relativsetninger} ; {Solve a conflict|Løse en konflikt} ; {Understand house rules|Forstå husregler}
# {The relative pronoun|Relativpronomenet} : {„der Mann, **der** oben wohnt“ – „die Frau, **die** immer lacht“ – „das Kind, **das** Geige spielt“. Like the article – and the verb goes to the end.|„der Mann, **der** oben wohnt“ – „die Frau, **die** immer lacht“ – „das Kind, **das** Geige spielt“. Som artikkelen – og verbet går til slutt. På norsk er alt sammen «som».}
# {Which case?|Hvilket kasus?} : {The gender comes from the word before, the **case from the relative clause**: „der Nachbar, **den** ich gestern getroffen habe“ (I met **him**) – „der Nachbar, **dem** ich geholfen habe“ (helped **him**, dative).|Kjønnet kommer fra ordet foran, **kasuset fra relativsetningen**: „der Nachbar, **den** ich gestern getroffen habe“ (akkusativ) – „der Nachbar, **dem** ich geholfen habe“ (dativ). Og: pronomenet kan aldri sløyfes!}
# {Quiet, please!|Ro, takk!} : {From 10 pm to 6 am it is „Nachtruhe“, and Sunday is a day of rest: no drilling, no lawnmower. Glass bottles are not thrown into the container on Sundays either.|Fra klokka 22 til 6 er det „Nachtruhe“, og søndag er hviledag: ingen drill, ingen gressklipper. Glassflasker kaster man heller ikke i containeren på søndager.}
# {The Kehrwoche|Kehrwoche} : {In the south-west the residents take turns cleaning the stairs: the „Kehrwoche“. A sign on your door tells you when it’s your turn.|I sørvest vasker beboerne trappa etter tur: „Kehrwoche“. Et skilt på døra forteller når det er din tur.}
> Das ist die Nachbarin, die immer so laut singt. = {That’s the neighbour who always sings so loudly.|Det er naboen som alltid synger så høyt.}
> Der Mann, den du meinst, ist ausgezogen. = {The man you mean has moved out.|Mannen du mener, har flyttet ut.}
> Die Leute, mit denen ich wohne, sind sehr nett. = {The people I live with are very nice.|Folkene jeg bor sammen med, er veldig hyggelige.}
> Könntet ihr bitte etwas leiser sein? = {Could you please be a bit quieter?|Kunne dere være litt stillere?}
> Das ist ein Missverständnis. = {That is a misunderstanding.|Det er en misforståelse.}
+ die Nachbarschaft, Nachbarschaften = {neighbourhood|nabolag}
+ die Hausordnung, Hausordnungen = {house rules|husordensregler}
+ die Ruhe = {quiet, peace|ro}
+ der Lärm = {noise|bråk, støy}
+ der Streit, Streite = {argument|krangel}
+ das Missverständnis, Missverständnisse = {misunderstanding|misforståelse}
+ die Lösung, Lösungen = {solution|løsning}
+ der Kompromiss, Kompromisse = {compromise|kompromiss}
+ das Vertrauen = {trust|tillit}
+ die Freundschaft, Freundschaften = {friendship|vennskap}
+ der Charakter, Charaktere = {character|karakter}
+ die Mülltonne, Mülltonnen = {dustbin, garbage can|søppelkasse}
+ das Treppenhaus, Treppenhäuser = {stairwell|trappeoppgang}
+ der Mieter, Mieter = {tenant|leietaker}
+ stören, stört, störte, hat gestört = {to disturb|å forstyrre}
+ streiten, streitet, stritt, hat gestritten = {to argue|å krangle}
+ sich entschuldigen #verb = {to apologise|å unnskylde seg}
+ grüßen, grüßt, grüßte, hat gegrüßt = {to greet|å hilse}
+ sich verstehen mit #verb = {to get on with|å komme overens med}
+ klingeln, klingelt, klingelte, hat geklingelt = {to ring (the bell)|å ringe på}
+ höflich, höflicher, am höflichsten = {polite|høflig}
+ neugierig, neugieriger, am neugierigsten = {curious, nosy|nysgjerrig}
+ geduldig, geduldiger, am geduldigsten = {patient|tålmodig}
+ hilfsbereit, hilfsbereiter, am hilfsbereitesten = {helpful|hjelpsom}
+ schüchtern, schüchterner, am schüchternsten = {shy|sjenert}
+ gemeinsam #adj = {common, together|felles, sammen}
R Die Geige im vierten Stock = Im Haus Lindenstraße 8 wohnen neun Parteien, die sich lange kaum kannten. Man grüßte sich im Treppenhaus, mehr nicht. Dann zog Yuki ein, eine Musikstudentin, die jeden Abend zwei Stunden Geige übte.\nDer Erste, der sich beschwerte, war Herr Brandt aus dem dritten Stock. Er ist Krankenpfleger und arbeitet oft nachts. Er schrieb einen Zettel, den er an Yukis Tür klebte: „RUHE! Hier gibt es Menschen, die schlafen müssen!“ Yuki erschrak. Sie war neu in der Stadt, kannte niemanden und hatte nicht gewusst, dass ihr Nachbar Schichtdienst hat.\nAnstatt zurückzuschreiben, backte sie einen Kuchen und klingelte bei ihm. Herr Brandt öffnete im Schlafanzug und war so überrascht, dass er sie hereinbat. Nach einer Stunde hatten sie einen Kompromiss gefunden: Yuki bekommt jeden Monat den Dienstplan, der am Kühlschrank von Herrn Brandt hängt. Wenn er Nachtdienst hat, übt sie in der Hochschule.\nDas war vor einem Jahr. Seitdem hat sich im Haus viel verändert. Im Hof steht jetzt eine Bank, auf der abends oft jemand sitzt. Frau Petrović, die früher immer über die Mülltonnen schimpfte, gießt die Blumen von allen, die im Urlaub sind. Und im Juni gab es das erste Hoffest. Yuki spielte Geige, und wer stand in der ersten Reihe und klatschte am lautesten? Natürlich Herr Brandt. Den Zettel, mit dem alles begann, hat Yuki übrigens behalten. Er hängt gerahmt in ihrem Flur.
r {Nine households live in the building at 8 Lindenstrasse, and for a long time they hardly knew each other. People said hello on the stairs, nothing more. Then Yuki moved in, a music student who practised the violin for two hours every evening.\nThe first person to complain was Mr Brandt from the third floor. He is a nurse and often works at night. He wrote a note which he stuck on Yuki’s door: “QUIET! There are people here who need to sleep!” Yuki was shocked. She was new in town, knew nobody and hadn’t known that her neighbour worked shifts.\nInstead of writing back, she baked a cake and rang his bell. Mr Brandt opened the door in his pyjamas and was so surprised that he asked her in. After an hour they had found a compromise: every month Yuki gets the duty roster that hangs on Mr Brandt’s fridge. When he is on night duty, she practises at the academy.\nThat was a year ago. Since then a lot has changed in the building. There is now a bench in the courtyard where someone often sits in the evening. Mrs Petrović, who always used to grumble about the dustbins, waters the flowers of everyone who is on holiday. And in June there was the first courtyard party. Yuki played the violin, and who stood in the front row and clapped the loudest? Mr Brandt, of course. By the way, Yuki has kept the note with which it all began. It hangs framed in her hall.|I huset i Lindenstraße 8 bor det ni husstander som lenge knapt kjente hverandre. Man hilste i trappa, ikke mer. Så flyttet Yuki inn, en musikkstudent som øvde på fiolin to timer hver kveld.\nDen første som klaget, var herr Brandt i tredje etasje. Han er sykepleier og jobber ofte om natta. Han skrev en lapp som han klistret på døra til Yuki: «STILLE! Her bor det folk som må sove!» Yuki ble forskrekket. Hun var ny i byen, kjente ingen og hadde ikke visst at naboen jobbet skift.\nI stedet for å skrive tilbake bakte hun en kake og ringte på hos ham. Herr Brandt åpnet i pysjamas og ble så overrasket at han ba henne inn. Etter en time hadde de funnet et kompromiss: Yuki får hver måned vaktplanen som henger på kjøleskapet til herr Brandt. Når han har nattevakt, øver hun på høyskolen.\nDet er et år siden. Siden da har mye forandret seg i huset. I gården står det nå en benk der det ofte sitter noen om kvelden. Fru Petrović, som før alltid kjeftet om søppelkassene, vanner blomstene til alle som er på ferie. Og i juni var den første gårdsfesten. Yuki spilte fiolin, og hvem sto på første rad og klappet høyest? Selvfølgelig herr Brandt. Lappen som alt begynte med, har Yuki forresten tatt vare på. Den henger innrammet i gangen hennes.}
gap[pron]: Das ist der Mann, ___ oben wohnt. = der & der, den, dem :: {Subject of the relative clause → nominative „der“.|Subjekt i relativsetningen → nominativ „der“.}
gap[pron]: Der Film, ___ wir gesehen haben, war toll. = den & der, den, dem :: {We saw **it** → accusative.|Vi så **den** → akkusativ.}
gap[pron]: Die Freundin, ___ ich geholfen habe, dankt mir. = der & die, der, den :: {„helfen“ + dative; „die Freundin“ → „der“.|„helfen“ + dativ; „die Freundin“ → „der“.}
gap[pron]: Das sind die Leute, mit ___ ich arbeite. = denen & den, denen, die :: {Dative plural of the relative pronoun: „denen“.|Dativ flertall av relativpronomenet: „denen“.}
ord[sub]: Das ist die Frau, die immer hilft = {That’s the woman who always helps.|Det er kvinnen som alltid hjelper.}
mc[voc]: {When is it not allowed to drill in the wall?|Når er det ikke lov å bore i veggen?} = {on Sunday|på søndag} ; {on Monday at 10 am|på mandag klokka 10} ; {on Saturday at 11 am|på lørdag klokka 11} ; {on Friday at 5 pm|på fredag klokka 17}
de[sub]: {The book that I’m reading is exciting.|Boka jeg leser, er spennende.} = Das Buch, das ich lese, ist spannend. ; Das Buch, das ich gerade lese, ist spannend.
de[voc]: {I get on well with my neighbours.|Jeg kommer godt overens med naboene mine.} = Ich verstehe mich gut mit meinen Nachbarn. ; Ich komme gut mit meinen Nachbarn aus.
to[voc]: Wir haben eine Lösung gefunden. = {We have found a solution.|Vi har funnet en løsning.} ; {We found a solution.|Vi fant en løsning.} ; {We've found a solution.|Vi har kommet fram til en løsning.}
err[pron]: Der Mann, *das* dort steht, ist mein Chef = der
pair[voc]: geduldig={patient|tålmodig} ; neugierig={curious|nysgjerrig} ; schüchtern={shy|sjenert} ; höflich={polite|høflig} ; hilfsbereit={helpful|hjelpsom}
rq: Warum hat sich Herr Brandt beschwert? = Er arbeitet nachts und muss am Abend schlafen. ; Er mag keine Musik. ; Yuki hat ihn nicht gegrüßt. ; Er wollte einen Kuchen.
rq: Was ist der Kompromiss? = Yuki übt woanders, wenn er Nachtdienst hat. ; Yuki spielt nicht mehr. ; Herr Brandt zieht um. ; Yuki übt nur am Sonntag.
rq: Was macht Frau Petrović jetzt? = Sie gießt die Blumen der Nachbarn. ; Sie schimpft über die Mülltonnen. ; Sie spielt Geige. ; Sie schreibt Zettel.
= {You can describe people, use relative clauses and solve conflicts.|Du kan beskrive folk, bruke relativsetninger og løse konflikter.}

@ b1-05 | Geschichten erzählen | {Written past, order of events|Skriftlig fortid, rekkefølge} | {Stories|Historier} | b1.texts | g-praeteritum,g-plusquam
! {Read and write stories in the past|Lese og skrive historier i fortid} ; {Say what had happened before|Si hva som hadde skjedd før} ; {Link events|Binde sammen hendelser}
# {The written past|Den skriftlige fortiden} : {Books, newspapers and fairy tales use the „Präteritum“: „Es **war** einmal ein König, der **hatte** drei Töchter.“ Regular: -te: „er lachte“. Irregular: new vowel, **no ending** with ich/er: „er ging“, „sie kam“.|Bøker, aviser og eventyr bruker „Präteritum“: „Es **war** einmal ein König, der **hatte** drei Töchter.“ Regelrett: -te: „er lachte“. Uregelrett: ny vokal, **ingen endelse** ved ich/er: „er ging“, „sie kam“ – som norsk «gikk», «kom».}
# {Before the past|Før fortiden} : {What had happened earlier: „hatte/war“ + participle: „Als ich kam, **war** der Zug schon **abgefahren**.“|Det som hadde skjedd tidligere: „hatte/war“ + partisipp: „Als ich kam, **war** der Zug schon **abgefahren**.“}
# {nachdem, bevor, während|nachdem, bevor, während} : {„**Nachdem** sie gegessen hatten, gingen sie schlafen.“ (after) – „**Bevor** er ging, küsste er sie.“ (before) – „**Während** sie schlief, schneite es.“ (while)|„**Nachdem** sie gegessen hatten, gingen sie schlafen.“ (etter at) – „**Bevor** er ging, küsste er sie.“ (før) – „**Während** sie schlief, schneite es.“ (mens)}
# {Fairy tales|Eventyr} : {The brothers Grimm collected more than 200 tales from 1812 on. They begin with „Es war einmal …“ and end with „Und wenn sie nicht gestorben sind, dann leben sie noch heute.“|Brødrene Grimm samlet over 200 eventyr fra 1812. De begynner med „Es war einmal …“ og slutter med „Und wenn sie nicht gestorben sind, dann leben sie noch heute.“}
> Es war einmal ein armer Müller. = {Once upon a time there was a poor miller.|Det var en gang en fattig møller.}
> Sie ging langsam durch den dunklen Wald. = {She walked slowly through the dark forest.|Hun gikk langsomt gjennom den mørke skogen.}
> Als wir ankamen, hatte das Konzert schon begonnen. = {When we arrived, the concert had already started.|Da vi kom, hadde konserten allerede begynt.}
> Nachdem er gegessen hatte, schlief er ein. = {After he had eaten, he fell asleep.|Etter at han hadde spist, sovnet han.}
> Plötzlich hörte sie ein lautes Geräusch. = {Suddenly she heard a loud noise.|Plutselig hørte hun en høy lyd.}
+ das Märchen, Märchen = {fairy tale|eventyr}
+ der König, Könige = {king|konge}
+ die Hexe, Hexen = {witch|heks}
+ der Held, Helden = {hero|helt}
+ das Schloss, Schlösser = {castle; lock|slott; lås}
+ der Schatten, Schatten = {shadow|skygge}
+ das Geräusch, Geräusche = {noise, sound|lyd}
+ die Angst, Ängste = {fear|angst, frykt}
+ das Glück = {luck; happiness|flaks; lykke}
+ das Geheimnis, Geheimnisse = {secret|hemmelighet}
+ das Ende, Enden = {end|slutt}
+ der Erfolg, Erfolge = {success|suksess}
+ einschlafen, schläft ein, schlief ein, ist eingeschlafen = {to fall asleep|å sovne}
+ aufwachen, wacht auf, wachte auf, ist aufgewacht = {to wake up|å våkne}
+ erschrecken, erschrickt, erschrak, ist erschrocken = {to be frightened|å bli skremt}
+ fliehen, flieht, floh, ist geflohen = {to flee|å flykte}
+ sterben, stirbt, starb, ist gestorben = {to die|å dø}
+ laufen, läuft, lief, ist gelaufen = {to run, to walk|å løpe, å gå}
+ lachen, lacht, lachte, hat gelacht = {to laugh|å le}
+ weinen, weint, weinte, hat geweint = {to cry|å gråte}
+ verschwinden, verschwindet, verschwand, ist verschwunden = {to disappear|å forsvinne}
+ nachdem #konj = {after|etter at}
+ bevor #konj = {before|før}
+ während #konj = {while|mens}
+ schließlich #adv = {finally, in the end|til slutt}
+ dunkel, dunkler, am dunkelsten = {dark|mørk}
R Die Bremer Stadtmusikanten = Es war einmal ein Esel, der viele Jahre fleißig Säcke zur Mühle getragen hatte. Als er alt und schwach wurde, wollte sein Herr ihn nicht mehr füttern. Der Esel merkte das und lief fort. „In Bremen“, dachte er, „kann ich Stadtmusikant werden.“\nUnterwegs traf er einen Hund, der traurig am Weg lag. „Ich kann nicht mehr jagen“, sagte der Hund, „und deshalb wollte mein Herr mich totschlagen.“ – „Komm mit“, antwortete der Esel. „Etwas Besseres als den Tod findest du überall.“ Bald schlossen sich auch eine alte Katze und ein Hahn an, den man am nächsten Tag in die Suppe werfen wollte.\nAm Abend kamen die vier in einen Wald und sahen ein Licht. Es kam aus einem Haus, in dem Räuber an einem reich gedeckten Tisch saßen. Da hatten die Tiere eine Idee. Der Esel stellte sich ans Fenster, der Hund sprang auf seinen Rücken, die Katze kletterte auf den Hund, und der Hahn flog auf den Kopf der Katze. Dann machten sie zusammen Musik: Der Esel schrie, der Hund bellte, die Katze miaute, und der Hahn krähte. Die Räuber dachten, ein Geist wäre gekommen, und flohen in den Wald.\nDie vier Freunde setzten sich an den Tisch und aßen, als hätten sie vier Wochen gehungert. Das Haus gefiel ihnen so gut, dass sie für immer blieben. Nach Bremen sind sie nie gekommen. Trotzdem steht dort heute vor dem Rathaus ihr Denkmal – und wer die Beine des Esels berührt, darf sich etwas wünschen.
r {Once upon a time there was a donkey who had diligently carried sacks to the mill for many years. When he became old and weak, his master no longer wanted to feed him. The donkey noticed this and ran away. “In Bremen,” he thought, “I can become a town musician.”\nOn the way he met a dog who was lying sadly by the road. “I can’t hunt any more,” said the dog, “and that’s why my master wanted to kill me.” – “Come with me,” answered the donkey. “You can find something better than death anywhere.” Soon an old cat joined them, and a cockerel whom people wanted to throw into the soup the next day.\nIn the evening the four came to a forest and saw a light. It came from a house where robbers were sitting at a richly laid table. Then the animals had an idea. The donkey stood by the window, the dog jumped on his back, the cat climbed onto the dog, and the cockerel flew onto the cat’s head. Then they made music together: the donkey brayed, the dog barked, the cat miaowed and the cockerel crowed. The robbers thought a ghost had come and fled into the forest.\nThe four friends sat down at the table and ate as if they had been starving for four weeks. They liked the house so much that they stayed for ever. They never got to Bremen. Even so, their monument stands there today in front of the town hall – and whoever touches the donkey’s legs may make a wish.|Det var en gang et esel som i mange år flittig hadde båret sekker til mølla. Da det ble gammelt og svakt, ville ikke husbonden fôre det lenger. Eselet merket det og løp sin vei. «I Bremen», tenkte det, «kan jeg bli bymusikant.»\nPå veien møtte det en hund som lå trist i veikanten. «Jeg kan ikke jakte lenger», sa hunden, «og derfor ville husbonden slå meg i hjel.» – «Bli med», svarte eselet. «Noe bedre enn døden finner du overalt.» Snart slo også en gammel katt seg i lag med dem, og en hane som man ville kaste i suppa neste dag.\nOm kvelden kom de fire til en skog og så et lys. Det kom fra et hus der det satt røvere ved et rikt dekket bord. Da fikk dyrene en idé. Eselet stilte seg ved vinduet, hunden hoppet opp på ryggen dets, katten klatret opp på hunden, og hanen fløy opp på hodet til katten. Så laget de musikk sammen: Eselet skrek, hunden bjeffet, katten mjauet, og hanen gol. Røverne trodde det var kommet et spøkelse, og flyktet inn i skogen.\nDe fire vennene satte seg til bords og spiste som om de hadde sultet i fire uker. De likte huset så godt at de ble der for alltid. Til Bremen kom de aldri. Likevel står monumentet deres foran rådhuset der i dag – og den som tar på beina til eselet, får ønske seg noe.}
gap[past]: Sie ___ durch den Wald. (gehen, Präteritum) = ging
gap[past]: Er ___ laut. (lachen, Präteritum) = lachte
gap[past]: Als ich kam, ___ der Zug schon abgefahren. = war & war, hatte, ist :: {„abfahren“ with „sein“ → „war abgefahren“.|„abfahren“ med „sein“ → „war abgefahren“.}
gap[sub]: ___ sie gegessen hatten, spülten sie ab. = Nachdem & Nachdem, Bevor, Während :: {First eating („hatten“), then washing up.|Først spise („hatten“), så vaske opp.}
pair[past]: kommen=kam ; sehen=sah ; laufen=lief ; finden=fand ; schreiben=schrieb
mc[voc]: {How does a German fairy tale begin?|Hvordan begynner et tysk eventyr?} = Es war einmal … ; Es gibt einmal … ; Einmal ist gewesen … ; Vor langer Uhr …
ord[sub]: Nachdem er gegessen hatte, schlief er ein = {After he had eaten, he fell asleep.|Etter at han hadde spist, sovnet han.} ; Er schlief ein, nachdem er gegessen hatte
de[past]: {The king had three daughters.|Kongen hadde tre døtre.} = Der König hatte drei Töchter.
de[past]: {When we arrived, she had already gone.|Da vi kom, hadde hun allerede gått.} = Als wir ankamen, war sie schon gegangen. ; Als wir kamen, war sie schon gegangen. ; Als wir ankamen, war sie schon weg.
err[past]: Gestern *gingte* er nach Hause = ging :: {Irregular verbs have no -te.|Uregelrette verb har ikke -te.}
to[past]: Bevor sie einschlief, las sie noch ein Buch. = {Before she fell asleep, she read a book.|Før hun sovnet, leste hun en bok.} ; {Before falling asleep, she read a book.|Hun leste en bok før hun sovnet.}
rq: Warum verließ der Esel seinen Herrn? = Der Herr wollte ihn nicht mehr füttern. ; Er hatte Angst vor den Räubern. ; Er wollte den Hund suchen. ; Er konnte gut singen.
rq: Wie vertrieben die Tiere die Räuber? = mit lauter „Musik“ ; mit Feuer ; mit einem Brief ; mit Suppe
rq: Was darf man tun, wenn man den Esel in Bremen berührt? = sich etwas wünschen ; umsonst essen ; Musik machen ; das Rathaus besuchen
= {You can read and tell stories in the past.|Du kan lese og fortelle historier i fortid.}

@ b1-06 | Das Gesundheitssystem | {Insurance, hospital, emergencies|Forsikring, sykehus, nødsituasjoner} | {Health system|Helsevesen} | b1.healthcare | g-genitiv
! {Explain how the system works|Forklare hvordan systemet fungerer} ; {Act in an emergency|Handle i en nødsituasjon} ; {Use the genitive|Bruke genitiv}
# {Insurance is compulsory|Forsikring er påbudt} : {Everyone must have health insurance: most people are in a „gesetzliche Krankenkasse“. The fee comes straight out of your salary – half is paid by the employer.|Alle må ha helseforsikring: De fleste er i en „gesetzliche Krankenkasse“. Avgiften trekkes rett fra lønna – halvparten betaler arbeidsgiveren.}
# {Which number?|Hvilket nummer?} : {Emergency: **112** (ambulance and fire brigade, all over Europe). Police: 110. Not life-threatening, but the practice is closed: 116117.|Nødtilfelle: **112** (ambulanse og brannvesen, i hele Europa). Politi: 110. Ikke livstruende, men legekontoret er stengt: 116117.}
# {The genitive|Genitiv} : {Whose? „die Karte **des** Patient**en**“, „der Name **der** Ärztin“, „das Ende **des** Monat**s**“. Masculine and neuter: „des“ + -s/-es. In speech many people say „von“ + dative.|Hvem sin? „die Karte **des** Patient**en**“, „der Name **der** Ärztin“, „das Ende **des** Monat**s**“. Hankjønn og intetkjønn: „des“ + -s/-es. Muntlig sier mange „von“ + dativ, som norsk «til».}
# {wegen and trotz|wegen og trotz} : {„wegen“ (because of), „trotz“ (in spite of) and „während“ (during) take the genitive: „wegen **des** Wetters“, „trotz **der** Schmerzen“.|„wegen“ (på grunn av), „trotz“ (til tross for) og „während“ (under) tar genitiv: „wegen **des** Wetters“, „trotz **der** Schmerzen“.}
> Die Nummer des Notrufs ist 112. = {The emergency number is 112.|Nødnummeret er 112.}
> Wegen der Operation musste sie drei Tage bleiben. = {Because of the operation she had to stay three days.|På grunn av operasjonen måtte hun bli i tre dager.}
> Trotz des Fiebers ging er zur Arbeit. = {In spite of his temperature he went to work.|Til tross for feberen gikk han på jobb.}
> Am Ende des Monats bekomme ich die Ergebnisse. = {At the end of the month I’ll get the results.|I slutten av måneden får jeg resultatene.}
> Sind Sie gegen irgendetwas allergisch? = {Are you allergic to anything?|Er du allergisk mot noe?}
+ die Versicherung, Versicherungen = {insurance|forsikring}
+ der Beitrag, Beiträge = {contribution, fee|avgift, bidrag}
+ die Überweisung zum Facharzt #phrase = {referral to a specialist|henvisning til spesialist}
+ der Hausarzt, Hausärzte = {family doctor, GP|fastlege}
+ der Notfall, Notfälle = {emergency|nødstilfelle}
+ der Krankenwagen, Krankenwagen = {ambulance|ambulanse, sykebil}
+ die Notaufnahme, Notaufnahmen = {A&E, emergency room|akuttmottak}
+ die Untersuchung, Untersuchungen = {examination|undersøkelse}
+ das Ergebnis, Ergebnisse = {result|resultat}
+ die Operation, Operationen = {operation|operasjon}
+ die Behandlung, Behandlungen = {treatment|behandling}
+ die Allergie, Allergien = {allergy|allergi}
+ der Patient, Patienten = {patient|pasient}
+ die Pflege = {care, nursing|pleie}
+ die Vorsorge = {preventive care|forebygging}
+ untersuchen, untersucht, untersuchte, hat untersucht = {to examine|å undersøke}
+ behandeln, behandelt, behandelte, hat behandelt = {to treat|å behandle}
+ verschreiben, verschreibt, verschrieb, hat verschrieben = {to prescribe|å skrive ut (resept)}
+ impfen, impft, impfte, hat geimpft = {to vaccinate|å vaksinere}
+ sich erholen #verb = {to recover|å komme seg}
+ brechen, bricht, brach, hat gebrochen = {to break|å brekke}
+ versichert #adj = {insured|forsikret}
+ schwanger #adj = {pregnant|gravid}
+ wegen #prep = {because of|på grunn av}
+ trotz #prep = {in spite of|til tross for}
+ außerhalb #prep = {outside|utenfor}
R Der Sturz = Eigentlich wollte Femi nur schnell eine Glühbirne wechseln. Er stellte einen Stuhl auf den Tisch, stieg hinauf – und lag zwei Sekunden später auf dem Boden. Sein linker Arm tat furchtbar weh.\nEs war Sonntagabend, die Praxis seines Hausarztes war geschlossen. Seine Mitbewohnerin Carla wusste nicht, ob sie den Krankenwagen rufen sollte. „Kannst du die Finger bewegen? Blutest du?“, fragte sie. Femi war wach, konnte sprechen und atmete normal. Deshalb wählte Carla nicht die 112, sondern die 116117. Am Telefon stellte ihr jemand ein paar Fragen und riet ihr, wegen der Schmerzen mit Femi in die Notaufnahme des nächsten Krankenhauses zu fahren.\nDort mussten sie fast vier Stunden warten. Trotz der Schmerzen blieb Femi ruhig. „Hier geht es nicht danach, wer zuerst kommt“, erklärte ihm eine Krankenschwester, „sondern danach, wer am schnellsten Hilfe braucht.“ Gegen Mitternacht wurde sein Arm endlich geröntgt. Das Ergebnis der Untersuchung: Der Knochen war gebrochen, aber eine Operation war nicht nötig. Femi bekam einen Gips.\n„Was kostet das jetzt?“, fragte er besorgt. In seiner Heimat hätte er sofort bezahlen müssen. Die Krankenschwester lächelte und gab ihm seine Versichertenkarte zurück. „Nichts. Das übernimmt die Kasse.“\nAm nächsten Tag schickte er seinem Arbeitgeber die Krankmeldung. Carla hat inzwischen eine richtige Leiter gekauft. Und auf Femis Gips steht jetzt mit großen Buchstaben: „Bitte nicht auf Stühle stellen!“
r {Femi really only wanted to change a light bulb quickly. He put a chair on the table, climbed up – and two seconds later he was lying on the floor. His left arm hurt terribly.\nIt was Sunday evening, and his GP’s practice was closed. His flatmate Carla didn’t know whether she should call an ambulance. “Can you move your fingers? Are you bleeding?” she asked. Femi was conscious, could speak and was breathing normally. So Carla didn’t dial 112 but 116117. On the phone someone asked her a few questions and advised her to take Femi to the emergency department of the nearest hospital because of the pain.\nThere they had to wait almost four hours. In spite of the pain Femi stayed calm. “Here it’s not about who comes first,” a nurse explained to him, “but about who needs help most urgently.” At about midnight his arm was finally X-rayed. The result of the examination: the bone was broken, but an operation wasn’t necessary. Femi got a plaster cast.\n“How much does that cost now?” he asked anxiously. In his home country he would have had to pay straight away. The nurse smiled and gave him back his insurance card. “Nothing. The insurance covers it.”\nThe next day he sent his employer the sick note. Meanwhile Carla has bought a proper ladder. And on Femi’s cast it now says in big letters: “Please do not place on chairs!”|Egentlig skulle Femi bare raskt skifte en lyspære. Han satte en stol på bordet, klatret opp – og to sekunder senere lå han på gulvet. Venstre arm gjorde fryktelig vondt.\nDet var søndag kveld, og kontoret til fastlegen var stengt. Samboeren Carla visste ikke om hun skulle ringe etter ambulanse. «Kan du bevege fingrene? Blør du?» spurte hun. Femi var våken, kunne snakke og pustet normalt. Derfor ringte Carla ikke 112, men 116117. På telefonen stilte noen henne et par spørsmål og rådet henne til å ta Femi med til akuttmottaket på nærmeste sykehus på grunn av smertene.\nDer måtte de vente i nesten fire timer. Til tross for smertene holdt Femi seg rolig. «Her handler det ikke om hvem som kommer først», forklarte en sykepleier, «men om hvem som trenger hjelp raskest.» Rundt midnatt ble armen endelig røntgenfotografert. Resultatet av undersøkelsen: Beinet var brukket, men det var ikke nødvendig med operasjon. Femi fikk gips.\n«Hva koster dette nå?» spurte han bekymret. I hjemlandet hadde han måttet betale med en gang. Sykepleieren smilte og ga ham forsikringskortet tilbake. «Ingenting. Det tar kassen seg av.»\nDagen etter sendte han sykmeldingen til arbeidsgiveren. Carla har i mellomtiden kjøpt en ordentlig stige. Og på gipsen til Femi står det nå med store bokstaver: «Må ikke settes på stoler!»}
gap[case]: Das ist das Auto ___ Arztes. = des & der, des, dem :: {Genitive masculine: „des“ + -es.|Genitiv hankjønn: „des“ + -es.}
gap[case]: Wegen ___ Wetters bleiben wir zu Hause. = des & das, dem, des :: {„wegen“ + genitive.|„wegen“ + genitiv.}
gap[case]: Trotz ___ Schmerzen hat sie gelacht. (die) = der & die, den, der :: {„trotz“ + genitive plural: „der“.|„trotz“ + genitiv flertall: „der“.}
mc[voc]: {Someone is unconscious. Which number?|Noen er bevisstløs. Hvilket nummer?} = 112 ; 110 ; 116117 ; 11833
mc[case]: {What is correct?|Hva er riktig?} = am Ende des Monats ; am Ende der Monat ; am Ende dem Monat ; am Ende des Monat :: {Masculine nouns get -s in the genitive.|Hankjønnsord får -s i genitiv.}
de[case]: {my brother’s car|bilen til broren min} = das Auto meines Bruders ; das Auto von meinem Bruder ; Das Auto meines Bruders
de[voc]: {I’m allergic to nuts.|Jeg er allergisk mot nøtter.} = Ich bin allergisch gegen Nüsse. ; Ich bin gegen Nüsse allergisch. ; Ich habe eine Nussallergie.
to[case]: Während der Untersuchung war er ruhig. = {During the examination he was calm.|Under undersøkelsen var han rolig.} ; {He was calm during the examination.|Han var rolig under undersøkelsen.}
err[case]: Am Ende *der* Monats bekomme ich Geld = des :: {„der Monat“ → genitive „des Monats“.|„der Monat“ → genitiv „des Monats“.}
ord[case]: Wegen des Streiks fährt kein Zug = {Because of the strike there are no trains.|På grunn av streiken går det ingen tog.} ; Kein Zug fährt wegen des Streiks
rq: Warum rief Carla nicht die 112 an? = Es war kein Notfall. ; Sie kannte die Nummer nicht. ; Femi wollte das nicht. ; Das Telefon war kaputt.
rq: Wer kommt in der Notaufnahme zuerst an die Reihe? = wer am dringendsten Hilfe braucht ; wer zuerst gekommen ist ; wer privat versichert ist ; wer am lautesten ruft
rq: Wer bezahlt die Behandlung? = die Krankenkasse ; Femi ; der Arbeitgeber ; Carla
= {You know how the health system works and can use the genitive.|Du vet hvordan helsevesenet fungerer og kan bruke genitiv.}

@ b1-07 | Schule und Ausbildung | {School types, apprenticeship, wishes|Skoleslag, fagutdanning, ønsker} | {Education|Utdanning} | b1.school | g-konj2
! {Explain the school system|Forklare skolesystemet} ; {Talk about plans and wishes|Snakke om planer og ønsker} ; {Be polite and dream with würde|Være høflig og drømme med würde}
# {After year four|Etter fjerde klasse} : {After four years of „Grundschule“ (six in Berlin) the paths divide: „Gymnasium“ leads to the „Abitur“, other schools to an „Ausbildung“ – or later to the Abitur too.|Etter fire år på „Grundschule“ (seks i Berlin) skiller veiene seg: „Gymnasium“ fører til „Abitur“, andre skoler til „Ausbildung“ – eller senere også til Abitur.}
# {The Ausbildung|Fagutdanningen „Ausbildung“} : {An „Ausbildung“ lasts two to three and a half years. You work in a company, go to the „Berufsschule“ and earn money from the first day. There are more than 300 recognised professions.|En „Ausbildung“ varer i to til tre og et halvt år. Du jobber i en bedrift, går på „Berufsschule“ og tjener penger fra første dag. Det finnes over 300 godkjente yrker.}
# {What would you do?|Hva ville du gjøre?} : {Unreal things: „würde“ + basic form: „Ich **würde** gern Tischler **werden**.“ With „sein“ and „haben“: „wäre“, „hätte“: „Wenn ich mehr Zeit **hätte**, **würde** ich studieren.“|Uvirkelige ting: „würde“ + grunnform: „Ich **würde** gern Tischler **werden**.“ Med „sein“ og „haben“: „wäre“, „hätte“: „Wenn ich mehr Zeit **hätte**, **würde** ich studieren.“}
# {Grades upside down|Karakterer på hodet} : {In German schools **1 is the best** and 6 the worst grade. „Sitzenbleiben“ – staying seated – means repeating a year.|På tyske skoler er **1 best** og 6 dårligst – motsatt av Norge! „Sitzenbleiben“ – å bli sittende – betyr å gå et år om igjen.}
> Ich würde gern eine Ausbildung machen. = {I would like to do an apprenticeship.|Jeg vil gjerne ta en fagutdanning.}
> Wenn ich reich wäre, würde ich nicht arbeiten. = {If I were rich, I wouldn’t work.|Hvis jeg var rik, ville jeg ikke jobbe.}
> An deiner Stelle würde ich mich bewerben. = {If I were you, I would apply.|I ditt sted ville jeg søkt.}
> Sie hat die Prüfung bestanden. = {She passed the exam.|Hun bestod eksamen.}
> Könnten Sie mir das noch einmal erklären? = {Could you explain that to me again?|Kunne du forklare det for meg en gang til?}
+ die Ausbildung, Ausbildungen = {apprenticeship, vocational training|fagutdanning}
+ der Auszubildende, Auszubildenden = {apprentice, trainee|lærling}
+ das Gymnasium, Gymnasien = {grammar school (leads to university)|gymnas}
+ das Abitur = {school-leaving exam for university|examen artium, studiekompetanse}
+ das Zeugnis, Zeugnisse = {school report, certificate|vitnemål}
+ die Note, Noten = {grade|karakter}
+ das Fach, Fächer = {subject|fag}
+ der Unterricht = {lessons, teaching|undervisning}
+ die Klasse, Klassen = {class|klasse}
+ die Hausaufgabe, Hausaufgaben = {homework|lekse}
+ die Prüfung, Prüfungen = {exam|eksamen, prøve}
+ das Studium, Studien = {(university) studies|studium}
+ die Universität, Universitäten = {university|universitet}
+ das Praktikum, Praktika = {internship, work placement|praksisplass}
+ der Betrieb, Betriebe = {company, firm|bedrift}
+ der Traum, Träume = {dream|drøm}
+ der Rat = {advice|råd}
+ bestehen, besteht, bestand, hat bestanden = {to pass (an exam)|å bestå}
+ durchfallen, fällt durch, fiel durch, ist durchgefallen = {to fail (an exam)|å stryke}
+ unterrichten, unterrichtet, unterrichtete, hat unterrichtet = {to teach|å undervise}
+ sich vorbereiten auf #verb = {to prepare for|å forberede seg på}
+ sich entscheiden für #verb = {to decide on|å bestemme seg for}
+ verdienen, verdient, verdiente, hat verdient = {to earn|å tjene}
+ abbrechen, bricht ab, brach ab, hat abgebrochen = {to break off, to drop out|å avbryte}
+ begabt, begabter, am begabtesten = {gifted|begavet}
+ fleißig, fleißiger, am fleißigsten = {hard-working|flittig}
+ faul, fauler, am faulsten = {lazy|lat}
R Handwerk statt Hörsaal = „Wenn ich noch einmal siebzehn wäre, würde ich alles genauso machen“, sagt Theresa und lacht. Dabei war ihr Weg nicht gerade. Nach dem Abitur begann sie ein Jurastudium in Heidelberg, weil ihre Eltern sich das wünschten. „Ich saß in der Bibliothek und habe aus dem Fenster geschaut. Draußen haben Dachdecker gearbeitet. Ich dachte: Ich wäre jetzt lieber da oben.“\nNach drei Semestern brach sie das Studium ab. Ihre Eltern waren entsetzt. „Mein Vater hat gesagt: An deiner Stelle würde ich mir das gut überlegen! Aber genau das hatte ich getan.“ Theresa machte zuerst ein Praktikum und dann eine Ausbildung zur Dachdeckerin. Als einzige Frau in der Klasse musste sie sich manche dummen Sprüche anhören. Die hörten auf, als sie die beste Prüfung des Jahrgangs schrieb.\nHeute ist Theresa 29, hat ihren Meister gemacht und leitet einen Betrieb mit sechs Mitarbeitern. Sie verdient gut, und Kunden müssen Monate auf einen Termin warten, denn im Handwerk fehlen überall Leute. „Viele glauben, dass nur ein Studium etwas wert ist. Das ist Unsinn. Ohne uns würde es in den Hörsaal regnen.“\nIhr Vater ist inzwischen ihr größter Fan. Letzten Sommer hat sie das Dach ihres Elternhauses neu gedeckt. „Er stand den ganzen Tag unten im Garten und hat Fotos gemacht. Und am Abend hat er gesagt: Wenn ich jünger wäre, würde ich bei dir eine Ausbildung anfangen.“
r {“If I were seventeen again, I would do everything exactly the same,” says Theresa, laughing. Yet her path wasn’t straight. After her Abitur she began to study law in Heidelberg because her parents wanted her to. “I sat in the library and looked out of the window. Roofers were working outside. I thought: I’d rather be up there now.”\nAfter three semesters she dropped out. Her parents were horrified. “My father said: if I were you, I’d think that over carefully! But that’s exactly what I had done.” Theresa first did a work placement and then an apprenticeship as a roofer. As the only woman in the class she had to listen to quite a few stupid remarks. They stopped when she wrote the best exam of the year.\nToday Theresa is 29, has become a master craftswoman and runs a company with six employees. She earns well, and customers have to wait months for an appointment, because there’s a shortage of people in the trades everywhere. “Many believe that only a university degree is worth something. That’s nonsense. Without us it would rain into the lecture hall.”\nMeanwhile her father is her biggest fan. Last summer she re-roofed her parents’ house. “He stood down in the garden all day taking photos. And in the evening he said: if I were younger, I’d start an apprenticeship with you.”|«Hvis jeg var sytten igjen, ville jeg gjort alt på samme måte», sier Theresa og ler. Likevel var ikke veien hennes rett fram. Etter Abitur begynte hun på jusstudiet i Heidelberg fordi foreldrene ønsket det. «Jeg satt på biblioteket og så ut av vinduet. Utenfor jobbet noen taktekkere. Jeg tenkte: Jeg skulle heller vært der oppe nå.»\nEtter tre semestre avbrøt hun studiet. Foreldrene ble forferdet. «Faren min sa: I ditt sted ville jeg tenkt godt over det! Men det var nettopp det jeg hadde gjort.» Theresa tok først en praksisplass og deretter fagutdanning som taktekker. Som eneste kvinne i klassen måtte hun høre på en del dumme kommentarer. De tok slutt da hun hadde kullets beste eksamen.\nI dag er Theresa 29, har tatt mesterbrev og leder en bedrift med seks ansatte. Hun tjener godt, og kundene må vente i månedsvis på time, for det mangler folk i håndverksfagene overalt. «Mange tror at bare et studium er verdt noe. Det er tull. Uten oss ville det regnet inn i auditoriet.»\nFaren er i mellomtiden blitt hennes største fan. I fjor sommer la hun nytt tak på foreldrenes hus. «Han sto nede i hagen hele dagen og tok bilder. Og om kvelden sa han: Hvis jeg var yngre, ville jeg begynt i lære hos deg.»}
gap[oth]: Wenn ich Zeit ___, würde ich kommen. (haben) = hätte & hätte, habe, hatte
gap[oth]: Ich ___ gern Ärztin werden. = würde & würde, werde, wäre :: {Wish: „würde“ + basic form.|Ønske: „würde“ + grunnform.}
gap[oth]: An deiner Stelle ___ ich nicht so streng. (sein) = wäre & wäre, war, würde
mc[voc]: {Which school grade is best in Germany?|Hvilken karakter er best i Tyskland?} = 1 ; 6 ; 5 ; 10
mc[voc]: {What is an „Ausbildung“?|Hva er en „Ausbildung“?} = {training in a company and at school|opplæring i bedrift og skole} ; {studying at university|studier på universitetet} ; {a school trip|en skoletur} ; {a summer job|en sommerjobb}
ord[sub]: Wenn ich reich wäre, würde ich reisen = {If I were rich, I would travel.|Hvis jeg var rik, ville jeg reise.} ; Ich würde reisen, wenn ich reich wäre
de[oth]: {Could you help me? (formal)|Kunne De hjelpe meg? (høflig)} = Könnten Sie mir helfen? ; Könnten Sie mir bitte helfen? ; Würden Sie mir helfen? ; Würden Sie mir bitte helfen?
de[voc]: {I passed the exam.|Jeg besto eksamen.} = Ich habe die Prüfung bestanden. ; Ich hab die Prüfung bestanden.
to[oth]: An deiner Stelle würde ich warten. = {If I were you, I would wait.|I ditt sted ville jeg vente.} ; {In your place I would wait.|Hvis jeg var deg, ville jeg vente.} ; {If I were you, I'd wait.|I ditt sted ville jeg ventet.}
err[oth]: Wenn ich du *bin*, würde ich schlafen = wäre
rq: Warum studierte Theresa zuerst Jura? = Ihre Eltern wollten das. ; Sie wollte Dachdeckerin werden. ; Sie bekam keinen Ausbildungsplatz. ; Sie liebte die Bibliothek.
rq: Wann hörten die dummen Sprüche auf? = als sie die beste Prüfung schrieb ; als sie den Betrieb verließ ; als ihr Vater kam ; nach dem Praktikum
rq: Was denkt ihr Vater heute? = Er ist stolz auf sie. ; Er ist immer noch entsetzt. ; Er möchte das Haus verkaufen. ; Er findet Handwerk unwichtig.
= {You can explain the school system and talk about wishes.|Du kan forklare skolesystemet og snakke om ønsker.}

@ b1-08 | Umwelt und Alltag | {Recycling, energy, purpose and contrast|Kildesortering, energi, hensikt og motsetning} | {Environment|Miljø} | b1.environment | g-umzu,g-konnektoren
! {Sort rubbish the German way|Sortere søppel på tysk vis} ; {Express purpose with um … zu|Uttrykke hensikt med um … zu} ; {Connect opposites|Knytte sammen motsetninger}
# {Which bin?|Hvilken dunk?} : {Paper: „blaue Tonne“. Packaging: „gelber Sack“. Food waste: „Biotonne“. Glass is sorted by colour. The rest: „Restmüll“. Old batteries go back to the shop.|Papir: „blaue Tonne“. Emballasje: „gelber Sack“. Matavfall: „Biotonne“. Glass sorteres etter farge. Resten: „Restmüll“. Gamle batterier leveres i butikken.}
# {The Pfand|Pant på tysk} : {You pay a deposit on most bottles and cans: 8 to 25 cents. The machine in the supermarket gives you a receipt, the „Pfandbon“.|På de fleste flasker og bokser betaler du pant, „Pfand“: 8 til 25 cent. Automaten i butikken gir deg en kvittering, „Pfandbon“ – systemet kjenner du fra Norge.}
# {um … zu and damit|um … zu og damit} : {Purpose, same person: „Ich fahre Rad, **um** Geld **zu sparen**.“ Two different people: „damit“: „Ich spreche leise, **damit** das Baby schläft.“|Hensikt, samme person: „Ich fahre Rad, **um** Geld **zu sparen**.“ (for å) To forskjellige: „damit“: „Ich spreche leise, **damit** das Baby schläft.“ (for at)}
# {obwohl and trotzdem|obwohl og trotzdem} : {„**Obwohl** es regnet, fährt er Rad.“ (verb at the end) – „Es regnet. **Trotzdem** fährt er Rad.“ (verb directly after it)|„**Obwohl** es regnet, fährt er Rad.“ (selv om; verb til slutt) – „Es regnet. **Trotzdem** fährt er Rad.“ (likevel; verbet rett etter)}
> Wir trennen den Müll, um die Umwelt zu schützen. = {We sort our rubbish to protect the environment.|Vi sorterer søppel for å beskytte miljøet.}
> Obwohl es regnet, fährt sie mit dem Rad. = {Although it’s raining, she goes by bike.|Selv om det regner, tar hun sykkelen.}
> Es war teuer, trotzdem haben wir es gekauft. = {It was expensive, but we bought it anyway.|Det var dyrt, likevel kjøpte vi det.}
> Mach bitte das Licht aus, damit wir Strom sparen. = {Please turn off the light so that we save electricity.|Slå av lyset så vi sparer strøm.}
> Auf der Flasche ist Pfand. = {There’s a deposit on the bottle.|Det er pant på flaska.}
+ die Umwelt = {environment|miljø}
+ der Müll = {rubbish, garbage|søppel}
+ die Verpackung, Verpackungen = {packaging|emballasje}
+ das Pfand = {deposit (on bottles)|pant}
+ der Strom = {electricity|strøm}
+ die Energie, Energien = {energy|energi}
+ das Klima = {climate|klima}
+ der Klimawandel = {climate change|klimaendringer}
+ die Luft = {air|luft}
+ der Verkehr = {traffic|trafikk}
+ die Landwirtschaft = {agriculture|landbruk}
+ das Plastik = {plastic|plast}
+ die Tüte, Tüten = {bag (paper, plastic)|pose}
+ die Gewohnheit, Gewohnheiten = {habit|vane}
+ trennen, trennt, trennte, hat getrennt = {to separate|å skille, å sortere}
+ wegwerfen, wirft weg, warf weg, hat weggeworfen = {to throw away|å kaste}
+ schützen, schützt, schützte, hat geschützt = {to protect|å beskytte}
+ verbrauchen, verbraucht, verbrauchte, hat verbraucht = {to consume, to use up|å forbruke}
+ vermeiden, vermeidet, vermied, hat vermieden = {to avoid|å unngå}
+ reparieren, repariert, reparierte, hat repariert = {to repair|å reparere}
+ verzichten auf #verb = {to do without|å gi avkall på}
+ obwohl #konj = {although|selv om}
+ trotzdem #adv = {nevertheless, anyway|likevel}
+ damit #konj = {so that|slik at, for at}
+ deshalb #adv = {therefore|derfor}
+ umweltfreundlich, umweltfreundlicher, am umweltfreundlichsten = {environmentally friendly|miljøvennlig}
+ gebraucht #adj = {used, second-hand|brukt}
R Im Reparaturcafé = Jeden zweiten Samstag im Monat riecht es im Gemeindehaus von Freiburg-Haslach nach Kaffee und heißem Metall. Dann ist Reparaturcafé. Wer einen kaputten Toaster, eine Hose mit Loch oder ein stummes Radio hat, kann es hierherbringen, um es gemeinsam mit Freiwilligen zu reparieren.\n„Wir reparieren nicht für die Leute, sondern mit ihnen“, betont Irmgard, die das Café vor acht Jahren gegründet hat. Die pensionierte Physiklehrerin ärgerte sich damals über ihre Waschmaschine: Obwohl nur ein kleines Teil für zwölf Euro kaputt war, riet ihr der Verkäufer, eine neue zu kaufen. „Das ist doch verrückt! Trotzdem machen es fast alle so.“\nHeute helfen zwanzig Ehrenamtliche mit. An einem Tisch näht Samuel, ein Schneider aus Eritrea, an einem anderen lötet die Schülerin Paula einen Kopfhörer. Sie ist erst fünfzehn. „Ich wollte lernen, wie die Dinge innen aussehen. In der Schule schreiben wir darüber nur Tests.“\nNicht alles lässt sich retten. Etwa ein Drittel der Geräte landet am Ende doch im Müll. Aber auch das hat einen Sinn, findet Irmgard: „Die Leute verstehen dann, warum. Und beim nächsten Mal kaufen sie etwas, das man aufschrauben kann.“ Die Reparatur kostet nichts, eine Spende ist willkommen. Sie wird gebraucht, damit neues Werkzeug gekauft werden kann.\nUnd Irmgards Waschmaschine? Die läuft immer noch. Sie ist inzwischen siebenundzwanzig Jahre alt, also fast doppelt so alt wie Paula.
r {Every second Saturday of the month the community centre in Freiburg-Haslach smells of coffee and hot metal. That’s when the repair café is on. Anyone who has a broken toaster, trousers with a hole or a silent radio can bring it here to repair it together with volunteers.\n“We don’t repair for people but with them,” stresses Irmgard, who founded the café eight years ago. Back then the retired physics teacher was annoyed about her washing machine: although only a small part costing twelve euros was broken, the salesman advised her to buy a new one. “That’s crazy! But almost everyone does it anyway.”\nToday twenty volunteers help. At one table Samuel, a tailor from Eritrea, is sewing; at another the schoolgirl Paula is soldering a pair of headphones. She is only fifteen. “I wanted to learn what things look like inside. At school we only write tests about it.”\nNot everything can be saved. About a third of the appliances end up in the rubbish after all. But that has a point too, Irmgard thinks: “Then people understand why. And next time they buy something that can be unscrewed.” The repair costs nothing, a donation is welcome. It is needed so that new tools can be bought.\nAnd Irmgard’s washing machine? It’s still running. It’s twenty-seven years old by now, almost twice as old as Paula.|Hver andre lørdag i måneden lukter det kaffe og varmt metall i grendehuset i Freiburg-Haslach. Da er det reparasjonskafé. Den som har en ødelagt brødrister, en bukse med hull eller en stum radio, kan ta det med hit for å reparere det sammen med frivillige.\n«Vi reparerer ikke for folk, men sammen med dem», understreker Irmgard, som startet kafeen for åtte år siden. Den pensjonerte fysikklæreren ergret seg den gangen over vaskemaskinen sin: Selv om bare en liten del til tolv euro var ødelagt, rådet selgeren henne til å kjøpe en ny. «Det er jo helt sprøtt! Likevel gjør nesten alle det.»\nI dag hjelper tjue frivillige til. Ved ett bord syr Samuel, en skredder fra Eritrea, ved et annet lodder skoleeleven Paula et par hodetelefoner. Hun er bare femten. «Jeg ville lære hvordan ting ser ut inni. På skolen skriver vi bare prøver om det.»\nIkke alt lar seg redde. Omtrent en tredjedel av apparatene havner til slutt i søpla likevel. Men det har også en mening, synes Irmgard: «Da forstår folk hvorfor. Og neste gang kjøper de noe som kan skrus opp.» Reparasjonen koster ingenting, men en gave er velkommen. Den trengs for at det kan kjøpes nytt verktøy.\nOg vaskemaskinen til Irmgard? Den går fortsatt. Den er nå tjuesju år gammel, altså nesten dobbelt så gammel som Paula.}
gap[sub]: Ich lerne viel, ___ die Prüfung zu bestehen. = um & um, damit, für :: {Same person → „um … zu“.|Samme person → „um … zu“.}
gap[sub]: Ich erkläre es, ___ du es verstehst. = damit & um, damit, dass :: {Two people → „damit“.|To personer → „damit“.}
gap[sub]: ___ er krank ist, arbeitet er. = Obwohl & Obwohl, Trotzdem, Weil :: {Verb at the end → „obwohl“.|Verb til slutt → „obwohl“.}
gap[sub]: Er ist krank. ___ arbeitet er. = Trotzdem & Obwohl, Trotzdem, Weil :: {Verb directly afterwards → „trotzdem“.|Verbet rett etter → „trotzdem“.}
mc[voc]: {Where does a yoghurt pot go?|Hvor skal et yoghurtbeger?} = in den gelben Sack ; in die Biotonne ; in die blaue Tonne ; in den Glascontainer
mc[voc]: {Where does an old newspaper go?|Hvor skal en gammel avis?} = in die blaue Tonne ; in den gelben Sack ; in die Biotonne ; in den Restmüll
ord[sub]: Obwohl es regnet, gehen wir spazieren = {Although it’s raining, we’re going for a walk.|Selv om det regner, går vi tur.} ; Wir gehen spazieren, obwohl es regnet
de[sub]: {I save money in order to travel.|Jeg sparer penger for å reise.} = Ich spare Geld, um zu reisen. ; Ich spare, um zu reisen.
de[voc]: {You shouldn’t throw that away. (du)|Det bør du ikke kaste.} = Das solltest du nicht wegwerfen. ; Du solltest das nicht wegwerfen.
to[sub]: Es war spät, deshalb sind wir gegangen. = {It was late, so we left.|Det var sent, derfor gikk vi.} ; {It was late, therefore we left.|Det var sent, så vi gikk.} ; {It was late, that's why we left.|Det var sent, det var derfor vi gikk.}
err[sub]: Ich fahre Rad, *für* Geld zu sparen = um :: {Purpose: „um … zu“, never „für“.|Hensikt: „um … zu“, aldri „für“.}
rq: Warum gründete Irmgard das Café? = Man sollte wegen eines kleinen Teils eine neue Maschine kaufen. ; Sie wollte Kaffee verkaufen. ; Die Schule hatte sie darum gebeten. ; Sie suchte eine neue Arbeit.
rq: Was passiert mit manchen Geräten? = Sie können nicht repariert werden. ; Sie werden verkauft. ; Paula nimmt sie mit nach Hause. ; Sie kosten zwölf Euro.
rq: Wofür braucht das Café Spenden? = für neues Werkzeug ; für Irmgards Waschmaschine ; für den Kaffee ; für Paulas Schule
= {You can talk about the environment and link purpose and contrast.|Du kan snakke om miljø og uttrykke hensikt og motsetning.}
`, 'a2-12');
