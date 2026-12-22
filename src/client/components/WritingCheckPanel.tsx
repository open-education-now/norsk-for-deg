/** Result of the check without AI (1.6.0, domain/writing-check.ts): length, checklist, position of the verb. Hints, no marks. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { LuCheck, LuCircleDashed, LuInfo } from 'react-icons/lu';
import { course } from '../../course/current.ts';
import type { WritingModel } from '../../content/writing.ts';
import { checkWriting, type WritingHint } from '../../domain/writing-check.ts';
import { localizeContent } from '../i18n/content.ts';
import { t } from '../i18n/index.ts';
import { RichText } from './RichText.tsx';
import { Card, No } from './ui.tsx';

function Row({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <span className={ok ? 'mt-0.5 text-success' : 'mt-0.5 text-sand-strong dark:text-sand'}>
        {ok ? <LuCheck aria-hidden /> : <LuCircleDashed aria-hidden />}
        <span className="sr-only">{ok ? t('erkannt') : t('nicht erkannt')}: </span>
      </span>
      <div>{children}</div>
    </li>
  );
}

/** Item that only the learner can judge. */
function OwnItem({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <li>
      <label className="flex min-h-11 items-center gap-2">
        <input type="checkbox" checked={done} onChange={() => setDone((x) => !x)} />
        <span>
          <RichText text={text} />
        </span>
      </label>
    </li>
  );
}

function reason(h: WritingHint): string {
  if (h.kind === 'second') return t('Beginnt der Satz mit einer Zeit oder einem Adverb, kommt danach zuerst das Verb.');
  if (h.kind === 'clause') return course().id === 'de' ? t('Im Nebensatz steht das Verb am Ende.') : t('Im Nebensatz steht die Verneinung vor dem Verb.');
  if (h.kind === 'noun') return t('Nomen beginnen mit einem großen Buchstaben.');
  if (h.kind === 'start') return t('Der Satz beginnt mit einem kleinen Buchstaben.');
  return t('Sehr langer Satz ({0} Wörter) – fehlt ein Punkt?', { 0: h.words });
}

export function WritingCheckPanel({ text, model }: { text: string; model: WritingModel | null }) {
  const top = useRef<HTMLDivElement | null>(null);
  // On a phone the result is below the form
  useEffect(() => {
    top.current?.scrollIntoView({ block: 'start' });
  }, []);
  const r = checkWriting(text, course().id, model);
  const checklist = model ? localizeContent(model).checklist : [];
  const own = r.items.flatMap((x, i) => (x.ok === null ? [i] : []));
  return (
    <Card data-testid="writing-check">
      <div ref={top} className="writing-top" />
      <h2 className="mb-2 font-semibold">{t('Prüfliste für deinen Text')}</h2>
      <ul className="space-y-2 text-sm">
        <Row ok={r.longEnough}>
          {r.target === null
            ? t('{0} Wörter', { 0: r.words })
            : r.longEnough
              ? t('Länge: {0} Wörter – passt (Mustertext: {1}).', { 0: r.words, 1: r.target })
              : t('Länge: {0} Wörter – der Mustertext hat {1}. Schreib noch etwas mehr.', { 0: r.words, 1: r.target })}
        </Row>
        {r.items.map((x, i) =>
          x.ok === null ? null : (
            <Row key={i} ok={x.ok}>
              <RichText text={checklist[i] ?? ''} />
              <span className="block text-xs text-forest-soft dark:text-night-muted">
                {x.ok ? <>{t('gefunden: ')}<No>{x.found}</No></> : t('nicht erkannt – fehlt es, oder steht es mit anderen Worten da?')}
              </span>
            </Row>
          ),
        )}
        {r.hints.length ? null : <Row ok>{t('Satzanfänge und Verbstellung: nichts Auffälliges gefunden.')}</Row>}
      </ul>
      {r.hints.length ? (
        <div className="mt-4" data-testid="writing-hints">
          <h3 className="mb-2 font-semibold">{t('Sieh dir das noch einmal an')}</h3>
          <ul className="space-y-3 text-sm">
            {r.hints.slice(0, 8).map((h, i) => (
              <li key={i}>
                <p>
                  <No>„{h.found}“</No>
                  {'better' in h && h.better ? <> → <No className="font-medium text-success">{h.better}</No></> : null}
                </p>
                <p className="text-forest-soft dark:text-night-muted">{reason(h)}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {own.length ? (
        <div className="mt-4">
          <h3 className="mb-1 font-semibold">{t('Das prüfst du selbst')}</h3>
          <ul className="text-sm">
            {own.map((i) => (
              <OwnItem key={`${model?.id}-${i}`} text={checklist[i] ?? ''} />
            ))}
          </ul>
        </div>
      ) : null}
      <p className="mt-4 flex items-start gap-2 text-xs text-forest-soft dark:text-night-muted">
        <LuInfo className="mt-0.5 shrink-0" aria-hidden />
        <span>{t('Die App prüft hier nur mit einfachen Regeln. Sie findet nicht alle Fehler, und ein Hinweis kann auch einmal danebenliegen.')}</span>
      </p>
    </Card>
  );
}
