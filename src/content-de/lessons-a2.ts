/** German A2: housing, moving, transport, health, leisure, plans, bank & post, cooking, travel, phone & internet, clothes, past. */
import { parseLessons } from './dsl.ts';

export const a2 = parseLessons('A2', String.raw`
@ a2-01 | Wohnen | {Describing a flat, saying where things are|Beskrive en leilighet, si hvor ting er} | {Housing|Bolig} | a2.housing | g-wechsel
! {Understand a flat advert|Forstå en boligannonse} ; {Say where something is or goes|Si hvor noe er eller skal} ; {Use two-way prepositions|Bruke preposisjoner med to kasus}
# {Reading adverts|Lese annonser} : {Adverts are full of short forms: „3-Zi.-Whg.“ is a three-room flat (kitchen and bathroom don’t count), „NK“ are the extra costs, „KM“ is the rent without them: „die Kaltmiete“. With extra costs it is „die Warmmiete“.|Annonser er fulle av forkortelser: „3-Zi.-Whg.“ er en treromsleilighet (kjøkken og bad teller ikke med), „NK“ er tilleggskostnadene, „KM“ er leia uten dem: „die Kaltmiete“. Med tillegg heter det „die Warmmiete“.}
# {Where is it? – dative|Hvor er det? – dativ} : {Position: „Die Lampe steht auf **dem** Tisch.“ – „Das Bild hängt an **der** Wand.“ Question: „wo?“|Plassering: „Die Lampe steht auf **dem** Tisch.“ – „Das Bild hängt an **der** Wand.“ Spørsmål: „wo?“}
# {Where to? – accusative|Hvor skal det? – akkusativ} : {Movement to a goal: „Ich stelle die Lampe auf **den** Tisch.“ – „Ich hänge das Bild an **die** Wand.“ Question: „wohin?“|Bevegelse mot et mål: „Ich stelle die Lampe auf **den** Tisch.“ – „Ich hänge das Bild an **die** Wand.“ Spørsmål: „wohin?“}
# {stehen, liegen, hängen|stehen, liegen, hängen} : {German is precise about position: a bottle „steht“, a book „liegt“, a jacket „hängt“. To put there: „stellen“, „legen“, „hängen“. Careful in the past: „Das Bild hat an der Wand gehangen“ (it was there) – „Ich habe das Bild an die Wand gehängt“ (I put it there).|Tysk er presis om stilling, omtrent som norsk: ei flaske „steht“, ei bok „liegt“, ei jakke „hängt“. Å sette, legge, henge: „stellen“, „legen“, „hängen“. Pass på i fortid: „Das Bild hat an der Wand gehangen“ (det hang der) – „Ich habe das Bild an die Wand gehängt“ (jeg hengte det opp).}
> Die Wohnung liegt im dritten Stock. = {The flat is on the third floor.|Leiligheten ligger i fjerde etasje.}
> Das Sofa steht neben dem Fenster. = {The sofa is next to the window.|Sofaen står ved siden av vinduet.}
> Ich stelle den Stuhl in die Küche. = {I’m putting the chair in the kitchen.|Jeg setter stolen på kjøkkenet.}
> Wie hoch ist die Miete? = {How much is the rent?|Hvor høy er leia?}
> Der Balkon gefällt mir sehr gut. = {I like the balcony very much.|Jeg liker balkongen veldig godt.}
+ die Miete, Mieten = {rent|husleie}
+ der Vermieter, Vermieter = {landlord|utleier}
+ die Küche, Küchen = {kitchen|kjøkken}
+ das Bad, Bäder = {bathroom|bad}
+ das Schlafzimmer, Schlafzimmer = {bedroom|soverom}
+ das Wohnzimmer, Wohnzimmer = {living room|stue}
+ der Balkon, Balkone = {balcony|balkong}
+ der Keller, Keller = {cellar|kjeller}
+ der Stock = {floor, storey|etasje}
+ der Aufzug, Aufzüge = {lift, elevator|heis}
+ die Treppe, Treppen = {stairs|trapp}
+ die Wand, Wände = {wall|vegg}
+ der Boden, Böden = {floor (of a room)|gulv}
+ das Regal, Regale = {shelf|hylle}
+ der Teppich, Teppiche = {carpet, rug|teppe}
+ die Nebenkosten, pl = {additional costs|tilleggskostnader}
+ die Kaution, Kautionen = {deposit|depositum}
+ die Anzeige, Anzeigen = {advert|annonse}
+ mieten, mietet, mietete, hat gemietet = {to rent|å leie}
+ stehen, steht, stand, hat gestanden = {to stand|å stå}
+ liegen, liegt, lag, hat gelegen = {to lie|å ligge}
+ hängen, hängt, hing, hat gehangen = {to hang|å henge}
+ stellen, stellt, stellte, hat gestellt = {to put (upright)|å sette, å stille}
+ legen, legt, legte, hat gelegt = {to put (flat)|å legge}
+ hell, heller, am hellsten = {bright, light|lys}
+ ruhig, ruhiger, am ruhigsten = {quiet|rolig}
+ möbliert #adj = {furnished|møblert}
R Eine Wohnung in Leipzig = Helle 2-Zimmer-Wohnung in ruhiger Lage! Die Wohnung liegt im dritten Stock und hat 58 Quadratmeter. Das Wohnzimmer ist groß und hat einen Balkon nach Süden. In der Küche stehen schon ein Herd, ein Kühlschrank und ein kleiner Tisch. Das Bad hat ein Fenster und eine Dusche. Im Keller gibt es Platz für Fahrräder. Leider hat das Haus keinen Aufzug.\nDie Straßenbahn hält direkt vor dem Haus, und bis zum Park sind es nur fünf Minuten. Die Kaltmiete beträgt 520 Euro, die Nebenkosten liegen bei 130 Euro im Monat. Die Kaution ist zwei Monatsmieten. Die Wohnung ist ab dem ersten März frei. Haustiere sind nach Absprache erlaubt.\nInteresse? Dann rufen Sie mich am Abend zwischen 18 und 20 Uhr an oder schreiben Sie eine E-Mail. Die Besichtigung ist am Samstag um elf Uhr.\nFrau Krüger, Telefon 0341 55 82 19
r {Bright two-room flat in a quiet location! The flat is on the third floor and has 58 square metres. The living room is large and has a south-facing balcony. In the kitchen there is already a cooker, a fridge and a small table. The bathroom has a window and a shower. There is space for bicycles in the cellar. Unfortunately the building has no lift.\nThe tram stops right in front of the building, and it is only five minutes to the park. The basic rent is 520 euros, the additional costs are around 130 euros a month. The deposit is two months’ rent. The flat is available from the first of March. Pets are allowed by arrangement.\nInterested? Then call me in the evening between 6 and 8 pm or write an email. The viewing is on Saturday at eleven o’clock.\nMrs Krüger, phone 0341 55 82 19|Lys toromsleilighet i rolig strøk! Leiligheten ligger i fjerde etasje og er på 58 kvadratmeter. Stua er stor og har sørvendt balkong. På kjøkkenet står det allerede komfyr, kjøleskap og et lite bord. Badet har vindu og dusj. I kjelleren er det plass til sykler. Dessverre har huset ikke heis.\nTrikken stopper rett foran huset, og det er bare fem minutter til parken. Leia uten tillegg er 520 euro, tilleggskostnadene er rundt 130 euro i måneden. Depositumet er to månedsleier. Leiligheten er ledig fra første mars. Husdyr er tillatt etter avtale.\nInteressert? Ring meg om kvelden mellom klokka 18 og 20, eller skriv en e-post. Visningen er på lørdag klokka elleve.\nFru Krüger, telefon 0341 55 82 19}
gap[case]: Die Lampe steht auf ___ Tisch. = dem & der, den, dem :: {Where? → dative: „auf dem Tisch“.|Hvor? → dativ: „auf dem Tisch“.}
gap[case]: Ich stelle die Lampe auf ___ Tisch. = den & der, den, dem :: {Where to? → accusative: „auf den Tisch“.|Hvor hen? → akkusativ: „auf den Tisch“.}
gap[case]: Das Bild hängt an ___ Wand. = der & die, der, den :: {Where? → dative; „die Wand“ → „der Wand“.|Hvor? → dativ; „die Wand“ → „der Wand“.}
mc[voc]: {What is the „Kaltmiete“?|Hva er „Kaltmiete“?} = {rent without additional costs|leie uten tilleggskostnader} ; {rent including heating|leie med varme} ; {the deposit|depositumet} ; {rent in winter|leie om vinteren} :: {„kalt“ means without heating and other extra costs; with them it is the „Warmmiete“.|„kalt“ betyr uten varme og andre tilleggskostnader; med dem heter det „Warmmiete“.}
mc[voc]: {A bottle is standing upright on the table. Which sentence fits?|Ei flaske står oppreist på bordet. Hvilken setning passer?} = Die Flasche steht. ; Die Flasche liegt. ; Die Flasche hängt. ; Die Flasche legt. :: {Upright things „stehen“, flat things „liegen“.|Ting på høykant „stehen“, flate ting „liegen“.}
de[voc]: {How much is the rent?|Hvor høy er leia?} = Wie hoch ist die Miete? ; Wie viel kostet die Miete? ; Was kostet die Miete? :: {German asks how high the rent is: „Wie hoch …?“ – and „die Miete“ is feminine.|Tysk spør hvor høy leia er, som på norsk: „Wie hoch …?“ – og „die Miete“ er hunkjønn.}
de[case]: {The book is on the bed.|Boka ligger på senga.} = Das Buch liegt auf dem Bett. ; Das Buch ist auf dem Bett. :: {Where? → dative: „das Bett“ becomes „auf dem Bett“. A book lies flat, so „liegt“.|Hvor? → dativ: „das Bett“ blir „auf dem Bett“. Ei bok ligger, altså „liegt“.}
ord[case]: Ich hänge das Bild an die Wand = {I’m hanging the picture on the wall.|Jeg henger bildet på veggen.} ; An die Wand hänge ich das Bild ; Das Bild hänge ich an die Wand :: {Where to? → accusative: „an die Wand“. The verb „hänge“ is always in second position.|Hvor hen? → akkusativ: „an die Wand“. Verbet „hänge“ står alltid på andreplass.}
err[case]: Wir sitzen in *die* Küche = der :: {Where? → dative: „in der Küche“.|Hvor? → dativ: „in der Küche“.}
to[voc]: Die Wohnung ist hell und ruhig. = {The flat is bright and quiet.|Leiligheten er lys og rolig.} ; {The apartment is bright and quiet.|Leiligheten er lys og stille.} :: {False friend: „hell“ means bright, light – nothing to do with English “hell”.|Falsk venn: „hell“ betyr lys – det har ingenting med norsk «hell» (lykke) å gjøre.}
rq: Was hat das Haus nicht? = einen Aufzug ; einen Keller ; einen Balkon ; eine Küche :: „Leider hat das Haus keinen Aufzug.“
rq: Wie viel kostet die Wohnung warm im Monat? = 650 Euro ; 520 Euro ; 130 Euro ; 1040 Euro :: 520 + 130 = 650 Euro
= {You can read a flat advert and say where things are and go.|Du kan lese en boligannonse og si hvor ting er og skal.}

@ a2-02 | Der Umzug | {Telling what happened: the perfect|Fortelle hva som skjedde: perfektum} | {Moving|Flytting} | a2.moving | g-perfekt,g-partizip
! {Tell what you did|Fortelle hva du har gjort} ; {Choose between haben and sein|Velge mellom haben og sein} ; {Ask for help|Be om hjelp}
# {Spoken past = perfect|Muntlig fortid = perfektum} : {When Germans talk about the past they use the perfect: „Ich habe gekocht.“ It means both “I cooked” and “I have cooked”.|Når tyskere snakker om fortiden, bruker de perfektum: „Ich habe gekocht.“ Det betyr både «jeg lagde mat» og «jeg har laget mat». Du kan si det også med tid: „Gestern habe ich gekocht.“ – på norsk går det ikke!}
# {The second verb at the end|Det andre verbet til slutt} : {„haben“ stands second, the participle at the **very end**: „Ich habe gestern alle Bücher in Kisten **gepackt**.“|„haben“ står på andreplass, partisippet **helt til slutt**: „Ich habe gestern alle Bücher in Kisten **gepackt**.“}
# {When sein?|Når sein?} : {Moving from A to B or a change of state: „Ich **bin** nach Köln gefahren.“ – „Er **ist** eingeschlafen.“ Also „sein“ and „bleiben“: „Ich bin zu Hause geblieben.“|Bevegelse fra A til B eller endring av tilstand: „Ich **bin** nach Köln gefahren.“ – „Er **ist** eingeschlafen.“ Også „sein“ og „bleiben“: „Ich bin zu Hause geblieben.“}
# {How is the participle made?|Hvordan lages partisippet?} : {Regular: ge- + stem + -t: „gemacht“, „gekauft“. Irregular: ge- + -en, often with a new vowel: „getrunken“, „geschrieben“. Separable: ge in the middle: „ein**ge**packt“. No ge- with be-, ver-, er-, -ieren: „bezahlt“, „telefoniert“.|Regelrett: ge- + stamme + -t: „gemacht“, „gekauft“. Uregelrett: ge- + -en, ofte med ny vokal: „getrunken“, „geschrieben“. Løst sammensatt: ge i midten: „ein**ge**packt“. Uten ge- ved be-, ver-, er-, -ieren: „bezahlt“, „telefoniert“.}
> Wir haben den ganzen Tag gepackt. = {We packed all day.|Vi pakket hele dagen.}
> Gestern bin ich nach Köln gefahren. = {Yesterday I went to Cologne.|I går kjørte jeg til Köln.}
> Hast du schon gegessen? = {Have you eaten yet?|Har du spist allerede?}
> Meine Freunde haben mir geholfen. = {My friends helped me.|Vennene mine hjalp meg.}
> Der Aufzug ist stecken geblieben. = {The lift got stuck.|Heisen ble stående fast.}
+ der Umzug, Umzüge = {move (to a new home)|flytting}
+ umziehen, zieht um, zog um, ist umgezogen = {to move house|å flytte}
+ einziehen, zieht ein, zog ein, ist eingezogen = {to move in|å flytte inn}
+ ausziehen, zieht aus, zog aus, ist ausgezogen = {to move out|å flytte ut}
+ packen, packt, packte, hat gepackt = {to pack|å pakke}
+ helfen, hilft, half, hat geholfen = {to help|å hjelpe}
+ fahren, fährt, fuhr, ist gefahren = {to go (by vehicle), to drive|å kjøre, å dra}
+ bleiben, bleibt, blieb, ist geblieben = {to stay|å bli (værende)}
+ putzen, putzt, putzte, hat geputzt = {to clean|å vaske, å pusse}
+ streichen, streicht, strich, hat gestrichen = {to paint (a wall)|å male (en vegg)}
+ vergessen, vergisst, vergaß, hat vergessen = {to forget|å glemme}
+ verlieren, verliert, verlor, hat verloren = {to lose|å miste, å tape}
+ die Kiste, Kisten = {box, crate|kasse}
+ der Karton, Kartons = {cardboard box|pappeske}
+ der Lkw, Lkws = {lorry, truck|lastebil}
+ das Werkzeug, Werkzeuge = {tool|verktøy}
+ der Hammer, Hämmer = {hammer|hammer}
+ die Farbe, Farben = {paint; colour|maling; farge}
+ der Nachbar, Nachbarn = {neighbour|nabo}
+ die Adresse, Adressen = {address|adresse}
+ schwer, schwerer, am schwersten = {heavy; difficult|tung; vanskelig}
+ leer #adj = {empty|tom}
+ voll, voller, am vollsten = {full|full}
+ fertig #adj = {finished, ready|ferdig}
+ endlich #adv = {finally|endelig}
+ plötzlich #adv = {suddenly|plutselig}
R Was für ein Tag! = Am Samstag bin ich endlich umgezogen. Um sieben Uhr sind meine Freunde Deniz und Laura gekommen. Wir haben zuerst Kaffee getrunken und dann alle Kisten nach unten getragen. Das hat drei Stunden gedauert! Meine Bücher waren besonders schwer.\nDann hat Deniz den Lkw gefahren, und Laura und ich sind mit der Straßenbahn gefahren. An der neuen Wohnung hat es ein Problem gegeben: Ich habe den Schlüssel nicht gefunden! Ich habe in allen Taschen gesucht. Wir haben eine halbe Stunde vor der Tür gestanden, und natürlich hat es geregnet. Zum Glück hat mein neuer Nachbar uns Tee gebracht. Und dann hat Laura gelacht: Der Schlüssel war die ganze Zeit in ihrer Jacke!\nAm Abend haben wir Pizza bestellt und auf dem Boden gegessen, denn der Tisch war noch nicht fertig. Ich habe sehr gut geschlafen – auf einer Matratze zwischen zwanzig Kartons.
r {On Saturday I finally moved. At seven o’clock my friends Deniz and Laura came. First we drank coffee and then we carried all the boxes downstairs. That took three hours! My books were especially heavy.\nThen Deniz drove the lorry, and Laura and I went by tram. At the new flat there was a problem: I couldn’t find the key! I looked in all my bags. We stood outside the door for half an hour, and of course it rained. Luckily my new neighbour brought us tea. And then Laura laughed: the key had been in her jacket the whole time!\nIn the evening we ordered pizza and ate on the floor, because the table wasn’t ready yet. I slept very well – on a mattress between twenty boxes.|På lørdag flyttet jeg endelig. Klokka sju kom vennene mine Deniz og Laura. Først drakk vi kaffe, og så bar vi alle kassene ned. Det tok tre timer! Bøkene mine var spesielt tunge.\nSå kjørte Deniz lastebilen, og Laura og jeg tok trikken. Ved den nye leiligheten ble det et problem: Jeg fant ikke nøkkelen! Jeg lette i alle vesker. Vi sto foran døra i en halvtime, og selvfølgelig regnet det. Heldigvis kom den nye naboen min med te til oss. Og så lo Laura: Nøkkelen var i jakka hennes hele tiden!\nOm kvelden bestilte vi pizza og spiste på gulvet, for bordet var ikke ferdig ennå. Jeg sov veldig godt – på en madrass mellom tjue esker.}
gap[past]: Ich ___ gestern viel gearbeitet. = habe & habe, bin, hat :: {„arbeiten“ – no movement → „haben“.|„arbeiten“ – ingen bevegelse → „haben“.}
gap[past]: Wir ___ nach Berlin gefahren. = sind & sind, haben, seid :: {Movement from A to B → „sein“.|Bevegelse fra A til B → „sein“.}
gap[past]: Hast du die Kisten schon ___? (packen) = gepackt :: {Regular verb: ge + pack + t = „gepackt“.|Regelrett verb: ge + pack + t = „gepackt“.}
gap[past]: Er hat den Schlüssel ___. (vergessen) = vergessen :: {ver- → no ge-.|ver- → uten ge-.}
mc[past]: {Participle of „einkaufen“?|Partisipp av „einkaufen“?} = eingekauft ; geeinkauft ; einkauft ; eingekaufen :: {Separable: „ge“ in the middle.|Løst sammensatt: „ge“ i midten.}
ord[past]: Gestern habe ich die Küche geputzt = {Yesterday I cleaned the kitchen.|I går vasket jeg kjøkkenet.} ; Ich habe gestern die Küche geputzt ; Ich habe die Küche gestern geputzt ; Die Küche habe ich gestern geputzt :: {„habe“ is in second position, the participle „geputzt“ goes to the very end.|„habe“ står på andreplass, partisippet „geputzt“ kommer helt til slutt.}
de[past]: {I have lost the key.|Jeg har mistet nøkkelen.} = Ich habe den Schlüssel verloren. ; Ich hab den Schlüssel verloren. :: {„verlieren“ starts with ver-, so the participle has no ge-: „verloren“. „der Schlüssel“ → accusative „den“.|„verlieren“ begynner med ver-, så partisippet får ikke ge-: „verloren“. „der Schlüssel“ → akkusativ „den“.}
de[past]: {She stayed at home.|Hun ble hjemme.} = Sie ist zu Hause geblieben. ; Sie blieb zu Hause. :: {„bleiben“ forms the perfect with „sein“, although nothing moves: „ist geblieben“.|„bleiben“ danner perfektum med „sein“, selv om ingenting beveger seg: „ist geblieben“.}
err[past]: Ich *habe* um sechs aufgestanden = bin :: {„aufstehen“ is a change of state → „sein“.|„aufstehen“ er en endring av tilstand → „sein“.}
to[past]: Meine Freunde haben mir geholfen. = {My friends helped me.|Vennene mine hjalp meg.} ; {My friends have helped me.|Vennene mine har hjulpet meg.} :: {„helfen“ takes the dative, hence „mir“. The German perfect covers both “helped” and “have helped”.|„helfen“ krever dativ, derfor „mir“. Tysk perfektum dekker både «hjalp» og «har hjulpet».}
pair[past]: trinken=getrunken ; schreiben=geschrieben ; essen=gegessen ; gehen=gegangen ; sehen=gesehen
rq: Wo war der Schlüssel? = in Lauras Jacke ; im Lkw ; beim Nachbarn ; in einer Kiste :: „Der Schlüssel war die ganze Zeit in ihrer Jacke!“
rq: Warum haben sie auf dem Boden gegessen? = Der Tisch war noch nicht fertig. ; Die Stühle waren zu schwer. ; Sie hatten keine Pizza. ; Es hat geregnet.
= {You can tell what happened in the perfect tense.|Du kan fortelle hva som har skjedd i perfektum.}

@ a2-03 | Unterwegs | {Train, bus, delays|Tog, buss, forsinkelser} | {Transport|Transport} | a2.transport | g-praep-dat
! {Buy a ticket|Kjøpe billett} ; {Understand announcements|Forstå beskjeder over høyttaler} ; {Use mit, zu, nach, von|Bruke mit, zu, nach, von}
# {By train, by bus|Med tog, med buss} : {„mit“ + **dative**: „mit **dem** Zug“, „mit **der** U-Bahn“, „mit **dem** Auto“. On foot is „zu Fuß“.|„mit“ + **dativ**: „mit **dem** Zug“, „mit **der** U-Bahn“, „mit **dem** Auto“. Til fots er „zu Fuß“.}
# {nach, zu, in|nach, zu, in} : {Towns and countries: „nach Hamburg“, „nach Italien“. People and buildings: „zu meiner Schwester“, „zum Bahnhof“. Countries with an article: „in die Schweiz“.|Byer og land: „nach Hamburg“, „nach Italien“. Personer og bygninger: „zu meiner Schwester“, „zum Bahnhof“. Land med artikkel: „in die Schweiz“.}
# {Always dative|Alltid dativ} : {These prepositions take the dative every time: „aus, bei, mit, nach, seit, von, zu“. Learn them as a rhyme.|Disse preposisjonene tar dativ hver gang: „aus, bei, mit, nach, seit, von, zu“. Lær dem som et rim.}
# {Announcements|Beskjeder} : {„Der Zug hat Verspätung“ = it is delayed. „Der Zug fällt aus“ = it is cancelled. „Gleiswechsel“ = other platform.|„Der Zug hat Verspätung“ = det er forsinket. „Der Zug fällt aus“ = det er innstilt. „Gleiswechsel“ = en annen plattform.}
> Ich fahre mit dem Zug nach Hamburg. = {I’m going to Hamburg by train.|Jeg tar toget til Hamburg.}
> Der Zug hat zehn Minuten Verspätung. = {The train is ten minutes late.|Toget er ti minutter forsinket.}
> Wo muss ich umsteigen? = {Where do I have to change?|Hvor må jeg bytte?}
> Von welchem Gleis fährt der Zug? = {Which platform does the train leave from?|Hvilket spor går toget fra?}
> Einmal nach Dresden und zurück, bitte. = {A return to Dresden, please.|En tur-retur til Dresden, takk.}
+ der Zug, Züge = {train|tog}
+ die U-Bahn, U-Bahnen = {underground, subway|T-bane}
+ die Straßenbahn, Straßenbahnen = {tram|trikk}
+ das Auto, Autos = {car|bil}
+ das Flugzeug, Flugzeuge = {plane|fly}
+ die Fahrkarte, Fahrkarten = {ticket|billett}
+ das Gleis, Gleise = {platform, track|spor}
+ die Verspätung, Verspätungen = {delay|forsinkelse}
+ der Anschluss, Anschlüsse = {connection|forbindelse, korrespondanse}
+ die Abfahrt, Abfahrten = {departure|avgang}
+ die Ankunft, Ankünfte = {arrival|ankomst}
+ der Fahrplan, Fahrpläne = {timetable|rutetabell}
+ der Sitzplatz, Sitzplätze = {seat|sitteplass}
+ der Koffer, Koffer = {suitcase|koffert}
+ umsteigen, steigt um, stieg um, ist umgestiegen = {to change (trains)|å bytte (tog)}
+ einsteigen, steigt ein, stieg ein, ist eingestiegen = {to get on|å gå på, å stige om bord}
+ aussteigen, steigt aus, stieg aus, ist ausgestiegen = {to get off|å gå av}
+ abfahren, fährt ab, fuhr ab, ist abgefahren = {to depart|å dra, å gå (tog)}
+ ankommen, kommt an, kam an, ist angekommen = {to arrive|å komme fram}
+ ausfallen, fällt aus, fiel aus, ist ausgefallen = {to be cancelled|å bli innstilt}
+ warten, wartet, wartete, hat gewartet = {to wait|å vente}
+ pünktlich, pünktlicher, am pünktlichsten = {on time|presis, i rute}
+ schnell, schneller, am schnellsten = {fast|rask}
+ mit #prep = {with|med}
+ nach #prep = {to; after|til; etter}
+ zu #prep = {to|til}
+ seit #prep = {since, for|siden, i}
+ bei #prep = {at, near|hos, ved}
R Auf Gleis sieben = „Achtung auf Gleis sieben! Der ICE 704 nach Hamburg hat heute leider vierzig Minuten Verspätung. Grund dafür ist eine Störung an der Strecke.“\nMarek schaut auf die Uhr. Er will zu seiner Schwester nach Kiel fahren und muss in Hamburg umsteigen. Mit dieser Verspätung bekommt er den Anschluss nicht! Er geht zur Information.\n„Guten Tag, ich fahre nach Kiel, aber mein Zug hat Verspätung. Was kann ich machen?“\nDie Mitarbeiterin sucht im Computer. „Der nächste Zug von Hamburg nach Kiel fährt um 17:21 Uhr von Gleis fünf. Ihre Fahrkarte ist auch für diesen Zug gültig. Und hier ist ein Gutschein für ein Getränk.“\nMarek setzt sich ins Bahnhofscafé und ruft seine Schwester an. „Ich komme eine Stunde später. Holst du mich trotzdem vom Bahnhof ab?“ – „Klar“, sagt sie und lacht. „Ich fahre seit Jahren mit der Bahn. Ich habe schon mit einer Verspätung gerechnet!“
r {“Attention on platform seven! The ICE 704 to Hamburg is unfortunately forty minutes late today. The reason is a fault on the line.”\nMarek looks at his watch. He wants to go to his sister in Kiel and has to change in Hamburg. With this delay he will miss his connection! He goes to the information desk.\n“Hello, I’m going to Kiel, but my train is late. What can I do?”\nThe employee looks it up on the computer. “The next train from Hamburg to Kiel leaves at 17:21 from platform five. Your ticket is valid for that train too. And here’s a voucher for a drink.”\nMarek sits down in the station café and calls his sister. “I’ll be an hour late. Will you still pick me up from the station?” – “Sure,” she says and laughs. “I’ve been travelling by train for years. I was already expecting a delay!”|«Se opp på spor sju! ICE 704 til Hamburg er dessverre førti minutter forsinket i dag. Årsaken er en feil på strekningen.»\nMarek ser på klokka. Han skal til søsteren sin i Kiel og må bytte i Hamburg. Med denne forsinkelsen rekker han ikke det neste toget! Han går til informasjonen.\n«God dag, jeg skal til Kiel, men toget mitt er forsinket. Hva kan jeg gjøre?»\nDen ansatte leter på datamaskinen. «Neste tog fra Hamburg til Kiel går klokka 17.21 fra spor fem. Billetten din gjelder for det toget også. Og her er en kupong til noe å drikke.»\nMarek setter seg på stasjonskafeen og ringer søsteren sin. «Jeg kommer en time senere. Henter du meg på stasjonen likevel?» – «Klart det», sier hun og ler. «Jeg har tatt tog i årevis. Jeg hadde allerede regnet med en forsinkelse!»}
gap[case]: Wir fahren mit ___ U-Bahn. = der & die, der, dem :: {„mit“ + dative; „die U-Bahn“ → „der U-Bahn“.|„mit“ + dativ; „die U-Bahn“ → „der U-Bahn“.}
gap[prep]: Im Sommer fliege ich ___ Italien. = nach & nach, zu, in :: {Countries without an article: „nach“.|Land uten artikkel: „nach“.}
gap[prep]: Am Sonntag fahre ich ___ meiner Schwester. = zu & nach, zu, in :: {To people: „zu“.|Til personer: „zu“.}
gap[case]: Ich wohne seit ___ Jahr in Bonn. (ein) = einem & ein, einen, einem :: {„seit“ + dative: „seit einem Jahr“.|„seit“ + dativ: „seit einem Jahr“.}
mc[voc]: {„Der Zug fällt aus.“ What does that mean?|„Der Zug fällt aus.“ Hva betyr det?} = {The train is not running.|Toget går ikke.} ; {The train is late.|Toget er forsinket.} ; {The train is full.|Toget er fullt.} ; {The train is arriving.|Toget kommer.} :: {„ausfallen“ = to be cancelled. A train that is late „hat Verspätung“.|„ausfallen“ = å bli innstilt. Et tog som er forsinket, „hat Verspätung“.}
de[case]: {I’m going by bus.|Jeg tar bussen.} = Ich fahre mit dem Bus. ; Ich nehme den Bus. :: {Means of transport: „mit“ + dative, so „der Bus“ becomes „mit dem Bus“.|Transportmiddel: „mit“ + dativ, så „der Bus“ blir „mit dem Bus“.}
de[voc]: {The train is twenty minutes late.|Toget er tjue minutter forsinket.} = Der Zug hat zwanzig Minuten Verspätung. ; Der Zug ist zwanzig Minuten verspätet. ; Der Zug hat 20 Minuten Verspätung. :: {In German the train “has” a delay: „Verspätung haben“.|På tysk «har» toget forsinkelse: „Verspätung haben“.}
ord[mod]: Wo muss ich umsteigen = {Where do I have to change?|Hvor må jeg bytte?} :: {The question word comes first, the modal verb „muss“ second, the infinitive „umsteigen“ last.|Spørreordet kommer først, modalverbet „muss“ på andreplass og infinitiven „umsteigen“ til slutt.}
err[case]: Ich komme von *die* Arbeit = der :: {„von“ + dative: „von der Arbeit“.|„von“ + dativ: „von der Arbeit“.}
to[voc]: Wir kommen um acht Uhr an. = {We arrive at eight o'clock.|Vi kommer fram klokka åtte.} ; {We arrive at eight.|Vi ankommer klokka åtte.} ; {We're arriving at eight o'clock.|Vi er framme klokka åtte.} :: {„ankommen“ is separable: the „an“ at the end belongs to the verb – to arrive.|„ankommen“ er løst sammensatt: „an“ til slutt hører til verbet – å komme fram.}
rq: Warum geht Marek zur Information? = Er bekommt seinen Anschluss nicht. ; Er hat keine Fahrkarte. ; Er hat seinen Koffer verloren. ; Er sucht seine Schwester.
rq: Was bekommt Marek von der Bahn? = einen Gutschein für ein Getränk ; eine neue Fahrkarte ; vierzig Euro ; ein Frühstück
= {You can travel by train and bus and deal with delays.|Du kan reise med tog og buss og takle forsinkelser.}

@ a2-04 | Beim Arzt | {Body, symptoms, good advice|Kropp, symptomer, gode råd} | {Health|Helse} | a2.health | g-dativ-pron
! {Say what hurts|Si hva som gjør vondt} ; {Talk to a doctor|Snakke med legen} ; {Give advice with sollen|Gi råd med sollen}
# {What hurts?|Hva gjør vondt?} : {„Mir tut der Kopf weh.“ – literally: the head hurts **to me**. Or with -schmerzen: „Ich habe Kopfschmerzen.“|„Mir tut der Kopf weh.“ – ordrett: hodet gjør vondt **for meg**. Eller med -schmerzen: „Ich habe Kopfschmerzen.“}
# {to me, to you|meg, deg – i dativ} : {Dative pronouns: „mir“, „dir“, „ihm“, „ihr“, „uns“, „euch“, „ihnen/Ihnen“. Many everyday verbs take them: „helfen“, „gefallen“, „gehören“, „danken“.|Dativpronomen: „mir“, „dir“, „ihm“, „ihr“, „uns“, „euch“, „ihnen/Ihnen“. Mange vanlige verb krever dem: „helfen“, „gefallen“, „gehören“, „danken“. Norsk skiller ikke: «meg» er både „mich“ og „mir“.}
# {Advice|Råd} : {Someone else says what to do: „sollen“. „Der Arzt sagt, ich **soll** viel trinken.“ Your own advice: „Du **solltest** zum Arzt gehen.“|Noen andre sier hva du skal gjøre: „sollen“. „Der Arzt sagt, ich **soll** viel trinken.“ Ditt eget råd: „Du **solltest** zum Arzt gehen.“}
# {Sick note|Sykmelding} : {If you are ill you call in sick at work: „sich krankmelden“. From the third day most employers want a „Krankschreibung“ from the doctor.|Er du syk, melder du fra på jobben: „sich krankmelden“. Fra tredje dag vil de fleste arbeidsgivere ha en „Krankschreibung“ fra legen.}
> Mir tut der Rücken weh. = {My back hurts.|Jeg har vondt i ryggen.}
> Seit wann haben Sie Fieber? = {How long have you had a temperature?|Hvor lenge har du hatt feber?}
> Sie sollen dreimal am Tag eine Tablette nehmen. = {You should take one tablet three times a day.|Du skal ta en tablett tre ganger om dagen.}
> Gute Besserung! = {Get well soon!|God bedring!}
> Kannst du mir bitte helfen? = {Can you please help me?|Kan du hjelpe meg, er du snill?}
+ der Kopf, Köpfe = {head|hode}
+ der Rücken, Rücken = {back|rygg}
+ der Bauch, Bäuche = {stomach, belly|mage}
+ der Hals, Hälse = {throat, neck|hals}
+ das Auge, Augen = {eye|øye}
+ das Ohr, Ohren = {ear|øre}
+ der Zahn, Zähne = {tooth|tann}
+ die Hand, Hände = {hand|hånd}
+ der Arm, Arme = {arm|arm}
+ das Bein, Beine = {leg|bein}
+ der Fuß, Füße = {foot|fot}
+ das Fieber = {fever, temperature|feber}
+ der Husten = {cough|hoste}
+ die Erkältung, Erkältungen = {cold|forkjølelse}
+ der Schmerz, Schmerzen = {pain|smerte}
+ die Tablette, Tabletten = {tablet|tablett}
+ das Medikament, Medikamente = {medicine|medisin}
+ das Rezept, Rezepte = {prescription; recipe|resept; oppskrift}
+ die Praxis, Praxen = {doctor's practice|legekontor}
+ die Krankenkasse, Krankenkassen = {health insurance company|sykekasse}
+ gesund, gesünder, am gesündesten = {healthy|frisk, sunn}
+ wehtun, tut weh, tat weh, hat wehgetan = {to hurt|å gjøre vondt}
+ gefallen, gefällt, gefiel, hat gefallen = {to please (= to like)|å falle i smak (= å like)}
+ gehören, gehört, gehörte, hat gehört = {to belong to|å tilhøre}
+ danken, dankt, dankte, hat gedankt = {to thank|å takke}
+ husten, hustet, hustete, hat gehustet = {to cough|å hoste}
+ schlimm, schlimmer, am schlimmsten = {bad, serious|ille, alvorlig}
R In der Praxis = Dr. Engel: Guten Tag, Frau Novak. Was fehlt Ihnen?\nFrau Novak: Mir geht es gar nicht gut. Mir tut der Hals weh, und ich habe seit drei Tagen Fieber.\nDr. Engel: Haben Sie auch Husten?\nFrau Novak: Ja, vor allem nachts. Ich kann kaum schlafen.\nDr. Engel: Machen Sie bitte den Mund auf und sagen Sie „Ah“. – Ja, der Hals ist sehr rot. Jetzt atmen Sie bitte tief ein … Die Lunge ist zum Glück frei.\nFrau Novak: Ist es schlimm?\nDr. Engel: Nein, das ist eine starke Erkältung. Ich verschreibe Ihnen etwas gegen den Husten. Nehmen Sie abends zwanzig Tropfen. Und trinken Sie viel Tee!\nFrau Novak: Darf ich arbeiten?\nDr. Engel: Auf keinen Fall! Sie sollen im Bett bleiben. Ich schreibe Sie bis Freitag krank.\nFrau Novak: Vielen Dank, Herr Doktor.\nDr. Engel: Gute Besserung! Wenn das Fieber am Donnerstag noch da ist, kommen Sie bitte wieder.
r {Dr Engel: Hello, Mrs Novak. What’s the matter?\nMrs Novak: I’m not well at all. My throat hurts, and I’ve had a temperature for three days.\nDr Engel: Do you have a cough too?\nMrs Novak: Yes, especially at night. I can hardly sleep.\nDr Engel: Please open your mouth and say “ah”. – Yes, your throat is very red. Now please breathe in deeply … Luckily your lungs are clear.\nMrs Novak: Is it serious?\nDr Engel: No, it’s a bad cold. I’ll prescribe you something for the cough. Take twenty drops in the evening. And drink lots of tea!\nMrs Novak: Am I allowed to work?\nDr Engel: Certainly not! You should stay in bed. I’ll write you a sick note until Friday.\nMrs Novak: Thank you very much, doctor.\nDr Engel: Get well soon! If you still have a temperature on Thursday, please come back.|Dr. Engel: God dag, fru Novak. Hva feiler det deg?\nFru Novak: Jeg føler meg ikke bra i det hele tatt. Jeg har vondt i halsen, og jeg har hatt feber i tre dager.\nDr. Engel: Har du hoste også?\nFru Novak: Ja, særlig om natta. Jeg får nesten ikke sove.\nDr. Engel: Åpne munnen og si «ah». – Ja, halsen er veldig rød. Trekk pusten dypt … Lungene er heldigvis fine.\nFru Novak: Er det alvorlig?\nDr. Engel: Nei, det er en kraftig forkjølelse. Jeg skriver ut noe mot hosten. Ta tjue dråper om kvelden. Og drikk mye te!\nFru Novak: Får jeg lov til å jobbe?\nDr. Engel: Absolutt ikke! Du skal holde senga. Jeg sykmelder deg til fredag.\nFru Novak: Tusen takk, doktor.\nDr. Engel: God bedring! Hvis du fortsatt har feber på torsdag, må du komme tilbake.}
gap[pron]: ___ tut der Kopf weh. (ich) = Mir & Ich, Mich, Mir :: {„wehtun“ takes the dative: „mir“.|„wehtun“ krever dativ: „mir“.}
gap[pron]: Kannst du ___ helfen? (wir) = uns & wir, uns, unser :: {„helfen“ takes the dative; for „wir“ that is „uns“.|„helfen“ krever dativ; for „wir“ er det „uns“.}
gap[pron]: Das Buch gehört ___. (er) = ihm & er, ihn, ihm :: {„gehören“ + dative: „ihm“.|„gehören“ + dativ: „ihm“.}
gap[mod]: Der Arzt sagt, ich ___ im Bett bleiben. = soll & soll, sollst, sollen :: {Somebody else says so → „sollen“.|Noen andre sier det → „sollen“.}
mc[voc]: {What do you say to someone who is ill?|Hva sier du til en som er syk?} = Gute Besserung! ; Guten Appetit! ; Gute Reise! ; Alles Gute zum Geburtstag! :: {„Gute Besserung!“ literally wishes a good recovery – only said to someone who is ill.|„Gute Besserung!“ er ordrett «god bedring» – sies bare til en som er syk.}
de[voc]: {I have a headache.|Jeg har vondt i hodet.} = Ich habe Kopfschmerzen. ; Mir tut der Kopf weh. ; Ich hab Kopfschmerzen. ; Mein Kopf tut weh. :: {Aches are compounds with „-schmerzen“ and take no article: „Kopfschmerzen haben“.|Smerter er sammensatte ord med „-schmerzen“ og står uten artikkel: „Kopfschmerzen haben“.}
de[pron]: {I like the flat. (gefallen)|Jeg liker leiligheten. (gefallen)} = Die Wohnung gefällt mir. ; Mir gefällt die Wohnung. ; Die Wohnung gefällt mir gut. :: {With „gefallen“ the thing is the subject and the person is in the dative: „mir“, not „ich“.|Med „gefallen“ er tingen subjekt og personen står i dativ: „mir“, ikke „ich“.}
ord[v2]: Seit drei Tagen habe ich Fieber = {I’ve had a temperature for three days.|Jeg har hatt feber i tre dager.} ; Ich habe seit drei Tagen Fieber ; Fieber habe ich seit drei Tagen :: {The time phrase is in first place, so the verb „habe“ comes before „ich“.|Tidsuttrykket står først, så verbet „habe“ kommer før „ich“ – akkurat som på norsk.}
err[pron]: Ich danke *dich* für die Hilfe = dir :: {„danken“ + dative.|„danken“ + dativ.}
to[voc]: Seit wann haben Sie Schmerzen? = {How long have you been in pain?|Hvor lenge har du hatt smerter?} ; {Since when have you been in pain?|Siden når har du hatt vondt?} ; {How long have you had pain?|Hvor lenge har du hatt vondt?} ; {Since when have you had pain?|Siden når har du hatt smerter?} :: {„seit wann“ + present tense: the pain is still there. English needs “have had” or “have been” here.|„seit wann“ + presens: Smertene er der fortsatt. Norsk bruker perfektum her: «har hatt».}
pair[voc]: sehen=das Auge ; hören=das Ohr ; essen=der Mund ; gehen=der Fuß ; schreiben=die Hand
rq: Wie lange soll Frau Novak zu Hause bleiben? = bis Freitag ; bis Donnerstag ; drei Tage ; bis Montag
rq: Was bekommt sie gegen den Husten? = Tropfen ; Tabletten ; einen Tee ; nichts :: „Nehmen Sie abends zwanzig Tropfen.“
= {You can describe symptoms and understand the doctor.|Du kan beskrive symptomer og forstå legen.}

@ a2-05 | Freizeit | {Giving reasons: weil and denn|Begrunne: weil og denn} | {Leisure|Fritid} | a2.leisure | g-weil-dass
! {Say why|Si hvorfor} ; {Give opinions with dass|Si meninger med dass} ; {Talk about leisure plans|Snakke om fritidsplaner}
# {weil sends the verb to the end|weil sender verbet til slutt} : {„Ich bleibe zu Hause, **weil** ich müde **bin**.“ In the weil-part the verb stands at the very end. This is the most typical feature of German.|„Ich bleibe zu Hause, **weil** ich müde **bin**.“ I weil-delen står verbet helt til slutt. Det er noe av det mest typiske ved tysk.}
# {denn – no change|denn – ingen endring} : {„denn“ means the same, but the word order stays normal: „Ich bleibe zu Hause, **denn** ich **bin** müde.“|„denn“ betyr det samme, men ordstillingen er som vanlig: „Ich bleibe zu Hause, **denn** ich **bin** müde.“ – akkurat som norsk «for».}
# {dass|dass} : {After „ich glaube“, „ich finde“, „ich hoffe“: „Ich glaube, **dass** das Spiel um acht **beginnt**.“ Always a comma before „dass“.|Etter „ich glaube“, „ich finde“, „ich hoffe“: „Ich glaube, **dass** das Spiel um acht **beginnt**.“ Alltid komma foran „dass“.}
# {Clubs|Foreninger} : {Germans love their „Verein“: about 600,000 clubs – for football, singing, gardens, even for pigeons.|Tyskere elsker sin „Verein“: rundt 600 000 foreninger – for fotball, sang, hager, til og med for duer.}
> Ich lerne Deutsch, weil ich in Wien arbeite. = {I’m learning German because I work in Vienna.|Jeg lærer tysk fordi jeg jobber i Wien.}
> Ich finde, dass das Spiel spannend war. = {I think the match was exciting.|Jeg synes at kampen var spennende.}
> Hoffentlich regnet es morgen nicht. = {Hopefully it won’t rain tomorrow.|Forhåpentligvis regner det ikke i morgen.}
> Er ist seit einem Jahr im Sportverein. = {He has been in the sports club for a year.|Han har vært i idrettslaget i et år.}
> Wir grillen gern am See. = {We like having barbecues by the lake.|Vi liker å grille ved innsjøen.}
+ die Freizeit = {free time|fritid}
+ der Verein, Vereine = {club, association|forening, lag}
+ das Konzert, Konzerte = {concert|konsert}
+ die Ausstellung, Ausstellungen = {exhibition|utstilling}
+ das Theater, Theater = {theatre|teater}
+ der Ausflug, Ausflüge = {outing, trip|utflukt}
+ der See, Seen = {lake|innsjø}
+ der Wald, Wälder = {forest|skog}
+ der Berg, Berge = {mountain|fjell}
+ das Meer, Meere = {sea|hav}
+ die Mannschaft, Mannschaften = {team|lag}
+ das Training, Trainings = {training|trening}
+ das Buch lesen #phrase = {to read the book|å lese boka}
+ grillen, grillt, grillte, hat gegrillt = {to have a barbecue|å grille}
+ sich ausruhen #verb = {to rest|å hvile seg}
+ gewinnen, gewinnt, gewann, hat gewonnen = {to win|å vinne}
+ glauben, glaubt, glaubte, hat geglaubt = {to believe, to think|å tro}
+ hoffen, hofft, hoffte, hat gehofft = {to hope|å håpe}
+ denken, denkt, dachte, hat gedacht = {to think|å tenke}
+ weil #konj = {because|fordi}
+ denn #konj = {because, for|for}
+ dass #konj = {that|at}
+ hoffentlich #adv = {hopefully|forhåpentligvis}
+ spannend, spannender, am spannendsten = {exciting|spennende}
+ lustig, lustiger, am lustigsten = {funny|morsom}
+ draußen #adv = {outside|ute}
R Warum ich im Chor singe = Mein Name ist Bernd, ich bin 52 und singe seit zwei Jahren in einem Chor. Früher habe ich gedacht, dass ich gar nicht singen kann. In der Schule hat mein Lehrer immer gesagt: „Bernd, du bewegst bitte nur den Mund!“\nDann ist meine Nachbarin Uschi gekommen und hat gesagt, dass ihr Chor Männer sucht. Ich bin nur mitgegangen, weil sie so nett gefragt hat. Aber schon am ersten Abend habe ich gemerkt, dass Singen glücklich macht. Wir treffen uns jeden Mittwoch, und danach gehen wir oft noch etwas trinken.\nIch mag den Chor auch, weil dort ganz verschiedene Menschen zusammenkommen: eine Ärztin, ein Busfahrer, zwei Studentinnen und ein Bäcker. Im Dezember geben wir ein Konzert in der Kirche. Ich bin schon sehr nervös, weil ich zum ersten Mal ein Solo singe. Hoffentlich kommt mein alter Lehrer auch!
r {My name is Bernd, I’m 52 and have been singing in a choir for two years. I used to think that I couldn’t sing at all. At school my teacher always said: “Bernd, please just move your mouth!”\nThen my neighbour Uschi came and said that her choir was looking for men. I only went along because she asked so nicely. But on the very first evening I noticed that singing makes you happy. We meet every Wednesday, and afterwards we often go for a drink.\nI also like the choir because very different people come together there: a doctor, a bus driver, two students and a baker. In December we’re giving a concert in the church. I’m already very nervous because I’m singing a solo for the first time. Hopefully my old teacher will come too!|Jeg heter Bernd, jeg er 52 og har sunget i kor i to år. Før trodde jeg at jeg ikke kunne synge i det hele tatt. På skolen sa læreren min alltid: «Bernd, du får bare bevege munnen!»\nSå kom naboen min Uschi og sa at koret hennes trengte menn. Jeg ble bare med fordi hun spurte så pent. Men allerede den første kvelden merket jeg at man blir glad av å synge. Vi møtes hver onsdag, og etterpå går vi ofte ut og tar noe å drikke.\nJeg liker koret også fordi veldig forskjellige mennesker møtes der: en lege, en bussjåfør, to studenter og en baker. I desember skal vi ha konsert i kirken. Jeg er allerede veldig nervøs fordi jeg skal synge solo for første gang. Forhåpentligvis kommer den gamle læreren min også!}
ord[sub]: Ich bleibe zu Hause, weil ich müde bin = {I’m staying at home because I’m tired.|Jeg blir hjemme fordi jeg er trøtt.} ; Weil ich müde bin, bleibe ich zu Hause :: {Comma before „weil“, and in the weil-part the verb „bin“ goes to the very end.|Komma foran „weil“, og i weil-delen står verbet „bin“ helt til slutt.}
gap[sub]: Sie kommt nicht, weil sie arbeiten ___. = muss & muss, musst, müssen :: {In the weil-part the modal verb comes last of all.|I weil-delen står modalverbet aller sist.}
gap[sub]: Ich glaube, ___ der Film gut ist. = dass & dass, das, weil :: {„dass“ (conjunction) with ss, „das“ (article) with s.|„dass“ (at) med ss, „das“ (artikkel) med s.}
gap[sub]: Wir gehen nicht raus, ___ es heute regnet. = weil & weil, denn, dass :: {„regnet“ stands at the end → „weil“.|„regnet“ står til slutt → „weil“.}
mc[sub]: {What is correct?|Hva er riktig?} = Ich lerne, weil ich eine Prüfung habe. ; Ich lerne, weil ich habe eine Prüfung. ; Ich lerne, weil habe ich eine Prüfung. ; Ich lerne weil, ich eine Prüfung habe. :: {After „weil“ the verb goes to the end: „… weil ich eine Prüfung habe“. The comma stands before „weil“.|Etter „weil“ står verbet til slutt: „… weil ich eine Prüfung habe“. Kommaet står foran „weil“.}
de[sub]: {I’m happy because the sun is shining.|Jeg er glad fordi sola skinner.} = Ich bin glücklich, weil die Sonne scheint. ; Ich bin froh, weil die Sonne scheint. ; Ich bin glücklich, denn die Sonne scheint. ; Ich freue mich, weil die Sonne scheint. :: {After „weil“ the verb „scheint“ goes to the end; with „denn“ the word order stays normal.|Etter „weil“ står verbet „scheint“ til slutt; med „denn“ er ordstillingen som vanlig.}
de[sub]: {I hope that you’re coming.|Jeg håper at du kommer.} = Ich hoffe, dass du kommst. ; Ich hoffe, du kommst. :: {Comma before „dass“, and the verb „kommst“ goes to the end of the dass-part.|Komma foran „dass“, og verbet „kommst“ står til slutt i dass-delen.}
err[sub]: Ich glaube, *das* er heute kommt = dass :: {„dass“ (that) with ss.|„dass“ (at) med ss.}
to[sub]: Ich finde, dass der Film langweilig ist. = {I think that the film is boring.|Jeg synes at filmen er kjedelig.} ; {I think the film is boring.|Jeg synes filmen er kjedelig.} ; {I find the film boring.|Jeg syns filmen er kjedelig.} ; {I think the movie is boring.|Jeg mener at filmen er kjedelig.} :: {„finden, dass …“ gives an opinion: to think, not to find something. The verb „ist“ is at the end.|„finden, dass …“ uttrykker en mening: å synes, ikke å finne noe. Verbet „ist“ står til slutt.}
rq: Warum ist Bernd zuerst mitgegangen? = Uschi hat nett gefragt. ; Er wollte ein Solo singen. ; Er kann sehr gut singen. ; Sein Lehrer hat es gesagt.
rq: Was passiert im Dezember? = Der Chor gibt ein Konzert. ; Bernd hört mit dem Singen auf. ; Der Chor macht eine Reise. ; Uschi singt ein Solo.
= {You can give reasons and opinions with weil, denn and dass.|Du kan begrunne og si meninger med weil, denn og dass.}

@ a2-06 | Verabredungen | {Making plans, if and when|Planlegge, hvis og når} | {Plans|Planer} | a2.plans | g-wenn-als,g-reflexiv
! {Suggest and arrange something|Foreslå og avtale noe} ; {Say if and when with wenn|Si hvis og når med wenn} ; {Use reflexive verbs|Bruke refleksive verb}
# {Suggesting|Foreslå} : {„Wollen wir ins Kino gehen?“ – „Hast du Lust auf ein Eis?“ – „Wie wäre es mit Freitag?“|„Wollen wir ins Kino gehen?“ – „Hast du Lust auf ein Eis?“ – „Wie wäre es mit Freitag?“ – Skal vi …? Har du lyst på …? Hva med …?}
# {wenn|wenn} : {„wenn“ is if **and** when: „**Wenn** das Wetter schön **ist**, gehen wir schwimmen.“ Verb at the end of the first part, then comma, then directly the next verb: „ist, gehen“.|„wenn“ er både hvis **og** når: „**Wenn** das Wetter schön **ist**, gehen wir schwimmen.“ Verbet står til slutt i første del, så komma, så neste verb med en gang: „ist, gehen“.}
# {Reflexive verbs|Refleksive verb} : {„sich treffen“, „sich freuen“, „sich beeilen“: „Ich freue **mich**.“ – „Freust du **dich**?“ – „Wir treffen **uns**.“ – „Sie freut **sich**.“|„sich treffen“, „sich freuen“, „sich beeilen“: „Ich freue **mich**.“ – „Freust du **dich**?“ – „Wir treffen **uns**.“ – „Sie freut **sich**.“ «Seg» er „sich“.}
# {Cancelling|Avlyse} : {„Tut mir leid, ich muss absagen.“ – „Können wir es verschieben?“ In Germany you should be on time: five minutes late is fine, after fifteen send a message.|„Tut mir leid, ich muss absagen.“ – „Können wir es verschieben?“ I Tyskland bør du være presis: Fem minutter for sent går bra, etter femten sender du melding.}
> Hast du am Freitag schon etwas vor? = {Do you have any plans for Friday?|Har du noen planer på fredag?}
> Wenn es regnet, gehen wir ins Museum. = {If it rains, we’ll go to the museum.|Hvis det regner, går vi på museum.}
> Ich freue mich auf das Wochenende. = {I’m looking forward to the weekend.|Jeg gleder meg til helga.}
> Wir treffen uns um sieben vor dem Kino. = {We’re meeting at seven in front of the cinema.|Vi møtes klokka sju foran kinoen.}
> Leider muss ich absagen. = {Unfortunately I have to cancel.|Dessverre må jeg melde avbud.}
+ die Verabredung, Verabredungen = {date, arrangement|avtale}
+ der Vorschlag, Vorschläge = {suggestion|forslag}
+ die Idee, Ideen = {idea|idé}
+ der Plan, Pläne = {plan|plan}
+ die Lust = {desire (Lust haben = to feel like)|lyst}
+ das Restaurant, Restaurants = {restaurant|restaurant}
+ das Eis = {ice cream; ice|is}
+ die Nachricht, Nachrichten = {message; news|melding; nyhet}
+ vorschlagen, schlägt vor, schlug vor, hat vorgeschlagen = {to suggest|å foreslå}
+ absagen, sagt ab, sagte ab, hat abgesagt = {to cancel|å avlyse, å melde avbud}
+ zusagen, sagt zu, sagte zu, hat zugesagt = {to accept (an invitation)|å takke ja}
+ verschieben, verschiebt, verschob, hat verschoben = {to postpone|å utsette}
+ abholen, holt ab, holte ab, hat abgeholt = {to pick up|å hente}
+ mitkommen, kommt mit, kam mit, ist mitgekommen = {to come along|å bli med}
+ sich freuen #verb = {to be happy, to look forward|å glede seg}
+ sich beeilen #verb = {to hurry|å skynde seg}
+ sich treffen #verb = {to meet up|å møtes}
+ wollen, will, wollte, hat gewollt = {to want|å ville}
+ dürfen, darf, durfte, hat gedurft = {to be allowed to|å få lov til}
+ wenn #konj = {if; when|hvis; når}
+ vielleicht #adv = {perhaps|kanskje}
+ natürlich #adv = {of course|selvfølgelig}
+ gleich #adv = {in a moment; equal|straks; lik}
+ schade #adj = {a pity|synd}
+ zuverlässig, zuverlässiger, am zuverlässigsten = {reliable|pålitelig}
R Drei Nachrichten = Hi Nele! Hast du am Samstag schon etwas vor? Im Stadtpark gibt es ein Open-Air-Kino. Der Film fängt um halb zehn an, wenn es dunkel ist. Wollen wir uns um acht treffen und vorher etwas essen? Tickets kosten neun Euro. Liebe Grüße, Tariq\n\nHallo Tariq, was für eine schöne Idee! Ich habe große Lust. Aber ich muss am Samstag bis sieben arbeiten. Wenn ich mich beeile, kann ich um halb neun da sein. Passt das auch? Und darf meine Schwester mitkommen? Sie ist gerade zu Besuch. Nele\n\nKlar, bring sie mit! Dann kaufe ich drei Karten. Halb neun ist kein Problem. Ich mache einen Nudelsalat, und ihr könnt etwas zu trinken mitbringen. Vergesst eure Jacken nicht, abends wird es kalt. Wenn es regnet, fällt das Kino leider aus. Dann kocht ihr einfach bei mir mit. Ich freue mich auf euch! T.
r {Hi Nele! Do you have any plans for Saturday? There’s an open-air cinema in the city park. The film starts at half past nine when it’s dark. Shall we meet at eight and eat something first? Tickets cost nine euros. Love, Tariq\n\nHi Tariq, what a lovely idea! I’d really like to. But I have to work until seven on Saturday. If I hurry, I can be there at half past eight. Is that OK too? And can my sister come along? She’s visiting at the moment. Nele\n\nSure, bring her along! Then I’ll buy three tickets. Half past eight is no problem. I’ll make a pasta salad, and you can bring something to drink. Don’t forget your jackets, it gets cold in the evening. If it rains, the cinema is unfortunately cancelled. Then you’ll just come and cook at my place. I’m looking forward to seeing you! T.|Hei Nele! Har du planer på lørdag? Det er utekino i byparken. Filmen begynner halv ti, når det er mørkt. Skal vi møtes klokka åtte og spise noe først? Billettene koster ni euro. Hilsen Tariq\n\nHei Tariq, så hyggelig idé! Det har jeg veldig lyst til. Men jeg må jobbe til sju på lørdag. Hvis jeg skynder meg, kan jeg være der halv ni. Passer det også? Og kan søsteren min bli med? Hun er på besøk nå. Nele\n\nKlart det, ta henne med! Da kjøper jeg tre billetter. Halv ni er ikke noe problem. Jeg lager en pastasalat, og dere kan ta med noe å drikke. Ikke glem jakkene, det blir kaldt om kvelden. Hvis det regner, blir kinoen dessverre avlyst. Da kommer dere bare hjem til meg og lager mat. Jeg gleder meg til å se dere! T.}
ord[sub]: Wenn es regnet, bleiben wir zu Hause = {If it rains, we’ll stay at home.|Hvis det regner, blir vi hjemme.} ; Wir bleiben zu Hause, wenn es regnet :: {Verb at the end of the wenn-part, then comma, then the main verb straight away: „regnet, bleiben“.|Verbet til slutt i wenn-delen, så komma, så hovedverbet med en gang: „regnet, bleiben“.}
gap[pron]: Ich freue ___ auf den Urlaub. = mich & mich, mir, sich :: {„sich freuen“: ich freue mich.|„sich freuen“: ich freue mich.}
gap[pron]: Wir treffen ___ um acht. = uns & uns, sich, mich :: {„sich treffen“ is reflexive; the pronoun for „wir“ is „uns“.|„sich treffen“ er refleksivt; pronomenet til „wir“ er „uns“.}
gap[pron]: Er beeilt ___ nie! = sich & sich, ihn, ihm :: {3rd person: „sich“.|3. person: „sich“.}
gap[sub]: Wenn ich Zeit ___, rufe ich dich an. = habe & habe, hat, haben :: {Verb at the end of the wenn-part.|Verbet til slutt i wenn-delen.}
mc[voc]: {How do you suggest something?|Hvordan foreslår du noe?} = Wollen wir ins Kino gehen? ; Du musst ins Kino gehen. ; Warst du im Kino? ; Das Kino ist zu. :: {„Wollen wir …?“ is a suggestion: shall we …? „Du musst“ would be an order.|„Wollen wir …?“ er et forslag: Skal vi …? „Du musst“ ville vært en ordre.}
mc[voc]: {You can’t come. What do you do politely?|Du kan ikke komme. Hva gjør du høflig?} = Ich muss leider absagen. ; Ich will nicht. ; Ich sage zu. ; Komm gleich! :: {„absagen“ = to cancel; „leider“ makes it polite. „zusagen“ is the opposite: to accept.|„absagen“ = å melde avbud; „leider“ gjør det høflig. „zusagen“ er det motsatte: å takke ja.}
de[voc]: {Do you feel like an ice cream?|Har du lyst på en is?} = Hast du Lust auf ein Eis? ; Hast du Lust auf Eis? :: {Fixed expression: „Lust haben auf“ + accusative – „auf ein Eis“.|Fast uttrykk: „Lust haben auf“ + akkusativ – „auf ein Eis“. Norsk «lyst på», tysk „Lust auf“.}
de[pron]: {I’m looking forward to the weekend.|Jeg gleder meg til helga.} = Ich freue mich auf das Wochenende. ; Ich freue mich aufs Wochenende. ; Ich freu mich auf das Wochenende. :: {„sich freuen auf“ + accusative = to look forward to something. „mich“ must not be left out.|„sich freuen auf“ + akkusativ = å glede seg til noe. „mich“ kan ikke utelates.}
err[pron]: Wir freuen *sich* auf dich = uns :: {„wir“ → „uns“.|„wir“ → „uns“.}
to[sub]: Wenn du willst, hole ich dich ab. = {If you want, I'll pick you up.|Hvis du vil, henter jeg deg.} ; {If you like, I'll pick you up.|Om du vil, henter jeg deg.} ; {I'll pick you up if you want.|Jeg henter deg hvis du vil.} :: {The wenn-part comes first, so the main clause starts with the verb: „hole ich“. „abholen“ is separable.|Wenn-delen står først, så hovedsetningen begynner med verbet: „hole ich“. „abholen“ er løst sammensatt.}
rq: Warum kann Nele nicht um acht kommen? = Sie arbeitet bis sieben. ; Sie hat keine Lust. ; Ihre Schwester ist krank. ; Es regnet.
rq: Was passiert, wenn es regnet? = Sie kochen bei Tariq. ; Sie gehen ins Museum. ; Sie sehen den Film im Regen. ; Sie bleiben bei Nele.
= {You can make, accept and cancel arrangements.|Du kan avtale, takke ja og avlyse.}

@ a2-07 | Bank und Post | {Accounts, parcels, polite requests|Konto, pakker, høflige spørsmål} | {Money & post|Penger og post} | a2.money | g-dativ
! {Open an account|Åpne en konto} ; {Send a parcel|Sende en pakke} ; {Say who gets what|Si hvem som får hva}
# {Who gets what?|Hvem får hva?} : {Giving verbs have two objects: the person in the **dative**, the thing in the **accusative**: „Ich schicke **meiner Mutter** **ein Paket**.“|Gi-verb har to objekter: personen i **dativ**, tingen i **akkusativ**: „Ich schicke **meiner Mutter** **ein Paket**.“ Rekkefølgen er som på norsk.}
# {The dative articles|Dativartiklene} : {„der“ and „das“ → „dem“, „die“ → „der“, plural „die“ → „den“ + -n on the noun: „den Kinder**n**“. With ein: „einem“, „einer“.|„der“ og „das“ → „dem“, „die“ → „der“, flertall „die“ → „den“ + -n på substantivet: „den Kinder**n**“. Med ein: „einem“, „einer“.}
# {Polite questions|Høflige spørsmål} : {„Könnten Sie mir bitte helfen?“ – „Ich würde gern ein Konto eröffnen.“|„Könnten Sie mir bitte helfen?“ – „Ich würde gern ein Konto eröffnen.“ – Kunne du …? Jeg vil gjerne …}
# {Never tell anyone|Si det aldri til noen} : {The PIN is secret. A real bank never asks for it by phone or email.|PIN-koden er hemmelig. En ekte bank spør aldri om den på telefon eller e-post.}
> Ich möchte ein Konto eröffnen. = {I’d like to open an account.|Jeg vil gjerne åpne en konto.}
> Ich schicke meiner Oma ein Paket. = {I’m sending my grandma a parcel.|Jeg sender bestemoren min en pakke.}
> Könnten Sie mir bitte helfen? = {Could you please help me?|Kunne du hjelpe meg, er du snill?}
> Hier müssen Sie unterschreiben. = {You have to sign here.|Her må du skrive under.}
> Das Geld ist morgen auf dem Konto. = {The money will be in the account tomorrow.|Pengene er på kontoen i morgen.}
+ das Konto, Konten = {account|konto}
+ der Geldautomat, Geldautomaten = {cash machine, ATM|minibank}
+ die Überweisung, Überweisungen = {bank transfer|overføring}
+ das Bargeld = {cash|kontanter}
+ der Ausweis, Ausweise = {ID card|legitimasjon}
+ das Formular, Formulare = {form|skjema}
+ die Unterschrift, Unterschriften = {signature|underskrift}
+ das Paket, Pakete = {parcel|pakke}
+ der Brief, Briefe = {letter|brev}
+ die Briefmarke, Briefmarken = {stamp|frimerke}
+ der Umschlag, Umschläge = {envelope|konvolutt}
+ der Schalter, Schalter = {counter; switch|skranke; bryter}
+ der Empfänger, Empfänger = {recipient|mottaker}
+ die Gebühr, Gebühren = {fee|gebyr}
+ schicken, schickt, schickte, hat geschickt = {to send|å sende}
+ überweisen, überweist, überwies, hat überwiesen = {to transfer (money)|å overføre}
+ abheben, hebt ab, hob ab, hat abgehoben = {to withdraw (money)|å ta ut (penger)}
+ eröffnen, eröffnet, eröffnete, hat eröffnet = {to open (an account)|å åpne (konto)}
+ unterschreiben, unterschreibt, unterschrieb, hat unterschrieben = {to sign|å skrive under}
+ ausfüllen, füllt aus, füllte aus, hat ausgefüllt = {to fill in|å fylle ut}
+ zeigen, zeigt, zeigte, hat gezeigt = {to show|å vise}
+ erklären, erklärt, erklärte, hat erklärt = {to explain|å forklare}
+ leihen, leiht, lieh, hat geliehen = {to lend; to borrow|å låne (bort)}
+ sparen, spart, sparte, hat gespart = {to save (money)|å spare}
+ sicher, sicherer, am sichersten = {safe, sure|sikker}
+ kostenlos #adj = {free of charge|gratis}
R Das erste Konto = Samira studiert seit zwei Wochen in Göttingen und braucht ein deutsches Konto. Sie geht zur Bank und zeigt der Mitarbeiterin ihren Ausweis.\n„Ich würde gern ein Konto eröffnen. Könnten Sie mir erklären, wie das geht?“\n„Gern. Für Studierende ist das Konto bis zum 28. Geburtstag kostenlos. Ich brauche nur Ihren Ausweis, Ihre Adresse und die Bescheinigung von der Universität.“\nSamira füllt ein langes Formular aus und unterschreibt dreimal. „Wann bekomme ich die Karte?“\n„Wir schicken Ihnen die Karte und die PIN in zwei getrennten Briefen. Das dauert etwa eine Woche. Geben Sie die PIN bitte niemandem!“\n„Und wie bezahle ich meine Miete?“\n„Am besten mit einem Dauerauftrag. Dann überweist die Bank Ihrem Vermieter jeden Monat automatisch das Geld.“\nSamira ist zufrieden. Draußen schreibt sie ihren Eltern eine Nachricht: „Ich habe jetzt ein deutsches Konto. Jetzt fehlt nur noch das Geld!“
r {Samira has been studying in Göttingen for two weeks and needs a German account. She goes to the bank and shows the employee her ID.\n“I’d like to open an account. Could you explain to me how it works?”\n“Of course. For students the account is free until their 28th birthday. I only need your ID, your address and the certificate from the university.”\nSamira fills in a long form and signs three times. “When will I get the card?”\n“We’ll send you the card and the PIN in two separate letters. That takes about a week. Please don’t give the PIN to anyone!”\n“And how do I pay my rent?”\n“Best with a standing order. Then the bank automatically transfers the money to your landlord every month.”\nSamira is pleased. Outside she writes her parents a message: “I’ve got a German account now. Now only the money is missing!”|Samira har studert i Göttingen i to uker og trenger en tysk konto. Hun går til banken og viser legitimasjon til den ansatte.\n«Jeg vil gjerne åpne en konto. Kunne du forklare meg hvordan det fungerer?»\n«Gjerne. For studenter er kontoen gratis til de fyller 28. Jeg trenger bare legitimasjon, adresse og bekreftelsen fra universitetet.»\nSamira fyller ut et langt skjema og skriver under tre ganger. «Når får jeg kortet?»\n«Vi sender deg kortet og PIN-koden i to separate brev. Det tar omtrent en uke. Ikke gi PIN-koden til noen!»\n«Og hvordan betaler jeg husleia?»\n«Helst med et fast betalingsoppdrag. Da overfører banken pengene til utleieren din automatisk hver måned.»\nSamira er fornøyd. Utenfor skriver hun en melding til foreldrene sine: «Nå har jeg en tysk konto. Nå mangler bare pengene!»}
gap[case]: Ich gebe ___ Mann das Formular. (der) = dem & der, den, dem :: {The person gets something → dative: „dem Mann“.|Personen får noe → dativ: „dem Mann“.}
gap[case]: Sie schickt ___ Schwester einen Brief. (ihre) = ihrer & ihre, ihrer, ihren :: {„die Schwester“ in the dative: „ihrer“.|„die Schwester“ i dativ: „ihrer“.}
gap[case]: Wir helfen ___ Kindern. (die) = den & die, den, der :: {Dative plural: „den“ + -n.|Dativ flertall: „den“ + -n.}
gap[case]: Er zeigt dem Polizisten ___ Ausweis. (sein) = seinen & sein, seinen, seinem :: {The thing → accusative: „seinen Ausweis“.|Tingen → akkusativ: „seinen Ausweis“.}
ord[case]: Die Bank schickt Ihnen die Karte = {The bank will send you the card.|Banken sender deg kortet.} ; Die Karte schickt Ihnen die Bank ; Ihnen schickt die Bank die Karte :: {The person in the dative („Ihnen“) usually comes before the thing in the accusative („die Karte“).|Personen i dativ („Ihnen“) kommer som regel før tingen i akkusativ („die Karte“).}
mc[voc]: {What should you never do?|Hva må du aldri gjøre?} = {give someone your PIN|gi noen PIN-koden} ; {sign a form|skrive under på et skjema} ; {withdraw money|ta ut penger} ; {show your ID at the bank|vise legitimasjon i banken} :: {„die PIN“ is secret – a real bank never asks for it. The other things are perfectly normal.|„die PIN“ er hemmelig – en ekte bank ber aldri om den. De andre tingene er helt vanlige.}
de[voc]: {I’d like to open an account.|Jeg vil gjerne åpne en konto.} = Ich möchte ein Konto eröffnen. ; Ich würde gern ein Konto eröffnen. ; Ich möchte gern ein Konto eröffnen. ; Ich würde gerne ein Konto eröffnen. :: {Polite wish: „ich möchte“ or „ich würde gern“, with the infinitive „eröffnen“ at the end.|Høflig ønske: „ich möchte“ eller „ich würde gern“, med infinitiven „eröffnen“ til slutt.}
de[case]: {I’m giving the woman the book.|Jeg gir kvinnen boka.} = Ich gebe der Frau das Buch. ; Ich gebe das Buch der Frau. :: {Who gets it? → dative: „die Frau“ becomes „der Frau“. The thing is in the accusative: „das Buch“.|Hvem får det? → dativ: „die Frau“ blir „der Frau“. Tingen står i akkusativ: „das Buch“.}
err[case]: Ich schreibe *meine* Mutter einen Brief = meiner :: {The person → dative: „meiner Mutter“.|Personen → dativ: „meiner Mutter“.}
to[voc]: Sie müssen hier unterschreiben. = {You have to sign here.|Du må skrive under her.} ; {You must sign here.|De må skrive under her.} ; {You need to sign here.|Dere må skrive under her.} ; {They have to sign here.|De må signere her.} :: {„Sie müssen“ is the polite “you” here (it could also mean “they”). The infinitive „unterschreiben“ is at the end.|„Sie müssen“ er høflig tiltale her (det kunne også bety «de» om flere personer). Infinitiven „unterschreiben“ står til slutt.}
rq: Wie kommt die PIN zu Samira? = in einem eigenen Brief ; per E-Mail ; am Telefon ; zusammen mit der Karte
rq: Was macht ein Dauerauftrag? = Die Bank überweist jeden Monat Geld. ; Man bekommt jeden Monat Geld. ; Das Konto ist kostenlos. ; Man hebt jeden Tag Geld ab.
= {You can deal with the bank and post office and use the dative.|Du kan ordne ting i banken og på posten og bruke dativ.}

@ a2-08 | Kochen | {Recipes, quantities, instructions|Oppskrifter, mengder, instruksjoner} | {Cooking|Matlaging} | a2.cooking | g-satzbau
! {Understand a recipe|Forstå en oppskrift} ; {Explain steps in order|Forklare trinn i rekkefølge} ; {Order the middle of the sentence|Ordne midten av setningen}
# {Recipes use the basic form|Oppskrifter bruker grunnform} : {In recipes the verb stands at the end in its basic form: „Die Zwiebeln klein **schneiden**.“ When you tell a friend, use a request: „**Schneide** die Zwiebeln klein!“|I oppskrifter står verbet til slutt i grunnform: „Die Zwiebeln klein **schneiden**.“ Når du forklarer en venn, bruker du oppfordring: „**Schneide** die Zwiebeln klein!“}
# {Time before place|Tid før sted} : {In the middle of the sentence the order is usually **time – reason – manner – place**: „Wir kochen heute zusammen in der Küche.“ In English the place comes first!|Midt i setningen er rekkefølgen som oftest **tid – grunn – måte – sted**: „Wir kochen heute zusammen in der Küche.“ På norsk kommer stedet ofte før tiden – pass på!}
# {man|man} : {„man“ = you, one, people in general: „Man braucht drei Eier.“ The verb is like with „er“.|„man“ = man: „Man braucht drei Eier.“ Verbet er som ved „er“.}
# {Bread land|Brødlandet} : {Germany has more than 3,000 kinds of bread. In the evening many families eat cold „Abendbrot“: bread, cheese, sausage and gherkins.|Tyskland har over 3000 brødslag. Om kvelden spiser mange familier kald „Abendbrot“: brød, ost, pølse og sylteagurk.}
> Zuerst schneidet man die Zwiebeln klein. = {First you chop the onions.|Først hakker man løken.}
> Das Wasser muss kochen. = {The water has to boil.|Vannet må koke.}
> Gib noch etwas Salz dazu! = {Add a bit more salt!|Ha i litt mer salt!}
> Der Kuchen muss vierzig Minuten in den Ofen. = {The cake has to go in the oven for forty minutes.|Kaka må stå i ovnen i førti minutter.}
> Guten Appetit! = {Enjoy your meal!|Vel bekomme! / God appetitt!}
+ die Zwiebel, Zwiebeln = {onion|løk}
+ das Salz = {salt|salt}
+ der Pfeffer = {pepper|pepper}
+ das Mehl = {flour|mel}
+ das Öl, Öle = {oil|olje}
+ die Nudel, Nudeln = {noodle, pasta|pasta, nudel}
+ der Reis = {rice|ris}
+ die Suppe, Suppen = {soup|suppe}
+ der Salat, Salate = {salad|salat}
+ die Wurst, Würste = {sausage|pølse}
+ der Topf, Töpfe = {pot|gryte}
+ die Pfanne, Pfannen = {frying pan|stekepanne}
+ das Messer, Messer = {knife|kniv}
+ die Gabel, Gabeln = {fork|gaffel}
+ der Löffel, Löffel = {spoon|skje}
+ der Teller, Teller = {plate|tallerken}
+ der Ofen, Öfen = {oven, stove|ovn}
+ die Zutat, Zutaten = {ingredient|ingrediens}
+ schneiden, schneidet, schnitt, hat geschnitten = {to cut|å skjære}
+ braten, brät, briet, hat gebraten = {to fry|å steke}
+ backen, backt, backte, hat gebacken = {to bake|å bake}
+ mischen, mischt, mischte, hat gemischt = {to mix|å blande}
+ probieren, probiert, probierte, hat probiert = {to try, to taste|å prøve, å smake}
+ scharf, schärfer, am schärfsten = {hot, spicy; sharp|sterk; skarp}
+ süß, süßer, am süßesten = {sweet|søt}
+ frisch, frischer, am frischesten = {fresh|fersk}
+ man #pron = {one, you (in general)|man}
R Omas Kartoffelsuppe = Meine Oma hat für jeden Tag ein Rezept, aber ihre Kartoffelsuppe ist die beste der Welt. So geht sie:\nFür vier Personen braucht man ein Kilo Kartoffeln, zwei Karotten, eine Zwiebel, einen Liter Gemüsebrühe, etwas Sahne, Salz und Pfeffer. Zuerst schält man die Kartoffeln und Karotten und schneidet sie in kleine Stücke. Dann brät man die Zwiebel in einem großen Topf mit etwas Butter an. Danach gibt man das Gemüse und die Brühe dazu und kocht alles zwanzig Minuten.\nJetzt kommt Omas Geheimnis: Sie püriert nur die Hälfte der Suppe. So bleibt sie cremig, hat aber noch Stücke. Zum Schluss rührt sie die Sahne unter und probiert. „Salz fehlt immer“, sagt sie jedes Mal.\nDazu gibt es Würstchen und frisches Brot. Am nächsten Tag schmeckt die Suppe übrigens noch besser – wenn noch etwas da ist!
r {My grandma has a recipe for every day, but her potato soup is the best in the world. This is how it works:\nFor four people you need a kilo of potatoes, two carrots, an onion, a litre of vegetable stock, a little cream, salt and pepper. First you peel the potatoes and carrots and cut them into small pieces. Then you fry the onion in a large pot with a little butter. After that you add the vegetables and the stock and cook everything for twenty minutes.\nNow comes Grandma’s secret: she purées only half of the soup. That way it stays creamy but still has pieces in it. At the end she stirs in the cream and tastes it. “It always needs salt,” she says every time.\nIt’s served with sausages and fresh bread. By the way, the soup tastes even better the next day – if there is any left!|Bestemoren min har en oppskrift for hver dag, men potetsuppa hennes er den beste i verden. Slik gjør du:\nTil fire personer trenger man en kilo poteter, to gulrøtter, en løk, en liter grønnsaksbuljong, litt fløte, salt og pepper. Først skreller man potetene og gulrøttene og skjærer dem i små biter. Så freser man løken i en stor gryte med litt smør. Deretter har man i grønnsakene og buljongen og koker alt i tjue minutter.\nNå kommer bestemors hemmelighet: Hun moser bare halvparten av suppa. Da blir den kremet, men har fortsatt biter. Til slutt rører hun inn fløten og smaker. «Det mangler alltid salt», sier hun hver gang.\nTil suppa er det pølser og ferskt brød. Dagen etter smaker suppa forresten enda bedre – hvis det er noe igjen!}
gap[voc]: Zuerst ___ man die Zwiebeln klein. (schneiden) = schneidet & schneidet, schneide, schneiden :: {„man“ → like „er“: „schneidet“.|„man“ → som „er“: „schneidet“.}
mc[v2]: {Which order is right?|Hvilken rekkefølge er riktig?} = Wir essen heute im Garten. ; Wir essen im Garten heute. ; Wir heute essen im Garten. ; Wir im Garten essen heute. :: {Time before place: „heute im Garten“.|Tid før sted: „heute im Garten“.}
ord[v2]: Wir kochen heute zusammen in der Küche = {We’re cooking together in the kitchen today.|Vi lager mat sammen på kjøkkenet i dag.} ; Heute kochen wir zusammen in der Küche ; Wir kochen heute in der Küche zusammen ; In der Küche kochen wir heute zusammen ; Zusammen kochen wir heute in der Küche :: {Usually time before manner before place: „heute – zusammen – in der Küche“. The verb is second.|Som oftest tid før måte før sted: „heute – zusammen – in der Küche“. Verbet står på andreplass.}
pair[voc]: die Zwiebel=schneiden ; das Wasser=kochen ; der Kuchen=backen ; das Ei=braten ; der Salat=mischen
mc[voc]: {You eat soup with …|Suppe spiser man med …} = einem Löffel ; einer Gabel ; einem Messer ; einer Pfanne :: {„der Löffel“ = spoon; „mit“ + dative gives „mit einem Löffel“.|„der Löffel“ = skje; „mit“ + dativ gir „mit einem Löffel“.}
de[voc]: {Enjoy your meal!|God appetitt!} = Guten Appetit! ; Mahlzeit! ; Lass es dir schmecken! :: {Fixed wish before eating: „Guten Appetit!“ – accusative, because „Ich wünsche …“ is understood.|Fast ønske før maten: „Guten Appetit!“ – akkusativ, fordi „Ich wünsche …“ er underforstått.}
de[v2]: {You need three eggs. (man)|Man trenger tre egg.} = Man braucht drei Eier. :: {„man“ takes the verb form of „er“: „braucht“. The plural of „das Ei“ is „Eier“.|„man“ får samme verbform som „er“: „braucht“. Flertall av „das Ei“ er „Eier“.}
err[v2]: Man *brauchen* drei Eier = braucht :: {„man“ + singular.|„man“ + entall.}
gap[case]: Der Kuchen kommt in ___ Ofen. = den & der, den, dem :: {Where to? → accusative.|Hvor hen? → akkusativ.}
to[voc]: Die Suppe ist mir zu scharf. = {The soup is too hot for me.|Suppa er for sterk for meg.} ; {The soup is too spicy for me.|Suppen er for sterk for meg.} :: {„mir“ (dative) + „zu“ + adjective = too … for me. „scharf“ is hot as in spicy, not as in warm.|„mir“ (dativ) + „zu“ + adjektiv = for … for meg. „scharf“ betyr sterk på smak, ikke varm.}
rq: Was ist Omas Geheimnis? = Sie püriert nur die Hälfte. ; Sie nimmt viel Salz. ; Sie kocht die Suppe zwei Tage. ; Sie nimmt keine Sahne.
rq: Was sagt Oma jedes Mal? = „Salz fehlt immer.“ ; „Guten Appetit!“ ; „Die Suppe ist zu scharf.“ ; „Morgen gibt es Brot.“
= {You can follow a recipe and explain steps in the right order.|Du kan følge en oppskrift og forklare trinn i riktig rekkefølge.}

@ a2-09 | Reisen und Hotel | {Booking, complaining, describing|Bestille, klage, beskrive} | {Travel|Reise} | a2.travel | g-adj-best,g-adj-unbest
! {Book a room|Bestille rom} ; {Describe with adjectives|Beskrive med adjektiv} ; {Complain politely|Klage høflig}
# {Booking|Bestille} : {„Haben Sie noch ein Doppelzimmer vom 3. bis zum 6. Mai frei?“ – „Mit Frühstück?“ – „Auf welchen Namen?“|„Haben Sie noch ein Doppelzimmer vom 3. bis zum 6. Mai frei?“ – „Mit Frühstück?“ – „Auf welchen Namen?“ – Har dere …? Med frokost? Hvilket navn?}
# {Endings after der, die, das|Endelser etter der, die, das} : {After „der/die/das“ the adjective ends in **-e** in the basic forms: „der große Koffer“, „die nette Frau“, „das kleine Zimmer“. In **all** changed forms and in the plural: **-en**: „den großen Koffer“, „die kleinen Zimmer“.|Etter „der/die/das“ slutter adjektivet på **-e** i grunnformene: „der große Koffer“, „die nette Frau“, „das kleine Zimmer“. I **alle** endrede former og i flertall: **-en**: „den großen Koffer“, „die kleinen Zimmer“.}
# {Endings after ein|Endelser etter ein} : {„ein“ doesn’t show the gender, so the adjective does: „ein groß**er** Koffer“, „ein klein**es** Zimmer“, „eine nett**e** Frau“.|„ein“ viser ikke kjønnet, derfor gjør adjektivet det: „ein groß**er** Koffer“, „ein klein**es** Zimmer“, „eine nett**e** Frau“. Sammenlign med norsk «et lite rom».}
# {Complaining|Klage} : {Stay friendly but clear: „Entschuldigung, in meinem Zimmer funktioniert die Heizung nicht. Könnten Sie das bitte prüfen?“|Vær vennlig, men tydelig: „Entschuldigung, in meinem Zimmer funktioniert die Heizung nicht. Könnten Sie das bitte prüfen?“}
> Ich habe ein Zimmer reserviert. = {I have booked a room.|Jeg har bestilt et rom.}
> Wir suchen ein ruhiges Hotel am Meer. = {We’re looking for a quiet hotel by the sea.|Vi leter etter et rolig hotell ved sjøen.}
> Der kleine Balkon hat eine schöne Aussicht. = {The small balcony has a beautiful view.|Den lille balkongen har fin utsikt.}
> Die Heizung funktioniert nicht. = {The heating doesn’t work.|Varmen virker ikke.}
> Ist das Frühstück inklusive? = {Is breakfast included?|Er frokost inkludert?}
+ die Reise, Reisen = {journey, trip|reise}
+ der Urlaub, Urlaube = {holiday, vacation|ferie}
+ das Hotel, Hotels = {hotel|hotell}
+ das Einzelzimmer, Einzelzimmer = {single room|enkeltrom}
+ das Doppelzimmer, Doppelzimmer = {double room|dobbeltrom}
+ die Rezeption, Rezeptionen = {reception|resepsjon}
+ die Aussicht, Aussichten = {view|utsikt}
+ der Strand, Strände = {beach|strand}
+ das Gepäck = {luggage|bagasje}
+ der Reisepass, Reisepässe = {passport|pass}
+ die Heizung, Heizungen = {heating|varme, oppvarming}
+ das Handtuch, Handtücher = {towel|håndkle}
+ die Dusche, Duschen = {shower|dusj}
+ die Übernachtung, Übernachtungen = {overnight stay|overnatting}
+ die Beschwerde, Beschwerden = {complaint|klage}
+ reisen, reist, reiste, ist gereist = {to travel|å reise}
+ buchen, bucht, buchte, hat gebucht = {to book|å bestille}
+ reservieren, reserviert, reservierte, hat reserviert = {to reserve|å reservere}
+ funktionieren, funktioniert, funktionierte, hat funktioniert = {to work (function)|å virke, å fungere}
+ sich beschweren #verb = {to complain|å klage}
+ übernachten, übernachtet, übernachtete, hat übernachtet = {to stay overnight|å overnatte}
+ sauber, sauberer, am saubersten = {clean|ren}
+ schmutzig, schmutziger, am schmutzigsten = {dirty|skitten}
+ laut, lauter, am lautesten = {loud, noisy|høylytt, bråkete}
+ freundlich, freundlicher, am freundlichsten = {friendly|vennlig}
+ inklusive #prep = {included|inkludert}
R Eine Bewertung = „Schöner Ort, schwieriges Zimmer“ – drei von fünf Sternen\nWir haben im Mai vier Nächte in diesem kleinen Hotel auf Rügen übernachtet. Die Lage ist wunderbar: Der lange Strand liegt nur zwei Minuten entfernt, und vom Frühstücksraum hat man eine herrliche Aussicht auf das blaue Meer. Auch die junge Frau an der Rezeption war sehr freundlich und hat uns gute Tipps gegeben.\nLeider war unser Zimmer weniger schön. Es lag direkt über der lauten Küche, und morgens um fünf hat dort schon jemand gearbeitet. Außerdem hat die alte Heizung nicht funktioniert, und im Bad gab es nur ein einziges Handtuch. Wir haben uns beschwert, und am nächsten Tag haben wir ein ruhiges Zimmer bekommen – ohne einen höheren Preis. Das war fair!\nDas reiche Frühstück mit frischem Fisch und warmen Brötchen können wir empfehlen. Unser Tipp: Fragen Sie nach einem Zimmer im neuen Haus.
r {“Beautiful place, difficult room” – three out of five stars\nIn May we stayed four nights at this small hotel on Rügen. The location is wonderful: the long beach is only two minutes away, and from the breakfast room you have a magnificent view of the blue sea. The young woman at reception was also very friendly and gave us good tips.\nUnfortunately our room was less nice. It was right above the noisy kitchen, and at five in the morning someone was already working there. Besides, the old heating didn’t work, and there was only one single towel in the bathroom. We complained, and the next day we got a quiet room – without a higher price. That was fair!\nWe can recommend the generous breakfast with fresh fish and warm rolls. Our tip: ask for a room in the new building.|«Fint sted, vanskelig rom» – tre av fem stjerner\nI mai overnattet vi fire netter på dette lille hotellet på Rügen. Beliggenheten er fantastisk: Den lange stranda ligger bare to minutter unna, og fra frokostsalen har man en praktfull utsikt over det blå havet. Den unge kvinnen i resepsjonen var også veldig vennlig og ga oss gode tips.\nDessverre var rommet vårt mindre fint. Det lå rett over det bråkete kjøkkenet, og klokka fem om morgenen jobbet det allerede noen der. Dessuten virket ikke det gamle varmeanlegget, og på badet var det bare ett eneste håndkle. Vi klaget, og dagen etter fikk vi et rolig rom – uten høyere pris. Det var rettferdig!\nDen rikelige frokosten med fersk fisk og varme rundstykker kan vi anbefale. Tipset vårt: Spør etter et rom i det nye huset.}
gap[adj]: Der ___ Koffer ist schwer. (groß) = große & große, großer, großen :: {After „der“ in the nominative: -e.|Etter „der“ i nominativ: -e.}
gap[adj]: Ich nehme den ___ Koffer. (groß) = großen & große, großer, großen :: {Accusative masculine: always -en.|Akkusativ hankjønn: alltid -en.}
gap[adj]: Das ist ein ___ Zimmer. (klein) = kleines & kleine, kleiner, kleines :: {„das Zimmer“ → after „ein“: -es.|„das Zimmer“ → etter „ein“: -es.}
gap[adj]: Wir haben eine ___ Wohnung gefunden. (schön) = schöne & schöne, schöner, schönen :: {„die Wohnung“ is feminine: after „eine“ the adjective ends in -e, also in the accusative.|„die Wohnung“ er hunkjønn: Etter „eine“ slutter adjektivet på -e, også i akkusativ.}
mc[adj]: {What is correct?|Hva er riktig?} = ein neuer Film ; ein neue Film ; ein neues Film ; eine neuer Film :: {„der Film“ → „ein neuer Film“.|„der Film“ → „ein neuer Film“.}
mc[voc]: {How do you complain politely?|Hvordan klager du høflig?} = Entschuldigung, die Dusche funktioniert nicht. Könnten Sie das prüfen? ; Das Hotel ist schlecht! ; Reparieren Sie das sofort! ; Ich bezahle nicht! :: {Polite: „Entschuldigung“ first, the problem stated calmly, then a question with „Könnten Sie …?“.|Høflig: først „Entschuldigung“, så problemet sagt rolig, så et spørsmål med „Könnten Sie …?“.}
de[voc]: {Is breakfast included?|Er frokosten inkludert?} = Ist das Frühstück inklusive? ; Ist das Frühstück dabei? ; Ist Frühstück inklusive? ; Ist das Frühstück im Preis inbegriffen? :: {Question: the verb „ist“ comes first. „das Frühstück“ usually keeps its article; „inklusive“ = included.|Spørsmål: Verbet „ist“ kommer først. „das Frühstück“ har som regel artikkel; „inklusive“ = inkludert.}
de[adj]: {We have a quiet room.|Vi har et rolig rom.} = Wir haben ein ruhiges Zimmer. :: {„das Zimmer“ is neuter and „ein“ does not show it, so the adjective does: „ruhiges“.|„das Zimmer“ er intetkjønn, og „ein“ viser det ikke, så adjektivet gjør det: „ruhiges“.}
ord[past]: Wir haben ein schönes Hotel gefunden = {We found a nice hotel.|Vi fant et fint hotell.} ; Ein schönes Hotel haben wir gefunden :: {„haben“ is second, the participle „gefunden“ last; the object with its adjective stands in between.|„haben“ står på andreplass, partisippet „gefunden“ sist; objektet med adjektivet står imellom.}
err[adj]: Die *nettes* Frau hilft uns = nette :: {After „die“ in the nominative the adjective ends in -e: „die nette Frau“. -es belongs to neuter nouns: „ein nettes Kind“.|Etter „die“ i nominativ slutter adjektivet på -e: „die nette Frau“. -es hører til intetkjønn: „ein nettes Kind“.}
to[voc]: Das Zimmer war laut und schmutzig. = {The room was noisy and dirty.|Rommet var bråkete og skittent.} ; {The room was loud and dirty.|Rommet var støyende og skittent.} :: {Said of a room, „laut“ means noisy. „war“ is the past of „sein“.|Om et rom betyr „laut“ bråkete. „war“ er preteritum av „sein“.}
rq: Warum war das erste Zimmer laut? = Es lag über der Küche. ; Es lag am Strand. ; Die Nachbarn hatten eine Party. ; Die Heizung war laut.
rq: Was hat das Hotel nach der Beschwerde gemacht? = Sie haben ein anderes Zimmer bekommen. ; Sie mussten mehr bezahlen. ; Nichts. ; Sie haben Geld bekommen.
= {You can book, describe and complain – with the right adjective endings.|Du kan bestille, beskrive og klage – med riktige adjektivendelser.}

@ a2-10 | Telefon und Internet | {Calling, messages, technical problems|Ringe, meldinger, tekniske problemer} | {Phone & internet|Telefon og internett} | a2.phone | g-indir-fragen
! {Make a phone call|Ringe noen} ; {Describe a technical problem|Beskrive et teknisk problem} ; {Ask indirect questions|Stille indirekte spørsmål}
# {On the phone|På telefonen} : {Germans answer with their surname: „Becker.“ You say: „Guten Tag, hier ist Maxim.“ – „Kann ich bitte mit Frau Becker sprechen?“ At the end: „Auf Wiederhören!“ (until we hear each other again).|Tyskere svarer med etternavnet: „Becker.“ Du sier: „Guten Tag, hier ist Maxim.“ – „Kann ich bitte mit Frau Becker sprechen?“ Til slutt: „Auf Wiederhören!“ (til vi høres igjen).}
# {Indirect questions|Indirekte spørsmål} : {More polite than a direct question: „Können Sie mir sagen, **wann** Frau Becker wieder da **ist**?“ The verb goes to the end. For yes/no questions: „**ob**“ – „Ich weiß nicht, ob er Zeit hat.“|Høfligere enn et direkte spørsmål: „Können Sie mir sagen, **wann** Frau Becker wieder da **ist**?“ Verbet går til slutt. Ved ja/nei-spørsmål: „**ob**“ – „Ich weiß nicht, ob er Zeit hat.“ – akkurat som norsk «om».}
# {Problems|Problemer} : {„Das WLAN funktioniert nicht.“ – „Der Akku ist leer.“ – „Ich habe keinen Empfang.“ – „Haben Sie den Router schon neu gestartet?“|„Das WLAN funktioniert nicht.“ – „Der Akku ist leer.“ – „Ich habe keinen Empfang.“ – „Haben Sie den Router schon neu gestartet?“}
# {False friends|Falske venner} : {„das Handy“ is a mobile phone – the word only exists in German! „bekommen“ means to get, not to become.|„das Handy“ er en mobil – ordet finnes bare på tysk! „bekommen“ betyr å få, og „Öl“ er olje, ikke øl (det heter „Bier“).}
> Kann ich bitte mit Frau Becker sprechen? = {Can I speak to Mrs Becker, please?|Kan jeg få snakke med fru Becker?}
> Das WLAN funktioniert leider nicht. = {Unfortunately the wifi doesn’t work.|Trådløst nett virker dessverre ikke.}
> Können Sie mir sagen, wann er kommt? = {Can you tell me when he is coming?|Kan du si meg når han kommer?}
> Ich weiß nicht, ob sie zu Hause ist. = {I don’t know if she is at home.|Jeg vet ikke om hun er hjemme.}
> Rufen Sie bitte später noch einmal an. = {Please call again later.|Ring igjen senere, er du snill.}
+ das Internet = {internet|internett}
+ das WLAN, WLANs = {wifi|trådløst nett}
+ das Passwort, Passwörter = {password|passord}
+ der Akku, Akkus = {(rechargeable) battery|batteri}
+ das Ladekabel, Ladekabel = {charging cable|ladekabel}
+ der Empfang = {reception|dekning, mottak}
+ der Anruf, Anrufe = {call|oppringning}
+ die E-Mail, E-Mails = {email|e-post}
+ der Drucker, Drucker = {printer|skriver}
+ der Bildschirm, Bildschirme = {screen|skjerm}
+ die Datei, Dateien = {file|fil}
+ der Vertrag, Verträge = {contract|kontrakt, avtale}
+ der Kundendienst, Kundendienste = {customer service|kundeservice}
+ das Problem, Probleme = {problem|problem}
+ der Techniker, Techniker = {technician|tekniker}
+ zurückrufen, ruft zurück, rief zurück, hat zurückgerufen = {to call back|å ringe tilbake}
+ ausrichten, richtet aus, richtete aus, hat ausgerichtet = {to pass on (a message)|å gi beskjed}
+ speichern, speichert, speicherte, hat gespeichert = {to save (data)|å lagre}
+ löschen, löscht, löschte, hat gelöscht = {to delete|å slette}
+ herunterladen, lädt herunter, lud herunter, hat heruntergeladen = {to download|å laste ned}
+ neu starten, startet neu, startete neu, hat neu gestartet = {to restart|å starte på nytt}
+ bekommen, bekommt, bekam, hat bekommen = {to get, to receive|å få}
+ ob #konj = {whether, if|om}
+ besetzt #adj = {engaged, busy; occupied|opptatt}
+ erreichbar #adj = {reachable, available|tilgjengelig}
R Ein Anruf beim Kundendienst = Computerstimme: Herzlich willkommen beim Kundendienst von Nordnetz. Bitte warten Sie. Alle Leitungen sind besetzt.\nHerr Adeyemi: Schon wieder warten …\nJasmin: Nordnetz Kundendienst, mein Name ist Jasmin Roth. Was kann ich für Sie tun?\nHerr Adeyemi: Guten Tag, Adeyemi hier. Mein Internet funktioniert seit gestern Abend nicht mehr.\nJasmin: Das tut mir leid. Können Sie mir sagen, welche Lampen am Router leuchten?\nHerr Adeyemi: Eine rote und eine grüne.\nJasmin: Haben Sie den Router schon neu gestartet?\nHerr Adeyemi: Ja, dreimal. Ich weiß nicht, ob das Kabel kaputt ist.\nJasmin: Ich prüfe die Leitung. Einen Moment, bitte … Ja, hier ist eine Störung in Ihrer Straße. Unsere Techniker arbeiten schon daran.\nHerr Adeyemi: Wissen Sie, wie lange das noch dauert? Ich arbeite zu Hause!\nJasmin: Wahrscheinlich bis heute um 16 Uhr. Wir schicken Ihnen eine SMS, wenn alles wieder läuft. Und für den Ausfall bekommen Sie fünf Euro zurück.\nHerr Adeyemi: Gut, danke. Auf Wiederhören!
r {Computer voice: Welcome to Nordnetz customer service. Please wait. All lines are busy.\nMr Adeyemi: Waiting again …\nJasmin: Nordnetz customer service, my name is Jasmin Roth. What can I do for you?\nMr Adeyemi: Hello, Adeyemi here. My internet hasn’t been working since yesterday evening.\nJasmin: I’m sorry about that. Can you tell me which lights are on on the router?\nMr Adeyemi: A red one and a green one.\nJasmin: Have you already restarted the router?\nMr Adeyemi: Yes, three times. I don’t know whether the cable is broken.\nJasmin: I’ll check the line. One moment, please … Yes, there’s a fault in your street. Our technicians are already working on it.\nMr Adeyemi: Do you know how long it will take? I work at home!\nJasmin: Probably until 4 pm today. We’ll send you a text when everything is working again. And you’ll get five euros back for the outage.\nMr Adeyemi: Good, thank you. Goodbye!|Datastemme: Velkommen til kundeservice hos Nordnetz. Vennligst vent. Alle linjer er opptatt.\nHerr Adeyemi: Vente igjen …\nJasmin: Nordnetz kundeservice, mitt navn er Jasmin Roth. Hva kan jeg hjelpe deg med?\nHerr Adeyemi: God dag, dette er Adeyemi. Internett har ikke virket siden i går kveld.\nJasmin: Det var leit. Kan du si meg hvilke lamper som lyser på ruteren?\nHerr Adeyemi: En rød og en grønn.\nJasmin: Har du startet ruteren på nytt?\nHerr Adeyemi: Ja, tre ganger. Jeg vet ikke om kabelen er ødelagt.\nJasmin: Jeg sjekker linja. Et øyeblikk … Ja, det er en feil i gata di. Teknikerne våre jobber allerede med den.\nHerr Adeyemi: Vet du hvor lenge det varer? Jeg jobber hjemme!\nJasmin: Sannsynligvis til klokka 16 i dag. Vi sender deg en SMS når alt virker igjen. Og du får fem euro tilbake for avbruddet.\nHerr Adeyemi: Fint, takk. Ha det!}
ord[sub]: Ich weiß nicht, ob er Zeit hat = {I don’t know if he has time.|Jeg vet ikke om han har tid.} ; Ob er Zeit hat, weiß ich nicht :: {Yes/no question inside a sentence: „ob“, and the verb „hat“ goes to the end.|Ja/nei-spørsmål inne i en setning: „ob“ (norsk «om»), og verbet „hat“ står til slutt.}
gap[sub]: Können Sie mir sagen, wo der Bahnhof ___? = ist / liegt & ist, sind, sein :: {Indirect question → verb at the end.|Indirekte spørsmål → verbet til slutt.}
gap[sub]: Ich weiß nicht, ___ sie kommt. (ja oder nein?) = ob & ob, dass, wenn :: {Yes or no? → „ob“.|Ja eller nei? → „ob“.}
mc[voc]: {How do you say goodbye on the phone?|Hvordan sier du ha det på telefonen?} = Auf Wiederhören! ; Auf Wiedersehen! ; Guten Appetit! ; Bis gestern! :: {On the phone you only hear each other: „Auf Wiederhören“. „Auf Wiedersehen“ is for people you can see.|På telefonen bare hører man hverandre: „Auf Wiederhören“. „Auf Wiedersehen“ sier man til folk man ser.}
mc[voc]: {What is a „Handy“?|Hva er et „Handy“?} = {a mobile phone|en mobiltelefon} ; {a handbag|en håndveske} ; {a craftsman|en håndverker} ; {a glove|en hanske} :: {„das Handy“ looks English but is a German word for a mobile phone.|„das Handy“ ser engelsk ut, men er et tysk ord for mobiltelefon.}
de[voc]: {The battery is flat.|Batteriet er tomt.} = Der Akku ist leer. ; Die Batterie ist leer. ; Mein Akku ist leer. :: {A rechargeable battery is „der Akku“; when it has run out, German calls it „leer“ (empty), not “flat”.|Et oppladbart batteri heter „der Akku“; når det er utladet, er det „leer“ (tomt) – som på norsk.}
de[voc]: {Can I speak to Mr Weber, please?|Kan jeg få snakke med herr Weber?} = Kann ich bitte mit Herrn Weber sprechen? ; Kann ich mit Herrn Weber sprechen, bitte? ; Könnte ich bitte mit Herrn Weber sprechen? ; Ich möchte bitte mit Herrn Weber sprechen. :: {„Herr“ becomes „Herrn“ in all other cases.|„Herr“ blir „Herrn“ i alle andre kasus.}
gap[voc]: Wann ___ ich meine neue Karte? = bekomme & bekomme, werde, komme :: {„bekommen“ = to get.|„bekommen“ = å få.}
err[sub]: Wissen Sie, wann der Zug *kommen* = kommt :: {The subject is „der Zug“, so the verb is „kommt“ – conjugated, and at the end of the indirect question.|Subjektet er „der Zug“, så verbet er „kommt“ – bøyd, og til slutt i det indirekte spørsmålet.}
to[sub]: Wissen Sie, ob das Museum offen ist? = {Do you know if the museum is open?|Vet du om museet er åpent?} ; {Do you know whether the museum is open?|Vet De om museet er åpent?} :: {„ob“ introduces an indirect yes/no question: if, whether. It is not „wenn“.|„ob“ innleder et indirekte ja/nei-spørsmål: om. Det er ikke „wenn“ (hvis).}
rq: Was ist das Problem? = Es gibt eine Störung in der Straße. ; Das Kabel ist kaputt. ; Herr Adeyemi hat nicht bezahlt. ; Der Router ist alt.
rq: Wie erfährt Herr Adeyemi, dass es wieder funktioniert? = per SMS ; per E-Mail ; durch einen Anruf ; vom Techniker an der Tür
= {You can make phone calls, describe problems and ask indirectly.|Du kan ringe, beskrive problemer og spørre indirekte.}

@ a2-11 | Kleidung kaufen | {Sizes, comparing, changing|Størrelser, sammenligne, bytte} | {Buying clothes|Kjøpe klær} | a2.clothes | g-komparativ,g-dieser
! {Ask for size and colour|Spørre om størrelse og farge} ; {Compare things|Sammenligne ting} ; {Return something|Bytte noe}
# {Trying on|Prøve} : {„Kann ich das anprobieren?“ – „Wo sind die Umkleidekabinen?“ – „Haben Sie das in Größe M?“ – „Das steht dir gut!“ (it suits you) – „Das passt mir nicht.“ (wrong size)|„Kann ich das anprobieren?“ – „Wo sind die Umkleidekabinen?“ – „Haben Sie das in Größe M?“ – „Das steht dir gut!“ (det kler deg) – „Das passt mir nicht.“ (feil størrelse)}
# {Comparing|Sammenligne} : {**-er** and „am …sten“: „klein – kleiner – am kleinsten“. Never with “more”: „interessanter“, not „mehr interessant“. Than = „als“: „Die Hose ist billiger **als** der Rock.“ As … as = „so … wie“.|**-er** og „am …sten“: „klein – kleiner – am kleinsten“. Aldri med «mer»: „interessanter“, ikke „mehr interessant“. Enn = „als“: „Die Hose ist billiger **als** der Rock.“ Like … som = „so … wie“.}
# {Irregular|Uregelrett} : {„gut – besser – am besten“, „viel – mehr – am meisten“, „gern – lieber – am liebsten“, „hoch – höher – am höchsten“.|„gut – besser – am besten“, „viel – mehr – am meisten“, „gern – lieber – am liebsten“, „hoch – höher – am höchsten“.}
# {Which one? This one!|Hvilken? Denne!} : {„welcher“ and „dieser“ have the same endings as „der, die, das“: „Welcher Rock?“ – „Dieser hier.“ „Welche Farbe?“ – „Diese.“|„welcher“ og „dieser“ har samme endelser som „der, die, das“: „Welcher Rock?“ – „Dieser hier.“ „Welche Farbe?“ – „Diese.“}
> Haben Sie das Hemd eine Nummer größer? = {Do you have the shirt a size bigger?|Har dere skjorta i en større størrelse?}
> Diese Hose ist billiger als die andere. = {These trousers are cheaper than the others.|Denne buksa er billigere enn den andre.}
> Der Mantel steht dir sehr gut. = {The coat suits you very well.|Frakken kler deg veldig godt.}
> Kann ich die Schuhe anprobieren? = {Can I try on the shoes?|Kan jeg prøve skoene?}
> Ich möchte das umtauschen. = {I’d like to exchange this.|Jeg vil gjerne bytte denne.}
+ die Größe, Größen = {size|størrelse}
+ der Rock, Röcke = {skirt|skjørt}
+ der Mantel, Mäntel = {coat|frakk, kåpe}
+ die Bluse, Blusen = {blouse|bluse}
+ der Anzug, Anzüge = {suit|dress}
+ die Mütze, Mützen = {cap, woolly hat|lue}
+ der Handschuh, Handschuhe = {glove|hanske, vott}
+ der Schal, Schals = {scarf|skjerf}
+ die Socke, Socken = {sock|sokk}
+ der Gürtel, Gürtel = {belt|belte}
+ die Umkleidekabine, Umkleidekabinen = {changing room|prøverom}
+ die Kasse, Kassen = {checkout, till|kasse}
+ der Kassenbon, Kassenbons = {receipt|kvittering}
+ das Angebot, Angebote = {offer|tilbud}
+ der Rabatt, Rabatte = {discount|rabatt}
+ anprobieren, probiert an, probierte an, hat anprobiert = {to try on|å prøve (klær)}
+ passen, passt, passte, hat gepasst = {to fit|å passe}
+ umtauschen, tauscht um, tauschte um, hat umgetauscht = {to exchange|å bytte}
+ aussehen, sieht aus, sah aus, hat ausgesehen = {to look (appear)|å se ut}
+ dieser #det = {this|denne}
+ mehr als #phrase = {more than|mer enn}
+ viel, mehr, am meisten = {much, a lot|mye}
+ eng, enger, am engsten = {tight, narrow|trang}
+ bunt, bunter, am buntesten = {colourful|fargerik}
+ modern, moderner, am modernsten = {modern|moderne}
+ lang, länger, am längsten = {long|lang}
+ kurz, kürzer, am kürzesten = {short|kort}
R Der perfekte Mantel = Verkäuferin: Kann ich Ihnen helfen?\nJohn: Ja, gern. Ich suche einen warmen Mantel für den Winter.\nVerkäuferin: Welche Größe tragen Sie?\nJohn: Ich glaube, 50. Aber in England sind die Größen anders.\nVerkäuferin: Probieren Sie mal diesen hier. Das ist reine Wolle. Er kostet 210 Euro.\nJohn: Hm, der ist schön, aber ein bisschen eng. Haben Sie ihn eine Nummer größer?\nVerkäuferin: In Schwarz leider nicht, nur in Dunkelgrün.\nJohn: Und dieser braune Mantel? Der sieht noch besser aus!\nVerkäuferin: Der ist länger und viel wärmer, aber auch teurer.\nJohn: Wie viel kostet er denn?\nVerkäuferin: Er hat 240 Euro gekostet. Heute gibt es zwanzig Prozent Rabatt.\nJohn: Dann kostet er weniger als der erste! Was meinst du, Ellen?\nEllen: Der steht dir am besten. Damit siehst du fast aus wie ein Deutscher!\nJohn: Dann nehme ich ihn. Kann ich ihn umtauschen, wenn meine Mutter ihn nicht mag?\nVerkäuferin: Natürlich, innerhalb von zwei Wochen mit dem Kassenbon.
r {Shop assistant: Can I help you?\nJohn: Yes, please. I’m looking for a warm coat for the winter.\nShop assistant: What size do you wear?\nJohn: I think 50. But sizes are different in England.\nShop assistant: Try this one here. It’s pure wool. It costs 210 euros.\nJohn: Hm, it’s nice, but a bit tight. Do you have it a size bigger?\nShop assistant: Not in black, unfortunately, only in dark green.\nJohn: And this brown coat? It looks even better!\nShop assistant: It’s longer and much warmer, but also more expensive.\nJohn: How much is it then?\nShop assistant: It used to cost 240 euros. Today there’s twenty per cent off.\nJohn: Then it costs less than the first one! What do you think, Ellen?\nEllen: That one suits you best. You almost look like a German in it!\nJohn: Then I’ll take it. Can I exchange it if my mother doesn’t like it?\nShop assistant: Of course, within two weeks with the receipt.|Ekspeditør: Kan jeg hjelpe deg?\nJohn: Ja, gjerne. Jeg ser etter en varm frakk til vinteren.\nEkspeditør: Hvilken størrelse bruker du?\nJohn: Jeg tror 50. Men i England er størrelsene annerledes.\nEkspeditør: Prøv denne her. Det er ren ull. Den koster 210 euro.\nJohn: Hm, den er fin, men litt trang. Har dere den en størrelse større?\nEkspeditør: Ikke i svart dessverre, bare i mørkegrønt.\nJohn: Og denne brune frakken? Den ser enda bedre ut!\nEkspeditør: Den er lengre og mye varmere, men også dyrere.\nJohn: Hvor mye koster den da?\nEkspeditør: Den kostet 240 euro. I dag er det tjue prosent rabatt.\nJohn: Da koster den mindre enn den første! Hva synes du, Ellen?\nEllen: Den kler deg best. I den ser du nesten ut som en tysker!\nJohn: Da tar jeg den. Kan jeg bytte den hvis moren min ikke liker den?\nEkspeditør: Selvfølgelig, innen to uker med kvittering.}
gap[adj]: Der Mantel ist ___ als die Jacke. (teuer) = teurer :: {„teuer“ loses an e: „teurer“.|„teuer“ mister en e: „teurer“.}
gap[adj]: Diese Schuhe sind ___ besten. = am & am, der, als :: {Superlative: „am … -sten“.|Superlativ: „am … -sten“.}
gap[adj]: Meine Tasche ist größer ___ deine. = als & als, wie, dass :: {Difference: „als“.|Forskjell: „als“.}
gap[adj]: Er ist so groß ___ sein Vater. = wie & als, wie, so :: {Equality: „so … wie“.|Likhet: „so … wie“.}
mc[adj]: {Which form is right?|Hvilken form er riktig?} = interessanter ; mehr interessant ; interessantiger ; am interessanter :: {Always -er, never „mehr“.|Alltid -er, aldri „mehr“.}
gap[case]: ___ Rock gefällt dir? (welch-) = Welcher & Welcher, Welche, Welches :: {„der Rock“ → „welcher“.|„der Rock“ → „welcher“.}
de[voc]: {Can I try this on?|Kan jeg prøve denne?} = Kann ich das anprobieren? ; Kann ich das mal anprobieren? ; Kann ich die anprobieren? ; Kann ich den anprobieren? :: {„anprobieren“ is for clothes and is separable; after „kann“ it stands in one piece at the end.|„anprobieren“ brukes om klær og er løst sammensatt; etter „kann“ står det samlet til slutt.}
de[adj]: {The red jacket is cheaper.|Den røde jakka er billigere.} = Die rote Jacke ist billiger. ; Die rote Jacke ist günstiger. :: {Comparative with -er: „billiger“. After „die“ the adjective before the noun ends in -e: „rote“.|Komparativ med -er: „billiger“. Etter „die“ slutter adjektivet foran substantivet på -e: „rote“.}
pair[adj]: gut=besser ; viel=mehr ; gern=lieber ; hoch=höher ; alt=älter
err[adj]: Mein Bruder ist älter *wie* ich = als :: {Difference: „als“.|Forskjell: „als“.}
ord[mod]: Ich möchte diese Hose umtauschen = {I’d like to exchange these trousers.|Jeg vil gjerne bytte denne buksa.} ; Diese Hose möchte ich umtauschen :: {„möchte“ is second, the infinitive „umtauschen“ goes to the end – in one piece.|„möchte“ står på andreplass, infinitiven „umtauschen“ kommer til slutt – i ett ord.}
to[voc]: Das Kleid steht dir gut. = {The dress suits you.|Kjolen kler deg.} ; {The dress looks good on you.|Kjolen kler deg godt.} ; {That dress suits you.|Den kjolen kler deg.} ; {The dress suits you well.|Du kler kjolen.} :: {„jemandem stehen“ = to suit someone, with the dative „dir“. It has nothing to do with standing.|„jemandem stehen“ = å kle noen, med dativ „dir“. Det har ingenting med å stå å gjøre.}
rq: Warum nimmt John den ersten Mantel nicht? = Er ist zu eng. ; Er ist zu lang. ; Er ist grün. ; Er ist nicht aus Wolle.
rq: Wann kann John den Mantel umtauschen? = innerhalb von zwei Wochen mit dem Bon ; nie ; nur heute ; nach zwei Wochen ohne Bon
= {You can shop for clothes, compare and exchange things.|Du kan kjøpe klær, sammenligne og bytte.}

@ a2-12 | Früher und heute | {Childhood memories: war, hatte, als|Barndomsminner: war, hatte, als} | {Then and now|Før og nå} | a2.past | g-war-hatte
! {Talk about the past with war and hatte|Snakke om fortiden med war og hatte} ; {Say when with als|Si når med als} ; {Compare then and now|Sammenligne før og nå}
# {war and hatte|war og hatte} : {Even in spoken German „sein“, „haben“ and the modal verbs use the simple past: „Ich **war** müde.“ – „Wir **hatten** keinen Fernseher.“ – „Ich **musste** früh ins Bett.“|Også muntlig bruker „sein“, „haben“ og modalverbene preteritum: „Ich **war** müde.“ – „Wir **hatten** keinen Fernseher.“ – „Ich **musste** früh ins Bett.“}
# {als for one time in the past|als om én gang i fortiden} : {„**Als** ich ein Kind war, …“ – once or one period in the past. „**Wenn**“ is for repeated or future things.|„**Als** ich ein Kind war, …“ – én gang eller én periode i fortiden: norsk «da». „**Wenn**“ er om det som gjentar seg eller kommer: norsk «når». Husk regelen: «Den gang da – hver gang når».}
# {Then – now|Før – nå} : {„früher“ = in the past, used to: „Früher habe ich in Polen gewohnt.“ „heute“ = now: „Heute wohne ich in Essen.“|„früher“ = før: „Früher habe ich in Polen gewohnt.“ „heute“ = nå: „Heute wohne ich in Essen.“}
# {Two Germanies|To tyske stater} : {Until 1990 there were two German states: the „DDR“ in the east and the „BRD“ in the west. Many people still tell stories about the time of the Wall, „die Mauer“.|Fram til 1990 fantes det to tyske stater: „DDR“ i øst og „BRD“ i vest. Mange forteller fortsatt historier fra tiden med muren, „die Mauer“.}
> Als Kind war ich oft bei meinen Großeltern. = {As a child I was often at my grandparents’.|Som barn var jeg ofte hos besteforeldrene mine.}
> Wir hatten einen großen Garten. = {We had a big garden.|Vi hadde en stor hage.}
> Als ich sechs war, kam ich in die Schule. = {When I was six, I started school.|Da jeg var seks, begynte jeg på skolen.}
> Früher konnte man hier baden. = {You used to be able to swim here.|Før kunne man bade her.}
> Ich musste immer um acht ins Bett. = {I always had to go to bed at eight.|Jeg måtte alltid legge meg klokka åtte.}
+ die Kindheit = {childhood|barndom}
+ die Erinnerung, Erinnerungen = {memory|minne}
+ die Geschichte, Geschichten = {story; history|historie}
+ das Dorf, Dörfer = {village|landsby, bygd}
+ der Bauernhof, Bauernhöfe = {farm|bondegård}
+ das Tier, Tiere = {animal|dyr}
+ die Katze, Katzen = {cat|katt}
+ das Pferd, Pferde = {horse|hest}
+ der Baum, Bäume = {tree|tre}
+ die Mauer, Mauern = {(outer) wall|mur}
+ der Krieg, Kriege = {war|krig}
+ das Spielzeug, Spielzeuge = {toy|leketøy}
+ der Fernseher, Fernseher = {television (set)|TV}
+ früher #adv = {in the past, earlier|før, tidligere}
+ damals #adv = {back then|den gangen}
+ gestern Abend #phrase = {yesterday evening|i går kveld}
+ letzte Woche #phrase = {last week|forrige uke}
+ vor zwei Jahren #phrase = {two years ago|for to år siden}
+ müssen, muss, musste, hat gemusst = {to have to|å måtte}
+ können, kann, konnte, hat gekonnt = {can, to be able to|å kunne}
+ sich erinnern #verb = {to remember|å huske}
+ erzählen, erzählt, erzählte, hat erzählt = {to tell (a story)|å fortelle}
+ leben, lebt, lebte, hat gelebt = {to live|å leve}
+ arm, ärmer, am ärmsten = {poor|fattig}
+ reich, reicher, am reichsten = {rich|rik}
+ einfach, einfacher, am einfachsten = {simple, easy|enkel, lett}
+ streng, strenger, am strengsten = {strict|streng}
R Oma Gerda erzählt = „Als ich ein Kind war, hatten wir kein Telefon und keinen Fernseher“, erzählt Gerda. Sie ist 1953 in einem kleinen Dorf in Thüringen geboren, also in der DDR.\n„Wir waren fünf Kinder und hatten nur zwei Zimmer. Das war eng, aber auch lustig! Mein Vater war Tischler, meine Mutter hat auf dem Bauernhof gearbeitet. Nach der Schule mussten wir den Tieren Futter geben. Danach durften wir im Wald spielen, bis es dunkel war.“\nIhre Enkelin Mila kann das kaum glauben. „Wart ihr nie in den Ferien am Mittelmeer?“\nGerda lacht. „Nein! Wir konnten ja nicht einfach in den Westen reisen. Wir waren im Sommer an der Ostsee, im Zelt. Als die Mauer fiel, war ich 36. In dieser Nacht habe ich geweint – vor Freude.“\n„Und war früher alles besser?“, fragt Mila.\nGerda denkt kurz nach. „Nein. Aber wir hatten mehr Zeit. Und jetzt leg mal dein Handy weg, wir backen Pflaumenkuchen!“
r {“When I was a child we had no telephone and no television,” says Gerda. She was born in 1953 in a small village in Thuringia, that is, in East Germany.\n“There were five of us children and we only had two rooms. It was cramped, but fun too! My father was a carpenter, my mother worked on the farm. After school we had to feed the animals. After that we were allowed to play in the woods until it was dark.”\nHer granddaughter Mila can hardly believe it. “Were you never on holiday by the Mediterranean?”\nGerda laughs. “No! We couldn’t simply travel to the West. In summer we were at the Baltic Sea, in a tent. When the Wall came down, I was 36. I cried that night – for joy.”\n“And was everything better in the past?” asks Mila.\nGerda thinks for a moment. “No. But we had more time. And now put your phone away, we’re going to bake a plum cake!”|«Da jeg var barn, hadde vi verken telefon eller TV», forteller Gerda. Hun ble født i 1953 i en liten landsby i Thüringen, altså i DDR.\n«Vi var fem barn og hadde bare to rom. Det var trangt, men også morsomt! Faren min var snekker, moren min jobbet på gården. Etter skolen måtte vi gi dyrene fôr. Etterpå fikk vi leke i skogen til det ble mørkt.»\nBarnebarnet Mila kan nesten ikke tro det. «Var dere aldri på ferie ved Middelhavet?»\nGerda ler. «Nei! Vi kunne jo ikke bare reise til Vesten. Om sommeren var vi ved Østersjøen, i telt. Da muren falt, var jeg 36. Den natta gråt jeg – av glede.»\n«Og var alt bedre før?» spør Mila.\nGerda tenker seg litt om. «Nei. Men vi hadde mer tid. Og legg nå bort mobilen, vi skal bake plommekake!»}
gap[past]: Gestern ___ ich sehr müde. (sein) = war & war, bin, hatte :: {„gestern“ → past. „sein“ uses the simple past even in speech: „ich war“.|„gestern“ → fortid. „sein“ står i preteritum også muntlig: „ich war“.}
gap[past]: Früher ___ wir einen Hund. (haben) = hatten & hatten, haben, waren :: {„früher“ → past of „haben“; with „wir“: „hatten“.|„früher“ → preteritum av „haben“; med „wir“: „hatten“.}
gap[past]: Als Kind ___ ich früh ins Bett gehen. (müssen) = musste & musste, muss, müsste :: {No umlaut in the past: „musste“, „konnte“, „durfte“.|Ingen omlyd i preteritum: „musste“, „konnte“, „durfte“.}
gap[sub]: ___ ich zehn war, bin ich umgezogen. = Als & Als, Wenn, Wann :: {Once in the past → „als“.|Én gang i fortiden → „als“ (den gang da).}
gap[sub]: ___ ich Zeit habe, lese ich. = Wenn & Als, Wenn, Wann :: {Every time → „wenn“.|Hver gang → „wenn“ (hver gang når).}
mc[sub]: {Which sentence is right?|Hvilken setning er riktig?} = Als ich klein war, hatte ich Angst vor Hunden. ; Wenn ich klein war, hatte ich Angst vor Hunden. ; Als ich war klein, hatte ich Angst vor Hunden. ; Wann ich klein war, hatte ich Angst vor Hunden. :: {One period in the past → „als“, not „wenn“; and the verb „war“ goes to the end of the als-part.|Én periode i fortiden → „als“ (da), ikke „wenn“; og verbet „war“ står til slutt i als-delen.}
de[past]: {We had a big garden.|Vi hadde en stor hage.} = Wir hatten einen großen Garten. :: {„der Garten“ is the object → accusative: „einen großen Garten“, adjective in -en.|„der Garten“ er objekt → akkusativ: „einen großen Garten“, adjektiv på -en.}
de[past]: {Were you at home yesterday?|Var du hjemme i går?} = Warst du gestern zu Hause? ; Waren Sie gestern zu Hause? ; Warst du gestern zuhause? :: {Question: the verb comes first. Past of „sein“ with „du“: „warst“.|Spørsmål: Verbet kommer først. Preteritum av „sein“ med „du“: „warst“.}
ord[past]: Vor zwei Jahren war ich in Wien = {Two years ago I was in Vienna.|For to år siden var jeg i Wien.} ; Ich war vor zwei Jahren in Wien ; In Wien war ich vor zwei Jahren :: {„vor“ + dative means ago: „vor zwei Jahren“. It takes the first place, so „war“ comes before „ich“.|„vor“ + dativ betyr for … siden: „vor zwei Jahren“. Det står først, så „war“ kommer før „ich“.}
err[past]: Wir *haben* gestern im Kino = waren :: {Being somewhere needs „sein“: „wir waren im Kino“. „haben“ has no object or participle here.|Å være et sted krever „sein“: „wir waren im Kino“. „haben“ har verken objekt eller partisipp her.}
to[past]: Ich konnte als Kind nicht schwimmen. = {I couldn't swim as a child.|Jeg kunne ikke svømme som barn.} ; {As a child I couldn't swim.|Som barn kunne jeg ikke svømme.} ; {I could not swim as a child.|Da jeg var barn, kunne jeg ikke svømme.} ; {When I was a child, I couldn't swim.|Jeg kunne ikke svømme da jeg var barn.} :: {„konnte“ is the past of „können“ – without umlaut. „als Kind“ = as a child.|„konnte“ er preteritum av „können“ – uten omlyd. „als Kind“ = som barn.}
conj[past]: sein = {to be (past)|å være (preteritum)} : ich=war ; du=warst ; er/sie=war ; wir=waren :: {Irregular: „ich“ and „er/sie“ are the same and have no ending: „war“.|Uregelrett: „ich“ og „er/sie“ er like og uten endelse: „war“.}
rq: Warum war Gerda als Kind nie am Mittelmeer? = Sie durften nicht in den Westen reisen. ; Sie mochte das Meer nicht. ; Sie hatten kein Zelt. ; Es war zu kalt.
rq: Was war früher besser, sagt Gerda? = Die Menschen hatten mehr Zeit. ; Alles war besser. ; Die Wohnungen waren größer. ; Das Telefon.
= {You can talk about the past and compare then and now.|Du kan snakke om fortiden og sammenligne før og nå.}
`, 'a1-12');
