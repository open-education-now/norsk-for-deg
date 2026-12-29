/**
 * Similar words and opposites of the German course. Key = lemma in the vocabulary: „lemma: similar, … | opposite, …“.
 * „lemma#adj“ limits a line to one part of speech when the same word exists twice („laut“: adjective and preposition).
 */
const DATA = `
schön: hübsch, wunderschön | hässlich
müde: erschöpft, schläfrig | wach
spät: | früh
früh: | spät
alt: | neu, jung
gut: prima, klasse | schlecht
schlecht: mies | gut
krank: | gesund
gesund: fit | krank
glücklich: froh | unglücklich, traurig
traurig: bedrückt | fröhlich
verheiratet: | ledig
nett: freundlich, sympathisch | unfreundlich
jung: | alt
neu: | alt, gebraucht
groß: riesig | klein
klein: winzig | groß
kaputt: defekt | ganz, heil
bequem: gemütlich | unbequem
teuer: kostspielig | billig, günstig
billig: günstig, preiswert | teuer
langsam: gemächlich | schnell
schnell: rasch, zügig | langsam
richtig: korrekt | falsch
falsch: verkehrt | richtig
warm: | kalt
kalt: eisig | warm, heiß
lecker: köstlich, schmackhaft | eklig
langweilig: öde | spannend, interessant
interessant: spannend | langweilig
weit: | nah
hell: | dunkel
dunkel: finster | hell
ruhig: still | laut
laut#adj: | leise, ruhig
leise: | laut
leer: | voll
voll: | leer
fertig: erledigt | unfertig
pünktlich: rechtzeitig | unpünktlich, verspätet
schlimm: arg | harmlos
lustig: witzig, komisch | ernst
zuverlässig: verlässlich | unzuverlässig
sicher: | unsicher, gefährlich
kostenlos: gratis, umsonst | kostenpflichtig
süß: | sauer, salzig
sauber: rein | schmutzig
schmutzig: dreckig | sauber
freundlich: nett, herzlich | unfreundlich
besetzt: | frei
viel: | wenig
eng: schmal | weit, breit
modern: zeitgemäß | altmodisch
lang: | kurz
kurz: knapp | lang
arm: | reich
reich: wohlhabend | arm
einfach: leicht, simpel | schwierig, kompliziert
schwierig: kompliziert, knifflig | einfach, leicht
schwer: | leicht
leicht: einfach | schwer
streng: | locker, nachsichtig
notwendig: nötig, erforderlich | überflüssig
gültig: | ungültig
möglich: denkbar | unmöglich
selbstständig: eigenständig | abhängig
anstrengend: ermüdend | erholsam
aktuell: gegenwärtig | veraltet
höflich: zuvorkommend | unhöflich
neugierig: wissbegierig | gleichgültig
geduldig: | ungeduldig
schüchtern: zurückhaltend | selbstbewusst
fleißig: emsig | faul
faul: träge | fleißig
ehrlich: aufrichtig | unehrlich
nervös: aufgeregt | gelassen, ruhig
dringend: eilig | unwichtig
deutlich: klar | undeutlich
öffentlich: | privat
umstritten: strittig | unumstritten
befristet: zeitlich begrenzt | unbefristet
schriftlich: | mündlich
peinlich: unangenehm | 
gelassen: entspannt | aufgeregt
angemessen: passend | unpassend
salopp: locker, lässig | gehoben, förmlich
förmlich: formell | locker
eindeutig: unmissverständlich | mehrdeutig
ländlich: | städtisch
stark: kräftig | schwach
schwach: | stark
hoch: | niedrig, tief
dick: | dünn
hart: | weich
trocken: | nass
gefährlich: riskant | ungefährlich, sicher
klug: intelligent, schlau | dumm
offen: geöffnet | geschlossen
beginnen: anfangen | enden, aufhören
anfangen: beginnen | aufhören
kaufen: | verkaufen
kommen: | gehen
fragen: | antworten
bezahlen: zahlen | 
aufstehen: | sich hinlegen
einsteigen: | aussteigen
anziehen: | ausziehen
einziehen: | ausziehen
suchen: | finden
finden: entdecken | verlieren
verlieren: | finden, gewinnen
gewinnen: siegen | verlieren
vergessen: | sich erinnern
zusagen: | absagen
erlauben: gestatten | verbieten
öffnen: aufmachen | schließen
schließen: zumachen | öffnen
lieben: | hassen
ablehnen: zurückweisen | annehmen, zustimmen
zustimmen: einwilligen | widersprechen
steigen: zunehmen | sinken
sinken: fallen, abnehmen | steigen
bekommen: erhalten, kriegen | geben
erhalten: bekommen | verlieren
behaupten: vorgeben | bestreiten
kündigen: | einstellen
reparieren: in Ordnung bringen | kaputt machen
sprechen: reden | schweigen
Anfang: Beginn | Ende
Ende: Schluss | Anfang
Vorteil: Plus | Nachteil
Nachteil: Minus | Vorteil
Frage: | Antwort
Problem: Schwierigkeit | Lösung
Arbeit: Job, Beschäftigung | Freizeit
Krieg: | Frieden
Stärke: | Schwäche
Mehrheit: | Minderheit
Recht: Anspruch | Pflicht
Erfolg: | Misserfolg
Glück: | Pech
`;
export interface WordRelations { syn: string[]; ant: string[] }
export const RELATIONS: Record<string, WordRelations> = Object.fromEntries(
  DATA.split('\n').filter((l) => l.includes(': ')).map((l) => {
    const i = l.indexOf(':');
    const [syn, ant] = l.slice(i + 1).split('|').map((x) => x.split(',').map((y) => y.trim()).filter(Boolean));
    return [l.slice(0, i).trim(), { syn: syn ?? [], ant: ant ?? [] }];
  }),
);
