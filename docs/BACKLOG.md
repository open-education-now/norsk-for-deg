# Status and open points

## Status of 1.4.2 (2026-12-22)

| Area | German | Norwegian |
| --- | --- | --- |
| Lessons, grammar, flashcards, form training, placement, reviews | done | done (from 0.32.1) |
| Listening, speaking, reading, stories, writing, guided dialogues | done | done |
| Practice tests A2/B1/B2, culture, topic worlds, Advent calendar, radio | done | done |
| Interface languages | English, Norwegian | English, German |
| AI tutor with the person's own key | prompts and checks done, **not tried with a real provider** | as in 0.32.1 |
| Recordings | 3,078, length checked; not listened to (`docs/VERTONUNG.md`) | taken over |
| PC version (accounts, Ollama, network, user management) | done, tested in the browser; Piper: no German voices (recordings instead) | as in 0.32.1 |

## Tested

See the latest entry in `CHANGELOG.md`. Automatic checks of the German course (`tests/unit/german-course.test.ts`): every exercise is valid in both
languages and accepts its own solution; options, pairs and word lists are unambiguous; every explanation and every interface text exists in English
and Norwegian; tutor prompts contain nothing Norwegian; feasts by date. Browser tests: 25 pages in both languages, switching, offline use.

1.4.2 (2026-12-22): typecheck, lint, 406 unit/integration tests, 62 browser tests, build passed. All eight real radio stations played (muted) in Microsoft
Edge 159 on the page of the PC server.

## Not tested

- radio (AAC streams, 1.4.2) in Safari/on the iPhone and in Firefox
- real iPhone and Android phone with the fused app (a virtual Android phone was fine)
- AI tutor in the German course with a real provider
- the content by a teacher of German; the explanations by a native Norwegian speaker; the voices by a native listener
- 1.0.0 was pushed, its GitHub run failed at the update test (fixed in 1.1.0) – the old phone app stayed online; 1.1.0 is not published yet
- `netzwerk.bat` and `start.bat` on the owner's PC with the copied data

## Open ideas

- German Piper voices for the PC version (e.g. „thorsten“, CC0) – would need a download; the recordings cover the course texts
- more lessons B1–C1, more listening texts, genitive and adjective drills in sentences from the lessons
- further courses: a new file in `src/course/` with its content is enough
