/** German grammar B1–C1. Format: dsl.ts; further exercises per topic are generated in drills.ts. */
export const GRAMMAR_B = String.raw`
@ g-infinitiv-zu | B1 | {Infinitive with zu|Infinitiv med zu} | {Word order|Ordstilling} | g.word_order | b1-01
! {After many verbs, adjectives and nouns a second verb stands at the end with **zu**. Never after modal verbs.|Etter mange verb, adjektiv og substantiv står et annet verb til slutt med **zu**. Aldri etter modalverb.}
| {with zu|med zu} | {without zu|uten zu} |
| versuchen, vergessen, beginnen, hoffen, vorhaben | können, müssen, wollen, sollen, dürfen, möchten |
| Es ist schön / wichtig / möglich, … | lassen, sehen, hören, gehen |
| Ich habe Lust / Zeit / Angst, … | bleiben: Ich bleibe sitzen. |
~ {Separable verbs: **zu** in the middle: „Ich vergesse immer, das Licht aus**zu**machen.“|Løst sammensatte verb: **zu** i midten: „Ich vergesse immer, das Licht aus**zu**machen.“}
~ {Only possible if both parts have the same subject; otherwise „dass“: „Ich hoffe, **dass du** kommst.“|Bare mulig når begge deler har samme subjekt; ellers „dass“: „Ich hoffe, **dass du** kommst.“}
~ {„brauchen“ only with a negative: „Du brauchst nicht **zu** kommen.“ = you needn’t come.|„brauchen“ bare nektende: „Du brauchst nicht **zu** kommen.“ = du trenger ikke komme.}
% {“to” = „zu“, but it stands directly before the verb at the very end.|«å» = „zu“, men rett foran verbet helt til slutt: «å lese boka» → „das Buch **zu lesen**“.}
> Ich habe keine Lust, heute zu kochen. = {I don’t feel like cooking today.|Jeg har ikke lyst til å lage mat i dag.}
> Vergiss nicht, den Müll mitzunehmen! = {Don’t forget to take the rubbish!|Ikke glem å ta med søpla!}
> Es ist verboten, hier zu parken. = {It is forbidden to park here.|Det er forbudt å parkere her.}
x Ich kann dir zu helfen. → Ich kann dir helfen. : {No „zu“ after modal verbs.|Ikke „zu“ etter modalverb.}
x Ich versuche zu anrufen. → Ich versuche anzurufen. : {„zu“ in the middle.|„zu“ i midten.}
gap: Er hat angefangen, Klavier ___ spielen. = zu :: {After „anfangen“ the second verb takes „zu“: „zu spielen“.|Etter „anfangen“ får det andre verbet „zu“: „zu spielen“.}
gap: Wir hoffen, dich bald ___. (wiedersehen) = wiederzusehen :: {„hoffen“ needs „zu“. „wiedersehen“ is separable, so „zu“ goes in the middle.|„hoffen“ krever „zu“. „wiedersehen“ er løst sammensatt, så „zu“ står i midten.}
gap: Ich lasse mir die Haare ___. (schneiden) = schneiden :: {No „zu“ after „lassen“.|Ikke „zu“ etter „lassen“.}
gap: Es macht Spaß, mit euch ___. (zusammenarbeiten) = zusammenzuarbeiten :: {After „Es macht Spaß, …“ comes „zu“. „zusammenarbeiten“ is separable, so „zu“ goes in the middle.|Etter „Es macht Spaß, …“ kommer „zu“. „zusammenarbeiten“ er løst sammensatt, så „zu“ står i midten.}
ord: Ich habe keine Zeit, ins Kino zu gehen = {I have no time to go to the cinema.|Jeg har ikke tid til å gå på kino.} :: {After „keine Zeit haben“: comma, then the infinitive with „zu“ at the very end.|Etter „keine Zeit haben“: komma, så infinitiven med „zu“ helt til slutt.}
mc: {Where do you need „dass“ instead of „zu“?|Hvor trenger du „dass“ i stedet for „zu“?} = {I hope you feel better. (Ich hoffe, …)|Jeg håper at du blir bedre. (Ich hoffe, …)} ; {I hope to see you. (Ich hoffe, …)|Jeg håper å se deg. (Ich hoffe, …)} ; {I try to sleep. (Ich versuche, …)|Jeg prøver å sove. (Ich versuche, …)} :: {Two different subjects (I hope, you feel better): „zu“ is impossible, you need „dass“.|To ulike subjekter (jeg håper, du blir bedre): „zu“ er umulig, du trenger „dass“.}
mc: {What is correct?|Hva er riktig?} = Du musst pünktlich sein. ; Du musst pünktlich zu sein. ; Du musst zu pünktlich sein gehen. ; Du musst, pünktlich sein zu. :: {„müssen“ is a modal verb: the infinitive „sein“ follows without „zu“, at the end.|„müssen“ er et modalverb: Infinitiven „sein“ følger uten „zu“, til slutt.}
de: {I’ve forgotten to call him.|Jeg har glemt å ringe ham.} = Ich habe vergessen, ihn anzurufen. :: {„vergessen“ takes „zu“. „anrufen“ is separable: „anzurufen“, at the very end after „ihn“.|„vergessen“ krever „zu“. „anrufen“ er løst sammensatt: „anzurufen“, helt til slutt etter „ihn“.}

@ g-verben-praep | B1 | {Verbs with prepositions: warten auf, worauf, darauf|Verb med preposisjoner: warten auf, worauf, darauf} | {Prepositions|Preposisjoner} | g.prepositions | b1-02
! {Verb + preposition + case belong together. Things: **wo(r)-** / **da(r)-**, people: preposition + pronoun.|Verb + preposisjon + kasus hører sammen. Ting: **wo(r)-** / **da(r)-**, personer: preposisjon + pronomen.}
| {+ accusative|+ akkusativ} | {+ dative|+ dativ} |
| warten **auf** – {to wait for|vente på} | teilnehmen **an** – {to take part in|delta i} |
| denken **an** – {to think of|tenke på} | träumen **von** – {to dream of|drømme om} |
| sich freuen **auf** – {to look forward to|glede seg til} | sich treffen **mit** – {to meet with|møte} |
| sich freuen **über** – {to be pleased about|glede seg over} | Angst haben **vor** – {to be afraid of|være redd for} |
| sich interessieren **für** – {to be interested in|interessere seg for} | abhängen **von** – {to depend on|avhenge av} |
| sich kümmern **um** – {to take care of|ta seg av} | gehören **zu** – {to belong to|høre til} |
| sich erinnern **an** – {to remember|huske} | sich entschuldigen **bei** – {to apologise to|unnskylde seg overfor} |
~ {Question: „**Worüber** sprecht ihr?“ (thing) – „**Über wen** sprecht ihr?“ (person). Answer: „**Darüber**.“ – „**Über ihn**.“ An r joins vowels: wo**r**an, da**r**auf.|Spørsmål: „**Worüber** sprecht ihr?“ (ting) – „**Über wen** sprecht ihr?“ (person). Svar: „**Darüber**.“ – „**Über ihn**.“ En r binder vokaler: wo**r**an, da**r**auf.}
~ {„da(r)-“ can point ahead: „Ich freue mich **darauf**, dich zu sehen.“|„da(r)-“ kan peke framover: „Ich freue mich **darauf**, dich zu sehen.“}
% {The prepositions rarely match English: wait **for** = warten **auf**, depend **on** = abhängen **von**.|Noen stemmer med norsk (vente **på** – warten **auf**), andre ikke (delta **i** – teilnehmen **an**).}
> Ich freue mich über das Geschenk. = {I’m pleased about the present.|Jeg er glad for gaven.}
> Woran denkst du gerade? = {What are you thinking of right now?|Hva tenker du på nå?}
> Das hängt vom Wetter ab. = {That depends on the weather.|Det avhenger av været.}
x Ich warte für den Bus. → Ich warte auf den Bus. : {„warten auf“.|„warten auf“.}
x Worauf wartest du? Auf ihm. → Auf ihn. : {„auf“ + accusative here.|„auf“ + akkusativ her.}
gap: Ich träume ___ einem Haus am Meer. = von & von, über, an :: {„träumen von“ + dative: „von einem Haus“.|„träumen von“ + dativ: „von einem Haus“.}
gap: Er hat Angst ___ Spinnen. = vor & vor, für, von :: {The fixed phrase is „Angst haben vor“ + dative.|Det faste uttrykket er „Angst haben vor“ + dativ.}
gap: ___ interessierst du dich? – Für Kunst. = Wofür & Wofür, Für wen, Worauf :: {„sich interessieren für“. Art is a thing, so the question word is „wo-“ + „für“.|„sich interessieren für“. Kunst er en ting, så spørreordet er „wo-“ + „für“.}
gap: ___ kümmerst du dich? – Um meinen Opa. = Um wen & Worum, Um wen, Wofür :: {„sich kümmern um“. Grandpa is a person → preposition + „wen“, not „worum“.|„sich kümmern um“. Bestefar er en person → preposisjon + „wen“, ikke „worum“.}
gap: Denkst du noch oft ___? (an die Schulzeit) = daran & daran, darauf, an ihn :: {„denken an“. School days are a thing → „da“ + r + „an“. „an ihn“ would be a person.|„denken an“. Skoletiden er en ting → „da“ + r + „an“. „an ihn“ ville vært en person.}
gap: Ich freue mich ___ die Ferien nächste Woche. = auf & auf, über, für :: {Future → „auf“, present or past → „über“.|Framtid → „auf“, nåtid eller fortid → „über“.}
pair: teilnehmen=an ; abhängen=von ; warten=auf ; sich kümmern=um ; sich interessieren=für
err: Das hängt *auf* dir ab = von :: {„abhängen von“ + dative: „von dir“.|„abhängen von“ + dativ: „von dir“.}

@ g-passiv | B1 | {The passive: werden + participle|Passiv: werden + partisipp} | {Verbs|Verb} | g.passive | b1-03
! {Present **wird** gemacht · past **wurde** gemacht · perfect **ist** gemacht **worden** · with modal verb **muss** gemacht **werden**.|Presens **wird** gemacht · preteritum **wurde** gemacht · perfektum **ist** gemacht **worden** · med modalverb **muss** gemacht **werden**.}
| {Active|Aktiv} | {Passive|Passiv} |
| Man **baut** das Haus. | Das Haus **wird gebaut**. |
| Man **baute** das Haus. | Das Haus **wurde gebaut**. |
| Man **hat** das Haus **gebaut**. | Das Haus **ist gebaut worden**. |
| Man **muss** das Haus **bauen**. | Das Haus **muss gebaut werden**. |
~ {The accusative object becomes the subject. A dative stays dative: „**Mir** wurde geholfen.“|Akkusativobjektet blir subjekt. Dativ forblir dativ: „**Mir** wurde geholfen.“}
~ {Process or result? „Die Tür **wird** geschlossen.“ (someone is closing it) – „Die Tür **ist** geschlossen.“ (it is shut).|Prosess eller resultat? „Die Tür **wird** geschlossen.“ (noen lukker den) – „Die Tür **ist** geschlossen.“ (den er lukket).}
~ {By whom: **von** (person), by what means: **durch/mit**: „Sie wurde **von** einem Arzt **mit** Medikamenten behandelt.“|Av hvem: **von** (person), ved hjelp av hva: **durch/mit**: „Sie wurde **von** einem Arzt **mit** Medikamenten behandelt.“}
% {English “is being built” = „wird gebaut“, “is built” (finished) = „ist gebaut“.|«blir» = „wird“: huset blir bygd – „das Haus wird gebaut“. Norsk s-passiv (bygges) har ikke noe motstykke.}
> Hier wird Deutsch gesprochen. = {German is spoken here.|Her snakkes det tysk.}
> Der Brief wurde gestern abgeschickt. = {The letter was sent off yesterday.|Brevet ble sendt i går.}
> Das muss sofort repariert werden. = {That has to be repaired immediately.|Det må repareres med en gang.}
x Das Haus ist gerade gebaut. → Das Haus wird gerade gebaut. : {Process → „wird“.|Prosess → „wird“.}
x Das ist gemacht geworden. → Das ist gemacht worden. : {In the passive „worden“ without ge-.|I passiv „worden“ uten ge-.}
gap: Die Pizza ___ gerade gebacken. = wird & wird, werden, hat :: {„gerade“: it is happening right now → present passive. „die Pizza“ is singular → „wird“.|„gerade“: Det skjer akkurat nå → presens passiv. „die Pizza“ er entall → „wird“.}
gap: Die Stadt ___ 1237 gegründet. = wurde & wurde, hatte, worden :: {The year 1237 is in the past → simple past passive: „wurde“ + participle.|Året 1237 er fortid → passiv i preteritum: „wurde“ + partisipp.}
gap: Das Auto ist schon repariert ___. = worden & worden, geworden, werden :: {Perfect passive: „ist“ + participle + „worden“ without ge-. „geworden“ is only for „werden“ meaning to become.|Perfektum passiv: „ist“ + partisipp + „worden“ uten ge-. „geworden“ brukes bare når „werden“ betyr å bli noe.}
gap: Die Rechnung muss bezahlt ___. = werden & werden, worden, wird :: {After the modal verb „muss“: participle + the infinitive „werden“ at the end.|Etter modalverbet „muss“: partisipp + infinitiven „werden“ til slutt.}
gap: Er wurde ___ der Polizei gesucht. = von & von, durch, bei :: {The police are the ones who act → „von“ + dative.|Det er politiet som handler → „von“ + dativ.}
mc: {Passive of „Man öffnet die Tür.“|Passiv av „Man öffnet die Tür.“} = Die Tür wird geöffnet. ; Die Tür hat geöffnet. ; Die Tür ist öffnen. ; Die Tür wurde öffnen. :: {Present passive: the object „die Tür“ becomes the subject, then „wird“ + the participle „geöffnet“.|Presens passiv: Objektet „die Tür“ blir subjekt, så „wird“ + partisippet „geöffnet“.}
ord: Hier darf nicht geraucht werden = {Smoking is not allowed here.|Her er det ikke lov å røyke.} ; Geraucht werden darf hier nicht :: {The modal verb „darf“ is in second position, the participle + „werden“ go to the end.|Modalverbet „darf“ står på andreplass, partisippet + „werden“ står til slutt.}
de: {The window was broken. (kaputt gemacht: zerbrechen)|Vinduet ble knust. (zerbrechen)} = Das Fenster wurde zerbrochen. ; Das Fenster ist zerbrochen worden. :: {Passive in the past: „wurde“ in second position, the participle „zerbrochen“ at the end.|Passiv i fortid: „wurde“ på andreplass, partisippet „zerbrochen“ til slutt.}

@ g-relativ | B1 | {Relative clauses: der, die, das, dem, deren|Relativsetninger: der, die, das, dem, deren} | {Word order|Ordstilling} | g.subordinate | b1-04
! {Gender and number come from the word before, the **case from the role in the relative clause**. Comma, and verb at the end.|Kjønn og tall kommer fra ordet foran, **kasuset fra rollen i relativsetningen**. Komma, og verbet til slutt.}
| | der | die | das | {plural|flertall} |
| {Nominative|Nominativ} | der | die | das | die |
| {Accusative|Akkusativ} | den | die | das | die |
| {Dative|Dativ} | dem | der | dem | **denen** |
| {Genitive|Genitiv} | **dessen** | **deren** | **dessen** | **deren** |
~ {Test: make two sentences. „Der Mann ist nett. Ich helfe **ihm**.“ → „Der Mann, **dem** ich helfe, ist nett.“|Test: Lag to setninger. „Der Mann ist nett. Ich helfe **ihm**.“ → „Der Mann, **dem** ich helfe, ist nett.“}
~ {The preposition comes before the pronoun: „die Frau, **mit der** ich spreche“.|Preposisjonen står foran pronomenet: „die Frau, **mit der** ich spreche“ – ikke til slutt som på norsk.}
~ {After „alles, nichts, etwas, das“ and whole sentences: **was**: „Alles, **was** ich weiß …“ Places: **wo**: „die Stadt, **wo** ich wohne“.|Etter „alles, nichts, etwas, das“ og hele setninger: **was**: „Alles, **was** ich weiß …“ Steder: **wo**: „die Stadt, **wo** ich wohne“.}
% {English can drop “that”: the book I read. German never can: „das Buch, **das** ich lese“.|Norsk har bare «som» og kan sløyfe det. Tysk kan aldri sløyfe pronomenet.}
> Das ist der Film, den alle sehen wollen. = {That’s the film everyone wants to see.|Det er filmen alle vil se.}
> Die Kollegin, mit der ich arbeite, kommt aus Chile. = {The colleague I work with comes from Chile.|Kollegaen jeg jobber med, kommer fra Chile.}
> Der Junge, dessen Rad gestohlen wurde, weint. = {The boy whose bike was stolen is crying.|Gutten som fikk sykkelen sin stjålet, gråter.}
x Das Buch was ich lese … → Das Buch, das ich lese, … : {After a noun: „das“, not „was“.|Etter et substantiv: „das“, ikke „was“.}
x die Frau, ich arbeite mit → die Frau, mit der ich arbeite : {Preposition first.|Preposisjonen først.}
gap: Der Hund, ___ dort bellt, heißt Rex. = der & der, den, dem :: {„der Hund“ is masculine and the dog itself barks: subject → nominative „der“.|„der Hund“ er hankjønn, og hunden selv bjeffer: subjekt → nominativ „der“.}
gap: Der Hund, ___ ich meine, heißt Rex. = den & der, den, dem :: {„ich“ is the subject, the dog is the object of „meinen“: masculine accusative → „den“.|„ich“ er subjektet, hunden er objektet til „meinen“: hankjønn akkusativ → „den“.}
gap: Das Kind, ___ ich helfe, ist fünf. = dem & das, dem, den :: {„helfen“ takes the dative, „das Kind“ is neuter → „dem“.|„helfen“ styrer dativ, „das Kind“ er intetkjønn → „dem“.}
gap: Die Freunde, mit ___ ich reise, kommen aus Köln. = denen & den, denen, die :: {„mit“ + dative, „die Freunde“ is plural → „denen“, not „den“.|„mit“ + dativ, „die Freunde“ er flertall → „denen“, ikke „den“.}
gap: Alles, ___ du sagst, stimmt. = was & was, das, die :: {After „alles“ the relative pronoun is „was“.|Etter „alles“ er relativpronomenet „was“.}
gap: Die Frau, ___ Auto hier steht, ist Ärztin. = deren & deren, dessen, der :: {Whose car? The woman’s: genitive, and „die Frau“ is feminine → „deren“.|Hvem sin bil? Kvinnens: genitiv, og „die Frau“ er hunkjønn → „deren“.}
ord: Das ist die Stadt, in der ich geboren bin = {That’s the town where I was born.|Det er byen der jeg ble født.} :: {„in“ stands before the pronoun „der“ („die Stadt“, dative), and the verb „bin“ goes to the end.|„in“ står foran pronomenet „der“ („die Stadt“, dativ), og verbet „bin“ står til slutt.}
err: Der Mann, mit *den* ich sprach, war nett = dem :: {„mit“ always takes the dative, „der Mann“ is masculine → „mit dem“.|„mit“ styrer alltid dativ, „der Mann“ er hankjønn → „mit dem“.}

@ g-praeteritum | B1 | {Simple past: the written past|Preteritum: den skriftlige fortiden} | {Past|Fortid} | g.past | b1-05
! {Regular: stem + **-te**. Irregular: **new vowel**, no ending with ich/er.|Regelrett: stamme + **-te**. Uregelrett: **ny vokal**, ingen endelse ved ich/er.}
| | sagen | arbeiten | gehen | bringen |
| ich | sag**te** | arbeit**ete** | g**i**ng | br**ach**te |
| du | sag**test** | arbeit**etest** | g**i**ngst | br**ach**test |
| er / sie | sag**te** | arbeit**ete** | g**i**ng | br**ach**te |
| wir | sag**ten** | arbeit**eten** | g**i**ngen | br**ach**ten |
| ihr | sag**tet** | arbeit**etet** | g**i**ngt | br**ach**tet |
| sie / Sie | sag**ten** | arbeit**eten** | g**i**ngen | br**ach**ten |
~ {The most important ones: „kommen – kam, geben – gab, sehen – sah, finden – fand, nehmen – nahm, sprechen – sprach, schreiben – schrieb, bleiben – blieb, fahren – fuhr, laufen – lief, lassen – ließ, werden – wurde“.|De viktigste: „kommen – kam, geben – gab, sehen – sah, finden – fand, nehmen – nahm, sprechen – sprach, schreiben – schrieb, bleiben – blieb, fahren – fuhr, laufen – lief, lassen – ließ, werden – wurde“.}
~ {Mixed verbs change the vowel **and** take -te: „denken – dachte, bringen – brachte, wissen – wusste, kennen – kannte, nennen – nannte“.|Blandede verb skifter vokal **og** får -te: „denken – dachte, bringen – brachte, wissen – wusste, kennen – kannte, nennen – nannte“.}
% {Used in books and news; in conversation people say the perfect (north Germans use the simple past more).|Skriftlig brukes preteritum som på norsk; i samtale sier man perfektum (nordtyskere bruker preteritum oftere).}
> Er öffnete die Tür und sah hinaus. = {He opened the door and looked out.|Han åpnet døra og så ut.}
> Sie schrieb ihm jeden Tag. = {She wrote to him every day.|Hun skrev til ham hver dag.}
> Niemand wusste die Antwort. = {Nobody knew the answer.|Ingen visste svaret.}
x Er gehte → Er ging : {Irregular.|Uregelrett.}
x Ich kamte → Ich kam : {No ending with „ich“.|Ingen endelse ved „ich“.}
gap: Er ___ lange auf sie. (warten) = wartete :: {„warten“ is regular. The stem ends in -t, so an e is added before -te: „wartete“.|„warten“ er regelrett. Stammen slutter på -t, derfor kommer en e foran -te: „wartete“.}
gap: Sie ___ den Bus um acht. (nehmen) = nahm :: {„nehmen“ is irregular: new vowel, and no ending with „sie“ (she): „nahm“.|„nehmen“ er uregelrett: ny vokal, og ingen endelse ved „sie“ (hun): „nahm“.}
gap: Wir ___ im Garten. (spielen) = spielten :: {„spielen“ is regular: stem „spiel“ + -ten for „wir“.|„spielen“ er regelrett: stammen „spiel“ + -ten ved „wir“.}
gap: Ich ___ nichts davon. (wissen) = wusste :: {„wissen“ is a mixed verb: new vowel and -te → „wusste“.|„wissen“ er et blandet verb: ny vokal og -te → „wusste“.}
gap: Er ___ sehr gut Deutsch. (sprechen) = sprach :: {„sprechen“ is irregular: e becomes a, no ending with „er“ → „sprach“.|„sprechen“ er uregelrett: e blir a, ingen endelse ved „er“ → „sprach“.}
pair: geben=gab ; bleiben=blieb ; fahren=fuhr ; denken=dachte ; lassen=ließ
conj: kommen = {to come (simple past)|å komme (preteritum)} : ich=kam ; du=kamst ; er/sie=kam ; wir=kamen ; ihr=kamt :: {„kommen“ is irregular: „kam“ without an ending for „ich“ and „er“, the other persons add the usual endings.|„kommen“ er uregelrett: „kam“ uten endelse ved „ich“ og „er“, de andre personene får de vanlige endelsene.}
err: Gestern *schreibte* sie einen Brief = schrieb :: {„schreiben“ is irregular: „schrieb“ with a new vowel, not stem + -te.|„schreiben“ er uregelrett: „schrieb“ med ny vokal, ikke stamme + -te.}

@ g-plusquam | B1 | {Past perfect and time words: nachdem, bevor|Pluskvamperfektum og tidsord: nachdem, bevor} | {Past|Fortid} | g.past | b1-05
! {What happened **before** something else in the past: **hatte / war** + participle.|Det som skjedde **før** noe annet i fortiden: **hatte / war** + partisipp.}
| {First|Først} | {Then|Så} |
| Nachdem er **gegessen hatte**, | **ging** er spazieren. |
| Der Film **hatte** schon **begonnen**, | als wir **kamen**. |
~ {„nachdem“ always needs the earlier tense: past perfect → simple past; perfect → present: „Nachdem ich gegessen **habe**, **gehe** ich spazieren.“|„nachdem“ krever alltid den tidligere tiden: pluskvamperfektum → preteritum; perfektum → presens: „Nachdem ich gegessen **habe**, **gehe** ich spazieren.“}
~ {„bevor“ (before), „während“ (while), „sobald“ (as soon as), „seitdem“ (since), „bis“ (until) – all with the verb at the end.|„bevor“ (før), „während“ (mens), „sobald“ (så snart), „seitdem“ (siden), „bis“ (til) – alle med verbet til slutt.}
% {“had eaten” = „hatte gegessen“, “had gone” = „war gegangen“.|«hadde spist» = „hatte gegessen“, men «hadde gått» = „**war** gegangen“.}
> Als ich ankam, war sie schon gegangen. = {When I arrived, she had already left.|Da jeg kom, hadde hun allerede gått.}
> Bevor wir essen, waschen wir uns die Hände. = {Before we eat, we wash our hands.|Før vi spiser, vasker vi hendene.}
> Sobald er zu Hause ist, ruft er an. = {As soon as he is home, he’ll call.|Så snart han er hjemme, ringer han.}
x Nachdem er aß, ging er. → Nachdem er gegessen hatte, ging er. : {Earlier action → past perfect.|Tidligere handling → pluskvamperfektum.}
x Bevor ich esse, ich wasche die Hände. → Bevor ich esse, wasche ich die Hände. : {After the clause comes the verb of the main clause.|Etter leddsetningen kommer verbet i hovedsetningen.}
gap: Nachdem sie ___ hatte, fühlte sie sich besser. (schlafen) = geschlafen :: {Past perfect: „hatte“ + participle. „schlafen“ is irregular → „geschlafen“.|Pluskvamperfektum: „hatte“ + partisipp. „schlafen“ er uregelrett → „geschlafen“.}
gap: Der Bus ___ schon abgefahren, als ich kam. = war & war, hatte, ist :: {The bus left before I came → past perfect. „abfahren“ is movement, so „war“, not „hatte“.|Bussen dro før jeg kom → pluskvamperfektum. „abfahren“ er bevegelse, derfor „war“, ikke „hatte“.}
gap: ___ du gehst, mach bitte das Licht aus. = Bevor & Bevor, Nachdem, Während :: {The light has to go off first, then you leave → „bevor“ (before).|Lyset skal slukkes først, så går du → „bevor“ (før).}
gap: ___ ich koche, deckst du den Tisch. (gleichzeitig) = Während & Während, Nachdem, Bevor :: {Cooking and laying the table happen at the same time → „während“ (while).|Matlagingen og borddekkingen skjer samtidig → „während“ (mens).}
gap: Warte hier, ___ ich zurückkomme! = bis & bis, seitdem, während :: {The waiting lasts up to the moment I come back → „bis“ (until).|Ventingen varer fram til jeg kommer tilbake → „bis“ (til).}
mc: {What happened first? „Als er anrief, hatte ich schon geduscht.“|Hva skjedde først? „Als er anrief, hatte ich schon geduscht.“} = {the shower|dusjen} ; {the call|telefonsamtalen} ; {both at once|begge samtidig} :: {„hatte geduscht“ is past perfect: the shower was already over when he called.|„hatte geduscht“ er pluskvamperfektum: Dusjen var allerede over da han ringte.}
ord: Als wir ankamen, hatte der Film schon begonnen = {When we arrived, the film had already started.|Da vi kom, hadde filmen allerede begynt.} ; Der Film hatte schon begonnen, als wir ankamen :: {In the „als“ clause the verb „ankamen“ is last. In the main clause „hatte“ is second and „begonnen“ last.|I „als“-setningen står verbet „ankamen“ sist. I helsetningen står „hatte“ på andreplass og „begonnen“ sist.}
err: Nachdem er gekommen *hatte*, aßen wir = war :: {„kommen“ is a verb of movement: past perfect with „war“, not „hatte“.|„kommen“ er et bevegelsesverb: pluskvamperfektum med „war“, ikke „hatte“.}

@ g-genitiv | B1 | {Genitive: whose? and wegen, trotz, während|Genitiv: hvem sin? og wegen, trotz, während} | {Cases|Kasus} | g.case | b1-06
! {der/das → **des** + noun with **-(e)s**; die and plural → **der**. After **wegen, trotz, während, (an)statt, innerhalb, außerhalb**.|der/das → **des** + substantiv med **-(e)s**; die og flertall → **der**. Etter **wegen, trotz, während, (an)statt, innerhalb, außerhalb**.}
| | der | die | das | {plural|flertall} |
| {Genitive|Genitiv} | des Mannes | der Frau | des Kindes | der Kinder |
| | eines Mannes | einer Frau | eines Kindes | – (von Kindern) |
| | meines Vaters | meiner Mutter | meines Kindes | meiner Eltern |
~ {-es with short words and after s, ß, x, z: „des Tages, des Hauses“; -s with longer ones: „des Computers“.|-es ved korte ord og etter s, ß, x, z: „des Tages, des Hauses“; -s ved lengre: „des Computers“.}
~ {Names: just -s without an apostrophe: „Annas Auto“, „Deutschlands Norden“.|Navn: bare -s uten apostrof: „Annas Auto“, „Deutschlands Norden“ – akkurat som på norsk.}
~ {Spoken: „von“ + dative: „das Auto von meinem Vater“; „wegen dem Wetter“ is heard everywhere but not written.|Muntlig: „von“ + dativ: „das Auto von meinem Vater“; „wegen dem Wetter“ høres overalt, men skrives ikke.}
% {“the end of the film” = „das Ende des Films“ – no word for “of”.|«slutten på filmen» = „das Ende des Films“ – uten preposisjon.}
> Das ist die Meinung meiner Chefin. = {That is my boss’s opinion.|Det er meningen til sjefen min.}
> Während des Essens klingelte das Telefon. = {During the meal the phone rang.|Under maten ringte telefonen.}
> Die Hauptstadt der Schweiz ist Bern. = {The capital of Switzerland is Bern.|Hovedstaden i Sveits er Bern.}
x das Auto des Mann → das Auto des Mannes : {The noun needs -es.|Substantivet trenger -es.}
x Anna’s Auto → Annas Auto : {No apostrophe.|Ingen apostrof.}
gap: Am Ende ___ Straße links. (die) = der & die, der, des :: {The end of what? → genitive. „die Straße“ is feminine → „der“.|Slutten på hva? → genitiv. „die Straße“ er hunkjønn → „der“.}
gap: Der Titel ___ Buches ist lang. (das) = des & das, dem, des :: {Genitive of „das Buch“: „des“, and the noun takes -es → „des Buches“.|Genitiv av „das Buch“: „des“, og substantivet får -es → „des Buches“.}
gap: ___ des Regens gingen wir spazieren. (obwohl es regnete) = Trotz & Trotz, Wegen, Während :: {Rain, but we went anyway → in spite of.|Regn, men vi gikk likevel → til tross for.}
gap: ___ des Regens blieben wir zu Hause. (weil es regnete) = Wegen & Trotz, Wegen, Statt :: {The rain is the reason we stayed at home → „wegen“ + genitive.|Regnet er grunnen til at vi ble hjemme → „wegen“ + genitiv.}
gap: Das ist das Zimmer meiner ___. (Schwester) = Schwester :: {„meiner“ already shows the genitive. Feminine nouns get no ending → „Schwester“.|„meiner“ viser allerede genitiv. Hunkjønnsord får ingen endelse → „Schwester“.}
gap: Er kam innerhalb ___ Woche. (eine) = einer & eine, einer, eines :: {„innerhalb“ + genitive, „die Woche“ is feminine → „einer“.|„innerhalb“ + genitiv, „die Woche“ er hunkjønn → „einer“.}
mc: {“Peter’s sister”|«søsteren til Peter»} = Peters Schwester ; Peter’s Schwester ; die Peters Schwester ; Peter Schwester :: {Names just add -s, without an apostrophe and without an article.|Navn får bare -s, uten apostrof og uten artikkel.}
err: Trotz *dem* Wetters kamen alle = des :: {In writing „trotz“ takes the genitive, „das Wetter“ is neuter → „des Wetters“.|I skrift styrer „trotz“ genitiv, „das Wetter“ er intetkjønn → „des Wetters“.}

@ g-n-dekl | B1 | {Nouns with -n: der Junge, den Jungen|Substantiv med -n: der Junge, den Jungen} | {Nouns|Substantiv} | g.case | b1-06
! {Some masculine nouns (people, animals) take **-(e)n** in every form except the nominative singular.|Noen hankjønnsord (personer, dyr) får **-(e)n** i alle former unntatt nominativ entall.}
| | | |
| {Nominative|Nominativ} | der Junge | der Student | der Herr |
| {Accusative|Akkusativ} | den Junge**n** | den Student**en** | den Herr**n** |
| {Dative|Dativ} | dem Junge**n** | dem Student**en** | dem Herr**n** |
| {Genitive|Genitiv} | des Junge**n** | des Student**en** | des Herr**n** |
~ {Which ones? Masculine with -e („der Kollege, der Kunde, der Name, der Löwe“), -ent, -ant, -ist, -at, -oge („der Präsident, der Polizist, der Biologe“) and „Herr, Mensch, Nachbar, Bauer, Held“.|Hvilke? Hankjønn på -e („der Kollege, der Kunde, der Name, der Löwe“), -ent, -ant, -ist, -at, -oge („der Präsident, der Polizist, der Biologe“) og „Herr, Mensch, Nachbar, Bauer, Held“.}
~ {„der Name“ also has -s in the genitive: „des Namens“. One neuter word does it too: „das Herz – dem Herzen“.|„der Name“ har også -s i genitiv: „des Namens“. Ett intetkjønnsord gjør det samme: „das Herz – dem Herzen“.}
% {Nothing like it in English – remember it from the envelope: „An **Herrn** Müller“ (but you say „Guten Tag, Herr Müller“).|Finnes ikke på norsk – husk det fra konvolutten: „An **Herrn** Müller“.}
> Kennst du den neuen Kollegen? = {Do you know the new colleague?|Kjenner du den nye kollegaen?}
> Ich habe mit einem Polizisten gesprochen. = {I spoke to a policeman.|Jeg snakket med en politimann.}
> Jeder Mensch braucht Freunde. = {Every human being needs friends.|Alle mennesker trenger venner.}
x Ich sehe den Junge. → Ich sehe den Jungen. : {Accusative → -n.|Akkusativ → -n.}
x Ich spreche mit dem Kunde. → Ich spreche mit dem Kunden. : {Dative → -n as well.|Dativ → også -n.}
gap: Fragen Sie bitte Herrn Weber oder seinen ___. (Kollege) = Kollegen :: {„fragen“ takes the accusative, and „der Kollege“ ends in -e → -n: „seinen Kollegen“.|„fragen“ styrer akkusativ, og „der Kollege“ slutter på -e → -n: „seinen Kollegen“.}
gap: Der ___ heißt Tim. (Junge) = Junge :: {Nominative – no extra ending.|Nominativ – ingen ekstra endelse.}
gap: Wir helfen dem ___. (Kunde) = Kunden :: {„helfen“ + dative. „der Kunde“ ends in -e and takes -n → „dem Kunden“.|„helfen“ + dativ. „der Kunde“ slutter på -e og får -n → „dem Kunden“.}
gap: Das ist das Büro des ___. (Präsident) = Präsidenten :: {Genitive after „des“. „der Präsident“ ends in -ent and takes -en, not -s.|Genitiv etter „des“. „der Präsident“ slutter på -ent og får -en, ikke -s.}
gap: Ich kenne keinen netteren ___. (Mensch) = Menschen :: {„kennen“ + accusative („keinen“). „der Mensch“ takes -en → „Menschen“.|„kennen“ + akkusativ („keinen“). „der Mensch“ får -en → „Menschen“.}
mc: {Which noun belongs to this group?|Hvilket substantiv hører til denne gruppa?} = der Student ; der Lehrer ; der Freund ; der Arzt :: {Masculine nouns in -ent belong to the group: „den Studenten“. The other three get no -n in the singular.|Hankjønnsord på -ent hører til gruppa: „den Studenten“. De tre andre får ikke -n i entall.}
err: Ich habe dem *Nachbar* geholfen = Nachbarn :: {„helfen“ + dative, and „der Nachbar“ takes -n in every form but the nominative → „dem Nachbarn“.|„helfen“ + dativ, og „der Nachbar“ får -n i alle former unntatt nominativ → „dem Nachbarn“.}

@ g-konj2 | B1 | {Wishes and politeness: würde, wäre, hätte, könnte|Ønsker og høflighet: würde, wäre, hätte, könnte} | {Subjunctive|Konjunktiv} | g.subjunctive | b1-07
! {Unreal or polite: **würde** + infinitive; but **wäre, hätte, könnte, müsste, dürfte, sollte** directly.|Uvirkelig eller høflig: **würde** + infinitiv; men **wäre, hätte, könnte, müsste, dürfte, sollte** direkte.}
| | sein | haben | können | {others|andre} |
| ich | wäre | hätte | könnte | würde gehen |
| du | wär(e)st | hättest | könntest | würdest gehen |
| er / sie | wäre | hätte | könnte | würde gehen |
| wir | wären | hätten | könnten | würden gehen |
| ihr | wär(e)t | hättet | könntet | würdet gehen |
| sie / Sie | wären | hätten | könnten | würden gehen |
~ {Condition: „Wenn ich Zeit **hätte**, **würde** ich kommen.“ You can drop „wenn“ – then the verb comes first: „**Hätte** ich Zeit, …“|Betingelse: „Wenn ich Zeit **hätte**, **würde** ich kommen.“ Du kan sløyfe „wenn“ – da kommer verbet først: „**Hätte** ich Zeit, …“}
~ {Wish: „Wenn ich **doch nur** mehr Geld **hätte**!“ Advice: „An deiner Stelle **würde** ich …“ – „Du **solltest** …“|Ønske: „Wenn ich **doch nur** mehr Geld **hätte**!“ Råd: „An deiner Stelle **würde** ich …“ – „Du **solltest** …“}
~ {As if: „Er tut, **als ob** er schlafen **würde**.“|Som om: „Er tut, **als ob** er schlafen **würde**.“}
% {“If I had time, I would come.” – the same idea. But no „würde“ in the wenn-part with haben and sein.|«Hvis jeg hadde tid, ville jeg komme.» Norsk bruker preteritum – tysk har egne former med omlyd.}
> Ich hätte gern einen Tee. = {I’d like a tea.|Jeg vil gjerne ha te.}
> Wenn ich du wäre, würde ich gehen. = {If I were you, I would go.|Hvis jeg var deg, ville jeg gå.}
> Würden Sie bitte das Fenster schließen? = {Would you please close the window?|Kunne du lukke vinduet, er du snill?}
x Wenn ich würde Zeit haben … → Wenn ich Zeit hätte … : {haben/sein directly.|haben/sein direkte.}
x Wenn ich reich bin, würde ich reisen. → Wenn ich reich wäre, würde ich reisen. : {Unreal → both parts in the subjunctive.|Uvirkelig → begge delene i konjunktiv.}
gap: Wenn das Wetter besser ___, gingen wir raus. (sein) = wäre :: {Unreal condition: „sein“ has its own form „wäre“, without „würde“.|Uvirkelig betingelse: „sein“ har sin egen form „wäre“, uten „würde“.}
gap: ___ Sie mir bitte helfen? (können, höflich) = Könnten :: {Polite request with „Sie“: „können“ → „könnten“, with umlaut.|Høflig forespørsel med „Sie“: „können“ → „könnten“, med omlyd.}
gap: Ich ___ an deiner Stelle warten. = würde & würde, wäre, hätte :: {Advice with „an deiner Stelle“: „würde“ + the infinitive „warten“ at the end.|Råd med „an deiner Stelle“: „würde“ + infinitiven „warten“ til slutt.}
gap: Wenn wir mehr Platz ___, hätten wir einen Hund. (haben) = hätten :: {Unreal „wenn“ clause with „haben“: „hätten“ for „wir“, without „würde“.|Uvirkelig „wenn“-setning med „haben“: „hätten“ ved „wir“, uten „würde“.}
gap: Du ___ mehr schlafen. (Rat: sollen) = solltest :: {Advice: „sollen“ → „sollte“ without umlaut, and with „du“ the ending -st.|Råd: „sollen“ → „sollte“ uten omlyd, og ved „du“ endelsen -st.}
mc: {Most polite order:|Høfligste bestilling:} = Ich hätte gern ein Wasser. ; Ich will ein Wasser. ; Gib mir Wasser. ; Ich habe ein Wasser. :: {„hätte gern“ is the subjunctive and sounds polite. „will“ and „Gib mir“ sound like demands.|„hätte gern“ er konjunktiv og høres høflig ut. „will“ og „Gib mir“ høres ut som krav.}
ord: Wenn ich mehr Zeit hätte, würde ich malen = {If I had more time, I would paint.|Hvis jeg hadde mer tid, ville jeg male.} ; Ich würde malen, wenn ich mehr Zeit hätte :: {In the „wenn“ clause „hätte“ is last. In the main clause „würde“ is second and „malen“ last.|I „wenn“-setningen står „hätte“ sist. I helsetningen står „würde“ på andreplass og „malen“ sist.}
err: Wenn ich reich *war*, würde ich reisen = wäre :: {Being rich is unreal here → subjunctive „wäre“, not the simple past „war“.|Å være rik er uvirkelig her → konjunktiv „wäre“, ikke preteritum „war“.}

@ g-futur | B1 | {Future and assumptions with werden|Framtid og antakelser med werden} | {Verbs|Verb} | g.modal | b1-07
! {**werden** + infinitive at the end – for promises, forecasts and assumptions. For simple plans the present is enough.|**werden** + infinitiv til slutt – for løfter, prognoser og antakelser. Til vanlige planer holder presens.}
| {Use|Bruk} | {Example|Eksempel} |
| {plan (present!)|plan (presens!)} | Morgen fahre ich nach Ulm. |
| {promise, forecast|løfte, prognose} | Ich **werde** dir immer **helfen**. Es **wird regnen**. |
| {assumption about now|antakelse om nå} | Er **wird** (wohl) im Stau **stehen**. |
| {finished in the future|ferdig i framtiden} | Bis Montag **werde** ich das **gelesen haben**. |
~ {„wohl“, „wahrscheinlich“ and „sicher“ show that it’s a guess: „Sie wird wohl krank sein.“|„wohl“, „wahrscheinlich“ og „sicher“ viser at det er en gjetning: „Sie wird wohl krank sein.“}
% {“I’m going to …” is usually just the present: „Ich koche heute Abend.“ And „ich will“ is not future!|«Jeg skal …» er som oftest presens: „Ich koche heute Abend.“ Aldri „ich soll“ eller „ich will“ om framtid!}
> Das wird nicht einfach sein. = {That won’t be easy.|Det blir ikke lett.}
> Sie wird wohl schon schlafen. = {She’s probably asleep already.|Hun sover nok allerede.}
> Nächstes Jahr werden wir umziehen. = {Next year we’re going to move.|Neste år kommer vi til å flytte.}
x Ich will morgen arbeiten. (Zukunft) → Ich arbeite morgen. : {„will“ = want to.|„will“ = har lyst til.}
x Morgen ich werde arbeiten. → Morgen werde ich arbeiten. : {„werden“ is the verb in second position.|„werden“ er verbet på andreplass.}
gap: Es ___ morgen schneien. = wird & wird, will, ist :: {A forecast: „es wird“ + the infinitive „schneien“. „will“ would mean wants to.|En prognose: „es wird“ + infinitiven „schneien“. „will“ ville bety har lyst til.}
gap: Ich ___ dich nie vergessen. = werde & werde, wird, bin :: {A promise: „werden“ + infinitive. With „ich“ the form is „werde“.|Et løfte: „werden“ + infinitiv. Ved „ich“ heter formen „werde“.}
gap: Wo ist Tom? – Er ___ wohl noch im Büro sein. = wird & wird, hat, war :: {„wohl“ marks a guess about now → „wird“ + the infinitive „sein“.|„wohl“ markerer en gjetning om nå → „wird“ + infinitiven „sein“.}
gap: Bis Freitag werden wir alles geschafft ___. = haben & haben, sein, werden :: {Finished by Friday: „werden“ + participle + „haben“. „schaffen“ forms its perfect with „haben“.|Ferdig innen fredag: „werden“ + partisipp + „haben“. „schaffen“ danner perfektum med „haben“.}
mc: „Das wird wohl stimmen.“ {means|betyr} = {That is probably right.|Det stemmer nok.} ; {That will be changed.|Det blir endret.} ; {That was right.|Det stemte.} ; {That must be agreed.|Det må avtales.} :: {„wird“ + „wohl“ + infinitive is a guess about now, not a passive and not the past.|„wird“ + „wohl“ + infinitiv er en gjetning om nå, ikke passiv og ikke fortid.}
ord: Wir werden das Problem bald lösen = {We will solve the problem soon.|Vi kommer til å løse problemet snart.} ; Das Problem werden wir bald lösen ; Bald werden wir das Problem lösen :: {„werden“ is in second position, the infinitive „lösen“ goes to the very end.|„werden“ står på andreplass, infinitiven „lösen“ står helt til slutt.}
de: {It will rain.|Det kommer til å regne.} = Es wird regnen. :: {A forecast: „es wird“ + the infinitive „regnen“ at the end.|En prognose: „es wird“ + infinitiven „regnen“ til slutt.}

@ g-umzu | B1 | {Purpose: um … zu, damit|Hensikt: um … zu, damit} | {Word order|Ordstilling} | g.subordinate | b1-08
! {Same person: **um … zu** + infinitive. Different persons: **damit** + verb at the end.|Samme person: **um … zu** + infinitiv. Ulike personer: **damit** + verb til slutt.}
| {Who wants? Who acts?|Hvem vil? Hvem gjør?} | {Example|Eksempel} |
| {same|samme} | Ich spare, **um** ein Auto **zu kaufen**. |
| {different|ulike} | Ich spare, **damit** meine Tochter studieren **kann**. |
| {before a noun: zum, für|foran substantiv: zum, für} | Ich brauche das Messer **zum** Schneiden. |
~ {Two relatives: „**ohne** … zu“ (without doing) and „**(an)statt** … zu“ (instead of doing): „Er ging, **ohne** sich **zu** verabschieden.“|To slektninger: „**ohne** … zu“ (uten å) og „**(an)statt** … zu“ (i stedet for å): „Er ging, **ohne** sich **zu** verabschieden.“}
% {“to” for a purpose = „um … zu“: I came **to** help = „Ich kam, **um zu** helfen.“|«for å» = „um … zu“, «for at / slik at» = „damit“.}
> Ich bin hier, um dir zu helfen. = {I’m here to help you.|Jeg er her for å hjelpe deg.}
> Sprich leiser, damit das Baby nicht aufwacht. = {Speak more quietly so that the baby doesn’t wake up.|Snakk lavere så babyen ikke våkner.}
> Sie fuhr los, ohne zu bezahlen. = {She drove off without paying.|Hun kjørte av sted uten å betale.}
x Ich lerne für besser sprechen. → Ich lerne, um besser zu sprechen. : {Purpose with „um … zu“.|Hensikt med „um … zu“.}
x Ich spare, damit ein Auto zu kaufen. → Ich spare, um ein Auto zu kaufen. : {With „zu“ it is „um“; „damit“ needs its own subject.|Med „zu“ heter det „um“; „damit“ trenger eget subjekt.}
gap: Er rennt, ___ den Bus zu bekommen. = um & um, damit, für :: {He runs and he wants to catch the bus: same person, and „zu bekommen“ follows → „um“.|Han løper, og han vil rekke bussen: samme person, og „zu bekommen“ følger → „um“.}
gap: Ich rufe dich an, ___ du nicht wartest. = damit & um, damit, dass :: {I call, you wait: two different persons and a conjugated verb „wartest“ → „damit“.|Jeg ringer, du venter: to ulike personer og et bøyd verb „wartest“ → „damit“.}
gap: Er ging vorbei, ___ mich zu grüßen. (nicht gegrüßt) = ohne & ohne, um, damit :: {He did not greet me → „ohne … zu“ (without doing).|Han hilste ikke på meg → „ohne … zu“ (uten å).}
gap: ___ zu helfen, sah er fern. = Statt / Anstatt & Statt, Um, Damit :: {He watched TV instead of helping → „statt … zu“ or „anstatt … zu“.|Han så på TV i stedet for å hjelpe → „statt … zu“ eller „anstatt … zu“.}
gap: Ich gehe früh ins Bett, um morgen fit ___ sein. = zu :: {„um“ opens the purpose, and „zu“ stands directly before the infinitive „sein“.|„um“ innleder hensikten, og „zu“ står rett foran infinitiven „sein“.}
ord: Sie lernt Deutsch, um in Wien zu studieren = {She’s learning German to study in Vienna.|Hun lærer tysk for å studere i Wien.} ; Um in Wien zu studieren, lernt sie Deutsch :: {Same person learns and studies → „um … zu“: „um“ after the comma, „zu studieren“ at the very end.|Samme person lærer og studerer → „um … zu“: „um“ etter kommaet, „zu studieren“ helt til slutt.}
mc: {Which one needs „damit“?|Hvilken trenger „damit“?} = Ich koche, ___ ihr satt werdet. ; Ich koche, ___ satt zu werden. ; Ich koche, ___ Geld zu sparen. ; Ich koche, ___ mich zu entspannen. :: {Here a new subject („ihr“) follows with a conjugated verb → „damit“. The others have „zu“ → „um“.|Her følger et nytt subjekt („ihr“) med bøyd verb → „damit“. De andre har „zu“ → „um“.}
err: Er arbeitet viel, *für* ein Haus zu kaufen = um :: {Purpose with an infinitive is „um … zu“. „für“ cannot open an infinitive clause.|Hensikt med infinitiv heter „um … zu“. „für“ kan ikke innlede en infinitivsetning.}

@ g-konnektoren | B1 | {deshalb, trotzdem, obwohl, sonst|deshalb, trotzdem, obwohl, sonst} | {Word order|Ordstilling} | g.subordinate | b1-08
! {Three types: position 0 (**und, aber, denn**) · position 1 + verb (**deshalb, trotzdem, sonst, dann**) · verb at the end (**weil, obwohl, wenn**).|Tre typer: posisjon 0 (**und, aber, denn**) · posisjon 1 + verb (**deshalb, trotzdem, sonst, dann**) · verb til slutt (**weil, obwohl, wenn**).}
| {Meaning|Betydning} | {Type 0|Type 0} | {Type 1 (verb follows)|Type 1 (verbet følger)} | {verb at the end|verb til slutt} |
| {reason|grunn} | denn | – | weil, da |
| {consequence|følge} | – | deshalb, deswegen, darum, also | sodass |
| {contrast|motsetning} | aber | trotzdem, dennoch | obwohl |
| {condition|betingelse} | oder | sonst | wenn, falls |
~ {The same facts, two views: „Es regnet, **deshalb** bleibe ich hier.“ – „Ich bleibe hier, **weil** es regnet.“|Samme fakta, to synsvinkler: „Es regnet, **deshalb** bleibe ich hier.“ – „Ich bleibe hier, **weil** es regnet.“}
~ {„sondern“ only after a negative: „Er kommt nicht heute, **sondern** morgen.“|„sondern“ bare etter nekting: „Er kommt nicht heute, **sondern** morgen.“}
% {The trap is the verb position, not the meaning. After „deshalb/trotzdem“ the verb comes at once.|Etter „deshalb/trotzdem“ er det som på norsk: «derfor **blir jeg**», «likevel **går jeg**».}
> Ich war müde, trotzdem bin ich mitgegangen. = {I was tired, but I went along anyway.|Jeg var trøtt, likevel ble jeg med.}
> Beeil dich, sonst verpassen wir den Zug! = {Hurry up, otherwise we’ll miss the train!|Skynd deg, ellers mister vi toget!}
> Er ist nicht dumm, sondern faul. = {He isn’t stupid but lazy.|Han er ikke dum, men lat.}
x Es regnet, deshalb ich bleibe hier. → Es regnet, deshalb bleibe ich hier. : {Verb directly after „deshalb“.|Verbet rett etter „deshalb“.}
x Er ist nicht dumm, aber faul. → …, sondern faul. : {Correction after „nicht“ → „sondern“.|Korreksjon etter „nicht“ → „sondern“.}
gap: Ich habe Fieber, ___ gehe ich zum Arzt. = deshalb & deshalb, weil, obwohl :: {Fever is the reason, the doctor the consequence, and the verb „gehe“ follows at once → „deshalb“.|Feber er grunnen, legen er følgen, og verbet „gehe“ følger med en gang → „deshalb“.}
gap: Nimm einen Schirm, ___ wirst du nass. = sonst & sonst, deshalb, denn :: {Without the umbrella you get wet: otherwise → „sonst“, with the verb „wirst“ right after it.|Uten paraply blir du våt: ellers → „sonst“, med verbet „wirst“ rett etter.}
gap: Das ist nicht rot, ___ orange. = sondern & denn, sondern, oder :: {A correction after „nicht“ (not red but orange) → „sondern“.|En korreksjon etter „nicht“ (ikke rød, men oransje) → „sondern“.}
gap: Er hat viel gelernt, ___ ist er durchgefallen. = trotzdem & trotzdem, obwohl, deshalb :: {Contrast, and the verb „ist“ follows at once → „trotzdem“. „obwohl“ would send the verb to the end.|Motsetning, og verbet „ist“ følger med en gang → „trotzdem“. „obwohl“ ville sendt verbet til slutt.}
gap: ___ er viel gelernt hat, ist er durchgefallen. = Obwohl & Trotzdem, Obwohl, Deshalb :: {Contrast, and the verb „hat“ is at the end of the clause → „obwohl“.|Motsetning, og verbet „hat“ står til slutt i leddsetningen → „obwohl“.}
ord: Es war kalt, deshalb blieben wir zu Hause = {It was cold, so we stayed at home.|Det var kaldt, derfor ble vi hjemme.} ; Es war kalt, wir blieben deshalb zu Hause :: {The verb „blieben“ must be second in its clause: directly after „deshalb“, or after „wir“ with „deshalb“ behind it.|Verbet „blieben“ må stå på andreplass i sin setning: rett etter „deshalb“, eller etter „wir“ med „deshalb“ bak.}
mc: {What is correct?|Hva er riktig?} = Sie ist krank, trotzdem arbeitet sie. ; Sie ist krank, trotzdem sie arbeitet. ; Sie ist krank, trotzdem sie arbeiten. ; Sie ist krank, obwohl arbeitet sie. :: {„trotzdem“ takes position 1, the verb „arbeitet“ follows at once, then „sie“.|„trotzdem“ tar plass 1, verbet „arbeitet“ følger med en gang, deretter „sie“.}
mc: {What is correct?|Hva er riktig?} = Er kam zu spät, denn der Bus hatte Verspätung. ; Er kam zu spät, denn der Bus Verspätung hatte. ; Er kam zu spät, weil der Bus hatte Verspätung. ; Er kam zu spät, weil hatte der Bus Verspätung. :: {„denn“ is in position 0: normal word order after it („der Bus hatte“). „weil“ sends the verb to the end.|„denn“ står i posisjon 0: vanlig ordstilling etterpå („der Bus hatte“). „weil“ sender verbet til slutt.}

@ g-adj-ohne | B1 | {Adjective endings without an article|Adjektivendelser uten artikkel} | {Adjectives|Adjektiv} | g.adjectives | b1-03
! {Without an article the adjective carries the signal itself: it ends like **der, die, das**: frisch**er** Fisch, kalt**e** Milch, gut**es** Brot.|Uten artikkel bærer adjektivet signalet selv: Det slutter som **der, die, das**: frisch**er** Fisch, kalt**e** Milch, gut**es** Brot.}
| | der | die | das | {plural|flertall} |
| {Nominative|Nominativ} | frisch**er** Fisch | kalt**e** Milch | gut**es** Brot | alt**e** Häuser |
| {Accusative|Akkusativ} | frisch**en** Fisch | kalt**e** Milch | gut**es** Brot | alt**e** Häuser |
| {Dative|Dativ} | frisch**em** Fisch | kalt**er** Milch | gut**em** Brot | alt**en** Häusern |
~ {The same after numbers and „viele, einige, wenige, mehrere“: „zwei klein**e** Kinder“, „viele nett**e** Leute“.|Samme etter tall og „viele, einige, wenige, mehrere“: „zwei klein**e** Kinder“, „viele nett**e** Leute“.}
~ {Everyday examples: „Gut**en** Morgen!“ (accusative: I wish you a …), „Lieb**er** Paul, lieb**e** Anna“, „Mit freundlich**en** Grüßen“.|Hverdagseksempler: „Gut**en** Morgen!“ (akkusativ: Jeg ønsker deg en …), „Lieb**er** Paul, lieb**e** Anna“, „Mit freundlich**en** Grüßen“.}
% {You already know many of these from greetings and menus.|Du kan mange av dem allerede fra hilsener og menyer.}
> Ich trinke gern kalten Kaffee. = {I like drinking cold coffee.|Jeg liker kald kaffe.}
> Sie hat zwei ältere Brüder. = {She has two older brothers.|Hun har to eldre brødre.}
> Bei schlechtem Wetter bleiben wir hier. = {In bad weather we stay here.|I dårlig vær blir vi her.}
x mit frisches Brot → mit frischem Brot : {Dative → -em.|Dativ → -em.}
x Ich trinke gern kalte Kaffee. → Ich trinke gern kalten Kaffee. : {der Kaffee, accusative → -en.|der Kaffee, akkusativ → -en.}
gap: Ich esse gern ___ Brot. (frisch) = frisches :: {„das Brot“ is neuter, accusative without an article → -es like „das“.|„das Brot“ er intetkjønn, akkusativ uten artikkel → -es som „das“.}
gap: ___ Tee schmeckt mir besser. (grün) = Grüner :: {„der Tee“ is masculine and the subject: nominative → -er like „der“.|„der Tee“ er hankjønn og subjekt: nominativ → -er som „der“.}
gap: Bei ___ Regen fällt das Fest aus. (stark) = starkem :: {„bei“ + dative, „der Regen“ is masculine → -em like „dem“.|„bei“ + dativ, „der Regen“ er hankjønn → -em som „dem“.}
gap: Hier wohnen viele ___ Leute. (jung) = junge :: {After „viele“ in the nominative plural the adjective ends in -e like „die“.|Etter „viele“ i nominativ flertall slutter adjektivet på -e som „die“.}
gap: ___ Anna, danke für deinen Brief! (lieb) = Liebe :: {Anna is a woman: feminine nominative → „Liebe“. For a man it would be „Lieber“.|Anna er en kvinne: hunkjønn nominativ → „Liebe“. Til en mann heter det „Lieber“.}
gap: Ich mag ___ Wein. (rot) = roten :: {„der Wein“ is masculine, „mögen“ takes the accusative → -en like „den“.|„der Wein“ er hankjønn, „mögen“ styrer akkusativ → -en som „den“.}
mc: {On a menu:|På en meny:} = frischer Fisch mit warmem Brot ; frische Fisch mit warmes Brot ; frischer Fisch mit warmen Brot ; frischen Fisch mit warmer Brot :: {„der Fisch“ in the nominative → -er. „mit“ + dative and „das Brot“ → -em.|„der Fisch“ i nominativ → -er. „mit“ + dativ og „das Brot“ → -em.}
err: Er trinkt nur *kalter* Wasser = kaltes :: {„das Wasser“ is neuter, accusative without an article → -es: „kaltes“.|„das Wasser“ er intetkjønn, akkusativ uten artikkel → -es: „kaltes“.}

@ g-zweiteilig | B2 | {Two-part connectors|Todelte konnektorer} | {Word order|Ordstilling} | g.subordinate | b2-01
! {**sowohl … als auch · nicht nur … sondern auch · weder … noch · entweder … oder · zwar … aber · je … desto**.|**sowohl … als auch · nicht nur … sondern auch · weder … noch · entweder … oder · zwar … aber · je … desto**.}
| {Meaning|Betydning} | {Example|Eksempel} |
| {both … and|både … og} | Sie ist **sowohl** klug **als auch** nett. |
| {not only … but also|ikke bare … men også} | Er kocht **nicht nur**, **sondern** putzt **auch**. |
| {neither … nor|verken … eller} | Ich mag **weder** Tee **noch** Kaffee. |
| {either … or|enten … eller} | **Entweder** du kommst **oder** ich gehe. |
| {admittedly … but|riktignok … men} | Es ist **zwar** klein, **aber** schön. |
| {the … the|jo … desto} | **Je** älter, **desto** besser. |
~ {„weder … noch“ is already negative – no extra „nicht“.|„weder … noch“ er allerede nektende – ikke noe ekstra „nicht“.}
~ {„noch“ + verb directly: „Er hat weder angerufen, **noch hat** er geschrieben.“|„noch“ + verb direkte: „Er hat weder angerufen, **noch hat** er geschrieben.“}
% {Same logic as in English.|Samme logikk som på norsk.}
> Wir brauchen sowohl Zeit als auch Geld. = {We need both time and money.|Vi trenger både tid og penger.}
> Entweder heute oder nie! = {Either today or never!|Enten i dag eller aldri!}
> Je mehr ich lerne, desto mehr Fragen habe ich. = {The more I learn, the more questions I have.|Jo mer jeg lærer, desto flere spørsmål har jeg.}
x Ich habe nicht weder Zeit noch Geld. → Ich habe weder Zeit noch Geld. : {No double negative.|Ingen dobbel nekting.}
x Je mehr ich lerne, desto ich verstehe mehr. → Je mehr ich lerne, desto mehr verstehe ich. : {„desto“ + comparative, then the verb.|„desto“ + komparativ, så verbet.}
gap: Er isst ___ Fleisch noch Fisch. = weder & weder, entweder, sowohl :: {„noch“ later in the sentence needs „weder“ as its partner: neither meat nor fish.|„noch“ senere i setningen krever „weder“ som partner: verken kjøtt eller fisk.}
gap: Sie ist nicht nur Ärztin, ___ auch Musikerin. = sondern & sondern, aber, oder :: {After „nicht nur“ the second part begins with „sondern“, followed by „auch“.|Etter „nicht nur“ begynner den andre delen med „sondern“, fulgt av „auch“.}
gap: ___ du entschuldigst dich, oder ich gehe. = Entweder & Entweder, Weder, Sowohl :: {Two alternatives joined by „oder“ → the first part starts with „Entweder“.|To alternativer bundet sammen med „oder“ → den første delen begynner med „Entweder“.}
gap: ___ schneller du fährst, desto gefährlicher wird es. = Je & Je, Desto, So :: {The comparative „schneller“ in the first part and „desto“ in the second → the pair starts with „Je“.|Komparativen „schneller“ i første del og „desto“ i andre → paret begynner med „Je“.}
gap: Das Hotel war ___ teuer, aber sehr schön. = zwar & zwar, sowohl, weder :: {„aber“ follows, and the high price is conceded first → „zwar … aber“.|„aber“ følger, og den høye prisen innrømmes først → „zwar … aber“.}
ord: Er spricht sowohl Deutsch als auch Türkisch = {He speaks both German and Turkish.|Han snakker både tysk og tyrkisk.} ; Er spricht sowohl Türkisch als auch Deutsch :: {„sowohl“ stands before the first language, „als auch“ before the second; the verb „spricht“ stays in second position.|„sowohl“ står foran det første språket, „als auch“ foran det andre; verbet „spricht“ blir på andreplass.}
mc: {“neither here nor there”|«verken her eller der»} = weder hier noch dort ; weder hier oder dort ; nicht hier und dort ; entweder hier noch dort :: {“neither … nor” is „weder … noch“; the partner of „weder“ is „noch“, not „oder“.|«verken … eller» heter „weder … noch“; partneren til „weder“ er „noch“, ikke „oder“.}
err: Sie ist sowohl müde *und* auch hungrig = als :: {„sowohl“ is completed by „als auch“, not by „und auch“.|„sowohl“ fullføres med „als auch“, ikke med „und auch“.}

@ g-konj2-verg | B2 | {Unreal past: hätte gemacht, wäre gegangen|Uvirkelig fortid: hätte gemacht, wäre gegangen} | {Subjunctive|Konjunktiv} | g.subjunctive | b2-02
! {**hätte / wäre** + participle – only one form for the whole past. With modal verbs: **hätte … machen sollen**.|**hätte / wäre** + partisipp – bare én form for hele fortiden. Med modalverb: **hätte … machen sollen**.}
| {Real|Virkelig} | {Unreal|Uvirkelig} |
| Ich habe es nicht gewusst. | Wenn ich es **gewusst hätte**, … |
| Ich bin nicht gekommen. | … **wäre** ich **gekommen**. |
| Ich habe nicht gefragt. | Ich **hätte fragen sollen**. |
~ {„haben“ or „sein“ as in the perfect: „gehen“ → „wäre gegangen“.|„haben“ eller „sein“ som i perfektum: „gehen“ → „wäre gegangen“.}
~ {„beinahe/fast“ + Konjunktiv II: „Ich **wäre** fast **gefallen**.“ (but didn’t).|„beinahe/fast“ + konjunktiv II: „Ich **wäre** fast **gefallen**.“ (men gjorde det ikke).}
~ {In a subordinate clause with two infinitives the „hätte“ comes before them: „…, weil ich **hätte** fragen sollen.“|I leddsetning med to infinitiver kommer „hätte“ foran dem: „…, weil ich **hätte** fragen sollen.“}
% {“If I had known, I would have come” – German uses the same form in both halves.|«Hvis jeg hadde visst det, ville jeg ha kommet» – tysk bruker samme form i begge deler, uten „würde“.}
> Ohne dich hätte ich das nie geschafft. = {Without you I would never have managed it.|Uten deg ville jeg aldri ha klart det.}
> Wir hätten den früheren Zug nehmen sollen. = {We should have taken the earlier train.|Vi skulle ha tatt det tidligere toget.}
> Beinahe wäre ich zu spät gekommen. = {I was almost late.|Jeg kom nesten for sent.}
x Wenn ich hätte gewusst … → Wenn ich gewusst hätte … : {Verb at the end.|Verbet til slutt.}
x Ich hätte sollen fragen. → Ich hätte fragen sollen. : {Modal verb last.|Modalverbet sist.}
gap: Wenn du angerufen ___, wäre ich gekommen. = hättest & hättest, wärst, hast :: {„anrufen“ forms its perfect with „haben“ → unreal past „angerufen hättest“ (du).|„anrufen“ danner perfektum med „haben“ → uvirkelig fortid „angerufen hättest“ (du).}
gap: Sie ___ fast eingeschlafen. = wäre & wäre, hätte, würde :: {„einschlafen“ is a change of state and takes „sein“ → „wäre … eingeschlafen“; „fast“ shows it did not happen.|„einschlafen“ er en tilstandsendring og tar „sein“ → „wäre … eingeschlafen“; „fast“ viser at det ikke skjedde.}
gap: An deiner Stelle ___ ich das nicht gesagt. = hätte & hätte, wäre, würde :: {„sagen“ takes „haben“ → „hätte … gesagt“; „An deiner Stelle“ makes it unreal.|„sagen“ tar „haben“ → „hätte … gesagt“; „An deiner Stelle“ gjør det uvirkelig.}
gap: Er hätte besser aufpassen ___. (müssen) = müssen :: {With a modal verb the unreal past is „hätte“ + infinitive + modal in the infinitive: „hätte aufpassen müssen“, not „gemusst“.|Med modalverb er uvirkelig fortid „hätte“ + infinitiv + modalverbet i infinitiv: „hätte aufpassen müssen“, ikke „gemusst“.}
mc: {“You could have told me!”|«Du kunne ha sagt det til meg!»} = Das hättest du mir sagen können! ; Das könntest du mir gesagt! ; Das hast du mir sagen gekonnt! ; Das wärst du mir sagen können! :: {“could have told” = „hättest“ in second position and the two infinitives „sagen können“ at the end.|«kunne ha sagt» = „hättest“ på andreplass og de to infinitivene „sagen können“ til slutt.}
ord: Ich hätte dich anrufen sollen = {I should have called you.|Jeg skulle ha ringt deg.} ; Dich hätte ich anrufen sollen :: {„hätte“ is the finite verb in second position; the infinitive „anrufen“ and then the modal „sollen“ go to the end.|„hätte“ er det bøyde verbet på andreplass; infinitiven „anrufen“ og deretter modalverbet „sollen“ står til slutt.}
err: Wenn wir früher losgefahren *hätten*, wären wir pünktlich gewesen = wären :: {„losfahren“ is a verb of movement and takes „sein“ → „losgefahren wären“ (wir).|„losfahren“ er et bevegelsesverb og tar „sein“ → „losgefahren wären“ (wir).}
de: {I would have helped you.|Jeg ville ha hjulpet deg.} = Ich hätte dir geholfen. ; Ich hätte Ihnen geholfen. ; Ich hätte euch geholfen. :: {“would have helped” = „hätte“ + participle „geholfen“; „helfen“ takes the dative → „dir“ („Ihnen“, „euch“).|«ville ha hjulpet» = „hätte“ + partisippet „geholfen“; „helfen“ styrer dativ → „dir“ („Ihnen“, „euch“).}

@ g-passiv-ersatz | B2 | {Alternatives to the passive: sich lassen, -bar, sein + zu, man|Alternativer til passiv: sich lassen, -bar, sein + zu, man} | {Verbs|Verb} | g.passive | b2-03
! {„kann gemacht werden“ = **lässt sich machen** = **ist machbar** = **ist zu machen** = **man kann** es machen.|„kann gemacht werden“ = **lässt sich machen** = **ist machbar** = **ist zu machen** = **man kann** es machen.}
| {Form|Form} | {Example|Eksempel} | {Meaning|Betydning} |
| sich lassen + {infinitive|infinitiv} | Das Fenster lässt sich öffnen. | {can|kan} |
| sein + zu + {infinitive|infinitiv} | Das ist leicht zu erklären. | {can|kan} |
| sein + zu + {infinitive|infinitiv} | Der Antrag ist bis Mai abzugeben. | {must|må} |
| -bar / -lich | Das ist essbar / verständlich. | {can|kan} |
| man | Man kann das nicht ändern. | {can|kan} |
~ {un- makes the opposite: „unlesbar, unvorstellbar, unvermeidlich“.|un- gir det motsatte: „unlesbar, unvorstellbar, unvermeidlich“.}
~ {„sich lassen“ has another meaning with a person: „Ich **lasse** mir die Haare **schneiden**.“ = I have my hair cut.|„lassen“ med en person betyr å få noe gjort: „Ich **lasse** mir die Haare **schneiden**.“ = jeg klipper meg (hos frisøren).}
% {-bar is like English -able: „trinkbar“ = drinkable.|„lässt sich“ = «lar seg»: „Das lässt sich machen“ = det lar seg gjøre. -bar = -bar/-lig.}
> Das lässt sich nicht vermeiden. = {That can’t be avoided.|Det lar seg ikke unngå.}
> Das Wasser ist trinkbar. = {The water is drinkable.|Vannet er drikkelig.}
> Der Text ist schwer zu verstehen. = {The text is hard to understand.|Teksten er vanskelig å forstå.}
x Das lässt öffnen sich. → Das lässt sich öffnen. : {„sich“ right after the verb.|„sich“ rett etter verbet.}
x Die Rechnung ist bis Freitag bezahlen. → Die Rechnung ist bis Freitag zu bezahlen. : {„sein“ + „zu“ + infinitive – the „zu“ is needed.|„sein“ + „zu“ + infinitiv – „zu“ må være med.}
gap: Der Fehler ___ sich schnell finden. = lässt & lässt, kann, ist :: {„sich“ + the infinitive „finden“ need „lassen“: „lässt sich finden“ = can be found.|„sich“ + infinitiven „finden“ krever „lassen“: „lässt sich finden“ = kan finnes.}
gap: Seine Schrift ist nicht ___. (lesen) = lesbar / leserlich :: {Verb stem „les-“ + „-bar“ = can be read; „nicht lesbar“ = cannot be read. For handwriting people also say „leserlich“.|Verbstammen „les-“ + „-bar“ = kan leses; „nicht lesbar“ = kan ikke leses. Om håndskrift sier man også „leserlich“.}
gap: Das ist kaum zu ___. (glauben) = glauben :: {„sein“ + „zu“ + infinitive: after „zu“ the verb stays in the infinitive; „kaum zu glauben“ = can hardly be believed.|„sein“ + „zu“ + infinitiv: etter „zu“ står verbet i infinitiv; „kaum zu glauben“ = nesten ikke til å tro.}
gap: Ich ___ mir morgen beim Friseur die Haare schneiden. = lasse & lasse, mache, habe :: {„lassen“ + infinitive with a person: someone else does it for me – the hairdresser cuts → „Ich lasse mir … schneiden“.|„lassen“ + infinitiv med en person: en annen gjør det for meg – frisøren klipper → „Ich lasse mir … schneiden“.}
mc: „Die Tür ist immer zu schließen.“ {means|betyr} = {The door must always be closed.|Døra må alltid lukkes.} ; {The door is always closed.|Døra er alltid lukket.} ; {The door can’t be closed.|Døra kan ikke lukkes.} ; {The door closes by itself.|Døra lukker seg selv.} :: {„sein“ + „zu“ + infinitive in a rule („immer“) means “must”: the door has to be closed.|„sein“ + „zu“ + infinitiv i en regel („immer“) betyr «må»: Døra skal lukkes.}
mc: „Das kann gemacht werden.“ = Das lässt sich machen. ; Das ist gemacht worden. ; Das muss man machen. ; Das macht sich selbst. :: {„kann gemacht werden“ expresses possibility → „lässt sich machen“; „ist gemacht worden“ is past, „muss“ is necessity.|„kann gemacht werden“ uttrykker mulighet → „lässt sich machen“; „ist gemacht worden“ er fortid, „muss“ er nødvendighet.}
ord: Das lässt sich leicht erklären = {That can easily be explained.|Det lar seg lett forklare.} ; Leicht lässt sich das erklären ; Leicht erklären lässt sich das :: {„sich“ comes right after the finite verb „lässt“; with „Das“ in first position the infinitive „erklären“ goes to the end.|„sich“ kommer rett etter det bøyde verbet „lässt“; med „Das“ på førsteplass står infinitiven „erklären“ til slutt.}
err: Das Problem ist leicht *lösen* = lösbar :: {A bare infinitive cannot follow „ist“ here: „lös-“ + „-bar“ = can be solved (or „zu lösen“).|Ren infinitiv kan ikke stå etter „ist“ her: „lös-“ + „-bar“ = kan løses (eller „zu lösen“).}

@ g-nomen-verb | B2 | {Fixed noun–verb pairs|Faste substantiv–verb-par} | {Style|Stil} | g.style | b2-04
! {Formal German uses fixed pairs in which the verb has lost its meaning: **eine Entscheidung treffen, in Frage kommen, zur Verfügung stehen**.|Formell tysk bruker faste par der verbet har mistet betydningen: **eine Entscheidung treffen, in Frage kommen, zur Verfügung stehen**.}
| {Phrase|Uttrykk} | {Simple verb|Enkelt verb} |
| eine Entscheidung treffen | entscheiden |
| eine Frage stellen | fragen |
| einen Antrag stellen | beantragen |
| Kritik üben an | kritisieren |
| Rücksicht nehmen auf | {be considerate|ta hensyn til} |
| zur Verfügung stehen | {be available|være tilgjengelig} |
| in Frage kommen | {be possible|være aktuelt} |
| Bescheid geben / wissen | {let someone know / know|gi beskjed / vite} |
| eine Rolle spielen | {matter|spille en rolle} |
| Abschied nehmen von | sich verabschieden |
~ {They sound official and allow nuances: „eine **schnelle** Entscheidung treffen“.|De høres offisielle ut og gir rom for nyanser: „eine **schnelle** Entscheidung treffen“.}
% {Like English “take a decision, make a request” – but rarely the same verb!|Som norsk «ta en avgjørelse, stille et spørsmål» – men ofte et annet verb: ta = „treffen“.}
> Das spielt keine Rolle. = {That doesn’t matter.|Det spiller ingen rolle.}
> Bitte nehmen Sie Rücksicht auf die Nachbarn. = {Please be considerate of the neighbours.|Ta hensyn til naboene.}
> Geben Sie mir bitte bis Freitag Bescheid. = {Please let me know by Friday.|Gi meg beskjed innen fredag.}
x eine Entscheidung machen → eine Entscheidung treffen : {Fixed verb.|Fast verb.}
x eine Frage machen → eine Frage stellen : {Questions are „gestellt“.|Spørsmål blir „gestellt“.}
gap: Das Geld ___ keine Rolle. = spielt & spielt, macht, hat :: {Fixed pair „eine Rolle spielen“ = to matter; with „keine“: it does not matter.|Fast par „eine Rolle spielen“ = å spille en rolle; med „keine“: det spiller ingen rolle.}
gap: Wir müssen Rücksicht auf die Kinder ___. = nehmen & nehmen, geben, machen :: {Fixed pair „Rücksicht nehmen auf“ + accusative = to be considerate of; after „müssen“ the infinitive stands at the end.|Fast par „Rücksicht nehmen auf“ + akkusativ = å ta hensyn til; etter „müssen“ står infinitiven til slutt.}
gap: Ich stehe Ihnen gern zur ___. = Verfügung & Verfügung, Frage, Hilfe :: {Fixed pair „jemandem zur Verfügung stehen“ = to be available to someone.|Fast par „jemandem zur Verfügung stehen“ = å stå til disposisjon for noen.}
gap: Können Sie mir bis morgen Bescheid ___? = geben & geben, machen, stellen :: {Fixed pair „jemandem Bescheid geben“ = to let someone know; „mir“ is the dative.|Fast par „jemandem Bescheid geben“ = å gi noen beskjed; „mir“ er dativ.}
gap: Er hat scharfe Kritik am Plan ___. = geübt & geübt, gemacht, gestellt :: {Fixed pair „Kritik üben an“ + dative = to criticise; perfect with „hat“ → participle „geübt“.|Fast par „Kritik üben an“ + dativ = å kritisere; perfektum med „hat“ → partisippet „geübt“.}
pair: entscheiden=eine Entscheidung treffen ; fragen=eine Frage stellen ; kritisieren=Kritik üben ; beantragen=einen Antrag stellen ; sich verabschieden=Abschied nehmen
mc: „Das kommt nicht in Frage!“ {means|betyr} = {That’s out of the question!|Det er uaktuelt!} ; {That’s not a question!|Det er ikke et spørsmål!} ; {Nobody asked!|Ingen spurte!} ; {That’s unclear!|Det er uklart!} :: {„in Frage kommen“ = to be possible; with „nicht“ it is ruled out completely.|„in Frage kommen“ = å være aktuelt; med „nicht“ er det helt utelukket.}
err: Sie haben einen Antrag *gemacht* = gestellt :: {An application is „gestellt“: fixed pair „einen Antrag stellen“, not „machen“.|En søknad blir „gestellt“: fast par „einen Antrag stellen“, ikke „machen“.}

@ g-konj1 | B2 | {Reported speech: er sagte, er sei …|Indirekte tale: er sagte, er sei …} | {Subjunctive|Konjunktiv} | g.subjunctive | b2-05
! {Konjunktiv I: stem + **-e** – mostly „er/sie“: **er komme, sie habe, es sei, man könne**. If it looks like the normal present, use Konjunktiv II.|Konjunktiv I: stamme + **-e** – mest „er/sie“: **er komme, sie habe, es sei, man könne**. Ser den ut som vanlig presens, bruker du konjunktiv II.}
| {Direct|Direkte} | {Reported|Gjengitt} |
| „Ich **bin** krank.“ | Er sagt, er **sei** krank. |
| „Ich **habe** keine Zeit.“ | Sie sagt, sie **habe** keine Zeit. |
| „Ich **war** dort.“ | Er sagt, er **sei** dort **gewesen**. |
| „Wir **kommen**.“ | Sie sagen, sie **kämen** / **würden kommen**. |
| „**Komm**!“ | Sie sagt, er **solle** kommen. |
~ {Three pasts become one: „war / bin gewesen / war gewesen“ → „sei gewesen“.|Tre fortider blir til én: „war / bin gewesen / war gewesen“ → „sei gewesen“.}
~ {In conversation people say: „Er sagt, dass er krank **ist**.“ The Konjunktiv I belongs to news and formal texts – it means “I am only reporting”.|I samtale sier man: „Er sagt, dass er krank **ist**.“ Konjunktiv I hører til nyheter og formelle tekster – den betyr «jeg bare gjengir».}
% {English shifts the tense (“he said he **was** ill”); German changes the mood, not the time.|Norsk flytter tiden («han sa at han **var** syk»); tysk endrer modus, ikke tid.}
> Der Zeuge sagte, er habe nichts gesehen. = {The witness said he had seen nothing.|Vitnet sa at han ikke hadde sett noe.}
> Sie erklärte, das sei nicht möglich. = {She explained that this was not possible.|Hun forklarte at det ikke var mulig.}
> Man hört, er wolle kündigen. = {One hears that he wants to resign.|Man hører at han vil si opp.}
x Er sagt, er war krank gewesen sei. → Er sagt, er sei krank gewesen. : {Only one finite verb: „sei“.|Bare ett bøyd verb: „sei“.}
x Er sagte, er seie krank. → Er sagte, er sei krank. : {„sein“ → „sei“, without -e.|„sein“ → „sei“, uten -e.}
gap: Er sagt, er ___ kein Geld. (haben) = habe :: {Reported speech after „Er sagt“: Konjunktiv I of „haben“ for „er“ = stem „hab-“ + „-e“.|Indirekte tale etter „Er sagt“: konjunktiv I av „haben“ for „er“ = stammen „hab-“ + „-e“.}
gap: Sie meint, das ___ kein Problem. (sein) = sei :: {Reported opinion after „Sie meint“: Konjunktiv I of „sein“ is „sei“ – without „-e“.|Gjengitt mening etter „Sie meint“: konjunktiv I av „sein“ er „sei“ – uten „-e“.}
gap: Der Minister erklärte, man ___ nichts tun. (können) = könne :: {The minister’s words are reported: Konjunktiv I of „können“ for „man“ = „könn-“ + „-e“, with the umlaut of the infinitive.|Ministerens ord gjengis: konjunktiv I av „können“ for „man“ = „könn-“ + „-e“, med omlyd som i infinitiven.}
gap: Er behauptete, er ___ nie dort gewesen. = sei & sei, habe, hat :: {Reported past of „sein“: „gewesen“ has „sein“ as its auxiliary → Konjunktiv I „sei … gewesen“.|Gjengitt fortid av „sein“: „gewesen“ har „sein“ som hjelpeverb → konjunktiv I „sei … gewesen“.}
gap: Die Nachbarn sagen, sie ___ nichts gehört. (haben: „sie haben“ wäre gleich) = hätten :: {Konjunktiv I „sie haben“ looks like the normal present, so Konjunktiv II steps in: „hätten“.|Konjunktiv I „sie haben“ ser ut som vanlig presens, derfor brukes konjunktiv II: „hätten“.}
mc: {Reported: „Ich komme morgen.“ (Er sagt, …)|Gjengitt: „Ich komme morgen.“ (Er sagt, …)} = er komme morgen ; er kommt morgen gewesen ; er kam morgen ; er käme gestern :: {„ich komme“ becomes „er komme“: Konjunktiv I, stem + „-e“; the time („morgen“) does not change.|„ich komme“ blir til „er komme“: konjunktiv I, stamme + „-e“; tiden („morgen“) endres ikke.}
mc: {What does „er sei unschuldig“ tell you about the journalist?|Hva sier „er sei unschuldig“ om journalisten?} = {The journalist is only reporting.|Journalisten gjengir bare.} ; {The journalist is convinced.|Journalisten er overbevist.} ; {The journalist is lying.|Journalisten lyver.} :: {Konjunktiv I („sei“) marks the words as someone else’s statement; the journalist takes no position.|Konjunktiv I („sei“) markerer at dette er en annens utsagn; journalisten tar ikke stilling.}
err: Sie sagte, sie *habt* keine Zeit = habe :: {„habt“ belongs to „ihr“; reported speech for „sie“ (she) needs Konjunktiv I: „habe“.|„habt“ hører til „ihr“; indirekte tale for „sie“ (hun) krever konjunktiv I: „habe“.}

@ g-partizip-adj | B2 | {Participles as adjectives: kochend, gekocht|Partisipper som adjektiv: kochend, gekocht} | {Adjectives|Adjektiv} | g.adjectives | b2-06
! {Participle I (infinitive + **-d**) = active, at the same time. Participle II = finished or passive. Both take adjective endings.|Partisipp I (infinitiv + **-d**) = aktivt, samtidig. Partisipp II = ferdig eller passivt. Begge får adjektivendelser.}
| {Participle I|Partisipp I} | {Participle II|Partisipp II} |
| das kochen**de** Wasser – {the boiling water|det kokende vannet} | das **gekochte** Ei – {the boiled egg|det kokte egget} |
| die steigen**den** Preise | die **gestiegenen** Preise |
| ein weinen**des** Kind | ein **verlorenes** Kind |
~ {Unpack it as a relative clause: „das lachende Kind“ = „das Kind, das lacht“; „der geschriebene Brief“ = „der Brief, der geschrieben wurde“.|Pakk det ut som relativsetning: „das lachende Kind“ = „das Kind, das lacht“; „der geschriebene Brief“ = „der Brief, der geschrieben wurde“.}
~ {Many have become nouns: „der/die Reisende, Studierende, Angestellte, Verletzte“ – with adjective endings: „ein Reisender“.|Mange er blitt substantiv: „der/die Reisende, Studierende, Angestellte, Verletzte“ – med adjektivendelser: „ein Reisender“.}
% {-ing = -d: “the sleeping child” = „das schlafen**de** Kind“.|-ende = -end: «det sovende barnet» = „das schlafen**de** Kind“. Nesten likt!}
> Bitte keine brennenden Kerzen! = {No burning candles, please!|Ingen brennende lys, takk!}
> Wir suchen das verlorene Handy. = {We’re looking for the lost phone.|Vi leter etter den tapte mobilen.}
> Die folgende Seite ist leer. = {The following page is empty.|Den følgende siden er tom.}
x das schlafen Kind → das schlafende Kind : {-d + ending.|-d + endelse.}
x das gelesen Buch → das gelesene Buch : {Before a noun the participle takes an ending like an adjective.|Foran et substantiv får partisippet endelse som et adjektiv.}
gap: Das ___ Baby hat Hunger. (weinen) = weinende :: {The baby is crying right now → participle I „weinend“; „das Baby“ is neuter, nominative after „das“ → „-e“.|Babyen gråter akkurat nå → partisipp I „weinend“; „das Baby“ er intetkjønn, nominativ etter „das“ → „-e“.}
gap: Die ___ Tür ging nicht auf. (schließen, fertig) = geschlossene :: {The door has been closed (finished) → participle II „geschlossen“; „die Tür“, nominative after „die“ → „-e“.|Døra er blitt lukket (ferdig) → partisipp II „geschlossen“; „die Tür“, nominativ etter „die“ → „-e“.}
gap: Er rettete das Kind aus dem ___ Haus. (brennen) = brennenden :: {The house is burning at that moment → participle I „brennend“; „aus“ + dative, after „dem“ → „-en“.|Huset brenner i det øyeblikket → partisipp I „brennend“; „aus“ + dativ, etter „dem“ → „-en“.}
gap: Ich esse gern ___ Eier. (kochen, fertig) = gekochte :: {The eggs are already boiled → participle II „gekocht“; accusative plural without an article → „-e“.|Eggene er allerede kokt → partisipp II „gekocht“; akkusativ flertall uten artikkel → „-e“.}
mc: „die singenden Kinder“ = die Kinder, die singen ; die Kinder, die gesungen wurden ; die Kinder, die gesungen haben ; die Lieder der Kinder :: {Participle I „singend“ is active and simultaneous: the children themselves are singing.|Partisipp I „singend“ er aktivt og samtidig: barna synger selv.}
mc: {A person who is travelling:|En person som reiser:} = ein Reisender ; ein Reisende ; ein Gereister ; ein Reiser :: {„reisend“ (participle I) used as a noun keeps the adjective ending: after „ein“, masculine nominative → „-er“.|„reisend“ (partisipp I) brukt som substantiv beholder adjektivendelsen: etter „ein“, hankjønn nominativ → „-er“.}
err: Die *verlieren* Schlüssel sind wieder da = verlorenen :: {The keys were lost (finished) → participle II „verloren“; nominative plural after „Die“ → „-en“.|Nøklene ble mistet (ferdig) → partisipp II „verloren“; nominativ flertall etter „Die“ → „-en“.}
de: {the following question|det følgende spørsmålet} = die folgende Frage ; Die folgende Frage :: {„folgen“ + „-d“ = „folgend“; „die Frage“ is feminine, nominative after „die“ → „-e“.|„folgen“ + „-d“ = „folgend“; „die Frage“ er hunkjønn, nominativ etter „die“ → „-e“.}

@ g-modal-subjektiv | B2 | {How sure? muss, dürfte, könnte, soll, will|Hvor sikkert? muss, dürfte, könnte, soll, will} | {Verbs|Verb} | g.modal | b2-07
! {**muss** 95 % · **dürfte** 75 % · **könnte/kann** 50 % · **kann nicht** 0 % · **soll** = people say · **will** = he claims.|**muss** 95 % · **dürfte** 75 % · **könnte/kann** 50 % · **kann nicht** 0 % · **soll** = folk sier · **will** = han påstår.}
| {Present|Nåtid} | {Past: … haben/sein at the end|Fortid: … haben/sein til slutt} |
| Er **muss** krank sein. | Er **muss** krank **gewesen sein**. |
| Sie **dürfte** zu Hause sein. | Sie **dürfte** das **vergessen haben**. |
| Er **soll** reich sein. | Er **soll** viel Geld **verloren haben**. |
| Er **will** ein Prinz sein. | Er **will** nichts **gehört haben**. |
~ {The same verb, two readings: „Er muss arbeiten.“ (has to) – „Er muss gearbeitet haben.“ (must have).|Samme verb, to lesemåter: „Er muss arbeiten.“ (må) – „Er muss gearbeitet haben.“ (må ha).}
% {“must have been” = „muss gewesen sein“. For rumours English uses “is said to”.|«må ha vært» = „muss gewesen sein“. «Han skal være rik» = „Er soll reich sein“ – helt likt!}
> Das muss ein Irrtum sein. = {That must be a mistake.|Det må være en feil.}
> Er soll früher Sänger gewesen sein. = {He is said to have been a singer.|Han skal ha vært sanger før.}
> Sie könnte recht haben. = {She could be right.|Hun kan ha rett.}
x Er muss krank war. → Er muss krank gewesen sein. : {Past with „gewesen sein“ at the end.|Fortid med „gewesen sein“ til slutt.}
x Er will krank sein, sagen die Leute. → Er soll krank sein, sagen die Leute. : {Rumour → „soll“; „will“ is his own claim.|Rykte → „soll“; „will“ er hans egen påstand.}
gap: Das Licht brennt, er ___ zu Hause sein. (95 %) = muss & muss, soll, will :: {The light is clear evidence, so the speaker is almost sure (95 %) → „muss“.|Lyset er et tydelig tegn, så den som snakker, er nesten sikker (95 %) → „muss“.}
gap: Der neue Film ___ sehr gut sein, schreibt die Zeitung. = soll & soll, muss, will :: {The newspaper says so, not the speaker: passing on what others say → „soll“.|Avisen sier det, ikke den som snakker: man gjengir det andre sier → „soll“.}
gap: Er ___ das Geld gefunden haben. Wer’s glaubt! = will & will, darf, muss :: {It is his own claim about himself, and the speaker doubts it („Wer’s glaubt!“) → „will“.|Det er hans egen påstand om seg selv, og den som snakker, tviler („Wer’s glaubt!“) → „will“.}
gap: Es ist acht, sie ___ jetzt angekommen sein. (75 %) = dürfte & dürfte, will, darf :: {A well-founded assumption at about 75 % → „dürfte“; the past is formed with „angekommen sein“ at the end.|En velbegrunnet antakelse på omtrent 75 % → „dürfte“; fortiden dannes med „angekommen sein“ til slutt.}
gap: Das ___ nicht wahr sein! Unmöglich! = kann & kann, will, soll :: {„Unmöglich!“ means 0 %: the speaker rules it out → „kann nicht“.|„Unmöglich!“ betyr 0 %: den som snakker, utelukker det → „kann nicht“.}
mc: „Sie muss das gewusst haben.“ {means|betyr} = {I’m almost sure she knew it.|Jeg er nesten sikker på at hun visste det.} ; {She was obliged to know it.|Hun var forpliktet til å vite det.} ; {She claims she knew it.|Hun påstår at hun visste det.} ; {She didn’t know it.|Hun visste det ikke.} :: {„muss“ + participle + „haben“ is a conclusion about the past (95 % sure), not an obligation.|„muss“ + partisipp + „haben“ er en slutning om fortiden (95 % sikker), ikke en plikt.}
ord: Er soll viel Geld verloren haben = {He is said to have lost a lot of money.|Han skal ha tapt mye penger.} ; Viel Geld soll er verloren haben :: {„soll“ (rumour) is in second position; the past infinitive „verloren haben“ goes to the end, with „haben“ last.|„soll“ (rykte) står på andreplass; perfektum infinitiv „verloren haben“ står til slutt, med „haben“ sist.}
err: Er *soll* nichts gesehen haben, behauptet er = will :: {„behauptet er“ shows it is his own claim about himself → „will“; „soll“ would be what other people say.|„behauptet er“ viser at det er hans egen påstand om seg selv → „will“; „soll“ ville vært det andre sier.}

@ g-partikeln | C1 | {Modal particles: doch, ja, mal, denn, halt|Modalpartikler: doch, ja, mal, denn, halt} | {Style|Stil} | g.style | c1-01
! {Little unstressed words after the verb that show your attitude. They can be left out – but then the sentence sounds cold.|Små ord uten trykk etter verbet som viser holdningen din. De kan sløyfes – men da høres setningen kald ut.}
| {Particle|Partikkel} | {Effect|Virkning} | {Example|Eksempel} |
| doch | {friendly push, reminder|vennlig oppfordring, påminnelse} | Setz dich doch! |
| ja | {surprise; we both know|overraskelse; det vet vi begge} | Das ist ja schön! |
| mal | {casual, makes requests small|uformelt, gjør ønsket lite} | Komm mal her! |
| denn | {interest in questions|interesse i spørsmål} | Wie heißt du denn? |
| eigentlich | {by the way; actually|forresten; egentlig} | Wo wohnst du eigentlich? |
| halt / eben | {can’t be changed|kan ikke endres} | Das ist halt so. |
| schon | {reassuring|beroligende} | Das wird schon! |
| wohl | {assumption|antakelse} | Er ist wohl krank. |
| bloß / nur | {strong warning or wish|sterk advarsel eller ønske} | Fall bloß nicht hin! |
~ {Combinations sound very native: „Komm **doch mal** vorbei!“ – „Das ist **ja wohl** ein Witz!“|Kombinasjoner høres svært ekte ut: „Komm **doch mal** vorbei!“ – „Das ist **ja wohl** ein Witz!“}
% {English does this with tone of voice or “after all, you know, just”.|Norsk har det samme: «jo, da, vel, nok, bare». „Das ist ja schön!“ ≈ «Det er jo fint!»}
> Was machst du denn hier? = {What are you doing here? (surprised)|Hva gjør du her, da?}
> Das wird schon klappen. = {It’ll work out, you’ll see.|Det går nok bra.}
> Hilf mir doch mal! = {Come on, give me a hand!|Hjelp meg litt, da!}
x Denn wie heißt du? → Wie heißt du denn? : {As a particle „denn“ stands after the verb and subject.|Som partikkel står „denn“ etter verbet og subjektet.}
x Komm denn mal her! → Komm doch mal her! : {„denn“ only in questions.|„denn“ bare i spørsmål.}
gap: Wie geht’s dir ___? (interessierte Frage) = denn & denn, halt, bloß :: {In a question „denn“ shows friendly interest; „halt“ and „bloß“ do not fit this question.|I et spørsmål viser „denn“ vennlig interesse; „halt“ og „bloß“ passer ikke i dette spørsmålet.}
gap: Das ist ___ eine Überraschung! = ja & ja, denn, etwa :: {An exclamation of surprise takes „ja“; as a particle „denn“ belongs in questions.|Et utrop av overraskelse får „ja“; som partikkel hører „denn“ hjemme i spørsmål.}
gap: Schau ___, ein Regenbogen! = mal & mal, denn, wohl :: {After the imperative „Schau“, „mal“ makes the request sound casual and light.|Etter imperativen „Schau“ gjør „mal“ oppfordringen uformell og lett.}
gap: Keine Sorge, das schaffst du ___. = schon & schon, denn, halt :: {„Keine Sorge“ – the speaker reassures: „schon“ = it will work out.|„Keine Sorge“ – den som snakker, beroliger: „schon“ = det går nok bra.}
gap: So ist das Leben ___. = halt / eben & halt, denn, mal :: {Something that cannot be changed is simply accepted → „halt“ or „eben“.|Noe som ikke kan endres, blir bare godtatt → „halt“ eller „eben“.}
mc: {„Vergiss bloß nicht den Schlüssel!“ The speaker is …|„Vergiss bloß nicht den Schlüssel!“ Den som snakker, er …} = {insistent|inntrengende} ; {indifferent|likegyldig} ; {curious|nysgjerrig} ; {delighted|begeistret} :: {„bloß“ in an imperative is a strong warning: the speaker really insists.|„bloß“ i en imperativ er en sterk advarsel: den som snakker, mener virkelig alvor.}
mc: {Which sentence sounds friendliest?|Hvilken setning høres vennligst ut?} = Komm doch mal vorbei! ; Komm vorbei. ; Du kommst vorbei. ; Vorbeikommen! :: {„doch“ (friendly push) plus „mal“ (casual) soften the imperative; without particles it sounds cold.|„doch“ (vennlig oppfordring) pluss „mal“ (uformelt) myker opp imperativen; uten partikler høres den kald ut.}
mc: {„Das weißt du ja.“ Why „ja“?|„Das weißt du ja.“ Hvorfor „ja“?} = {We both know it already.|Vi vet det begge allerede.} ; {It is a question.|Det er et spørsmål.} ; {It is forbidden.|Det er forbudt.} :: {In a statement „ja“ signals shared knowledge: you know it, I know it.|I et utsagn signaliserer „ja“ felles kunnskap: du vet det, jeg vet det.}

@ g-konjunktionaladverbien | C1 | {dennoch, folglich, indessen: elegant links|dennoch, folglich, indessen: elegante bindeord} | {Style|Stil} | g.style | c1-02
! {These words stand in first position (verb follows) or in the middle: „**Dennoch** blieb er.“ / „Er blieb **dennoch**.“|Disse ordene står på førsteplass (verbet følger) eller i midten: „**Dennoch** blieb er.“ / „Er blieb **dennoch**.“}
| {Meaning|Betydning} | {Words|Ord} |
| {contrast|motsetning} | dennoch, gleichwohl, hingegen, jedoch, allerdings |
| {consequence|følge} | folglich, demnach, infolgedessen, somit |
| {addition|tillegg} | zudem, darüber hinaus, ferner, außerdem |
| {time|tid} | inzwischen, währenddessen, daraufhin, schließlich |
| {alternative|alternativ} | stattdessen, andernfalls, sonst |
~ {„jedoch“ is flexible: „Jedoch fehlt das Geld.“ – „Das Geld fehlt jedoch.“ – „Das Geld jedoch fehlt.“|„jedoch“ er fleksibelt: „Jedoch fehlt das Geld.“ – „Das Geld fehlt jedoch.“ – „Das Geld jedoch fehlt.“}
~ {A semicolon often stands before them: „Das Budget ist klein; dennoch beginnen wir.“|Ofte står det semikolon foran: „Das Budget ist klein; dennoch beginnen wir.“}
% {however, therefore, moreover – but with the verb directly afterwards.|likevel, følgelig, dessuten – med inversjon som på norsk.}
> Er war krank; dennoch kam er zur Arbeit. = {He was ill; nevertheless he came to work.|Han var syk; likevel kom han på jobb.}
> Sie hatte keine Zeit. Stattdessen schickte sie ihren Bruder. = {She had no time. Instead she sent her brother.|Hun hadde ikke tid. I stedet sendte hun broren sin.}
> Darüber hinaus bieten wir Kurse an. = {Beyond that we offer courses.|I tillegg tilbyr vi kurs.}
x Dennoch er kam. → Dennoch kam er. : {Position 1 + verb.|Førsteplass + verb.}
x Es regnet, folglich wir bleiben zu Hause. → Es regnet, folglich bleiben wir zu Hause. : {Adverb in position one → the verb comes next.|Adverb på førsteplass → verbet kommer rett etter.}
gap: Der Vertrag fehlt, ___ können wir nicht beginnen. = folglich & folglich, dennoch, zudem :: {The missing contract is the cause, not being able to start is the consequence → „folglich“.|Kontrakten som mangler, er årsaken; at vi ikke kan begynne, er følgen → „folglich“.}
gap: Bitte zahlen Sie pünktlich, ___ entstehen Gebühren. = andernfalls & andernfalls, zudem, dennoch :: {Fees arise only if you do not pay on time: the alternative case → „andernfalls“.|Gebyrer kommer bare hvis du ikke betaler i tide: det alternative tilfellet → „andernfalls“.}
gap: Das Zimmer war klein, ___ war es laut. (auch noch) = zudem & zudem, folglich, stattdessen :: {A second disadvantage is added to the first („auch noch“) → „zudem“.|Enda en ulempe legges til den første („auch noch“) → „zudem“.}
gap: Er ging nicht zur Party. ___ las er ein Buch. = Stattdessen & Stattdessen, Folglich, Andernfalls :: {Reading a book replaces going to the party → „Stattdessen“, with the verb „las“ right after it.|Å lese en bok erstatter festen → „Stattdessen“, med verbet „las“ rett etter.}
gap: Ich koche; ___ kannst du den Tisch decken. = inzwischen / währenddessen & inzwischen, folglich, dennoch :: {Two actions at the same time: while I cook, you lay the table → „inzwischen“ or „währenddessen“.|To handlinger samtidig: mens jeg lager mat, dekker du bordet → „inzwischen“ eller „währenddessen“.}
ord: Dennoch hat sie nicht aufgegeben = {Nevertheless she did not give up.|Likevel ga hun ikke opp.} ; Sie hat dennoch nicht aufgegeben ; Aufgegeben hat sie dennoch nicht :: {„Dennoch“ in first position → the finite verb „hat“ comes next, then the subject „sie“; „aufgegeben“ goes to the end.|„Dennoch“ på førsteplass → det bøyde verbet „hat“ kommer rett etter, så subjektet „sie“; „aufgegeben“ står til slutt.}
mc: {Which word does **not** express a consequence?|Hvilket ord uttrykker **ikke** en følge?} = hingegen ; folglich ; somit ; demnach :: {„hingegen“ expresses a contrast (on the other hand); „folglich, somit, demnach“ all give a consequence.|„hingegen“ uttrykker en motsetning (derimot); „folglich, somit, demnach“ uttrykker alle en følge.}
mc: {What is correct?|Hva er riktig?} = Dennoch kam er pünktlich. ; Dennoch er kam pünktlich. ; Er dennoch kam pünktlich. ; Dennoch pünktlich er kam. :: {„Dennoch“ fills position one, so the verb „kam“ must come second, before the subject „er“.|„Dennoch“ fyller førsteplassen, så verbet „kam“ må stå på andreplass, foran subjektet „er“.}

@ g-nominalstil | C1 | {Nominal style and back|Substantivstil og tilbake} | {Style|Stil} | g.style | c1-03
! {Clause → preposition + noun: weil → **wegen/aufgrund**, wenn → **bei**, nachdem → **nach**, bevor → **vor**, obwohl → **trotz**, um zu → **zu/zur**.|Leddsetning → preposisjon + substantiv: weil → **wegen/aufgrund**, wenn → **bei**, nachdem → **nach**, bevor → **vor**, obwohl → **trotz**, um zu → **zu/zur**.}
| {Verbal|Verbal} | {Nominal|Nominal} |
| **weil** es regnet | **wegen** des Regens |
| **wenn** man startet | **beim** Start |
| **nachdem** sie angekommen war | **nach** ihrer Ankunft |
| **bevor** man isst | **vor** dem Essen |
| **obwohl** er krank ist | **trotz** seiner Krankheit |
| **um** Geld **zu sparen** | **zum** Sparen von Geld |
| **während** wir aßen | **während** des Essens |
~ {Making nouns: infinitive with capital letter („das Lesen“), -ung („die Prüfung“), no ending („der Beginn, der Flug“).|Lage substantiv: infinitiv med stor bokstav („das Lesen“), -ung („die Prüfung“), uten endelse („der Beginn, der Flug“).}
~ {Subject and object become genitive: „Die Preise steigen“ → „der Anstieg **der Preise**“; with „durch“ for the agent: „die Prüfung **durch den Arzt**“.|Subjekt og objekt blir genitiv: „Die Preise steigen“ → „der Anstieg **der Preise**“; med „durch“ for den som gjør det: „die Prüfung **durch den Arzt**“.}
% {Good for headlines and reports, heavy in letters.|Norsk klarspråk fraråder «substantivsyke» – tysk fagspråk lever av den. Kjenn den igjen, bruk den med måte.}
> Bei Regen findet das Fest in der Halle statt. = {If it rains, the party takes place in the hall.|Ved regn holdes festen i hallen.}
> Nach dem Abitur ging sie ins Ausland. = {After her Abitur she went abroad.|Etter Abitur dro hun til utlandet.}
> Trotz aller Warnungen fuhr er los. = {In spite of all warnings he set off.|Til tross for alle advarsler kjørte han.}
x trotz es regnet → trotz des Regens / obwohl es regnet : {„trotz“ + noun, „obwohl“ + sentence.|„trotz“ + substantiv, „obwohl“ + setning.}
x zur Vermeidung Unfälle → zur Vermeidung von Unfällen : {After a noun of action: genitive or „von“.|Etter et handlingssubstantiv: genitiv eller „von“.}
gap: weil er krank ist → ___ seiner Krankheit = wegen / aufgrund & wegen, trotz, bei :: {„weil“ gives a reason → „wegen“ or „aufgrund“ + genitive: „seiner Krankheit“.|„weil“ angir en årsak → „wegen“ eller „aufgrund“ + genitiv: „seiner Krankheit“.}
gap: wenn es brennt → ___ Feuer = bei & bei, nach, zu :: {„wenn“ (condition) becomes „bei“ + noun: „bei Feuer“ = in case of fire.|„wenn“ (betingelse) blir til „bei“ + substantiv: „bei Feuer“ = ved brann.}
gap: obwohl es stürmte → ___ des Sturms = trotz & trotz, wegen, während :: {„obwohl“ (concession) becomes „trotz“ + genitive: „des Sturms“.|„obwohl“ (innrømmelse) blir til „trotz“ + genitiv: „des Sturms“.}
gap: bevor wir abfahren → ___ der Abfahrt = vor & vor, nach, bei :: {„bevor“ becomes „vor“ + dative: „die Abfahrt“ is feminine → „vor der Abfahrt“.|„bevor“ blir til „vor“ + dativ: „die Abfahrt“ er hunkjønn → „vor der Abfahrt“.}
gap: nachdem sie gegessen hatte → nach dem ___ = Essen :: {The infinitive „essen“ becomes a neuter noun with a capital letter: „das Essen“; „nach“ + dative → „nach dem Essen“.|Infinitiven „essen“ blir et intetkjønnsord med stor bokstav: „das Essen“; „nach“ + dativ → „nach dem Essen“.}
mc: „Die Temperatur steigt.“ → = der Anstieg der Temperatur ; die Temperatur des Anstiegs ; das Steigen die Temperatur ; der Temperatur steigend :: {„steigen“ becomes the noun „der Anstieg“; the subject „die Temperatur“ becomes a genitive: „der Temperatur“.|„steigen“ blir til substantivet „der Anstieg“; subjektet „die Temperatur“ blir genitiv: „der Temperatur“.}
mc: {Verbal: „zur Verbesserung der Qualität“|Verbalt: „zur Verbesserung der Qualität“} = um die Qualität zu verbessern ; weil die Qualität besser ist ; nachdem die Qualität verbessert wurde ; obwohl man die Qualität verbessert :: {„zur“ + noun of action expresses a purpose → „um … zu“; the genitive „der Qualität“ becomes the object.|„zur“ + handlingssubstantiv uttrykker en hensikt → „um … zu“; genitiven „der Qualität“ blir objekt.}
err: Nach *der* Essen gehen wir = dem :: {„nach“ takes the dative, and „das Essen“ is neuter → „dem“.|„nach“ styrer dativ, og „das Essen“ er intetkjønn → „dem“.}

@ g-konzessiv | C1 | {Conceding: zwar, selbst wenn, so … auch|Innrømme: zwar, selbst wenn, so … auch} | {Word order|Ordstilling} | g.subordinate | c1-04
! {**zwar … aber · selbst wenn / auch wenn · wenn … auch · so … auch (immer) · wie … auch immer**.|**zwar … aber · selbst wenn / auch wenn · wenn … auch · so … auch (immer) · wie … auch immer**.}
| {Type|Type} | {Example|Eksempel} |
| {a fact is conceded|et faktum innrømmes} | Das ist **zwar** teuer, **aber** gut. |
| {even if (hypothetical)|selv om (hypotetisk)} | **Selbst wenn** er käme, wäre es zu spät. |
| {however much|hvor … enn} | **So** sehr ich mich **auch** bemühe, es klappt nicht. |
| {whatever|hva … enn} | **Was** du **auch** sagst, ich glaube dir. |
~ {After „so … auch“ and „was … auch“ the main clause often starts with the subject: „Was er auch tut, **es gelingt** ihm.“|Etter „so … auch“ og „was … auch“ begynner hovedsetningen ofte med subjektet: „Was er auch tut, **es gelingt** ihm.“}
~ {„obwohl“ = fact, „selbst wenn“ = only imagined.|„obwohl“ = faktum, „selbst wenn“ = bare tenkt.}
% {although = „obwohl“, even if = „selbst wenn“.|selv om (faktum) = „obwohl“, selv om (tenkt) = „selbst wenn“ – norsk har bare ett uttrykk!}
> Selbst wenn es regnet, gehe ich laufen. = {Even if it rains, I’ll go running.|Selv om det skulle regne, går jeg og løper.}
> So klein die Stadt auch ist, sie hat ein Theater. = {Small as the town is, it has a theatre.|Så liten byen enn er, har den et teater.}
> Wie auch immer du dich entscheidest, ich bin dabei. = {Whatever you decide, I’m in.|Hva du enn bestemmer deg for, er jeg med.}
x Zwar er ist jung, aber klug. → Zwar ist er jung, aber klug. : {„zwar“ in first position → verb second.|„zwar“ på førsteplass → verbet på andre.}
x Obwohl es regnet, aber wir gehen raus. → Obwohl es regnet, gehen wir raus. : {„obwohl“ needs no „aber“.|„obwohl“ trenger ikke „aber“.}
gap: ___ wenn ich Zeit hätte, käme ich nicht. = Selbst / Auch & Selbst, Obwohl, Zwar :: {Konjunktiv II („hätte, käme“) shows it is only imagined → „Selbst wenn“ or „Auch wenn“; „obwohl“ is for facts.|Konjunktiv II („hätte, käme“) viser at det bare er tenkt → „Selbst wenn“ eller „Auch wenn“; „obwohl“ brukes om fakta.}
gap: Er ist ___ jung, aber sehr erfahren. = zwar & zwar, obwohl, selbst :: {A fact is conceded inside a main clause and „aber“ follows → „zwar … aber“; „obwohl“ would need the verb at the end.|Et faktum innrømmes i en helsetning, og „aber“ følger → „zwar … aber“; „obwohl“ ville krevd verbet til slutt.}
gap: ___ er jung ist, hat er viel Erfahrung. (Tatsache) = Obwohl & Obwohl, Zwar, Trotz :: {The verb „ist“ stands at the end → a subordinate clause about a fact needs „Obwohl“; „Trotz“ takes a noun.|Verbet „ist“ står til slutt → en leddsetning om et faktum krever „Obwohl“; „Trotz“ står foran et substantiv.}
gap: Was du ___ machst, pass auf dich auf! = auch & auch, zwar, selbst :: {„Was … auch“ = whatever: here „auch“ follows the subject „du“.|„Was … auch“ = hva … enn: her står „auch“ etter subjektet „du“.}
gap: ___ müde ich auch war, ich konnte nicht schlafen. = So & So, Obwohl, Zwar :: {„So“ + adjective + „auch“ = however tired; the main clause then starts with the subject „ich“.|„So“ + adjektiv + „auch“ = hvor trøtt … enn; hovedsetningen begynner deretter med subjektet „ich“.}
mc: {Fact or imagined? „Selbst wenn er mich fragen würde, …“|Faktum eller tenkt? „Selbst wenn er mich fragen würde, …“} = {imagined|tenkt} ; {fact|faktum} :: {„Selbst wenn“ with Konjunktiv II („würde“) describes something only imagined; a fact would take „obwohl“.|„Selbst wenn“ med konjunktiv II („würde“) beskriver noe som bare er tenkt; et faktum ville fått „obwohl“.}
ord: Selbst wenn es regnet, gehe ich laufen = {Even if it rains, I’ll go running.|Selv om det regner, går jeg og løper.} ; Ich gehe laufen, selbst wenn es regnet :: {In the „selbst wenn“ clause the verb „regnet“ is last; the clause fills position one, so „gehe“ follows the comma directly.|I „selbst wenn“-setningen står verbet „regnet“ sist; leddsetningen fyller førsteplassen, så „gehe“ kommer rett etter kommaet.}
err: Das ist *obwohl* schwer, aber möglich = zwar :: {This is a main clause („ist“ in second position) with „aber“ → „zwar“; „obwohl“ introduces a subordinate clause.|Dette er en helsetning („ist“ på andreplass) med „aber“ → „zwar“; „obwohl“ innleder en leddsetning.}

@ g-varianten | C1 | {German in Germany, Austria and Switzerland|Tysk i Tyskland, Østerrike og Sveits} | {Style|Stil} | g.style | c1-05
! {Three standards, all correct. Differences: vocabulary, some genders, „sein“ with „sitzen/stehen/liegen“ in the south, no ß in Switzerland.|Tre standarder, alle riktige. Forskjeller: ordforråd, noen kjønn, „sein“ med „sitzen/stehen/liegen“ i sør, ingen ß i Sveits.}
| {Germany|Tyskland} | {Austria|Østerrike} | {Switzerland|Sveits} |
| das Brötchen | die Semmel | das Brötli / Weggli |
| die Tomate | der Paradeiser | die Tomate |
| die Kartoffel | der Erdapfel | die Kartoffel |
| das Fahrrad | das Fahrrad | das Velo |
| Januar | Jänner | Januar |
| die Straße | die Straße | die Strasse |
| das Krankenhaus | das Spital | das Spital |
| ich habe gestanden | ich bin gestanden | ich bin gestanden |
~ {Grammar of the regions you’ll hear: „der **Papa**“, „die **Anna** kommt“ (article with names, south), „wegen dem Regen“ (dative), „**trotzdem** es regnet“ – all spoken, not written.|Regional grammatikk du vil høre: „der **Papa**“, „die **Anna** kommt“ (artikkel ved navn, sør), „wegen dem Regen“ (dativ), „**trotzdem** es regnet“ – alt muntlig, ikke skriftlig.}
~ {Time: 10:15 is „Viertel nach zehn“ in the west and „**viertel elf**“ in the east and south-west – a quarter of the eleventh hour. 10:45 is „drei viertel elf“.|Klokka: 10.15 er „Viertel nach zehn“ i vest og „**viertel elf**“ i øst og sørvest – en kvart av den ellevte timen. 10.45 er „drei viertel elf“.}
% {Like British and American English: choose one for yourself, understand all.|Som bokmål, nynorsk og dialekter: Velg én selv, forstå alle.}
> In Wien kauft man Erdäpfel. = {In Vienna people buy „Erdäpfel“ (potatoes).|I Wien kjøper man „Erdäpfel“ (poteter).}
> Die Anna kommt auch. = {Anna is coming too. (south)|Anna kommer også. (sør)}
> Wir treffen uns um drei viertel acht. = {We’re meeting at a quarter to eight. (east, south)|Vi møtes kvart på åtte. (øst, sør)}
x Ich fahre mit dem Velo. (im Aufsatz in Köln) → Ich fahre mit dem Fahrrad. : {Correct in Zürich, unusual in Köln – don’t mix the standards.|Riktig i Zürich, uvanlig i Köln – ikke bland standardene.}
x Ich bin lange gestanden. (Aufsatz in Hamburg) → Ich habe lange gestanden. : {„bin gestanden“ is southern; in the north and in exams „habe“.|„bin gestanden“ er sørtysk; i nord og på prøver „habe“.}
gap: In der Schweiz schreibt man „Gro___e“ ohne ß. = ss :: {Swiss standard German has no „ß“ and always writes „ss“: „Grosse“, „Strasse“.|Sveitsisk standardtysk har ingen „ß“ og skriver alltid „ss“: „Grosse“, „Strasse“.}
gap: In Österreich heißt der erste Monat ___. = Jänner & Jänner, Januar, Feber :: {Austrian standard: „Jänner“; „Januar“ is used in Germany and Switzerland.|Østerriksk standard: „Jänner“; „Januar“ brukes i Tyskland og Sveits.}
gap: Ein Krankenhaus heißt in Zürich ___. = Spital & Spital, Spittel, Klinikum :: {In Switzerland (and Austria) the hospital is „das Spital“; „das Krankenhaus“ is the word in Germany.|I Sveits (og Østerrike) heter sykehuset „das Spital“; „das Krankenhaus“ er ordet i Tyskland.}
mc: {„Viertel elf“ in Leipzig is …|„Viertel elf“ i Leipzig er …} = 10:15 ; 11:15 ; 10:45 ; 11:45 :: {In the east „viertel elf“ counts towards the next hour: a quarter of the eleventh hour = 10:15.|I øst teller „viertel elf“ mot neste time: en kvart av den ellevte timen = 10.15.}
mc: {Where do people say „Ich bin gestanden“?|Hvor sier man „Ich bin gestanden“?} = {in the south, Austria and Switzerland|i sør, Østerrike og Sveits} ; {in Hamburg|i Hamburg} ; {nowhere, it is wrong|ingen steder, det er feil} ; {only in books|bare i bøker} :: {With „stehen, sitzen, liegen“ the south, Austria and Switzerland use „sein“; the north says „habe gestanden“.|Med „stehen, sitzen, liegen“ bruker sør, Østerrike og Sveits „sein“; i nord sier man „habe gestanden“.}
pair: das Brötchen=die Semmel ; die Tomate=der Paradeiser ; die Kartoffel=der Erdapfel ; das Fahrrad=das Velo ; Januar=Jänner
mc: {„Die Anna ist da.“ The article before the name is …|„Die Anna ist da.“ Artikkelen foran navnet er …} = {normal in the spoken south|vanlig muntlig i sør} ; {an insult everywhere|en fornærmelse overalt} ; {required in writing|påkrevd i skrift} ; {Swiss only|bare sveitsisk} :: {An article before a first name is ordinary spoken usage in the south; it is not used in standard writing.|Artikkel foran fornavn er vanlig muntlig bruk i sør; i standard skriftspråk brukes den ikke.}

@ g-partizipialattribut | C1 | {Long attributes: der gestern gekaufte Wein|Lange attributter: der gestern gekaufte Wein} | {Adjectives|Adjektiv} | g.adjectives | c1-06
! {article + [everything else + participle with ending] + noun = a packed relative clause.|artikkel + [alt annet + partisipp med endelse] + substantiv = en sammenpakket relativsetning.}
| {Relative clause|Relativsetning} | {Attribute|Attributt} |
| der Wein, **der gestern gekauft wurde** | der **gestern gekaufte** Wein |
| die Kinder, **die im Garten spielen** | die **im Garten spielenden** Kinder |
| das Problem, **das gelöst werden muss** | das **zu lösende** Problem |
~ {Reading strategy: 1. mark the article, 2. find the noun that fits, 3. read what is in between from right to left.|Lesestrategi: 1. Merk artikkelen, 2. finn substantivet som passer, 3. les det som står imellom, fra høyre mot venstre.}
~ {Use it in writing with care: two pieces of information are elegant, five are cruel.|Bruk det med måte når du skriver: to opplysninger er elegant, fem er grusomt.}
% {English puts it after the noun: “the wine bought yesterday”.|Norsk setter det helst bak: «vinen som ble kjøpt i går».}
> Die seit Jahren leer stehende Fabrik wird ein Museum. = {The factory that has been empty for years is becoming a museum.|Fabrikken som har stått tom i årevis, blir museum.}
> Das ist ein ernst zu nehmendes Problem. = {That is a problem to be taken seriously.|Det er et problem som må tas alvorlig.}
> Der von allen geliebte Lehrer geht in Rente. = {The teacher loved by everyone is retiring.|Læreren som alle elsker, går av med pensjon.}
x der gestern kaufende Wein → der gestern gekaufte Wein : {The wine doesn’t buy – it was bought → participle II.|Vinen kjøper ikke – den ble kjøpt → partisipp II.}
x Die seit Jahren leer stehenden Fabrik wird ein Museum. → Die seit Jahren leer stehende Fabrik wird ein Museum. : {The ending follows the article: die … -e.|Endelsen følger artikkelen: die … -e.}
gap: die Frau, die laut lacht → die laut ___ Frau = lachende :: {The woman herself is laughing (active, now) → participle I „lachend“; after „die“, feminine nominative → „-e“.|Kvinnen ler selv (aktivt, nå) → partisipp I „lachend“; etter „die“, hunkjønn nominativ → „-e“.}
gap: der Brief, der gestern angekommen ist → der gestern ___ Brief = angekommene :: {The arrival is finished („angekommen ist“) → participle II; after „der“, masculine nominative → „-e“.|Ankomsten er avsluttet („angekommen ist“) → partisipp II; etter „der“, hankjønn nominativ → „-e“.}
gap: die Aufgaben, die zu erledigen sind → die zu ___ Aufgaben = erledigenden :: {„zu erledigen sind“ (must be done) → „zu“ + participle I „erledigend“; plural after „die“ → „-en“.|„zu erledigen sind“ (må gjøres) → „zu“ + partisipp I „erledigend“; flertall etter „die“ → „-en“.}
gap: das Haus, das 1900 gebaut wurde → das 1900 ___ Haus = gebaute :: {Passive „gebaut wurde“ → participle II „gebaut“; after „das“, neuter nominative → „-e“.|Passiv „gebaut wurde“ → partisipp II „gebaut“; etter „das“, intetkjønn nominativ → „-e“.}
mc: „der von der Polizei gesuchte Mann“ = der Mann, den die Polizei sucht ; der Mann, der die Polizei sucht ; der Polizist, der gesucht wird ; der Mann, der Polizist ist :: {Participle II „gesucht“ is passive: the man is being looked for, and „von der Polizei“ names who is looking.|Partisipp II „gesucht“ er passivt: mannen blir ettersøkt, og „von der Polizei“ sier hvem som leter.}
mc: „ein nicht zu unterschätzender Vorteil“ {means|betyr} = {an advantage one must not underestimate|en fordel man ikke må undervurdere} ; {an advantage that was underestimated|en fordel som ble undervurdert} ; {no advantage|ingen fordel} ; {a small advantage|en liten fordel} :: {„zu“ + participle I („zu unterschätzend“) = must or can be …; with „nicht“: must not be underestimated.|„zu“ + partisipp I („zu unterschätzend“) = må eller kan …; med „nicht“: må ikke undervurderes.}
ord: Die im Garten spielenden Kinder lachen = {The children playing in the garden are laughing.|Barna som leker i hagen, ler.} ; Die spielenden Kinder im Garten lachen :: {What belongs to the participle („im Garten“) stands between the article „Die“ and „spielenden“, which sits directly before „Kinder“.|Det som hører til partisippet („im Garten“), står mellom artikkelen „Die“ og „spielenden“, som står rett foran „Kinder“.}
err: Der gestern *gekauften* Wein ist gut = gekaufte :: {„Der … Wein“ is the subject: masculine nominative after „der“ → „-e“: „gekaufte“; „-en“ would be accusative.|„Der … Wein“ er subjektet: hankjønn nominativ etter „der“ → „-e“: „gekaufte“; „-en“ ville vært akkusativ.}
`;
