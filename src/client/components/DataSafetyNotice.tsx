/**
 * Overview of the HTML version / phone app (0.25.0): keep the learning progress safe – add to the home screen (phone app
 * in a browser tab) and download a backup regularly. „Später“ hides both for three days.
 */
import { course } from '../../course/current.ts';
import { useState } from 'react';
import { LuDownload, LuShieldAlert, LuSmartphone } from 'react-icons/lu';
import { downloadFile, errorMessage } from '../lib/api.ts';
import { installPossible } from '../lib/install.ts';
import { Link } from '../lib/router.tsx';
import { backupDue, daysSince, lastBackup, markBackup, safetySnoozed, snoozeSafety } from '../lib/data-safety.ts';
import { t } from '../i18n/index.ts';
import { cx } from '../lib/format.ts';
import { Alert, Button, Card } from './ui.tsx';

export function DataSafetyNotice({ hasProgress, phoneApp, className = 'mb-6' }: { hasProgress: boolean; phoneApp: boolean; className?: string }) {
  const [hidden, setHidden] = useState(safetySnoozed);
  const [last, setLast] = useState(lastBackup);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const install = phoneApp && installPossible();
  const backup = backupDue(hasProgress, last);
  if (hidden || (!install && !backup)) return null;
  const days = daysSince(last);
  const save = async (): Promise<void> => {
    setBusy(true);
    setError('');
    try {
      await downloadFile('/api/export', `${course().storage.prefix}-backup-${new Date().toISOString().slice(0, 10)}.json`, 'application/json');
      markBackup();
      setLast(lastBackup());
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card className={cx(className, 'border-sand-strong/50 bg-sand-soft dark:border-sand/40 dark:bg-sand/10')} data-testid="data-safety">
      <div className="flex gap-3">
        <LuShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-sand-strong dark:text-sand" aria-hidden />
        <div className="min-w-0 flex-1 space-y-3">
          <p className="font-semibold">{t('Sichere deinen Lernstand')}</p>
          {install ? (
            <div className="space-y-1 text-sm" data-testid="install-hint">
              <p className="flex items-center gap-2 font-medium">
                <LuSmartphone className="h-4 w-4" aria-hidden /> {t('Füge die App zum Home-Bildschirm hinzu')}
              </p>
              <p className="text-forest-soft dark:text-night-muted">
                {t('Im Browser kann dein Lernstand gelöscht werden, wenn du die Seite eine Weile nicht öffnest. Als App auf dem Home-Bildschirm ist er deutlich sicherer.')}
              </p>
              <Link to="/einstellungen/installieren" className="inline-flex min-h-11 items-center font-medium text-fjord-strong underline underline-offset-2 dark:text-sage">{t('Anleitung Schritt für Schritt')}</Link>
            </div>
          ) : null}
          {backup ? (
            <div className="space-y-2 text-sm" data-testid="backup-reminder">
              <p>{days === null ? t('Du hast noch keine Sicherung heruntergeladen.') : t('Deine letzte Sicherung ist {0} Tage alt.', { 0: days })} {t('Eine Sicherungsdatei bringt deinen Lernstand zurück, falls er verloren geht oder du das Gerät wechselst.')}</p>
              <Button size="sm" icon={LuDownload} loading={busy} onClick={() => void save()}>
                {t('Sicherung herunterladen')}
              </Button>
            </div>
          ) : null}
          {error ? <Alert tone="danger">{error}</Alert> : null}
          <button
            type="button"
            className="text-xs font-medium text-forest-soft underline-offset-2 hover:underline dark:text-night-muted"
            onClick={() => {
              snoozeSafety();
              setHidden(true);
            }}
          >
            {t('Später erinnern')}
          </button>
        </div>
      </div>
    </Card>
  );
}
