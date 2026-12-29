# Voicing the texts (`npm run vertonen -- de|no`)

The phone app reads only from recordings (`public/app-audio` Norwegian, `public/app-audio-de` German: `<key>.mp3` + `index.json`), because Safari on the
iPhone gives web apps only a few built-in voices. They are made once on the PC; only new or changed texts are rendered again.

## ElevenLabs (from 2026-12-22, owner's wish; voices chosen by the owner; all recordings from 1.6.0 on)

Used for a course as soon as `scripts/eleven-voices.json` names six voices for it (`"Frau A": "<voice id>"` … `"Mann C"`); otherwise CosyVoice as below.

1. The owner books the plan and creates a key (text to speech, voices); it goes into `.env` as `ELEVENLABS_API_KEY` – never into Git, the app or a message.
2. `npm run stimmen -- no` / `-- de`: page with free samples (`tools/stimmen-<lang>.html`) to choose three women and three men.
3. `npm run vertonen -- no --dry-run`: requests, characters and price. Without voices: add `--elevenlabs`.
4. `npm run vertonen -- no --probe --zeichen=2000`: only a sample – dialogues with all six voices, words and sentences; page `tools/probe-<lang>.html`. The
   recordings are used later. Another voice in `eleven-voices.json` gets other file names, so the sample can be repeated.
5. `npm run vertonen -- no --zeichen=<limit>`: spends at most so many characters, can be stopped and continued. The app keeps its old recordings until
   every text of the course is there; only then `index.json` changes and the old files are removed.

- **Dialogues** (listening, reading, stories, practice tests, guided dialogues, question and answer in one example) are spoken in one piece by „Text to
  Dialogue“ (model `eleven_v4`), so the answer fits the question. The time marks of the answer cut the recording into the lines the app plays one by one.
  Who speaks with which voice stays as in the app (`prerenderAssignment`: women and men by name, the same person always the same voice).
- Size on 2026-12-22: 125,873 (no) + 151,045 (de) = 276,918 characters, 77 dialogue requests with 601 lines; $0.08 per 1,000 characters = about $22 without tax.
- Licence: recordings made during a paid plan may be used further after it ends; the free plan demands „elevenlabs.io“ in the title. The app names ElevenLabs
  anyway (`credits`). Voices of the library can be withdrawn by their owners: finished recordings stay, new texts would then need another voice.
- The cut is made at the quietest place near the named time (that is sometimes a little late). The uncut dialogues stay in `tools/eleven-<lang>/`: cutting
  again costs nothing.
- Measured with the sample: 684 credits for 1,687 characters (about 0.4 credits per character on the Starter plan).
- The Starter plan allows three requests at the same time; refused ones cost nothing and are made up for by the next call.
- The recordings must not be used as training data for other voice models (ElevenLabs use policy, section 12) – so new sentences are voiced there too.
- Tests without ElevenLabs: `tests/unit/eleven.test.ts`.

## Until 1.5.1: CosyVoice (no longer delivered)

Everything from here on that names CosyVoice describes the recordings up to 1.5.1. They are not delivered any more (all recordings of both
courses come from ElevenLabs since 1.6.0, and the app shows „ElevenLabs (elevenlabs.io), Eleven v4“ as `credits`), but they are still in the
public Git history (0.23.0/0.24.0) – that is why the README keeps naming their licences. The route still exists in `scripts/vertonen.ts` for a
course without voices in `scripts/eleven-voices.json`. Still current: „Recordings outside Git“ below.

### German voices (2026-12)

| Part | Source | Licence |
|---|---|---|
| Model | CosyVoice 3, Fun-CosyVoice3-0.5B-2512 (without the Norwegian fine-tune) | Apache-2.0 |
| Reference speakers | Multilingual LibriSpeech, German (huggingface.co/datasets/facebook/multilingual_librispeech), readings from LibriVox | CC BY 4.0 |

Reference clips of about 10 s in `tools/stimmen-de/<Name>.wav` + `.json` (text, source, speaker, licence; not in Git). Choice: 26 samples (also
Thorsten-Voice, CC0) read five test sentences; the speech recogniser of Windows wrote them down and the agreement with the text decided
(chosen voices 0.87–0.94, others down to 0.30). Speakers: Frau A 8325, Frau B 4739, Frau C 7120, Mann A 3797, Mann B 8743, Mann C 6880.
Numbers, times, dates and abbreviations are written out before (`scripts/german-speech.ts`). The voices were not judged by a native listener yet.

Single words (1.2.0, `is_word` in `scripts/cosy_render.py`): with the long reference sentence the model cut many words off after 0.1–0.3 s.
They are rendered with the voice only (cross-lingual), checked strictly for their length and slowed down to about 8.5 letters per second
(`calm`, WSOLA, same pitch). For 1.2.0 several takes were made of unclear words and the one the Windows speech recogniser understood was kept; 94
words that a Windows voice gets across were still not recognised (`tools/hoerprobe-woerter.mp3`, not in Git).

The folder of CosyVoice is taken from `COSY_ROOT`, `tools/cosyvoice` or the Norwegian project next door.

### Norwegian voices – what was used (licences)

| Part | Source | Licence |
|---|---|---|
| CosyVoice 3 code | github.com/FunAudioLLM/CosyVoice, revision `ace7c47` | Apache-2.0 |
| Base model | huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512 | Apache-2.0 |
| Norwegian fine-tune | huggingface.co/AlexKjes/cosy-norwegian, `model_31680_ema.pt` | CC BY-NC 4.0 (non-commercial, attribution) |
| Reference voices | NST corpus, Nasjonalbiblioteket (huggingface.co/datasets/NbAiLab/NST, `nst_no_test_close-0003-of-0003`) | CC0 |

Up to 1.5.1 this attribution was in `index.json` (`credits`) and was shown in the phone app under Settings → „Vorlesestimme“; today
it is only in the README (for the recordings in the Git history). The CC BY-NC licence fits the non-commercial project licence
(PolyForm Noncommercial).

### Voices (owner's choice 2026-12-10: standard references, medium speed 0.9)

Six speakers from the Oslo area, one sentence each as reference (`tools/cosyvoice/nst/clips/<Name>.wav` + `.json`
with the transcript):

| Voice id | Name | NST speaker | Reference sentence |
|---|---|---|---|
| cosy-frau-a | Frau A | no14xx55 (35) | Tidspresset og den lave beredskapen krever absolutt topp ytelse til enhver tid. |
| cosy-mann-a | Mann A | no21xx71 (32) | I stedet for å importere arbeidskraft fra utlandet, kan de bruke oss som er her. |
| cosy-frau-b | Frau B | no13xx42 (30) | Tidspresset og den lave beredskapen krever absolutt topp ytelse til enhver tid. |
| cosy-mann-b | Mann B | no23xx51 (38) | Sykkelsesongen starter for alvor i løpet av kort tid nå som temperaturen stiger. |
| cosy-frau-c | Frau C | no17xx67 (35) | Det finnes ikke ledige stillingshjemler, ikke budsjett til å ansette flere folk. |
| cosy-mann-c | Mann C | no21xx61 (48) | Rusmiddelsekretariatet har hatt problemer med å finne et nytt sted til beboerne. |

„Frau A“ reads single texts (words, example sentences); dialogues distribute the voices by gender
(`domain/prerender.ts`, the same logic as in the app).

### Setup of CosyVoice (once, about 12 GB, everything in `tools/cosyvoice`, not in Git)

1. Python 3.10 next to the system Python (CosyVoice's packages do not exist for 3.13):
   `uv python install 3.10` and `uv venv --python 3.10 tools/cosyvoice/.venv`
   (set `UV_PYTHON_INSTALL_DIR`/`UV_CACHE_DIR` to folders in `tools/cosyvoice`).
2. PyTorch with CUDA 12.8 (RTX 50 series): `torch==2.7.1 torchaudio==2.7.1` from
   `https://download.pytorch.org/whl/cu128`.
3. `git clone --recursive https://github.com/FunAudioLLM/CosyVoice.git tools/cosyvoice/CosyVoice`, checkout `ace7c47`.
4. Packages: `tools/cosyvoice/req-norsk.txt` (the inference part of CosyVoice's requirements, without TensorRT,
   DeepSpeed, Gradio) plus `gdown`; `openai-whisper` with `--no-build-isolation` and `setuptools<80`.
5. Models into `tools/cosyvoice/models/…` (see table; from the base model only `cosyvoice3.yaml`, `llm.pt`,
   `flow.pt`, `hift.pt`, `campplus.onnx`, `speech_tokenizer_v3.onnx`, `CosyVoice-BlankEN/*`).
6. Reference clips: extract the sentences above from the NST package into `tools/cosyvoice/nst/clips`.

Security note: `scripts/cosy_render.py` loads the fine-tune `model_31680_ema.pt` with `torch.load(…, weights_only=False)`. Such a file can
run code while it is loaded – take it only from the source in the table and do not replace it with a file from elsewhere.

### Running (CosyVoice)

`npm run vertonen` writes the jobs, `scripts/cosy_render.py` renders them on the graphics card (about 0.45 s per
second of speech on an RTX 5070 Ti), the script converts to MP3 (48 kbit/s, lamejs) and writes `index.json`.
A recording whose length does not fit the text is rendered again up to three times and reported as „AUFFAELLIG“.

A text voiced again keeps its file name; `index.json` then gets a revision for it, so phones replace their stored file (1.2.0). If
recordings were exchanged by hand: `npm run vertonen -- de --stand <folder with the published recordings>`.

## Recordings outside Git (since 0.25.0)

Both recording folders are not in Git (`.gitignore`) – the recordings would make every content change grow the history
by megabytes. Instead they live in a GitHub release (prerelease, tag `audio-<hash of index.json>`):

```bash
npm run vertonen -- de      # render new/changed texts (or: no)
npm run vertonen -- de --check # all lengths plausible?
npm run vertonen -- de --liste # texts with their files: tools/vertonen-de-liste.json
npm run vertonen -- de --hoerprobe # two sentences of every voice: tools/hoerprobe-de.mp3
npm run audio:paket         # app-audio.tar.gz + audio-release.json (tag, SHA-256, size) – commit audio-release.json
npm run audio:hochladen     # creates the release and uploads the package (GitHub login via Git Credential Manager)
npm run audio:holen         # downloads the package named in audio-release.json, checks SHA-256, extracts it
```

The Pages workflow runs `npm run audio:holen` before the build. Order when publishing: upload the package first,
then push – otherwise the Pages build does not find it. Older recordings are still in the existing Git history.

## Until 1.5.1: how good were the German CosyVoice recordings? (2026-12-17)

This is about the 2,880 CosyVoice recordings of that time, not about today's ElevenLabs recordings (of those the owner approved a sample;
single words were not checked by ear – see `docs/BACKLOG.md`). Nobody had listened to the CosyVoice recordings. What was measured:

- **Length:** every recording is compared with the usual pace of its voice (`RATE` in `cosy_render.py`). About 90 of 2,880 were too short (end cut
  off) or too long and were rendered again with a stricter check.
- **Speech recognition built into Windows**, 96 random sentences: agreement 0.57 (0.76 once the recogniser had heard the voice before). The human
  readers the voices come from reach 0.61 with other sentences, the Windows voice „Hedda“ 0.87. So this recogniser is too weak for a verdict: it does
  not show that the recordings are worse than human readers, but it does not prove that they are good either.

A better check needs ears (a native speaker) or a stronger recogniser (a Whisper model would have to be downloaded – ask the owner first).
