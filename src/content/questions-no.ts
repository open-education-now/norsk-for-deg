/**
 * Comprehension questions in Norwegian from B1 upwards (1.6.0). Before, question and answers were German, so many could be solved
 * by comparing words. The German (or English) version stays available at the touch of a button (`payload.translation`).
 *
 * One line per exercise: id | question | answers separated by „ ; “ in the order in which the exercise shows them, * = right answer.
 * `inNorwegian` refuses to load if the number of answers or the position of the right one does not fit.
 * Written editorially; a review by a native speaker is recommended.
 */
import type { RawExercise } from './builders.ts';

const LINES = `
b1-01.7 | Les brevet. Hva må man legge ved? | Et bilde ; *En kopi av legitimasjonen og et bevis på adressen ; En arbeidskontrakt ; Ingenting, alt er på plass.
b1-01.8 | Les brevet. Når må papirene være sendt? | *Senest 1. april ; Med en gang ; Senest 15. mai ; Det er ingen frist.
b1-01.9 | Les brevet. Når får man et skriftlig svar? | I august ; Tre uker etter klagen ; *Innen fire uker etter at søknaden er komplett ; Med en gang
b1-02.8 | Les «Første uke på jobben». Hva syntes Sindre var uvant? | *At mange går hjem allerede klokka fire ; At alle sier «du» til hverandre ; At det ikke finnes noen kantine ; At han har en fadder
b1-02.9 | Les «Første uke på jobben». Hva overrasket Sindre på møtet? | *At lederen spurte hva han mente ; At møtet var på engelsk ; At sjefen bestemte alt alene ; At møtet var så langt
b1-02.10 | Les «Første uke på jobben». Hvorfor går mange kolleger tidlig hjem? | De jobber mindre enn andre. ; De har ingen oppgaver. ; Kantina stenger klokka fire. ; *De henter barna i barnehagen.
b1-03.7 | Les meldingen. Hvorfor ble veien stengt? | På grunn av en demonstrasjon ; På grunn av en ulykke ; På grunn av veiarbeid ; *På grunn av sterk vind og snø
b1-03.8 | Les meldingen. Hva blir bilistene bedt om? | Å vente ; *Å kjøre en annen vei ; Å bruke kjettinger ; Å ta toget
b1-03.9 | Les meldingen. Hva krever lokalpolitikerne? | En bru ; *En tunnel ; En ny vei ; Flere brøytebiler
b1-04.8 | Les teksten. Hvorfor var dugnaden viktig for Silje? | Hun måtte rydde hagen alene. ; Hun malte leiligheten sin. ; Hun tjente penger. ; *Hun ble kjent med naboene.
b1-04.9 | Les «Dugnad i borettslaget». Hvordan ble Silje kjent med Per? | På jobben ; I butikken ; På middagen hjemme hos henne ; *Da de malte en benk sammen på dugnaden
b1-04.10 | Les «Dugnad i borettslaget». Når øver koret? | *på tirsdager ; på mandager ; i helgene ; på fredager
b1-05.7 | Les teksten. Hva er en ulempe med hjemmekontor, ifølge teksten? | *Man savner kollegene. ; Man jobber mindre konsentrert. ; Man må pendle. ; Det er dyrere.
b1-05.8 | Les teksten. Hva mener forfatteren? | *Det beste er en blanding. ; Bare hjemmekontor er bra. ; Bare kontoret er bra. ; Forfatteren har ingen mening.
b1-05.9 | Les «Hjemmekontor – ja eller nei?». Hvor ofte drar forfatteren på kontoret i dag? | én gang i måneden ; aldri ; fem dager i uka ; *to dager i uka
b1-06.9 | Les «Slik fungerer helsevesenet». Hva skjer når du har betalt et visst beløp i egenandeler i løpet av året? | Ingenting – du fortsetter å betale. ; *Du får frikort automatisk. ; Du får pengene tilbake. ; Du må sende en søknad.
b1-06.10 | Les «Slik fungerer helsevesenet». Hvem bestiller og betaler tolken? | de pårørende ; arbeidsgiveren ; *helsetjenesten ; du selv
b1-06.11 | Les «Slik fungerer helsevesenet». Hva kan du gjøre hvis ventetiden er lang? | ingenting – man må vente ; gå rett til legevakta ; flytte timen selv ; *velge et annet sykehus
b1-07.9 | Les «Nora begynner på skolen». Hva gjorde Jonas da Nora begynte i barnehagen? | *Han var sammen med henne der noen timer hver dag. ; Han tok et år foreldrepermisjon. ; Han leverte henne bare om morgenen. ; Han snakket med rektor.
b1-07.10 | Les «Nora begynner på skolen». Når får elevene karakterer? | først på videregående skole ; *først på ungdomsskolen ; fra første klasse ; aldri
b1-07.11 | Les «Nora begynner på skolen». Hva er en «utviklingssamtale»? | en prøve ; et foreldremøte for alle ; *en samtale mellom foreldrene og kontaktlæreren om barnet ; en undersøkelse hos legen
b2-01.7 | Les annonsen. Hva er et absolutt krav? | At man har studert ; At man bor i Stavanger ; At man har erfaring med fiber ; *At man er god i norsk
b2-01.8 | Les annonsen. Hva tilbyr arbeidsgiveren? | Hjemmekontor ; *Fast jobb og mulighet til å utvikle seg ; Firmabil ; Støtte til flytting
b2-01.9 | Les annonsen «Servicetekniker». Hvor lenge varer opplæringsprogrammet? | *seks uker ; to uker ; ett år ; et halvt år
b2-02.7 | Les intervjuet. Hva gjorde søkeren med problemene kundene hadde? | Han la nye kabler. ; Han besøkte kundene. ; *Han laget en enkel veiledning til kundene. ; Han byttet avdeling.
b2-02.8 | Les intervjuet. Hvilket resultat nevner han? | *30 prosent færre klager ; 30 prosent flere kunder ; En forfremmelse ; Tre nye kolleger
b2-02.9 | Les «Fra et intervju». Hvor lang er prøvetiden? | ett år ; *seks måneder ; tre måneder ; Det er ingen prøvetid.
b2-03.7 | Les e-posten. Hva ble de enige om? | Å kutte budsjettet ; Å bytte leverandør ; Å innføre løsningen med en gang ; *Å prøve løsningen i to uker
b2-03.8 | Les e-posten. Hvem tar seg av budsjettet? | Magnus ; Leverandøren ; Marit ; *Aisha
b2-03.9 | Les «E-post etter møtet». Hva foreslår Aisha før de bestemmer seg? | Å finne en ny leverandør ; Å kjøpe løsningen med en gang ; Å avslutte testen ; *Å forhandle om prisen
b2-04.7 | Les teksten. Hva er kritikerne av firedagersuka redde for? | *Dårligere kundeservice ; Mer sykefravær ; For lite fritid ; Lavere motivasjon
b2-04.8 | Les teksten. Hvilken løsning foreslås for kundeservicen? | Ingen firedagersuke ; At alle jobber på fredag ; At kundene bare får hjelp på nett ; *At teamene har fri på forskjellige dager
b2-04.9 | Les «Diskusjon: Firedagersuke?». Hvorfor ble forsøket i barnehagen avsluttet? | De ansatte ville jobbe fem dager. ; Barna var misfornøyde. ; *Det ble for dyrt fordi de trengte flere ansatte. ; Foreldrene klaget.
b2-05.3 | Les «Valgåret». Hvem kan også stemme ved kommunevalg? | ungdom fra 16 år ; turister ; *utenlandske statsborgere som har vært bosatt i Norge i tre år ; alle EU-borgere fra første dag
b2-05.4 | Les «Valgåret». Hvorfor er det ofte koalisjoner eller mindretallsregjeringer? | fordi det bare er to partier ; fordi loven krever det ; *fordi ett parti sjelden har flertall alene ; fordi kongen ønsker det
b2-05.5 | Les «Valgåret». Hvilke grupper stemmer sjeldnere enn andre? | *unge velgere og innbyggere med innvandrerbakgrunn ; pensjonister ; ansatte i offentlig sektor ; folk på landet
b2-06.2 | Les «Rettigheter på jobben». Hvor stort må overtidstillegget minst være? | 25 prosent ; 10,2 prosent ; *40 prosent ; 100 prosent
b2-06.3 | Les «Rettigheter på jobben». Hvor lenge kan man vanligvis være borte uten legeerklæring? | to uker ; én uke ; *inntil tre dager av gangen ; ikke i det hele tatt
b2-06.4 | Les «Rettigheter på jobben». Hva betyr «permittere» i teksten? | si opp uten frist ; *sende ansatte hjem en periode fordi det mangler oppdrag ; flytte noen til en annen by ; forfremme noen
c1-01.7 | Les «Det første året». Hvordan slo fortelleren to fluer i en smekk? | Ved å få en ny jobb ; *Ved å synge i kor – og både lære norsk og få venner ; Ved å gå på språkkurs ; Ved å flytte
c1-01.8 | Les «Det første året». Hva var vanskeligst, ifølge fortelleren? | Været ; Grammatikken ; *Følelsen av å ikke høre til ; Arbeidet på kontoret
c1-01.9 | Les «Det første året». Hvordan reagerte sjefen på feilen i rapporten? | Hun brydde seg ikke om den. ; Hun hevet stemmen. ; *Hun var rolig og mente at man lærer av feil. ; Hun meldte feilen videre.
c1-02.7 | Les «Fire meldinger». Hvilken av de to første meldingene er fra jobben? | Melding 1 ; *Melding 2 ; Begge ; Ingen av dem
c1-02.8 | Les «Fire meldinger». Hvorfor virker melding 3 gammeldags, ifølge kommentaren? | Fordi den er så kort ; *På grunn av tiltalen «De/Deres» ; På grunn av småordene ; På grunn av forkortelsen «mvh»
c1-02.9 | Les «Fire meldinger». Hva anbefaler kommentaren på jobben? | Å bruke mange faste uttrykk ; Å skrive svært formelt ; *Å holde en nøytral og vennlig tone ; Å alltid bruke «De»
c1-03.7 | Les rapporten. Hva var årsaken til feilen? | *En kabel som ble skadet under graving ; En defekt ruter ; Et strømbrudd ; En programvarefeil
c1-03.8 | Les rapporten. Hvilket tiltak blir bestemt? | Nye rutere til alle ; *Bedre kartlegging av kablene før det graves ; Flere ansatte på kundetelefonen ; Ingen flere gravearbeider
c1-03.9 | Les «Driftsrapport». Hvorfor lå ikke kabelen der kartet viste? | Teknikeren hadde feil adresse. ; *Kartet var ikke blitt oppdatert etter at kabelen ble flyttet. ; Entreprenøren hadde ikke noe kart. ; Kabelen var blitt stjålet.
c1-04.5 | Les «Firedagersuke – ja eller nei?». Hva brukte Henrik Berg for å underbygge påstanden sin? | en landsomfattende undersøkelse ; *tall fra et forsøk i en nabokommune ; en ny lov ; sin egen erfaring
c1-04.6 | Les «Firedagersuke – ja eller nei?». Hvilken innvending hadde Lise Mo? | Forsøket var for dyrt. ; Hun er prinsipielt imot fritid. ; *Forsøket var for kort og omfattet for få ansatte. ; Tallene var forfalsket.
c1-04.7 | Les «Firedagersuke – ja eller nei?». Hva gikk flere inn for til slutt? | *et nytt og lengre forsøk i utvalgte avdelinger med uavhengig evaluering ; å avslutte debatten ; en folkeavstemning ; å innføre ordningen med en gang
c1-05.4 | Les «Hva sa du nå?». Hva gjelder for det norske talespråket? | På Stortinget er dialekt forbudt. ; Man har bare lov til å snakke bokmål. ; *Det finnes ingen offisiell uttalenorm – dialekt er vanlig overalt. ; Det finnes en offisiell uttalenorm.
c1-05.5 | Les «Hva sa du nå?». Hva er «sidemål»? | en dialekt ; et fremmedspråk ; tegnspråk ; *den skriftformen som ikke er hovedmålet, men som man også lærer på skolen
c1-05.6 | Les «Hva sa du nå?». Hvordan forholder fortelleren seg til dialekten? | Han kopierer dialekten fullstendig. ; Han skriver nynorsk nå. ; *Han har tilpasset seg litt uten å kopiere dialekten. ; Han snakker bare engelsk.
h-b1-01.1 | Hvem blir fadderen til Astrid? | ingen ; en kollega fra kantina ; *Kristin ; lederen
h-b1-01.2 | Når er det lunsj? | klokka 11.00 ; klokka 12.30 ; klokka 12.00 ; *klokka 11.30
h-b1-01.3 | Hva skjer på fredag? | En firmafest ; En utflukt ; Et kurs ; *Et møte i avdelingen
h-b1-02.1 | Hvordan blir været på Østlandet? | Regn og vind ; Tåke ; Snø ; *Sol og opptil 8 grader
h-b1-02.2 | Hvor er det ventet mye regn? | *på Vestlandet ; overalt ; på Østlandet ; i Nord-Norge
h-b1-02.3 | Hva blir bilistene bedt om? | å kjøpe vinterdekk ; å bli hjemme ; *å kjøre forsiktig ; å ta toget
h-b2-01.1 | Hvorfor søker personen på stillingen? | For å jobbe mindre ; Fordi søkeren er sagt opp ; *For å få mer ansvar ; For å studere
h-b2-01.2 | Hva er den største styrken til søkeren? | Språkkunnskaper ; Punktlighet ; *Å forklare teknikk på en enkel måte ; Salgstalent
h-b2-01.3 | Når får søkeren svar? | om en måned ; *innen en uke ; aldri ; med en gang
h-b2-02.1 | Hva er Ola bekymret for? | For lite penger ; *At mange blir for slitne ; For få ansatte ; At det blir for dyrt
h-b2-02.2 | Hva blir bestemt? | Ingenting blir bestemt. ; Planen blir avvist. ; Planen gjelder fast fra nå av. ; *Planen skal prøves ut i fire uker.
h-c1-01.1 | Hva mener Maja med «det er ikke bare bare»? | *Det er ikke så enkelt. ; Det er allerede ordnet. ; Det er kjempelett. ; Det spiller ingen rolle.
h-c1-01.2 | Hva sier Per om Maja? | *Hun beholder alltid roen. ; Hun gir fort opp. ; Hun er ofte nervøs. ; Hun liker ikke fjellet.
h-b1-03.1 | Hvorfor er fem dager et problem for Ingrid? | Hun får ikke post. ; *Hun skal reise bort allerede dagen etter. ; Noen har brukt kortet hennes. ; Hun har ingen konto lenger.
h-b1-03.2 | Hvordan kan hun betale i mellomtiden? | bare kontant ; med det gamle kortet ; ikke i det hele tatt ; *med telefonen
h-b1-04.1 | Hvorfor var biblioteket stengt? | på grunn av streik ; på grunn av ferien ; fordi det manglet penger ; *på grunn av en vannskade
h-b1-04.2 | Hva er nytt? | *Man kan også låne verktøy og ski. ; Det er stengt om kvelden. ; Man må betale nå. ; Det finnes ikke bøker lenger.
h-b2-03.1 | Hva var mange foreldre redde for? | mer krangling i friminuttene ; dårligere karakterer ; *ikke å få tak i barna sine ; høyere kostnader
h-b2-03.2 | Hva ville Anders ha gjort annerledes? | innført forbudet tidligere ; tillatt mobiler igjen ; *spurt elevene først ; ikke informert foreldrene
h-c1-02.1 | Hva tror Lars først? | At faren ikke vil at de skal bo der. ; At taket allerede er reparert. ; *At Silje vil selge hytta. ; At Silje vil bruke hytta alene.
h-c1-02.2 | Hva foreslår Silje? | *å leie ut hytta deler av året ; å rive hytta ; å flytte inn der ; å la alt være som det er
h-c1-03.1 | Hva var problemet med brevet? | Det inneholdt et avslag. ; *Den gode nyheten kom først på side to. ; Det kom fram for sent. ; Det var fullt av skrivefeil.
h-c1-03.2 | Hva endret seg etter at brevet var skrevet om? | Det kom flere søknader. ; Brevene ble lengre. ; *Bare halvparten så mange ringte. ; Reglene ble enklere.
`;

interface Entry {
  question: string;
  options: string[];
  correct: number;
}

export const QUESTIONS_NO: ReadonlyMap<string, Entry> = new Map(
  LINES.trim()
    .split('\n')
    .map((line) => {
      const [id, question, list] = line.split(' | ').map((x) => x.trim()) as [string, string, string];
      const marked = list.split(' ; ').map((x) => x.trim());
      return [id, { question, options: marked.map((o) => o.replace(/^\*/, '')), correct: marked.findIndex((o) => o.startsWith('*')) }] as const;
    }),
);

/** Puts the Norwegian question first and keeps the previous one as translation. */
export function inNorwegian(ex: RawExercise): RawExercise {
  const no = QUESTIONS_NO.get(ex.id);
  if (!no) return ex;
  const p = ex.payload as { question: string; options: string[] };
  const right = (ex.solution as { correctIndex?: number }).correctIndex;
  if (ex.type !== 'multiple_choice' || p.options.length !== no.options.length || right !== no.correct) throw new Error(`Norwegische Frage passt nicht zur Übung ${ex.id}`);
  return { ...ex, payload: { ...ex.payload, question: no.question, options: no.options, translation: { question: p.question, options: p.options } } };
}
