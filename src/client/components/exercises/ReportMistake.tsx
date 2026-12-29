/** „Report a mistake“ below an answered exercise (1.11.0). Nothing is sent by the app – see lib/report.ts. */
import { useState } from 'react';
import { LuCheck, LuCopy, LuExternalLink, LuMail, LuTriangleAlert } from 'react-icons/lu';
import { course } from '../../../course/current.ts';
import { useApp } from '../../app-context.ts';
import { APP_VERSION } from '../../lib/app-update.ts';
import { IMPRINT } from '../../lib/imprint.ts';
import { githubReport, mailReport, NOTE_MAX, reportText, type ReportInfo } from '../../lib/report.ts';
import { getLang, t } from '../../i18n/index.ts';
import { Alert, Button, Card, Field, Textarea } from '../ui.tsx';

const LINK = 'inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-strong px-4 text-sm font-medium hover:bg-sage-soft dark:border-night-line-strong dark:hover:bg-night-line';

export function ReportMistake({ exerciseId, type }: { exerciseId: string; type: string }) {
  const { me } = useApp();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState<'' | 'yes' | 'no'>('');
  const info: ReportInfo = { course: course().id, exerciseId, type, appVersion: APP_VERSION, contentVersion: me.content.version, lang: getLang() };
  const text = reportText(info, note);
  const ready = note.trim().length > 0;
  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied('yes');
    } catch {
      setCopied('no'); // no permission or plain http
    }
  };
  if (!open) {
    return (
      <Button variant="ghost" size="sm" icon={LuTriangleAlert} onClick={() => setOpen(true)} data-testid="report-open">
        {t('Fehler in der Aufgabe melden')}
      </Button>
    );
  }
  return (
    <Card className="space-y-4 p-5" data-testid="report">
      <h3 className="font-semibold">{t('Fehler in der Aufgabe melden')}</h3>
      <Field label={t('Was stimmt nicht?')} htmlFor="report-note" hint={t('Schreib auch deine Antwort dazu, wenn sie richtig sein müsste.')}>
        <Textarea id="report-note" rows={3} maxLength={NOTE_MAX} value={note} autoFocus onChange={(e: { target: { value: string } }) => { setNote(e.target.value); setCopied(''); }} />
      </Field>
      <div className="text-sm">
        <p className="mb-1 text-forest-soft dark:text-night-muted">{t('Das steht in der Meldung – sonst nichts:')}</p>
        <pre className="overflow-x-auto rounded-xl bg-sage-soft p-3 text-xs whitespace-pre-wrap dark:bg-night-line" data-testid="report-text">{text}</pre>
      </div>
      <p className="text-sm text-forest-soft dark:text-night-muted">{t('Die App verschickt nichts von selbst. Auf GitHub ist deine Meldung öffentlich, und du brauchst dort ein Konto.')}</p>
      <div className="flex flex-wrap gap-2">
        {ready ? (
          <>
            {IMPRINT ? <a className={LINK} href={mailReport(IMPRINT.email, info, note)}><LuMail className="h-4 w-4" aria-hidden />{t('Per E-Mail')}</a> : null}
            <a className={LINK} href={githubReport(info, note)} target="_blank" rel="noopener noreferrer" data-testid="report-github"><LuExternalLink className="h-4 w-4" aria-hidden />{t('Auf GitHub öffnen')}</a>
            <Button variant="secondary" icon={copied === 'yes' ? LuCheck : LuCopy} onClick={() => void copy()}>{copied === 'yes' ? t('Kopiert') : t('Text kopieren')}</Button>
          </>
        ) : null}
        <Button variant="ghost" onClick={() => setOpen(false)}>{t('Schließen')}</Button>
      </div>
      {copied === 'no' ? <Alert tone="warning">{t('Kopieren ging nicht. Markiere den Text oben und kopiere ihn von Hand.')}</Alert> : null}
    </Card>
  );
}
