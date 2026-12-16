# Norsk for Deg

*(formerly „Norsk – Min språkcoach“; folder and file names such as `norsk-sprakcoach` stay unchanged for technical reasons)*

A personal, adaptive learning platform for Norwegian (Bokmål) – from A0 to C1.
Runs locally, with saved learning progress, FSRS spaced repetition, an adaptive study plan
and optional AI support – free of charge with an open-source model (Ollama) or via the Claude API.

The interface is available in **German and English** (flag at the top right). The learning content was written for
German speakers; the English version translates explanations, exercises and solutions (partly machine-translated,
see below). There are two variants:

- **Online version** (server on your PC, Node.js): everything including AI tutor and Piper voices.
- **Phone app / HTML version** (no server needed): installable web app and single HTML file; AI tutor optional with your own API key.

> 📱 **Try it on your phone right now – no installation of anything on a PC:**
> **[https://open-education-now.github.io/norsk-for-deg/](https://open-education-now.github.io/norsk-for-deg/)**
> Open the link in Safari (iPhone) or Chrome (Android) and add it to your home screen – see [Phone app](#phone-app-installable-without-ai).

> **Status:** version 0.29.0 – all areas usable, content from A0 to C1 (focus A0–A2; B1–C1 with fewer lessons).
> Scope, open points and test results: [`docs/BACKLOG.md`](docs/BACKLOG.md), changes: [`CHANGELOG.md`](CHANGELOG.md).

## What you can do with it

- **Getting started**: language choice (German/English), a short welcome flow (goal, interests, daily goal), a
  one-minute app tour and a placement test that skips known levels – can be undone in the settings.
- **Daily goal and streak** on the overview, only from real learning data; a notice when vocabulary is due.
- **Study sessions** with a time choice (5/15/30/60/90 min or custom): the planner combines due reviews,
  the next lesson, grammar and application. Pause, shorten, extend, swap exercises, browse back to earlier
  exercises – every answer is saved immediately, after a reload you continue at the same place.
- **46 lessons from A0 to C1** with introduction, examples, a reading text per lesson (length per level according
  to public standards, see [`docs/NIVEAUSTANDARDS.md`](docs/NIVEAUSTANDARDS.md)) and more than 700 exercises in
  11 exercise types (multiple choice, translation, cloze, word order, word pairs, flashcard, find the error,
  conjugation, noun forms, dictation, repeat aloud). Every lesson also trains listening and speaking; these exercises can
  be skipped without sound. After each answer the whole solution sentence is shown with a translation and
  clickable words.
- **Competence check**: a few days after a lesson, four exercises check whether it has stuck – passed means
  „consolidated“, otherwise the check comes back.
- **Dictionary & flashcards** (about 1,030 words/phrases from the lessons): FSRS-5, both directions separately, synonyms and antonyms,
  own words and notes, CSV import and export, specialist vocabulary for your own job (with AI).
  **Form training** (also without AI): about 560 exercises generated from the stored word forms – nouns,
  verbs and adjectives of the lessons you have completed or are doing.
- **Grammar academy** (22 topics, 15–17 fixed exercises each) with explanations, contrastive notes and typical
  mistakes; with AI every practice run creates 10 new exercises on the topic.
- **Norway**: five topic worlds (housing, work, everyday life, culture, authorities) with phrases, role plays for
  the AI tutor, writing tasks and specialist vocabulary.
- **Winter design** (1 December to the end of February, can be switched off in the settings): gentle snowfall on
  the overview, a winter radio scene with a Norwegian paper star and Advent candles, the **Norwegian Advent
  calendar** (24 words with example and culture fact, can be added to the vocabulary) and seasonal greetings.
- **Arrangeable overview:** „Übersicht anpassen“ moves the overview sections up or down and hides what is not needed
  (per device).
- **Recordings in the phone app:** dialogues, listening texts, words and example sentences are voiced with natural
  Norwegian voices (CosyVoice 3 + „cosy-norwegian“, three female and three male voices) and work offline –
  independent of the voices of the device. How they are made: [`docs/VERTONUNG.md`](docs/VERTONUNG.md).
- **Error journal** that automatically feeds into the next plan.
- **Statistics** only from real data (study time, accuracy, active/passive vocabulary, competence profile).
- **AI tutor** – also as a sidebar in the study session (reveals the solution only after your answer); it knows
  the learning path and only offers exercises for unlocked lessons. **Writing feedback, AI exercises,
  AI re-grading** – with a local open-source model (free) or Claude.
- **Listening**: 13 dialogues with speed control, sentence repetition, transcript, questions and dictation;
  dialogues are spoken with different voices per person.
- **Speaking**: repeat-aloud and speaking dialogues with the AI tutor via the browser's speech recognition – only
  after consent, because the recording is usually sent to the vendor for recognition (iPhone: Apple,
  Chrome: Google, Edge: Microsoft); Norsk itself stores no recordings, only the recognised text.
- **Reading**: clickable words that can be added to the vocabulary, own texts with AI translation and
  comprehension questions.
- **Norwegian radio** (NRK live streams, only on click).

## Requirements

- **Node.js 22.13 or newer** (uses the built-in SQLite module `node:sqlite`) – https://nodejs.org
- Optional: a local model via **Ollama** (free) or a **Claude API key** (paid) – https://console.anthropic.com

## Installation

```bash
# 1. Install dependencies
npm install

# 2. Create the configuration
cp .env.example .env          # Windows (PowerShell): Copy-Item .env.example .env

# 3. Build (client, CSS, server, HTML version, phone app)
npm run build

# 4. Start
npm start
```

Then open **http://127.0.0.1:3000** in the browser. On the first start of a device you choose the language
(German or English), then create a local account; after a few welcome questions a short app tour shows the main
areas (it can be watched again under Settings → Profile & goal).
Database, migrations and learning content are set up automatically at start.

On Windows you can simply double-click `start.bat` instead (installs, builds, starts and opens the browser).

### Development

```bash
npm run dev       # rebuilds the client on changes and restarts the server
```

## Configuration

All settings are in `.env` (template: [`.env.example`](.env.example)).

| Variable | Meaning | Default |
| --- | --- | --- |
| `HOST`, `PORT` | Server address. `127.0.0.1` = only this computer, `0.0.0.0` = also other devices in the same Wi-Fi/hotspot (on Windows simply use `netzwerk.bat`) | `127.0.0.1`, `3000` |
| `HTTPS`, `HTTPS_PORT` | `auto` = in network mode additionally https with an own local certificate on `HTTPS_PORT` (for the microphone and the phone app), `on` = also on the PC only, `off` = http only | `auto`, `3443` |
| `DATABASE_PATH` | SQLite file | `./data/norsk.db` |
| `BACKUP_KEEP` | number of automatic daily backups in `data/backups/` (0 = off) | `7` |
| `AI_PROVIDER` | `ollama` (free, local), `openai_compatible`, `anthropic` or `none` | `none` |
| `AI_MODEL` / `AI_MODEL_LIGHT` | large/small model | per provider (Ollama: Gemma 3 12B/4B) |
| `AI_BASE_URL` | address of the local model server | Ollama: `http://127.0.0.1:11434/v1` |
| `ANTHROPIC_API_KEY` | only for Claude – **stays on the server** | empty |
| `AI_PRICE_*_PER_MTOK` | prices for the cost estimate (USD per million tokens) | local 0 |
| `AI_TIMEOUT_MS`, `AI_RATE_LIMIT_PER_MINUTE` | protection against hanging/too many requests | local 180000 / Claude 30000, `12` |
| `ALLOW_REGISTRATION` | allow further accounts | `true` |

### Enabling AI – free with an open-source model (recommended)

The AI functions run with a freely available language model **on your own computer** via
[Ollama](https://ollama.com). It costs nothing, and your texts do not leave your computer.

1. **Install Ollama** (installer from https://ollama.com/download) and start it.
2. **Download models** – in a terminal (on Windows simply double-click `setup-ki.bat`, it does everything):
   ```
   ollama pull gemma3:12b
   ollama pull gemma3:4b
   ```
3. **Set in `.env`:** `AI_PROVIDER=ollama` (models are preset; choose others with `AI_MODEL=` / `AI_MODEL_LIGHT=`).
4. Restart the app. The settings then show „Ollama · free · local“.

**Which model for which computer?** (rule of thumb for 4-bit variants, no guarantee)

| Model | Video memory (VRAM) or RAM | Use |
| --- | --- | --- |
| gemma3:4b | approx. 4 GB | weaker computers, fast answers |
| gemma3:12b | approx. 8–10 GB | default for the tutor |
| gemma4:12b | approx. 8 GB | **recommended**: more accurate corrections and grammar explanations (comparison: `docs/modellvergleich.md`). `ollama pull gemma4:12b`, then `AI_MODEL=gemma4:12b` |
| gemma3:27b | approx. 18–20 GB | best quality, needs a strong graphics card |
| llama3.1:8b | approx. 6 GB | works, but noticeably weaker in Norwegian |

The Norwegian *Borealis* models of the National Library were tested but only answer in Norwegian, even when
explicitly asked otherwise – unsuitable for explanations. A Qwen MoE model (qwen3.6:35b-a3b) was also tested
and not adopted (slower, more Norwegian mistakes; see `docs/modellvergleich-qwen.md`).

**Honest note on quality:** smaller open-source models make more mistakes in Norwegian grammar and keep to the
required JSON format less reliably than large commercial models. The app catches invalid answers (one repair
attempt, then an understandable message), marks AI gradings and lets you correct every grading.
The learning content itself does not come from the AI.

Other local model servers (LM Studio, llama.cpp, vLLM): set `AI_PROVIDER=openai_compatible` and `AI_BASE_URL=`.

### Alternatively: Claude API (paid)

Set `AI_PROVIDER=anthropic` and `ANTHROPIC_API_KEY=…`. Then the AI mode (*economical/balanced/intensive*) and a
**monthly budget** (default 5 USD, estimated) apply; once it is reached, further requests are blocked.
The key stays on the server.

Without AI (or on an outage/timeout), lessons, reviews and the rule-based plan work completely;
AI areas show a configuration hint.

## Norwegian voices (open source, for all devices)

Optional. On Windows run in the project folder in PowerShell:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\setup-stimmen.ps1
```

The script downloads [Piper](https://github.com/rhasspy/piper) (open source, runs locally) and two Bokmål voice
packages – „Talesyntese“ (male; rhasspy/piper-voices, MIT; data from NST/Språkbanken) and „nvcc“ (10 speakers,
5 female and 5 male; rhasspy/piper-voices, CC0, Språkbanken) – into the folder `tools/piper` (approx. 155 MB),
tests them and plays a sample sentence. Then restart Norsk.

- The server generates the audio files and caches them in `data/tts-cache`. Every device can play them – also
  phones without a Norwegian voice.
- In dialogues every person gets a voice matching their name and gender, and keeps it.
- Without Piper Norsk uses the browser voices. The HTML version and the phone app always use the device voices.
- To remove: delete the folder `tools/piper`.

## Managing users

- **In the app (admins):** Settings → *user management*: see accounts, reset passwords, grant admin rights,
  delete accounts. The first account created is admin.
- **Without signing in** (e.g. forgotten password): double-click `benutzer.bat`, or use `npm run users`,
  `npm run user:admin -- <name>`, `npm run user:delete -- <name> --yes`; a new password via the environment
  variable `NORSK_NEW_PASSWORD` and `npm run user:password -- <name>`.
- Passwords are only stored as scrypt hashes.

## HTML version (no installation)

`npm run build` additionally creates `dist/norsk-sprakcoach.html` – a single file that runs in the browser by
double-click. Learning progress stays in the browser (IndexedDB) with backup export/import under *settings*; AI tutor only with your own API key.

## Phone app (installable)

**AI tutor with your own key (since 0.31.0):** *Settings → AI tutor* – choose Claude, ChatGPT, Gemini or Mistral, create a key
there, paste it. The provider bills you directly; set a monthly limit there. The key is stored only on your device (unencrypted
browser storage), goes only to the chosen provider and is not part of backups. No key = no AI, everything else works.
**Reminders:** *Settings → Reminders* – calendar entry for every device, notice from the installed app on Android
([findings on push notifications](docs/PUSH-NOTIFICATIONS.md)).


Norsk is also available as an app for your phone – without an app store, free of charge. It contains lessons,
exercises, flashcards, form training, listening, reading, grammar, writing with model texts, guided speaking
dialogues and radio, but no AI-made exercises and no Piper voices.
After installation it runs **without the PC and without internet** (only the radio needs internet).

### Install on your phone – the easy way (no PC needed)

**👉 [https://open-education-now.github.io/norsk-for-deg/](https://open-education-now.github.io/norsk-for-deg/)**

1. Open the link above **on your phone** – on the iPhone in **Safari**, on Android in **Chrome**.
2. Choose your language and tap through the short welcome.
3. Add it to your home screen:
   - **iPhone (Safari):** tap the share icon (square with an arrow) → **„Add to Home Screen“**.
   - **Android (Chrome):** menu **⋮** → **„Install app“** (or „Add to Home screen“).
4. Open the app once from the home screen while you are online and wait a few seconds – after that it also
   works **offline**, like a normal app.

Your learning progress is stored **only on your phone** – nothing is sent to GitHub or anywhere else.

**Updates:** a new version loads automatically in the background when you open the app with internet. The app
then shows „Neue Version geladen“ – tap **„Neu starten“** (or close and reopen the app). Your learning progress
stays: it is stored separately from the app files. The app version is shown at the bottom of the settings.
Progress is only lost if you delete the app from the home screen, clear the browser's website data, or use the app
only in a browser tab (not installed) and do not open it for weeks – so install it, and download a backup now and
then (Settings → Daten). The app from your PC address and the one from GitHub are separate apps: move your progress
with backup and restore. On the iPhone you speak with the
**keyboard dictation** (microphone key on the keyboard); add the Norwegian keyboard once under Settings →
General → Keyboard → Keyboards.

*For your own fork:* the GitHub workflow `.github/workflows/phone-app-pages.yml` builds the phone app on every push
and publishes it at `https://<owner>.github.io/<repository>/` (enable once: repository Settings → Pages → Source
„GitHub Actions“).

### Install from your own PC in the same Wi-Fi

Only needed if you run the full version on your PC and want the app from there:

1. On the PC run `netzwerk.bat` (phone and PC in the same Wi-Fi). On the iPhone install the certificate once
   (see „Microphone on the phone“) – the app needs an https connection.
2. On the phone open `https://<PC address>:3443/app/` (shown in the start window and under Settings →
   „Als App aufs Handy“).
3. Add it to the home screen as described above and open it once with Wi-Fi.

The learning progress is stored only on the phone and is not linked to the PC account. Backup and restore:
in the app under Settings → data. Technically: installable web app (manifest, icons, service worker) under
`dist/public/app/`, generated by `npm run build`.

## Data, backup, restore

**Automatic:** at every start Norsk creates – at most once per day – a copy of the database in
`data/backups/auto-YYYY-MM-DD.db` and keeps the last 7 (`BACKUP_KEEP`).

```bash
npm run db:backup                # consistent copy to data/backup-<timestamp>.db
npm run db:migrate               # apply migrations (also happens at start)
npm run db:seed                  # re-import learning content (user data stays unchanged)
npm run db:reset -- --yes        # delete EVERYTHING (make a backup first!)
```

**Restore:** stop the server → copy the backup file to the path from `DATABASE_PATH` → start the server.
Under *settings* there is also a complete **JSON export** and deletion of the learning data or the account.

## Tests and quality

```bash
npm run typecheck     # strict TypeScript check
npm run lint          # project-specific security/quality rules
npm test              # unit and integration tests (node:test, in-memory DB)
npm run build
npx playwright install chromium   # once, for E2E
npm run test:e2e      # browser tests (after npm run build)
npm run check         # typecheck + lint + test + build
npm run content:review  # review documents for native speakers: docs/inhalte-pruefung.md and .csv
```

## Project structure

```
src/
  domain/      Pure learning logic without I/O: FSRS-5, grading, planner, mastery, exercise schema
  content/     Editorial content (lessons, vocabulary, grammar) + validation
  server/      HTTP server, routes, auth, database (migrations/seed), services, AI adapters, Piper
  client/      React interface (design system, pages, exercise components, i18n, local backend)
tests/         unit/, integration/, e2e/
docs/          architecture, decisions, backlog/status, level standards, model comparisons
```

More: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) and [`docs/DECISIONS.md`](docs/DECISIONS.md).

**Note on language in the code:** comments, documentation and test names are in English. Interface texts are
written in German directly in the code – they also serve as keys for the English translation (`t('Übersicht')`
→ „Overview“, see `src/client/i18n/`). Learning content, AI prompts and server messages are German as well.

## Security & privacy

- Learning data is stored locally in an SQLite file; by default the server only listens on `127.0.0.1`.
- Passwords hashed with scrypt; sessions as HttpOnly/SameSite=Strict cookie; origin check against CSRF.
- Every request checks ownership; other users' data cannot be retrieved (tested).
- The API key of the server is never delivered to the browser (tested); an own key in the phone app stays on the device and out of backups (tested); AI output is never rendered as HTML.
- Only specifically selected learning data goes to the AI (level, current lesson, a few open mistakes, word sample).

## Important notes

- **Learning content** was created editorially with the help of Claude and carefully checked, but not proofread by
  a Norwegian teacher. A review by native speakers is recommended (documents: `docs/inhalte-pruefung.*`).
  Please fix mistakes in `src/content/` and increase `CONTENT_VERSION` in `src/content/index.ts`.
- **English translations** of the learning content are largely machine-made with a local model
  (`src/client/i18n/en-learning.ts`) and partly corrected by hand (`en-korrekturen.ts`, `content/english-answers.ts`).
- Level information is a learning estimate, not a certificate.

## Other devices in the same network (Wi-Fi, phone hotspot)

On Windows double-click `netzwerk.bat` (asks for administrator rights) and choose „1“. The script sets
`HOST=0.0.0.0` in `.env`, allows the port in the Windows Firewall **only for the local subnet**, reports old block
rules for Node.js and shows the addresses (e.g. `http://192.168.1.20:3000`). Then restart Norsk. „2“ undoes everything.

- Every device signs in with its own account.
- Browsers only allow the microphone over an encrypted connection. In network mode Norsk therefore additionally
  offers **https on its own port (3443)**; port 3000 stays plain http.
- Some phone hotspots isolate connected devices from each other. Then no connection is possible.

### Microphone on the phone (https)

When starting in network mode Norsk creates its own certificate only for your home network (`data/certs`, never
uploaded or shared) and shows the https addresses, e.g. `https://192.168.1.20:3443`. OpenSSL is used for this,
which comes with Git for Windows. The certificate authority „Norsk for Deg lokal“ is **only valid for private
network addresses** (192.168.x.x, 10.x.x.x, 172.16–31.x.x) – even if its key fell into the wrong hands, no real
internet site could be forged with it.

Once on the iPhone:

1. In **Safari** open `http://<PC address>:3000/zertifikat.crt` and allow the download.
2. **Settings → Profile Downloaded → Install.**
3. **Settings → General → About → Certificate Trust Settings** → switch on „Norsk for Deg lokal“.
4. Open Norsk via the **https address with :3443** – now the microphone works too.

If the PC changes networks (e.g. Wi-Fi ↔ phone hotspot), the running Norsk notices it within about 30 seconds and
renews the server certificate by itself – no restart, nothing has to be reinstalled on the phone. Earlier addresses
stay valid, so switching back needs no new certificate. To switch off: `HTTPS=off` in `.env`. To remove on the iPhone: Settings → General →
VPN & Device Management → delete the profile.

**iPhone/iPad – keyboard dictation instead of the app's microphone:** since iOS 26.6/27 Safari has an open bug
([WebKit 321436](https://bugs.webkit.org/show_bug.cgi?id=321436)): after the first speech recognition the next ones
start, but hear nothing. Therefore Norsk uses the **keyboard dictation** on iPhone/iPad by default: speaking exercises,
the microphone test and the tutor show a text field – tap it, choose the Norwegian keyboard with the globe key and tap
the keyboard's microphone. Apple's dictation is not affected by the bug and also works without https. Once on the
iPhone: Settings → General → Keyboard → „Enable Dictation“ and Keyboards → Add New Keyboard → „Norwegian Bokmål“.
„Try the app's microphone anyway“ switches back to the app's own recognition (with a workaround: the device says
„Jetzt du.“ before every further recording, recordings are never cut off) – it may still fail after a few recordings.

## License

**PolyForm Noncommercial License 1.0.0** – see [`LICENSE.md`](LICENSE.md).
You may use, change and share this software freely for any **noncommercial** purpose (personal learning,
teaching, research, non-profit organisations). Selling it or using it commercially is not permitted.

Third-party components keep their own licenses: npm dependencies (see `package.json` / `package-lock.json`),
Piper (MIT) and the Piper voices (MIT / CC0, downloaded separately and not part of this repository),
the NRK radio streams (property of NRK, only linked).

**Recordings in `public/app-audio`:** created with CosyVoice 3 (Apache-2.0, FunAudioLLM) and the Norwegian fine-tune
[cosy-norwegian](https://huggingface.co/AlexKjes/cosy-norwegian) by AlexKjes (**CC BY-NC 4.0** – non-commercial use
only, with attribution); the voices are based on reference recordings from the NST corpus of the National Library of
Norway (Nasjonalbiblioteket, CC0). Details: [`docs/VERTONUNG.md`](docs/VERTONUNG.md).
