# Vennskap – Learn together

**Vennskap** (Norwegian for *friendship*) brings Norwegians and Germans closer through their languages. It began as „Norsk for Deg“,
an app for learning Norwegian. Now German has been added, so that **Norwegians can learn German** as well – and the app is just as suitable
for **English speakers** who want to learn German or Norwegian. One app, two courses, from the first word to C1. It runs in the browser
and as an installed app on the phone, works offline, needs no account and stores the progress only on the device. Free of charge and
non-commercial.

| Course | You learn | Explained in |
| --- | --- | --- |
| **Deutsch für Dich** | German | English or Norwegian |
| **Norsk for Deg** | Norwegian | English or German |

At the first start you choose the language you want to learn and the language of the interface. You can switch at any time
(menu or Settings → Appearance & language); each course keeps its own progress.

| | Deutsch für Dich | Norsk for Deg |
| --- | --- | --- |
| explanations in | English, Norwegian | English, German |
| lessons A0–C1 | 50 | 46 |
| grammar topics | 60, each with 14–30 exercises | 28 |
| exercises | about 3,400 (with form training) | about 1,900 |
| dictionary | about 2,050 words | about 1,980 words |
| practice tests | A2, B1, B2 in the style of the usual German certificates | A2, B1, B2 in the style of the Norskprøve |
| picture on the overview | Rhine with castle and half-timbered houses; carnival, Easter, harvest, lanterns, Christmas market | fjord with cabins; winter and Norwegian Christmas |
| radio | Deutschlandfunk, Kultur, Nova | NRK |

## What is in it

- **Learning path** with introduction, examples, reading text, listening and speaking in every lesson; placement test; daily goal and streak.
- **Grammar with tables, contrast to the learner's language and typical mistakes.** The German course puts its weight here: cases,
  articles, adjective endings, two-way prepositions, word order, subjunctive, passive, reported speech, modal particles.
- **Flashcards** with spaced repetition (FSRS-5), dictionary with look-up of inflected forms, form training, own words, CSV import.
- **Listening** (recorded dialogues with several voices), **speaking** (speech recognition or keyboard dictation), **reading** (stories),
  **writing** (tasks with model texts), guided dialogues, practice tests, culture & history, topic worlds, Advent calendar.
- **AI tutor** (optional): only with the person's own key for Claude, ChatGPT, Gemini or Mistral; the key stays on the device.
- Light and dark design, text size, reduced motion, reminders, backup file.

## Start it on this computer

Node.js 22.13 or newer. Once: `npm install`. Then:

```bash
npm run build     # dist/public/app (phone app) and dist/vennskap.html (single file, double-click)
npm start         # http://localhost:4600
```

## Publish

`dist/public/app` is a static website (no server). `.github/workflows/phone-app-pages.yml` tests, builds and publishes it with GitHub
Pages; the recordings come from a GitHub release (`npm run audio:paket`, `npm run audio:hochladen`). People who already use
„Norsk for Deg“ keep their progress if the app appears at the same address: the storage names of the Norwegian course are unchanged.

## Development

```bash
npm run check                  # type check, project rules, tests, build
npm run test:e2e               # browser tests (after the build)
npm run vertonen -- de|no      # voice new or changed texts (graphics card, docs/VERTONUNG.md)
```

How it is built: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). Rules for changes: [`CLAUDE.md`](CLAUDE.md). Status and open points:
[`docs/BACKLOG.md`](docs/BACKLOG.md). Changes: [`CHANGELOG.md`](CHANGELOG.md).

## Honest notes

- The learning content was written with AI (Claude) and checked automatically. A review by teachers of German and Norwegian is recommended.
- The practice tests are not official tests; results are not certificates.
- The voices are computer-generated (below); single words can sound unusual.

## Licences

Code and content: [PolyForm Noncommercial 1.0.0](LICENSE.md). Recordings:

- German voices: CosyVoice 3 (Apache-2.0); reference speakers from LibriVox readings in „Multilingual LibriSpeech“ (CC BY 4.0).
- Norwegian voices: CosyVoice 3 with „cosy-norwegian“ by AlexKjes (CC BY-NC 4.0); reference speakers from the NST corpus of the
  Nasjonalbiblioteket (CC0).
