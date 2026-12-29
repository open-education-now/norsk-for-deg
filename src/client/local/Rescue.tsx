/**
 * Shown at the start instead of the app when the stored learning data are there but cannot be read (a piece is missing,
 * wrong format). Before, the app only said „no storage“ in German. Nothing is deleted or overwritten here without a
 * decision of the person: save what is there as a file, restore a backup, or – after typing the word – start empty.
 * The texts are checked by tests/integration/local-restore.test.ts (the key scanner leaves out this folder).
 */
import { useState } from 'react';
import { LuDownload, LuRotateCw, LuTrash2, LuUpload } from 'react-icons/lu';
import { course } from '../../course/current.ts';
import { Alert, Button, Card, Input } from '../components/ui.tsx';
import { t } from '../i18n/index.ts';
import { errorMessage, saveTextFile } from '../lib/api.ts';
import { dateLabel } from '../lib/format.ts';
import { passOn } from '../lib/start-choice.ts';
import { BACKUP_MAX_BYTES } from './backup-schema.ts';
import { backupSummary, checkBackupFile, emptyData, type BackupSummary, type LocalData } from './backend.ts';
import { isDeleteWord } from './delete-word.ts';
import { overwriteState, readRaw } from './storage.ts';

/** Start the app again without the opening and the first steps. */
function restart(): void {
  passOn('page');
  window.location.reload();
}

export function Rescue() {
  const [msg, setMsg] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);
  const [pending, setPending] = useState<{ data: LocalData; summary: BackupSummary } | null>(null);
  const [word, setWord] = useState('');
  const [busy, setBusy] = useState(false);
  const act = async (job: () => Promise<void>): Promise<void> => {
    setBusy(true);
    setMsg(null);
    try {
      await job();
    } catch (err) {
      setMsg({ tone: 'danger', text: err instanceof SyntaxError ? t('Die Datei ist kein gültiges JSON.') : errorMessage(err) });
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="mx-auto max-w-xl space-y-4 p-4" data-testid="rescue">
      <h1 className="text-xl font-semibold">{t('Deine gespeicherten Lerndaten lassen sich nicht lesen')}</h1>
      <p className="text-sm">{t('Die Daten liegen noch im Speicher dieses Browsers, aber ein Teil fehlt oder ist beschädigt. Es wurde nichts gelöscht und nichts überschrieben. Manchmal hilft es, die App ganz zu schließen und neu zu öffnen.')}</p>
      <Button variant="secondary" icon={LuRotateCw} className="min-h-11" onClick={restart}>
        {t('Noch einmal versuchen')}
      </Button>
      {msg ? <Alert tone={msg.tone}>{msg.text}</Alert> : null}
      <Card className="space-y-2">
        <h2 className="text-sm font-medium">{t('1. Sichere, was noch da ist')}</h2>
        <p className="text-xs">{t('Die Datei enthält alles, was dieser Browser für den Kurs gespeichert hat – unverändert. Sie ist keine normale Sicherung, kann aber helfen, deinen Lernstand zu retten.')}</p>
        <Button
          variant="secondary"
          icon={LuDownload}
          className="min-h-11"
          disabled={busy}
          onClick={() =>
            void act(async () => {
              saveTextFile(JSON.stringify(await readRaw(), null, 2), `${course().storage.prefix}-rohdaten-${new Date().toISOString().slice(0, 10)}.json`, 'application/json');
              setMsg({ tone: 'success', text: t('Die Rohdaten wurden als Datei gesichert.') });
            })
          }
        >
          {t('Rohdaten herunterladen')}
        </Button>
      </Card>
      <Card className="space-y-2">
        <h2 className="text-sm font-medium">{t('2. Backup einspielen')}</h2>
        <p className="text-xs">{t('Wenn du ein Backup dieses Kurses hast, kannst du es hier einspielen. Es ersetzt die gespeicherten Daten, die sich nicht lesen lassen.')}</p>
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm font-medium hover:bg-sage-soft dark:border-night-line dark:bg-night-card">
          <LuUpload className="h-4 w-4" aria-hidden />
          {t('Backup-Datei wählen')}
          <input
            type="file"
            accept="application/json,.json"
            className="sr-only"
            disabled={busy}
            onChange={(e: { target: { files: FileList | null; value: string } }) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (!file) return;
              setPending(null);
              void act(async () => {
                if (file.size > BACKUP_MAX_BYTES) throw new Error(t('Die Datei ist zu groß für eine Sicherung.'));
                const data = checkBackupFile(JSON.parse(await file.text()));
                setPending({ data, summary: backupSummary(data) });
              });
            }}
          />
        </label>
        {pending ? (
          <Alert tone="warning">
            <p>{t('In der Sicherung: {0} abgeschlossene Lektionen, {1} Karteikarten, {2} Antworten. Zuletzt gelernt: {3}.', { 0: pending.summary.lessons, 1: pending.summary.cards, 2: pending.summary.answers, 3: pending.summary.createdAt ? dateLabel(pending.summary.createdAt) : '–' })}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                variant="danger"
                className="min-h-11"
                disabled={busy}
                onClick={() =>
                  void act(async () => {
                    await overwriteState(pending.data);
                    restart();
                  })
                }
              >
                {t('Jetzt ersetzen')}
              </Button>
              <Button variant="subtle" className="min-h-11" onClick={() => setPending(null)}>
                {t('Abbrechen')}
              </Button>
            </div>
          </Alert>
        ) : null}
      </Card>
      <Card className="space-y-2">
        <h2 className="text-sm font-medium text-danger">{t('3. Oder leer neu beginnen')}</h2>
        <p className="text-xs">{t('Löscht die gespeicherten Lerndaten dieses Kurses auf diesem Gerät endgültig. Sichere vorher die Rohdaten (Schritt 1).')}</p>
        <Input value={word} onChange={(e: { target: { value: string } }) => setWord(e.target.value)} placeholder={t('Zur Bestätigung LÖSCHEN eingeben')} aria-label={t('Bestätigung')} />
        <Button
          variant="danger"
          icon={LuTrash2}
          className="min-h-11"
          disabled={busy || !isDeleteWord(word)}
          onClick={() =>
            void act(async () => {
              await overwriteState(emptyData());
              restart();
            })
          }
        >
          {t('Leer neu beginnen')}
        </Button>
      </Card>
    </main>
  );
}
