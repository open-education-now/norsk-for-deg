/**
 * Guided dialogue without AI (0.18.0): the other person says a line (read aloud on request), the learner answers by
 * speaking (microphone or keyboard dictation on the iPhone) or typing and then sees possible answers with translation.
 * No grading – content in content/dialogues.ts. Works in all versions, also offline.
 */
import { course } from '../../course/current.ts';
import { useState } from 'react';
import { LuArrowRight, LuEye, LuRotateCcw, LuX } from 'react-icons/lu';
import type { GuidedDialogue } from '../../content/dialogues.ts';
import { guidedCast, LEARNER } from '../../domain/dialogue.ts';
import { localizeContent } from '../i18n/content.ts';
import { t } from '../i18n/index.ts';
import { DictationHint, MicButton, useDictation } from './Speech.tsx';
import { Badge, Button, Card, Input, No, SpeakButton } from './ui.tsx';

export function GuidedDialogueView({ dialogue, title, onClose }: { dialogue: GuidedDialogue; title: string; onClose: () => void }) {
  const d = localizeContent(dialogue);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [given, setGiven] = useState<string[]>([]);
  const [dictation, setDictation] = useDictation();
  const cast = guidedCast(dialogue.partner);
  const done = index >= dialogue.turns.length;
  const turn = dialogue.turns[index];
  const turnL = d.turns[index];

  const next = (): void => {
    setGiven((g) => [...g, answer.trim()]);
    setAnswer('');
    setRevealed(false);
    setIndex((i) => i + 1);
  };
  const restart = (): void => {
    setGiven([]);
    setAnswer('');
    setRevealed(false);
    setIndex(0);
  };

  return (
    <Card className="mb-6" data-testid="guided-dialogue">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Badge tone="outline">{dialogue.level}</Badge>
            <span className="text-xs text-forest-soft dark:text-night-muted">{t('Geführter Dialog · {0} von {1}', { 0: Math.min(index + 1, dialogue.turns.length), 1: dialogue.turns.length })}</span>
          </div>
          <h2 className="font-semibold">{title}</h2>
        </div>
        <Button size="sm" variant="ghost" icon={LuX} onClick={onClose} aria-label={t('Dialog schließen')}>{t('Schließen')}</Button>
      </div>

      {/* earlier turns */}
      <ol className="mb-4 space-y-3">
        {dialogue.turns.slice(0, index).map((tu, i) => (
          <li key={i} className="space-y-1 text-sm">
            <p>
              <span className="font-medium text-fjord-strong dark:text-sage">{dialogue.partner}: </span>
              <No>{tu.partner[0]}</No>
            </p>
            <p className="pl-4">
              <span className="font-medium">{t('Du')}: </span>
              {given[i] ? <No>{given[i]}</No> : <span className="text-forest-soft italic dark:text-night-muted">{t('(ohne Antwort)')}</span>}
            </p>
          </li>
        ))}
      </ol>

      {done ? (
        <div className="space-y-3">
          <p className="font-medium">{t('Geschafft! Du hast den ganzen Dialog geführt.')}</p>
          <p className="text-sm text-forest-soft dark:text-night-muted">{t('Tipp: Spiel ihn noch einmal durch und versuche, freier zu antworten.')}</p>
          <Button icon={LuRotateCcw} onClick={restart}>{t('Noch einmal')}</Button>
        </div>
      ) : turn && turnL ? (
        <div className="space-y-4">
          <div className="rounded-xl bg-sage-soft px-4 py-3 dark:bg-night-line">
            <div className="flex items-center gap-2">
              <SpeakButton text={turn.partner[0]} role={{ speaker: dialogue.partner, cast }} />
              <p>
                <span className="font-medium text-fjord-strong dark:text-sage">{dialogue.partner}: </span>
                <No className="text-lg">{turn.partner[0]}</No>
              </p>
            </div>
            <details className="mt-1 text-sm">
              <summary className="cursor-pointer text-forest-soft dark:text-night-muted">{t('Übersetzung anzeigen')}</summary>
              <p className="mt-1 text-forest-soft dark:text-night-muted">{turnL.partner[1]}</p>
            </details>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">{t('Deine Antwort')}: <span className="font-normal">{turnL.task}</span></p>
            <Input lang={course().tag} autoComplete="off" value={answer} onChange={(e: { target: { value: string } }) => setAnswer(e.target.value)} placeholder={dictation ? t('Hier erscheint, was du sagst') : t('Sprich oder tippe deine Antwort')} aria-label={t('Deine Antwort')} />
            {dictation ? <DictationHint confirm={false} onUseApp={() => setDictation('app')} /> : <MicButton label={t('Antwort sprechen')} onInterim={setAnswer} onResult={setAnswer} onUseDictation={() => setDictation('dictation')} />}
          </div>

          {revealed ? (
            <div className="rounded-xl border border-line p-3 dark:border-night-line">
              <p className="mb-2 text-sm font-medium">{t('So könntest du antworten:')}</p>
              <ul className="space-y-2">
                {turn.answers.map(([no], i) => (
                  <li key={no} className="flex items-start gap-2 text-sm">
                    <SpeakButton text={no} role={{ speaker: LEARNER, cast }} />
                    <span>
                      <No className="font-medium">{no}</No>
                      <span className="block text-forest-soft dark:text-night-muted">{turnL.answers[i]?.[1]}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            {revealed ? null : (
              <Button variant="secondary" icon={LuEye} onClick={() => setRevealed(true)}>{t('Antwortvorschläge zeigen')}</Button>
            )}
            <Button icon={LuArrowRight} onClick={next}>{index === dialogue.turns.length - 1 ? t('Dialog beenden') : t('Weiter')}</Button>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
