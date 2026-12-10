/**
 * Norwegian Advent calendar („julekalender“, 0.19.0): one word or phrase per day from 1 to 24 December, with example
 * sentence and a short culture fact. Shown on the overview (components/AdventCalendar.tsx), also offline.
 * Written editorially – review by a native speaker recommended (included in the review document).
 */
import type { VocabItem } from './schema.ts';

export interface CalendarDoor {
  day: number;
  /** Norwegian word or phrase (as stored in the vocabulary) */
  word: string;
  pos: VocabItem['pos'];
  gender: VocabItem['gender'];
  /** meaning (German) */
  meaning: string;
  /** example sentence: Norwegian, German */
  example: [string, string];
  /** culture fact (German) */
  fact: string;
}

export const JULEKALENDER: CalendarDoor[] = [
  { day: 1, word: 'julekalender', pos: 'subst', gender: 'm', meaning: 'Adventskalender', example: ['Barna åpner en luke i julekalenderen hver morgen.', 'Die Kinder öffnen jeden Morgen ein Türchen im Adventskalender.'], fact: 'In Norwegen ist die „julekalender“ auch eine Fernsehserie: Im Dezember läuft jeden Tag eine Folge, und viele Familien schauen sie gemeinsam.' },
  { day: 2, word: 'adventsstake', pos: 'subst', gender: 'm', meaning: 'Adventsleuchter', example: ['Vi tenner det første lyset i adventsstaken på søndag.', 'Wir zünden am Sonntag die erste Kerze im Adventsleuchter an.'], fact: 'Die vier Adventskerzen stehen in Norwegen oft in einer Reihe auf einem Leuchter statt in einem Kranz. Zum Anzünden sagt man gern das Gedicht „Nå tenner vi det første lys“ von Inger Hagerup auf.' },
  { day: 3, word: 'julestjerne', pos: 'subst', gender: 'm', meaning: 'Weihnachtsstern', example: ['Vi henger en julestjerne i vinduet.', 'Wir hängen einen Weihnachtsstern ins Fenster.'], fact: 'Ein leuchtender Papierstern im Fenster gehört in Norwegen zur Adventszeit – man sieht ihn in fast jedem Haus. Das Wort bezeichnet auch die Pflanze Weihnachtsstern.' },
  { day: 4, word: 'pepperkake', pos: 'subst', gender: 'f', meaning: 'Pfefferkuchen (dünnes Gewürzplätzchen)', example: ['Vi baker pepperkaker og pynter dem med glasur.', 'Wir backen Pfefferkuchen und verzieren sie mit Zuckerguss.'], fact: 'In Bergen wird jedes Jahr die „Pepperkakebyen“ aufgebaut – eine ganze Stadt aus Lebkuchen, gebaut von Kindern, Schulen und Firmen.' },
  { day: 5, word: 'nisse', pos: 'subst', gender: 'm', meaning: 'Wichtel (Hofgeist)', example: ['Nissen bor på låven, sier de.', 'Der Wichtel wohnt in der Scheune, sagt man.'], fact: 'Der „nisse“ ist ein kleiner Hofgeist mit roter Mütze. Damit er gute Laune behält, stellt man ihm an Heiligabend eine Schale Grütze hin.' },
  { day: 6, word: 'risengrynsgrøt', pos: 'subst', gender: 'm', meaning: 'Milchreis', example: ['Den som finner mandelen i grøten, vinner en marsipangris.', 'Wer die Mandel im Milchreis findet, gewinnt ein Marzipanschwein.'], fact: 'In den Milchreis wird eine ganze Mandel versteckt. Wer sie findet, bekommt ein Schwein aus Marzipan – und oft wird die Mandel bis zum Schluss geheim gehalten.' },
  { day: 7, word: 'julebord', pos: 'subst', gender: 'n', meaning: 'Weihnachtsfeier mit Essen', example: ['Vi har julebord med jobben på fredag.', 'Wir haben am Freitag die Weihnachtsfeier mit der Arbeit.'], fact: 'Das „julebord“ ist die große Weihnachtsfeier mit Kollegen oder Freunden – mit reichlich Essen und oft schon Ende November.' },
  { day: 8, word: 'gløgg', pos: 'subst', gender: 'm', meaning: 'Glühwein', example: ['Skal vi ta en kopp gløgg på julemarkedet?', 'Sollen wir auf dem Weihnachtsmarkt einen Glühwein trinken?'], fact: '„Gløgg“ wird mit Rosinen und Mandeln im Becher serviert. Es gibt ihn auch ohne Alkohol, zum Beispiel aus Johannisbeersaft.' },
  { day: 9, word: 'mørketid', pos: 'subst', gender: 'f', meaning: 'Polarnacht (Zeit ohne Sonne)', example: ['I Tromsø er det mørketid fra slutten av november.', 'In Tromsø ist ab Ende November Polarnacht.'], fact: 'Nördlich des Polarkreises geht die Sonne im Winter wochenlang nicht auf. In Tromsø dauert die „mørketid“ etwa von Ende November bis Mitte Januar.' },
  { day: 10, word: 'nordlys', pos: 'subst', gender: 'n', meaning: 'Nordlicht', example: ['Se, det er nordlys på himmelen!', 'Schau, da ist Nordlicht am Himmel!'], fact: 'Am besten sieht man das Nordlicht in klaren, dunklen Nächten in Nordnorwegen, ungefähr zwischen September und März.' },
  { day: 11, word: 'gå på ski', pos: 'phrase', gender: null, meaning: 'Ski laufen', example: ['Vi går på ski i marka hver søndag.', 'Wir laufen jeden Sonntag im Wald Ski.'], fact: 'Man „geht“ auf Skiern: „gå på ski“. Skilaufen ist in Norwegen so selbstverständlich, dass man scherzhaft sagt, Norweger würden „med ski på beina“ geboren.' },
  { day: 12, word: 'sparkstøtting', pos: 'subst', gender: 'm', meaning: 'Tretschlitten', example: ['Bestemor kjører sparkstøtting til butikken.', 'Oma fährt mit dem Tretschlitten zum Laden.'], fact: 'Ein Stuhl auf zwei langen Kufen: Auf vereisten Wegen in kleinen Orten ist der „sparkstøtting“ ein praktisches Alltagsfahrzeug.' },
  { day: 13, word: 'lussekatt', pos: 'subst', gender: 'm', meaning: 'Lucia-Safranbrötchen', example: ['På luciadagen spiser vi lussekatter.', 'Am Luciatag essen wir Safranbrötchen.'], fact: 'Am 13. Dezember ziehen Kinder in weißen Kleidern mit Kerzen durch Kindergärten und Schulen und singen das Lucia-Lied. Dazu gibt es gelbe Safranbrötchen.' },
  { day: 14, word: 'juletre', pos: 'subst', gender: 'n', meaning: 'Weihnachtsbaum', example: ['Vi pynter juletreet på lillejulaften.', 'Wir schmücken den Weihnachtsbaum am 23. Dezember.'], fact: 'An Heiligabend fassen sich viele Familien an den Händen, gehen um den Baum herum und singen – das heißt „å gå rundt juletreet“.' },
  { day: 15, word: 'julekort', pos: 'subst', gender: 'n', meaning: 'Weihnachtskarte', example: ['Jeg skriver julekort til familien i Tyskland.', 'Ich schreibe Weihnachtskarten an die Familie in Deutschland.'], fact: 'Auf fast jeder Karte steht „God jul og godt nytt år!“ – frohe Weihnachten und ein gutes neues Jahr.' },
  { day: 16, word: 'ribbe', pos: 'subst', gender: 'f', meaning: 'Schweinerippe (Weihnachtsbraten)', example: ['Vi spiser ribbe på julaften.', 'Wir essen an Heiligabend Schweinerippe.'], fact: 'Die meisten Norweger essen an Heiligabend „ribbe“ mit knuspriger Schwarte. Im Westen des Landes gibt es oft „pinnekjøtt“: gesalzene, getrocknete Lammrippen.' },
  { day: 17, word: 'lutefisk', pos: 'subst', gender: 'm', meaning: 'Laugenfisch (eingeweichter Stockfisch)', example: ['Har du noen gang smakt lutefisk?', 'Hast du schon einmal Laugenfisch probiert?'], fact: 'Getrockneter Fisch wird in Lauge eingeweicht und dann gekocht. Man isst ihn mit Speck, Erbsenpüree und Kartoffeln – entweder man liebt ihn, oder man probiert ihn einmal.' },
  { day: 18, word: 'julenek', pos: 'subst', gender: 'n', meaning: 'Garbe (Hafer) für die Vögel', example: ['Vi setter ut et julenek til fuglene.', 'Wir stellen eine Garbe für die Vögel hinaus.'], fact: 'Ein Bündel Getreide auf einer Stange oder am Haus: Zu Weihnachten bekommen auch die Vögel ein Festessen.' },
  { day: 19, word: 'sju slag kaker', pos: 'phrase', gender: null, meaning: 'sieben Sorten Plätzchen', example: ['Mormor baker sju slag kaker til jul.', 'Oma backt zu Weihnachten sieben Sorten Plätzchen.'], fact: 'Traditionell backt man vor Weihnachten sieben Sorten Kekse und Gebäck – zum Beispiel Krumkaker, Sandkaker und Goro.' },
  { day: 20, word: 'snømann', pos: 'subst', gender: 'm', meaning: 'Schneemann', example: ['Barna lager en snømann i hagen.', 'Die Kinder bauen im Garten einen Schneemann.'], fact: 'In weiten Teilen Norwegens liegt zu Weihnachten Schnee – im Norden und in den Bergen fast immer, an der Westküste eher selten.' },
  { day: 21, word: 'vintersolverv', pos: 'subst', gender: 'n', meaning: 'Wintersonnenwende', example: ['Etter vintersolverv blir dagene lengre igjen.', 'Nach der Wintersonnenwende werden die Tage wieder länger.'], fact: 'Um den 21. Dezember ist der kürzeste Tag des Jahres. In Oslo scheint die Sonne dann nur knapp sechs Stunden.' },
  { day: 22, word: 'julegave', pos: 'subst', gender: 'm', meaning: 'Weihnachtsgeschenk', example: ['Jeg har kjøpt alle julegavene.', 'Ich habe alle Weihnachtsgeschenke gekauft.'], fact: 'Die Geschenke werden in Norwegen an Heiligabend nach dem Essen geöffnet – manchmal bringt sie der „julenisse“ persönlich.' },
  { day: 23, word: 'lillejulaften', pos: 'subst', gender: 'm', meaning: 'Tag vor Heiligabend (23. Dezember)', example: ['På lillejulaften ser vi „Grevinnen og hovmesteren“ på TV.', 'Am 23. Dezember sehen wir „Dinner for One“ im Fernsehen.'], fact: 'Am „kleinen Heiligabend“ wird oft der Baum geschmückt, und viele schauen den englischen Sketch „Dinner for One“ – auf Norwegisch „Grevinnen og hovmesteren“.' },
  { day: 24, word: 'God jul!', pos: 'phrase', gender: null, meaning: 'Frohe Weihnachten!', example: ['God jul og godt nytt år!', 'Frohe Weihnachten und ein gutes neues Jahr!'], fact: 'Der wichtigste Weihnachtstag ist in Norwegen der 24. Dezember. Um 17 Uhr läuten die Kirchenglocken das Fest ein – man sagt, sie „ringer julen inn“.' },
];
