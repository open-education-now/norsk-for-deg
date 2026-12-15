/**
 * English solutions for translation exercises Norwegian → German (0.16.1).
 * In the English version learners translate into English – the key is the Norwegian source sentence.
 * Written by hand (not machine-made); the test `tests/unit/english-answers.test.ts` checks that every
 * no_de exercise has an entry. Add new no_de exercises here.
 */
import type { Exercise } from '../domain/exercise-schema.ts';
import { EN_FIXES, EN_MEANINGS } from '../client/i18n/en-korrekturen.ts';
import { EN_LEARNING } from '../client/i18n/en-learning.ts';

export const NO_EN_ACCEPTED: Record<string, string[]> = {
  'Tusen takk!': ['Thank you very much!', 'Thanks a lot!', 'Many thanks!', 'Thank you so much!', 'A thousand thanks!', 'Thanks so much!'],
  elleve: ['eleven', '11'],
  'Ikke så verst.': ['Not too bad.', 'Not bad.', 'Not so bad.', 'Pretty good.', 'Not that bad.'],
  'Jeg forstår ikke.': ["I don't understand.", 'I do not understand.', "I don't understand that.", "I don't get it."],
  'på fredag': ['on Friday', 'this Friday', 'next Friday'],
  'Det er for dyrt.': ["It's too expensive.", 'It is too expensive.', 'That is too expensive.', "That's too expensive."],
  'Toget er forsinket.': ['The train is delayed.', 'The train is late.', 'The train is running late.'],
  'Du får et vedtak i posten.': ['You will get a decision in the post.', 'You will get a decision in the mail.', 'You get a decision in the post.', 'You get a decision in the mail.', 'You will receive a decision by post.', 'You will receive a decision by mail.'],
  'Prisene økte med fem prosent.': ['Prices rose by five percent.', 'The prices rose by five percent.', 'Prices increased by five percent.', 'The prices increased by five percent.', 'Prices went up by five percent.', 'Prices rose by five per cent.', 'Prices increased by 5 percent.'],
  'Det er ikke bare bare å finne en leilighet i Oslo.': ["It's not that easy to find a flat in Oslo.", "It's not that easy to find an apartment in Oslo.", 'It is not easy to find an apartment in Oslo.', 'It is not easy to find a flat in Oslo.', 'Finding an apartment in Oslo is not that easy.', 'Finding a flat in Oslo is not that easy.', "It's not so easy to find an apartment in Oslo."],
  'Det ordner seg nok.': ["It'll work out.", 'It will work out.', "It'll be fine.", 'It will sort itself out.', "It'll sort itself out.", 'Things will work out.'],
  'Feilen ble lokalisert til en skadet kabel.': ['The fault was traced to a damaged cable.', 'The fault was located in a damaged cable.', 'The error was traced to a damaged cable.', 'The fault was found in a damaged cable.', 'The fault was localised to a damaged cable.', 'The fault was localized to a damaged cable.'],
  'Om vinteren er det mørkt.': ["In winter it's dark.", 'In winter it is dark.', 'In the winter it is dark.', "It's dark in winter.", 'It is dark in winter.', 'It is dark in the winter.'],
  'Banken spør aldri om passordet ditt.': ['The bank never asks for your password.', 'The bank will never ask for your password.', 'Your bank never asks for your password.'],
  'Alle som jobber i helsevesenet, har taushetsplikt.': ['Everyone who works in healthcare has a duty of confidentiality.', 'Everyone working in healthcare has a duty of confidentiality.', 'All who work in the health service have a duty of confidentiality.', 'Everyone who works in health care is bound by confidentiality.', 'Everyone who works in healthcare is bound by confidentiality.'],
  'Stortinget har vedtatt en ny lov.': ['The Storting has passed a new law.', 'Parliament has passed a new law.', 'The parliament has passed a new law.', 'The Storting has adopted a new law.', 'Parliament has adopted a new law.'],
  'Han nyanserte standpunktet sitt.': ['He nuanced his position.', 'He qualified his position.', 'He nuanced his view.', 'He qualified his view.', 'He refined his position.', 'He added nuance to his position.'],
  'Elevene får en ukeplan med lekser hver mandag.': ['The pupils get a weekly plan with homework every Monday.', 'The students get a weekly plan with homework every Monday.', 'The pupils receive a weekly plan with homework every Monday.', 'The students receive a weekly plan with homework every Monday.', 'Every Monday the pupils get a weekly plan with homework.'],
  'Arbeidsgiveren har ikke lov til å straffe den som varsler.': ['The employer is not allowed to punish the person who reports.', 'The employer is not allowed to punish the whistleblower.', 'The employer may not punish the whistleblower.', 'The employer may not punish the person who reports.', 'The employer must not punish the whistleblower.', 'The employer is not allowed to punish someone who blows the whistle.'],
  'Mange ser dialekten som en del av identiteten sin.': ['Many see the dialect as part of their identity.', 'Many people see their dialect as part of their identity.', 'Many see their dialect as part of their identity.', 'Many people see the dialect as part of their identity.', 'Many regard their dialect as part of their identity.'],
  'Butikken åpnes klokka ti.': ['The shop opens at ten.', 'The shop is opened at ten.', 'The store opens at ten.', 'The store is opened at ten.', "The shop opens at ten o'clock.", "The store opens at ten o'clock.", "The shop is opened at ten o'clock."],
  "Vi venter på servitøren.": ["We are waiting for the waiter.","We're waiting for the waiter.","We are waiting for the waitress.","We're waiting for the waitress.","We wait for the waiter.","We are waiting for the server."],
  "Han ser aldri på fotball.": ["He never watches football.","He never watches soccer.","He never looks at football."],
  "Gratulerer med dagen!": ["Happy birthday!","Happy birthday to you!","Congratulations!"],
  "Museet ligger ved havna.": ["The museum is by the harbour.","The museum is by the harbor.","The museum is at the harbour.","The museum is at the harbor.","The museum is near the harbour.","The museum lies by the harbour.","The museum is located by the harbour."],
  "Kan du dekke bordet?": ["Can you set the table?","Can you lay the table?","Could you set the table?","Could you lay the table?"],
  "Rommet har utsikt over havna.": ["The room has a view of the harbour.","The room has a view of the harbor.","The room has a view over the harbour.","The room has a view over the harbor.","The room overlooks the harbour.","The room overlooks the harbor."],
  "Nettet er veldig tregt i dag.": ["The internet is very slow today.","The Internet is very slow today.","The network is very slow today.","Today the internet is very slow."],
  "Har dere denne i en større størrelse?": ["Do you have this in a larger size?","Do you have this in a bigger size?","Do you have this one in a larger size?","Do you have this one in a bigger size?","Have you got this in a larger size?","Have you got this in a bigger size?"],
};

/**
 * Exercise for the interface language: with English, translations Norwegian → German expect English answers
 * (solution and solution sentence then also show English). Everything else stays unchanged.
 */
export function exerciseForLang<E extends Pick<Exercise, 'type' | 'payload' | 'solution'>>(ex: E, lang: 'de' | 'en' | undefined): E {
  if (lang !== 'en' || ex.type !== 'translation') return ex;
  const p = ex.payload as { source?: string; direction?: string };
  if (p.direction !== 'no_de' || !p.source) return ex;
  const en = NO_EN_ACCEPTED[p.source.trim()];
  if (!en?.length) return ex;
  return { ...ex, solution: { ...(ex.solution as object), accepted: en } };
}

/** Meanings of a vocabulary item as accepted answers (flashcard Norwegian → native language); in English additionally the English meaning. */
export function meaningAnswers(meaningDe: string, lang: 'de' | 'en' | undefined): string[] {
  // 0.23.2: remove notes in brackets BEFORE splitting – „bitte sehr (beim Geben/Anbieten)“ was split at the „/“
  // inside the bracket, so only „bitte sehr (beim Geben“ counted and „Bitte sehr“ was marked wrong
  const split = (m: string) => {
    const plain = m.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
    return [...new Set([...plain.split(/[,;/]/).map((s) => s.trim()).filter(Boolean), plain, m].filter(Boolean))];
  };
  const de = split(meaningDe);
  if (lang !== 'en') return de;
  const en = EN_MEANINGS[meaningDe] ?? EN_FIXES[meaningDe] ?? EN_LEARNING[meaningDe];
  return en ? [...split(en), ...de] : de;
}
