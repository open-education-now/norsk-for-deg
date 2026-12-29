import { PrivacyPage, PrivacyRoutePage } from './pages/Privacy.tsx';
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactElement, lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react';
import { configureServerTts } from './lib/tts.ts';
import { ApiError, get, onUnauthorized, post, put } from './lib/api.ts';
import { currentPath, matchPath, navigate, usePath } from './lib/router.tsx';
import { AppContext, type Me } from './app-context.ts';
import { Layout } from './components/Layout.tsx';
import { PRODUCT_NAME, REDUCED_MOTION_KEY, Splash } from './components/Splash.tsx';
import { LangContext } from './components/LanguageSwitch.tsx';
import { loadPack, packLoaded } from './i18n/registry.ts';
import { defaultLangKey, getLang, initialLang, isLang, langChosen, markLangChosen, SESSION_LANG_KEY, setLangValue, t, type Lang } from './i18n/index.ts';
import { setContentName } from './i18n/content.ts';
import { Spinner, ErrorBlock } from './components/ui.tsx';
import { LoginPage } from './pages/Login.tsx';
import { LanguageChoicePage } from './pages/LanguageChoice.tsx';
import { Tour, TOUR_RESTART_EVENT } from './components/Tour.tsx';
import { UpdateNotice } from './components/UpdateNotice.tsx';
import { DashboardPage } from './pages/Dashboard.tsx';
import { PathPage } from './pages/Path.tsx';
import { FreePracticePage } from './pages/FreePractice.tsx';
import { LessonPage } from './pages/Lesson.tsx';
import { SessionPage } from './pages/Session.tsx';
import { VocabularyPage } from './pages/Vocabulary.tsx';
import { NotFoundPage } from './pages/NotFound.tsx';
import { useScene } from './lib/scene.ts';
import { isCourseGiven, resumeIsStart, setStartLang, startLang } from './lib/start-choice.ts';
import { course } from '../course/current.ts';
import { switchCourse } from './components/CourseSwitch.tsx';
import { StartPage } from './pages/Start.tsx';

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

// 0.28.0: pages used less often load only when opened (own files; the phone app stores them for offline use)
type PageProps = Record<string, string | undefined>;
function lazyPage(load: () => Promise<Record<string, unknown>>, name: string): LazyExoticComponent<ComponentType<PageProps>> {
  return lazy(() =>
    load()
      .then((m) => ({ default: m[name] as ComponentType<PageProps> }))
      .catch((): Promise<{ default: ComponentType<PageProps> }> | { default: ComponentType<PageProps> } => {
        // After an update the running (old) app asks for files that no longer exist → load the new version once.
        if (reloadForNewVersion()) return new Promise(() => undefined);
        return { default: PageLoadError };
      }),
  );
}
const CHUNK_RELOAD_KEY = 'norsk.chunkReload';
/** At most one automatic reload per minute – otherwise a missing connection would reload forever. */
function reloadForNewVersion(): boolean {
  try {
    if (Date.now() - Number(window.sessionStorage.getItem(CHUNK_RELOAD_KEY) ?? 0) < 60_000) return false;
    window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}
function PageLoadError() {
  return <ErrorBlock error={new ApiError(0, 'Die Seite konnte nicht geladen werden. Prüfe deine Verbindung und versuche es noch einmal.', 'network')} onRetry={() => window.location.reload()} />;
}
const CulturePage = lazyPage(() => import('./pages/Culture.tsx'), 'CulturePage');
const NorskproveExamPage = lazyPage(() => import('./pages/Norskprove.tsx'), 'NorskproveExamPage');
const NorskproveOverviewPage = lazyPage(() => import('./pages/Norskprove.tsx'), 'NorskproveOverviewPage');
const PlacedWordsPage = lazyPage(() => import('./pages/PlacedWords.tsx'), 'PlacedWordsPage');
const StoryPage = lazyPage(() => import('./pages/Story.tsx'), 'StoryPage');
const TutorPage = lazyPage(() => import('./pages/Tutor.tsx'), 'TutorPage');
const GrammarListPage = lazyPage(() => import('./pages/Grammar.tsx'), 'GrammarListPage');
const GrammarTopicPage = lazyPage(() => import('./pages/Grammar.tsx'), 'GrammarTopicPage');
const ListeningItemPage = lazyPage(() => import('./pages/Listening.tsx'), 'ListeningItemPage');
const ListeningPage = lazyPage(() => import('./pages/Listening.tsx'), 'ListeningPage');
const SpeakingPage = lazyPage(() => import('./pages/Speaking.tsx'), 'SpeakingPage');
const NorwayPage = lazyPage(() => import('./pages/Norway.tsx'), 'NorwayPage');
const OwnTextPage = lazyPage(() => import('./pages/Reading.tsx'), 'OwnTextPage');
const ReadingPage = lazyPage(() => import('./pages/Reading.tsx'), 'ReadingPage');
const WritingPage = lazyPage(() => import('./pages/Writing.tsx'), 'WritingPage');
const ProgressPage = lazyPage(() => import('./pages/Progress.tsx'), 'ProgressPage');
const SettingsPage = lazyPage(() => import('./pages/Settings.tsx'), 'SettingsPage');
const OnboardingPage = lazyPage(() => import('./pages/Onboarding.tsx'), 'OnboardingPage');
const PlacementPage = lazyPage(() => import('./pages/Placement.tsx'), 'PlacementPage');

const ROUTES: [string, (p: Record<string, string>) => ReactElement][] = [
  ['/', () => <DashboardPage />],
  ['/pfad', () => <PathPage />],
  ['/pfad/ueben', () => <FreePracticePage />],
  ['/lektion/:id', (p) => <LessonPage id={p.id as string} />],
  ['/sitzung/:id', (p) => <SessionPage id={p.id as string} />],
  ['/tutor', () => <TutorPage />],
  ['/tutor/:id', (p) => <TutorPage conversationId={p.id as string} />],
  ['/wortschatz', () => <VocabularyPage />],
  ['/norskprove', () => <NorskproveOverviewPage />],
  ['/kultur', () => <CulturePage />],
  ['/datenschutz', () => <PrivacyRoutePage />],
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
  ['/einstellungen/:bereich', (p) => <SettingsPage section={p.bereich as string} />],
  ['/willkommen', () => <OnboardingPage />],
  ['/einstufung', () => <PlacementPage />],
  ['/einstufung/woerter', () => <PlacedWordsPage />],
];

export function App() {
  const path = usePath();
  // 0.31.0: season for the styles (Christmas, winter …)
  const { season } = useScene();
  useEffect(() => {
    document.documentElement.dataset.season = season;
  }, [season]);
  const [me, setMe] = useState<Me | null>(null);
  const [state, setState] = useState<'loading' | 'anon' | 'ready' | 'error'>('loading');
  const [error, setError] = useState<ApiError | null>(null);
  // Interface language: switcher (session) before the account default; t() reads the current value
  const [lang, setLangRaw] = useState<Lang>(() => initialLang());
  // 0.28.0: English texts are loaded on demand – switch only once they are there
  const setLangState = useCallback((next: Lang) => {
    if (!packLoaded(next)) void loadPack(next).then(() => setLangRaw(next)).catch(() => undefined); // not loadable: the language stays
    else setLangRaw(next);
  }, []);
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
  // 1.3.0: the start page has just asked for the language
  const [askedThisStart, setAskedThisStart] = useState(() => startLang() !== null);
  // 0.22.1: the phone keeps the app in the background – opening it again is a start for the person, but the page
  // is not reloaded. After at least 10 seconds in the background the language page counts as not asked yet –
  // but never in the middle of a study session (lib/start-choice.ts, resumeIsStart).
  useEffect(() => {
    let hiddenAt = 0;
    const onVisibility = (): void => {
      if (document.visibilityState === 'hidden') hiddenAt = Date.now();
      else if (hiddenAt && resumeIsStart(Date.now() - hiddenAt, currentPath())) setAskedThisStart(false);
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
  // 1.3.0: the language chosen on the start page also becomes the default of the learning data (phone app, HTML version)
  const applied = useRef(false);
  // 1.5.1: new learners follow the device by default – also when it changes between light and dark while the app is open
  useEffect(() => {
    if (me?.settings?.theme !== 'system') return;
    const device = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (): void => {
      applySettings(me);
      setMe({ ...me }); // the landscape has its own night picture
    };
    device.addEventListener('change', onChange);
    return () => device.removeEventListener('change', onChange);
  }, [me]);
  useEffect(() => {
    const spoken = startLang();
    if (!spoken || applied.current || !me) return;
    applied.current = true;
    markLangChosen(spoken);
    if (me.mode === 'local' && me.settings && me.settings.uiLanguage !== spoken) void put('/api/settings', { ...me.settings, uiLanguage: spoken }).catch(() => undefined);
  }, [me]);
  // 1.3.2: the course already running does not restart after the start page, so its animation is started here
  const [splashRun, setSplashRun] = useState(0);
  const startHere = (next: Lang): void => {
    applied.current = true; // chooseLang saves the language itself
    setStartLang(next);
    setSplashRun((n) => n + 1);
    chooseLang(next);
  };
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
          window.localStorage.setItem(defaultLangKey(), accountLang);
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
    if (needsOnboarding && !path.startsWith('/willkommen') && !path.startsWith('/einstufung') && path !== '/datenschutz') navigate('/willkommen', { replace: true });
  }, [needsOnboarding, path]);

  const showTour = Boolean(me?.profile?.onboarded) && me?.profile?.tourDone === false && path === '/' && !tourClosed;

  // The splash animation always sits in the same place so that it does not restart
  // or abort when switching from „loading“ to „signed in“.
  return (
    <LangContext.Provider value={langCtx}>
      <Splash key={splashRun} />
      {renderContent()}
      {/* Phone app (0.18.2): notice when a new version has been loaded */}
      <UpdateNotice />
    </LangContext.Provider>
  );

  function renderContent(): ReactElement {
    if (state === 'loading') return <div className="mx-auto max-w-md p-10"><Spinner label={t('{name} wird geladen …', { name: PRODUCT_NAME })} /></div>;
    if (state === 'error') return <div className="mx-auto max-w-md p-10"><ErrorBlock error={error ?? new ApiError(0, t('Server nicht erreichbar.'), 'network')} onRetry={() => void refreshMe()} /></div>;
    // 0.28.0: the privacy notice can be read before choosing a language / signing in
    const gated = state === 'anon' || !ctx || (!chosen && me?.mode === 'local' && needsOnboarding) || (me?.profile?.welcomeDone === false && !askedThisStart);
    if (path === '/datenschutz' && gated) return <PrivacyPage mode={me?.mode} standalone />;
    // 1.3.1: the start page (language and course) – the language page only if the course is already decided (menu, address)
    const ask = isCourseGiven() ? (
      <LanguageChoicePage onChoose={chooseLang} />
    ) : (
      <StartPage
        first={getLang()}
        onChoose={(id, l) => (id === course().id ? startHere(l) : switchCourse(id, l))}
        onPrivacy={(l) => {
          setLang(l);
          navigate('/datenschutz');
        }}
      />
    );
    // PC version: on the first start of the device, then sign-in
    if (state === 'anon' && !chosen) return ask;
    if (state === 'anon' || !ctx) return <LoginPage onDone={() => void refreshMe()} />;
    // HTML version/phone app: no sign-in – before the welcome flow
    if (!chosen && me?.mode === 'local' && needsOnboarding) return ask;
    // 0.21.0: welcome flow not completed (skipped or left) – again at the start, then the welcome flow
    if (me?.profile?.welcomeDone === false && !askedThisStart) return ask;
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
        <Layout path={path}><Fragment key={lang}><Suspense fallback={<Spinner />}>{page}</Suspense></Fragment></Layout>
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
