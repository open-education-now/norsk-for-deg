# Backlog & implementation status

As of 2026-12-15 · version 0.29.0
Legend: ✅ implemented and tested · 🟡 partial / with deviation · ⏳ open (stays in the backlog)

The IDs refer to the original requirements catalogue (German, not part of this repository).

## Didactics & curriculum

| ID | Prio | Status | Implementation / note |
| --- | --- | --- | --- |
| DID-01 | P0 | ✅ | Fixed competence graph (67 skills, prerequisites), lessons in a fixed order; the server rejects locked lessons/topics (403), also for AI generation and the tutor's exercise suggestions (0.16.1). |
| DID-02 | P0 | ✅ | Active recall, FSRS, examples with translation, application, learning from mistakes („Again“ cards in the same session), 9 exercise types, explanations in the interface language. Increasing share of Norwegian as a rule ✅ (0.14.0): tutor language „automatic by level“ (A0–A2 own language, B1 bilingual, from B2 Norwegian; level from the learning path). |
| DID-03 | P0 | ✅ | 6 sub-skills recorded separately; untested = „unknown“; note „learning estimate, not a certificate“. Listening (questions, dictation) and speaking (repeat aloud) have their own exercises. |
| DID-04 | P0 | ✅ | 46 lessons (A0 5, A1 12, A2 11, B1 7, B2 6, C1 5; 0.30.0), about 1,030 words/phrases, 28 grammar topics, over 700 lesson exercises incl. listening, speaking and dictation in every lesson (optional for completion); every lesson with introduction, examples, reading text (length per level according to docs/NIVEAUSTANDARDS.md), recall exercises and final feedback. Minimum scope per lesson checked by a test (content-levels). Zod-validated; every exercise is checked by a test with its model solution; multiple-choice/word-bank tasks reviewed for a second correct answer (0.16.1). Native-speaker review recommended – documents: `npm run content:review` → `docs/inhalte-pruefung.md/.csv`. |
| DID-05 | P1 | ✅ | Placement test ✅: level by level 5 exercises each (multiple choice, cloze, word order, find the error; one listening and from A1 one reading exercise with reading text or listening situation, listening exercises can be skipped), from 4/5 onwards to the next level, the result skips lessons (can be undone, without cards). Competence check with delayed review ✅ (0.13.0): 3 days after completion 4 automatically graded exercises of the lesson in the mixed session, from 75 % „consolidated“, otherwise repeated after 2 days (`domain/check.ts`, migration 8, also in the HTML version). |

## UX & design system

| ID | Prio | Status | Note |
| --- | --- | --- | --- |
| UX-01 | P0 | ✅ | 0.31.0: Norwegian landscape by time and season, Christmas design, learning animation. Palette from the catalogue + high-contrast variants (≥ 4.5:1 calculated). Inter/Manrope are used if installed locally (no web fonts embedded), otherwise the system font. |
| UX-02 | P0 | ✅ | Sidebar in groups (learn, practise, apply, evaluate; settings at the bottom) with counters for due cards and open mistakes; on phones a bottom bar with 4 main destinations + „more“ (0.12.0); back button on every page (0.15.6); lint checks that every menu entry has a route. |
| UX-03 | P0 | ✅ | Dashboard with next lesson, due cards, time choice, recommendation, daily goal and streak, real values and empty states; daily notice when vocabulary is due (0.16.1). Language choice on the first start of a device (0.17.0), welcome flow, then a short app tour with highlighted menu items (0.17.0, once per account, again via the settings). Study session in focus mode without sidebar, with „previous exercise“ (0.16.1). |
| UX-04 | P0 | 🟡 | Contrast re-measured in 0.12.0: text ≥ 4.5:1 in light and dark, input borders ≥ 3:1, smallest font 12 px, menu items on phones ≥ 44 px. Keyboard operation (all exercises via click/Enter, multiple choice and cards with 1–4), visible focus, semantic elements, ARIA, `lang="nb"`, audio never automatic, click alternative instead of drag and drop. No formal WCAG 2.2 audit carried out. |
| UX-05 | P1 | ✅ | Dark mode, font size, reduced animations ✅. Interface German/English ✅ (0.10.0), learning content in English too (0.15.0, without German leftovers for non-German speakers since 0.15.2/0.16.1). AI tutor and all AI explanations in the interface language ✅ (0.10.1). Context-aware tutor as a sidebar in the study session ✅ (0.13.0): knows the current exercise, reveals no solution before the answer (check + repair). |

## Study plan & exercise engine

| ID | Prio | Status | Note |
| --- | --- | --- | --- |
| LP-01 | P0 | ✅ | 5/15/30/60/90 min or custom; distribution 7/8/5/10 (per 30 min), times marked as estimates. |
| LP-02 | P0 | ✅ | The planner uses mastery values, error rate relative to attempts, last activity, time. Rule-based, always available; the AI only suggests focus areas, the backend validates. |
| LP-03 | P0 | ✅ | Pause, resume, shorten (remaining time freely selectable, 0.14.0), extend, swap/skip, autosave, browse back (read-only, 0.16.1), completion with result and next steps. |
| UE-01 | P0 | ✅ | 11 types: multiple choice (also with listening text), translation, cloze, word order, word pairs, flashcard, error detection, conjugation, noun inflection, dictation, repeat aloud. |
| UE-02 | P0 | ✅ | Deterministic, variants, NFC normalisation, typo tolerance with limits, æ/ø/å ≠ a/o („almost right“), ei/en variants equivalent. Open answers can be corrected by the AI (with reason/confidence) or by the user. With the English interface translations into German expect English answers (0.16.1). |
| UE-03 | P0 | ✅ | Complete exercise schema; solutions only after answering/revealing; AI exercises schema-checked, invalid ones not published. |

## Vocabulary & grammar

| ID | Prio | Status | Note |
| --- | --- | --- | --- |
| V-01 | P0 | 🟡 | FSRS-5 (own, tested implementation instead of a library – see E-03), review history, rating labels, directions separate. |
| V-02 | P0 | ✅ | Both directions, examples, gender, part of speech, forms; form training generated from the forms (0.18.0, `content/form-drills.ts`, practice id `forms`). Read aloud ✅, dictation ✅, synonyms/antonyms ✅ (0.14.0, 83 words, `content/relations.ts`, migration 9). |
| V-03 | P0 | ✅ | Search, topics, notes, own words, adoption from the tutor (with confirmation), duplicate detection, adoption by click from reading texts, CSV export and import (0.14.0, `domain/csv-import.ts`, also in the HTML version). |
| G-01 | P0 | ✅ | 22 topics (articles, gender, plural, pronouns, possessives, present, preterite, perfect, future, V2, subordinate clauses, relative clauses, reported speech, passive, conditional, adjectives/comparison, reflexive verbs, prepositions, modal verbs, questions, negation) with search and mastery. With AI every practice run creates 10 new exercises (0.16.1). Grammar bank since 0.18.0: 12 more fixed exercises per topic (15–17 per topic, `content/grammar-bank.ts`) – also enough variety without AI. |
| G-02 | P0 | ✅ | Contrastive explanations; tutor mistakes lead to „matching exercise“ (10 AI exercises on the topic if the matching lesson is unlocked, 0.16.1). |
| G-03 | P0 | 🟡 | Bokmål variants (a/en ending, ei/en, sju/syv …) accepted. Content versioned (CONTENT_VERSION, upsert, deactivation instead of deletion); corrections in the source code, no editorial UI. |

## AI tutor & learning intelligence

| ID | Prio | Status | Note |
| --- | --- | --- | --- |
| KI-01 | P0 | ✅ | 0.31.0: also in the phone app/HTML version with the person's own key (Claude, ChatGPT, Gemini, Mistral; simulated in tests, no real key tested). Free chat, targeted server-side context; tested with test mocks and with local models (Gemma 3/4 via Ollama). Claude API not tested with a real key. |
| KI-02 | P0 | ✅ | Explain, correct, exercise suggestion (matched to a lesson, 0.16.1), exercise generation, recommendation, vocabulary suggestions with confirmation, three correction modes incl. conversation review. Exercises only after the placement test or first lesson (0.15.4). |
| KI-03 | P0 | ✅ | Error journal with category, original, correction, explanation, learning goal, relevant attempts, timestamp; influences planning; gradings can be corrected. Filters by status, topic/error type, source, period and search text (0.14.3). |
| KI-04 | P1 | ✅ | 14 role plays (Norway) + 8 speaking scenarios incl. free conversation and exam simulation; voice mode (microphone, read aloud) in the tutor; conversation review. |
| KI-05 | P0 | ✅ | Zod schemas, 1 repair attempt, timeout, understandable errors, budget lock, no DB rights for the model; checks for formal address, third person, language mix and revealed solutions. |

## Listening, speaking, reading, writing (P1)

| ID | Status | Note |
| --- | --- | --- |
| H-01 | ✅ | 13 dialogues A0–C1, speech output via Piper on your own PC (11 open-source voices, matched to names and gender) or device voices, speed, sentence repetition, optional transcript/translation, comprehension questions, dictations. P2 dialects/podcasts ⏳. |
| S-01, S-02 | ✅ | Browser speech recognition (nb-NO). Consent with privacy notice, can be withdrawn; repeat aloud (no pronunciation score), guided/free dialogues (guided dialogues also without AI since 0.18.0, `content/dialogues.ts`), exam simulation, error analysis via conversation review; text fallback without microphone. Since 0.16.6 keyboard dictation by default on iPhone/iPad (text field + instructions; the app microphone with the 0.16.5 workaround stays selectable). 0.16.5 workaround for WebKit bug 321436 on iPhone/iPad (spoken cue „Jetzt du.“ before every further recording, recordings are never cut; other browsers: stop after 2 s of silence, own end if the browser reports none) – tested with test doubles, not yet on a real iPhone. Only in a secure context (127.0.0.1/https) – network mode offers https with a local certificate on its own port 3443. |
| L-01 | ✅ | 38 lesson reading texts (dialogues with speaker names), clickable words (lemma, meaning, forms, adding to the dictionary, AI meaning in context), sentence translation, summary, questions, read aloud, import of own texts (treated as data). |
| NP-01 | ✅ | Norskprøve training (0.25.0): practice tests A2, B1, B2 (`content/norskprove.ts`, `domain/exam.ts`, `pages/Norskprove.tsx`) – reading and listening checked automatically after handing in a part (solutions only from `POST /api/questions/:id/check`), writing with word counter, checklist and model text (only after own text), speaking with timer and phrases; suggested times shown, not enforced; results only on the device. Self-written tasks, not official, not reviewed by a native speaker. |
| L-02 | ✅ | Stories B1–C1 (0.25.0, `content/stories.ts`, `/lesen/geschichte/:id`): six texts with clickable words, recordings and comprehension questions. |
| W-01 | 🟡 | Free text with AI feedback (original/correction/reasons/6 criteria) – tested with mock and local model. Task catalogue with 11 suggestions + 10 writing tasks in „Norway“. Since 0.18.0 every task has a model text with translation, a checklist and useful phrases (`content/writing.ts`); without AI the learner compares with the model text. |

## Living & working in Norway (P1/P2)

| ID | Status | Note |
| --- | --- | --- |
| NO-01 | ✅ | Five topic worlds (housing/moving, job/career, everyday life/supplies, culture/integration, authorities/administration) with lessons from A1 to C1. |
| NO-02 | ✅ | Flat hunting, viewing, rental communication, transport, doctor, appointments, job ads, application, interview, meetings, presentation, e-mails, small talk; bank (A2) and health system (B1) as own lessons. |
| NO-03 | ✅ | Job from the profile → the AI tutor creates specialist vocabulary; saved specialist vocabulary (0.14.0): the AI suggests terms, the selection is saved with cards. |
| NO-05 | ✅ | „Kultur & Geschichte“ (0.26.0, `content/kultur.ts`, `pages/Culture.tsx`, `GET /api/kultur`): timeline in 13 stops, 13 flip cards „typisch norsk“, five regions arranged like a map with dialect notes, the year in Norway, eight famous people, numbers, quiz in Norwegian (solutions via `/api/questions/:id/check`). Every Norwegian word/sentence with a recording. Facts deliberately rounded; not reviewed by a native speaker. |
| NO-04 | 🟡 | Culture, holidays, friluftsliv, idioms, politics & society; factual questions only as links to official sources, authority scenarios fictional. Regional variants only in role plays and the dialect lesson (C1). |

## Data, technology, quality

| ID | Status | Note |
| --- | --- | --- |
| DATA-01 | ✅ | Relational DB with migrations, foreign keys, user assignment, timestamps (SQLite instead of Postgres, E-02). |
| DATA-02 | ✅ | Attempts/reviews as history, transactional and idempotent; ownership checks; content and user data separate. |
| STAT-01 | ✅ | Active/passive vocabulary (with definition), competence profile, weekly history, error rates. |
| DATA-03 | ✅ | JSON export, deletion (learning data/account), backup/restore documented, automatic daily backup at start, CSV export of vocabulary. No audio stored. |
| TECH-01 | 🟡 | Deviating stack (E-01). |
| TECH-02 | ✅ | Layers separated; validation + ownership check per request. |
| TECH-03 | ✅ | Exchangeable provider: Ollama/OpenAI-compatible (free, local) or Claude; key only in `.env`; a test proves it is not in the bundle/responses. |
| TECH-04 | ✅ | Local start with automatic migration + seed; fully usable without a key; test mocks marked. |
| TECH-05 | 🟡 | TTS: Piper locally on the server (`server/tts.ts`, cache, byte ranges for iPhone), otherwise device voices. STT: browser API. Real Piper only tested manually; automated tests use a test double. |
| TECH-06 | ✅ | Economical/balanced/intensive, cache (AI gradings), budget, token/cost overview, lock at the limit. |
| NFR-01 | ✅ | scrypt, HttpOnly/SameSite cookie, CSRF origin check, rate limits (login, AI), CSP, no HTML rendering of foreign content, logs without user content. |
| NFR-02 | ✅ | Loading/error states, timeouts/cancellation in the client, no double saving, an AI outage blocks nothing, AI content marked, generated exercises can be reported/disabled. |

## Acceptance criteria

| AC | Status | Evidence |
| --- | --- | --- |
| AC-01 | ✅ | Migration + seed + start, start page without invented data (integration/E2E), build, lint and typecheck with real `@types/react`. |
| AC-02 | ✅ | `tests/integration/api.test.ts`, `tests/e2e/session.test.ts` (reload in the browser). |
| AC-03 | ✅ | Integration test: state/due date change, duplicate requestId → 1 review, the other direction unchanged. |
| AC-04 | ✅ | Variants accepted (unit + E2E), hint/explanation for mistakes, user and AI correction. |
| AC-05 | ✅ | Correction „Jeg har jobbe i dag“ → „Jeg har jobbet i dag“, error journal, exercise suggestion; invalid JSON caught (mock + local model). |
| AC-06 | ✅ | Planner unit test + integration (error weights); export contains real data; no level increase by time alone. |
| AC-07 | ✅ | Without a key/on timeout: core learning works; key not in the bundle; foreign data 404. |
| AC-08 | ✅ | E2E: no horizontal overflow (390 px) on 6 pages, core flow by keyboard. |

## Current test status (0.16.1, 2026-12-10, Windows)

| Check | Result |
| --- | --- |
| `npm run typecheck` | ✅ 0 errors |
| `npm run lint` | ✅ 0 problems |
| `npm test` | ✅ 235/235 |
| `npm run build` | ✅ |
| `npm run test:e2e` | ✅ 21/21 |
| Browser (test server) | ✅ 0.16.1 with the real model gemma4:12b: tutor recognises the matching lesson (free lesson → „go to lesson“, locked lesson → hint to the learning path), „matching exercise“ creates 10 AI exercises and starts them (approx. 40 s), „previous exercise“, „continue (n open)“ instead of „repeat“, English answer accepted for a Norwegian → German translation, vocabulary notice once per day. Not checked in the browser: grammar „practise (10 new exercises)“ with a real model (same flow, tested with a mock in the integration test). |
| Real AI (Ollama, Gemma 3 12B and Gemma 4 12B) | ✅ `scripts/modellvergleich.ts`: tutor correction, English explanation, writing feedback, explain word, recommendation, role play – 3 runs each, both 18/18. |

**Never checked so far:** iPhone with installed certificate and microphone over https, real Claude API, real
installation of the phone app on iPhone/Android, formal WCAG audit, native-speaker review of the content.

History: 2026-12-01 sandbox 78 tests/14 E2E · 0.13.0 169/18 · 0.14.0 187/20 · 0.15.0 208/21 · 0.16.1 235/21.
0.32.1: 372 tests/38 E2E (2026-12-17), additionally looked at on a virtual Android phone. Details per version: `CHANGELOG.md`.

## Variants

- **Server version** (`npm start` or `start.bat`): all functions, data in SQLite.
- **HTML version** (`dist/norsk-sprakcoach.html`): no installation, same learning logic, data in IndexedDB with backup export/import, AI tutor with an own key.
- **Phone app** (`/app/`, installable web app): like the HTML version, offline after installation.

## Known limitations

- Real push messages need a server and are not possible in the phone app; calendar and (Android) app notice instead (`docs/PUSH-NOTIFICATIONS.md`).
- AI in the phone app: no AI-made exercises, no tutor inside the session, no specialist vocabulary (PC version only).
- `node:sqlite` is experimental in Node 22 (works; the warning is suppressed).
- Headless Chromium has no Norwegian voice → read-aloud is disabled there (correct behaviour).
- If the phone cannot reach the PC although everything is correct on the PC: disconnect the PC from the Wi-Fi once and reconnect.
- https in network mode needs OpenSSL (Git for Windows); without it, it stays http without microphone on phones.
- Content not proofread by a native speaker (review documents: `docs/inhalte-pruefung.md/.csv`).
- New lessons (0.13.0/0.14.0) are at the end of their level; anyone already further along only gets them suggested when nothing is open ahead (always selectable in the learning path).
- Competence check only in the mixed session („learn today“).
- English learning content is machine-translated (`i18n/en-learning.ts`), partly corrected by hand, not checked by a native speaker. Review/correct: `npm run uebersetzung:pruefen` / `uebersetzung:uebernehmen`.
- Without Piper, real female and male voices in dialogues only if the device has both; otherwise only a different pitch.
- Radio: only NRK live streams; the stream address may change (`domain/radio.ts`).

## Next steps

1. Optional: transfer progress between devices via QR code (0.25.0 only has the backup reminder).
2. Install the phone app on a real iPhone/Android and test the microphone over https.
3. Have the content reviewed by a native speaker (`docs/inhalte-pruefung.csv`).
4. More lessons per level; synonyms/antonyms for more words.
5. Optional: local speech recognition (Whisper).
6. Optional: integrate ts-fsrs (E-03).
