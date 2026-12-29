/** Norwegian course, review 2026-12-29, low findings: culture, listening, exam model texts, speaking, English pack. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NORSKPROVE } from '../../src/content/norskprove.ts';
import { CULTURE } from '../../src/content/kultur.ts';
import { listeningItems } from '../../src/content/listening.ts';
import { STORIES } from '../../src/content/stories.ts';
import { SOLUTION_DE } from '../../src/content/solution-translations.ts';
import { loadContent } from '../../src/content/index.ts';
import { countWords } from '../../src/domain/exam.ts';
import { EN_FIXES } from '../../src/client/i18n/en-korrekturen.ts';
import { EN_LEARNING } from '../../src/client/i18n/en-learning.ts';

const en = (de: string): string | undefined => EN_FIXES[de] ?? EN_LEARNING[de];
const all = JSON.stringify(loadContent());

test('Exam model texts reach the minimum length the task asks for', () => {
  for (const s of NORSKPROVE) for (const w of s.writing) assert.ok(countWords(w.model) >= w.minWords && countWords(w.model) <= w.maxWords, `${w.id}: ${countWords(w.model)} words`);
  const letter = NORSKPROVE.flatMap((s) => s.writing).find((w) => w.id === 'np-b2-s1');
  assert.ok(letter?.model.includes('For det tredje'), 'the hint asks for three arguments');
  const complaint = NORSKPROVE.flatMap((s) => s.writing).find((w) => w.id === 'np-b1-s1');
  assert.ok(complaint?.model.includes('27. mai'), 'two weeks late: promised by 13 May, delivered 27 May');
});

test('Speaking practice „æ, ø, å“ has a sentence with each of the three letters', () => {
  const speak = loadContent().exercises.filter((e) => e.id.startsWith('s-a0-02'));
  const text = JSON.stringify(speak.map((e) => e.payload));
  for (const letter of ['æ', 'ø', 'å']) assert.ok(text.includes(letter), letter);
  for (const de of ['Ich lerne Norwegisch.', 'Das Wetter ist schön.', 'Zielsatz: „Jeg lærer norsk.“ – Ich lerne Norwegisch.', 'Zielsatz: „Været er fint.“ – Das Wetter ist schön.']) assert.ok(en(de), de);
});

test('Idiomatic prepositions and consistent facts in spoken texts', () => {
  assert.ok(all.includes('rekker bussen på Voss?') && !all.includes('bussen i Voss'));
  assert.ok(STORIES.some((s) => s.text.includes('Hun ble på hytta i tre uker')));
  assert.equal(CULTURE.find((k) => k.id === 'russ')?.example.no, 'Russen feirer fram til 17. mai.', 'the card says the party ends on 17 May');
  assert.equal(en('Die Abschlussschüler feiern bis zum 17. Mai.'), 'The school leavers party until 17 May.');
  assert.equal(listeningItems.find((l) => l.id === 'h-a0-02')?.title, 'På hotellet', 'the hotel dialogue has no telephone in it');
  assert.equal(en('Hörverstehen: På hotellet'), 'Listening comprehension: På hotellet');
});

test('German solution translations: spelling and idiom, each with its English text', () => {
  assert.equal(SOLUTION_DE['seksten, sytten, atten, nitten, tjue'], 'sechzehn, siebzehn, achtzehn, neunzehn, zwanzig');
  assert.match(SOLUTION_DE['Jeg ringte legevakten fordi fastlegen ikke var på kontoret'] ?? '', /nicht in der Praxis war/);
  assert.match(SOLUTION_DE['Jeg forstår argumentet, men tallene bygger på et lite utvalg.'] ?? '', /kleinen Stichprobe/);
  assert.match(SOLUTION_DE['Hvis vi hadde mer tid, ville vi reist til Lofoten'] ?? '', /auf die Lofoten/);
  for (const key of ['seksten, sytten, atten, nitten, tjue', 'Jeg ringte legevakten fordi fastlegen ikke var på kontoret', 'Jeg forstår argumentet, men tallene bygger på et lite utvalg.']) {
    assert.ok(en(SOLUTION_DE[key]!), key);
  }
});

test('English pack: Norwegian key words stay Norwegian, no German sound spelling, right word meanings', () => {
  assert.equal(en('die (Relativpronomen) = som.'), 'who/that (relative pronoun) = som.');
  assert.equal(en('dagegen, hingegen'), 'on the other hand, however');
  assert.equal(en('Adjektive auf -isk: mer/mest.'), 'Adjectives ending in -isk: mer/mest.');
  for (const de of ['hvis + hadde + Partizip.', 'hvis + Präteritum, ville + Infinitiv.', 'Irreal: hvis + Präteritum.']) assert.match(en(de) ?? '', /hvis \+/, de);
  assert.equal(en('I morgen – Verb – Subjekt – ikke.'), 'I morgen – verb – subject – ikke.');
  assert.match(en('Der Patient wird ins Krankenhaus überwiesen.') ?? '', /referred/);
  assert.match(en('Bei hv- am Wortanfang ist das h stumm: hva → „va“, hvor → „vur“.') ?? '', /„voor“/);
  assert.match(en('7 = sju. Die ältere Form „syv“ ist ebenfalls korrekt. „sjø“ heißt See.') ?? '', /means sea/);
  for (const [de, text] of Object.entries({ ...EN_LEARNING, ...EN_FIXES })) {
    if (de.includes('(sjø – See)')) assert.ok(text.includes('(sjø – sea)'), de);
    if (de.includes('„god“ (gut) klingt etwa wie „gu“')) assert.ok(text.includes('„goo“') && !text.includes('„gu“'), de);
  }
});
