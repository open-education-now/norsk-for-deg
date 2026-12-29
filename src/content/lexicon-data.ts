/**
 * Basic dictionary (0.27.0, owner's request „Gesamte Vokabelliste mit allen Wörtern ergänzen, die vorkommen“):
 * every word that occurs in the Norwegian learning texts but had no dictionary entry. One entry per line:
 *   lemma | Wortart | Genus | Bedeutung (Deutsch) | meaning (English) | Formen (mit ; getrennt) | Stufe
 * The entries are not tied to a lesson (no flashcards); they make clickable words and „Alle Wörter“ complete.
 * Names and dialect spellings („eg“, „ikkje“) are deliberately missing. Built by `content/lexicon.ts`.
 */
export const LEXICON_DATA = `
en|det||ein, eine (Artikel bei en-Wörtern: en bil)|a, an (article for en words: en bil)||A0
ei|det||eine (Artikel bei ei-Wörtern: ei bok – darf auch „en“ heißen)|a, an (article for ei words: ei bok – may also be „en“)||A0
et|det||ein (Artikel bei et-Wörtern: et hus)|a, an (article for et words: et hus)||A0
å|konj||zu (vor dem Infinitiv: å lese = lesen)|to (infinitive marker)||A0
administrasjon|subst|m|Verwaltung|administration|en administrasjon;administrasjonen;administrasjoner;administrasjonene|B2
å advare|verb||warnen|to warn|å advare;advarer;advarte;har advart|C1
akkurat|adv||genau; gerade|exactly; just||B2
aktivitet|subst|m|Aktivität|activity|en aktivitet;aktiviteten;aktiviteter;aktivitetene|B2
aktiv|adj||aktiv|active|aktiv;aktivt;aktive|B2
aktuell|adj||aktuell; infrage kommend|current; relevant|aktuell;aktuelt;aktuelle|B2
aldri|adv||nie|never||A2
alene|adv||allein|alone||B1
allemannsrett|subst|m|Jedermannsrecht|right to roam|allemannsretten|A2
allerede|adv||schon, bereits|already||A2
alltid|adv||immer|always||A1
alminnelig|adj||allgemein, gewöhnlich|ordinary, general|alminnelig;alminnelige|B2
alt|pron||alles|everything||A1
alternativ|subst|n|Alternative, Möglichkeit|alternative|et alternativ;alternativet;alternativer;alternativene|B2
altså|adv||also, das heißt|so, that is||B2
alvor|subst|n|Ernst (ta på alvor = ernst nehmen)|seriousness (ta på alvor = take seriously)|et alvor;alvoret|B1
alvorlig|adj||ernst, schwer|serious|alvorlig;alvorlige|B1
an|adv||an (det kommer an på = es kommt darauf an)|(det kommer an på = it depends)||B1
å analysere|verb||analysieren|to analyse|å analysere;analyserer;analyserte;har analysert|B2
å anbefale|verb||empfehlen|to recommend|å anbefale;anbefaler;anbefalte;har anbefalt|B1
andpusten|adj||außer Atem|out of breath|andpusten;andpustne|B2
anerkjent|adj||anerkannt|recognised|anerkjent;anerkjente|C1
annen|det||anderer, andere, anderes|other, another|annen;annet;andre|A1
annenhver|det||jeder zweite|every other|annenhver;annethvert|B1
annerledes|adj||anders|different||A1
å ansette|verb||einstellen (Personal)|to hire|å ansette;ansetter;ansatte;har ansatt|B2
anspent|adj||angespannt|tense|anspent;anspente|B2
ansvarlig|adj||verantwortlich, verantwortungsvoll|responsible|ansvarlig;ansvarlige|A2
antall|subst|n|Anzahl|number, amount|et antall;antallet|B2
antibiotika|subst|pl|Antibiotika|antibiotics|antibiotika|A2
april|subst||April|April||A2
arabisk|subst||Arabisch|Arabic||A1
arbeid|subst|n|Arbeit|work|et arbeid;arbeidet;arbeider;arbeidene|B2
arbeidsdag|subst|m|Arbeitstag|working day|en arbeidsdag;arbeidsdagen;arbeidsdager;arbeidsdagene|B2
arbeidshverdag|subst|m|Arbeitsalltag|everyday working life|en arbeidshverdag;arbeidshverdagen|B2
arbeidsklær|subst|pl|Arbeitskleidung|work clothes|arbeidsklær;arbeidsklærne|B2
arbeidskultur|subst|m|Arbeitskultur|work culture|en arbeidskultur;arbeidskulturen|C1
arbeidsliv|subst|n|Arbeitsleben, Arbeitswelt|working life|et arbeidsliv;arbeidslivet|B2
arbeidssøker|subst|m|Arbeitssuchende(r)|jobseeker|en arbeidssøker;arbeidssøkeren;arbeidssøkere;arbeidssøkerne|B1
arbeidsuke|subst|f|Arbeitswoche|working week|ei arbeidsuke / en arbeidsuke;arbeidsuka / arbeidsuken;arbeidsuker;arbeidsukene|B2
at|konj||dass|that||A1
august|subst||August|August||A2
automatisk|adj||automatisch|automatic|automatisk;automatiske|B1
avdelingsleder|subst|m|Abteilungsleiter(in)|head of department|en avdelingsleder;avdelingslederen;avdelingsledere;avdelingslederne|B1
avdelingsmøte|subst|n|Abteilungsbesprechung|department meeting|et avdelingsmøte;avdelingsmøtet;avdelingsmøter;avdelingsmøtene|B1
avfall|subst|n|Abfall|waste|et avfall;avfallet|B1
avfukter|subst|m|Luftentfeuchter|dehumidifier|en avfukter;avfukteren;avfuktere;avfukterne|C1
å avhenge|verb||abhängen (av = von)|to depend (av = on)|å avhenge;avhenger;avhang;har avhengt|B2
avsender|subst|m|Absender(in)|sender|en avsender;avsenderen;avsendere;avsenderne|C1
å avslutte|verb||beenden, abschließen|to end, to finish|å avslutte;avslutter;avsluttet;har avsluttet|B2
å avta|verb||nachlassen, abnehmen|to decrease, to ease|å avta;avtar;avtok;har avtatt|B1
å be|verb||bitten|to ask (for)|å be;ber;ba;har bedt;bes|B1
bak|prep||hinter|behind||A2
bakgrunn|subst|m|Hintergrund|background|en bakgrunn;bakgrunnen;bakgrunner;bakgrunnene|B2
bakgrunnskunnskap|subst|m|Vorwissen|background knowledge|en bakgrunnskunnskap;bakgrunnskunnskapen|C1
bakke|subst|m|Hügel; Boden|hill; ground|en bakke;bakken;bakker;bakkene|B1
bankkonto|subst|m|Bankkonto|bank account|en bankkonto;bankkontoen;bankkontoer;bankkontoene|A2
å barbere seg|verb||sich rasieren|to shave|å barbere seg;barberer;barberte;har barbert|A2
barndom|subst|m|Kindheit|childhood|en barndom;barndommen|B2
barnevogn|subst|f|Kinderwagen|pram|ei barnevogn / en barnevogn;barnevogna / barnevognen;barnevogner;barnevognene|A2
bastant|adj||kategorisch, entschieden|categorical, firm|bastant;bastante|B2
bedrift|subst|m|Betrieb, Firma|company|en bedrift;bedriften;bedrifter;bedriftene|B2
begge|det||beide|both||B1
å begrave|verb||begraben|to bury|å begrave;begraver;begravde;har begravet|C1
å begrunne|verb||begründen|to justify|å begrunne;begrunner;begrunnet;har begrunnet|B2
å begynne|verb||anfangen, beginnen|to begin|å begynne;begynner;begynte;har begynt|A1
begynnelse|subst|m|Anfang|beginning|en begynnelse;begynnelsen|C1
å beholde|verb||behalten|to keep|å beholde;beholder;beholdt;har beholdt|B2
beholder|subst|m|Behälter|container|en beholder;beholderen;beholdere;beholderne|B1
bekymret|adj||besorgt|worried|bekymret;bekymrede|B2
belysning|subst|m|Beleuchtung|lighting|en belysning;belysningen|B1
beløp|subst|n|Betrag|amount|et beløp;beløpet;beløp;beløpene|A2
berørt|adj||betroffen|affected|berørt;berørte|C1
å beslutte|verb||beschließen|to decide|å beslutte;beslutter;besluttet;har besluttet|C1
besteforeldre|subst|pl|Großeltern|grandparents|besteforeldre;besteforeldrene|A1
å bestemme|verb||bestimmen, entscheiden (bestemme seg = sich entscheiden)|to decide|å bestemme;bestemmer;bestemte;har bestemt|B1
bestevenninne|subst|f|beste Freundin|best friend (female)|ei bestevenninne;bestevenninna;bestevenninner;bestevenninnene|B1
besøk|subst|n|Besuch|visit|et besøk;besøket;besøk;besøkene|B1
å besøke|verb||besuchen|to visit|å besøke;besøker;besøkte;har besøkt|A1
betydning|subst|m|Bedeutung|meaning; importance|en betydning;betydningen;betydninger;betydningene|C1
å bety|verb||bedeuten|to mean|å bety;betyr;betydde;har betydd|A1
biblioteksfilial|subst|m|Zweigstelle der Bibliothek|branch library|en biblioteksfilial;biblioteksfilialen|C1
bilfri|adj||autofrei|car-free|bilfri;bilfritt;bilfrie|B2
biogass|subst|m|Biogas|biogas|en biogass;biogassen|B1
blandet|adj||gemischt|mixed|blandet;blandede|B2
blant|prep||unter (inmitten), zwischen (blant annet = unter anderem)|among (blant annet = among other things)||B2
blikk|subst|n|Blick|look, glance|et blikk;blikket;blikk;blikkene|C1
bobil|subst|m|Wohnmobil|camper van|en bobil;bobilen;bobiler;bobilene|B2
bokhylle|subst|f|Bücherregal|bookshelf|ei bokhylle;bokhylla;bokhyller;bokhyllene|A1
bokmål|subst|n|Bokmål (eine der zwei Schriftsprachen)|Bokmål (one of the two written standards)|et bokmål;bokmålet|B2
boligområde|subst|n|Wohngebiet|residential area|et boligområde;boligområdet;boligområder;boligområdene|C1
bonde|subst|m|Bauer, Bäuerin|farmer|en bonde;bonden;bønder;bøndene|C1
bønne|subst|f|Bohne|bean|ei bønne;bønna;bønner;bønnene|C1
bosatt|adj||wohnhaft|resident|bosatt;bosatte|B2
brev|subst|n|Brief|letter|et brev;brevet;brev;brevene|B1
å bruke|verb||benutzen, verwenden|to use|å bruke;bruker;brukte;har brukt|A2
bruk|subst|m|Gebrauch, Verwendung|use|en bruk;bruken|C1
bryllup|subst|n|Hochzeit|wedding|et bryllup;bryllupet;bryllup;bryllupene|B1
brunost|subst|m|Braunkäse|brown cheese|en brunost;brunosten|A2
bussavgang|subst|m|Busabfahrt|bus departure|en bussavgang;bussavgangen;bussavganger;bussavgangene|B2
busspassasjer|subst|m|Fahrgast im Bus|bus passenger|en busspassasjer;busspassasjeren;busspassasjerer;busspassasjerene|C1
butikkeier|subst|m|Ladenbesitzer(in)|shop owner|en butikkeier;butikkeieren;butikkeiere;butikkeierne|B2
butikkmedarbeider|subst|m|Verkäufer(in)|shop assistant|en butikkmedarbeider;butikkmedarbeideren;butikkmedarbeidere;butikkmedarbeiderne|B1
byfjell|subst|n|Hausberg (einer Stadt)|mountain next to a city|et byfjell;byfjellet;byfjell;byfjellene|A2
bygd|subst|f|Dorf, ländliche Gegend|village, rural area|ei bygd;bygda;bygder;bygdene|B2
å bygge|verb||bauen|to build|å bygge;bygger;bygde;har bygd;har bygget|B1
bygg|subst|n|Gebäude|building|et bygg;bygget;bygg;byggene|A2
byggebransje|subst|m|Baubranche|construction industry|en byggebransje;byggebransjen|B2
byggefirma|subst|n|Baufirma|construction company|et byggefirma;byggefirmaet;byggefirmaer;byggefirmaene|B2
bygrense|subst|m|Stadtgrenze|city boundary|en bygrense;bygrensen|B2
byråd|subst|n|Stadtregierung|city government|et byråd;byrådet|B2
å burde|verb||sollen (Rat: du bør = du solltest)|should, ought to|å burde;bør;burde;har burdet|B1
både|konj||sowohl (både … og = sowohl … als auch)|both (både … og = both … and)||B1
cirka|adv||ungefähr, circa|approximately||A2
dag|subst|m|Tag|day|en dag;dagen;dager;dagene|A0
daglig|adj||täglich (daglig leder = Geschäftsführer)|daily (daglig leder = managing director)|daglig;daglige|B1
dagpenger|subst|pl|Arbeitslosengeld|unemployment benefit|dagpenger;dagpengene|B1
dagslys|subst|n|Tageslicht|daylight|et dagslys;dagslyset|B1
dagtid|subst|m|Tageszeit (på dagtid = tagsüber)|daytime (på dagtid = during the day)|en dagtid|B2
å danne|verb||bilden|to form|å danne;danner;dannet;har dannet|B2
data|subst|pl|Daten|data|data;dataene|C1
debatt|subst|m|Debatte|debate|en debatt;debatten;debatter;debattene|B2
å debattere|verb||debattieren|to debate|å debattere;debatterer;debatterte;har debattert|C1
deg|pron||dich, dir (Objektform von du)|you (object form of du)||A0
å dekke|verb||decken, abdecken; übernehmen (Kosten)|to cover|å dekke;dekker;dekket;har dekket|B2
del|subst|m|Teil|part|en del;delen;deler;delene|B1
deltaker|subst|m|Teilnehmer(in)|participant|en deltaker;deltakeren;deltakere;deltakerne|C1
å delta|verb||teilnehmen|to take part|å delta;deltar;deltok;har deltatt|B2
dem|pron||sie, ihnen (Objektform von de)|them (object form of de)||A1
den|pron||er, sie, es (für en-/ei-Wörter)|it (for en/ei words)||A0
denne|det||diese(r) (bei en-/ei-Wörtern)|this (with en/ei words)|denne;dette;disse|A1
der|adv||dort, da|there||A1
dermed|adv||damit, somit|thus||B2
desember|subst||Dezember|December||A2
det|pron||es; das|it; that||A0
detalj|subst|m|Detail|detail|en detalj;detaljen;detaljer;detaljene|B2
dialektmangfold|subst|n|Vielfalt der Dialekte|dialect diversity|et dialektmangfold;dialektmangfoldet|C1
digital|adj||digital|digital|digital;digitalt;digitale|B1
din|det||dein, deine (din bil, di bok, ditt hus, dine barn)|your|din;di;ditt;dine|A1
diskusjon|subst|m|Diskussion|discussion|en diskusjon;diskusjonen;diskusjoner;diskusjonene|B2
å diskutere|verb||diskutieren|to discuss|å diskutere;diskuterer;diskuterte;har diskutert|B1
dit|adv||dorthin|there (direction)||B2
å doble|verb||verdoppeln|to double|å doble;dobler;doblet;har doblet|B2
drift|subst|m|Betrieb (laufender)|operation|en drift;driften|C1
driftsmelding|subst|m|Störungsmeldung|service notice|en driftsmelding;driftsmeldingen;driftsmeldinger;driftsmeldingene|C1
driftssjef|subst|m|Betriebsleiter(in)|operations manager|en driftssjef;driftssjefen|C1
å drive|verb||betreiben; antreiben|to run, to operate; to drive|å drive;driver;drev;har drevet|B1
å drømme|verb||träumen|to dream|å drømme;drømmer;drømte;har drømt|B2
å dukke opp|verb||auftauchen|to turn up|å dukke opp;dukker;dukket;har dukket|B2
å dø|verb||sterben|to die|å dø;dør;døde;har dødd|B1
dårlig|adj||schlecht|bad|dårlig;dårlige|A1
effekt|subst|m|Wirkung|effect|en effekt;effekten;effekter;effektene|C1
effektiv|adj||effizient|efficient|effektiv;effektivt;effektive|B2
å effektivisere|verb||effizienter machen|to streamline|å effektivisere;effektiviserer;effektiviserte;har effektivisert|C1
egen|det||eigen|own|egen;eget;egne|B1
egentlig|adv||eigentlich|actually||B2
ekko|subst|n|Echo|echo|et ekko;ekkoet|C1
eksamen|subst|m|Prüfung, Examen|exam|en eksamen;eksamenen;eksamener;eksamenene|C1
eksisterende|adj||bestehend|existing||C1
elbil|subst|m|Elektroauto|electric car|en elbil;elbilen;elbiler;elbilene|B2
eldre|adj||älter|older||A2
elev|subst|m|Schüler(in)|pupil|en elev;eleven;elever;elevene|B1
elgjakt|subst|f|Elchjagd|elk hunting|ei elgjakt;elgjakta|A2
elsykkel|subst|m|E-Bike|e-bike|en elsykkel;elsykkelen;elsykler;elsyklene|A2
én|num||ein, eine (betont: genau einer)|one (stressed)||A2
å endre|verb||ändern|to change|å endre;endrer;endret;har endret|C1
ene|det||eine(r) (den ene … den andre = der eine … der andere)|one (den ene … den andre = the one … the other)||B1
energiselskap|subst|n|Energieunternehmen|energy company|et energiselskap;energiselskapet;energiselskaper;energiselskapene|B1
å engasjere|verb||beauftragen, engagieren|to engage, to hire|å engasjere;engasjerer;engasjerte;har engasjert|C1
enhver|det||jeder (beliebige) (for enhver pris = um jeden Preis)|any, every (for enhver pris = at any price)||C1
enig|adj||einig, einverstanden|agreed|enig;enige|B2
enkel|adj||einfach|simple|enkel;enkelt;enkle|B2
enkelte|det||einzelne, manche|some, certain||B2
ennå|adv||noch (ikke ennå = noch nicht)|yet, still||A1
eplemost|subst|m|Apfelsaft|apple juice|en eplemost;eplemosten|B1
epletre|subst|n|Apfelbaum|apple tree|et epletre;epletreet;epletrær;epletrærne|B1
erfaren|adj||erfahren|experienced|erfaren;erfarent;erfarne|B1
å etablere|verb||einrichten, aufbauen|to establish|å etablere;etablerer;etablerte;har etablert|C1
etat|subst|m|Behörde|public agency|en etat;etaten;etater;etatene|C1
ett|num||ein, eins (bei et-Wörtern)|one (with et words)||A0
ettermiddag|subst|m|Nachmittag|afternoon|en ettermiddag;ettermiddagen;ettermiddager;ettermiddagene|A1
å evaluere|verb||auswerten|to evaluate|å evaluere;evaluerer;evaluerte;har evaluert|B2
evaluering|subst|m|Auswertung|evaluation|en evaluering;evalueringen|C1
faglig|adj||fachlich, schulisch|academic, professional|faglig;faglige|B1
fagmøte|subst|n|Fachbesprechung|professional meeting|et fagmøte;fagmøtet;fagmøter;fagmøtene|C1
faktisk|adv||tatsächlich|actually, in fact|faktisk;faktiske|C1
faktum|subst|n|Tatsache|fact|et faktum;faktumet;fakta;faktaene|C1
å falle|verb||fallen|to fall|å falle;faller;falt;har falt|B1
å finne|verb||finden (det finnes = es gibt)|to find (det finnes = there is)|å finne;finner;fant;har funnet;finnes;fantes|A2
farevarsel|subst|n|Unwetterwarnung|weather warning|et farevarsel;farevarselet;farevarsler;farevarslene|B1
fargekodet|adj||farbcodiert|colour-coded||B2
fargesyn|subst|n|Farbsehen|colour vision|et fargesyn;fargesynet|B2
farlig|adj||gefährlich|dangerous|farlig;farlige|B1
feil|subst|m|Fehler|mistake, fault|en feil;feilen;feil;feilene|A2
å feire|verb||feiern|to celebrate|å feire;feirer;feiret;har feiret|A2
å felle|verb||fällen|to cut down|å felle;feller;felte;har felt|B1
fellesferie|subst|m|gemeinsame Sommerferien|common summer holiday|en fellesferie;fellesferien|A2
fellesskap|subst|n|Gemeinschaft|community|et fellesskap;fellesskapet|B2
femtedel|subst|m|Fünftel|fifth|en femtedel;femtedelen;femtedeler;femtedelene|C1
femti|num||fünfzig|fifty||A1
i femtiårene|phrase||in den Fünfzigern (Alter)|in one's fifties||B2
fiberinstallasjon|subst|m|Glasfaserinstallation|fibre installation|en fiberinstallasjon;fiberinstallasjonen|B2
fiberkabel|subst|m|Glasfaserkabel|fibre cable|en fiberkabel;fiberkabelen;fiberkabler;fiberkablene|B2
fibernett|subst|n|Glasfasernetz|fibre network|et fibernett;fibernettet|B2
fiberskjøting|subst|m|Spleißen von Glasfasern|fibre splicing|en fiberskjøting;fiberskjøtingen|B2
fiktiv|adj||erfunden|fictitious|fiktiv;fiktivt;fiktive|B2
filial|subst|m|Filiale, Zweigstelle|branch|en filial;filialen;filialer;filialene|C1
fin|adj||schön, fein|nice, fine|fin;fint;fine|A0
firedagersuke|subst|f|Vier-Tage-Woche|four-day week|ei firedagersuke / en firedagersuke;firedagersuka / firedagersuken|B2
firma|subst|n|Firma|company|et firma;firmaet;firmaer;firmaene|B2
fisk|subst|m|Fisch|fish|en fisk;fisken;fisker;fiskene|A1
fjellbygd|subst|f|Bergdorf|mountain village|ei fjellbygd;fjellbygda;fjellbygder;fjellbygdene|B1
fjelltur|subst|m|Bergtour|mountain hike|en fjelltur;fjellturen;fjellturer;fjellturene|B1
fjerde|num||vierte(r)|fourth||B1
flaske|subst|f|Flasche|bottle|ei flaske;flaska;flasker;flaskene|B1
fleksibilitet|subst|m|Flexibilität|flexibility|en fleksibilitet;fleksibiliteten|B1
flere|det||mehrere; mehr|several; more||A2
flest|det||die meisten (de fleste = die meisten)|most (de fleste = most people)|flest;fleste|B1
flink|adj||tüchtig, gut (flink til = gut in)|good at, clever|flink;flinkt;flinke|A2
flott|adj||toll, prima|great|flott;flotte|B1
flyplass|subst|m|Flughafen|airport|en flyplass;flyplassen;flyplasser;flyplassene|A2
flytting|subst|m|Umzug|move (house)|en flytting;flyttingen;flyttinger;flyttingene|A2
folk|subst|n|Leute; Volk|people|et folk;folket|A2
folkeavstemning|subst|m|Volksabstimmung|referendum|en folkeavstemning;folkeavstemningen;folkeavstemninger;folkeavstemningene|A2
folkemøte|subst|n|Bürgerversammlung|public meeting|et folkemøte;folkemøtet;folkemøter;folkemøtene|C1
folketom|adj||menschenleer|deserted|folketom;folketomt;folketomme|B2
for|prep||für; (for … siden = vor … Zeit)|for; (for … siden = … ago)||A0
foran|prep||vor (räumlich)|in front of||A2
å forberede|verb||vorbereiten|to prepare|å forberede;forbereder;forberedte;har forberedt|B2
forbindelse|subst|m|Verbindung|connection|en forbindelse;forbindelsen;forbindelser;forbindelsene|C1
å fordele|verb||verteilen|to distribute|å fordele;fordeler;fordelte;har fordelt|B1
å foregå|verb||stattfinden, ablaufen|to take place|å foregå;foregår;foregikk;har foregått|C1
forfatter|subst|m|Autor(in)|author|en forfatter;forfatteren;forfattere;forfatterne|C1
forhold|subst|n|Verhältnis; Umstand|relationship; condition|et forhold;forholdet;forhold;forholdene|B2
å forhåndsstemme|verb||vorab wählen|to vote in advance|å forhåndsstemme;forhåndsstemmer;forhåndsstemte;har forhåndsstemt|B2
å forklare|verb||erklären|to explain|å forklare;forklarer;forklarte;har forklart|A2
forklaring|subst|m|Erklärung|explanation|en forklaring;forklaringen;forklaringer;forklaringene|B2
forkortelse|subst|m|Abkürzung|abbreviation|en forkortelse;forkortelsen;forkortelser;forkortelsene|C1
å forme|verb||formen|to shape|å forme;former;formet;har formet|C1
å formidle|verb||vermitteln|to convey|å formidle;formidler;formidlet;har formidlet|C1
formulering|subst|m|Formulierung|wording|en formulering;formuleringen;formuleringer;formuleringene|C1
fornøyd|adj||zufrieden|satisfied|fornøyd;fornøyde|B2
forresten|adv||übrigens|by the way||A2
forrige|det||vorige(r), letzte(r) (forrige uke = letzte Woche)|last, previous (forrige uke = last week)||B1
forsikringsordning|subst|m|Versicherung(sleistung)|insurance scheme|en forsikringsordning;forsikringsordningen;forsikringsordninger;forsikringsordningene|B2
forsiktig|adj||vorsichtig|careful|forsiktig;forsiktige|B1
forsinkelse|subst|m|Verspätung|delay|en forsinkelse;forsinkelsen;forsinkelser;forsinkelsene|A2
forsker|subst|m|Forscher(in)|researcher|en forsker;forskeren;forskere;forskerne|B2
forskjell|subst|m|Unterschied|difference|en forskjell;forskjellen;forskjeller;forskjellene|B2
forskjellig|adj||verschieden|different|forskjellig;forskjellige|C1
å forsyne|verb||versorgen|to supply|å forsyne;forsyner;forsynte;har forsynt|C1
å fortelle|verb||erzählen|to tell|å fortelle;forteller;fortalte;har fortalt;fortell|A2
fortløpende|adv||laufend|continuously||B2
fortsatt|adv||immer noch|still||A2
å fortsette|verb||weitermachen, fortsetzen|to continue|å fortsette;fortsetter;fortsatte;har fortsatt|B1
forvirret|adj||verwirrt|confused|forvirret;forvirrede|C1
fredagskake|subst|f|Kuchen am Freitag (im Büro)|Friday cake (at work)|ei fredagskake;fredagskaka|B1
fredagstaco|subst|m|Freitags-Taco|Friday taco|en fredagstaco;fredagstacoen|A2
frem|adv||vorwärts, hervor (se frem til = sich freuen auf)|forward (se frem til = look forward to)||B2
å fremstå|verb||erscheinen, wirken|to appear|å fremstå;fremstår;fremstod;har fremstått|C1
fri|adj||frei|free|fri;fritt;frie|B1
fridag|subst|m|freier Tag|day off|en fridag;fridagen;fridager;fridagene|A1
frivillig|adj||freiwillig|voluntary|frivillig;frivillige|B2
fru|subst||Frau (Anrede)|Mrs||B1
å frykte|verb||fürchten|to fear|å frykte;frykter;fryktet;har fryktet|B2
fuktskade|subst|m|Feuchtigkeitsschaden|damp damage|en fuktskade;fuktskaden;fuktskader;fuktskadene|C1
å følge|verb||folgen|to follow|å følge;følger;fulgte;har fulgt|B2
full|adj||voll|full|full;fullt;fulle|A2
å fungere|verb||funktionieren|to work, to function|å fungere;fungerer;fungerte;har fungert|B2
å fylle|verb||füllen; werden (Alter: fylle 30 = 30 werden)|to fill; to turn (age)|å fylle;fyller;fylte;har fylt|B1
færre|det||weniger|fewer||B2
født|adj||geboren|born||A2
følelse|subst|m|Gefühl|feeling|en følelse;følelsen;følelser;følelsene|C1
å føle|verb||fühlen (føle seg = sich fühlen)|to feel|å føle;føler;følte;har følt|A2
førtini|num||neunundvierzig|forty-nine||A1
å gi|verb||geben|to give|å gi;gir;ga;har gitt|A0
gal|adj||falsch; verrückt|wrong; crazy|gal;galt;gale|B2
gammeldags|adj||altmodisch|old-fashioned||C1
gang|subst|m|Mal; Flur|time (occasion); hallway|en gang;gangen;ganger;gangene|A2
ganske|adv||ziemlich|quite||A2
garasje|subst|m|Garage|garage|en garasje;garasjen;garasjer;garasjene|B2
generell|adj||allgemein|general|generell;generelt;generelle|B2
gjeldende|adj||geltend, gültig|current, applicable||C1
å gjelde|verb||gelten|to apply|å gjelde;gjelder;gjaldt;har gjeldt|A2
til gjengjeld|phrase||im Gegenzug|in return||B1
gjennom|prep||durch|through||B1
gjest|subst|m|Gast|guest|en gjest;gjesten;gjester;gjestene|A0
å glede seg|verb||sich freuen (glede seg til = sich freuen auf)|to look forward (glede seg til = look forward to)|å glede seg;gleder;gledet;har gledet|A2
godkjent|adj||genehmigt|approved|godkjent;godkjente|C1
grammatikk|subst|m|Grammatik|grammar|en grammatikk;grammatikken|C1
gratis|adj||kostenlos|free (of charge)||A2
å gratulere|verb||gratulieren|to congratulate|å gratulere;gratulerer;gratulerte;har gratulert|B1
gravearbeid|subst|n|Grabungsarbeiten|excavation work|et gravearbeid;gravearbeidet;gravearbeider;gravearbeidene|C1
grei|adj||in Ordnung, unkompliziert (det er greit = das ist okay)|fine, OK (det er greit = that's OK)|grei;greit;greie|A2
grense|subst|m|Grenze|border, limit|en grense;grensen;grenser;grensene|C1
grep|subst|n|Griff; Maßnahme|grip; measure|et grep;grepet;grep;grepene|C1
grillfest|subst|m|Grillfest|barbecue|en grillfest;grillfesten|B1
grundig|adj||gründlich|thorough|grundig;grundige;grundigere|B2
grunn|subst|m|Grund (på grunn av = wegen)|reason (på grunn av = because of)|en grunn;grunnen;grunner;grunnene|B2
grunnlov|subst|m|Verfassung|constitution|en grunnlov;grunnloven|A2
grunnpilar|subst|m|Grundpfeiler|cornerstone|en grunnpilar;grunnpilaren|B2
gruppe|subst|m|Gruppe|group|en gruppe;gruppen;grupper;gruppene|B2
grønn|adj||grün|green|grønn;grønt;grønne;grønnere|B1
guide|subst|m|Anleitung; Reiseführer(in)|guide|en guide;guiden|B2
gull|subst|n|Gold|gold|et gull;gullet|A2
gulv|subst|n|Fußboden|floor|et gulv;gulvet;gulv;gulvene|A1
halsbetennelse|subst|m|Halsentzündung|sore throat|en halsbetennelse;halsbetennelsen|A2
halvpart|subst|m|Hälfte|half|en halvpart;halvparten|B2
ham|pron||ihn, ihm (Objektform von han)|him (object form of han)||A0
å handle|verb||einkaufen; handeln (handle om = handeln von)|to shop; to act (handle om = be about)|å handle;handler;handlet;har handlet|A1
å havne|verb||landen, geraten|to end up|å havne;havner;havnet;har havnet|B2
heldig|adj||glücklich (Glück haben)|lucky|heldig;heldige|C1
hel|adj||ganz|whole|hel;helt;hele|A1
heller|adv||lieber; (ikke … heller = auch nicht)|rather; (ikke … heller = not … either)||B1
helse|subst|m|Gesundheit|health|en helse;helsen|B2
helsetjeneste|subst|m|Gesundheitsdienst|health service|en helsetjeneste;helsetjenesten;helsetjenester;helsetjenestene|B1
helsevesen|subst|n|Gesundheitswesen|health care system|et helsevesen;helsevesenet|B1
hendelse|subst|m|Vorfall, Ereignis|incident|en hendelse;hendelsen;hendelser;hendelsene|C1
hendelsesforløp|subst|n|Hergang|course of events|et hendelsesforløp;hendelsesforløpet|C1
i henhold til|phrase||gemäß|according to||C1
henne|pron||sie, ihr (Objektform von hun)|her (object form of hun)||A1
hennes|det||ihr, ihre (Besitz einer Frau)|her (possessive)||A2
her|adv||hier|here||A0
heretter|adv||von nun an|from now on||C1
hilsen|subst|m|Gruß|greeting, regards|en hilsen;hilsenen;hilsener;hilsenene|A0
himmel|subst|m|Himmel|sky|en himmel;himmelen;himler;himlene|B1
hjelp|subst|m|Hilfe|help|en hjelp;hjelpen|B1
hjemmefra|adv||von zu Hause (aus)|from home||B1
hjemmehjelp|subst|m|Haushaltshilfe|home help|en hjemmehjelp;hjemmehjelpen|C1
å holde|verb||halten|to hold, to keep|å holde;holder;holdt;har holdt|A2
holdning|subst|m|Haltung, Einstellung|attitude|en holdning;holdningen;holdninger;holdningene|C1
hos|prep||bei (jemandem)|at (someone's place)||A1
hotell|subst|n|Hotel|hotel|et hotell;hotellet;hoteller;hotellene|A0
hovedmål|subst|n|Hauptziel; Hauptschriftsprache (in der Schule)|main goal; main written form (at school)|et hovedmål;hovedmålet|C1
i hovedsak|phrase||hauptsächlich|mainly||B2
hovedsakelig|adv||hauptsächlich|mainly||B1
hudlege|subst|m|Hautarzt, Hautärztin|dermatologist|en hudlege;hudlegen|B1
humor|subst|m|Humor|humour|en humor;humoren|C1
husdyr|subst|n|Haustier|pet|et husdyr;husdyret;husdyr;husdyrene|A2
hver|det||jeder, jede (hvert bei et-Wörtern)|every, each|hver;hvert|A0
hverandre|pron||einander|each other||B1
hverdag|subst|m|Alltag; Werktag|everyday life; weekday|en hverdag;hverdagen;hverdager;hverdagene|A2
hvilken|det||welcher, welche, welches|which|hvilken;hvilket;hvilke|A1
å høre|verb||hören|to hear|å høre;hører;hørte;har hørt|A1
høy|adj||hoch; laut|high; loud|høy;høyt;høye;høyere;høyest;høyeste|A2
høyde|subst|m|Höhe|height|en høyde;høyden|B2
høyst|adv||höchstens|at most||B2
høyttaler|subst|m|Lautsprecher|loudspeaker|en høyttaler;høyttaleren;høyttalere;høyttalerne|A2
å håndtere|verb||handhaben, bewältigen|to handle|å håndtere;håndterer;håndterte;har håndtert|B2
håp|subst|n|Hoffnung|hope|et håp;håpet|B2
å håpe|verb||hoffen|to hope|å håpe;håper;håpet;har håpet|B1
idé|subst|m|Idee|idea|en idé;ideen;ideer;ideene|A2
identitet|subst|m|Identität|identity|en identitet;identiteten|C1
idiom|subst|n|Redewendung|idiom|et idiom;idiomet;idiomer;idiomene|C1
igjen|adv||wieder|again||A1
imot|prep||gegen; entgegen|against||B2
informasjon|subst|m|Information|information|en informasjon;informasjonen|B2
å informere|verb||informieren|to inform|å informere;informerer;informerte;har informert|B2
infrastruktur|subst|m|Infrastruktur|infrastructure|en infrastruktur;infrastrukturen|C1
ingenting|pron||nichts|nothing||B1
inkluderende|adj||inklusiv, offen|inclusive||B2
innenfor|prep||innerhalb|within||B2
inngang|subst|m|Eingang|entrance|en inngang;inngangen;innganger;inngangene|A2
å innlede|verb||einleiten|to introduce, to open|å innlede;innleder;innledet;har innledet|C1
å innrømme|verb||zugeben|to admit|å innrømme;innrømmer;innrømmet;har innrømmet|C1
innsats|subst|m|Einsatz|effort|en innsats;innsatsen|C1
inntekt|subst|m|Einkommen|income|en inntekt;inntekten;inntekter;inntektene|B1
inntil|prep||bis (zu)|until; up to||B2
innvandrerbakgrunn|subst|m|Migrationshintergrund|immigrant background|en innvandrerbakgrunn|B2
å innvende|verb||einwenden|to object|å innvende;innvender;innvendte;har innvendt|C1
å inspirere|verb||inspirieren|to inspire|å inspirere;inspirerer;inspirerte;har inspirert|C1
å installere|verb||installieren|to install|å installere;installerer;installerte;har installert|B2
interessant|adj||interessant|interesting|interessant;interessante|B1
internett|subst|n|Internet|internet|et internett;internettet|A2
internettforbindelse|subst|m|Internetverbindung|internet connection|en internettforbindelse;internettforbindelsen|B2
intervju|subst|n|Vorstellungsgespräch; Interview|interview|et intervju;intervjuet;intervjuer;intervjuene|B2
intervjuer|subst|m|Interviewer(in)|interviewer|en intervjuer;intervjueren;intervjuere;intervjuerne|B2
is|subst|m|Eis (ha is i magen = Ruhe bewahren)|ice; ice cream (ha is i magen = keep calm)|en is;isen|A2
janteloven|subst|m|das Gesetz von Jante|the Law of Jante|janteloven|A2
januar|subst||Januar|January||A2
jevn|adj||gleichmäßig|even, steady|jevn;jevnt;jevne|C1
i jobbsammenheng|phrase||im beruflichen Zusammenhang|in a work context||C1
julaften|subst|m|Heiligabend|Christmas Eve|en julaften;julaftenen|A2
julebord|subst|n|Weihnachtsfeier (mit Kollegen)|Christmas party (at work)|et julebord;julebordet|A2
juli|subst||Juli|July||A2
juni|subst||Juni|June||A2
kabelpåvisning|subst|m|Kabelortung|cable detection|en kabelpåvisning;kabelpåvisningen|C1
kafé|subst|m|Café|café|en kafé;kafeen;kafeer;kafeene|A2
kaffemaskin|subst|m|Kaffeemaschine|coffee machine|en kaffemaskin;kaffemaskinen|B1
å kalle|verb||nennen (kalles = heißen, genannt werden)|to call (kalles = be called)|å kalle;kaller;kalte|C1
kamp|subst|m|Kampf; Spiel (Sport)|fight; match|en kamp;kampen;kamper;kampene|B2
å kunne|verb||können|can, to be able to|å kunne;kan;kunne;har kunnet|A1
kantine|subst|f|Kantine|canteen|ei kantine;kantina;kantiner;kantinene|B1
kart|subst|n|Landkarte|map|et kart;kartet;kart;kartene|C1
kasse|subst|f|Kasse|till, checkout|ei kasse;kassa;kasser;kassene|A1
kasserer|subst|m|Kassierer(in)|cashier|en kasserer;kassereren;kasserere;kassererne|A1
å kaste|verb||werfen; wegwerfen|to throw; to throw away|å kaste;kaster;kastet;har kastet;kast|C1
katt|subst|m|Katze|cat|en katt;katten;katter;kattene|A1
kirke|subst|f|Kirche|church|ei kirke;kirka;kirker;kirkene|A2
kjeller|subst|m|Keller|basement|en kjeller;kjelleren;kjellere;kjellerne|C1
kjempegøy|adj||super lustig, toll|great fun||C1
å kjenne|verb||kennen|to know (a person, a place)|å kjenne;kjenner;kjente;har kjent|A0
kjennetegn|subst|n|Kennzeichen, Merkmal|characteristic|et kjennetegn;kjennetegnet;kjennetegn;kjennetegnene|C1
kjetting|subst|m|Kette (Schneekette)|(snow) chain|en kjetting;kjettingen;kjettinger;kjettingene|B1
kjøpesenter|subst|n|Einkaufszentrum|shopping centre|et kjøpesenter;kjøpesenteret;kjøpesentre;kjøpesentrene|B2
å klare|verb||schaffen|to manage|å klare;klarer;klarte;har klart|B1
klasse|subst|m|Klasse|class|en klasse;klassen;klasser;klassene|B1
klem|subst|m|Umarmung|hug|en klem;klemmen;klemmer;klemmene|A2
klær|subst|pl|Kleidung|clothes|klær;klærne|A2
knapt|adv||kaum|hardly||B2
kobber|subst|n|Kupfer|copper|et kobber;kobberet|B2
kobling|subst|m|Verbindung, Kopplung|connection, link|en kobling;koblingen;koblinger;koblingene|B2
kode|subst|m|Code|code|en kode;koden;koder;kodene|A2
kollektivtilbud|subst|n|Angebot an Bus und Bahn|public transport services|et kollektivtilbud;kollektivtilbudet|B2
kommunikasjon|subst|m|Kommunikation|communication|en kommunikasjon;kommunikasjonen|C1
å kommunisere|verb||kommunizieren|to communicate|å kommunisere;kommuniserer;kommuniserte;har kommunisert|B2
å kompensere|verb||ausgleichen|to compensate|å kompensere;kompenserer;kompenserte;har kompensert|B2
komplett|adj||vollständig|complete|komplett;komplette|B1
konduktør|subst|m|Schaffner(in)|conductor|en konduktør;konduktøren;konduktører;konduktørene|A2
konflikt|subst|m|Konflikt|conflict|en konflikt;konflikten;konflikter;konfliktene|B2
kongerike|subst|n|Königreich|kingdom|et kongerike;kongeriket|A2
konklusjon|subst|m|Schlussfolgerung|conclusion|en konklusjon;konklusjonen;konklusjoner;konklusjonene|B2
konsert|subst|m|Konzert|concert|en konsert;konserten;konserter;konsertene|A2
konsulentfirma|subst|n|Beratungsfirma|consulting firm|et konsulentfirma;konsulentfirmaet|B2
konsultasjon|subst|m|Sprechstunde, Beratung|consultation|en konsultasjon;konsultasjonen|B1
kontakt|subst|m|Kontakt|contact|en kontakt;kontakten|B1
kopp|subst|m|Tasse|cup|en kopp;koppen;kopper;koppene|A2
koselig|adj||gemütlich|cosy|koselig;koselige|A2
kostnadsberegning|subst|m|Kostenberechnung|cost estimate|en kostnadsberegning;kostnadsberegningen|C1
kr|phrase||Kronen (Abkürzung von kroner)|kroner (abbreviation)||A2
å kreve|verb||fordern, verlangen|to require, to demand|å kreve;krever;krevde;har krevd|B1
krevende|adj||anspruchsvoll|demanding||B2
kritikkverdig|adj||kritikwürdig|reprehensible|kritikkverdig;kritikkverdige|B2
kritisk|adj||kritisch|critical|kritisk;kritiske|C1
kuling|subst|m|starker Wind|gale|en kuling;kulingen|B1
kultur|subst|m|Kultur|culture|en kultur;kulturen;kulturer;kulturene|B2
kunde|subst|m|Kunde, Kundin|customer|en kunde;kunden;kunder;kundene|A1
kundesenter|subst|n|Kundenzentrum|customer centre|et kundesenter;kundesenteret|C1
kundeservice|subst|m|Kundenservice|customer service|en kundeservice;kundeservicen|B1
kunnskap|subst|m|Wissen|knowledge|en kunnskap;kunnskapen;kunnskaper;kunnskapene|B2
kurs|subst|n|Kurs|course|et kurs;kurset;kurs;kursene|B1
kurv|subst|m|Korb|basket|en kurv;kurven;kurver;kurvene|B1
kvalifisert|adj||qualifiziert|qualified|kvalifisert;kvalifiserte|B1
kvensk|subst||Kvenisch (Minderheitensprache)|Kven (minority language)||C1
kvinne|subst|f|Frau|woman|ei kvinne / en kvinne;kvinna / kvinnen;kvinner;kvinnene|B2
kyst|subst|m|Küste|coast|en kyst;kysten;kyster;kystene|C1
kø|subst|m|Warteschlange|queue|en kø;køen;køer;køene|A2
å la|verb||lassen|to let|å la;lar;lot;har latt|B1
lader|subst|m|Ladegerät|charger|en lader;laderen;ladere;laderne|B2
ladestasjon|subst|m|Ladestation|charging station|en ladestasjon;ladestasjonen;ladestasjoner;ladestasjonene|B2
lag|subst|n|Mannschaft, Team|team|et lag;laget;lag;lagene|B2
lang|adj||lang|long|lang;langt;lange;lengre;lengst|A1
lenger|adv||länger (ikke lenger = nicht mehr)|longer (ikke lenger = no longer)||B2
langrenn|subst|n|Skilanglauf|cross-country skiing|et langrenn;langrennet|A2
langs|prep||entlang|along||B2
lastebil|subst|m|Lastwagen|lorry|en lastebil;lastebilen;lastebiler;lastebilene|B1
å laste|verb||laden (laste opp = hochladen)|to load (laste opp = upload)|å laste;laster;lastet;har lastet|B1
lav|adj||niedrig|low|lav;lavt;lave;lavere;lavest|B1
ledelse|subst|m|Leitung, Führung|management|en ledelse;ledelsen|C1
å lede|verb||leiten|to lead|å lede;leder;ledet;har ledet|B2
legebesøk|subst|n|Arztbesuch|visit to the doctor|et legebesøk;legebesøket|B1
å legge|verb||legen (legge seg = ins Bett gehen)|to put, to lay (legge seg = go to bed)|å legge;legger;la;har lagt;legg|A1
lei|adj||(lei av = etwas satt haben; lei seg = traurig)|(lei av = tired of; lei seg = sad)||B1
leietaker|subst|m|Mieter(in)|tenant|en leietaker;leietakeren;leietakere;leietakerne|A2
å leke|verb||spielen (Kinder)|to play (children)|å leke;leker;lekte;har lekt|A1
lesesal|subst|m|Lesesaal|reading room|en lesesal;lesesalen|C1
å lete|verb||suchen (lete etter = suchen nach)|to look for|å lete;leter;lette;har lett|A2
å ligge|verb||liegen|to lie (be located)|å ligge;ligger;lå;har ligget|A1
å ligne|verb||ähneln|to resemble|å ligne;ligner;lignet;har lignet|B1
lik|adj||gleich, ähnlich|alike|lik;likt;like|B2
å like|verb||mögen|to like|å like;liker;likte;har likt|A0
litteratur|subst|m|Literatur|literature|en litteratur;litteraturen|A2
livstruende|adj||lebensbedrohlich|life-threatening||B1
å le|verb||lachen|to laugh|å le;ler;lo;har ledd|C1
loddsalg|subst|n|Losverkauf|raffle|et loddsalg;loddsalget|B2
lokalbefolkning|subst|m|einheimische Bevölkerung|local population|en lokalbefolkning;lokalbefolkningen|B2
lokal|adj||lokal, örtlich|local|lokal;lokalt;lokale|B2
lokalisert|adj||gelegen; geortet|located||C1
lokalpolitiker|subst|m|Lokalpolitiker(in)|local politician|en lokalpolitiker;lokalpolitikeren;lokalpolitikere;lokalpolitikerne|B1
lokalradio|subst|m|Lokalradio|local radio|en lokalradio;lokalradioen|C1
lukket|adj||geschlossen|closed|lukket;lukkede|A2
å lukte|verb||riechen|to smell|å lukte;lukter;luktet;har luktet|A2
lunge|subst|m|Lunge|lung|en lunge;lungen;lunger;lungene|A2
lyktestolpe|subst|m|Laternenpfahl|lamp post|en lyktestolpe;lyktestolpen;lyktestolper;lyktestolpene|B1
lysløype|subst|f|beleuchtete Loipe|floodlit ski track|ei lysløype;lysløypa|B1
å lytte|verb||zuhören|to listen|å lytte;lytter;lyttet;har lyttet;lyttende|A2
lærebok|subst|f|Lehrbuch|textbook|ei lærebok;læreboka;lærebøker;lærebøkene|C1
læringspunkt|subst|n|Lernpunkt, Erkenntnis|lesson learned|et læringspunkt;læringspunktet|C1
lærling|subst|m|Auszubildende(r)|apprentice|en lærling;lærlingen;lærlinger;lærlingene|B2
å løfte|verb||heben|to lift|å løfte;løfter;løftet;har løftet|A2
lønnsstatistikk|subst|m|Lohnstatistik|wage statistics|en lønnsstatistikk;lønnsstatistikken|B2
å løpe|verb||laufen, rennen|to run|å løpe;løper;løp;har løpt|A2
i løpet av|phrase||im Laufe von, innerhalb|during, within||B1
løv|subst|n|Laub|leaves|et løv;løvet|B2
lånekort|subst|n|Bibliotheksausweis|library card|et lånekort;lånekortet|A2
mai|subst||Mai|May||A2
maling|subst|m|Farbe (zum Streichen)|paint|en maling;malingen|A2
man|pron||man|one, you (in general)||B1
å mangle|verb||fehlen|to lack, to be missing|å mangle;mangler;manglet;har manglet|B2
mars|subst||März|March||A2
matavfall|subst|n|Essensreste, Biomüll|food waste|et matavfall;matavfallet|B1
medarbeider|subst|m|Mitarbeiter(in)|colleague, employee|en medarbeider;medarbeideren;medarbeidere;medarbeiderne|B1
medier|subst|pl|Medien|media|medier;mediene|B2
medlem|subst|n|Mitglied|member|et medlem;medlemmet;medlemmer;medlemmene|B1
meg|pron||mich, mir (Objektform von jeg)|me (object form of jeg)||A0
å melde|verb||melden|to report|å melde;melder;meldte;har meldt;meld|A2
meldekort|subst|n|Meldekarte (beim Arbeitsamt)|employment status card|et meldekort;meldekortet|B1
melding|subst|m|Nachricht, Meldung|message|en melding;meldingen;meldinger;meldingene|A2
mellom|prep||zwischen|between||B1
menneske|subst|n|Mensch|human being|et menneske;mennesket;mennesker;menneskene|B1
mer|adv||mehr|more||A2
å merke|verb||merken|to notice|å merke;merker;merket;har merket|B1
mest|adv||am meisten|most||B1
meteorolog|subst|m|Meteorologe, Meteorologin|meteorologist|en meteorolog;meteorologen;meteorologer;meteorologene|B1
meter|subst|m|Meter|metre|en meter;meteren;meter;meterne|C1
midlertidig|adj||vorübergehend|temporary|midlertidig;midlertidige|B2
midt|adv||mitten|in the middle||B1
mild|adj||mild|mild|mild;mildt;milde;mildere|B1
miljø|subst|n|Umwelt; Umfeld|environment|et miljø;miljøet|B2
milliard|subst|m|Milliarde|billion|en milliard;milliarden;milliarder;milliardene|B1
mindretallsregjering|subst|m|Minderheitsregierung|minority government|en mindretallsregjering|B2
minne|subst|n|Erinnerung|memory|et minne;minnet;minner;minnene|B1
å minne|verb||erinnern (minne om = erinnern an)|to remind|å minne;minner;minnet;har minnet|C1
minoritetsspråk|subst|n|Minderheitensprache|minority language|et minoritetsspråk|C1
minstelønn|subst|m|Mindestlohn|minimum wage|en minstelønn;minstelønnen|B2
minus|subst||minus|minus||A1
misforståelse|subst|m|Missverständnis|misunderstanding|en misforståelse;misforståelsen;misforståelser;misforståelsene|B2
å miste|verb||verlieren|to lose|å miste;mister;mistet;har mistet|B1
mobil|subst|m|Handy|mobile phone|en mobil;mobilen;mobiler;mobilene|A2
mobilnett|subst|n|Mobilfunknetz|mobile network|et mobilnett;mobilnettet|C1
mobiltelefon|subst|m|Mobiltelefon|mobile phone|en mobiltelefon;mobiltelefonen|B2
modell|subst|m|Modell|model|en modell;modellen;modeller;modellene|B2
moderne|adj||modern|modern||A2
morder|subst|m|Mörder(in)|murderer|en morder;morderen;mordere;morderne|A2
morgendag|subst|m|der morgige Tag|tomorrow (the next day)|morgendagen|B1
i morges|phrase||heute Morgen (vorbei)|this morning (in the past)||B1
mormor|subst|f|Oma (Mutter der Mutter)|grandmother (mother's mother)|ei mormor;mormora|A2
mot|prep||gegen; in Richtung|against; towards||B1
motpart|subst|m|Gegenseite|opposing side|en motpart;motparten|C1
motsetning|subst|m|Gegensatz|contrast|en motsetning;motsetningen;motsetninger;motsetningene|C1
motstandsbevegelse|subst|m|Widerstandsbewegung|resistance movement|en motstandsbevegelse;motstandsbevegelsen|A2
mottaker|subst|m|Empfänger(in)|recipient|en mottaker;mottakeren;mottakere;mottakerne|C1
mulig|adj||möglich|possible|mulig;mulige|B1
mulighet|subst|m|Möglichkeit|possibility|en mulighet;muligheten;muligheter;mulighetene|B1
muntlig|adj||mündlich|oral|muntlig;muntlige|C1
musikk|subst|m|Musik|music|en musikk;musikken|B2
mvh|phrase||Mit freundlichen Grüßen (Abkürzung)|Kind regards (abbreviation)||C1
mye|adv||viel|much, a lot||A1
mørk|adj||dunkel|dark|mørk;mørkt;mørke|A1
mørke|subst|n|Dunkelheit|darkness|et mørke;mørket|B1
mørketid|subst|m|Dunkelzeit (Polarnacht)|polar night|en mørketid;mørketiden|A2
å måtte|verb||müssen|must, to have to|å måtte;må;måtte;har måttet|A1
mål|subst|n|Ziel; Schriftsprache (nynorsk/bokmål)|goal; written standard|et mål;målet;mål;målene|B2
måleutstyr|subst|n|Messgeräte|measuring equipment|et måleutstyr|C1
måling|subst|m|Messung|measurement|en måling;målingen;målinger;målingene|C1
månedskort|subst|n|Monatskarte|monthly pass|et månedskort;månedskortet|A2
måte|subst|m|Art, Weise|way|en måte;måten;måter;måtene|B1
nabobygd|subst|f|Nachbardorf|neighbouring village|ei nabobygd;nabobygda;nabobygder;nabobygdene|C1
nabokommune|subst|m|Nachbargemeinde|neighbouring municipality|en nabokommune;nabokommunen|C1
nabolag|subst|n|Nachbarschaft|neighbourhood|et nabolag;nabolaget|B1
natur|subst|m|Natur|nature|en natur;naturen|B2
ned|adv||hinunter, nach unten|down||B1
neppe|adv||kaum|hardly||C1
nesten|adv||fast|almost||A1
nett|subst|n|Netz; Internet|net; internet|et nett;nettet|C1
nettopp|adv||gerade (eben); genau|just; exactly||C1
nettselskap|subst|n|Netzbetreiber|grid company|et nettselskap;nettselskapet|B1
nettside|subst|m|Webseite|website|en nettside;nettsiden;nettsider;nettsidene|B1
nivå|subst|n|Niveau|level|et nivå;nivået;nivåer;nivåene|B2
node|subst|m|Knoten (im Netz)|node|en node;noden;noder;nodene|C1
noe|pron||etwas|something||A1
nordlys|subst|n|Nordlicht|northern lights|et nordlys;nordlyset|A2
nordmann|subst|m|Norweger(in)|Norwegian (person)|en nordmann;nordmannen;nordmenn;nordmennene|B1
nordover|adv||nach Norden|northwards||C1
normal|adj||normal|normal|normal;normalt;normale|B1
norskkunnskaper|subst|pl|Norwegischkenntnisse|knowledge of Norwegian|norskkunnskaper|B2
norskkurs|subst|n|Norwegischkurs|Norwegian course|et norskkurs;norskkurset|A1
november|subst||November|November||B1
nummer|subst|n|Nummer|number|et nummer;nummeret;numre;numrene|A0
nylig|adv||kürzlich|recently||B1
nyttig|adj||nützlich|useful|nyttig;nyttige|C1
nyvalg|subst|n|Neuwahl|new election|et nyvalg|B2
nær|adj||nah|near||C1
nærhet|subst|m|Nähe (i nærheten = in der Nähe)|proximity (i nærheten = nearby)|en nærhet;nærheten|B2
næringsliv|subst|n|Wirtschaft (die Unternehmen)|business sector|et næringsliv;næringslivet|C1
nærmeste|adj||nächste(r)|nearest||A2
nødvendig|adj||notwendig|necessary|nødvendig;nødvendige|B1
nødvendigvis|adv||unbedingt|necessarily||C1
å nøle|verb||zögern|to hesitate|å nøle;nøler;nølte;har nølt|C1
nøye|adv||genau, sorgfältig|carefully||B2
nøytral|adj||neutral|neutral|nøytral;nøytralt;nøytrale|C1
nøytralitet|subst|m|Neutralität|neutrality|en nøytralitet|C1
nå|adv||jetzt|now||A0
offentlig|adj||öffentlich|public|offentlig;offentlige|B2
offisiell|adj||offiziell|official|offisiell;offisielt;offisielle|C1
ofte|adv||oft|often||A2
oktober|subst||Oktober|October||B1
oljefond|subst|n|Ölfonds (Staatsfonds)|oil fund|oljefondet|A2
å omfatte|verb||umfassen|to include|å omfatte;omfatter;omfattet;har omfattet|C1
omlegging|subst|m|Umstellung|restructuring|en omlegging;omleggingen|C1
omsorg|subst|m|Fürsorge|care|en omsorg;omsorgen|B2
omtrent|adv||ungefähr|about||A2
å oppdatere|verb||aktualisieren|to update|å oppdatere;oppdaterer;oppdaterte;har oppdatert|B1
oppdrag|subst|n|Auftrag|assignment|et oppdrag;oppdraget;oppdrag;oppdragene|B2
å oppgi|verb||angeben|to state|å oppgi;oppgir;oppga;har oppgitt|B1
opplæringsprogram|subst|n|Schulungsprogramm|training programme|et opplæringsprogram|B2
opplært|adj||geschult|trained||B2
å oppløse|verb||auflösen|to dissolve|å oppløse;oppløser;oppløste;har oppløst|B2
oppmerksom|adj||aufmerksam|attentive|oppmerksom;oppmerksomt;oppmerksomme|B1
å opprettholde|verb||aufrechterhalten|to maintain|å opprettholde;opprettholder;opprettholdt;har opprettholdt|C1
å oppstå|verb||entstehen|to arise|å oppstå;oppstår;oppstod;oppsto;har oppstått|C1
opptil|prep||bis zu|up to||B1
å ordne|verb||ordnen, erledigen|to arrange, to sort out|å ordne;ordner;ordnet;har ordnet|B2
ordre|subst|m|Befehl|order|en ordre;ordren|C1
ordvalg|subst|n|Wortwahl|choice of words|et ordvalg|C1
organisering|subst|m|Organisation|organisation|en organisering;organiseringen|C1
organisert|adj||organisiert|organised||B2
oss|pron||uns (Objektform von vi)|us (object form of vi)||A1
overalt|adv||überall|everywhere||C1
overbevist|adj||überzeugt|convinced||C1
overfor|prep||gegenüber|towards||B2
overrasket|adj||überrascht|surprised||B1
å oversette|verb||übersetzen|to translate|å oversette;oversetter;oversatte;har oversatt|C1
overvåkingssystem|subst|n|Überwachungssystem|monitoring system|et overvåkingssystem;overvåkingssystemet|C1
papir|subst|n|Papier|paper|et papir;papiret|B1
pappa|subst|m|Papa|dad|en pappa;pappaen|B1
par|subst|n|Paar|pair, couple|et par;paret|B2
park|subst|m|Park|park|en park;parken;parker;parkene|B1
å parkere|verb||parken|to park|å parkere;parkerer;parkerte;har parkert|B2
parkering|subst|m|Parken; Parkplatz|parking|en parkering;parkeringen|A2
parkeringsplass|subst|m|Parkplatz|car park|en parkeringsplass;parkeringsplassen;parkeringsplasser;parkeringsplassene|B2
partikkel|subst|m|Teilchen|particle|en partikkel;partikkelen;partikler;partiklene|C1
pass|subst|n|Reisepass|passport|et pass;passet|A2
passasjer|subst|m|Fahrgast|passenger|en passasjer;passasjeren;passasjerer;passasjerene|A2
passiv|subst|m|Passiv|passive voice|en passiv|C1
å peke|verb||zeigen (peke på = zeigen auf)|to point|å peke;peker;pekte;har pekt|B2
pen|adj||hübsch, schön|pretty|pen;pent;pene|A2
pensjon|subst|m|Rente|pension|en pensjon;pensjonen|B2
per|prep||pro|per||A0
periode|subst|m|Zeitraum|period|en periode;perioden;perioder;periodene|B2
person|subst|m|Person|person|en person;personen;personer;personene|B1
personlig|adj||persönlich|personal|personlig;personlige|B2
pizza|subst|m|Pizza|pizza|en pizza;pizzaen|A2
å planlegge|verb||planen|to plan|å planlegge;planlegger;planla;har planlagt|B2
å plante|verb||pflanzen|to plant|å plante;planter;plantet;har plantet|B1
plass|subst|m|Platz|place, room|en plass;plassen;plasser;plassene|A2
plast|subst|m|Plastik|plastic|en plast;plasten|B1
plen|subst|m|Rasen|lawn|en plen;plenen;plener;plenene|B1
plikt|subst|m|Pflicht|duty|en plikt;plikten;plikter;pliktene|B2
å plukke|verb||pflücken|to pick|å plukke;plukker;plukket;har plukket|B1
plutselig|adv||plötzlich|suddenly||B1
podium|subst|n|Podium|stage|et podium;podiet|C1
politiker|subst|m|Politiker(in)|politician|en politiker;politikeren;politikere;politikerne|B1
polsk|subst||Polnisch|Polish||A1
positiv|adj||positiv|positive|positiv;positivt;positive|B2
post|subst|m|Post|mail|en post;posten|A2
postkasse|subst|f|Briefkasten|letterbox|ei postkasse;postkassa / postkassen;postkasser;postkassene|B1
praksis|subst|m|Praxis|practice|en praksis;praksisen|C1
praktisk|adj||praktisch|practical|praktisk;praktiske|B2
å prate|verb||plaudern|to chat|å prate;prater;pratet;har pratet|C1
prinsipp|subst|n|Prinzip|principle|et prinsipp;prinsippet;prinsipper;prinsippene|B2
pristilbud|subst|n|Preisangebot|quote|et pristilbud|B2
privatbil|subst|m|Privatauto|private car|en privatbil;privatbilen;privatbiler;privatbilene|B2
problem|subst|n|Problem|problem|et problem;problemet;problemer;problemene|A2
program|subst|n|Programm|programme|et program;programmet;programmer;programmene|C1
prosedyre|subst|m|Verfahren|procedure|en prosedyre;prosedyren|C1
prosjekt|subst|n|Projekt|project|et prosjekt;prosjektet;prosjekter;prosjektene|B1
å publisere|verb||veröffentlichen|to publish|å publisere;publiserer;publiserte;har publisert|C1
punkt|subst|n|Punkt|point|et punkt;punktet;punkter;punktene|C1
å pusse opp|verb||renovieren|to renovate|å pusse opp;pusser;pusset;har pusset|A2
å pynte|verb||schmücken|to decorate|å pynte;pynter;pyntet;har pyntet|C1
påske|subst|m|Ostern|Easter|en påske;påsken|A2
påskekrim|subst|m|Oster-Krimi|Easter crime story|en påskekrim|A2
påtatt|adj||gekünstelt|affected, put-on||C1
radio|subst|m|Radio|radio|en radio;radioen|A2
å rake|verb||rechen|to rake|å rake;raker;raket;har raket|B2
rapport|subst|m|Bericht|report|en rapport;rapporten;rapporter;rapportene|B1
rar|adj||seltsam|strange|rar;rart;rare|C1
rask|adj||schnell|fast|rask;raskt;raske|A2
redningsmannskap|subst|n|Rettungskräfte|rescue team|et redningsmannskap;redningsmannskaper|B1
å redusere|verb||verringern|to reduce|å redusere;reduserer;reduserte;har redusert|B1
referansekunde|subst|m|Referenzkunde, Referenzkundin|reference customer|en referansekunde;referansekunder;referansekundene|B2
regel|subst|m|Regel|rule|en regel;regelen;regler;reglene|B1
regelmessig|adj||regelmäßig|regular||C1
regional|adj||regional|regional|regional;regionalt;regionale|B2
region|subst|m|Region|region|en region;regionen;regioner;regionene|B2
å registrere|verb||registrieren, anmelden|to register|å registrere;registrerer;registrerte;har registrert|B1
regnbyge|subst|m|Regenschauer|rain shower|en regnbyge;regnbyger|B1
regnskapsbyrå|subst|n|Buchhaltungsbüro|accounting firm|et regnskapsbyrå|B2
regntøy|subst|n|Regenkleidung|rain gear|et regntøy;regntøyet|A2
reiseliv|subst|n|Tourismus|tourism|et reiseliv;reiselivet|B2
reisende|subst|m|Reisende(r)|traveller|en reisende;reisende|A2
relativt|adv||relativ|relatively||B2
renhold|subst|n|Reinigung|cleaning|et renhold|B2
reparasjon|subst|m|Reparatur|repair|en reparasjon;reparasjonen|C1
å reparere|verb||reparieren|to repair|å reparere;reparerer;reparerte;har reparert|B1
å representere|verb||vertreten|to represent|å representere;representerer;representerte;har representert|B2
resepsjon|subst|m|Rezeption|reception|en resepsjon;resepsjonen|A0
å reservere|verb||reservieren|to book, to reserve|å reservere;reserverer;reserverte;har reservert|B1
reserveløsning|subst|m|Ausweichlösung|backup solution|en reserveløsning|C1
responstid|subst|m|Reaktionszeit|response time|en responstid;responstiden|C1
restaurant|subst|m|Restaurant|restaurant|en restaurant;restauranten;restauranter;restaurantene|B1
restavfall|subst|n|Restmüll|residual waste|et restavfall;restavfallet|B1
rest|subst|m|Rest|rest|en rest;resten|A2
resultat|subst|n|Ergebnis|result|et resultat;resultatet;resultater;resultatene|B2
retning|subst|m|Richtung|direction|en retning;retningen;retninger;retningene|C1
å rette|verb||richten, korrigieren|to direct, to correct|å rette;retter;rettet;har rettet|B2
rettighet|subst|m|Recht (Anspruch)|right|en rettighet;rettigheten;rettigheter;rettighetene|B2
riksvei|subst|m|Fernstraße|national road|en riksvei;riksveien|B1
riktig|adj||richtig|correct|riktig;riktige|B1
å ringe|verb||anrufen; klingeln|to call, to ring|å ringe;ringer;ringte;har ringt;ring|A0
ringnett|subst|n|Ringnetz|ring network|et ringnett|C1
å risikere|verb||riskieren|to risk|å risikere;risikerer;risikerte;har risikert|B2
ro|subst|m|Ruhe|calm|en ro;roen|B1
rolig|adj||ruhig|calm|rolig;rolige|A2
romani|subst||Romani (Minderheitensprache)|Romani (minority language)||C1
å rulle|verb||rollen|to roll|å rulle;ruller;rullet;har rullet|C1
russ|subst|m|Abschlussschüler (bei der Abschlussfeier)|school leavers (celebrating)|en russ;russen|A2
rutine|subst|m|Routine, Ablauf|routine|en rutine;rutinen;rutiner;rutinene|C1
rømme|subst|m|saure Sahne|sour cream|en rømme;rømmen|A1
røyking|subst|m|Rauchen|smoking|en røyking;røykingen|A2
råd|subst|n|Rat (ha dårlig råd = knapp bei Kasse sein)|advice (ha dårlig råd = be short of money)|et råd;rådet;råd;rådene|B1
rådgiver|subst|m|Berater(in)|adviser|en rådgiver;rådgiveren;rådgivere;rådgiverne|A2
rådhus|subst|n|Rathaus|city hall|et rådhus;rådhuset|B1
å si|verb||sagen|to say|å si;sier;sa;har sagt|A1
å samle|verb||sammeln|to collect|å samle;samler;samlet;har samlet|C1
same|subst|m|Same, Samin|Sámi (person)|en same;samen;samer;samene|A2
samferdselsminister|subst|m|Verkehrsminister(in)|transport minister|en samferdselsminister;samferdselsministeren|B1
samisk|subst||Samisch|Sámi (language)||C1
samme|det||gleiche, derselbe|same||A2
samt|konj||sowie|as well as||B2
samvariasjon|subst|m|Korrelation|correlation|en samvariasjon|C1
sankthansaften|subst|m|Mittsommerabend|Midsummer Eve|en sankthansaften|A2
sannhet|subst|m|Wahrheit|truth|en sannhet;sannheten|C1
å satse|verb||setzen auf, investieren|to invest (in), to go for|å satse;satser;satset;har satset|B2
å sette|verb||setzen, stellen (sette seg = sich setzen)|to put (sette seg = sit down)|å sette;setter;satte;har satt|A2
å se|verb||sehen|to see|å se;ser;så;har sett|A1
å seile|verb||segeln|to sail|å seile;seiler;seilte;har seilt|A2
sektor|subst|m|Sektor|sector|en sektor;sektoren;sektorer;sektorene|B2
selger|subst|m|Verkäufer(in)|salesperson|en selger;selgeren;selgere;selgerne|B2
selv|pron||selbst|self; even||A2
selve|det||selbst (der/die/das … selbst)|the very||C1
å sende|verb||schicken|to send|å sende;sender;sendte;har sendt;send|A2
sent|adv||spät|late||B1
server|subst|m|Server|server|en server;serveren;servere;serverne|B2
service|subst|m|Service|service|en service;servicen|B2
serviceinnstilt|adj||serviceorientiert|service-minded||B1
servicetekniker|subst|m|Servicetechniker(in)|service technician|en servicetekniker;serviceteknikeren|B2
servicetorg|subst|n|Bürgerbüro|citizen service centre|et servicetorg;servicetorget|B1
servitør|subst|m|Kellner(in)|waiter|en servitør;servitøren;servitører;servitørene|A1
å ses|verb||sich sehen (vi ses = bis bald)|to see each other (vi ses = see you)|å ses;ses;sås;har sest|A0
setning|subst|m|Satz|sentence|en setning;setningen;setninger;setningene|C1
side|subst|m|Seite|side; page|en side;siden;sider;sidene|B1
sidemålsundervisning|subst|m|Unterricht in der zweiten Schriftsprache|teaching of the second written standard|en sidemålsundervisning;sidemålsundervisningen|C1
signal|subst|n|Signal|signal|et signal;signalet;signaler;signalene|C1
sikker|adj||sicher|sure; safe|sikker;sikkert;sikre|B2
å sikre|verb||sichern|to secure|å sikre;sikrer;sikret;har sikret|C1
sin|det||sein, ihr (der/die eigene – zeigt zurück aufs Subjekt)|his/her/their own (refers back to the subject)|sin;si;sitt;sine|A1
sinne|subst|n|Wut|anger|et sinne;sinnet|B2
sint|adj||wütend|angry|sint;sinte|B1
siste|adj||letzte(r)|last||B1
å sitte|verb||sitzen|to sit|å sitte;sitter;satt;har sittet|A2
situasjon|subst|m|Situation|situation|en situasjon;situasjonen;situasjoner;situasjonene|B2
sivilsamfunn|subst|n|Zivilgesellschaft|civil society|et sivilsamfunn|B2
å sjekke|verb||prüfen, nachsehen|to check|å sjekke;sjekker;sjekket;har sjekket|A2
sjelden|adv||selten|rarely|sjelden;sjeldnere|B2
skade|subst|m|Schaden; Verletzung|damage; injury|en skade;skaden;skader;skadene|B1
skadet|adj||beschädigt, verletzt|damaged, injured|skadet;skadede|C1
å skape|verb||schaffen, erschaffen|to create|å skape;skaper;skapte;har skapt|B1
skap|subst|n|Schrank|cupboard|et skap;skapet;skap;skapene|C1
å skarre|verb||das R im Rachen sprechen|to pronounce a guttural r||C1
skiftende|adj||wechselhaft|changeable||B1
skille|subst|n|Trennlinie, Unterschied|divide|et skille;skillet|C1
å skje|verb||geschehen, passieren|to happen|å skje;skjer;skjedde;har skjedd|B1
å skjønne|verb||verstehen|to understand|å skjønne;skjønner;skjønte;har skjønt|C1
skjøting|subst|m|Spleißen (Kabel)|splicing|en skjøting;skjøtingen|C1
skoletid|subst|m|Schulzeit, Unterrichtszeit|school hours|en skoletid;skoletiden|B1
skolevalg|subst|n|Schulwahl: Probewahl der Schüler vor einer echten Wahl|school election: mock vote before a real election|et skolevalg|B2
skranke|subst|m|Schalter|counter|en skranke;skranken|A2
skrik|subst|n|Schrei|scream|et skrik;skriket|A2
å skryte|verb||angeben, prahlen|to brag|å skryte;skryter;skrøt;har skrytt|A2
skuespill|subst|n|Theaterstück|play|et skuespill;skuespillet|A2
å skyldes|verb||zurückzuführen sein auf|to be due to|å skyldes;skyldes;skyldtes;har skyldtes|B2
å skynde seg|verb||sich beeilen|to hurry|å skynde seg;skynder;skyndte;har skyndt;skynd|A2
slik|adv||so, auf diese Weise|like this, so|slik;slike|B1
å slippe|verb||nicht müssen; loslassen|to not have to; to let go|å slippe;slipper;slapp;har sluppet|B1
sliten|adj||müde, erschöpft|tired|sliten;slitent;slitne|B2
å slå|verb||schlagen|to hit|å slå;slår;slo;har slått|C1
sludd|subst|n|Schneeregen|sleet|et sludd;sluddet|B1
å smile|verb||lächeln|to smile|å smile;smiler;smilte;har smilt|B2
snart|adv||bald|soon||A2
snill|adj||nett, lieb|kind|snill;snilt;snille|A2
sommerferie|subst|m|Sommerferien|summer holiday|en sommerferie;sommerferien|A2
å sortere|verb||sortieren|to sort|å sortere;sorterer;sorterte;har sortert|B1
sosial|adj||sozial|social|sosial;sosialt;sosiale|B1
spansk|subst||Spanisch|Spanish||B2
speil|subst|n|Spiegel|mirror|et speil;speilet|B2
spennende|adj||spannend|exciting||B2
spill|subst|n|Spiel|game|et spill;spillet;spill;spillene|A2
spor|subst|n|Gleis; Spur|track; trace|et spor;sporet;spor;sporene|A2
sporarbeid|subst|n|Gleisarbeiten|track work|et sporarbeid|A2
språkkafé|subst|m|Sprachcafé|language café|en språkkafé|C1
språkopplæring|subst|m|Sprachunterricht|language training|en språkopplæring|B2
stadig|adv||ständig, immer mehr|constantly||B2
å stanse|verb||anhalten|to stop|å stanse;stanser;stanset;har stanset|C1
start|subst|m|Start, Beginn|start|en start;starten|B1
å starte|verb||starten, beginnen|to start|å starte;starter;startet;har startet|B1
stat|subst|m|Staat|state|en stat;staten;stater;statene|B1
statsborger|subst|m|Staatsbürger(in)|citizen|en statsborger;statsborgeren;statsborgere;statsborgerne|B2
status|subst|m|Status|status|en status|C1
sted|subst|n|Ort (til stede = anwesend)|place (til stede = present)|et sted;stedet;steder;stedene;stede|B1
sterk|adj||stark|strong|sterk;sterkt;sterke|B1
stil|subst|m|Stil|style|en stil;stilen|C1
stille|adj||still, ruhig|quiet||B2
å stoppe|verb||anhalten|to stop|å stoppe;stopper;stoppet;har stoppet|A2
å straffe|verb||bestrafen|to punish|å straffe;straffer;straffet;har straffet|B2
strekning|subst|m|Strecke|stretch|en strekning;strekningen|C1
stressende|adj||stressig|stressful||B2
stridstema|subst|n|Streitthema|contentious issue|et stridstema|C1
størrelse|subst|m|Größe|size|en størrelse;størrelsen|A2
støtte|subst|m|Unterstützung|support|en støtte;støtten|B2
å stå|verb||stehen|to stand|å stå;står;stod;sto;har stått;stående|A1
å synge|verb||singen|to sing|å synge;synger;sang;har sunget|B1
super|adj||super, toll|great|super;supert;supre|A0
svar|subst|n|Antwort|answer|et svar;svaret;svar;svarene|B1
svartedauden|subst|m|der Schwarze Tod (Pest)|the Black Death|svartedauden|A2
svett|adj||verschwitzt|sweaty||B2
svært|adv||sehr|very||C1
sykdom|subst|m|Krankheit|illness|en sykdom;sykdommen;sykdommer;sykdommene|B1
sykehjem|subst|n|Pflegeheim|nursing home|et sykehjem;sykehjemmet|C1
å sykle|verb||Rad fahren|to cycle|å sykle;sykler;syklet;har syklet|A2
syltetøy|subst|n|Marmelade|jam|et syltetøy;syltetøyet|A1
syn|subst|n|Sicht; Sehvermögen|view; sight|et syn;synet|B2
synd|adj||schade (så synd = wie schade)|a pity (så synd = what a pity)||A2
å synes|verb||finden, meinen|to think (opinion)|å synes;synes;syntes;har synes|A2
system|subst|n|System|system|et system;systemet;systemer;systemene|B2
syttende|num||siebzehnte(r) (syttende mai = 17. Mai)|seventeenth (syttende mai = 17 May)||A2
søkeutstyr|subst|n|Ortungsgerät|search equipment|et søkeutstyr|C1
søppel|subst|n|Müll|rubbish|et søppel;søppelet|B2
sånn|adv||so, solch|like that|sånn;sånt;sånne|B2
taco|subst|m|Taco|taco|en taco;tacoen|A2
tall|subst|n|Zahl|number|et tall;tallet;tall;tallene|C1
tariff|subst|m|Tarif|pay scale|en tariff;tariffen|B2
te|subst|m|Tee|tea|en te;teen|A2
team|subst|n|Team|team|et team;teamet;team;teamene|B1
tegning|subst|m|Zeichnung|drawing|en tegning;tegningen;tegninger;tegningene|B2
tekniker|subst|m|Techniker(in)|technician|en tekniker;teknikeren;teknikere;teknikerne|B1
teknikk|subst|m|Technik|technique|en teknikk;teknikken|B2
teknisk|adj||technisch|technical|teknisk;tekniske|B2
telefon|subst|m|Telefon|telephone|en telefon;telefonen|A2
telefonsamtale|subst|m|Telefongespräch|phone call|en telefonsamtale;telefonsamtalen|B2
telekombransje|subst|m|Telekommunikationsbranche|telecom industry|telekombransjen|B2
å telle|verb||zählen|to count|å telle;teller;talte;har talt|C1
å telte|verb||zelten|to camp|å telte;telter;teltet;har teltet|A2
tendens|subst|m|Tendenz|tendency|en tendens;tendensen|C1
å tenke|verb||denken|to think|å tenke;tenker;tenkte;har tenkt|A2
å teste|verb||testen|to test|å teste;tester;testet;har testet|B2
testperiode|subst|m|Testphase|trial period|en testperiode;testperioden|B2
testversjon|subst|m|Testversion|trial version|en testversjon;testversjonen|B2
tidspunkt|subst|n|Zeitpunkt|point in time|et tidspunkt;tidspunktet|C1
tilbake|adv||zurück|back||A2
å tilbringe|verb||verbringen|to spend (time)|å tilbringe;tilbringer;tilbrakte;har tilbrakt|C1
tilgjengelig|adj||verfügbar|available|tilgjengelig;tilgjengelige|C1
å tilhøre|verb||gehören|to belong to|å tilhøre;tilhører;tilhørte;har tilhørt|C1
tillatt|adj||erlaubt|allowed||A2
i tillegg|phrase||außerdem, zusätzlich|in addition||A2
tilpasset|adj||angepasst|adapted||C1
tilsendt|adj||zugeschickt|sent||B2
tilsynelatende|adv||scheinbar|apparently||C1
ting|subst|m|Ding, Sache|thing|en ting;tingen;ting;tingene|B1
tiår|subst|n|Jahrzehnt|decade|et tiår;tiåret|B2
å tjene|verb||verdienen|to earn|å tjene;tjener;tjente;har tjent|B1
tjeneste|subst|m|Dienst(leistung)|service|en tjeneste;tjenesten;tjenester;tjenestene|C1
tjueto|num||zweiundzwanzig|twenty-two||A1
toalett|subst|n|Toilette|toilet|et toalett;toalettet;toaletter;toalettene|A1
tone|subst|m|Ton (Tonfall)|tone|en tone;tonen|C1
topp|subst|m|Gipfel, Spitze|top|en topp;toppen|B1
trappeoppgang|subst|m|Treppenhaus|stairwell|en trappeoppgang;trappeoppgangen|A2
travel|adj||beschäftigt, hektisch|busy|travel;travelt;travle|A2
tredje|num||dritte(r)|third||A2
å trekke|verb||ziehen|to pull, to draw|å trekke;trekker;trakk;har trukket|B2
trettito|num||zweiunddreißig|thirty-two||A1
å tro|verb||glauben|to believe|å tro;tror;trodde;har trodd|A2
trygg|adj||sicher, geborgen|safe|trygg;trygt;trygge;tryggere|B1
tunnel|subst|m|Tunnel|tunnel|en tunnel;tunnelen|B1
tur|subst|m|Ausflug, Tour|trip, hike|en tur;turen;turer;turene|A1
turistavgift|subst|m|Touristenabgabe|tourist tax|en turistavgift|B2
turist|subst|m|Tourist(in)|tourist|en turist;turisten;turister;turistene|B1
tydelig|adj||deutlich|clear|tydelig;tydelige|B2
å tyde|verb||hindeuten (tyde på = auf etwas hindeuten)|to indicate|å tyde;tyder;tydet;har tydet|C1
tynn|adj||dünn|thin|tynn;tynt;tynne|C1
typisk|adj||typisch|typical|typisk;typiske|B2
tømrer|subst|m|Zimmermann, Zimmerin|carpenter|en tømrer;tømreren;tømrere;tømrerne|B2
å tømme|verb||leeren|to empty|å tømme;tømmer;tømte;har tømt|B1
tørr|adj||trocken|dry|tørr;tørt;tørre;tørrere|B1
uavhengig|adj||unabhängig|independent||C1
uenig|adj||nicht einverstanden|disagreeing|uenig;uenige|C1
ufullstendig|adj||unvollständig|incomplete|ufullstendig;ufullstendige|B1
uklar|adj||unklar|unclear|uklar;uklart;uklare|C1
ulik|adj||verschieden|different|ulik;ulikt;ulike|B2
ulønnet|adj||unbezahlt|unpaid||B2
umiddelbart|adv||sofort|immediately||C1
under|prep||unter; während|under; during||B1
å understreke|verb||betonen|to emphasise|å understreke;understreker;understreket;har understreket|B2
underveis|adv||unterwegs|along the way||C1
ungdom|subst|m|Jugend; Jugendliche(r)|youth|en ungdom;ungdommen;ungdommer;ungdommene|C1
universitet|subst|n|Universität|university|et universitet;universitetet;universiteter;universitetene|A1
å unngå|verb||vermeiden|to avoid|å unngå;unngår;unngikk;har unngått|C1
urettferdig|adj||ungerecht|unfair||B2
usikker|adj||unsicher|unsure|usikker;usikkert;usikre|C1
uskadd|adj||unverletzt|unharmed||B1
å utbetale|verb||auszahlen|to pay out|å utbetale;utbetaler;utbetalte;har utbetalt|B2
utbetaling|subst|m|Auszahlung|payment|en utbetaling;utbetalingen|B1
ute|adv||draußen|outside||A1
uten|prep||ohne|without||B1
utenlandsk|adj||ausländisch|foreign|utenlandsk;utenlandske|B2
utfyllende|adj||ausführlich|detailed||C1
å utføre|verb||ausführen|to carry out|å utføre;utfører;utførte;har utført|C1
utgang|subst|m|Ausgang|exit|en utgang;utgangen|C1
utgift|subst|m|Ausgabe (Kosten)|expense|en utgift;utgiften;utgifter;utgiftene|C1
å utgjøre|verb||ausmachen, bilden|to make up|å utgjøre;utgjør;utgjorde;har utgjort|B2
uthvilt|adj||ausgeruht|rested|uthvilt;uthvilte|C1
utlån|subst|n|Ausleihe|lending|et utlån;utlånet|C1
utlånsskranke|subst|m|Ausleihtheke|lending desk|en utlånsskranke|C1
utlånstall|subst|n|Ausleihzahlen|lending figures|utlånstallene|C1
utover|prep||über … hinaus|beyond||B1
utrygg|adj||unsicher|unsafe|utrygg;utrygt;utrygge|B1
utstyr|subst|n|Ausrüstung|equipment|et utstyr;utstyret|B2
uttrykk|subst|n|Ausdruck|expression|et uttrykk;uttrykket;uttrykk;uttrykkene|C1
utvalgt|adj||ausgewählt|selected|utvalgt;utvalgte|C1
vaffel|subst|m|Waffel|waffle|en vaffel;vaffelen;vafler;vaflene|A1
vaktmester|subst|m|Hausmeister(in)|caretaker|en vaktmester;vaktmesteren|A2
valgbod|subst|m|Wahlstand|election stand|en valgbod;valgboder|B2
valgdag|subst|m|Wahltag|election day|valgdagen|B2
valgdistrikt|subst|n|Wahlbezirk|constituency|et valgdistrikt;valgdistrikter|B2
valgår|subst|n|Wahljahr|election year|et valgår;valgåret|B2
vanligvis|adv||normalerweise|usually||A2
vannrør|subst|n|Wasserleitung|water pipe|et vannrør|C1
vanskelig|adj||schwierig|difficult|vanskelig;vanskelige;vanskeligere;vanskeligst;vanskeligste|A1
å variere|verb||variieren|to vary|å variere;varierer;varierte;har variert|B2
vedlagt|adj||beigefügt|attached||B2
Statens vegvesen|phrase||norwegische Straßenverkehrsbehörde|Norwegian Public Roads Administration||B1
å vekke|verb||wecken|to wake|å vekke;vekker;vekket;har vekket|C1
vekst|subst|m|Wachstum|growth|en vekst;veksten|B2
velbekomme|interj||Gern geschehen! (Antwort auf „Takk for maten“)|You're welcome! (reply to „Takk for maten“)||A2
veldig|adv||sehr|very||A0
å velge|verb||wählen|to choose|å velge;velger;valgte;har valgt|B1
velkommen|interj||willkommen|welcome||A0
vending|subst|m|Wendung|turn of phrase|en vending;vendingen|C1
vennlig|adj||freundlich|friendly|vennlig;vennlige|B1
å vente|verb||warten|to wait|å vente;venter;ventet;har ventet|A1
venterom|subst|n|Wartezimmer|waiting room|et venterom;venterommet|A2
ventetid|subst|m|Wartezeit|waiting time|en ventetid;ventetiden|B1
verdi|subst|m|Wert|value|en verdi;verdien;verdier;verdiene|B2
vest|subst|n|Westen (i vest = im Westen)|west (i vest = in the west)||B1
via|prep||über (via)|via||B2
videre|adv||weiter|further||A2
vikingskip|subst|n|Wikingerschiff|Viking ship|et vikingskip;vikingskipet|A2
å ville|verb||wollen|to want|å ville;vil;ville;har villet|A1
å vinne|verb||gewinnen|to win|å vinne;vinner;vant;har vunnet|A2
å virke|verb||wirken; funktionieren|to seem; to work|å virke;virker;virket;har virket|C1
å vise|verb||zeigen|to show|å vise;viser;viste;har vist|B1
vits|subst|m|Witz|joke|en vits;vitsen;vitser;vitsene|C1
voksen|adj||erwachsen|adult|voksen;voksent;voksne|B1
vurdering|subst|m|Bewertung, Einschätzung|assessment|en vurdering;vurderingen|C1
værforhold|subst|pl|Wetterverhältnisse|weather conditions|værforhold|B2
ærlig|adj||ehrlich|honest|ærlig;ærlige|B2
å ødelegge|verb||zerstören|to destroy|å ødelegge;ødelegger;ødela;har ødelagt|B1
øl|subst|m|Bier|beer|en øl / et øl;ølet|A2
å ønske|verb||wünschen|to wish|å ønske;ønsker;ønsket;har ønsket|A2
å øve|verb||üben|to practise|å øve;øver;øvde;har øvd|B1
øvelse|subst|m|Übung|exercise|en øvelse;øvelsen|B1
øverst|adv||ganz oben|at the top||B1
øyeblikk|subst|n|Augenblick|moment|et øyeblikk;øyeblikket|A2
øyeblikksbilde|subst|n|Momentaufnahme|snapshot|et øyeblikksbilde|B2
øyelege|subst|m|Augenarzt, Augenärztin|eye doctor|en øyelege|B1
åpenbar|adj||offensichtlich|obvious||C1
åpenhet|subst|m|Offenheit|openness|en åpenhet|A2
åttende|num||achte(r)|eighth||B2
å skrive|verb||schreiben|to write|å skrive;skriver;skrev;har skrevet|A1
sko|subst|m|Schuh|shoe|en sko;skoen;sko;skoene|A2
skole|subst|m|Schule|school|en skole;skolen;skoler;skolene|A0
sykkel|subst|m|Fahrrad|bicycle|en sykkel;sykkelen;sykler;syklene|A2
vei|subst|m|Weg, Straße|road, way|en vei;veien;veier;veiene|A2
venn|subst|m|Freund(in)|friend|en venn;vennen;venner;vennene|A1
viktig|adj||wichtig|important|viktig;viktige;viktigere;viktigst|A2
åpen|adj||offen, geöffnet|open|åpen;åpent;åpne|A2
ord|subst|n|Wort|word|et ord;ordet;ord;ordene|A2
pris|subst|m|Preis|price; prize|en pris;prisen;priser;prisene|A2
natt|subst|f|Nacht|night|ei natt / en natt;natta / natten;netter;nettene|A1
ung|adj||jung|young|ung;ungt;unge;yngre;yngst|B1
vanlig|adj||gewöhnlich, normal|usual, common|vanlig;vanlige|A2
slutt|subst|m|Ende|end|en slutt;slutten|B1
tekst|subst|m|Text|text|en tekst;teksten;tekster;tekstene|B1
område|subst|n|Gebiet|area|et område;området;områder;områdene|B1
å søke|verb||suchen; sich bewerben (søke på = sich bewerben um)|to search; to apply (søke på = apply for)|å søke;søker;søkte;har søkt|B1
å spille|verb||spielen|to play|å spille;spiller;spilte;har spilt|A2
å møte|verb||treffen|to meet|å møte;møter;møtte;har møtt|A1
å oppleve|verb||erleben|to experience|å oppleve;opplever;opplevde;har opplevd|B1
navn|subst|n|Name|name|et navn;navnet;navn;navnene|A0
eksempel|subst|n|Beispiel|example|et eksempel;eksempelet;eksempler;eksemplene|A2
bibliotek|subst|n|Bibliothek|library|et bibliotek;biblioteket;biblioteker;bibliotekene|A2
sakte|adv||langsam|slowly|sakte;saktere|B1
kontor|subst|n|Büro|office|et kontor;kontoret;kontorer;kontorene|A2
å huske|verb||sich erinnern; an etwas denken (husk! = denk dran!)|to remember (husk! = don't forget!)|å huske;husker;husket;har husket;husk|A1
helleristning|subst|m|Felszeichnung|rock carving|en helleristning;helleristningen;helleristninger;helleristningene|A2
kort|adj||kurz|short|kort;kort;korte;kortere;kortest|A1
årsakssammenheng|subst|m|ursächlicher Zusammenhang|causal connection|en årsakssammenheng|C1
innvandrerbokmål|subst|n|Bokmål, wie es Zugewanderte sprechen|Bokmål as spoken by immigrants|et innvandrerbokmål|C1
samefolk|subst|n|das samische Volk (samefolkets dag = Tag des samischen Volkes)|the Sámi people (samefolkets dag = Sámi National Day)|samefolket|A2
kl.|phrase||Uhr (Abkürzung von klokka)|o'clock (abbreviation of klokka)||A1
åtti|num||achtzig|eighty||A1
bit|subst|m|Stück, Bissen|piece, bite|en bit;biten;biter;bitene|A2
dame|subst|f|Frau, Dame|lady, woman|ei dame / en dame;dama / damen;damer;damene|A1
dum|adj||dumm; ärgerlich|stupid; annoying|dum;dumt;dumme|A2
erme|subst|n|Ärmel|sleeve|et erme;ermet;ermer;ermene|A2
fjord|subst|m|Fjord|fjord|en fjord;fjorden;fjorder;fjordene|A1
grønnsak|subst|m|Gemüse (eine Sorte)|vegetable|en grønnsak;grønnsaken;grønnsaker;grønnsakene|A2
å henge|verb||hängen|to hang|å henge;henger;hang;har hengt|A1
kjempegod|adj||superlecker, richtig gut|really good|kjempegod;kjempegodt;kjempegode|A2
lengre|adj||länger (Komparativ von lang)|longer (comparative of lang)|lengre;lengst|A2
å logge|verb||loggen (logge inn = einloggen)|to log (logge inn = log in)|å logge;logger;logget;har logget|A2
mamma|subst|m|Mama|mum, mom|en mamma;mammaen;mammaer;mammaene|A1
overraskelse|subst|m|Überraschung|surprise|en overraskelse;overraskelsen;overraskelser;overraskelsene|A2
resepsjonist|subst|m|Rezeptionist(in)|receptionist|en resepsjonist;resepsjonisten;resepsjonister;resepsjonistene|A2
salat|subst|m|Salat|salad, lettuce|en salat;salaten;salater;salatene|A2
å skru|verb||schrauben; drehen (skru av/på = aus-/einschalten)|to screw, turn (skru av/på = turn off/on)|å skru;skrur;skrudde;har skrudd|A2
trådløs|adj||kabellos, drahtlos|wireless|trådløs;trådløst;trådløse|A2
ubehagelig|adj||unangenehm|unpleasant|ubehagelig;ubehagelige|A2
vakrere|adj||schöner (Komparativ von vakker)|more beautiful (comparative of vakker)|vakrere;vakrest|A2
hit|adv||hierher|here (to this place)||A2
å signere|verb||unterschreiben, signieren|to sign|å signere;signerer;signerte;har signert|B2
utland|subst|n|Ausland|foreign countries, abroad|et utland;utlandet|B1
nervøs|adj||nervös|nervous|nervøs;nervøst;nervøse|B1
sittende|adj||sitzend|sitting, seated|sittende|B2
til tross for|prep||trotz|despite, in spite of|til tross for;tross|B2
sannsynligvis|adv||wahrscheinlich|probably||B2
avhengig|adj||abhängig, angewiesen (av: auf)|dependent (av: on)|avhengig;avhengige|B2
å bestå|verb||bestehen (av: aus)|to consist (av: of); to pass|å bestå;består;besto;har bestått|B2
modul|subst|m|Modul|module|en modul;modulen;moduler;modulene|B2
interessert|adj||interessiert (i: an)|interested (i: in)|interessert;interesserte|B1
historie|subst|m|Geschichte|history; story|en historie;historien;historier;historiene|A2
å knuse|verb||zerbrechen, zerschlagen|to break, to smash|å knuse;knuser;knuste;har knust|B1
maskin|subst|m|Maschine|machine|en maskin;maskinen;maskiner;maskinene|B1
å undertegne|verb||unterzeichnen|to sign (a document)|å undertegne;undertegner;undertegnet;har undertegnet|B2
å stjele|verb||stehlen|to steal|å stjele;stjeler;stjal;har stjålet;stjålne|B1
sovende|adj||schlafend|sleeping|sovende|B2
hund|subst|m|Hund|dog|en hund;hunden;hunder;hundene|A1
løpende|adj||laufend, rennend|running|løpende|B2
å forlenge|verb||verlängern|to extend|å forlenge;forlenger;forlenget;har forlenget|B2
overraskende|adj||überraschend|surprising|overraskende|B2
nymalt|adj||frisch gestrichen|freshly painted|nymalt;nymalte|B2
vegg|subst|m|Wand|wall|en vegg;veggen;vegger;veggene|A2
verken|konj||weder (verken … eller: weder … noch)|neither (verken … eller: neither … nor)|verken;hverken|B2
nord|adv||nördlich, im Norden|north||B1
desto|adv||desto (jo … desto: je … desto)|the (jo … desto: the … the)||B2
sommernatt|subst|f|Sommernacht|summer night|ei/en sommernatt;sommernatta;sommernatten;sommernetter;sommernettene|B1
enten|konj||entweder (enten … eller: entweder … oder)|either (enten … eller: either … or)||B1
flytende|adj||fließend, flüssig|fluent; liquid|flytende|B2
risikabel|adj||riskant|risky|risikabel;risikabelt;risikable|C1
plan|subst|m|Plan|plan|en plan;planen;planer;planene|A2
streik|subst|m|Streik|strike|en streik;streiken;streiker;streikene|B2
trolig|adv||vermutlich|probably, presumably||C1
defekt|adj||defekt, kaputt|defective, faulty|defekt;defekte|C1
kartlegging|subst|f|Erfassung, Bestandsaufnahme|mapping, survey|ei/en kartlegging;kartlegginga;kartleggingen;kartlegginger;kartleggingene|C1
kontroll|subst|m|Kontrolle, Prüfung|check, inspection|en kontroll;kontrollen;kontroller;kontrollene|B2
anlegg|subst|n|Anlage|plant, installation|et anlegg;anlegget;anlegg;anleggene|C1
økning|subst|f|Zunahme, Anstieg|increase|ei/en økning;økninga;økningen;økninger;økningene|C1
beskrivelse|subst|m|Beschreibung|description|en beskrivelse;beskrivelsen;beskrivelser;beskrivelsene|B2
utvikling|subst|f|Entwicklung|development|ei/en utvikling;utviklinga;utviklingen;utviklinger;utviklingene|B2
programvare|subst|f|Software|software|ei/en programvare;programvara;programvaren;programvarer;programvarene|C1
gjennomføring|subst|f|Durchführung|carrying out, implementation|ei/en gjennomføring;gjennomføringa;gjennomføringen|C1
å foreta|verb||vornehmen, durchführen|to carry out, to undertake|å foreta;foretar;foretok;har foretatt|C1
å låse|verb||abschließen (mit dem Schlüssel)|to lock|å låse;låser;låste;har låst|B1
å fullføre|verb||abschließen, fertigstellen|to complete|å fullføre;fullfører;fullførte;har fullført;fullføres|B2
å lykkes|verb||gelingen, Erfolg haben|to succeed|å lykkes;lykkes;lyktes;har lyktes|C1
å tape|verb||verlieren (Spiel, Geld)|to lose (a match, money)|å tape;taper;tapte;har tapt|B1
million|subst|m|Million|million|en million;millionen;millioner;millionene|B1
å misforstå|verb||missverstehen|to misunderstand|å misforstå;misforstår;misforsto;har misforstått|B1
minister|subst|m|Minister, Ministerin|minister (government)|en minister;ministeren;ministre;ministrene|B2
båt|subst|m|Boot, Schiff|boat|en båt;båten;båter;båtene|A2
å elske|verb||lieben|to love|å elske;elsker;elsket;har elsket|A2
å avslå|verb||ablehnen|to reject, to turn down|å avslå;avslår;avslo;har avslått|B2
å selge|verb||verkaufen|to sell|å selge;selger;solgte;har solgt|A2
å finnes|verb||es geben, existieren|to exist, there is/are|å finnes;finnes;fantes|A2
Stortinget|subst|n|das norwegische Parlament|the Norwegian parliament|Stortinget;storting|B1
fiskesuppe|subst|f|Fischsuppe|fish soup|ei/en fiskesuppe;fiskesuppa;fiskesuppen;fiskesupper;fiskesuppene|A2
å tåle|verb||vertragen, aushalten|to tolerate, to stand|å tåle;tåler;tålte;har tålt|A2
reke|subst|f|Garnele|prawn|ei/en reke;reka;reken;reker;rekene|A2
dessert|subst|m|Nachtisch|dessert|en dessert;desserten;desserter;dessertene|A2
antakelig|adv||vermutlich|probably||B1
å sperre|verb||sperren|to block|å sperre;sperrer;sperret;har sperret|B1
app|subst|m|App|app|en app;appen;apper;appene|A2
vannskade|subst|m|Wasserschaden|water damage|en vannskade;vannskaden;vannskader;vannskadene|B1
verktøy|subst|n|Werkzeug|tool|et verktøy;verktøyet;verktøy;verktøyene|B1
mobilforbud|subst|n|Handyverbot|mobile phone ban|et mobilforbud;mobilforbudet;mobilforbud;mobilforbudene|B2
liv|subst|n|Leben|life|et liv;livet;liv;livene|A2
skeptisk|adj||skeptisch|sceptical|skeptisk;skeptiske|B2
kritikk|subst|m|Kritik|criticism|en kritikk;kritikken;kritikker;kritikkene|B2
redd|adj||ängstlich; være redd for: Angst haben vor|afraid|redd;redde|A2
tak|subst|n|Dach; Zimmerdecke (få tak i: erreichen, bekommen)|roof; ceiling (få tak i: to get hold of)|et tak;taket;tak;takene|A2
slett ikke|adv||überhaupt nicht|not at all|slett ikke;slett|B2
tom|adj||leer|empty|tom;tomt;tomme|A2
mesteparten|subst|m|der größte Teil|most of|mesteparten|B2
å snu|verb||umdrehen, wenden|to turn|å snu;snur;snudde;har snudd|B1
grav|subst|f|Grab|grave|ei/en grav;grava;graven;graver;gravene|B1
avsnitt|subst|n|Absatz, Abschnitt|paragraph, section|et avsnitt;avsnittet;avsnitt;avsnittene|B2
lovverk|subst|n|Gesetze, Rechtslage|legislation|et lovverk;lovverket;lovverk;lovverkene|C1
å innvilge|verb||bewilligen, genehmigen|to approve, to grant|å innvilge;innvilger;innvilget;har innvilget|C1
avslag|subst|n|Ablehnung|refusal, rejection|et avslag;avslaget;avslag;avslagene|B2
linje|subst|f|Zeile; Linie|line|ei/en linje;linja;linjen;linjer;linjene|B1
å halvere|verb||halbieren|to halve|å halvere;halverer;halverte;har halvert|C1
fattig|adj||arm|poor|fattig;fattige;fattigere;fattigst|B1
tvert imot|adv||im Gegenteil|on the contrary|tvert imot;tvert|B2
innviklet|adj||kompliziert|complicated|innviklet;innviklede|C1
omvendt|adj||umgekehrt|the other way round, reversed|omvendt;omvendte|B2
`;
