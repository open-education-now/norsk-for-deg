/**
 * Light/dark switch at the top right next to the flag (0.12.0).
 * Saves the choice in the account (like Settings → colour scheme) and takes effect immediately.
 */
import { useState } from 'react';
import { LuMoon, LuSun } from 'react-icons/lu';
import { useApp } from '../app-context.ts';
import { put } from '../lib/api.ts';
import { cx } from '../lib/format.ts';
import { t } from '../i18n/index.ts';

export function ThemeSwitch({ className }: { className?: string }) {
  const { me, refreshMe } = useApp();
  const [busy, setBusy] = useState(false);
  const dark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
  const toggle = async (): Promise<void> => {
    if (!me.settings || busy) return;
    const theme = dark ? 'light' : 'dark';
    // Switch immediately, then save
    document.documentElement.classList.toggle('dark', theme === 'dark');
    setBusy(true);
    try {
      await put('/api/settings', { ...me.settings, theme });
      await refreshMe();
    } catch {
      document.documentElement.classList.toggle('dark', dark);
    } finally {
      setBusy(false);
    }
  };
  const label = dark ? t('Hellen Modus einschalten') : t('Dunklen Modus einschalten');
  return (
    <button
      type="button"
      onClick={() => void toggle()}
      disabled={busy || !me.settings}
      aria-label={label}
      title={label}
      data-testid="theme-switch"
      className={cx('inline-flex h-9 w-9 items-center justify-center rounded-xl text-forest hover:bg-sage-soft focus-visible:outline-3 dark:text-night-text dark:hover:bg-night-line', className)}
    >
      {dark ? <LuSun className="h-5 w-5" aria-hidden /> : <LuMoon className="h-5 w-5" aria-hidden />}
    </button>
  );
}
