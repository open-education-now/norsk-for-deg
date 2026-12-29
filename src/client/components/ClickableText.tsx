/**
 * Clickable words (L-01): clicking a word shows base form, meaning and forms from the
 * dictionary, optionally an AI explanation in context, and adds the word to the vocabulary.
 */
import { course } from '../../course/current.ts';
import { Fragment, useEffect, useState } from 'react';
import { LuBookPlus, LuCheck, LuSparkles, LuX } from 'react-icons/lu';
import { useApp } from '../app-context.ts';
import { errorMessage, get, post } from '../lib/api.ts';
import { cx } from '../lib/format.ts';
import { sentenceAt, tokenize } from '../../domain/lookup.ts';
import { Alert, Badge, Button, No, SpeakButton } from './ui.tsx';
import { t as tr } from '../i18n/index.ts';

interface Match {
  id: string;
  lemma: string;
  display: string;
  pos: string;
  meaningDe: string;
  forms: string[];
  inDictionary: boolean;
}
interface Explain {
  lemma: string;
  pos: string;
  gender: 'm' | 'f' | 'n' | 'pl' | null;
  meaning_de: string;
  meaning_in_context: string;
  forms: string[];
  uncertainty: string | null;
  label: string;
}

function WordPanel({ word, sentence, onClose }: { word: string; sentence: string; onClose: () => void }) {
  const { me } = useApp();
  const [state, setState] = useState<{ loading: boolean; matches: Match[] | null; error: string }>({ loading: true, matches: null, error: '' });
  const [explain, setExplain] = useState<Explain | null>(null);
  const [busy, setBusy] = useState('');
  const [added, setAdded] = useState<Record<string, boolean>>({});
  useEffect(() => {
    let alive = true;
    setExplain(null);
    setState({ loading: true, matches: null, error: '' });
    get<{ matches: Match[] }>(`/api/reading/lookup?w=${encodeURIComponent(word)}`)
      .then((r) => {
        if (alive) setState({ loading: false, matches: r.matches, error: '' });
      })
      .catch((e: unknown) => {
        if (alive) setState({ loading: false, matches: [], error: errorMessage(e) });
      });
    return () => {
      alive = false;
    };
  }, [word]);
  const aiReady = me.ai.configured;

  const addSeed = async (id: string): Promise<void> => {
    setBusy(id);
    try {
      await post(`/api/vocabulary/${id}/add`, {});
      setAdded((a) => ({ ...a, [id]: true }));
    } catch (e) {
      setState((s) => ({ ...s, error: errorMessage(e) }));
    } finally {
      setBusy('');
    }
  };
  const ask = async (): Promise<void> => {
    setBusy('ai');
    try {
      setExplain(await post<Explain>('/api/reading/explain', { word, sentence }, { timeoutMs: 60_000 }));
    } catch (e) {
      setState((s) => ({ ...s, error: errorMessage(e) }));
    } finally {
      setBusy('');
    }
  };
  const saveExplained = async (): Promise<void> => {
    if (!explain) return;
    setBusy('save');
    try {
      await post('/api/vocabulary', {
        lemma: explain.lemma,
        pos: explain.pos,
        gender: explain.gender,
        meaningDe: explain.meaning_de.slice(0, 160),
        forms: explain.forms.slice(0, 6),
        example: sentence ? { no: sentence.slice(0, 200), de: explain.meaning_in_context.slice(0, 200) } : null,
        source: 'user',
      });
      setAdded((a) => ({ ...a, ai: true }));
    } catch (e) {
      setState((s) => ({ ...s, error: errorMessage(e) }));
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="mt-4 rounded-xl border border-line bg-snow p-4 dark:border-night-line dark:bg-night" role="region" aria-label={tr(`Wort: ${word}`)} aria-live="polite">
      <div className="mb-2 flex items-center gap-2">
        <SpeakButton text={word} />
        <No className="text-lg font-semibold">{word}</No>
        <button type="button" onClick={onClose} className="ml-auto inline-grid h-8 w-8 place-items-center rounded-full hover:bg-sage-soft dark:hover:bg-night-line" aria-label={tr("Wortinfo schließen")}>
          <LuX className="h-4 w-4" aria-hidden />
        </button>
      </div>
      {state.loading ? <p className="text-sm text-forest-soft dark:text-night-muted">{tr("Suche im Wörterbuch …")}</p> : null}
      {state.matches?.map((m) => (
        <div key={m.id} className="mb-2 rounded-lg bg-white p-3 dark:bg-night-line">
          <p>
            <No className="font-medium">{m.display}</No> <span className="text-xs text-forest-soft dark:text-night-muted">({m.pos})</span> – {m.meaningDe}
          </p>
          {m.forms.length ? <No className="block text-xs text-forest-soft dark:text-night-muted">{m.forms.join(' · ')}</No> : null}
          <div className="mt-2">
            {m.inDictionary || added[m.id] ? (
              <Badge tone="success">
                <LuCheck className="mr-1 inline h-3 w-3" aria-hidden />{tr("im Wortschatz")}</Badge>
            ) : (
              <Button size="sm" variant="secondary" icon={LuBookPlus} loading={busy === m.id} onClick={() => void addSeed(m.id)}>{tr("In Wortschatz übernehmen")}</Button>
            )}
          </div>
        </div>
      ))}
      {state.matches && state.matches.length === 0 && !explain ? (
        <p className="mb-2 text-sm text-forest-soft dark:text-night-muted">{tr("Nicht im Wörterbuch der App gefunden.")}</p>
      ) : null}
      {!explain && aiReady ? (
        <Button size="sm" variant="ghost" className="-ml-2" icon={LuSparkles} loading={busy === 'ai'} onClick={() => void ask()}>
          {state.matches?.length ? tr("Bedeutung in diesem Satz (KI)") : tr("Mit KI erklären")}
        </Button>
      ) : null}
      {explain ? (
        <div className="rounded-lg bg-white p-3 text-sm dark:bg-night-line">
          <p>
            <No className="font-medium">{explain.lemma}</No> <span className="text-xs text-forest-soft dark:text-night-muted">({explain.pos})</span> – {explain.meaning_de}
          </p>
          <p className="mt-1">{tr("Hier: ")}{explain.meaning_in_context}</p>
          {explain.forms.length ? <No className="block text-xs text-forest-soft dark:text-night-muted">{explain.forms.join(' · ')}</No> : null}
          {explain.uncertainty ? <p className="mt-1 text-xs text-forest-soft dark:text-night-muted">{tr("Unsicher: ")}{explain.uncertainty}</p> : null}
          <p className="mt-1 text-xs text-forest-soft dark:text-night-muted">{tr(explain.label)}</p>
          <div className="mt-2">
            {added.ai ? (
              <Badge tone="success">{tr("gespeichert")}</Badge>
            ) : (
              <Button size="sm" variant="secondary" icon={LuBookPlus} loading={busy === 'save'} onClick={() => void saveExplained()}>{tr("Als eigenes Wort speichern")}</Button>
            )}
          </div>
        </div>
      ) : null}
      {state.error ? (
        <Alert tone="danger" className="mt-2">
          {state.error}
        </Alert>
      ) : null}
    </div>
  );
}

/** Text with clickable words. */
export function ClickableText({ text, className }: { text: string; className?: string }) {
  const [sel, setSel] = useState<{ word: string; offset: number } | null>(null);
  let offset = 0;
  const tokens = tokenize(text).map((t) => {
    const o = offset;
    offset += t.text.length;
    return { ...t, offset: o };
  });
  // 0.30.1: punctuation stays with its word – a comma no longer slips to the start of the next line
  const pieces = tokens.flatMap((t) => (t.word ? [t] : (t.text.match(/\s+|\S+/g) ?? []).map((text) => ({ ...t, text }))));
  const groups: (typeof pieces)[] = [];
  for (const p of pieces) {
    const last = groups.at(-1);
    if (last && !/^\s/.test(p.text) && !/^\s/.test(last[0]!.text)) last.push(p);
    else groups.push([p]);
  }
  return (
    <div>
      <p lang={course().tag} className={cx('leading-loose', className)}>
        {groups.map((g, gi) => {
          const inner = g.map((t, i) =>
          t.word ? (
            <button
              key={i}
              type="button"
              onClick={() => setSel({ word: t.text, offset: t.offset })}
              className={cx('word-tap rounded-sm hover:bg-sage-soft focus-visible:bg-sage-soft dark:hover:bg-night-line', sel?.offset === t.offset ? 'bg-sage text-forest dark:bg-fjord/50 dark:text-night-text' : '')}
              aria-label={tr('Wort „{0}“ nachschlagen', { 0: t.text })}
            >
              {t.text}
            </button>
          ) : (
            <span key={i} className="whitespace-pre-wrap">
              {t.text}
            </span>
          ),
          );
          return g.length > 1 ? <span key={gi} className="whitespace-nowrap">{inner}</span> : <Fragment key={gi}>{inner}</Fragment>;
        })}
      </p>
      {sel ? <WordPanel word={sel.word} sentence={sentenceAt(text, sel.offset)} onClose={() => setSel(null)} /> : null}
    </div>
  );
}
