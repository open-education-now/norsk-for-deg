/** Rendering of texts with light markup (see domain/rich-text.ts). */
import type { ReactNode } from 'react';
import { parseRich, type RichNode } from '../../domain/rich-text.ts';

function render(nodes: RichNode[], keyPrefix = ''): ReactNode[] {
  return nodes.map((n, i) => {
    const key = `${keyPrefix}${i}`;
    if (n.t === 'text') return n.v;
    if (n.t === 'term')
      return (
        <span key={key} className="rounded-sm bg-fjord/10 px-0.5 font-semibold text-fjord-strong [box-decoration-break:clone] dark:bg-sage/15 dark:text-sage">
          {n.v}
        </span>
      );
    if (n.t === 'label')
      return (
        <strong key={key} className={n.tone === 'warn' ? 'font-semibold text-sand-strong dark:text-sand' : 'font-semibold text-fjord-strong dark:text-sage'}>
          {n.v}
        </strong>
      );
    return (
      <strong key={key} className="font-semibold text-forest dark:text-night-text">
        {render(n.c, `${key}-`)}
      </strong>
    );
  });
}

export function RichText({ text }: { text: string }) {
  return <>{render(parseRich(text))}</>;
}
