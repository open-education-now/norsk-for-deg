# Vennskap – Learn together

**Vennskap** (Norwegian for *friendship*) brings Norwegians and Germans closer through their languages. It began as „Norsk for Deg“,
an app for learning Norwegian. Now German has been added, so that **Norwegians can learn German** as well – and the app is just as suitable
for **English speakers** who want to learn German or Norwegian. One app, two courses, from the first word on, with texts and
exercises up to C1. Free of charge and non-commercial.

| Course | You learn | Explained in |
| --- | --- | --- |
| **Deutsch für Dich** | German | English or Norwegian |
| **Norsk for Deg** | Norwegian | English or German |

The start page asks which language you speak (the one of your device is preselected) and shows the courses explained in it – one tap starts. You can switch at any time (menu or Settings → Appearance &
language); each course keeps its own progress.

There are three ways to use it:

- **Phone app** – installable from the web page below, no app store, works offline. Progress stays on the phone.
- **PC version** – runs on your own computer with accounts, a free local AI tutor (Ollama), Norwegian Piper voices and sharing with phones in
  your Wi-Fi. Start it with `start.bat`.
- **HTML version** – a single file (`dist/vennskap.html`) that opens with a double-click, no installation.

> 📱 **Try it on your phone right now – no installation of anything on a PC:**
> **[https://open-education-now.github.io/norsk-for-deg/](https://open-education-now.github.io/norsk-for-deg/)**
> Open the link in Safari (iPhone) or Chrome (Android) and add it to your home screen – see [Install on your phone](#install-on-your-phone--the-easy-way-no-pc-needed).

> **Status:** current version and changes: [`CHANGELOG.md`](CHANGELOG.md); scope, open points and test results: [`docs/BACKLOG.md`](docs/BACKLOG.md).

| | Deutsch für Dich | Norsk for Deg |
| --- | --- | --- |
| lessons A0–C1 | 50 | 46 |
| grammar topics | 60, each with 14–30 exercises | 40, each with 14–15 exercises |
| exercises | about 3,000 (plus form training) | about 2,100 |
| dictionary | about 2,050 words | about 2,040 words |
| practice tests | A2, B1, B2 in the style of the usual German certificates | A2, B1, B2 in the style of the Norskprøve |
| picture on the overview | Rhine with castle and half-timbered houses; carnival, Easter, harvest, St Martin, Christmas market | fjord with cabins; winter and Norwegian Christmas |
| radio | Deutschlandfunk, Kultur, Nova | NRK |
| recordings | 3,979 with six voices | 3,680 with six voices |

## What you can do with it

- **Getting started**: choice of course and language, a welcome of one page (goal, interests and daily goal are voluntary), a one-minute app tour and a
  placement test that skips known levels – can be undone in the settings.
- **Daily goal and streak** on the overview, only from real learning data; a notice when vocabulary is due.
- **Study sessions** with a time choice (5/15/30/60/90 min or custom): the planner combines due reviews, the next lesson, grammar and
  application. Pause, shorten, extend, swap exercises, browse back – every answer is saved immediately, after a reload you continue at the
  same place.
- **Lessons from A0 to C1** with introduction, examples, a reading text per lesson and many exercise types (multiple choice, translation,
  cloze, word order, word pairs, flashcard, find the error, conjugation, noun forms, dictation, repeat aloud). After each answer the whole
  solution sentence is shown with a translation and clickable words.
- **Grammar with tables, contrast to the learner's language and typical mistakes.** The German course puts its weight here: cases,
  articles, adjective endings, two-way prepositions, word order, subjunctive, passive, reported speech, modal particles.
- **Competence check**: a few days after a lesson, four exercises check whether it has stuck.
- **Dictionary & flashcards**: FSRS-5, both directions separately, an example sentence for every lesson word, cards with a gap in the sentence, synonyms and antonyms, own words and notes, CSV import and export
  (in the German course „das Haus“ is recognised as a noun), **form training** generated from the stored word forms.
- **Listening** (recorded dialogues with several voices, speed control, transcript, questions, dictation), **speaking** (speech recognition
  or keyboard dictation, guided dialogues), **reading** (stories and own texts with clickable words), **writing** (tasks with model texts and,
  even without AI, hints on length, required points and word order).
- **Practice tests**, **culture & history**, **topic worlds** for everyday life and work, an **Advent calendar** and seasonal pictures.
- **Free practice**: a round of exercises from completed lessons – choose the lessons, the kind (mixed, listening, translating, gaps, own mistakes) and the time.
- **Error journal** that feeds into the next plan; **statistics** only from real data.
- **AI tutor** (optional): in the phone app with your own key for Claude, ChatGPT, Gemini or Mistral (the key stays on the device); in the
  PC version with a free local model (Ollama) or Claude. Explains, corrects, plays role plays, gives writing feedback.
- **Overview in your own order** (drag and drop), light and dark design, text size, reduced motion, reminders, backup file.

## Phone app (installable)

The phone app contains lessons, exercises, flashcards, form training, listening, reading, grammar, writing with model texts, guided
speaking dialogues, practice tests, culture and radio. After installation it runs **without a PC and without internet** (only the radio
needs internet). The AI tutor works with your own key: *Settings → AI tutor* – choose Claude, ChatGPT, Gemini or Mistral, create a key
there and paste it. The provider bills you directly; set a monthly limit there. The key is stored only on your device, goes only to the
chosen provider and is not part of backups. No key = no AI, everything else works.

### Install on your phone – the easy way (no PC needed)

**👉 [https://open-education-now.github.io/norsk-for-deg/](https://open-education-now.github.io/norsk-for-deg/)**

1. Open the link above **on your phone** – on the iPhone in **Safari**, on Android in **Chrome**.
2. Add it to your home screen. The button **„Add to home screen“** on the start page shows the steps for your phone (iPhone or Android is
   recognised automatically):
   - **iPhone (Safari):** tap the share icon (square with an arrow) → **„Add to Home Screen“**.
   - **Android (Chrome):** menu **⋮** → **„Install app“** (or „Add to Home screen“); if the button „Install now“ appears, simply tap that.
3. Open the app from the home screen. A short guide explains the start (it comes back until you have finished it; the longer one is in the settings). Then check „I speak“, tap the language you want to learn and go through the short welcome. When you start
   the second course later, it already knows your name.
4. Stay online for a few seconds the first time – after that it also works **offline**, like a
   normal app. The recordings of the course are loaded the first time they are played; to have all of them offline, tap „Store all
   recordings“ in the settings for reading aloud.

Your learning progress is stored **only on your phone** – nothing is sent to GitHub or anywhere else.

**Updates:** a new version loads automatically in the background when you open the app with internet. The app then shows „New version
loaded.“ – tap **„Restart“** (or close and reopen the app). If you close the notice, it comes back later. *Settings → About the app* shows the
app version and has a button **„Check for updates“**. Your learning progress stays: it is stored separately from the app files. Progress is only lost if you delete the app from the home screen, clear the browser's
website data, or use the app only in a browser tab (not installed) and do not open it for weeks – so install it, and download a backup now
and then (Settings → Data & backup). The app from your PC address and the one from GitHub are separate apps: move your progress with backup
and restore (into the PC version: Settings → Data & backup → „Take over progress from your phone“).

**Speaking on the iPhone:** the app uses the **keyboard dictation** (microphone key on the keyboard). Add the keyboard of the language you
learn once under Settings → General → Keyboard → Keyboards (German or Norwegian Bokmål) and switch on „Enable Dictation“.

**Reminders:** *Settings → Reminders* – calendar entry for every device, notice from the installed app on Android.

## PC version (with accounts, local AI and voices)

### Requirements

- **Windows, macOS or Linux with Node.js 22.13 or newer** (uses the built-in SQLite module `node:sqlite`) – https://nodejs.org
- Optional: a local model via **Ollama** (free) or a **Claude API key** (paid)

### Installation

On Windows simply **double-click `start.bat`**: it installs the packages on the first start, builds the app, starts it and opens the
browser at **http://127.0.0.1:3000**. Keep the window open while you learn; close it to stop. The recordings are downloaded separately,
see [Voices](#voices).

By hand:

```bash
npm install
cp .env.example .env          # Windows (PowerShell): Copy-Item .env.example .env
npm run audio:holen           # recommended: the recordings of both courses (approx. 120 MB)
npm run build                 # PC version, phone app (dist/public/app) and HTML version (dist/vennskap.html)
npm start                     # http://127.0.0.1:3000
```

On the first start of a device you choose the course and the language, then create a local account (the first account is admin). **One
account for both courses:** you sign in once and can switch between the courses; the learning progress of each course is kept apart (in
`data/norsk.db` and `data/deutsch.db`; the accounts themselves are in `data/norsk.db`). Accounts of „Norsk for Deg“ from before keep
working unchanged. Database, migrations and learning content are set up automatically at start.

The Windows helpers in the project folder:

| File | What it does |
| --- | --- |
| `start.bat` | installs, builds, starts and opens the browser |
| `netzwerk.bat` | shares the app in your Wi-Fi/hotspot (firewall only for private networks) or stops sharing |
| `benutzer.bat` | manages accounts without signing in (forgotten password, admin rights, delete) – one list for both courses |
| `setup-ki.bat` | installs the free local AI (Ollama + Gemma 3) |

### Configuration

All settings are in `.env` (template: [`.env.example`](.env.example)).

| Variable | Meaning | Default |
| --- | --- | --- |
| `HOST`, `PORT` | Server address. `127.0.0.1` = only this computer, `0.0.0.0` = also other devices in the same Wi-Fi/hotspot (on Windows simply use `netzwerk.bat`) | `127.0.0.1`, `3000` |
| `ALLOWED_HOSTS` | The PC version answers only under `localhost`, an IP address or the name of this PC. Other names you use for it (own entry in the router), separated by commas | empty |
| `HTTPS`, `HTTPS_PORT` | `auto` = in network mode additionally https with an own local certificate on `HTTPS_PORT` (for the microphone and the phone app), `on` = also on the PC only, `off` = http only | `auto`, `3443` |
| `LAN_HTTP` | `true` = other devices may also sign in over plain http (passwords can then be read in the Wi-Fi; `HTTPS=off` implies it) | `false` |
| `DATABASE_PATH` / `DATABASE_PATH_DE` | SQLite file of „Norsk for Deg“ / of „Deutsch für Dich“ | `./data/norsk.db` / `./data/deutsch.db` |
| `BACKUP_KEEP` | number of automatic daily backups in `data/backups/` (0 = off) | `7` |
| `AI_PROVIDER` | `ollama` (free, local), `openai_compatible`, `anthropic` or `none` | `none` |
| `AI_MODEL` / `AI_MODEL_LIGHT` | large/small model | per provider (Ollama: Gemma 3 12B/4B) |
| `AI_BASE_URL` | address of the local model server | Ollama: `http://127.0.0.1:11434/v1` |
| `ANTHROPIC_API_KEY` | only for Claude – **stays on the server** | empty |
| `AI_PRICE_*_PER_MTOK` | prices for the cost estimate (USD per million tokens) | local 0 |
| `AI_TIMEOUT_MS`, `AI_RATE_LIMIT_PER_MINUTE` | protection against hanging/too many requests | local 180000 / Claude 30000, `12` |
| `ALLOW_REGISTRATION` | people may create an account themselves; `false` = only an admin creates accounts | `true` |

### Enabling AI – free with an open-source model (recommended)

The AI functions run with a freely available language model **on your own computer** via [Ollama](https://ollama.com). It costs nothing,
and your texts do not leave your computer. The same model serves both courses.

1. **Install Ollama** (installer from https://ollama.com/download) and start it.
2. **Download models** – on Windows simply double-click `setup-ki.bat`, it does everything. By hand: `ollama pull gemma3:12b` and
   `ollama pull gemma3:4b`.
3. **Set in `.env`:** `AI_PROVIDER=ollama` (models are preset; choose others with `AI_MODEL=` / `AI_MODEL_LIGHT=`).
4. Restart the app. The settings then show „Ollama · free · local“.

| Model | Video memory (VRAM) or RAM | Use |
| --- | --- | --- |
| gemma3:4b | approx. 4 GB | weaker computers, fast answers |
| gemma3:12b | approx. 8–10 GB | default for the tutor |
| gemma4:12b | approx. 8 GB | more accurate corrections and grammar explanations: `ollama pull gemma4:12b`, then `AI_MODEL=gemma4:12b` |
| gemma3:27b | approx. 18–20 GB | best quality, needs a strong graphics card |

**Honest note on quality:** smaller open-source models make more mistakes than large commercial models (in Norwegian more than in German)
and keep to the required JSON format less reliably. The app catches invalid answers, marks AI gradings and lets you correct every grading.
The learning content itself does not come from the AI.

Other local model servers (LM Studio, llama.cpp, vLLM): set `AI_PROVIDER=openai_compatible` and `AI_BASE_URL=`.

**Alternatively Claude (paid):** set `AI_PROVIDER=anthropic` and `ANTHROPIC_API_KEY=…`. Then the AI mode (*economical/balanced/intensive*)
and a **monthly budget** (default 5 USD, estimated) apply; once it is reached, further requests are blocked. The key stays on the server.

Without AI (or on an outage/timeout), lessons, reviews and the rule-based plan work completely.

### Voices

- **Recordings (both courses):** the PC version can use the same recordings as the phone app. They are not part of the source code – download
  them once (approx. 120 MB) with `npm run audio:holen` in the project folder, then restart. Texts without a recording are read by the
  voices of the device.
- **Norwegian course – Piper voices (optional):** Piper can read any text, also your own. If it is installed, it reads what has
  no recording; *Settings → Read aloud* can switch to Piper for everything. On Windows run in the project folder in PowerShell
  `powershell -NoProfile -ExecutionPolicy Bypass -File scripts\setup-stimmen.ps1`. The script downloads
  [Piper](https://github.com/rhasspy/piper) (open source, runs locally) and two Bokmål voice packages – „Talesyntese“ (male; MIT; data
  from NST/Språkbanken) and „nvcc“ (10 speakers; CC0, Språkbanken) – into `tools/piper` (approx. 155 MB). Then restart. The server
  generates the audio files and caches them in `data/tts-cache`; every device can play them. To remove: delete the folder `tools/piper`.

### Managing users

- **In the app (admins):** Settings → *User management*: create an account for somebody (also while the registration is closed), see accounts, reset passwords, grant admin rights, delete accounts.
- **Without signing in** (e.g. forgotten password): double-click `benutzer.bat`, or use `npm run users`, `npm run user:admin -- <name>`,
  `npm run user:delete -- <name> --yes` (deletes the account with its learning data of both courses); a new password via the environment
  variable `NORSK_NEW_PASSWORD` and `npm run user:password -- <name>`.
- Passwords are only stored as scrypt hashes.

### Other devices in the same network (Wi-Fi, phone hotspot)

On Windows double-click `netzwerk.bat` (asks for administrator rights) and choose „1“. The script sets `HOST=0.0.0.0` in `.env`, allows
the ports in the Windows Firewall **only for the local subnet and only in private networks** and shows the addresses (e.g.
`https://192.168.1.20:3443`). If Windows treats your own Wi-Fi or hotspot as public, the script asks before it marks it as private. Then
restart the app. „2“ stops sharing. A rule from before 1.10.0 also applies in public networks: choose „1“ once more to replace it.

- Every person signs in with their own account – the same for both courses.
- **Other devices sign in only over https on port 3443** (since 1.10.0; the microphone needs it too). Each device installs the certificate
  once, see below. Port 3000 is plain http: other devices only get a page with these steps, the certificate and the files of the phone app
  there. On the PC itself `http://localhost:3000` works as before. Without OpenSSL there is no https, and other devices cannot sign in
  unless you set `LAN_HTTP=true`.
- **Phone app from your PC:** open `https://<PC address>:3443/app/` on the phone (shown in the start window and under Settings → „Phone
  app“), add it to the home screen and open it once with Wi-Fi. Its progress stays on the phone; take it over into your account with a
  backup (Settings → Data & backup).
- Some phone hotspots isolate connected devices from each other. Then no connection is possible.

#### Certificate on other devices (https)

When starting in network mode the app creates its own certificate only for your home network (`data/certs`, never uploaded or shared) and
shows the https addresses, e.g. `https://192.168.1.20:3443`. OpenSSL is used for this, which comes with Git for Windows. The certificate
authority „Norsk for Deg lokal“ is **only valid for private network addresses** (192.168.x.x, 10.x.x.x, 172.16–31.x.x) – even if its key
fell into the wrong hands, no real internet site could be forged with it.

Once on the iPhone:

1. In **Safari** open `http://<PC address>:3000/zertifikat.crt` and allow the download.
2. **Settings → Profile Downloaded → Install.** In network mode the server window shows the SHA-256 fingerprint of this certificate –
   compare it with the one the iPhone shows before you install it. Never pass on or sync the folder `data/certs`.
3. **Settings → General → About → Certificate Trust Settings** → switch on „Norsk for Deg lokal“.
4. Open the app via the **https address with :3443** – now the microphone works too.

On Android: search the settings for „CA certificate“ and install the downloaded file.

If the PC changes networks (Wi-Fi ↔ hotspot), the running app renews the server certificate by itself within about 30 seconds. To switch
off: `HTTPS=off` in `.env`. To remove on the iPhone: Settings → General → VPN & Device Management → delete the profile.

### Data, backup, restore

**Automatic:** at every start the app creates – at most once per day – a copy of each database in `data/backups/` (German course:
`data/backups/deutsch/`) and keeps the last 7 (`BACKUP_KEEP`).

```bash
npm run db:backup                     # consistent copy of the Norwegian course (add -- --kurs=de for the German one)
npm run db:migrate                    # apply migrations (also happens at start)
npm run db:reset -- --yes             # delete EVERYTHING of a course (make a backup first!)
```

**Restore:** stop the app → copy the backup file to the path from `DATABASE_PATH` / `DATABASE_PATH_DE` → start the app. Under *Settings*
there is also a complete **JSON export** and deletion of the learning data or the account.

## HTML version (no installation)

`npm run build` creates `dist/vennskap.html` – a single file that runs in the browser by double-click. Learning progress stays in the
browser (IndexedDB) with backup export/import under *Settings*; AI tutor only with your own key.

## Development

```bash
npm run dev                    # rebuilds the client on changes and restarts the server
npm run check                  # type check, project rules, tests, build
npx playwright install chromium   # once, for the browser tests
npm run test:e2e               # browser tests (after npm run build)
npm run app                    # only the phone app at http://localhost:4600
npm run vertonen -- de|no      # voice new or changed texts (ElevenLabs, needs a key and costs credits, docs/VERTONUNG.md)
```

How it is built: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). Rules for changes: [`CLAUDE.md`](CLAUDE.md).

```
src/
  course/      the two courses: content, spelling, voices, names, design – everything that depends on the language
  content/     Norwegian course (lessons, vocabulary, grammar)      content-de/  German course
  domain/      learning logic without I/O: FSRS-5, grading, planner, mastery, exercise schema
  ai/          prompts, checks and providers of the AI tutor (PC and phone)
  server/      PC version: front door for both courses, routes, accounts, database, Piper
  client/      React interface (pages, exercises, i18n, local backend of the phone app)
tests/         unit/, integration/, e2e/
```

## Security & privacy

- Learning data is stored locally (PC: SQLite file, by default only reachable on `127.0.0.1`; phone: in the browser storage of the device).
- Passwords hashed with scrypt; sessions as HttpOnly/SameSite=Strict cookie; origin check against CSRF.
- Every request checks ownership; other users' data cannot be retrieved (tested).
- The API key of the server is never delivered to the browser (tested); an own key in the phone app stays on the device and out of backups
  (tested); AI output is never rendered as HTML.
- Only specifically selected learning data goes to the AI (level, current lesson, a few open mistakes, word sample).
- The phone app carries the same browser rules (Content Security Policy) as the PC version sends: own scripts only, connections only to
  the app itself and the four AI providers, media only from the app and the radio stations. The single HTML file has none.
- Browser storage belongs to the host name, not to the folder: every page under the same `<owner>.github.io` could read the learning data
  and an own AI key of the phone app. **Rule: publish no other GitHub Pages site under the organisation that hosts the phone app**
  (or give the app its own domain – a move means new storage, so offer the backup first).

## Honest notes

- The learning content was written with AI (Claude) and checked automatically and by careful proofreading, but not by teachers of German
  or Norwegian. A review by native speakers is recommended.
- The practice tests are not official tests; results are not certificates.
- The voices are computer-generated (below); single words can sound unusual.

## Licence

**PolyForm Noncommercial License 1.0.0** – see [`LICENSE.md`](LICENSE.md). You may use, change and share this software freely for any
**noncommercial** purpose (personal learning, teaching, research, non-profit organisations). Selling it or using it commercially is not
permitted.

The **learning content** (lessons, exercises, explanations, texts, dictionary) is part of this software and stands under the same licence
(owner's decision, 2026-12-29). The **recordings** do not: see below.

Third-party components keep their own licences: npm dependencies (see `package.json`; the phone app delivers their licence texts as
`THIRD-PARTY-NOTICES.txt`), Piper (MIT) and the Piper voices (MIT / CC0,
downloaded separately), the radio streams (property of NRK and Deutschlandradio, only linked).

**Recordings** (GitHub release, not in Git; details: [`docs/VERTONUNG.md`](docs/VERTONUNG.md)):

- Both courses (from 1.6.0): made with [ElevenLabs](https://elevenlabs.io), model Eleven v4, during a paid plan; voices of its voice library.
  They are **not** covered by the PolyForm licence and are not released under any open or Creative Commons licence. They may be used and
  passed on together with this app for noncommercial learning. They must not be used to develop, train, fine-tune or improve AI or voice
  models, must not be put into datasets for that, and must not be used to build competing speech products (ElevenLabs
  [terms](https://elevenlabs.io/terms-of-use-eu) and [use policy](https://elevenlabs.io/use-policy), read on 2026-12-29; whoever passes
  recordings on may not grant more than these terms allow). All other rights reserved. Not legal advice; ElevenLabs has not confirmed the
  public download package in writing.
- Up to 1.5.1: CosyVoice 3 (Apache-2.0) with cosy-norwegian by AlexKjes (CC BY-NC 4.0); reference speakers from LibriVox (CC BY 4.0) and NST (CC0).
