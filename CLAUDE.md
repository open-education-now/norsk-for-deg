# CLAUDE.md – project instructions for „Vennskap – Learn together“

One app („Vennskap“, Norwegian for friendship) with two courses – „Deutsch für Dich“ and „Norsk for Deg“: German (explained in English and Norwegian) and Norwegian (explained in English and German). Created 2026-12 from
„Norsk for Deg“ 0.32.1; its old folder (`norsk-sprakcoach`) was deleted on purpose – Vennskap in `E:\Vennskap` is the current project
and stays there. Read `docs/ARCHITECTURE.md` first.
Code comments, documentation and test names: English. German source texts are the keys of the interface.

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
- Real learning data of the PC version are in `data/*.db` (owner's accounts). Never delete or overwrite them; test the server only with
  temporary databases (`DATABASE_PATH`, `DATABASE_PATH_DE`) or `startTestApp` (in memory). Migrations: try them on a copy first.

## Commands

```bash
npm run build            # dist/public (PC version), dist/server.mjs, dist/public/app (phone app), dist/vennskap.html (single file)
npm start                # PC version: both courses at http://127.0.0.1:3000 (start.bat does install + build + start)
npm run dev              # PC version with rebuild on changes
npm run app              # only the phone app at http://localhost:4600
npm run users -- --kurs=de  # accounts of a course (benutzer.bat; without --kurs=de the Norwegian one)
npm run check            # typecheck, lint, tests, build
npm run test:e2e         # Playwright against dist/ (build first)
npm run vertonen -- de   # recordings (also: no, --dry-run, --check, --limit=n)
npm run audio:paket      # package of both recording folders for the GitHub release
```

After every development step run typecheck, lint, test, build (and e2e for UI changes) and write the real status into `docs/BACKLOG.md` and
`CHANGELOG.md`. Name tests that were not run.

## Rules

1. **Two courses, one engine.** Never import `src/content/*` or `src/content-de/*` in the client – go through `course()` (or `course/find.ts`).
   Anything that names a language, country, letter, article or holiday belongs to the course or needs an override.
2. **New interface text:** German in the code, then English in `i18n/en.ts`, Norwegian in `i18n/no.ts`; if it names the language being learned also
   `i18n/en-de.ts`. Checked by `tests/unit/i18n.test.ts` and `german-course.test.ts`.
3. **German content:** explanations always `T('English', 'Norsk')` / `{English|Norsk}`; every exercise has exactly one right option; nouns whose plural
   looks the same (der Koffer, das Mädchen) must not be used for article gaps. Increase `CONTENT_VERSION` in `content-de/index.ts`, only append
   exercises to published lessons (ids are sequential), then voice the new texts.
4. **Norwegian content** as in the old project: `src/content/*`, English in `en-learning.ts`/`en-korrekturen.ts`, `CONTENT_VERSION` in `content/index.ts`.
5. **No invented data**, no buttons without function, prerequisites are never skipped, solutions are not shown before an answer (`publicView`).
6. Special letters are never simply equated (ø/o, ö/o); ae/oe/ue/ss count as correct in German (`course().spelling`).
7. **Keys:** the person's own AI key only via `client/local/ai-settings.ts`, only in a request header to the provider, never in data or backups
   (`scripts/lint.ts`, `KEY_FILES`). No HTML from user/AI text.
8. React: never `useEffect` with an expression body. Touch targets at least 44 px. Pages are never translated by the browser (`translate="no"`).
9. Storage names of the Norwegian course (`norsk-sprakcoach`, `norsk.*`) never change – people would lose their progress.
10. zod: `import * as z from 'zod'`; error texts via `domain/zod-messages.ts`.
11. Tailwind: the class scanner does not know bracket values – use plain CSS classes instead.
12. Long shell commands are rejected on Windows: write bigger files with the Write tool. Git Bash changes arguments that start with `/`.
13. Recordings are not in Git (`public/app-audio*`, release package). The settings name origin and licence of the current recordings; all attributions,
    also of older versions (CC BY, CC BY-NC), stay in the README.

## Design

Both courses share components and differ in colours and pictures. Norwegian: snow, sage, forest, barn red; `FjordScene`. German: cream, cornflower
blue, gold, brick red; `RhineScene`, feasts in `lib/season.ts` (`germanFeast`). Text ≥ 4.5:1, borders ≥ 3:1 in both modes. Movement is CSS and stops
with „reduce motion“.

## Definition of done

A feature works in both courses and all their interface languages, handles errors, is tested and its status is written down.
