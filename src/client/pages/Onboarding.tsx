/**
 * Welcome flow on first start: name, goal, interests, daily goal, prior knowledge.
 * The AI tutor uses the answers for suitable examples; everything can be changed later in the settings.
 */
import { course } from '../../course/current.ts';
import { useState, type FormEvent } from 'react';
import { LuArrowLeft, LuArrowRight, LuGauge, LuSprout } from 'react-icons/lu';
import { useApp } from '../app-context.ts';
import { errorMessage, get, post } from '../lib/api.ts';
import { useDocumentTitle } from '../lib/hooks.ts';
import { cx } from '../lib/format.ts';
import { navigate } from '../lib/router.tsx';
import { Alert, Button, Card, Field, Input, ProgressBar } from '../components/ui.tsx';
import { t } from '../i18n/index.ts';

const GOALS = [course().id === 'de' ? 'Arbeit in Deutschland' : 'Arbeit in Norwegen', course().id === 'de' ? 'Leben in Deutschland' : 'Leben in Norwegen', 'Familie und Freunde', 'Reisen', 'Aus Interesse'];
const LEVELS: [string, string][] = [
  ['A2', 'Alltag sicher meistern'],
  ['B1', 'Selbstständig kommunizieren'],
  ['B2', 'Beruflich handlungsfähig'],
  ['C1', 'Nuancen und Fachsprache'],
];
const INTERESTS = ['Natur und Wandern', 'Essen und Kochen', 'Sport', 'Musik', 'Kultur und Geschichte', 'Technik', 'Gesundheit', 'Wirtschaft', 'Familie', 'Reisen'];
const DAILY = [5, 10, 15, 20, 30];

const choice = 'rounded-xl border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-3';
const idle = 'border-line-strong bg-white hover:bg-sage-soft dark:border-night-line-strong dark:bg-night dark:hover:bg-night-line';
const active = 'border-fjord-strong bg-sage text-forest dark:bg-fjord/40 dark:text-night-text';

const STEPS = ['Name', 'Ziel', 'Interessen', 'Vorkenntnisse'];

export function OnboardingPage() {
  useDocumentTitle('Willkommen');
  const { me, refreshMe } = useApp();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(me.profile?.displayName ?? me.user.username);
  const [goal, setGoal] = useState(GOALS.includes(me.profile?.goal ?? '') ? (me.profile?.goal as string) : GOALS[0]!);
  const [level, setLevel] = useState(me.profile?.targetLevel ?? 'B2');
  const [profession, setProfession] = useState(me.profile?.profession ?? '');
  const [interests, setInterests] = useState<string[]>(me.profile?.interests ?? []);
  const [daily, setDaily] = useState(me.settings?.dailyGoalMinutes ?? 10);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Without AI (phone app, HTML version) the interests would have no effect – then only the daily goal is asked
  const withAi = Boolean(me.ai?.configured);
  const stepName = step === 2 && !withAi ? 'Tagesziel' : STEPS[step]!;

  /**
   * 0.29.0: beginners go straight into their first lesson; the overview and the tour come afterwards.
   * Whoever already has progress (welcome flow repeated) gets the overview.
   */
  const firstLesson = async (): Promise<string> => {
    try {
      const d = await get<{ isFirstUse: boolean; activeSession: unknown; nextLesson: { id: string; estimatedMinutes: number } | null }>('/api/dashboard');
      if (!d.isFirstUse || d.activeSession || !d.nextLesson) return '/';
      const s = await post<{ id: string }>('/api/sessions', { minutes: Math.max(15, d.nextLesson.estimatedMinutes), mode: 'lesson', lessonId: d.nextLesson.id });
      return `/sitzung/${s.id}`;
    } catch {
      return '/'; // the overview has the same start button
    }
  };

  const finish = async (body: unknown, to: string | (() => Promise<string>)): Promise<void> => {
    setBusy(true);
    setError('');
    try {
      await post('/api/onboarding', body);
      const target = typeof to === 'string' ? to : await to();
      await refreshMe();
      navigate(target, { replace: true });
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  };
  const save = (to: string | (() => Promise<string>)): Promise<void> => finish({ displayName: name.trim() || me.user.username, targetLevel: level, goal, profession: profession.trim(), interests, dailyGoalMinutes: daily }, to);
  const next = (e?: FormEvent<HTMLFormElement>): void => {
    e?.preventDefault();
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };
  const toggle = (i: string): void => setInterests((xs) => (xs.includes(i) ? xs.filter((x) => x !== i) : xs.length < 12 ? [...xs, i] : xs));

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 space-y-3">
        <div className="flex items-center justify-between text-sm text-forest-soft dark:text-night-muted">
          <span>{t("Schritt ")}{step + 1}{t(" von ")}{STEPS.length} · {t(stepName)}
          </span>
          <button type="button" className="underline hover:text-forest dark:hover:text-night-text" onClick={() => void finish({ skip: true }, '/')} disabled={busy}>{t("Überspringen")}</button>
        </div>
        <ProgressBar value={(step + 1) / STEPS.length} label={t("Fortschritt der Einrichtung")} />
      </div>

      <form onSubmit={next} className="space-y-5">
        {step === 0 ? (
          <Card className="p-7">
            <p lang={course().tag} className="mb-1 text-xs font-semibold tracking-[0.14em] text-fjord-strong uppercase dark:text-sage">
              {course().id === 'de' ? 'Willkommen!' : 'Velkommen!'}
            </p>
            <h1 className="mb-2 text-3xl font-semibold">{t("Schön, dass du da bist")}</h1>
            <p className="mb-5 text-sm leading-relaxed text-forest-soft dark:text-night-muted">{withAi ? t("Drei kurze Fragen, dann geht es los. Der Lernplan und der KI-Tutor richten sich nach deinen Angaben – du kannst alles später in den Einstellungen ändern.") : t("Ein paar kurze Fragen, dann beginnt deine erste Lektion. Du kannst alles später in den Einstellungen ändern.")}</p>
            <Field label={t("Wie sollen wir dich nennen?")} htmlFor="ob-name">
              <Input id="ob-name" value={name} onChange={(e: { target: { value: string } }) => setName(e.target.value)} maxLength={60} required autoFocus />
            </Field>
          </Card>
        ) : null}

        {step === 1 ? (
          <Card className="space-y-6 p-7">
            <fieldset>
              <legend className="mb-3 text-lg font-semibold">{t("Wofür lernst du Norwegisch?")}</legend>
              <div className="flex flex-wrap gap-2">
                {GOALS.map((g) => (
                  <button key={g} type="button" className={cx(choice, goal === g ? active : idle)} aria-pressed={goal === g} onClick={() => setGoal(g)}>
                    {t(g)}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-3 text-lg font-semibold">{t("Welches Niveau möchtest du erreichen?")}</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {LEVELS.map(([l, d]) => (
                  <button key={l} type="button" className={cx(choice, 'text-left', level === l ? active : idle)} aria-pressed={level === l} aria-label={`${l} – ${t(d)}`} onClick={() => setLevel(l)}>
                    <span className="font-semibold">{l}</span> <span className="font-normal text-forest-soft dark:text-night-muted">· {t(d)}</span>
                  </button>
                ))}
              </div>
            </fieldset>
            <Field label={t("Beruf oder Branche (freiwillig)")} htmlFor="ob-prof" hint={t("Daraus entstehen unter „Norwegen“ Fachwortschatz und Übungssituationen. Keine Arbeitgeberdaten nötig.")}>
              <Input id="ob-prof" value={profession} onChange={(e: { target: { value: string } }) => setProfession(e.target.value)} maxLength={120} placeholder={t("z. B. Pflege, Elektrotechnik, IT")} />
            </Field>
          </Card>
        ) : null}

        {step === 2 ? (
          <Card className="space-y-6 p-7">
            {withAi ? <fieldset>
              <legend className="mb-1 text-lg font-semibold">{t("Was interessiert dich?")}</legend>
              <p className="mb-3 text-sm text-forest-soft dark:text-night-muted">{t("Der KI-Tutor wählt danach Themen und Beispiele. Mehrfachauswahl möglich.")}</p>
              <div className="flex flex-wrap gap-2">
                {INTERESTS.map((i) => (
                  <button key={i} type="button" className={cx(choice, interests.includes(i) ? active : idle)} aria-pressed={interests.includes(i)} onClick={() => toggle(i)}>
                    {t(i)}
                  </button>
                ))}
              </div>
            </fieldset> : null}
            <fieldset>
              <legend className="mb-1 text-lg font-semibold">{t("Wie viel Zeit hast du am Tag?")}</legend>
              <p className="mb-3 text-sm text-forest-soft dark:text-night-muted">{t("Dein Tagesziel. Regelmäßig ein wenig bringt mehr als selten viel.")}</p>
              <div className="flex flex-wrap gap-2">
                {DAILY.map((m) => (
                  <button key={m} type="button" className={cx(choice, daily === m ? active : idle)} aria-pressed={daily === m} onClick={() => setDaily(m)}>
                    {m}{t(" Min.")}</button>
                ))}
              </div>
            </fieldset>
          </Card>
        ) : null}

        {step === 3 ? (
          <div className="space-y-4">
            <h1 className="text-2xl font-semibold">{t("Kannst du schon etwas Norwegisch?")}</h1>
            <div className="grid gap-4 sm:grid-cols-2">
              <button type="button" disabled={busy} onClick={() => void save(firstLesson)} className="rounded-2xl border border-line-strong bg-paper p-6 text-left transition-colors hover:border-fjord-strong hover:bg-sage-soft focus-visible:outline-3 dark:border-night-line-strong dark:bg-night-card dark:hover:bg-night-line">
                <LuSprout className="mb-3 h-7 w-7 text-fjord-strong dark:text-sage" aria-hidden />
                <span className="block font-semibold">{t("Ich fange ganz neu an")}</span>
                <span className="mt-1 block text-sm text-forest-soft dark:text-night-muted">{t("Deine erste Lektion beginnt sofort: begrüßen, danken, dich vorstellen.")}</span>
              </button>
              <button type="button" disabled={busy} onClick={() => void save('/einstufung')} className="rounded-2xl border border-line-strong bg-paper p-6 text-left transition-colors hover:border-fjord-strong hover:bg-sage-soft focus-visible:outline-3 dark:border-night-line-strong dark:bg-night-card dark:hover:bg-night-line">
                <LuGauge className="mb-3 h-7 w-7 text-fjord-strong dark:text-sage" aria-hidden />
                <span className="block font-semibold">{t("Ich kann schon etwas")}</span>
                <span className="mt-1 block text-sm text-forest-soft dark:text-night-muted">{t("Kurzer Einstufungstest (5–15 Min.), danach werden passende Lektionen freigeschaltet.")}</span>
              </button>
            </div>
          </div>
        ) : null}

        {error ? <Alert tone="danger">{error}</Alert> : null}

        <div className="flex justify-between gap-2">
          {step > 0 ? (
            <Button variant="ghost" icon={LuArrowLeft} onClick={() => setStep((s) => s - 1)} disabled={busy}>{t("Zurück")}</Button>
          ) : (
            <span />
          )}
          {step < STEPS.length - 1 ? (
            <Button type="submit" icon={LuArrowRight} disabled={busy || (step === 0 && !name.trim())}>{t("Weiter")}</Button>
          ) : null}
        </div>
      </form>
    </div>
  );
}
