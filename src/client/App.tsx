import { CulturePage } from './pages/Culture.tsx';
import { NorskproveExamPage, NorskproveOverviewPage } from './pages/Norskprove.tsx';
import { StoryPage } from './pages/Story.tsx';
import { Fragment, useCallback, useEffect, useMemo, useState, type ReactElement } from 'react';
import { configureServerTts } from './lib/tts.ts';
import { ApiError, get, onUnauthorized, post, put } from './lib/api.ts';
import { matchPath, navigate, usePath } from './lib/router.tsx';
import { AppContext, type Me } from './app-context.ts';
import { Layout } from './components/Layout.tsx';
import { PRODUCT_NAME, REDUCED_MOTION_KEY, Splash } from './components/Splash.tsx';
import { LangContext } from './components/LanguageSwitch.tsx';
import { DEFAULT_LANG_KEY, initialLang, isLang, langChosen, markLangChosen, SESSION_LANG_KEY, setLangValue, t, type Lang } from './i18n/index.ts';
import { setContentName } from './i18n/content.ts';
import { Spinner, ErrorBlock } from './components/ui.tsx';
import { LoginPage } from './pages/Login.tsx';
import { LanguageChoicePage } from './pages/LanguageChoice.tsx';
import { Tour, TOUR_RESTART_EVENT } from './components/Tour.tsx';
import { UpdateNotice } from './components/UpdateNotice.tsx';
import { DashboardPage } from './pages/Dashboard.tsx';
import { PathPage } from './pages/Path.tsx';
import { LessonPage } from './pages/Lesson.tsx';
import { SessionPage } from './pages/Session.tsx';
import { TutorPage } from './pages/Tutor.tsx';
import { VocabularyPage } from './pages/Vocabulary.tsx';
import { GrammarListPage, GrammarTopicPage } from './pages/Grammar.tsx';
import { ListeningItemPage, ListeningPage } from './pages/Listening.tsx';
import { SpeakingPage } from './pages/Speaking.tsx';
import { NorwayPage } from './pages/Norway.tsx';
import { OwnTextPage, ReadingPage } from './pages/Reading.tsx';
import { WritingPage } from './pages/Writing.tsx';
import { ProgressPage } from './pages/Progress.tsx';
import { SettingsPage } from './pages/Settings.tsx';
import { NotFoundPage } from './pages/NotFound.tsx';
import { OnboardingPage } from './pages/Onboarding.tsx';
import { PlacementPage } from './pages/Placement.tsx';

function applySettings(me: Me | null): void {
  const s = me?.settings;
  const root = document.documentElement;
  const dark = s?.theme === 'dark' || (s?.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  root.classList.toggle('dark', Boolean(dark));
  root.classList.toggle('reduce-motion', Boolean(s?.reducedMotion));
  root.style.setProperty('--font-scale', String(s?.fontScale ?? 1));
  // Remember for the splash animation on the next start (before the settings are loaded)
  try {
    if (s) window.localStorage.setItem(REDUCED_MOTION_KEY, s.reducedMotion ? '1' : '0');
  } catch {
    /* storage not available */
  }
}

/** Time in the background after which returning to the app counts as a new start (0.22.1). */
const RESUME_AS_START_MS = 10_000;

const ROUTES: [string, (p: Record<string, string>) => ReactElement][] = [
  ['/', () => <DashboardPage />],
  ['/pfad', () => <PathPage />],
  ['/lektion/:id', (p) => <LessonPage id={p.id as string} />],
  ['/sitzung/:id', (p) => <SessionPage id={p.id as string} />],
  ['/tutor', () => <TutorPage />],
  ['/tutor/:id', (p) => <TutorPage conversationId={p.id as string} />],
  ['/wortschatz', () => <VocabularyPage />],
  ['/norskprove', () => <NorskproveOverviewPage />],
  ['/kultur', () => <CulturePage />],
  ['/norskprove/:level', (p) => <NorskproveExamPage level={p.level as string} />],
  ['/lesen/geschichte/:id', (p) => <StoryPage id={p.id as string} />],
  ['/grammatik', () => <GrammarListPage />],
  ['/grammatik/:id', (p) => <GrammarTopicPage id={p.id as string} />],
  ['/hoeren', () => <ListeningPage />],
  ['/hoeren/:id', (p) => <ListeningItemPage key={p.id as string} id={p.id as string} />],
  ['/sprechen', () => <SpeakingPage />],
  ['/lesen', () => <ReadingPage />],
  ['/lesen/text/:id', (p) => <OwnTextPage id={p.id as string} />],
  ['/schreiben', () => <WritingPage />],
  ['/norwegen', () => <NorwayPage />],
  ['/fortschritt', () => <ProgressPage tab="stats" />],
  ['/fehlerjournal', () => <ProgressPage tab="errors" />],
  ['/einstellungen', () => <SettingsPage />],
  ['/willkommen', () => <OnboardingPage />],
  ['/einstufung', () => <PlacementPage />],
];

export function App() {
  const path = usePath();
  const [me, setMe] = useState<Me | null>(null);
  const [state, setState] = useState<'loading' | 'anon' | 'ready' | 'error'>('loading');
  const [error, setError] = useState<ApiError | null>(null);
  // Interface language: switcher (session) before the account default; t() reads the current value
  const [lang, setLangState] = useState<Lang>(() => initialLang());
  setLangValue(lang);
  const setLang = useCallback((next: Lang) => {
    try {
      window.sessionStorage.setItem(SESSION_LANG_KEY, next);
    } catch {
      /* storage not available */
    }
    setLangState(next);
  }, []);
  const langCtx = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  // First start of this device (0.17.0): choose the language before the sign-in / welcome flow
  const [chosen, setChosen] = useState(langChosen);
  // 0.21.0: as long as the welcome flow is not completed (skipping does not count), the language page comes again
  // on every start of the app – once per start, followed by the welcome flow
  const [askedThisStart, setAskedThisStart] = useState(false);
  // 0.22.1: the phone keeps the app in the background – opening it again is a start for the person, but the page
  // is not reloaded. After at least 10 seconds in the background the language page counts as not asked yet.
  useEffect(() => {
    let hiddenAt = 0;
    const onVisibility = (): void => {
      if (document.visibilityState === 'hidden') hiddenAt = Date.now();
      else if (hiddenAt && Date.now() - hiddenAt >= RESUME_AS_START_MS) setAskedThisStart(false);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);
  const chooseLang = useCallback(
    (next: Lang) => {
      markLangChosen(next);
      setLang(next);
      setChosen(true);
      setAskedThisStart(true);
      if (me?.profile?.welcomeDone === false) navigate('/willkommen', { replace: true });
      // HTML version/phone app: there is no registration – the choice becomes the account default directly
      if (me?.mode === 'local' && me.settings) void put('/api/settings', { ...me.settings, uiLanguage: next }).catch(() => undefined);
    },
    [setLang, me],
  );
  // App tour after the welcome flow (0.17.0) – once, on the overview; the settings can start it again
  const [tourClosed, setTourClosed] = useState(false);
  useEffect(() => {
    const again = (): void => setTourClosed(false);
    window.addEventListener(TOUR_RESTART_EVENT, again);
    return () => window.removeEventListener(TOUR_RESTART_EVENT, again);
  }, []);

  const refreshMe = useCallback(async () => {
    try {
      const m = await get<Me>('/api/me');
      // Set before rendering: read-aloud buttons then know the server voices right away
      configureServerTts(m.tts);
      setContentName(m.profile?.displayName);
      setMe(m);
      applySettings(m);
      const accountLang = m.settings?.uiLanguage;
      if (isLang(accountLang)) {
        try {
          window.localStorage.setItem(DEFAULT_LANG_KEY, accountLang);
        } catch {
          /* storage not available */
        }
        setLangState(initialLang(accountLang));
      }
      setState('ready');
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        setMe(null);
        setState('anon');
      } else {
        setError(e instanceof ApiError ? e : null);
        setState('error');
      }
    }
  }, []);

  useEffect(() => {
    void refreshMe();
    return onUnauthorized(() => {
      setMe(null);
      setState('anon');
    });
  }, [refreshMe]);

  const logout = useCallback(async () => {
    await post('/api/auth/logout').catch(() => undefined);
    // The next sign-in starts with the default language of its account
    try {
      window.sessionStorage.removeItem(SESSION_LANG_KEY);
    } catch {
      /* storage not available */
    }
    setLangState(initialLang());
    setMe(null);
    setState('anon');
    navigate('/');
  }, []);

  const ctx = useMemo(() => (me ? { me, refreshMe, logout } : null), [me, refreshMe, logout]);

  // First start: welcome flow (the placement test stays reachable from there)
  const needsOnboarding = me?.profile?.onboarded === false;
  useEffect(() => {
    if (needsOnboarding && !path.startsWith('/willkommen') && !path.startsWith('/einstufung')) navigate('/willkommen', { replace: true });
  }, [needsOnboarding, path]);

  const showTour = Boolean(me?.profile?.onboarded) && me?.profile?.tourDone === false && path === '/' && !tourClosed;

  // The splash animation always sits in the same place so that it does not restart
  // or abort when switching from „loading“ to „signed in“.
  return (
    <LangContext.Provider value={langCtx}>
      <Splash />
      {renderContent()}
      {/* Phone app (0.18.2): notice when a new version has been loaded */}
      <UpdateNotice />
    </LangContext.Provider>
  );

  function renderContent(): ReactElement {
    if (state === 'loading') return <div className="mx-auto max-w-md p-10"><Spinner label={t('{name} wird geladen …', { name: PRODUCT_NAME })} /></div>;
    if (state === 'error') return <div className="mx-auto max-w-md p-10"><ErrorBlock error={error ?? new ApiError(0, t('Server nicht erreichbar.'), 'network')} onRetry={() => void refreshMe()} /></div>;
    if (state === 'anon' && !chosen) return <LanguageChoicePage onChoose={chooseLang} />;
    if (state === 'anon' || !ctx) return <LoginPage onDone={() => void refreshMe()} />;
    // HTML version/phone app: no sign-in – the language page comes before the welcome flow
    if (!chosen && me?.mode === 'local' && needsOnboarding) return <LanguageChoicePage onChoose={chooseLang} />;
    // 0.21.0: welcome flow not completed (skipped or left) – language page again at the start, then the welcome flow
    if (me?.profile?.welcomeDone === false && !askedThisStart) return <LanguageChoicePage onChoose={chooseLang} />;
    let page: ReactElement = <NotFoundPage />;
    for (const [pattern, render] of ROUTES) {
      const params = matchPath(pattern, path);
      if (params) {
        page = render(params);
        break;
      }
    }
    return (
      <AppContext.Provider value={ctx}>
        {/* Switching language reloads the page so that learning content arrives in the new language (i18n/content.ts) */}
        <Layout path={path}><Fragment key={lang}>{page}</Fragment></Layout>
        {showTour ? (
          <Tour
            key={lang}
            onClose={() => {
              setTourClosed(true);
              void refreshMe();
            }}
          />
        ) : null}
      </AppContext.Provider>
    );
  }
}
