/** Notice in the phone app when a new version has been loaded (0.18.2) – a tap restarts the app. */
import { useEffect, useState } from 'react';
import { LuRefreshCw, LuX } from 'react-icons/lu';
import { noticeDue, UPDATE_READY_EVENT, updateReady } from '../lib/app-update.ts';
import { t } from '../i18n/index.ts';
import { Button } from './ui.tsx';

/** true as soon as a restart would show a new version. */
export function useUpdateReady(): boolean {
  const [ready, setReady] = useState(updateReady);
  useEffect(() => {
    const on = (): void => setReady(true);
    window.addEventListener(UPDATE_READY_EVENT, on);
    // 1.7.0: on a slow phone the event can come between the first drawing and this line
    if (updateReady()) on();
    return () => window.removeEventListener(UPDATE_READY_EVENT, on);
  }, []);
  return ready;
}

export function UpdateNotice() {
  const ready = useUpdateReady();
  // 1.7.1: closing means „later“ – before, the notice never came back
  const [closedAt, setClosedAt] = useState<number | null>(null);
  useEffect(() => {
    if (closedAt === null) return;
    const look = (returned: boolean): void => {
      if (noticeDue(closedAt, Date.now(), returned)) setClosedAt(null);
    };
    const onVisible = (): void => {
      if (document.visibilityState === 'visible') look(true);
    };
    document.addEventListener('visibilitychange', onVisible);
    const timer = window.setInterval(() => look(false), 60_000);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.clearInterval(timer);
    };
  }, [closedAt]);
  if (!ready || closedAt !== null) return null;
  return (
    <div className="fixed inset-x-3 bottom-20 z-40 flex justify-center lg:bottom-6" data-testid="update-notice">
      <div role="status" className="flex w-full max-w-md items-center gap-3 rounded-2xl border border-line bg-paper px-4 py-3 shadow-xl dark:border-night-line dark:bg-night-card">
        <LuRefreshCw className="h-5 w-5 shrink-0 text-fjord-strong dark:text-sage" aria-hidden />
        <p className="flex-1 text-sm">
          <span className="font-medium">{t('Neue Version geladen.')}</span> {t('Dein Lernfortschritt bleibt erhalten.')}
        </p>
        <Button size="sm" onClick={() => window.location.reload()}>{t('Neu starten')}</Button>
        <button type="button" onClick={() => setClosedAt(Date.now())} className="rounded-lg p-1 text-forest-soft hover:bg-sage-soft dark:text-night-muted dark:hover:bg-night-line" aria-label={t('Hinweis schließen')}>
          <LuX className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
