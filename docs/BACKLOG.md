# Status and open points

## Status of 1.14.0 (2026-12-29)

| Area | German | Norwegian |
| --- | --- | --- |
| Lessons, grammar, flashcards, form training, placement, reviews | done | done (from 0.32.1) |
| Listening, speaking, reading, stories, writing, guided dialogues | done | done |
| Practice tests A2/B1/B2, culture, topic worlds, Advent calendar, radio | done | done |
| Free practice (own choice of completed lessons, kind, time) | done | done |
| Week review of the last 7 days, picture to share (1.8.0) | done | done |
| Guide „first steps“ at the opening (one or two pages since 1.11.0), whole guide in the settings | done | done |
| Report a mistake, typed speaking exercises, words of skipped lessons (1.11.0) | done | done |
| Guide „add to the home screen“ with device recognition (1.9.0) | done | done |
| Numbers, times and abbreviations in answers (50 kr = femti kroner) | done | done |
| Arrange the overview by drag and drop | done | done |
| Example sentence for every lesson word, flashcards with a gap | done | done |
| Check of a text without AI (simple rules) | done | done |
| Comprehension questions from B1 in the language itself | done before; no translation button | done, 77 questions with translation |
| Interface languages | English, Norwegian | English, German |
| AI tutor with the person's own key | prompts and checks done, **not tried with a real provider** | as in 0.32.1 |
| Recordings | 3,979 with ElevenLabs, length checked (`docs/VERTONUNG.md`) | 3,680 with ElevenLabs, length checked |
| PC version (accounts, Ollama, network, user management) | done, tested in the browser; Piper: no German voices (recordings instead) | as in 0.32.1 |

## Tested

See the latest entry in `CHANGELOG.md`. Automatic checks of the German course (`tests/unit/german-course.test.ts`): every exercise is valid in both
languages and accepts its own solution; options, pairs and word lists are unambiguous; every explanation and every interface text exists in English
and Norwegian; tutor prompts contain nothing Norwegian; feasts by date. Browser tests: 25 pages in both languages, switching, offline use.

Phone tests by the owner (marked as done in the owner's dashboard by 2026-12-23; only the check marks are known, no details or problems were reported):
real iPhone and Android phone with the fused app; 1.8.0 week review looked at on the phone, also in the German course and with English interface,
„Als Bild teilen“ tried; 1.7.0–1.7.2 on a real iPhone: „Nach Updates suchen“, the returning update notice and taking over the existing data.

1.9.1 (2026-12-29): typecheck, lint, 620 unit/integration tests, 82 browser tests, build passed. The browser tests ran with the Chromium
that was on the PC (headless shell 1260) instead of the one Playwright 1.63.0 names (1243, not installed) – by a link in a temporary folder, nothing
was downloaded. Not looked at by hand in a browser: the changes of this version (only the phone app of 1.9.0 was walked through before the work).
Not run: `netzwerk.bat`, `setup-stimmen.ps1` (syntax checked), the front door over https with a phone, Piper, a real AI model. The new
explanations and corrections of both courses were read by a second pass of Claude, not by a teacher. Review of the whole project:
the detailed report, kept on the owner's PC and not in the repository (217 findings and what the authors noticed on the way).

1.10.0 (2026-12-29): typecheck, lint, 627 unit/integration tests, 83 browser tests, build passed (Chromium as for 1.9.1). The other device was a connection from
127.0.0.2 to the built PC server with http, https and its own certificate; the pages were looked at in screenshots (light). Not run: `netzwerk.bat`
(syntax and text checked; it changes the firewall), a real phone in the Wi-Fi, installing the certificate on iPhone or Android.

1.11.0 (2026-12-29): typecheck, lint, 634 unit/integration tests, 86 browser tests, build passed (Chromium as for 1.9.1). New pages looked at in
screenshots (phone size, light, Norwegian course in German; welcome and report also in the German course in English, dark). Not tried: a real phone, sending a report on GitHub or by mail, a real microphone.

1.12.0 (2026-12-29): typecheck, lint, 634 unit/integration tests, 86 browser tests, build passed (Chromium as for 1.9.1). Looked at in screenshots: grammar list and
two new topics (phone size, light, German), one topic and one exercise (PC size, dark, English). The twelve topics were read by two further passes of Claude (28 clear
corrections, all applied), not by a teacher. Not tried: a real phone; not every exercise was clicked through by hand.

1.12.1 (2026-12-29): typecheck, lint, 634 unit/integration tests, 86 browser tests, build passed. The notes of the review about the German course were gone through
one by one: 31 lines corrected in exercises, translations and explanations; the others were corrected before or left on purpose (harmless extra answers, matters of taste). No recording is
affected. Not looked at in the browser, not read by a teacher.

1.13.0 (2026-12-29): typecheck, lint, 634 unit/integration tests, 86 browser tests, build passed. Twelve new listening texts (six per course), read by a second
pass of Claude. Looked at in screenshots of the phone app (English interface, both courses): list and one C1 text with transcript and translation; the exercises of the new texts
were not looked at in the browser. Not read by a teacher.

1.14.0 (2026-12-29): typecheck, lint, 638 unit/integration tests, 87 browser tests, build passed. Second parts of twelve reading texts (B2, C1) and about 185
dictionary entries, read by a second pass of Claude; its findings are corrected. Looked at in screenshots of the phone app (English interface): two of the twelve texts. Not
read by a teacher; the legal notes in b2-06 were not checked by a lawyer.

A browser test that sometimes failed (a condition given as a string, forbidden by the content security policy) was repaired.

The GitHub run of 551d78a failed in one browser test (`standalone.test.ts`, navigation: link „KI-Tutor“ missing after a reload), so that nothing was published. The same
code had passed before; 45 repetitions on the PC, also with a slowed browser, did not show it. Cause unknown; the test now reports the state of the menu.

Open after 1.14.0:
- **Recordings of 1.14.0**: 219 made on 2026-12-29 (11,743 characters, about 0.94 $), length check of all 4,311 German recordings passed. Confirmed
  by the owner on 2026-12-29. Part of the package `audio-0e64c42b6504`.
- **Public recordings package**: `audio-0e64c42b6504` packed and published on 2026-12-29 (8,107 recordings of both courses, 127.8 MB, everything up to 1.14.0; unpacked and compared:
  identical with the folders). The owner decided on 2026-12-29 not to wait for the written confirmation of ElevenLabs; README and the notice in the package keep naming the terms.
- **Recordings of 1.13.0**: made on 2026-12-29 with the owner's okay (229 texts, 9,526 characters, about 0.76 US dollars before tax); `--check`: 7,888 of 7,888 plausible,
  every speaker keeps one voice. Listened to and confirmed by the owner on 2026-12-29; part of the package named above.
- **Recordings up to 1.12.1**: complete on the owner's PC since 2026-12-29 (120 texts made again or new, 7,435 characters, about 0.59 US dollars before tax; `--check`: 7,659 of
  7,659 plausible; the 126 new ones were listened to and confirmed by the owner). Six German recordings that said a number
  at the end of a sentence wrongly („fünfzigster Aber“ for „50. Aber“) were made again on the same day after the rule in `scripts/german-speech.ts` was corrected.
- **Owner's decisions**: imprint details. (The two changed scenes – role play at the
  authority, phrase at the checkout – were confirmed by the owner on 2026-12-29.)
- **To watch**: the stricter typing tolerance (1.9.1) and the second round of the placement test – change them when learners complain.
- **Projects**: card „da = als“ (needs a recording), exam
  training, pronunciation, a language pass of the German course by a teacher, splitting `backend.ts`/`routes.ts`/`Session.tsx`, zod imports
  in four files before the lint rule for them can be switched on, arrow keys for the remaining radio groups.

1.9.0 (2026-12-23): typecheck, lint, 482 unit/integration tests, 82 browser tests, build passed. The guide was looked at in Chromium with the
identification of an iPhone, an Android phone and Instagram; the install offer of the browser was imitated. The guide „first steps“ was looked at in Chromium (phone, German; PC, first step in Norwegian). Not tried: a real iPhone or Android
phone, Samsung Internet and Firefox (the names of their menu items were not confirmed by a source).

1.8.0 (2026-12-22): typecheck, lint, 467 unit/integration tests, 74 browser tests, build passed. The picture was checked as a downloaded PNG
(1080 × 1350) in Chromium and looked at; the share menu of a phone was not tried.

1.7.3 (2026-12-22): typecheck, lint, 465 unit/integration tests, 73 browser tests, build passed. Piper in the browser test is a test double.

1.7.2 (2026-12-22): typecheck, lint, 464 unit/integration tests, 73 browser tests, build passed.

1.7.1 (2026-12-22): typecheck, lint, 464 unit/integration tests, 72 browser tests, build passed.

1.7.0 (2026-12-22): typecheck, lint, 462 unit/integration tests, 72 browser tests, build passed. Long history: simulated, not from a real person; speed measured in a slowed-down
Chromium, not on a real phone.

1.6.0 (2026-12-22): typecheck, lint, 448 unit/integration tests, 71 browser tests, build passed. The writing rules found nothing in the right sentences and
texts of both courses. The content update ran on copies of the owner's databases, learning data unchanged. Text on the shorter landscape at least 5.1:1 (390 and
320 px). Start button in view in both courses, also with Verdana. All recordings made again with ElevenLabs: 3,573 Norwegian, 3,978 German; length plausible in all, searched for remains of cuts, long pauses, clipping and
loudness; a sample was approved by the owner, single words not checked. After that: 457 unit/integration tests, 71 browser tests.

1.5.1 was refused by the check on GitHub (step „Browser tests“), the public phone app stayed at 1.5.0.

1.5.1 (2026-12-22): typecheck, lint, 436 unit/integration tests, 68 browser tests, build passed. By hand on the built PC server (temporary data): unreadable
address, broken cookie, one course process killed and started again. Phone overview measured in both courses (light and dark design; text on the landscape
at least 6:1 at 390 and 320 px width).

1.5.0 (2026-12-22): typecheck, lint, 427 unit/integration tests, 66 browser tests, build passed. Free practice looked at in screenshots
(PC and phone size, light); not tried on a real phone, Norwegian interface texts not read by a native speaker.

1.4.2 (2026-12-22): typecheck, lint, 406 unit/integration tests, 62 browser tests, build passed. All eight real radio stations played (muted) in Microsoft
Edge 159 on the page of the PC server.

## Not tested

- 1.8.0: the week review with Norwegian interface only through the automatic checks, not looked at; the Norwegian texts of the week review by a native speaker
- 1.6.0: the example sentences, the Norwegian questions and the hints for writing by a native speaker or teacher; the new recordings (pronunciation of single words)
- 1.5.1: the added word orders and commas by a native speaker; the two new recordings were checked for length, not listened to
- radio (AAC streams, 1.4.2) in Safari/on the iPhone and in Firefox
- AI tutor in the German course with a real provider
- the content by a teacher of German; the explanations by a native Norwegian speaker; the voices by a native listener
- `netzwerk.bat` and `start.bat` on the owner's PC with the copied data

## Open ideas

- further stages of the review of 2026-12-22 (report on the owner's PC)
- conversation cards for two people under „Sprechen“, linked to completed lessons (draft on the owner's PC); first have the Norwegian questions read by a native speaker
- German Piper voices for the PC version (e.g. „thorsten“, CC0) – would need a download; the recordings cover the course texts
- more lessons B1–C1, more listening texts, genitive and adjective drills in sentences from the lessons
- further courses: a new file in `src/course/` with its content is enough
