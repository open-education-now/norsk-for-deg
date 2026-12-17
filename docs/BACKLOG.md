# Status and open points

## Status of 1.0.0 (2026-12-17)

| Area | German | Norwegian |
| --- | --- | --- |
| Lessons, grammar, flashcards, form training, placement, reviews | done | done (from 0.32.1) |
| Listening, speaking, reading, stories, writing, guided dialogues | done | done |
| Practice tests A2/B1/B2, culture, topic worlds, Advent calendar, radio | done | done |
| Interface languages | English, Norwegian | English, German |
| AI tutor with the person's own key | prompts and checks done, **not tried with a real provider** | as in 0.32.1 |
| Recordings | 3,078, length checked; not listened to (`docs/VERTONUNG.md`) | taken over |

## Tested

See the latest entry in `CHANGELOG.md`. Automatic checks of the German course (`tests/unit/german-course.test.ts`): every exercise is valid in both
languages and accepts its own solution; options, pairs and word lists are unambiguous; every explanation and every interface text exists in English
and Norwegian; tutor prompts contain nothing Norwegian; feasts by date. Browser tests: 25 pages in both languages, switching, offline use.

## Not tested

- real iPhone and Android phone with the fused app (a virtual Android phone was fine)
- AI tutor in the German course with a real provider
- the content by a teacher of German; the explanations by a native Norwegian speaker; the voices by a native listener
- publishing (GitHub workflow, recordings release) – needs the owner's consent

## Open ideas

- Functions of the former PC version that need a server or generate content with AI: exercises made by AI, tutor inside the session, vocabulary for the job
  (the code is still there behind `fullAi()`)
- more lessons B1–C1, more listening texts, genitive and adjective drills in sentences from the lessons
- further courses: a new file in `src/course/` with its content is enough
