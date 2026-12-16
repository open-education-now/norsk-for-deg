/** Feedback after an answer: result, hint, model solution, explanation, correction options (AC-04). */
import { RichText } from '../RichText.tsx';
import { useState } from 'react';
import { LuCheck, LuSparkles, LuUndo2, LuX } from 'react-icons/lu';
import { errorMessage, post } from '../../lib/api.ts';
import { cx } from '../../lib/format.ts';
import { Alert, Badge, Button, No, SpeakButton } from '../ui.tsx';
import { ClickableText } from '../ClickableText.tsx';
import { Sparks } from '../LearningTrail.tsx';
import { praise } from '../../lib/combo.ts';
import { t, tText } from '../../i18n/index.ts';

export interface Attempt {
  id: string;
  exerciseId: string;
  result: string;
  score: number;
  gradedBy: 'rules' | 'ai' | 'user';
  overridden: boolean;
  answer: unknown;
  feedback: {
    result: string;
    message: string;
    correctAnswers: string[];
    note?: string;
    details?: { label: string; given: string; expected: string; ok: boolean }[];
    reviewable: boolean;
    explanation: string;
    /** whole solution sentence with translation (0.15.4; missing for older answers) */
    solution?: { no: string; de: string | null } | null;
    ai?: { verdict: string; confidence: number; corrected: string; explanation: string; label: string };
    originalResult?: string;
  };
}

/** Exercises with exactly one unambiguous solution: no „My answer was correct“ (would distort the statistics). */
const CLOSED_TYPES = new Set(['multiple_choice', 'match_pairs']);

const ok = (r: string): boolean => r === 'correct' || r === 'correct_with_typo';

/**
 * Whole sentence (request 2026-12-09): full Norwegian text of the solution with clickable words (word info as in reading)
 * and the translation below – also for a correct answer, so that the whole text can be followed.
 */
function SolutionSentence({ solution }: { solution: { no: string; de: string | null } }) {
  const noLines = solution.no.split('\n');
  const deLines = solution.de?.split('\n') ?? [];
  return (
    <div className="rounded-xl bg-paper/70 p-3 text-sm dark:bg-night-card" data-testid="solution-sentence">
      <div className="mb-1 flex items-center gap-2">
        <p className="text-forest-soft dark:text-night-muted">{t('Ganzer Satz – tippe auf ein Wort für die Bedeutung:')}</p>
        <SpeakButton text={noLines.map((l) => l.replace(/^[^:]{1,30}:\s*/, '')).join(' ')} className="ml-auto h-7 w-7" />
      </div>
      <div className="space-y-1">
        {noLines.map((line, i) => (
          <div key={i}>
            <ClickableText text={line} className="font-medium" />
            {deLines[i] ? <p className="text-forest-soft dark:text-night-muted">{deLines[i]}</p> : null}
          </div>
        ))}
      </div>
      {solution.de ? <p className="mt-1 text-xs text-forest-soft dark:text-night-muted">{t('Übersetzung teils maschinell erstellt.')}</p> : null}
    </div>
  );
}

export function Feedback({ attempt, combo = 0, exerciseType, aiConfigured, onChanged }: { attempt: Attempt; /** correct answers in a row (0.31.0) */ combo?: number; exerciseType: string; aiConfigured: boolean; onChanged: () => void }) {
  const [busy, setBusy] = useState<'' | 'override' | 'ai'>('');
  const [error, setError] = useState('');
  const fb = attempt.feedback;
  const good = ok(attempt.result);
  const revealed = attempt.result === 'revealed';
  const tone = good ? 'border-success/30 bg-success-soft dark:bg-success/15' : revealed ? 'border-line bg-sage-soft dark:bg-night-line/60' : attempt.result === 'almost' ? 'border-sand bg-sand-soft dark:bg-sand/15' : 'border-danger/30 bg-danger-soft dark:bg-danger/15';

  const override = async (correct: boolean): Promise<void> => {
    setBusy('override');
    setError('');
    try {
      await post(`/api/attempts/${attempt.id}/override`, { correct });
      onChanged();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy('');
    }
  };
  const aiReview = async (): Promise<void> => {
    setBusy('ai');
    setError('');
    try {
      await post(`/api/attempts/${attempt.id}/ai-review`, {}, { timeoutMs: 45_000 });
      onChanged();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy('');
    }
  };

  return (
    <div className={cx('space-y-4 rounded-2xl border p-5 animate-fade-in', tone)} role="status" aria-live="polite">
      <div className="flex items-center gap-3">
        {good ? (
          <span className="check-pop">
            <LuCheck className="h-5 w-5" aria-hidden />
            <Sparks />
          </span>
        ) : (
          <span className={cx('grid h-9 w-9 place-items-center rounded-full text-white', revealed ? 'bg-forest-soft' : 'bg-danger')}>
            <LuX className="h-5 w-5" aria-hidden />
          </span>
        )}
        <div>
          <p className="font-semibold">{good ? (attempt.result === 'correct_with_typo' ? t("Richtig – kleiner Tippfehler") : t('Richtig')) : revealed ? t("Lösung aufgedeckt") : attempt.result === 'almost' ? t("Fast richtig") : t("Noch nicht richtig")}</p>
          <div className="flex flex-wrap gap-1.5">
            {good && praise(combo) ? (
              <Badge tone="sand">
                <No className="font-semibold">{praise(combo)}</No> {t('{0} richtig in Folge', { 0: combo })}
              </Badge>
            ) : null}
            {attempt.gradedBy === 'ai' ? <Badge tone="sand">{t("KI-Bewertung")}</Badge> : null}
            {attempt.gradedBy === 'user' ? <Badge tone="outline">{t("von dir korrigiert")}</Badge> : null}
          </div>
        </div>
      </div>
      {fb.note ? (
        <p className="text-sm">
          <RichText text={tText(fb.note)} />
        </p>
      ) : null}
      {fb.details && fb.details.length > 0 && exerciseType !== 'match_pairs' ? (
        <ul className="grid gap-1.5 text-sm sm:grid-cols-2">
          {fb.details.map((d) => (
            <li key={d.label} className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-forest-soft dark:text-night-muted">{t(d.label)}:</span>
              <No className={d.ok ? 'text-success' : 'text-danger line-through'}>{d.given || '—'}</No>
              {!d.ok ? <No className="font-medium">{d.expected}</No> : null}
            </li>
          ))}
        </ul>
      ) : null}
      {fb.solution ? <SolutionSentence solution={fb.solution} /> : null}
      {(!good || exerciseType === 'translation' || exerciseType === 'flashcard') && !(fb.solution && fb.correctAnswers.length === 1 && fb.correctAnswers[0] === fb.solution.no) ? (
        <div className="text-sm">
          <p className="mb-1 text-forest-soft dark:text-night-muted">{fb.correctAnswers.length > 1 ? (exerciseType === 'translation' ? t("Mögliche Lösungen:") : t("Lösung:")) : t("Lösung:")}</p>
          <ul className="space-y-0.5">
            {fb.correctAnswers.map((a) => (
              <li key={a}>
                <No className="font-medium">{a}</No>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {/* 0.30.0: listening exercises explain with the sentence itself – not twice if it is already shown above */}
      {fb.solution && fb.explanation === `„${fb.solution.no}“` ? null : (
        <p className="whitespace-pre-line text-sm leading-relaxed">
          <RichText text={fb.explanation} />
        </p>
      )}
      {fb.ai ? (
        <div className="rounded-xl border border-sand bg-paper/70 p-3 text-sm dark:bg-night-card">
          <p className="mb-1 flex items-center gap-1.5 font-medium">
            <LuSparkles className="h-4 w-4" aria-hidden />{t(" KI-Einschätzung (")}{Math.round(fb.ai.confidence * 100)}{t(" % sicher)")}</p>
          <p>
            <RichText text={fb.ai.explanation} />
          </p>
          {fb.ai.corrected ? (
            <p className="mt-1">{t("Korrigiert: ")}<No className="font-medium">{fb.ai.corrected}</No>
            </p>
          ) : null}
          <p className="mt-1 text-xs text-forest-soft dark:text-night-muted">{t(fb.ai.label)}</p>
        </div>
      ) : null}
      {!revealed ? (
        <div className="flex flex-wrap gap-2">
          {!good && fb.reviewable && aiConfigured && !fb.ai ? (
            <Button size="sm" variant="secondary" icon={LuSparkles} loading={busy === 'ai'} onClick={() => void aiReview()}>{t("Von der KI prüfen lassen")}</Button>
          ) : null}
          {!good && !CLOSED_TYPES.has(exerciseType) ? (
            <Button size="sm" variant="ghost" icon={LuUndo2} loading={busy === 'override'} onClick={() => void override(true)}>{t("Meine Antwort war richtig")}</Button>
          ) : attempt.gradedBy !== 'rules' || exerciseType === 'flashcard' ? (
            <Button size="sm" variant="ghost" icon={LuUndo2} loading={busy === 'override'} onClick={() => void override(false)}>{t("Doch als falsch werten")}</Button>
          ) : null}
        </div>
      ) : null}
      {error ? <Alert tone="danger">{error}</Alert> : null}
    </div>
  );
}
