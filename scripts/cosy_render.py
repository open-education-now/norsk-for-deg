"""Renders texts with cosy-norwegian (CosyVoice 3 + Norwegian LoRA) – worker for scripts/vertonen.ts (--engine cosy).

Usage: tools/cosyvoice/.venv/Scripts/python.exe scripts/cosy_render.py <jobs.json> <out_dir>
Setup (once, not in Git): tools/cosyvoice with CosyVoice (revision ace7c47), Python 3.10 venv with PyTorch cu128,
models/Fun-CosyVoice3-0.5B-2512 (Apache-2.0), models/cosy-norwegian/model_31680_ema.pt (CC BY-NC 4.0) and the
reference clips nst/clips/<Name>.wav + .json (NST, Nasjonalbiblioteket, CC0) – see docs/VERTONUNG.md.
jobs.json: [{"key": "...", "voice": "cosy-frau-a", "text": "..."}]  → <out_dir>/<key>.wav (24 kHz, 16 bit, mono)
Existing files are skipped. Voices: NST speakers (Nasjonalbiblioteket, CC0) as reference, see VOICES.
A recording whose length does not fit the text (cut off or repeated) is rendered again (3 tries with the reference
sentence, then 3 with the voice only).
"""
import json
import os
import random
import sys
import time

import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tools', 'cosyvoice')
sys.path.insert(0, os.path.join(ROOT, 'CosyVoice'))
sys.path.append(os.path.join(ROOT, 'CosyVoice', 'third_party', 'Matcha-TTS'))

import soundfile as sf  # noqa: E402
import torch  # noqa: E402
from cosyvoice.cli.cosyvoice import CosyVoice3  # noqa: E402

SPEED = 0.9  # „mittlere Geschwindigkeit“ (owner's choice 2026-12-10)
PREFIX = 'You are a helpful assistant. Speak in Norwegian.<|endofprompt|>'
CLIPS = os.path.join(ROOT, 'nst', 'clips')
VOICES = {
    'cosy-frau-a': 'Frau_A',
    'cosy-mann-a': 'Mann_A',
    'cosy-frau-b': 'Frau_B',
    'cosy-mann-b': 'Mann_B',
    'cosy-frau-c': 'Frau_C',
    'cosy-mann-c': 'Mann_C',
}


def normalize(x, rms_db=-19.0, peak_db=-1.0):
    rms = np.sqrt((x ** 2).mean()) + 1e-9
    y = x * (10 ** (rms_db / 20) / rms)
    peak = np.abs(y).max() + 1e-9
    if peak > 10 ** (peak_db / 20):
        y = y * (10 ** (peak_db / 20) / peak)
    return y


def trim_silence(x, sr, pad=0.12):
    """Cut silence at the start and end (Cosy sometimes leaves a second or more) – keep a short pause."""
    w = int(0.02 * sr)
    if len(x) < 2 * w:
        return x
    env = np.array([np.sqrt((x[i:i + w] ** 2).mean()) for i in range(0, len(x) - w, w)])
    on = np.where(env > env.max() * 0.06)[0]
    if not len(on):
        return x
    p = int(pad * sr)
    return x[max(0, on[0] * w - p): min(len(x), (on[-1] + 1) * w + p)]


def plausible(seconds, text):
    """Rough check: about 11–16 characters per second at this speed; short texts are not checked strictly."""
    n = len(text)
    if n < 12:
        return 0.15 < seconds < 4
    expected = n / 13.5
    return 0.5 * expected < seconds < 2.2 * expected + 1.0


def main():
    jobs = json.load(open(sys.argv[1], encoding='utf-8'))
    out_dir = sys.argv[2]
    os.makedirs(out_dir, exist_ok=True)
    todo = [j for j in jobs if not os.path.exists(os.path.join(out_dir, j['key'] + '.wav'))]
    print(f'{len(todo)} von {len(jobs)} zu vertonen', flush=True)
    if not todo:
        return
    cosy = CosyVoice3(os.path.join(ROOT, 'models', 'Fun-CosyVoice3-0.5B-2512'), fp16=True)
    state = torch.load(os.path.join(ROOT, 'models', 'cosy-norwegian', 'model_31680_ema.pt'), map_location='cpu', weights_only=False)
    cosy.model.llm.load_state_dict({k: v for k, v in state.items() if k not in ('step', 'epoch')}, strict=False)
    refs = {}
    for vid, name in VOICES.items():
        meta = json.load(open(os.path.join(CLIPS, name + '.json'), encoding='utf-8'))
        refs[vid] = (PREFIX + meta['text'], os.path.join(CLIPS, name + '.wav'))
    start = time.time()
    suspicious = 0
    for i, job in enumerate(todo, 1):
        prompt, ref = refs[job['voice']]
        best = None
        failed = False
        # three tries with the reference sentence, then three with the voice only (cross-lingual)
        for attempt in range(6):
            random.seed(attempt * 7919 + i)
            np.random.seed(attempt * 7919 + i)
            torch.manual_seed(attempt * 7919 + i)
            try:
                try:
                    if attempt >= 3:
                        raise RuntimeError('cross-lingual')
                    # with the reference sentence (best voice match)
                    chunks = [o['tts_speech'] for o in cosy.inference_zero_shot(job['text'], prompt, ref, stream=False, speed=SPEED)]
                except RuntimeError:
                    # short texts („hei“, „God morgen!“) fail against the long reference sentence – then only the voice
                    chunks = [o['tts_speech'] for o in cosy.inference_cross_lingual(PREFIX + job['text'], ref, stream=False, speed=SPEED)]
                audio = trim_silence(torch.cat(chunks, dim=1).squeeze(0).cpu().numpy().astype(np.float64), cosy.sample_rate)
            except Exception as e:  # nothing to speak – skip, the app then has no recording for this text
                print(f'FEHLER: {job["key"]} ({type(e).__name__}) {job["text"][:60]}', flush=True)
                failed = True
                break
            if len(audio) == 0:
                continue
            best = audio
            if plausible(len(audio) / cosy.sample_rate, job['text']):
                break
        else:
            if best is None:
                failed = True
            else:
                suspicious += 1
            print(f'AUFFAELLIG: {job["key"]} ({len(best) / cosy.sample_rate:.1f} s) {job["text"][:60]}', flush=True) if best is not None else None
        if failed or best is None:
            continue
        sf.write(os.path.join(out_dir, job['key'] + '.wav'), np.clip(normalize(best), -1, 1), cosy.sample_rate, subtype='PCM_16')
        if i % 25 == 0 or i == len(todo):
            el = time.time() - start
            print(f'{i}/{len(todo)} · ca. {el / i * (len(todo) - i) / 60:.0f} Min. übrig', flush=True)
    print(f'FERTIG {len(todo)} Aufnahmen, auffällig: {suspicious}', flush=True)


if __name__ == '__main__':
    main()
