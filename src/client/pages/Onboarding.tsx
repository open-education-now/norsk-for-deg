/**
 * Welcome page on first start: name and prior knowledge; goal, level, interests and daily goal are voluntary (one page since 1.11.0).
 * The AI tutor uses the answers for suitable examples; everything can be changed later in the settings.
 */
import { course } from '../../course/current.ts';
import { useRef, useState, type FormEvent } from 'react';
import { LuGauge, LuSprout } from 'react-icons/lu';
import { useApp } from '../app-context.ts';
import { errorMessage, get, post } from '../lib/api.ts';
import { useDocumentTitle } from '../lib/hooks.ts';
import { cx } from '../lib/format.ts';
import { navigate } from '../lib/router.tsx';
import { Alert, Card, Field, Input } from '../components/ui.tsx';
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

export function OnboardingPage() {
  useDocumentTitle('Willkommen');
  const { me, refreshMe } = useApp();
  const question = useRef<HTMLHeadingElement | null>(null);
  const [name, setName] = useState(me.profile?.displayName ?? me.user.username);
  // empty until the person chooses one – the tutor would otherwise work with a made-up goal
  const [goal, setGoal] = useState(GOALS.includes(me.profile?.goal ?? '') ? (me.profile?.goal as string) : '');
  const [level, setLevel] = useState(me.profile?.targetLevel ?? 'B2');
  const [profession, setProfession] = useState(me.profile?.profession ?? '');
  const [interests, setInterests] = useState<string[]>(me.profile?.interests ?? []);
  const [daily, setDaily] = useState(me.settings?.dailyGoalMinutes ?? 10);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Without AI (phone app, HTML version) the interests would have no effect
  const withAi = Boolean(me.ai?.configured);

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
  const toQuestion = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    question.current?.focus();
  };
  const toggle = (i: string): void => setInterests((xs) => (xs.includes(i) ? xs.filter((x) => x !== i) : xs.length < 12 ? [...xs, i] : xs));

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-3 flex justify-end">
        <button type="button" className="min-h-11 text-sm text-forest-soft underline hover:text-forest dark:text-night-muted dark:hover:text-night-text" onClick={() => void finish({ skip: true }, '/')} disabled={busy}>{t("Überspringen")}</button>
      </div>
      {/* Enter in the name field goes on to the question below, nothing is chosen for the person */}
      <form onSubmit={toQuestion} className="space-y-5">
          <Card className="space-y-5 p-7">
            <div>
              <p lang={course().tag} className="mb-1 text-xs font-semibold tracking-[0.14em] text-fjord-strong uppercase dark:text-sage">
                {course().id === 'de' ? 'Willkommen!' : 'Velkommen!'}
              </p>
              <h1 className="text-3xl font-semibold">{t("Schön, dass du da bist")}</h1>
            </div>
            <Field label={t("Wie sollen wir dich nennen?")} htmlFor="ob-name">
              <Input id="ob-name" value={name} onChange={(e: { target: { value: string } }) => setName(e.target.value)} maxLength={60} required autoFocus />
            </Field>
          </Card>
        <details className="rounded-2xl border border-line dark:border-night-line" data-testid="ob-more">
          <summary className="min-h-11 cursor-pointer px-5 py-3 font-medium">{t("Ziel, Niveau und Zeit pro Tag festlegen (freiwillig)")}</summary>
          <div className="space-y-6 px-5 pb-5">
            <p className="text-sm text-forest-soft dark:text-night-muted">{t("Du kannst das auch später in den Einstellungen festlegen.")}</p>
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
          </div>
        </details>
        <section className="space-y-4" aria-labelledby="ob-known">
          <h2 id="ob-known" ref={question} tabIndex={-1} className="text-xl font-semibold outline-none">{t("Kannst du schon etwas Norwegisch?")}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <button type="button" disabled={busy || !name.trim()} onClick={() => void save(firstLesson)} className="rounded-2xl border border-line-strong bg-paper p-6 text-left transition-colors hover:border-fjord-strong hover:bg-sage-soft focus-visible:outline-3 dark:border-night-line-strong dark:bg-night-card dark:hover:bg-night-line">
              <LuSprout className="mb-3 h-7 w-7 text-fjord-strong dark:text-sage" aria-hidden />
              <span className="block font-semibold">{t("Ich fange ganz neu an")}</span>
              <span className="mt-1 block text-sm text-forest-soft dark:text-night-muted">{t("Deine erste Lektion beginnt sofort: begrüßen, danken, dich vorstellen.")}</span>
            </button>
            <button type="button" disabled={busy || !name.trim()} onClick={() => void save('/einstufung')} className="rounded-2xl border border-line-strong bg-paper p-6 text-left transition-colors hover:border-fjord-strong hover:bg-sage-soft focus-visible:outline-3 dark:border-night-line-strong dark:bg-night-card dark:hover:bg-night-line">
              <LuGauge className="mb-3 h-7 w-7 text-fjord-strong dark:text-sage" aria-hidden />
              <span className="block font-semibold">{t("Ich kann schon etwas")}</span>
              <span className="mt-1 block text-sm text-forest-soft dark:text-night-muted">{t("Kurzer Einstufungstest (5–25 Min.), danach werden passende Lektionen freigeschaltet.")}</span>
            </button>
          </div>
        </section>
        {error ? <Alert tone="danger">{error}</Alert> : null}
      </form>
    </div>
  );
}
