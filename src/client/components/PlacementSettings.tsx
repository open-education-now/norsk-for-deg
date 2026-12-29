/** Settings → placement: take the test (again) or undo the placement (DID-05). */
import { useState } from 'react';
import { LuGauge, LuListChecks, LuUndo2 } from 'react-icons/lu';
import { errorMessage, post } from '../lib/api.ts';
import { useApi } from '../lib/hooks.ts';
import { navigate } from '../lib/router.tsx';
import { Alert, Button, Card, Emph } from './ui.tsx';
import { t } from '../i18n/index.ts';

export function PlacementSettings() {
  const { data, reload } = useApi<{ test: { status: string } | null; placedLessons: number }>('/api/placement');
  const [confirm, setConfirm] = useState(false);
  const [msg, setMsg] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);
  const placed = data?.placedLessons ?? 0;

  const undo = async (): Promise<void> => {
    try {
      const r = await post<{ removed: number }>('/api/placement/undo');
      setMsg({ tone: 'success', text: r.removed === 1 ? t('Einstufung zurückgenommen: 1 übersprungene Lektion ist wieder offen. Lektionen, die du selbst abgeschlossen hast, bleiben erhalten.') : t('Einstufung zurückgenommen: {0} übersprungene Lektionen sind wieder offen. Lektionen, die du selbst abgeschlossen hast, bleiben erhalten.', { 0: r.removed }) });
      setConfirm(false);
      reload();
    } catch (e) {
      setMsg({ tone: 'danger', text: errorMessage(e) });
    }
  };

  return (
    <Card>
      <h2 className="mb-2 font-semibold">{t("Einstufung")}</h2>
      <p className="mb-4 text-sm text-forest-soft dark:text-night-muted">{t("Der Einstufungstest prüft Niveau für Niveau, was du schon kannst, und schaltet passende Lektionen frei. Das Ergebnis ist eine Lernschätzung, kein Zertifikat.")}</p>
      {placed > 0 ? <p className="mb-4 text-sm"><Emph text={placed === 1 ? t("Zurzeit ist **1 Lektion** per Einstufung übersprungen.") : t("Zurzeit sind **{0} Lektionen** per Einstufung übersprungen.", { 0: placed })} /></p> : null}
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" icon={LuGauge} onClick={() => navigate('/einstufung')}>
          {data?.test?.status === 'active' ? t("Einstufungstest fortsetzen") : t("Einstufungstest machen")}
        </Button>
        {placed > 0 ? <Button variant="secondary" icon={LuListChecks} onClick={() => navigate('/einstufung/woerter')}>{t('Wörter prüfen')}</Button> : null}
        {placed > 0 && !confirm ? (
          <Button variant="ghost" icon={LuUndo2} onClick={() => setConfirm(true)}>{t("Einstufung zurücknehmen")}</Button>
        ) : null}
      </div>
      {confirm ? (
        <Alert tone="warning" className="mt-4" title={t("Einstufung wirklich zurücknehmen?")}>
          <p className="mb-3">{placed === 1 ? t("Die übersprungene Lektion wird wieder gesperrt bzw. offen. Deine Antworten, Karten und selbst abgeschlossenen Lektionen bleiben erhalten.") : t("Die {0} übersprungenen Lektionen werden wieder gesperrt bzw. offen. Deine Antworten, Karten und selbst abgeschlossenen Lektionen bleiben erhalten.", { 0: placed })}</p>
          <div className="flex gap-2">
            <Button variant="danger" size="sm" onClick={() => void undo()}>{t("Ja, zurücknehmen")}</Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirm(false)}>{t("Abbrechen")}</Button>
          </div>
        </Alert>
      ) : null}
      {msg ? (
        <Alert tone={msg.tone} className="mt-4">
          {msg.text}
        </Alert>
      ) : null}
    </Card>
  );
}
