/**
 * Settings area „Daten & Sicherung“ (0.31.0, taken out of the long settings page unchanged): backup/export, restore,
 * progress from the phone, password, deletion. PC version only: „Überall abmelden“ and the password before the account is
 * deleted (the phone app has neither accounts nor passwords).
 */
import { course } from '../../../course/current.ts';
import { useState, type FormEvent } from 'react';
import { LuDownload, LuLogOut, LuTrash2, LuUpload } from 'react-icons/lu';
import { useApp } from '../../app-context.ts';
import { ApiError, downloadFile, errorMessage, post } from '../../lib/api.ts';
import { markBackup } from '../../lib/data-safety.ts';
import { dateLabel } from '../../lib/format.ts';
import { clearAiUsage, saveAiKeySettings } from '../../local/ai-settings.ts';
import { BACKUP_MAX_BYTES } from '../../local/backup-schema.ts';
import type { BackupSummary } from '../../local/backend.ts';
import { isDeleteWord } from '../../local/delete-word.ts';
import { forgetCourseOnDevice } from '../../local/device-data.ts';
import { PrivacyLink } from '../../pages/Privacy.tsx';
import { t } from '../../i18n/index.ts';
import { Alert, Button, Card, Input, Select } from '../ui.tsx';
import { Saved, type Message } from './common.tsx';

export function DataSection() {
  const { me, refreshMe } = useApp();
  const local = me.mode === 'local';
  const [pw, setPw] = useState({ current: '', next: '' });
  const [msgPw, setMsgPw] = useState<Message>(null);
  const [del, setDel] = useState({ scope: 'learning', confirm: '', password: '' });
  // PC version: the server only deletes an account after it has checked the password
  const needsPassword = !local && del.scope === 'account';
  const [msgOut, setMsgOut] = useState<Message>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [msgDel, setMsgDel] = useState<Message>(null);
  const [msgImport, setMsgImport] = useState<Message>(null);
  const [importing, setImporting] = useState(false);
  // restore in the phone app: the checked file waits here until the person confirms that it replaces everything
  const [pending, setPending] = useState<{ data: unknown; summary: BackupSummary } | null>(null);
  const backupName = (): string => `${course().storage.prefix}-${local ? 'backup' : 'export'}-${new Date().toISOString().slice(0, 10)}.json`;
  const downloadBackup = (): Promise<void> => downloadFile('/api/export', backupName(), 'application/json').then(() => (local ? markBackup() : undefined));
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
              <Button variant="secondary" icon={LuDownload} onClick={() => void downloadBackup()}>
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
                      setPending(null);
                      setMsgImport(null);
                      try {
                        if (file.size > BACKUP_MAX_BYTES) throw new Error(t('Die Datei ist zu groß für eine Sicherung.'));
                        const data: unknown = JSON.parse(await file.text());
                        // checked completely, nothing is replaced yet
                        setPending({ data, summary: await post<BackupSummary>('/api/local/import/check', data) });
                      } catch (err) {
                        setMsgImport({ tone: 'danger', text: err instanceof SyntaxError ? t('Die Datei ist kein gültiges JSON.') : err instanceof Error && !(err instanceof ApiError) ? err.message : errorMessage(err) });
                      }
                    }}
                  />
                </label>
                {pending ? (
                  <Alert tone="warning" title={t('Jetzigen Lernstand ersetzen?')}>
                    <p>{t('In der Sicherung: {0} abgeschlossene Lektionen, {1} Karteikarten, {2} Antworten. Zuletzt gelernt: {3}.', { 0: pending.summary.lessons, 1: pending.summary.cards, 2: pending.summary.answers, 3: pending.summary.createdAt ? dateLabel(pending.summary.createdAt) : '–' })}</p>
                    <p className="mt-1">{t('Sie ersetzt deinen jetzigen Lernstand in diesem Browser vollständig. Das lässt sich nicht rückgängig machen – sichere den jetzigen Stand vorher, wenn du ihn behalten möchtest.')}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button variant="secondary" icon={LuDownload} className="min-h-11" onClick={() => void downloadBackup()}>{t('Jetzigen Stand zuerst sichern')}</Button>
                      <Button
                        variant="danger"
                        className="min-h-11"
                        loading={importing}
                        onClick={async () => {
                          setImporting(true);
                          try {
                            await post('/api/local/import', pending.data);
                            setPending(null);
                            await refreshMe();
                            setMsgImport({ tone: 'success', text: t('Backup wiederhergestellt.') });
                          } catch (err) {
                            setMsgImport({ tone: 'danger', text: errorMessage(err) });
                          } finally {
                            setImporting(false);
                          }
                        }}
                      >
                        {t('Jetzt ersetzen')}
                      </Button>
                      <Button variant="subtle" className="min-h-11" disabled={importing} onClick={() => setPending(null)}>{t('Abbrechen')}</Button>
                    </div>
                  </Alert>
                ) : null}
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
            <>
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
            <div className="space-y-2 border-t border-line pt-4 dark:border-night-line" data-testid="sign-out-everywhere">
              <p className="text-sm font-medium">{t("Überall abmelden")}</p>
              <p className="text-xs text-forest-soft dark:text-night-muted">{t("Beendet jede Anmeldung dieses Kontos: auf diesem Gerät und auf allen anderen (Handy, Tablet, anderer Browser). Danach meldest du dich mit deinem Passwort neu an. Dein Lernstand bleibt erhalten.")}</p>
              <Saved msg={msgOut} />
              <Button
                variant="secondary"
                size="sm"
                icon={LuLogOut}
                className="min-h-11"
                loading={signingOut}
                onClick={async () => {
                  setSigningOut(true);
                  setMsgOut(null);
                  try {
                    await post('/api/account/sign-out-everywhere');
                    // this device is signed out as well: back to the sign-in page
                    window.location.href = '/';
                  } catch (err) {
                    setMsgOut({ tone: 'danger', text: errorMessage(err) });
                    setSigningOut(false);
                  }
                }}
              >
                {t("Überall abmelden")}
              </Button>
            </div>
            </>
            )}
            <form
              className="space-y-3 border-t border-line pt-4 dark:border-night-line"
              onSubmit={async (e: FormEvent<HTMLFormElement>) => {
                e.preventDefault();
                try {
                  // the password only goes to the server of the PC version, and only for deleting the account
                  await post('/api/account/delete', needsPassword ? del : { scope: del.scope, confirm: del.confirm });
                  if (local && del.scope === 'account') {
                    saveAiKeySettings(null);
                    clearAiUsage();
                    // display choices and the reminder switch of this course (review 2026-12-29); the other course and what both share stay
                    await forgetCourseOnDevice();
                    // the app's own start: „/“ is another page on GitHub Pages and the drive for the HTML file
                    window.history.replaceState(null, '', window.location.pathname + window.location.search);
                    window.location.reload();
                  } else if (del.scope === 'account') window.location.href = '/';
                  else {
                    setMsgDel({ tone: 'success', text: local ? t('Alle Lerndaten wurden gelöscht. Dein Name und deine Einstellungen bleiben erhalten.') : t('Alle Lerndaten wurden gelöscht. Dein Konto und deine Einstellungen bleiben erhalten.') });
                    setDel({ ...del, confirm: '', password: '' });
                  }
                } catch (err) {
                  setMsgDel({ tone: 'danger', text: errorMessage(err) });
                }
              }}
            >
              <p className="text-sm font-medium text-danger">{t("Daten löschen")}</p>
              <Select value={del.scope} onChange={(e: { target: { value: string } }) => setDel({ ...del, scope: e.target.value })} aria-label={t("Umfang der Löschung")}>
                <option value="learning">{local ? t("Nur Lerndaten löschen (Name und Einstellungen bleiben)") : t("Nur Lerndaten löschen (Konto bleibt)")}</option>
                <option value="account">{local ? t("Alles von diesem Kurs auf diesem Gerät löschen") : t("Konto vollständig löschen")}</option>
              </Select>
              {local && del.scope === 'account' ? <p className="text-xs text-forest-soft dark:text-night-muted">{t("Löscht Lernstand, Namen und Einstellungen dieses Kurses auf diesem Gerät, dazu den gespeicherten KI-Schlüssel (er gilt für beide Kurse). Die Lerndaten des anderen Kurses bleiben erhalten. Auch die gewählte Sprache der App und heruntergeladene Aufnahmen bleiben auf dem Gerät.")}</p> : null}
              <Input value={del.confirm} onChange={(e: { target: { value: string } }) => setDel({ ...del, confirm: e.target.value })} placeholder={t("Zur Bestätigung LÖSCHEN eingeben")} aria-label={t("Bestätigung")} />
              {needsPassword ? (
                <Input type="password" data-testid="delete-password" value={del.password} onChange={(e: { target: { value: string } }) => setDel({ ...del, password: e.target.value })} placeholder={t("Dein Passwort (zum Löschen des Kontos)")} aria-label={t("Dein Passwort (zum Löschen des Kontos)")} autoComplete="current-password" />
              ) : null}
              <Saved msg={msgDel} />
              <Button type="submit" variant="danger" size="sm" icon={LuTrash2} disabled={!isDeleteWord(del.confirm) || (needsPassword && !del.password)}>{t("Endgültig löschen")}</Button>
              <p className="text-xs text-forest-soft dark:text-night-muted">{local ? t("Tipp: Vorher ein Backup herunterladen.") : <>{t("Tipp: Vorher exportieren. Sicherung der gesamten Datenbank: ")}<code>npm run db:backup</code>.</>}</p>
            </form>
          </div>
        </Card>
  );
}
