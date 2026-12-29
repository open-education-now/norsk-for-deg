/** German A0: greetings, alphabet and sounds, numbers, first sentences, how are you. Format: dsl.ts. */
import { parseLessons } from './dsl.ts';

export const a0 = parseLessons('A0', String.raw`
@ a0-01 | Hallo! | {Greeting, saying goodbye, being polite|Hilse, ta farvel, være høflig} | {Greetings|Hilsener} | a0.greetings | g-sein
! {Greet people at any time of day|Hilse til alle tider på dagen} ; {Say goodbye|Si ha det} ; {Say please and thank you|Si vær så snill og takk}
# {Welcome to German|Velkommen til tysk} : {About 100 million people speak German as their first language – in Germany, Austria, Switzerland and beyond. You learn **Standard German**, which is understood everywhere. The grammar has clear rules, and you get them one at a time.|Rundt 100 millioner mennesker har tysk som morsmål – i Tyskland, Østerrike, Sveits og flere steder. Du lærer **standardtysk**, som blir forstått overalt. Grammatikken har klare regler, og du får dem én om gangen.}
# {Say hello|Si hei} : {„Hallo“ always works. By time of day you say „Guten Morgen“ (until about 10 am), „Guten Tag“ and „Guten Abend“ (from about 6 pm). „Gute Nacht“ is only for going to bed.|„Hallo“ passer alltid. Etter tid på dagen sier du „Guten Morgen“ (til rundt klokka 10), „Guten Tag“ og „Guten Abend“ (fra rundt klokka 18). „Gute Nacht“ sier du bare når noen skal legge seg.}
# {Say goodbye|Si ha det} : {„Tschüss“ is the everyday word. „Auf Wiedersehen“ is more formal, „Bis bald“ means “see you soon”.|„Tschüss“ er det vanlige ordet. „Auf Wiedersehen“ er mer formelt, „Bis bald“ betyr «vi ses snart».}
# {Please and thank you|Vær så snill og takk} : {„Danke“ is thank you. „Bitte“ has three jobs: please, you’re welcome, and here you are. Sorry is „Entschuldigung“.|„Danke“ er takk. „Bitte“ har tre oppgaver: vær så snill, bare hyggelig og vær så god. Unnskyld heter „Entschuldigung“.}
> Guten Morgen! = {Good morning!|God morgen!}
> Hallo, ich bin Anna. = {Hello, I’m Anna.|Hei, jeg er Anna.}
> Vielen Dank! = {Thank you very much!|Tusen takk!}
> Auf Wiedersehen und bis bald! = {Goodbye and see you soon!|Ha det bra, vi ses snart!}
> Einen Kaffee, bitte. = {A coffee, please.|En kaffe, takk.}
+ hallo #interj = {hello|hei}
+ Guten Morgen #phrase = {good morning|god morgen}
+ Guten Tag #phrase = {hello, good day|god dag}
+ Guten Abend #phrase = {good evening|god kveld}
+ Gute Nacht #phrase = {good night|god natt}
+ tschüss #interj = {bye|ha det}
+ Auf Wiedersehen #phrase = {goodbye|på gjensyn}
+ bis bald #phrase = {see you soon|vi ses snart}
+ bis morgen #phrase = {see you tomorrow|vi ses i morgen}
+ danke #interj = {thank you|takk}
+ bitte #interj = {please; you’re welcome|vær så snill; bare hyggelig}
+ Entschuldigung #interj = {sorry, excuse me|unnskyld}
+ ja #interj = {yes|ja}
+ nein #interj = {no|nei}
+ und #konj = {and|og}
+ willkommen #interj = {welcome|velkommen}
R Im Café = Anna: Guten Morgen!\nPaul: Guten Morgen! Ein Kaffee?\nAnna: Ja, bitte.\nPaul: Bitte!\nAnna: Danke! Tschüss!\nPaul: Tschüss, bis morgen!\nAnna: Ja, bis morgen, Paul!
r {Anna: Good morning!\nPaul: Good morning! A coffee?\nAnna: Yes, please.\nPaul: Here you are!\nAnna: Thank you! Bye!\nPaul: Bye, see you tomorrow!\nAnna: Yes, see you tomorrow, Paul!|Anna: God morgen!\nPaul: God morgen! En kaffe?\nAnna: Ja takk.\nPaul: Vær så god!\nAnna: Takk! Ha det!\nPaul: Ha det, vi ses i morgen!\nAnna: Ja, vi ses i morgen, Paul!}
mc[voc]: {It is 8 in the morning. What do you say?|Klokka er 8 om morgenen. Hva sier du?} = Guten Morgen ; Gute Nacht ; Guten Abend ; Tschüss :: {„Guten Morgen“ is used in the morning, usually until about 10 or 11 am.|„Guten Morgen“ brukes om morgenen, vanligvis til rundt klokka 10 eller 11.}
mc[voc]: {Someone thanks you. What do you answer?|Noen takker deg. Hva svarer du?} = Bitte! ; Hallo! ; Danke! ; Gute Nacht! :: {„Bitte“ also means “you’re welcome”.|„Bitte“ betyr også «bare hyggelig».}
gap[voc]: Guten ___! = Tag / Morgen / Abend & Tag, Nacht, Danke :: {It is „Guten Tag“, but „Gute Nacht“.|Det heter „Guten Tag“, men „Gute Nacht“.}
to[voc]: Auf Wiedersehen! = {Goodbye!|Ha det bra!} ; {Good-bye!|På gjensyn!} ; {Bye!|Ha det!} :: {Literally “until we see each other again” – the polite goodbye. Among friends you say „Tschüss“.|Ordrett «på gjensyn» – den høflige avskjeden. Blant venner sier man „Tschüss“.}
de[voc]: {Thank you very much!|Tusen takk!} = Vielen Dank! ; Danke schön! ; Danke sehr! ; Herzlichen Dank! :: {„Vielen Dank“, „Danke schön“ and „Danke sehr“ all mean the same.|„Vielen Dank“, „Danke schön“ og „Danke sehr“ betyr det samme.}
mc[voc]: {You go to bed. What do you say?|Du skal legge deg. Hva sier du?} = Gute Nacht ; Guten Tag ; Guten Abend ; Bis morgen Abend :: {„Gute Nacht“ is only for going to bed.|„Gute Nacht“ sier man bare ved leggetid.}
de[voc]: {Sorry!|Unnskyld!} = Entschuldigung! ; Entschuldige! ; Tut mir leid! ; Es tut mir leid! :: {„Entschuldigung“ is a noun, so it has a capital letter. „Tut mir leid“ means “I’m sorry”.|„Entschuldigung“ er et substantiv og har derfor stor bokstav. „Tut mir leid“ betyr «jeg beklager».}
ord[voc]: Einen Kaffee bitte = {A coffee, please.|En kaffe, takk.} ; Bitte einen Kaffee :: {Short for „Ich möchte einen Kaffee“: the thing you order is the object, so „ein“ becomes „einen“ („der Kaffee“).|Kort for „Ich möchte einen Kaffee“: det du bestiller, er objekt, så „ein“ blir „einen“ („der Kaffee“).}
rq: {What would Anna like?|Hva vil Anna ha?} = {a coffee|en kaffe} ; {a tea|en te} ; {nothing|ingenting} :: {Paul asks: „Ein Kaffee?“ – Anna: „Ja, bitte.“|Paul spør: „Ein Kaffee?“ – Anna: „Ja, bitte.“}
gap[voc]: Tschüss, ___ bald! = bis & bis, auf, gut :: {„Bis bald“ – see you soon; „bis morgen“ – see you tomorrow.|„Bis bald“ – vi ses snart; „bis morgen“ – vi ses i morgen.}
= {You can greet people, say goodbye and be polite in German.|Du kan hilse, ta farvel og være høflig på tysk.}

@ a0-02 | Alphabet und Laute | {Umlauts, ß and the sounds of German|Omlyder, ß og lydene i tysk} | {Sounds|Lyder} | a0.sounds
! {Read ä, ö, ü and ß correctly|Lese ä, ö, ü og ß riktig} ; {Keep ei and ie apart|Skille ei og ie} ; {Spell your name|Stave navnet ditt}
# {Ä, ö, ü – the umlauts|Ä, ö, ü – omlydene} : {„ä“ sounds like e in “bed”: „spät“. For „ö“ say e and round your lips: „schön“. For „ü“ say ee and round your lips: „müde“. If your keyboard has no umlauts, write ae, oe, ue.|„ä“ er som norsk æ/e: „spät“. „ö“ er nesten som norsk ø: „schön“. „ü“ er som norsk y: „müde“. Har du ikke omlyd på tastaturet, skriver du ae, oe, ue.}
# {The letter ß|Bokstaven ß} : {„ß“ (Eszett) is a sharp s, as in „heißen“ and „Straße“. It stands after long vowels and after ei, au, eu. In Switzerland people write ss.|„ß“ (Eszett) er en skarp s, som i „heißen“ og „Straße“. Den står etter lange vokaler og etter ei, au, eu. I Sveits skriver man ss.}
# {ei or ie?|ei eller ie?} : {**Say the name of the second letter in English:** „ei“ sounds like “eye” – „drei“. „ie“ sounds like “ee” – „vier“. This pair is mixed up most often.|**„ei“ uttales som norsk ai** – „drei“. **„ie“ er en lang i** – „vier“. Dette paret blandes oftest.}
# {ch, sch, sp, st|ch, sch, sp, st} : {„sch“ is sh: „Schule“. At the start of a word „sp“ and „st“ are spoken shp and sht: „Sport“, „Stadt“. „ch“ is soft after e, i and ä, ö, ü („ich“) and rough after a, o, u („Buch“).|„sch“ er sj: „Schule“. Først i ordet uttales „sp“ og „st“ sjp og sjt: „Sport“, „Stadt“. „ch“ er myk etter e, i og ä, ö, ü (som kj i „ich“) og hard etter a, o, u („Buch“).}
# {w, v, z, s|w, v, z, s} : {„w“ is spoken like English v („Wasser“), „v“ mostly like f („Vater“), „z“ is ts („Zeit“), and „s“ before a vowel is like English z („Sonne“).|„w“ uttales som norsk v („Wasser“), „v“ oftest som f („Vater“), „z“ er ts („Zeit“), og „s“ foran vokal er stemt („Sonne“).}
> Das Buch ist schön. = {The book is beautiful.|Boka er fin.}
> Die Straße ist lang. = {The street is long.|Gata er lang.}
> Ich bin müde. = {I am tired.|Jeg er trøtt.}
> Wir spielen in der Schule. = {We play at school.|Vi leker på skolen.}
> Der Vater trinkt Wasser. = {The father drinks water.|Faren drikker vann.}
+ schön, schöner, am schönsten = {beautiful, nice|fin, vakker}
+ müde, müder, am müdesten = {tired|trøtt}
+ spät, später, am spätesten = {late|sen}
+ das Buch, Bücher = {book|bok}
+ die Straße, Straßen = {street|gate}
+ die Schule, Schulen = {school|skole}
+ die Stadt, Städte = {town, city|by}
+ das Wasser = {water|vann}
+ der Vater, Väter = {father|far}
+ die Mutter, Mütter = {mother|mor}
+ die Sonne, Sonnen = {sun|sol}
+ die Zeit, Zeiten = {time|tid}
+ der Sport = {sport|sport, idrett}
+ das Mädchen, Mädchen = {girl|jente}
+ der Name, Namen = {name|navn}
+ der Buchstabe, Buchstaben = {letter (of the alphabet)|bokstav}
R Wie schreibt man das? = Lena: Wie heißt du?\nJörg: Ich heiße Jörg.\nLena: Wie schreibt man das?\nJörg: J, O-Umlaut, R, G.\nLena: Schön! Und die Stadt?\nJörg: Köln. Auch mit O-Umlaut!
r {Lena: What’s your name?\nJörg: My name is Jörg.\nLena: How do you spell that?\nJörg: J, o-umlaut, r, g.\nLena: Nice! And the city?\nJörg: Cologne. Also with o-umlaut!|Lena: Hva heter du?\nJörg: Jeg heter Jörg.\nLena: Hvordan skrives det?\nJörg: J, o med omlyd, r, g.\nLena: Fint! Og byen?\nJörg: Köln. Også med ö!}
mc[uml]: {How is „ei“ in „drei“ spoken?|Hvordan uttales „ei“ i „drei“?} = {like “eye”|som «ai»} ; {like “ee” in “see”|som lang i} ; {like “ay” in “day”|som norsk ei} :: {ei = “eye”, ie = “ee”.|ei = «ai», ie = lang i.}
gap[uml]: Ich bin m___de. = ü & ü, u, i :: {„müde“ – tired. The dots change the word.|„müde“ – trøtt. Prikkene forandrer ordet.}
mc[sp]: {How do you write “street”?|Hvordan skriver du «gate»?} = Straße ; Strase ; Strahse ; Schtraße :: {After a long vowel or a double vowel sound (ei, au, eu) the sharp s is written ß: „Straße“, „heißen“.|Etter lang vokal eller diftong (ei, au, eu) skrives skarp s med ß: „Straße“, „heißen“.}
mc[uml]: {Your keyboard has no „ö“. What do you write instead?|Tastaturet ditt har ikke „ö“. Hva skriver du i stedet?} = oe ; o ; eu ; ø :: {ä = ae, ö = oe, ü = ue, ß = ss.|ä = ae, ö = oe, ü = ue, ß = ss.}
de[voc]: {the book|boka} = das Buch ; Das Buch :: {„Buch“ is neuter: „das Buch“. Learn every noun with its article, and write it with a capital letter.|„Buch“ er intetkjønn: „das Buch“. Lær hvert substantiv sammen med artikkelen, og skriv det med stor bokstav.}
mc[sp]: {Which word starts with a “sh” sound?|Hvilket ord begynner med en sj-lyd?} = Stadt ; Sonne ; Zeit ; Vater :: {„st“ at the start of a word is spoken sht.|„st“ først i ordet uttales sjt.}
gap[voc]: Wie ___ man das? = schreibt & schreibt, heißt, trinkt :: {„Wie schreibt man das?“ – How do you spell that?|„Wie schreibt man das?“ – Hvordan skrives det?}
to[voc]: Die Stadt ist schön. = {The city is beautiful.|Byen er vakker.} ; {The town is beautiful.|Byen er pen.} ; {The city is nice.|Byen er fin.} ; {The town is nice.|Byen er flott.} :: {„die Stadt“ is a town or city – not to be confused with „der Staat“, the state.|„die Stadt“ er en by – må ikke forveksles med „der Staat“, staten.}
mc[sp]: {How is „v“ in „Vater“ spoken?|Hvordan uttales „v“ i „Vater“?} = {like f|som f} ; {like English v|som v} ; {like w in “water”|som engelsk w} :: {„Vater“, „vier“, „viel“ – v sounds like f.|„Vater“, „vier“, „viel“ – v uttales som f.}
rq: {Which city does Jörg name?|Hvilken by nevner Jörg?} = Köln ; Berlin ; Hamburg :: {„Köln. Auch mit O-Umlaut!“|„Köln. Auch mit O-Umlaut!“}
= {You know the special letters and the most important sounds.|Du kjenner spesialbokstavene og de viktigste lydene.}

@ a0-03 | Zahlen 0–20 | {Counting, phone numbers, age|Telle, telefonnummer, alder} | {Numbers|Tall} | a0.numbers | g-haben
! {Count from 0 to 20|Telle fra 0 til 20} ; {Say your phone number|Si telefonnummeret ditt} ; {Say how old you are|Si hvor gammel du er}
# {0 to 12|0 til 12} : {Learn these by heart: „null“, „eins“, „zwei“, „drei“, „vier“, „fünf“, „sechs“, „sieben“, „acht“, „neun“, „zehn“, „elf“, „zwölf“. On the phone people often say „zwo“ instead of „zwei“, because it sounds less like „drei“.|Disse må du lære utenat: „null“, „eins“, „zwei“, „drei“, „vier“, „fünf“, „sechs“, „sieben“, „acht“, „neun“, „zehn“, „elf“, „zwölf“. På telefonen sier mange „zwo“ i stedet for „zwei“, fordi det ligner mindre på „drei“.}
# {13 to 19|13 til 19} : {Number + „zehn“: „dreizehn“, „vierzehn“, „fünfzehn“. Watch out for two: „sechzehn“ (no s) and „siebzehn“ (no en).|Tall + „zehn“: „dreizehn“, „vierzehn“, „fünfzehn“. Pass på to av dem: „sechzehn“ (uten s) og „siebzehn“ (uten en).}
# {How old are you?|Hvor gammel er du?} : {„Wie alt bist du?“ – „Ich bin zwanzig Jahre alt.“ As in English you use **to be**.|„Wie alt bist du?“ – „Ich bin zwanzig Jahre alt.“ Akkurat som på norsk bruker du **å være**.}
> Ich bin zwanzig Jahre alt. = {I am twenty years old.|Jeg er tjue år gammel.}
> Wie alt bist du? = {How old are you?|Hvor gammel er du?}
> Meine Nummer ist null eins sieben drei. = {My number is zero one seven three.|Nummeret mitt er null én sju tre.}
> Ich habe zwei Kinder. = {I have two children.|Jeg har to barn.}
> Das kostet zwölf Euro. = {That costs twelve euros.|Det koster tolv euro.}
+ null #num = {zero|null}
+ eins #num = {one|én, ett}
+ zwei #num = {two|to}
+ drei #num = {three|tre}
+ vier #num = {four|fire}
+ fünf #num = {five|fem}
+ sechs #num = {six|seks}
+ sieben #num = {seven|sju}
+ acht #num = {eight|åtte}
+ neun #num = {nine|ni}
+ zehn #num = {ten|ti}
+ elf #num = {eleven|elleve}
+ zwölf #num = {twelve|tolv}
+ sechzehn #num = {sixteen|seksten}
+ siebzehn #num = {seventeen|sytten}
+ zwanzig #num = {twenty|tjue}
+ das Jahr, Jahre = {year|år}
+ alt, älter, am ältesten = {old|gammel}
+ die Nummer, Nummern = {number|nummer}
+ das Telefon, Telefone = {telephone|telefon}
R Die Nummer = Mia: Wie ist deine Telefonnummer?\nBen: Null eins sieben sechs, vier neun zwei, drei drei acht.\nMia: Danke! Und wie alt bist du?\nBen: Ich bin neunzehn. Und du?\nMia: Ich bin achtzehn.
r {Mia: What’s your phone number?\nBen: Zero one seven six, four nine two, three three eight.\nMia: Thanks! And how old are you?\nBen: I’m nineteen. And you?\nMia: I’m eighteen.|Mia: Hva er telefonnummeret ditt?\nBen: Null én sju seks, fire ni to, tre tre åtte.\nMia: Takk! Og hvor gammel er du?\nBen: Jeg er nitten. Og du?\nMia: Jeg er atten.}
mc[num]: {Which number is „siebzehn“?|Hvilket tall er „siebzehn“?} = 17 ; 7 ; 16 ; 70 :: {„sieben“ loses its -en before „zehn“: „siebzehn“ is 17. 70 is „siebzig“.|„sieben“ mister -en foran „zehn“: „siebzehn“ er 17. 70 heter „siebzig“.}
mc[num]: {How do you write 16?|Hvordan skriver du 16?} = sechzehn ; sechszehn ; sechzen ; sechsundzehn :: {The s of „sechs“ disappears: „sechzehn“.|s-en i „sechs“ forsvinner: „sechzehn“.}
gap[num]: zehn, elf, ___, dreizehn = zwölf :: {„elf“ and „zwölf“ are words of their own. Only from 13 on do you say number + „zehn“.|„elf“ og „zwölf“ er egne ord. Først fra 13 sier man tall + „zehn“.}
gap[num]: Ich ___ zwanzig Jahre alt. = bin & bin, habe, heiße :: {Age with „sein“: „Ich bin … Jahre alt.“|Alder med „sein“: „Ich bin … Jahre alt.“}
de[num]: {How old are you?|Hvor gammel er du?} = Wie alt bist du? ; Wie alt sind Sie? :: {Age is asked with „sein“, and the verb comes right after „Wie alt“: „bist du“, formal „sind Sie“.|Alder spør man om med „sein“, og verbet står rett etter „Wie alt“: „bist du“, høflig „sind Sie“.}
pair[num]: fünf=5 ; fünfzehn=15 ; vier=4 ; vierzehn=14 ; neun=9
mc[num]: {Why do people say „zwo“ on the phone?|Hvorfor sier folk „zwo“ på telefonen?} = {so that it doesn’t sound like „drei“|så det ikke ligner på „drei“} ; {because it is more polite|fordi det er høfligere} ; {because it means twelve|fordi det betyr tolv} :: {„zwei“ and „drei“ sound alike on a bad line. „zwo“ is only spoken; you always write „zwei“.|„zwei“ og „drei“ høres like ut på en dårlig linje. „zwo“ sier man bare; man skriver alltid „zwei“.}
to[num]: Ich habe drei Bücher. = {I have three books.|Jeg har tre bøker.} ; {I've got three books.|Jeg har 3 bøker.} :: {„Bücher“ is the plural of „das Buch“ – the u becomes ü and -er is added.|„Bücher“ er flertall av „das Buch“ – u blir til ü, og -er legges til.}
ord[num]: Das kostet zwölf Euro = {That costs twelve euros.|Det koster tolv euro.} ; Zwölf Euro kostet das :: {The verb „kostet“ is the second element. After a number „Euro“ gets no -s.|Verbet „kostet“ står på andre plass. Etter et tall får „Euro“ ingen -s.}
rq: {How old is Ben?|Hvor gammel er Ben?} = 19 ; 18 ; 9 ; 16 :: {„Ich bin neunzehn.“|„Ich bin neunzehn.“}
= {You can count to 20 and give your age and phone number.|Du kan telle til 20 og si alder og telefonnummer.}

@ a0-04 | Erste Sätze | {Who are you? Where are you from?|Hvem er du? Hvor kommer du fra?} | {First sentences|Første setninger} | a0.first_sentences | g-praesens
! {Say who you are|Si hvem du er} ; {Say where you come from and live|Si hvor du kommer fra og bor} ; {Choose between du and Sie|Velge mellom du og Sie}
# {The verb changes|Verbet forandrer seg} : {In German the ending of the verb shows who does something: „ich komme“, „du kommst“, „er kommt“. This is one of the big differences and you will practise it a lot.|På tysk viser endingen på verbet hvem som gjør noe: „ich komme“, „du kommst“, „er kommt“. På norsk er det alltid «kommer» – dette er noe av det viktigste nye.}
# {Where from, where?|Hvor fra, hvor?} : {„Woher kommst du?“ – „Ich komme aus England.“ „Wo wohnst du?“ – „Ich wohne in Berlin.“ From is „aus“, in is „in“.|„Woher kommst du?“ – „Ich komme aus Norwegen.“ „Wo wohnst du?“ – „Ich wohne in Berlin.“ Fra er „aus“, i er „in“.}
# {du or Sie?|du eller Sie?} : {Friends, family and children are „du“. Adults you don’t know are „Sie“ (always with a capital S): „Woher kommen Sie?“ If in doubt, start with „Sie“.|Venner, familie og barn er „du“. Voksne du ikke kjenner, er „Sie“ (alltid med stor S): „Woher kommen Sie?“ I Norge sier alle du til hverandre – i Tyskland er „Sie“ fortsatt helt vanlig. Er du i tvil, begynn med „Sie“.}
# {Nouns have a capital letter|Substantiv har stor bokstav} : {**Every noun is written with a capital letter**, not only names: „der Name“, „die Stadt“, „das Buch“.|**Alle substantiv skrives med stor forbokstav**, ikke bare navn: „der Name“, „die Stadt“, „das Buch“.}
> Ich heiße Maxim. = {My name is Maxim.|Jeg heter Maxim.}
> Woher kommst du? = {Where are you from?|Hvor kommer du fra?}
> Ich komme aus Norwegen. = {I come from Norway.|Jeg kommer fra Norge.}
> Sie wohnt in Hamburg. = {She lives in Hamburg.|Hun bor i Hamburg.}
> Wir lernen Deutsch. = {We are learning German.|Vi lærer tysk.}
+ heißen, heißt, hieß, hat geheißen = {to be called|å hete}
+ kommen, kommt, kam, ist gekommen = {to come|å komme}
+ wohnen, wohnt, wohnte, hat gewohnt = {to live (reside)|å bo}
+ lernen, lernt, lernte, hat gelernt = {to learn|å lære}
+ sprechen, spricht, sprach, hat gesprochen = {to speak|å snakke}
+ ich #pron = {I|jeg}
+ du #pron = {you (one person, informal)|du}
+ Sie #pron = {you (formal)|De (høflig tiltale)}
+ wer #pron = {who|hvem}
+ wie #adv = {how|hvordan}
+ wo #adv = {where|hvor}
+ woher #adv = {where from|hvor … fra}
+ aus #prep = {from, out of|fra, ut av}
+ in #prep = {in|i}
+ Deutsch #subst = {German (language)|tysk (språk)}
+ Deutschland #subst = {Germany|Tyskland}
+ Norwegen #subst = {Norway|Norge}
+ England #subst = {England|England}
R Im Deutschkurs = Sara: Hallo! Ich heiße Sara. Und du?\nErik: Ich bin Erik. Woher kommst du?\nSara: Ich komme aus England, aus Leeds. Und du?\nErik: Aus Norwegen. Ich wohne jetzt in Bremen.\nSara: Ich auch! Lernst du schon lange Deutsch?\nErik: Nein, ich bin neu.
r {Sara: Hello! My name is Sara. And you?\nErik: I’m Erik. Where are you from?\nSara: I’m from England, from Leeds. And you?\nErik: From Norway. I live in Bremen now.\nSara: Me too! Have you been learning German for long?\nErik: No, I’m new.|Sara: Hei! Jeg heter Sara. Og du?\nErik: Jeg er Erik. Hvor kommer du fra?\nSara: Jeg kommer fra England, fra Leeds. Og du?\nErik: Fra Norge. Jeg bor i Bremen nå.\nSara: Jeg også! Har du lært tysk lenge?\nErik: Nei, jeg er ny.}
gap[pres]: Ich ___ Anna. = heiße / bin & heiße, heißt, heißen :: {„ich“ → ending -e: „ich heiße“.|„ich“ → endelsen -e: „ich heiße“.}
gap[pres]: Woher ___ du? = kommst & komme, kommst, kommt :: {„du“ → ending -st: „du kommst“.|„du“ → endelsen -st: „du kommst“.}
mc[pron]: {You ask an older woman at the station. What do you say?|Du spør en eldre dame på stasjonen. Hva sier du?} = Woher kommen Sie? ; Woher kommst du? ; Woher kommt ihr? :: {Adults you don’t know: „Sie“.|Voksne du ikke kjenner: „Sie“.}
mc[sp]: {Which sentence is written correctly?|Hvilken setning er riktig skrevet?} = Ich lerne Deutsch in der Schule. ; ich Lerne deutsch in der schule. ; Ich lerne Deutsch in der schule. :: {Nouns have a capital letter: „die Schule“, „Deutsch“.|Substantiv har stor bokstav: „die Schule“, „Deutsch“.}
de[pres]: {I come from England.|Jeg kommer fra England.} = Ich komme aus England. ; Ich bin aus England. :: {The country or town you come from takes „aus“, not „von“.|Landet eller byen du kommer fra, står med „aus“, ikke „von“.}
de[pres]: {I live in Berlin.|Jeg bor i Berlin.} = Ich wohne in Berlin. ; Ich lebe in Berlin. :: {„wohnen“ means to have your home somewhere; „leben“ is to live in general. Both work with a town.|„wohnen“ betyr å bo et sted; „leben“ er å leve. Begge kan brukes om en by.}
to[voc]: Wo wohnst du? = {Where do you live?|Hvor bor du?} ; {Where are you living?|Hvor bor du hen?} :: {„wo“ means “where”, not “who” (that is „wer“). „woher“ asks where someone comes from.|„wo“ betyr «hvor»; „wer“ betyr «hvem». „woher“ spør om hvor noen kommer fra.}
ord[v2]: Ich komme aus Norwegen = {I come from Norway.|Jeg kommer fra Norge.} ; Aus Norwegen komme ich :: {The verb is always the second element. If „Aus Norwegen“ comes first, „ich“ comes after the verb.|Verbet står alltid på andre plass. Står „Aus Norwegen“ først, kommer „ich“ etter verbet – akkurat som på norsk.}
err[pres]: Du *komme* aus Deutschland = kommst :: {„du“ needs -st.|„du“ krever -st.}
rq: {Where does Erik live now?|Hvor bor Erik nå?} = in Bremen ; in Leeds ; in Norwegen :: {„Ich wohne jetzt in Bremen.“|„Ich wohne jetzt in Bremen.“}
conj[pres]: kommen = {to come|å komme} : ich=komme ; du=kommst ; er/sie=kommt ; wir=kommen :: {Endings: -e, -st, -t, -en.|Endinger: -e, -st, -t, -en.}
= {You can introduce yourself in short sentences and choose between du and Sie.|Du kan presentere deg med korte setninger og velge mellom du og Sie.}

@ a0-05 | Wie geht's? | {Saying how you feel|Si hvordan du har det} | {Feelings|Hvordan man har det} | a0.feelings | g-nicht
! {Ask how someone is|Spørre hvordan det går} ; {Say how you feel|Si hvordan du har det} ; {Say no with nicht|Nekte med nicht}
# {How are you?|Hvordan går det?} : {Informal: „Wie geht's?“ or „Wie geht es dir?“ Formal: „Wie geht es Ihnen?“ Answer: „Gut, danke.“ – „Und dir?“ / „Und Ihnen?“|Uformelt: „Wie geht's?“ eller „Wie geht es dir?“ Høflig: „Wie geht es Ihnen?“ Svar: „Gut, danke.“ – „Und dir?“ / „Und Ihnen?“}
# {From great to bad|Fra kjempebra til dårlig} : {„Sehr gut!“ – „Gut.“ – „Es geht.“ (so-so) – „Nicht so gut.“ – „Schlecht.“ Germans often answer honestly: „Es geht“ is not impolite.|„Sehr gut!“ – „Gut.“ – „Es geht.“ (sånn passe) – „Nicht so gut.“ – „Schlecht.“ Tyskere svarer ofte ærlig: „Es geht“ er ikke uhøflig.}
# {I am … or I have …?|Jeg er … eller jeg har …?} : {Tired, happy, ill: „Ich bin müde.“ But hunger and thirst are things you **have**: „Ich habe Hunger.“ – „Ich habe Durst.“|Trøtt, glad, syk: „Ich bin müde.“ Men sult og tørst er noe du **har**: „Ich habe Hunger.“ – „Ich habe Durst.“}
# {Not|Ikke} : {„nicht“ makes a sentence negative: „Ich bin nicht müde.“ It stands before the adjective.|„nicht“ gjør setningen nektende: „Ich bin nicht müde.“ Det står foran adjektivet.}
> Wie geht es dir? = {How are you?|Hvordan har du det?}
> Mir geht es gut, danke. = {I’m fine, thank you.|Det går bra med meg, takk.}
> Ich bin heute müde. = {I’m tired today.|Jeg er trøtt i dag.}
> Wir haben Hunger. = {We are hungry.|Vi er sultne.}
> Ich bin nicht krank. = {I’m not ill.|Jeg er ikke syk.}
+ gut, besser, am besten = {good; fine|god; bra}
+ schlecht, schlechter, am schlechtesten = {bad|dårlig}
+ sehr #adv = {very|veldig}
+ es geht #phrase = {so-so, I’m OK|det går an, sånn passe}
+ Wie geht's? #phrase = {How are you?|Hvordan går det?}
+ krank, kränker, am kränksten = {ill, sick|syk}
+ glücklich, glücklicher, am glücklichsten = {happy|lykkelig, glad}
+ traurig, trauriger, am traurigsten = {sad|trist}
+ der Hunger = {hunger|sult}
+ der Durst = {thirst|tørst}
+ haben, hat, hatte, hat gehabt = {to have|å ha}
+ sein, ist, war, ist gewesen = {to be|å være}
+ nicht #adv = {not|ikke}
+ heute #adv = {today|i dag}
+ auch #adv = {also, too|også}
+ leider #adv = {unfortunately|dessverre}
R Montagmorgen = Jana: Guten Morgen, Tim! Wie geht's?\nTim: Nicht so gut. Ich bin müde.\nJana: Bist du krank?\nTim: Nein, ich bin nicht krank. Ich habe Hunger!\nJana: Ich auch. Komm, wir frühstücken!
r {Jana: Good morning, Tim! How are you?\nTim: Not so good. I’m tired.\nJana: Are you ill?\nTim: No, I’m not ill. I’m hungry!\nJana: Me too. Come on, let’s have breakfast!|Jana: God morgen, Tim! Hvordan går det?\nTim: Ikke så bra. Jeg er trøtt.\nJana: Er du syk?\nTim: Nei, jeg er ikke syk. Jeg er sulten!\nJana: Jeg også. Kom, så spiser vi frokost!}
mc[voc]: {What does „Es geht.“ mean?|Hva betyr „Es geht.“?} = {so-so|sånn passe} ; {He is leaving.|Han går.} ; {great|kjempebra} ; {terrible|forferdelig} :: {Literally “it goes”. As an answer to „Wie geht’s?“ it means neither good nor bad.|Ordrett «det går». Som svar på „Wie geht’s?“ betyr det verken bra eller dårlig.}
gap[voc]: Ich ___ Hunger. = habe & habe, bin, geht :: {Hunger and thirst with „haben“.|Sult og tørst med „haben“.}
gap[voc]: Ich ___ müde. = bin & bin, habe, geht :: {„müde“ is an adjective – with „sein“.|„müde“ er et adjektiv – med „sein“.}
mc[pron]: {How do you ask your boss how she is?|Hvordan spør du sjefen din hvordan det går?} = Wie geht es Ihnen? ; Wie geht es dir? ; Wie heißt du? :: {Formal: „Ihnen“.|Høflig: „Ihnen“.}
ord[neg]: Ich bin heute nicht müde = {I’m not tired today.|Jeg er ikke trøtt i dag.} ; Heute bin ich nicht müde ; Müde bin ich heute nicht :: {The verb is second, and „nicht“ stands directly before the word it negates: „nicht müde“.|Verbet står på andre plass, og „nicht“ står rett foran ordet det nekter: „nicht müde“.}
de[voc]: {I’m thirsty.|Jeg er tørst.} = Ich habe Durst. ; Ich bin durstig. ; Ich hab Durst. :: {German says “I have thirst”: „haben“ + the noun „Durst“. With „sein“ you need the adjective „durstig“.|På tysk sier man «jeg har tørst»: „haben“ + substantivet „Durst“. Med „sein“ trengs adjektivet „durstig“.}
to[voc]: Mir geht es gut, danke. = {I'm fine, thank you.|Det går bra, takk.} ; {I am fine, thanks.|Jeg har det bra, takk.} ; {I'm fine, thanks.|Det går bra med meg, takk.} ; {I'm well, thank you.|Det går fint, takk.} :: {Literally “it goes well for me”: „mir“, not „ich“. „Ich bin gut“ would mean “I am good at something”.|Ordrett «det går bra for meg»: „mir“, ikke „ich“. „Ich bin gut“ ville bety «jeg er flink».}
err[voc]: Ich *bin* Durst = habe :: {Thirst is something you have.|Tørst er noe du har.}
conj[pres]: sein = {to be|å være} : ich=bin ; du=bist ; er/sie=ist ; wir=sind :: {„sein“ is irregular – learn it by heart.|„sein“ er uregelrett – lær det utenat.}
rq: {What is the matter with Tim?|Hva er det med Tim?} = {He is tired and hungry.|Han er trøtt og sulten.} ; {He is ill.|Han er syk.} ; {He is sad.|Han er trist.} :: {„Ich bin müde. … Ich habe Hunger!“|„Ich bin müde. … Ich habe Hunger!“}
= {You can ask how people are and say how you feel.|Du kan spørre hvordan det går og si hvordan du har det.}
`, null);
