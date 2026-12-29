/** German A1: introducing oneself, family, articles, time, shopping, daily routine, questions, weather, café, hobbies, dates, town. */
import { parseLessons } from './dsl.ts';

export const a1 = parseLessons('A1', String.raw`
@ a1-01 | Ich stelle mich vor | {Job, languages, where you live|Jobb, språk, hvor du bor} | {About me|Om meg} | a1.introduce | g-v2
! {Introduce yourself and others|Presentere deg selv og andre} ; {Talk about jobs|Snakke om jobb} ; {Say which languages you speak|Si hvilke språk du snakker}
# {Jobs|Yrker} : {With jobs there is **no article**: „Ich bin Lehrerin.“ Most jobs have a male and a female form: „der Lehrer“, „die Lehrerin“. The ending -in makes the female form.|Foran yrker står det **ingen artikkel**, som på norsk: „Ich bin Lehrerin.“ De fleste yrker har en mannlig og en kvinnelig form: „der Lehrer“, „die Lehrerin“. Endelsen -in gir den kvinnelige formen.}
# {Introducing others|Presentere andre} : {„Das ist Paul. Er arbeitet als Koch.“ For a woman: „Das ist Mia. Sie studiert.“|„Das ist Paul. Er arbeitet als Koch.“ For en kvinne: „Das ist Mia. Sie studiert.“}
# {Languages|Språk} : {„Ich spreche Englisch und ein bisschen Deutsch.“ Languages are nouns and have a capital letter.|„Ich spreche Norwegisch und ein bisschen Deutsch.“ Språk er substantiv og har stor bokstav.}
# {The verb comes second|Verbet står på andreplass} : {You can start with something else – then the verb still stays in second place: „Jetzt wohne ich in Köln.“|Du kan begynne med noe annet – verbet blir likevel stående på andreplass, akkurat som på norsk: „Jetzt wohne ich in Köln.“}
> Ich arbeite als Ingenieurin. = {I work as an engineer.|Jeg jobber som ingeniør.}
> Das ist mein Freund Paul. = {This is my friend Paul.|Dette er vennen min Paul.}
> Er spricht Englisch und Spanisch. = {He speaks English and Spanish.|Han snakker engelsk og spansk.}
> Jetzt wohne ich in Köln. = {Now I live in Cologne.|Nå bor jeg i Köln.}
> Was machst du beruflich? = {What do you do for a living?|Hva jobber du med?}
+ arbeiten, arbeitet, arbeitete, hat gearbeitet = {to work|å arbeide, å jobbe}
+ studieren, studiert, studierte, hat studiert = {to study (at university)|å studere}
+ machen, macht, machte, hat gemacht = {to do, to make|å gjøre, å lage}
+ der Beruf, Berufe = {job, profession|yrke}
+ die Arbeit, Arbeiten = {work|arbeid}
+ der Lehrer, Lehrer = {teacher (man)|lærer (mann)}
+ die Lehrerin, Lehrerinnen = {teacher (woman)|lærer (kvinne)}
+ der Arzt, Ärzte = {doctor (man)|lege (mann)}
+ die Ärztin, Ärztinnen = {doctor (woman)|lege (kvinne)}
+ der Koch, Köche = {cook, chef|kokk}
+ die Ingenieurin, Ingenieurinnen = {engineer (woman)|ingeniør (kvinne)}
+ der Student, Studenten = {student (man)|student (mann)}
+ der Freund, Freunde = {friend (man); boyfriend|venn; kjæreste (mann)}
+ die Freundin, Freundinnen = {friend (woman); girlfriend|venninne; kjæreste (kvinne)}
+ die Sprache, Sprachen = {language|språk}
+ Englisch #subst = {English|engelsk}
+ Norwegisch #subst = {Norwegian|norsk}
+ ein bisschen #phrase = {a little|litt}
+ jetzt #adv = {now|nå}
+ als #konj = {as|som}
+ das Land, Länder = {country|land}
+ verheiratet #adj = {married|gift}
R Meine Kollegin = Das ist Katharina. Sie ist 34 Jahre alt und kommt aus Österreich. Jetzt wohnt sie in München. Sie arbeitet als Ärztin in einer Klinik. Katharina spricht Deutsch, Englisch und ein bisschen Italienisch. Sie ist verheiratet. Ihr Mann heißt David und kommt aus Irland. Er ist Koch. Zu Hause sprechen sie Englisch und Deutsch. David lernt jeden Tag, aber die Artikel findet er schwer!
r {This is Katharina. She is 34 years old and comes from Austria. Now she lives in Munich. She works as a doctor in a hospital. Katharina speaks German, English and a little Italian. She is married. Her husband is called David and comes from Ireland. He is a cook. At home they speak English and German. David studies every day, but he finds the articles hard!|Dette er Katharina. Hun er 34 år gammel og kommer fra Østerrike. Nå bor hun i München. Hun jobber som lege på et sykehus. Katharina snakker tysk, engelsk og litt italiensk. Hun er gift. Mannen hennes heter David og kommer fra Irland. Han er kokk. Hjemme snakker de engelsk og tysk. David øver hver dag, men han synes artiklene er vanskelige!}
gap[pres]: Er ___ als Koch. = arbeitet & arbeite, arbeitest, arbeitet :: {After t an e is added: „er arbeitet“, so that you can say it.|Etter t kommer en ekstra e: „er arbeitet“, så det går an å uttale.}
mc[art]: {A woman says: “I’m a teacher.”|En kvinne sier: «Jeg er lærer.»} = Ich bin Lehrerin. ; Ich bin eine Lehrer. ; Ich bin die Lehrer. ; Ich habe Lehrerin. :: {No article before a job; -in for women.|Ingen artikkel foran yrke; -in for kvinner.}
de[voc]: {I speak a little German.|Jeg snakker litt tysk.} = Ich spreche ein bisschen Deutsch. ; Ich spreche etwas Deutsch. ; Ich spreche ein wenig Deutsch. :: {After „sprechen“ the language has no article and a capital letter: „Deutsch“. A little = „ein bisschen“.|Etter „sprechen“ står språket uten artikkel og med stor bokstav: „Deutsch“. Litt = „ein bisschen“.}
ord[v2]: Jetzt wohnt sie in München = {Now she lives in Munich.|Nå bor hun i München.} ; Sie wohnt jetzt in München ; In München wohnt sie jetzt :: {„Jetzt“ is first, so the verb comes second and „sie“ after it.|„Jetzt“ står først, så verbet kommer på andreplass og „sie“ etter det – som på norsk.}
gap[pres]: Du ___ sehr gut Deutsch. = sprichst & sprechst, sprichst, spricht :: {„sprechen“ changes its vowel: ich spreche, du sprichst, er spricht.|„sprechen“ skifter vokal: ich spreche, du sprichst, er spricht.}
to[voc]: Was machst du beruflich? = {What do you do for a living?|Hva jobber du med?} ; {What's your job?|Hva er yrket ditt?} ; {What do you do for work?|Hva driver du med?} ; {What is your job?|Hva jobber du som?} :: {„beruflich“ = as a job; literally “What do you do professionally?”|„beruflich“ = som yrke; ordrett «Hva gjør du yrkesmessig?»}
err[pres]: Er *sprecht* drei Sprachen = spricht :: {e → i with „du“ and „er/sie“.|e → i ved „du“ og „er/sie“.}
de[voc]: {He works as a doctor.|Han jobber som lege.} = Er arbeitet als Arzt. ; Er ist Arzt. :: {No article before a job: „als Arzt“, not „als ein Arzt“.|Ingen artikkel foran yrke: „als Arzt“, ikke „als ein Arzt“ – som på norsk.}
rq: {What does David do?|Hva jobber David med?} = {He is a cook.|Han er kokk.} ; {He is a doctor.|Han er lege.} ; {He is a student.|Han er student.} ; {He is a teacher.|Han er lærer.} :: „Er ist Koch.“
rq: {What does David find difficult?|Hva synes David er vanskelig?} = {the articles|artiklene} ; {the numbers|tallene} ; {his work|jobben} ; {English|engelsk} :: „… die Artikel findet er schwer!“
= {You can introduce yourself and others and talk about jobs and languages.|Du kan presentere deg selv og andre og snakke om jobb og språk.}

@ a1-02 | Meine Familie | {Family members, my and your|Familiemedlemmer, min og din} | {Family|Familie} | a1.family | g-possessiv
! {Name family members|Nevne familiemedlemmer} ; {Say my, your, his, her|Si min, din, hans, hennes} ; {Talk about a family|Snakke om en familie}
# {The family|Familien} : {„die Eltern“ are the parents, „die Geschwister“ are brothers and sisters together. Both words only exist in the plural.|„die Eltern“ er foreldrene, „die Geschwister“ er søsken. Begge ordene finnes bare i flertall.}
# {my, your|min, din} : {„mein“ and „dein“ follow the noun: „mein Bruder“, but „meine Schwester“ and „meine Eltern“. **With die-words and in the plural you add -e.**|„mein“ og „dein“ retter seg etter substantivet: „mein Bruder“, men „meine Schwester“ og „meine Eltern“. **Ved die-ord og i flertall kommer det en -e.**}
# {his or her?|hans eller hennes?} : {A man’s things: „sein“ – „Das ist Paul und seine Frau.“ A woman’s things: „ihr“ – „Das ist Mia und ihr Mann.“|Det en mann har: „sein“ – „Das ist Paul und seine Frau.“ Det en kvinne har: „ihr“ – „Das ist Mia und ihr Mann.“ Tysk har ikke noe eget ord for «sin».}
# {Grandparents|Besteforeldre} : {„die Großeltern“: „die Großmutter“ (Oma) and „der Großvater“ (Opa). Everyone says „Oma“ and „Opa“.|„die Großeltern“: „die Großmutter“ (Oma) og „der Großvater“ (Opa). Alle sier „Oma“ og „Opa“.}
> Das ist meine Schwester Lea. = {This is my sister Lea.|Dette er søsteren min Lea.}
> Hast du Geschwister? = {Do you have any brothers or sisters?|Har du søsken?}
> Mein Bruder wohnt in Leipzig. = {My brother lives in Leipzig.|Broren min bor i Leipzig.}
> Ihre Eltern sind sehr nett. = {Her parents are very nice.|Foreldrene hennes er veldig hyggelige.}
> Meine Oma ist achtzig Jahre alt. = {My grandma is eighty years old.|Bestemoren min er åtti år gammel.}
+ die Familie, Familien = {family|familie}
+ die Eltern, pl = {parents|foreldre}
+ der Bruder, Brüder = {brother|bror}
+ die Schwester, Schwestern = {sister|søster}
+ die Geschwister, pl = {brothers and sisters|søsken}
+ der Sohn, Söhne = {son|sønn}
+ die Tochter, Töchter = {daughter|datter}
+ das Kind, Kinder = {child|barn}
+ der Mann, Männer = {man; husband|mann; ektemann}
+ die Frau, Frauen = {woman; wife|kvinne; kone}
+ die Oma, Omas = {grandma|bestemor}
+ der Opa, Opas = {grandpa|bestefar}
+ die Großeltern, pl = {grandparents|besteforeldre}
+ die Tante, Tanten = {aunt|tante}
+ der Onkel, Onkel = {uncle|onkel}
+ der Cousin, Cousins = {cousin (male)|fetter}
+ die Cousine, Cousinen = {cousin (female)|kusine}
+ der Hund, Hunde = {dog|hund}
+ mein #det = {my|min}
+ dein #det = {your|din}
+ sein #det = {his|hans}
+ ihr #det = {her; their|hennes; deres}
+ nett, netter, am nettesten = {nice, kind|hyggelig}
+ jung, jünger, am jüngsten = {young|ung}
R Besuch bei Oma = Am Sonntag besuchen wir meine Großeltern. Sie wohnen in einem kleinen Haus bei Kassel. Mein Opa ist 82 und arbeitet noch viel im Garten. Meine Oma backt immer Kuchen. Meine Schwester Lea kommt auch, mit ihrem Mann und ihren zwei Kindern. Der Sohn heißt Emil und ist fünf, die Tochter heißt Frieda und ist zwei. Der Hund von Oma und Opa heißt Waldi. Emil liebt Waldi sehr!
r {On Sunday we visit my grandparents. They live in a small house near Kassel. My grandpa is 82 and still works a lot in the garden. My grandma always bakes a cake. My sister Lea is coming too, with her husband and her two children. The son is called Emil and is five, the daughter is called Frieda and is two. Grandma and Grandpa’s dog is called Waldi. Emil loves Waldi very much!|På søndag besøker vi besteforeldrene mine. De bor i et lite hus ved Kassel. Bestefaren min er 82 og jobber fortsatt mye i hagen. Bestemoren min baker alltid kake. Søsteren min Lea kommer også, med mannen sin og de to barna sine. Sønnen heter Emil og er fem, datteren heter Frieda og er to. Hunden til bestemor og bestefar heter Waldi. Emil er veldig glad i Waldi!}
gap[poss]: Das ist ___ Schwester. (ich) = meine & mein, meine, meinen :: {„die Schwester“ → „meine Schwester“.|„die Schwester“ → „meine Schwester“.}
gap[poss]: Paul und ___ Frau kommen. = seine & seine, ihre, sein :: {Paul is a man → „sein-“; „die Frau“ → -e.|Paul er en mann → „sein-“; „die Frau“ → -e.}
mc[poss]: {Mia has a brother. How do you say “her brother”?|Mia har en bror. Hvordan sier du «broren hennes»?} = ihr Bruder ; sein Bruder ; ihre Bruder ; dein Bruder :: {A woman’s: „ihr“; „der Bruder“ → no -e.|En kvinnes: „ihr“; „der Bruder“ → ingen -e.}
mc[voc]: {What are „Geschwister“?|Hva er „Geschwister“?} = {brothers and sisters|søsken} ; {only sisters|bare søstre} ; {parents|foreldre} ; {cousins|søskenbarn} :: {„Geschwister“ is a plural word for brothers and sisters together; only sisters are „Schwestern“.|„Geschwister“ er et flertallsord for brødre og søstre samlet, akkurat som «søsken»; bare søstre er „Schwestern“.}
de[poss]: {My parents live in Germany.|Foreldrene mine bor i Tyskland.} = Meine Eltern wohnen in Deutschland. ; Meine Eltern leben in Deutschland. :: {„Eltern“ is plural → „meine“ with -e, and the verb is plural too: „wohnen“.|Eiendomsordet står foran på tysk. „Eltern“ er flertall → „meine“ med -e, og verbet står i flertall: „wohnen“.}
de[voc]: {Do you have children?|Har du barn?} = Hast du Kinder? ; Haben Sie Kinder? :: {Yes/no question: the verb comes first. Plural without an article: „Kinder“.|Ja/nei-spørsmål: verbet står først, som på norsk. Flertall uten artikkel: „Kinder“.}
to[voc]: Mein Onkel hat drei Söhne. = {My uncle has three sons.|Onkelen min har tre sønner.} ; {My uncle has got three sons.|Min onkel har tre sønner.} :: {„Söhne“ is the plural of „der Sohn“: o → ö and -e.|„Söhne“ er flertall av „der Sohn“: o → ö og -e.}
err[poss]: *Mein* Eltern sind nett = Meine :: {Plural → „meine“.|Flertall → „meine“.}
ord[v2]: Am Sonntag besuchen wir Oma = {On Sunday we visit Grandma.|På søndag besøker vi bestemor.} ; Wir besuchen Oma am Sonntag ; Wir besuchen am Sonntag Oma ; Oma besuchen wir am Sonntag :: {The time expression is first, so the verb comes second and „wir“ after it.|Tidsuttrykket står først, så verbet kommer på andreplass og „wir“ etter det – som på norsk.}
rq: {Who is Frieda?|Hvem er Frieda?} = {Lea’s daughter|datteren til Lea} ; {Lea’s sister|søsteren til Lea} ; {the grandma|bestemoren} ; {the dog|hunden} :: „… die Tochter heißt Frieda und ist zwei.“
rq: {What does Grandpa do a lot?|Hva gjør bestefar mye?} = {work in the garden|jobber i hagen} ; {bake cakes|baker kake} ; {walk the dog|går tur med hunden} ; {sleep|sover} :: „Mein Opa … arbeitet noch viel im Garten.“
= {You can talk about your family and say whose something is.|Du kan snakke om familien din og si hvem noe tilhører.}

@ a1-03 | der, die, das | {Articles and plural|Artikler og flertall} | {Articles|Artikler} | a1.nouns | g-genus,g-ein-kein,g-plural
! {Use der, die, das|Bruke der, die, das} ; {Recognise typical endings|Kjenne igjen typiske endelser} ; {Form the plural|Lage flertall}
# {Three genders|Tre kjønn} : {Every noun is masculine (der), feminine (die) or neuter (das): „der Tisch“, „die Lampe“, „das Bett“. It has little to do with meaning – **always learn the article together with the word.**|Alle substantiv er hankjønn (der), hunkjønn (die) eller intetkjønn (das): „der Tisch“, „die Lampe“, „das Bett“. Norsk har også tre kjønn, men de stemmer ofte ikke overens – **lær alltid artikkelen sammen med ordet.**}
# {Endings that help|Endelser som hjelper} : {Always die: -ung, -heit, -keit, -schaft, -ion („die Wohnung“). Mostly die: words ending in -e („die Lampe“). Always das: -chen („das Mädchen“). Mostly der: -er for people and things that do something („der Computer“).|Alltid die: -ung, -heit, -keit, -schaft, -ion („die Wohnung“). Som oftest die: ord på -e („die Lampe“). Alltid das: -chen („das Mädchen“). Som oftest der: -er om personer og ting som gjør noe („der Computer“).}
# {a and not a|en og ingen} : {„ein“ for der- and das-words, „eine“ for die-words: „ein Tisch“, „eine Lampe“, „ein Bett“. Not a = „kein“: „Das ist kein Tisch.“|„ein“ for der- og das-ord, „eine“ for die-ord: „ein Tisch“, „eine Lampe“, „ein Bett“. Ikke en = „kein“: „Das ist kein Tisch.“}
# {Plural: always die|Flertall: alltid die} : {In the plural all nouns have „die“: „die Tische“, „die Lampen“, „die Betten“, „die Häuser“. There are several endings, so learn the plural with the word.|I flertall har alle substantiv „die“: „die Tische“, „die Lampen“, „die Betten“, „die Häuser“. Det finnes flere endelser, så lær flertallet sammen med ordet.}
> Der Tisch ist neu. = {The table is new.|Bordet er nytt.}
> Die Lampe ist kaputt. = {The lamp is broken.|Lampa er ødelagt.}
> Das Bett ist sehr bequem. = {The bed is very comfortable.|Senga er veldig behagelig.}
> Das ist kein Stuhl, das ist ein Sessel. = {That’s not a chair, that’s an armchair.|Det er ikke en stol, det er en lenestol.}
> Die Häuser sind alt. = {The houses are old.|Husene er gamle.}
+ der Tisch, Tische = {table|bord}
+ der Stuhl, Stühle = {chair|stol}
+ die Lampe, Lampen = {lamp|lampe}
+ das Bett, Betten = {bed|seng}
+ der Schrank, Schränke = {cupboard, wardrobe|skap}
+ das Sofa, Sofas = {sofa|sofa}
+ das Haus, Häuser = {house|hus}
+ die Tür, Türen = {door|dør}
+ das Fenster, Fenster = {window|vindu}
+ das Bild, Bilder = {picture|bilde}
+ der Computer, Computer = {computer|datamaskin}
+ das Handy, Handys = {mobile phone|mobil}
+ die Tasche, Taschen = {bag|veske}
+ der Schlüssel, Schlüssel = {key|nøkkel}
+ die Uhr, Uhren = {clock, watch|klokke}
+ das Zimmer, Zimmer = {room|rom}
+ die Wohnung, Wohnungen = {flat, apartment|leilighet}
+ neu, neuer, am neuesten = {new|ny}
+ groß, größer, am größten = {big, tall|stor}
+ klein, kleiner, am kleinsten = {small|liten}
+ kaputt #adj = {broken|ødelagt}
+ bequem, bequemer, am bequemsten = {comfortable|behagelig}
+ kein #det = {no, not a|ingen, ikke noen}
R Mein neues Zimmer = Mein Zimmer ist klein, aber schön. Hier ist das Bett, und da steht der Schreibtisch. Der Stuhl ist alt, aber bequem. Am Fenster steht eine Lampe. Ich habe zwei Bilder: Das eine Bild zeigt das Meer, das andere zeigt meine Familie. Ein Sofa habe ich nicht, und einen Fernseher auch nicht. Der Schrank ist sehr groß. Das ist gut, denn ich habe viele Bücher und keine Regale!
r {My room is small but nice. Here is the bed, and there is the desk. The chair is old but comfortable. There is a lamp by the window. I have two pictures: one picture shows the sea, the other shows my family. I don’t have a sofa, and no television either. The wardrobe is very big. That’s good, because I have many books and no shelves!|Rommet mitt er lite, men fint. Her er senga, og der står skrivebordet. Stolen er gammel, men behagelig. Ved vinduet står det en lampe. Jeg har to bilder: Det ene bildet viser havet, det andre viser familien min. Sofa har jeg ikke, og ikke TV heller. Skapet er veldig stort. Det er bra, for jeg har mange bøker og ingen hyller!}
gap[gen]: ___ Wohnung ist groß. = Die & Der, Die, Das :: {Words ending in -ung are always „die“.|Ord på -ung er alltid „die“.}
gap[gen]: ___ Mädchen heißt Mia. = Das & Der, Die, Das :: {-chen is always „das“ – even for a girl.|-chen er alltid „das“ – også for en jente.}
gap[gen]: Das ist ___ Lampe. = eine & ein, eine, einen :: {„die Lampe“ → „eine Lampe“.|„die Lampe“ → „eine Lampe“.}
mc[pl]: {What is the plural of „das Haus“?|Hva er flertall av „das Haus“?} = die Häuser ; die Hause ; das Häuser ; die Hausen :: {a → ä and -er; plural always „die“.|a → ä og -er; flertall alltid „die“.}
mc[gen]: {Which word is **not** a die-word?|Hvilket ord er **ikke** et die-ord?} = Schlüssel ; Zeitung ; Freiheit ; Tasche :: {„der Schlüssel“. -ung and -heit are always „die“.|„der Schlüssel“. -ung og -heit er alltid „die“.}
de[gen]: {The table is new.|Bordet er nytt.} = Der Tisch ist neu. :: {„Tisch“ is masculine: „der Tisch“. The adjective after „ist“ gets no ending: „neu“.|„Tisch“ er hankjønn på tysk („der“), selv om «bordet» er intetkjønn. Adjektivet etter „ist“ bøyes ikke: „neu“.}
de[pl]: {The windows are big.|Vinduene er store.} = Die Fenster sind groß. :: {„das Fenster“ has the same form in the plural; only the article becomes „die“. „groß“ gets no ending after „sind“.|„das Fenster“ har samme form i flertall; bare artikkelen blir „die“. „groß“ bøyes ikke etter „sind“.}
pair[pl]: der Stuhl=die Stühle ; das Bild=die Bilder ; die Uhr=die Uhren ; das Sofa=die Sofas ; der Tisch=die Tische
err[gen]: Das ist *eine* Bett = ein :: {„das Bett“ → „ein Bett“.|„das Bett“ → „ein Bett“.}
gap[neg]: Das ist ___ Stuhl, das ist ein Tisch. = kein & kein, keine, nicht :: {Not a = „kein“: „kein Stuhl“.|Ikke en = „kein“: „kein Stuhl“.}
rq: {What does the person not have?|Hva har personen ikke?} = {a sofa|sofa} ; {a bed|seng} ; {a lamp|lampe} ; {a wardrobe|skap} :: „Ein Sofa habe ich nicht.“
rq: {What is the chair like?|Hvordan er stolen?} = {old but comfortable|gammel, men behagelig} ; {new and big|ny og stor} ; {broken|ødelagt} :: „Der Stuhl ist alt, aber bequem.“
= {You know der, die, das, the typical endings and the plural.|Du kan der, die, das, de typiske endelsene og flertall.}

@ a1-04 | Uhrzeit und Woche | {Telling the time, days, making a date|Klokka, ukedager, avtaler} | {Time|Tid} | a1.time | g-zeit
! {Tell the time|Si hva klokka er} ; {Name the days of the week|Nevne ukedagene} ; {Count to 100|Telle til 100}
# {What time is it?|Hva er klokka?} : {„Wie spät ist es?“ – „Es ist drei Uhr.“ – „Es ist Viertel nach drei.“ (3:15) – „Es ist Viertel vor vier.“ (3:45)|„Wie spät ist es?“ – „Es ist drei Uhr.“ – „Es ist Viertel nach drei.“ (3.15) – „Es ist Viertel vor vier.“ (3.45)}
# {Careful with halb|Pass på halb} : {**„halb vier“ is 3:30**, not 4:30! German looks ahead: half of the fourth hour is over.|**„halb vier“ er 3.30** – akkurat som «halv fire» på norsk. Her har du en fordel!}
# {At and on|Klokka og på} : {Clock time with „um“: „um acht Uhr“. Days with „am“: „am Montag“. Parts of the day with „am“: „am Abend“ – but „in der Nacht“.|Klokkeslett med „um“: „um acht Uhr“. Dager med „am“: „am Montag“. Deler av dagen med „am“: „am Abend“ – men „in der Nacht“.}
# {Numbers from 21|Tall fra 21} : {The small number comes first: „einundzwanzig“ is one-and-twenty (21), „fünfunddreißig“ is 35. All in one word.|Det lille tallet kommer først: „einundzwanzig“ er en-og-tjue (21), „fünfunddreißig“ er 35. Alt i ett ord.}
> Wie spät ist es? = {What time is it?|Hva er klokka?}
> Der Film beginnt um halb acht. = {The film starts at half past seven.|Filmen begynner klokka halv åtte.}
> Am Montag habe ich keine Zeit. = {I don’t have time on Monday.|På mandag har jeg ikke tid.}
> Der Kurs dauert zwei Stunden. = {The course lasts two hours.|Kurset varer i to timer.}
> Wir treffen uns um Viertel nach drei. = {We’re meeting at a quarter past three.|Vi møtes kvart over tre.}
+ die Stunde, Stunden = {hour|time}
+ die Minute, Minuten = {minute|minutt}
+ die Woche, Wochen = {week|uke}
+ der Tag, Tage = {day|dag}
+ der Montag, Montage = {Monday|mandag}
+ der Dienstag, Dienstage = {Tuesday|tirsdag}
+ der Mittwoch, Mittwoche = {Wednesday|onsdag}
+ der Donnerstag, Donnerstage = {Thursday|torsdag}
+ der Freitag, Freitage = {Friday|fredag}
+ der Samstag, Samstage = {Saturday|lørdag}
+ der Sonntag, Sonntage = {Sunday|søndag}
+ das Wochenende, Wochenenden = {weekend|helg}
+ der Abend, Abende = {evening|kveld}
+ die Nacht, Nächte = {night|natt}
+ der Termin, Termine = {appointment|avtale, time}
+ beginnen, beginnt, begann, hat begonnen = {to begin|å begynne}
+ dauern, dauert, dauerte, hat gedauert = {to last, to take (time)|å vare, å ta (tid)}
+ treffen, trifft, traf, hat getroffen = {to meet|å møte}
+ morgen #adv = {tomorrow|i morgen}
+ gestern #adv = {yesterday|i går}
+ halb #adj = {half|halv}
+ das Viertel, Viertel = {quarter|kvart}
+ dreißig #num = {thirty|tretti}
+ hundert #num = {hundred|hundre}
R Ein Termin = Sabine: Praxis Doktor Wolf, guten Tag!\nAli: Guten Tag, hier ist Ali Demir. Ich brauche einen Termin.\nSabine: Am Dienstag um halb neun?\nAli: Da arbeite ich leider. Haben Sie auch am Nachmittag etwas frei?\nSabine: Am Mittwoch um Viertel nach vier.\nAli: Ja, das passt gut. Wie lange dauert es?\nSabine: Etwa dreißig Minuten.\nAli: Danke! Bis Mittwoch!\nSabine: Auf Wiederhören!
r {Sabine: Doctor Wolf’s practice, hello!\nAli: Hello, this is Ali Demir. I need an appointment.\nSabine: On Tuesday at half past eight?\nAli: Unfortunately I’m working then. Do you also have something free in the afternoon?\nSabine: On Wednesday at a quarter past four.\nAli: Yes, that suits me. How long does it take?\nSabine: About thirty minutes.\nAli: Thank you! See you on Wednesday!\nSabine: Goodbye!|Sabine: Doktor Wolfs legekontor, god dag!\nAli: God dag, dette er Ali Demir. Jeg trenger en time.\nSabine: På tirsdag klokka halv ni?\nAli: Da jobber jeg dessverre. Har dere noe ledig på ettermiddagen også?\nSabine: På onsdag klokka kvart over fire.\nAli: Ja, det passer bra. Hvor lang tid tar det?\nSabine: Omtrent tretti minutter.\nAli: Takk! Vi ses på onsdag!\nSabine: Ha det!}
mc[time]: {„Es ist halb vier.“ What time is it?|„Es ist halb vier.“ Hva er klokka?} = 3:30 ; 4:30 ; 4:15 ; 3:45 :: {„halb vier“ = half of the fourth hour = 3:30.|„halb vier“ = halv fire = 3.30.}
mc[num]: {Which number is „vierundfünfzig“?|Hvilket tall er „vierundfünfzig“?} = 54 ; 45 ; 504 ; 14 :: {The small number first: vier-und-fünfzig.|Det lille tallet først: vier-und-fünfzig.}
gap[time]: Der Zug kommt ___ acht Uhr. = um & um, am, im :: {Clock time with „um“.|Klokkeslett med „um“.}
gap[time]: ___ Freitag gehe ich ins Kino. = Am & Um, Am, Im :: {Days with „am“.|Dager med „am“.}
mc[time]: {How do you say 9:45?|Hvordan sier du 9.45?} = Viertel vor zehn ; Viertel nach neun ; halb zehn ; Viertel vor neun :: {9:45 is a quarter before ten → „Viertel vor zehn“; „nach“ means past.|9.45 er et kvarter før ti → „Viertel vor zehn“ (kvart på ti); „nach“ betyr over.}
de[time]: {What time is it?|Hva er klokka?} = Wie spät ist es? ; Wie viel Uhr ist es? ; Wieviel Uhr ist es? :: {Fixed question, literally “How late is it?”.|Fast spørsmål, ordrett «Hvor sent er det?».}
de[num]: {thirty-five|trettifem} = fünfunddreißig :: {Ones first, then „und“, then the tens, in one word: fünf-und-dreißig. „dreißig“ ends in -ßig, not -zig.|Enerne først, så „und“, så tierne, i ett ord: fünf-und-dreißig. „dreißig“ slutter på -ßig, ikke -zig.}
to[time]: Am Wochenende habe ich Zeit. = {I have time at the weekend.|I helga har jeg tid.} ; {I have time on the weekend.|I helgen har jeg tid.} ; {At the weekend I have time.|Jeg har tid i helga.} ; {I'm free at the weekend.|Jeg har tid i helgen.} :: {„am Wochenende“ = at the weekend. It is first, so the verb comes before „ich“.|„am Wochenende“ = i helga. Det står først, så verbet kommer foran „ich“.}
ord[v2]: Am Montag habe ich keine Zeit = {I don’t have time on Monday.|På mandag har jeg ikke tid.} ; Ich habe am Montag keine Zeit ; Keine Zeit habe ich am Montag :: {The day is first → verb second, then „ich“. No time = „keine Zeit“.|Dagen står først → verbet på andreplass, så „ich“. Ikke tid = „keine Zeit“.}
err[time]: Der Film beginnt *am* acht Uhr = um :: {Clock time with „um“.|Klokkeslett med „um“.}
rq: {When is the appointment?|Når er timen?} = {Wednesday, 4:15 pm|onsdag kl. 16.15} ; {Tuesday, 8:30 am|tirsdag kl. 8.30} ; {Wednesday, 3:45 pm|onsdag kl. 15.45} :: „Am Mittwoch um Viertel nach vier.“
rq: {Why not on Tuesday?|Hvorfor ikke på tirsdag?} = {Ali is working.|Ali jobber.} ; {The practice is closed.|Legekontoret er stengt.} ; {Ali is ill.|Ali er syk.} :: „Da arbeite ich leider.“
= {You can tell the time, name the days and make an appointment.|Du kan klokka og ukedagene og gjøre en avtale.}

@ a1-05 | Einkaufen | {In the supermarket and at the bakery|I butikken og hos bakeren} | {Shopping|Handle} | a1.shopping | g-akkusativ
! {Say what you need|Si hva du trenger} ; {Ask for prices and quantities|Spørre om pris og mengde} ; {Use the accusative|Bruke akkusativ}
# {What do you need?|Hva trenger du?} : {„Ich brauche …“, „Ich nehme …“, „Ich möchte …“ – the thing you want is the object and stands in the **accusative**.|„Ich brauche …“, „Ich nehme …“, „Ich möchte …“ – det du vil ha, er objektet og står i **akkusativ**.}
# {Only der changes|Bare der forandrer seg} : {In the accusative only masculine words change: „der Käse“ → „den Käse“, „ein Apfel“ → „einen Apfel“. „die Milch“ and „das Brot“ stay the same.|I akkusativ forandrer bare hankjønnsordene seg: „der Käse“ → „den Käse“, „ein Apfel“ → „einen Apfel“. „die Milch“ og „das Brot“ blir som de er.}
# {Quantities|Mengder} : {„ein Kilo Kartoffeln“, „zweihundert Gramm Käse“, „eine Flasche Wasser“, „ein Liter Milch“ – nothing comes between quantity and thing, and „Kilo“, „Gramm“, „Liter“ have no plural.|„ein Kilo Kartoffeln“, „zweihundert Gramm Käse“, „eine Flasche Wasser“, „ein Liter Milch“ – som på norsk står det ingenting mellom mengden og varen, og „Kilo“, „Gramm“, „Liter“ har ikke flertall.}
# {The price|Prisen} : {„Was kostet das?“ – „Das macht drei Euro fünfzig.“ (3,50 €) Germans still like to pay cash: „bar“ or „mit Karte“.|„Was kostet das?“ – „Das macht drei Euro fünfzig.“ (3,50 €) Tyskere betaler fortsatt gjerne kontant: „bar“ eller „mit Karte“.}
> Ich brauche einen Apfel und eine Banane. = {I need an apple and a banana.|Jeg trenger et eple og en banan.}
> Was kostet der Käse? = {How much is the cheese?|Hva koster osten?}
> Ich nehme den Käse. = {I’ll take the cheese.|Jeg tar osten.}
> Zwei Brötchen, bitte. = {Two rolls, please.|To rundstykker, takk.}
> Das macht drei Euro fünfzig. = {That’s three euros fifty.|Det blir tre euro og femti.}
+ der Supermarkt, Supermärkte = {supermarket|supermarked}
+ die Bäckerei, Bäckereien = {bakery|bakeri}
+ das Brot, Brote = {bread|brød}
+ das Brötchen, Brötchen = {bread roll|rundstykke}
+ die Milch = {milk|melk}
+ der Käse = {cheese|ost}
+ die Butter = {butter|smør}
+ das Ei, Eier = {egg|egg}
+ der Apfel, Äpfel = {apple|eple}
+ die Banane, Bananen = {banana|banan}
+ die Kartoffel, Kartoffeln = {potato|potet}
+ die Tomate, Tomaten = {tomato|tomat}
+ das Gemüse = {vegetables|grønnsaker}
+ das Obst = {fruit|frukt}
+ das Fleisch = {meat|kjøtt}
+ die Flasche, Flaschen = {bottle|flaske}
+ das Geld = {money|penger}
+ die Karte, Karten = {card|kort}
+ brauchen, braucht, brauchte, hat gebraucht = {to need|å trenge}
+ kaufen, kauft, kaufte, hat gekauft = {to buy|å kjøpe}
+ kosten, kostet, kostete, hat gekostet = {to cost|å koste}
+ nehmen, nimmt, nahm, hat genommen = {to take|å ta}
+ bezahlen, bezahlt, bezahlte, hat bezahlt = {to pay|å betale}
+ teuer, teurer, am teuersten = {expensive|dyr}
+ billig, billiger, am billigsten = {cheap|billig}
R In der Bäckerei = Verkäufer: Guten Morgen! Was möchten Sie?\nClara: Ich nehme fünf Brötchen und ein Brot, bitte.\nVerkäufer: Das dunkle Brot oder das helle?\nClara: Das dunkle, bitte. Und haben Sie Käsekuchen?\nVerkäufer: Ja, ein Stück kostet zwei Euro achtzig.\nClara: Dann nehme ich zwei Stück.\nVerkäufer: Sonst noch etwas?\nClara: Nein danke, das ist alles.\nVerkäufer: Das macht dreizehn Euro zehn.\nClara: Kann ich mit Karte zahlen?\nVerkäufer: Leider nein, nur bar.
r {Shop assistant: Good morning! What would you like?\nClara: I’ll take five rolls and a loaf of bread, please.\nShop assistant: The dark bread or the light one?\nClara: The dark one, please. And do you have cheesecake?\nShop assistant: Yes, a piece costs two euros eighty.\nClara: Then I’ll take two pieces.\nShop assistant: Anything else?\nClara: No thank you, that’s all.\nShop assistant: That’s thirteen euros ten.\nClara: Can I pay by card?\nShop assistant: Unfortunately not, only cash.|Ekspeditør: God morgen! Hva skal det være?\nClara: Jeg tar fem rundstykker og et brød, takk.\nEkspeditør: Det mørke brødet eller det lyse?\nClara: Det mørke, takk. Og har dere ostekake?\nEkspeditør: Ja, et stykke koster to euro og åtti.\nClara: Da tar jeg to stykker.\nEkspeditør: Noe mer?\nClara: Nei takk, det var alt.\nEkspeditør: Det blir tretten euro og ti.\nClara: Kan jeg betale med kort?\nEkspeditør: Dessverre ikke, bare kontant.}
gap[case]: Ich nehme ___ Käse. = den & der, den, das :: {„der Käse“ is the object → „den Käse“.|„der Käse“ er objekt → „den Käse“.}
gap[case]: Ich brauche ___ Apfel. = einen & ein, eine, einen :: {„der Apfel“ → accusative „einen Apfel“.|„der Apfel“ → akkusativ „einen Apfel“.}
gap[case]: Wir kaufen ___ Brot. = ein / das & ein, eine, einen :: {„das Brot“ does not change in the accusative.|„das Brot“ forandrer seg ikke i akkusativ.}
mc[voc]: {How do you say 4,20 €?|Hvordan sier du 4,20 €?} = vier Euro zwanzig ; vier zwanzig Euros ; vierundzwanzig Euro ; vierzig Euro zwei :: {The price is read with „Euro“ in the middle, and „Euro“ gets no -s: „vier Euro zwanzig“.|Prisen leses med „Euro“ i midten, og „Euro“ får ingen -s: „vier Euro zwanzig“.}
de[voc]: {How much is that?|Hva koster det?} = Was kostet das? ; Wie viel kostet das? ; Wie teuer ist das? :: {German asks „Was kostet …?“ or „Wie viel kostet …?“; the verb comes right after the question word.|Tysk spør „Was kostet …?“ eller „Wie viel kostet …?“; verbet står rett etter spørreordet.}
de[case]: {I need a bottle of water.|Jeg trenger en flaske vann.} = Ich brauche eine Flasche Wasser. :: {Nothing stands between „Flasche“ and „Wasser“.|Det står ingenting mellom „Flasche“ og „Wasser“.}
to[voc]: Das ist zu teuer. = {That is too expensive.|Det er for dyrt.} ; {That's too expensive.|Det blir for dyrt.} ; {It's too expensive.|Dette er for dyrt.} ; {It is too expensive.|Den er for dyr.} :: {„zu“ before an adjective means “too”: „zu teuer“ = too expensive.|„zu“ foran et adjektiv betyr «for»: „zu teuer“ = for dyrt.}
err[case]: Ich möchte *ein* Apfel = einen :: {„der Apfel“ in the accusative: „einen“.|„der Apfel“ i akkusativ: „einen“.}
ord[case]: Ich nehme zwei Kilo Kartoffeln = {I’ll take two kilos of potatoes.|Jeg tar to kilo poteter.} ; Zwei Kilo Kartoffeln nehme ich :: {After a quantity the noun follows directly, without „von“. „Kilo“ stays singular after a number.|Etter en mengde kommer substantivet rett etter, uten „von“. „Kilo“ står i entall etter tall – som på norsk.}
mc[case]: {Which word changes in the accusative?|Hvilket ord forandrer seg i akkusativ?} = der ; die ; das :: {Only „der“ becomes „den“.|Bare „der“ blir til „den“.}
rq: {How does Clara pay?|Hvordan betaler Clara?} = {in cash|kontant} ; {by card|med kort} ; {with her phone|med mobilen} :: „Leider nein, nur bar.“
rq: {What does Clara not buy?|Hva kjøper Clara ikke?} = {butter|smør} ; {rolls|rundstykker} ; {bread|brød} ; {cheesecake|ostekake}
= {You can shop, ask for prices and use the accusative.|Du kan handle, spørre om pris og bruke akkusativ.}

@ a1-06 | Mein Tag | {Daily routine with separable verbs|Hverdagen med løst sammensatte verb} | {Daily routine|Hverdag} | a1.daily | g-trennbar
! {Describe your day|Beskrive dagen din} ; {Use separable verbs|Bruke løst sammensatte verb} ; {Put things in order|Fortelle i rekkefølge}
# {Verbs that split|Verb som deler seg} : {Many verbs have a small word in front that moves to the **end of the sentence**: „aufstehen“ → „Ich stehe um sieben auf.“ „einkaufen“ → „Ich kaufe heute ein.“|Mange verb har et lite ord foran som flytter seg til **slutten av setningen**: „aufstehen“ → „Ich stehe um sieben auf.“ „einkaufen“ → „Ich kaufe heute ein.“ Tenk på «stå opp»: også på norsk står «opp» bak.}
# {First, then, after that|Først, så, etterpå} : {„Zuerst dusche ich, dann frühstücke ich, danach gehe ich zur Arbeit.“ After these words the verb comes directly.|„Zuerst dusche ich, dann frühstücke ich, danach gehe ich zur Arbeit.“ Etter disse ordene kommer verbet med en gang.}
# {In the morning, in the evening|Om morgenen, om kvelden} : {Regularly: „morgens“, „mittags“, „abends“. On one day: „am Morgen“, „am Abend“.|Regelmessig: „morgens“, „mittags“, „abends“. En bestemt dag: „am Morgen“, „am Abend“.}
# {Going home, being at home|Hjem og hjemme} : {„Ich gehe nach Hause.“ (direction) – „Ich bin zu Hause.“ (place)|„Ich gehe nach Hause.“ (hjem) – „Ich bin zu Hause.“ (hjemme)}
> Ich stehe um sieben Uhr auf. = {I get up at seven o’clock.|Jeg står opp klokka sju.}
> Dann frühstücke ich mit meiner Familie. = {Then I have breakfast with my family.|Så spiser jeg frokost med familien min.}
> Nach der Arbeit kaufe ich ein. = {After work I go shopping.|Etter jobben handler jeg.}
> Abends sehe ich gern fern. = {In the evening I like watching TV.|Om kvelden liker jeg å se på TV.}
> Ich gehe um elf ins Bett. = {I go to bed at eleven.|Jeg legger meg klokka elleve.}
+ aufstehen, steht auf, stand auf, ist aufgestanden = {to get up|å stå opp}
+ duschen, duscht, duschte, hat geduscht = {to shower|å dusje}
+ frühstücken, frühstückt, frühstückte, hat gefrühstückt = {to have breakfast|å spise frokost}
+ einkaufen, kauft ein, kaufte ein, hat eingekauft = {to go shopping (for food)|å handle}
+ fernsehen, sieht fern, sah fern, hat ferngesehen = {to watch TV|å se på TV}
+ anrufen, ruft an, rief an, hat angerufen = {to phone, to call|å ringe}
+ aufräumen, räumt auf, räumte auf, hat aufgeräumt = {to tidy up|å rydde}
+ anfangen, fängt an, fing an, hat angefangen = {to start|å begynne}
+ kochen, kocht, kochte, hat gekocht = {to cook|å lage mat}
+ essen, isst, aß, hat gegessen = {to eat|å spise}
+ trinken, trinkt, trank, hat getrunken = {to drink|å drikke}
+ schlafen, schläft, schlief, hat geschlafen = {to sleep|å sove}
+ gehen, geht, ging, ist gegangen = {to go, to walk|å gå}
+ das Frühstück, Frühstücke = {breakfast|frokost}
+ das Abendessen, Abendessen = {dinner, evening meal|middag, kveldsmat}
+ der Bus, Busse = {bus|buss}
+ zuerst #adv = {first|først}
+ dann #adv = {then|så, da}
+ danach #adv = {after that|etterpå}
+ immer #adv = {always|alltid}
+ oft #adv = {often|ofte}
+ nach Hause #phrase = {home (direction)|hjem}
+ zu Hause #phrase = {at home|hjemme}
R Ein Tag mit Jonas = Jonas steht jeden Morgen um halb sieben auf. Zuerst duscht er, dann frühstückt er: Müsli, Kaffee und einen Apfel. Um Viertel nach sieben fährt sein Bus. Die Arbeit fängt um acht Uhr an. Jonas arbeitet bis vier. Danach kauft er oft im Supermarkt ein und fährt nach Hause. Abends kocht er gern. Nach dem Essen ruft er seine Freundin an oder sieht ein bisschen fern. Um elf Uhr geht er ins Bett.
r {Jonas gets up at half past six every morning. First he showers, then he has breakfast: muesli, coffee and an apple. His bus leaves at a quarter past seven. Work starts at eight o’clock. Jonas works until four. After that he often goes shopping at the supermarket and goes home. In the evening he likes cooking. After the meal he phones his girlfriend or watches a little TV. At eleven o’clock he goes to bed.|Jonas står opp klokka halv sju hver morgen. Først dusjer han, så spiser han frokost: müsli, kaffe og et eple. Bussen går kvart over sju. Jobben begynner klokka åtte. Jonas jobber til fire. Etterpå handler han ofte på supermarkedet og drar hjem. Om kvelden liker han å lage mat. Etter maten ringer han kjæresten sin eller ser litt på TV. Klokka elleve legger han seg.}
gap[v2]: Ich stehe um sieben ___. = auf & auf, an, ein :: {„aufstehen“ – „auf“ goes to the end.|„aufstehen“ – „auf“ står til slutt.}
gap[pres]: Er ___ seine Mutter an. = ruft & ruft, rufe, anruft :: {„anrufen“ → „er ruft … an“.|„anrufen“ → „er ruft … an“.}
ord[v2]: Nach der Arbeit kaufe ich ein = {After work I go shopping.|Etter jobben handler jeg.} ; Ich kaufe nach der Arbeit ein :: {„Nach der Arbeit“ is first → verb second; „ein“ of „einkaufen“ goes to the end.|„Nach der Arbeit“ står først → verbet på andreplass; „ein“ fra „einkaufen“ står til slutt.}
mc[v2]: {What is correct?|Hva er riktig?} = Ich räume das Zimmer auf. ; Ich aufräume das Zimmer. ; Ich räume auf das Zimmer. ; Ich das Zimmer aufräume. :: {Verb second, the small word at the end.|Verbet på andreplass, det lille ordet til slutt.}
de[v2]: {I get up at eight o’clock.|Jeg står opp klokka åtte.} = Ich stehe um acht Uhr auf. ; Ich stehe um acht auf. ; Um acht Uhr stehe ich auf. ; Um acht stehe ich auf. :: {„aufstehen“ is separable: „auf“ goes to the end. Clock time with „um“.|„aufstehen“ er løst sammensatt: „auf“ står til slutt. Klokkeslett med „um“.}
gap[voc]: Um fünf gehe ich ___ Hause. = nach & nach, zu, in :: {Direction: „nach Hause“.|Retning: „nach Hause“.}
to[v2]: Zuerst dusche ich, dann frühstücke ich. = {First I shower, then I have breakfast.|Først dusjer jeg, så spiser jeg frokost.} ; {First I take a shower, then I have breakfast.|Først dusjer jeg, deretter spiser jeg frokost.} ; {First I have a shower, then I have breakfast.|Jeg dusjer først, så spiser jeg frokost.} :: {After „zuerst“ and „dann“ the verb comes before „ich“. „frühstücken“ is one verb: to have breakfast.|Etter „zuerst“ og „dann“ kommer verbet foran „ich“. „frühstücken“ er ett verb: å spise frokost.}
err[v2]: Ich stehe jeden Tag um sechs *an* = auf :: {„aufstehen“ – the small word is „auf“.|„aufstehen“ – det lille ordet er „auf“.}
conj[pres]: schlafen = {to sleep|å sove} : ich=schlafe ; du=schläfst ; er/sie=schläft ; wir=schlafen :: {a → ä with „du“ and „er/sie“.|a → ä ved „du“ og „er/sie“.}
mc[voc]: {What does „abends“ mean?|Hva betyr „abends“?} = {in the evening(s)|om kvelden} ; {this evening|i kveld} ; {every morning|hver morgen} :: {The -s means “regularly”.|-s betyr at det skjer regelmessig.}
rq: {What does Jonas do after work?|Hva gjør Jonas etter jobben?} = {go shopping|handler} ; {go to bed|legger seg} ; {shower|dusjer} ; {have breakfast|spiser frokost}
rq: {When does work start?|Når begynner jobben?} = 8:00 ; 7:15 ; 6:30 ; 16:00
= {You can describe your day and use separable verbs.|Du kan beskrive dagen din og bruke løst sammensatte verb.}

@ a1-07 | Fragen stellen | {W-questions and yes/no questions|Spørreord og ja/nei-spørsmål} | {Questions|Spørsmål} | a1.questions | g-fragen
! {Ask with question words|Spørre med spørreord} ; {Ask yes/no questions|Stille ja/nei-spørsmål} ; {Answer with doch|Svare med doch}
# {Question words|Spørreord} : {„wer“ who, „was“ what, „wo“ where, „wann“ when, „warum“ why, „wie“ how, „wie viel“ how much. The verb comes right after: „Wann kommst du?“|„wer“ hvem, „was“ hva, „wo“ hvor, „wann“ når, „warum“ hvorfor, „wie“ hvordan, „wie viel“ hvor mye. Verbet kommer rett etter: „Wann kommst du?“}
# {Yes or no?|Ja eller nei?} : {Put the verb first: „Kommst du morgen?“ – „Wohnen Sie hier?“ There is no extra word like English “do”.|Sett verbet først, som på norsk: „Kommst du morgen?“ – „Wohnen Sie hier?“}
# {wo, wohin, woher|wo, wohin, woher} : {Place: „Wo bist du?“ Direction: „Wohin gehst du?“ Origin: „Woher kommst du?“|Sted: „Wo bist du?“ Retning: „Wohin gehst du?“ Opphav: „Woher kommst du?“ På norsk er alle tre «hvor».}
# {doch|doch} : {If someone asks with “not” and you disagree, you say „doch“: „Kommst du nicht?“ – „Doch!“ (Yes, I am coming.)|Spør noen med «ikke» og du er uenig, sier du „doch“: „Kommst du nicht?“ – „Doch!“ Det er akkurat som norsk «jo».}
> Wann beginnt der Kurs? = {When does the course start?|Når begynner kurset?}
> Wohin fährst du am Wochenende? = {Where are you going at the weekend?|Hvor drar du i helga?}
> Warum lernst du Deutsch? = {Why are you learning German?|Hvorfor lærer du tysk?}
> Haben Sie noch eine Frage? = {Do you have another question?|Har du et spørsmål til?}
> Kommst du nicht mit? – Doch! = {Aren’t you coming along? – Yes, I am!|Blir du ikke med? – Jo!}
+ die Frage, Fragen = {question|spørsmål}
+ die Antwort, Antworten = {answer|svar}
+ fragen, fragt, fragte, hat gefragt = {to ask|å spørre}
+ antworten, antwortet, antwortete, hat geantwortet = {to answer|å svare}
+ wann #adv = {when|når}
+ warum #adv = {why|hvorfor}
+ was #pron = {what|hva}
+ wohin #adv = {where to|hvor (til)}
+ wie viel #phrase = {how much|hvor mye}
+ wie viele #phrase = {how many|hvor mange}
+ wie lange #phrase = {how long|hvor lenge}
+ welcher #det = {which|hvilken}
+ doch #adv = {yes (after a negative question)|jo}
+ der Kurs, Kurse = {course|kurs}
+ verstehen, versteht, verstand, hat verstanden = {to understand|å forstå}
+ wissen, weiß, wusste, hat gewusst = {to know (a fact)|å vite}
+ kennen, kennt, kannte, hat gekannt = {to know (a person, a place)|å kjenne}
+ wiederholen, wiederholt, wiederholte, hat wiederholt = {to repeat|å gjenta}
+ langsam, langsamer, am langsamsten = {slow|langsom}
+ richtig #adj = {right, correct|riktig}
+ falsch #adj = {wrong|feil}
+ noch einmal #phrase = {once more|en gang til}
R Neu im Kurs = Nadia: Entschuldigung, ist hier der Deutschkurs?\nMoritz: Ja, richtig. Bist du neu?\nNadia: Ja. Wann fängt der Kurs an?\nMoritz: Um sechs. Woher kommst du?\nNadia: Aus Marokko. Und du? Bist du nicht der Lehrer?\nMoritz: Doch! Ich bin Moritz. Warum lernst du Deutsch?\nNadia: Ich arbeite bald in einem Hotel in Dresden.\nMoritz: Sehr gut! Hast du noch Fragen?\nNadia: Ja: Kannst du bitte langsam sprechen?
r {Nadia: Excuse me, is this the German course?\nMoritz: Yes, that’s right. Are you new?\nNadia: Yes. When does the course start?\nMoritz: At six. Where are you from?\nNadia: From Morocco. And you? Aren’t you the teacher?\nMoritz: Yes, I am! I’m Moritz. Why are you learning German?\nNadia: I’ll soon be working in a hotel in Dresden.\nMoritz: Very good! Do you have any more questions?\nNadia: Yes: Could you please speak slowly?|Nadia: Unnskyld, er det her tyskkurset er?\nMoritz: Ja, det stemmer. Er du ny?\nNadia: Ja. Når begynner kurset?\nMoritz: Klokka seks. Hvor kommer du fra?\nNadia: Fra Marokko. Og du? Er du ikke læreren?\nMoritz: Jo! Jeg er Moritz. Hvorfor lærer du tysk?\nNadia: Jeg skal snart jobbe på et hotell i Dresden.\nMoritz: Veldig bra! Har du flere spørsmål?\nNadia: Ja: Kan du snakke langsomt, er du snill?}
gap[q]: ___ kommst du? – Aus Italien. = Woher & Wo, Woher, Wohin :: {Origin: „woher“.|Opphav: „woher“.}
gap[q]: ___ gehst du? – Ins Kino. = Wohin & Wo, Woher, Wohin :: {Direction: „wohin“.|Retning: „wohin“.}
mc[q]: {„Hast du kein Auto?“ – You do have one. What do you say?|„Hast du kein Auto?“ – Du har bil. Hva sier du?} = Doch! ; Ja! ; Nein! ; Bitte! :: {Disagreeing with a negative question: „doch“.|Du er uenig i et nektende spørsmål: „doch“.}
ord[q]: Warum lernst du Deutsch = {Why are you learning German?|Hvorfor lærer du tysk?} :: {Question word first, then the verb, then „du“.|Spørreord først, så verbet, så „du“ – som på norsk.}
de[q]: {Do you live here? (informal)|Bor du her?} = Wohnst du hier? :: {Yes/no question: the verb comes first. German has no helping word like “do”.|Ja/nei-spørsmål: verbet står først, som på norsk.}
de[q]: {When does the film start?|Når begynner filmen?} = Wann beginnt der Film? ; Wann fängt der Film an? :: {Question word, then the verb, then the subject. With „anfangen“ the „an“ goes to the end.|Spørreord, så verbet, så subjektet. Med „anfangen“ står „an“ til slutt.}
mc[q]: {What is correct?|Hva er riktig?} = Sprichst du Englisch? ; Tust du Englisch sprechen? ; Du sprichst Englisch was? ; Machst du sprechen Englisch? :: {Simply put the verb first.|Bare sett verbet først.}
pair[q]: wer=der Lehrer ; wo=in Berlin ; wann=um acht Uhr ; warum=weil ich Zeit habe ; wie viel=zehn Euro
to[q]: Wie lange dauert der Kurs? = {How long does the course take?|Hvor lenge varer kurset?} ; {How long does the course last?|Hvor lang tid tar kurset?} ; {How long is the course?|Hvor langt er kurset?} :: {„Wie lange“ asks about duration; „dauern“ = to last, to take (time).|„Wie lange“ spør om varighet; „dauern“ = å vare, å ta (tid).}
gap[voc]: Ich ___ Berlin sehr gut. = kenne & kenne, weiß, kann :: {„kennen“ for people and places, „wissen“ for facts.|„kennen“ om personer og steder, „wissen“ om fakta – som å kjenne og å vite.}
rq: {Who is Moritz?|Hvem er Moritz?} = {the teacher|læreren} ; {a new student|en ny elev} ; {a hotel guest|en hotellgjest} :: „Bist du nicht der Lehrer? – Doch!“
rq: {Why is Nadia learning German?|Hvorfor lærer Nadia tysk?} = {for her work in a hotel|på grunn av jobb på et hotell} ; {for her studies|på grunn av studiene} ; {for her family|på grunn av familien}
= {You can ask all kinds of questions and answer with doch.|Du kan stille alle slags spørsmål og svare med doch.}

@ a1-08 | Wetter und Kleidung | {Weather, seasons, what to wear|Vær, årstider, klær} | {Weather & clothes|Vær og klær} | a1.weather | g-vokalwechsel
! {Talk about the weather|Snakke om været} ; {Name clothes and colours|Nevne klær og farger} ; {Use verbs with a vowel change|Bruke verb med vokalskifte}
# {It is raining|Det regner} : {Weather has the subject „es“: „Es regnet.“ – „Es schneit.“ – „Es ist kalt.“ – „Die Sonne scheint.“|Vær har subjektet „es“, som norsk «det»: „Es regnet.“ – „Es schneit.“ – „Es ist kalt.“ – „Die Sonne scheint.“}
# {Seasons and months|Årstider og måneder} : {They are all „der“ and take „im“: „im Sommer“, „im Winter“, „im Juli“.|Alle er „der“ og får „im“: „im Sommer“, „im Winter“, „im Juli“.}
# {Wearing things|Ha på seg} : {„tragen“ = to wear: „ich trage“, „du trägst“, „er trägt“. To put on is „anziehen“: „Ich ziehe einen Pullover an.“|„tragen“ = å ha på seg: „ich trage“, „du trägst“, „er trägt“. Å ta på er „anziehen“: „Ich ziehe einen Pullover an.“}
# {Colours|Farger} : {After „ist“ the colour never changes: „Die Jacke ist rot.“ – „Die Schuhe sind rot.“|Etter „ist“ forandrer fargen seg aldri – ikke engang i flertall: „Die Jacke ist rot.“ – „Die Schuhe sind rot.“ (På norsk: røde!)}
> Heute scheint die Sonne. = {The sun is shining today.|I dag skinner sola.}
> Im Winter schneit es oft. = {It often snows in winter.|Om vinteren snør det ofte.}
> Er trägt eine blaue Jacke. = {He is wearing a blue jacket.|Han har på seg en blå jakke.}
> Es ist kalt und windig. = {It is cold and windy.|Det er kaldt og det blåser.}
> Ich ziehe einen Pullover an. = {I’m putting on a sweater.|Jeg tar på meg en genser.}
+ das Wetter = {weather|vær}
+ der Regen = {rain|regn}
+ der Schnee = {snow|snø}
+ der Wind, Winde = {wind|vind}
+ regnen, regnet, regnete, hat geregnet = {to rain|å regne}
+ schneien, schneit, schneite, hat geschneit = {to snow|å snø}
+ scheinen, scheint, schien, hat geschienen = {to shine|å skinne}
+ warm, wärmer, am wärmsten = {warm|varm}
+ kalt, kälter, am kältesten = {cold|kald}
+ der Frühling, Frühlinge = {spring|vår}
+ der Sommer, Sommer = {summer|sommer}
+ der Herbst, Herbste = {autumn|høst}
+ der Winter, Winter = {winter|vinter}
+ die Jacke, Jacken = {jacket|jakke}
+ die Hose, Hosen = {trousers, pants|bukse}
+ das Hemd, Hemden = {shirt|skjorte}
+ der Pullover, Pullover = {sweater|genser}
+ der Schuh, Schuhe = {shoe|sko}
+ das Kleid, Kleider = {dress|kjole}
+ der Regenschirm, Regenschirme = {umbrella|paraply}
+ tragen, trägt, trug, hat getragen = {to wear; to carry|å ha på seg; å bære}
+ anziehen, zieht an, zog an, hat angezogen = {to put on|å ta på}
+ rot #adj = {red|rød}
+ blau #adj = {blue|blå}
+ grün #adj = {green|grønn}
+ schwarz #adj = {black|svart}
+ weiß #adj = {white|hvit}
R Das Wetter am Wochenende = Am Samstag ist es im Norden kühl und windig. An der Küste regnet es den ganzen Tag, also vergessen Sie den Regenschirm nicht! In der Mitte von Deutschland bleibt es trocken, aber grau. Im Süden scheint die Sonne, und es wird bis zu 18 Grad warm. Am Sonntag kommt der Regen auch nach Bayern. In den Alpen schneit es sogar noch. Ziehen Sie also warme Kleidung an, wenn Sie wandern gehen.
r {On Saturday it will be cool and windy in the north. On the coast it will rain all day, so don’t forget your umbrella! In the middle of Germany it will stay dry but grey. In the south the sun will shine, and it will get up to 18 degrees. On Sunday the rain will reach Bavaria too. In the Alps it will even snow. So put on warm clothes if you go hiking.|På lørdag er det kjølig og vind i nord. På kysten regner det hele dagen, så ikke glem paraplyen! Midt i Tyskland holder det seg tørt, men grått. I sør skinner sola, og det blir opptil 18 grader. På søndag kommer regnet til Bayern også. I Alpene snør det til og med ennå. Ta derfor på varme klær hvis du skal på tur.}
gap[pres]: Er ___ heute ein Hemd. = trägt & trage, tragt, trägt :: {a → ä: „er trägt“.|a → ä: „er trägt“.}
gap[time]: ___ Sommer fahren wir ans Meer. = Im & Am, Im, Um :: {Seasons with „im“.|Årstider med „im“.}
mc[voc]: {Dark clouds, everyone has an umbrella.|Mørke skyer, alle har paraply.} = Es regnet. ; Es schneit. ; Die Sonne scheint. ; Es ist heiß. :: {Clouds and umbrellas mean rain: „Es regnet.“ „Es schneit“ = it is snowing.|Skyer og paraplyer betyr regn: „Es regnet.“ „Es schneit“ = det snør.}
mc[adj]: {What is correct?|Hva er riktig?} = Die Schuhe sind rot. ; Die Schuhe sind rote. ; Die Schuhe ist rot. ; Die Schuhe sind roten. :: {After „sind“ the adjective has no ending.|Etter „sind“ har adjektivet ingen endelse.}
de[voc]: {It is cold today.|Det er kaldt i dag.} = Heute ist es kalt. ; Es ist heute kalt. ; Es ist kalt heute. :: {Weather sentences need „es“. If „heute“ is first, the verb comes second and „es“ after it.|Om været brukes „es“ (det). Står „heute“ først, kommer verbet på andreplass og „es“ etter det.}
de[case]: {I’m wearing a sweater.|Jeg har på meg en genser.} = Ich trage einen Pullover. ; Ich habe einen Pullover an. :: {„der Pullover“ is the object → accusative „einen Pullover“. „tragen“ = to wear.|„der Pullover“ er objekt → akkusativ „einen Pullover“. „tragen“ = å ha på seg.}
ord[v2]: Im Winter schneit es oft = {It often snows in winter.|Om vinteren snør det ofte.} ; Es schneit im Winter oft ; Es schneit oft im Winter ; Oft schneit es im Winter :: {„Im Winter“ is first → verb second, then „es“.|„Im Winter“ står først → verbet på andreplass, så „es“ – som på norsk.}
err[pres]: Er *tragt* eine rote Jacke = trägt :: {a → ä with „du“ and „er/sie“.|a → ä ved „du“ og „er/sie“.}
to[voc]: Die Sonne scheint, aber es ist kalt. = {The sun is shining, but it is cold.|Sola skinner, men det er kaldt.} ; {The sun is shining, but it's cold.|Solen skinner, men det er kaldt.} ; {The sun shines, but it is cold.|Det er sol, men det er kaldt.} :: {„aber“ = but. It does not change the word order: „aber es ist kalt“.|„aber“ = men. Det endrer ikke ordstillingen: „aber es ist kalt“.}
pair[voc]: der Schnee=weiß ; die Sonne=gelb ; der Wald=grün ; die Nacht=schwarz ; das Meer=blau
rq: {Where is it sunny on Saturday?|Hvor er det sol på lørdag?} = {in the south|i sør} ; {on the coast|på kysten} ; {in the north|i nord} ; {nowhere|ingen steder}
rq: {What does the report say about the Alps?|Hva sier værmeldingen om Alpene?} = {It is still snowing there.|Det snør der ennå.} ; {It is 18 degrees.|Det er 18 grader.} ; {It stays dry.|Det holder seg tørt.}
= {You can talk about weather, seasons and clothes.|Du kan snakke om vær, årstider og klær.}

@ a1-09 | Im Café | {Ordering, tasting, paying|Bestille, smake, betale} | {Café|Kafé} | a1.cafe | g-modal
! {Order politely|Bestille høflig} ; {Name drinks and cakes|Nevne drikke og kaker} ; {Pay and tip|Betale og gi tips}
# {Ordering politely|Bestille høflig} : {„Ich hätte gern …“ and „Ich möchte …“ are both polite. „Ich will …“ sounds rude when ordering.|„Ich hätte gern …“ og „Ich möchte …“ er begge høflige. „Ich will …“ høres uhøflig ut når du bestiller.}
# {Modal verbs|Modalverb} : {With „können“, „möchten“, „müssen“ the second verb goes to the **end** in its basic form: „Kann ich mit Karte zahlen?“ – „Ich möchte einen Tee trinken.“|Med „können“, „möchten“, „müssen“ står det andre verbet **til slutt** i grunnform: „Kann ich mit Karte zahlen?“ – „Ich möchte einen Tee trinken.“}
# {Coffee and cake|Kaffe og kake} : {„Kaffee und Kuchen“ at around three or four in the afternoon is a German tradition, especially on Sundays.|„Kaffee und Kuchen“ rundt klokka tre–fire om ettermiddagen er en tysk tradisjon, særlig på søndager.}
# {Paying|Betale} : {„Zahlen, bitte!“ Often you are asked „Zusammen oder getrennt?“ – together or separately. Tip is about 5–10 %: you say the rounded sum, „Stimmt so“ means keep the change.|„Zahlen, bitte!“ Ofte blir du spurt „Zusammen oder getrennt?“ – sammen eller hver for seg. Tips er rundt 5–10 %: Du sier den avrundede summen, „Stimmt so“ betyr at de kan beholde resten.}
> Ich hätte gern einen Kaffee. = {I’d like a coffee.|Jeg vil gjerne ha en kaffe.}
> Möchten Sie ein Stück Kuchen? = {Would you like a piece of cake?|Vil du ha et kakestykke?}
> Der Apfelkuchen schmeckt sehr gut. = {The apple cake tastes very good.|Eplekaka smaker veldig godt.}
> Können wir getrennt zahlen? = {Can we pay separately?|Kan vi betale hver for oss?}
> Stimmt so, danke! = {Keep the change, thank you!|Det er greit sånn, takk!}
+ das Café, Cafés = {café|kafé}
+ der Kaffee, Kaffees = {coffee|kaffe}
+ der Tee, Tees = {tea|te}
+ der Kuchen, Kuchen = {cake|kake}
+ die Torte, Torten = {layer cake|bløtkake}
+ das Stück, Stücke = {piece|stykke}
+ die Tasse, Tassen = {cup|kopp}
+ das Glas, Gläser = {glass|glass}
+ die Speisekarte, Speisekarten = {menu|meny}
+ der Kellner, Kellner = {waiter|servitør (mann)}
+ die Kellnerin, Kellnerinnen = {waitress|servitør (kvinne)}
+ die Rechnung, Rechnungen = {bill|regning}
+ das Trinkgeld, Trinkgelder = {tip|tips}
+ der Zucker = {sugar|sukker}
+ die Sahne = {cream|krem, fløte}
+ bestellen, bestellt, bestellte, hat bestellt = {to order|å bestille}
+ schmecken, schmeckt, schmeckte, hat geschmeckt = {to taste|å smake}
+ zahlen, zahlt, zahlte, hat gezahlt = {to pay|å betale}
+ ich hätte gern #phrase = {I would like|jeg vil gjerne ha}
+ zusammen #adv = {together|sammen}
+ getrennt #adj = {separate(ly)|hver for seg}
+ lecker, leckerer, am leckersten = {delicious|deilig, god}
+ frei #adj = {free|ledig}
R Kaffee und Kuchen = Kellnerin: Guten Tag! Was darf es sein?\nHanna: Ich hätte gern einen Cappuccino und ein Stück Apfelkuchen.\nKellnerin: Mit Sahne?\nHanna: Ja, bitte.\nKellnerin: Und für Sie?\nOtto: Ich möchte einen Tee mit Zitrone. Kuchen esse ich heute nicht.\nHanna: Wirklich nicht? Der Kuchen schmeckt hier so lecker!\nOtto: Na gut, dann nehme ich auch ein Stück.\nKellnerin: Zusammen oder getrennt?\nOtto: Zusammen, ich lade dich ein.\nKellnerin: Das macht vierzehn Euro zwanzig.\nOtto: Sechzehn, stimmt so.
r {Waitress: Hello! What can I get you?\nHanna: I’d like a cappuccino and a piece of apple cake.\nWaitress: With cream?\nHanna: Yes, please.\nWaitress: And for you?\nOtto: I’d like a tea with lemon. I’m not eating cake today.\nHanna: Really not? The cake here is so delicious!\nOtto: All right, then I’ll have a piece too.\nWaitress: Together or separately?\nOtto: Together, it’s on me.\nWaitress: That’s fourteen euros twenty.\nOtto: Sixteen, keep the change.|Servitør: God dag! Hva skal det være?\nHanna: Jeg vil gjerne ha en cappuccino og et stykke eplekake.\nServitør: Med krem?\nHanna: Ja takk.\nServitør: Og til deg?\nOtto: Jeg vil ha te med sitron. Kake spiser jeg ikke i dag.\nHanna: Virkelig ikke? Kaka her er så god!\nOtto: Ja vel, da tar jeg også et stykke.\nServitør: Sammen eller hver for seg?\nOtto: Sammen, jeg spanderer.\nServitør: Det blir fjorten euro og tjue.\nOtto: Seksten, det er greit sånn.}
mc[voc]: {How do you order most politely?|Hvordan bestiller du høfligst?} = Ich hätte gern einen Tee. ; Ich will einen Tee! ; Gib mir Tee! ; Ich habe einen Tee. :: {„Ich hätte gern …“ (I would like) is the polite way to order; „Ich will“ and „Gib mir“ sound rude.|„Ich hätte gern …“ (jeg vil gjerne ha) er den høflige måten å bestille på; „Ich will“ og „Gib mir“ virker uhøflige.}
gap[case]: Ich möchte ___ Kaffee, bitte. = einen & ein, eine, einen :: {„der Kaffee“ → accusative „einen Kaffee“.|„der Kaffee“ → akkusativ „einen Kaffee“.}
ord[mod]: Kann ich mit Karte zahlen = {Can I pay by card?|Kan jeg betale med kort?} :: {Question with a modal verb: „kann“ first, the other verb „zahlen“ at the very end.|Spørsmål med modalverb: „kann“ først, det andre verbet „zahlen“ helt til slutt.}
gap[mod]: Wir möchten gern ___. = zahlen & zahlen, zahlt, gezahlt :: {After a modal verb: basic form at the end.|Etter et modalverb: grunnform til slutt.}
mc[voc]: {„Zusammen oder getrennt?“ What does the waiter want to know?|„Zusammen oder getrennt?“ Hva vil servitøren vite?} = {whether you pay together|om dere betaler sammen} ; {whether you want milk|om du vil ha melk} ; {where you want to sit|hvor dere vil sitte} ; {whether it tastes good|om det smaker} :: {„zusammen“ = together, „getrennt“ = separately: one bill or one each.|„zusammen“ = sammen, „getrennt“ = hver for seg: én regning eller én hver.}
de[voc]: {The cake tastes good.|Kaka smaker godt.} = Der Kuchen schmeckt gut. ; Der Kuchen schmeckt lecker. :: {„Kuchen“ is masculine: „der Kuchen“. „schmecken“ = to taste; „gut“ gets no ending.|„Kuchen“ er hankjønn: „der Kuchen“. „schmecken“ = å smake; „gut“ bøyes ikke.}
de[mod]: {Can I have the menu, please?|Kan jeg få menyen, er du snill?} = Kann ich bitte die Speisekarte haben? ; Kann ich die Speisekarte haben, bitte? ; Könnte ich bitte die Speisekarte haben? ; Kann ich bitte die Speisekarte bekommen? ; Kann ich die Karte haben, bitte? :: {Modal verb first, „haben“ at the very end. The menu is „die Speisekarte“ – „das Menü“ is a set meal.|Modalverbet først, „haben“ helt til slutt. Menyen heter „die Speisekarte“ – „das Menü“ er et fast måltid med flere retter.}
to[voc]: Ist der Platz noch frei? = {Is this seat free?|Er plassen ledig?} ; {Is this seat still free?|Er denne plassen ledig?} ; {Is this place free?|Er det ledig her?} ; {Is the seat still free?|Er plassen fortsatt ledig?} :: {„noch“ = still; „frei“ here means not taken. This is how you ask whether you may sit down.|„noch“ = fortsatt; „frei“ betyr her ledig. Slik spør du om du kan sette deg.}
err[mod]: Ich möchte einen Tee *trinke* = trinken :: {Modal verb + basic form at the end.|Modalverb + grunnform til slutt.}
conj[mod]: können = {can, to be able to|å kunne} : ich=kann ; du=kannst ; er/sie=kann ; wir=können :: {„ich“ and „er“ have no ending.|„ich“ og „er“ har ingen endelse.}
rq: {Who pays?|Hvem betaler?} = Otto ; Hanna ; {each for themselves|hver for seg} :: „Zusammen, ich lade dich ein.“
rq: {How much tip does Otto give?|Hvor mye tips gir Otto?} = 1,80 € ; 16 € ; 14,20 € ; {nothing|ingenting} :: 16 − 14,20 = 1,80 €
= {You can order, pay and tip in a café.|Du kan bestille, betale og gi tips på kafé.}

@ a1-10 | Hobbys | {What you like doing and how often|Hva du liker å gjøre og hvor ofte} | {Hobbies|Hobbyer} | a1.hobbies | g-pronomen-akk
! {Say what you like doing|Si hva du liker å gjøre} ; {Say how often|Si hvor ofte} ; {Use mich, dich, ihn|Bruke mich, dich, ihn}
# {gern|gern} : {To like doing something = verb + „gern“: „Ich lese gern.“ – „Ich spiele gern Fußball.“ Don’t like doing it: „nicht gern“. Best of all: „am liebsten“.|Å like å gjøre noe = verb + „gern“: „Ich lese gern.“ – „Ich spiele gern Fußball.“ Liker ikke å gjøre det: „nicht gern“. Aller helst: „am liebsten“.}
# {mögen for things|mögen om ting} : {To like a thing or a person: „Ich mag Musik.“ – „Magst du Katzen?“|Å like en ting eller en person: „Ich mag Musik.“ – „Magst du Katzen?“}
# {How often?|Hvor ofte?} : {„immer“ – „oft“ – „manchmal“ – „selten“ – „nie“. These words stand after the verb: „Ich gehe oft schwimmen.“ Once a week: „einmal pro Woche“.|„immer“ – „oft“ – „manchmal“ – „selten“ – „nie“. Ordene står etter verbet: „Ich gehe oft schwimmen.“ En gang i uka: „einmal pro Woche“.}
# {me, you, him|meg, deg, ham} : {As an object: „mich“, „dich“, „ihn“, „sie“, „es“, „uns“, „euch“, „sie/Sie“. „Ich liebe dich.“ – „Kennst du ihn?“|Som objekt: „mich“, „dich“, „ihn“, „sie“, „es“, „uns“, „euch“, „sie/Sie“. „Ich liebe dich.“ – „Kennst du ihn?“}
> Ich spiele gern Gitarre. = {I like playing the guitar.|Jeg liker å spille gitar.}
> Am liebsten koche ich mit Freunden. = {What I like best is cooking with friends.|Aller helst lager jeg mat med venner.}
> Wir gehen einmal pro Woche schwimmen. = {We go swimming once a week.|Vi svømmer en gang i uka.}
> Magst du klassische Musik? = {Do you like classical music?|Liker du klassisk musikk?}
> Ich sehe ihn oft beim Sport. = {I often see him at sports.|Jeg ser ham ofte på trening.}
+ das Hobby, Hobbys = {hobby|hobby}
+ die Musik = {music|musikk}
+ das Lied, Lieder = {song|sang}
+ der Fußball, Fußbälle = {football, soccer|fotball}
+ das Spiel, Spiele = {game, match|spill, kamp}
+ der Film, Filme = {film|film}
+ das Kino, Kinos = {cinema|kino}
+ das Fahrrad, Fahrräder = {bicycle|sykkel}
+ spielen, spielt, spielte, hat gespielt = {to play|å spille, å leke}
+ lesen, liest, las, hat gelesen = {to read|å lese}
+ hören, hört, hörte, hat gehört = {to hear, to listen|å høre}
+ schwimmen, schwimmt, schwamm, ist geschwommen = {to swim|å svømme}
+ wandern, wandert, wanderte, ist gewandert = {to hike|å gå tur}
+ tanzen, tanzt, tanzte, hat getanzt = {to dance|å danse}
+ singen, singt, sang, hat gesungen = {to sing|å synge}
+ malen, malt, malte, hat gemalt = {to paint|å male}
+ mögen, mag, mochte, hat gemocht = {to like|å like}
+ gern, lieber, am liebsten = {gladly (with verbs: to like doing)|gjerne}
+ manchmal #adv = {sometimes|av og til}
+ selten #adv = {rarely|sjelden}
+ nie #adv = {never|aldri}
+ langweilig, langweiliger, am langweiligsten = {boring|kjedelig}
+ interessant, interessanter, am interessantesten = {interesting|interessant}
R Was machst du gern? = Frieda ist 24 und hat viele Hobbys. Sie spielt seit zehn Jahren Handball und trainiert zweimal pro Woche. Am Samstag hat sie oft ein Spiel. Sie liest auch gern, am liebsten Krimis. Ihr Bruder Karl mag Sport nicht. Er findet ihn langweilig! Karl malt lieber und hört dabei laute Musik. Manchmal gehen die beiden zusammen ins Kino. Danach reden sie lange über den Film, denn sie haben nie die gleiche Meinung.
r {Frieda is 24 and has many hobbies. She has been playing handball for ten years and trains twice a week. She often has a match on Saturday. She also likes reading, crime novels most of all. Her brother Karl doesn’t like sport. He finds it boring! Karl prefers painting and listens to loud music at the same time. Sometimes the two of them go to the cinema together. Afterwards they talk about the film for a long time, because they never have the same opinion.|Frieda er 24 og har mange hobbyer. Hun har spilt håndball i ti år og trener to ganger i uka. På lørdag har hun ofte kamp. Hun liker også å lese, aller helst krim. Broren hennes Karl liker ikke sport. Han synes det er kjedelig! Karl vil heller male, og da hører han på høy musikk. Av og til går de to på kino sammen. Etterpå snakker de lenge om filmen, for de er aldri enige.}
gap[voc]: Ich lese ___. = gern / gerne & gern, mag, gefallen :: {To like doing = verb + „gern“.|Å like å gjøre = verb + „gern“.}
gap[pron]: Das ist Paul. Kennst du ___? = ihn & er, ihn, ihm :: {Object: „er“ → „ihn“.|Objekt: „er“ → „ihn“.}
gap[pron]: Ich liebe ___. (du) = dich & du, dir, dich :: {Object: „du“ → „dich“.|Objekt: „du“ → „dich“.}
mc[voc]: {How do you say “I like cats”?|Hvordan sier du «jeg liker katter»?} = Ich mag Katzen. ; Ich gern Katzen. ; Ich bin Katzen gern. ; Ich mache Katzen. :: {Things and people with „mögen“.|Ting og personer med „mögen“.}
ord[v2]: Wir gehen oft ins Kino = {We often go to the cinema.|Vi går ofte på kino.} ; Oft gehen wir ins Kino ; Ins Kino gehen wir oft :: {The verb is second; „oft“ comes right after it, the place „ins Kino“ at the end.|Verbet står på andreplass; „oft“ kommer rett etter, stedet „ins Kino“ til slutt.}
pair[voc]: immer=100 % ; oft=70 % ; manchmal=40 % ; selten=10 % ; nie=0 %
de[voc]: {I like dancing.|Jeg liker å danse.} = Ich tanze gern. ; Ich tanze gerne. ; Ich mag Tanzen. ; Ich mag tanzen. :: {To like doing something: verb + „gern“. There is no „Ich mag zu tanzen“.|Å like å gjøre noe: verb + „gern“. Det heter ikke „Ich mag zu tanzen“.}
de[voc]: {He never watches TV.|Han ser aldri på TV.} = Er sieht nie fern. ; Er guckt nie fern. ; Er schaut nie fern. :: {„fernsehen“ is separable and changes its vowel: „er sieht … fern“. „nie“ = never.|„fernsehen“ er løst sammensatt og skifter vokal: „er sieht … fern“. „nie“ = aldri.}
to[voc]: Am liebsten höre ich Musik. = {Most of all I like listening to music.|Aller helst hører jeg på musikk.} ; {I like listening to music best.|Helst hører jeg på musikk.} ; {What I like best is listening to music.|Jeg liker best å høre på musikk.} ; {I like listening to music most of all.|Aller helst hører jeg musikk.} :: {„am liebsten“ is the highest form of „gern“: gern – lieber – am liebsten.|„am liebsten“ er høyeste grad av „gern“: gern – lieber – am liebsten.}
err[pron]: Siehst du *er* = ihn :: {Object: „ihn“.|Objekt: „ihn“.}
conj[pres]: lesen = {to read|å lese} : ich=lese ; du=liest ; er/sie=liest ; wir=lesen :: {e → ie with „du“ and „er/sie“.|e → ie ved „du“ og „er/sie“.}
rq: {What does Karl think of sport?|Hva synes Karl om sport?} = {boring|kjedelig} ; {interesting|interessant} ; {too expensive|for dyrt} :: „Er findet ihn langweilig!“
rq: {How often does Frieda train?|Hvor ofte trener Frieda?} = {twice a week|to ganger i uka} ; {once a week|en gang i uka} ; {every day|hver dag}
= {You can talk about hobbies and say how often you do something.|Du kan snakke om hobbyer og si hvor ofte du gjør noe.}

@ a1-11 | Geburtstag und Datum | {Months, dates, congratulations|Måneder, datoer, gratulasjoner} | {Dates|Datoer} | a1.dates | g-imperativ
! {Say dates and birthdays|Si datoer og bursdager} ; {Congratulate and invite|Gratulere og invitere} ; {Ask someone to do something|Be noen om noe}
# {The months|Månedene} : {„Januar, Februar, März, April, Mai, Juni, Juli, August, September, Oktober, November, Dezember“ – all „der“, with „im“: „im Mai“.|„Januar, Februar, März, April, Mai, Juni, Juli, August, September, Oktober, November, Dezember“ – alle er „der“, med „im“: „im Mai“.}
# {Dates|Datoer} : {Up to 19 the ending is -te, from 20 -ste: „der zweite Mai“, „der zwanzigste Mai“. Irregular: „erste“, „dritte“, „siebte“. On: „am zweiten Mai“ with -n.|Til og med 19 er endelsen -te, fra 20 -ste: „der zweite Mai“, „der zwanzigste Mai“. Uregelrett: „erste“, „dritte“, „siebte“. Den: „am zweiten Mai“ med -n.}
# {Never too early!|Aldri for tidlig!} : {„Herzlichen Glückwunsch zum Geburtstag!“ or „Alles Gute!“ In Germany congratulating **before** the day is bad luck. Many celebrate into it at midnight: „reinfeiern“.|„Herzlichen Glückwunsch zum Geburtstag!“ eller „Alles Gute!“ I Tyskland bringer det ulykke å gratulere **før** dagen. Mange feirer inn i dagen ved midnatt: „reinfeiern“.}
# {Requests|Oppfordringer} : {To „du“: the verb without -st: „Komm!“, „Bring Kuchen mit!“ To several: „Kommt!“ Formal: „Kommen Sie!“ With „bitte“ it sounds friendly.|Til „du“: verbet uten -st: „Komm!“, „Bring Kuchen mit!“ Til flere: „Kommt!“ Høflig: „Kommen Sie!“ Med „bitte“ høres det vennlig ut.}
> Ich habe am dritten Mai Geburtstag. = {My birthday is on the third of May.|Jeg har bursdag tredje mai.}
> Herzlichen Glückwunsch zum Geburtstag! = {Happy birthday!|Gratulerer med dagen!}
> Heute ist der erste Januar. = {Today is the first of January.|I dag er det første januar.}
> Komm doch auch zu meiner Party! = {Do come to my party too!|Kom på festen min, du også!}
> Bring bitte einen Salat mit. = {Please bring a salad.|Ta med en salat, er du snill.}
+ der Geburtstag, Geburtstage = {birthday|bursdag}
+ der Monat, Monate = {month|måned}
+ das Datum, Daten = {date|dato}
+ die Party, Partys = {party|fest}
+ das Geschenk, Geschenke = {present|gave}
+ die Einladung, Einladungen = {invitation|invitasjon}
+ der Gast, Gäste = {guest|gjest}
+ der Glückwunsch, Glückwünsche = {congratulation|gratulasjon}
+ die Kerze, Kerzen = {candle|lys (stearinlys)}
+ Alles Gute! #phrase = {All the best!|Alt godt!}
+ feiern, feiert, feierte, hat gefeiert = {to celebrate|å feire}
+ einladen, lädt ein, lud ein, hat eingeladen = {to invite|å invitere}
+ mitbringen, bringt mit, brachte mit, hat mitgebracht = {to bring along|å ta med}
+ schenken, schenkt, schenkte, hat geschenkt = {to give (as a present)|å gi (i gave)}
+ geben, gibt, gab, hat gegeben = {to give|å gi}
+ der Januar = {January|januar}
+ der März = {March|mars}
+ der Mai = {May|mai}
+ der Juli = {July|juli}
+ der Oktober = {October|oktober}
+ der Dezember = {December|desember}
+ erste #num = {first|første}
+ dritte #num = {third|tredje}
R Die Einladung = Liebe Freunde,\nam 14. Juni werde ich dreißig! Das möchte ich mit euch feiern. Kommt am Samstag ab 18 Uhr in meinen Garten. Ich grille, und es gibt natürlich Kuchen. Bringt bitte einen Salat oder ein Getränk mit. Geschenke brauche ich nicht, aber gute Laune! Gebt mir bitte bis zum ersten Juni Bescheid. Und bitte nicht vorher gratulieren – das bringt Unglück!\nLiebe Grüße\nEure Johanna
r {Dear friends,\non 14 June I’m turning thirty! I’d like to celebrate with you. Come to my garden on Saturday from 6 pm. I’ll have a barbecue, and of course there’ll be cake. Please bring a salad or something to drink. I don’t need presents, but good spirits! Please let me know by the first of June. And please don’t congratulate me before the day – that brings bad luck!\nLove,\nJohanna|Kjære venner,\n14. juni fyller jeg tretti! Det vil jeg gjerne feire med dere. Kom til hagen min på lørdag fra klokka 18. Jeg griller, og det blir selvfølgelig kake. Ta med en salat eller noe å drikke. Gaver trenger jeg ikke, men godt humør! Gi meg beskjed innen første juni. Og ikke gratuler på forhånd – det bringer ulykke!\nHilsen\nJohanna}
gap[time]: Ich habe ___ zehnten Juli Geburtstag. = am & am, im, um :: {Dates with „am“.|Datoer med „am“.}
mc[num]: {How do you say “on 3 May”?|Hvordan sier du «den 3. mai»?} = am dritten Mai ; am dreiten Mai ; im dritte Mai ; am drei Mai :: {„drei“ → „dritte“; after „am“ -n.|„drei“ → „dritte“; etter „am“ -n.}
mc[voc]: {When do you congratulate in Germany?|Når gratulerer man i Tyskland?} = {on the day or later|på dagen eller senere} ; {a day early|dagen før} ; {a week early|en uke før} :: {Congratulating too early is bad luck.|Å gratulere for tidlig bringer ulykke.}
gap[oth]: ___ bitte einen Salat mit! (du) = Bring / Bringe & Bring, Bringst, Bringt :: {Request to „du“: verb without -st.|Oppfordring til „du“: verbet uten -st.}
ord[v2]: Im Mai feiern wir eine Party = {In May we’re having a party.|I mai har vi fest.} ; Wir feiern im Mai eine Party ; Wir feiern eine Party im Mai ; Eine Party feiern wir im Mai :: {„Im Mai“ is first → verb second, then „wir“.|„Im Mai“ står først → verbet på andreplass, så „wir“ – som på norsk.}
de[voc]: {Happy birthday!|Gratulerer med dagen!} = Herzlichen Glückwunsch zum Geburtstag! ; Alles Gute zum Geburtstag! ; Herzlichen Glückwunsch! ; Alles Gute! :: {Fixed greeting, literally “Hearty congratulations on the birthday”; „zum“ = „zu dem“.|Fast hilsen, ordrett «Hjertelig gratulasjon til fødselsdagen»; „zum“ = „zu dem“.}
de[time]: {My birthday is in August.|Jeg har bursdag i august.} = Ich habe im August Geburtstag. ; Mein Geburtstag ist im August. ; Im August habe ich Geburtstag. :: {Months take „im“: „im August“. German says „Geburtstag haben“, without an article.|Måneder står med „im“: „im August“. På tysk heter det „Geburtstag haben“, uten artikkel – som «ha bursdag».}
pair[num]: erste=1. ; zweite=2. ; dritte=3. ; siebte=7. ; zwanzigste=20.
to[voc]: Er lädt seine Freunde ein. = {He invites his friends.|Han inviterer vennene sine.} ; {He is inviting his friends.|Han inviterer sine venner.} :: {„einladen“ is separable and changes a → ä: „er lädt … ein“ = he invites.|„einladen“ er løst sammensatt og skifter a → ä: „er lädt … ein“ = han inviterer.}
err[time]: Anna hat *im* zweiten April Geburtstag = am :: {A day: „am“; only the month: „im“.|En dag: „am“; bare måneden: „im“.}
rq: {What should the guests bring?|Hva skal gjestene ta med?} = {a salad or a drink|salat eller drikke} ; {presents|gaver} ; {cake|kake} ; {candles|lys}
rq: {Until when should they answer?|Innen når skal de svare?} = {1 June|1. juni} ; {14 June|14. juni} ; {Saturday|lørdag}
= {You can say dates, congratulate people and write an invitation.|Du kan si datoer, gratulere og skrive en invitasjon.}

@ a1-12 | In der Stadt | {Places, asking the way, giving directions|Steder, spørre om veien, forklare veien} | {In town|I byen} | a1.town | g-praep-akk
! {Name places in town|Nevne steder i byen} ; {Ask for the way|Spørre om veien} ; {Give directions|Forklare veien}
# {Asking the way|Spørre om veien} : {„Entschuldigung, wie komme ich zum Bahnhof?“ – „zum“ for der- and das-words, „zur“ for die-words: „zur Post“.|„Entschuldigung, wie komme ich zum Bahnhof?“ – „zum“ for der- og das-ord, „zur“ for die-ord: „zur Post“.}
# {Directions|Veibeskrivelse} : {„geradeaus“ straight on, „links“ left, „rechts“ right, „an der Ampel“ at the traffic lights, „die zweite Straße rechts“ the second street on the right.|„geradeaus“ rett fram, „links“ til venstre, „rechts“ til høyre, „an der Ampel“ ved trafikklyset, „die zweite Straße rechts“ den andre gata til høyre.}
# {Where is it?|Hvor er det?} : {„neben“ next to, „gegenüber“ opposite, „zwischen“ between, „hinter“ behind, „vor“ in front of. Example: „neben der Bank“.|„neben“ ved siden av, „gegenüber“ overfor, „zwischen“ mellom, „hinter“ bak, „vor“ foran. Eksempel: „neben der Bank“.}
# {Prepositions with the accusative|Preposisjoner med akkusativ} : {„durch“ through, „für“ for, „gegen“ against, „ohne“ without, „um“ around **always** take the accusative: „durch den Park“, „ohne den Schlüssel“.|„durch“ gjennom, „für“ for, „gegen“ mot, „ohne“ uten, „um“ rundt tar **alltid** akkusativ: „durch den Park“, „ohne den Schlüssel“.}
> Wie komme ich zum Bahnhof? = {How do I get to the station?|Hvordan kommer jeg til stasjonen?}
> Gehen Sie hier geradeaus. = {Go straight on here.|Gå rett fram her.}
> Die Apotheke ist neben der Bank. = {The pharmacy is next to the bank.|Apoteket er ved siden av banken.}
> Wir gehen durch den Park. = {We’re walking through the park.|Vi går gjennom parken.}
> Nehmen Sie die zweite Straße links. = {Take the second street on the left.|Ta den andre gata til venstre.}
+ der Bahnhof, Bahnhöfe = {railway station|jernbanestasjon}
+ die Haltestelle, Haltestellen = {(bus, tram) stop|holdeplass}
+ die Post = {post office|postkontor}
+ die Bank, Banken = {bank|bank}
+ die Apotheke, Apotheken = {pharmacy|apotek}
+ das Krankenhaus, Krankenhäuser = {hospital|sykehus}
+ die Kirche, Kirchen = {church|kirke}
+ das Rathaus, Rathäuser = {town hall|rådhus}
+ der Markt, Märkte = {market|marked, torg}
+ das Museum, Museen = {museum|museum}
+ der Park, Parks = {park|park}
+ die Ampel, Ampeln = {traffic lights|trafikklys}
+ die Brücke, Brücken = {bridge|bro}
+ der Weg, Wege = {way, path|vei}
+ links #adv = {left|til venstre}
+ rechts #adv = {right|til høyre}
+ geradeaus #adv = {straight on|rett fram}
+ neben #prep = {next to|ved siden av}
+ gegenüber #prep = {opposite|overfor}
+ zwischen #prep = {between|mellom}
+ durch #prep = {through|gjennom}
+ für #prep = {for|for, til}
+ ohne #prep = {without|uten}
+ suchen, sucht, suchte, hat gesucht = {to look for|å lete etter}
+ finden, findet, fand, hat gefunden = {to find|å finne}
+ weit, weiter, am weitesten = {far|langt}
R Wo ist das Museum? = Touristin: Entschuldigung, ich suche das Stadtmuseum.\nGünter: Das ist nicht weit. Gehen Sie hier geradeaus bis zur Ampel.\nTouristin: Bis zur Ampel, gut.\nGünter: Dann links und über die Brücke. Das Museum ist gegenüber der Kirche.\nTouristin: Wie lange brauche ich zu Fuß?\nGünter: Etwa zehn Minuten. Aber heute ist Montag – da ist das Museum zu!\nTouristin: Oh nein! Und was kann ich sonst machen?\nGünter: Gehen Sie durch den Park zum Markt. Da gibt es gutes Essen.
r {Tourist: Excuse me, I’m looking for the city museum.\nGünter: It’s not far. Go straight on here to the traffic lights.\nTourist: To the traffic lights, good.\nGünter: Then left and over the bridge. The museum is opposite the church.\nTourist: How long will it take me on foot?\nGünter: About ten minutes. But today is Monday – the museum is closed!\nTourist: Oh no! And what else can I do?\nGünter: Walk through the park to the market. There’s good food there.|Turist: Unnskyld, jeg leter etter bymuseet.\nGünter: Det er ikke langt. Gå rett fram her til trafikklyset.\nTurist: Til trafikklyset, fint.\nGünter: Så til venstre og over broen. Museet er overfor kirken.\nTurist: Hvor lang tid bruker jeg til fots?\nGünter: Omtrent ti minutter. Men i dag er det mandag – da er museet stengt!\nTurist: Å nei! Og hva kan jeg ellers gjøre?\nGünter: Gå gjennom parken til torget. Der er det god mat.}
gap[prep]: Wie komme ich ___ Post? = zur & zum, zur, nach :: {„die Post“ → „zur Post“.|„die Post“ → „zur Post“.}
gap[prep]: Wie komme ich ___ Bahnhof? = zum & zum, zur, in :: {„der Bahnhof“ → „zum Bahnhof“.|„der Bahnhof“ → „zum Bahnhof“.}
gap[case]: Wir gehen durch ___ Park. = den & der, den, dem :: {„durch“ + accusative: „den Park“.|„durch“ + akkusativ: „den Park“.}
gap[case]: Das Geschenk ist für ___ Vater. (mein) = meinen & mein, meinen, meinem :: {„für“ + accusative: „meinen Vater“.|„für“ + akkusativ: „meinen Vater“.}
mc[voc]: {What is the opposite of „links“?|Hva er det motsatte av „links“?} = rechts ; geradeaus ; weit ; hinter :: {„links“ = left, so the opposite is „rechts“ = right; „geradeaus“ = straight on.|„links“ = venstre, så det motsatte er „rechts“ = høyre; „geradeaus“ = rett fram.}
de[voc]: {Excuse me, where is the station?|Unnskyld, hvor er stasjonen?} = Entschuldigung, wo ist der Bahnhof? ; Entschuldigen Sie, wo ist der Bahnhof? :: {„Bahnhof“ is masculine: „der Bahnhof“. After „wo“ the verb comes directly: „wo ist …?“|„Bahnhof“ er hankjønn: „der Bahnhof“. Etter „wo“ kommer verbet med en gang: „wo ist …?“}
de[voc]: {Go straight on and then left. (formal)|Gå rett fram og så til venstre. (høflig)} = Gehen Sie geradeaus und dann links. ; Gehen Sie geradeaus und dann nach links. :: {Formal request: verb first, then „Sie“ with a capital S – „Gehen Sie …“.|Høflig oppfordring: verbet først, så „Sie“ med stor S – „Gehen Sie …“.}
ord[v2]: Die Apotheke ist neben der Bank = {The pharmacy is next to the bank.|Apoteket er ved siden av banken.} ; Neben der Bank ist die Apotheke :: {Where something is: „neben“ + dative, so „die Bank“ becomes „der Bank“.|Hvor noe er: „neben“ + dativ, så „die Bank“ blir til „der Bank“.}
to[voc]: Die Haltestelle ist gegenüber. = {The stop is opposite.|Holdeplassen er rett overfor.} ; {The bus stop is opposite.|Holdeplassen er på den andre siden.} ; {The stop is across the street.|Bussholdeplassen er rett overfor.} :: {„gegenüber“ = opposite, on the other side; „die Haltestelle“ is a bus or tram stop.|„gegenüber“ = rett overfor, på den andre siden; „die Haltestelle“ er en buss- eller trikkeholdeplass.}
err[case]: Wir gehen ohne *der* Hund in den Park = den :: {„ohne“ + accusative: „ohne den Hund“.|„ohne“ + akkusativ: „ohne den Hund“.}
rq: {Why can’t the tourist visit the museum today?|Hvorfor kan ikke turisten besøke museet i dag?} = {It is closed on Mondays.|Det er stengt på mandager.} ; {It is too far.|Det er for langt.} ; {It is too expensive.|Det er for dyrt.}
rq: {Where is the museum?|Hvor er museet?} = {opposite the church|overfor kirken} ; {next to the town hall|ved siden av rådhuset} ; {in the park|i parken} ; {at the station|ved stasjonen}
= {You can ask for the way and give directions.|Du kan spørre om veien og forklare den.}
`, 'a0-05');
