/** Norwegian for German and English speakers („Norsk for Deg“) – content in src/content. */
import { GUIDED_DIALOGUES } from '../content/dialogues.ts';
import { exerciseForLang, meaningAnswers } from '../content/english-answers.ts';
import { formDrillOpen, FORMS_LOCKED_MESSAGE, formsReady } from '../content/form-drills.ts';
import { CONTENT_SOURCE, CONTENT_VERSION, loadContent } from '../content/index.ts';
import { JULEKALENDER } from '../content/julekalender.ts';
import { CULTURE_QUIZ, publicCulture } from '../content/kultur.ts';
import { NORSKPROVE } from '../content/norskprove.ts';
import { solutionWithTranslation } from '../content/solution-lookup.ts';
import { STORIES } from '../content/stories.ts';
import { WRITING_MODELS } from '../content/writing.ts';
import { WRITING_NEEDS_NO } from '../content/writing-needs.ts';
import { parseNeeds } from '../domain/writing-check.ts';

const NEEDS = parseNeeds(WRITING_NEEDS_NO);
import { feminineEquivalent } from '../domain/feminine.ts';
import { foldSpecialLetters } from '../domain/text.ts';
import type { Course } from './types.ts';

const NRK = 'https://cdn0-47115-liveicecast0.dna.contentdelivery.net';
const nrk = (id: string): { url: string; fallback: string } => ({ url: `${NRK}/${id}_aac_h`, fallback: `${NRK}/${id}_mp3_h` });

export const norwegian: Course = {
  id: 'no',
  brand: ['Norsk', 'for Deg'],
  product: 'Norsk for Deg',
  tag: 'nb',
  speechLang: 'nb-NO',
  voiceLang: /^(nb|no|nn)(-|_|$)/i,
  locale: 'nb-NO',
  uiLangs: ['en', 'de'],
  contentLang: 'de',
  loadPack: async (lang) => (lang === 'en' ? (await import('../client/i18n/en-pack.ts')).EN_PACK : { ui: {}, fixes: {}, learning: {}, meanings: {} }),
  // names of the first app: progress of existing learners stays
  storage: { db: 'norsk-sprakcoach', prefix: 'norsk', backup: 'norsk-local-backup' },
  audioBase: './audio/',
  contentVersion: CONTENT_VERSION,
  contentSource: CONTENT_SOURCE,
  loadContent,
  calendar: JULEKALENDER,
  culture: publicCulture,
  cultureQuiz: CULTURE_QUIZ,
  exams: NORSKPROVE,
  stories: STORIES,
  dialogues: GUIDED_DIALOGUES,
  writing: WRITING_MODELS.map((m) => ({ ...m, needs: NEEDS.get(m.id) })),
  levels: [
    { level: 'A0', title: 'Einstieg', description: 'Alphabet, æ/ø/å, Laute, Begrüßung, Zahlen, erste Sätze', available: true },
    { level: 'A1', title: 'Grundlagen', description: 'Vorstellung, Familie, Uhrzeit, Einkaufen, Alltag, Wetter, Präsens, Artikel, Satzstellung', available: true },
    { level: 'A2', title: 'Alltag sicher meistern', description: 'Wohnen, Verkehr, Gesundheit, Freizeit, Bank, Vergangenheit, Modalverben, Nebensätze', available: true },
    { level: 'B1', title: 'Selbstständig kommunizieren', description: 'Behörden, Arbeit, Nachrichten, soziale Kontakte, Gesundheitswesen, Schule, zusammenhängende Texte', available: true },
    { level: 'B2', title: 'Beruflich handlungsfähig', description: 'Bewerbung, Meetings, Präsentation, Diskussion, Politik, Arbeitsrecht, komplexe Texte', available: true },
    { level: 'C1', title: 'Nuancen (optional)', description: 'Nuancen, Idiomatik, Fachsprache, Debatte und Dialekte', available: true },
  ],
  defaultGoal: 'Leben und Arbeiten in Norwegen',
  forms: { ready: formsReady, open: formDrillOpen, locked: FORMS_LOCKED_MESSAGE },
  solution: solutionWithTranslation,
  exerciseForLang: (ex, lang) => exerciseForLang(ex, lang === 'en' ? 'en' : 'de'),
  meaningAnswers: (m, lang) => meaningAnswers(m, lang === 'en' ? 'en' : 'de'),
  specialChars: ['æ', 'ø', 'å'],
  spelling: { fold: foldSpecialLetters, special: /[æøå]/, note: 'Achte auf æ, ø und å – sie sind eigene Buchstaben.', same: feminineEquivalent },
  answerLangs: { learned: 'no', explained: ['de', 'en'] },
  lookup: { prefix: 'å ', endings: ['este', 'ere', 'ene', 'ane', 'ste', 'est', 'en', 'et', 'er', 'te', 'de', 'a', 'e', 'r', 't', 's'] },
  nounHint: 'Mit Artikel (en/ei/et) antworten.',
  praise: { series: ['Bra jobba!', 'Kjempebra!', 'Imponerende!', 'Helt fantastisk!'], done: 'Bra jobba!', sorry: 'Beklager!' },
  radio: {
    title: 'Norwegisches Radio',
    stations: [
      { id: 'p2', name: 'NRK P2', hint: 'Kultur, Gespräche und Nachrichten – viel gesprochenes Norwegisch.', ...nrk('p2') },
      { id: 'nyheter', name: 'NRK Alltid Nyheter', hint: 'Rund um die Uhr Nachrichten – klare, deutliche Aussprache.', ...nrk('nyheter') },
      { id: 'p1', name: 'NRK P1', hint: 'Das große Programm: Musik, Unterhaltung und Regionales.', ...nrk('p1') },
      { id: 'p3', name: 'NRK P3', hint: 'Junges Programm mit Pop und lockerer Alltagssprache.', ...nrk('p3') },
      { id: 'klassisk', name: 'NRK Klassisk', hint: 'Klassische Musik mit norwegischer Moderation.', ...nrk('klassisk') },
    ],
  },
};
