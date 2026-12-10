# Architecture overview

```
Browser (React 19, Tailwind 4)
   │  JSON via /api/*  (cookie session, x-requested-with, origin check)
   ▼
Node HTTP server  ── src/server/http.ts (router, Zod, errors, security headers)
   │
   ├─ routes.ts ─────────── thin layer: validation + calling the services
   ├─ services/ ─────────── application logic + SQL (content, progress, cards, sessions, plan-input, stats)
   │      └─ uses src/domain (pure, testable): fsrs, grading, planner, mastery, exercise-schema
   ├─ ai/ ───────────────── AiService (budget, rate limit, mode, validation, usage log)
   │      └─ AiProvider  ← AnthropicProvider (fetch) | OpenAI-compatible (Ollama, LM Studio …) | test mock
   ├─ tts.ts ────────────── Piper speech output (local, optional) with cache and byte ranges
   └─ db/ ───────────────── node:sqlite, migrations, seed (from src/content), CLI
```

The **HTML version and the phone app** use the same React interface without a server:
`src/client/local/backend.ts` answers the same `/api/*` requests in the browser (data in IndexedDB, no AI).
New learning logic therefore always has to be mirrored there as well.

## Data model (excerpt)

| Area | Tables |
| --- | --- |
| Account | `users`, `auth_sessions`, `profiles`, `user_settings` |
| Content (versioned, seed) | `skills`, `lessons`, `grammar_topics`, `exercises`*, `vocabulary`*, `content_meta` |
| Learning progress | `lesson_progress`, `attempts`, `mastery`, `error_events`, `learning_sessions` |
| Vocabulary | `user_vocabulary`, `cards` (per direction), `reviews` (history with state before/after) |
| AI | `conversations`, `messages`, `generated_content` (incl. invalid output), `usage_events` |

\* `owner_user_id` = NULL for editorial content, otherwise a user's own/AI-generated entries.

Idempotency: `attempts(user_id, request_id)` and `reviews(user_id, request_id)` are UNIQUE.

## Study session (LP-01..03)

1. `POST /api/sessions {minutes, mode}` → `buildPlannerInput` (DB) → `planSession` (pure) → store the steps.
   With `aiGenerate` the AI first creates 10 exercises and the session uses exactly these (`exerciseIds`).
2. Steps in the order review (`review` …) → new (`intro`, `exercise` …, `lesson_complete`) → grammar → application.
3. Every answer: `POST …/steps/:i/answer` → `grade()` → `attempts` + `mastery` + possibly `error_events` (transaction).
4. `POST …/advance {from}` moves the cursor (idempotent via `from`). A reload reads the same state;
   `GET …/steps/:i` shows earlier steps read-only.
5. `lesson_complete` evaluates the lesson (≥ 60 %) → `lesson_progress` + cards in both directions.
6. Pause/resume, shorten, extend, swap, finish, summary.

## AI flow (KI-01..05)

`learnerContext()` assembles specifically the level, current lesson, up to 6 open mistakes and 25 words
(for the tutor additionally the lesson list with status). `AiService.structured()` checks configuration,
budget and rate limit → calls the model → extracts JSON → validates with Zod → on error exactly one repair attempt
→ otherwise 502 with an understandable message. Every call (also invalid ones) is logged in `usage_events` with
estimated costs. The backend decides what is stored (e.g. only corrections of kind „error“ go into the error
journal, vocabulary only after confirmation, generated exercises only after the schema and unlock checks).

## Languages

Interface texts are written in German in the code and translated with `t()` (`src/client/i18n/en.ts`).
Learning content is German; with the English interface `localizeContent` (`src/client/i18n/content.ts`)
replaces it in every API response with the English version (`en-learning.ts`, `en-korrekturen.ts`).
