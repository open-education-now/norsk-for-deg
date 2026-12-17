/**
 * Multiple-choice questions of the Norskprøve training and the stories (0.25.0). The solution comes from the API only
 * after handing in (POST /api/questions/:id/check) – like all exercises (rule 6).
 */
import { course } from '../../course/current.ts';
import { LuCheck, LuX } from 'react-icons/lu';
import { post } from '../lib/api.ts';
import { cx } from '../lib/format.ts';
import { t } from '../i18n/index.ts';

export interface PublicQuestion {
  id: string;
  q: string;
  options: string[];
}

export type CheckResult = { correct: boolean; correctIndex: number };

/** Checks all answered questions; unanswered ones count as wrong. */
export async function checkAnswers(questions: PublicQuestion[], answers: Record<string, number>): Promise<Record<string, CheckResult>> {
  const out: Record<string, CheckResult> = {};
  for (const q of questions) {
    const a = answers[q.id];
    if (a === undefined) {
      // not answered: show the solution without counting it as right
      const r = await post<CheckResult>(`/api/questions/${q.id}/check`, { answer: 9 });
      out[q.id] = { correct: false, correctIndex: r.correctIndex };
    } else out[q.id] = await post<CheckResult>(`/api/questions/${q.id}/check`, { answer: a });
  }
  return out;
}

export function ExamQuestions({ questions, answers, results, onAnswer }: { questions: PublicQuestion[]; answers: Record<string, number>; results: Record<string, CheckResult> | null; onAnswer: (id: string, index: number) => void }) {
  return (
    <ol className="space-y-5">
      {questions.map((q, qi) => {
        const r = results?.[q.id];
        return (
          <li key={q.id} data-testid={`question-${q.id}`}>
            <p lang={course().tag} className="mb-2 font-medium">
              {qi + 1}. {q.q}
            </p>
            <div className="grid gap-2" role="radiogroup" aria-label={q.q}>
              {q.options.map((o, i) => {
                const chosen = answers[q.id] === i;
                const right = r && r.correctIndex === i;
                const wrong = r && chosen && !r.correct;
                return (
                  <button
                    key={i}
                    type="button"
                    role="radio"
                    aria-checked={chosen}
                    disabled={!!results}
                    onClick={() => onAnswer(q.id, i)}
                    className={cx(
                      'flex items-center gap-3 rounded-xl border px-4 py-2.5 text-left text-sm transition-colors focus-visible:outline-3 disabled:cursor-default',
                      !results && chosen && 'border-fjord-strong bg-sage dark:bg-fjord/30',
                      !results && !chosen && 'border-line-strong bg-white hover:bg-sage-soft dark:border-night-line-strong dark:bg-night dark:hover:bg-night-line',
                      right && 'border-success bg-success-soft dark:bg-success/20',
                      wrong && 'border-danger bg-danger-soft dark:bg-danger/20',
                      results && !right && !wrong && 'border-line opacity-70 dark:border-night-line',
                    )}
                  >
                    <span lang={course().tag} className="flex-1">{o}</span>
                    {right ? <LuCheck className="h-4 w-4 text-success" aria-label={t('richtige Antwort')} /> : wrong ? <LuX className="h-4 w-4 text-danger" aria-label={t('deine Antwort – falsch')} /> : null}
                  </button>
                );
              })}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
