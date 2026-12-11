# Voicing the texts for the phone app (`npm run vertonen`)

The phone app reads Norwegian only from pre-rendered recordings (`public/app-audio/<key>.mp3` + `index.json`),
because Safari on the iPhone only gives web apps the built-in „Nora“. The recordings are created once on the PC and
committed; only new or changed texts are rendered again.

Since 0.24.0 the recordings are made with **CosyVoice 3** and the Norwegian fine-tune **cosy-norwegian**.
Piper (0.23.x) is still possible with `--engine=piper`.

## What is used (licences)

| Part | Source | Licence |
|---|---|---|
| CosyVoice 3 code | github.com/FunAudioLLM/CosyVoice, revision `ace7c47` | Apache-2.0 |
| Base model | huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512 | Apache-2.0 |
| Norwegian fine-tune | huggingface.co/AlexKjes/cosy-norwegian, `model_31680_ema.pt` | CC BY-NC 4.0 (non-commercial, attribution) |
| Reference voices | NST corpus, Nasjonalbiblioteket (huggingface.co/datasets/NbAiLab/NST, `nst_no_test_close-0003-of-0003`) | CC0 |

The attribution is in `index.json` (`credits`) and is shown in the phone app under Settings → „Vorlesestimme“, and in
the README. The CC BY-NC licence fits the non-commercial project licence (PolyForm Noncommercial).

## Voices (owner's choice 2026-12-10: standard references, medium speed 0.9)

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

## Setup (once, about 12 GB, everything in `tools/cosyvoice`, not in Git)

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

## Running

`npm run vertonen` writes the jobs, `scripts/cosy_render.py` renders them on the graphics card (about 0.45 s per
second of speech on an RTX 5070 Ti), the script converts to MP3 (48 kbit/s, lamejs) and writes `index.json`.
A recording whose length does not fit the text is rendered again up to three times and reported as „AUFFAELLIG“.

## Recordings outside Git (since 0.25.0)

`public/app-audio/` is no longer in Git (`.gitignore`) – the recordings would make every content change grow the history
by megabytes. Instead they live in a GitHub release (prerelease, tag `audio-<hash of index.json>`):

```bash
npm run vertonen            # render new/changed texts
npm run vertonen -- --check # all lengths plausible?
npm run audio:paket         # app-audio.tar.gz + audio-release.json (tag, SHA-256, size) – commit audio-release.json
npm run audio:hochladen     # creates the release and uploads the package (GitHub login via Git Credential Manager)
npm run audio:holen         # downloads the package named in audio-release.json, checks SHA-256, extracts it
```

The Pages workflow runs `npm run audio:holen` before the build. Order when publishing: upload the package first,
then push – otherwise the Pages build does not find it. Older recordings are still in the existing Git history.
