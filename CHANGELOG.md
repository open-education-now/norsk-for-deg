# Changelog

## 1.14.0 – 2026-12-29

- **Longer reading texts in the German course**: twelve lessons of B2 and C1 have a second part of another text type (reply to the application, minutes,
  questions from the audience, frequent questions, readers’ comments, notice, beginning of a story …) with its own title, translation and one more question. All
  lessons of the German course now reach the documented length (`docs/NIVEAUSTANDARDS.md`: B2 from 300, C1 from 400 words); before, C1 texts had 261 to 304 words
  and the test used softer limits. The placement test shows both parts.
- **Dictionary of the German course**: about 185 entries more. Clicking the most frequent words („die“, „im“, „sind“, „schrieb“, „wäre“) often found nothing; the share
  of words without an entry in the lesson texts and stories fell from 22 to 9 per cent, most of the rest are names. `CONTENT_VERSION` 8 (German).
- Written with Claude and read by a second, independent pass of Claude; not checked by a teacher. 219 new recordings (ElevenLabs, 11,743 characters); the older ones stay valid.
- **New public package of recordings** (`audio-0e64c42b6504`, 8,107 files): the phone app now has all recordings up to 1.14.0, also those of 1.9.1 to 1.13.0.

## 1.13.0 – 2026-12-29

- **Twelve new listening texts, six per course** (now 19 each instead of 13): one for A2, two for B1, one for B2 and two for C1, each with two questions and a
  dictation. Norwegian: an invitation, a lost bank card, local news, a school without mobile phones, the inherited cabin, plain letters from public
  authorities. German: a barbecue, a broken lamp, a repair café, a tenants’ meeting, the boss’s feedback, an exhibition of forgeries.
- About 60 words of these texts were missing in the dictionaries and were added. `CONTENT_VERSION` 25 (Norwegian) and 7 (German).
- Written with Claude and read by a second, independent pass of Claude; not checked by a teacher. The recordings were made with ElevenLabs (229 texts); the public
  package of recordings does not contain them yet.

## 1.12.1 – 2026-12-29

- **German course, notes of the review worked off**: exercises in which a second answer was also right have clearer wrong options or sentences (for example
  „Kannst du mir ___ das Salz geben?“, „Was ist ___ passiert?“); right answers are now accepted that were marked wrong („leserlich“, „Ich hätte Ihnen
  geholfen.“); four word orders that nobody says are no longer accepted; several translations and explanations are more exact. `CONTENT_VERSION` 6 (German).

## 1.12.0 – 2026-12-29

- **Norwegian course: twelve new grammar topics**, six for B2 and six for C1 (before: one and none), each with rule, table, examples, typical mistakes and
  15 exercises in German and English. B2: past perfect; precise linking words; position of sentence adverbs; fixed prepositions; „det er … som“;
  participles as adjectives. C1: two-part linking words; the particles jo, vel, nok, visst, da; noun style; -s verbs and passive; assumptions and
  hearsay (må ha, kan ha, skal ha); „sin“ in long sentences. A topic opens with a lesson of its level; who has completed the lesson can use it at once.
- 56 words of these sentences were missing in the dictionary and were added. `CONTENT_VERSION` 24.
- Written with Claude and read by a second, independent pass of Claude; not checked by a teacher. The recordings of the new sentences and of the
  16 sentences corrected before were made with ElevenLabs (120 texts); the public package of recordings does not contain them yet.
- German recordings: a number at the end of a sentence was read as an ordinal number („fünfzigster Aber“ for „50. Aber“). The rule is corrected and six
  recordings were made again.

## 1.11.0 – 2026-12-29

The decisions that were open after the review:

- **Report a mistake**: below every answered exercise (not for tasks written by the AI). The page shows the exact text of the report – the note, the
  exercise, version, course and language, no name and no answer. Nothing is sent by the app: people open GitHub (public, account needed), copy the
  text or, once an e-mail address is in the imprint, write a mail. Explained in the privacy notice.
- **Shorter first start**: the guide opens with one page (two on phones, with „add to the home screen“) instead of five or six; the whole guide stays in the
  settings. The welcome is one page: name, then „I am new“ or „I know some“. Goal, level, interests and daily goal are voluntary; no goal is assumed.
- **Speaking exercises can be typed**, also with a microphone. The sentence is hidden while typing. The exercise is done, but does not count towards
  „speaking“. Text typed into the field for keyboard dictation cannot be told apart from dictated text.
- **Placement test**: 5 of 5 opens the next level; 3 or 4 of 5 bring five more exercises, and 8 of 10 are needed (before: 4 of 5 were enough). It takes 5 to 25
  minutes. Afterwards the words of the skipped lessons can be looked through; the unknown ones become flashcards.
- **Pass mark** of a lesson stays at 60 %. Below 80 % the summary advises to repeat it.
- **British English** in the whole Norwegian course (about 170 texts; interface and German course were British already), including „tredje etasje“ =
  „second floor“. American answers still count as correct (`domain/english-spelling.ts`). A test watches the spelling. `CONTENT_VERSION` 23.
- The typing tolerance of 1.9.1 stays as it is.

## 1.10.0 – 2026-12-29

PC version, safer sharing in the Wi-Fi (three points from the review that needed the owner's decision):

- **Other devices sign in only encrypted.** Over plain http (port 3000) they now get only a page in German, English or Norwegian with the
  steps to the https address, the certificate and the files of the phone app; everything else is refused by the front door
  (`src/server/http-gate.ts`), and a sign-in cookie from before is removed. On the PC itself `http://localhost:3000` works as before. If https is
  not available (no OpenSSL, port in use), other devices cannot sign in; `LAN_HTTP=true` or `HTTPS=off` in `.env` allows plain http on purpose.
- **`netzwerk.bat`: the firewall rule applies in private networks only**, no longer in public Wi-Fi. If Windows treats the current network as
  public, the script asks whether it is one's own and only then marks it as private. The status names a rule of an older version; choosing
  „1“ replaces it.
- **Admins create accounts** (Settings → User management), also while the registration is closed. The sign-in page says so.

## 1.9.1 – 2026-12-29

After a review of the whole project (217 findings; the detailed report is not in the repository) its four findings of the level „hoch“:

- **„Find the mistake“ showed a broken sentence as the solution** (Norwegian course, 13 exercises, e.g. „Jeg snakker ikke snakker norsk“): only the one
  word was replaced, also when the fix was a different word order or a note in brackets. Such an exercise now names the whole right sentence
  (`fixed` in the builders → `solution.sentence`, `correctedSentence` in `domain/text.ts`); the translations of these sentences were moved to the
  right sentences. A test reads every solution of this kind. `CONTENT_VERSION` 22.
- **German course: 296 exercises of the lessons A0–C1 say why** (English and Norwegian). Before, the „explanation“ of most exercises from B1 on was
  only the solution once more. Written with Claude and read a second time by an editor pass (24 corrected); not checked by a teacher. Reading
  questions and word pairs stay without. A test demands an explanation for every other lesson exercise. `CONTENT_VERSION` 5. The 661 exercises of the grammar topics
  followed the same day (17 corrected by the editor pass).
- **Flashcards: new words came up too late or never** when more cards were due than fit into the session. A third of the places for cards now stays
  free for new cards (within the daily limit), and the words of the lesson finished last come first. The overview says how many new cards are
  waiting in total when that is more than today's limit. This eases the backlog, it does not remove it: a lesson creates 40–50 cards, a session
  of 15 minutes holds 18.
Findings of the level „mittel“ (39 of 59; the others need a decision of the owner or are content projects, see `docs/BACKLOG.md`):

- **PC version, sign-in**: the sign-in cookie is marked „Secure“ when the request came over https (header of the front door, trusted only from this
  PC). Changing the password signs out every other device and can no longer be tried without limit. Sign-in over http in the network still works.
- **PC version**: the learning path of the German course shows its own level texts; a phone backup with a plural-only word is accepted.
- **Phone app, data**: no cookie any more (the privacy notice said so already). Restoring a backup checks the file, says what it contains and asks
  before it replaces anything. Stored data that cannot be read: a page in three languages with ways out (save what is there, restore a backup,
  start empty after confirmation) instead of a German sentence about missing storage. „Delete everything from this course on this device“ says what
  it does, forgets the name and stays in the app. Deleting accepts LÖSCHEN, DELETE or SLETT.
- **Typing tolerance**: another word of the course is no typing mistake any more („Hand“ for „Hund“, „kjøper“ for „kjører“). In words of four or
  five letters one changed letter is no longer forgiven (a missing, extra or swapped one still is).
- **„Find the mistake“ with swapped words**: both swapped words count; the instruction says „in the wrong place“ or „a word is missing“.
- **Norwegian course**: „når“ no longer means „als“ – „da“ is explained (lesson, grammar, table); „Når“ is accepted for „(wenn)“; the adjective
  „agrees with“ the noun; author of the Advent song; several English explanations („them“, word order without „do“).
- **German course**: gaps with two right answers (uns/euch, weil/denn), unambiguous pairs (regional words), „Mitbewohnerin“ is not „samboer“,
  floors in Norwegian, „Herr Müller“ in the greeting, generated drills use words known when the topic opens (as far as there are enough).
- **Interface**: the German course praises in German; dark mode contrast (selected word, hints, hover); „reduce motion“ stops the landscape;
  no return to the course choice in the middle of a session; focus stays inside the side menu and the guide; two-column layouts on the PC and
  the soft shadow of cards exist now (their classes produced no CSS before); texts of the English interface in the Norwegian course no longer say
  „German“; whole sentences instead of fragments in the placement settings.
Findings of the level „niedrig“ (each one checked first; 141 fixed, 55 left for a decision or as a project of their own, 4 were not true,
4 were fixed already) – the most important ones:

- **PC version**: answers only under `localhost`, an IP address, the PC name or a name from `ALLOWED_HOSTS` (new setting); limits for reading
  aloud with Piper, for phone imports and for sign-in attempts per address; the AI limit counts once per request; the CSV export no longer hands
  formulas to a spreadsheet (and the import takes the apostrophe away again); the server window shows the fingerprint of the certificate.
- **Phone app**: browser rules (CSP) and `no-referrer` in the page; the publishing workflow gives the right to publish only to the deploy job;
  the licence is named under „Version und Rechtliches“; home-screen title „Vennskap“.
- **Learning logic**: the week starts on Monday in the statistics; reading no longer saves; a deleted word in an open session is stepped over.
- **Interface**: word pairs show which pairs were right and wrong; the course opening follows the dark design; the learning card stays above the
  backup notice; „Godt nytt år“; landscape mode of the installed app; borders of buttons; many texts of the English and Norwegian interface.
- **Content of both courses**: about 100 corrections of meanings, translations, accepted answers and explanations (list in the report). 16
  recordings are missing for changed sentences (9 German, 7 Norwegian, about 0.41 US dollars with ElevenLabs) – **not made, the owner decides**
  (what the app plays for these sentences until then was not tried).
- Changed on purpose and to be confirmed by the owner: the role play at the authority (Norwegian course) is now about a kindergarten place instead
  of a change of address; at the checkout (German course) „Ich brauche keine Tüte, danke.“ replaces „Stimmt so!“.

Open points the owner asked to implement directly:

- **Network mode**: `netzwerk.bat` asks, before it shares, whether new people may create an account themselves (default: no,
  `ALLOW_REGISTRATION`). An account for somebody else cannot be created by the admin yet – open the registration for that moment.
- **AI budget** (PC version): `AI_BUDGET_MAX_USD` (highest monthly budget an account may choose, default 500 as before) and
  `AI_BUDGET_TOTAL_USD` (all accounts together, default 0 = no limit).
- **PC version**: deleting the own account asks for the password; „Überall abmelden“ ends every sign-in of the account.
- **Phone app**: „delete everything of this course“ also removes the other entries of the course on the device; the text says that the AI
  key belongs to both courses and that recordings and the reminder stay.
- **Learning path**: the reason of the lock is shown at the first locked lesson only. **Tutor**: up to A2 at most three corrections per
  message; no medical, legal or official advice (instruction to the model, not tried with a real model).
- **Lint**: no runtime import of course content in the client, no Tailwind bracket values with brackets or commas.
- **Piper** (`scripts/setup-stimmen.ps1`): fixed commit of the voices and SHA-256 checksums for the program package and the four voice
  files; a download that is not exactly this file is refused. The script was checked for syntax, not run.
- **Imprint**: shown under „Datenschutz und Impressum“ when the build gets `IMPRESSUM_NAME`, `IMPRESSUM_ADDRESS` and `IMPRESSUM_EMAIL`
  (repository variables on GitHub, `.env` on the PC) – not in the source code. Not set yet: the owner enters them.
- **Licences** (owner's decision): the learning content stands under the licence of the software. The recordings do not: only together with
  the app, noncommercial, not for training AI models (README, settings, and a notice file in the next recordings package).


## 1.9.0 – 2026-12-23

- **Guide „first steps“** (owner's wish) at the first opening, in both versions: home screen (phone only), language and course, introducing yourself, first
  lesson, every day. „Später“ closes it; it comes back at every opening, at the step where it stopped, until the last step is confirmed. People who
  already learn do not get it by themselves; „Einstellungen → Über die App → Erste Schritte noch einmal ansehen“ shows it to everybody. The short app tour stays.
- **Guide „Zum Home-Bildschirm“** (owner's wish) in the phone app: four steps with pictograms. iPhone/iPad or Android is recognised and preselected, the other
  one is a tap away. On the start page (before the first lesson, because the installed app on the iPhone has its own, empty storage), in the settings and
  linked from the notice on the overview, which replaces its one-line hint.
- **„Jetzt installieren“** on Android: appears only when the browser offers it (`beforeinstallprompt`) and opens the browser's own install window.
- Special cases: opened inside another app such as Instagram (open in the browser first, copy the address), other browsers on the iPhone, Samsung Internet,
  already installed.

## 1.8.0 – 2026-12-22

- **Week review „Deine letzten 7 Tage“** on the progress page (idea from the owner's Claude-Cloud): learning minutes and active days, new words,
  answers with the share of right ones, learning streak (with the longest one), one bar per day and the lesson of the week. Only real data
  (`domain/week-review.ts`, same in the PC version and the phone app): a word counts as new with the first review of one of its cards, lessons
  skipped by the placement test do not count, the lesson of the week has the most answers in these seven days.
- **„Als Bild teilen“**: a picture 1080 × 1350 in the colours of the course (only the numbers, no name). On a phone the share menu opens,
  elsewhere the picture is downloaded.
- Lerndaten sichern was also suggested; it exists already (backup and restore in the phone app, export, phone import and daily database
  backups in the PC version) – nothing added.

## 1.7.3 – 2026-12-22

- **PC version: the recordings come before Piper** (owner's decision). Before, the Norwegian course read everything with Piper as soon as it was installed, so the new
  ElevenLabs recordings were never heard there. Piper now reads the texts without a recording (own texts, AI tutor). „Einstellungen → Vorlesen“: recordings, always
  Piper, or a voice of the device; the origin of the recordings is shown there, too. The phone app does not change.
- Piper after a slowed-down recording is not slowed down twice.

## 1.7.2 – 2026-12-22

- **„Nach Updates suchen“** in the phone app under „Einstellungen → Über die App“ (owner's wish): says „Du hast die neueste Version“, offers „Neu starten“ once the new
  version is stored completely, or says that the search did not work (no connection, download broken off).

## 1.7.1 – 2026-12-22

- **The notice „Neue Version geladen“ comes back** (owner's report): closing it meant never again while the app stayed open. Now it returns when the app is
  opened again after ten minutes, at the latest after an hour of use. Until the restart, „Einstellungen → Über die App“ also offers „Neu starten“.
- A new version that took over while the app was asleep is noticed on returning, too.

## 1.7.0 – 2026-12-22

The phone app stays fast after years of learning (from stage 4 of the review).

- **Old answers, card reviews and sessions are put away in pieces that are written once** (`client/local/archive.ts`). Before, every answer saved the
  whole learning history again. Nothing is deleted or summarised: statistics, error journal and backups stay complete. Data of earlier
  versions are taken over with the first save, in one transaction.
- **Overview and progress page** work out the calendar days and the state of the words in one pass (`domain/streak.ts`, also in the PC version).
- Measured with a simulated history of three years (one 15-minute session a day, 14,398 answers, 23 MB) in Chromium slowed down six times: saving an answer
  330 → 30 ms, overview 415 → 75 ms, progress page 1,688 → 48 ms, planning a session 397 → 107 ms. After three months: 31 → 11 ms per answer.
- The notice „Neue Version geladen“ could be missed on a very slow phone if the new version arrived in the instant the app was being drawn.
- Tests: `archive` (integration and browser), `tests/simulate.ts` plays months of learning.

## 1.6.0 – 2026-12-22

Stage 2 of the roadmap after the complete review: more of the language itself, less clutter.

- **Example sentences for every word of the lessons**, in both courses, with translation into the languages of the explanations.
- **Flashcards with a gap in the sentence**: every second review from the meaning to the word shows the example sentence and asks for the word in
  the form that fits. The right word in another form is „almost“. New cards still ask for the word alone first (`domain/gap-cards.ts`).
- **Norwegian comprehension questions from B1 upwards in Norwegian** (67 questions with their answers); the German or English version is one
  tap away. The questions of the German course from B1 were in German before, there is no translation button yet.
- **Writing without AI is checked**: length, points of the checklist (with the words that were found), position of the verb, beginnings of
  sentences, German nouns with a small letter. Few careful rules, worded as hints – not a full correction (`domain/writing-check.ts`). What the app cannot
  judge stays a tick box. Writing tasks of the topic worlds can now be opened without AI, too.
- **Tidied up**: „Speaking“ folded by level (replaces the level filter), phrases of the topic worlds folded by situation, role-plays there only
  listed when the AI is set up (before: buttons without function). Flags only stand for the courses;
  the language of the explanations is a globe with DE/EN/NO. The start page says „with texts and exercises up to C1“. Menu rows are 44 px on tablets.
- **Overview on the phone**: „Sitzung starten“ is also visible with a wider font (before it was 15 px behind the bar with Verdana) – probably why the
  automatic check on GitHub refused 1.5.1. The check now names failed browser tests on the page of the run.
- Tests: `gap-cards`, `writing-check`, `release-160` (browser); plan parity extended by the gap card.
- A report with sections („Årsak: …“, „Tiltak: …“) is no longer shown and read as a conversation of five people.
- **All recordings made again with ElevenLabs** (Eleven v4): 3,573 Norwegian, 3,978 German, six voices per course. Dialogues are spoken in one piece and then
  cut into lines. `npm run vertonen` has a spending limit and a sample to listen to first.

## 1.5.1 – 2026-12-22

Repairs after a complete review of app, content and code (stage 1 of the roadmap).

- **PC version keeps running**: an unreadable address or a broken cookie ended the server – now there is a clear answer (400 or „not signed in“).
  If one course stops anyway, it is started again by itself (at most five times in ten minutes); the other course is not affected.
- **Two open tabs of the phone app/HTML version** no longer overwrite each other: every change first takes over the newest state (`onState`
  in `client/local/storage.ts`, one IndexedDB transaction for all tabs).
- **Multiple choice**: the right answer was in the same place far too often (German questions with two options: second in 97 of 107). The
  options are now mixed with a fixed seed in both courses, also in the placement test, practice tests, stories and the culture quiz.
- **Flashcards are due by calendar day**: what is due today is there in the morning, not only at the time of day of the last review.
- **Word order**: about 90 exercises accept further correct orders; commas are shown in the solution and not demanded from the person;
  missing commas and four wrong or unclear texts corrected. An earlier right answer is never marked wrong afterwards.
- **Light/dark follows the device** for new learners, also while the app is open. People who already use the app keep their setting.
- **Overview on the phone**: smaller landscape, „Andere Zeit“ next to the question – „Sitzung starten“ is visible without scrolling
  (measured at 390 × 664 and 375 × 667; at 320 × 568 the time choice is visible, the button starts below the bar). Arrows of „Übersicht anpassen“ 44 px.
- Two changed German reading texts voiced again; `vertonen.ts` also works after the project folder was moved.
- Tests: `course-process`, `answer-positions`, `two-tabs`, `overview-phone`; `static`, `fsrs`, `grading`, `standalone` extended.

## 1.5.0 – 2026-12-22

- **Free practice** („Freies Üben“, owner's wish; button on the learning path, both courses and all interface languages): choose completed
  lessons, the kind of exercise (mixed, listening, translating, gaps and forms, own mistakes) and 5–30 minutes. The numbers next to the kinds
  are the exercises that really exist in the choice. Only completed lessons can be chosen; the lessons take turns, what was long ago
  or went wrong comes first. No cards and nothing new; „+10 Min.“ and „Austauschen“ stay within the choice.
- **Numbers and abbreviations in answers** (owner's report: the phone keyboard writes „50 kr“ when somebody says „femti kroner“, the app
  said „wrong“). Numbers, ordinals, prices, times and common abbreviations now count the same as the words, typed, dictated and when
  repeating aloud, in both courses; the answer shows how the solution writes it. Another number stays wrong – also a wrong year, which
  used to pass as a typing mistake. Where only the word is asked for (gap, flashcard) a digit gives „almost – write it as a word“;
  „1“ does not replace an article (en/ei/et, einen), except before units.
- **Arrange the overview by drag and drop** (owner's wish): with the mouse the whole row, with the finger the handle on the left; the list
  scrolls along at the edges, Escape cancels. The arrows stay (keyboard, screen reader). No extra package (`lib/use-drag-order.ts`).
- Database of the PC version: migration 14 adds one empty column (choice of a free session); tried on copies of real backups.
- Tests: `free-practice.test.ts` (unit, integration for server and device, browser), plan parity extended.

## 1.4.2 – 2026-12-22

- **Radio plays in Microsoft Edge again** (owner's feedback): Edge 159 receives endless MP3 streams but never starts to play them – not
  a matter of localhost, the public phone app was affected in Edge, too. All eight stations now use their AAC stream; MP3 is
  tried if that fails.
- A station that does not start within 15 seconds is no longer shown as loading forever: MP3 is tried, then the message appears.
- Test: `tests/e2e/radio.test.ts` (replaced stations). By hand with the real stations: see `docs/BACKLOG.md`.

## 1.4.1 – 2026-12-18

- German radio works in the PC version (owner's feedback): the security rules of the PC server only allowed the address of NRK. Now also the
  three of Deutschlandfunk and its distributor, to which it passes every listener on. The phone app was not affected.

## 1.4.0 – 2026-12-18

- **Opening of „Vennskap“ at every start** (owner's wish, `src/client/opening.ts`): fjord and castle glide together and become the app icon,
  the sun rises, „Hei!“ and „Hallo!“ greet each other, then the name – in Norwegian, German and with „Learn together“. About four
  seconds, light by day and dark in the evening; a tap or a key skips it, „reduce motion“ switches it off. The app loads underneath.
- **The animation of the course comes after it was chosen** – on the start page for both courses (owner's feedback: it was missing for German
  if German was already the stored course) and after switching in the menu. It no longer plays when the app is simply opened.

## 1.3.1 – 2026-12-18

- The new start page also comes for people who skipped the welcome flow (owner's feedback: not shown on the phone) – before, they still
  got the old language page at every start. The course can be changed there with one tap, too.
- A new version that arrives while the start page is open is shown at once (before: only at the next start).

## 1.3.0 – 2026-12-18

**New start page: choose what to learn with one tap.**

- One page instead of two: „Vennskap – Learn together“ with a sentence about the app, „I speak“ (English, Norsk, Deutsch – the language of
  the device is preselected) and the courses as picture cards with the landscape of the season. Everything is in one language now.
- Only fitting courses: Norwegian → German, German → Norwegian, English → both. Whoever wants to improve the language they speak finds
  a link to the courses in English.
- The privacy notice can be read from there before anything is chosen or stored.
- People who already learn see no difference; the separate language page remains for switching the course.
- The welcome flow of the German course greets with „Willkommen!“ (before: „Velkommen!“).

## 1.2.1 – 2026-12-18

**Every person in a dialogue has their own voice** (owner's feedback: voices in German dialogues do not always alternate).

- Listening: the button next to a single sentence uses the voice of that person – before, it was always the same woman (both courses).
- Speaking dialogues: the other person and the learner's suggested answers have two voices; in the phone app the suggested answers can be
  heard for the first time (both courses).
- Exercises: „Frau Dr. Kern: …“ is recognised as a dialogue (before, one voice read everything with the names); „read aloud
  automatically“ also distributes the voices; „Kommst du nicht mit? – Doch!“ is read by two people.
- Voices that did not fit: Hanna, Claudia Rieger (had a man's voice), Bilal Hamdan (had a woman's voice). With two people, a role without
  a name („Praxis“, „Leder“) now sounds different from the other person.
- A test checks every speaker of all German dialogues, so new content cannot bring the error back.

## 1.2.0 – 2026-12-18

- **One account for both courses (PC version):** sign in once and switch between German and Norwegian without a second sign-in. Name,
  password and admin rights are the same everywhere; the learning progress stays separate per course. The accounts are those of „Norsk for
  Deg“ (nobody has to register again); accounts made in the German course in 1.1.0 are taken over at the first start (name taken →
  „name-de“). `benutzer.bat` shows one list for both courses; deleting an account removes its data of both courses.
- **Phone app:** the second course takes over the name from the first one – only the name, everything else it asks itself.
- **Content check of both courses:**
  - German course: German names of places in the English explanations (Hessen, Bayern, Sachsen, Köln, München, Nürnberg, Bodensee,
    Schwarzwald, Wien, Zürich – with the English name in brackets where helpful); a second typical mistake for 19 grammar topics; a fifth
    tongue twister.
  - Norwegian course: a second typical mistake for 3 grammar topics; dictations in „Substantiv“ and „Spørsmål“ (one more example each);
    seven theme lessons linked to their grammar topic; English: „past tense“, „present perfect“, „s-passive“, „hvis clause“ instead of
    „Preterite“, „s-Passiv“ and the like (47 texts).
  - Checked automatically: every lesson has introduction, examples, reading text with translation, words, dictation, speaking and summary;
    every grammar topic rule, explanation, examples, two typical mistakes, at least 14 exercises; explanations in both languages without
    mixed-up languages.
- **German words recorded again** (owner's feedback: some words silent or far too fast). 410 of 2,080 word recordings were cut off or much too
  short – the old length check did not look at short texts. All single words are new: voice only instead of the long reference sentence,
  the take the speech recogniser understands, and a calm pace (median 8.5 letters per second instead of about 12; Norwegian: 7.9).
  The Windows speech recogniser now understands 1,931 of the 2,080 words (before: 940; a Windows voice as a control: 1,990).
- **Phones replace stored recordings:** recordings made again carry a revision in `index.json` (`revisions`, requested as `…mp3?r=…`). Before,
  a phone would have kept the old file for ever. Without internet the stored one is played. The settings count only recordings of the
  current course that are up to date.
- Recordings: German 3,079, Norwegian 2,912 (two new), all within the expected length.

## 1.1.0 – 2026-12-18

**The PC version is back** – for both courses, everything in one folder „Vennskap“. In 1.0.0 the PC server of „Norsk for Deg“ had been left
out; the owner wants it, with the .bat files and the instructions on GitHub.

- **One address, two courses** (`src/server/main.ts`, `front.ts`): `start.bat` / `npm start` starts one server per course with its own
  database (`data/norsk.db`, `data/deutsch.db`) and passes requests on by the course the app has chosen. Accounts of „Norsk for Deg“ keep
  working unchanged (same database, same sign-in cookie); the German course has its own accounts.
- **Back:** sign-in and accounts, user management (`benutzer.bat`, now asks for the course), local AI with Ollama (`setup-ki.bat`), Piper
  voices for Norwegian, sharing in the Wi-Fi with https for the microphone (`netzwerk.bat`), phone app from the PC, taking over the progress
  of the phone app, automatic backups (German course in `data/backups/deutsch/`).
- **The server follows the course:** content, culture, forms, solutions and meanings, CSV import with der/die/das, interface languages
  (migration 13 allows Norwegian; tried on a copy of the real data: all accounts, answers, cards and settings unchanged), prompts of the AI.
  The German course reads with its recordings on the PC too.
- **Interface:** sign-in page per course (name, picture, greeting, „Each course has its own accounts“, switch to the other course);
  sign-out, accounts, phone app, AI usage and Piper voices in the settings of the PC version again; all new texts in English and Norwegian.
- **Interface language per course:** someone who learns Norwegian with a German interface is asked again when starting the German course
  (it has no German interface) – also in the phone app.
- **Update notice:** a new version that took over while the app was still loading was not announced (failed run of 1.0.0 on GitHub).
  The app now watches from the very first moment; the test runs on a slowed-down browser.
- **Folder:** everything in `Desktop\Vennskap` – project, voice tools (CosyVoice, Piper), the learning data and settings copied from the
  old folder (the old folder is unchanged).
- **README:** installation on the phone and on the PC, AI, voices, users, network, backups – as before, now for both courses.
- Tested: typecheck, lint, 390 unit/integration tests (new: German course on the server, migration 13), build, browser tests incl. the
  restored ones of the PC version (session, features, tutor, voice) and new ones – 48 in all (German course on the PC; the real dist/server.mjs with both
  courses, switching, separate accounts). Not tested: `netzwerk.bat` with a real phone, `start.bat` by double-click on the owner's PC with the
  copied data (first start runs migration 13 – a backup is made before), Ollama with the German course, Piper (only Norwegian voices exist).

## 1.0.0 – 2026-12-17

**New name: „Vennskap – Learn together“** for the whole app; the courses keep their names „Deutsch für Dich“ and „Norsk for Deg“.

Goal of the owner: a second language to learn – German – with the same depth and a focus on grammar, explained in English and Norwegian, own design
and seasons, open-source voices; at the end both projects in one application.

- **One app, two courses** (`src/course/`): choice at the first start, switch in the menu and the settings, separate progress. Learners of „Norsk for
  Deg“ keep their data and are not asked.
- **German course:** 50 lessons A0–C1, 60 grammar topics (14–30 exercises each), about 2,050 words with forms, form training, 13 listening dialogues,
  12 speaking sets, 6 guided dialogues, 18 writing tasks with model texts, practice tests A2/B1/B2, 6 stories, culture & history, 5 topic worlds, Advent calendar.
- **Explanations in English and Norwegian** for everything; the interface is new in Norwegian (about 1,450 texts).
- **Own design:** Rhine landscape with castle and half-timbered houses, dachshund as companion, colours, splash animation, radio kitchen with cuckoo clock;
  carnival, Easter, harvest & Oktoberfest, St Martin, Christmas market. German radio (Deutschlandfunk).
- **Grading for German:** umlauts and ß with ae/oe/ue/ss, look-alike words (einen/keinen, dem/den) are never typos, hint for nouns without a capital letter.
- **Tutor** teaches German: prompts and language checks per course.
- **Voices:** CosyVoice 3 (Apache-2.0) with six speakers from LibriVox (CC BY 4.0), chosen by how well a speech recogniser understood them.
- **Proofreading:** all exercises read once more; about 30 in which a second answer was right as well made unambiguous. Word lists from Excel: German first, der/die/das recognised.
- Removed: PC server with accounts (the app runs without one). It still exists in the old project.
- Tested: typecheck, lint, 286 unit/integration tests, build, 28 e2e (both courses; German: all 25 areas in English and Norwegian, grading, switching,
  existing Norwegian learners, offline, word list import/export), all 3,078 German recordings within the usual pace of their voice; virtual Android
  phone (Chrome): 16 pages without anything sticking out, sound plays, offline, switch to the Norwegian course.
  Not tested: real phones, iPhone, the AI tutor with a real provider; nobody has listened to the German recordings or read the content as a teacher.

The entries below belong to „Norsk for Deg“ before the merger.

## 0.32.1 – 2026-12-17

First test on a virtual Android phone (Android 16, Chrome 133) with 0.32.0: 23 screens without anything sticking out, installation, offline use, time picker and keyboard work. Two findings fixed:

- **No browser translation** (`translate="no"`, `notranslate`): on a phone with another language Chrome offered to translate the app. That would also change Norwegian sentences and answers; English is available in the app itself.
- **No bar at the bottom while typing** (`lib/keyboard.ts`): it stuck out half cut off above the keyboard.
- Tested: typecheck, lint, 372 unit/integration tests, build, 38 e2e; on the virtual phone with a cross-check (translation offered on 4 of 6 pages before, 0 of 6 now; bar gone while typing, back afterwards). Not tested: chat field of the tutor with an open keyboard, real Android phone, iPhone.

## 0.32.0 – 2026-12-17

From the assessment of the app (ergonomics, user experience, design, code), points 1–4:

- **Finger-sized buttons on phones:** at least 44 px high (before: „Zurück“ 24, flag 30, light/dark 36). Only for touch screens; words in running text stay as they are. „Weiter“ of the introduction is always visible at the bottom.
- **Short menu for beginners** (`lib/menu.ts`): six areas and the settings until five lessons are completed, the other eight via „Alle Bereiche anzeigen“ (remembered). Nothing is locked or removed. App tour for beginners 7 instead of 10 steps. Mistake journal without entries: no filters.
- **Tests before publishing:** the GitHub workflow runs type check, lint, all tests and the browser tests; if one fails, nothing is published.
- **zod 4.6.7** (before 3.25.76) because of GHSA-mrhx-c7xc-m3w5. `import * as z` keeps the bundle small; `domain/zod-messages.ts` registers the error texts that the bundler would otherwise drop (the AI repair round needs them).
- **Corrected test statement:** the browser test of the app notice (0.31.0) only passed between 22:00 and 8:00, because the headless test browser never allows notices. It is now independent of the time; the notice itself was shown once in Edge on the PC.
- Tested: see `docs/BACKLOG.md`. Not tested: real iPhone/Android, the new workflow on GitHub itself (only a fresh copy on the PC).

## 0.31.1 – 2026-12-16

- **Fixed (iPhone):** the time field under Settings → „Erinnerungen“ stuck out of its card. It now has a fixed width and no longer the iPhone's own minimum width.
- Confirmed by the owner on a real phone: the app 0.31.0 works; details were not named.
- Tested: typecheck, lint, 367 unit/integration tests, build, 38 e2e (new check: the time field stays inside its card, also on a 320 px wide screen). Not tested: Safari itself – there is no Safari on the PC.

## 0.31.0 – 2026-12-16

Goal of the owner: user-friendly interface, modern design that fits Norway, more Christmas in winter, sorted settings, learning animation, check push notifications, AI tutor in the phone app with an own API key.

- **Norwegian landscape on the overview** (`FjordScene`, `Hero`): fjord, mountains and red cabins instead of a plain heading; follows time of day and season (morning, day, evening, night; spring to winter). Dark design: landscape at night.
- **Christmas** (1st Advent Sunday to 13 January): fairy lights, knitted band with „selburose“, Christmas tree, nisse, northern lights, snow on the cards, nisse cap on the logo, red/green/gold calendar doors, red accents. From 14 January to the end of February snow without Christmas. Switch as before („Winterliche Gestaltung“).
- **Learning animation** (`LearningTrail`): the progress of a session is a hike to the cabin (on skis in winter); sparks and check mark for a correct answer, Norwegian praise from three correct answers in a row, arrival at the cabin at the end. „Animationen reduzieren“ stops everything.
- **Settings sorted into areas** (profile, learning, reminders, appearance & language, reading aloud, AI tutor, phone app, data, users, about): list on the phone, list and area side by side on wide screens; changes save themselves.
- **Simpler to use:** time choice in one row with „Andere Zeit“ on request, big start button, „Übersicht anpassen“ moved to the bottom; learning path as a trail with the next lesson marked and full titles (they were cut off on phones); bottom bar with a marked active page; chat on phones: text field and „Senden“ were covered by the bottom bar, conversations could not be deleted by touch.
- **AI tutor in the phone app and HTML version** with an own key for Claude, ChatGPT, Gemini or Mistral (`client/local/ai*.ts`): tutor with corrections and mistake journal, role plays, conversation review, writing feedback, word and text explanations, recommendation. Same instructions and checks as on the PC (`server/ai/checks.ts`). The key stays on the device, is not in backups and can be forgotten on closing. Not in the phone app: AI-made exercises, tutor inside the session, specialist vocabulary.
- **Reminders:** calendar entry for every device, notice from the installed app on Android. Findings on push: `docs/PUSH-NOTIFICATIONS.md`.
- **Fixed (PC version with Claude):** the app sent `temperature`, which the Claude API rejects since October 2026; thinking could cut off answers; refusals are explained. Long instructions are cached (cheaper).
- Privacy notice extended (AI with own key, reminders).
- Tested: typecheck, lint, 367 unit/integration tests (18 new), build, 38 e2e (6 new: AI tutor in the phone app from the set-up to the backup, settings, calendar file, notice from the service worker); all pages opened in English (114, no German text left); colour contrast of the new design calculated.
- Not tested: no real AI provider and no real key (the provider was simulated in the tests; only the addresses and browser permission of all four providers were checked without a key); real iPhone/Android phone; calendar import on a phone.

## 0.30.1 – 2026-12-15

Language review of all content (goal of the owner: native-speaker level). Method, scope and limits: `docs/LANGUAGE-REVIEW.md`.

- **Everything read once completely:** lessons, grammar, dictionary, listening, speaking, Norskprøve, writing models, dialogues, stories, Advent calendar, culture, translations of the solutions, and the machine-made English texts.
- **Norwegian corrected** (about 85 places in the first round): missing „det“, „på mandager“, punctuation of direct speech, unidiomatic phrases; wrong grammar statements; `oppsto` added, `grøft` feminine. Reading texts and examples of B1–C1 and of the new lessons read a second time (7 more corrections). All changed texts recorded again.
- **German corrected:** wrong translations of solution sentences („ei“, „sin“), commas, floors, opening hours.
- **English corrected:** about 750 entries (some of them only superfluous quotation marks). Explanations no longer compare with German, no German words left, wrong meanings fixed.
- **Fixed: English interface showed German texts.** Reading translations with several paragraphs, dialogues and grammar tables have an English version that was not found; some answer options had none. About 45 word meanings were still German („ost – Käse“, „egg – Ei“, „han – er“), also as accepted typed answers.
- Answer options that are also Norwegian words („bar“, „Alle“, „Ja“, „Kunde“) reworded in German, so that the English version can translate them.
- Reading texts: punctuation stays with its word (a comma could start a line).
- CONTENT_VERSION 18. New tests: `tests/unit/language-review.test.ts`.
- Tested: typecheck, lint, 349 unit/integration tests, build, 32 e2e; 2910 of 2910 recordings present and plausible in length; no learning text without English; 102 pages opened with the English interface (all lessons, grammar, listening, overview pages) – no German text left.
- Not tested: no native speaker was involved; recordings not checked by ear; real phone, real microphone.

## 0.30.0 – 2026-12-15

Goal of the owner: a product for Norwegian that can stand next to Babbel. Comparison and open points: `docs/COMPARISON.md`.

- **Listening and speaking in every lesson:** until now the lessons only had reading and writing. Every lesson now has a listening exercise, a sentence to repeat aloud and (almost always) a dictation, made from its recorded example sentences. They are optional: whoever cannot listen or speak right now skips them and still completes the lesson.
- **Eight new everyday lessons** (A1: café, hobbies, birthdays & months, places in town; A2: cooking, hotel, phone & internet, buying clothes) with 191 words, reading texts and exercises, German and English. 46 lessons now, A1 12 instead of 8, A2 11 instead of 7.
- Dictionary words that are now taught in a lesson keep their id, so cards learners made from them stay.
- Exercise labels „Diktat“ and „Nachsprechen“ instead of „dictation“/„speak“.
- Importing the phone progress: answers from the same millisecond keep their order (cause of the test that failed now and then).
- 18 words added to the dictionary, so that every word of the new lessons can be tapped (names excluded).
- CONTENT_VERSION 17. English of the new texts: local model (gemma3:12b), read through, about 250 entries corrected by hand.
- Tested: typecheck, lint, 341 unit/integration tests (6 new: sound exercises in every lesson, completing a lesson without sound on the server and in the phone app, kept word ids), build, 32 e2e (new step: listening inside the lesson), new screens looked at in phone size, recordings complete and plausible in length. Not tested: real phone, real microphone; the recordings and the Norwegian of the new lessons were not checked by ear or by a native speaker.

## 0.29.1 – 2026-12-15

- **Form training, adjectives:** the fields were called „en-Wort“/„et-Wort“, which read as if the adjective itself had a gender. They are now „vor en-Wort (en …)“, „vor et-Wort (et …)“ and „Plural / bestimmt (-e)“ (English too).
- Adjectives ending in -ig: the explanation now says why the first two forms are the same („Adjektive auf -ig bekommen vor et-Wörtern kein -t: et billig hus“).
- Fixed: „god – bedre – best“, „stor – større – størst“ and „liten – mindre – minst“ were asked as en/et/plural forms; they are now labelled „Grundform – Komparativ – Superlativ“. CONTENT_VERSION 16.
- Tested: typecheck, lint, 327 unit/integration tests (1 new; 326 passed in the full run), build, 32 e2e, „billig“ and „bedre“ looked at in phone size. Known: „Progress from the phone arrives“ (phone-import.test.ts) fails now and then – also without this change (4 of 6 runs on 0.29.0). Not tested: real phone.

## 0.29.0 – 2026-12-15

Improvements from the learner's point of view (walk through the phone app as a new user):

- **Straight into learning:** „Ich fange ganz neu an“ opens the first lesson right away; the tour is offered afterwards on the overview. Without AI the welcome flow no longer asks questions that only the AI tutor uses.
- **Short overview at the beginning:** „Heute lernen“ first, cards without data (daily goal, reviews, progress …) appear once there is something to show. Whoever arranges the overview sees every chosen card. Backup notice and placement test stand below for beginners.
- **Lessons in small parts:** the introduction comes section by section with the matching sentences to listen to and a quick question („Kurz probiert“, not counted); „Alles auf einmal“ shows the whole text as before.
- **Sound for the first sentence:** example sentences use a fixed name („Hei! Jeg heter Silje.“) and are recorded (2 new recordings). The learner's own name still appears in the translation exercise.
- **Less tapping and scrolling:** multiple choice is checked with one tap (can be switched off in the settings; keyboard and placement test unchanged), „So geht's“ is folded after the first time, no keyboard hints on phones, session functions behind „Mehr“, every new step starts at the top.
- **Dictionary tidied up:** search further up, filters folded on the phone, CSV import/export, form training and specialist vocabulary behind „Mehr“.
- **Speaking:** without AI only what works is shown.
- **Progress from the phone to the PC:** Settings → „Lernstand vom Handy übernehmen“ reads a backup of the phone app. It adds to the account and never replaces: the further lesson state and the card reviewed last win, importing again is safe. The other direction and automatic synchronisation do not exist yet.
- Tested: typecheck, lint, 326 unit/integration tests (new: intro parts of all 38 lessons, import incl. repetition, two accounts, damaged and large files), build, 32 e2e (new: phone journey from the first start to the import on the PC). New screens looked at in phone size. Not tested: real phone; the new recordings were only checked for length, not by ear.

## 0.28.0 – 2026-12-15

- **Privacy notice** („Datenschutz“): new page that explains in plain language where the data is stored, what GitHub receives when the phone app is loaded, speech recognition/dictation, radio, AI tutor, deletion and rights. Adapts to phone app, HTML version and PC version; reachable before choosing a language and signing in, linked in the menu and the settings. Contact: the GitHub project page. Not legal advice – the owner has to check whether name and address (Impressum) are required.
- **Faster start:** English texts and rarely used pages are separate files that load when needed. Phone app: 1.0 MB instead of 2.3 MB at the start (compressed 322 KB instead of 726 KB), PC version 341 KB instead of 1.6 MB. The phone app still stores everything for offline use; the HTML version stays a single file. If a file is missing after an update, the app loads the new version once by itself.
- **One set of planning rules:** what a session contains and how exercises are swapped was written twice (server and phone app) and is now shared. Differences removed: the competence check in the phone app skips exercises already used, and replacements come in the same order.
- Tested: typecheck, lint, 316 unit/integration tests (new: same plan on server and device for three learning states and ten kinds of session), build, 31 e2e (new: privacy notice before the language choice, English on demand, all files stored offline, missing page file after an update). Not tested: real phone. Other parts of the phone app's backend (grading records, lesson completion, cards) are still separate code.

## 0.27.1 – 2026-12-14

- **Form training follows the learning path:** „Formen üben“ in the dictionary could be started right away and asked for definite plural, past and perfect forms that the path only teaches later. Now:
  - only words from **completed** lessons (no longer the current one),
  - nouns and adjectives only after the lesson „Substantiv“ (A1) – there you learn bilen/biler/bilene and stor/stort/store,
  - verbs (past, perfect) only after „Flyttedagen“ (A2), where the past tense is introduced.
  Before that the button is greyed out and says „Formen üben (ab A1 „Substantiv“)“. Lessons skipped via the placement test count as completed.
- Tested: typecheck, lint, unit/integration tests (form training: locked after an early lesson, open after „Substantiv“, no verb forms before „Flyttedagen“ – server and HTML version), build, e2e. Not tested: real phone.

## 0.27.0 – 2026-12-14

- **„Kann ich gerade nicht anhören“ everywhere:** in every session (Hören, practice sets, „Heute lernen“) listening exercises have the button – instead of being counted as unanswered, another exercise without sound takes their place (from the same lesson if possible). In the Norskprøve the listening part can be read as text instead (result „Hören (gelesen)“). The placement test already replaced skipped listening exercises.
- **More tolerance for typos:** German (and English) answers count as correct with small slips – „weis“ → right, the app shows „Richtig – so schreibt man es: „weiß““ (ß/ss/s, ä/ae, one wrong/missing/swapped letter per word, two in long words). Norwegian answers stay careful: short words and endings change the meaning (tak/takk, huset/husene), æ/ø/å typed as a/o still only count as „almost“.
- **Flashcards to turn over:** „Erinnere dich an die Antwort“ shows a real card – think, tap „Karte umdrehen“, see the back, then „Habe ich gewusst“ or „Nicht gewusst“ (before, you had to rate without seeing the answer).
- **„Wiederholen“ in the dictionary:** starts the due cards; if nothing is due it now practises the words that come up next (does not change the review schedule) instead of showing an error; without any cards it says how to get some.
- **Complete dictionary:** about 1000 new entries – every word of the lessons, texts, dialogues, stories, Norskprøve and culture pages now has an entry with meaning (German and English) and forms, e.g. det, meg, deg, dem, kan, skrive, skole, venn, vei (names and dialect spellings excepted). They are in „Alle Wörter“ under the topic „Grundwortschatz“ and when you click a word; they do not create flashcards. Look-up also finds comparison (billigere), feminine forms (kantina) and imperatives (husk).
- **„hjem“ checked:** „hjem“ (nach Hause, wohin?) was right – but „hjemme“ (zu Hause, wo?) and the noun „et hjem“ (das Zuhause) were missing, so clicking „hjemme“ found nothing or the wrong meaning. Both added, with the difference explained.
- **„Heute lernen“ no longer mixes in open lessons:** the mistake repetition of 0.25.0 could bring in exercises of lessons you had not finished yet. Now only mistakes from completed lessons come back there; „Fehler üben“ in the error journal still takes all.
- **Grammar ordered and filled in:** the topics follow the learning path (by level, then by the lesson that unlocks them). Every topic has tables and more explanation, examples and typical mistakes – personal pronouns now with the full table subject/object (jeg/meg, du/deg, han/ham, hun/henne, vi/oss, dere/dere, de/dem), when to use the object form (after verbs and prepositions), „mich/mir“ = meg and „seg“. Six new topics with 14–15 exercises each: „det“ als Platzhalter (det er/det finnes), denne/dette/disse, Infinitiv und Befehlsform, og/men/eller/for/så, noen/ingen/alle, Zeitangaben (om, for … siden, i, siden).
- 1082 new recordings (CosyVoice) for the new words and grammar examples.
- Tested: typecheck, lint, 313 unit/integration tests (new: typo tolerance, no-audio replacement on server and phone app incl. beginners, flashcard back side only on request, „Wiederholen“ without due cards, mistake mix, dictionary look-up incl. hjem/hjemme and object pronouns, basic dictionary, grammar order/tables), build, 29 e2e (new: pronoun table on the grammar page, „hjemme“ in „Alle Wörter“); in the browser on the PC server: grammar page with table, „Kann ich gerade nicht anhören“ in a listening set, flashcard turned over. 2719 recordings, all plausible in the length check. Not tested: real phone; I did not listen to the new recordings. The new dictionary meanings, grammar texts and exercises are written by me and not reviewed by a native speaker (all in `docs/inhalte-pruefung.*`).

## 0.26.1 – 2026-12-11

- **„Kultur & Geschichte“ in drop-down chapters:** the seven chapters (Zeitreise, Typisch norsk, Fünf Landesteile, Ein Jahr in Norwegen, Köpfe, In Zahlen, Quiz) are now sections that open and close with a tap – at first all are closed, so the page starts as a calm overview with number, icon, short description and count („13 Stationen“, „8 Fragen“ …). „Alle aufklappen“/„Alle zuklappen“ above them; which chapters are open is remembered on the device. Closing a chapter keeps its state (e.g. the quiz result). The row of chapter buttons below the picture was removed (replaced by the chapter headers).
- Tested: typecheck, lint, unit/integration tests, build, e2e (culture test extended: 7 closed chapters, opening, quiz result kept after closing, remembered after reloading, „Alle aufklappen“); in the browser on the PC server at PC and phone size (nothing wider than the screen). Not tested: real phone.

## 0.26.0 – 2026-12-11

- **New: „Kultur & Geschichte“** (menu „Anwenden“, tour step) – „Norge kort fortalt“, Norway's history and culture in bite-sized pieces:
  - **Zeitreise in 13 Stationen** from the Ice Age to 2011 as a timeline – each stop with a Norwegian word to listen to.
  - **Typisch norsk:** 13 cards to flip (friluftsliv, allemannsretten, koselig, dugnad, janteloven, matpakke, brunost, hytta, „Takk for maten!“ …) – front: the word, back: explanation, example sentence, tip.
  - **Fünf Landesteile** arranged like on the map with a compass – what the region is like, how people speak there, places, a sentence.
  - **Ein Jahr in Norwegen** (dark season, Sámi National Day, Easter, 17 May, Midsummer, summer holiday, autumn, Christmas), **eight famous people**, **Norway in numbers** and a **quiz in Norwegian** (8 questions, checked like all exercises).
  - Fjord landscape at the top – at night with northern lights (moves only without „Bewegung reduzieren“). 56 new recordings (CosyVoice).
- **Speaking hints with the keyboard dictation:** on iPhone and Android, „So geht's“ for repeat-aloud exercises and the „Nachsprechen“ text on the „Sprechen“ page no longer mention the app microphone but explain the keyboard microphone; the test box there is called „Diktierfunktion testen“.
- Correct/wrong answers in the Norskprøve, the stories and the quiz are coloured more clearly (light green/light red).
- Tested: typecheck, lint, 303 unit/integration tests (new: culture content and quiz without solutions in the view), build, 28 e2e (new: culture page in the HTML version – 13 stops, flip card front/back, quiz with all solutions shown after checking); in the browser on the PC server: desktop and phone size, light/dark, night hero, no horizontal scrolling on the phone; 56 new recordings, all 1637 plausible in the length check. Not tested: the page by day (sun instead of northern lights only seen in the code), real iPhone/Android; I did not listen to the new recordings. History and culture texts are written by me (facts deliberately rounded), not reviewed by a native speaker or historian.

## 0.25.0 – 2026-12-11

- **Norskprøve training:** new area „Norskprøve“ (menu „Anwenden“, tour step) with practice tests for A2, B1 and B2 in the style of the official Norwegian test – four parts one after another:
  - **Lesen** (3 texts, 9 questions) and **Hören** (3 recordings – dialogues and announcements, 6–8 questions, speed selectable, transcript after handing in): checked when the part is handed in, with the correct answer shown.
  - **Schreiben** (2 tasks): word counter with target range, checklist, model text only after writing something yourself.
  - **Sprechen** (2 tasks): useful phrases, a speaking timer and a text field for what you said – in the phone app always via the keyboard dictation (Norwegian keyboard + microphone key), on the PC via the app microphone; a word counter shows how much was recognised.
- **Android speaks like the iPhone:** on Android phones and tablets all speaking places (exercises, guided dialogues, „Sprechen“, tutor, Norskprøve) now use the keyboard dictation by default, with their own instructions (Gboard: turn on voice typing, add Norwegian). As on the iPhone, „Trotzdem das Mikrofon der App versuchen“ stays available (except in the Norskprøve in the phone app). The iPhone-specific workaround for the Safari bug is not used on Android.
  - Suggested time per part as a stopwatch (not enforced). Result: points per part with „sicher“ (≥ 70 %), „knapp“ (≥ 50 %) or „noch nicht“; the last results stay on the device. Clearly marked as a practice test of this app, not an official result.
- **Stories from B1:** under „Lesen“ six new longer texts (2 × B1, 2 × B2, 2 × C1) with clickable words, read-aloud and comprehension questions.
- **Mistakes come back:** exercises you answered wrong come back after about one and three days (in „Heute lernen“, block „Fehler wiederholen“) until you get them right twice in a row. In the error journal, „Fehler üben“ starts a session with exactly these exercises.
- **Keep your progress safe (HTML version and phone app):** on the overview a notice to add the app to the home screen (iPhone: otherwise Safari may delete the data after weeks without use) and a reminder every 14 days to download a backup („Später erinnern“ = 3 days). A backup from the settings also counts.
- **Recordings no longer in Git:** the 1581 recordings (34.6 MB) are stored as a package in a GitHub release; the build fetches and checks it (`npm run audio:paket`, `audio:hochladen`, `audio:holen`, see `docs/VERTONUNG.md`). 43 new recordings for the exam listening texts and the stories (CosyVoice, all 1581 plausible in the length check).
- Tested: typecheck, lint, 301 unit/integration tests (new: mistakes, exam content/no solutions in the view, local backend „Fehler üben“, backup reminder), build, 27 e2e (new: practice test A2 from start to result and a story with questions in the HTML version); backup reminder and home-screen notice in the phone-app build with iPhone user agent; speaking task and speaking exercise in the phone-app build as iPhone and Android (dictation field with the matching instructions, no app microphone); audio package fetched from a local test server (files identical). Not tested: the real GitHub release upload and the Pages build with it (happens when publishing); real iPhone; I did not listen to the new recordings. Exam and story texts are self-written and not reviewed by a native speaker (in `docs/inhalte-pruefung.*`).

## 0.24.0 – 2026-12-11

- **Natural Norwegian voices in the phone app (CosyVoice):** the recordings of 0.23 (Piper – too fast and partly indistinct) are replaced. All 1538 texts are now voiced with CosyVoice 3 and the Norwegian fine-tune „cosy-norwegian“ – three female and three male voices from the Oslo area (reference recordings from the NST corpus of the Nasjonalbiblioteket, CC0), medium speed (0.9). Dialogues still alternate women's and men's voices; single words and sentences are read by „Frau A“. MP3 at 48 kbit/s, together 34.9 MB (stored when first played, or all at once via „Alle Aufnahmen speichern“).
- **Licence notice:** CosyVoice 3 (Apache-2.0), cosy-norwegian by AlexKjes (CC BY-NC 4.0 – non-commercial, fits the project licence), NST (CC0) – shown in the phone app under Settings → „Vorlesestimme“, in the README and in `docs/VERTONUNG.md` (also how to set it up again).
- `npm run vertonen` uses Cosy by default (`--engine=piper` for the old voices); rendering on the graphics card via `scripts/cosy_render.py` (about 45 min for everything on an RTX 5070 Ti). Short texts („hei“, „God morgen!“) use the voice-only mode, silence at the start/end is cut. New `--check`: compares the length of every recording with its text – after the run 10 recordings were cut off (e.g. „Ja, brødet er rett fram.“ 0.3 s) and were rendered again; now 1538 of 1538 plausible.
- Tested: recordings and check as above; phone-app build at phone size: lesson dialogue plays the recordings, credits shown, no script errors; typecheck, lint, unit/integration, build, e2e. Not tested: real iPhone; I did not listen to the recordings – the length check finds cut-off or runaway recordings, not wrong words or pronunciation.

## 0.23.3 – 2026-12-10

- **Flashcards: self-assessment only after a correct answer.** „Wie gut wusstest du es?“ appears only if the typed answer was right (also with a typo or æ/ø/å slip). A wrong or empty answer only shows „falsch“ (or „Keine Antwort eingegeben“) with the solution and two buttons:
  - **„Wiederholen“** shows the same card again (same step – the counter does not go up); the second try is checked again.
  - **„Weiter“** rates the card „Nochmal“ (it comes back soon, also in the practice round of the session).
  After a mistake the card is rated „Nochmal“ even if the second try is right („Richtig im zweiten Versuch!“) – the review schedule stays honest.
- The input is no longer „optional“: without an answer the card counts as not known; the button says „Prüfen“ as soon as something is typed.
- Tests: new e2e (HTML version): own word → review session → wrong → no rating, „Wiederholen“ with the same step counter → right on the second try → „Weiter“ → next card right at once → rating shown.

## 0.23.2 – 2026-12-10

- **Fix: „Bitte sehr“ for „vær så god“ marked wrong.** The meaning „bitte sehr (beim Geben/Anbieten)“ was split at the „/“ inside the bracket, so only „bitte sehr (beim Geben“ counted. Notes in brackets are now removed before the meaning is split (flashcards and vocabulary exercises, server and phone app). In addition, notes in brackets in a solution never have to be typed in any exercise („Bitte sehr (beim Geben)“ → „Bitte sehr“ is correct).
- Tests: unit (`meaningAnswers`, `matchAgainst` with brackets).

## 0.23.1 – 2026-12-10

- **Phone app without device voices:** the phone app reads aloud only from the Piper recordings; the voices of the phone (on the iPhone the built-in „Nora“) are no longer used. Read-aloud buttons appear only where there is a recording (no button without function); a listening text without recording says so. Settings → „Vorlesestimme“ in the phone app: no voice selection any more – only the note on the recordings, „Alle Aufnahmen speichern“ and „Automatisch vorlesen“. The PC version and the HTML version keep Piper or the device voice as before.
- Not changed: the short spoken cue „Jetzt du.“ before the microphone on the iPhone (only in microphone mode; keyboard dictation is the default) still uses the system voice.
- Tested in the phone-app build at phone size with a simulated device voice: the device voice was never called, recordings played, lesson page with 19 read-aloud buttons and none without function, settings without voice selection, no script errors.

## 0.23.0 – 2026-12-10

- **Recordings with female and male voices in the phone app:** Safari on the iPhone only gives web apps the built-in „Nora“. Now 1541 Norwegian texts – dialogues and listening texts (each person with their own Piper voice, women female, men male), exercise listening texts, reading texts, words, example sentences, phrases, writing models and the julekalender – are voiced once with Piper on the PC and shipped as MP3 (19 MB, about 86 min.). The app plays the recording wherever there is one, otherwise the device voice reads as before; a dialogue is played from recordings only if every line is recorded. Speeds via the playback rate. Without a Norwegian device voice (e.g. some Android phones) the recordings work too.
- **Offline:** every recording is stored when first played (own cache that survives app updates, with byte ranges for Safari); Settings → „Vorlesestimme“ → „Alle Aufnahmen speichern (ca. 19 MB)“ stores all at once. „Automatisch“ uses the recordings; a device voice chosen explicitly there switches them off. On the PC with Piper the live voices stay as before.
- `npm run vertonen` (scripts/vertonen.ts): renders only new/changed texts, removes files no longer needed, writes `public/app-audio/index.json`. Uses the voices from tools/piper and lamejs (new dev dependency, MP3 encoder, only on the PC). Voices nvcc and Talesyntese: datasets CC0 (Språkbanken, model cards on Hugging Face).
- Shared logic: `domain/prerender.ts` (keys, voice distribution like on the PC), `dialogueSpeech`/`readingSpeech` in `domain/dialogue.ts` (the app and the script read exactly the same lines).
- Tests: unit `tests/unit/prerender.test.ts`; checked in the phone-app build with service worker at phone size: lesson dialogue plays the recordings one after another, „Alle Aufnahmen speichern“ → 1541 of 1541, then offline a listening dialogue still plays from the stored recordings, no script errors. Not tested: real iPhone/Safari (range responses from the service worker are built in but only checked in Chromium); the sound of the recordings was not listened to by me.

## 0.22.1 – 2026-12-10

- **Voice selection for female/male roles removed again** (and the list of found voices): on the iPhone, Safari passes only the built-in „Nora“ to web apps – downloaded voices such as „Nora (Erweitert)“ or „Henrik“ never appear, so the choice had no effect there. What stays: one voice per person in dialogues (best quality) and different pitches when there is only one voice.
- **Language page also when returning to the app:** the phone keeps the app in the background and does not reload it when it is opened again – so the language page (welcome flow not completed) did not come again. Now returning after at least 10 seconds in the background counts as a new start too.
- Tests: e2e (HTML version) extended – skip welcome → 11 s in the background → language page again; unit/i18n adjusted to the removal.

## 0.22.0 – 2026-12-10

- **Voices found on the device in the settings:** Settings → „Vorlesestimme“ → „Stimmen in Dialogen“ lists all Norwegian voices the app gets from the device (with „weiblich/männlich“ if known); „Neu suchen“ reads them again (e.g. after downloading a voice).
- **Voice for female roles and for male roles:** two selections (automatic, a device voice or – on the PC – a Piper voice), each with „probehören“. Stored per device. A voice chosen for a role is used first for speakers of that role.
- **Dialogues always with two different voices:** „Nora“ and „Nora (Erweitert)“ count as the same person – only the best of them is used, so two roles do not get two qualities of the same voice. If there is only one voice, the second person sounds clearly higher or lower; a woman after a man on a female voice keeps the natural pitch, and even two men on a female voice sound different.
- Tests: unit (`voiceFamily`, role precedence, pitches with only one voice); checked in the phone-app build with simulated iPhone voices: settings list the found voices, Henrik chosen for male roles; the lesson dialogue Knut/Silje alternates Henrik/„Nora (Erweitert)“ – with only Nora: Knut lower (0.7), Silje normal (1.0). Not tested on a real iPhone.

## 0.21.0 – 2026-12-10

- **Language page until the welcome flow is completed:** as long as „Velkommen“ has not been completed (skipping does not count), the language page appears again on every start of the app, followed by the welcome flow. Completing it ends this. Server: migration 12 (`profiles.welcome_done_at`); accounts onboarded before count as completed, so nobody gets the page unexpectedly. Same in the HTML version/phone app (`welcomeDoneAt`).
- **Better device voice automatically (iPhone „Nora (Erweitert)“):** „Automatisch“ used to take the first Norwegian voice of the list – usually the plain „Nora“, even after downloading „Nora (Erweitert)“. Now the best voice is chosen (premium before enhanced before standard), also for dialogues. When the app comes back to the foreground (e.g. after downloading a voice in the iPhone settings), the voice list is read again. A voice chosen explicitly under Settings → „Vorlesestimme“ stays chosen.
- **Placement test – „Kann ich gerade nicht anhören“:** instead of only leaving out the listening exercise (it then did not count), a suitable exercise of the same level without listening takes its place (a reading exercise if the level has none yet, otherwise grammar/vocabulary from another lesson). Only if none is left, it does not count as before.
- Tests: migration 12 and `welcomeDone` (integration), replacement in the placement test incl. the fallback (unit), voice ranking (unit), new e2e: HTML version – skip welcome → reload → language page and welcome flow again → completed → reload without language page. E2E tests now complete the welcome flow instead of skipping it.
- Not tested: real iPhone – whether Safari passes downloaded enhanced voices to web apps at all is up to Apple; the voice list under Settings → „Vorlesestimme“ shows which voices the app gets.

## 0.20.2 – 2026-12-10

- **„Übersicht anpassen“ as a window over the page:** on the iPhone the automatic scrolling of 0.20.1 did not bring the panel into view. Now it opens as a dialog over the page – on the phone as a sheet from the bottom, on wide screens centred – so it is visible wherever the page is scrolled. „Fertig“ (always visible at the bottom of the window), Escape or a tap next to the window close it; then the overview shows from the top. The page behind does not scroll while it is open; the focus stays on the button you tapped.
- Tested in the phone-app build (390 px, touch, English): scrolled to the end, „Arrange overview“ from the hint → window fully visible (55–832 px), arrows work, focus stays on the arrow, „Done“ visible and closes, page at the top, Escape closes, no script errors.

## 0.20.1 – 2026-12-10

- **„Übersicht anpassen“ scrolls into view:** opened from the hint at the bottom of the page (or the header button), the page now scrolls to the arrange panel and focuses its heading; „Fertig“ goes back to the top of the overview. Smooth scrolling, without animation when motion is reduced.
- Tested in the HTML version at phone size (390 px, with and without reduced motion): scrolled to the end, opened via the hint → the panel starts right below the header, the heading has the focus; „Fertig“ → back at the top.

## 0.20.0 – 2026-12-10

Tidier overview – less at once, less scrolling.

- **„Übersicht anpassen“** (button at the top of the overview): a compact list of all sections with arrows up/down and an eye to hide/show – easy to use on the phone too. „Standard wiederherstellen“ goes back to the default. Stored per device and account; „Heute lernen“ can be moved but not hidden. Hidden sections are mentioned below the overview („1 Bereich ist ausgeblendet · Übersicht anpassen“).
- **New default order:** first what you act on – Heute lernen, Nächste Lektion, Wiederholungen, Tagesziel – then Julekalender, Radio, Lernempfehlung, Fortschritt. The skill bars („Teilkompetenzen“) are hidden by default; they are also on the progress page and can be shown again.
- **Layout:** on wide screens the sections fill two balanced columns (each section goes into the currently shorter column, the order is kept); on phones and tablets one column in exactly the chosen order. Recommendation and progress no longer take a full row each. Phone (390 px): page about 470 px shorter without the radio.
- Tests: `tests/unit/dashboard-layout.test.ts` (default, repair of stored layouts, moving, hiding, columns). In the HTML version on desktop and phone: open the panel, hide the radio, move the daily goal up, order after „Fertig“ and after reload, restore the default, no script errors.

## 0.19.2 – 2026-12-10

- **Fix: phone-app update did not load.** The notice „Neue Version geladen“ appeared, but after the restart the old version kept running. Cause: GitHub Pages lets the browser keep files for 10 minutes (`Cache-Control: max-age=600`); the new service worker took `app.js` from this browser cache and stored the old file under the new version. Now the service worker loads all app files past the browser cache (`cache: 'reload'` plus a version query) when installing.
- Test: new `tests/e2e/phone-update.test.ts` – serves the phone app like GitHub Pages (max-age=600), publishes a second version, waits for the notice, restarts and checks that the new version runs. With the old service worker the same procedure kept the old version (reproduced before the fix).

## 0.19.1 – 2026-12-10

- **Close the julekalender:** an „X“ in the calendar folds it to a slim bar („Anzeigen“ opens it again; „Türchen {n} wartet auf dich“ while today's door is still closed). The choice is remembered on the device. An opened door can be closed with its own „X“.
- **More winter in the radio scene:** in the Christmas season the figure wears a red „nisselue“ (Santa hat), from 14 January a knitted bobble hat; plus a striped scarf. Cross-country skis with poles lean against the wall, a snowman stands outside the window, and in winter the cup always steams (hot cocoa).
- **Denser snowfall** on the overview (34 instead of 22 flakes).
- Tests: in the HTML version with a fixed clock (10 December midday/evening, 20 January): nisselue/bobble hat, scarf, skis, snowman, snowfall (not in the evening); door closed, calendar folded, still folded after reload, opened again.

## 0.19.0 – 2026-12-10

Winter design – automatically from 1 December to the end of February by the device date (also offline in the phone app), can be switched off under Settings → „Winterliche Gestaltung“ (per device). With „reduce motion“ nothing moves.

- **Gentle snowfall** on the overview: a few soft flakes behind the cards. Not in exercises and not in the evening (evening scene).
- **Radio scene in winter:** by day snow falls outside the window and the hills are snowy; snow on the window sill and frost patterns in the window corners. In Advent a **Norwegian paper star** („julestjerne“) hangs in the window (until 13 January), and on the table there is an **Advent candlestick** – one more candle burns per Advent Sunday (the Advent Sundays are calculated for every year).
- **Norwegian Advent calendar** („Norsk julekalender“) on the overview from 1 to 24 December (all doors until 6 January): every day a word or phrase about Christmas and winter in Norway with read-aloud, example sentence, translation and a culture fact (nisse, pepperkaker, mørketid, lussekatter, „Grevinnen og hovmesteren“ …); „In meinen Wortschatz“ saves the word in the dictionary. Opened doors are remembered on the device.
- **Seasonal greetings:** „God jul“ until 26 December, „Godt nyttår“ until 6 January, then „God vinter“ until the end of February.
- English: all new texts translated (gemma4:12b, 6 by hand); the calendar is included in the review document for native speakers.
- Tests: `tests/unit/season.test.ts` (winter period, 4th Advent Sunday in several years, candles per Advent Sunday incl. 1st Advent in November, star until 13 January, calendar until 6 January, greetings, switch). In the HTML version with the clock set to 10 December 2026: greeting, snowfall by day/not in the evening, star, 2 candles, calendar (door 10 open, 11 locked, word saved in the vocabulary).

## 0.18.2 – 2026-12-10

- **Update notice in the phone app:** when a new version has been loaded in the background, the app shows „Neue Version geladen. Dein Lernfortschritt bleibt erhalten.“ with the button **„Neu starten“**. The app also checks for new versions when it comes back to the foreground and every hour while it stays open. Learning progress stays (it is stored separately from the app files).
- **App version in the settings** (bottom line: „App-Version 0.18.2 · Lerninhalte Version 13“).
- README: how updates work and when progress could be lost (deleting the app, clearing website data, different address).
- Tests: `tests/unit/app-update.test.ts` (notice only for real updates, not on the first installation; check when coming back to the foreground). In the browser: app installed from a simulated sub-address, a new version published there, notice shown, „Neu starten“ → new version active, lesson at the same step with the given answer.

## 0.18.1 – 2026-12-10

- **README:** the phone app can be opened directly via the link **https://open-education-now.github.io/norsk-for-deg/** – right at the top of the README and as the first option in the section „Phone app“, with short steps for iPhone and Android. Installing from your own PC is described below as the second option.

## 0.18.0 – 2026-12-10

More to learn without AI – for the HTML version and the phone app, but also useful with AI.

- **Grammar bank:** 264 new exercises – 12 more per grammar topic (before 2–5, now 15–17 per topic): gaps, multiple choice, translations, word order, finding mistakes, conjugation and noun forms. A second or third round no longer repeats the same sentences. With AI they are a reserve if the generation fails. Appended after the existing exercises – your progress stays valid.
- **Form training from the vocabulary:** new button **„Formen üben“** on the vocabulary page. From the stored forms about 560 exercises are generated automatically (365 nouns, 135 verbs, 59 adjectives): *en bil – bilen – biler – bilene*, *å kjøpe – kjøper – kjøpte – har kjøpt*, *stor – stort – store*. Only words of lessons you have completed or are doing; feminine words count with both variants, the infinitive also without „å“, the perfect also without „har“. Graded reliably against the stored forms – no AI needed.
- **Writing without AI:** every writing task (11 general + 10 from „Norwegen“) has a **model text** (read aloud, with translation), a **checklist** to check your own text and **useful phrases**. Without AI: write, then „Mit Mustertext vergleichen“. With AI the model text is shown in addition (folded).
- **Speaking without AI:** **guided dialogues** for café, supermarket, flat viewing, doctor, workplace and job interview (4–5 turns each). The other person speaks (read aloud on request), you answer by microphone, keyboard dictation on the iPhone or typing, then you see two suggested answers with translation. With AI the free conversation with the tutor stays available („Mit KI-Tutor“).
- English: all new texts translated (local model gemma4:12b, 20 texts by hand); new solution sentences with translation. Review document for native speakers extended (grammar bank, model texts, dialogues).
- CONTENT_VERSION 13.
- Tests: `tests/integration/offline-learning.test.ts` (grammar bank size, form training on server and in the HTML version incl. message before the first lesson with words, model texts for all writing tasks, dialogues for all guided scenarios); all new exercises pass the existing checks (model solution counts as correct, no duplicates, exactly one correct option). Checked in the browser without AI: writing page, guided dialogue (German and English), form-training button.

## 0.17.3 – 2026-12-10

- **Red cheek spot removed:** the figure in the radio scene and in the start animation no longer has the red spot on the cheek.
- **Phone app without your PC (prepared):** new GitHub workflow `.github/workflows/phone-app-pages.yml` builds the phone app on every push to GitHub and publishes it as a static website on GitHub Pages (free for public repositories). The phone opens the address once, adds the app to the home screen and then uses it offline – no PC, no certificate, no Wi-Fi sharing needed. Learning progress stays on the phone. README: new section „Without your PC – from the web“.
- Checked beforehand: the built phone app works from a sub-address like `/norsk-for-deg/` with a plain file server (no Norsk server): language choice, welcome, lesson, offline storage for exactly this sub-address; with the file server switched off the app reloads completely incl. the lesson already started.

## 0.17.2 – 2026-12-10

- **Radio scene in the evening:** from 19:00 to 7:00 (device time – the same trigger that already shows the start animation on a dark background) the radio shows an evening scene: night sky with stars, crescent moon and **northern lights** over the mountains, moon reflection in the fjord, a dusky kitchen with a **pendant lamp** and its warm pool of light, and a **candle** on the table. While the radio plays, the northern lights sway gently, the notes rise (light against the night sky) and the cup steams; the candle flickers softly. With „reduce motion“ everything stands still.
- The scene switches by itself at 19:00 and 7:00, even while the app stays open (checked every minute). The light/dark design of the app stays independent of it.
- The time trigger now lives in `src/client/lib/daytime.ts` (`isNightTime`, `useNightTime`) and is shared by the splash animation and the radio.
- Tests: `tests/unit/daytime.test.ts` (times 18:59/19:00/6:59/7:00, same trigger for splash and radio); browser test with the clock set to 21:30 and 12:00 and the switch at 19:00 while the page is open.

## 0.17.1 – 2026-12-10

- **Radio scene redrawn:** the figure now has legs – thighs on the seat, knees under the table edge, lower legs and shoes on the floor (the far leg slightly darker for depth). The chair is shown cleanly from the side (backrest slightly tilted directly behind the back, seat, back and front leg with a stretcher). Before, the table top ran through the seat and the figure, which hid the legs and made the chair look wrong. In dark mode the scene now has a light, muted background („lit kitchen in the evening“) – the dark outlines of chair, table and floor were almost invisible before.
- **„Norway“ page on the phone:** the page stuck out about 25 pixels to the side (could be wiped sideways). Cause: a grid layout without a fixed column width grew with the longest non-wrapping lesson line. Fixed there and, as a precaution, in 18 more grid layouts (`grid-cols-1`).
- **English leftovers:** the skill names on the progress page („Begrüßung & Höflichkeit“) and the note on the origin of the learning content in the settings now appear in English too.
- **Faster loading over Wi-Fi:** the server now sends the interface files compressed (Brotli/gzip, computed once per version) and with an ETag. app.js: 1.12 MB → 295 KB; an unchanged reload transfers nothing (304) instead of the whole file again. Built into Node, no new software.
- Reviewed without changes: no leftover TODO notes, no `any` types, no debug output, current dependencies; no console errors, all buttons and fields labelled on all pages. Not changed on purpose: splitting app.js (compression already brings most of it, the HTML version has to stay one file) and splitting large files such as `local/backend.ts` (risk without benefit for users).
- Tests: `tests/integration/static.test.ts` (Brotli/gzip, uncompressed for images/small files, HEAD, ETag/304 incl. change, Accept-Encoding with q=0). Radio scene, page widths and English texts checked in the browser.

## 0.17.0 – 2026-12-10

- **Language choice on the first start:** after the start animation the app asks for the language – **Deutsch** or **English**, each with its flag and labelled in its own language. Then the sign-in page appears in the chosen language. When a new account is created, the choice becomes its default language. In the HTML version and the phone app the page comes before the welcome questions. Devices that already know an account language do not see the page; the language can still be changed at any time with the flag at the top right or in the settings.
- **App tour for new accounts:** after the welcome questions the overview shows a short tour (8–9 steps, about one minute): learn today, learning path, vocabulary, practise, AI tutor (only with AI), progress, language/design/settings. The respective area is highlighted – on the PC in the sidebar, on phones in the bottom bar („More“ for areas in the menu). Back/next, „Skip“, ✕ or Esc end it; it appears only once per account. **Settings → Profile & goal → „Watch the app tour again“** starts it again.
- Existing accounts do not get the tour (database migration 11 marks accounts that already completed the welcome flow as „tour seen“; the HTML version treats older data the same way).
- Tests: registration with language, tour state (`POST /api/tour`), migration 11, HTML version (tour state, older data); browser tests for the language page, the whole tour on the PC (highlight next to the menu item) and the English first start on a phone (highlight on „More“, Esc ends the tour, account language English). All existing browser tests choose the language and skip the tour.

## 0.16.6 – 2026-12-10

- **iPhone/iPad: keyboard dictation instead of the app's microphone.** The workaround from 0.16.5 was not reliable enough on the iPhone (recognition stopped again after two tasks) – the Safari bug ([WebKit 321436](https://bugs.webkit.org/show_bug.cgi?id=321436)) cannot be worked around completely from a web app. Now iPhone/iPad use Apple's **keyboard dictation** by default, which is not affected by the bug:
  - **Speaking exercises** („repeat aloud“) show a text field: tap it, choose the Norwegian keyboard with the globe key, tap the keyboard's microphone, speak, then confirm. Grading as before.
  - **Microphone test** on the „Speaking“ page works the same way – also without https and without the consent for the app's microphone (the dictation belongs to the iPhone).
  - **AI tutor:** the „Speak“ button jumps into the input field and explains the dictation; in voice mode you send with „Send“.
  - Instructions in the app: turning on dictation, adding the Norwegian keyboard, why not the app's microphone.
  - „Try the app's microphone anyway“ switches back to the app's own recognition (choice is remembered on the device), „Use the keyboard dictation instead“ switches back.
- PC and Android unchanged (app microphone).
- Tests: `tests/unit/stt.test.ts` (dictation default on the iPhone, remembering the choice, PC/Android unchanged). In the app on the test server as a simulated iPhone: dictation field in the exercise and the microphone test, two tasks answered correctly, switching to the app microphone and back. Not tested on a real iPhone; the tutor microphone was only checked by the type check (the test server has no AI).

## 0.16.5 – 2026-12-10

- **Microphone on the iPhone for every task, not only the first:** in a test on the iPhone the recording started for the second task (microphone indicator on), but nothing was recognised. Cause: an open bug in Safari since iOS 26.6/27 ([WebKit 321436](https://bugs.webkit.org/show_bug.cgi?id=321436)) – after the first recognition every further one stays „deaf“ until the app is closed, and once a recognition is cut off, all later ones stay deaf. Several reports found a way around it, which Norsk now uses on iPhone/iPad:
  - before every further recording the device briefly says **„Jetzt du.“** („Your turn.“); the recording starts right after it,
  - a recording is **never cut off** – no automatic stop after silence (introduced in 0.16.3, which made it worse on the iPhone); it ends by itself when you stop speaking,
  - tapping the button again takes what was heard so far and frees the button, but lets the recording end by itself; a new recording waits until the previous one has really ended.
- PC and Android unchanged (stop after 2 s of silence, own end if the browser reports none). The shared recognition object from 0.16.3 was removed again (it did not help according to the bug reports).
- Tests: `tests/unit/stt.test.ts` now also simulates the iPhone (cue before every further recording, never stop/abort, waiting for the previous recording). In the app on the test server the WebKit bug was simulated: five tasks in a row were recognised. Not tested on a real iPhone.

## 0.16.4 – 2026-12-10

- **Network change without a restart:** if the PC changes the network while Norsk is running (e.g. from the home Wi-Fi to the iPhone hotspot or back), the https certificate no longer matched the new address – the phone then refused the connection, and the phone app could no longer load and store updates until Norsk was restarted. Now the server checks the addresses every 30 seconds, renews the certificate if needed and swaps it on the fly. The window shows „Netzwerk gewechselt – Zertifikat erneuert“ with the new phone app address.
- Earlier addresses stay in the certificate (at most 8), so switching back and forth needs no new certificate. Nothing has to be reinstalled on the phone (the certificate authority stays the same).
- Tests: a real https server whose address „changes“ while running presents the new address afterwards and keeps the old one. Not tested with a real network change on the PC or with the iPhone.

## 0.16.3 – 2026-12-10

- **Microphone on the phone works more than once:** on the iPhone the microphone often only worked once per exercise. Safari often does not end the recognition by itself, sometimes never reports the end and never marks the result as final – the button then stayed on „listening“ and further taps did nothing. Now:
  - the app uses one recognition object per page (Safari often only recognises with the first one),
  - stops by itself after 2 seconds of silence (at the latest after 15 seconds),
  - finishes the recognition itself if Safari does not report the end,
  - takes the last recognised text even if it was never marked as final,
  - releases the audio playback before the microphone starts (a paused sentence playback blocked the next recognition on the iPhone),
  - shows a message instead of silence if the recognition was interrupted.
- When leaving a page a running recognition is discarded (no answer is sent afterwards).
- Tests: `tests/unit/stt.test.ts` with a test double imitating Safari's behaviour. Not tested on a real iPhone.

## 0.16.2 – 2026-12-10

- **Published as open project:** all documentation (README, architecture, decisions, backlog, level standards, changelog), code comments, test names and the example configuration are now in English so that everyone can understand the project. Interface texts (German source keys), learning content and AI prompts stay German by design.
- **License:** PolyForm Noncommercial 1.0.0 (`LICENSE.md`) – free to use, change and share for noncommercial purposes.
- **Privacy:** machine-specific notes moved to the untracked `CLAUDE.local.md`; personal names and addresses removed from documents and tests.

## 0.16.1 – 2026-12-09

- **English without German leftovers in the solutions:** solutions with several lines, labels („Präsens: …“) and word pairs („ost – …“) are now translated piece by piece; 57 texts the machine translation could not handle were translated by hand (`i18n/en-korrekturen.ts`), fixing some wrong translations along the way (e.g. „elleve = student“ → „eleven“).
- **Translating into English instead of German:** in English the 22 „Übersetze ins Deutsche“ exercises say „Translate into English“ and expect an English answer (hand-written solutions in `content/english-answers.ts`); solution and solution sentence then show English. In German everything stays as before. Flashcards say „Norwegian → English“ in English, and a typed English meaning counts as correct. AI-generated exercises of this type have their solutions in the interface language. More machine translation errors fixed: „Guten Morgen“ and „Girokonto“ were still in the English text, two reading texts ended with garbage characters.
- **„Previous exercise“:** within an exercise you can browse back to exercises already done (view only, with answer and solution) and continue with „back to the current exercise“.
- **„Repeat“ only after the lesson is completed:** anyone who started but did not finish a lesson sees „continue (n open)“ instead of „repeat“. „Repeat“ only appears for a completed lesson with wrongly answered or open exercises.
- **The tutor recognises the matching lesson:** it now knows the lesson list with status. If the topic belongs to a locked lesson, it points to the learning path (button „go to learning path“). Before the placement test or first lesson the button leads to the matching free lesson. Otherwise „matching exercise“ creates **10 new AI exercises on exactly this topic** and starts them. The server checks the unlock state.
- **Grammar: 10 new exercises every time:** „practise“ lets the AI create 10 new exercises on the topic at every start (main model, checks as before). The button „generate 4 exercises“ was removed. Without AI (HTML version, phone app) the existing exercises are used.
- **No more multiple-choice tasks with two correct answers:** all 214 multiple-choice and 77 cloze tasks with a word bank reviewed. 17 tasks where a second answer would also have been correct were made unambiguous, e.g. „Kaffe ___ te?“ („og“ also worked, now with the context „you offer a choice“), „Jeg vil ___ ha en kaffe“ („også“), „Hva ___ du?“ („er“/„har“), „Til nye innvandrere ___ jeg å si“ („liker“), the particles „nok“/„jo“ („vel“ also fitted), „Norsk“ at the start of a sentence, kj/sj pronunciation. The AI gets the rule „exactly one option correct, every other clearly wrong“ for its own exercises (CONTENT_VERSION 12).
- **Notice „time to review today“:** the first time the app is opened on a day with due words, the overview shows a notice with a „review vocabulary“ button – once per day.

## 0.16.0 – 2026-12-09

- **Phone app:** Norsk can be installed on the phone as an app – free, without an app store. On the phone open `https://<PC address>:3443/app/`, then „Add to Home Screen“ (iPhone) or „Install app“ (Android). Own app icon (mountain and sun), starts full screen, iPhone safe areas (notch, home bar) respected. After the first opening the app runs **without PC and without internet**: lessons, exercises, flashcards, listening, reading, grammar, radio (that needs internet). Without AI tutor and Piper (read-aloud with the phone voices); learning progress on the phone with backup via settings. Instructions under Settings → „Als App aufs Handy“ (with the matching addresses) and in the README.
- **Without AI no AI tutor in the menu:** in the phone app and the HTML version the menu entry „AI tutor“ is missing; the bottom bar shows „listening“ instead. Texts in the app speak of „phone app“ instead of „HTML version“.
- **Bug fixed:** the spacing to the iPhone home bar in the bottom bar was never generated (the build step could not read values with brackets) – now fixed rules, also at the top for the notch.

## 0.15.7 – 2026-12-09

- **Voices switch automatically – matching name and gender:** all ten nvcc voices are now included (five female, five male, plus „Talesyntese“). Every person in a dialogue gets their own voice matching the first name – and keeps it: Kari sounds the same in every dialogue, Silje different, Knut different again. Two people in the same dialogue never share a voice as long as there are enough matching voices. If a device voice is chosen (e.g. Nora), the device voices come first and Piper only fills in.

## 0.15.6 – 2026-12-09

- **Pause in listening no longer skips ahead:** the stop/pause button in listening exercises only ended the current line, then the dialogue continued with the next one. Now every stop ends the whole dialogue.
- **The speaker button stops on the second click** (before, reading started again from the beginning); while reading it shows a stop icon.
- **Back button** on every page except the overview: goes back one page, without history (e.g. link opened directly) to the parent page. Replaces the single links „← learning path“ and „← grammar“.
- **The tutor no longer mixes languages in one sentence:** a quoted sentence like „Ja, ich kann hjelpe deg.“ is detected and the answer repaired once; the instructions to the AI explicitly forbid it.

## 0.15.5 – 2026-12-09

- **Piper with female and male voices:** besides „Talesyntese“ (male) `scripts/setup-stimmen.ps1` now downloads „nvcc“ (rhasspy/piper-voices, CC0, Språkbanken) instead of the second male voice „Vox“. nvcc contains 10 speakers in one file; measured by pitch, 5 are female (≈ 180–232 Hz) and 5 male (≈ 103–126 Hz). The app offers **female (Nvcc)** (default), **male (Talesyntese)**, female 2 and male 2 – in dialogues female roles (Kari, Silje …) automatically get the female voice, male roles (Knut, Ola …) the male voice. Installed and checked on the PC.
- **Selectable read-aloud voice:** under Settings → read-aloud voice the Piper voices can be chosen (applies to this device).

## 0.15.4 – 2026-12-09

- **Radio as a playful scene:** the figure from the intro sits at the kitchen table and looks out of the window at snow-covered mountains and a fjord. On the table are a cup and the radio, the Viking helmet lies on the window sill. While the station plays, the head bobs slightly, the figure smiles, the cup steams and notes rise from the radio (no animation with „reduce motion“). A click on the picture starts or stops the station.
- **Whole sentence in the solutions:** after every answer (also a correct one) the complete Norwegian sentence of the solution is shown – gaps filled, word order arranged, mistakes corrected, for listening comprehension the whole dialogue line by line – with the translation below and a read-aloud button. **Every word is clickable** and shows meaning and forms as in reading. 211 translations of the solution sentences were created by machine (local model, marked), also in English.
- **The tutor only sets exercises after the placement test or the first lesson:** before that it answers and explains, but when asked for exercises it refers to the first lesson or the placement test; exercise suggestions are not shown until then. This does not apply in the study session.
- **The tutor really uses „du“:** if the AI writes about you in the third person („Die Lernende hat …“, „the learner“), the answer is repaired automatically; the instructions to the AI are more explicit.
- **Listening exercises with distributed voices:** the dialogues in the listening comprehension exercises used to be read as continuous text with one voice. Now they are stored with names and played line by line with female or male voices (content version 10).
- **Duplicate exercises checked and fixed:** three grammar exercises were identical to lesson exercises and could appear twice in a mixed session. They now have their own sentences (content version 11). In addition the planner never puts two exercises with the same content (same solution sentence or same question) into the same session – also for future content and AI exercises. Report: `npm run content:duplicates`.
- Tests: solution sentence and translation (cloze, listening dialogue, translation, personalised), no duplicate exercises in content and sessions, tutor without exercises before placement/lesson (test AI), third person, UI tests adjusted.

## 0.15.3 – 2026-12-09

- **Bug fixed: sentences with your name stayed German in English** (e.g. „Hallo! Ich heiße Laura.“). The server inserts the name in a normalised form („laura“ → „Laura“), but the app looked up the translation with the spelling from the profile. Now it uses the same form as the server and also detects the name directly in the sentence.
- **Translation review list:** `npm run uebersetzung:pruefen` creates `docs/uebersetzung-pruefung.csv` (Excel): all 2,759 German learning texts with location, German, English, status and a column „Korrektur (Englisch)“.
- **Taking over own corrections:** fill in the column „Korrektur (Englisch)“, save, then run `npm run uebersetzung:uebernehmen` and restart. Corrections are stored in `src/client/i18n/en-korrekturen.ts`, take precedence over the machine translation and are never overwritten. Works with „CSV UTF-8“ and normal Excel CSV.

## 0.15.2 – 2026-12-07

- **English without German leftovers:** the English version is now meant for people without German. German example sentences and comparison words in „…“ are translated too („Wie hast du es?“ → „How do you have it?“, „Tschüss“ → „bye“), comparisons with German sounds or words are rephrased for English speakers. Norwegian stays unchanged – the app recognises it by the vocabulary of the content. Purely Norwegian texts (e.g. „spise → spiste“) are no longer touched. Now 2,729 of 2,759 German texts are English; 30 stay German for now.
- **Female and male voices in dialogues:** speakers get a voice matching their first name (Kari, Silje → female voice; Knut, Ola → male voice) as far as the device has both. Recognised are e.g. Nora/Henrik (iPhone), Pernille/Iselin/Finn (Edge), Jon (Windows); device voices and Piper can be mixed. If a matching voice is missing, the available one speaks with a clearly changed pitch – and „listening“ as well as the settings explain how to add the missing voice for free.
- **Reading texts read aloud as dialogue:** reading texts with speakers have a „read dialogue aloud“ button with distributed voices.
- Tests: detection of Norwegian/German in „…“, no German leftovers in the English version, voice distribution by gender, dialogue plays line by line.

## 0.15.1 – 2026-12-07

- **`setup-ki.bat` keeps your model:** the script used to write `AI_MODEL=gemma3:12b` into `.env` on every run and thereby undid the switch to Gemma 4. Now a self-chosen main model stays if it is installed in Ollama.

## 0.15.0 – 2026-12-07

Implementation of user feedback.

- **Lesson page instead of an instant start:** „start lesson“ opens the lesson page; the button **„exercises“** starts the exercises without showing the introduction again. For started lessons: **„repeat (n)“** only takes open and wrongly answered exercises, **„start from the beginning“** the whole lesson. Within a session no exercise appears twice any more.
- **„Practise mistakes“** no longer plans a new lesson.
- **Grammar hint after the lesson:** if a grammar topic belongs to the lesson, the completion suggests practising it before the next lesson.
- **AI recommendation** no longer claims a lesson is finished when it is not (checked sentence by sentence, otherwise repaired once).
- **The tutor writes live:** answers appear word by word (AI tutor and tutor in the study session). If a model server provides no stream, the answer arrives in one piece as before.
- **Clearer exercises:** every exercise shows „how it works“ with short instructions for the exercise type. Questions about the reading text show the reading text directly above the question.
- **Clearer layout:** learning path, grammar, reading and listening are **collapsible** by level – only your current level is open; the device remembers what you open or close. With progress per level. **Filters and sorting** in learning path, grammar, speaking and vocabulary.
- **Start page:** a motivating sentence from your real data and **„how your plan is made“** – explains with your numbers where „learn today“ takes its exercises from.
- **Norwegian radio** under „learn today“: NRK P2, Alltid Nyheter, P1, P3 and Klassisk live (official NRK stream, only on click, the app stores nothing).
- **ei/en graded correctly:** feminine words may also be masculine in Bokmål (*ei bok = en bok, boka = boken, boka mi = boken min*). This now applies to all typed answers and cloze texts; the tutor no longer „corrects“ it.
- **Two voices in a dialogue** even if the device has only one Norwegian voice: people sound clearly higher or lower.
- **Read aloud automatically** (Settings → read-aloud voice, only this device, off by default).
- **Grammar ↔ lessons linked:** grammar pages show „in these lessons“ and „related topics“; new button **„go deeper with the tutor“**.
- **English everywhere:** with the English interface learning content now also appears in English – lesson texts, grammar explanations, exercise instructions and explanations, vocabulary meanings, translations of reading and listening texts (2,633 texts). **Machine-translated** with the local model, not checked by a native speaker. Regenerate: `npx tsx scripts/uebersetzen.ts`.
- **AI model:** comparison Gemma 3 12B ↔ Gemma 4 12B with real tasks (`scripts/modellvergleich.ts`, report `docs/modellvergleich.md`): both 18/18 successful, Gemma 4 corrects more accurately and explained grammar correctly where Gemma 3 was wrong twice. With Ollama the „thinking“ of thinking models is switched off – otherwise Gemma 4 cut its answers short.
- Tests: new among others for ei/en equivalence, tutor correction filter, English learning content, streaming (adapter and app), repeat/start over, „practise mistakes“, reading text for reading questions, false „finished“ claims of the AI.

## 0.14.4 – 2026-12-04

- **https on its own port 3443:** port 3000 is plain http again as before 0.14.0; https for the microphone runs on its own port (`HTTPS_PORT`, default 3443). `netzwerk.bat` opens both ports in the firewall (local network only) and shows the addresses. The trigger was that the iPhone could no longer reach Norsk – **the actual cause was the PC's Wi-Fi connection** (after reconnecting it worked again). The separation of ports stays anyway: browsers that try an address encrypted first no longer end up at a not yet trusted certificate.
- **Tip for „the phone cannot reach Norsk“:** check on the PC whether Norsk answers under the Wi-Fi address; if it does and still nothing arrives from the phone, disconnect the PC from the Wi-Fi once and reconnect.

## 0.14.3 – 2026-12-04

- **Filters in the error journal:** status (open, resolved, dismissed, all), topic and error type, source (exercise, AI tutor, writing), period (7/30/90 days) and a search field for word, correction and explanation. Display „x of y entries“ and „reset filters“. „Targeted practice“ takes the most frequent open error types of the current selection. Also in the HTML version.

## 0.14.2 – 2026-12-04

- **Dialogues in reading texts with names:** the six conversation texts now show on every line who is speaking – name on the left in colour, text next to it; every person has their own colour. The translation is structured the same way. Short stage directions are in italics, longer narrative paragraphs in normal style. The names are left out when reading aloud. Applies on the lesson page, under „reading“, in the study session, in the placement test and for own texts in the format „Name: text“.
- **Menu:** the group headings (learn, practise, apply, evaluate) are now larger, bold and in the accent colour, with a fine divider and more spacing between the groups. For screen readers they are now real headings.

## 0.14.1 – 2026-12-04

- **Consent for speech recognition completed:** the notice now also names Apple – on the iPhone all browsers use Apple's speech recognition, so the recording usually goes to Apple (in Chrome to Google, in Edge to Microsoft). Plus a tip on how to switch off „Improve Siri & Dictation“ on the iPhone. Because the old text was incomplete, consent is **asked once again**. Norsk itself still stores no recordings, only the recognised text.

## 0.14.0 – 2026-12-04

- **Microphone on the iPhone:** in network mode (`netzwerk.bat`) Norsk now additionally offers an encrypted connection (https) – browsers only allow the microphone that way. For this Norsk creates its own certificate only for the home network at start (with the OpenSSL from Git for Windows, no new software). It is only valid for private network addresses. Once on the iPhone open `http://<PC address>:3000/zertifikat.crt`, install it and trust it (instructions in the README and in `netzwerk.bat`).
- **„Again“ repeats immediately:** a card you rate „Again“ comes back at the end of the same session (at most 5 per session). This practice round does not change the review schedule a second time.
- **Shorten with your own number of minutes:** „shorten“ now asks how many minutes should remain (instead of a fixed approx. 5).
- **CSV import in the dictionary:** word lists from Excel (Norwegian; German – with or without header, semicolon/comma/tab) or from the own CSV export. „en bil“ is recognised as a noun, „å lese“ as a verb. Existing words are only linked, not created twice; faulty rows are reported. Also in the HTML version.
- **Synonyms and antonyms** for 83 words (e.g. „stor – liten“, „å kjøpe – å selge“) in the dictionary and on the back of the flashcards.
- **Specialist vocabulary for your job** (with AI): in the dictionary under „specialist vocabulary“ the AI suggests 15 terms from your working day; you choose, only then is it saved – under the topic „Fachwortschatz: <job>“ with flashcards. Already known words are marked.
- **More Norwegian with increasing level:** new tutor language „automatic by level“ – up to A2 explanations in your language, at B1 bilingual, from B2 Norwegian. Anyone who chose a fixed language keeps it. The AI now estimates your level from the learning path.
- **Three new lessons:** *Barnehage og skole* (B1: kindergarten, school system, parent meetings), *Arbeidsliv og rettigheter* (B2: contract, working hours, overtime, holiday pay, union, dismissal), *Dialekter og målformer* (C1: dialect features, Bokmål/Nynorsk). Now 38 lessons, 839 words, 464 lesson exercises.
- Database: migration 9 (synonyms/antonyms) and 10 (automatic tutor language) – run automatically at start, the daily backup is created before.
- Tests: new for https/certificate, „Again“ round (server and HTML version), CSV import, synonyms, specialist vocabulary (test AI), automatic tutor language, UI test for CSV import and shorten.

## 0.13.0 – 2026-12-03

- **Competence check (DID-05):** three days after completing a lesson, four exercises from that lesson come back in the mixed session („learn today“) – automatically graded types. From 3 of 4 correct the lesson counts as **„consolidated“** (badge in the learning path), otherwise the check comes back two days later. Lessons already completed automatically get a date on update; lessons skipped via placement do not. Also in the HTML version.
- **Tutor in the study session (UX-05):** the button „ask the tutor“ opens a sidebar on the right (at the bottom on phones). The tutor knows the current exercise. **Before your answer it does not reveal the solution** – it gives hints and another example; if it names it anyway, the answer is repaired once. After answering or „show solution“ it may explain it. Only with AI set up.
- **Five new lessons** (one at the end of each level): *Været og klærne* (A1, weather & clothing), *I banken* (A2, account, bills, recognising fraud), *Helsevesenet* (B1, GP, out-of-hours service 116 117 / 113, co-payment, exemption card, patient rights), *Politikk og samfunn* (B2, elections, parties, democracy), *Debatt og argumentasjon* (C1, reasoning, objections, recognising straw men). Together 125 new words, 65 exercises, 5 reading texts. Now 35 lessons, 766 words.
- **Next lesson:** anyone who is already further along is not sent back to the new lessons of earlier levels – the lesson after the last completed one is suggested. Reading texts are readable for all unlocked lessons.
- **Review documents for native speakers:** `npm run content:review` creates `docs/inhalte-pruefung.md` (checklist, all Norwegian texts, words, exercises with solutions) and `docs/inhalte-pruefung.csv` (opens in Excel).
- **HTML version:** example sentences and exercises now also use the display name instead of „Maxim“ there.
- **AI learning recommendation more robust:** unknown or too many focus areas and „odd“ minute values from the model no longer make the answer invalid.
- **Tests:** the two Piper tests with a test double now also run on Windows. Playwright browser installed; four UI tests that had been outdated since the menu rework (0.12.0) adjusted. New: competence check, tutor in the session, rule for the next lesson.

## 0.12.4 – 2026-12-03

- **Piper removed again** (on request): program and voices (`tools/piper`, 159 MB) as well as the speech cache deleted. The code for Piper and `scripts/setup-stimmen.ps1` stay in case Piper is wanted again later.

## 0.12.3 – 2026-12-03

- **Read-aloud voice selectable – per device:** under Settings → read-aloud voice there is „automatic – Piper from the PC“ or any Norwegian voice of the device, e.g. the female voice „Nora“ on the iPhone. The choice applies only to the respective device. With „preview“ the voice can be listened to first. In dialogues the chosen voice speaks first, a second device voice takes the other person.
- If the chosen voice does not exist (any more) on the device, Piper reads again – never silence.
- Settings: the jump links no longer run under the moon button and flag.

## 0.12.2 – 2026-12-03

- **Piper voices set up:** Piper and the voices „Talesyntese“ and „nb_NO-vox“ run on the PC. The voice „Talesyntese“ aborted with this Piper version because its phoneme list contains diphthongs as single entries; `scripts/setup-stimmen.ps1` now cleans the list automatically (the original is kept as `.orig`).

## 0.12.1 – 2026-12-03

- **Splash animation – pixel bug fixed:** the flag had a square shadow behind the rounded corners; dark pixels flashed at the corners. The shadow now follows the round shape.
- **The Viking helmet lies on the „g“:** it drops gently onto the letter and stays there. The figure crouches, takes it from the „g“ and puts it on.
- **Background by time of day:** white during the day, dark from 7 pm to 7 am – by the device time, independent of the app colour scheme.

## 0.12.0 – 2026-12-03

- **Contrast:** corrections („wrong → right“), error messages and check marks are now easily readable in dark mode (before 2.3 : 1, now over 7 : 1). Input fields, select lists and time buttons have clearly visible borders in both modes. Smallest font now 12 pixels.
- **Menu re-sorted and grouped:** learn (overview, learning path) · practise (vocabulary, grammar, reading, listening, speaking, writing) · apply (AI tutor, Norway) · evaluate (progress, error journal). Settings at the bottom next to „sign out“.
- **Counters in the menu:** due cards for vocabulary, open mistakes for the error journal (which now has its own menu entry).
- **Phone:** bottom bar with overview, learning path, AI tutor, vocabulary and „more“ (opens the whole menu). Menu items at least 44 pixels high. In the study session the header is one line, the „check“ button stays visible at the bottom for long exercises.
- **Light/dark button** at the top right next to the flag.
- **Settings:** jump links at the top.

## 0.11.1 – 2026-12-03

- **The AI always uses your current display name:** every AI request gets the name fresh from your profile. If you change your name in the settings, the new one applies from the next message, even in the middle of a conversation.
- Without a display name the AI uses your user name.
- Example sentences and exercises („Jeg heter …“) now contain the complete display name (before only the first word).

## 0.11.0 – 2026-12-03

- **The AI always uses „du“** – also in German translations in role plays. If the model uses the formal form anyway, it is asked once to repair it.
- **„Review conversation“** addresses you directly: „You have …“ instead of „The learner has …“.
- **Norwegian names:** the AI uses classic Norwegian names for invented people (Kari, Ola, Ingrid, Lars …) and addresses you with your display name. In the learning content German names were replaced by Norwegian ones. Where you yourself are meant in exercises and examples („Jeg heter …“), your display name now appears – also in the accepted solutions.
- **Writing feedback only grades your text:** no more invented model solution appearing as a „correction“ of your sentence. If a text does not fit the task at all, there is a friendly hint and no error journal entries. The feedback also often failed on scores (e.g. „4/5“) – fixed.
- **AI grammar exercises are rejected less often:** common format mistakes are fixed automatically; whatever still does not fit, the AI repairs once. In a test with Gemma 3: 19 of 20 exercises published.
- **Dictionary:** every entry in „my dictionary“ can be removed with confirmation.
- **Error journal grouped by topic:** words & spelling, nouns & adjectives, verbs, sentence structure, pronouns & small words, numbers & time.
- **Clearer terms:** grammar topics and error types in plain language with the technical term in brackets.
- **Placement test/exercises:** cloze texts say exactly what to do; two misleading questions rephrased.
- **English:** remaining German labels translated. On the English interface mixed German-English AI explanations are also repaired.

## 0.10.3 – 2026-12-02

- **More headings in English:** grammar topics and categories, vocabulary topics, topic worlds under „Norway“, listening situations, speaking exercises and conversation exercises as well as the small heading above every exercise. The grammar search also finds topics by their English heading.
- Test extended: each of these headings needs an English version.

## 0.10.2 – 2026-12-02

- **Lesson headings in English:** with the English interface topic, subtitle and learning goals of every lesson as well as title and description of the levels appear in English. The topics of the listening texts are translated too.
- New test: every lesson and every level needs an English heading.

## 0.10.1 – 2026-12-02

- **The AI tutor speaks the interface language:** if the app is set to English, the tutor explains in English – answers, corrections, exercise suggestions. In bilingual mode „In English:“ follows the Norwegian instead of „Auf Deutsch:“. Role plays and speaking exercises also translate and help in English.
- Also applies to the other AI functions: conversation review, writing feedback, AI re-grading of translations, learning recommendation, text analysis and word explanation in reading.
- If the AI answers in the wrong language, it is asked once to repair it (now also for English).

## 0.10.0 – 2026-12-02

- **Language selection German/English:** a flag at the top right shows the current interface language. A click switches the language – on the sign-in page, on all pages and on the phone next to the menu button.
- All menus, buttons, headings, hints and messages are translated, also error messages and notes from the server. Dates and numbers appear in the matching format.
- **Default language in the settings:** applies at start and after every sign-in; the flag switches for the current session.
- New database column for the default language (migration 7, runs automatically at start). The HTML version stores it in the browser.
- New test checks that every fixed interface text has an English translation.

## 0.9.3 – 2026-12-02

- Start screen: the Norwegian flag is now shown at the top instead of the mountain logo (centred, swings in gently). The second flag below the lettering was removed. Sidebar, sign-in page and browser icon still show the mountain.

## 0.9.2 – 2026-12-02

- Splash animation: the Norwegian flag is now exactly centred below the logo (centre of the screen).

## 0.9.1 – 2026-12-02

- Splash animation: the figure now fades in briefly to the right of the helmet and only walks a few steps (instead of coming from the edge of the screen).
- The Viking helmet is drawn in the same three-quarter view as the figure (looking left).

## 0.9.0 – 2026-12-02

- **Splash animation with a comic scene:** after the lettering a Viking helmet fades in above the „g“ of „Deg“. At the same time a comic figure in a Norwegian sweater comes in from the right, slows down (small dust cloud), grabs the helmet, puts it on and beams; stars sparkle briefly above the helmet.
- The figure is moved by code: the steps follow the distance covered (no sliding feet), arms and legs swing in opposition, the knee bends when swinging forward, the steps get smaller when slowing down. The arm reaches exactly to the helmet with a shoulder-elbow calculation.
- **Norwegian flag** (correct proportions 22 : 16) instead of the line below the lettering.
- Larger lettering in the animation; the scene adapts to phone and PC. Total duration about 5–7 seconds, can still be skipped by click or key, once per session and off with reduced motion.

## 0.8.0 – 2026-12-02

- **New product name: „Norsk for Deg“** (formerly „Norsk – Min språkcoach“). Technical names (folder, package name, file `norsk-sprakcoach.html`, database) stay unchanged so that nothing breaks.
- **Subtle splash animation:** logo and lettering „Norsk for Deg“ fade in letter by letter. The app loads in the background meanwhile; a click or key press skips the animation. It appears only once per browser session and is skipped with „reduce animations“.
- Browser tests run with reduced motion (without splash animation).
- App files are no longer cached in the browser for 5 minutes: after an update the new interface appears immediately.

## 0.7.0 – 2026-12-02

- **More content per lesson, aligned with public standards** (CEFR Companion Volume 2020, Norwegian curriculum „Læreplan i norsk for voksne innvandrere“ 2021, Cambridge guided learning hours, Milton & Alexiou 2009). Target values and sources: `docs/NIVEAUSTANDARDS.md`, values in `src/content/standards.ts`.
- **Every lesson now has a reading text** (before 21 of 30), with a suitable length per level: A0 29–42, A1 65–81, A2 120–129, B1 203–213, B2 307–318, C1 416–427 words.
- **Vocabulary 383 → 641** words/phrases, all with forms and meaning.
- **Lesson exercises 287 → 360** (at least 12 per lesson), including more questions about the reading text. New exercises are appended at the end – the numbers of existing exercises and thus your progress stay valid.
- New test `tests/unit/content-levels.test.ts` checks the target values for every lesson; content version 5.

## 0.6.1 – 2026-12-02

- Placement test with **reading and listening**: each level includes a listening exercise, from A1 also a reading exercise – the reading text is shown directly above the question. So every exercise contains all information needed to answer.
- Listening exercises can be skipped with „I can't listen right now“; they then do not count.
- Tests check for all levels that reading and listening exercises bring their additional information.

## 0.6.0 – 2026-12-02

- **Welcome flow** on first start: name, goal, target level, job, interests, daily goal and prior knowledge in four short steps (can be skipped, everything can be changed later in the settings).
- **Placement test** (DID-05): level by level 5 automatically gradable exercises from different lessons, without solutions during the test, „I don't know“ instead of guessing. From 4 of 5 correct it continues. The result marks lessons up to the level reached as „skipped via placement“ (without flashcards) and can be undone in the settings.
- **Daily goal and streak** on the overview – all from real learning data.
- **Focus mode**: study session, placement test and welcome flow run without the sidebar.
- HTML version: all new functions there as well (same logic from `src/domain/streak.ts` and `src/domain/placement.ts`).
- Database migration 6 (`placement_tests`, daily goal, welcome status, „skipped“ marker).
- The daily backup now runs **before** the database migrations so that the state from before an update is kept.

## 0.5.2 – 2026-12-02

- `setup-stimmen.bat` removed (on request). Speech output uses the browser voices; Piper can still optionally be set up via `scripts/setup-stimmen.ps1`.

## 0.5.1 – 2026-12-02

- **Automatic backup:** at start the server creates a copy of the database once per day in `data/backups/auto-YYYY-MM-DD.db` and keeps the last 7 (`BACKUP_KEEP`, 0 = off). If the backup fails, Norsk starts anyway.
- **Multiple choice:** the digits 1–4 now really choose an answer, Enter checks. After checking the correct answer is marked green and a wrong choice red.
- Multiple-choice and word-pair exercises no longer have „my answer was correct“ – the solution is unambiguous there.
- Cleaned up; version history imported as a Git repository.

## 0.5.0 – 2026-12-01

- Speech output with open-source voices on your own PC: Piper and two Norwegian Bokmål voices. The server generates the audio files (with cache), every device plays them – also iPhones without a Norwegian voice.
- Dialogues: two people, two voices. The speed is implemented by Piper.
- Byte-range support for audio (Safari/iPhone), access only when signed in, no texts in logs.

## 0.4.5 – 2026-12-01

- Listening: the speech speed now only applies to the current dialogue or exercise.

## 0.4.4 – 2026-12-01

- Tutor and role plays: corrections only apply to the newest message. Old mistakes from the history or the error journal are no longer shown again or written twice into the error journal (server-side filter + clearer rule in the prompt).
- Highlighting: terms in „…“ (mostly Norwegian) are marked in colour, key statements in bold (**…**), hints like „Achtung:“, „Merke:“, „Tipp:“ as labels.
- All 30 lessons: around 60 key rules marked as important statements (CONTENT_VERSION 4).

## 0.4.3 – 2026-12-01

- Role plays and speaking scenarios: the tutor now opens the exercise itself with the first sentence in its role. The scenario is in the system prompt for every answer; role text, translation and help are separate fields.
- In voice mode only the Norwegian role text is read aloud in exercises. The microphone is preset to Norwegian in exercises.

## 0.4.2 – 2026-12-01

- `netzwerk.bat`: share Norsk with other devices in the Wi-Fi/hotspot or stop sharing (HOST in `.env`, firewall rule for the local subnet only, hint about blocking Node.js rules).
- With `HOST=0.0.0.0` the server shows the addresses for other devices at start.

## 0.4.1 – 2026-12-01

- Tutor: for the microphone you now choose „I speak: German / Norwegian“ (default German, the choice is remembered in the browser).

## 0.4.0

- **Listening** (H-01) complete: 13 dialogues A0–C1 with speech output, different voices/pitches per speaker, speed, sentence repetition, transcript and translation, comprehension questions and dictations. New exercise type **dictation**.
- **Speaking** (S-01, S-02, KI-04) complete: browser speech recognition (Norwegian) only after explicit consent, can be withdrawn; 9 repeat-aloud sets with the new exercise type **repeat aloud** (grades recognised words, no pronunciation score); 8 speaking scenarios with the AI tutor. Tutor with microphone button and a voice mode that can be switched off.
- **Reading** (L-01) complete: all lesson reading texts, **clickable words** (base form, meaning, forms; adding to the vocabulary), AI explanation in the sentence context, **importing own texts** with AI sentence translation, summary, level estimate and comprehension questions.
- Migration 4: `exercises.practice_id`, table `user_texts`. Content version 3. `Permissions-Policy` only allows the microphone for the own page.
- No more areas marked „planned“ or „partial“.

## 0.3.0

- **Content A2 to C1** (content version 2): 18 new lessons. In total 30 lessons, 383 words/phrases, 22 grammar topics, 308 exercises. Existing progress is kept.
- 8 new grammar topics: preterite, reflexive verbs, comparison, future, relative clauses, passive, reported speech, hypothetical sentences.
- **Norway** is no longer a placeholder: five topic worlds with matching lessons, phrases, role plays, writing tasks and specialist vocabulary from one's own job (NO-03). Factual questions only as references to official sources (NO-04).
- Writing training: 7 more task suggestions.
- Tests: every seed exercise is automatically checked with its model solution; E2E for the Norway page.

## 0.2.1

- New: **user management** for admins (settings). The first account is admin (migration 3).
- New: **`benutzer.bat`** – manage users without signing in; plus `npm run users`, `user:password`, `user:admin`, `user:delete`.
- AI prompts with a preceding analysis field („check first, then answer“): in a test with Gemma 3 12B 3/3 instead of 1/3 correct corrections.
- Default model for Ollama is now **Gemma 3** (12B/4B) instead of Borealis: Borealis only answered in Norwegian. `setup-ki.bat` downloads Gemma 3 and removes Borealis.
- New: „tutor language“ (German / bilingual / practise Norwegian); migration 2.
- AI explanations in German: language rule at the end of all prompts; Norwegian explanations are detected (`src/domain/language.ts`) and repaired once.
- Fixed: blank page in the AI tutor after the first answer (useEffect returned the Promise of `scrollIntoView()` as cleanup function).
- Lint rule against useEffect with an expression body, E2E test `tests/e2e/tutor.test.ts` with a local mock model server.

## 0.2.0 – 2026-11-30

- Free AI: open-source models via Ollama/OpenAI-compatible servers (`AI_PROVIDER=ollama`); no budget lock for local models; understandable errors.
- HTML version: a single file without server (IndexedDB, hash routing, backup export/import), same learning logic.
- `start.bat` for a double-click start on Windows.
- Tests: +10 integration, +5 E2E.

## 0.1.0 – 2026-11-30 · MVP (phases 1–3)

**Phase 1 – foundation**
- Project structure, build (esbuild + Tailwind 4 JS API), development mode.
- SQLite with versioned migrations, seed from validated content, CLI (migrate/seed/backup/reset).
- Local authentication, profile, settings.
- Design system „Nordisk ro“, sidebar with all areas, mobile navigation, dashboard with empty states.

**Phase 2 – learning path**
- 12 A0/A1 lessons, 174 words, 14 grammar topics, 137 exercises (9 types).
- Exercise engine with deterministic grading (variants, normalisation, æ/ø/å rules).
- FSRS-5 flashcards in both directions, idempotent reviews.
- Persistent sessions with pause/resume/shorten/extend/swap, lesson completion.
- Dictionary (search, topics, notes, own words, duplicate detection, CSV export), grammar academy.

**Phase 3 – intelligence & acceptance**
- Claude adapter (fetch), AI service with mode, budget, rate limit, timeout, schema validation, usage log.
- AI tutor with corrections, vocabulary suggestions (confirmation), exercise suggestion, conversation review.
- AI re-grading of open translations, AI exercise generation, writing feedback, AI learning recommendation.
- Error journal → planning; statistics.
- JSON export, deletion, password change.
- Tests: 21 unit, 22 integration, 6 E2E (Playwright).
