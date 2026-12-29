/**
 * English of the app is British (owner's decision, 1.11.0). Learners may write American English all the same: before comparing, the
 * answer and the solution are both brought to the British form. Only spellings and words that always mean the same here.
 */
const RULES: [RegExp, string][] = [
  [/\ban (apartment)\b/gi, 'a flat'], [/\bapartment(s?)\b/gi, 'flat$1'],
  [/\ban elevator\b/gi, 'a lift'], [/\belevator(s?)\b/gi, 'lift$1'],
  [/\bmoving truck(s?)\b/gi, 'removal van$1'], [/\btruck(s?)\b/gi, 'lorry$1'],
  [/\bvacation(s?)\b/gi, 'holiday$1'], [/\bpants\b/gi, 'trousers'], [/\bmovie(s?)\b/gi, 'film$1'], [/\bcookie(s?)\b/gi, 'biscuit$1'], [/\bmom\b/gi, 'mum'],
  [/\bdriver'?s license\b/gi, 'driving licence'], [/\btire(s?)\b/gi, 'tyre$1'], [/\bairplane(s?)\b/gi, 'aeroplane$1'], [/\bby mail\b/gi, 'by post'], [/\bstore(s?)\b/gi, 'shop$1'],
  [/\bprogram(s?)\b/gi, 'programme$1'], [/\bgray\b/gi, 'grey'], [/\bcoz(y|ier|iest)\b/gi, 'cos$1'], [/\bcolor/gi, 'colour'], [/\bfavorite/gi, 'favourite'],
  [/\bneighbor/gi, 'neighbour'], [/\bharbor/gi, 'harbour'], [/\bcenter(s?)\b/gi, 'centre$1'], [/\btheater(s?)\b/gi, 'theatre$1'], [/\b(kilo|centi)?meter(s?)\b/gi, '$1metre$2'], [/\bliter(s?)\b/gi, 'litre$1'],
  [/\bcancel(ed|ing)\b/gi, 'cancell$1'], [/\btravel(ed|ing|er|ers)\b/gi, 'travell$1'], [/\benrollment\b/gi, 'enrolment'], [/\btoward\b/gi, 'towards'], [/\bdialog\b/gi, 'dialogue'], [/\banalyz/gi, 'analys'],
  [/\b(\w{4,})iz(e|ed|es|ing|ation|ations)\b/gi, '$1is$2'],
];
export const toBritish = (text: string): string => RULES.reduce((s, [from, to]) => s.replace(from, to), text);
