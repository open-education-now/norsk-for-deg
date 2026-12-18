/**
 * Settings → „Als App aufs Handy“ (as an app on your phone, 0.16.0): explains how to install the phone app (web app under /app/).
 * After installation the app runs without PC and internet (AI tutor with an own key), with its own learning progress on the phone.
 */
import { LuExternalLink, LuSmartphone } from 'react-icons/lu';
import { useApp } from '../app-context.ts';
import { Alert, Card } from './ui.tsx';
import { t } from '../i18n/index.ts';

export function PhoneAppCard({ id }: { id?: string }) {
  const { me } = useApp();
  if (me.mode === 'local') return null;
  const info = me.phoneApp;
  const here = `${window.location.origin}/app/`;
  const urls = info?.urls.length ? info.urls : [];
  return (
    <Card id={id} className="scroll-mt-28">
      <h2 className="mb-1 flex items-center gap-2 font-semibold">
        <LuSmartphone className="h-5 w-5 text-fjord-strong dark:text-sage" aria-hidden />
        {t('Als App aufs Handy')}
      </h2>
      <p className="mb-3 text-sm text-forest-soft dark:text-night-muted">
        {t('Die Handy-App läuft nach der Installation ohne PC und ohne Internet: Lektionen, Übungen, Karteikarten, Hören, Lesen und Grammatik. Den KI-Tutor kannst du dort mit einem eigenen API-Schlüssel einrichten. Der Lernstand der App bleibt auf dem Handy und ist nicht mit diesem Konto verbunden (Sicherung über Einstellungen → Daten & Sicherung).')}
      </p>
      <ol className="mb-3 list-decimal space-y-1.5 pl-5 text-sm">
        <li>{t('Am PC „netzwerk.bat“ starten (Handy und PC im selben WLAN). Am iPhone einmalig das Zertifikat installieren – wie beim Mikrofon.')}</li>
        <li>
          {t('Auf dem Handy im Browser öffnen:')}{' '}
          {urls.length ? (
            urls.map((u) => (
              <code key={u} className="mr-2 rounded bg-sage-soft px-1.5 py-0.5 text-xs break-all dark:bg-night-line">{u}</code>
            ))
          ) : (
            <code className="rounded bg-sage-soft px-1.5 py-0.5 text-xs dark:bg-night-line">https://&lt;{t('PC-Adresse')}&gt;:3443/app/</code>
          )}
        </li>
        <li>{t('iPhone (Safari): Teilen-Symbol → „Zum Home-Bildschirm“. Android (Chrome): Menü ⋮ → „App installieren“.')}</li>
        <li>{t('Die App einmal mit WLAN öffnen – danach funktioniert sie auch offline. Updates holt sie sich beim nächsten Start im WLAN.')}</li>
      </ol>
      {info && !info.lan ? <Alert tone="info" className="mb-3">{t('Der PC ist gerade nicht im Netzwerk-Modus – Handys erreichen ihn erst nach „netzwerk.bat“.')}</Alert> : null}
      <a href={here} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 text-sm font-medium text-fjord-strong hover:underline dark:text-sage">
        <LuExternalLink className="h-4 w-4" aria-hidden />
        {t('Handy-App hier ansehen')}
      </a>
    </Card>
  );
}
