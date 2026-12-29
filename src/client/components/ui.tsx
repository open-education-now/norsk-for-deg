/**
 * Reusable UI components (inspired by shadcn/ui, without external dependency).
 * Calm, sufficient contrast, keyboard-operable.
 */
import { course } from '../../course/current.ts';
import { RichText } from './RichText.tsx';
import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode, type Ref } from 'react';
import { LuCircleAlert, LuCircleCheck, LuInfo, LuLoaderCircle, LuRefreshCw, LuSquare, LuTriangleAlert, LuVolume2, LuVolumeX } from 'react-icons/lu';
import type { IconType } from 'react-icons';
import { cx } from '../lib/format.ts';
import { autoReadEnabled, canSpeakLines, canSpeakText, isPhoneApp, onVoicesChanged, speakLines, speakText, stopSpeaking, ttsSupported } from '../lib/tts.ts';
import type { ApiError } from '../lib/api.ts';
import { t } from '../i18n/index.ts';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'subtle';
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-fjord-strong text-white hover:bg-forest shadow-sm disabled:bg-fjord-strong/60',
  secondary: 'bg-paper text-forest border border-line-strong hover:bg-sage-soft dark:bg-night-card dark:text-night-text dark:border-night-line-strong dark:hover:bg-night-line',
  ghost: 'text-forest hover:bg-sage-soft dark:text-night-text dark:hover:bg-night-line',
  danger: 'bg-danger text-white hover:bg-danger/90',
  subtle: 'bg-sage-soft text-forest hover:bg-sage dark:bg-night-line dark:text-night-text',
};

export function Button({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  loading,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' | 'lg'; icon?: IconType; loading?: boolean; ref?: Ref<HTMLButtonElement> }) {
  return (
    <button
      type="button"
      {...rest}
      disabled={Boolean(rest.disabled) || loading}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60',
        size === 'sm' ? 'px-3 py-1.5 text-sm' : size === 'lg' ? 'px-6 py-3 text-base' : 'px-4 py-2.5 text-sm',
        VARIANTS[variant],
        className,
      )}
    >
      {loading ? <LuLoaderCircle className="h-4 w-4 animate-spin" aria-hidden /> : Icon ? <Icon className="h-4 w-4 shrink-0" aria-hidden /> : null}
      {children}
    </button>
  );
}

export function Card({ children, className, as = 'section', ...rest }: { children: ReactNode; className?: string; as?: 'section' | 'div' | 'article' | 'li'; [k: string]: unknown }) {
  const Tag = as as 'section';
  return (
    <Tag {...rest} className={cx('rounded-2xl border border-line bg-paper p-5 shadow-soft dark:border-night-line dark:bg-night-card', className)}>
      {children}
    </Tag>
  );
}

type Tone = 'neutral' | 'green' | 'sand' | 'danger' | 'success' | 'outline';
const TONES: Record<Tone, string> = {
  neutral: 'bg-sage-soft text-forest dark:bg-night-line dark:text-night-text',
  green: 'bg-sage text-forest dark:bg-fjord/30 dark:text-night-text',
  sand: 'bg-sand-soft text-sand-strong dark:bg-sand/20 dark:text-sand',
  danger: 'bg-danger-soft text-danger dark:bg-danger/20 dark:text-[#f0b3a6]',
  success: 'bg-success-soft text-success dark:bg-success/25 dark:text-[#b8dcc4]',
  outline: 'border border-line text-forest-soft dark:border-night-line dark:text-night-muted',
};
export function Badge({ children, tone = 'neutral', className }: { children: ReactNode; tone?: Tone; className?: string }) {
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium', TONES[tone], className)}>{children}</span>;
}

const fieldBase =
  'w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-forest placeholder:text-forest-soft transition-colors focus:border-fjord focus:outline-none focus:ring-2 focus:ring-fjord/30 dark:border-night-line-strong dark:bg-night dark:text-night-text dark:placeholder:text-night-muted';

export function Input({ className, ...rest }: { className?: string; [k: string]: unknown }) {
  return <input {...rest} className={cx(fieldBase, className)} />;
}
export function Textarea({ className, ...rest }: { className?: string; [k: string]: unknown }) {
  return <textarea {...rest} className={cx(fieldBase, 'min-h-28 resize-y', className)} />;
}
export function Select({ className, children, ...rest }: { className?: string; children: ReactNode; [k: string]: unknown }) {
  return (
    <select {...rest} className={cx(fieldBase, 'pr-8', className)}>
      {children}
    </select>
  );
}
export function Field({ label, hint, children, htmlFor }: { label: string; hint?: string; children: ReactNode; htmlFor: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint ? <p className="text-xs text-forest-soft dark:text-night-muted">{hint}</p> : null}
    </div>
  );
}

const ALERT: Record<'info' | 'success' | 'warning' | 'danger', { cls: string; icon: IconType }> = {
  info: { cls: 'border-sage bg-sage-soft dark:border-night-line dark:bg-night-line/50', icon: LuInfo },
  success: { cls: 'border-success/30 bg-success-soft dark:bg-success/20', icon: LuCircleCheck },
  warning: { cls: 'border-sand bg-sand-soft dark:bg-sand/15 dark:border-sand/40', icon: LuTriangleAlert },
  danger: { cls: 'border-danger/30 bg-danger-soft dark:bg-danger/20', icon: LuCircleAlert },
};
export function Alert({ tone = 'info', title, children, className }: { tone?: keyof typeof ALERT; title?: string; children?: ReactNode; className?: string }) {
  const { cls, icon: Icon } = ALERT[tone];
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={cx('flex gap-3 rounded-xl border p-4 text-sm', cls, className)}>
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <div className="space-y-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className="leading-relaxed">{children}</div> : null}
      </div>
    </div>
  );
}

export function Spinner({ label = t("Lädt …") }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 py-10 text-forest-soft dark:text-night-muted" role="status">
      <LuLoaderCircle className="h-5 w-5 animate-spin" aria-hidden />
      <span>{label}</span>
    </div>
  );
}

export function ErrorBlock({ error, onRetry }: { error: ApiError | null; onRetry?: () => void }) {
  if (!error) return null;
  return (
    <Alert tone="danger" title={t("Das hat nicht geklappt")}>
      <p>{t(error.message)}</p>
      {onRetry ? (
        <Button variant="secondary" size="sm" icon={LuRefreshCw} onClick={onRetry} className="mt-2">{t("Erneut versuchen")}</Button>
      ) : null}
    </Alert>
  );
}

export function EmptyState({ icon: Icon, title, children, action }: { icon: IconType; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line px-6 py-12 text-center dark:border-night-line">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-sage-soft text-fjord-strong dark:bg-night-line dark:text-sage">
        <Icon className="h-6 w-6" aria-hidden />
      </span>
      <h3 className="text-lg font-semibold">{title}</h3>
      {children ? <div className="max-w-md text-sm text-forest-soft dark:text-night-muted">{children}</div> : null}
      {action}
    </div>
  );
}

export function ProgressBar({ value, label, className }: { value: number; label: string; className?: string }) {
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className={cx('h-2 w-full overflow-hidden rounded-full bg-sage-soft ring-1 ring-line-strong/70 dark:bg-night-line dark:ring-night-line-strong/70', className)} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)}>
      <div className="h-full rounded-full bg-fjord transition-[width] duration-500 dark:bg-sage" style={{ width: `${v * 100}%` }} />
    </div>
  );
}

export function PageHeader({ eyebrow, title, subtitle, actions }: { eyebrow?: string; title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-1.5">
        {eyebrow ? <p className="text-xs font-semibold tracking-[0.14em] text-fjord-strong uppercase dark:text-sage">{eyebrow}</p> : null}
        <h1 className="text-3xl font-semibold md:text-4xl">{title}</h1>
        {subtitle ? <p className="max-w-2xl text-forest-soft dark:text-night-muted">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-forest-soft dark:text-night-muted">{label}</p>
      <p className="font-display text-2xl font-semibold">{value}</p>
      {hint ? <p className="text-xs text-forest-soft dark:text-night-muted">{hint}</p> : null}
    </div>
  );
}

/** Buttons for æ, ø, å (and capitals with Shift). */
export function SpecialChars({ onInsert }: { onInsert: (ch: string) => void }) {
  return (
    <div className="flex items-center gap-1.5" aria-label={t("Sonderzeichen einfügen")}>
      {course().specialChars.map((ch) => (
        <button
          key={ch}
          type="button"
          onMouseDown={(e: { preventDefault(): void }) => e.preventDefault()}
          onClick={(e: { shiftKey: boolean }) => onInsert(e.shiftKey ? ch.toUpperCase() : ch)}
          className="h-8 w-8 rounded-lg border border-line-strong bg-white text-sm font-medium hover:bg-sage-soft dark:border-night-line-strong dark:bg-night dark:hover:bg-night-line"
          title={t('{0} einfügen (mit Umschalt: {1})', { 0: ch, 1: ch.toUpperCase() })}
          aria-label={t('{0} einfügen', { 0: ch })}
        >
          {ch}
        </button>
      ))}
    </div>
  );
}

/** Inserts a character at the cursor position of an input field. */
export function insertAtCursor(el: HTMLInputElement | HTMLTextAreaElement | null, value: string, ch: string, set: (v: string) => void): void {
  if (!el) {
    set(value + ch);
    return;
  }
  const start = el.selectionStart ?? value.length;
  const end = el.selectionEnd ?? value.length;
  const next = value.slice(0, start) + ch + value.slice(end);
  set(next);
  requestAnimationFrame(() => {
    el.focus();
    el.setSelectionRange(start + ch.length, start + ch.length);
  });
}

/** Read aloud with a browser voice – only on click, only if a Norwegian voice is available. */
/** Read aloud once when „read aloud automatically“ is on and the text changes (new exercise/card). */
export function useAutoRead(text: string, enabled: boolean): void {
  useEffect(() => {
    if (!enabled || !text || !autoReadEnabled() || !ttsSupported()) return;
    const id = setTimeout(() => speakText(text), 250);
    return () => {
      clearTimeout(id);
      stopSpeaking();
    };
  }, [text, enabled]);
}

export function SpeakButton({ text, className, auto = false, role }: { text: string; className?: string; /** one line of a dialogue: who says it, and everyone in it (1.2.1) */ role?: { speaker: string; cast: string[] }; /** with „read aloud automatically“: play when it appears */ auto?: boolean }) {
  const [, setTick] = useState(0);
  useEffect(() => onVoicesChanged(() => setTick((n) => n + 1)), []);
  const line = role ? [{ text, speaker: role.speaker }] : null;
  const available = line ? canSpeakLines(line, role!.cast) : canSpeakText(text);
  useAutoRead(text, auto && available);
  // 0.15.6: a second click stops (before, reading started again from the beginning)
  const [playing, setPlaying] = useState(false);
  // 0.23.1: phone app – no button for texts without a recording (no button without function)
  if (!ttsSupported() || (isPhoneApp() && !available)) return null;
  const toggle = (): void => {
    if (playing) {
      stopSpeaking();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    const onEnd = (): void => setPlaying(false);
    if (line) speakLines(line, { cast: role!.cast, onEnd });
    else if (!speakText(text, undefined, { onEnd })) setPlaying(false);
  };
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={!available}
      aria-pressed={playing}
      className={cx('inline-grid h-8 w-8 shrink-0 place-items-center rounded-full text-fjord-strong hover:bg-sage-soft disabled:cursor-not-allowed disabled:opacity-40 dark:text-sage dark:hover:bg-night-line', playing && 'bg-sage-soft dark:bg-night-line', className)}
      aria-label={!available ? t("Keine norwegische Stimme im Browser verfügbar") : playing ? t('Vorlesen stoppen') : t(`Vorlesen: ${text}`)}
      title={!available ? t("Keine norwegische Stimme im Browser verfügbar") : playing ? t('Vorlesen stoppen') : t('Vorlesen')}
    >
      {!available ? <LuVolumeX className="h-4 w-4" aria-hidden /> : playing ? <LuSquare className="h-3.5 w-3.5" aria-hidden /> : <LuVolume2 className="h-4 w-4" aria-hidden />}
    </button>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="rounded-md border border-line bg-white px-1.5 py-0.5 font-mono text-xs dark:border-night-line dark:bg-night">{children}</kbd>;
}

/** A translated sentence whose **marked part** is shown bold – so that sentences are translated as a whole, not glued from fragments. */
export function Emph({ text }: { text: string }) {
  return <>{text.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}</>;
}

/** Norwegian text with lang attribute (screen readers, hyphenation). */
export function No({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span lang={course().tag} className={className}>
      {children}
    </span>
  );
}

/** Simple, safe text rendering with paragraphs (no HTML interpretation, NFR-01). */
/** Paragraphs; with `rich` (default) terms in „…“, **important statements** and hint labels are highlighted. */
export function Paragraphs({ text, className, rich = true }: { text: string; className?: string; rich?: boolean }) {
  return (
    <div className={cx('space-y-2', className)}>
      {text.split(/\n{1,}/).filter(Boolean).map((p, i) => (
        <p key={i}>{rich ? <RichText text={p} /> : p}</p>
      ))}
    </div>
  );
}
