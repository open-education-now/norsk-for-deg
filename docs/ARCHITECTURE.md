# Architecture

One engine, two courses (React 19, Tailwind v4, esbuild). Three ways to run it: phone app and single HTML file (static, learning data in the
browser, `src/client/local/`) and the PC version (Node.js server with accounts, local AI and Piper, `src/server/`).

```
src/client/main.tsx        start: choose the course (address ?kurs=, stored choice, existing Norwegian learners) → setCourse → cookie
                           `vennskap_course` → main-server.tsx (PC page, data-app="server") or main-local.tsx (phone app, HTML file)
src/client/opening.ts          opening of „Vennskap“ at every start (plain DOM, before any course is known)
src/client/pages/FirstSteps.tsx guide at every opening until finished, before the start page (state: lib/first-steps.ts; browser tests use tests/e2e/launch.ts, where it is already finished)
src/client/pages/Start.tsx     start page: language spoken and course (nothing of a course is loaded yet; texts and rules: lib/start-choice.ts)
src/client/components/InstallGuide.tsx „add to the home screen“ (device, browser, install offer: lib/install.ts)
src/course/                types.ts = everything a course has to provide; norwegian.ts, german.ts; current.ts = course of this start
src/course/text.ts         T('English', 'Norsk'): a text that carries both explanation languages (German course)
src/content/               Norwegian content
src/content-de/            German content (compact text format with strict checks: dsl.ts)
src/domain/                pure logic: FSRS, planner, grading, look-up, placement – same for both courses
src/ai/                    tutor prompts and checks; `target()` in prompts.ts adapts them to the German course
src/client/local/          backend in the browser (IndexedDB), AI tutor with the person's own key
src/server/main.ts         PC version: front door (front.ts) or, with --kurs=no|de, one course server (course-server.ts)
src/client/i18n/           interface texts; German source text = key; en.ts, no.ts, en-de.ts (texts that name the language being learned)
```

## Rules of the split

- A module may call `course()` only after `setCourse()` – therefore `main.tsx` imports everything else dynamically, and tests start with
  `import '../../src/course/use-norwegian.ts'` or `use-german.ts`.
- Switching the course stores the choice and reloads the page. Each course has its own database (`norsk-sprakcoach`, `deutsch-fuer-dich`).
  Storage keys that belong to one course use `course().storage.prefix`.
- Field names in the content are historical: `no` = the language being learned, `de` = the explanation; directions `no_de`/`de_no` likewise.
- Languages: the Norwegian course looks up its German texts in the English pack; the German course resolves `T(…)` with `locDeep`
  when an answer leaves the local backend (`i18n/content.ts`) and before grading (`exerciseForLang`).
- Numbers, times and abbreviations („50 kr“ = „femti kroner“): `domain/written-forms.ts` rewrites an answer like the solution before it is compared; word tables per language in `course/number-words.ts`.
- Multiple choice: the content names the right option, `mixOptions` (`domain/text.ts`) mixes the order with a fixed seed when the content is built;
  options such as „Alle drei“ keep their place. Word order: commas belong to the solution, not to the tiles, and do not count when grading.
- Due dates count calendar days (`domain/day.ts`): a card due today is due from the morning on. Checks of competences keep their exact time.
- Phone app/HTML version: every request runs through `onState` (`client/local/storage.ts`) – one IndexedDB transaction that first takes over what another
  tab has saved (`revision`). Never write the learning data in another way.
- Saved form since 1.7.0 (`client/local/archive.ts`): `data` holds the recent entries of `attempts`, `reviews` and `sessions`, older ones are in pieces under `old:…`
  that never change. In memory everything is complete. These three lists only grow at the end; code that changes an old entry must call `touchOld`
  in `backend.ts`, otherwise the change is not saved (`tests/integration/archive.test.ts` compares after simulated months).
- Colours: the German course overrides the `--color-*` variables under `html[data-course='de']` (styles.css).

## PC version (`src/server/`, 1.1.0)

The engine reads the course once at its start, so the PC version runs **one process per course**:

```
start.bat / npm start → dist/server.mjs (src/server/main.ts → front.ts)
  front door on PORT (and HTTPS_PORT in the network, own certificate, /zertifikat.crt)
  ├─ child process --kurs=no → course-server.ts → data/norsk.db    (learning data of „Norsk for Deg“ + the shared accounts)
  └─ child process --kurs=de → course-server.ts → data/deutsch.db  (learning data of „Deutsch für Dich“; signs in against data/norsk.db)
```

- The front door passes every request on to the course named by the cookie `vennskap_course` (set by `main.tsx` before the first request;
  without it Norwegian, so accounts from before 1.1.0 keep working). It adds `x-vennskap-client` with the real address for the limit of
  sign-in attempts (`clientAddress` in auth.ts, only trusted from 127.0.0.1).
- 1.10.0: over plain http only this PC reaches a course (`http-gate.ts`: decided by the addresses of the connection, never by a header). Other
  devices get the page with the steps to https, `/zertifikat.crt` and the files under `/app/` (phone app: its progress belongs to the address).
- 1.5.1: `course-process.ts` keeps each course running – after an unexpected end it is started again (0.5 to 30 s pause, at most five ends in
  ten minutes); meanwhile the front door answers 503 for this course only.
- 1.6.0, shared rules without database or interface: `domain/gap-cards.ts` (example sentences `content/examples-no.ts`, `content-de/examples.ts`; the gap is
  the word in brackets), `domain/writing-check.ts` (patterns per checklist item in `writing-needs.ts` of the course; the test demands that every model text
  fulfils them and that no right sentence of the courses gets a hint), `content/questions-no.ts` (questions from B1 in Norwegian; `payload.translation`).
- Each course server is the server of 0.32.1 with `course()` instead of the Norwegian content: seed, culture, forms, solutions, meanings,
  CSV import, backups of the phone app (`storage.backup`), Piper voices of the language (`de_…` / `no_…`, none for German yet), default
  interface language (`defaultUiLang()`: German for the Norwegian course as before, English for the German course).
- 1.2.0 one account for both courses (`accounts.ts`): users and sign-ins (cookie `nsc_session`) live in data/norsk.db. The German
  course server opens that database too, checks sign-ins there and creates the person's entry in data/deutsch.db on the first visit
  (`joinCourse`, same id; password there `!shared`); the display name is kept the same in both. At its start (`syncAccounts`) it takes
  over German accounts from 1.1.0 once (name taken → „name-de“) and afterwards removes people whose account no longer exists. The
  front door starts the Norwegian course first (it migrates the shared database).
- Migration 13 allows `no` as interface language (table copied once; tried on a copy of real data).
- The PC page (`public/index.html`) loads the same client; `main-server.tsx` uses the API instead of the local backend and the recordings of
  the phone app under `/app/audio…/`.
- Tests: `tests/server-helpers.ts` (`startTestApp` = one course server in memory, course from `use-*.ts`), `tests/integration/*` and
  `tests/e2e/{session,features,tutor,voice,german-server}.test.ts`.

## German content format (`src/content-de/dsl.ts`)

`{English|Norsk}` is a text in two languages. Lessons: `@` head, `!` goals, `#` introduction, `>` example, `+` word, `R`/`r` reading text and
translation, `=` summary; exercises `mc`, `rq`, `gap`, `de`, `to`, `ord`, `err`, `pair`, `conj` – the first option is always the right one, the
position is mixed with a fixed seed. Grammar: `@` head, `!` rule, `|` table, `~` explanation, `%` contrast, `x wrong → right : why`. Further
exercises per topic come from `grammar-more.ts` and are generated in `drills.ts` (only forms that follow from fixed tables).
