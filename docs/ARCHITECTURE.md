# Architecture

One engine, two courses. The app is a static website (React 19, Tailwind v4, esbuild); there is no server.

```
src/client/main.tsx        start: choose the course (address ?kurs=, stored choice, existing Norwegian learners) → setCourse → main-local.tsx
src/client/course-choice.ts  first question „Which language do you want to learn?“ (plain DOM, nothing of a course is loaded yet)
src/course/                types.ts = everything a course has to provide; norwegian.ts, german.ts; current.ts = course of this start
src/course/text.ts         T('English', 'Norsk'): a text that carries both explanation languages (German course)
src/content/               Norwegian content
src/content-de/            German content (compact text format with strict checks: dsl.ts)
src/domain/                pure logic: FSRS, planner, grading, look-up, placement – same for both courses
src/ai/                    tutor prompts and checks; `target()` in prompts.ts adapts them to the German course
src/client/local/          backend in the browser (IndexedDB), AI tutor with the person's own key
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
- Colours: the German course overrides the `--color-*` variables under `html[data-course='de']` (styles.css).

## German content format (`src/content-de/dsl.ts`)

`{English|Norsk}` is a text in two languages. Lessons: `@` head, `!` goals, `#` introduction, `>` example, `+` word, `R`/`r` reading text and
translation, `=` summary; exercises `mc`, `rq`, `gap`, `de`, `to`, `ord`, `err`, `pair`, `conj` – the first option is always the right one, the
position is mixed with a fixed seed. Grammar: `@` head, `!` rule, `|` table, `~` explanation, `%` contrast, `x wrong → right : why`. Further
exercises per topic come from `grammar-more.ts` and are generated in `drills.ts` (only forms that follow from fixed tables).
