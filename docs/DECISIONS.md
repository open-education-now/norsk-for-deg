# Technical decisions

Format: decision · reason · consequence / way back.

## E-01 Stack deviation: Node server + React instead of Next.js/shadcn/Supabase/Recharts

**Context.** The development environment had no network access for package installations. Next.js, shadcn/ui,
Supabase, ts-fsrs, Recharts and lucide-react could not be installed and therefore not built or tested.
Available were React 19, TypeScript 6, Tailwind CSS 4, Zod 3, esbuild, react-icons (incl. Lucide), tsx,
Playwright and Node 22 with `node:sqlite`.

**Decision.** Implementation with exactly these tools so that every function could actually be built and tested
(requirement: „do not claim to have tested …“, a justified deviation is allowed).

**Way back.** The learning logic (`src/domain`) is framework-independent; services encapsulate SQL; the API is a
classic JSON REST API. A move to Next.js (route handlers call the same services) and PostgreSQL
(new repository implementation) is possible without rewriting the learning logic.

## E-02 SQLite (node:sqlite) instead of PostgreSQL/Supabase

Personal single-user app, local data sovereignty, no additional infrastructure, transactional, with
foreign keys and migrations. Backup via `VACUUM INTO`. `node:sqlite` is marked „experimental“ in Node 22
(the warning is suppressed); the API is only used via `src/server/db/database.ts`.
For multi-device sync or hosting, PostgreSQL/Supabase would be the next step (open decision: hosting).

## E-03 Own FSRS-5 implementation instead of ts-fsrs

The catalogue asks for an established library. ts-fsrs could not be installed offline. Implemented is
the published FSRS-5 algorithm (default parameters `w`, target retention 0.9, long-term mode with
day intervals, without fuzz) in `src/domain/fsrs.ts` with unit tests against the known initial values
(S₀ = w₀..w₃, D₀(Good) = w₄ − e^(2·w₅) + 1, intervals 1/2/3/16 days for a new card).
**Way back:** interface `Scheduler`; ts-fsrs can be plugged in without data migration (stability,
difficulty, due date have identical semantics). Recommendation: after `npm install`, add ts-fsrs and
check it against the existing tests.

## E-04 Tailwind CSS 4 via the JS API

Instead of the CLI/PostCSS, `compile()` from `tailwindcss` is used; class candidates are scanned from `src/client`
(`scripts/build-lib.ts`). The result is identical Tailwind CSS without additional packages.
Note: the scanner does not recognise arbitrary values containing brackets (e.g. `pb-[env(...)]`) – use plain CSS
classes for those (see `styles.css`).

## E-05 Own component system instead of shadcn/ui

`src/client/components/ui.tsx` recreates the shadcn building blocks used (Button, Card, Badge, Input, Select,
Alert, Progress, EmptyState …) – same principles (variants, Tailwind classes, accessibility), without the
Radix dependency.

## E-06 Lucide icons via react-icons

`react-icons/lu` contains the Lucide icon set and was available. Switching to `lucide-react` is a pure
import change.

## E-07 Charts as own SVG instead of Recharts

Only a weekly history is needed; a small, accessible SVG bar chart with a table alternative
is enough. Recharts can be added for P1/P2 statistics if needed.

## E-08 Local authentication instead of Supabase Auth

scrypt password hash, random session token (only SHA-256 stored), HttpOnly/SameSite=Strict cookie,
origin check against CSRF, login rate limit. Several local accounts possible; every query is bound to the user.

## E-09 Claude adapter via fetch, exchangeable

`AiProvider` interface; `AnthropicProvider` talks to the Messages API without an SDK. Models and prices are
configurable (default: `claude-sonnet-5-5` for tutor/writing, `claude-haiku-5-5` for grading,
generation, recommendation). Prices (as of 2026-11-30): 2/10 and 0.10/0.50 USD per million input/output tokens.
Costs are shown as an estimate. **The real API was not called** (no key, no network);
the processing is tested with a clearly marked test mock.

## E-10 Speech output via the Web Speech API

Free, local, without data transfer. Only offered if a Norwegian voice is available; otherwise a
disabled icon with a hint. *Update (0.12–0.15):* optionally server-side speech output with **Piper** (open source,
local, see README); dialogues distribute male/female voices by name.

## E-11 Lint

typescript-eslint was not available offline. `tsc` runs with `strict`, `noUnusedLocals/Parameters`,
`noUncheckedIndexedAccess`, `noImplicitReturns`. In addition `scripts/lint.ts` checks project-specific rules
(no `any`, no `console.log`, no `innerHTML`, no keys, no `process.env` in the client, no dead
navigation entries, `.env` in `.gitignore`, no `useEffect` with an expression body). ESLint can be added later.

## E-12 Planner rules

Budget distribution according to LP-01 (7/8/5/10 of 30 minutes), with a large review backlog up to 40 % reviews.
Unusable budget flows into new content → application → grammar → review. Priority of an exercise:
error pressure of the category (open mistakes / attempts, 30 days), weakness of the skill, last answer wrong,
never practised, penalty if < 24 h ago. Lessons are completed at ≥ 60 % (last attempt per exercise).
*Update (0.15.0):* exercises are no longer repeated within the same session (no duplicate exercises);
„Again“ flashcards come back once at the end of the session.

## E-13 Grading of open answers

Deterministic first (normalisation, variants, typo tolerance only for longer answers and not in
word endings or with æ/ø/å). Unrecognised translations can be „re-graded“: by the AI (with confidence,
marking, cache) or by the user. Mastery values are recomputed from the history after corrections.

## E-14 Open-source language models via an OpenAI-compatible interface

At the user's request free, local operation is possible. `OpenAICompatibleProvider` talks to
`/v1/chat/completions` – so Ollama, LM Studio, llama.cpp server and vLLM work with the same
adapter. Local models cause no costs (prices 0) → no budget lock. JSON mode via
`response_format: json_object`; `<think>` sections of reasoning models are removed before parsing;
`reasoning_effort: 'none'` is always sent to Ollama (otherwise thinking models return truncated JSON).
*History:* the default was initially the Norwegian-trained **Borealis** models of the National Library of Norway;
in practice they only answered in Norwegian, so the default is now **Gemma 3** (12B/4B), with `gemma4:12b`
recommended (model comparison: `docs/modellvergleich.md`; Qwen MoE tested and not adopted:
`docs/modellvergleich-qwen.md`).
The HTML version and the phone app stay without AI; technically they could talk to a local Ollama directly
(no secret in the browser needed, `OLLAMA_ORIGINS` required) – a possible later extension.
