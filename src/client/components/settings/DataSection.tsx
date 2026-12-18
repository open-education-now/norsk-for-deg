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
  const { me, refreshMe } = useApp();
  const local = me.mode === 'local';
  const [pw, setPw] = useState({ current: '', next: '' });
  const [msgPw, setMsgPw] = useState<Message>(null);
  const [del, setDel] = useState({ scope: 'learning', confirm: '' });
  const [msgDel, setMsgDel] = useState<Message>(null);
  const [msgImport, setMsgImport] = useState<Message>(null);
  const [importing, setImporting] = useState(false);
  return (
        <Card>
          <p className="mb-4 text-sm">
            <PrivacyLink className="text-sm text-fjord-strong underline underline-offset-2 dark:text-sage" /> {t('– was mit deinen Daten passiert')}
          </p>
          <div className="space-y-5">
            {local ? (
              <Alert tone="warning" title={t("Deine Daten liegen nur in diesem Browser")}>{t("Wenn du Browserdaten (Verlauf, Websitedaten) löschst oder einen anderen Browser nutzt, ist dein Fortschritt dort nicht vorhanden. Exportiere regelmäßig ein Backup – z. B. einmal pro Woche – und speichere es z. B. in OneDrive.")}</Alert>
            ) : null}
            <div>
              <p className="mb-2 text-sm">{local ? t("Backup mit deinem kompletten Lernstand (zum Wiederherstellen oder Umziehen in einen anderen Browser).") : t("Vollständiger Export aller Lerndaten als JSON (Versuche, Karten, Reviews, Sitzungen, Fehler, Gespräche, KI-Nutzung).")}</p>
              <Button variant="secondary" icon={LuDownload} onClick={() => void downloadFile('/api/export', `${course().storage.prefix}-${local ? 'backup' : 'export'}-${new Date().toISOString().slice(0, 10)}.json`, 'application/json').then(() => (local ? markBackup() : undefined))}>
                {local ? t("Backup herunterladen") : t("JSON-Export herunterladen")}
              </Button>
            </div>
            {local ? (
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
            ) : (
              // 0.29.0: progress from the phone app – added to this account, nothing is replaced
              <div className="space-y-2 border-t border-line pt-4 dark:border-night-line" data-testid="phone-import">
                <p className="text-sm font-medium">{t("Lernstand vom Handy übernehmen")}</p>
                <p className="text-xs text-forest-soft dark:text-night-muted">{t("Lade in der Handy-App unter „Einstellungen“ das Backup herunter und bring die Datei auf diesen PC. Sie ergänzt dein Konto: Was du hier schon gelernt hast, bleibt erhalten. Du kannst das jederzeit mit einem neueren Backup wiederholen. In der Gegenrichtung (PC → Handy) geht es noch nicht.")}</p>
                <label className={`inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm font-medium dark:border-night-line dark:bg-night-card ${importing ? 'opacity-60' : 'cursor-pointer hover:bg-sage-soft'}`}>
                  <LuUpload className="h-4 w-4" aria-hidden />{importing ? t("Wird übernommen …") : t("Backup-Datei wählen")}<input
                    type="file"
                    accept="application/json,.json"
                    className="sr-only"
                    disabled={importing}
                    onChange={async (e: { target: { files: FileList | null; value: string } }) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      setImporting(true);
                      setMsgImport(null);
                      try {
                        const data: unknown = JSON.parse(await file.text());
                        if ((data as { format?: unknown } | null)?.format !== course().storage.backup) throw new Error(t('Das ist keine Sicherung der Handy-App.'));
                        const r = await post<{ lessons: number; answers: number; words: number; cards: number }>('/api/import/phone', data, { timeoutMs: 180_000 });
                        await refreshMe();
                        setMsgImport({ tone: 'success', text: r.lessons + r.answers + r.words + r.cards === 0 ? t('Alles war schon übernommen – nichts Neues in dieser Datei.') : t('Übernommen: {0} abgeschlossene Lektionen, {1} Antworten, {2} Wörter.', { 0: r.lessons, 1: r.answers, 2: r.words }) });
                      } catch (err) {
                        setMsgImport({ tone: 'danger', text: err instanceof SyntaxError ? t('Die Datei ist kein gültiges JSON.') : errorMessage(err) });
                      } finally {
                        setImporting(false);
                      }
                    }}
                  />
                </label>
                <Saved msg={msgImport} />
              </div>
            )}
            {local ? null : (
            <form
              className="space-y-3 border-t border-line pt-4 dark:border-night-line"
              onSubmit={async (e: FormEvent<HTMLFormElement>) => {
                e.preventDefault();
                try {
                  await post('/api/account/change-password', pw);
                  setPw({ current: '', next: '' });
                  setMsgPw({ tone: 'success', text: t('Passwort geändert.') });
                } catch (err) {
                  setMsgPw({ tone: 'danger', text: errorMessage(err) });
                }
              }}
            >
              <p className="text-sm font-medium">{t("Passwort ändern")}</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <Input type="password" placeholder={t("Aktuelles Passwort")} aria-label={t("Aktuelles Passwort")} value={pw.current} onChange={(e: { target: { value: string } }) => setPw({ ...pw, current: e.target.value })} autoComplete="current-password" />
                <Input type="password" placeholder={t("Neues Passwort (min. 8)")} aria-label={t("Neues Passwort")} value={pw.next} onChange={(e: { target: { value: string } }) => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" minLength={8} />
              </div>
              <Saved msg={msgPw} />
              <Button type="submit" variant="secondary" size="sm" disabled={!pw.current || pw.next.length < 8}>{t("Passwort ändern")}</Button>
            </form>
            )}
            <form
              className="space-y-3 border-t border-line pt-4 dark:border-night-line"
              onSubmit={async (e: FormEvent<HTMLFormElement>) => {
                e.preventDefault();
                try {
                  await post('/api/account/delete', del);
                  if (local && del.scope === 'account') saveAiKeySettings(null);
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
              <p className="text-xs text-forest-soft dark:text-night-muted">{local ? t("Tipp: Vorher ein Backup herunterladen.") : <>{t("Tipp: Vorher exportieren. Sicherung der gesamten Datenbank: ")}<code>npm run db:backup</code>.</>}</p>
            </form>
          </div>
        </Card>
  );
}
