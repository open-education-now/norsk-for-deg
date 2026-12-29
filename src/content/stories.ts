/**
 * Stories from B1 upwards (0.25.0): longer reading texts that get gradually harder, with comprehension questions,
 * clickable words and recordings. Written editorially for this app; review by a native speaker recommended
 * (included in the review document). Questions use the same checking as the Norskprøve training (domain/exam.ts).
 */
import { mixOptions } from '../domain/text.ts';
import type { ExamQuestion } from './norskprove.ts';

export interface Story {
  id: string;
  level: 'B1' | 'B2' | 'C1';
  title: string;
  /** German one-line teaser (translated in the app) */
  teaser: string;
  text: string;
  questions: ExamQuestion[];
}

const q = (id: string, text: string, options: string[], correct: number): ExamQuestion => ({ id, q: text, ...mixOptions(options, correct, id) });

export const STORIES: Story[] = [
  {
    id: 'st-b1-1',
    level: 'B1',
    title: 'Den første vinteren',
    teaser: 'Amira erlebt ihren ersten Winter in Tromsø – und lernt, warum man sich auf die Dunkelheit vorbereiten muss.',
    text: 'Da Amira flyttet til Tromsø i oktober, hadde hun aldri sett snø. Hun hadde hørt om mørketiden, men hun trodde ikke at det ville være så vanskelig.\nI desember stod hun opp i mørket og gikk hjem fra jobb i mørket. Hun ble trøtt og lei seg, og hun savnet sola hjemme. En dag spurte kollegaen hennes, Tone, om hun ville bli med på ski.\n«Jeg kan ikke gå på ski», sa Amira.\n«Det er ikke farlig», svarte Tone. «Vi går i lysløypa, og jeg lærer deg.»\nDen første turen var ikke lett. Amira falt mange ganger, og hun ble våt og kald. Men da de stod på toppen av bakken, begynte himmelen plutselig å lyse grønt. Det var nordlyset.\nEtter det gikk Amira på ski to ganger i uka. Hun kjøpte en lampe som gir dagslys, og hun begynte å invitere venner hjem på middag. Da sola kom tilbake i januar, stod hele byen ute og så på den. Amira også.',
    questions: [
      q('st-b1-1-1', 'Hvordan opplevde Amira mørketiden først?', ['Hun syntes den var koselig.', 'Hun ble trøtt og lei seg.', 'Hun merket ingen forskjell.', 'Hun flyttet hjem igjen.'], 1),
      q('st-b1-1-2', 'Hva skjedde på den første skituren?', ['Amira gikk veldig fort.', 'De så nordlyset.', 'Tone ble skadet.', 'Det var helt lyst ute.'], 1),
      q('st-b1-1-3', 'Hva gjorde Amira for å få det bedre?', ['Hun sluttet på jobben.', 'Hun gikk på ski, kjøpte en lampe og inviterte venner.', 'Hun reiste til Syden.', 'Hun sov mer om dagen.'], 1),
    ],
  },
  {
    id: 'st-b1-2',
    level: 'B1',
    title: 'Nabokrangelen',
    teaser: 'Ein Streit um einen Baum im Garten – und eine unerwartete Lösung.',
    text: 'Jon og fru Pedersen hadde vært naboer i tolv år, men de hadde nesten aldri snakket sammen. Mellom hagene deres stod et stort epletre, og hver høst falt eplene ned på Jons plen.\nEn dag ble Jon sint. Han skrev et brev og la det i postkassen til fru Pedersen: «Treet ditt ødelegger plenen min. Kan du felle det?»\nDagen etter ringte det på døra. Det var fru Pedersen, med en kurv full av epler.\n«Mannen min plantet det treet da vi giftet oss», sa hun. «Han døde for to år siden. Jeg klarer ikke å felle det.»\nJon visste ikke hva han skulle si. Han hadde ikke visst at hun var alene.\n«Hva om jeg plukker eplene før de faller?» sa han til slutt. «Så kan vi lage eplemost sammen.»\nDen høsten laget de tretti flasker eplemost. Noen ga de bort til de andre naboene, og de inviterte alle til grillfest i oktober. Nå snakker hele gata sammen.',
    questions: [
      q('st-b1-2-1', 'Hvorfor ble Jon sint?', ['Fru Pedersen spilte høy musikk.', 'Eplene falt ned på plenen hans.', 'Treet tok lyset fra huset.', 'Fru Pedersen parkerte feil.'], 1),
      q('st-b1-2-2', 'Hvorfor ville ikke fru Pedersen felle treet?', ['Det var for dyrt.', 'Mannen hennes hadde plantet det.', 'Hun liker å lage syltetøy.', 'Kommunen hadde forbudt det.'], 1),
      q('st-b1-2-3', 'Hvordan løste de problemet?', ['Jon flyttet.', 'De felte treet sammen.', 'Jon plukket eplene, og de laget most sammen.', 'De bygde et høyt gjerde.'], 2),
    ],
  },
  {
    id: 'st-b2-1',
    level: 'B2',
    title: 'Intervjuet',
    teaser: 'Ein Vorstellungsgespräch, das ganz anders läuft als geplant.',
    text: 'Samir hadde forberedt seg i flere uker. Han hadde lest alt han fant om firmaet, øvd på typiske spørsmål foran speilet og kjøpt en ny skjorte. Stillingen som ingeniør i Bergen var akkurat det han hadde drømt om siden han kom til Norge.\nLikevel gikk alt galt den morgenen. Toget ble innstilt, og bussen han tok i stedet, satt fast i kø. Han kom tjue minutter for sent, svett og andpusten.\nIntervjuet ble ledet av en kvinne i femtiårene, som presenterte seg som Ragnhild. Samir beklaget flere ganger, men hun bare smilte.\n«Hvordan løste du problemet da toget ble innstilt?» spurte hun.\nSamir fortalte ærlig om bussen, om køen og om at han hadde ringt resepsjonen for å si fra. Han hadde også brukt ventetiden til å lese gjennom tegningene han hadde fått tilsendt.\n«Det er akkurat sånne situasjoner du kommer til å havne i hos oss», sa Ragnhild. «Prosjekter blir sjelden som planlagt. Det viktigste er hvordan man håndterer det.»\nTo dager senere fikk Samir en telefon. Han hadde fått jobben.',
    questions: [
      q('st-b2-1-1', 'Hvorfor kom Samir for sent?', ['Han forsov seg.', 'Toget ble innstilt, og bussen satt fast i kø.', 'Han gikk feil vei.', 'Intervjuet ble flyttet.'], 1),
      q('st-b2-1-2', 'Hva ble Ragnhild mest interessert i?', ['Skjorta hans.', 'Hvordan han håndterte problemet.', 'Hvor han kom fra.', 'Karakterene hans.'], 1),
      q('st-b2-1-3', 'Hva er budskapet i historien?', ['Man må alltid være presis.', 'Det viktigste er hvordan man møter uventede problemer.', 'Man bør ikke ta tog i Bergen.', 'Forberedelse er unødvendig.'], 1),
    ],
  },
  {
    id: 'st-b2-2',
    level: 'B2',
    title: 'Hytta',
    teaser: 'Drei Geschwister müssen entscheiden, was mit der Hütte ihrer Eltern geschieht.',
    text: 'Etter at moren døde, stod søsknene Eva, Henrik og Mari overfor et vanskelig valg: Hva skulle de gjøre med hytta ved Mjøsa?\nHenrik, som bodde i Oslo og hadde tre barn, ville beholde den. «Det er der vi har alle minnene våre», sa han. Eva, som bodde i London, var mer praktisk. Hun brukte hytta nesten aldri, og hun syntes det var urettferdig å betale for vedlikehold av noe hun ikke brukte. Mari visste ikke hva hun mente. Hun var glad i hytta, men hun hadde dårlig råd.\nDiskusjonene ble stadig mer anspente. Gamle konflikter fra barndommen dukket opp igjen, og en kveld la Eva på i sinne midt i en telefonsamtale.\nTil slutt var det Mari som foreslo en løsning: Henrik kunne kjøpe Evas del, mens Mari beholdt sin og betalte for vedlikeholdet ved å leie ut hytta noen uker om sommeren. Eva skulle få komme dit når hun ville.\nDen første sommeren etter avtalen kom Eva hjem fra London. Hun ble på hytta i tre uker – lenger enn hun hadde vært der på tjue år.',
    questions: [
      q('st-b2-2-1', 'Hvorfor ville Eva selge?', ['Hun trengte penger til et hus.', 'Hun brukte hytta nesten aldri.', 'Hun likte ikke Mjøsa.', 'Hun var uvenner med Mari.'], 1),
      q('st-b2-2-2', 'Hva gjorde diskusjonene vanskelige?', ['Gamle konflikter fra barndommen kom tilbake.', 'Hytta var i dårlig stand.', 'Ingen ville ha hytta.', 'Advokaten krevde mye penger.'], 0),
      q('st-b2-2-3', 'Hva viser slutten av historien?', ['At Eva angret på avtalen.', 'At Eva fikk et nytt forhold til hytta.', 'At hytta ble solgt.', 'At søsknene ikke snakker sammen lenger.'], 1),
    ],
  },
  {
    id: 'st-c1-1',
    level: 'C1',
    title: 'Oversetteren',
    teaser: 'Eine Dolmetscherin zwischen zwei Sprachen – und zwischen zwei Loyalitäten.',
    text: 'I femten år hadde Leila arbeidet som tolk ved sykehuset, og hun hadde for lengst lært seg å holde sine egne følelser på avstand. Tolkens oppgave er å formidle, ikke å mene, hadde hun lært på kurset, og hun hadde fulgt denne regelen til punkt og prikke.\nMen samtalen den tirsdagen var annerledes. Den eldre mannen foran henne var fra den samme byen som hun selv, og dialekten hans vekket minner hun trodde var begravet. Da legen forklarte at behandlingen ikke lenger virket, nølte Leila et øyeblikk. Ordene var enkle å oversette, men hun visste at de i mannens kultur sjelden ble sagt så direkte.\nHun valgte å oversette nøyaktig. Mannen satt lenge stille. Så takket han henne – ikke legen, men henne – for at hun ikke hadde pyntet på sannheten.\nPå vei hjem tenkte Leila på hvor tynn grensen er mellom å formidle og å forme. Hvert ordvalg er et valg, selv når man tror man bare er et ekko. Kanskje, tenkte hun, er nøytralitet mindre et faktum enn en daglig beslutning.',
    questions: [
      q('st-c1-1-1', 'Hvilken regel hadde Leila fulgt i arbeidet?', ['At hun skulle trøste pasientene.', 'At tolken skal formidle, ikke mene.', 'At hun skulle forkorte vanskelige beskjeder.', 'At hun bare skulle tolke for folk fra hjembyen.'], 1),
      q('st-c1-1-2', 'Hvorfor nølte Leila?', ['Hun forstod ikke legen.', 'Hun visste at slike beskjeder sjelden ble gitt så direkte i mannens kultur.', 'Hun var syk selv.', 'Mannen snakket en dialekt hun ikke kjente.'], 1),
      q('st-c1-1-3', 'Hva innser Leila på slutten?', ['At hun bør slutte som tolk.', 'At nøytralitet er noe man må velge hver dag.', 'At legen gjorde en feil.', 'At oversettelse er en enkel teknisk oppgave.'], 1),
    ],
  },
  {
    id: 'st-c1-2',
    level: 'C1',
    title: 'Algoritmen',
    teaser: 'Ein Datenanalyst entdeckt, was die Zahlen über eine Kleinstadt verraten – und was nicht.',
    text: 'Da kommunen ansatte Jørgen for å «effektivisere» tjenestene, fikk han tilgang til mer data enn han noen gang hadde sett: busspassasjerer, søknader om hjemmehjelp, besøk på biblioteket. Oppdraget var tilsynelatende enkelt – å finne ut hvor pengene ga minst effekt.\nModellen hans pekte raskt på biblioteksfilialen i Nordbyen. Utlånstallene hadde falt jevnt i ti år, og kostnadene per lån var de høyeste i kommunen. Konklusjonen syntes åpenbar.\nLikevel valgte Jørgen å tilbringe en ettermiddag der før han leverte rapporten. Han fant ingen travel utlånsskranke, men en lesesal full av ungdom som gjorde lekser, eldre som fikk hjelp med digitale skjemaer, og en språkkafé der to av deltakerne nettopp hadde fått jobb.\nIngenting av dette fantes i dataene, for ingenting av det ble registrert som utlån.\nRapporten han leverte, var annerledes enn planlagt. Han anbefalte ikke å legge ned filialen, men å begynne å måle det som faktisk skjedde der. «Det vi ikke teller, risikerer vi å miste», skrev han. Politikerne var uenige om konklusjonen, men alle var enige om at spørsmålet var verdt å stille.',
    questions: [
      q('st-c1-2-1', 'Hva viste modellen til Jørgen?', ['At filialen i Nordbyen var svært billig.', 'At filialen i Nordbyen ga lite igjen for pengene.', 'At bussene var for fulle.', 'At hjemmehjelpen burde legges ned.'], 1),
      q('st-c1-2-2', 'Hvorfor stemte ikke dataene med virkeligheten?', ['Fordi tallene var feil skrevet inn.', 'Fordi viktige aktiviteter ikke ble registrert som utlån.', 'Fordi biblioteket hadde stengt.', 'Fordi Jørgen hadde brukt feil modell.'], 1),
      q('st-c1-2-3', 'Hva betyr «Det vi ikke teller, risikerer vi å miste»?', ['Man bør slutte å måle ting.', 'Verdier som ikke måles, kan lett bli oversett og forsvinne.', 'Alle tall er upålitelige.', 'Biblioteket må telle bøkene oftere.'], 1),
    ],
  },
];
