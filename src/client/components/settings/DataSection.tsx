/**
 * Settings area „Daten & Sicherung“ (0.31.0, taken out of the long settings page unchanged): backup/export, restore,
 * progress from the phone, password, deletion.
 */
import { course } from '../../../course/current.ts';
import { useState, type FormEvent } from 'react';
import { LuDownload, LuTrash2, LuUpload } from 'react-icons/lu';
import { useApp } from '../../app-context.ts';
import { downloadFile, errorMessage, post } from '../../lib/api.ts';
import { markBackup } from '../../lib/data-safety.ts';
import { saveAiKeySettings } from '../../local/ai-settings.ts';
import { PrivacyLink } from '../../pages/Privacy.tsx';
import { t } from '../../i18n/index.ts';
import { Alert, Button, Card, Input, Select } from '../ui.tsx';
import { Saved, type Message } from './common.tsx';

export function DataSection() {
  const { refreshMe } = useApp();
  const [del, setDel] = useState({ scope: 'learning', confirm: '' });
  const [msgDel, setMsgDel] = useState<Message>(null);
  const [msgImport, setMsgImport] = useState<Message>(null);
  return (
        <Card>
          <p className="mb-4 text-sm">
            <PrivacyLink className="text-sm text-fjord-strong underline underline-offset-2 dark:text-sage" /> {t('– was mit deinen Daten passiert')}
          </p>
          <div className="space-y-5">
            <Alert tone="warning" title={t("Deine Daten liegen nur in diesem Browser")}>{t("Wenn du Browserdaten (Verlauf, Websitedaten) löschst oder einen anderen Browser nutzt, ist dein Fortschritt dort nicht vorhanden. Exportiere regelmäßig ein Backup – z. B. einmal pro Woche – und speichere es z. B. in OneDrive.")}</Alert>
            <div>
              <p className="mb-2 text-sm">{t("Backup mit deinem kompletten Lernstand (zum Wiederherstellen oder Umziehen in einen anderen Browser).")}</p>
              <Button variant="secondary" icon={LuDownload} onClick={() => void downloadFile('/api/export', `${course().storage.prefix}-${'backup'}-${new Date().toISOString().slice(0, 10)}.json`, 'application/json').then(() => (markBackup()))}>
                {t("Backup herunterladen")}
              </Button>
            </div>
            <div className="space-y-2">
                <p className="text-sm font-medium">{t("Backup wiederherstellen")}</p>
                <p className="text-xs text-forest-soft dark:text-night-muted">{t("Ersetzt den aktuellen Lernstand in diesem Browser vollständig durch die Sicherung.")}</p>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm font-medium hover:bg-sage-soft dark:border-night-line dark:bg-night-card">
                  <LuUpload className="h-4 w-4" aria-hidden />{t(" Backup-Datei wählen")}<input
                    type="file"
                    accept="application/json,.json"
                    className="sr-only"
                    onChange={async (e: { target: { files: FileList | null; value: string } }) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      try {
                        const data: unknown = JSON.parse(await file.text());
                        await post('/api/local/import', data);
                        await refreshMe();
                        setMsgImport({ tone: 'success', text: t('Backup wiederhergestellt.') });
                      } catch (err) {
                        setMsgImport({ tone: 'danger', text: err instanceof SyntaxError ? t('Die Datei ist kein gültiges JSON.') : errorMessage(err) });
                      }
                    }}
                  />
                </label>
                <Saved msg={msgImport} />
              </div>
            
            <form
              className="space-y-3 border-t border-line pt-4 dark:border-night-line"
              onSubmit={async (e: FormEvent<HTMLFormElement>) => {
                e.preventDefault();
                try {
                  await post('/api/account/delete', del);
                  if (del.scope === 'account') saveAiKeySettings(null);
                  if (del.scope === 'account') window.location.href = '/';
                  else {
                    setMsgDel({ tone: 'success', text: t('Alle Lerndaten wurden gelöscht. Dein Konto und deine Einstellungen bleiben erhalten.') });
                    setDel({ ...del, confirm: '' });
                  }
                } catch (err) {
                  setMsgDel({ tone: 'danger', text: errorMessage(err) });
                }
              }}
            >
              <p className="text-sm font-medium text-danger">{t("Daten löschen")}</p>
              <Select value={del.scope} onChange={(e: { target: { value: string } }) => setDel({ ...del, scope: e.target.value })} aria-label={t("Umfang der Löschung")}>
                <option value="learning">{t("Nur Lerndaten löschen (Konto bleibt)")}</option>
                <option value="account">{t("Konto vollständig löschen")}</option>
              </Select>
              <Input value={del.confirm} onChange={(e: { target: { value: string } }) => setDel({ ...del, confirm: e.target.value })} placeholder={t("Zur Bestätigung LÖSCHEN eingeben")} aria-label={t("Bestätigung")} />
              <Saved msg={msgDel} />
              <Button type="submit" variant="danger" size="sm" icon={LuTrash2} disabled={del.confirm !== 'LÖSCHEN'}>{t("Endgültig löschen")}</Button>
              <p className="text-xs text-forest-soft dark:text-night-muted">{t("Tipp: Vorher ein Backup herunterladen.")}</p>
            </form>
          </div>
        </Card>
  );
}
