# Comparison with Babbel (Norwegian)

As of 2026-12-15, version 0.30.1. Purpose: where „Norsk for Deg“ already holds its own for Norwegian, and what is missing.
Only what is stated on the pages linked below counts as known about Babbel; nothing was tried out in the Babbel app itself.

| | Babbel Norwegian (public statements) | Norsk for Deg |
| --- | --- | --- |
| Lessons | number not published on the pages read; [10–15 minutes each](https://www.babbel.com/learn-norwegian) | 46 lessons, A0 5 · A1 12 · A2 11 · B1 7 · B2 6 · C1 5 |
| Level | not stated; one [user review](https://ca.trustpilot.com/review/babbel.com?page=4) says the course ends in the middle of A2 (single opinion, not verified) | A0 to C1, thinner from B1 on |
| Everyday dialogues | [yes](https://www.babbel.com/learn-norwegian) | 13 listening dialogues, guided dialogues, reading text in every lesson |
| Listening and speaking in the lesson | native audio; speech recognition according to a [review](https://www.langoly.com/babbel-norwegian/) | since 0.30.0 in every lesson: listen & choose, repeat aloud, dictation (one lesson each without dictation possible) |
| Voices | recorded by native speakers | synthetic (trained on Norwegian speech), not checked by a native speaker |
| Review | spaced repetition | spaced repetition (FSRS-5), mistake repetition, competence check after some days |
| AI conversation | „Babbel Speak“: [languages named are Spanish, French, German, Italian](https://www.babbel.com/babbel-conversation-practice) | AI tutor in Norwegian, only in the PC version with a local model; phone app: guided dialogues |
| Exam preparation | not stated | Norskprøve training |
| Price | [from about 13 USD a month](https://www.mezzoguild.com/online-norwegian-courses/) (third party, may be out of date) | free, no account, works offline |
| Content made by | language experts | editorially with AI, **not proofread by a native speaker** |

## What is still missing

1. **Proofreading by a native speaker** – the biggest difference. All content was read once completely in 0.30.1 (`docs/LANGUAGE-REVIEW.md`), but by the AI assistant. The material for it is ready: `docs/inhalte-pruefung.md/.csv`.
2. **More lessons from B1 on**; the standards in `docs/NIVEAUSTANDARDS.md` show how far the vocabulary is from the real level.
3. **App stores**: the phone app is a web app that is added to the home screen; no entry in the App Store/Play Store.
4. **Synchronisation** between phone and PC is one-way (backup of the phone → PC).
5. **Selling it** is not possible as it stands: project licence and the voices (CC BY-NC 4.0) are for non-commercial use only.
