/** Reading text with optional translation and read-aloud (L-01 basic function); dialogues with highlighted speakers. */
import { course } from '../../course/current.ts';
import { useEffect, useRef, useState } from 'react';
import { LuEye, LuEyeOff, LuSquare, LuUsers } from 'react-icons/lu';
import { canSpeakLines, isPhoneApp, onVoicesChanged, speakLines, ttsSupported } from '../lib/tts.ts';
import { Button, Card, No, SpeakButton } from './ui.tsx';
import { ClickableText } from './ClickableText.tsx';
import { parseDialogue, readingSpeech, speakerOrder, withoutSpeakers, type ReadingLine } from '../../domain/dialogue.ts';
import { readingParts, type LessonReading, type ReadingPart } from '../../domain/reading.ts';
import { cx } from '../lib/format.ts';
import { t } from '../i18n/index.ts';

/** Two well-readable colours (light ≥ 4.5 : 1, dark brightened) – alternating between the speakers. */
const SPEAKER_COLORS = ['text-fjord-strong dark:text-sage', 'text-sand-strong dark:text-sand'];

/** Dialogue lines: name on the left (highlighted), text on the right; narration lines in italics across the full width. */
function DialogueLines({ lines, clickable, lang }: { lines: ReadingLine[]; clickable: boolean; lang: string }) {
  const order = speakerOrder(lines);
  return (
    <div className="space-y-1.5" lang={lang}>
      {lines.map((l, i) => {
        if (l.kind === 'break') return <div key={i} className="h-2" aria-hidden />;
        const body = clickable ? <ClickableText text={l.text} className="leading-relaxed" /> : <span className="leading-relaxed">{l.text}</span>;
        // Short stage directions („Læreren spør …“, „Lørdag, klokka 18.40:“) in italics, longer narrative paragraphs in normal style
        if (l.kind === 'text') return <div key={i} className={l.text.length <= 90 ? 'text-forest-soft italic dark:text-night-muted' : ''}>{body}</div>;
        const color = SPEAKER_COLORS[(order.get(l.speaker.replace(/ \(.*\)$/, '')) ?? 0) % SPEAKER_COLORS.length];
        return (
          <div key={i} className="flex gap-3">
            <span className={cx('w-20 shrink-0 leading-relaxed font-semibold break-words', color)}>{l.speaker}:</span>
            <div className="min-w-0 flex-1">{body}</div>
          </div>
        );
      })}
    </div>
  );
}

/** Reading text without look-up (e.g. in the placement test): dialogue with speakers or normal text. */
export function ReadingPlain({ text }: { text: string }) {
  const lines = parseDialogue(text);
  return lines ? <DialogueLines lines={lines} clickable={false} lang={course().tag} /> : <No className="block leading-relaxed whitespace-pre-line">{text}</No>;
}

/** Reading text body: dialogue with speakers or normal, clickable text (also for one's own texts). */
export function ReadingBody({ text }: { text: string }) {
  const lines = parseDialogue(text);
  return lines ? <DialogueLines lines={lines} clickable lang={course().tag} /> : <ClickableText text={text} />;
}

/**
 * Read a dialogue aloud with distributed voices (feedback 2026-12-07): female and male roles get matching voices.
 * Texts without speakers keep the normal read-aloud button.
 */
export function ReadAloud({ text }: { text: string }) {
  const lines = parseDialogue(text);
  const [, setTick] = useState(0);
  const [playing, setPlaying] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => onVoicesChanged(() => setTick((n) => n + 1)), []);
  useEffect(() => {
    return () => stop.current?.();
  }, []);
  if (!lines) return <SpeakButton text={withoutSpeakers(text)} />;
  const available = canSpeakLines(readingSpeech(lines));
  // 0.23.1: phone app – only with recordings of all lines
  if (!ttsSupported() || (isPhoneApp() && !available)) return null;
  const toggle = (): void => {
    if (playing) {
      stop.current?.();
      return;
    }
    const spoken = readingSpeech(lines);
    setPlaying(true);
    stop.current = speakLines(spoken, { onEnd: () => setPlaying(false) });
  };
  return (
    <Button variant="ghost" size="sm" icon={playing ? LuSquare : LuUsers} disabled={!available} onClick={toggle} aria-label={playing ? t('Vorlesen stoppen') : t('Dialog mit verteilten Stimmen vorlesen')}>
      {playing ? t('Stopp') : t('Dialog vorlesen')}
    </Button>
  );
}

/** One part of a reading text: title, read-aloud, clickable text and translation on request. */
function Part({ part, second }: { part: ReadingPart; second: boolean }) {
  const [show, setShow] = useState(false);
  const translationLines = parseDialogue(part.translation);
  const Heading = second ? 'h3' : 'h2';
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <Heading className="font-semibold">{second ? t('Zweiter Teil: ') : t("Lesetext: ")}<No>{part.title}</No>
        </Heading>
        <ReadAloud text={part.text} />
      </div>
      <ReadingBody text={part.text} />
      {second ? null : <p className="mt-1 text-xs text-forest-soft dark:text-night-muted">{t("Tipp: Klick auf ein Wort, um es nachzuschlagen.")}</p>}
      <Button variant="ghost" size="sm" className="mt-3 -ml-2" icon={show ? LuEyeOff : LuEye} onClick={() => setShow(!show)} aria-expanded={show}>
        {show ? t("Übersetzung ausblenden") : t("Übersetzung anzeigen")}
      </Button>
      {show ? (
        <div className="mt-2 border-l-2 border-sage pl-3 text-sm text-forest-soft dark:text-night-muted">
          {translationLines ? <DialogueLines lines={translationLines} clickable={false} lang="de" /> : <p className="whitespace-pre-line">{part.translation}</p>}
        </div>
      ) : null}
    </div>
  );
}

export function ReadingText({ reading }: { reading: LessonReading }) {
  return (
    <Card className={reading.more ? 'space-y-5' : ''}>
      {readingParts(reading).map((p, i) => (
        <div key={p.title} className={i ? 'border-t border-line pt-5 dark:border-night-line' : ''}>
          <Part part={p} second={i > 0} />
        </div>
      ))}
    </Card>
  );
}
