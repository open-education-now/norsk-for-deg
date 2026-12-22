/** Time choice and start of a study session (LP-01): 5/15/30/60/90 minutes or custom. */
import { useState } from 'react';
import { LuPlay } from 'react-icons/lu';
import type { FreeSelection } from '../../domain/free-practice.ts';
import { ApiError, errorMessage, get, post } from '../lib/api.ts';
import { navigate } from '../lib/router.tsx';
import { cx } from '../lib/format.ts';
import { Alert, Button, Input } from './ui.tsx';
import { t } from '../i18n/index.ts';

const OPTIONS = [5, 15, 30, 60, 90];

export interface StartOptions {
  mode?: 'mixed' | 'reviews' | 'lesson' | 'grammar' | 'practice' | 'mistakes' | 'free';
  lessonId?: string;
  grammarTopicId?: string;
  practiceId?: string;
  focusCategories?: string[];
  plannerSource?: 'rules' | 'ai';
  /** Lesson: 'open' = only wrong/unanswered exercises, 'all' = from the beginning (0.15.0) */
  lessonScope?: 'open' | 'all';
  /** Skip the introduction (already read on the lesson page) */
  skipIntro?: boolean;
  /** 1.5.0 „Freies Üben“: chosen completed lessons and kind of exercise */
  free?: FreeSelection;
  /** 0.16.1: AI creates 10 new exercises (grammar topic, lesson or topic from the tutor) */
  aiGenerate?: boolean;
  aiTopic?: string;
}

export async function startSession(minutes: number, opts: StartOptions, replace = false): Promise<void> {
  // AI exercises take a bit longer (10 exercises are created first)
  const s = await post<{ id: string }>('/api/sessions', { minutes, mode: opts.mode ?? 'mixed', ...opts, replace }, opts.aiGenerate ? { timeoutMs: 240_000 } : {});
  navigate(`/sitzung/${s.id}`);
}

/** Start button that handles an already open session. */
export function useStarter() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [conflict, setConflict] = useState<{ minutes: number; opts: StartOptions } | null>(null);
  const start = async (minutes: number, opts: StartOptions = {}, replace = false): Promise<void> => {
    setBusy(true);
    setError('');
    try {
      await startSession(minutes, opts, replace);
    } catch (e) {
      if (e instanceof ApiError && e.code === 'session_exists') setConflict({ minutes, opts });
      else setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const conflictUi = conflict ? (
    <Alert tone="warning" title={t("Es gibt noch eine offene Sitzung")}>
      <p>{t("Du kannst sie fortsetzen oder eine neue Sitzung beginnen. Bereits gespeicherte Antworten bleiben erhalten.")}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          size="sm"
          onClick={async () => {
            const r = await get<{ session: { id: string } | null }>('/api/sessions/active');
            if (r.session) navigate(`/sitzung/${r.session.id}`);
          }}
        >{t("Offene Sitzung fortsetzen")}</Button>
        <Button size="sm" variant="secondary" onClick={() => void start(conflict.minutes, conflict.opts, true)}>{t("Neue Sitzung starten")}</Button>
      </div>
    </Alert>
  ) : null;
  return { start, busy, error, conflictUi };
}

export function StartSession({ defaultMinutes, opts = {}, label = t("Sitzung starten") }: { defaultMinutes: number; opts?: StartOptions; label?: string }) {
  const [minutes, setMinutes] = useState<number>(OPTIONS.includes(defaultMinutes) ? defaultMinutes : 15);
  const [custom, setCustom] = useState(OPTIONS.includes(defaultMinutes) ? '' : String(defaultMinutes));
  // 0.31.0: the free choice only on request – five buttons are enough for almost everyone
  const [free, setFree] = useState(Boolean(custom));
  const { start, busy, error, conflictUi } = useStarter();
  const effective = custom ? Math.max(1, Math.min(240, Number(custom) || 0)) : minutes;
  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="sr-only">{t("Wie viel Zeit hast du?")}</legend>
        <div className="mb-1 flex min-h-11 flex-wrap items-center justify-between gap-x-3">
          <span className="text-sm font-medium" aria-hidden>{t("Wie viel Zeit hast du?")}</span>
          {free ? null : <button type="button" onClick={() => setFree(true)} className="rounded-lg text-sm font-medium text-fjord-strong underline-offset-2 hover:underline dark:text-sage">{t('Andere Zeit')}</button>}
        </div>
        <div className="time-row" role="radiogroup">
          {OPTIONS.map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={!custom && minutes === m}
              onClick={() => {
                setMinutes(m);
                setCustom('');
              }}
              className={cx(
                'rounded-xl border font-medium transition-colors',
                !custom && minutes === m ? 'border-fjord-strong bg-fjord-strong text-white' : 'border-line-strong bg-white hover:bg-sage-soft dark:border-night-line-strong dark:bg-night dark:hover:bg-night-line',
              )}
            >
              {m}{t(" Min.")}</button>
          ))}
        </div>
        {free ? (
          <label className="mt-2 flex items-center gap-2 text-sm">
            <span>{t("Freie Dauer in Minuten")}</span>
            <Input
              type="number"
              min={1}
              max={240}
              placeholder={t("frei")}
              value={custom}
              onChange={(e: { target: { value: string } }) => setCustom(e.target.value)}
              className="w-24 py-2"
              aria-label={t("Freie Dauer in Minuten")}
            />
          </label>
        ) : null}
      </fieldset>
      {error ? <Alert tone="danger">{error}</Alert> : null}
      {conflictUi}
      <Button size="lg" icon={LuPlay} loading={busy} className="w-full sm:w-auto" data-testid="start-session" onClick={() => void start(effective, opts)} disabled={effective < 1}>
        {label} · {effective}{t(" Min.")}</Button>
    </div>
  );
}
