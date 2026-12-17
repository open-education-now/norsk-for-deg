/**
 * „Norge kort fortalt“ (0.26.0): history and culture of Norway in bite-sized pieces – timeline, flip cards
 * „typisch norsk“, the five parts of the country arranged like a map, the year in Norway, famous people,
 * numbers and a small quiz in Norwegian. Every Norwegian word/sentence can be read aloud (recordings in the phone app).
 * 0.26.1: the chapters are drop-down sections (owner's request), the open ones are remembered per device.
 */
import { course } from '../../course/current.ts';
import { useState, type ReactNode } from 'react';
import { Landscape } from '../components/Landscape.tsx';
import { useScene } from '../lib/scene.ts';
import type { IconType } from 'react-icons';
import {
  LuCalendarDays,
  LuChevronDown,
  LuChevronsDown,
  LuChevronsUp,
  LuChurch,
  LuCircleHelp,
  LuCrown,
  LuEgg,
  LuFlag,
  LuFlame,
  LuFuel,
  LuGift,
  LuGlobe,
  LuHandshake,
  LuHash,
  LuHeart,
  LuHourglass,
  LuLayers,
  LuLeaf,
  LuMap,
  LuMapPin,
  LuPartyPopper,
  LuRotateCcw,
  LuSailboat,
  LuScrollText,
  LuShield,
  LuSkull,
  LuSnowflake,
  LuSun,
  LuTentTree,
  LuUsers,
  LuVote,
} from 'react-icons/lu';
import type { CultureCard, Fact, MomentIcon, Person, Region, Station, StationIcon, YearMoment } from '../../content/kultur.ts';
import { errorMessage } from '../lib/api.ts';
import { useNightTime } from '../lib/daytime.ts';
import { cx } from '../lib/format.ts';
import { useApi, useDocumentTitle, useWideScreen } from '../lib/hooks.ts';
import { checkAnswers, ExamQuestions, type CheckResult, type PublicQuestion } from '../components/ExamQuestions.tsx';
import { Alert, Badge, Button, Card, ErrorBlock, No, SpeakButton, Spinner } from '../components/ui.tsx';
import { t } from '../i18n/index.ts';

interface CultureData {
  timeline: Station[];
  culture: CultureCard[];
  regions: Region[];
  year: YearMoment[];
  people: Person[];
  facts: Fact[];
  quiz: PublicQuestion[];
}

const STATION_ICONS: Record<StationIcon, IconType> = {
  ice: LuSnowflake,
  ship: LuSailboat,
  crown: LuCrown,
  church: LuChurch,
  skull: LuSkull,
  handshake: LuHandshake,
  scroll: LuScrollText,
  flag: LuFlag,
  vote: LuVote,
  shield: LuShield,
  fuel: LuFuel,
  globe: LuGlobe,
  heart: LuHeart,
};
const MOMENT_ICONS: Record<MomentIcon, IconType> = { snow: LuSnowflake, 'sun-flag': LuSun, egg: LuEgg, flag: LuFlag, flame: LuFlame, tent: LuTentTree, leaf: LuLeaf, gift: LuGift, mask: LuPartyPopper };

type ChapterId = 'zeit' | 'typisch' | 'regionen' | 'jahr' | 'koepfe' | 'zahlen' | 'quiz';
/** The seven chapters as drop-down sections (0.26.1); the count is shown next to the title. */
const CHAPTERS: { id: ChapterId; icon: IconType; title: string; text: string; count: (d: CultureData) => string }[] = [
  { id: 'zeit', icon: LuHourglass, title: 'Zeitreise', text: 'Von der Eiszeit bis heute – jede Station mit einem Wort zum Mitnehmen.', count: (d) => t('{0} Stationen', { 0: d.timeline.length }) },
  { id: 'typisch', icon: LuLayers, title: course().id === 'de' ? 'Typisch deutsch' : 'Typisch norsk', text: 'Dreh die Karten um: Was steckt hinter den Wörtern, die du in Norwegen ständig hörst?', count: (d) => t('{0} Karten', { 0: d.culture.length }) },
  { id: 'regionen', icon: LuMap, title: 'Fünf Landesteile', text: 'Von Nord nach Süd – angeordnet wie auf der Landkarte. Und so klingt es dort.', count: (d) => t('{0} Landesteile', { 0: d.regions.length }) },
  { id: 'jahr', icon: LuCalendarDays, title: 'Ein Jahr in Norwegen', text: 'Die Feste und Zeiten, über die alle reden – von der Dunkelzeit bis Heiligabend.', count: (d) => t('{0} Zeiten', { 0: d.year.length }) },
  { id: 'koepfe', icon: LuUsers, title: 'Köpfe, die man kennt', text: 'Acht Menschen, über die in Norwegen jedes Kind etwas weiß.', count: (d) => t('{0} Köpfe', { 0: d.people.length }) },
  { id: 'zahlen', icon: LuHash, title: 'Norwegen in Zahlen', text: 'Gerundet, damit man sie sich merken kann.', count: (d) => t('{0} Zahlen', { 0: d.facts.length }) },
  { id: 'quiz', icon: LuCircleHelp, title: 'Weißt du es noch?', text: 'Teste dich – und lerne nebenbei Norwegisch.', count: (d) => t('{0} Fragen', { 0: d.quiz.length }) },
];

/** Which chapters are open – remembered per device (all closed at first: a calm overview). */
const OPEN_KEY = `${course().storage.prefix}.kultur.offen`;
function loadOpen(): ChapterId[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(OPEN_KEY) ?? '[]') as unknown;
    return Array.isArray(v) ? (v.filter((x) => CHAPTERS.some((c) => c.id === x)) as ChapterId[]) : [];
  } catch {
    return [];
  }
}
function saveOpen(ids: ChapterId[]): void {
  try {
    window.localStorage.setItem(OPEN_KEY, JSON.stringify(ids));
  } catch {
    /* without storage only for this visit */
  }
}

/** Drop-down chapter: header with number, icon, title, short text and count; the content stays mounted (quiz answers survive closing). */
function Chapter({ n, chapter, count, open, onToggle, children }: { n: number; chapter: (typeof CHAPTERS)[number]; count: string; open: boolean; onToggle: () => void; children: ReactNode }) {
  const Icon = chapter.icon;
  const panelId = `kultur-panel-${chapter.id}`;
  return (
    <section id={`kultur-${chapter.id}`} className={cx('scroll-mt-24 rounded-2xl border bg-paper/70 transition-colors dark:bg-night-card/50', open ? 'border-fjord dark:border-fjord' : 'border-line dark:border-night-line')} data-testid={`chapter-${chapter.id}`}>
      <h2>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex w-full items-center gap-3 rounded-2xl px-4 py-4 text-left hover:bg-sage-soft/50 focus-visible:outline-3 sm:gap-4 sm:px-5 dark:hover:bg-night-line/50"
        >
          <span className={cx('grid h-11 w-11 shrink-0 place-items-center rounded-full', open ? 'bg-fjord-strong text-white' : 'bg-sage text-fjord-strong dark:bg-night-line dark:text-sage')} aria-hidden>
            <Icon className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold uppercase tracking-widest text-fjord-strong dark:text-sage">{t('Kapitel {0}', { 0: n })} · {count}</span>
            <span className="block font-display text-lg font-semibold sm:text-xl">{t(chapter.title)}</span>
            <span className="block text-sm text-forest-soft dark:text-night-muted">{t(chapter.text)}</span>
          </span>
          <LuChevronDown className={cx('h-5 w-5 shrink-0 text-forest-soft transition-transform motion-reduce:transition-none dark:text-night-muted', open && 'rotate-180')} aria-hidden />
        </button>
      </h2>
      <div id={panelId} hidden={!open} className="min-w-0 px-4 pb-5 pt-1 sm:px-5">
        {children}
      </div>
    </section>
  );
}

/** Norwegian word or sentence with read-aloud button. */
function Say({ no, className }: { no: string; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1', className)}>
      <No className="font-medium">{no}</No>
      <SpeakButton text={no} />
    </span>
  );
}

/** German course: the landscape of the overview, without the feasts. */
function GermanHero() {
  const scene = useScene();
  const wide = useWideScreen();
  const night = document.documentElement.classList.contains('dark') || scene.time === 'night' || scene.time === 'evening';
  return (
    <div className={cx('kultur-hero mb-6', night && 'is-night')} data-testid="kultur-hero">
      <Landscape scene={{ ...scene, time: night ? 'night' : scene.time, feast: null }} narrow={!wide} />
      <div className="kultur-hero-text">
        <p className="text-xs font-semibold uppercase tracking-widest">{t('Geschichte & Kultur')}</p>
        <h1 lang="de" className="font-display text-3xl font-semibold sm:text-4xl">Deutschland – kurz erzählt</h1>
        <p className="mt-1 max-w-xl text-sm sm:text-base">{t('Vierzig Jahrtausende, fünf Landesteile und jede Menge Brot – kurz erklärt, mit den wichtigsten Wörtern zum Anhören.')}</p>
      </div>
    </div>
  );
}

/** Fjord landscape; at night with northern lights. */
function Hero() {
  return course().id === 'de' ? <GermanHero /> : <NorwegianHero />;
}
function NorwegianHero() {
  const night = useNightTime();
  return (
    <div className={cx('kultur-hero mb-6', night && 'is-night')} data-testid="kultur-hero">
      <svg viewBox="0 0 800 260" role="img" aria-label={night ? t('Fjordlandschaft mit Nordlicht') : t('Fjordlandschaft mit Sonne')} preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="kultur-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={night ? '#0f1a17' : '#cfdccf'} />
            <stop offset="1" stopColor={night ? '#24382f' : '#f7f6f2'} />
          </linearGradient>
          <linearGradient id="kultur-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={night ? '#1d2d27' : '#8fa99b'} />
            <stop offset="1" stopColor={night ? '#121c18' : '#648675'} />
          </linearGradient>
        </defs>
        <rect width="800" height="260" fill="url(#kultur-sky)" />
        {night ? (
          <g className="kultur-aurora" fill="none" strokeLinecap="round">
            <path d="M-20 70 C 120 20, 260 110, 400 50 S 680 20, 820 70" stroke="#7fd6a8" strokeWidth="16" opacity="0.55" />
            <path d="M-20 95 C 150 50, 300 130, 440 80 S 700 50, 820 100" stroke="#5fb8c9" strokeWidth="9" opacity="0.45" />
            <path d="M60 60 C 200 15, 330 90, 520 35" stroke="#b7e8c6" strokeWidth="4" opacity="0.6" />
            {[[90, 30], [210, 50], [330, 22], [470, 40], [600, 18], [720, 45], [160, 90], [650, 85]].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" fill="#f7f6f2" stroke="none" />
            ))}
          </g>
        ) : (
          <circle cx="640" cy="70" r="34" fill="#c9a789" opacity="0.85" />
        )}
        <path d="M0 190 L80 160 L150 176 L230 150 L330 190 L360 210 L0 210 Z" fill={night ? '#2e4339' : '#9db3a5'} />
        <path d="M480 160 L560 70 L620 120 L700 50 L800 130 L800 210 L470 210 Z" fill={night ? '#2e4339' : '#9db3a5'} />
        <path d="M556 74 L560 70 L578 92 L566 88 Z M696 54 L700 50 L716 70 L706 68 Z" fill="#f7f6f2" opacity="0.9" />
        <path d="M0 205 L120 176 L200 192 L300 170 L390 205 Z" fill={night ? '#22332c' : '#648675'} />
        <path d="M430 200 L520 140 L600 180 L690 115 L800 175 L800 210 L420 210 Z" fill={night ? '#22332c' : '#648675'} />
        <rect y="200" width="800" height="60" fill="url(#kultur-water)" />
        {[[120, 222, 90], [420, 236, 140], [640, 218, 70], [250, 248, 60]].map(([x, y, w]) => (
          <line key={`${x}-${y}`} x1={x} y1={y} x2={(x ?? 0) + (w ?? 0)} y2={y} stroke="#f7f6f2" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
        ))}
        <g transform="translate(360 205)">
          <path d="M0 0 L60 0 L52 10 L8 10 Z" fill={night ? '#c9a789' : '#7d5a3c'} />
          <path d="M30 -32 L30 0 M30 -30 L48 -4 L30 -4" stroke={night ? '#e9ece7' : '#283b34'} strokeWidth="2" fill={night ? '#e9ece7' : '#fdfcfa'} />
        </g>
      </svg>
      <div className="kultur-hero-text">
        <p className="text-xs font-semibold uppercase tracking-widest">{t('Geschichte & Kultur')}</p>
        <h1 lang={course().tag} className="font-display text-3xl font-semibold sm:text-4xl">Norge – kort fortalt</h1>
        <p className="mt-1 max-w-xl text-sm sm:text-base">{t('Elf Jahrtausende, fünf Landesteile und jede Menge „kos“ – kurz erklärt, mit den wichtigsten Wörtern zum Anhören.')}</p>
      </div>
    </div>
  );
}

function Timeline({ stations }: { stations: Station[] }) {
  return (
    <ol className="timeline space-y-5" data-testid="kultur-timeline">
      {stations.map((s) => {
        const Icon = STATION_ICONS[s.icon];
        return (
          <li key={s.id} className="timeline-item">
            <span className="timeline-dot" aria-hidden>
              <Icon className="h-5 w-5" />
            </span>
            <Card as="article" className="space-y-2">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-display text-2xl font-semibold tabular-nums text-fjord-strong dark:text-sage">{s.year}</span>
                <Badge tone="outline">{s.era}</Badge>
              </div>
              <h3 className="font-semibold">{s.title}</h3>
              <p className="text-sm leading-relaxed text-forest-soft dark:text-night-muted">{s.text}</p>
              <p className="flex flex-wrap items-center gap-2 rounded-lg bg-sage-soft/70 px-3 py-1.5 text-sm dark:bg-night-line/60">
                <span className="text-xs font-semibold uppercase tracking-wide text-fjord-strong dark:text-sage">{t('Wort')}</span>
                <Say no={s.word.no} />
                <span className="text-forest-soft dark:text-night-muted">= {s.word.de}</span>
              </p>
            </Card>
          </li>
        );
      })}
    </ol>
  );
}

function FlipCard({ card }: { card: CultureCard }) {
  const [flipped, setFlipped] = useState(false);
  const long = card.no.length > 24;
  return (
    <li className={cx('flip-card', flipped && 'is-flipped')} data-testid={`flip-${card.id}`}>
      <div className="flip-inner">
        <div className="flip-face relative flex flex-col overflow-hidden rounded-2xl border border-line bg-paper p-4 shadow-soft dark:border-night-line dark:bg-night-card" inert={flipped}>
          <span lang={course().tag} className="flip-watermark" aria-hidden>{card.no[0]}</span>
          <button type="button" className="relative flex flex-1 flex-col items-start rounded-lg pr-8 text-left focus-visible:outline-3" onClick={() => setFlipped(true)} aria-label={t('{0} – umdrehen für die Erklärung', { 0: card.no })}>
            <span lang={course().tag} className={cx('font-display font-semibold text-fjord-strong dark:text-sage', long ? 'text-lg' : 'text-2xl')}>{card.no}</span>
            <span className="mt-1 text-sm text-forest-soft dark:text-night-muted">{card.de}</span>
            <span className="mt-auto pt-4 text-xs font-medium text-fjord-strong dark:text-sage">{t('Tippen zum Umdrehen')} ↻</span>
          </button>
          <div className="absolute right-3 top-3">
            <SpeakButton text={card.no} />
          </div>
        </div>
        <div className="flip-face flip-back flex flex-col gap-2 rounded-2xl border border-fjord bg-sage-soft p-4 text-sm dark:border-fjord dark:bg-night-line" inert={!flipped}>
          <p className="leading-relaxed">{card.text}</p>
          <p className="flex flex-wrap items-center gap-1">
            <Say no={card.example.no} />
            <span className="text-forest-soft dark:text-night-muted">– {card.example.de}</span>
          </p>
          {card.tip ? <p className="rounded-lg bg-paper/70 px-2 py-1 text-xs dark:bg-night/60">💡 {card.tip}</p> : null}
          <button type="button" className="mt-auto inline-flex items-center gap-1 self-start rounded text-xs font-medium text-fjord-strong underline-offset-2 hover:underline focus-visible:outline-3 dark:text-sage" onClick={() => setFlipped(false)}>
            <LuRotateCcw className="h-3.5 w-3.5" aria-hidden /> {t('Zurück zur Vorderseite')}
          </button>
        </div>
      </div>
    </li>
  );
}

function RegionMap({ regions }: { regions: Region[] }) {
  return (
    <div className="region-map" data-testid="kultur-regions">
      <div className="region-compass flex items-center justify-center rounded-2xl border border-dashed border-line p-4 dark:border-night-line" aria-hidden>
        <svg viewBox="0 0 120 120" className="h-36 w-36">
          <circle cx="60" cy="60" r="44" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
          <path d="M60 12 L68 60 L60 108 L52 60 Z" className="fill-fjord" opacity="0.9" />
          <path d="M12 60 L60 52 L108 60 L60 68 Z" className="fill-sand" opacity="0.8" />
          {(course().id === 'de' ? [['N', 60, 8], ['S', 60, 118], ['W', 4, 64], ['O', 116, 64]] : [['N', 60, 8], ['S', 60, 118], ['V', 4, 64], ['Ø', 116, 64]]).map(([l, x, y]) => (
            <text key={l as string} x={x as number} y={y as number} textAnchor="middle" className="fill-current" fontSize="12" fontWeight="700">{l as string}</text>
          ))}
        </svg>
      </div>
      <p className="region-compass-legend text-xs text-forest-soft dark:text-night-muted">
        <span lang={course().tag}>{course().id === 'de' ? 'Norden · Süden · Osten · Westen' : 'nord · sør · øst · vest'}</span> = {t('Norden · Süden · Osten · Westen')}
      </p>
      {regions.map((r) => (
        <Card key={r.id} as="article" className={cx('space-y-2', `region-${r.id}`)}>
          <div className="flex items-center justify-between gap-2">
            <h3 lang={course().tag} className="font-display text-xl font-semibold">{r.name}</h3>
            <Badge tone="green">{r.direction}</Badge>
          </div>
          <p className="text-sm leading-relaxed text-forest-soft dark:text-night-muted">{r.text}</p>
          <p className="rounded-lg border-l-4 border-sand bg-sand-soft/60 px-3 py-1.5 text-sm dark:bg-sand/10">🗣 {r.sound}</p>
          <p className="flex flex-wrap gap-1.5">
            {r.sights.map((s) => (
              <span key={s} lang={course().tag} className="inline-flex items-center gap-1 rounded-full bg-sage px-2.5 py-0.5 text-xs dark:bg-night-line">
                <LuMapPin className="h-3 w-3" aria-hidden /> {s}
              </span>
            ))}
          </p>
          <p className="flex flex-wrap items-center gap-1 text-sm">
            <Say no={r.phrase.no} />
            <span className="text-forest-soft dark:text-night-muted">– {r.phrase.de}</span>
          </p>
        </Card>
      ))}
    </div>
  );
}

function YearStrip({ moments }: { moments: YearMoment[] }) {
  return (
    <ol className="year-strip" data-testid="kultur-year">
      {moments.map((m) => {
        const Icon = MOMENT_ICONS[m.icon];
        return (
          <li key={m.id} className="flex flex-col gap-2 rounded-2xl border border-line bg-paper p-4 shadow-soft dark:border-night-line dark:bg-night-card">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sand-soft text-sand-strong dark:bg-sand/15 dark:text-sand" aria-hidden>
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-sm font-semibold">{m.when}</span>
            </div>
            <Say no={m.no} className="text-lg" />
            <span className="text-xs text-forest-soft dark:text-night-muted">{m.de}</span>
            <p className="text-sm leading-relaxed">{m.text}</p>
          </li>
        );
      })}
    </ol>
  );
}

function People({ people }: { people: Person[] }) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" data-testid="kultur-people">
      {people.map((p, i) => (
        <Card key={p.id} as="li" className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <span className={cx('flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-display text-lg font-semibold text-white', i % 3 === 0 ? 'bg-fjord-strong' : i % 3 === 1 ? 'bg-sand-strong' : 'bg-forest')} aria-hidden>
              {p.name.split(' ').map((x) => x[0]).join('')}
            </span>
            <div className="min-w-0">
              <h3 lang={course().tag} className="font-semibold">{p.name}</h3>
              <p className="text-xs text-forest-soft dark:text-night-muted">{p.role} · {p.years}</p>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-forest-soft dark:text-night-muted">{p.text}</p>
          <p className="mt-auto text-sm">
            <Say no={p.line.no} />
            <span className="block text-xs text-forest-soft dark:text-night-muted">{p.line.de}</span>
          </p>
        </Card>
      ))}
    </ul>
  );
}

function Facts({ facts }: { facts: Fact[] }) {
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4" data-testid="kultur-facts">
      {facts.map((f) => (
        <li key={f.label} className="rounded-2xl bg-forest p-4 text-snow dark:bg-night-line dark:text-night-text">
          <p className="whitespace-nowrap font-display text-2xl font-semibold tabular-nums sm:text-3xl">{f.value}</p>
          <p className="mt-1 font-medium">{f.label}</p>
          <p className="text-xs opacity-80">{f.note}</p>
        </li>
      ))}
    </ul>
  );
}

function Quiz({ questions }: { questions: PublicQuestion[] }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [results, setResults] = useState<Record<string, CheckResult> | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const right = results ? questions.filter((q) => results[q.id]?.correct).length : 0;
  const verdict = right === questions.length ? t('Fantastisk! Du kennst Norwegen richtig gut.') : right >= questions.length * 0.6 ? t('Bra jobba! Du weißt schon eine Menge.') : t('Lies dich oben noch einmal durch – beim nächsten Mal klappt es besser.');
  return (
    <Card className="space-y-4" data-testid="kultur-quiz">
      <p className="text-sm text-forest-soft dark:text-night-muted">{t('Acht Fragen auf Norwegisch – alles, was du brauchst, steht weiter oben.')}</p>
      <ExamQuestions questions={questions} answers={answers} results={results} onAnswer={(q, i) => setAnswers((a) => ({ ...a, [q]: i }))} />
      {err ? <Alert tone="danger">{err}</Alert> : null}
      {results ? (
        <div className="space-y-2 rounded-xl bg-sage-soft p-4 dark:bg-night-line">
          <p className="font-display text-2xl font-semibold">{t('{0} von {1} richtig', { 0: right, 1: questions.length })}</p>
          <p className="text-sm">{verdict}</p>
          <Button variant="secondary" size="sm" icon={LuRotateCcw} onClick={() => { setResults(null); setAnswers({}); }}>{t('Noch einmal')}</Button>
        </div>
      ) : (
        <Button
          loading={busy}
          disabled={Object.keys(answers).length === 0}
          onClick={() => {
            setBusy(true);
            setErr('');
            void checkAnswers(questions, answers)
              .then(setResults)
              .catch((e) => setErr(errorMessage(e)))
              .finally(() => setBusy(false));
          }}
        >
          {t('Antworten prüfen')}
        </Button>
      )}
    </Card>
  );
}

export function CulturePage() {
  useDocumentTitle('Kultur');
  const { data, error, loading, reload } = useApi<CultureData>('/api/kultur');
  const [open, setOpen] = useState<ChapterId[]>(loadOpen);
  const update = (ids: ChapterId[]): void => {
    setOpen(ids);
    saveOpen(ids);
  };
  const toggle = (id: ChapterId): void => update(open.includes(id) ? open.filter((x) => x !== id) : [...open, id]);
  const setAll = (on: boolean): void => update(on ? CHAPTERS.map((c) => c.id) : []);
  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBlock error={error} onRetry={reload} />;
  if (!data) return null;
  const content: Record<ChapterId, ReactNode> = {
    zeit: <Timeline stations={data.timeline} />,
    typisch: (
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data.culture.map((c) => (
          <FlipCard key={c.id} card={c} />
        ))}
      </ul>
    ),
    regionen: <RegionMap regions={data.regions} />,
    jahr: <YearStrip moments={data.year} />,
    koepfe: <People people={data.people} />,
    zahlen: <Facts facts={data.facts} />,
    quiz: <Quiz questions={data.quiz} />,
  };
  return (
    <>
      <Hero />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-forest-soft dark:text-night-muted">{t('Sieben Kapitel – tippe auf ein Kapitel, um es aufzuklappen.')}</p>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" icon={LuChevronsDown} onClick={() => setAll(true)} disabled={open.length === CHAPTERS.length}>{t('Alle aufklappen')}</Button>
          <Button variant="ghost" size="sm" icon={LuChevronsUp} onClick={() => setAll(false)} disabled={open.length === 0}>{t('Alle zuklappen')}</Button>
        </div>
      </div>
      <div className="space-y-3">
        {CHAPTERS.map((c, i) => (
          <Chapter key={c.id} n={i + 1} chapter={c} count={c.count(data)} open={open.includes(c.id)} onToggle={() => toggle(c.id)}>
            {content[c.id]}
          </Chapter>
        ))}
      </div>
    </>
  );
}
