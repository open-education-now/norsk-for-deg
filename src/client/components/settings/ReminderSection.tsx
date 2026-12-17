/** Settings area „Erinnerungen“ (0.31.0): calendar entry for every device, notice from the installed app where possible. */
import { course } from '../../../course/current.ts';
import { useEffect, useState } from 'react';
import { LuCalendarPlus } from 'react-icons/lu';
import { appNoticeActive, appNoticeSupported, disableAppNotice, enableAppNotice, loadReminder, reminderCalendar, saveReminder, type Reminder } from '../../lib/reminder.ts';
import { saveTextFile } from '../../lib/api.ts';
import { isAppleMobile } from '../../lib/stt.ts';
import { t } from '../../i18n/index.ts';
import { Alert, Button, Input } from '../ui.tsx';
import { Group, Toggle } from './common.tsx';

const DAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const DAY_NAMES = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];

export function ReminderSection() {
  const [r, setR] = useState<Reminder>(loadReminder);
  const [added, setAdded] = useState(false);
  const [notice, setNotice] = useState<{ supported: boolean; on: boolean } | null>(null);
  const [problem, setProblem] = useState('');
  useEffect(() => {
    let alive = true;
    void Promise.all([appNoticeSupported(), appNoticeActive()])
      .then(([supported, on]) => (alive ? setNotice({ supported, on }) : undefined))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);
  const update = (next: Reminder): void => {
    setR(next);
    saveReminder(next);
    setAdded(false);
  };
  const toggleDay = (d: number): void => {
    const days = r.days.includes(d) ? r.days.filter((x) => x !== d) : [...r.days, d].sort();
    if (days.length) update({ ...r, days });
  };
  const addToCalendar = (): void => {
    const where = `${window.location.origin}${window.location.pathname}`;
    saveTextFile(reminderCalendar(r, { title: course().id === 'de' ? t('Deutsch lernen') : t('Norwegisch lernen'), note: `${t('Schon ein paar Minuten zählen. Ha det gøy!')}\n${where}` }), `${course().storage.prefix}-erinnerung.ics`, 'text/calendar');
    setAdded(true);
  };
  const switchNotice = async (on: boolean): Promise<void> => {
    setProblem('');
    if (!on) {
      await disableAppNotice().catch(() => undefined);
      setNotice({ supported: true, on: false });
      return;
    }
    const result = await enableAppNotice({ title: t('Zeit für ein bisschen Norwegisch?'), body: t('Heute hast du noch nicht geübt. Fünf Minuten reichen.') }).catch(() => 'not_installed' as const);
    setNotice({ supported: true, on: result === 'on' });
    if (result === 'denied') setProblem(t('Benachrichtigungen sind für diese App gesperrt. Du kannst sie in den Einstellungen deines Geräts erlauben.'));
    if (result === 'not_installed') setProblem(t('Dafür muss die App installiert sein (Menü ⋮ → „App installieren“) und ein paar Mal benutzt worden sein. Versuche es später noch einmal oder nimm den Kalender.'));
  };
  return (
    <>
      <Group title={t('Erinnerung im Kalender')} hint={t('Dein Kalender erinnert dich zur gewünschten Zeit – auch wenn die App geschlossen ist. Das funktioniert auf jedem Gerät.')} testId="reminder-calendar">
        <div>
          <label htmlFor="rem-time" className="mb-1.5 block text-sm font-medium">{t('Uhrzeit')}</label>
          <Input id="rem-time" type="time" value={r.time} onChange={(e: { target: { value: string } }) => (e.target.value ? update({ ...r, time: e.target.value }) : undefined)} className="time-input" />
        </div>
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">{t('Tage')}</legend>
          <div className="grid max-w-md grid-cols-7 gap-1.5">
            {DAYS.map((label, i) => {
              const on = r.days.includes(i + 1);
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={on}
                  aria-label={t(DAY_NAMES[i] as string)}
                  onClick={() => toggleDay(i + 1)}
                  className={`min-h-11 rounded-xl border text-sm font-medium ${on ? 'border-fjord-strong bg-fjord-strong text-white' : 'border-line-strong bg-white hover:bg-sage-soft dark:border-night-line-strong dark:bg-night dark:hover:bg-night-line'}`}
                >
                  {t(label)}
                </button>
              );
            })}
          </div>
        </fieldset>
        <Button icon={LuCalendarPlus} onClick={addToCalendar} className="w-full sm:w-auto">{t('In den Kalender eintragen')}</Button>
        {added ? <Alert tone="success">{t('Öffne die Datei „{0}“ und bestätige den Termin in deinem Kalender. Änderst du später die Zeit, trage ihn neu ein und lösche den alten Termin, falls er noch da ist.', { 0: `${course().storage.prefix}-erinnerung.ics` })}</Alert> : null}
      </Group>
      {notice?.supported ? (
        <Group title={t('Benachrichtigung der App')} testId="reminder-notice">
          <Toggle
            label={t('An das Lernen erinnern')}
            hint={t('Etwa einmal am Tag, wenn du noch nicht geübt hast. Den genauen Zeitpunkt bestimmt dein Gerät. Für feste Zeiten nimm den Kalender.')}
            checked={notice.on}
            onChange={(on) => void switchNotice(on)}
            testId="app-notice"
          />
          {problem ? <Alert tone="warning">{problem}</Alert> : null}
        </Group>
      ) : notice && isAppleMobile() ? (
        <p className="px-1 text-sm text-forest-soft dark:text-night-muted">{t('Auf iPhone und iPad können Web-Apps nur über einen Server Benachrichtigungen schicken. Norsk for Deg hat bewusst keinen Server, deshalb übernimmt hier der Kalender.')}</p>
      ) : null}
    </>
  );
}
