/**
 * More lessons (0.14.0) for the previously thinner levels B1–C1, each at the end of the level:
 * kindergarten & school (B1), working life & rights (B2), dialects & written languages (C1).
 * Facts deliberately kept general (as of 2026); a review by a Norwegian teacher is recommended.
 */
import { exercises, vocab, WRONG_PLACE } from './builders.ts';
import type { VocabItem } from './schema.ts';

const READ = 'Leseverstehen: Wähle die richtige Antwort.';

// ───────────────────────── b1-07 Kindergarten & school ─────────────────────────
const vs = vocab('b1-07', 'B1', 'Kindergarten & Schule');
export const vocabB1_07: VocabItem[] = [
  vs('barnehage', 'subst', 'm', 'Kindergarten, Kita', { forms: ['en barnehage', 'barnehagen', 'barnehager', 'barnehagene'] }),
  vs('tilvenning', 'subst', 'm', 'Eingewöhnung', { forms: ['en tilvenning', 'tilvenningen'] }),
  vs('å levere', 'verb', null, 'abgeben; (ein Kind) hinbringen', { forms: ['å levere', 'leverer', 'leverte', 'har levert'], ex: [['Jeg leverer barna i barnehagen klokka åtte.', 'Ich bringe die Kinder um acht in den Kindergarten.']] }),
  vs('å hente', 'verb', null, 'abholen', { forms: ['å hente', 'henter', 'hentet', 'har hentet'] }),
  vs('foreldrebetaling', 'subst', 'm', 'Elternbeitrag', { forms: ['en foreldrebetaling', 'foreldrebetalingen'] }),
  vs('søskenmoderasjon', 'subst', 'm', 'Geschwisterermäßigung', { forms: ['en søskenmoderasjon', 'søskenmoderasjonen'] }),
  vs('skolestart', 'subst', 'm', 'Schulbeginn, Einschulung', { forms: ['en skolestart', 'skolestarten'] }),
  vs('barneskole', 'subst', 'm', 'Grundschule (1.–7. Klasse)', { forms: ['en barneskole', 'barneskolen', 'barneskoler', 'barneskolene'] }),
  vs('ungdomsskole', 'subst', 'm', 'Mittelstufe (8.–10. Klasse)', { forms: ['en ungdomsskole', 'ungdomsskolen', 'ungdomsskoler', 'ungdomsskolene'] }),
  vs('videregående skole', 'phrase', null, 'weiterführende Schule (11.–13. Klasse)'),
  vs('skolefritidsordning', 'subst', 'm', 'Schulbetreuung vor/nach dem Unterricht (SFO)', { forms: ['en skolefritidsordning', 'skolefritidsordningen'] }),
  vs('påmelding', 'subst', 'm', 'Anmeldung', { forms: ['en påmelding', 'påmeldingen', 'påmeldinger', 'påmeldingene'] }),
  vs('foreldremøte', 'subst', 'n', 'Elternabend', { forms: ['et foreldremøte', 'foreldremøtet', 'foreldremøter', 'foreldremøtene'] }),
  vs('kontaktlærer', 'subst', 'm', 'Klassenlehrer(in)', { forms: ['en kontaktlærer', 'kontaktlæreren', 'kontaktlærere', 'kontaktlærerne'] }),
  vs('rektor', 'subst', 'm', 'Schulleiter(in)', { forms: ['en rektor', 'rektoren', 'rektorer', 'rektorene'] }),
  vs('foresatt', 'subst', 'm', 'Erziehungsberechtigte(r)', { forms: ['en foresatt', 'den foresatte', 'foresatte', 'de foresatte'] }),
  vs('utviklingssamtale', 'subst', 'm', 'Entwicklungsgespräch (Eltern–Lehrkraft)', { forms: ['en utviklingssamtale', 'utviklingssamtalen', 'utviklingssamtaler', 'utviklingssamtalene'] }),
  vs('ukeplan', 'subst', 'm', 'Wochenplan', { forms: ['en ukeplan', 'ukeplanen', 'ukeplaner', 'ukeplanene'] }),
  vs('lekse', 'subst', 'f', 'Hausaufgabe', { forms: ['ei lekse / en lekse', 'leksa / leksen', 'lekser', 'leksene'] }),
  vs('karakter', 'subst', 'm', 'Note (Schule)', { forms: ['en karakter', 'karakteren', 'karakterer', 'karakterene'] }),
  vs('fravær', 'subst', 'n', 'Fehlzeit, Abwesenheit', { forms: ['et fravær', 'fraværet'] }),
  vs('friminutt', 'subst', 'n', 'Pause (in der Schule)', { forms: ['et friminutt', 'friminuttet', 'friminutt', 'friminuttene'] }),
  vs('klassekamerat', 'subst', 'm', 'Klassenkamerad(in)', { forms: ['en klassekamerat', 'klassekameraten', 'klassekamerater', 'klassekameratene'] }),
  vs('skolesekk', 'subst', 'm', 'Schulranzen', { forms: ['en skolesekk', 'skolesekken', 'skolesekker', 'skolesekkene'] }),
];

const es = exercises({ prefix: 'b1-07', level: 'B1', skillId: 'b1.school', objective: 'Kindergarten und Schule in Norwegen verstehen und mit Lehrkräften kommunizieren', lessonId: 'b1-07' });

export const lessonB1_07 = {
  id: 'b1-07',
  level: 'B1',
  order: 27,
  title: 'Barnehage og skole',
  subtitle: 'Kita, Schulsystem, Elterngespräche',
  topic: 'Kindergarten & Schule',
  skillIds: ['b1.school', 'g.relative'],
  objectives: ['Das norwegische Schulsystem in Grundzügen kennen', 'Mitteilungen von Kindergarten und Schule verstehen', 'Mit Lehrkräften über das eigene Kind sprechen'],
  prerequisiteIds: ['b1-06'],
  estimatedMinutes: 30,
  intro: [
    { heading: 'Kindergarten', body: 'Die meisten Kinder gehen ab etwa einem Jahr in den „barnehage“. Am Anfang steht die „tilvenning“ (Eingewöhnung). Es gibt einen Elternbeitrag („foreldrebetaling“) mit Höchstpreis; bei mehreren Kindern gibt es „søskenmoderasjon“, bei geringem Einkommen eine Ermäßigung.' },
    { heading: 'Schulsystem', body: 'Schulbeginn ist in dem Jahr, in dem das Kind sechs wird. **Barneskole** (1.–7. Klasse) → **ungdomsskole** (8.–10.) → meist **videregående skole** (drei Jahre). Noten („karakterer“) gibt es erst ab der „ungdomsskole“.' },
    { heading: 'Kontakt mit der Schule', body: 'Wichtig sind der „kontaktlærer“ (Klassenlehrer), das „foreldremøte“ (Elternabend) und die „utviklingssamtale“ (Gespräch über die Entwicklung des Kindes, meist zweimal im Jahr). Fehlzeiten („fravær“) meldet man am selben Morgen.' },
    { heading: 'Hinbringen und abholen', body: '„Å levere“ = (ein Kind) hinbringen, „å hente“ = abholen: „Jeg leverer klokka åtte og henter klokka fire.“ Für die Erklärung, wer was tut, helfen Relativsätze: „Kontaktlæreren er den **som** har ansvar for klassen.“' },
  ],
  examples: [
    { no: 'Hvem henter Nora i dag?', de: 'Wer holt Nora heute ab?' },
    { no: 'Sønnen min er syk og kommer ikke på skolen i dag.', de: 'Mein Sohn ist krank und kommt heute nicht in die Schule.' },
    { no: 'Når er neste foreldremøte?', de: 'Wann ist der nächste Elternabend?' },
    { no: 'Kan vi avtale en utviklingssamtale neste uke?', de: 'Können wir nächste Woche ein Entwicklungsgespräch vereinbaren?' },
    { no: 'Leksene står på ukeplanen.', de: 'Die Hausaufgaben stehen auf dem Wochenplan.' },
  ],
  reading: {
    title: 'Nora begynner på skolen',
    text: 'Nora er fem år og går i barnehage i Bodø. Hun har gått der siden hun var ett år. De første ukene hadde hun tilvenning: Pappa Jonas var med henne noen timer hver dag, til hun ble trygg på de voksne og de andre barna. Nå leverer han henne hver morgen klokka åtte og henter henne klokka fire.\n\nTil høsten skal Nora begynne på skolen. I Norge begynner barna på barneskolen det året de fyller seks. Barneskolen varer i sju år, og etterpå kommer tre år på ungdomsskolen. De fleste fortsetter på videregående skole.\n\nI vår fikk Jonas et brev om skolestart og en påmelding til SFO, skolefritidsordningen. Der kan Nora være før og etter skoletid mens foreldrene jobber. Barnehagen og SFO koster penger, men familier med lav inntekt kan få redusert foreldrebetaling, og har man flere barn, får man søskenmoderasjon.\n\nPå det første foreldremøtet møtte Jonas kontaktlæreren og rektoren. Kontaktlæreren forklarte at elevene får en ukeplan med lekser hver mandag. Karakterer får de først på ungdomsskolen. To ganger i året har foreldrene en utviklingssamtale med kontaktlæreren, der de snakker om hvordan barnet har det faglig og sosialt. Hvis Nora er syk, må de melde fravær samme morgen.\n\nNora gleder seg mest til friminuttene og til å få en egen skolesekk. «Kanskje bestevenninna mi fra barnehagen blir klassekameraten min», sier hun.',
    translation: 'Nora ist fünf Jahre alt und geht in Bodø in den Kindergarten. Sie geht dort hin, seit sie ein Jahr alt war. In den ersten Wochen hatte sie Eingewöhnung: Papa Jonas war jeden Tag einige Stunden bei ihr, bis sie den Erwachsenen und den anderen Kindern vertraute. Jetzt bringt er sie jeden Morgen um acht hin und holt sie um vier ab.\n\nIm Herbst kommt Nora in die Schule. In Norwegen kommen die Kinder in dem Jahr in die Grundschule, in dem sie sechs werden. Die Grundschule dauert sieben Jahre, danach kommen drei Jahre Mittelstufe. Die meisten gehen weiter auf die weiterführende Schule.\n\nIm Frühjahr bekam Jonas einen Brief zum Schulbeginn und eine Anmeldung für die SFO, die Schulbetreuung. Dort kann Nora vor und nach dem Unterricht sein, während die Eltern arbeiten. Kindergarten und SFO kosten Geld, aber Familien mit geringem Einkommen können einen ermäßigten Elternbeitrag bekommen, und hat man mehrere Kinder, bekommt man eine Geschwisterermäßigung.\n\nBeim ersten Elternabend traf Jonas die Klassenlehrerin und den Schulleiter. Die Klassenlehrerin erklärte, dass die Schüler jeden Montag einen Wochenplan mit Hausaufgaben bekommen. Noten bekommen sie erst in der Mittelstufe. Zweimal im Jahr haben die Eltern ein Entwicklungsgespräch mit der Klassenlehrerin, in dem sie darüber sprechen, wie es dem Kind fachlich und sozial geht. Wenn Nora krank ist, müssen sie die Fehlzeit am selben Morgen melden.\n\nNora freut sich am meisten auf die Pausen und darauf, einen eigenen Schulranzen zu bekommen. „Vielleicht wird meine beste Freundin aus dem Kindergarten meine Klassenkameradin“, sagt sie.',
  },
  vocabularyIds: vocabB1_07.map((v) => v.id),
  grammarTopicIds: [],
  exercises: [
    es.pairs(
      [
        ['barnehage', 'Kindergarten'],
        ['rektor', 'Schulleiter(in)'],
        ['lekse', 'Hausaufgabe'],
        ['friminutt', 'Schulpause'],
        ['fravær', 'Fehlzeit'],
      ],
      { why: 'Wörter aus Elternbriefen und Gesprächen mit der Schule.' },
    ),
    es.mc('Wann kommen Kinder in Norwegen in die Schule?', ['mit fünf Jahren', 'in dem Jahr, in dem sie sechs werden', 'mit sieben Jahren', 'wenn die Eltern es wünschen'], 1, { why: '„I Norge begynner barna på barneskolen det året de fyller seks.“' }),
    es.cloze('Jonas ___ Nora i barnehagen klokka fire.', [['henter']], { why: 'Am Nachmittag holt man das Kind ab: å hente → henter.', cat: 'verb_present' }, ['henter', 'leverer', 'melder'], 'Es ist Nachmittag, der Kindergartentag ist zu Ende. Wähle das passende Wort aus der Wortliste für die Lücke.'),
    es.cloze('Om morgenen ___ han henne i barnehagen.', [['leverer']], { why: 'Morgens bringt man das Kind hin: å levere → leverer.', cat: 'verb_present' }, ['leverer', 'henter', 'lærer'], 'Der Kindergartentag beginnt. Wähle das passende Wort aus der Wortliste für die Lücke.'),
    es.toNo('Mein Sohn ist heute krank.', ['Sønnen min er syk i dag.', 'Min sønn er syk i dag.', 'I dag er sønnen min syk.'], { why: 'mein Sohn = sønnen min (oder: min sønn).', cat: 'possessive' }),
    es.toDe('Elevene får en ukeplan med lekser hver mandag.', ['Die Schüler bekommen jeden Montag einen Wochenplan mit Hausaufgaben.', 'Die Schülerinnen und Schüler bekommen jeden Montag einen Wochenplan mit Hausaufgaben.', 'Die Schüler erhalten jeden Montag einen Wochenplan mit Hausaufgaben.'], { why: 'ukeplan = Wochenplan, lekser = Hausaufgaben.' }),
    es.order('Kontaktlæreren er den som har ansvar for klassen', { also: ['Den som har ansvar for klassen, er kontaktlæreren'], translation: 'Die Klassenlehrerin ist diejenige, die für die Klasse verantwortlich ist.', why: 'Relativsatz mit „som“; „den som“ = derjenige, der.', skill: 'g.relative', cat: 'subordinate_clause' }),
    es.findError('Nora gleder seg til å få en egen skolesekken', 8, 'skolesekk', { why: 'Nach „en egen“ steht die unbestimmte Form: en egen skolesekk.', cat: 'definite_form' }),
    es.mc('Lies „Nora begynner på skolen“. Was machte Jonas während der Eingewöhnung?', ['Er war jeden Tag einige Stunden mit Nora im Kindergarten.', 'Er brachte sie nur morgens hin.', 'Er nahm ein Jahr Elternzeit.', 'Er sprach mit dem Schulleiter.'], 0, { why: '„Pappa Jonas var med henne noen timer hver dag …“', area: 'reading' }, READ),
    es.mc('Lies „Nora begynner på skolen“. Ab wann gibt es Noten?', ['ab der ersten Klasse', 'erst in der Mittelstufe (ungdomsskole)', 'gar nicht', 'erst in der videregående skole'], 1, { why: '„Karakterer får de først på ungdomsskolen.“', area: 'reading' }, READ),
    es.mc('Lies „Nora begynner på skolen“. Was ist eine „utviklingssamtale“?', ['ein Gespräch der Eltern mit der Klassenlehrkraft über das Kind', 'eine Prüfung', 'ein Elternabend für alle', 'eine ärztliche Untersuchung'], 0, { why: '„… der de snakker om hvordan barnet har det faglig og sosialt.“', area: 'reading' }, READ),
    es.mc('Was ist die „SFO“?', ['Betreuung vor und nach dem Unterricht', 'ein Schulfach', 'die Elternvertretung', 'eine Sportart'], 0, { why: 'SFO = skolefritidsordning.' }),
    es.toNo('Ich möchte meine Tochter für die SFO anmelden.', ['Jeg vil melde datteren min på SFO.', 'Jeg vil gjerne melde datteren min på SFO.', 'Jeg vil melde på datteren min på SFO.', 'Jeg vil gjerne melde på datteren min på SFO.'], { why: 'anmelden = å melde (på); meine Tochter = datteren min.', diff: 3 }),
  ],
  summary: 'Du kennst jetzt das norwegische Schulsystem und kannst Elternbriefe verstehen, Fehlzeiten melden und mit der Schule über dein Kind sprechen.',
};

// ───────────────────────── b2-06 Working life & rights ─────────────────────────
const vw = vocab('b2-06', 'B2', 'Arbeitsleben & Rechte');
export const vocabB2_06: VocabItem[] = [
  vw('arbeidstaker', 'subst', 'm', 'Arbeitnehmer(in)', { forms: ['en arbeidstaker', 'arbeidstakeren', 'arbeidstakere', 'arbeidstakerne'] }),
  vw('arbeidsmiljøloven', 'phrase', null, 'das Arbeitsumweltgesetz (norwegisches Arbeitsschutz- und Arbeitsrecht)'),
  vw('stillingsprosent', 'subst', 'm', 'Stellenumfang (in Prozent)', { forms: ['en stillingsprosent', 'stillingsprosenten'] }),
  vw('fast ansettelse', 'phrase', null, 'unbefristete Anstellung'),
  vw('vikariat', 'subst', 'n', 'Vertretungsstelle (befristet)', { forms: ['et vikariat', 'vikariatet', 'vikariater', 'vikariatene'] }),
  vw('trakassering', 'subst', 'm', 'Belästigung', { forms: ['en trakassering', 'trakasseringen'] }),
  vw('overtidstillegg', 'subst', 'n', 'Überstundenzuschlag', { forms: ['et overtidstillegg', 'overtidstillegget', 'overtidstillegg', 'overtidstilleggene'] }),
  vw('fagforening', 'subst', 'f', 'Gewerkschaft', { forms: ['ei fagforening / en fagforening', 'fagforeninga / fagforeningen', 'fagforeninger', 'fagforeningene'] }),
  vw('tariffavtale', 'subst', 'm', 'Tarifvertrag', { forms: ['en tariffavtale', 'tariffavtalen', 'tariffavtaler', 'tariffavtalene'] }),
  vw('tillitsvalgt', 'subst', 'm', 'gewählte Vertrauensperson (Gewerkschaft)', { forms: ['en tillitsvalgt', 'den tillitsvalgte', 'tillitsvalgte', 'de tillitsvalgte'] }),
  vw('verneombud', 'subst', 'n', 'Sicherheitsbeauftragte(r)', { forms: ['et verneombud', 'verneombudet', 'verneombud', 'verneombudene'] }),
  vw('HMS', 'phrase', null, 'Gesundheit, Umwelt und Sicherheit (helse, miljø og sikkerhet)'),
  vw('feriepenger', 'subst', 'pl', 'Urlaubsgeld (statt Lohn im Urlaub)', { forms: ['feriepenger', 'feriepengene'] }),
  vw('egenmelding', 'subst', 'm', 'Krankmeldung ohne Attest (Eigenmeldung)', { forms: ['en egenmelding', 'egenmeldingen', 'egenmeldinger', 'egenmeldingene'] }),
  vw('permisjon', 'subst', 'm', 'Freistellung, Beurlaubung', { forms: ['en permisjon', 'permisjonen', 'permisjoner', 'permisjonene'] }),
  vw('foreldrepermisjon', 'subst', 'm', 'Elternzeit', { forms: ['en foreldrepermisjon', 'foreldrepermisjonen'] }),
  vw('å permittere', 'verb', null, 'vorübergehend freistellen (bei Auftragsmangel)', { forms: ['å permittere', 'permitterer', 'permitterte', 'har permittert'] }),
  vw('permittering', 'subst', 'm', 'vorübergehende Freistellung', { forms: ['en permittering', 'permitteringen', 'permitteringer', 'permitteringene'] }),
  vw('oppsigelse', 'subst', 'm', 'Kündigung', { forms: ['en oppsigelse', 'oppsigelsen', 'oppsigelser', 'oppsigelsene'] }),
  vw('oppsigelsestid', 'subst', 'm', 'Kündigungsfrist', { forms: ['en oppsigelsestid', 'oppsigelsestiden'] }),
  vw('å si opp', 'phrase', null, 'kündigen', { ex: [['Hun sa opp stillingen sin i mars.', 'Sie kündigte ihre Stelle im März.']] }),
  vw('likelønn', 'subst', 'm', 'gleicher Lohn für gleichwertige Arbeit', { forms: ['en likelønn', 'likelønnen'] }),
  vw('diskriminering', 'subst', 'm', 'Diskriminierung', { forms: ['en diskriminering', 'diskrimineringen'] }),
  vw('å varsle', 'verb', null, '(Missstände) melden', { forms: ['å varsle', 'varsler', 'varslet', 'har varslet'] }),
  vw('varsling', 'subst', 'm', 'Meldung von Missständen (Whistleblowing)', { forms: ['en varsling', 'varslingen', 'varslinger', 'varslingene'] }),
];

const ew = exercises({ prefix: 'b2-06', level: 'B2', skillId: 'b2.worklife', objective: 'Rechte und Pflichten im norwegischen Arbeitsleben verstehen und ansprechen', lessonId: 'b2-06' });

export const lessonB2_06 = {
  id: 'b2-06',
  level: 'B2',
  order: 33,
  title: 'Arbeidsliv og rettigheter',
  subtitle: 'Vertrag, Arbeitszeit, Gewerkschaft, Kündigung',
  topic: 'Arbeitsleben & Rechte',
  skillIds: ['b2.worklife', 'g.hypothetical'],
  objectives: ['Arbeitsvertrag und Arbeitszeitregeln verstehen', 'Gewerkschaft, Vertrauensperson und Sicherheitsbeauftragte kennen', 'Über Urlaub, Krankheit und Kündigung sprechen'],
  prerequisiteIds: ['b2-05'],
  estimatedMinutes: 35,
  intro: [
    { heading: 'Vertrag und Arbeitszeit', body: 'Jede Anstellung braucht einen schriftlichen Arbeitsvertrag mit „stillingsprosent“, „arbeidstid“, Lohn und „oppsigelsestid“. Nach dem „arbeidsmiljøloven“ beträgt die normale Arbeitszeit höchstens 9 Stunden am Tag und 40 in der Woche; für Überstunden gibt es mindestens **40 %** Zuschlag.' },
    { heading: 'Gewerkschaft und Tarif', body: 'Viele Beschäftigte sind in einer „fagforening“. Löhne werden oft in einer „tariffavtale“ geregelt. Einen allgemeinen gesetzlichen Mindestlohn gibt es nicht, aber in einigen Branchen (z. B. Bau, Reinigung) gelten Tarifverträge für alle. Ansprechpartner im Betrieb: „tillitsvalgt“ und „verneombud“ (HMS).' },
    { heading: 'Urlaub und Krankheit', body: 'Statt Lohn im Urlaub gibt es „feriepenger“ – mindestens 10,2 % des Vorjahreslohns, meist im Juni ausgezahlt. Bei Krankheit reicht oft eine „egenmelding“ für bis zu drei Tage am Stück, danach braucht man eine „sykemelding“.' },
    { heading: 'Kündigung', body: 'Eine Kündigung durch den Arbeitgeber muss schriftlich und sachlich begründet sein. Die gesetzliche Kündigungsfrist ist mindestens ein Monat. „Permittering“ ist eine vorübergehende Freistellung, wenn Aufträge fehlen. Für Abwägungen helfen Konditionalsätze: „**Hadde** jeg visst det, **ville** jeg ha sagt fra.“' },
  ],
  examples: [
    { no: 'Står oppsigelsestiden i arbeidskontrakten?', de: 'Steht die Kündigungsfrist im Arbeitsvertrag?' },
    { no: 'Jeg jobbet to timer overtid i går.', de: 'Ich habe gestern zwei Überstunden gemacht.' },
    { no: 'Hvem er tillitsvalgt her?', de: 'Wer ist hier die Vertrauensperson?' },
    { no: 'Jeg er syk og bruker egenmelding i dag.', de: 'Ich bin krank und melde mich heute per Eigenmeldung krank.' },
    { no: 'Hadde jeg visst det, ville jeg ha sagt fra.', de: 'Hätte ich das gewusst, hätte ich Bescheid gesagt.' },
  ],
  reading: {
    title: 'Rettigheter på jobben',
    text: 'Da Sigrun begynte som tømrer i et byggefirma i Trondheim, inviterte den tillitsvalgte, Ole, henne på kaffe. «Det er lurt å kjenne rettighetene sine», sa han og la en kopi av arbeidsmiljøloven på bordet.\n\nOle forklarte at alle arbeidstakere skal ha en skriftlig arbeidskontrakt. Der står blant annet stillingsprosent, arbeidstid, lønn og oppsigelsestid. Sigrun har fast ansettelse i hundre prosents stilling, men firmaet har også noen vikariater, for eksempel når noen har foreldrepermisjon.\n\nDen alminnelige arbeidstiden er etter loven høyst ni timer per dag og 40 timer i uka. Jobber man mer, er det overtid, og da skal man ha et overtidstillegg på minst 40 prosent. Hvor mye man tjener, avtales ofte i en tariffavtale mellom fagforeningen og arbeidsgiverne. Norge har ingen generell minstelønn, men i noen bransjer, blant annet byggebransjen, gjelder tariffavtalen for alle.\n\nHvert år har man rett på ferie, og i stedet for vanlig lønn i ferien får man feriepenger. De utgjør minst 10,2 prosent av lønnen året før og utbetales vanligvis i juni. Blir man syk, kan man som regel bruke egenmelding i inntil tre dager av gangen. Varer sykdommen lenger, trenger man sykemelding fra legen.\n\nOle snakket også om sikkerhet. Verneombudet passer på HMS – helse, miljø og sikkerhet – og alle har plikt til å si fra om farlige forhold. Ser man kritikkverdige forhold, som diskriminering eller trakassering, har man rett til å varsle, og arbeidsgiveren har ikke lov til å straffe den som varsler. Prinsippet om likelønn betyr at kvinner og menn skal ha samme lønn for arbeid av lik verdi.\n\n«Hva skjer hvis firmaet får for få oppdrag?» spurte Sigrun. Ole forklarte at arbeidsgiveren da kan permittere de ansatte midlertidig. En oppsigelse må derimot være skriftlig og saklig begrunnet, og vil man si opp selv, må man vanligvis jobbe ut oppsigelsestiden, som etter loven er minst én måned.\n\nEtter samtalen meldte Sigrun seg inn i fagforeningen. «Det føles tryggere å ha noen i ryggen», sa hun.',
    translation: 'Als Sigrun als Zimmerin in einer Baufirma in Trondheim anfing, lud die Vertrauensperson, Ole, sie auf einen Kaffee ein. „Es ist klug, seine Rechte zu kennen“, sagte er und legte eine Kopie des Arbeitsumweltgesetzes auf den Tisch.\n\nOle erklärte, dass alle Arbeitnehmer einen schriftlichen Arbeitsvertrag haben müssen. Darin stehen unter anderem Stellenumfang, Arbeitszeit, Lohn und Kündigungsfrist. Sigrun ist unbefristet in Vollzeit angestellt, aber die Firma hat auch einige Vertretungsstellen, zum Beispiel wenn jemand in Elternzeit ist.\n\nDie normale Arbeitszeit beträgt laut Gesetz höchstens neun Stunden am Tag und 40 Stunden in der Woche. Arbeitet man mehr, sind das Überstunden, und dann bekommt man einen Zuschlag von mindestens 40 Prozent. Wie viel man verdient, wird oft in einem Tarifvertrag zwischen Gewerkschaft und Arbeitgebern vereinbart. Norwegen hat keinen allgemeinen Mindestlohn, aber in einigen Branchen, unter anderem im Baugewerbe, gilt der Tarifvertrag für alle.\n\nJedes Jahr hat man Anspruch auf Urlaub, und statt des normalen Lohns im Urlaub bekommt man Urlaubsgeld. Es beträgt mindestens 10,2 Prozent des Lohns aus dem Vorjahr und wird meist im Juni ausgezahlt. Wird man krank, kann man sich in der Regel bis zu drei Tage am Stück selbst krankmelden. Dauert die Krankheit länger, braucht man eine Krankschreibung vom Arzt.\n\nOle sprach auch über Sicherheit. Der Sicherheitsbeauftragte achtet auf Gesundheit, Umwelt und Sicherheit, und alle sind verpflichtet, gefährliche Zustände zu melden. Sieht man kritikwürdige Zustände wie Diskriminierung oder Belästigung, hat man das Recht, sie zu melden, und der Arbeitgeber darf die Person, die meldet, nicht bestrafen. Das Prinzip der Lohngleichheit bedeutet, dass Frauen und Männer für gleichwertige Arbeit den gleichen Lohn bekommen sollen.\n\n„Was passiert, wenn die Firma zu wenige Aufträge bekommt?“, fragte Sigrun. Ole erklärte, dass der Arbeitgeber die Beschäftigten dann vorübergehend freistellen kann. Eine Kündigung muss dagegen schriftlich und sachlich begründet sein, und will man selbst kündigen, muss man normalerweise die Kündigungsfrist ausarbeiten, die laut Gesetz mindestens einen Monat beträgt.\n\nNach dem Gespräch trat Sigrun in die Gewerkschaft ein. „Es fühlt sich sicherer an, jemanden im Rücken zu haben“, sagte sie.',
  },
  vocabularyIds: vocabB2_06.map((v) => v.id),
  grammarTopicIds: [],
  exercises: [
    ew.pairs(
      [
        ['fagforening', 'Gewerkschaft'],
        ['tillitsvalgt', 'Vertrauensperson'],
        ['feriepenger', 'Urlaubsgeld'],
        ['oppsigelse', 'Kündigung'],
        ['verneombud', 'Sicherheitsbeauftragte(r)'],
      ],
      { why: 'Grundbegriffe des norwegischen Arbeitslebens.' },
    ),
    ew.mc('Lies „Rettigheter på jobben“. Wie hoch ist der Überstundenzuschlag mindestens?', ['10,2 Prozent', '25 Prozent', '40 Prozent', '100 Prozent'], 2, { why: '„… et overtidstillegg på minst 40 prosent.“', area: 'reading', cat: 'numbers' }, READ),
    ew.mc('Lies „Rettigheter på jobben“. Wie lange kann man sich in der Regel ohne Attest krankmelden?', ['bis zu drei Tage am Stück', 'eine Woche', 'zwei Wochen', 'gar nicht'], 0, { why: '„… bruke egenmelding i inntil tre dager av gangen.“', area: 'reading' }, READ),
    ew.mc('Lies „Rettigheter på jobben“. Was bedeutet „permittere“ im Text?', ['vorübergehend freistellen, wenn Aufträge fehlen', 'fristlos kündigen', 'befördern', 'in eine andere Stadt versetzen'], 0, { why: '„… kan permittere de ansatte midlertidig.“', area: 'reading' }, READ),
    ew.cloze('Feriepengene ___ vanligvis i juni.', [['utbetales', 'blir utbetalt']], { why: 'Passiv: „utbetales“ oder „blir utbetalt“ – das Urlaubsgeld wird ausgezahlt.', skill: 'g.passive', cat: 'verb_present' }, ['utbetales', 'utbetaler', 'har utbetalt']),
    ew.cloze('En oppsigelse må være skriftlig og saklig ___.', [['begrunnet']], { why: 'saklig begrunnet = sachlich begründet.' }, ['begrunnet', 'betalt', 'ansatt']),
    ew.toNo('Ich möchte kündigen.', ['Jeg vil si opp.', 'Jeg ønsker å si opp.', 'Jeg vil gjerne si opp.', 'Jeg vil si opp stillingen min.'], { why: 'kündigen = å si opp.' }),
    ew.toDe('Arbeidsgiveren har ikke lov til å straffe den som varsler.', ['Der Arbeitgeber darf die Person, die meldet, nicht bestrafen.', 'Der Arbeitgeber darf denjenigen, der meldet, nicht bestrafen.', 'Der Arbeitgeber darf den Hinweisgeber nicht bestrafen.', 'Der Arbeitgeber darf niemanden bestrafen, der Missstände meldet.', 'Der Arbeitgeber darf die Person, die Missstände meldet, nicht bestrafen.'], { why: '„har ikke lov til“ = darf nicht; „den som varsler“ = wer meldet.' }),
    ew.order('Hadde jeg visst det, ville jeg ha sagt fra.', { also: ['Jeg ville ha sagt fra, hadde jeg visst det'], translation: 'Hätte ich das gewusst, hätte ich Bescheid gesagt.', why: 'Konditional ohne „hvis“: „Hadde jeg …, ville jeg ha …“ – das Verb steht vorne.', skill: 'g.hypothetical', cat: 'word_order_v2', diff: 3 }),
    ew.findError('Hun meldte seg inn i fagforeningen fordi hun ville ikke stå alene', 8, 'ikke ville (fordi hun ikke ville stå alene)', { fixed: 'Hun meldte seg inn i fagforeningen fordi hun ikke ville stå alene', alsoAt: [9], why: 'Im Nebensatz steht „ikke“ vor dem Verb: „fordi hun ikke ville …“.', cat: 'subordinate_clause' }, WRONG_PLACE),
    ew.mc('Was regelt eine „tariffavtale“?', ['Lohn und Arbeitsbedingungen zwischen Gewerkschaft und Arbeitgebern', 'die Steuern', 'den Mietvertrag', 'die Krankenversicherung'], 0, { why: 'Tarifvertrag = Vereinbarung über Lohn und Bedingungen.' }),
    ew.mc('Gibt es in Norwegen einen allgemeinen gesetzlichen Mindestlohn?', ['Ja, für alle Branchen', 'Nein, aber in einigen Branchen gelten Tarifverträge für alle', 'Nur für Jugendliche', 'Nur im öffentlichen Dienst'], 1, { why: '„Norge har ingen generell minstelønn, men i noen bransjer … gjelder tariffavtalen for alle.“' }),
    ew.pairs(
      [
        ['stillingsprosent', 'Stellenumfang'],
        ['vikariat', 'Vertretungsstelle'],
        ['likelønn', 'gleicher Lohn'],
        ['permisjon', 'Freistellung'],
        ['trakassering', 'Belästigung'],
      ],
      { why: 'Begriffe aus Arbeitsverträgen und Stellenanzeigen.' },
    ),
  ],
  summary: 'Du kennst jetzt deine wichtigsten Rechte im norwegischen Arbeitsleben und kannst über Arbeitszeit, Urlaub, Krankheit und Kündigung sprechen.',
};

// ───────────────────────── c1-05 Dialects & written languages ─────────────────────────
const vd = vocab('c1-05', 'C1', 'Dialekte & Schriftsprachen');
export const vocabC1_05: VocabItem[] = [
  vd('dialekt', 'subst', 'm', 'Dialekt', { forms: ['en dialekt', 'dialekten', 'dialekter', 'dialektene'] }),
  vd('talemål', 'subst', 'n', 'gesprochene Sprache', { forms: ['et talemål', 'talemålet', 'talemål', 'talemålene'] }),
  vd('standardtalemål', 'subst', 'n', 'Standardaussprache', { forms: ['et standardtalemål', 'standardtalemålet'] }),
  vd('skriftspråk', 'subst', 'n', 'Schriftsprache', { forms: ['et skriftspråk', 'skriftspråket', 'skriftspråk', 'skriftspråkene'] }),
  vd('målform', 'subst', 'm', 'Schriftform (Bokmål oder Nynorsk)', { forms: ['en målform', 'målformen', 'målformer', 'målformene'] }),
  vd('nynorsk', 'subst', 'm', 'Nynorsk (zweite norwegische Schriftsprache)', { forms: ['nynorsk', 'nynorsken'] }),
  vd('sidemål', 'subst', 'n', 'die zweite Schriftform in der Schule', { forms: ['et sidemål', 'sidemålet'] }),
  vd('jamstilt', 'adj', null, 'gleichgestellt', { forms: ['jamstilt', 'jamstilt', 'jamstilte'] }),
  vd('språkstrid', 'subst', 'm', 'Sprachenstreit', { forms: ['en språkstrid', 'språkstriden'] }),
  vd('uttale', 'subst', 'm', 'Aussprache', { forms: ['en uttale', 'uttalen'] }),
  vd('tonelag', 'subst', 'n', 'Tonakzent (Wortmelodie)', { forms: ['et tonelag', 'tonelaget', 'tonelag', 'tonelagene'] }),
  vd('skarre-r', 'phrase', null, 'Zäpfchen-R (hinten gesprochen)'),
  vd('rulle-r', 'phrase', null, 'Zungenspitzen-R (gerollt)'),
  vd('østnorsk', 'adj', null, 'ostnorwegisch', { forms: ['østnorsk', 'østnorsk', 'østnorske'] }),
  vd('vestnorsk', 'adj', null, 'westnorwegisch', { forms: ['vestnorsk', 'vestnorsk', 'vestnorske'] }),
  vd('trøndersk', 'adj', null, 'aus Trøndelag', { forms: ['trøndersk', 'trøndersk', 'trønderske'] }),
  vd('nordnorsk', 'adj', null, 'nordnorwegisch', { forms: ['nordnorsk', 'nordnorsk', 'nordnorske'] }),
  vd('særpreg', 'subst', 'n', 'Eigenart, Merkmal', { forms: ['et særpreg', 'særpreget'] }),
  vd('mangfold', 'subst', 'n', 'Vielfalt', { forms: ['et mangfold', 'mangfoldet'] }),
  vd('språkholdning', 'subst', 'm', 'Einstellung zur Sprache', { forms: ['en språkholdning', 'språkholdningen', 'språkholdninger', 'språkholdningene'] }),
  vd('stigma', 'subst', 'n', 'Stigma, Makel', { forms: ['et stigma', 'stigmaet', 'stigmaer', 'stigmaene'] }),
  vd('dialektbruk', 'subst', 'm', 'Gebrauch des Dialekts', { forms: ['en dialektbruk', 'dialektbruken'] }),
  vd('å legge om', 'phrase', null, 'umstellen (z. B. die Aussprache an eine andere Gegend anpassen)'),
  vd('å tilpasse seg', 'verb', null, 'sich anpassen', { forms: ['å tilpasse seg', 'tilpasser seg', 'tilpasset seg', 'har tilpasset seg'] }),
];

const ed = exercises({ prefix: 'c1-05', level: 'C1', skillId: 'c1.dialects', objective: 'Dialekte und die beiden Schriftsprachen einordnen und Gesprochenes aus verschiedenen Regionen verstehen', lessonId: 'c1-05' });

export const lessonC1_05 = {
  id: 'c1-05',
  level: 'C1',
  order: 38,
  title: 'Dialekter og målformer',
  subtitle: 'Dialekte verstehen, Bokmål und Nynorsk',
  topic: 'Dialekte & Schriftsprachen',
  skillIds: ['c1.dialects', 'c1.register'],
  objectives: ['Typische Dialektmerkmale erkennen (jeg/eg/æ, ikke/ikkje/itj, R-Laute)', 'Bokmål, Nynorsk und Sidemål einordnen', 'Höflich nachfragen, wenn man einen Dialekt nicht versteht'],
  prerequisiteIds: ['c1-04'],
  estimatedMinutes: 40,
  intro: [
    { heading: 'Kein Standard beim Sprechen', body: 'Norwegen hat **kein offizielles Standardtalemål**. Dialekt spricht man überall – im Büro, im Storting, in Radio und Fernsehen. Wer neu ist, muss deshalb vor allem verstehen lernen; selbst umstellen („å legge om“) muss niemand.' },
    { heading: 'Zwei Schriftsprachen', body: 'Geschrieben werden **Bokmål** und **Nynorsk**; beide sind gesetzlich „jamstilt“ (gleichgestellt). Rund neun von zehn schreiben vor allem Bokmål, Nynorsk ist im Westen stark. In der Schule lernt man auch die andere Form als „sidemål“ – ein Dauerthema im Sprachenstreit.' },
    { heading: 'Merkmale erkennen', body: '„jeg“ → „eg“ (Westen), „æ“ (Trøndelag, Norden), „je/jæ“ (Teile des Ostens). „ikke“ → „ikkje“ oder „itj“. **R**: Zäpfchen-R („skarre-r“) an der Küste im Süden und Westen, gerolltes R („rulle-r“) im Osten und Norden. Dazu zwei Tonakzente („tonelag“): „bønder“ (Bauern) und „bønner“ (Bohnen) klingen verschieden.' },
    { heading: 'Höflich nachfragen', body: 'Den Dialekt nicht nachzuahmen ist meist besser – das wirkt schnell aufgesetzt. Bewährt: „Kan du si det en gang til, litt saktere?“ und auf Possessivpronomen achten: „Hun er stolt av dialekten **sin**“ (ihrem eigenen).' },
  ],
  examples: [
    { no: 'Eg veit ikkje kva du meiner.', de: 'Ich weiß nicht, was du meinst. (westnorwegisch)' },
    { no: 'Æ veit itj.', de: 'Ich weiß nicht. (trøndersk)' },
    { no: 'Kan du si det en gang til, litt saktere?', de: 'Kannst du das noch einmal sagen, etwas langsamer?' },
    { no: 'Bokmål og nynorsk er jamstilte målformer.', de: 'Bokmål und Nynorsk sind gleichgestellte Schriftformen.' },
    { no: 'Han er stolt av dialekten sin.', de: 'Er ist stolz auf seinen Dialekt.' },
  ],
  reading: {
    title: 'Hva sa du nå?',
    text: 'Da jeg hadde lært bokmål i to år, følte jeg meg ganske trygg. Så flyttet jeg til Sogn, og den første dagen på jobben forsto jeg nesten ingenting. Kollegaen min sa «Eg veit ikkje kva du meiner», og jeg lurte på om hun snakket et annet språk.\n\nDet gjorde hun ikke – hun snakket dialekt, slik de fleste nordmenn gjør. I motsetning til mange andre land har Norge ikke noe offisielt standardtalemål. Man snakker dialekten sin i møter, på Stortinget, i radio og på TV, og ingen forventer at man skal legge om. Mange nordmenn er stolte av dialekten sin og ser den som en del av identiteten.\n\nSkriftspråket er en annen sak. Norsk har to offisielle skriftlige målformer, bokmål og nynorsk, og de er jamstilte etter loven. Rundt ni av ti skriver hovedsakelig bokmål, men nynorsk står sterkt på Vestlandet. I skolen lærer elevene begge: Den målformen som ikke er hovedmålet, kalles sidemål, og sidemålsundervisningen har vært et stridstema i over hundre år. Språkstriden handler både om praktiske spørsmål og om hvem som har rett til å bestemme hva som er «riktig» norsk.\n\nFor en innvandrer er det nyttig å kjenne til noen typiske trekk. Ordet «jeg» heter for eksempel «eg» mange steder på Vestlandet, «æ» i Trøndelag og Nord-Norge og «je» eller «jæ» i deler av Østlandet. «Ikke» kan bli til «ikkje» eller «itj». Uttalen av r varierer også: Langs kysten i sør og vest bruker mange skarre-r, mens rulle-r er vanlig på Østlandet og i nord. I tillegg har norsk to tonelag, slik at «bønder» og «bønner» høres forskjellige ut, selv om de skrives nesten likt.\n\nHoldningene til dialektene er ikke alltid nøytrale. Noen dialekter har høy status, mens andre i perioder har vært utsatt for stigma. Undersøkelser tyder likevel på at de fleste i dag ser på dialektmangfoldet som en styrke. Ved siden av norsk har også samisk status som offisielt språk, og kvensk og romani er anerkjent som minoritetsspråk.\n\nEtter et halvt år i Sogn forstår jeg kollegaene mine godt. Jeg prøver ikke å kopiere dialekten deres – det kan virke påtatt – men jeg har tilpasset meg litt, og jeg har lært å lytte etter særpreg i stedet for å bli forvirret. Når noen spør hvor jeg kommer fra, svarer jeg at jeg snakker «innvandrerbokmål». Det får de fleste til å smile.\n\nMitt beste råd til andre som flytter rundt i landet, er å se på lokale TV-programmer og høre på lokalradio. Etter hvert blir det lettere å kjenne igjen ordene, og kanskje begynner man til og med å høre forskjellene mellom nabobygdene.',
    translation: 'Als ich zwei Jahre Bokmål gelernt hatte, fühlte ich mich ziemlich sicher. Dann zog ich nach Sogn, und am ersten Arbeitstag verstand ich fast nichts. Meine Kollegin sagte „Eg veit ikkje kva du meiner“, und ich fragte mich, ob sie eine andere Sprache sprach.\n\nDas tat sie nicht – sie sprach Dialekt, wie es die meisten Norweger tun. Anders als viele andere Länder hat Norwegen keine offizielle Standardaussprache. Man spricht seinen Dialekt in Besprechungen, im Storting, im Radio und im Fernsehen, und niemand erwartet, dass man umstellt. Viele Norweger sind stolz auf ihren Dialekt und sehen ihn als Teil ihrer Identität.\n\nDie Schriftsprache ist etwas anderes. Norwegisch hat zwei offizielle Schriftformen, Bokmål und Nynorsk, und sie sind gesetzlich gleichgestellt. Rund neun von zehn schreiben hauptsächlich Bokmål, aber Nynorsk ist im Westen stark. In der Schule lernen die Schüler beide: Die Form, die nicht die Hauptform ist, heißt „sidemål“, und der Unterricht darin ist seit über hundert Jahren ein Streitthema. Im Sprachenstreit geht es sowohl um praktische Fragen als auch darum, wer bestimmen darf, was „richtiges“ Norwegisch ist.\n\nFür Zugewanderte ist es nützlich, einige Merkmale zu kennen. Das Wort „jeg“ heißt zum Beispiel an vielen Orten im Westen „eg“, in Trøndelag und Nordnorwegen „æ“ und in Teilen Ostnorwegens „je“ oder „jæ“. „Ikke“ kann zu „ikkje“ oder „itj“ werden. Auch die Aussprache des R unterscheidet sich: An der Küste im Süden und Westen sprechen viele ein Zäpfchen-R, während das gerollte R im Osten und Norden üblich ist. Außerdem hat Norwegisch zwei Tonakzente, sodass „bønder“ und „bønner“ verschieden klingen, obwohl sie fast gleich geschrieben werden.\n\nDie Einstellungen zu den Dialekten sind nicht immer neutral. Manche Dialekte haben ein hohes Ansehen, während andere zeitweise stigmatisiert waren. Untersuchungen deuten trotzdem darauf hin, dass die meisten heute die Dialektvielfalt als Stärke sehen. Neben Norwegisch hat auch Samisch den Status einer offiziellen Sprache, und Kvenisch und Romani sind als Minderheitensprachen anerkannt.\n\nNach einem halben Jahr in Sogn verstehe ich meine Kollegen gut. Ich versuche nicht, ihren Dialekt zu kopieren – das kann aufgesetzt wirken –, aber ich habe mich etwas angepasst und gelernt, auf Merkmale zu hören, statt verwirrt zu sein. Wenn mich jemand fragt, woher ich komme, antworte ich, dass ich „Einwanderer-Bokmål“ spreche. Das bringt die meisten zum Lächeln.\n\nMein bester Rat an andere, die innerhalb des Landes umziehen: lokale Fernsehsendungen schauen und Lokalradio hören. Mit der Zeit erkennt man die Wörter leichter wieder, und vielleicht hört man irgendwann sogar die Unterschiede zwischen den Nachbardörfern.',
  },
  vocabularyIds: vocabC1_05.map((v) => v.id),
  grammarTopicIds: [],
  exercises: [
    ed.pairs(
      [
        ['talemål', 'gesprochene Sprache'],
        ['skriftspråk', 'Schriftsprache'],
        ['sidemål', 'zweite Schriftform'],
        ['særpreg', 'Eigenart'],
        ['mangfold', 'Vielfalt'],
      ],
      { why: 'Begriffe, mit denen in Norwegen über Sprache gesprochen wird.' },
    ),
    ed.mc('Was heißt „Eg veit ikkje“ auf Bokmål?', ['Jeg vet ikke.', 'Jeg vil ikke.', 'Jeg var ikke.', 'Jeg ser ikke.'], 0, { why: 'eg = jeg, veit = vet, ikkje = ikke.' }),
    ed.mc('Wie sagt man „jeg“ typischerweise in Trøndelag und Nordnorwegen?', ['eg', 'æ', 'je', 'ik'], 1, { why: '„æ“ ist typisch für Trøndelag und Nordnorwegen.', cat: 'pronoun' }),
    ed.mc('Lies „Hva sa du nå?“. Was gilt für das gesprochene Norwegisch?', ['Es gibt eine offizielle Standardaussprache.', 'Es gibt keine offizielle Standardaussprache; Dialekt ist überall üblich.', 'Im Storting ist Dialekt verboten.', 'Nur Bokmål darf gesprochen werden.'], 1, { why: '„… har Norge ikke noe offisielt standardtalemål.“', area: 'reading' }, READ),
    ed.mc('Lies „Hva sa du nå?“. Was ist „sidemål“?', ['die Schriftform, die nicht die Hauptform ist und in der Schule zusätzlich gelernt wird', 'ein Dialekt', 'eine Fremdsprache', 'die Gebärdensprache'], 0, { why: '„Den målformen som ikke er hovedmålet, kalles sidemål …“', area: 'reading' }, READ),
    ed.mc('Lies „Hva sa du nå?“. Wie geht der Erzähler mit dem Dialekt um?', ['Er kopiert den Dialekt vollständig.', 'Er hat sich etwas angepasst, ohne den Dialekt zu kopieren.', 'Er spricht nur noch Englisch.', 'Er schreibt jetzt Nynorsk.'], 1, { why: '„Jeg prøver ikke å kopiere dialekten deres … men jeg har tilpasset meg litt …“', area: 'reading' }, READ),
    ed.cloze('Bokmål og nynorsk er ___ etter loven.', [['jamstilte', 'jamstilt', 'likestilte', 'likestilt']], { why: 'jamstilt = gleichgestellt; Plural nach „er“: jamstilte.', cat: 'adjective' }, ['jamstilte', 'forbudte', 'ukjente']),
    ed.toDe('Mange ser dialekten som en del av identiteten sin.', ['Viele sehen den Dialekt als Teil ihrer Identität.', 'Viele sehen ihren Dialekt als Teil ihrer Identität.', 'Viele betrachten den Dialekt als Teil ihrer Identität.', 'Viele betrachten ihren Dialekt als Teil ihrer Identität.'], { why: '„identiteten sin“ = ihre (eigene) Identität.' }),
    ed.toNo('Ich verstehe den Dialekt noch nicht so gut.', ['Jeg forstår ikke dialekten så godt ennå.', 'Jeg forstår ikke dialekten så godt enda.', 'Jeg skjønner ikke dialekten så godt ennå.', 'Jeg skjønner ikke dialekten så godt enda.', 'Jeg forstår dialekten ikke så godt ennå.'], { why: 'noch nicht = ikke … ennå/enda; „ikke“ steht nach dem Verb.', diff: 3, cat: 'negation' }),
    ed.findError('Hun er stolt av dialekten hennes', 5, 'sin', { why: 'Gehört der Dialekt dem Subjekt selbst, steht das rückbezügliche „sin“: „Hun er stolt av dialekten sin.“ („hennes“ wäre der Dialekt einer anderen Frau.)', cat: 'possessive' }, 'Sie ist stolz auf ihren eigenen Dialekt. Welches Wort ist falsch? Wähle es aus.'),
    ed.order('Det finnes ikke noe offisielt standardtalemål i Norge', { also: ['I Norge finnes det ikke noe offisielt standardtalemål'], translation: 'In Norwegen gibt es keine offizielle Standardaussprache.', why: '„Det finnes ikke noe …“ = es gibt kein …', cat: 'negation' }),
    ed.mc('Welches Wortpaar unterscheidet sich (z. B. im Ostnorwegischen) vor allem durch den Tonakzent?', ['bønder – bønner', 'hus – huset', 'bil – biler', 'stor – større'], 0, { why: '„bønder“ (Bauern) und „bønner“ (Bohnen) klingen fast gleich – der Tonakzent unterscheidet sie.' }),
    ed.mc('Eine Kollegin spricht starken Dialekt, und du verstehst sie nicht. Was ist eine höfliche Reaktion?', ['Kan du si det en gang til, litt saktere?', 'Snakk ordentlig norsk!', 'Dialekten din er stygg.', 'Jeg forstår ingenting av det dere sier.'], 0, { why: 'Freundlich um Wiederholung bitten – ohne den Dialekt zu bewerten.' }),
  ],
  summary: 'Du kannst jetzt typische Dialektmerkmale einordnen, kennst Bokmål, Nynorsk und Sidemål und weißt, wie du höflich nachfragst.',
};

export const vocabPlus2: VocabItem[] = [...vocabB1_07, ...vocabB2_06, ...vocabC1_05];
export const lessonsPlus2 = [lessonB1_07, lessonB2_06, lessonC1_05];
