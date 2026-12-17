/** Grammar academy (G-01, G-02): library with search, topic page with rule, contrast, mistakes and exercises. */
import { course } from '../../course/current.ts';
import { RichText } from '../components/RichText.tsx';
import { useState } from 'react';
import { LuBookOpen, LuLock, LuMessageCircleQuestion, LuPlay, LuSearch, LuSparkles, LuTriangleAlert } from 'react-icons/lu';
import { fullAi, useApp } from '../app-context.ts';
import { errorMessage, post } from '../lib/api.ts';
import { setHandoff } from '../lib/handoff.ts';
import { useApi, useDocumentTitle } from '../lib/hooks.ts';
import { Link, navigate } from '../lib/router.tsx';
import { Alert, Badge, Button, Card, ErrorBlock, Input, No, PageHeader, Select, SpeakButton, Spinner } from '../components/ui.tsx';
import { currentLevel, LevelSection } from '../components/LevelSection.tsx';
import { useStarter } from '../components/StartSession.tsx';
import { t as tr } from '../i18n/index.ts';

interface Topic {
  id: string;
  level: string;
  title: string;
  category: string;
  rule: string;
  explanation: string[];
  contrast: string;
  examples: { no: string; de: string }[];
  commonErrors: { wrong: string; right: string; note: string }[];
  exerciseIds: string[];
  unlocked: boolean;
  unlockLessonId: string;
  unlockLessonTitle: string;
  /** Lessons in which the topic occurs (0.15.0) */
  lessons?: { id: string; title: string; level: string }[];
  mastery: string;
  aiExerciseCount: number;
}

const MASTERY_TONE: Record<string, 'outline' | 'sand' | 'green' | 'success'> = { unbekannt: 'outline', beginnend: 'sand', 'im Aufbau': 'green', gefestigt: 'success' };

const GRAMMAR_LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'] as const;
type GrammarFilter = 'all' | 'unlocked' | 'locked' | 'practise';
const GRAMMAR_FILTERS: [GrammarFilter, string][] = [
  ['all', 'Alle Themen'],
  ['unlocked', 'Freigeschaltet'],
  ['practise', 'Noch nicht gefestigt'],
  ['locked', 'Noch gesperrt'],
];

/** 0.27.0: explanation paragraphs that start with „|“ are tables (first row = heading). */
function GrammarTable({ text }: { text: string }) {
  const rows = text
    .trim()
    .split('\n')
    .map((line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim()));
  const [head, ...body] = rows;
  return (
    <div className="overflow-x-auto rounded-xl border border-line dark:border-night-line" data-testid="grammar-table">
      <table className="w-full border-collapse text-sm">
        <thead className="bg-sage-soft dark:bg-night-line">
          <tr>
            {(head ?? []).map((c, i) => (
              <th key={i} scope="col" className="px-2 py-2 text-left font-semibold sm:px-3">
                <RichText text={c} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((r, ri) => (
            <tr key={ri} className="border-t border-line dark:border-night-line">
              {r.map((c, ci) => (
                <td key={ci} className={ci === 0 ? 'px-2 py-2 font-medium sm:px-3' : 'px-2 py-2 sm:px-3'}>
                  <RichText text={c} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function GrammarListPage() {
  useDocumentTitle('Grammatik');
  const { data, error, loading, reload } = useApi<Topic[]>('/api/grammar');
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<GrammarFilter>('all');
  const [category, setCategory] = useState('');
  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBlock error={error} onRetry={reload} />;
  if (!data) return null;
  const ql = q.toLowerCase();
  const categories = [...new Set(data.map((t) => t.category))].sort((x, y) => tr(x).localeCompare(tr(y)));
  const items = data.filter(
    (t) =>
      (!ql || [t.title, t.category, tr(t.title), tr(t.category), t.rule, ...t.explanation].join(' ').toLowerCase().includes(ql)) &&
      (!category || t.category === category) &&
      (filter === 'all' || (filter === 'unlocked' ? t.unlocked : filter === 'locked' ? !t.unlocked : t.unlocked && t.mastery !== 'gefestigt')),
  );
  const narrowed = Boolean(ql || category || filter !== 'all');
  // first level with a topic not yet consolidated (new accounts: A0)
  const current = currentLevel(GRAMMAR_LEVELS, data, (t) => t.mastery !== 'gefestigt');
  return (
    <>
      <PageHeader eyebrow={tr("Grammatikakademie")} title={tr("Grammatik")} subtitle={tr("Regeln mit deutscher Erklärung, kontrastiven Hinweisen und typischen Fehlern. Themen werden mit der passenden Lektion freigeschaltet.")} />
      <div className="mb-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <div className="relative">
          <LuSearch className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-forest-soft" aria-hidden />
          <Input value={q} onChange={(e: { target: { value: string } }) => setQ(e.target.value)} placeholder={tr("Thema suchen, z. B. „V2“ oder „Plural“")} className="pl-9" aria-label={tr("Grammatik durchsuchen")} />
        </div>
        <Select value={filter} onChange={(e: { target: { value: string } }) => setFilter(e.target.value as GrammarFilter)} aria-label={tr("Status filtern")} className="sm:w-auto">
          {GRAMMAR_FILTERS.map(([v, label]) => <option key={v} value={v}>{tr(label)}</option>)}
        </Select>
        <Select value={category} onChange={(e: { target: { value: string } }) => setCategory(e.target.value)} aria-label={tr("Bereich filtern")} className="sm:w-auto">
          <option value="">{tr("Alle Bereiche")}</option>
          {categories.map((c) => <option key={c} value={c}>{tr(c)}</option>)}
        </Select>
      </div>
      {items.length === 0 ? <p className="text-sm text-forest-soft dark:text-night-muted">{tr("Keine Themen passen zu deiner Auswahl.")}</p> : null}
      <div className="space-y-4">
        {GRAMMAR_LEVELS.map((lv) => {
          const all = data.filter((t) => t.level === lv);
          const shown = items.filter((t) => t.level === lv);
          if (!shown.length) return null;
          const solid = all.filter((t) => t.mastery === 'gefestigt').length;
          return (
            <LevelSection
              key={lv}
              id={`grammar.${lv}`}
              level={lv}
              title={tr("Niveau ") + lv}
              defaultOpen={lv === current}
              forceOpen={narrowed}
              meta={<Badge tone={solid === all.length ? 'success' : 'outline'}>{tr('{0} von {1} gefestigt', { 0: solid, 1: all.length })}</Badge>}
            >
              <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {shown.map((t) => (
                  <li key={t.id} className="min-w-0">
                    <Link to={`/grammatik/${t.id}`} className="block h-full rounded-2xl border border-line bg-paper p-5 transition-colors hover:border-fjord/50 dark:border-night-line dark:bg-night-card">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <Badge tone="outline">{tr(t.category)}</Badge>
                        <Badge tone={MASTERY_TONE[t.mastery] ?? 'outline'}>{tr(t.mastery)}</Badge>
                        {!t.unlocked ? (
                          <span className="inline-flex items-center gap-1 text-xs text-forest-soft dark:text-night-muted">
                            <LuLock className="h-3 w-3" aria-hidden />{' '}{tr('Übungen ab „{0}“', { 0: t.unlockLessonTitle })}
                          </span>
                        ) : null}
                      </div>
                      <p className="font-display font-semibold">{tr(t.title)}</p>
                      <p className="mt-1 text-sm text-forest-soft dark:text-night-muted"><RichText text={t.rule} /></p>
                    </Link>
                  </li>
                ))}
              </ul>
            </LevelSection>
          );
        })}
      </div>
    </>
  );
}

export function GrammarTopicPage({ id }: { id: string }) {
  const { me } = useApp();
  const { data, error, loading, reload } = useApi<Topic[]>('/api/grammar');
  const t = data?.find((x) => x.id === id);
  useDocumentTitle(t?.title ?? 'Grammatik');
  const starter = useStarter();
  const [gen, setGen] = useState<{ busy: boolean; msg: string; tone: 'success' | 'danger' | 'warning' }>({ busy: false, msg: '', tone: 'success' });
  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBlock error={error} onRetry={reload} />;
  if (!t) return <Alert tone="warning">{tr("Thema nicht gefunden.")}</Alert>;
  const related = (data ?? []).filter((x) => x.id !== t.id && x.category === t.category);

  // „Grammar too short“ (feedback 2026-12-06): go deeper with the tutor – the question is prepared in the input field
  const askTutor = async (): Promise<void> => {
    try {
      const c = await post<{ id: string }>('/api/tutor/conversations', { mode: 'free', title: tr('Grammatik: {0}', { 0: tr(t.title) }).slice(0, 80) });
      setHandoff('tutor', tr('Erklär mir „{0}“ bitte ausführlicher, mit weiteren Beispielen und einer kleinen Übung.', { 0: tr(t.title) }));
      navigate(`/tutor/${c.id}`);
    } catch (e) {
      setGen({ busy: false, tone: 'danger', msg: errorMessage(e) });
    }
  };

  // 0.16.1: with AI every start creates 10 new exercises on the topic; without AI the existing exercises are used
  const practise = (): void => {
    if (fullAi(me)) void starter.start(15, { mode: 'grammar', grammarTopicId: t.id, aiGenerate: true });
    else void starter.start(10, { mode: 'grammar', grammarTopicId: t.id });
  };

  return (
    <>
      <PageHeader
        eyebrow={`${t.level} · ${tr(t.category)}`}
        title={tr(t.title)}
        subtitle={<RichText text={t.rule} />}
        actions={
          t.unlocked ? (
            <Button icon={LuPlay} loading={starter.busy} onClick={practise}>{fullAi(me) ? tr('Üben (10 neue Aufgaben)') : <>{tr("Üben (")}{t.exerciseIds.length}{tr(" Übungen)")}</>}</Button>
          ) : (
            <Badge tone="outline">
              <LuLock className="h-3 w-3" aria-hidden />{' '}{tr('Übungen nach Lektion „{0}“', { 0: t.unlockLessonTitle })}
            </Badge>
          )
        }
      />
      {starter.busy && fullAi(me) ? (
        <Alert tone="info" className="mb-4">
          <LuSparkles className="mr-1 inline h-4 w-4" aria-hidden />{tr('Die KI erstellt 10 neue Aufgaben zu diesem Thema – das dauert etwa eine halbe Minute …')}
        </Alert>
      ) : null}
      {starter.error ? <Alert tone="danger" className="mb-4">{starter.error}</Alert> : null}
      {gen.msg ? <Alert tone={gen.tone} className="mb-4">{gen.msg}</Alert> : null}
      {starter.conflictUi ? <div className="mb-4">{starter.conflictUi}</div> : null}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Card>
            <h2 className="mb-3 flex items-center gap-2 font-semibold">
              <LuBookOpen className="h-5 w-5 text-fjord-strong dark:text-sage" aria-hidden />{tr(" Erklärung")}</h2>
            <div className="space-y-3 leading-relaxed">
              {t.explanation.map((p) =>
                p.trimStart().startsWith('|') ? (
                  <GrammarTable key={p} text={p} />
                ) : (
                  <p key={p}>
                    <RichText text={p} />
                  </p>
                ),
              )}
            </div>
            {fullAi(me) ? (
              <Button variant="secondary" size="sm" icon={LuMessageCircleQuestion} className="mt-4" onClick={() => void askTutor()}>{tr("Mit dem Tutor vertiefen")}</Button>
            ) : null}
          </Card>
          <Card className="bg-sage-soft dark:bg-night-line/50">
            <h2 className="mb-2 font-semibold">{tr("Deutsch ↔ Norwegisch")}</h2>
            <p className="leading-relaxed">
              <RichText text={t.contrast} />
            </p>
          </Card>
          <Card>
            <h2 className="mb-3 font-semibold">{tr("Beispiele")}</h2>
            <ul className="divide-y divide-line dark:divide-night-line">
              {t.examples.map((e) => (
                <li key={e.no} className="flex items-start gap-3 py-3">
                  <SpeakButton text={e.no} />
                  <div>
                    <No className="font-medium">{e.no}</No>
                    <p className="text-sm text-forest-soft dark:text-night-muted">{e.de}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <h2 className="mb-3 flex items-center gap-2 font-semibold">
              <LuTriangleAlert className="h-5 w-5 text-sand-strong" aria-hidden />{tr(" Typische Fehler")}</h2>
            <ul className="space-y-3 text-sm">
              {t.commonErrors.map((e) => (
                <li key={e.wrong}>
                  <p>
                    <No className="text-danger line-through">{e.wrong}</No> → <No className="font-medium text-success">{e.right}</No>
                  </p>
                  <p className="text-forest-soft dark:text-night-muted">
                    <RichText text={e.note} />
                  </p>
                </li>
              ))}
            </ul>
          </Card>
          {t.lessons?.length ? (
            <Card>
              <h2 className="mb-2 font-semibold">{tr("In diesen Lektionen")}</h2>
              <ul className="space-y-1.5 text-sm">
                {t.lessons.map((l) => (
                  <li key={l.id}>
                    <Link to={`/lektion/${l.id}`} className="inline-flex items-center gap-2 text-fjord-strong hover:underline dark:text-sage">
                      <Badge tone="outline">{l.level}</Badge>
                      <span lang={course().tag}>{l.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
          {related.length ? (
            <Card>
              <h2 className="mb-2 font-semibold">{tr("Verwandte Themen")}</h2>
              <ul className="space-y-1.5 text-sm">
                {related.map((r) => (
                  <li key={r.id}>
                    <Link to={`/grammatik/${r.id}`} className="inline-flex items-center gap-2 text-fjord-strong hover:underline dark:text-sage">
                      <Badge tone="outline">{r.level}</Badge>
                      {tr(r.title)}
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
          <Card>
            <h2 className="mb-2 font-semibold">{tr("Dein Stand")}</h2>
            <Badge tone={MASTERY_TONE[t.mastery] ?? 'outline'}>{tr(t.mastery)}</Badge>
            <p className="mt-2 text-xs text-forest-soft dark:text-night-muted">{tr("Basiert auf deinen Antworten zu diesem Thema. „unbekannt“ = noch nicht geübt.")}</p>
          </Card>
        </div>
      </div>
    </>
  );
}
