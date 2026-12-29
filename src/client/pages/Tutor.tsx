/** AI tutor (KI-01, KI-02): chat with corrections, vocabulary suggestions (with confirmation) and exercise suggestion. */
import { course } from '../../course/current.ts';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { LuBookmarkPlus, LuCheck, LuClipboardCheck, LuKeyboard, LuMessageSquarePlus, LuMic, LuMicOff, LuPlay, LuRoute, LuSend, LuSparkles, LuTrash2 } from 'react-icons/lu';
import { useApp } from '../app-context.ts';
import { RichText } from '../components/RichText.tsx';
import { plainText } from '../../domain/rich-text.ts';
import { del, errorMessage, post, postStream, put } from '../lib/api.ts';
import { clearHandoff, peekHandoff } from '../lib/handoff.ts';
import { dictationDevice, micLanguage, type MicLanguage, recognize, setMicLanguage, sttAvailability, sttConsent } from '../lib/stt.ts';
import { getRate, isPhoneApp, releaseAudio, speak, stopSpeaking } from '../lib/tts.ts';
import { setVoiceMode, voiceMode } from '../lib/voice-mode.ts';
import { DictationHint, SttConsent, SttUnavailable, useDictation, useVoice } from '../components/Speech.tsx';
import { useApi, useDocumentTitle, useWideScreen } from '../lib/hooks.ts';
import { Link, navigate } from '../lib/router.tsx';
import { cx, ERROR_LABELS } from '../lib/format.ts';
import { Alert, Badge, Button, Card, EmptyState, ErrorBlock, insertAtCursor, No, PageHeader, Paragraphs, SpecialChars, Spinner, Textarea } from '../components/ui.tsx';
import { useStarter } from '../components/StartSession.tsx';
import { getLang, LANG_LABELS, t as tr, translated } from '../i18n/index.ts';

export interface Correction {
  original: string;
  corrected: string;
  explanation: string;
  category: string;
  kind: 'error' | 'variant' | 'style';
}
interface Structured {
  corrections?: Correction[];
  vocabulary_suggestions?: { lemma: string; pos: string; gender: 'm' | 'f' | 'n' | null; meaning_de: string; example_no?: string | null }[];
  exercise_suggestion?: { category: string; description: string; lesson_id?: string | null; lesson?: { id: string; title: string; level: string }; locked?: boolean; startLesson?: boolean } | null;
  uncertainty?: string | null;
  summary?: string;
  kind?: string;
  loggedErrors?: number;
  /** Conversation exercise: only this role text is read aloud */
  speak?: string;
}
interface ScenarioInfo {
  kind: 'roleplay' | 'free' | 'exam';
  title: string;
  level: string;
  prompt: string;
}
const SCENARIO_KIND: Record<ScenarioInfo['kind'], string> = translated({ roleplay: 'Rollenspiel', free: 'Freies Gespräch', exam: 'Prüfungssimulation' });
interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system_note';
  content: string;
  structured: Structured | null;
  created_at: string;
}

const KIND_LABEL: Record<string, { label: string; tone: 'danger' | 'green' | 'sand' }> = {
  error: { label: 'Fehler', tone: 'danger' },
  variant: { label: 'gültige Variante', tone: 'green' },
  style: { label: 'Stilvorschlag', tone: 'sand' },
};

export function Corrections({ items }: { items: Correction[] }) {
  if (!items.length) return null;
  return (
    <ul className="mt-3 space-y-2">
      {items.map((c, i) => (
        <li key={i} className="rounded-xl border border-line bg-white/70 p-3 text-sm dark:border-night-line dark:bg-night">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <Badge tone={KIND_LABEL[c.kind]?.tone ?? 'sand'}>{tr(KIND_LABEL[c.kind]?.label ?? c.kind)}</Badge>
            <span className="text-xs text-forest-soft dark:text-night-muted">{ERROR_LABELS[c.category] ?? c.category}</span>
          </div>
          <p>
            <No className="text-danger line-through">{c.original}</No> → <No className="font-medium text-success">{c.corrected}</No>
          </p>
          <p className="mt-1 text-forest-soft dark:text-night-muted">
            <RichText text={c.explanation} />
          </p>
        </li>
      ))}
    </ul>
  );
}

function VocabSuggestions({ items }: { items: NonNullable<Structured['vocabulary_suggestions']> }) {
  const [saved, setSaved] = useState<Record<number, string>>({});
  if (!items.length) return null;
  const save = async (i: number): Promise<void> => {
    const v = items[i]!;
    try {
      const r = await post<{ status: string }>('/api/vocabulary', {
        lemma: v.lemma,
        pos: v.pos,
        gender: v.gender,
        meaningDe: v.meaning_de,
        example: v.example_no ? { no: v.example_no, de: v.meaning_de } : null,
        source: 'tutor',
      });
      setSaved({ ...saved, [i]: r.status === 'possible_duplicate' ? tr("ähnliches Wort existiert – im Wortschatz prüfen") : tr('gespeichert') });
    } catch (e) {
      setSaved({ ...saved, [i]: errorMessage(e) });
    }
  };
  return (
    <div className="mt-3">
      <p className="mb-1 text-xs font-medium text-forest-soft dark:text-night-muted">{tr("Vokabelvorschläge – nur nach deiner Bestätigung gespeichert:")}</p>
      <ul className="flex flex-wrap gap-2">
        {items.map((v, i) => (
          <li key={i} className="inline-flex items-center gap-2 rounded-full border border-line bg-white/70 py-1 pr-1 pl-3 text-sm dark:border-night-line dark:bg-night">
            <No className="font-medium">{v.lemma}</No> <span className="text-forest-soft dark:text-night-muted">{v.meaning_de}</span>
            {saved[i] ? (
              <span className="flex items-center gap-1 px-2 text-xs text-success">
                <LuCheck className="h-3 w-3" aria-hidden /> {saved[i]}
              </span>
            ) : (
              <button type="button" onClick={() => void save(i)} className="rounded-full p-1.5 hover:bg-sage-soft dark:hover:bg-night-line" aria-label={tr(`${v.lemma} ins Wörterbuch übernehmen`)}>
                <LuBookmarkPlus className="h-4 w-4" aria-hidden />
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Microphone in the tutor: the recognised text is inserted or, in voice mode, sent directly.
 * iPhone (0.16.6): the button jumps into the input field and explains the keyboard dictation (Safari bug).
 */
function TutorMic({ onText, disabled, exercise = false, focusInput }: { onText: (t: string) => void; disabled: boolean; exercise?: boolean; focusInput: () => void }) {
  const [listening, setListening] = useState(false);
  const [panel, setPanel] = useState<'' | 'consent' | 'unavailable' | 'dictation'>('');
  const [dictation, setDictation] = useDictation();
  const [error, setError] = useState('');
  // In conversation exercises you answer in Norwegian – Norwegian is preset there
  const [lang, setLang] = useState<MicLanguage>(() => (exercise ? 'no' : micLanguage()));
  const stopRef = useRef<((discard?: boolean) => void) | null>(null);
  useEffect(() => {
    return () => stopRef.current?.(true);
  }, []);
  const choose = (v: MicLanguage): void => {
    setLang(v);
    if (!exercise) setMicLanguage(v);
  };
  const click = (): void => {
    if (dictation) {
      focusInput();
      setPanel(panel === 'dictation' ? '' : 'dictation');
      return;
    }
    if (listening) {
      stopRef.current?.();
      return;
    }
    if (sttAvailability() !== 'ok') return setPanel('unavailable');
    if (!sttConsent()) return setPanel('consent');
    setPanel('');
    setError('');
    releaseAudio();
    setListening(true);
    stopRef.current = recognize(
      {
        onFinal: onText,
        onError: setError,
        onEnd: () => {
          setListening(false);
          stopRef.current = null;
        },
      },
      lang,
    );
  };
  return (
    <>
      <Button size="sm" variant={listening ? 'danger' : 'secondary'} icon={listening ? LuMicOff : LuMic} onClick={click} disabled={disabled} aria-pressed={listening}>
        {listening ? tr("Zuhören …") : tr('Sprechen')}
      </Button>
      <div role="group" aria-label={tr("Ich spreche")} className="flex items-center gap-1 text-sm">
        <span className="text-forest-soft dark:text-night-muted">{tr("Ich spreche:")}</span>
        {(
          [
            ['de', LANG_LABELS[getLang()]],
            ['no', tr('Norwegisch')],
          ] as const
        ).map(([v, label]) => (
          <button
            key={v}
            type="button"
            onClick={() => choose(v)}
            disabled={listening}
            aria-pressed={lang === v}
            className={`rounded-full border px-2.5 py-0.5 ${lang === v ? 'border-fjord-strong bg-fjord-strong text-white' : 'border-line hover:bg-sage-soft dark:border-night-line dark:hover:bg-night-line'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {panel === 'consent' ? (
        <div className="w-full">
          <SttConsent onDone={() => setPanel('')} />
        </div>
      ) : null}
      {panel === 'unavailable' ? (
        <div className="w-full">
          <SttUnavailable />
        </div>
      ) : null}
      {panel === 'dictation' && dictation ? (
        <div className="w-full">
          <DictationHint
            norwegian={lang === 'no'}
            onUseApp={() => {
              setDictation('app');
              setPanel('');
            }}
          />
        </div>
      ) : null}
      {!dictation && dictationDevice() ? (
        <Button variant="ghost" size="sm" icon={LuKeyboard} onClick={() => setDictation('dictation')}>{tr("Lieber die Diktierfunktion der Tastatur nutzen")}</Button>
      ) : null}
      {error ? <p className="w-full text-sm text-danger">{error}</p> : null}
    </>
  );
}

/** Header of a conversation exercise: what it is about and how to end it. */
function ScenarioCard({ scenario }: { scenario: ScenarioInfo }) {
  return (
    <Card className="bg-sage-soft dark:bg-night-line/60">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="green">{SCENARIO_KIND[scenario.kind]}</Badge>
        <Badge tone="outline">{scenario.level}</Badge>
        <p className="font-medium">{tr(scenario.title)}</p>
      </div>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-forest-soft dark:text-night-muted">{tr("Szenario anzeigen")}</summary>
        <p className="mt-2 whitespace-pre-line">{scenario.prompt}</p>
      </details>
      <p className="mt-2 text-sm text-forest-soft dark:text-night-muted">{tr("Antworte auf Norwegisch. Wenn du nicht weiterweißt, frag einfach auf Deutsch. Mit „Stopp“ beendest du die Übung, „Gespräch auswerten“ gibt dir am Ende eine Rückmeldung.")}</p>
    </Card>
  );
}

function Conversation({ id }: { id: string }) {
  const { data, error, loading, reload, setData } = useApi<{ conversation: { id: string; title: string; scenario: ScenarioInfo | null }; messages: Message[] }>(`/api/tutor/conversations/${id}`);
  // Take over a suggestion from „Norwegen“ (role play) – not sent automatically
  const [text, setText] = useState(() => peekHandoff('tutor') ?? '');
  useEffect(() => {
    clearHandoff('tutor');
  }, []);
  const [busy, setBusy] = useState<'' | 'send' | 'review' | 'start'>('');
  const [err, setErr] = useState('');
  const [voiceOn, setVoiceOn] = useState(voiceMode);
  // the phone app reads aloud with recordings only – there are none for AI answers
  const hasVoice = useVoice() && !isPhoneApp();
  const ref = useRef<HTMLTextAreaElement | null>(null);
  useEffect(() => {
    return () => stopSpeaking();
  }, []);
  const endRef = useRef<HTMLDivElement | null>(null);
  const starter = useStarter();
  useEffect(() => {
    // Newer browsers return a Promise from scrollIntoView – never pass it through as an effect return value
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [data?.messages.length]);

  const scenario = data?.conversation.scenario ?? null;
  const speakReply = (r: { reply?: string; structured?: Structured | null }): void => {
    // Voice mode (switched on by the user): in exercises only read the Norwegian role text aloud
    const t = plainText(r.structured?.speak ?? r.reply ?? '');
    if (voiceOn && hasVoice && t) speak(t, getRate());
  };
  // Conversation exercise: the tutor opens once automatically with the first sentence in its role
  const startedRef = useRef(false);
  const begin = async (): Promise<void> => {
    startedRef.current = true;
    setBusy('start');
    setErr('');
    try {
      const r = await post<{ reply: string; structured: Structured }>(`/api/tutor/conversations/${id}/start`, {}, { timeoutMs: 90_000 });
      speakReply(r);
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy('');
      reload();
    }
  };
  const needsStart = !!scenario && !!data && data.messages.length === 0;
  useEffect(() => {
    if (needsStart && !startedRef.current) void begin();
    // begin only depends on the conversation ID
  }, [needsStart]);

  // Answer word by word (0.15.0): the text written so far while the model is still writing
  const [streaming, setStreaming] = useState<string | null>(null);
  const send = async (e?: FormEvent<HTMLFormElement>, override?: string): Promise<void> => {
    e?.preventDefault();
    const t = (override ?? text).trim();
    if (!t || !data || busy === 'start') return;
    setBusy('send');
    setErr('');
    const optimistic: Message = { id: `tmp-${Date.now()}`, role: 'user', content: t, structured: null, created_at: new Date().toISOString() };
    setData({ ...data, messages: [...data.messages, optimistic] });
    setText('');
    try {
      const r = await postStream<{ reply: string; structured: Structured | null }>(`/api/tutor/conversations/${id}/messages`, { text: t }, (partial) => setStreaming(partial));
      speakReply(r);
      reload();
    } catch (e2) {
      setErr(errorMessage(e2));
      setText(t);
      reload();
    } finally {
      setBusy('');
      setStreaming(null);
    }
  };
  const review = async (): Promise<void> => {
    setBusy('review');
    setErr('');
    try {
      await post(`/api/tutor/conversations/${id}/review`, {}, { timeoutMs: 60_000 });
      reload();
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy('');
    }
  };

  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBlock error={error} onRetry={reload} />;
  if (!data) return null;
  return (
    <div className="flex min-h-[60vh] flex-col">
      <div className="flex-1 space-y-4" aria-live="polite">
        {scenario ? <ScenarioCard scenario={scenario} /> : null}
        {scenario && data.messages.length === 0 ? (
          busy === 'start' ? (
            <Card className="flex items-center gap-3">
              <Spinner />
              <p className="text-sm">{tr("Der Tutor beginnt die Übung …")}</p>
            </Card>
          ) : (
            <Card className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm">{tr("Die Übung hat noch nicht begonnen.")}</p>
              <Button size="sm" icon={LuPlay} onClick={() => void begin()}>{tr("Übung starten")}</Button>
            </Card>
          )
        ) : null}
        {!scenario && data.messages.length === 0 ? (
          <Card className="bg-sage-soft dark:bg-night-line/60">
            <p className="font-medium">{tr("Wie kann ich dir helfen?")}</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-forest-soft dark:text-night-muted">
              <li>{course().id === 'de' ? tr('„Erkläre mir den Unterschied zwischen dem und den.“') : tr('„Erkläre mir den Unterschied zwischen en, ei und et.“')}</li>
              <li>{course().id === 'de' ? tr('„Korrigiere: Ich habe gestern gearbeiten.“') : tr('„Korrigiere: Jeg har jobbe i dag.“')}</li>
              <li>{tr("„Lass uns ein kurzes Gespräch im Café üben.“")}</li>
              <li>{course().id === 'de' ? tr('„Gib mir drei Übungssätze zum Dativ.“') : tr('„Gib mir drei Übungssätze zur V2-Regel.“')}</li>
            </ul>
          </Card>
        ) : null}
        {data.messages.map((m) =>
          m.role === 'user' ? (
            <div key={m.id} className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-br-md bg-fjord-strong px-4 py-3 text-white">
                <Paragraphs text={m.content} rich={false} />
              </div>
            </div>
          ) : m.role === 'system_note' ? (
            <Card key={m.id} className="border-sand">
              <p className="mb-1 flex items-center gap-2 font-semibold">
                <LuClipboardCheck className="h-4 w-4" aria-hidden />{tr(" Gesprächsauswertung")}</p>
              <Paragraphs text={m.content} className="text-sm" />
              <Corrections items={m.structured?.corrections ?? []} />
            </Card>
          ) : (
            <div key={m.id} className="flex">
              <div className="max-w-[90%] rounded-2xl rounded-bl-md border border-line bg-paper px-4 py-3 dark:border-night-line dark:bg-night-card">
                <Paragraphs text={m.content} />
                <Corrections items={m.structured?.corrections ?? []} />
                <VocabSuggestions items={m.structured?.vocabulary_suggestions ?? []} />
                {m.structured?.exercise_suggestion ? <SuggestionBox sug={m.structured.exercise_suggestion} starter={starter} /> : null}
                {m.structured?.uncertainty ? <p className="mt-2 text-xs text-sand-strong dark:text-sand">{tr("Unsicherheit: ")}{m.structured.uncertainty}</p> : null}
                <p className="mt-2 text-xs text-forest-soft dark:text-night-muted">{tr("KI-generiert · kann Fehler enthalten")}</p>
              </div>
            </div>
          ),
        )}
        {busy === 'send' && streaming ? (
          <div className="flex">
            <div className="max-w-[90%] rounded-2xl rounded-bl-md border border-line bg-paper px-4 py-3 dark:border-night-line dark:bg-night-card" aria-busy="true">
              <Paragraphs text={streaming} rich={false} />
              <p className="mt-2 text-xs text-forest-soft dark:text-night-muted">{tr("Der Tutor schreibt …")}</p>
            </div>
          </div>
        ) : busy === 'send' ? (
          <Spinner label={tr("Der Tutor denkt nach …")} />
        ) : null}
        {starter.conflictUi}
        {data.messages.some((m) => m.role === 'user') && !busy ? (
          <div className="flex justify-center">
            <Button variant="ghost" size="sm" icon={LuClipboardCheck} onClick={() => void review()}>{tr("Gespräch auswerten")}</Button>
          </div>
        ) : busy === 'review' ? (
          <Spinner label={tr("Der Tutor wertet das Gespräch aus …")} />
        ) : null}
        <div ref={endRef} />
      </div>
      {/* 0.31.0: stands above the bar at the bottom on phones; text field and „Senden“ in one row */}
      <form className="chat-form" onSubmit={(e: FormEvent<HTMLFormElement>) => void send(e)}>
        {err ? <Alert tone="danger">{err}</Alert> : null}
        <label htmlFor="tutor-input" className="sr-only">{tr("Nachricht an den Tutor")}</label>
        <div className="flex items-end gap-2">
          <Textarea
            id="tutor-input"
            ref={ref}
            value={text}
            onChange={(e: { target: { value: string } }) => setText(e.target.value)}
            onKeyDown={(e: KeyboardEvent<HTMLTextAreaElement>) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void send();
              }
            }}
            placeholder={scenario ? tr("Antworte auf Norwegisch …") : tr("Schreib auf Deutsch oder Norwegisch …")}
            className="chat-input"
            rows={2}
            maxLength={2000}
          />
          <Button type="submit" icon={LuSend} loading={busy === 'send'} disabled={!text.trim() || busy === 'start'} className="min-h-12 shrink-0" aria-label={tr("Senden")}>
            <span className="hidden sm:inline">{tr("Senden")}</span>
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SpecialChars onInsert={(ch) => insertAtCursor(ref.current, text, ch, setText)} />
          <TutorMic
            exercise={!!scenario}
            focusInput={() => ref.current?.focus()}
            disabled={busy === 'send' || busy === 'start'}
            onText={(t) => {
              // In voice mode send directly, otherwise insert for editing
              if (voiceOn) void send(undefined, t);
              else setText((prev) => (prev.trim() ? `${prev.trim()} ${t}` : t));
            }}
          />
          {hasVoice ? (
            <label className="flex items-center gap-1.5 text-sm">
              <input
                type="checkbox"
                checked={voiceOn}
                onChange={(e: { target: { checked: boolean } }) => {
                  setVoiceOn(e.target.checked);
                  setVoiceMode(e.target.checked);
                  if (!e.target.checked) stopSpeaking();
                }}
              />{tr("Sprachmodus (Antworten vorlesen, Gesprochenes direkt senden)")}</label>
          ) : null}
        </div>
      </form>
    </div>
  );
}

const LANGUAGES = [
  { value: 'de', label: 'Deutsch', hint: 'Erklärungen auf Deutsch, Norwegisch in Beispielen' },
  { value: 'mixed', label: 'Zweisprachig', hint: 'Erst Norwegisch, dann die deutsche Übersetzung' },
  { value: 'no', label: 'Norwegisch üben', hint: 'Antworten auf Norwegisch, Korrekturen mit deutscher Erklärung' },
  { value: 'auto', label: 'Automatisch nach Niveau', hint: 'Wächst mit dir: bis A2 Deutsch, auf B1 zweisprachig, ab B2 Norwegisch' },
] as const;

/** Switcher for the tutor language; saved in the settings. */
function LanguageSwitch() {
  const { me, refreshMe } = useApp();
  const current = me.settings?.tutorLanguage ?? 'de';
  const [err, setErr] = useState('');
  const choose = async (value: 'de' | 'mixed' | 'no' | 'auto'): Promise<void> => {
    if (!me.settings || value === current) return;
    setErr('');
    try {
      await put('/api/settings', { ...me.settings, tutorLanguage: value });
      await refreshMe();
    } catch (e) {
      setErr(errorMessage(e));
    }
  };
  return (
    <fieldset className="mb-4">
      <legend className="mb-2 text-sm font-medium">{tr("Sprache des Tutors")}</legend>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={tr("Sprache des Tutors")}>
        {LANGUAGES.map((l) => (
          <button
            key={l.value}
            type="button"
            role="radio"
            aria-checked={current === l.value}
            title={tr(l.hint)}
            onClick={() => void choose(l.value)}
            className={cx(
              'rounded-xl border px-3 py-1.5 text-sm font-medium transition-colors',
              current === l.value ? 'border-fjord-strong bg-fjord-strong text-white' : 'border-line bg-white hover:bg-sage-soft dark:border-night-line dark:bg-night dark:hover:bg-night-line',
            )}
          >
            {/* „Deutsch“ means one's own language – on the English interface therefore English */}
            {l.value === 'de' ? LANG_LABELS[getLang()] : tr(l.label)}
          </button>
        ))}
      </div>
      <p className="mt-1 text-xs text-forest-soft dark:text-night-muted">{tr(LANGUAGES.find((l) => l.value === current)?.hint ?? '')}{tr(". Gilt ab der nächsten Nachricht.")}
        {current === 'auto' && me.settings?.tutorLanguageAuto ? ` ${tr('Zurzeit: Niveau {0} → {1}.', { 0: me.settings.tutorLanguageAuto.level, 1: tr(LANGUAGES.find((l) => l.value === me.settings!.tutorLanguageAuto!.language)?.label ?? '') })}` : ''}
      </p>
      {err ? <Alert tone="danger" className="mt-2">{err}</Alert> : null}
    </fieldset>
  );
}

/**
 * Exercise suggestion of the tutor (0.16.1): if the topic belongs to an unlocked lesson (or to none), the AI creates
 * 10 exercises on exactly that topic at the push of a button. If the matching lesson is locked, there is a hint to the learning path instead.
 */
function SuggestionBox({ sug, starter }: { sug: NonNullable<Structured['exercise_suggestion']>; starter: ReturnType<typeof useStarter> }) {
  if (sug.locked && sug.lesson) {
    return (
      <div className="mt-3 rounded-xl bg-sand-soft p-3 text-sm dark:bg-sand/15" data-testid="suggestion-locked">
        <p>
          {tr('Das Thema gehört zur Lektion „{0}“ ({1}) – die ist noch nicht freigeschaltet. Arbeite zuerst im Lernpfad weiter, dann kannst du es hier gezielt üben.', { 0: sug.lesson.title, 1: sug.lesson.level })}
        </p>
        <Button size="sm" variant="secondary" icon={LuRoute} className="mt-2" onClick={() => navigate('/pfad')}>{tr('Zum Lernpfad')}</Button>
      </div>
    );
  }
  if (sug.startLesson && sug.lesson) {
    return (
      <div className="mt-3 rounded-xl bg-sage-soft p-3 text-sm dark:bg-night-line" data-testid="suggestion-lesson">
        <p>{tr('Das Thema gehört zur Lektion „{0}“ ({1}). Starte am besten dort – danach kann ich dir hier passende Aufgaben erstellen.', { 0: sug.lesson.title, 1: sug.lesson.level })}</p>
        <Button size="sm" icon={LuPlay} className="mt-2" onClick={() => navigate(`/lektion/${sug.lesson!.id}`)}>{tr('Zur Lektion')}</Button>
      </div>
    );
  }
  return (
    <div className="mt-3 space-y-2 rounded-xl bg-sage-soft p-3 text-sm dark:bg-night-line">
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex-1">
          <RichText text={sug.description} />
          {sug.lesson ? <span className="block text-xs text-forest-soft dark:text-night-muted">{tr('Passt zur Lektion „{0}“', { 0: sug.lesson.title })}</span> : null}
        </span>
        <Button size="sm" icon={LuPlay} loading={starter.busy} onClick={() => void starter.start(15, { mode: 'grammar', aiGenerate: true, aiTopic: sug.description, ...(sug.lesson ? { lessonId: sug.lesson.id } : {}) })}>{tr('Passende Übung')}</Button>
      </div>
      {starter.busy ? <p className="text-xs text-forest-soft dark:text-night-muted">{tr('Die KI erstellt 10 Aufgaben zu diesem Thema – das dauert etwa eine halbe Minute …')}</p> : null}
      {starter.error ? <p className="text-xs text-danger">{starter.error}</p> : null}
    </div>
  );
}

export function TutorPage({ conversationId }: { conversationId?: string }) {
  useDocumentTitle('KI-Tutor');
  const { me } = useApp();
  const wide = useWideScreen();
  const list = useApi<{ id: string; title: string; updated_at: string }[]>(me.ai.configured ? '/api/tutor/conversations' : null);
  const [err, setErr] = useState('');
  const create = async (): Promise<void> => {
    try {
      const r = await post<{ id: string }>('/api/tutor/conversations', { mode: 'free' });
      navigate(`/tutor/${r.id}`);
      list.reload();
    } catch (e) {
      setErr(errorMessage(e));
    }
  };
  if (!me.ai.configured) {
    return (
      <>
        <PageHeader eyebrow={tr("KI")} title={tr("KI-Tutor")} subtitle={tr("Dein persönlicher Norwegischlehrer – erklärt, korrigiert und übt mit dir.")} />
        <EmptyState
          icon={LuSparkles}
          title={tr("KI ist noch nicht eingerichtet")}
          action={me.mode === 'local' ? <Button icon={LuSparkles} onClick={() => navigate('/einstellungen/ki')}>{tr("KI-Tutor einrichten")}</Button> : undefined}
        >
          {me.mode === 'local' ? (
            <p>{tr("Du brauchst dafür einen eigenen API-Schlüssel von Claude, ChatGPT, Gemini oder Mistral. Die Einrichtung dauert ein paar Minuten. Alles andere in der App funktioniert auch ohne KI.")}</p>
          ) : (
            <p>{tr("Richte ein kostenloses lokales Sprachmodell ein (")}<code>AI_PROVIDER=ollama</code>{tr(" in ")}<code>.env</code>{tr(", siehe README) oder hinterlege einen Claude-Schlüssel und starte die App neu. Lektionen, Wiederholungen und der regelbasierte Lernplan funktionieren auch ohne KI.")}</p>
          )}
        </EmptyState>
      </>
    );
  }
  const conversations = (
    <aside aria-label={tr("Gespräche")} className="space-y-1">
      {list.data && list.data.length === 0 ? <p className="text-sm text-forest-soft dark:text-night-muted">{tr("Noch keine Gespräche.")}</p> : null}
      {list.data?.map((c) => (
        <div key={c.id} className="group flex items-center gap-1">
          <Link to={`/tutor/${c.id}`} ariaCurrent={c.id === conversationId} className={cx('flex-1 truncate rounded-xl px-3 py-2 text-sm', c.id === conversationId ? 'bg-sage font-medium dark:bg-fjord/30' : 'hover:bg-sage-soft dark:hover:bg-night-line')}>
            {tr(c.title)}
          </Link>
          <button
            type="button"
            className="rounded-lg p-2.5 text-forest-soft hover:bg-danger-soft hover:text-danger dark:text-night-muted dark:hover:bg-danger/25 dark:hover:text-danger-bright lg:p-1.5 lg:opacity-0 lg:group-hover:opacity-100 lg:focus:opacity-100"
            aria-label={tr(`Gespräch „${c.title}“ löschen`)}
            onClick={async () => {
              await del(`/api/tutor/conversations/${c.id}`);
              if (c.id === conversationId) navigate('/tutor');
              list.reload();
            }}
          >
            <LuTrash2 className="h-4 w-4" aria-hidden />
          </button>
        </div>
      ))}
    </aside>
  );
  const newChat = (
    <Button icon={LuMessageSquarePlus} onClick={() => void create()}>{tr("Neues Gespräch")}</Button>
  );
  // 0.31.0: phone with an open conversation – the conversation gets the room, everything else is folded
  if (!wide && conversationId) {
    return (
      <>
        <div className="mb-4 flex items-start gap-2">
          <details className="min-w-0 flex-1 rounded-xl border border-line bg-paper px-4 dark:border-night-line dark:bg-night-card">
            <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium">{tr("Gespräche und Sprache")}</summary>
            <div className="space-y-4 pb-4">
              {conversations}
              {me.settings ? <LanguageSwitch /> : null}
            </div>
          </details>
          <Button variant="secondary" icon={LuMessageSquarePlus} onClick={() => void create()} className="min-h-11" aria-label={tr("Neues Gespräch")} title={tr("Neues Gespräch")} />
        </div>
        <h1 className="sr-only">{tr("KI-Tutor")}</h1>
        {err ? <Alert tone="danger" className="mb-4">{err}</Alert> : null}
        <Conversation key={conversationId} id={conversationId} />
      </>
    );
  }
  return (
    <>
      <PageHeader title={tr("KI-Tutor")} subtitle={tr("Erklärungen auf Deutsch, Korrekturen mit Begründung, Hinweise vor Lösungen. Fehler landen im Fehlerjournal.")} actions={newChat} />
      {err ? <Alert tone="danger" className="mb-4">{err}</Alert> : null}
      {me.settings ? <LanguageSwitch /> : null}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_1fr]">
        {conversations}
        <div>{conversationId ? <Conversation key={conversationId} id={conversationId} /> : wide || !list.data?.length ? <EmptyState icon={LuSparkles} title={tr("Starte ein Gespräch")} action={newChat}>{tr("Frag etwas, lass dir einen Satz korrigieren oder übe ein Gespräch.")}</EmptyState> : null}</div>
      </div>
    </>
  );
}
