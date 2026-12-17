# CLAUDE.md – project instructions for „Norsk for Deg“ (formerly „Norsk – Min språkcoach“)

The binding functional basis is a requirements catalogue (German, not part of the repository). Requirement IDs
(DID-, UX-, LP-, UE-, V-, G-, KI-, DATA-, TECH-, NFR-, AC-) are referenced in code, tests and `docs/BACKLOG.md`.
Interface languages: German (source texts) and English. Code comments, documentation and test names: English.
Machine-specific and personal notes are in `CLAUDE.local.md` (not committed).

## Working with the user

- Requests of the owner, to be followed strictly:
  - API keys must never be stored in the frontend or in publicly accessible source code. Exception requested by the owner
    (2026-12-16): in the phone app/HTML version people may enter **their own** key in the settings; it stays on their device.
  - Do not book paid services and do not publish/deploy the application without the owner's consent.
  - Do not claim to have successfully tested a function if that did not actually happen.
  - Do not remove working features without a comprehensible reason.
  - Make reversible technical detail decisions yourself. Only ask when essential requirements, costs, security or
    data sovereignty are affected.
- **Reply to the owner in German**, understandable without jargon. At the end briefly: what is new, what was tested,
  what was not, and what they have to do (e.g. restart).
- Ask before installing or downloading software (models, Piper, npm packages) or changing firewall/system settings.
- Never commit `.env`, never print keys. Only read its content when necessary.
- Commit only after the owner's go-ahead. Never commit `norsk-geschichte.bundle`.

## Commands

```bash
npm run dev            # development (client rebuild + server restart)
npm run build          # dist/public (client), dist/public/app (phone app), dist/server.mjs, HTML version
npm start              # production locally (Windows: start.bat)
npm run typecheck      # tsc strict (needs @types/react)
npm run typecheck:offline  # only in environments without @types/react (types/offline/)
npm run lint           # scripts/lint.ts – security/project rules
npm test               # node:test – tests/unit + tests/integration (in-memory SQLite)
npm run test:e2e       # Playwright against dist/ (build first)
npm run content:review # review documents for native speakers → docs/inhalte-pruefung.md/.csv (regenerate after content changes)
npm run db:backup | db:migrate | db:seed | db:reset -- --yes
```

After **every** development step: run typecheck, lint, test, build (and e2e for UI changes) and document the real
status in `docs/BACKLOG.md` + `CHANGELOG.md`. Explicitly name tests that were not run.

Windows helper scripts (`scripts/*.ps1`, ASCII only + BOM, CRLF): `setup-ki.bat` (Ollama + Gemma), `benutzer.bat`
(user management), `netzwerk.bat` (sharing in Wi-Fi/hotspot: HOST=0.0.0.0 + firewall rule for the local subnet only),
`scripts/setup-stimmen.ps1` (optional Piper into `tools/piper`; cleans the Talesyntese phoneme list automatically).

## Architecture (summary)

- `src/domain/` – pure functions without I/O (FSRS-5, grading, planner, mastery, exercise schema). The learning logic
  lives here; it is framework-independent and fully unit-tested.
- `src/content/` – editorial seed content, validated with Zod (`loadContent()` throws on inconsistencies).
- `src/server/` – `http.ts` (router, validation, CSRF, errors), `auth.ts`, `db/` (migrations, seed, CLI),
  `services/` (persistence + application logic), `ai/` (provider adapters, budget, prompts, schemas), `routes.ts`, `tts.ts`.
- `src/client/` – React 19 + Tailwind v4; `components/ui.tsx` is the design system; pages in `pages/`;
  `local/backend.ts` answers the API in the browser for the HTML version and the phone app.

## Rules

1. **No invented data.** Dashboard/statistics only from real tables; empty states instead of placeholder numbers.
2. **No buttons without function.** Mark unavailable modules clearly.
3. **Never skip prerequisites** (DID-01): lessons/grammar only usable when unlocked – checked on the server.
4. **Idempotency:** writing learning actions carry a `requestId` (UNIQUE per user). Progress is transactional (`db.tx`).
5. **Ownership check** in every query (`user_id = ?` or `owner_user_id`). Content (seed) and user data separate.
6. **Solutions** are never sent to the client before an answer/deliberate reveal (`publicView`).
7. **æ/ø/å** are never simply equated with a/o; store allowed variants in `accepted`/`blanks`.
8. **AI:** only via `AiService.structured()` (budget, rate limit, timeout, Zod validation, max. 1 repair attempt,
   usage log). The model gets no database access; AI content is marked, can be reported/disabled.
   Invalid AI content is stored but never published. Assemble context specifically (`learnerContext`).
9. **Keys** of the project only on the server (`.env`), never in the client, logs or Git. The person's own key in the phone app:
   only via `client/local/ai-settings.ts`, only in a request header to the chosen provider, never in `LocalData`/backups.
   `scripts/lint.ts` checks this (`KEY_FILES`).
10. **Security:** no HTML interpretation of user/AI text (React escaping, `Paragraphs`), logs without user content.
11. **Changing content:** edit `src/content/*`, increase `CONTENT_VERSION` → the seed updates via upsert;
    **only append new exercises** (IDs are sequential, `lesson.N`), only extend reading texts so that existing
    questions and answer options stay unambiguous. Minimum scope per level: `src/content/standards.ts`
    (reasons in `docs/NIVEAUSTANDARDS.md`), checked by `tests/unit/content-levels.test.ts`;
    removed seed exercises are deactivated, not deleted (history stays). Multiple-choice/word-bank tasks must have
    exactly one correct option.
12. **Migrations** only appended (`src/server/db/migrations.ts`), never change existing ones.
13. No paid services, no public deployment without the owner's consent.
14. Do not remove working features without a comprehensible reason.
15. **Honest test statements:** only report as tested what really ran. Mark test doubles
    (`tests/fixtures/fake-piper.mjs`, mock AI). Check real Piper/Gemma/microphone on the PC if needed and say so.
16. **Tutor corrections** only for the newest message (`domain/correction-filter.ts`), role plays/speaking scenarios
    via `conversations.scenario` with their own system prompt (`scenarioSystem`, `scenarioReplySchema`).
17. **Text markup** (`domain/rich-text.ts`, `components/RichText.tsx`): terms in „…“ are highlighted,
    key statements with `**…**`, labels like „Achtung:“/„Merke:“. No HTML.
18. **React:** never `useEffect` with an expression body (Promise return → blank page); `lint.ts` checks this.
19. **Version:** increase the `package.json` version with every update and extend `CHANGELOG.md`.
20. **Learning logic once:** what a session contains and swapping live in `src/domain/plan-input-core.ts` (`PlanPort`) and
    `src/domain/swap-core.ts`; server and `src/client/local/backend.ts` only supply the data (0.28.0,
    `tests/integration/plan-parity.test.ts`). Everything else still has to be mirrored in `local/backend.ts`.

## Design

Scandinavian minimalism (UX-01). Palette in `src/client/styles.css` (`@theme`): snow #F7F6F2, sage #DCE4DA,
fjord #648675, forest #283B34, sand #C9A789 plus high-contrast variants (`fjord-strong`, `forest-soft`,
`sand-strong`). Always use the high-contrast variants for text/buttons. Icons: Lucide via `react-icons/lu`.
Accent `barn` („låverød“ #9B2D20) for „you are here“ and Christmas. Keyboard operation, visible focus, `lang="nb"` for Norwegian text (`<No>`), audio never automatic.
Check new texts/colours in both modes for ≥ 4.5:1 (text) or ≥ 3:1 (borders). Tailwind arbitrary values with
brackets are not recognised by the class scanner – use plain CSS classes instead (e.g. `safe-top`, `safe-bottom`).

## Definition of done

A feature works with real data, is integrated, handles errors (loading/error states, AI outage),
meets the relevant acceptance criteria and is tested. Update the status in `docs/BACKLOG.md`.

## Speech (listening/speaking)

- Output: Piper on the server (`src/server/tts.ts`, `GET /api/tts`, cache `data/tts-cache`, byte ranges for iPhone);
  voices „Talesyntese“ (male) and „no_NO-nvcc-medium“ (10 speakers by pitch: 0/1/3/8/9 female, 2/4/5/6/7 male),
  `MODEL_VOICES` in `server/tts.ts`; a stable voice per name via `nameHash` in `domain/voice-gender.ts`.
  Read-aloud voice selectable per device (`norsk.serverVoice`, `norsk.deviceVoice`). Without Piper: browser voices (`lib/tts.ts`).
- Recognition: browser speech recognition (owner's decision), only after consent; in the tutor German/Norwegian selectable.
- Speed only applies per dialogue/exercise.

## Feature notes by version

- 0.6.0: welcome flow (`/willkommen`, `profiles.onboarded_at`), placement test (`/einstufung`, `domain/placement.ts`,
  `lesson_progress.placed`), daily goal/streak (`domain/streak.ts`), focus mode (`Layout.tsx`, `isFocusPath`).
- 0.7.0: content per lesson according to level standards.
- 0.8.0/0.9.0/0.12.1: product name `PRODUCT_NAME` and splash animation in `components/Splash.tsx` (comic scene, figure moved
  via rAF, units of 1/100 of the font size, background by device time `isNightTime`). Technical names (`norsk-sprakcoach`) unchanged.
- 0.10.0: interface German/English (`src/client/i18n/`). The German text is the key: `t('Übersicht')`,
  placeholders `t('{0} Min.', { 0: n })`, label lists with `translated({...})`, server messages with `tText()`.
  **Every new interface text needs an entry in `i18n/en.ts`** – `tests/unit/i18n.test.ts` checks this.
  Session language: flag (`components/LanguageSwitch.tsx`, sessionStorage), account default `user_settings.ui_language`.
- 0.10.1: the AI explains in the interface language (`x-ui-lang` header, `explainLang` in `routes.ts`, `ExplainLang`).
- 0.10.2: lesson/level headings in English in `src/client/i18n/en-content.ts` – **add new lessons there**.
- 0.11.0/0.11.1: the AI always uses „du“ and classic Norwegian names (`PERSONAL_RULES`, `formalAddress`); „Maxim“ in the
  content stands for the learner and is replaced with the display name (`personalize`/`learnerName`); every system prompt
  starts with the current display name (`withName`, `nameLine`). Writing feedback only on the own text (`ownTextOnly`).
- 0.12.0: menu in groups (`NAV_GROUPS`, counters via `GET /api/nav-counts`), phone bottom bar (`MobileTabBar`),
  light/dark button (`components/ThemeSwitch.tsx`).
- 0.13.0: competence check (`domain/check.ts`, migration 8), tutor in the session (`POST /api/sessions/:id/tutor`,
  `revealsSolution`, `components/SessionTutor.tsx`), additional lessons in `content/lessons-plus.ts`; next lesson via
  `domain/next-lesson.ts`. Append new lessons the same way (since 0.30.0 without renumbering); adjust test counts.
- 0.14.0: https in network mode (`server/certs.ts`, own port 3443 since 0.14.4, download `/zertifikat.crt`), „Again“ round
  (`queueCardRepeat`), CSV import (`domain/csv-import.ts`), synonyms/antonyms (`content/relations.ts`, migration 9),
  specialist vocabulary (`professionVocabulary`), tutor language „auto“ (migration 10), `estimateLevel`/`learnerLevel`.
- 0.15.0: lesson page with „exercises/repeat/start over“ (`lessonScope`, `skipIntro`), no duplicate exercises per session,
  streaming (`?stream=1`, `streamReply`, `postStream`, `partialJsonString`), `reasoning_effort: 'none'` for Ollama,
  collapsible levels (`components/LevelSection.tsx`), radio (`components/RadioCard.tsx`, host in `domain/radio.ts` and CSP),
  ei/en (`domain/feminine.ts`), English learning content (`i18n/en-learning.ts` via `scripts/uebersetzen.ts`, applied in
  `lib/api.ts` via `localizeContent`). **Update the translation after content changes.**
- 0.15.2–0.15.3: English is for non-German speakers (`germanLeftover`/`isNorwegianSegment` in `scripts/norwegian-text.ts`);
  dialogue voices by gender (`domain/voice-gender.ts`, `speakLines`); review list `npm run uebersetzung:pruefen` and
  hand corrections `npm run uebersetzung:uebernehmen` → `i18n/en-korrekturen.ts` (`EN_FIXES`, precedence, never overwritten).
  Git Bash heredocs mangle `\b`/`\p` and non-ASCII in Python – write scripts with the Write tool and run `python -I -X utf8`.
- 0.15.4: radio scene (`components/RadioScene.tsx`), solution sentence (`domain/solution-text.ts`, `content/solution-lookup.ts`,
  `content/solution-translations.ts`, `SolutionSentence`), tutor exercises only after placement/first lesson
  (`tutorExercisesAllowed`), duplicate check (`exerciseDupKey`, `npm run content:duplicates`).
- 0.15.6: `stopSpeaking()` ends dialogues completely; `SpeakButton` toggles; back button (`goBack`/`depth`);
  language-mix check `mixedLanguageQuote`.
- 0.16.0: **phone app** = installable web app under `/app/` (`buildMobileApp` in `scripts/build-lib.ts`, entry `main-local.tsx`,
  manifest, versioned `sw.js`, icons from `public/app-icons/`). `<html data-app="mobile">` switches hash routes, service
  worker and wording (`appWording`). `/api/me` → `phoneApp` (`phoneAppInfo`). Without AI: „Hören“ instead of the tutor in the bottom bar.
- 0.16.1: AI exercises as a session: `POST /api/sessions` with `aiGenerate` (+ `grammarTopicId` | `lessonId` | `aiTopic`) →
  `generateExercises` (10 exercises, main model) → `createSession` with `exerciseIds`. The tutor gets `lessonCatalog`, suggests
  `lesson_id`, `resolveSuggestion` sets `locked`/`startLesson`. Review `GET /api/sessions/:id/steps/:index` (≤ cursor),
  `PastStep` in `Session.tsx`. English: Norwegian → German translations expect English answers (`content/english-answers.ts`,
  `exerciseForLang`, `meaningAnswers`; **add new no_de exercises there**, a test checks this). Due-vocabulary notice
  `components/ReviewNotice.tsx`. CONTENT_VERSION 12 (17 ambiguous tasks fixed).
- 0.16.3/0.16.5: speech recognition (`lib/stt.ts`). iPhone/iPad (`isAppleMobile`): workaround for WebKit bug 321436 –
  spoken cue „Jetzt du.“ before every further recognition, start right after its end, **never call stop()/abort()**
  (a cut recognition makes all later ones deaf); a tap only frees the button. Other browsers: silence stop + end watchdog
  (`STT_TIMING`), interim text as result, `stop(true)` discards. `releaseAudio()` in `lib/tts.ts` before every microphone start.
- 0.16.6: iPhone/iPad use the **keyboard dictation** by default (`keyboardDictation`/`appleMicMode` in `lib/stt.ts`,
  `useDictation` + `DictationHint` in `components/Speech.tsx`; used in the speak exercise, `MicSetup`, `TutorMic`).
  New microphone places must offer the dictation field on the iPhone (and since 0.25.0 Android) too.
- 0.17.0: language page on the first start of a device (`pages/LanguageChoice.tsx`, `langChosen`/`markLangChosen` in
  `i18n/index.ts`; registration takes `uiLanguage`). App tour after the welcome flow (`components/Tour.tsx`, steps in
  `TOUR_STEPS`, targets via `a[href]`/`data-tour`; `profiles.tour_done_at`, migration 11, `POST /api/tour`,
  restart via `TOUR_RESTART_EVENT` in the settings). New main areas: add a tour step. E2E tests choose the language
  (`choose-lang-de`) and skip the tour.
- 0.17.1: radio scene with legs/side-view chair (`Leg` in `components/RadioScene.tsx`); static files with ETag/304 and
  Brotli/gzip (`serveStatic`/`compressed` in `server/app.ts`, cached per file version). Responsive grids always with
  `grid-cols-1` as the base (otherwise long non-wrapping lines make them wider than the phone screen).
- 0.17.2: evening radio scene (`night` prop of `RadioScene`: `NightRoom`, `NightWindow`, `PendantLamp`, `Candle`), chosen
  by `useNightTime()` from `lib/daytime.ts` (19:00–7:00, shared with the splash). SVG ids via `useId` (no fixed ids).
- 0.18.0: more to learn without AI: grammar bank (`content/grammar-bank.ts`, appended in `topic()` of grammar.ts/
  grammar-plus.ts), form training generated from vocabulary forms (`content/form-drills.ts`, practice sets
  `forms.<lessonId>`, request `practiceId: 'forms'` → completed + current lesson, in plan-input.ts and local/backend.ts),
  writing model texts (`content/writing.ts`, `writingModelFor`), guided dialogues (`content/dialogues.ts`,
  `components/GuidedDialogue.tsx`). New Norwegian content: add it to `scripts/lerntexte.ts` and the review document.
- 0.19.0: winter design (`lib/season.ts`: `isWinter`, `adventCandles`/`fourthAdvent`, `starSeason`, `calendarDay`,
  `seasonalGreeting`, `useSeason`, switch `norsk.winterDesign`), `components/Snowfall.tsx`, winter details in
  `RadioScene` (`season` prop: `WinterWindow`, `PaperStar`, `AdventCandles`), Advent calendar
  (`content/julekalender.ts`, `components/AdventCalendar.tsx`). Dates by the device clock (offline).
  0.19.1: calendar can be folded (`norsk.julekalender.<year>.zu`), door close button; `WinterHat` (nisselue in the star
  season, otherwise bobble hat), `Scarf`, `Skis` and snowman in `RadioScene`.
- 0.20.0: arrangeable overview (`lib/dashboard-layout.ts`: `DASHBOARD_CARDS`, `DEFAULT_LAYOUT`, `normalizeLayout`,
  `moveCard`, `setHidden`, `splitColumns`; localStorage `norsk.uebersicht.<userId>`). `Dashboard.tsx` renders the cards
  from a map (`cards`), `ArrangePanel` = „Übersicht anpassen“; wide screens two balanced columns (`useWideScreen`),
  otherwise one column in DOM order. **New overview cards:** add the id to `DASHBOARD_CARDS` (default position),
  `cardLabel` and `cardWeight`. 0.20.2: the panel is a dialog (`arrange-backdrop`/`arrange-sheet`
  in styles.css; scrolling to an inline panel failed on the iPhone), „Fertig“ scrolls to the top.
- 0.21.0: `profile.welcomeDone` (migration 12 `welcome_done_at`, local `welcomeDoneAt`): not completed (skipped) → language
  page + welcome flow on every start (`askedThisStart` in App.tsx). Device voice ranking `voiceQuality` in `lib/tts.ts`
  (premium > enhanced > standard). Placement: a skipped listening exercise is replaced (`replacementFor` in
  `domain/placement.ts`). E2E tests complete the welcome flow (skipping brings the language page back).
- 0.22.0/0.22.1: `dialogueVoices` keeps one voice per person (`voiceFamily` in `domain/voice-gender.ts`, best quality);
  `shared` counts only earlier speakers of the same gender. Role-voice settings were removed again in 0.22.1: iOS
  Safari exposes only built-in voices (no downloaded ones) to web apps. Returning to the app after ≥ 10 s in the
  background counts as a new start (`RESUME_AS_START_MS` in App.tsx).
- 0.23.0: recordings for the phone app: `npm run vertonen` (`scripts/vertonen.ts`, Piper + lamejs `lame.all.js` via vm)
  → `public/app-audio/<key>.mp3` + `index.json`, copied to `dist/public/app/audio` by `buildMobileApp`. Keys and
  voice distribution in `domain/prerender.ts`; client `loadPrerender`/`playFiles`/`usePrerender` in `lib/tts.ts`
  (speak/speakLines use recordings first); sw.js caches `audio/` in `norsk-audio-1` with range responses.
  **After content changes: `npm run vertonen`, `npm run audio:paket`, commit `audio-release.json`, `npm run audio:hochladen`
  before the push** (0.25.0: recordings in a GitHub release, not in Git; `scripts/audio-release.ts`, docs/VERTONUNG.md).
  0.24.0: recordings with CosyVoice 3 + cosy-norwegian (default engine; `scripts/cosy_render.py`, setup and licences in
  `docs/VERTONUNG.md`, models in `tools/cosyvoice`, not in Git); six voices `cosy-frau-a…cosy-mann-c`, manifest `credits`
  shown in the settings; `npm run vertonen -- --check` checks all lengths. Attribution CC BY-NC 4.0 must stay visible.
  0.23.3: flashcards (`ReviewStep` in Session.tsx): rating only after a correct typed answer; wrong/empty →
  „Wiederholen“ (same step, client only – card-back has no side effects) or „Weiter“ = rating 1.
  0.23.1: the phone app uses no device voices (`isPhoneApp()` in `browserTts`); buttons via `canSpeak`/`canSpeakLines`
  only with a recording; settings in the phone app without voice selection.
- 0.25.0: Norskprøve training (`content/norskprove.ts`, `domain/exam.ts`, `pages/Norskprove.tsx`, routes `/api/norskprove*`,
  `/api/questions/:id/check` – also for the stories `content/stories.ts`, `pages/Story.tsx`, `/api/stories*`); German hints/
  checklists/teasers go through `localizeContent` (EN in `en-korrekturen.ts`). Mistake repetition (`domain/mistakes.ts`,
  planner block `mistake`, session mode `mistakes`, `mistakePool` in plan-input.ts and local/backend.ts). Keeping progress
  safe in the HTML version/phone app (`lib/data-safety.ts`, `components/DataSafetyNotice.tsx`: home-screen notice,
  backup reminder every 14 days). Android uses the keyboard dictation like the iPhone (`dictationDevice()`/`isAndroid()` in
  `lib/stt.ts`, `AndroidDictationHint` in Speech.tsx); the WebKit workaround stays iPhone-only (`isAppleMobile`).
- 0.26.0: „Kultur & Geschichte“ (`/kultur`, `pages/Culture.tsx`, content `content/kultur.ts` with `publicCulture()`, quiz ids
  `ku-q*` in `QUESTIONS` of `domain/exam.ts`). Styles `kultur-hero`, `timeline`, `flip-card` (back side `inert`),
  `region-map` (grid areas per region id), `year-strip` in styles.css. Speaking hints follow the dictation mode
  (`HOW_TO_DICTATION` in ExerciseInput.tsx). 0.26.1: chapters are drop-down sections (`CHAPTERS`, `Chapter`, open ones in
  localStorage `norsk.kultur.offen`, content stays mounted via `hidden`).
- 0.27.0: „Kann ich gerade nicht anhören“ in sessions = swap with `{ noAudio: true }` → exercise without sound
  (`domain/no-audio.ts`: `needsListening`, `noAudioReplacement`; same lesson first), Norskprøve listening as text.
  Typo tolerance `matchAgainst(…, 'de' | 'no')` (German answers: ß/ss, 1–2 slips per word; Norwegian ≥ 6 letters, never
  endings or æ/ø/å). Flashcard exercises turn over (`onFlip` → `card-back` also for flashcard exercises).
  „Wiederholen“ with nothing due → `upcomingCardIds` as 'retry'. „Heute lernen“ repeats mistakes only from completed
  lessons. Basic dictionary `content/lexicon-data.ts` (one line per word, own English) → `v.lex.*` without lesson;
  look-up knows comparison/feminine -a/-ne/imperative. Grammar: `grammar-more.ts` (tables = explanation paragraphs
  starting with „|“, rendered by `GrammarTable`; `tr()` registers English in `GRAMMAR_EN`), new topics in
  `grammar-new.ts` (≥ 14 exercises each, solution translations in `solution-translations-more.ts`), topics sorted
  by level and unlock lesson in `loadContent`. CONTENT_VERSION 14. 0.27.1: form training only from completed lessons and
  only taught form types (`FORM_UNLOCK`/`formDrillOpen`/`formsReady` in content/form-drills.ts; `formsReady` in
  `GET /api/vocabulary` greys out „Formen üben“).
- 0.28.0: privacy notice (`pages/Privacy.tsx`, `/datenschutz`, reachable before language/sign-in; **update it when data
  goes to a new place**). Code splitting: English only via `loadEnglish()` (`i18n/registry.ts`, `en-pack.ts`; tests import
  `en-pack.ts`), rarely used pages via `lazyPage` in App.tsx (missing file after an update → one reload, then
  `PageLoadError`), chunks in `sw.js`; the HTML version stays one file. Pages read handed-over texts with `peekHandoff`
  + `clearHandoff` in an effect (lazy pages may render twice).
- 0.29.0: beginners go from the welcome flow straight into lesson 1 (`firstLesson` in Onboarding.tsx), tour afterwards on the
  overview; short overview without data (`emptyCards`/`hasOwnLayout` in lib/dashboard-layout.ts – not once arranged by the
  person). Introduction in parts (`domain/intro-parts.ts`, `components/IntroStep.tsx`): examples and a quick question per
  section, generated from the lesson's words – **put Norwegian words in „…“ in intro texts**, otherwise no example/question is
  assigned. Multiple choice: a tap answers directly (`lib/exercise-prefs.ts`, `norsk.sofortPruefen`; keyboard and
  placement test keep two steps), „So geht's“ folded after the first answer per type (`norsk.sogehts`). Session functions
  and rare dictionary functions behind „Mehr“. Without AI no AI offers on the speaking page/in the welcome flow. Example sentences
  use fixed names („Silje“), „Maxim“ only in exercises – personalised sentences cannot be recorded. Phone backup → PC
  account: `services/phone-import.ts`, `POST /api/import/phone` (adds, ids derived from account + original id; **new fields
  in `LocalData` must be added to `phoneBackupSchema`**). E2E: `tests/e2e/flow.ts` (`toOverview`, `throughIntro`).
- 0.29.1: adjective labels in the form training (`ADJ_LABELS`, `COMPARISON_LABELS` for words stored with their comparison, `IG_RULE` in
  `content/form-drills.ts`); English in `en-korrekturen.ts`. CONTENT_VERSION 16.
- 0.30.0: `docs/COMPARISON.md` (Babbel). Sound exercises in every lesson (`content/lesson-audio.ts`: `withAudio` in `loadContent`, ids
  `<lesson>.h1/.s1/.d1` from the example sentences, `isOptionalExercise` → not needed for completion, in progress.ts and
  local/backend.ts). New lessons in `content/lessons-everyday.ts`; `loadContent` numbers all lessons (`order` only counts
  within the level). Dictionary words that become lesson words keep their id (`keepLexiconId`). `uebersetzen.ts` with
  gemma3:12b is chatty for single words – read new entries and correct them in `en-korrekturen.ts`. CONTENT_VERSION 17.
- 0.30.1: language review of all content (`docs/LANGUAGE-REVIEW.md`, guards in `tests/unit/language-review.test.ts`). `i18n/content.ts`
  looks up the whole text first (`lookup`), then line by line. English explanations must not compare with German. German answer options
  must not be a Norwegian word („bar“, „Alle“), otherwise they stay untranslated. Word meanings that are
  also Norwegian („er“, „alt“) belong in `EN_MEANINGS` (only translated in meaning fields). CONTENT_VERSION 18.
- 0.31.0: landscape `components/FjordScene.tsx`/`Hero.tsx`, time and season from `lib/scene.ts` (`<html data-season>` for styles: `christmas`,
  `winter` …; `snowcap`, `knit-band`, `season-accent`). Learning animation `components/LearningTrail.tsx`, series `lib/combo.ts`.
  Settings areas: `AREAS` in `pages/Settings.tsx` (`/einstellungen/<id>`), parts in `components/settings/`; `useSettings().change()` saves at
  once. New settings belong into an area, not onto a new page. AI in the phone app: `local/ai.ts` (`LocalAi`, outside the data queue, saving via
  `save`), `local/ai-provider.ts`, shared rules `server/ai/checks.ts`; `fullAi(me)` = functions only the PC has. New AI routes: server **and**
  `LocalAi.handle` (or hide them with `fullAi`). New provider hosts: `AI_HOSTS` in `server/http.ts`. Claude API: no `temperature`, effort
  instead. Reminders `lib/reminder.ts` + `remind()` in the service worker (`build-lib.ts`), findings `docs/PUSH-NOTIFICATIONS.md`.
- 0.32.0: short menu for beginners (`lib/menu.ts`: `BASIC_AREAS`, `FULL_MENU_FROM`, counter `lessonsDone` in `/api/nav-counts`; new menu entries are
  hidden for beginners unless listed there; E2E: click `menu-all` first). Tour steps with `later` only after the first lessons. Touch sizes in
  styles.css (`@media (pointer: coarse)`, `:where` = own heights win; `.tap-link` for text links, `.action-bar` for a fixed „Weiter“). zod 4: always
  `import * as z from 'zod'`, error texts via `domain/zod-messages.ts`. The Pages workflow runs all tests before publishing.
- 0.32.1: pages are never translated by the browser (`translate="no"` in all three HTML templates); `useKeyboardOpen` (`lib/keyboard.ts`) hides the bottom bar while typing.
- 0.18.2: update notice of the phone app (`lib/app-update.ts`: `watchForUpdates` on `controllerchange`, check on
  `visibilitychange` and hourly; `components/UpdateNotice.tsx`), app version via build define `__APP_VERSION__`
  (`APP_VERSION`, shown in the settings).
- 0.19.2: the service worker installs the app files with `cache: 'reload'` + `?v=<hash>` (GitHub Pages sends max-age=600;
  otherwise an update stores stale files). Checked by `tests/e2e/phone-update.test.ts`.
- 0.17.3: phone app as a static website via GitHub Pages (`.github/workflows/phone-app-pages.yml`, publishes
  `dist/public/app`). The phone app must keep working from a sub-address (relative paths, hash routes, `./sw.js`).
- 0.16.4: `watchCertificates` in `server/certs.ts` (every 30 s, network change → renew + `setSecureContext`, no restart);
  `wantedIps` keeps earlier addresses in the certificate (max. 8).

## Ideas

More lessons per level, more synonyms, pre-rendered audio for all content (phone app offline), local speech recognition,
native-speaker review of the content (documents: `docs/inhalte-pruefung.*`).
