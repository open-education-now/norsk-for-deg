/** German grammar A0–A2. Format: dsl.ts; further exercises per topic are generated in drills.ts. */
export const GRAMMAR_A = String.raw`
@ g-sein | A0 | {sein – to be|sein – å være} | {Verbs|Verb} | g.verb_present | a0-01
! {„sein“ is irregular and the most frequent German verb: „ich bin, du bist, er ist, wir sind, ihr seid, sie sind“.|„sein“ er uregelrett og det vanligste tyske verbet: „ich bin, du bist, er ist, wir sind, ihr seid, sie sind“.}
| {Person|Person} | sein | {Example|Eksempel} |
| ich | bin | Ich bin Anna. |
| du | bist | Du bist nett. |
| er / sie / es | ist | Sie ist müde. |
| wir | sind | Wir sind hier. |
| ihr | seid | Ihr seid spät. |
| sie / Sie | sind | Sind Sie Herr Wolf? |
~ {„ihr“ is “you” for several people you know: „Ihr seid nett.“ The formal „Sie“ has the same form as „sie“ (they): „Sie sind“.|„ihr“ er «dere»: „Ihr seid nett.“ Den høflige formen „Sie“ har samme form som „sie“ (de): „Sie sind“.}
~ {You use „sein“ for names, jobs, age and feelings: „Ich bin Lehrer.“ – „Ich bin zwanzig.“ – „Ich bin müde.“|Du bruker „sein“ om navn, yrke, alder og følelser: „Ich bin Lehrer.“ – „Ich bin zwanzig.“ – „Ich bin müde.“}
% {English has am/are/is – German has five different forms. Learn them like a rhyme.|Norsk har bare «er» – tysk har fem forskjellige former. Lær dem som et rim.}
> Wir sind heute zu Hause. = {We are at home today.|Vi er hjemme i dag.}
> Seid ihr fertig? = {Are you ready?|Er dere ferdige?}
> Das ist mein Freund. = {This is my friend.|Dette er vennen min.}
x Ich ist müde. → Ich bin müde. : {„ich“ always goes with „bin“.|„ich“ hører alltid sammen med „bin“.}
x Ihr sind nett. → Ihr seid nett. : {„ihr“ → „seid“ (with d).|„ihr“ → „seid“ (med d).}
gap: Ich ___ aus Norwegen. = bin & bin, bist, ist :: {With „ich“ the form of „sein“ is „bin“.|Med „ich“ heter formen av „sein“ „bin“.}
gap: ___ du müde? = Bist & Bist, Bin, Seid :: {„du“ takes „bist“; in a yes/no question the verb comes first.|„du“ får „bist“; i ja/nei-spørsmål kommer verbet først.}
gap: Wir ___ neu hier. = sind & sind, seid, ist :: {„wir“ takes „sind“; „seid“ belongs to „ihr“.|„wir“ får „sind“; „seid“ hører til „ihr“.}
gap: Ihr ___ sehr nett. = seid & sind, seid, seit :: {„seid“ with d is the verb; „seit“ with t means since.|„seid“ med d er verbet; „seit“ med t betyr siden.}
gap: Frau Wolf, ___ Sie krank? = sind & sind, seid, ist :: {The formal „Sie“ takes „sind“, just like „sie“ (they).|Den høflige formen „Sie“ får „sind“, akkurat som „sie“ (de).}
err: Er *bist* Koch = ist :: {„bist“ belongs to „du“; with „er“ it is „ist“.|„bist“ hører til „du“; med „er“ heter det „ist“.}
conj: sein = {to be|å være} : ich=bin ; du=bist ; er/sie=ist ; wir=sind ; ihr=seid ; sie/Sie=sind :: {„sein“ is irregular, so every form has to be learnt by heart; „wir“ and „sie/Sie“ share „sind“.|„sein“ er uregelrett, så hver form må læres utenat; „wir“ og „sie/Sie“ har begge „sind“.}
de: {You are nice. (to several friends)|Dere er hyggelige.} = Ihr seid nett. :: {Several friends are „ihr“, and „ihr“ takes „seid“ with d.|Flere venner er „ihr“, og „ihr“ får „seid“ med d.}

@ g-haben | A0 | {haben – to have|haben – å ha} | {Verbs|Verb} | g.verb_present | a0-03
! {„haben“ loses its b with „du“ and „er“: „du hast“, „er hat“.|„haben“ mister b-en ved „du“ og „er“: „du hast“, „er hat“.}
| {Person|Person} | haben |
| ich | habe |
| du | hast |
| er / sie / es | hat |
| wir | haben |
| ihr | habt |
| sie / Sie | haben |
~ {Besides possession, „haben“ is used for hunger, thirst, time and fear: „Ich habe Hunger.“ – „Hast du Zeit?“ – „Er hat Angst.“|I tillegg til eie brukes „haben“ om sult, tørst, tid og angst: „Ich habe Hunger.“ – „Hast du Zeit?“ – „Er hat Angst.“}
% {English says “I am hungry” – German says “I have hunger”.|Norsk sier «jeg er sulten» – tysk sier «jeg har sult».}
> Hast du heute Zeit? = {Do you have time today?|Har du tid i dag?}
> Meine Schwester hat zwei Kinder. = {My sister has two children.|Søsteren min har to barn.}
> Habt ihr Durst? = {Are you thirsty?|Er dere tørste?}
x Du habst Zeit. → Du hast Zeit. : {The b disappears.|b-en forsvinner.}
x Ich bin Hunger. → Ich habe Hunger. : {Hunger is something you have.|Sult er noe du har.}
gap: Ich ___ zwei Brüder. = habe & habe, hast, hat :: {„ich“ takes „habe“: the stem „hab-“ plus -e.|„ich“ får „habe“: stammen „hab-“ pluss -e.}
gap: ___ du ein Auto? = Hast & Hast, Habt, Haben :: {„du“ takes „hast“ – the b of „haben“ disappears.|„du“ får „hast“ – b-en i „haben“ forsvinner.}
gap: Er ___ keine Zeit. = hat & hat, habt, haben :: {„er“ takes „hat“, without b; „habt“ belongs to „ihr“.|„er“ får „hat“, uten b; „habt“ hører til „ihr“.}
gap: ___ ihr Hunger? = Habt & Habt, Hat, Haben :: {„ihr“ takes „habt“ – here the b stays.|„ihr“ får „habt“ – her blir b-en stående.}
gap: Wir ___ ein Problem. = haben & haben, habt, hat :: {„wir“ takes „haben“, the same form as the infinitive.|„wir“ får „haben“, samme form som infinitiven.}
err: Sie *habt* einen Hund, sagt Paul über Mia = hat :: {Here „sie“ is one woman (Mia), so it is „sie hat“; „habt“ belongs to „ihr“.|Her er „sie“ én kvinne (Mia), altså „sie hat“; „habt“ hører til „ihr“.}
conj: haben = {to have|å ha} : ich=habe ; du=hast ; er/sie=hat ; wir=haben ; ihr=habt ; sie/Sie=haben :: {The b is dropped only with „du“ and „er/sie“: „hast“, „hat“. All other forms keep it.|b-en faller bare bort ved „du“ og „er/sie“: „hast“, „hat“. Alle andre former beholder den.}
de: {I’m hungry.|Jeg er sulten.} = Ich habe Hunger. ; Ich bin hungrig. ; Ich hab Hunger. :: {German usually says „Hunger haben“ – hunger is something you have.|På tysk sier man som regel „Hunger haben“ – sult er noe man har.}

@ g-praesens | A0 | {Present tense: the endings|Presens: endelsene} | {Verbs|Verb} | g.verb_present | a0-04
! {Take the stem (infinitive without -en) and add: **-e, -st, -t, -en, -t, -en**.|Ta stammen (infinitiv uten -en) og legg til: **-e, -st, -t, -en, -t, -en**.}
| {Person|Person} | wohnen | arbeiten | heißen |
| ich | wohn**e** | arbeit**e** | heiß**e** |
| du | wohn**st** | arbeit**est** | heiß**t** |
| er / sie / es | wohn**t** | arbeit**et** | heiß**t** |
| wir | wohn**en** | arbeit**en** | heiß**en** |
| ihr | wohn**t** | arbeit**et** | heiß**t** |
| sie / Sie | wohn**en** | arbeit**en** | heiß**en** |
~ {After t and d an extra e is added so you can say it: „du arbeitest“, „er findet“. After s, ß, z the „du“-form only has -t: „du heißt“, „du tanzt“.|Etter t og d kommer en ekstra e så det går an å uttale: „du arbeitest“, „er findet“. Etter s, ß, z har „du“-formen bare -t: „du heißt“, „du tanzt“.}
~ {There is only one present tense: „Ich arbeite“ means “I work” and “I am working”. With a time word it can even mean the future: „Morgen arbeite ich.“|Presens kan også bety framtid: „Morgen arbeite ich.“ – akkurat som på norsk: «I morgen jobber jeg.»}
% {English only adds -s for he/she/it. In German every person has an ending – but there is no separate “-ing” form.|På norsk er formen lik for alle: jeg/du/vi bor. På tysk må du tenke på hvem som gjør noe, hver gang.}
> Du arbeitest zu viel. = {You work too much.|Du jobber for mye.}
> Wo wohnt ihr? = {Where do you live?|Hvor bor dere?}
> Sie lernen seit einem Jahr Deutsch. = {They have been learning German for a year.|De har lært tysk i et år.}
x Er wohnen in Bonn. → Er wohnt in Bonn. : {„er/sie/es“ → -t.|„er/sie/es“ → -t.}
x Ich bin wohnen hier. → Ich wohne hier. : {There is no “am living” – just one verb.|Bare ett verb – ikke „bin“ i tillegg.}
gap: Wo ___ du? (wohnen) = wohnst :: {„du“ takes the ending -st: „wohn-“ + „st“.|„du“ får endelsen -st: „wohn-“ + „st“.}
gap: Er ___ bei Siemens. (arbeiten) = arbeitet :: {„er“ takes -t; because the stem ends in t, an e is put in between: „arbeit-e-t“.|„er“ får -t; fordi stammen slutter på t, kommer en e imellom: „arbeit-e-t“.}
gap: Wir ___ Deutsch. (lernen) = lernen :: {„wir“ takes -en, so the form looks like the infinitive.|„wir“ får -en, så formen er lik infinitiven.}
gap: Wie ___ du? (heißen) = heißt :: {After ß the „du“ form only adds -t: „du heißt“, not „heißst“.|Etter ß får „du“-formen bare -t: „du heißt“, ikke „heißst“.}
gap: Ich ___ gern Kaffee. (trinken) = trinke :: {„ich“ takes the ending -e: „trink-“ + „e“.|„ich“ får endelsen -e: „trink-“ + „e“.}
err: Ihr *spielen* Fußball = spielt :: {„ihr“ takes the ending -t; „spielen“ would be the form for „wir“ or „sie“.|„ihr“ får endelsen -t; „spielen“ er formen for „wir“ eller „sie“.}
mc: {“He is working.”|«Han jobber.»} = Er arbeitet. ; Er ist arbeiten. ; Er ist arbeitend. ; Er arbeiten. :: {German has only one present tense: no „ist“ + verb, just „er arbeitet“ (with -et after the t).|Tysk har bare én presensform: ikke „ist“ + verb, bare „er arbeitet“ (med -et etter t-en).}

@ g-nicht | A0 | {nicht and kein: saying no|nicht og kein: å nekte} | {Negation|Nekting} | g.negation | a0-05
! {Nouns with „ein“ or without an article take „**kein**“, everything else takes „**nicht**“.|Substantiv med „ein“ eller uten artikkel får „**kein**“, alt annet får „**nicht**“.}
| {Sentence|Setning} | {Negative|Nektende} |
| Ich habe **ein** Auto. | Ich habe **kein** Auto. |
| Ich habe **Zeit**. | Ich habe **keine** Zeit. |
| Ich bin **müde**. | Ich bin **nicht** müde. |
| Ich kenne **den** Mann. | Ich kenne den Mann **nicht**. |
| Ich **komme**. | Ich komme **nicht**. |
~ {Where does „nicht“ stand? At the **end** if it negates the whole sentence: „Ich kenne ihn nicht.“ But **before** adjectives, places and the second verb: „Das ist nicht gut.“ – „Ich wohne nicht hier.“ – „Ich kann nicht kommen.“|Hvor står „nicht“? Til **slutt** når det nekter hele setningen: „Ich kenne ihn nicht.“ Men **foran** adjektiv, sted og det andre verbet: „Das ist nicht gut.“ – „Ich wohne nicht hier.“ – „Ich kann nicht kommen.“}
~ {„kein“ has the same endings as „ein“, and in the plural „keine“: „kein Hund, keine Katze, keine Kinder“.|„kein“ har samme endelser som „ein“, og i flertall „keine“: „kein Hund, keine Katze, keine Kinder“.}
% {English needs “don’t”; German never does: „Ich weiß nicht.“ = I don’t know.|Norsk «ikke» er nesten alltid „nicht“ – men «ikke noen / ingen» er „kein“: «Jeg har ikke bil» = „Ich habe kein Auto.“}
> Ich trinke keinen Alkohol. = {I don’t drink alcohol.|Jeg drikker ikke alkohol.}
> Das Wetter ist nicht gut. = {The weather isn’t good.|Været er ikke bra.}
> Wir haben keine Kinder. = {We have no children.|Vi har ikke barn.}
x Ich habe nicht Zeit. → Ich habe keine Zeit. : {Noun without an article → „kein“.|Substantiv uten artikkel → „kein“.}
x Ich nicht komme. → Ich komme nicht. : {The verb stays second.|Verbet blir stående på andreplass.}
gap: Das ist ___ Problem. = kein & kein, keine, nicht :: {„das Problem“ is neuter and would take „ein“, so the negative is „kein“ without an ending.|„das Problem“ er intetkjønn og ville fått „ein“, derfor nektes det med „kein“ uten endelse.}
gap: Ich bin ___ krank. = nicht & nicht, kein, keine :: {„krank“ is an adjective, not a noun – adjectives are negated with „nicht“.|„krank“ er et adjektiv, ikke et substantiv – adjektiv nektes med „nicht“.}
gap: Er hat ___ Geschwister. = keine & kein, keine, nicht :: {„Geschwister“ is a plural noun without an article → „keine“.|„Geschwister“ er et substantiv i flertall uten artikkel → „keine“.}
gap: Ich verstehe das ___. = nicht & nicht, kein, nein :: {„das“ is a pronoun here, not a noun with „ein“ → „nicht“, at the end of the sentence.|„das“ er her et pronomen, ikke et substantiv med „ein“ → „nicht“, til slutt i setningen.}
ord: Ich wohne nicht in Berlin = {I don’t live in Berlin.|Jeg bor ikke i Berlin.} ; In Berlin wohne ich nicht :: {„nicht“ stands before the place („in Berlin“), and the verb stays in second position.|„nicht“ står foran stedet („in Berlin“), og verbet blir stående på andreplass.}
err: Wir haben *nicht* Auto = kein :: {„Auto“ is a noun that would take „ein“ → „kein“; „das Auto“ is neuter, so there is no ending.|„Auto“ er et substantiv som ville fått „ein“ → „kein“; „das Auto“ er intetkjønn, altså uten endelse.}
de: {I have no time.|Jeg har ikke tid.} = Ich habe keine Zeit. ; Ich hab keine Zeit. :: {„Zeit“ is a noun without an article → „kein“; „die Zeit“ is feminine, so „keine“.|„Zeit“ er et substantiv uten artikkel → „kein“; „die Zeit“ er hunkjønn, altså „keine“.}
de: {That isn’t good.|Det er ikke bra.} = Das ist nicht gut. ; Das ist nicht schön. :: {„gut“ is an adjective → „nicht“, placed directly before it.|„gut“ er et adjektiv → „nicht“, som står rett foran det.}

@ g-v2 | A1 | {Word order: the verb comes second|Ordstilling: verbet på andreplass} | {Word order|Ordstilling} | g.word_order | a1-01
! {In a statement the verb **always** stands in second position – whatever comes first.|I en fortellende setning står verbet **alltid** på andreplass – uansett hva som står først.}
| 1 | {2: verb|2: verb} | {Rest|Resten} |
| Ich | gehe | heute ins Kino. |
| Heute | gehe | ich ins Kino. |
| Ins Kino | gehe | ich heute. |
| Wenn ich Zeit habe, | gehe | ich ins Kino. |
~ {Second position means second **idea**, not second word: „**Am nächsten Montag** beginnt der Kurs.“|Andreplass betyr andre **ledd**, ikke andre ord: „**Am nächsten Montag** beginnt der Kurs.“}
~ {„und, aber, oder, denn, sondern“ don’t count: „…, **aber** ich habe keine Zeit.“|„und, aber, oder, denn, sondern“ teller ikke: „…, **aber** ich habe keine Zeit.“}
% {In English the subject stays before the verb: “Today **I go** …”. In German they swap: „Heute **gehe ich** …“|Her er tysk og norsk like: «I dag **går jeg** …» – „Heute **gehe ich** …“. Stol på magefølelsen!}
> Morgen fahre ich nach Köln. = {Tomorrow I’m going to Cologne.|I morgen drar jeg til Köln.}
> In Deutschland isst man viel Brot. = {People eat a lot of bread in Germany.|I Tyskland spiser man mye brød.}
> Das weiß ich nicht. = {I don’t know that.|Det vet jeg ikke.}
x Heute ich arbeite. → Heute arbeite ich. : {Verb second!|Verbet på andreplass!}
x Und kommt er morgen. → Und er kommt morgen. : {„und“ doesn’t count as position one.|„und“ teller ikke som første ledd.}
ord: Heute arbeite ich nicht = {I’m not working today.|I dag jobber jeg ikke.} ; Ich arbeite heute nicht :: {Whatever comes first – „Heute“ or „Ich“ – the verb „arbeite“ is the second element.|Uansett hva som står først – „Heute“ eller „Ich“ – er verbet „arbeite“ andre ledd.}
ord: Am Montag beginnt der Kurs = {The course begins on Monday.|På mandag begynner kurset.} ; Der Kurs beginnt am Montag :: {„Am Montag“ and „der Kurs“ are one element each; whichever comes first, the verb „beginnt“ is second.|„Am Montag“ og „der Kurs“ er ett ledd hver; uansett hvilket som står først, kommer verbet „beginnt“ på andreplass.}
ord: In Berlin gibt es viele Museen = {There are many museums in Berlin.|I Berlin er det mange museer.} ; Es gibt in Berlin viele Museen ; Es gibt viele Museen in Berlin ; Viele Museen gibt es in Berlin :: {The verb „gibt“ is always the second element – after „In Berlin“, after „Es“ or after „Viele Museen“.|Verbet „gibt“ er alltid andre ledd – etter „In Berlin“, etter „Es“ eller etter „Viele Museen“.}
mc: {What is correct?|Hva er riktig?} = Jetzt habe ich Hunger. ; Jetzt ich habe Hunger. ; Ich jetzt habe Hunger. ; Habe jetzt ich Hunger. :: {„Jetzt“ is in position one, so the verb „habe“ must follow at once and „ich“ comes after it.|„Jetzt“ står på førsteplass, så verbet „habe“ må følge straks, og „ich“ kommer etter det.}
mc: {What is correct?|Hva er riktig?} = Das finde ich gut. ; Das ich finde gut. ; Ich das finde gut. ; Finde das ich gut. :: {The object „Das“ is in position one; the verb „finde“ is second, the subject „ich“ third.|Objektet „Das“ står på førsteplass; verbet „finde“ kommer som nummer to, subjektet „ich“ som nummer tre.}
de: {Tomorrow I’m coming later.|I morgen kommer jeg senere.} = Morgen komme ich später. ; Ich komme morgen später. :: {If you start with „Morgen“, the verb „komme“ comes next and „ich“ only after it.|Begynner du med „Morgen“, kommer verbet „komme“ som neste ledd og „ich“ først etter det.}

@ g-possessiv | A1 | {my, your, his: mein, dein, sein|min, din, hans: mein, dein, sein} | {Pronouns|Pronomen} | g.possessive | a1-02
! {The word shows the **owner**, the ending shows the **thing owned**: „mein Bruder“, „mein**e** Schwester“.|Ordet viser **eieren**, endelsen viser **det som eies**: „mein Bruder“, „mein**e** Schwester“.}
| {Owner|Eier} | der / das | die / {plural|flertall} |
| ich | mein Hund | meine Katze |
| du | dein Hund | deine Katze |
| er / es | sein Hund | seine Katze |
| sie | ihr Hund | ihre Katze |
| wir | unser Hund | unsere Katze |
| ihr | euer Hund | eure Katze |
| sie / Sie | ihr / Ihr Hund | ihre / Ihre Katze |
~ {The endings are the same as with „ein“: accusative „meinen Hund“, dative „meinem Hund“.|Endelsene er de samme som ved „ein“: akkusativ „meinen Hund“, dativ „meinem Hund“.}
~ {„euer“ loses an e when an ending follows: „eure Kinder“.|„euer“ mister en e når det kommer endelse: „eure Kinder“.}
% {“her” = „ihr“, “their” = „ihr“, formal “your” = „Ihr“ with a capital letter. The context tells you which.|Tysk har ikke noe eget ord for «sin/si/sitt/sine»: „Er liebt seine Frau“ kan bety både «kona si» og «kona hans».}
> Unsere Wohnung ist klein. = {Our flat is small.|Leiligheten vår er liten.}
> Ist das Ihr Koffer? = {Is this your suitcase?|Er dette Deres koffert?}
> Anna sucht ihren Schlüssel. = {Anna is looking for her key.|Anna leter etter nøkkelen sin.}
x Mia liebt sein Hund. → Mia liebt ihren Hund. : {Mia is a woman → „ihr-“.|Mia er en kvinne → „ihr-“.}
x Das ist mein Schwester. → Das ist meine Schwester. : {„die Schwester“ → -e.|„die Schwester“ → -e.}
gap: Das ist ___ Vater. (ich) = mein & mein, meine, meinen :: {„der Vater“ is masculine and nominative here → „mein“ without an ending.|„der Vater“ er hankjønn og står i nominativ her → „mein“ uten endelse.}
gap: Wo sind ___ Schuhe? (du) = deine & dein, deine, deinen :: {„Schuhe“ is plural → the ending -e: „deine“.|„Schuhe“ er flertall → endelsen -e: „deine“.}
gap: Wir suchen ___ Hund. (wir) = unseren & unser, unsere, unseren :: {„der Hund“ is masculine and the direct object of „suchen“ → accusative „unseren“.|„der Hund“ er hankjønn og direkte objekt til „suchen“ → akkusativ „unseren“.}
gap: Lea kommt mit ___ Bruder. (Lea) = ihrem & ihr, ihrem, seinem :: {Lea is a woman → „ihr“; „mit“ takes the dative and „der Bruder“ is masculine → „ihrem“.|Lea er en kvinne → „ihr“; „mit“ styrer dativ, og „der Bruder“ er hankjønn → „ihrem“.}
gap: Herr Koch, ist das ___ Auto? = Ihr & Ihr, Ihre, euer :: {You say „Sie“ to Herr Koch → formal „Ihr“ with a capital letter; „das Auto“ is neuter, so no ending.|Du sier „Sie“ til Herr Koch → høflig „Ihr“ med stor bokstav; „das Auto“ er intetkjønn, altså uten endelse.}
gap: Kinder, wo ist ___ Mutter? (ihr) = eure & euer, eure, ihre :: {The owners are „ihr“ → „euer“; before the feminine „die Mutter“ it becomes „eure“ (the middle e drops out).|Eierne er „ihr“ → „euer“; foran hunkjønnsordet „die Mutter“ blir det „eure“ (den midterste e-en faller bort).}
err: Paul und *ihre* Frau wohnen hier = seine :: {The owner is Paul, a man → „sein“; „die Frau“ is feminine → „seine“.|Eieren er Paul, en mann → „sein“; „die Frau“ er hunkjønn → „seine“.}
de: {our house|huset vårt} = unser Haus ; Unser Haus :: {„wir“ → „unser“; „das Haus“ is neuter, so there is no ending.|„wir“ → „unser“; „das Haus“ er intetkjønn, altså ingen endelse.}

@ g-genus | A1 | {der, die, das: rules that help|der, die, das: regler som hjelper} | {Nouns|Substantiv} | g.gender | a1-03
! {The gender often follows from the **ending**: -ung, -heit, -keit, -schaft → die; -chen, -lein, -ment → das; -er (person, tool), -ling, -ismus → der.|Kjønnet følger ofte av **endelsen**: -ung, -heit, -keit, -schaft → die; -chen, -lein, -ment → das; -er (person, redskap), -ling, -ismus → der.}
| | {Endings|Endelser} | {Meaning groups|Betydningsgrupper} |
| der | -er, -ling, -ismus, -or | {days, months, seasons, weather, car brands|dager, måneder, årstider, vær, bilmerker} |
| die | -ung, -heit, -keit, -schaft, -ion, -tät, -ei, -ur, {mostly|som oftest} -e | {trees, flowers, numbers|trær, blomster, tall} |
| das | -chen, -lein, -ment, -um, {mostly|som oftest} -nis | {colours, letters, verbs used as nouns|farger, bokstaver, verb brukt som substantiv} |
~ {Exceptions with -e: people and animals („der Junge, der Hase“) and a few words: „der Käse, der Name, das Ende, das Auge“.|Unntak med -e: personer og dyr („der Junge, der Hase“) og noen få ord: „der Käse, der Name, das Ende, das Auge“.}
~ {Compounds take the gender of the **last** part: „die Tür“ + „der Schlüssel“ = „der Türschlüssel“.|Sammensatte ord får kjønnet til **siste** ledd: „die Tür“ + „der Schlüssel“ = „der Türschlüssel“.}
~ {Learning tip: give each gender a colour and a place in the room. der = blue by the window, die = red by the door, das = green in the middle.|Læringstips: Gi hvert kjønn en farge og et sted i rommet. der = blått ved vinduet, die = rødt ved døra, das = grønt i midten.}
% {English has only “the”. There is no logic to it: „der Löffel, die Gabel, das Messer“. So learn article and noun as one word.|Norsk kjønn hjelper litt (huset – das Haus, boka – das Buch!), men ikke pålitelig. Lær artikkel og substantiv som ett ord.}
> Die Zeitung liegt auf dem Tisch. = {The newspaper is on the table.|Avisen ligger på bordet.}
> Der Montag ist immer lang. = {Monday is always long.|Mandagen er alltid lang.}
> Das Rot gefällt mir. = {I like the red.|Jeg liker rødfargen.}
x der Mädchen → das Mädchen : {-chen is always „das“.|-chen er alltid „das“.}
x das Universität → die Universität : {-tät is always „die“.|-tät er alltid „die“.}
gap: ___ Freiheit = die & der, die, das :: {-heit → die|-heit → die}
gap: ___ Brot = das & der, die, das :: {No rule here – learn it with the word: „das Brot“.|Ingen regel her – lær det sammen med ordet: „das Brot“.}
gap: ___ Frühling = der & der, die, das :: {-ling and seasons → der|-ling og årstider → der}
gap: ___ Dokument = das & der, die, das :: {-ment → das|-ment → das}
gap: ___ Freundschaft = die & der, die, das :: {-schaft → die|-schaft → die}
gap: ___ Essen (essen) = das & der, die, das :: {Verb used as a noun → das|Verb brukt som substantiv → das}
gap: ___ Haustür (das Haus + die Tür) = die & der, die, das :: {The last part decides.|Siste ledd bestemmer.}
mc: {Which word is „der“?|Hvilket ord er „der“?} = Computer ; Bäckerei ; Museum ; Nation :: {„Computer“ ends in -er (a tool) → „der“. It is „die Bäckerei“, „das Museum“ and „die Nation“.|„Computer“ slutter på -er (et redskap) → „der“. Det heter „die Bäckerei“, „das Museum“ og „die Nation“.}

@ g-ein-kein | A1 | {ein, eine, kein: a and not a|ein, eine, kein: en og ingen} | {Articles|Artikler} | g.gender | a1-03
! {New in the conversation: „ein/eine“. Already known: „der/die/das“.|Nytt i samtalen: „ein/eine“. Allerede kjent: „der/die/das“.}
| | der | die | das | {plural|flertall} |
| {a|en} | ein Tisch | eine Lampe | ein Bett | – Tische |
| {not a|ingen} | kein Tisch | keine Lampe | kein Bett | keine Tische |
~ {„Da ist **ein** Hund. **Der** Hund ist groß.“ First mention „ein“, then „der“.|„Da ist **ein** Hund. **Der** Hund ist groß.“ Første gang „ein“, deretter „der“.}
~ {No article: jobs, nationalities, materials and things in general: „Ich bin Ärztin.“ – „Er ist Norweger.“ – „Ich trinke Wasser.“|Ingen artikkel: yrker, nasjonaliteter, stoffer og ting generelt: „Ich bin Ärztin.“ – „Er ist Norweger.“ – „Ich trinke Wasser.“}
% {In English you say “I’m **a** teacher” – in German without an article.|Som på norsk: «Jeg er lærer» – uten artikkel. Men den bestemte artikkelen står **foran**: huset = „das Haus“.}
> Ich brauche eine Tasche. = {I need a bag.|Jeg trenger en veske.}
> Das ist keine gute Idee. = {That’s not a good idea.|Det er ingen god idé.}
> Er ist Student. = {He is a student.|Han er student.}
x Ich bin ein Arzt. → Ich bin Arzt. : {No article with jobs.|Ingen artikkel ved yrker.}
x Das ist ein Lampe. → Das ist eine Lampe. : {„die Lampe“ → „eine“.|„die Lampe“ → „eine“.}
gap: Das ist ___ Uhr. = eine & ein, eine, der :: {„die Uhr“ is feminine and is mentioned for the first time → „eine“.|„die Uhr“ er hunkjønn og nevnes for første gang → „eine“.}
gap: Das ist ___ Fenster. = ein & ein, eine, die :: {„das Fenster“ is neuter → „ein“ without an ending.|„das Fenster“ er intetkjønn → „ein“ uten endelse.}
gap: Das ist ___ Apfel, das ist eine Birne. = kein & kein, keine, nicht :: {„der Apfel“ is masculine: „ein Apfel“ becomes „kein Apfel“. A noun with „ein“ is not negated with „nicht“.|„der Apfel“ er hankjønn: „ein Apfel“ blir til „kein Apfel“. Et substantiv med „ein“ nektes ikke med „nicht“.}
gap: Hier sind ___ Stühle. (0) = keine & kein, keine, keinen :: {„Stühle“ is plural and the subject here → „keine“.|„Stühle“ er flertall og subjekt her → „keine“.}
gap: Da ist ein Mann. ___ Mann ist alt. = Der & Der, Ein, Das :: {The man was introduced with „ein“; now he is known → „der“ („der Mann“ is masculine).|Mannen ble introdusert med „ein“; nå er han kjent → „der“ („der Mann“ er hankjønn).}
mc: {“I’m a nurse.” (woman)|«Jeg er sykepleier.» (kvinne)} = Ich bin Krankenpflegerin. ; Ich habe eine Krankenpflegerin. ; Ich bin die Krankenpfleger. ; Ich habe Krankenpflegerin. :: {Jobs are named without an article after „sein“, and a woman takes the form in -in.|Yrker står uten artikkel etter „sein“, og en kvinne får formen på -in.}
err: Ich habe *ein* Schwester = eine :: {„die Schwester“ is feminine → „eine“; „ein“ goes with masculine and neuter nouns.|„die Schwester“ er hunkjønn → „eine“; „ein“ hører til hankjønns- og intetkjønnsord.}

@ g-plural | A1 | {Plural: five patterns|Flertall: fem mønstre} | {Nouns|Substantiv} | g.plural | a1-03
! {The article is always „die“. The noun takes **-e, -en, -er, -s** or **nothing** – often with an umlaut.|Artikkelen er alltid „die“. Substantivet får **-e, -en, -er, -s** eller **ingenting** – ofte med omlyd.}
| {Ending|Endelse} | {Typical for|Typisk for} | {Examples|Eksempler} |
| -e (¨) | {many der-words|mange der-ord} | Tisch → Tische, Stuhl → Stühle |
| -(e)n | {almost all die-words|nesten alle die-ord} | Lampe → Lampen, Frau → Frauen |
| -er (¨) | {many das-words|mange das-ord} | Kind → Kinder, Haus → Häuser |
| -s | {foreign words, words ending in a, i, o|fremmedord, ord på a, i, o} | Auto → Autos, Hotel → Hotels |
| – (¨) | {words ending in -er, -el, -en, -chen|ord på -er, -el, -en, -chen} | Lehrer → Lehrer, Apfel → Äpfel |
~ {Safe bet: die-words with -e always add -n: „Straße → Straßen“. Words in -ung, -heit, -keit add -en. Words in -in add -nen: „Lehrerin → Lehrerinnen“.|Trygt valg: die-ord på -e får alltid -n: „Straße → Straßen“. Ord på -ung, -heit, -keit får -en. Ord på -in får -nen: „Lehrerin → Lehrerinnen“.}
~ {In the dative plural almost every noun ends in -n: „mit den Kinder**n**“.|I dativ flertall slutter nesten alle substantiv på -n: „mit den Kinder**n**“.}
% {English almost always adds -s. In German -s is the exception.|Norsk -er ligner, men pass på: «to hus» er „zwei Häuser“, «to barn» er „zwei Kinder“.}
> Die Kinder spielen mit den Hunden. = {The children are playing with the dogs.|Barna leker med hundene.}
> Ich kaufe zwei Äpfel und drei Bananen. = {I’m buying two apples and three bananas.|Jeg kjøper to epler og tre bananer.}
> Die Lehrerinnen trinken Kaffee. = {The teachers are drinking coffee.|Lærerne drikker kaffe.}
x zwei Autoen → zwei Autos : {Words in -o add -s.|Ord på -o får -s.}
x die Mädchens → die Mädchen : {-chen stays the same.|-chen forandrer seg ikke.}
gap: ein Buch – zwei ___ = Bücher :: {„das Buch“ takes -er with an umlaut: u → ü.|„das Buch“ får -er med omlyd: u → ü.}
gap: eine Tasche – drei ___ = Taschen :: {Feminine nouns in -e almost always take -n: „die Tasche“ → „die Taschen“.|Hunkjønnsord på -e får nesten alltid -n: „die Tasche“ → „die Taschen“.}
gap: ein Auto – fünf ___ = Autos :: {„das Auto“ is a short foreign word ending in a vowel – such words take -s: „die Autos“.|„das Auto“ er et kort fremmedord som slutter på vokal – slike ord får -s: „die Autos“.}
gap: ein Lehrer – zwei ___ = Lehrer :: {„der Lehrer“ ends in -er and gets no plural ending: „die Lehrer“. Only the article shows the plural.|„der Lehrer“ slutter på -er og får ingen flertallsendelse: „die Lehrer“. Bare artikkelen viser flertall.}
gap: ein Stuhl – vier ___ = Stühle :: {„der Stuhl“ takes -e with an umlaut: u → ü.|„der Stuhl“ får -e med omlyd: u → ü.}
gap: eine Freundin – zwei ___ = Freundinnen :: {Feminine nouns in -in take -nen: „die Freundin“ → „die Freundinnen“.|Hunkjønnsord på -in får -nen: „die Freundin“ → „die Freundinnen“.}
mc: {Plural of „das Kind“?|Flertall av „das Kind“?} = die Kinder ; die Kinde ; die Kinds ; die Kinden :: {„das Kind“ takes -er; there is no umlaut because i cannot have one.|„das Kind“ får -er; uten omlyd, fordi i ikke kan få omlyd.}

@ g-zeit | A1 | {Time: um, am, im|Tid: um, am, im} | {Prepositions|Preposisjoner} | g.prepositions | a1-04
! {**um** + clock time, **am** + day or part of the day, **im** + month, season – years stand alone.|**um** + klokkeslett, **am** + dag eller del av dagen, **im** + måned, årstid – årstall står alene.}
| | {Use|Bruk} | {Examples|Eksempler} |
| um | {clock time|klokkeslett} | um acht Uhr, um halb drei |
| am | {day, date, part of the day|dag, dato, del av dagen} | am Montag, am 3. Mai, am Abend |
| im | {month, season|måned, årstid} | im Juli, im Winter |
| – | {year|årstall} | 1999 |
| von … bis | {from … to|fra … til} | von neun bis fünf |
| seit | {since, for (still going on)|siden, i (pågår fortsatt)} | seit drei Jahren |
| vor | {ago|for … siden} | vor einer Woche |
~ {Exceptions: „in der Nacht“ and „zu Weihnachten“, „am Wochenende“.|Unntak: „in der Nacht“ og „zu Weihnachten“, „am Wochenende“.}
~ {„seit“ goes with the **present**: „Ich wohne seit zwei Jahren hier.“|„seit“ brukes med **presens**: „Ich wohne seit zwei Jahren hier.“}
% {“I have lived here for two years” = „Ich wohne seit zwei Jahren hier.“ – present tense! And years never take “in”.|«Jeg har bodd her i to år» = „Ich wohne seit zwei Jahren hier.“ – presens på tysk! Og årstall får aldri „in“.}
> Der Laden ist von neun bis achtzehn Uhr offen. = {The shop is open from nine to six.|Butikken er åpen fra ni til seks.}
> Im August haben wir Ferien. = {We have holidays in August.|I august har vi ferie.}
> Vor einem Jahr war ich in Rom. = {A year ago I was in Rome.|For et år siden var jeg i Roma.}
x in Montag → am Montag : {Days with „am“.|Dager med „am“.}
x Ich bin in 1990 geboren. → Ich bin 1990 geboren. : {No preposition before a year.|Ingen preposisjon foran årstall.}
gap: Der Unterricht beginnt ___ neun Uhr. = um & um, am, im :: {„neun Uhr“ is a clock time → „um“.|„neun Uhr“ er et klokkeslett → „um“.}
gap: ___ Winter ist es kalt. = Im & Um, Am, Im :: {„Winter“ is a season → „im“.|„Winter“ er en årstid → „im“.}
gap: Ich habe ___ 5. Juni Geburtstag. = am & um, am, im :: {„5. Juni“ is a date, a single day → „am“.|„5. Juni“ er en dato, altså én dag → „am“.}
gap: Wir arbeiten von Montag ___ Freitag. = bis & bis, zu, um :: {A period from one day to another is „von … bis“: „von Montag bis Freitag“.|En periode fra én dag til en annen heter „von … bis“: „von Montag bis Freitag“.}
gap: Ich lerne ___ einem Jahr Deutsch. = seit & seit, vor, für :: {It started a year ago and is still going on → „seit“ + dative, with the verb in the present tense.|Det begynte for et år siden og varer fortsatt → „seit“ + dativ, med verbet i presens.}
gap: ___ zwei Tagen war ich krank. = Vor & Seit, Vor, In :: {It is over and lies two days back → „vor“ + dative: „vor zwei Tagen“ = two days ago.|Det er over og ligger to dager tilbake → „vor“ + dativ: „vor zwei Tagen“ = for to dager siden.}
mc: {“She was born in 1985.”|«Hun er født i 1985.»} = Sie ist 1985 geboren. ; Sie ist in 1985 geboren. ; Sie ist am 1985 geboren. ; Sie hat 1985 geboren. :: {A year stands alone, without a preposition (or „im Jahr 1985“). And it is „ist geboren“, not „hat“.|Et årstall står alene, uten preposisjon (eller „im Jahr 1985“). Og det heter „ist geboren“, ikke „hat“.}

@ g-akkusativ | A1 | {Nominative and accusative: who does what?|Nominativ og akkusativ: hvem gjør hva?} | {Cases|Kasus} | g.case | a1-05
! {The **subject** (who acts) is nominative, the **direct object** (who or what is affected) is accusative. Only masculine words change: der → **den**, ein → **einen**.|**Subjektet** (den som handler) står i nominativ, det **direkte objektet** (den eller det det gjelder) i akkusativ. Bare hankjønn forandrer seg: der → **den**, ein → **einen**.}
| | der | die | das | {plural|flertall} |
| {Nominative|Nominativ} | der / ein | die / eine | das / ein | die / – |
| {Accusative|Akkusativ} | **den / einen** | die / eine | das / ein | die / – |
~ {Find the object by asking „Wen oder was?“: „Ich sehe den Mann.“ – Wen sehe ich? Den Mann.|Finn objektet ved å spørre „Wen oder was?“: „Ich sehe den Mann.“ – Wen sehe ich? Den Mann.}
~ {Because the article shows the role, the order can change: „**Den** Hund beißt **der** Mann.“ = The man bites the dog!|Fordi artikkelen viser rollen, kan rekkefølgen endres: „**Den** Hund beißt **der** Mann.“ = Mannen biter hunden!}
~ {After „sein“, „werden“ and „heißen“ there is **no** accusative: „Das ist **ein** Hund.“ „es gibt“ always takes the accusative: „Es gibt **einen** Park.“|Etter „sein“, „werden“ og „heißen“ er det **ikke** akkusativ: „Das ist **ein** Hund.“ „es gibt“ tar alltid akkusativ: „Es gibt **einen** Park.“}
% {English shows this only with pronouns: he → him, who → whom. German shows it with the article.|Norsk viser det bare ved pronomen: jeg → meg, hun → henne. Tysk viser det med artikkelen.}
> Ich kaufe einen Tisch. = {I’m buying a table.|Jeg kjøper et bord.}
> Den Film kenne ich. = {I know that film.|Den filmen kjenner jeg.}
> Es gibt hier einen Supermarkt. = {There is a supermarket here.|Det er et supermarked her.}
x Ich habe ein Bruder. → Ich habe einen Bruder. : {Object, masculine → „einen“.|Objekt, hankjønn → „einen“.}
x Das ist einen Hund. → Das ist ein Hund. : {After „ist“: nominative.|Etter „ist“: nominativ.}
gap: Siehst du ___ Mann dort? = den & der, den, dem :: {„der Mann“ is masculine and the direct object of „sehen“ → accusative „den“.|„der Mann“ er hankjønn og direkte objekt til „sehen“ → akkusativ „den“.}
gap: ___ Kaffee ist heiß. = Der & Der, Den, Dem :: {„der Kaffee“ is the subject of „ist“ → nominative „der“.|„der Kaffee“ er subjektet til „ist“ → nominativ „der“.}
gap: Es gibt ___ Park in der Nähe. = einen & ein, eine, einen :: {„es gibt“ always takes the accusative; „der Park“ is masculine → „einen“.|„es gibt“ styrer alltid akkusativ; „der Park“ er hankjønn → „einen“.}
gap: Das ist ___ guter Wein. = ein & ein, einen, eine :: {After „sein“ the noun is in the nominative, not the accusative: „ein guter Wein“.|Etter „sein“ står substantivet i nominativ, ikke akkusativ: „ein guter Wein“.}
err: Ich suche *der* Schlüssel = den :: {„der Schlüssel“ is masculine and the direct object of „suchen“ → accusative „den“.|„der Schlüssel“ er hankjønn og direkte objekt til „suchen“ → akkusativ „den“.}
mc: {„Den Lehrer sucht die Schülerin.“ Who is looking?|„Den Lehrer sucht die Schülerin.“ Hvem leter?} = {the pupil|eleven} ; {the teacher|læreren} ; {both|begge} :: {„Den“ marks the accusative, so the teacher is the object; „die Schülerin“ is the subject and is looking.|„Den“ viser akkusativ, altså er læreren objektet; „die Schülerin“ er subjektet og leter.}
de: {I have a brother and a sister.|Jeg har en bror og en søster.} = Ich habe einen Bruder und eine Schwester. ; Ich habe eine Schwester und einen Bruder. :: {Both are direct objects of „haben“: masculine „der Bruder“ → „einen“, feminine „die Schwester“ stays „eine“.|Begge er direkte objekt til „haben“: hankjønn „der Bruder“ → „einen“, hunkjønn „die Schwester“ forblir „eine“.}

@ g-trennbar | A1 | {Separable verbs|Løst sammensatte verb} | {Verbs|Verb} | g.word_order | a1-06
! {The prefix goes to the **end of the sentence**: „einkaufen“ → „Ich kaufe heute **ein**.“|Forstavelsen går til **slutten av setningen**: „einkaufen“ → „Ich kaufe heute **ein**.“}
| {Sentence|Setning} | {Where is the prefix?|Hvor er forstavelsen?} |
| Ich **rufe** dich morgen **an**. | {at the end|til slutt} |
| Ich möchte dich **anrufen**. | {together, after a modal verb|sammen, etter modalverb} |
| Ich habe dich **angerufen**. | {participle: ge in the middle|partisipp: ge i midten} |
| …, weil ich dich **anrufe**. | {together at the end|sammen til slutt} |
~ {Separable (stressed): **ab-, an-, auf-, aus-, ein-, mit-, vor-, zu-, zurück-, weg-**. Never separable (unstressed): **be-, emp-, ent-, er-, ge-, miss-, ver-, zer-**: „Ich **be**zahle“, „Ich **ver**stehe“.|Løse (trykk på forstavelsen): **ab-, an-, auf-, aus-, ein-, mit-, vor-, zu-, zurück-, weg-**. Aldri løse (uten trykk): **be-, emp-, ent-, er-, ge-, miss-, ver-, zer-**: „Ich **be**zahle“, „Ich **ver**stehe“.}
~ {The prefix changes the meaning: „steigen“ – „einsteigen“ (get on) – „aussteigen“ (get off) – „umsteigen“ (change).|Forstavelsen endrer betydningen: „steigen“ – „einsteigen“ (gå på) – „aussteigen“ (gå av) – „umsteigen“ (bytte).}
% {Like English “get up, turn off” – only that the little word waits until the very end.|Som norsk «stå opp, slå av» – bare at det lille ordet venter helt til slutt: „Ich stehe morgen früh um sechs **auf**.“}
> Der Zug fährt um zehn ab. = {The train leaves at ten.|Toget går klokka ti.}
> Kommst du heute Abend mit? = {Are you coming along tonight?|Blir du med i kveld?}
> Ich muss noch einkaufen. = {I still have to go shopping.|Jeg må handle ennå.}
x Ich anrufe dich. → Ich rufe dich an. : {Separate it in the main clause.|Del det i hovedsetningen.}
x Ich stehe bezahlt. → Ich bezahle. : {be- never separates.|be- deles aldri.}
gap: Ich stehe jeden Tag um sechs ___. = auf & auf, an, aus :: {The verb is „aufstehen“: the prefix „auf“ goes to the end of the sentence.|Verbet er „aufstehen“: forstavelsen „auf“ går til slutten av setningen.}
gap: Wann ___ der Film an? (anfangen) = fängt :: {„anfangen“ splits: „fängt“ (a → ä with „der Film“) is in second position, „an“ at the end.|„anfangen“ deles: „fängt“ (a → ä ved „der Film“) står på andreplass, „an“ til slutt.}
gap: Bitte mach das Licht ___! (ausmachen) = aus & aus, ein, auf :: {„ausmachen“ = to switch off; in a request too the prefix „aus“ goes to the end.|„ausmachen“ = å slå av; også i en oppfordring går forstavelsen „aus“ til slutt.}
ord: Wir kaufen am Samstag ein = {We go shopping on Saturday.|Vi handler på lørdag.} ; Am Samstag kaufen wir ein :: {„einkaufen“ splits: „kaufen“ is in second position, the prefix „ein“ at the very end.|„einkaufen“ deles: „kaufen“ står på andreplass, forstavelsen „ein“ helt til slutt.}
ord: Ich möchte dich morgen anrufen = {I’d like to call you tomorrow.|Jeg vil gjerne ringe deg i morgen.} ; Morgen möchte ich dich anrufen ; Dich möchte ich morgen anrufen :: {After the modal verb „möchte“ the separable verb stays in one piece as an infinitive at the end: „anrufen“.|Etter modalverbet „möchte“ står det løst sammensatte verbet samlet i infinitiv til slutt: „anrufen“.}
mc: {Which verb is **not** separable?|Hvilket verb er **ikke** løst sammensatt?} = verstehen ; aufstehen ; mitkommen ; einladen :: {„ver-“ is never separated from the verb: „ich verstehe“. „auf-“, „mit-“ and „ein-“ are separable prefixes.|„ver-“ skilles aldri fra verbet: „ich verstehe“. „auf-“, „mit-“ og „ein-“ er løse forstavelser.}
err: Er kommt um acht Uhr *ankommen* = an :: {„ankommen“ splits in a main clause: „kommt“ is in second position, and only „an“ goes to the end („Er kommt um acht Uhr an.“).|„ankommen“ deles i en helsetning: „kommt“ står på andreplass, og bare „an“ står til slutt („Er kommt um acht Uhr an.“).}
de: {He’s picking me up.|Han henter meg.} = Er holt mich ab. :: {„abholen“ splits: „holt“ in second position, „ab“ at the end, the object „mich“ in between.|„abholen“ deles: „holt“ på andreplass, „ab“ til slutt, objektet „mich“ imellom.}

@ g-fragen | A1 | {Questions|Spørsmål} | {Word order|Ordstilling} | g.questions | a1-07
! {Question word + verb + subject. Without a question word the **verb comes first**.|Spørreord + verb + subjekt. Uten spørreord kommer **verbet først**.}
| {Question word|Spørreord} | {Verb|Verb} | {Rest|Resten} |
| Wo | wohnst | du? |
| Wann | fängt | der Film an? |
| – | Kommst | du mit? |
| – | Haben | Sie Zeit? |
| {Asking about …|Spør etter …} | {Nominative|Nominativ} | {Accusative|Akkusativ} | {Dative|Dativ} |
| {people|personer} | wer? | wen? | wem? |
| {things|ting} | was? | was? | – |
~ {„wie“ combines: „wie viel, wie viele, wie lange, wie oft, wie weit, wie alt“.|„wie“ kombineres: „wie viel, wie viele, wie lange, wie oft, wie weit, wie alt“.}
~ {Answering a negative question: „Hast du kein Geld?“ – „**Doch**!“ (I do) / „**Nein**.“ (I don’t).|Svar på nektende spørsmål: „Hast du kein Geld?“ – „**Doch**!“ (jo) / „**Nein**.“ (nei).}
% {No “do/does”: “Do you live here?” = „Wohnst du hier?“|Akkurat som på norsk. Bare pass på: «hvor» er tre ord – „wo, wohin, woher“ – og «hvem» er tre: „wer, wen, wem“.}
> Wem gehört die Tasche? = {Whose bag is this?|Hvem eier veska?}
> Wen triffst du heute? = {Who are you meeting today?|Hvem treffer du i dag?}
> Wie oft gehst du schwimmen? = {How often do you go swimming?|Hvor ofte svømmer du?}
x Wo du wohnst? → Wo wohnst du? : {The verb comes right after the question word.|Verbet kommer rett etter spørreordet.}
x Wo gehst du? → Wohin gehst du? : {Direction → „wohin“.|Retning → „wohin“.}
gap: ___ heißt du? = Wie & Wie, Was, Wer :: {You ask for a name with „wie“ + „heißen“, not with „was“.|Man spør etter navn med „wie“ + „heißen“, ikke med „was“.}
gap: ___ triffst du? – Meinen Bruder. = Wen & Wer, Wen, Wem :: {„treffen“ takes an accusative object, and the answer „meinen Bruder“ is accusative → „wen“.|„treffen“ har akkusativobjekt, og svaret „meinen Bruder“ står i akkusativ → „wen“.}
gap: ___ hilfst du? – Meiner Mutter. = Wem & Wer, Wen, Wem :: {„helfen“ takes the dative, and the answer „meiner Mutter“ is dative → „wem“.|„helfen“ styrer dativ, og svaret „meiner Mutter“ står i dativ → „wem“.}
gap: ___ kosten die Tomaten? = Was & Was, Wer, Wo :: {You ask for a price with „was“ (or „wie viel“) + „kosten“.|Man spør etter pris med „was“ (eller „wie viel“) + „kosten“.}
gap: ___ kommst du nicht? – Weil ich krank bin. = Warum & Warum, Wann, Woher :: {The answer begins with „weil“ and gives a reason → the question word is „warum“.|Svaret begynner med „weil“ og gir en grunn → spørreordet er „warum“.}
ord: Wann fängt der Film an = {When does the film start?|Når begynner filmen?} :: {Question word „wann“, then the verb „fängt“, then the subject; the prefix „an“ of „anfangen“ goes to the end.|Spørreordet „wann“, så verbet „fängt“, så subjektet; forstavelsen „an“ i „anfangen“ går til slutt.}
mc: {„Kommst du nicht?“ – You are coming.|„Kommst du nicht?“ – Du kommer.} = Doch! ; Ja, nicht! ; Nein! ; Auch! :: {You contradict a negative question with „doch“; „ja“ is not possible here.|Et nektende spørsmål motsier man med „doch“ (som norsk «jo»); „ja“ går ikke her.}
de: {How long does it take?|Hvor lang tid tar det?} = Wie lange dauert es? ; Wie lange dauert das? ; Wie lang dauert es? :: {Question word („wie lange“) + verb („dauert“) + subject („es“).|Spørreord („wie lange“) + verb („dauert“) + subjekt („es“).}

@ g-vokalwechsel | A1 | {Verbs that change their vowel|Verb som skifter vokal} | {Verbs|Verb} | g.verb_present | a1-08
! {Some frequent verbs change the vowel with „du“ and „er/sie/es“ – **only there**: e → i/ie, a → ä.|Noen vanlige verb skifter vokal ved „du“ og „er/sie/es“ – **bare der**: e → i/ie, a → ä.}
| | e → i | e → ie | a → ä |
| ich | spreche | lese | fahre |
| du | spr**i**chst | l**ie**st | f**ä**hrst |
| er / sie | spr**i**cht | l**ie**st | f**ä**hrt |
| wir | sprechen | lesen | fahren |
| ihr | sprecht | lest | fahrt |
~ {e → i: „essen – isst, geben – gibt, helfen – hilft, nehmen – nimmt, treffen – trifft, vergessen – vergisst“. e → ie: „sehen – sieht, lesen – liest, empfehlen – empfiehlt“.|e → i: „essen – isst, geben – gibt, helfen – hilft, nehmen – nimmt, treffen – trifft, vergessen – vergisst“. e → ie: „sehen – sieht, lesen – liest, empfehlen – empfiehlt“.}
~ {a → ä: „schlafen – schläft, tragen – trägt, laufen – läuft, gefallen – gefällt, einladen – lädt ein“. Special: „wissen – ich weiß, du weißt, er weiß“.|a → ä: „schlafen – schläft, tragen – trägt, laufen – läuft, gefallen – gefällt, einladen – lädt ein“. Spesielt: „wissen – ich weiß, du weißt, er weiß“.}
% {Think of English “say – says”: the spelling stays, the vowel changes. In German you also write it.|Norsk har ikke dette i presens. Lær alltid „er“-formen sammen med infinitiven: „sprechen, er spricht“.}
> Sie nimmt den Bus. = {She’s taking the bus.|Hun tar bussen.}
> Isst du kein Fleisch? = {Don’t you eat meat?|Spiser du ikke kjøtt?}
> Er weiß alles. = {He knows everything.|Han vet alt.}
x Er sprecht Deutsch. → Er spricht Deutsch. : e → i
x Ihr schläft lange. → Ihr schlaft lange. : {„ihr“ never changes the vowel.|„ihr“ skifter aldri vokal.}
gap: Er ___ jeden Tag Zeitung. (lesen) = liest :: {„lesen“ changes e → ie with „du“ and „er/sie/es“: „er liest“.|„lesen“ skifter e → ie ved „du“ og „er/sie/es“: „er liest“.}
gap: Du ___ zu schnell! (fahren) = fährst :: {„fahren“ changes a → ä with „du“: „du fährst“.|„fahren“ skifter a → ä ved „du“: „du fährst“.}
gap: Sie ___ kein Fleisch. (essen, eine Frau) = isst :: {„sie“ is one woman here, so the vowel changes: „essen“ e → i, „sie isst“.|„sie“ er én kvinne her, derfor skifter vokalen: „essen“ e → i, „sie isst“.}
gap: Paul ___ mir in der Küche. (helfen) = hilft :: {„Paul“ = „er“, so „helfen“ changes e → i: „er hilft“.|„Paul“ = „er“, derfor skifter „helfen“ e → i: „er hilft“.}
gap: Ich ___ das nicht. (wissen) = weiß :: {„wissen“ is irregular: „ich weiß“ – a different vowel and no ending -e.|„wissen“ er uregelrett: „ich weiß“ – en annen vokal og ingen endelse -e.}
gap: Ihr ___ gut Deutsch. (sprechen) = sprecht :: {The vowel changes only with „du“ and „er/sie/es“; „ihr“ keeps the e: „ihr sprecht“.|Vokalen skifter bare ved „du“ og „er/sie/es“; „ihr“ beholder e-en: „ihr sprecht“.}
conj: nehmen = {to take|å ta} : ich=nehme ; du=nimmst ; er/sie=nimmt ; wir=nehmen ; ihr=nehmt :: {e → i only with „du“ and „er/sie“; there the h also disappears and the m is doubled: „nimmst“, „nimmt“.|e → i bare ved „du“ og „er/sie“; der forsvinner også h-en, og m-en dobles: „nimmst“, „nimmt“.}
err: Mia *tragt* eine Brille = trägt :: {„Mia“ = „sie“, so „tragen“ changes a → ä: „sie trägt“.|„Mia“ = „sie“, derfor skifter „tragen“ a → ä: „sie trägt“.}

@ g-modal | A1 | {Modal verbs|Modalverb} | {Verbs|Verb} | g.modal | a1-09
! {Modal verb in second position, the main verb in its basic form at the **end**.|Modalverbet på andreplass, hovedverbet i grunnform til **slutt**.}
| | können | müssen | dürfen | wollen | sollen | möchten |
| ich | kann | muss | darf | will | soll | möchte |
| du | kannst | musst | darfst | willst | sollst | möchtest |
| er / sie | kann | muss | darf | will | soll | möchte |
| wir | können | müssen | dürfen | wollen | sollen | möchten |
| ihr | könnt | müsst | dürft | wollt | sollt | möchtet |
~ {„ich“ and „er/sie“ are **the same** and have no ending: „ich kann – er kann“.|„ich“ og „er/sie“ er **like** og uten endelse: „ich kann – er kann“.}
~ {Meaning: können = ability/possibility, müssen = necessity, **dürfen = permission**, wollen = strong will, sollen = someone else wants it, möchten = polite wish.|Betydning: können = evne/mulighet, müssen = nødvendighet, **dürfen = tillatelse**, wollen = sterk vilje, sollen = noen andre vil det, möchten = høflig ønske.}
~ {Careful: „Du **musst nicht** kommen“ = you don’t have to. „Du **darfst nicht** kommen“ = you must not.|Pass på: „Du **musst nicht** kommen“ = du trenger ikke. „Du **darfst nicht** kommen“ = du får ikke lov.}
% {„ich will“ means “I want”, **not** “I will”. And “must not” is „darf nicht“.|„ich darf“ ligner «jeg tør», men betyr «jeg får lov». Og „ich soll“ er «jeg skal (noen har sagt det)», ikke framtid.}
> Darf ich hier rauchen? = {Am I allowed to smoke here?|Har jeg lov til å røyke her?}
> Ich will nach Hause gehen. = {I want to go home.|Jeg vil hjem.}
> Sie müssen nicht warten. = {You don’t have to wait.|Du trenger ikke vente.}
x Ich muss lerne. → Ich muss lernen. : {Basic form at the end.|Grunnform til slutt.}
x Er kannt schwimmen. → Er kann schwimmen. : {No ending with „er“.|Ingen endelse ved „er“.}
gap: Hier ___ man nicht parken. Es ist verboten. = darf & darf, muss, will :: {„Es ist verboten“ – there is no permission → „nicht dürfen“; „man“ takes the form „darf“.|„Es ist verboten“ – det er ikke tillatt → „nicht dürfen“; „man“ får formen „darf“.}
gap: Ich ___ gut schwimmen. = kann & kann, kannst, könnt :: {With „ich“ a modal verb has no ending: „ich kann“; „kannst“ belongs to „du“, „könnt“ to „ihr“.|Ved „ich“ har modalverbet ingen endelse: „ich kann“; „kannst“ hører til „du“, „könnt“ til „ihr“.}
gap: ___ du mitkommen? (wollen) = Willst :: {„wollen“ changes its vowel in the singular: „du willst“; in a yes/no question the verb comes first.|„wollen“ skifter vokal i entall: „du willst“; i ja/nei-spørsmål kommer verbet først.}
gap: Der Arzt sagt, er ___ mehr schlafen. = soll & soll, sollst, sollen :: {Advice from someone else (the doctor) → „sollen“; „er“ takes „soll“ without -t.|Et råd fra en annen (legen) → „sollen“; „er“ får „soll“ uten -t.}
gap: Morgen ist Sonntag, ich ___ nicht arbeiten. (nicht nötig) = muss & muss, darf, musst :: {„nicht müssen“ = not necessary; „nicht dürfen“ would mean it is forbidden. With „ich“: „muss“.|„nicht müssen“ = ikke nødvendig; „nicht dürfen“ ville bety at det er forbudt. Ved „ich“: „muss“.}
ord: Wir müssen morgen früh aufstehen = {We have to get up early tomorrow.|Vi må stå opp tidlig i morgen.} ; Morgen müssen wir früh aufstehen :: {The modal verb „müssen“ is in second position; the infinitive „aufstehen“ goes to the end, in one piece.|Modalverbet „müssen“ står på andreplass; infinitiven „aufstehen“ står til slutt, i ett ord.}
err: Mia *wollt* ein Eis = will :: {„Mia“ is one person (= „sie“): „Mia will“, without an ending. „wollt“ belongs to „ihr“.|„Mia“ er én person (= „sie“): „Mia will“, uten endelse. „wollt“ hører til „ihr“.}
mc: „Du musst das nicht machen.“ {means|betyr} = {You don’t have to do that.|Du trenger ikke gjøre det.} ; {You must not do that.|Du får ikke gjøre det.} ; {You can’t do that.|Du kan ikke gjøre det.} :: {„nicht müssen“ means it is not necessary. “Must not” is „nicht dürfen“.|„nicht müssen“ betyr at det ikke er nødvendig. «Får ikke» heter „nicht dürfen“.}

@ g-pronomen-akk | A1 | {mich, dich, ihn: pronouns as objects|mich, dich, ihn: pronomen som objekt} | {Pronouns|Pronomen} | g.pronouns | a1-10
! {Accusative: ich → **mich**, du → **dich**, er → **ihn**, wir → **uns**, ihr → **euch**. „sie“ and „es“ stay the same.|Akkusativ: ich → **mich**, du → **dich**, er → **ihn**, wir → **uns**, ihr → **euch**. „sie“ og „es“ er uendret.}
| {Nominative|Nominativ} | ich | du | er | sie | es | wir | ihr | sie / Sie |
| {Accusative|Akkusativ} | mich | dich | ihn | sie | es | uns | euch | sie / Sie |
~ {Things have a gender too: „der Schlüssel“ → „Ich suche **ihn**.“ – „die Tasche“ → „Ich suche **sie**.“|Ting har også kjønn: „der Schlüssel“ → „Ich suche **ihn**.“ – „die Tasche“ → „Ich suche **sie**.“}
~ {A pronoun usually comes right after the verb: „Ich rufe **dich** morgen an.“|Et pronomen står vanligvis rett etter verbet: „Ich rufe **dich** morgen an.“}
% {English “it” can be „ihn“, „sie“ or „es“ – it depends on the word.|Norsk «den/det» kan være „ihn“, „sie“ eller „es“ – det avhenger av det tyske kjønnet.}
> Ich verstehe dich nicht. = {I don’t understand you.|Jeg forstår deg ikke.}
> Der Wein ist gut, ich nehme ihn. = {The wine is good, I’ll take it.|Vinen er god, jeg tar den.}
> Besucht ihr uns am Sonntag? = {Are you visiting us on Sunday?|Besøker dere oss på søndag?}
x Ich liebe du. → Ich liebe dich. : {Object → accusative.|Objekt → akkusativ.}
x Wo ist der Schlüssel? Ich suche es. → Wo ist der Schlüssel? Ich suche ihn. : {„der Schlüssel“ → „ihn“.|„der Schlüssel“ → „ihn“.}
gap: Das ist Peter. Kennst du ___? = ihn & er, ihn, ihm :: {„Peter“ is masculine and the direct object of „kennen“ → accusative „ihn“; „ihm“ would be dative.|„Peter“ er hankjønn og direkte objekt til „kennen“ → akkusativ „ihn“; „ihm“ ville vært dativ.}
gap: Ich rufe ___ morgen an. (du) = dich & du, dich, dir :: {„anrufen“ takes the accusative: du → „dich“; „dir“ would be dative.|„anrufen“ styrer akkusativ: du → „dich“; „dir“ ville vært dativ.}
gap: Die Suppe ist lecker. Probier ___! = sie & sie, ihn, es :: {„die Suppe“ is feminine → „sie“, and „sie“ stays the same in the accusative.|„die Suppe“ er hunkjønn → „sie“, og „sie“ er uendret i akkusativ.}
gap: Das Buch ist toll. Ich lese ___ gerade. = es & es, ihn, sie :: {„das Buch“ is neuter → „es“, also as the direct object of „lesen“.|„das Buch“ er intetkjønn → „es“, også som direkte objekt til „lesen“.}
gap: Hört ihr ___? (wir) = uns & wir, uns, euch :: {„hören“ takes a direct object in the accusative: wir → „uns“.|„hören“ har direkte objekt i akkusativ: wir → „uns“.}
gap: Kinder, ich suche ___ überall! = euch & ihr, euch, uns :: {You speak to several children („ihr“); as the object of „suchen“ it becomes „euch“.|Du snakker til flere barn („ihr“); som objekt til „suchen“ blir det „euch“.}
err: Sie liebt *er* = ihn :: {„er“ is the subject form; as the direct object of „lieben“ it must be „ihn“.|„er“ er subjektsformen; som direkte objekt til „lieben“ må det hete „ihn“.}
de: {Do you understand me? (informal)|Forstår du meg?} = Verstehst du mich? :: {„verstehen“ takes the accusative: ich → „mich“; in the question the verb comes first.|„verstehen“ styrer akkusativ: ich → „mich“; i spørsmålet kommer verbet først.}

@ g-imperativ | A1 | {Requests: Komm! Kommt! Kommen Sie!|Oppfordring: Komm! Kommt! Kommen Sie!} | {Verbs|Verb} | g.verb_present | a1-11
! {du: verb without -st · ihr: normal form without „ihr“ · Sie: normal form **with** „Sie“.|du: verbet uten -st · ihr: vanlig form uten „ihr“ · Sie: vanlig form **med** „Sie“.}
| {Infinitive|Infinitiv} | du | ihr | Sie |
| kommen | Komm! | Kommt! | Kommen Sie! |
| warten | Warte! | Wartet! | Warten Sie! |
| nehmen | Nimm! | Nehmt! | Nehmen Sie! |
| fahren | Fahr! | Fahrt! | Fahren Sie! |
| anrufen | Ruf an! | Ruft an! | Rufen Sie an! |
| sein | Sei ruhig! | Seid ruhig! | Seien Sie ruhig! |
~ {e → i stays („Gib!“, „Iss!“, „Lies!“), but a → ä disappears („Fahr!“, „Schlaf!“).|e → i beholdes („Gib!“, „Iss!“, „Lies!“), men a → ä forsvinner („Fahr!“, „Schlaf!“).}
~ {With „bitte“, „doch“ and „mal“ it sounds friendly: „Komm doch mal her!“|Med „bitte“, „doch“ og „mal“ høres det vennlig ut: „Komm doch mal her!“}
% {English has one form: “Come!” German has three, depending on who you talk to.|Norsk har én form: «Kom!» Tysk har tre, avhengig av hvem du snakker til.}
> Nimm bitte Platz! = {Please take a seat!|Sett deg, er du snill!}
> Seid bitte leise! = {Please be quiet!|Vær stille, er dere snille!}
> Fahren Sie langsam! = {Drive slowly!|Kjør langsomt!}
x Kommst du her! → Komm her! : {No -st, no „du“.|Ingen -st, ingen „du“.}
x Nehm das! → Nimm das! : {e → i stays.|e → i beholdes.}
gap: ___ bitte leise, Kinder! (sein) = Seid :: {Several children = „ihr“: the request is the „ihr“ form without „ihr“ → „seid“.|Flere barn = „ihr“: oppfordringen er „ihr“-formen uten „ihr“ → „seid“.}
gap: ___ doch noch ein Stück Kuchen! (nehmen, du) = Nimm :: {„du nimmst“ without -st → „Nimm!“ The change e → i stays in the request.|„du nimmst“ uten -st → „Nimm!“ Skiftet e → i beholdes i oppfordringen.}
gap: ___ Sie hier, bitte! (warten) = Warten :: {Formal request: the „Sie“ form „warten“ comes first, followed by „Sie“.|Høflig oppfordring: „Sie“-formen „warten“ står først, fulgt av „Sie“.}
gap: ___ mich morgen an! (anrufen, du) = Ruf / Rufe :: {„du rufst an“ without -st → „Ruf … an!“ The prefix „an“ goes to the end.|„du rufst an“ uten -st → „Ruf … an!“ Forstavelsen „an“ går til slutt.}
gap: ___ nicht so schnell! (fahren, du) = Fahr / Fahre :: {„du fährst“ without -st – but the umlaut a → ä is dropped in a request: „Fahr!“|„du fährst“ uten -st – men omlyden a → ä faller bort i en oppfordring: „Fahr!“}
mc: {To your boss:|Til sjefen din:} = Kommen Sie bitte herein! ; Komm bitte herein! ; Kommt bitte herein! ; Kommst du herein! :: {You say „Sie“ to your boss: verb first, then „Sie“ → „Kommen Sie …!“|Til sjefen sier du „Sie“: verbet først, deretter „Sie“ → „Kommen Sie …!“}
err: *Esse* dein Gemüse, Tim = Iss :: {„du isst“ without the ending → „Iss!“ Verbs with e → i keep the i in a request.|„du isst“ uten endelsen → „Iss!“ Verb med e → i beholder i-en i en oppfordring.}
de: {Help me! (du)|Hjelp meg!} = Hilf mir! ; Hilf mir bitte! :: {„du hilfst“ without -st → „Hilf!“; „helfen“ takes the dative → „mir“.|„du hilfst“ uten -st → „Hilf!“; „helfen“ styrer dativ → „mir“.}

@ g-praep-akk | A1 | {durch, für, gegen, ohne, um + accusative|durch, für, gegen, ohne, um + akkusativ} | {Prepositions|Preposisjoner} | g.prepositions | a1-12
! {**d**urch, **o**hne, **g**egen, **f**ür, **u**m always take the accusative. Memory word: **DOGFU**.|**d**urch, **o**hne, **g**egen, **f**ür, **u**m tar alltid akkusativ. Huskeord: **DOGFU**.}
| | {Meaning|Betydning} | {Example|Eksempel} |
| durch | {through|gjennom} | durch den Wald |
| für | {for|for, til} | für meinen Bruder |
| gegen | {against; around (time)|mot; rundt (tid)} | gegen den Wind, gegen acht |
| ohne | {without|uten} | ohne einen Cent |
| um | {around; at (time)|rundt; klokka} | um den See |
| bis | {until, by|til, innen} | bis nächsten Montag |
~ {Short forms: „durchs“ (durch das), „fürs“ (für das), „ums“ (um das).|Kortformer: „durchs“ (durch das), „fürs“ (für das), „ums“ (um das).}
~ {After a preposition the pronoun changes as well: „für **mich**“, „ohne **dich**“, „gegen **ihn**“.|Etter en preposisjon endres også pronomenet: „für **mich**“, „ohne **dich**“, „gegen **ihn**“.}
% {In English a preposition never changes the article. In German it decides the case – learn both together.|På norsk endrer preposisjonen aldri artikkelen. På tysk bestemmer den kasuset – lær begge deler sammen.}
> Wir laufen um den See. = {We’re running around the lake.|Vi løper rundt innsjøen.}
> Ohne meine Brille sehe ich nichts. = {Without my glasses I can’t see anything.|Uten brillene mine ser jeg ingenting.}
> Das Geschenk ist für dich. = {The present is for you.|Gaven er til deg.}
x für mein Vater → für meinen Vater : {Masculine accusative: -en.|Hankjønn akkusativ: -en.}
x ohne mir → ohne mich : {„ohne“ + accusative.|„ohne“ + akkusativ.}
gap: Der Brief ist für ___ Chef. (der) = den & der, den, dem :: {„für“ always takes the accusative; „der Chef“ is masculine → „den“.|„für“ styrer alltid akkusativ; „der Chef“ er hankjønn → „den“.}
gap: Wir gehen durch ___ Stadt. (die) = die & die, der, den :: {„durch“ takes the accusative; the feminine „die“ stays „die“ in the accusative.|„durch“ styrer akkusativ; hunkjønn „die“ forblir „die“ i akkusativ.}
gap: Ich kann nicht ohne ___ leben! (du) = dich & du, dich, dir :: {„ohne“ always takes the accusative, and the accusative of „du“ is „dich“.|„ohne“ tar alltid akkusativ, og akkusativ av „du“ er „dich“.}
gap: Er ist gegen ___ Baum gefahren. (ein) = einen & ein, einen, einem :: {„gegen“ takes the accusative; „der Baum“ is masculine, so „ein“ becomes „einen“.|„gegen“ tar akkusativ; „der Baum“ er hankjønn, så „ein“ blir „einen“.}
gap: Die Kinder rennen um ___ Haus. (das) = das & das, dem, den :: {„um“ takes the accusative; „das Haus“ is neuter, and neuter „das“ does not change.|„um“ tar akkusativ; „das Haus“ er intetkjønn, og „das“ forandrer seg ikke.}
mc: {Which preposition does **not** take the accusative?|Hvilken preposisjon tar **ikke** akkusativ?} = mit ; für ; ohne ; gegen :: {„mit“ always takes the dative; „für“, „ohne“ and „gegen“ belong to the accusative group.|„mit“ tar alltid dativ; „für“, „ohne“ og „gegen“ hører til akkusativgruppen.}
err: Das ist für *mir* = mich :: {„für“ takes the accusative, so „ich“ becomes „mich“; „mir“ is dative.|„für“ tar akkusativ, så „ich“ blir „mich“; „mir“ er dativ.}

@ g-wechsel | A2 | {Two-way prepositions: where or where to?|Preposisjoner med to kasus: hvor eller hvor hen?} | {Cases|Kasus} | g.case | a2-01
! {**an, auf, hinter, in, neben, über, unter, vor, zwischen**: wo? → **dative**, wohin? → **accusative**.|**an, auf, hinter, in, neben, über, unter, vor, zwischen**: wo? → **dativ**, wohin? → **akkusativ**.}
| | wo? ({dative|dativ}) | wohin? ({accusative|akkusativ}) |
| der | im (in dem) Garten | in den Garten |
| die | in der Küche | in die Küche |
| das | im (in dem) Haus | ins (in das) Haus |
| {plural|flertall} | in den Bergen | in die Berge |
~ {The verb helps: **stehen, liegen, sitzen, hängen, sein, wohnen** → where. **stellen, legen, setzen, gehen, fahren** → where to.|Verbet hjelper: **stehen, liegen, sitzen, hängen, sein, wohnen** → hvor. **stellen, legen, setzen, gehen, fahren** → hvor hen.}
~ {Movement alone isn’t enough – there must be a **goal**: „Ich laufe im Park.“ (inside it, dative) – „Ich laufe in den Park.“ (into it, accusative).|Bevegelse alene er ikke nok – det må være et **mål**: „Ich laufe im Park.“ (inne i, dativ) – „Ich laufe in den Park.“ (inn i, akkusativ).}
~ {„an“ for vertical surfaces and water, „auf“ for horizontal ones: „an der Wand“, „am See“, „auf dem Tisch“.|„an“ om loddrette flater og vann, „auf“ om vannrette: „an der Wand“, „am See“, „auf dem Tisch“.}
% {Like in – into, on – onto in English. German marks the difference with the article.|Som norsk «inne – inn», «ute – ut», «hjemme – hjem». Tysk viser forskjellen med artikkelen.}
> Die Katze liegt unter dem Bett. = {The cat is lying under the bed.|Katten ligger under senga.}
> Die Katze läuft unter das Bett. = {The cat is running under the bed.|Katten løper inn under senga.}
> Am Wochenende fahren wir in die Berge. = {At the weekend we’re going to the mountains.|I helga drar vi til fjells.}
x Ich gehe in der Schule. → Ich gehe in die Schule. : {Where to? → accusative.|Hvor hen? → akkusativ.}
x Ich bin in den Garten. → Ich bin im Garten. : {Where? → dative.|Hvor? → dativ.}
gap: Das Buch liegt auf ___ Tisch. = dem & der, den, dem :: {„liegt“ answers „wo?“, so „auf“ takes the dative; masculine „der Tisch“ → „dem“.|„liegt“ svarer på „wo?“, så „auf“ tar dativ; hankjønn „der Tisch“ → „dem“.}
gap: Leg das Buch auf ___ Tisch! = den & der, den, dem :: {„legen“ is a movement to a place („wohin?“), so „auf“ takes the accusative: „der Tisch“ → „den“.|„legen“ er bevegelse til et sted („wohin?“), så „auf“ tar akkusativ: „der Tisch“ → „den“.}
gap: Wir gehen heute ins ___. (Kino / Küche) = Kino & Kino, Küche, Garten :: {„ins“ = in das → „das Kino“.|„ins“ = in das → „das Kino“.}
gap: Der Hund schläft vor ___ Tür. = der & die, der, den :: {The dog stays in one place („wo?“) → dative; feminine „die Tür“ becomes „der“.|Hunden blir på ett sted („wo?“) → dativ; hunkjønn „die Tür“ blir „der“.}
gap: Häng die Jacke an ___ Wand! = die & die, der, das :: {The jacket is moved to the wall („wohin?“) → accusative; feminine „die“ stays „die“.|Jakken flyttes til veggen („wohin?“) → akkusativ; hunkjønn „die“ forblir „die“.}
gap: Wir sitzen ___ Garten. (in dem) = im :: {„sitzen“ answers „wo?“ → dative „in dem Garten“, and „in dem“ is shortened to „im“.|„sitzen“ svarer på „wo?“ → dativ „in dem Garten“, og „in dem“ trekkes sammen til „im“.}
mc: {„Ich fahre in der Stadt.“ What does that mean?|„Ich fahre in der Stadt.“ Hva betyr det?} = {I’m driving around inside the town.|Jeg kjører rundt inne i byen.} ; {I’m driving into town.|Jeg kjører inn til byen.} ; {I’m driving out of town.|Jeg kjører ut av byen.} :: {„in der Stadt“ is dative („wo?“), so the driving happens inside the town; into town would be „in die Stadt“.|„in der Stadt“ er dativ („wo?“), så kjøringen skjer inne i byen; inn til byen ville vært „in die Stadt“.}
err: Stell die Flasche in *dem* Kühlschrank = den :: {„stellen“ moves the bottle into the fridge („wohin?“) → accusative: „in den Kühlschrank“.|„stellen“ flytter flasken inn i kjøleskapet („wohin?“) → akkusativ: „in den Kühlschrank“.}

@ g-perfekt | A2 | {Perfect tense: haben or sein?|Perfektum: haben eller sein?} | {Past|Fortid} | g.past | a2-02
! {**haben/sein** in second position + participle at the end. **sein** with movement from A to B and change of state.|**haben/sein** på andreplass + partisipp til slutt. **sein** ved bevegelse fra A til B og endring av tilstand.}
| haben | sein |
| {most verbs|de fleste verb} | {movement|bevegelse}: gehen, fahren, fliegen, kommen, laufen |
| {all verbs with an object|alle verb med objekt}: Ich habe **den Kuchen** gegessen. | {change|endring}: aufstehen, einschlafen, sterben, werden, wachsen |
| {all reflexive verbs|alle refleksive verb}: Ich habe mich gefreut. | {also|også}: sein, bleiben, passieren |
~ {In conversation Germans use the perfect for everything in the past – except „war“, „hatte“ and modal verbs.|I samtale bruker tyskere perfektum om all fortid – unntatt „war“, „hatte“ og modalverb.}
~ {The bracket: everything stands between the two verb parts: „Ich **habe** gestern mit Paul im Park Fußball **gespielt**.“|Rammen: Alt står mellom de to verbdelene: „Ich **habe** gestern mit Paul im Park Fußball **gespielt**.“}
% {“I went”, “I have gone” – both are „Ich bin gegangen.“ Don’t worry about the difference.|På norsk går ikke «jeg har spist i går» – på tysk er „Ich habe gestern gegessen“ helt riktig! Og «har gått» er „bin gegangen“.}
> Wir sind mit dem Rad gefahren. = {We went by bike.|Vi syklet.}
> Was hast du gestern gemacht? = {What did you do yesterday?|Hva gjorde du i går?}
> Er ist sofort eingeschlafen. = {He fell asleep immediately.|Han sovnet med en gang.}
x Ich habe nach Rom gefahren. → Ich bin nach Rom gefahren. : {Movement to a goal → „sein“.|Bevegelse mot et mål → „sein“.}
x Ich habe gegessen einen Apfel. → Ich habe einen Apfel gegessen. : {Participle at the end.|Partisippet til slutt.}
gap: Wir ___ ins Kino gegangen. = sind & sind, haben, werden :: {„gehen“ is movement from A to B, so the perfect is formed with „sein“: „wir sind gegangen“.|„gehen“ er bevegelse fra A til B, så perfektum dannes med „sein“: „wir sind gegangen“.}
gap: Ich ___ lange geschlafen. = habe & habe, bin, werde :: {Sleeping is a state, not a change → „haben“. („einschlafen“ → „sein“)|Å sove er en tilstand, ikke en endring → „haben“. („einschlafen“ → „sein“)}
gap: Was ___ passiert? = ist & ist, hat, wird :: {„passieren“ always forms the perfect with „sein“; with „was“ the form is „ist“.|„passieren“ danner alltid perfektum med „sein“; med „was“ heter formen „ist“.}
gap: Er ___ zu Hause geblieben. = ist & ist, hat, wird :: {„bleiben“ is an exception: no movement, but the perfect still takes „sein“ → „er ist geblieben“.|„bleiben“ er et unntak: ingen bevegelse, men perfektum får likevel „sein“ → „er ist geblieben“.}
gap: ___ ihr schon gefrühstückt? = Habt & Habt, Seid, Hat :: {„frühstücken“ is neither movement nor a change of state → „haben“; with „ihr“ the form is „habt“.|„frühstücken“ er verken bevegelse eller tilstandsendring → „haben“; med „ihr“ heter formen „habt“.}
ord: Wir haben gestern einen Film gesehen = {We saw a film yesterday.|Vi så en film i går.} ; Gestern haben wir einen Film gesehen ; Einen Film haben wir gestern gesehen :: {„haben“ stands in second position and the participle „gesehen“ goes to the very end.|„haben“ står på andreplass, og partisippet „gesehen“ kommer helt til slutt.}
de: {She came by bus.|Hun kom med buss.} = Sie ist mit dem Bus gekommen. :: {„kommen“ is movement from A to B → „ist … gekommen“, with the participle at the end.|„kommen“ er bevegelse fra A til B → „ist … gekommen“, med partisippet til slutt.}

@ g-partizip | A2 | {Building the participle|Å lage partisippet} | {Past|Fortid} | g.past | a2-02
! {Regular: **ge- … -t**. Irregular: **ge- … -en**. No ge- with be-, ver-, er-, ent-, ge-, zer- and -ieren.|Regelrett: **ge- … -t**. Uregelrett: **ge- … -en**. Uten ge- ved be-, ver-, er-, ent-, ge-, zer- og -ieren.}
| {Type|Type} | {Infinitive|Infinitiv} | {Participle|Partisipp} |
| {regular|regelrett} | machen | **ge**mach**t** |
| {regular after t/d|regelrett etter t/d} | arbeiten | **ge**arbeit**et** |
| {irregular|uregelrett} | trinken | **ge**trunk**en** |
| {mixed|blandet} | bringen | **ge**brach**t** |
| {separable|løst sammensatt} | einkaufen | ein**ge**kauft |
| {be-, ver-, er- …|be-, ver-, er- …} | verstehen | verstanden |
| -ieren | telefonieren | telefoniert |
~ {Irregular verbs come in families: i – a – u: „trinken – trank – getrunken, finden – fand – gefunden, singen – sang – gesungen“. ei – ie – ie: „schreiben – schrieb – geschrieben, bleiben – blieb – geblieben“.|Uregelrette verb kommer i familier: i – a – u: „trinken – trank – getrunken, finden – fand – gefunden, singen – sang – gesungen“. ei – ie – ie: „schreiben – schrieb – geschrieben, bleiben – blieb – geblieben“.}
% {The families match English: drink – drank – drunk, sing – sang – sung, find – found – found.|Familiene ligner norsk: drikke – drakk – drukket, finne – fant – funnet, skrive – skrev – skrevet.}
> Ich habe den ganzen Tag gearbeitet. = {I worked all day.|Jeg jobbet hele dagen.}
> Hast du das verstanden? = {Did you understand that?|Forsto du det?}
> Sie hat mir einen Brief geschrieben. = {She wrote me a letter.|Hun skrev et brev til meg.}
x Ich habe getrinkt. → Ich habe getrunken. : {Irregular verb.|Uregelrett verb.}
x Er hat gebezahlt. → Er hat bezahlt. : {No ge- with be-.|Ikke ge- ved be-.}
gap: kaufen → ge___ = kauft :: {„kaufen“ is regular: ge- + stem „kauf“ + -t → „gekauft“.|„kaufen“ er regelrett: ge- + stammen „kauf“ + -t → „gekauft“.}
gap: finden → ___ = gefunden :: {„finden“ is irregular: ge- … -en, and the vowel changes from i to u → „gefunden“.|„finden“ er uregelrett: ge- … -en, og vokalen skifter fra i til u → „gefunden“.}
gap: studieren → ___ = studiert :: {Verbs in -ieren take no ge-; only -t is added to the stem → „studiert“.|Verb på -ieren får ikke ge-; bare -t legges til stammen → „studiert“.}
gap: aufstehen → ___ = aufgestanden :: {„aufstehen“ is separable, so ge- goes between the prefix and the verb: „auf-ge-standen“.|„aufstehen“ er løst sammensatt, så ge- settes mellom forstavelsen og verbet: „auf-ge-standen“.}
gap: beginnen → ___ = begonnen :: {The prefix be- never takes ge-; „beginnen“ is irregular, so it ends in -en, with o: „begonnen“.|Forstavelsen be- får aldri ge-; „beginnen“ er uregelrett, så det ender på -en, med o: „begonnen“.}
pair: singen=gesungen ; bleiben=geblieben ; helfen=geholfen ; nehmen=genommen ; bringen=gebracht
mc: {Which participle has no ge-?|Hvilket partisipp har ikke ge-?} = besuchen ; suchen ; aussuchen ; holen :: {„besuchen“ starts with the prefix be-, so its participle is „besucht“ – the others take ge-: „gesucht“, „ausgesucht“, „geholt“.|„besuchen“ begynner med forstavelsen be-, så partisippet er „besucht“ – de andre får ge-: „gesucht“, „ausgesucht“, „geholt“.}

@ g-praep-dat | A2 | {aus, bei, mit, nach, seit, von, zu + dative|aus, bei, mit, nach, seit, von, zu + dativ} | {Prepositions|Preposisjoner} | g.prepositions | a2-03
! {These prepositions **always** take the dative: **aus, außer, bei, mit, nach, seit, von, zu, gegenüber**.|Disse preposisjonene tar **alltid** dativ: **aus, außer, bei, mit, nach, seit, von, zu, gegenüber**.}
| | {Meaning|Betydning} | {Example|Eksempel} |
| aus | {from, out of|fra, ut av} | aus der Schweiz, aus dem Haus |
| bei | {at, near, with|hos, ved} | bei meiner Oma, beim Arzt |
| mit | {with, by (transport)|med} | mit dem Bus |
| nach | {to (towns, countries); after|til (byer, land); etter} | nach Wien, nach dem Essen |
| seit | {since, for|siden, i} | seit einer Woche |
| von | {from, of|fra, av} | von der Arbeit |
| zu | {to (people, places)|til (personer, steder)} | zum Bahnhof, zur Post |
~ {Short forms are a must: „zum“ (zu dem), „zur“ (zu der), „beim“ (bei dem), „vom“ (von dem).|Kortformene er obligatoriske: „zum“ (zu dem), „zur“ (zu der), „beim“ (bei dem), „vom“ (von dem).}
~ {„nach Hause“ (homewards) and „zu Hause“ (at home) are fixed.|„nach Hause“ (hjem) og „zu Hause“ (hjemme) er faste uttrykk.}
% {“to” has many translations: nach Berlin, zum Arzt, in die Schule, ans Meer.|Norsk «til» har mange oversettelser: nach Berlin, zum Arzt, in die Schule, ans Meer. Og «hos» er „bei“.}
> Ich bin gerade beim Zahnarzt. = {I’m at the dentist’s right now.|Jeg er hos tannlegen nå.}
> Nach dem Essen trinken wir Kaffee. = {After the meal we drink coffee.|Etter maten drikker vi kaffe.}
> Sie kommt aus der Türkei. = {She comes from Turkey.|Hun kommer fra Tyrkia.}
x mit das Auto → mit dem Auto : {„mit“ + dative.|„mit“ + dativ.}
x Ich gehe nach der Arzt. → Ich gehe zum Arzt. : {To people: „zu“.|Til personer: „zu“.}
gap: Ich fahre ___ dem Fahrrad zur Arbeit. = mit & mit, bei, von :: {A means of transport takes „mit“ + dative: „mit dem Fahrrad“.|Et transportmiddel får „mit“ + dativ: „mit dem Fahrrad“.}
gap: Wir fliegen ___ Spanien. = nach & nach, zu, in :: {Countries and towns without an article take „nach“ for the direction: „nach Spanien“.|Land og byer uten artikkel får „nach“ om retningen: „nach Spanien“.}
gap: Er wohnt noch ___ seinen Eltern. = bei & bei, nach, zu :: {Living at somebody’s home is „bei“ + dative: „bei seinen Eltern“.|Å bo hjemme hos noen heter „bei“ + dativ: „bei seinen Eltern“.}
gap: Kommst du ___ Arzt? (von dem) = vom :: {„von“ takes the dative; „von dem“ before masculine „Arzt“ is shortened to „vom“.|„von“ tar dativ; „von dem“ foran hankjønnsordet „Arzt“ trekkes sammen til „vom“.}
gap: Ich muss ___ Apotheke. (zu der) = zur :: {„zu“ takes the dative; „die Apotheke“ becomes „der“, and „zu der“ is shortened to „zur“.|„zu“ tar dativ; „die Apotheke“ blir „der“, og „zu der“ trekkes sammen til „zur“.}
gap: Er kommt aus ___ Haus. (das) = dem & das, dem, den :: {„aus“ always takes the dative; neuter „das Haus“ becomes „dem Haus“.|„aus“ tar alltid dativ; intetkjønn „das Haus“ blir „dem Haus“.}
gap: Ich spreche mit ___ Nachbarn. (die, Plural) = den & die, den, der :: {„mit“ takes the dative; in the plural „die“ becomes „den“: „mit den Nachbarn“.|„mit“ tar dativ; i flertall blir „die“ til „den“: „mit den Nachbarn“.}
err: Seit *ein* Monat wohne ich hier = einem :: {„seit“ takes the dative; „der Monat“ is masculine, so „ein“ becomes „einem“.|„seit“ tar dativ; „der Monat“ er hankjønn, så „ein“ blir „einem“.}

@ g-dativ-pron | A2 | {mir, dir, ihm and verbs with the dative|mir, dir, ihm og verb med dativ} | {Pronouns|Pronomen} | g.pronouns | a2-04
! {Dative pronouns: **mir, dir, ihm, ihr, ihm, uns, euch, ihnen/Ihnen**. Some verbs only take the dative: **helfen, danken, gefallen, gehören, passen, schmecken, antworten, glauben**.|Dativpronomen: **mir, dir, ihm, ihr, ihm, uns, euch, ihnen/Ihnen**. Noen verb tar bare dativ: **helfen, danken, gefallen, gehören, passen, schmecken, antworten, glauben**.}
| {Nominative|Nominativ} | ich | du | er | sie | es | wir | ihr | sie / Sie |
| {Accusative|Akkusativ} | mich | dich | ihn | sie | es | uns | euch | sie / Sie |
| {Dative|Dativ} | mir | dir | ihm | ihr | ihm | uns | euch | ihnen / Ihnen |
~ {With „gefallen“ the roles are swapped: „Das Haus gefällt **mir**.“ – the house pleases me = I like the house.|Ved „gefallen“ er rollene byttet: „Das Haus gefällt **mir**.“ – huset behager meg = jeg liker huset.}
~ {Feelings without a subject: „Mir ist kalt.“ (I’m cold) – „Mir ist schlecht.“ (I feel sick) – „Es geht mir gut.“ Never „Ich bin kalt“!|Følelser uten subjekt: „Mir ist kalt.“ (jeg fryser) – „Mir ist schlecht.“ (jeg er kvalm) – „Es geht mir gut.“ Aldri „Ich bin kalt“!}
% {English has only “me”. Think “to me”: if you can add “to”, German uses „mir“.|Norsk har bare «meg». Kan du si «til meg/for meg», bruker tysk „mir“.}
> Kannst du mir helfen? = {Can you help me?|Kan du hjelpe meg?}
> Der Pullover passt dir gut. = {The sweater fits you well.|Genseren passer deg godt.}
> Wem gehört das? – Ihr. = {Whose is this? – Hers.|Hvem sin er dette? – Hennes.}
x Ich helfe dich. → Ich helfe dir. : {„helfen“ + dative.|„helfen“ + dativ.}
x Ich bin kalt. → Mir ist kalt. : {„Ich bin kalt“ sounds like a character.|„Ich bin kalt“ beskriver en kald person.}
gap: Schmeckt ___ die Suppe? (du) = dir & du, dich, dir :: {„schmecken“ takes the dative: the person who likes the taste is in the dative („dir“), and the soup is the subject.|„schmecken“ tar dativ: den som synes det smaker, står i dativ („dir“), og suppen er subjektet.}
gap: Ich danke ___ für die Einladung. (Sie) = Ihnen & Sie, Ihnen, Ihr :: {„danken“ takes the dative; the dative of the formal „Sie“ is „Ihnen“.|„danken“ tar dativ; dativ av den høflige formen „Sie“ er „Ihnen“.}
gap: Das Auto gehört ___. (er) = ihm & er, ihn, ihm :: {„gehören“ takes the dative; „er“ becomes „ihm“ – „ihn“ would be accusative.|„gehören“ tar dativ; „er“ blir „ihm“ – „ihn“ ville vært akkusativ.}
gap: Wie geht es ___? (ihr) = euch & ihr, euch, ihnen :: {„Wie geht es …?“ needs the dative; the dative of „ihr“ is „euch“.|„Wie geht es …?“ krever dativ; dativ av „ihr“ er „euch“.}
gap: Die Schuhe gefallen ___. (sie, eine Frau) = ihr & sie, ihr, ihm :: {„gefallen“ takes the dative; for one woman „sie“ becomes „ihr“.|„gefallen“ tar dativ; om én kvinne blir „sie“ til „ihr“.}
gap: ___ ist kalt! (ich) = Mir & Ich, Mich, Mir :: {Feeling cold is said with the dative in German: „Mir ist kalt“, not „Ich bin kalt“.|At man fryser, sies med dativ på tysk: „Mir ist kalt“, ikke „Ich bin kalt“.}
mc: {“I like your car.”|«Jeg liker bilen din.»} = Dein Auto gefällt mir. ; Dein Auto gefällt mich. ; Ich gefalle dein Auto. ; Dein Auto gefalle ich. :: {With „gefallen“ the thing you like is the subject („dein Auto gefällt“) and the person is dative: „mir“.|Ved „gefallen“ er det man liker, subjekt („dein Auto gefällt“), og personen står i dativ: „mir“.}
err: Antworte *mich* bitte = mir :: {„antworten“ takes the dative, so it is „mir“; „mich“ is accusative.|„antworten“ tar dativ, så det heter „mir“; „mich“ er akkusativ.}

@ g-dativ | A2 | {The dative: to whom?|Dativ: til hvem?} | {Cases|Kasus} | g.case | a2-07
! {The person who **receives** something is dative: der/das → **dem**, die → **der**, plural → **den … -n**.|Den som **får** noe, står i dativ: der/das → **dem**, die → **der**, flertall → **den … -n**.}
| | der | die | das | {plural|flertall} |
| {Nominative|Nominativ} | der / ein | die / eine | das / ein | die / – |
| {Accusative|Akkusativ} | den / einen | die / eine | das / ein | die / – |
| {Dative|Dativ} | dem / einem | der / einer | dem / einem | den … -n |
~ {Two objects: person (dative) before thing (accusative): „Ich gebe **dem Kind** **den Ball**.“ If the thing is a pronoun it comes first: „Ich gebe **ihn** **dem Kind**.“|To objekter: person (dativ) før ting (akkusativ): „Ich gebe **dem Kind** **den Ball**.“ Er tingen et pronomen, kommer det først: „Ich gebe **ihn** **dem Kind**.“}
~ {Verbs with two objects: **geben, schenken, zeigen, schicken, erklären, erzählen, leihen, bringen, empfehlen, kaufen**.|Verb med to objekter: **geben, schenken, zeigen, schicken, erklären, erzählen, leihen, bringen, empfehlen, kaufen**.}
~ {The plural adds -n unless the noun already ends in -n or -s: „den Kinder**n**“, „den Frauen“, „den Autos“.|Flertall får -n hvis ordet ikke allerede slutter på -n eller -s: „den Kinder**n**“, „den Frauen“, „den Autos“.}
% {English: “I give **the child** the ball” or “the ball **to the child**”. German shows “to” with the dative.|Norsk: «Jeg gir **barnet** ballen» eller «ballen **til barnet**». Tysk viser «til» med dativ.}
> Ich zeige der Touristin den Weg. = {I’m showing the tourist the way.|Jeg viser turisten veien.}
> Er schenkt seinen Eltern eine Reise. = {He is giving his parents a trip.|Han gir foreldrene sine en reise.}
> Erklär es mir bitte noch einmal! = {Please explain it to me again!|Forklar meg det en gang til, er du snill!}
x Ich gebe den Mann das Buch. → Ich gebe dem Mann das Buch. : {The receiver is dative.|Mottakeren står i dativ.}
x mit den Kinder → mit den Kindern : {Dative plural: -n.|Dativ flertall: -n.}
gap: Er bringt ___ Frau Blumen. (seine) = seiner & seine, seiner, seinen :: {His wife („Frau“) receives the flowers → dative; feminine „seine“ becomes „seiner“.|Konen hans („Frau“) får blomstene → dativ; hunkjønn „seine“ blir „seiner“.}
gap: Wir zeigen ___ Gästen die Stadt. (die) = den & die, den, der :: {The guests are shown the town → dative plural: „die“ becomes „den“, and the noun has -n: „Gästen“.|Gjestene får se byen → dativ flertall: „die“ blir „den“, og substantivet har -n: „Gästen“.}
gap: Sie leiht ___ Bruder Geld. (ihr) = ihrem & ihr, ihrem, ihren :: {The brother receives the money → dative; masculine „der Bruder“ gives „ihrem“.|Broren får pengene → dativ; hankjønn „der Bruder“ gir „ihrem“.}
gap: Ich kaufe ___ Kind ein Eis. (das) = dem & das, dem, den :: {The child gets the ice cream → dative; neuter „das Kind“ becomes „dem Kind“.|Barnet får isen → dativ; intetkjønn „das Kind“ blir „dem Kind“.}
gap: Wir spielen mit den ___. (Kinder) = Kindern :: {„mit“ takes the dative, and in the dative plural the noun adds -n: „Kinder“ → „Kindern“.|„mit“ tar dativ, og i dativ flertall får substantivet -n: „Kinder“ → „Kindern“.}
ord: Ich schenke meiner Mutter ein Buch = {I’m giving my mother a book.|Jeg gir moren min en bok.} ; Ein Buch schenke ich meiner Mutter ; Meiner Mutter schenke ich ein Buch :: {The verb „schenke“ is second; with two nouns the dative („meiner Mutter“) usually comes before the accusative („ein Buch“).|Verbet „schenke“ står på andreplass; med to substantiv kommer dativ („meiner Mutter“) vanligvis før akkusativ („ein Buch“).}
mc: {Which is right? (the book = it)|Hva er riktig? (boka = den)} = Ich gebe es dem Mann. ; Ich gebe dem Mann es. ; Ich gebe es den Mann. ; Ich es gebe dem Mann. :: {The accusative pronoun „es“ comes before the dative noun, and the receiver is dative: „dem Mann“.|Akkusativpronomenet „es“ kommer før dativleddet, og mottakeren står i dativ: „dem Mann“.}
err: Schick *deine* Oma eine Karte = deiner :: {Grandma receives the card → dative; feminine „deine“ becomes „deiner“.|Bestemor får kortet → dativ; hunkjønn „deine“ blir „deiner“.}

@ g-weil-dass | A2 | {weil, dass, denn: main and subordinate clause|weil, dass, denn: hoved- og leddsetning} | {Word order|Ordstilling} | g.subordinate | a2-05
! {After „weil“, „dass“, „ob“, „wenn“ … the conjugated verb goes to the **end**. Always put a comma before it.|Etter „weil“, „dass“, „ob“, „wenn“ … går det bøyde verbet til **slutt**. Alltid komma foran.}
| {Main clause|Hovedsetning} | {Subordinate clause|Leddsetning} |
| Ich bleibe hier, | **weil** ich krank **bin**. |
| Ich glaube, | **dass** er morgen **kommt**. |
| Ich bleibe hier, | **denn** ich **bin** krank. ({normal order|vanlig orden}) |
~ {Two verbs: the conjugated one is last of all: „…, weil ich arbeiten **muss**.“ – „…, weil ich es vergessen **habe**.“|To verb: det bøyde står aller sist: „…, weil ich arbeiten **muss**.“ – „…, weil ich es vergessen **habe**.“}
~ {Separable verbs are written together: „…, weil der Zug um acht **abfährt**.“|Løst sammensatte verb skrives sammen: „…, weil der Zug um acht **abfährt**.“}
~ {If the subordinate clause comes first, the main verb follows at once: „Weil ich krank bin, **bleibe** ich hier.“|Kommer leddsetningen først, følger hovedverbet med en gang: „Weil ich krank bin, **bleibe** ich hier.“}
% {In English the order stays the same: “because I **am** ill”. In German the verb waits: „weil ich krank **bin**“.|På norsk flytter bare «ikke»: «fordi jeg **ikke** kommer». På tysk flytter hele verbet: „weil ich nicht **komme**“.}
> Ich lerne Deutsch, weil ich in Bremen arbeiten will. = {I’m learning German because I want to work in Bremen.|Jeg lærer tysk fordi jeg vil jobbe i Bremen.}
> Schade, dass du nicht kommen kannst. = {A pity that you can’t come.|Synd at du ikke kan komme.}
> Weil es regnet, fahren wir mit dem Bus. = {Because it’s raining, we’re taking the bus.|Fordi det regner, tar vi bussen.}
x …, weil ich bin müde. → …, weil ich müde bin. : {Verb at the end.|Verbet til slutt.}
x Ich denke das er kommt. → Ich denke, dass er kommt. : {Conjunction „dass“ with ss and a comma.|Bindeordet „dass“ med ss og komma.}
ord: Ich glaube, dass er recht hat = {I think that he is right.|Jeg tror at han har rett.} ; Dass er recht hat, glaube ich :: {After „dass“ the conjugated verb „hat“ goes to the end of the clause.|Etter „dass“ går det bøyde verbet „hat“ til slutten av leddsetningen.}
ord: Er kommt nicht, weil er arbeiten muss = {He isn’t coming because he has to work.|Han kommer ikke fordi han må jobbe.} ; Weil er arbeiten muss, kommt er nicht :: {After „weil“ the conjugated verb „muss“ comes last, behind the infinitive „arbeiten“.|Etter „weil“ kommer det bøyde verbet „muss“ sist, bak infinitiven „arbeiten“.}
gap: Ich freue mich, ___ du da bist. = dass & dass, das, denn :: {The verb „bist“ is at the end, so this is a subordinate clause with the conjunction „dass“ (ss); „das“ is the article.|Verbet „bist“ står til slutt, så dette er en leddsetning med konjunksjonen „dass“ (ss); „das“ er artikkelen.}
gap: Sie geht zum Arzt, ___ sie hat Fieber. = denn & denn, weil, dass :: {Normal word order → „denn“.|Vanlig ordstilling → „denn“.}
gap: Wir bleiben zu Hause, weil es ___. (regnen) = regnet :: {„es“ takes the ending -t, and after „weil“ the verb stands at the end: „weil es regnet“.|„es“ gir endelsen -t, og etter „weil“ står verbet til slutt: „weil es regnet“.}
gap: Ich bin müde, weil ich schlecht geschlafen ___. = habe & habe, bin, hat :: {„schlafen“ forms the perfect with „haben“; in the „weil“ clause „habe“ comes last, after the participle.|„schlafen“ danner perfektum med „haben“; i „weil“-setningen kommer „habe“ sist, etter partisippet.}
mc: {What is correct?|Hva er riktig?} = Weil ich Hunger habe, esse ich. ; Weil ich Hunger habe, ich esse. ; Weil ich habe Hunger, esse ich. ; Weil habe ich Hunger, esse ich. :: {In the „weil“ clause „habe“ is last; the whole clause fills position one, so „esse“ follows right after the comma.|I „weil“-setningen står „habe“ sist; hele leddsetningen fyller førsteplassen, så „esse“ kommer rett etter kommaet.}
err: Ich hoffe, *das* es klappt = dass :: {A clause follows after „hoffe“, so it is the conjunction „dass“ with ss, not the article „das“.|Det følger en leddsetning etter „hoffe“, så det er konjunksjonen „dass“ med ss, ikke artikkelen „das“.}

@ g-wenn-als | A2 | {wenn, als, wann: three words for when|wenn, als, wann: tre ord for når} | {Word order|Ordstilling} | g.subordinate | a2-06
! {**als** = once in the past · **wenn** = every time, in the future, or if · **wann** = question about time.|**als** = én gang i fortiden · **wenn** = hver gang, i framtiden eller hvis · **wann** = spørsmål om tid.}
| | {Use|Bruk} | {Example|Eksempel} |
| als | {once, past|én gang, fortid} | Als ich Kind war, … |
| wenn | {whenever / if / future|hver gang / hvis / framtid} | Wenn es regnet, … |
| wann | {direct and indirect question|direkte og indirekte spørsmål} | Ich weiß nicht, wann er kommt. |
~ {Past **and** repeated → „wenn“: „Immer wenn wir Oma besuchten, gab es Kuchen.“|Fortid **og** gjentatt → „wenn“: „Immer wenn wir Oma besuchten, gab es Kuchen.“}
~ {„falls“ only means if: „Falls du Zeit hast, ruf mich an.“|„falls“ betyr bare hvis: „Falls du Zeit hast, ruf mich an.“}
% {One English “when” – three German words. Test: can you say “whenever” or “if”? → „wenn“.|Norsk har hjelpen: «den gang **da** – hver gang **når**». da = „als“, når = „wenn“ – og spørsmålet «når?» = „wann“.}
> Als ich ankam, schliefen alle. = {When I arrived, everyone was asleep.|Da jeg kom, sov alle.}
> Wenn du willst, können wir gehen. = {If you want, we can go.|Hvis du vil, kan vi gå.}
> Weißt du, wann der Bus fährt? = {Do you know when the bus leaves?|Vet du når bussen går?}
x Wenn ich gestern nach Hause kam, … → Als ich gestern nach Hause kam, … : {Once in the past → „als“.|Én gang i fortiden → „als“.}
x Ich weiß nicht, wenn er kommt. → Ich weiß nicht, wann er kommt. : {Question about time → „wann“.|Spørsmål om tid → „wann“.}
gap: ___ ich jung war, hatte ich lange Haare. = Als & Als, Wenn, Wann :: {A single period in the past („ich war jung“) takes „als“, not „wenn“.|En enkelt periode i fortiden („ich war jung“) får „als“, ikke „wenn“.}
gap: ___ kommst du nach Hause? = Wann & Als, Wenn, Wann :: {A direct question about the time takes „wann“; the verb „kommst“ follows directly.|Et direkte spørsmål om tidspunktet får „wann“; verbet „kommst“ kommer rett etter.}
gap: Immer ___ ich Musik höre, bin ich glücklich. = wenn & als, wenn, wann :: {„immer“ shows that it happens every time → „wenn“.|„immer“ viser at det skjer hver gang → „wenn“.}
gap: Ich freue mich, ___ du mich besuchst. (Zukunft) = wenn & als, wenn, wann :: {The visit lies in the future, and for the future German uses „wenn“.|Besøket ligger i framtiden, og om framtiden bruker tysk „wenn“.}
gap: ___ das Telefon klingelte, stand ich unter der Dusche. = Als & Als, Wenn, Wann :: {The phone rang once in the past (simple past „klingelte“) → „als“.|Telefonen ringte én gang i fortiden (preteritum „klingelte“) → „als“.}
gap: Frag ihn, ___ er Zeit hat! (Uhrzeit) = wann & als, wenn, wann :: {An indirect question about the time keeps the question word „wann“; the verb „hat“ goes to the end.|Et indirekte spørsmål om tidspunktet beholder spørreordet „wann“; verbet „hat“ går til slutt.}
ord: Wenn es regnet, nehme ich den Bus = {When it rains, I take the bus.|Når det regner, tar jeg bussen.} ; Ich nehme den Bus, wenn es regnet :: {In the „wenn“ clause „regnet“ is last; after the comma the main clause starts with its verb „nehme“.|I „wenn“-setningen står „regnet“ sist; etter kommaet begynner helsetningen med verbet „nehme“.}
err: *Wann* ich achtzehn wurde, machte ich eine Party = Als :: {Turning eighteen happened once in the past → „als“; „wann“ is only for questions about time.|Å fylle atten skjedde én gang i fortiden → „als“; „wann“ brukes bare i spørsmål om tid.}

@ g-reflexiv | A2 | {Reflexive verbs: sich freuen|Refleksive verb: sich freuen} | {Pronouns|Pronomen} | g.pronouns | a2-06
! {ich … **mich**, du … **dich**, er/sie/es … **sich**, wir … **uns**, ihr … **euch**, sie/Sie … **sich**.|ich … **mich**, du … **dich**, er/sie/es … **sich**, wir … **uns**, ihr … **euch**, sie/Sie … **sich**.}
| | sich freuen | sich die Hände waschen |
| ich | freue **mich** | wasche **mir** die Hände |
| du | freust **dich** | wäschst **dir** die Hände |
| er / sie | freut **sich** | wäscht **sich** die Hände |
| wir | freuen **uns** | waschen **uns** die Hände |
~ {Frequent: „sich freuen, sich treffen, sich beeilen, sich setzen, sich anziehen, sich erinnern, sich ärgern, sich langweilen“.|Vanlige: „sich freuen, sich treffen, sich beeilen, sich setzen, sich anziehen, sich erinnern, sich ärgern, sich langweilen“.}
~ {If there is another object, the person is in the dative: „Ich wasche **mir** die Hände.“ – „Zieh **dir** eine Jacke an!“|Er det et annet objekt også, står personen i dativ: „Ich wasche **mir** die Hände.“ – „Zieh **dir** eine Jacke an!“}
% {Many verbs are reflexive in German but not in English: to remember = „sich erinnern“, to hurry = „sich beeilen“.|Ligner norsk: glede seg, skynde seg, sette seg. Men: huske = „sich erinnern“, møtes = „sich treffen“.}
> Ich erinnere mich gut an ihn. = {I remember him well.|Jeg husker ham godt.}
> Setzen Sie sich bitte! = {Please sit down!|Sett deg, vær så god!}
> Wir müssen uns beeilen. = {We have to hurry.|Vi må skynde oss.}
x Ich freue. → Ich freue mich. : {The pronoun is part of the verb.|Pronomenet er en del av verbet.}
x Wir treffen sich. → Wir treffen uns. : {„wir“ → „uns“.|„wir“ → „uns“.}
gap: Er ärgert ___ über den Chef. = sich & sich, ihn, ihm :: {The subject is „er“, and the reflexive pronoun for „er/sie/es“ is „sich“; „ihn“ would be another person.|Subjektet er „er“, og det refleksive pronomenet for „er/sie/es“ er „sich“; „ihn“ ville vært en annen person.}
gap: Beeil ___! (du) = dich & dich, dir, sich :: {The request is addressed to „du“, so „sich beeilen“ takes „dich“.|Oppfordringen gjelder „du“, så „sich beeilen“ får „dich“.}
gap: Wir setzen ___ in den Garten. = uns & uns, sich, euch :: {The subject is „wir“, so the reflexive pronoun of „sich setzen“ is „uns“.|Subjektet er „wir“, så det refleksive pronomenet til „sich setzen“ er „uns“.}
gap: Ich ziehe ___ einen Mantel an. = mir & mich, mir, sich :: {The sentence already has an accusative object („einen Mantel“), so the reflexive pronoun is dative: „mir“.|Setningen har allerede et akkusativobjekt („einen Mantel“), så det refleksive pronomenet står i dativ: „mir“.}
gap: Interessiert ihr ___ für Musik? = euch & euch, sich, uns :: {The subject is „ihr“, so „sich interessieren“ takes „euch“.|Subjektet er „ihr“, så „sich interessieren“ får „euch“.}
gap: Frau Klein, erinnern Sie ___ an mich? = sich & sich, Sie, Ihnen :: {The formal „Sie“ takes the reflexive pronoun „sich“, written with a small s.|Den høflige formen „Sie“ får det refleksive pronomenet „sich“, skrevet med liten s.}
err: Ich putze *mich* die Zähne = mir :: {„die Zähne“ is the accusative object, so the reflexive pronoun must be dative: „mir“.|„die Zähne“ er akkusativobjektet, så det refleksive pronomenet må stå i dativ: „mir“.}
de: {We’re meeting at eight.|Vi møtes klokka åtte.} = Wir treffen uns um acht. ; Wir treffen uns um acht Uhr. :: {Meeting each other is the reflexive verb „sich treffen“; with „wir“ the pronoun is „uns“.|Å møtes heter refleksivt „sich treffen“; med „wir“ er pronomenet „uns“.}

@ g-satzbau | A2 | {The middle of the sentence: time – reason – manner – place|Midten av setningen: tid – grunn – måte – sted} | {Word order|Ordstilling} | g.word_order | a2-08
! {**TeKaMoLo**: **te**mporal (when) – **ka**usal (why) – **mo**dal (how) – **lo**kal (where).|**TeKaMoLo**: **te**mporal (når) – **ka**usal (hvorfor) – **mo**dal (hvordan) – **lo**kal (hvor).}
| {Subject|Subjekt} | {Verb|Verb} | {when|når} | {why|hvorfor} | {how|hvordan} | {where|hvor} | {end|slutt} |
| Ich | fahre | morgen | wegen der Arbeit | mit dem Zug | nach Bonn. | |
| Sie | ist | gestern | | allein | ins Kino | gegangen. |
~ {The verb forms a bracket: second position and end. Everything else stands in between.|Verbet danner en ramme: andreplass og slutt. Alt annet står imellom.}
~ {Known and short things come early, new and important things late: „Ich habe **ihr** gestern **einen Ring** geschenkt.“|Kjente og korte ting kommer tidlig, nye og viktige sent: „Ich habe **ihr** gestern **einen Ring** geschenkt.“}
~ {Any part may move to position one for emphasis: „**Mit dem Zug** fahre ich morgen nach Bonn.“|Et hvilket som helst ledd kan flyttes til førsteplass for å framheves: „**Mit dem Zug** fahre ich morgen nach Bonn.“}
% {English: place before time (“to Bonn tomorrow”). German: time before place („morgen nach Bonn“).|Norsk: «til Bonn i morgen» – sted før tid. Tysk: „morgen nach Bonn“ – tid før sted.}
> Wir fliegen im Juli mit Freunden nach Portugal. = {We’re flying to Portugal with friends in July.|Vi flyr til Portugal med venner i juli.}
> Er hat heute im Büro gegessen. = {He ate at the office today.|Han spiste på kontoret i dag.}
> Ich gehe abends gern im Park spazieren. = {I like walking in the park in the evening.|Jeg liker å gå tur i parken om kvelden.}
x Ich fahre nach Wien morgen. → Ich fahre morgen nach Wien. : {Time before place.|Tid før sted.}
x Ich habe gestern ihm geholfen. → Ich habe ihm gestern geholfen. : {Short pronouns come early, right after the verb.|Korte pronomen kommer tidlig, rett etter verbet.}
ord: Ich fahre morgen mit dem Auto nach Hamburg = {I’m driving to Hamburg tomorrow.|Jeg kjører til Hamburg i morgen.} ; Morgen fahre ich mit dem Auto nach Hamburg ; Mit dem Auto fahre ich morgen nach Hamburg ; Nach Hamburg fahre ich morgen mit dem Auto :: {Verb second, then TeKaMoLo: „morgen“ (when) – „mit dem Auto“ (how) – „nach Hamburg“ (where to).|Verbet på andreplass, så TeKaMoLo: „morgen“ (når) – „mit dem Auto“ (hvordan) – „nach Hamburg“ (hvor hen).}
ord: Wir essen sonntags immer bei Oma = {We always eat at Grandma’s on Sundays.|Vi spiser alltid hos bestemor på søndager.} ; Sonntags essen wir immer bei Oma ; Wir essen immer sonntags bei Oma ; Bei Oma essen wir sonntags immer ; Immer sonntags essen wir bei Oma :: {The time words „sonntags“ and „immer“ come before the place „bei Oma“; the verb „essen“ stays second.|Tidsordene „sonntags“ og „immer“ kommer før stedet „bei Oma“; verbet „essen“ blir på andreplass.}
mc: {Which order is best?|Hvilken rekkefølge er best?} = Sie geht jeden Tag zu Fuß zur Arbeit. ; Sie geht zur Arbeit zu Fuß jeden Tag. ; Sie geht zu Fuß zur Arbeit jeden Tag. ; Sie jeden Tag geht zu Fuß zur Arbeit. :: {Time before manner before place: „jeden Tag“ – „zu Fuß“ – „zur Arbeit“, with the verb „geht“ in second position.|Tid før måte før sted: „jeden Tag“ – „zu Fuß“ – „zur Arbeit“, med verbet „geht“ på andreplass.}
mc: {Which order is best?|Hvilken rekkefølge er best?} = Wir haben gestern im Garten gegrillt. ; Wir haben im Garten gestern gegrillt. ; Wir haben gegrillt gestern im Garten. ; Wir gestern haben im Garten gegrillt. :: {„haben“ is second, time („gestern“) comes before place („im Garten“), and the participle „gegrillt“ is last.|„haben“ står på andreplass, tid („gestern“) kommer før sted („im Garten“), og partisippet „gegrillt“ står sist.}
gap: {when – how – where|når – hvordan – hvor}: Er fährt ___ mit dem Bus zur Schule. = täglich & täglich, dorthin, gestern :: {The first slot in the middle of the sentence is the time (when): „täglich“; „dorthin“ says where to, and „gestern“ does not go with the present „fährt“.|Første plass i midten av setningen er tiden (når): „täglich“; „dorthin“ sier hvor hen, og „gestern“ passer ikke til presens „fährt“.}
de: {I’m going to Berlin tomorrow.|Jeg drar til Berlin i morgen.} = Ich fahre morgen nach Berlin. ; Morgen fahre ich nach Berlin. ; Ich fliege morgen nach Berlin. :: {Time before place: „morgen“ stands before „nach Berlin“, and the verb is in second position.|Tid før sted: „morgen“ står foran „nach Berlin“, og verbet står på andreplass.}

@ g-adj-best | A2 | {Adjective endings after der, die, das|Adjektivendelser etter der, die, das} | {Adjectives|Adjektiv} | g.adjectives | a2-09
! {Only two endings: **-e** in the five basic forms, **-en** everywhere else.|Bare to endelser: **-e** i de fem grunnformene, **-en** overalt ellers.}
| | der | die | das | {plural|flertall} |
| {Nominative|Nominativ} | der nett**e** Mann | die nett**e** Frau | das nett**e** Kind | die nett**en** Leute |
| {Accusative|Akkusativ} | den nett**en** Mann | die nett**e** Frau | das nett**e** Kind | die nett**en** Leute |
| {Dative|Dativ} | dem nett**en** Mann | der nett**en** Frau | dem nett**en** Kind | den nett**en** Leuten |
| {Genitive|Genitiv} | des nett**en** Mannes | der nett**en** Frau | des nett**en** Kindes | der nett**en** Leute |
~ {The -e area looks like a frying pan: nominative of all three, accusative of „die“ and „das“. The rest is -en.|-e-området ser ut som en stekepanne: nominativ av alle tre, akkusativ av „die“ og „das“. Resten er -en.}
~ {The same endings follow „dieser, jeder, welcher, alle“: „dieser nette Mann“.|Samme endelser etter „dieser, jeder, welcher, alle“: „dieser nette Mann“.}
~ {After „sein“ no ending at all: „Der Mann ist nett.“|Etter „sein“ ingen endelse: „Der Mann ist nett.“}
% {English adjectives never change. Here the article already shows the case, so the adjective can relax.|Ligner norsk bestemt form: «den snille mannen» – „der nette Mann“. Men i akkusativ hankjønn, dativ og flertall: -en.}
> Ich nehme den roten Pullover. = {I’ll take the red sweater.|Jeg tar den røde genseren.}
> Die alten Häuser sind schön. = {The old houses are beautiful.|De gamle husene er fine.}
> Mit dem neuen Auto fährt er überallhin. = {He drives everywhere in the new car.|Med den nye bilen kjører han overalt.}
x der neuer Chef → der neue Chef : {After „der“: -e.|Etter „der“: -e.}
x die neue Schuhe → die neuen Schuhe : {Plural: -en.|Flertall: -en.}
gap: Die ___ Tasche gehört mir. (rot) = rote :: {„die Tasche“ is feminine and the subject (nominative) – one of the five basic forms → -e.|„die Tasche“ er hunkjønn og subjekt (nominativ) – en av de fem grunnformene → -e.}
gap: Ich suche den ___ Schlüssel. (klein) = kleinen :: {„den“ shows masculine accusative, which is not a basic form → -en.|„den“ viser hankjønn akkusativ, som ikke er en grunnform → -en.}
gap: Das ___ Haus ist teuer. (groß) = große :: {„das Haus“ is neuter nominative, a basic form → -e: „das große Haus“.|„das Haus“ er intetkjønn nominativ, en grunnform → -e: „das große Haus“.}
gap: Die ___ Kinder spielen draußen. (laut) = lauten :: {„die Kinder“ is plural, and in the plural the adjective after „die“ always ends in -en.|„die Kinder“ er flertall, og i flertall ender adjektivet etter „die“ alltid på -en.}
gap: Er wohnt in dem ___ Haus. (gelb) = gelben :: {„in dem“ is dative, and in the dative the adjective always ends in -en.|„in dem“ er dativ, og i dativ ender adjektivet alltid på -en.}
gap: Das ist die Tochter der ___ Frau. (nett) = netten :: {„der Frau“ is genitive here (the woman’s daughter), and in the genitive the adjective ends in -en.|„der Frau“ er genitiv her (kvinnens datter), og i genitiv ender adjektivet på -en.}
mc: {After „Der Film ist“ …|Etter „Der Film ist“ …} = spannend ; spannende ; spannender ; spannenden :: {After „ist“ the adjective does not stand before a noun, so it takes no ending: „spannend“.|Etter „ist“ står adjektivet ikke foran et substantiv, så det får ingen endelse: „spannend“.}
err: Ich mag den *alte* Film = alten :: {„mögen“ takes the accusative; after masculine „den“ the adjective ends in -en: „den alten Film“.|„mögen“ tar akkusativ; etter hankjønn „den“ ender adjektivet på -en: „den alten Film“.}

@ g-adj-unbest | A2 | {Adjective endings after ein, mein, kein|Adjektivendelser etter ein, mein, kein} | {Adjectives|Adjektiv} | g.adjectives | a2-09
! {Where „ein“ doesn’t show the gender, the adjective does: ein nett**er** Mann, ein nett**es** Kind. Otherwise as after der/die/das.|Der „ein“ ikke viser kjønnet, gjør adjektivet det: ein nett**er** Mann, ein nett**es** Kind. Ellers som etter der/die/das.}
| | der | die | das | {plural (keine, meine)|flertall (keine, meine)} |
| {Nominative|Nominativ} | ein nett**er** Mann | eine nett**e** Frau | ein nett**es** Kind | keine nett**en** Leute |
| {Accusative|Akkusativ} | einen nett**en** Mann | eine nett**e** Frau | ein nett**es** Kind | keine nett**en** Leute |
| {Dative|Dativ} | einem nett**en** Mann | einer nett**en** Frau | einem nett**en** Kind | keinen nett**en** Leuten |
~ {Idea: the signal (-r, -e, -s) must appear **once** – either on the article or on the adjective: „de**r** nette Mann“ – „ein nette**r** Mann“.|Idé: Signalet (-r, -e, -s) må vises **én gang** – enten på artikkelen eller på adjektivet: „de**r** nette Mann“ – „ein nette**r** Mann“.}
~ {Several adjectives have the same ending: „ein schöner, alter Baum“.|Flere adjektiv får samme endelse: „ein schöner, alter Baum“.}
% {Compare: „das kleine Haus“ – „ein kleines Haus“.|Sammenlign norsk: «det lille huset» – «et lite hus». Tanken er den samme!}
> Das ist ein guter Vorschlag. = {That’s a good suggestion.|Det er et godt forslag.}
> Wir haben ein kleines Problem. = {We have a small problem.|Vi har et lite problem.}
> Ich habe keine sauberen Socken mehr. = {I have no clean socks left.|Jeg har ingen rene sokker igjen.}
x ein gute Film → ein guter Film : {„der Film“ → -er.|„der Film“ → -er.}
x ein schöne Haus → ein schönes Haus : {„das Haus“ → -es.|„das Haus“ → -es.}
gap: Das ist ein ___ Hund. (klein) = kleiner :: {„ein“ does not show that „Hund“ is masculine (nominative), so the adjective does: -er.|„ein“ viser ikke at „Hund“ er hankjønn (nominativ), så adjektivet gjør det: -er.}
gap: Ich habe einen ___ Hund. (klein) = kleinen :: {„einen“ already shows masculine accusative, so the adjective ends in -en.|„einen“ viser allerede hankjønn akkusativ, så adjektivet ender på -en.}
gap: Sie hat ein ___ Kleid gekauft. (blau) = blaues :: {„das Kleid“ is neuter and „ein“ does not show it, so the adjective takes -es: „ein blaues Kleid“.|„das Kleid“ er intetkjønn, og „ein“ viser det ikke, så adjektivet får -es: „ein blaues Kleid“.}
gap: Er hat eine ___ Stimme. (tief) = tiefe :: {„die Stimme“ is feminine accusative; „eine“ shows the gender, and the adjective takes -e as after „die“.|„die Stimme“ er hunkjønn akkusativ; „eine“ viser kjønnet, og adjektivet får -e som etter „die“.}
gap: Wir wohnen in einer ___ Straße. (ruhig) = ruhigen :: {„in einer“ is dative („wo?“), and in the dative the adjective ends in -en.|„in einer“ er dativ („wo?“), og i dativ ender adjektivet på -en.}
gap: Meine ___ Schuhe sind kaputt. (neu) = neuen :: {„Schuhe“ is plural, and after „meine“ in the plural the adjective ends in -en.|„Schuhe“ er flertall, og etter „meine“ i flertall ender adjektivet på -en.}
mc: {“with a good friend (m)”|«med en god venn»} = mit einem guten Freund ; mit einem guter Freund ; mit ein guten Freund ; mit einen guten Freund :: {„mit“ takes the dative: masculine „ein“ becomes „einem“, and the adjective ends in -en: „guten“.|„mit“ tar dativ: hankjønn „ein“ blir „einem“, og adjektivet ender på -en: „guten“.}
err: Das war ein *schönen* Tag = schöner :: {After „war“ the noun is nominative; „ein“ does not show masculine („der Tag“), so the adjective takes -er.|Etter „war“ står substantivet i nominativ; „ein“ viser ikke hankjønn („der Tag“), så adjektivet får -er.}

@ g-indir-fragen | A2 | {Indirect questions: ob, wann, wo|Indirekte spørsmål: ob, wann, wo} | {Word order|Ordstilling} | g.questions | a2-10
! {Question inside a sentence → verb at the **end**. Yes/no question → **ob**.|Spørsmål inni en setning → verbet til **slutt**. Ja/nei-spørsmål → **ob**.}
| {Direct|Direkte} | {Indirect|Indirekte} |
| Wo **ist** die Post? | Wissen Sie, wo die Post **ist**? |
| **Kommt** er? | Ich weiß nicht, **ob** er **kommt**. |
| Wann **hat** sie angerufen? | Sag mir, wann sie angerufen **hat**. |
~ {More polite than the direct question: „Können Sie mir sagen, …“ – „Wissen Sie, …“ – „Ich wüsste gern, …“|Høfligere enn det direkte spørsmålet: „Können Sie mir sagen, …“ – „Wissen Sie, …“ – „Ich wüsste gern, …“}
~ {A full stop follows if the main sentence is a statement: „Ich frage mich, ob das stimmt.“|Det blir punktum hvis hovedsetningen er en utsagnssetning: „Ich frage mich, ob das stimmt.“}
% {“if/whether” = „ob“. „wenn“ would mean “in case”.|«om» = „ob“. „wenn“ ville bety «hvis».}
> Ich weiß nicht, ob das stimmt. = {I don’t know if that’s right.|Jeg vet ikke om det stemmer.}
> Können Sie mir sagen, wie spät es ist? = {Can you tell me what time it is?|Kan du si meg hva klokka er?}
> Frag sie, warum sie traurig ist. = {Ask her why she is sad.|Spør henne hvorfor hun er trist.}
x Weißt du, wo ist er? → Weißt du, wo er ist? : {Verb at the end.|Verbet til slutt.}
x Ich weiß nicht, wenn er kommt. → Ich weiß nicht, ob er kommt. : {whether = „ob“.|om = „ob“.}
ord: Wissen Sie, wo der Bahnhof ist = {Do you know where the station is?|Vet du hvor stasjonen er?} :: {The question „Wo ist der Bahnhof?“ is inside a sentence here, so „ist“ moves to the end.|Spørsmålet „Wo ist der Bahnhof?“ står inni en setning her, så „ist“ flyttes til slutt.}
ord: Ich weiß nicht, ob sie Zeit hat = {I don’t know whether she has time.|Jeg vet ikke om hun har tid.} ; Ob sie Zeit hat, weiß ich nicht :: {A yes/no question („Hat sie Zeit?“) becomes indirect with „ob“, and the verb „hat“ goes to the end.|Et ja/nei-spørsmål („Hat sie Zeit?“) blir indirekte med „ob“, og verbet „hat“ går til slutt.}
gap: Ich frage mich, ___ er die Wahrheit sagt. = ob & ob, dass, wenn :: {„Sagt er die Wahrheit?“ is a yes/no question, so the indirect question begins with „ob“.|„Sagt er die Wahrheit?“ er et ja/nei-spørsmål, så det indirekte spørsmålet begynner med „ob“.}
gap: Weißt du, ___ das kostet? = was & was, wer, wo :: {The direct question is „Was kostet das?“ – the question word „was“ stays, the verb goes to the end.|Det direkte spørsmålet er „Was kostet das?“ – spørreordet „was“ blir stående, og verbet går til slutt.}
gap: Können Sie mir sagen, wann der Zug ___? (abfahren) = abfährt :: {In the indirect question the verb is at the end, so the separable verb is written as one word: „abfährt“ (a → ä with „der Zug“).|I det indirekte spørsmålet står verbet til slutt, så det løst sammensatte verbet skrives i ett ord: „abfährt“ (a → ä ved „der Zug“).}
mc: {Make it indirect: „Wo wohnt sie?“|Gjør det indirekte: „Wo wohnt sie?“} = Ich weiß nicht, wo sie wohnt. ; Ich weiß nicht, wo wohnt sie. ; Ich weiß nicht, ob wohnt sie wo. ; Ich weiß nicht, dass sie wo wohnt. :: {The question word „wo“ stays, and the verb „wohnt“ moves to the end; „ob“ is only for yes/no questions.|Spørreordet „wo“ blir stående, og verbet „wohnt“ flyttes til slutt; „ob“ brukes bare ved ja/nei-spørsmål.}
de: {I don’t know if he’s coming.|Jeg vet ikke om han kommer.} = Ich weiß nicht, ob er kommt. :: {“If” in the sense of “whether” is „ob“, and the verb „kommt“ stands at the end.|«Om» i et indirekte ja/nei-spørsmål heter „ob“, og verbet „kommt“ står til slutt.}

@ g-komparativ | A2 | {Comparing: -er als, am -sten, so … wie|Sammenligne: -er als, am -sten, so … wie} | {Adjectives|Adjektiv} | g.adjectives | a2-11
! {Comparative **-er** + als · superlative **am … -sten** · equality **so … wie**.|Komparativ **-er** + als · superlativ **am … -sten** · likhet **so … wie**.}
| {Basic|Grunnform} | {Comparative|Komparativ} | {Superlative|Superlativ} |
| schnell | schneller | am schnellsten |
| alt | **ä**lter | am **ä**ltesten |
| teuer | teurer | am teuersten |
| gut | besser | am besten |
| viel | mehr | am meisten |
| gern | lieber | am liebsten |
| hoch | höher | am höchsten |
| nah | näher | am nächsten |
~ {Short words with a, o, u often take an umlaut: „warm – wärmer, groß – größer, jung – jünger, gesund – gesünder“. After t, d, s, ß, z: -esten („am kältesten“, „am kürzesten“) – but „groß – am größten“, and words in -end only take -sten: „am spannendsten“.|Korte ord med a, o, u får ofte omlyd: „warm – wärmer, groß – größer, jung – jünger, gesund – gesünder“. Etter t, d, s, ß, z: -esten („am kältesten“, „am kürzesten“) – men „groß – am größten“, og ord på -end får bare -sten: „am spannendsten“.}
~ {Before a noun they take normal endings: „ein **schnelleres** Auto“, „das **schnellste** Auto“.|Foran substantiv får de vanlige endelser: „ein **schnelleres** Auto“, „das **schnellste** Auto“.}
% {No “more”: more interesting = „interessanter“. And than = „als“, as = „wie“.|Ingen «mer»: mer interessant = „interessanter“. Og «enn» = „als“, «som» = „wie“.}
> Heute ist es wärmer als gestern. = {It’s warmer today than yesterday.|I dag er det varmere enn i går.}
> Sie läuft am schnellsten. = {She runs the fastest.|Hun løper fortest.}
> Er ist so alt wie ich. = {He is as old as me.|Han er like gammel som meg.}
x mehr schön → schöner : {Always -er.|Alltid -er.}
x größer wie du → größer als du : {Difference → „als“.|Forskjell → „als“.}
gap: Berlin ist ___ als Bonn. (groß) = größer :: {Comparative before „als“: „groß“ + -er, with an umlaut → „größer“.|Komparativ foran „als“: „groß“ + -er, med omlyd → „größer“.}
gap: Im Sommer ist es am ___. (warm) = wärmsten :: {After „am“ comes the superlative: „warm“ takes an umlaut and -sten → „am wärmsten“.|Etter „am“ kommer superlativ: „warm“ får omlyd og -sten → „am wärmsten“.}
gap: Ich trinke ___ Tee als Kaffee. (gern) = lieber :: {„gern“ is irregular: „gern – lieber – am liebsten“; before „als“ you need the comparative „lieber“.|„gern“ er uregelrett: „gern – lieber – am liebsten“; foran „als“ trengs komparativen „lieber“.}
gap: Dieses Buch ist ___ als das andere. (gut) = besser :: {„gut“ is irregular: „gut – besser – am besten“; „als“ asks for the comparative „besser“.|„gut“ er uregelrett: „gut – besser – am besten“; „als“ krever komparativen „besser“.}
gap: Sie ist so groß ___ ihre Mutter. = wie & wie, als, dass :: {Equality is „so … wie“; „als“ only follows a comparative such as „größer“.|Likhet heter „so … wie“; „als“ står bare etter en komparativ som „größer“.}
pair: kalt=kälter ; jung=jünger ; hoch=höher ; viel=mehr ; nah=näher
err: Er arbeitet am *mehrsten* von allen = meisten :: {„viel“ is irregular: „viel – mehr – am meisten“; the superlative is not built from „mehr“.|„viel“ er uregelrett: „viel – mehr – am meisten“; superlativ lages ikke av „mehr“.}
de: {Anna is older than Ben.|Anna er eldre enn Ben.} = Anna ist älter als Ben. :: {„alt“ takes an umlaut in the comparative: „älter“, and “than” is „als“.|„alt“ får omlyd i komparativ: „älter“, og «enn» heter „als“.}

@ g-dieser | A2 | {dieser, jeder, welcher, man, jemand|dieser, jeder, welcher, man, jemand} | {Pronouns|Pronomen} | g.pronouns | a2-11
! {„dieser, jeder, welcher, mancher“ have the same endings as „der, die, das“.|„dieser, jeder, welcher, mancher“ har samme endelser som „der, die, das“.}
| | der | die | das | {plural|flertall} |
| {Nominative|Nominativ} | dieser | diese | dieses | diese |
| {Accusative|Akkusativ} | diesen | diese | dieses | diese |
| {Dative|Dativ} | diesem | dieser | diesem | diesen |
~ {„jeder“ has no plural – use „alle“: „jedes Kind“ – „alle Kinder“.|„jeder“ har ikke flertall – bruk „alle“: „jedes Kind“ – „alle Kinder“.}
~ {People in general: „man“ (nominative), „einen“ (accusative), „einem“ (dative). Somebody/nobody: „jemand – niemand“, something/nothing: „etwas – nichts“.|Folk generelt: „man“ (nominativ), „einen“ (akkusativ), „einem“ (dativ). Noen/ingen: „jemand – niemand“, noe/ingenting: „etwas – nichts“.}
~ {„man“ (people) with one n and a small letter – „der Mann“ (the man) with two.|„man“ med én n og liten bokstav – „der Mann“ (mannen) med to.}
% {this = „dieser“. For “that” people usually just stress the article: „**Der** gefällt mir!“|denne = „dieser“. For «den der» legger man bare trykk på artikkelen: „**Der** gefällt mir!“}
> Dieser Kuchen ist köstlich. = {This cake is delicious.|Denne kaka er nydelig.}
> Welches Hemd nimmst du? = {Which shirt are you taking?|Hvilken skjorte tar du?}
> Jeden Morgen trinkt er Tee. = {Every morning he drinks tea.|Hver morgen drikker han te.}
x jede Tag → jeden Tag : {Time without a preposition → accusative.|Tid uten preposisjon → akkusativ.}
x Welches Bus fährt zum Zoo? → Welcher Bus fährt zum Zoo? : {„der Bus“ → welcher, with the ending of „der“.|„der Bus“ → welcher, med endelsen til „der“.}
gap: ___ Buch liest du? (welch-) = Welches :: {„das Buch“ is neuter (accusative here), so „welch-“ takes -es like „das“: „welches“.|„das Buch“ er intetkjønn (akkusativ her), så „welch-“ får -es som „das“: „welches“.}
gap: Ich kenne ___ Mann nicht. (dies-) = diesen :: {„kennen“ takes the accusative; masculine „den Mann“ → „diesen Mann“.|„kennen“ tar akkusativ; hankjønn „den Mann“ → „diesen Mann“.}
gap: In ___ Straße wohne ich. (dies-) = dieser :: {„wohnen in“ answers „wo?“ → dative; feminine „der Straße“ → „dieser Straße“.|„wohnen in“ svarer på „wo?“ → dativ; hunkjønn „der Straße“ → „dieser Straße“.}
gap: ___ Kind bekommt ein Eis. (jed-) = Jedes :: {„das Kind“ is neuter and the subject (nominative), so „jed-“ takes -es: „jedes“.|„das Kind“ er intetkjønn og subjekt (nominativ), så „jed-“ får -es: „jedes“.}
gap: Hier darf ___ nicht rauchen. = man & man, Mann, jemand :: {People in general are „man“, with a small m and one n; „Mann“ is a male person.|Folk generelt heter „man“, med liten m og én n; „Mann“ er en mannsperson.}
gap: Ist da ___? – Nein, niemand. = jemand & jemand, niemand, man :: {The question asks whether somebody is there → „jemand“; the answer „niemand“ is its opposite.|Spørsmålet gjelder om noen er der → „jemand“; svaret „niemand“ er det motsatte.}
mc: {“every day”: Ich lerne ___ Deutsch.|«hver dag»: Ich lerne ___ Deutsch.} = jeden Tag ; jede Tag ; jeder Tag ; jedem Tag :: {Time expressions without a preposition are usually accusative; „der Tag“ is masculine → „jeden Tag“.|Tidsuttrykk uten preposisjon står som regel i akkusativ; „der Tag“ er hankjønn → „jeden Tag“.}
err: Ich fahre *jede* Jahr nach Italien = jedes :: {„das Jahr“ is neuter, so „jed-“ takes -es like „das“: „jedes Jahr“.|„das Jahr“ er intetkjønn, så „jed-“ får -es som „das“: „jedes Jahr“.}

@ g-war-hatte | A2 | {war, hatte, konnte: the spoken simple past|war, hatte, konnte: muntlig preteritum} | {Past|Fortid} | g.past | a2-12
! {„sein“, „haben“ and the modal verbs use the simple past even in conversation: **war, hatte, konnte, musste, wollte, durfte, sollte**.|„sein“, „haben“ og modalverbene bruker preteritum også i samtale: **war, hatte, konnte, musste, wollte, durfte, sollte**.}
| | sein | haben | können |
| ich | war | hatte | konnte |
| du | warst | hattest | konntest |
| er / sie | war | hatte | konnte |
| wir | waren | hatten | konnten |
| ihr | wart | hattet | konntet |
| sie / Sie | waren | hatten | konnten |
~ {The umlaut disappears: können → k**o**nnte, müssen → m**u**sste, dürfen → d**u**rfte. With the umlaut it means something else: „ich könnte“ = I could (perhaps).|Omlyden forsvinner: können → k**o**nnte, müssen → m**u**sste, dürfen → d**u**rfte. Med omlyd betyr det noe annet: „ich könnte“ = jeg kunne (kanskje).}
~ {„mögen“ → „mochte“; „möchten“ has no past form – you say „wollte“.|„mögen“ → „mochte“; „möchten“ har ingen fortidsform – man sier „wollte“.}
% {“I was, I had, I could” – very close to German.|«Jeg var, jeg hadde, jeg kunne» – svært likt tysk. Bare husk personendelsene.}
> Wo wart ihr gestern? = {Where were you yesterday?|Hvor var dere i går?}
> Ich wollte dich anrufen, aber ich hatte keine Zeit. = {I wanted to call you, but I had no time.|Jeg ville ringe deg, men jeg hadde ikke tid.}
> Wir durften lange aufbleiben. = {We were allowed to stay up late.|Vi fikk være lenge oppe.}
x Ich müsste gestern arbeiten. → Ich musste gestern arbeiten. : {Past without umlaut.|Fortid uten omlyd.}
x Wir waren keine Zeit. → Wir hatten keine Zeit. : {„Zeit haben“ → hatte, not war.|„Zeit haben“ → hatte, ikke war.}
gap: Gestern ___ ich krank. (sein) = war :: {„gestern“ points to the past; the simple past of „sein“ with „ich“ is „war“, without an ending.|„gestern“ viser til fortiden; preteritum av „sein“ med „ich“ er „war“, uten endelse.}
gap: Wir ___ kein Geld. (haben) = hatten :: {Simple past of „haben“: stem „hatte-“ plus -n with „wir“ → „hatten“.|Preteritum av „haben“: stammen „hatte-“ pluss -n ved „wir“ → „hatten“.}
gap: Er ___ nicht kommen. (können) = konnte :: {The simple past of „können“ has no umlaut: „konnte“; with „er“ there is no extra ending.|Preteritum av „können“ har ingen omlyd: „konnte“; ved „er“ kommer ingen ekstra endelse.}
gap: ___ du im Urlaub? (sein) = Warst :: {With „du“ the simple past of „sein“ is „warst“; in the question the verb comes first.|Med „du“ heter preteritum av „sein“ „warst“; i spørsmålet kommer verbet først.}
gap: Ich ___ lange warten. (müssen) = musste :: {The simple past of „müssen“ loses the umlaut: „musste“; „ich“ and „er“ share this form.|Preteritum av „müssen“ mister omlyden: „musste“; „ich“ og „er“ har samme form.}
gap: Die Kinder ___ ein Eis. (wollen) = wollten :: {„die Kinder“ is plural (= „sie“), so the simple past „wollte“ takes -n: „wollten“.|„die Kinder“ er flertall (= „sie“), så preteritum „wollte“ får -n: „wollten“.}
conj: haben = {to have (past)|å ha (preteritum)} : ich=hatte ; du=hattest ; er/sie=hatte ; wir=hatten ; ihr=hattet :: {The simple past stem is „hatte“ with tt; „ich“ and „er/sie“ share it, the others add -st, -n, -t.|Preteritumsstammen er „hatte“ med tt; „ich“ og „er/sie“ har samme form, de andre får -st, -n, -t.}
err: Ihr *waren* gestern nicht da = wart :: {With „ihr“ the simple past of „sein“ is „wart“; „waren“ belongs to „wir“ and „sie/Sie“.|Med „ihr“ heter preteritum av „sein“ „wart“; „waren“ hører til „wir“ og „sie/Sie“.}
`;
