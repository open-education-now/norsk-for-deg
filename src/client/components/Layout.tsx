/**
 * App frame with a permanent desktop sidebar (UX-02), collapsible on small screens.
 * In a study session, the placement test and the welcome flow: focus mode without sidebar.
 */
import { course } from '../../course/current.ts';
import { PrivacyLink } from '../pages/Privacy.tsx';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { IconType } from 'react-icons';
import { LuCastle, LuScrollText, LuGraduationCap,
  LuBookOpen,
  LuChartLine,
  LuChevronDown,
  LuChevronUp,
  LuHeadphones,
  LuArrowLeft,
  LuHouse,
  LuLanguages,
  LuLogOut,
  LuMenu,
  LuMic,
  LuMountain,
  LuNewspaper,
  LuNotebookPen,
  LuPenLine,
  LuRoute,
  LuSettings,
  LuSparkles,
  LuX,
} from 'react-icons/lu';
import { goBack, Link } from '../lib/router.tsx';
import { cx } from '../lib/format.ts';
import { useApp } from '../app-context.ts';
import { BrandMark } from './BrandMark.tsx';
import { CourseSwitch } from './CourseSwitch.tsx';
import { LanguageSwitch } from './LanguageSwitch.tsx';
import { ThemeSwitch } from './ThemeSwitch.tsx';
import { useApi } from '../lib/hooks.ts';
import { useFocusTrap } from '../lib/focus-trap.ts';
import { useKeyboardOpen } from '../lib/keyboard.ts';
import { t } from '../i18n/index.ts';
import { FULL_MENU_FROM, inShortMenu, isBeginner, lastCounts, menuOpened, rememberCounts, setMenuOpened, type Counts } from '../lib/menu.ts';

interface NavItem {
  to: string;
  label: string;
  /** Short form for the bar at the bottom on phones (otherwise label). */
  short?: string;
  icon: IconType;
  status?: 'teilweise' | 'geplant';
  match?: (p: string) => boolean;
  /** Counter from /api/nav-counts (e.g. due cards). */
  count?: 'dueCards' | 'openErrors';
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

/**
 * Menu in groups (0.12.0): first learning, then the skills – from understanding (reading, listening)
 * to one's own speaking and writing –, then free practice and the evaluation.
 */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Lernen',
    items: [
      { to: '/', label: 'Übersicht', icon: LuHouse, match: (p) => p === '/' || p.startsWith('/sitzung') },
      { to: '/pfad', label: 'Lernpfad', short: 'Pfad', icon: LuRoute, match: (p) => p.startsWith('/pfad') || p.startsWith('/lektion') },
    ],
  },
  {
    label: 'Üben',
    items: [
      { to: '/wortschatz', label: 'Wortschatz', icon: LuLanguages, count: 'dueCards' },
      { to: '/grammatik', label: 'Grammatik', icon: LuBookOpen },
      { to: '/lesen', label: 'Lesen', icon: LuNewspaper },
      { to: '/hoeren', label: 'Hören', icon: LuHeadphones },
      { to: '/sprechen', label: 'Sprechen', icon: LuMic },
      { to: '/schreiben', label: 'Schreiben', icon: LuPenLine },
    ],
  },
  {
    label: 'Anwenden',
    items: [
      { to: '/tutor', label: 'KI-Tutor', icon: LuSparkles },
      { to: '/norwegen', label: 'Norwegen', icon: course().id === 'de' ? LuCastle : LuMountain },
      // 0.26.0: history and culture, short and to the point
      { to: '/kultur', label: 'Kultur & Geschichte', short: 'Kultur', icon: LuScrollText },
      // 0.25.0: practice tests in the style of the official Norwegian test
      { to: '/norskprove', label: 'Norskprøve', icon: LuGraduationCap },
    ],
  },
  {
    label: 'Auswerten',
    items: [
      { to: '/fortschritt', label: 'Fortschritt', icon: LuChartLine },
      { to: '/fehlerjournal', label: 'Fehlerjournal', icon: LuNotebookPen, count: 'openErrors' },
    ],
  },
];

const SETTINGS_ITEM: NavItem = { to: '/einstellungen', label: 'Einstellungen', icon: LuSettings };

/** All menu entries (lint checks that each has a route). */
export const NAV: NavItem[] = [...NAV_GROUPS.flatMap((g) => g.items), SETTINGS_ITEM];

/** The four most common destinations for the bar at the bottom on phones. */
const MOBILE_TABS: NavItem[] = [NAV[0]!, NAV[1]!, NAV_GROUPS[2]!.items[0]!, NAV_GROUPS[1]!.items[0]!];
/** Without AI: quick access to „Hören“ (listening) instead of „KI-Tutor“ (0.16.0) */
const TABS_WITHOUT_AI: NavItem[] = [NAV[0]!, NAV[1]!, NAV.find((i) => i.to === '/hoeren') ?? NAV_GROUPS[1]!.items[0]!, NAV_GROUPS[1]!.items[0]!];

const isActive = (item: NavItem, path: string): boolean => (item.match ? item.match(path) : path.startsWith(item.to));

function CountBadge({ item, counts }: { item: NavItem; counts: Counts | null }) {
  const n = item.count && counts ? counts[item.count] : 0;
  if (!n) return null;
  const label = item.count === 'dueCards' ? (n === 1 ? t('1 Karte fällig') : t('{0} Karten fällig', { 0: n })) : n === 1 ? t('1 offener Fehler') : t('{0} offene Fehler', { 0: n });
  return (
    <span className="min-w-6 rounded-full bg-sand-soft px-1.5 py-0.5 text-center text-xs font-semibold text-sand-strong dark:bg-sand/15 dark:text-sand" title={label} aria-label={label}>
      {n > 99 ? '99+' : n}
    </span>
  );
}

function NavLink({ item, path, counts, large, onNavigate }: { item: NavItem; path: string; counts: Counts | null; large?: boolean; onNavigate?: () => void }) {
  const active = isActive(item, path);
  const Icon = item.icon;
  return (
    <Link
      to={item.to}
      ariaCurrent={active}
      {...(onNavigate ? { onClick: onNavigate } : {})}
      className={cx(
        // Large menu (phone): at least 44 px high for safe finger taps
        'relative flex items-center gap-3 rounded-xl px-3 text-sm transition-colors',
        large ? 'min-h-11 py-2.5' : 'nav-row py-2',
        active
          ? 'bg-sage font-semibold text-forest before:absolute before:inset-y-1.5 before:left-0 before:w-1 before:rounded-full before:bg-fjord-strong dark:bg-fjord/30 dark:text-night-text dark:before:bg-sage'
          : 'text-forest-soft hover:bg-sage-soft hover:text-forest dark:text-night-muted dark:hover:bg-night-line dark:hover:text-night-text',
      )}
    >
      <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden />
      <span className="flex-1">{t(item.label)}</span>
      <CountBadge item={item} counts={counts} />
      {item.status ? (
        <span className={cx('rounded-full px-2 py-0.5 text-xs font-medium', item.status === 'geplant' ? 'bg-sand-soft text-sand-strong dark:bg-sand/15 dark:text-sand' : 'border border-line text-forest-soft dark:border-night-line dark:text-night-muted')}>
          {item.status}
        </span>
      ) : null}
    </Link>
  );
}

function NavList({ path, counts, large, onNavigate }: { path: string; counts: Counts | null; large?: boolean; onNavigate?: () => void }) {
  const { me } = useApp();
  const [all, setAll] = useState(menuOpened);
  const beginner = isBeginner(counts);
  const short = beginner && !all;
  const groups = NAV_GROUPS.map((g) => ({ ...g, items: short ? g.items.filter((i) => inShortMenu(i.to, { active: isActive(i, path), aiConfigured: me.ai.configured })) : g.items })).filter((g) => g.items.length > 0);
  const hidden = NAV_GROUPS.flatMap((g) => g.items).length - groups.flatMap((g) => g.items).length;
  const toggle = (): void => {
    setMenuOpened(!all);
    setAll(!all);
  };
  return (
    <nav aria-label={t("Hauptnavigation")} className="space-y-5">
      {groups.map((g) => (
        <div key={g.label} data-tour={`group-${g.label}`}>
          {/* Group heading emphasised (0.14.2): bold, accent colour, divider; as a heading for screen readers */}
          <h2 className="season-accent mb-1.5 flex items-center gap-2 px-3 text-xs font-bold tracking-widest text-fjord-strong uppercase dark:text-sage">
            <span>{t(g.label)}</span>
            <span className="h-px flex-1 bg-line-strong/60 dark:bg-night-line-strong/70" aria-hidden />
          </h2>
          <ul className="space-y-0.5">
            {g.items.map((item) => (
              <li key={item.to}>
                <NavLink item={item} path={path} counts={counts} large={large} onNavigate={onNavigate} />
              </li>
            ))}
          </ul>
        </div>
      ))}
      {beginner ? (
        <div className="space-y-1">
          <button type="button" onClick={toggle} aria-expanded={all} data-testid="menu-all" className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-fjord-strong hover:bg-sage-soft dark:text-sage dark:hover:bg-night-line">
            {all ? <LuChevronUp className="h-[18px] w-[18px] shrink-0" aria-hidden /> : <LuChevronDown className="h-[18px] w-[18px] shrink-0" aria-hidden />}
            {all ? t('Weniger anzeigen') : t('Alle Bereiche anzeigen ({0})', { 0: hidden })}
          </button>
          {all ? null : <p className="px-3 text-xs text-forest-soft dark:text-night-muted">{t('Für den Anfang reicht das. Nach {0} Lektionen siehst du alles.', { 0: FULL_MENU_FROM })}</p>}
        </div>
      ) : null}
    </nav>
  );
}

/** Bar at the bottom on phones: four main destinations and „Mehr“ (more, opens the whole menu). */
function MobileTabBar({ path, counts, onMore }: { path: string; counts: Counts | null; onMore: () => void }) {
  const { me } = useApp();
  // 0.32.1: no bar while typing – it stuck out half cut off above the keyboard
  const typing = useKeyboardOpen();
  const tab = 'flex min-h-16 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-xs font-medium';
  return (
    <nav aria-label={t('Schnellzugriff')} className={cx('tab-bar fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-paper/95 safe-bottom backdrop-blur lg:hidden dark:border-night-line dark:bg-night-card/95', typing && 'is-typing')}>
      {(me.ai.configured ? MOBILE_TABS : TABS_WITHOUT_AI).map((item) => {
        const active = isActive(item, path);
        const Icon = item.icon;
        const n = item.count && counts ? counts[item.count] : 0;
        return (
          <Link key={item.to} to={item.to} ariaCurrent={active} className={cx(tab, active ? 'text-fjord-strong dark:text-sage' : 'text-forest-soft dark:text-night-muted')}>
            {/* 0.31.0: the open page is marked with a pill, not only by colour */}
            <span className={cx('relative rounded-full px-4 py-1 transition-colors', active && 'bg-sage dark:bg-fjord/40')}>
              <Icon className="h-5 w-5" aria-hidden />
              {n ? <span className="absolute top-0.5 right-2 h-2.5 w-2.5 rounded-full bg-sand-strong dark:bg-sand" aria-hidden /> : null}
            </span>
            {t(item.short ?? item.label)}
          </Link>
        );
      })}
      <button type="button" onClick={onMore} className={cx(tab, 'text-forest-soft dark:text-night-muted')} aria-label={t('Menü öffnen')}>
        <span className="px-4 py-1">
          <LuMenu className="h-5 w-5" aria-hidden />
        </span>
        {t('Mehr')}
      </button>
    </nav>
  );
}

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-3 rounded-xl px-2 py-1">
      <BrandMark className="h-9 w-9" />
      <span className="leading-tight">
        <span className="block font-display text-lg font-semibold whitespace-nowrap">{course().brand[0]} <span className="font-normal text-forest-soft dark:text-night-muted">{course().brand[1]}</span>
        </span>
      </span>
    </Link>
  );
}

/** Pages shown without sidebar (less distraction, more room on phones). */
export function isFocusPath(path: string): boolean {
  return path.startsWith('/sitzung/') || path.startsWith('/einstufung') || path.startsWith('/willkommen');
}

function FocusLayout({ path, children }: { path: string; children: ReactNode }) {
  const onboarding = path.startsWith('/willkommen');
  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-paper focus:px-3 focus:py-2">{t("Zum Inhalt springen")}</a>
      <header className="sticky top-0 z-30 border-b border-line bg-snow/90 safe-top backdrop-blur dark:border-night-line dark:bg-night/90">
        <div className="focus-header mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-2.5">
          <Brand />
          <div className="flex items-center gap-1">
            {onboarding ? null : (
              <Link to="/" className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 text-sm text-forest-soft hover:bg-sage-soft hover:text-forest dark:text-night-muted dark:hover:bg-night-line dark:hover:text-night-text">
                <LuArrowLeft className="h-4 w-4" aria-hidden />
                {/* On phones only the arrow – the text stays for screen readers */}
                <span className="sr-only sm:not-sr-only">{t("Zur Übersicht")}</span>
              </Link>
            )}
            <ThemeSwitch />
            <LanguageSwitch />
          </div>
        </div>
      </header>
      <main id="main" className="min-w-0 px-4 py-6 sm:px-8 lg:py-10">
        <div className="mx-auto max-w-6xl animate-fade-in">{children}</div>
      </main>
    </div>
  );
}

/** Parent page if there is no history within the app (e.g. link opened directly). */
function parentOf(path: string): string {
  const parents: [string, string][] = [['/einstellungen/', '/einstellungen'], ['/lektion/', '/pfad'], ['/pfad/', '/pfad'], ['/grammatik/', '/grammatik'], ['/hoeren/', '/hoeren'], ['/lesen/', '/lesen'], ['/tutor/', '/tutor'], ['/norwegen/', '/norwegen']];
  for (const [prefix, parent] of parents) if (path.startsWith(prefix)) return parent;
  return '/';
}

/** Back button on every page except the overview (request 2026-12-09: do not always go via the start page). */
function BackButton({ path }: { path: string }) {
  return (
    <button
      type="button"
      onClick={() => goBack(parentOf(path))}
      className="back-button mb-4 inline-flex items-center gap-1 rounded-lg px-1 py-0.5 text-sm text-forest-soft hover:text-forest focus-visible:outline-2 dark:text-night-muted dark:hover:text-night-text"
      data-testid="back-button"
    >
      <LuArrowLeft className="h-4 w-4" aria-hidden />
      {t('Zurück')}
    </button>
  );
}

export function Layout({ path, children }: { path: string; children: ReactNode }) {
  if (isFocusPath(path)) return <FocusLayout path={path}>{children}</FocusLayout>;
  return <MainLayout path={path}>{children}</MainLayout>;
}

function MainLayout({ path, children }: { path: string; children: ReactNode }) {
  const { me, logout } = useApp();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(false);
  }, [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  // the menu is a dialog: focus goes to its close button, Tab stays inside, closing returns the focus to „Mehr“
  const menuRef = useRef<HTMLDivElement | null>(null);
  useFocusTrap(menuRef, open);
  // Menu counters (due cards, open mistakes) – refreshed on every page change
  const countsApi = useApi<Counts>('/api/nav-counts');
  const reloadCounts = countsApi.reload;
  useEffect(() => {
    reloadCounts();
  }, [path, reloadCounts]);
  const loaded = countsApi.data;
  useEffect(() => {
    if (loaded) rememberCounts(loaded);
  }, [loaded]);
  const counts = loaded ?? lastCounts();

  const footer = (large?: boolean) => (
    <div className="space-y-3 border-t border-line pt-4 dark:border-night-line">
      <NavLink item={SETTINGS_ITEM} path={path} counts={counts} large={large} onNavigate={() => setOpen(false)} />
      <CourseSwitch />
      {me.mode !== 'local' || (me.profile?.displayName && me.profile.displayName !== 'Du') ? (
        <p className="px-3 text-xs text-forest-soft dark:text-night-muted">{me.mode === 'local' ? t("Du lernst als ") : t("Angemeldet als ")}<span className="font-medium text-forest dark:text-night-text">{me.profile?.displayName ?? me.user.username}</span>
      </p>
      ) : null}
      <p className="px-3">
        <PrivacyLink />
      </p>
      {me.mode === 'local' ? (
        <p className="px-3 text-xs text-forest-soft dark:text-night-muted">{t("HTML-Version · Daten in diesem Browser.")}{' '}
          <Link to="/einstellungen/daten" className="underline">{t("Backup")}</Link>
        </p>
      ) : (
        // PC version (1.1.0 again): sign out of the account of this course
        <button type="button" onClick={() => void logout()} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-forest-soft hover:bg-sage-soft hover:text-forest dark:text-night-muted dark:hover:bg-night-line">
          <LuLogOut className="h-[18px] w-[18px]" aria-hidden />{t(" Abmelden")}</button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-paper focus:px-3 focus:py-2">{t("Zum Inhalt springen")}</a>
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen flex-col gap-6 overflow-y-auto border-r border-line bg-paper/70 px-4 py-6 lg:flex dark:border-night-line dark:bg-night-card/60">
        <Brand />
        <div className="flex-1">
          <NavList path={path} counts={counts} />
        </div>
        {footer()}
        <div className="knit-band shrink-0 rounded-lg" aria-hidden />
      </aside>
      {/* Mobile header */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-snow/90 px-4 py-3 safe-top-bar backdrop-blur lg:hidden dark:border-night-line dark:bg-night/90">
        <Brand />
        <div className="flex items-center gap-1">
          <ThemeSwitch />
          <LanguageSwitch />
        </div>
      </div>
      {open ? (
        <div ref={menuRef} className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label={t("Navigation")}>
          <div className="absolute inset-0 bg-forest/40 dark:bg-black/60" onClick={() => setOpen(false)} aria-hidden />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col gap-6 overflow-y-auto bg-paper px-4 py-5 shadow-xl animate-fade-in dark:bg-night-card">
            <div className="flex items-center justify-between">
              <Brand />
              <button type="button" data-autofocus onClick={() => setOpen(false)} className="rounded-xl p-2 hover:bg-sage-soft dark:hover:bg-night-line" aria-label={t("Menü schließen")}>
                <LuX className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <div className="flex-1">
              <NavList path={path} counts={counts} large onNavigate={() => setOpen(false)} />
            </div>
            {footer(true)}
          </div>
        </div>
      ) : null}
      {/* Language switcher at the top right (desktop; on mobile in the header) */}
      <div className="fixed top-3 right-4 z-30 hidden items-center gap-1 rounded-xl bg-snow/80 backdrop-blur lg:flex dark:bg-night/80">
        <ThemeSwitch />
        <LanguageSwitch />
      </div>
      {/* On phones: room for the bar at the bottom */}
      <main id="main" className="min-w-0 px-4 pt-6 pb-28 sm:px-8 lg:px-12 lg:py-10">
        <div className="mx-auto max-w-6xl animate-fade-in">
          {path !== '/' ? <BackButton path={path} /> : null}
          {children}
        </div>
      </main>
      <MobileTabBar path={path} counts={counts} onMore={() => setOpen(true)} />
    </div>
  );
}
