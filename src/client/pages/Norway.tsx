/**
 * Living & working in Norway (NO-01 … NO-04): topic worlds with matching lessons,
 * phrases to read aloud, role plays for the AI tutor and writing tasks.
 * Factual information only as references to official sources.
 */
import { course } from '../../course/current.ts';
import { useState } from 'react';
import type { IconType } from 'react-icons';
import { LuBriefcase, LuCheck, LuExternalLink, LuHouse, LuLandmark, LuLock, LuMessageSquarePlus, LuPenLine, LuShoppingCart, LuSparkles, LuUsers } from 'react-icons/lu';
import { useApp } from '../app-context.ts';
import { errorMessage, post } from '../lib/api.ts';
import { cx } from '../lib/format.ts';
import { setHandoff } from '../lib/handoff.ts';
import { useApi, useDocumentTitle } from '../lib/hooks.ts';
import { Link, navigate } from '../lib/router.tsx';
import { Alert, Badge, Button, Card, ErrorBlock, No, PageHeader, SpeakButton, Spinner } from '../components/ui.tsx';
import { t } from '../i18n/index.ts';

interface World {
  id: string;
  title: string;
  subtitle: string;
  icon: 'home' | 'briefcase' | 'cart' | 'users' | 'landmark';
  intro: string;
  lessons: { id: string; level: string; title: string; subtitle: string; status: string }[];
  phrases: { situation: string; items: { no: string; de: string }[] }[];
  roleplays: { id: string; title: string; level: string; prompt: string }[];
  writingTasks: { title: string; level: string; task: string }[];
  officialSources: { name: string; url: string; topic: string }[];
}

interface NorwayData {
  worlds: World[];
  profession: string | null;
  professionPrompt: string | null;
}

const ICONS: Record<World['icon'], IconType> = { home: LuHouse, briefcase: LuBriefcase, cart: LuShoppingCart, users: LuUsers, landmark: LuLandmark };

const STATUS: Record<string, { label: string; tone: 'success' | 'sand' | 'green' | 'outline' }> = {
  completed: { label: 'abgeschlossen', tone: 'success' },
  in_progress: { label: 'begonnen', tone: 'sand' },
  available: { label: 'verfügbar', tone: 'green' },
  locked: { label: 'gesperrt', tone: 'outline' },
};

export function NorwayPage() {
  useDocumentTitle('Norwegen');
  const { me } = useApp();
  const { data, error, loading, reload } = useApi<NorwayData>('/api/norway');
  const [active, setActive] = useState('wohnen');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');

  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBlock error={error} onRetry={reload} />;
  if (!data) return null;
  const world = data.worlds.find((w) => w.id === active) ?? data.worlds[0];
  if (!world) return null;
  const aiReady = me.ai.configured;

  // Role plays: the tutor opens the conversation itself (the scenario is in the system prompt on the server).
  // Specialist vocabulary: normal tutor request, prepared in the input field.
  const startRoleplay = async (title: string, start: { scenarioId: string } | { prompt: string }): Promise<void> => {
    setBusy(title);
    setErr('');
    try {
      const c = await post<{ id: string }>('/api/tutor/conversations', 'scenarioId' in start ? { scenarioId: start.scenarioId } : { mode: 'guided', title: title.slice(0, 80) });
      if ('prompt' in start) setHandoff('tutor', start.prompt);
      navigate(`/tutor/${c.id}`);
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy('');
    }
  };
  const startWriting = (task: string): void => {
    setHandoff('writing', task);
    navigate('/schreiben');
  };

  return (
    <>
      <PageHeader
        eyebrow={t("Leben & Arbeiten")}
        title={t("Norwegen")}
        subtitle={t("Themenwelten für Alltag und Beruf: passende Lektionen, Redemittel zum Nachsprechen, Rollenspiele mit dem KI-Tutor und Schreibaufgaben – von A1 bis C1.")}
      />
      <div role="tablist" aria-label={t("Themenwelten")} className="mb-6 flex flex-wrap gap-2">
        {data.worlds.map((w) => {
          const Icon = ICONS[w.icon];
          const selected = w.id === world.id;
          return (
            <button
              key={w.id}
              type="button"
              role="tab"
              id={`tab-${w.id}`}
              aria-selected={selected}
              aria-controls={`panel-${w.id}`}
              onClick={() => setActive(w.id)}
              className={cx(
                'inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-colors',
                selected ? 'border-fjord-strong bg-fjord-strong text-white' : 'border-line-strong bg-white hover:bg-sage-soft dark:border-night-line-strong dark:bg-night dark:hover:bg-night-line',
              )}
            >
              <Icon className="h-4 w-4" aria-hidden />
              {t(w.title)}
            </button>
          );
        })}
      </div>

      {err ? <Alert tone="danger" className="mb-4">{err}</Alert> : null}

      <section role="tabpanel" id={`panel-${world.id}`} aria-labelledby={`tab-${world.id}`} className="space-y-6">
        <Card>
          <h2 className="font-display text-xl font-semibold">{t(world.title)}</h2>
          <p className="text-sm text-forest-soft dark:text-night-muted">{t(world.subtitle)}</p>
          <p className="mt-3 text-sm">{world.intro}</p>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <h3 className="mb-3 font-semibold">{t("Passende Lektionen")}</h3>
            <ul className="space-y-2">
              {world.lessons.map((l) => {
                const st = STATUS[l.status] ?? STATUS.available!;
                const locked = l.status === 'locked';
                const body = (
                  <div className="flex items-center gap-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sage-soft text-xs font-semibold dark:bg-night-line">{l.level}</span>
                    <div className="min-w-0 flex-1">
                      <p lang={course().tag} className="truncate font-medium">{l.title}</p>
                      <p className="truncate text-xs text-forest-soft dark:text-night-muted">{t(l.subtitle)}</p>
                    </div>
                    {l.status === 'completed' ? <LuCheck className="h-4 w-4 text-success" aria-hidden /> : locked ? <LuLock className="h-4 w-4 text-forest-soft" aria-hidden /> : null}
                    <Badge tone={st.tone}>{t(st.label)}</Badge>
                  </div>
                );
                return (
                  <li key={l.id} className="min-w-0">
                    {locked ? (
                      <div className="rounded-xl border border-line p-3 opacity-70 dark:border-night-line" title={t("Wird freigeschaltet, wenn die vorherigen Lektionen abgeschlossen sind.")}>
                        {body}
                      </div>
                    ) : (
                      <Link to={`/lektion/${l.id}`} className="block rounded-xl border border-line p-3 hover:bg-sage-soft/50 dark:border-night-line dark:hover:bg-night-line">
                        {body}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-xs text-forest-soft dark:text-night-muted">{t("Lektionen werden im ")}<Link to="/pfad" className="underline">{t("Lernpfad")}</Link>{t(" der Reihe nach freigeschaltet.")}</p>
          </Card>

          <Card>
            <h3 className="mb-3 font-semibold">{t("Redemittel")}</h3>
            <div className="space-y-2">
              {world.phrases.map((g, i) => (
                // 1.6.0: folded, the page was over four phone screens long
                <details key={`${world.id}-${g.situation}`} open={i === 0} className="rounded-xl border border-line dark:border-night-line" data-testid="phrase-group">
                  <summary className="cursor-pointer px-3 py-3 text-sm font-medium">{t(g.situation)} <span className="text-forest-soft dark:text-night-muted">({g.items.length})</span></summary>
                  <ul className="space-y-2 px-3 pb-3">
                    {g.items.map((p) => (
                      <li key={p.no} className="flex items-start gap-2">
                        <SpeakButton text={p.no} />
                        <div>
                          <No className="font-medium">{p.no}</No>
                          <p className="text-sm text-forest-soft dark:text-night-muted">{p.de}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <h3 className="mb-1 font-semibold">{t("Rollenspiele mit dem KI-Tutor")}</h3>
            {aiReady ? <p className="mb-3 text-sm text-forest-soft dark:text-night-muted">{t("Öffnet ein neues Tutor-Gespräch mit vorbereiteter Situation. Du kannst den Text vor dem Senden anpassen.")}</p> : null}
            {!aiReady ? (
              <Alert tone="info">{me.mode === 'local' ? t("Für Rollenspiele brauchst du den KI-Tutor. Du richtest ihn unter Einstellungen → KI-Tutor ein.") : t("Für Rollenspiele wird die KI benötigt. Richte in .env ein lokales Sprachmodell (AI_PROVIDER=ollama) ein.")}</Alert>
            ) : null}
            {/* 1.6.0: without AI only the note – no buttons that do nothing */}
            <ul className="space-y-2">
              {(aiReady ? world.roleplays : []).map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-line p-3 dark:border-night-line">
                  <Badge tone="outline">{r.level}</Badge>
                  <span className="min-w-min flex-1 font-medium">{t(r.title)}</span>
                  <Button size="sm" variant="secondary" icon={LuMessageSquarePlus} disabled={!aiReady || !!busy} loading={busy === r.title} onClick={() => void startRoleplay(t(`Rollenspiel: ${r.title}`), { scenarioId: `no:${r.id}` })}>{t("Starten")}</Button>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <h3 className="mb-1 font-semibold">{t("Schreibaufgaben")}</h3>
            <p className="mb-3 text-sm text-forest-soft dark:text-night-muted">{aiReady ? t("Öffnet das Schreibtraining mit dieser Aufgabe. Die KI zeigt Original, Korrektur und begründete Änderungen.") : t("Öffnet das Schreibtraining mit dieser Aufgabe. Eine Prüfliste und ein Mustertext helfen dir beim Vergleichen.")}</p>
            <ul className="space-y-2">
              {world.writingTasks.map((w) => (
                <li key={w.title} className="rounded-xl border border-line p-3 dark:border-night-line">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <Badge tone="outline">{w.level}</Badge>
                    <span className="min-w-min flex-1 font-medium">{t(w.title)}</span>
                    <Button size="sm" variant="secondary" icon={LuPenLine} onClick={() => startWriting(w.task)}>{t("Schreiben")}</Button>
                  </div>
                  <p className="text-sm text-forest-soft dark:text-night-muted">{w.task}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {world.id === 'beruf' ? (
          <Card>
            <h3 className="mb-1 flex items-center gap-2 font-semibold">
              <LuSparkles className="h-4 w-4" aria-hidden />{t(" Fachwortschatz für meinen Beruf")}</h3>
            {data.profession && data.professionPrompt ? (
              <>
                <p className="mb-3 text-sm">{t("Der KI-Tutor stellt dir 10 Fachwörter für deinen Beruf ")}<strong>{data.profession}</strong>{t(" zusammen und übt eine typische Arbeitssituation mit dir. Neue Wörter kannst du dort in deinen Wortschatz übernehmen.")}</p>
                <Button icon={LuMessageSquarePlus} disabled={!aiReady || !!busy} loading={busy === 'Fachwortschatz'} onClick={() => void startRoleplay('Fachwortschatz', { prompt: data.professionPrompt ?? '' })}>{t("Fachwortschatz starten")}</Button>
              </>
            ) : (
              <p className="text-sm">{t("Trag in den ")}<Link to="/einstellungen" className="text-fjord-strong underline dark:text-sage">{t("Einstellungen")}</Link>{t(" unter „Profil & Ziel“ deinen Beruf ein. Dann erzeugt der KI-Tutor hier passenden Fachwortschatz und Übungssituationen.")}</p>
            )}
          </Card>
        ) : null}

        {world.officialSources.length ? (
          <Card>
            <h3 className="mb-1 font-semibold">{t("Sachfragen? Offizielle Stellen")}</h3>
            <p className="mb-3 text-sm text-forest-soft dark:text-night-muted">{t("Die App gibt keine Auskünfte zu Steuern, Aufenthalt, Sozialleistungen oder Fristen – das ändert sich und gehört zu den zuständigen Stellen. Prüfe immer dort den aktuellen Stand.")}</p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {world.officialSources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 rounded-xl border border-line p-3 hover:bg-sage-soft/50 dark:border-night-line dark:hover:bg-night-line">
                    <LuExternalLink className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                    <span>
                      <span className="font-medium">{s.name}</span>
                      <span className="block text-xs text-forest-soft dark:text-night-muted">{s.topic}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}
      </section>
    </>
  );
}
