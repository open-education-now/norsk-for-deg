/**
 * Form training of the German course: from the stored forms of the lesson words. Nouns: article + plural; verbs: er-form,
 * simple past, perfect; adjectives: comparison. A form type only comes once the lesson that teaches it is completed.
 */
import { T } from '../course/text.ts';
import { formsPracticeId } from '../domain/forms.ts';
import type { Exercise } from '../domain/exercise-schema.ts';
import type { VocabItem } from '../content/schema.ts';

export const FORM_UNLOCK: Record<string, string> = { 'g.plural': 'a1-03', 'g.past': 'a2-02', 'g.adjectives': 'a2-11' };
export const formDrillOpen = (skillId: string, completed: ReadonlySet<string>): boolean => {
  const l = FORM_UNLOCK[skillId];
  return !!l && completed.has(l);
};
export const formsReady = (completed: ReadonlySet<string>): boolean => Object.values(FORM_UNLOCK).some((l) => completed.has(l));
export const FORMS_LOCKED = T(
  'Form training starts after the lesson „der, die, das“ (A1): articles and plurals. The verb forms follow with „Der Umzug“ and the comparison with „Kleidung kaufen“ (A2).',
  'Formtreningen starter etter leksjonen „der, die, das“ (A1): artikler og flertall. Verbformene kommer med „Der Umzug“ og gradbøyning med „Kleidung kaufen“ (A2).',
);

const SG = T('singular with article', 'entall med artikkel');
const PL = T('plural', 'flertall');
const ER = T('he/she (present)', 'han/hun (presens)');
const PAST = T('he/she (simple past)', 'han/hun (preteritum)');
const PERF = T('perfect (with hat/ist)', 'perfektum (med hat/ist)');
const COMP = T('comparative', 'komparativ');
const SUP = T('superlative (am …)', 'superlativ (am …)');

/**
 * Second correct forms of verbs (Duden), accepted next to the form the lesson teaches: [er-form, simple past, perfect].
 * „ist gestanden/gelegen/gehangen“ is the standard in the south, Austria and Switzerland; „hängte, hat gehängt“ is „hängen“ with an object.
 */
export const VERB_VARIANTS: Record<string, [string[], string[], string[]]> = {
  backen: [['bäckt'], ['buk'], []],
  schwimmen: [[], [], ['hat geschwommen']],
  stehen: [[], [], ['ist gestanden']],
  liegen: [[], [], ['ist gelegen']],
  hängen: [[], ['hängte'], ['hat gehängt', 'ist gehangen']],
  einwenden: [[], ['wandte ein'], ['hat eingewandt']],
  abwägen: [[], ['wägte ab'], ['hat abgewägt']],
};
/** The taught form of a verb (1 = er-form, 2 = simple past, 3 = perfect) and its accepted variants. */
export const verbForms = (v: VocabItem, i: 1 | 2 | 3): string[] => [v.forms[i]!, ...(VERB_VARIANTS[v.lemma]?.[i - 1] ?? [])];

export function buildFormDrills(vocabulary: VocabItem[]): Exercise[] {
  const out: Exercise[] = [];
  for (const v of vocabulary) {
    if (!v.lessonId || v.forms.some((f) => /[()/]/.test(f))) continue;
    const base = {
      id: `form.${v.id}`, level: v.level, objective: T('Practising forms', 'Øve på former'), hints: [], difficulty: 2, source: 'seed' as const,
      lessonId: null, grammarTopicId: null, practiceId: formsPracticeId(v.lessonId), area: 'grammar' as const, explanation: `„${v.forms.join(' – ')}“`,
    };
    const cells = (list: [string, string[]][]) => ({ labels: list.map((x) => x[0]), solution: { cells: list.map(([label, accepted]) => ({ label, accepted })) } });
    if (v.pos === 'subst' && v.gender !== 'pl' && v.forms.length === 2) {
      const pl = v.forms[1]!;
      const c = cells([[SG, [v.forms[0]!]], [PL, [pl, pl.replace(/^die /, '')]]]);
      out.push({ ...base, type: 'noun_inflection', skillId: 'g.plural', instruction: T('Write the noun with its article and in the plural.', 'Skriv substantivet med artikkel og i flertall.'), payload: { lemma: v.lemma, meaning: v.meaningDe, labels: c.labels }, solution: c.solution, errorCategory: 'plural' } as Exercise);
    } else if (v.pos === 'verb' && v.forms.length === 4) {
      const c = cells([[ER, verbForms(v, 1)], [PAST, verbForms(v, 2)], [PERF, verbForms(v, 3)]]);
      out.push({ ...base, type: 'conjugation', skillId: 'g.past', instruction: T('Fill in the verb forms.', 'Fyll inn verbformene.'), payload: { verb: v.lemma, meaning: v.meaningDe, labels: c.labels }, solution: c.solution, errorCategory: 'verb_past' } as Exercise);
    } else if (v.pos === 'adj' && v.forms.length === 3) {
      const sup = v.forms[2]!;
      const c = cells([[COMP, [v.forms[1]!]], [SUP, [sup, sup.replace(/^am /, '')]]]);
      out.push({ ...base, type: 'conjugation', skillId: 'g.adjectives', instruction: T('Fill in the comparison.', 'Fyll inn gradbøyningen.'), payload: { verb: v.lemma, meaning: v.meaningDe, labels: c.labels }, solution: c.solution, errorCategory: 'adjective' } as Exercise);
    }
  }
  return out;
}
