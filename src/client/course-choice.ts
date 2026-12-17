/** First start: which language do you want to learn? Plain DOM – no course and no interface language are known yet. */
import { COURSE_KEY } from '../course/current.ts';
import type { CourseId } from '../course/types.ts';

const SVG = 'http://www.w3.org/2000/svg';
/** Stripes and crosses of the flags: [path, colour]. */
const FLAG: Record<CourseId, { box: string; parts: [string, string][] }> = {
  de: { box: '0 0 5 3', parts: [['M0 0h5v1H0z', '#000'], ['M0 1h5v1H0z', '#D00'], ['M0 2h5v1H0z', '#FFCE00']] },
  no: { box: '0 0 22 16', parts: [['M0 0h22v16H0z', '#BA0C2F'], ['M6 0h4v16H6zM0 6h22v4H0z', '#fff'], ['M7 0h2v16H7zM0 7h22v2H0z', '#00205B']] },
};
const CHOICES: { id: CourseId; name: string; en: string; other: string; otherLang: string }[] = [
  { id: 'de', name: 'Deutsch für Dich', en: 'Learn German', other: 'Lær tysk', otherLang: 'nb' },
  { id: 'no', name: 'Norsk for Deg', en: 'Learn Norwegian', other: 'Norwegisch lernen', otherLang: 'de' },
];

function el(tag: string, text = '', attrs: Record<string, string> = {}, children: Node[] = []): HTMLElement {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  e.append(...children);
  return e;
}
function flag(id: CourseId): HTMLElement {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', FLAG[id].box);
  svg.setAttribute('aria-hidden', 'true');
  for (const [d, fill] of FLAG[id].parts) {
    const p = document.createElementNS(SVG, 'path');
    p.setAttribute('d', d);
    p.setAttribute('fill', fill);
    svg.append(p);
  }
  return el('span', '', { class: 'course-flag' }, [svg]);
}
const dot = (): Text => document.createTextNode(' · ');

export function chooseCourse(root: HTMLElement): Promise<CourseId> {
  document.title = 'Vennskap – Learn together';
  if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) document.documentElement.classList.add('dark');
  return new Promise((resolve) => {
    const main = el('main', '', { class: 'course-choice' });
    const choose = (id: CourseId): void => {
      try {
        window.localStorage.setItem(COURSE_KEY, id);
      } catch {
        /* then the question comes again next time */
      }
      main.remove();
      resolve(id);
    };
    const list = CHOICES.map((c) => {
      const button = el('button', '', { type: 'button', 'data-testid': `choose-course-${c.id}` }, [
        flag(c.id),
        el('span', '', {}, [
          el('strong', c.name, { lang: c.id === 'de' ? 'de' : 'nb' }),
          el('small', '', {}, [el('span', c.en, { lang: 'en' }), dot(), el('span', c.other, { lang: c.otherLang })]),
        ]),
      ]);
      button.addEventListener('click', () => choose(c.id));
      return el('li', '', {}, [button]);
    });
    main.append(
      el('h1', 'Which language do you want to learn?', { lang: 'en' }),
      el('p', '', {}, [el('span', 'Hvilket språk vil du lære?', { lang: 'nb' }), dot(), el('span', 'Welche Sprache möchtest du lernen?', { lang: 'de' })]),
      el('ul', '', {}, list),
      el('p', 'You can switch at any time. Each course keeps its own progress.', { lang: 'en' }),
    );
    root.append(main);
  });
}
