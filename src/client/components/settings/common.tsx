/** Shared parts of the settings areas (0.31.0): saving at once, switches, choices, groups. */
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useApp, type Settings } from '../../app-context.ts';
import { errorMessage, put } from '../../lib/api.ts';
import { arrowTarget } from '../exercises/ExerciseInput.tsx';
import { Alert, Card, Select } from '../ui.tsx';
import { t } from '../../i18n/index.ts';

export type Message = { tone: 'success' | 'danger'; text: string } | null;
export const Saved = ({ msg }: { msg: Message }) => (msg ? <Alert tone={msg.tone}>{msg.text}</Alert> : null);

/**
 * Settings that save themselves: `change({...})` shows the new value at once, stores it and reports briefly
 * „Gespeichert“. If saving fails, the old value comes back with the error message.
 */
export function useSettings() {
  const { me, refreshMe } = useApp();
  const [s, setS] = useState<Settings>(me.settings as Settings);
  const latest = useRef(s);
  const [saved, setSaved] = useState(0);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!saved) return;
    const id = setTimeout(() => setSaved(0), 1800);
    return () => clearTimeout(id);
  }, [saved]);
  const change = async (patch: Partial<Settings>): Promise<boolean> => {
    const before = latest.current;
    latest.current = { ...before, ...patch };
    setS(latest.current);
    setError('');
    try {
      await put('/api/settings', latest.current);
      await refreshMe();
      setSaved(Date.now());
      return true;
    } catch (e) {
      latest.current = before;
      setS(before);
      setError(errorMessage(e));
      return false;
    }
  };
  const status = (
    <>
      <div aria-live="polite">{saved ? <p className="saved-toast" data-testid="settings-saved">{t('Gespeichert')}</p> : null}</div>
      {error ? <Alert tone="danger">{error}</Alert> : null}
    </>
  );
  return { s, change, status, notifySaved: () => setSaved(Date.now()) };
}

/** Group of settings with heading. */
export function Group({ title, hint, children, testId }: { title: string; hint?: ReactNode; children: ReactNode; testId?: string }) {
  return (
    <Card {...(testId ? { 'data-testid': testId } : {})}>
      <h2 className="font-semibold">{title}</h2>
      {hint ? <p className="mt-1 text-sm text-forest-soft dark:text-night-muted">{hint}</p> : null}
      <div className="mt-4 space-y-5">{children}</div>
    </Card>
  );
}

/** On/off switch with explanation; the whole line can be tapped. */
export function Toggle({ label, hint, checked, onChange, testId }: { label: string; hint?: string; checked: boolean; onChange: (on: boolean) => void; testId?: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4">
      <span className="min-w-0">
        <span className="block text-sm font-medium">{label}</span>
        {hint ? <span className="mt-0.5 block text-xs text-forest-soft dark:text-night-muted">{hint}</span> : null}
      </span>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className="switch" {...(testId ? { 'data-testid': testId } : {})} />
    </label>
  );
}

/** Choice list that applies at once. */
export function Choice<T extends string | number>({ id, label, hint, value, options, onChange, testId }: { id: string; label: string; hint?: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void; testId?: string }) {
  // a value from earlier versions (free number fields) stays selectable
  const all = options.some(([v]) => v === value) ? options : [...options, [value, String(value)] as const];
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <Select id={id} value={String(value)} onChange={(e: { target: { value: string } }) => onChange((typeof value === 'number' ? Number(e.target.value) : e.target.value) as T)} {...(testId ? { 'data-testid': testId } : {})}>
        {all.map(([v, text]) => (
          <option key={String(v)} value={String(v)}>
            {text}
          </option>
        ))}
      </Select>
      {hint ? <p className="text-xs text-forest-soft dark:text-night-muted">{hint}</p> : null}
    </div>
  );
}

/**
 * Arrow keys, Home and End in a group with role="radiogroup" (review 2026-12-29, ux-design-16) – the same rule as for the
 * options of an exercise: only the focus moves, choosing stays with Enter/Space/click (a choice is saved at once).
 */
export function onRadioGroupKey(e: KeyboardEvent<HTMLElement>): void {
  const options = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]:not(:disabled)')];
  const next = arrowTarget(e.key, options.indexOf(document.activeElement as HTMLElement), options.length);
  if (next === null) return;
  e.preventDefault();
  options[next]?.focus();
}

/** Row of buttons for few, short choices (e.g. light/dark). */
export function Segmented<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label} onKeyDown={onRadioGroupKey}>
        {options.map(([v, text]) => (
          <button
            key={String(v)}
            type="button"
            role="radio"
            aria-checked={v === value}
            onClick={() => onChange(v)}
            className={`min-h-11 flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${v === value ? 'border-fjord-strong bg-fjord-strong text-white' : 'border-line-strong bg-white hover:bg-sage-soft dark:border-night-line-strong dark:bg-night dark:hover:bg-night-line'}`}
          >
            {text}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
