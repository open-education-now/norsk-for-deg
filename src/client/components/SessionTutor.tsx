/**
 * Tutor as a sidebar in the study session (UX-05): ask questions about the current exercise without leaving the session.
 * The server knows the exercise; before the answer the tutor does not reveal the solution (check `revealsSolution`).
 * The conversation is saved as a normal tutor conversation („Frage zur Lernsitzung“).
 */
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { LuSend, LuX } from 'react-icons/lu';
import { errorMessage, postStream } from '../lib/api.ts';
import { Link } from '../lib/router.tsx';
import { t } from '../i18n/index.ts';
import { Corrections, type Correction } from '../pages/Tutor.tsx';
import { Alert, Button, insertAtCursor, Paragraphs, SpecialChars, Spinner, Textarea } from './ui.tsx';

interface Msg {
  role: 'user' | 'assistant';
  text: string;
  corrections?: Correction[];
}

export function SessionTutor({ sessionId, open, onClose }: { sessionId: string; open: boolean; onClose: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [streaming, setStreaming] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const ref = useRef<HTMLTextAreaElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) ref.current?.focus();
  }, [open]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [msgs.length, busy]);

  const send = async (e?: FormEvent<HTMLFormElement>): Promise<void> => {
    e?.preventDefault();
    const q = text.trim();
    if (!q || busy) return;
    setBusy(true);
    setErr('');
    setMsgs((m) => [...m, { role: 'user', text: q }]);
    setText('');
    try {
      const r = await postStream<{ conversationId: string; reply: string; structured: { corrections?: Correction[] } }>(`/api/sessions/${sessionId}/tutor`, { text: q, conversationId: conversationId ?? undefined }, (partial) => setStreaming(partial));
      setConversationId(r.conversationId);
      setMsgs((m) => [...m, { role: 'assistant', text: r.reply, corrections: r.structured?.corrections ?? [] }]);
    } catch (x) {
      setErr(errorMessage(x));
      setText(q);
      setMsgs((m) => m.slice(0, -1));
    } finally {
      setBusy(false);
      setStreaming(null);
    }
  };

  return (
    // Do not pass key presses to the session (digits would otherwise choose answer options, Enter checks)
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="session-tutor-title"
      hidden={!open}
      className="fixed inset-x-0 bottom-0 z-40 flex max-h-[85vh] [&[hidden]]:hidden flex-col rounded-t-2xl border border-line-strong bg-snow shadow-xl sm:inset-x-auto sm:top-0 sm:right-0 sm:bottom-0 sm:max-h-none sm:w-[26rem] sm:rounded-none sm:border-y-0 sm:border-r-0 dark:border-night-line-strong dark:bg-night"
      onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
        e.stopPropagation();
        if (e.key === 'Escape') onClose();
      }}
    >
      <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3 dark:border-night-line">
        <h2 id="session-tutor-title" className="font-semibold">{t('Tutor fragen')}</h2>
        <Button variant="ghost" size="sm" icon={LuX} onClick={onClose} aria-label={t('Tutor schließen')}>{t('Schließen')}</Button>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3" aria-live="polite">
        {msgs.length === 0 ? (
          <p className="text-sm text-forest-soft dark:text-night-muted">
            {t('Frag zur aktuellen Aufgabe, z. B. „Warum steht hier das Verb vorne?“. Die Lösung verrät der Tutor erst, wenn du geantwortet hast.')}
          </p>
        ) : null}
        {msgs.map((m, i) =>
          m.role === 'user' ? (
            <div key={i} className="flex justify-end">
              <div className="max-w-[90%] rounded-2xl rounded-br-md bg-fjord-strong px-3 py-2 text-sm text-white">
                <Paragraphs text={m.text} rich={false} />
              </div>
            </div>
          ) : (
            <div key={i} className="rounded-2xl rounded-bl-md border border-line bg-paper px-3 py-2 text-sm dark:border-night-line dark:bg-night-card">
              <Paragraphs text={m.text} />
              <Corrections items={m.corrections ?? []} />
              <p className="mt-2 text-xs text-forest-soft dark:text-night-muted">{t('KI-generiert · kann Fehler enthalten')}</p>
            </div>
          ),
        )}
        {busy && streaming ? (
          <div className="rounded-2xl rounded-bl-md border border-line bg-paper px-3 py-2 text-sm dark:border-night-line dark:bg-night-card" aria-busy="true">
            <Paragraphs text={streaming} rich={false} />
            <p className="mt-2 text-xs text-forest-soft dark:text-night-muted">{t('Der Tutor schreibt …')}</p>
          </div>
        ) : busy ? (
          <Spinner label={t('Der Tutor denkt nach …')} />
        ) : null}
        <div ref={endRef} />
      </div>
      <form className="space-y-2 border-t border-line px-4 py-3 dark:border-night-line" onSubmit={(e: FormEvent<HTMLFormElement>) => void send(e)}>
        {err ? <Alert tone="danger">{err}</Alert> : null}
        <label htmlFor="session-tutor-input" className="sr-only">{t('Frage an den Tutor')}</label>
        <Textarea
          id="session-tutor-input"
          ref={ref}
          value={text}
          maxLength={2000}
          className="min-h-16"
          placeholder={t('Deine Frage … (Enter senden)')}
          onChange={(e: { target: { value: string } }) => setText(e.target.value)}
          onKeyDown={(e: KeyboardEvent<HTMLTextAreaElement>) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void send();
            }
          }}
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SpecialChars onInsert={(ch) => insertAtCursor(ref.current, text, ch, setText)} />
          <div className="flex items-center gap-2">
            {conversationId ? (
              <Link to={`/tutor/${conversationId}`} className="tap-link text-xs text-fjord-strong underline dark:text-sage">
                {t('Im Tutor öffnen')}
              </Link>
            ) : null}
            <Button type="submit" size="sm" icon={LuSend} loading={busy} disabled={!text.trim()}>{t('Senden')}</Button>
          </div>
        </div>
      </form>
    </div>
  );
}
