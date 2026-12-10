/**
 * Requests from 2026-12-03: informal „du“, display name in example sentences, writing feedback only on the own text,
 * robust AI exercises, error journal by topic.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { explanationCheck, formalAddress, ownTextOnly, revealsSolution, tidyGenerated } from '../../src/server/ai/features.ts';
import { tutorBase, conversationReviewSystem } from '../../src/server/ai/prompts.ts';
import { personalize } from '../../src/server/services/content.ts';
import { groupByErrorGroup } from '../../src/client/lib/format.ts';
import { ERROR_CATEGORIES } from '../../src/domain/exercise-schema.ts';

test('AI uses „du“: „Sie“ in the middle of a sentence is detected, at the start („Sie heißt Kari“) not', () => {
  assert.ok(formalAddress(['Hallo! Was kann ich für Sie tun?']));
  assert.ok(formalAddress(['Möchten Sie etwas bestellen?']));
  assert.equal(formalAddress(['Sie heißt Kari und wohnt in Oslo.']), null);
  assert.equal(formalAddress(['Was möchtest du bestellen?']), null);
  assert.match(tutorBase('de'), /IMMER mit „du“/);
  assert.match(tutorBase('de'), /klassische norwegische Namen/);
  assert.match(conversationReviewSystem('de'), /„Du hast …“/);
  assert.match(conversationReviewSystem('en'), /„You …“/);
});

test('The display name replaces the placeholder name in exercise and solution', () => {
  const ex = { payload: { source: 'Ich heiße Maxim.' }, solution: { accepted: ['Jeg heter Maxim.', 'Mitt navn er Maxim.'] }, hint: 'Maximal zwei Wörter' };
  const p = personalize(ex, 'Laura');
  assert.equal(p.payload.source, 'Ich heiße Laura.');
  assert.deepEqual(p.solution.accepted, ['Jeg heter Laura.', 'Mitt navn er Laura.']);
  assert.equal(p.hint, 'Maximal zwei Wörter', 'nur ganze Wörter');
});

test('Writing feedback: only changes that really are in the own text', () => {
  const change = (original: string, corrected: string) => ({ original, corrected, explanation: 'x', category: 'other' as const, kind: 'error' as const });
  const ok = ownTextOnly('Jeg har jobbe i dag.', { corrected_text: 'Jeg har jobbet i dag.', changes: [change('jobbe', 'jobbet'), change('Jeg liker kaffe', 'Jeg liker te')], off_task: false });
  assert.deepEqual(ok.changes.map((c) => c.original), ['jobbe']);
  assert.equal(ok.off_task, false);
  const off = ownTextOnly('Hallo', { corrected_text: 'Hei!', changes: [change('Hallo', 'Hei!')], off_task: true });
  assert.equal(off.changes.length, 0);
  assert.equal(off.corrected_text, 'Hallo');
});

test('AI exercises: gaps unified, translation in brackets without a gap as a hint, sentence split into words', () => {
  const base = { instruction: 'x', hints: [] as string[], explanation: 'x', difficulty: 1, error_category: 'pronoun' as const };
  const c = tidyGenerated({ ...base, type: 'cloze', payload: { text: 'Hun snakker til _____. (Sie spricht zu _____.)' }, solution: { blanks: [['meg']] } });
  assert.equal(c.payload.text, 'Hun snakker til ___.');
  assert.deepEqual(c.hints, ['Sie spricht zu ….']);
  const e = tidyGenerated({ ...base, type: 'error_detection', payload: { tokens: ['Hun snakker til jeg.'] }, solution: { errorIndex: 3, correction: 'meg' } });
  assert.deepEqual(e.payload.tokens, ['Hun', 'snakker', 'til', 'jeg']);
});

test('Error journal: every error type belongs to exactly one topic group', () => {
  const groups = groupByErrorGroup(ERROR_CATEGORIES.map((category, i) => ({ category, id: i })));
  const all = groups.flatMap((g) => g.items.map((x) => x.category));
  assert.deepEqual([...all].sort(), [...ERROR_CATEGORIES].sort());
  assert.equal(groups[0]!.label, 'Wörter & Schreibweise');
  // unknown category → other
  assert.equal(groupByErrorGroup([{ category: 'neu' }]).at(-1)!.label, 'Sonstiges');
});

test('AI learning recommendation: unknown or too many focus areas and odd minutes do not make the answer invalid', async () => {
  const { recommendationSchema } = await import('../../src/server/ai/schemas.ts');
  const r = recommendationSchema.parse({ recommendation: 'Übe zuerst deine fälligen Karten.', focus_categories: ['verb_past', 'gibt-es-nicht', 'plural', 'negation', 'question'], suggested_minutes: '20' });
  assert.deepEqual(r.focus_categories, ['verb_past', 'plural', 'negation']);
  assert.equal(r.suggested_minutes, 15);
  assert.deepEqual(recommendationSchema.parse({ recommendation: 'x', focus_categories: 'plural', suggested_minutes: 75 }).focus_categories, ['plural']);
  assert.equal(recommendationSchema.parse({ recommendation: 'x', suggested_minutes: 75 }).suggested_minutes, 60);
});

test('Tutor in the session: a revealed solution is detected, short words and partial words are not', () => {
  assert.ok(revealsSolution('Die Lösung ist „Jeg heter Kari.“', ['Jeg heter Kari.']));
  assert.ok(revealsSolution('Probier mal SPISER.', ['spiser']));
  assert.equal(revealsSolution('Denk an die V2-Regel: Das Verb steht an zweiter Stelle.', ['Jeg heter Kari.']), null);
  assert.equal(revealsSolution('Das Wort „en“ ist der Artikel.', ['en']), null, 'zu kurz');
  assert.equal(revealsSolution('Wer spiseres?', ['spiser']), null, 'nur ganze Wörter');
});

test('AI learning recommendation: completion claim for an open lesson is detected (0.15.0)', async () => {
  const { falseCompletionClaim } = await import('../../src/server/ai/features.ts');
  assert.ok(falseCompletionClaim('Da du die Lektion „Familien“ abgeschlossen hast, solltest du jetzt …', ['Familien']));
  assert.ok(falseCompletionClaim('Super, Familien ist fertig! Weiter mit …', ['Familien']));
  assert.equal(falseCompletionClaim('Beginne als Nächstes die Lektion „Familien“.', ['Familien']), null);
  assert.equal(falseCompletionClaim('Du hast „Hei!“ abgeschlossen. Starte jetzt „Familien“.', ['Familien']), null, 'abgeschlossene andere Lektion – mit Abstand');
});

test('third person („die Lernende“) is detected and repaired (0.15.4)', () => {
  assert.match(formalAddress(['Die Lernende hat das Verb an die falsche Stelle gesetzt.']) ?? '', /dritten Person/);
  assert.match(formalAddress(['Hier hat der Lernende „jeg gikk“ geschrieben.']) ?? '', /dritten Person/);
  assert.equal(formalAddress(['Du hast das Verb an die falsche Stelle gesetzt.']), null);
  assert.match(explanationCheck(['Here the learner put the verb in the wrong position.'], 'en') ?? '', /third person/);
  assert.equal(explanationCheck(['Here you put the verb in the wrong position.'], 'en'), null);
});

test('Tutor: a sentence mixing German and Norwegian is repaired (0.15.6)', async () => {
  const { tutorLanguageCheck } = await import('../../src/server/ai/features.ts');
  const base = { corrections: [], exercise_suggestion: null };
  const bad = tutorLanguageCheck('de', { ...base, reply: 'Wie würdest du auf Norwegisch antworten, wenn du ihm sagst: "Ja, ich kann hjelpe deg. Her er et verktøy."?' });
  assert.match(bad ?? '', /mischt Deutsch und Norwegisch/);
  const good = tutorLanguageCheck('de', { ...base, reply: 'Wie würdest du auf Norwegisch antworten, wenn du ihm sagst: „Ja, ich kann dir helfen. Hier ist ein Werkzeug.“? Lars fragt: „Kan du hjelpe meg?“' });
  assert.equal(good, null);
});
