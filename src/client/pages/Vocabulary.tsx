/** Vocabulary & personal dictionary (V-02, V-03): search, topics, notes, own words, CSV export. */
import { endOfDay } from '../../domain/day.ts';
import { course } from '../../course/current.ts';
import { RichText } from '../components/RichText.tsx';
import { useEffect, useState, type FormEvent } from 'react';
import { LuBriefcase, LuDownload, LuEllipsis, LuLanguages, LuLayers, LuPlus, LuSearch, LuSlidersHorizontal, LuTrash2, LuUpload } from 'react-icons/lu';
import { FORMS_PRACTICE } from '../../domain/forms.ts';
import { fullAi, useApp } from '../app-context.ts';
import { del, downloadFile, errorMessage, post, put } from '../lib/api.ts';
import { useApi, useDocumentTitle } from '../lib/hooks.ts';
import { cx, GENDER_LABELS, POS_LABELS } from '../lib/format.ts';
import { Alert, Badge, Button, Card, EmptyState, ErrorBlock, Field, Input, No, PageHeader, Select, SpeakButton, Spinner } from '../components/ui.tsx';
import { useStarter } from '../components/StartSession.tsx';
import { locale, t as tr } from '../i18n/index.ts';

interface Item {
  id: string;
  lemma: string;
  display: string;
  pos: string;
  gender: string | null;
  meaningDe: string;
  forms: string[];
  examples: { no: string; de: string }[];
  synonyms?: string[];
  antonyms?: string[];
  topic: string;
  level: string;
  note: string | null;
  source: string;
  inDictionary: boolean;
  userNote: string;
  cards: { direction: string; state: string; dueAt: string; reps: number }[];
}

type VocabSort = 'default' | 'no' | 'de' | 'due' | 'level';
const VOCAB_SORTS: [VocabSort, string][] = [
  ['default', 'Sortierung: Standard'],
  ['no', 'A–Z (Norwegisch)'],
  ['de', 'A–Z (Deutsch)'],
  ['due', 'Fällige Karten zuerst'],
  ['level', 'Nach Niveau'],
];
const LEVEL_ORDER = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];

/** next due time of the learned cards (new cards do not count) */
function nextDue(i: Item): number {
  const times = i.cards.filter((c) => c.state !== 'new').map((c) => new Date(c.dueAt).getTime());
  return times.length ? Math.min(...times) : Number.POSITIVE_INFINITY;
}

function sortItems(items: Item[], sort: VocabSort): Item[] {
  if (sort === 'default') return items;
  const out = [...items];
  const nb = (a: string, b: string): number => a.localeCompare(b, course().tag);
  if (sort === 'no') out.sort((a, b) => nb(a.lemma, b.lemma));
  else if (sort === 'de') out.sort((a, b) => a.meaningDe.localeCompare(b.meaningDe, 'de'));
  else if (sort === 'due') out.sort((a, b) => nextDue(a) - nextDue(b) || nb(a.lemma, b.lemma));
  else out.sort((a, b) => LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level) || nb(a.lemma, b.lemma));
  return out;
}

function NoteEditor({ item, onSaved }: { item: Item; onSaved: () => void }) {
  const [note, setNote] = useState(item.userNote);
  const [state, setState] = useState('');
  return (
    <form
      className="mt-2 flex gap-2"
      onSubmit={async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
          await put(`/api/vocabulary/${item.id}/note`, { note });
          setState(tr('gespeichert'));
          onSaved();
        } catch (err) {
          setState(errorMessage(err));
        }
      }}
    >
      <Input value={note} onChange={(e: { target: { value: string } }) => setNote(e.target.value)} placeholder={tr("Eigene Notiz …")} aria-label={tr(`Notiz zu ${item.lemma}`)} className="py-1.5 text-sm" maxLength={500} />
      <Button type="submit" size="sm" variant="secondary">{tr("Speichern")}</Button>
      {state ? <span className="self-center text-xs text-forest-soft dark:text-night-muted">{state}</span> : null}
    </form>
  );
}

function AddWord({ onAdded }: { onAdded: () => void }) {
  const [f, setF] = useState({ lemma: '', pos: 'subst', gender: 'm', meaningDe: '', forms: '', exNo: '', exDe: '' });
  const [msg, setMsg] = useState<{ tone: 'success' | 'warning' | 'danger'; text: string } | null>(null);
  const submit = async (force = false): Promise<void> => {
    try {
      const r = await post<{ status: string; candidates?: { lemma: string; meaningDe: string }[] }>('/api/vocabulary', {
        lemma: f.lemma,
        pos: f.pos,
        gender: f.pos === 'subst' ? f.gender : null,
        meaningDe: f.meaningDe,
        forms: f.forms.split(',').map((x) => x.trim()).filter(Boolean),
        example: f.exNo && f.exDe ? { no: f.exNo, de: f.exDe } : null,
        force,
      });
      if (r.status === 'possible_duplicate') {
        setMsg({ tone: 'warning', text: `Ähnlicher Eintrag vorhanden: ${r.candidates?.map((c) => `${c.lemma} (${c.meaningDe})`).join(', ')}. Erneut „Trotzdem anlegen“ klicken, wenn es eine andere Bedeutung ist.` });
        return;
      }
      setMsg({ tone: 'success', text: r.status === 'existing' ? 'Das Wort existiert bereits und wurde deinem Wörterbuch hinzugefügt.' : 'Wort angelegt – Karten in beiden Richtungen wurden erstellt.' });
      setF({ lemma: '', pos: 'subst', gender: 'm', meaningDe: '', forms: '', exNo: '', exDe: '' });
      onAdded();
    } catch (e) {
      setMsg({ tone: 'danger', text: errorMessage(e) });
    }
  };
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  return (
    <Card>
      <h2 className="mb-4 font-semibold">{tr("Eigenes Wort hinzufügen")}</h2>
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(e: FormEvent<HTMLFormElement>) => {
          e.preventDefault();
          void submit(false);
        }}
      >
        <Field label={tr("Norwegisch (Grundform)")} htmlFor="w-lemma">
          <Input id="w-lemma" lang={course().tag} value={f.lemma} onChange={set('lemma')} required maxLength={80} />
        </Field>
        <Field label={tr("Bedeutung (Deutsch)")} htmlFor="w-mean">
          <Input id="w-mean" value={f.meaningDe} onChange={set('meaningDe')} required maxLength={160} />
        </Field>
        <Field label={tr("Wortart")} htmlFor="w-pos">
          <Select id="w-pos" value={f.pos} onChange={set('pos')}>
            {Object.entries(POS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
        </Field>
        {f.pos === 'subst' ? (
          <Field label={tr("Genus")} htmlFor="w-gender">
            <Select id="w-gender" value={f.gender} onChange={set('gender')}>
              {Object.entries(GENDER_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </Select>
          </Field>
        ) : (
          <div />
        )}
        <Field label={tr("Formen (kommagetrennt, optional)")} htmlFor="w-forms" hint={tr("z. B. et hus, huset, hus, husene")}>
          <Input id="w-forms" lang={course().tag} value={f.forms} onChange={set('forms')} />
        </Field>
        <Field label={tr("Beispielsatz (optional)")} htmlFor="w-ex">
          <div className="flex gap-2">
            <Input id="w-ex" lang={course().tag} value={f.exNo} onChange={set('exNo')} placeholder={course().id === 'de' ? 'Deutsch' : 'Norwegisch'} />
            <Input value={f.exDe} onChange={set('exDe')} placeholder={tr("Übersetzung")} aria-label={tr("Beispielsatz Deutsch")} />
          </div>
        </Field>
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <Button type="submit" icon={LuPlus}>{tr("Hinzufügen")}</Button>
          {msg?.tone === 'warning' ? (
            <Button variant="secondary" onClick={() => void submit(true)}>{tr("Trotzdem anlegen")}</Button>
          ) : null}
        </div>
        {msg ? (
          <div className="sm:col-span-2">
            <Alert tone={msg.tone}>{msg.text}</Alert>
          </div>
        ) : null}
      </form>
    </Card>
  );
}

/** Remove an entry from „Mein Wörterbuch“ (my dictionary) – with confirmation. Own words are deleted completely. */
function RemoveEntry({ own, lemma, onConfirm }: { own: boolean; lemma: string; onConfirm: () => Promise<void> }) {
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!ask) {
    return (
      <Button variant="ghost" size="sm" icon={LuTrash2} onClick={() => setAsk(true)}>
        {own ? tr("Eigenes Wort löschen") : tr("Aus meinem Wörterbuch entfernen")}
      </Button>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg bg-danger-soft px-3 py-2 dark:bg-danger/15">
      <span>{own ? tr('„{0}“ endgültig löschen? Karten und Notiz gehen verloren.', { 0: lemma }) : tr('„{0}“ aus deinem Wörterbuch entfernen? Die Karten dazu werden gelöscht; du kannst das Wort später wieder übernehmen.', { 0: lemma })}</span>
      <Button variant="danger" size="sm" loading={busy} onClick={async () => { setBusy(true); try { await onConfirm(); } finally { setBusy(false); setAsk(false); } }}>{tr("Ja, entfernen")}</Button>
      <Button variant="ghost" size="sm" onClick={() => setAsk(false)} disabled={busy}>{tr("Abbrechen")}</Button>
    </div>
  );
}

export function VocabularyPage() {
  useDocumentTitle('Wortschatz');
  const [q, setQ] = useState('');
  const [debounced, setDebounced] = useState('');
  const [scope, setScope] = useState<'mine' | 'all'>('mine');
  const [topic, setTopic] = useState('');
  const [sort, setSort] = useState<VocabSort>('default');
  const [level, setLevel] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [showProfession, setShowProfession] = useState(false);
  const { me } = useApp();
  useEffect(() => {
    const t = setTimeout(() => setDebounced(q), 250);
    return () => clearTimeout(t);
  }, [q]);
  const params = new URLSearchParams({ scope, ...(debounced ? { q: debounced } : {}), ...(topic ? { topic } : {}) });
  const { data, error, loading, reload } = useApi<{ items: Item[]; topics: string[]; formsReady?: boolean }>(`/api/vocabulary?${params.toString()}`);
  const starter = useStarter();
  const items = data ? sortItems(data.items.filter((i) => !level || i.level === level), sort) : [];
  const levels = data ? LEVEL_ORDER.filter((lv) => data.items.some((i) => i.level === lv)) : [];
  // dictionary still empty: no review button and no filters, only the search and „Alle Wörter“
  const empty = scope === 'mine' && !debounced && !topic && data?.items.length === 0;
  const filters = Number(Boolean(topic)) + Number(Boolean(level)) + Number(sort !== 'default');
  const due = data?.items.reduce((a, i) => a + i.cards.filter((c) => c.state !== 'new' && c.dueAt <= endOfDay()).length, 0) ?? 0;

  return (
    <>
      <PageHeader
        eyebrow={tr("Wortschatz")}
        title={tr("Dein Wörterbuch")}
        subtitle={tr("Alle Wörter aus deinen Lektionen und deine eigenen – mit Karteikarten zum Wiederholen.")}
        actions={
          <>
            {empty ? null : <Button loading={starter.busy} onClick={() => void starter.start(10, { mode: 'reviews' })}>{tr("Wiederholen")}</Button>}
            <Button variant="secondary" icon={LuPlus} onClick={() => setShowAdd(!showAdd)} aria-expanded={showAdd}>{tr("Wort hinzufügen")}</Button>
            <Button variant="secondary" icon={LuEllipsis} onClick={() => setShowMore(!showMore)} aria-expanded={showMore} aria-controls="vocab-more" data-testid="vocab-more-button">{tr("Mehr")}</Button>
          </>
        }
      />
      {/* 0.29.0: rarely needed functions behind „Mehr“ – the search stands further up */}
      {showMore ? (
        <div id="vocab-more" className="-mt-4 mb-6 flex flex-wrap gap-2">
          {/* 0.18.0: form training from the stored forms – also without AI */}
          {/* 0.27.1: only after the learning path has taught the forms (lesson „Substantiv“, A1) */}
          <Button
            variant="secondary"
            size="sm"
            icon={LuLayers}
            loading={starter.busy}
            disabled={data?.formsReady === false}
            onClick={() => void starter.start(10, { mode: 'practice', practiceId: FORMS_PRACTICE })}
            title={data?.formsReady === false ? tr('Ab der Lektion „Substantiv“ (A1) – dort lernst du die Formen.') : tr("Substantive, Verben und Adjektive aus deinen Lektionen in allen Formen üben")}
          >
            {data?.formsReady === false ? tr('Formen üben (ab A1 „Substantiv“)') : tr("Formen üben")}
          </Button>
          {fullAi(me) ? (
            <Button variant="secondary" size="sm" icon={LuBriefcase} onClick={() => setShowProfession(!showProfession)} aria-expanded={showProfession}>{tr("Fachwortschatz")}</Button>
          ) : null}
          <Button variant="secondary" size="sm" icon={LuUpload} onClick={() => setShowImport(!showImport)} aria-expanded={showImport}>{tr("CSV-Import")}</Button>
          <Button variant="secondary" size="sm" icon={LuDownload} onClick={() => void downloadFile('/api/vocabulary/export.csv', `${course().storage.prefix}-wortschatz.csv`, 'text/csv;charset=utf-8')}>{tr("CSV-Export")}</Button>
        </div>
      ) : null}
      {starter.error ? <Alert tone="danger" className="mb-4">{starter.error}</Alert> : null}
      {starter.conflictUi ? <div className="mb-4">{starter.conflictUi}</div> : null}
      {showAdd ? (
        <div className="mb-6">
          <AddWord onAdded={reload} />
        </div>
      ) : null}
      {showImport ? (
        <div className="mb-6">
          <ImportCsv onImported={reload} />
        </div>
      ) : null}
      {showProfession && fullAi(me) ? (
        <div className="mb-6">
          <ProfessionVocab initial={me.profile?.profession ?? ''} onSaved={(t) => {
            setTopic(t);
            reload();
          }} />
        </div>
      ) : null}
      <Card className="mb-6">
        <div className="flex flex-wrap items-end gap-3">
          <div className="relative min-w-56 flex-1">
            <LuSearch className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-forest-soft" aria-hidden />
            <Input value={q} onChange={(e: { target: { value: string } }) => setQ(e.target.value)} placeholder={tr("Suchen (Norwegisch oder Deutsch) …")} className="pl-9" aria-label={tr("Wortschatz durchsuchen")} />
          </div>
          <div className="flex rounded-xl border border-line p-1 dark:border-night-line" role="radiogroup" aria-label={tr("Umfang")}>
            {(['mine', 'all'] as const).map((s) => (
              <button key={s} type="button" role="radio" aria-checked={scope === s} onClick={() => setScope(s)} className={cx('rounded-lg px-3 py-1.5 text-sm', scope === s ? 'bg-sage font-medium dark:bg-fjord/30' : '')}>
                {s === 'mine' ? tr("Mein Wörterbuch") : tr("Alle Wörter")}
              </button>
            ))}
          </div>
          {empty ? null : (
            <Button variant="ghost" size="sm" icon={LuSlidersHorizontal} className="sm:hidden" onClick={() => setShowFilter(!showFilter)} aria-expanded={showFilter} aria-controls="vocab-filter">
              {filters ? tr('Filter ({0})', { 0: filters }) : tr('Filter')}
            </Button>
          )}
          <div id="vocab-filter" className={cx('flex-wrap gap-3 sm:flex', showFilter ? 'flex' : 'hidden', empty && 'sm:hidden')}>
            <Select value={topic} onChange={(e: { target: { value: string } }) => setTopic(e.target.value)} aria-label={tr("Thema")} className="w-auto">
              <option value="">{tr("Alle Themen")}</option>
              {data?.topics.map((t) => (
                <option key={t} value={t}>
                  {tr(t)}
                </option>
              ))}
            </Select>
            <Select value={level} onChange={(e: { target: { value: string } }) => setLevel(e.target.value)} aria-label={tr("Niveau")} className="w-auto">
              <option value="">{tr("Alle Niveaus")}</option>
              {levels.map((lv) => <option key={lv} value={lv}>{lv}</option>)}
            </Select>
            <Select value={sort} onChange={(e: { target: { value: string } }) => setSort(e.target.value as VocabSort)} aria-label={tr("Sortierung")} className="w-auto">
              {VOCAB_SORTS.map(([v, label]) => <option key={v} value={v}>{tr(label)}</option>)}
            </Select>
          </div>
        </div>
        {data && !empty ? (
          <p className="mt-3 text-xs text-forest-soft dark:text-night-muted">
            {items.length}{tr(" Einträge")}{scope === 'mine' && due ? (due === 1 ? tr(' · 1 Karte fällig') : tr(` · ${due} Karten fällig`)) : ''}
          </p>
        ) : null}
      </Card>
      {loading && !data ? <Spinner /> : null}
      <ErrorBlock error={error} onRetry={reload} />
      {data && items.length === 0 ? (
        <EmptyState icon={LuLanguages} title={scope === 'mine' && !debounced ? tr("Dein Wörterbuch ist noch leer") : tr("Nichts gefunden")}>
          {scope === 'mine' && !debounced ? tr("Schließe deine erste Lektion ab – die Wörter landen dann automatisch hier. Unter „Alle Wörter“ siehst du schon jetzt den gesamten Startwortschatz.") : tr("Versuche einen anderen Suchbegriff.")}
        </EmptyState>
      ) : null}
      {data && items.length > 0 ? (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-paper dark:divide-night-line dark:border-night-line dark:bg-night-card">
          {items.map((i) => (
            <li key={i.id}>
              <button type="button" onClick={() => setOpen(open === i.id ? null : i.id)} aria-expanded={open === i.id} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-sage-soft/50 dark:hover:bg-night-line/50">
                <No className="min-w-0 flex-1 truncate font-medium">{i.display}</No>
                <span className="hidden flex-1 truncate text-sm text-forest-soft sm:block dark:text-night-muted">{i.meaningDe}</span>
                <Badge tone="outline">{POS_LABELS[i.pos] ?? i.pos}</Badge>
                {i.inDictionary ? <Badge tone="green">{tr("im Wörterbuch")}</Badge> : null}
              </button>
              {open === i.id ? (
                <div className="space-y-2 bg-snow/60 px-4 pt-1 pb-4 text-sm dark:bg-night/40">
                  <div className="flex items-center gap-2">
                    <SpeakButton text={i.display} />
                    <span className="sm:hidden">{i.meaningDe}</span>
                    <span className="text-forest-soft dark:text-night-muted">
                      {tr(i.topic)} · {i.level}
                      {i.gender ? ` · ${GENDER_LABELS[i.gender]}` : ''}
                      {i.source !== 'seed' ? ` · ${i.source === 'tutor' ? tr("vom Tutor") : tr("eigenes Wort")}` : ''}
                    </span>
                  </div>
                  {i.forms.length ? (
                    <p>{tr("Formen: ")}<No>{i.forms.join(' · ')}</No>
                    </p>
                  ) : null}
                  {i.examples.map((e) => (
                    <p key={e.no}>
                      <No className="font-medium">{e.no}</No> – {e.de}
                    </p>
                  ))}
                  {i.synonyms?.length ? (
                    <p>{tr('Ähnlich: ')}<No>{i.synonyms.join(', ')}</No>
                    </p>
                  ) : null}
                  {i.antonyms?.length ? (
                    <p>{tr('Gegenteil: ')}<No>{i.antonyms.join(', ')}</No>
                    </p>
                  ) : null}
                  {i.note ? (
                    <p className="text-sand-strong dark:text-sand">
                      <RichText text={i.note} />
                    </p>
                  ) : null}
                  {i.cards.length ? (
                    <p className="text-xs text-forest-soft dark:text-night-muted">{tr("Karten: ")}{i.cards.map((c) => `${c.direction === 'no_de' ? 'NO→DE' : 'DE→NO'} ${c.state === 'new' ? tr('neu') : tr('fällig {0}', { 0: new Date(c.dueAt).toLocaleDateString(locale()) })}`).join(' · ')}
                    </p>
                  ) : null}
                  {i.inDictionary ? (
                    <>
                      <NoteEditor item={i} onSaved={reload} />
                      <RemoveEntry own={i.source !== 'seed'} lemma={i.display} onConfirm={async () => {
                        await del(`/api/vocabulary/${i.id}`);
                        reload();
                      }} />
                    </>
                  ) : (
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={LuPlus}
                      onClick={async () => {
                        await post(`/api/vocabulary/${i.id}/add`);
                        reload();
                      }}
                    >{tr("Ins Wörterbuch übernehmen")}</Button>
                  )}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

/** CSV import (V-03): own word lists, e.g. from Excel. Identical words are only linked, not created twice. */
function ImportCsv({ onImported }: { onImported: () => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [result, setResult] = useState<{ created: number; existing: number; errors: { line: number; reason: string }[] } | null>(null);
  const onFile = async (file: File | undefined): Promise<void> => {
    if (!file) return;
    setErr('');
    setResult(null);
    if (file.size > 200_000) {
      setErr(tr('Die Datei ist zu groß (höchstens 200 KB, etwa 500 Wörter).'));
      return;
    }
    setBusy(true);
    try {
      const r = await post<{ created: number; existing: number; errors: { line: number; reason: string }[] }>('/api/vocabulary/import', { csv: await file.text() });
      setResult(r);
      onImported();
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card>
      <h2 className="mb-2 font-semibold">{tr('Wörter aus einer CSV-Datei übernehmen')}</h2>
      <p className="mb-3 text-sm text-forest-soft dark:text-night-muted">
        {tr('Erste Spalte Norwegisch, zweite Spalte Deutsch – getrennt durch Semikolon, Komma oder Tabulator (in Excel: „Speichern unter → CSV“). Eine Kopfzeile wie „Norwegisch;Deutsch“ ist erlaubt, ebenso eine Datei aus dem CSV-Export. „en bil“ wird als Substantiv erkannt, „å lese“ als Verb. Höchstens 500 Wörter.')}
      </p>
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line-strong px-4 py-2 text-sm font-medium hover:bg-sage-soft dark:border-night-line-strong dark:hover:bg-night-line">
        <LuUpload className="h-4 w-4" aria-hidden />
        {busy ? tr('Wird übernommen …') : tr('CSV-Datei wählen')}
        <input type="file" accept=".csv,.txt,text/csv,text/plain" className="sr-only" disabled={busy} onChange={(e: { target: HTMLInputElement }) => void onFile(e.target.files?.[0])} />
      </label>
      {err ? <Alert tone="danger" className="mt-3">{err}</Alert> : null}
      {result ? (
        <Alert tone={result.created + result.existing > 0 ? 'success' : 'warning'} className="mt-3">
          {tr('{0} neue Wörter angelegt, {1} schon vorhandene übernommen.', { 0: result.created, 1: result.existing })}
          {result.errors.length ? (
            <ul className="mt-2 list-disc pl-5 text-sm">
              {result.errors.slice(0, 5).map((e) => (
                <li key={e.line}>{tr('Zeile {0}: {1}', { 0: e.line, 1: tr(e.reason) })}</li>
              ))}
            </ul>
          ) : null}
        </Alert>
      ) : null}
    </Card>
  );
}

interface Term {
  lemma: string;
  pos: string;
  gender: string | null;
  meaning_de: string;
  example_no: string | null;
  example_de: string | null;
  known: boolean;
}

/** Specialist vocabulary for one's own job (NO-03): the AI suggests terms, you choose, only then is it saved. */
function ProfessionVocab({ initial, onSaved }: { initial: string; onSaved: (topic: string) => void }) {
  const [profession, setProfession] = useState(initial);
  const [terms, setTerms] = useState<Term[] | null>(null);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState<'' | 'load' | 'save'>('');
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [uncertainty, setUncertainty] = useState<string | null>(null);
  const load = async (e?: FormEvent<HTMLFormElement>): Promise<void> => {
    e?.preventDefault();
    setBusy('load');
    setErr('');
    setMsg('');
    try {
      const r = await post<{ profession: string; terms: Term[]; uncertainty: string | null }>('/api/vocabulary/profession', { profession: profession.trim() || undefined });
      setProfession(r.profession);
      setTerms(r.terms);
      setUncertainty(r.uncertainty);
      setPicked(new Set(r.terms.flatMap((t, i) => (t.known ? [] : [i]))));
    } catch (x) {
      setErr(errorMessage(x));
    } finally {
      setBusy('');
    }
  };
  const save = async (): Promise<void> => {
    if (!terms) return;
    setBusy('save');
    setErr('');
    try {
      const chosen = terms.filter((_, i) => picked.has(i)).map(({ known: _k, ...t }) => t);
      const r = await post<{ created: number; existing: number; topic: string }>('/api/vocabulary/profession/save', { profession, terms: chosen });
      setMsg(tr('{0} neue Wörter angelegt, {1} schon vorhandene übernommen.', { 0: r.created, 1: r.existing }));
      setTerms(null);
      onSaved(r.topic);
    } catch (x) {
      setErr(errorMessage(x));
    } finally {
      setBusy('');
    }
  };
  return (
    <Card>
      <h2 className="mb-2 font-semibold">{tr('Fachwortschatz für deinen Beruf')}</h2>
      <p className="mb-3 text-sm text-forest-soft dark:text-night-muted">{tr('Die KI schlägt typische Begriffe aus deinem Arbeitsalltag in Norwegen vor. Du wählst aus, was du lernen willst – die Wörter landen unter einem eigenen Thema im Wörterbuch und bekommen Karteikarten.')}</p>
      <form className="flex flex-wrap items-end gap-2" onSubmit={(e: FormEvent<HTMLFormElement>) => void load(e)}>
        <Field label={tr('Beruf')} htmlFor="prof-input">
          <Input id="prof-input" value={profession} maxLength={80} placeholder={tr('z. B. Elektriker, Pflegekraft, Lehrerin')} onChange={(e: { target: { value: string } }) => setProfession(e.target.value)} />
        </Field>
        <Button type="submit" loading={busy === 'load'} disabled={profession.trim().length < 2 || busy !== ''}>{tr('Vorschläge holen')}</Button>
      </form>
      {busy === 'load' ? <Spinner label={tr('Die KI stellt Begriffe zusammen …')} /> : null}
      {err ? <Alert tone="danger" className="mt-3">{err}</Alert> : null}
      {msg ? <Alert tone="success" className="mt-3">{msg}</Alert> : null}
      {terms ? (
        <div className="mt-4 space-y-2">
          <ul className="divide-y divide-line rounded-xl border border-line dark:divide-night-line dark:border-night-line">
            {terms.map((t, i) => (
              <li key={`${t.lemma}-${i}`} className="flex gap-3 p-3 text-sm">
                <input
                  type="checkbox"
                  id={`term-${i}`}
                  className="mt-1"
                  checked={picked.has(i)}
                  onChange={() => {
                    const n = new Set(picked);
                    if (n.has(i)) n.delete(i);
                    else n.add(i);
                    setPicked(n);
                  }}
                />
                <label htmlFor={`term-${i}`} className="flex-1">
                  <No className="font-semibold">{t.lemma}</No>
                  <span className="text-forest-soft dark:text-night-muted"> · {POS_LABELS[t.pos] ?? t.pos}{t.gender ? ` · ${GENDER_LABELS[t.gender]}` : ''}</span> – {t.meaning_de}
                  {t.known ? <Badge tone="outline" className="ml-2">{tr('schon im Wortschatz')}</Badge> : null}
                  {t.example_no ? (
                    <span className="mt-0.5 block text-forest-soft dark:text-night-muted">
                      <No>{t.example_no}</No>{t.example_de ? ` – ${t.example_de}` : ''}
                    </span>
                  ) : null}
                </label>
              </li>
            ))}
          </ul>
          {uncertainty ? <p className="text-xs text-sand-strong dark:text-sand">{tr('Unsicherheit: ')}{uncertainty}</p> : null}
          <p className="text-xs text-forest-soft dark:text-night-muted">{tr('KI-generiert · kann Fehler enthalten')}</p>
          <Button onClick={() => void save()} loading={busy === 'save'} disabled={picked.size === 0 || busy !== ''}>{tr('{0} Begriffe übernehmen', { 0: picked.size })}</Button>
        </div>
      ) : null}
    </Card>
  );
}
