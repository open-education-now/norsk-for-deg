/** Settings areas „Profil“, „Lernen“, „Aussehen & Sprache“ and „Über die App“ (0.31.0, taken out of the long settings page). */
import { course } from '../../../course/current.ts';
import { useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { LuCompass, LuListChecks, LuRefreshCw, LuSave } from 'react-icons/lu';
import { useApp } from '../../app-context.ts';
import { errorMessage, post, put } from '../../lib/api.ts';
import { APP_VERSION, searchForUpdate } from '../../lib/app-update.ts';
import { instantCheck, setInstantCheck } from '../../lib/exercise-prefs.ts';
import { navigate } from '../../lib/router.tsx';
import { setWinterDesign, winterDesignEnabled } from '../../lib/season.ts';
import { getLang, LANG_LABELS, t } from '../../i18n/index.ts';
import { FirstSteps } from '../../pages/FirstSteps.tsx';
import { PrivacyLink, REPO_URL } from '../../pages/Privacy.tsx';
import { useLang } from '../LanguageSwitch.tsx';
import { PlacementSettings } from '../PlacementSettings.tsx';
import { TOUR_RESTART_EVENT } from '../Tour.tsx';
import { CourseGroup } from '../CourseSwitch.tsx';
import { useUpdateReady } from '../UpdateNotice.tsx';
import { Button, Card, Field, Input, Select } from '../ui.tsx';
import { Choice, Group, Saved, Segmented, Toggle, useSettings, type Message } from './common.tsx';

const minutes = (list: number[]) => list.map((n) => [n, t('{0} Min.', { 0: n })] as const);

export function ProfileSection() {
  const { me, refreshMe } = useApp();
  const [p, setP] = useState({ displayName: me.profile?.displayName ?? '', targetLevel: me.profile?.targetLevel ?? 'B2', goal: me.profile?.goal ?? '', profession: me.profile?.profession ?? '', interests: (me.profile?.interests ?? []).join(', ') });
  const [msg, setMsg] = useState<Message>(null);
  const set = (k: keyof typeof p) => (e: { target: { value: string } }) => setP({ ...p, [k]: e.target.value });
  const save = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    try {
      await put('/api/profile', { ...p, interests: p.interests.split(',').map((x) => x.trim()).filter(Boolean) });
      await refreshMe();
      setMsg({ tone: 'success', text: t('Profil gespeichert.') });
    } catch (err) {
      setMsg({ tone: 'danger', text: errorMessage(err) });
    }
  };
  return (
    <Card>
      <form className="space-y-4" onSubmit={(e: FormEvent<HTMLFormElement>) => void save(e)}>
        <Field label={t('Anzeigename')} htmlFor="p-name">
          <Input id="p-name" value={p.displayName} onChange={set('displayName')} required maxLength={60} />
        </Field>
        <Field label={t('Zielniveau')} htmlFor="p-level" hint={t('A0 ist der Einstieg vor A1. Einstufungen sind Lernschätzungen, keine Zertifikate.')}>
          <Select id="p-level" value={p.targetLevel} onChange={set('targetLevel')}>
            {['A2', 'B1', 'B2', 'C1'].map((l) => (
              <option key={l}>{l}</option>
            ))}
          </Select>
        </Field>
        <Field label={t('Ziel')} htmlFor="p-goal">
          <Input id="p-goal" value={p.goal} onChange={set('goal')} maxLength={300} />
        </Field>
        <Field label={t('Beruf / Branche')} htmlFor="p-prof" hint={t('Der KI-Tutor wählt damit passende Wörter und Situationen. Keine Arbeitgeberdaten nötig.')}>
          <Input id="p-prof" value={p.profession} onChange={set('profession')} maxLength={120} />
        </Field>
        <Field label={t('Interessen (kommagetrennt)')} htmlFor="p-int">
          <Input id="p-int" value={p.interests} onChange={set('interests')} />
        </Field>
        <Saved msg={msg} />
        <Button type="submit" icon={LuSave} className="w-full sm:w-auto">{t('Profil speichern')}</Button>
      </form>
    </Card>
  );
}

export function LearningSection() {
  const { s, change, status, notifySaved } = useSettings();
  const [instant, setInstant] = useState(instantCheck);
  return (
    <>
      <Group title={t('Dein Pensum')}>
        <Choice id="s-goal" label={t('Tagesziel')} hint={t('Die Lernserie zählt jeden Tag, an dem du übst – auch unter dem Tagesziel.')} value={s.dailyGoalMinutes ?? 10} options={minutes([3, 5, 10, 15, 20, 30, 45, 60])} onChange={(v) => void change({ dailyGoalMinutes: v })} />
        <Choice id="s-min" label={t('Übliche Lernzeit')} hint={t('Ist auf der Übersicht schon ausgewählt. Du kannst sie dort jedes Mal ändern.')} value={s.defaultMinutes} options={minutes([5, 10, 15, 20, 30, 45, 60, 90])} onChange={(v) => void change({ defaultMinutes: v })} />
        <Choice id="s-new" label={t('Neue Karteikarten pro Tag')} hint={t('Weniger neue Karten bedeuten später weniger Wiederholungen.')} value={s.maxNewCards} options={[0, 5, 10, 15, 20, 30, 50].map((n) => [n, n === 0 ? t('keine') : String(n)] as const)} onChange={(v) => void change({ maxNewCards: v })} />
      </Group>
      <Group title={t('Übungen')}>
        <Toggle
          label={t('Auswahlaufgaben sofort prüfen')}
          hint={t('Antippen genügt, ohne „Prüfen“. Schalte es aus, wenn du dich öfter vertippst. Gilt nur auf diesem Gerät.')}
          checked={instant}
          onChange={(on) => {
            setInstant(on);
            setInstantCheck(on);
            notifySaved();
          }}
          testId="instant-check"
        />
      </Group>
      <PlacementSettings />
      {status}
    </>
  );
}

export function LookSection() {
  const { setLang } = useLang();
  const { s, change, status, notifySaved } = useSettings();
  const [winter, setWinter] = useState(winterDesignEnabled);
  return (
    <>
      <CourseGroup />
      <Group title={t('Sprache')}>
        <Segmented
          label={t('Standardsprache der Oberfläche')}
          value={course().uiLangs.includes(s.uiLanguage ?? 'en') ? (s.uiLanguage ?? 'en') : course().uiLangs[0]!}
          options={course().uiLangs.map((l) => [l, LANG_LABELS[l]] as const)}
          onChange={(l) => {
            void change({ uiLanguage: l }).then((ok) => (ok ? setLang(l) : undefined));
          }}
        />
        <p className="text-xs text-forest-soft dark:text-night-muted">{t('Mit dem Sprachknopf oben rechts kannst du jederzeit umschalten.')}</p>
      </Group>
      <Group title={t('Aussehen')}>
        <Segmented label={t('Farbschema')} value={s.theme} options={[['light', t('Hell')], ['dark', t('Dunkel')], ['system', t('Wie das Gerät')]] as const} onChange={(v) => void change({ theme: v })} />
        <Segmented label={t('Schriftgröße')} value={s.fontScale} options={[[0.9, t('Klein')], [1, t('Normal')], [1.125, t('Groß')], [1.25, t('Sehr groß')]] as const} onChange={(v) => void change({ fontScale: v })} />
      </Group>
      <Group title={t('Bewegung und Jahreszeit')}>
        <Toggle label={t('Animationen reduzieren')} hint={t('Hält Schnee, Nordlicht, Wanderfigur und alle anderen Bewegungen an.')} checked={s.reducedMotion} onChange={(on) => void change({ reducedMotion: on })} testId="reduced-motion" />
        {/* 0.19.0: winter design – per device */}
        <Toggle
          label={t('Winterliche Gestaltung')}
          hint={t('Vom 1. Advent bis 13. Januar weihnachtlich mit Lichterkette, Nisse und Adventskalender, danach verschneit bis Ende Februar. Gilt nur auf diesem Gerät.')}
          checked={winter}
          onChange={(on) => {
            setWinter(on);
            setWinterDesign(on);
            notifySaved();
          }}
          testId="winter-design"
        />
      </Group>
      {status}
    </>
  );
}

/** Phone app (1.7.2): look for a new version by hand. If there is one, „Neu starten“ takes the place of this button. */
function UpdateSearch() {
  const [searching, setSearching] = useState(false);
  const [msg, setMsg] = useState<Message>(null);
  if (document.documentElement.dataset.app !== 'mobile' || !('serviceWorker' in navigator)) return null;
  const search = async (): Promise<void> => {
    setSearching(true);
    setMsg(null);
    const result = await searchForUpdate();
    setSearching(false);
    if (result === 'current') setMsg({ tone: 'success', text: t('Du hast die neueste Version.') });
    if (result === 'failed') setMsg({ tone: 'danger', text: t('Die Suche nach Updates hat nicht geklappt. Prüfe deine Internetverbindung und versuche es noch einmal.') });
  };
  return (
    <div className="space-y-2" data-testid="update-search">
      <Button variant="secondary" icon={LuRefreshCw} loading={searching} onClick={() => void search()}>{searching ? t('Suche nach Updates …') : t('Nach Updates suchen')}</Button>
      <Saved msg={msg} />
    </div>
  );
}

/** Address of the licence terms and the „Required Notice“ line of LICENSE.md (kept equal by tests/unit/low-client-release.test.ts). */
export const LICENCE_URL = 'https://polyformproject.org/licenses/noncommercial/1.0.0';
export const LICENCE_NOTICE = 'Copyright 2026 The Norsk for Deg authors';

export function AboutSection() {
  const { me, refreshMe } = useApp();
  const newVersion = useUpdateReady();
  const [firstSteps, setFirstSteps] = useState(false);
  const [msg, setMsg] = useState<Message>(null);
  const restartTour = (): void => {
    void post('/api/tour', { done: false })
      .then(() => refreshMe())
      .then(() => {
        window.dispatchEvent(new Event(TOUR_RESTART_EVENT));
        navigate('/');
      })
      .catch((err: unknown) => setMsg({ tone: 'danger', text: errorMessage(err) }));
  };
  return (
    <>
      <Group title={t('Hilfe')} hint={t('Die kurze Tour zeigt dir noch einmal, wo du was findest.')}>
        <Button variant="secondary" icon={LuCompass} onClick={restartTour}>{t('App-Tour noch einmal ansehen')}</Button>
        <Button variant="secondary" icon={LuListChecks} onClick={() => setFirstSteps(true)}>{t('Erste Schritte noch einmal ansehen')}</Button>
        {firstSteps ? createPortal(<FirstSteps first={getLang()} again onClose={() => setFirstSteps(false)} />, document.body) : null}
        <Saved msg={msg} />
      </Group>
      <Group title={t('Version und Rechtliches')}>
        <p className="text-sm">
          {t('App-Version {0}', { 0: APP_VERSION })} · {t('Lerninhalte Version ')}{me.content.version}
        </p>
        {newVersion && (
          <div className="flex flex-wrap items-center gap-3 text-sm" data-testid="update-in-settings">
            <p>{t('Neue Version geladen.')} {t('Dein Lernfortschritt bleibt erhalten.')}</p>
            <Button size="sm" onClick={() => window.location.reload()}>{t('Neu starten')}</Button>
          </div>
        )}
        {!newVersion && <UpdateSearch />}
        <p className="text-sm text-forest-soft dark:text-night-muted">{t(me.content.source)}</p>
        <p className="flex flex-wrap gap-4 text-sm">
          <PrivacyLink className="text-fjord-strong underline underline-offset-2 dark:text-sage" />
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="text-fjord-strong underline underline-offset-2 dark:text-sage">{t('Projektseite auf GitHub')}</a>
        </p>
        {/* the licence asks that every copy names its terms and the notice line (LICENSE.md) – also the phone app and the HTML file */}
        <p className="text-sm text-forest-soft dark:text-night-muted" data-testid="app-licence">
          {t('Lizenz der App: PolyForm Noncommercial 1.0.0 – frei für nicht-kommerzielle Zwecke.')}{' '}
          <a href={LICENCE_URL} target="_blank" rel="noopener noreferrer" className="text-fjord-strong underline underline-offset-2 dark:text-sage">{t('Lizenztext')}</a>
          <span className="block">{LICENCE_NOTICE}</span>
          <span className="block">{t('Die Lerninhalte stehen unter derselben Lizenz. Die Aufnahmen nicht: Sie sind mit ElevenLabs erzeugt, dürfen nur zusammen mit dieser App für nicht-kommerzielles Lernen genutzt und weitergegeben werden und nicht zum Trainieren von KI-Modellen dienen.')}</span>
        </p>
      </Group>
    </>
  );
}
