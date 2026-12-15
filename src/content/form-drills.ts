/**
 * Form training from the vocabulary (0.18.0): from the stored forms of every noun, verb and adjective an exercise is
 * generated automatically – no AI needed, graded reliably against the stored forms. Especially for the HTML version
 * and the phone app (no AI) there is a lot more to practise this way.
 *
 * - Nouns: the four forms (en bil – bilen – biler – bilene), feminine with both variants („ei/en“, „-a/-en“).
 * - Verbs: infinitive, present, past, perfect (å kjøre – kjører – kjørte – har kjørt).
 * - Adjectives: before an en-word, before an et-word, plural/definite (stor – stort – store); words stored with their
 *   comparison (god – bedre – best) ask for that instead (0.29.1).
 * Practice set per lesson: `forms.<lessonId>`; the form training (`FORMS_PRACTICE`) takes the sets of all completed
 * lessons (since 0.27.1 not the current one) and only the form types the path has taught (`FORM_UNLOCK`). IDs are stable (`form.<vocabulary id in ASCII>`), so progress stays valid.
 */
import type { Exercise } from '../domain/exercise-schema.ts';
import type { VocabItem } from './schema.ts';

/**
 * 0.27.1 (owner's feedback: forms could be practised before the learning path got there): a form type only comes
 * once the lesson that teaches its grammar is completed – nouns and adjectives with „Substantiv“ (a1-03: g-bestemt,
 * g-plural, g-adjektiv), verbs with past and perfect with „Flyttedagen“ (a2-02: g-preteritum). Words only from
 * completed lessons.
 */
export const FORM_UNLOCK: Record<string, { lessonId: string; title: string; level: string }> = {
  'g.plural': { lessonId: 'a1-03', title: 'Substantiv', level: 'A1' },
  'g.adjectives': { lessonId: 'a1-03', title: 'Substantiv', level: 'A1' },
  'g.preterite': { lessonId: 'a2-02', title: 'Flyttedagen', level: 'A2' },
};

/** Is this form exercise (by its skill) already taught by the learning path? */
export function formDrillOpen(skillId: string, completed: ReadonlySet<string>): boolean {
  const u = FORM_UNLOCK[skillId];
  return !!u && completed.has(u.lessonId);
}

/** Can the form training start at all? */
export function formsReady(completed: ReadonlySet<string>): boolean {
  return Object.values(FORM_UNLOCK).some((u) => completed.has(u.lessonId));
}

export const FORMS_LOCKED_MESSAGE =
  'Das Formentraining startet nach der Lektion „Substantiv“ (A1) – dort lernst du die Formen der Substantive und Adjektive. Die Verbformen kommen mit „Flyttedagen“ (A2) dazu.';

/** Practice id the client asks for; resolved to the per-lesson sets on the server/in the HTML version. */
export const FORMS_PRACTICE = 'forms';
export const formsPracticeId = (lessonId: string): string => `${FORMS_PRACTICE}.${lessonId}`;

const NOUN_LABELS = ['unbestimmt Singular', 'bestimmt Singular', 'unbestimmt Plural', 'bestimmt Plural'];
const VERB_LABELS = ['Infinitiv', 'Präsens', 'Präteritum', 'Perfekt'];
// 0.29.1 (owner's feedback): „en-Wort“ read as if the adjective itself had a gender
const ADJ_LABELS = ['vor en-Wort (en …)', 'vor et-Wort (et …)', 'Plural / bestimmt (-e)'];
const COMPARISON_LABELS = ['Grundform', 'Komparativ', 'Superlativ'];
/** Own line in the explanation: the first two forms are the same, which looks like a mistake without the rule. */
export const IG_RULE = 'Adjektive auf -ig bekommen vor et-Wörtern kein -t: „et billig hus“.';

/** „ei skje / en skje“ → ['ei skje', 'en skje']; empty or annotated forms → null (not usable). */
function variants(form: string): string[] | null {
  if (!form || /[()]/.test(form) || form.includes('–')) return null;
  const parts = form.split('/').map((p) => p.trim()).filter(Boolean);
  return parts.length ? parts : null;
}

/** Exercise IDs are ASCII only: æ → ae, ø → oe, å → aa. */
const asciiId = (s: string): string => s.replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa');

function base(v: VocabItem, lessonId: string) {
  return {
    id: `form.${asciiId(v.id)}`,
    level: v.level,
    objective: 'Formen üben',
    hints: [],
    difficulty: 2,
    source: 'seed' as const,
    lessonId: null,
    grammarTopicId: null,
    practiceId: formsPracticeId(lessonId),
  };
}

/** Generates the form exercises for all words with complete forms that belong to a lesson. */
export function buildFormDrills(vocabulary: VocabItem[]): Exercise[] {
  const out: Exercise[] = [];
  for (const v of vocabulary) {
    if (!v.lessonId) continue;
    const cells = v.forms.map(variants);
    if (cells.some((c) => c === null)) continue;
    const forms = cells as string[][];
    if (v.pos === 'subst' && (v.gender === 'm' || v.gender === 'f' || v.gender === 'n') && forms.length === 4) {
      out.push({
        ...base(v, v.lessonId),
        type: 'noun_inflection',
        skillId: 'g.plural',
        area: 'grammar',
        instruction: 'Ergänze die vier Formen des Substantivs.',
        payload: { lemma: forms[0]![0]!, meaning: v.meaningDe, labels: NOUN_LABELS },
        solution: { cells: forms.map((accepted, i) => ({ label: NOUN_LABELS[i]!, accepted })) },
        explanation: forms.map((f) => f.join(' / ')).join(' – '),
        errorCategory: 'definite_form',
      } as Exercise);
    } else if (v.pos === 'verb' && forms.length === 4) {
      // The infinitive also counts without „å“, the perfect also without „har“
      const accepted = forms.map((f, i) => (i === 0 ? [...f, ...f.map((x) => x.replace(/^å /, ''))] : i === 3 ? [...f, ...f.map((x) => x.replace(/^har /, ''))] : f)).map((f) => [...new Set(f)]);
      out.push({
        ...base(v, v.lessonId),
        type: 'conjugation',
        skillId: 'g.preterite',
        area: 'grammar',
        instruction: 'Ergänze die Verbformen.',
        payload: { verb: forms[0]![0]!, meaning: v.meaningDe, labels: VERB_LABELS },
        solution: { cells: accepted.map((a, i) => ({ label: VERB_LABELS[i]!, accepted: a })) },
        explanation: forms.map((f) => f.join(' / ')).join(' – '),
        errorCategory: 'verb_past',
      } as Exercise);
    } else if (v.pos === 'adj' && forms.length === 3) {
      // Plural/definite always ends in -e; otherwise the stored forms are the comparison (best, størst, minst)
      const comparison = !forms[2]!.some((f) => f.endsWith('e'));
      const labels = comparison ? COMPARISON_LABELS : ADJ_LABELS;
      const list = forms.map((f) => f.join(' / ')).join(' – ');
      out.push({
        ...base(v, v.lessonId),
        type: 'conjugation',
        skillId: 'g.adjectives',
        area: 'grammar',
        instruction: comparison ? 'Ergänze die Steigerungsformen des Adjektivs.' : 'Ergänze die Formen des Adjektivs.',
        payload: { verb: forms[0]![0]!, meaning: v.meaningDe, labels },
        solution: { cells: forms.map((accepted, i) => ({ label: labels[i]!, accepted })) },
        explanation: !comparison && forms[0]![0]!.endsWith('ig') ? `${list}\n${IG_RULE}` : list,
        errorCategory: 'adjective',
      } as Exercise);
    }
  }
  return out;
}
