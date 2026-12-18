"""Renders texts with CosyVoice 3 – worker for scripts/vertonen.ts.

Usage: <cosyvoice>/.venv/Scripts/python.exe scripts/cosy_render.py <no|de> <jobs.json> <out_dir>
- de: base model Fun-CosyVoice3-0.5B-2512 (Apache-2.0); reference clips tools/stimmen-de/<Name>.wav + .json
  (Thorsten-Voice CC0; LibriVox readings from Multilingual LibriSpeech, CC BY 4.0)
- no: the same model with „cosy-norwegian“ (CC BY-NC 4.0); reference clips nst/clips (NST, CC0)
Folder of CosyVoice: environment variable COSY_ROOT, otherwise tools/cosyvoice here or in the Norwegian project next door.
Setup: docs/VERTONUNG.md. jobs.json: [{"key": "...", "voice": "cosy-frau-a", "text": "..."}] → <out_dir>/<key>.wav (24 kHz, 16 bit).
Existing files are skipped. A recording whose length does not fit the text (cut off or repeated) is rendered again (3 tries
with the reference sentence, then 3 with the voice only).
"""
import json
import os
import random
import re
import sys
import time

import numpy as np

PROJECT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANG = sys.argv[1]
ROOT = next(d for d in (os.environ.get('COSY_ROOT'), os.path.join(PROJECT, 'tools', 'cosyvoice'), os.path.join(os.path.dirname(PROJECT), 'norsk-sprakcoach', 'tools', 'cosyvoice')) if d and os.path.isdir(os.path.join(d, 'CosyVoice')))
sys.path.insert(0, os.path.join(ROOT, 'CosyVoice'))
sys.path.append(os.path.join(ROOT, 'CosyVoice', 'third_party', 'Matcha-TTS'))

import soundfile as sf  # noqa: E402
import torch  # noqa: E402
from cosyvoice.cli.cosyvoice import CosyVoice3  # noqa: E402

SPEED = 0.9  # „mittlere Geschwindigkeit“ (owner's choice 2026-12-10)
PREFIX = f"You are a helpful assistant. Speak in {'German' if LANG == 'de' else 'Norwegian'}.<|endofprompt|>"
CLIPS = os.path.join(PROJECT, 'tools', 'stimmen-de') if LANG == 'de' else os.path.join(ROOT, 'nst', 'clips')
_V = '-de' if LANG == 'de' else ''
VOICES = {
    'cosy-frau-a': 'Frau_A',
    'cosy-mann-a': 'Mann_A',
    'cosy-frau-b': 'Frau_B',
    'cosy-mann-b': 'Mann_B',
    'cosy-frau-c': 'Frau_C',
    'cosy-mann-c': 'Mann_C',
}
VOICES = {k.replace('cosy-', f'cosy{_V}-'): v for k, v in VOICES.items()}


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


# Letters per second of the German voices without pauses (median of 2,880 recordings, 2026-12)
RATE = {'cosy-de-frau-a': 13.0, 'cosy-de-frau-b': 12.3, 'cosy-de-frau-c': 10.2, 'cosy-de-mann-a': 12.3, 'cosy-de-mann-b': 14.8, 'cosy-de-mann-c': 12.7}


def fit(seconds, text, voice):
    """Length compared with the usual pace of the voice: 1 = as expected, 0.5 = probably cut off, 2 = something too much."""
    pauses = len(re.findall(r'[.!?:;,–…]\s', text))
    return seconds / (len(text) / RATE.get(voice, 13.5) + 0.24 + 0.22 * pauses)


# 1.2.0: single words and short phrases (dictionary, word lists). With the long reference sentence the model often cuts them
# off after 0.1–0.3 s; with the voice only („cross-lingual“), a full stop and a little slower they come out whole and calm.
WORD_SPEED = 0.8


def is_word(text):
    return LANG == 'de' and not re.search(r'[.!?…:;]', text) and len(text.split()) <= 4


def letters(text):
    return sum(ch.isalpha() for ch in text)


def word_fit(seconds, text):
    """1 = as long as a calmly spoken word of this length"""
    return seconds / (letters(text) / 11 + 0.35)


def word_plausible(seconds, text):
    n = letters(text)
    return max(0.45, n / 16 + 0.2) <= seconds <= n / 6 + 1.0


# letters per second of a calmly spoken single word (Norwegian recordings: median 7.9, German before: 11)
WORD_PACE = 8.5


def speech_span(x, sr):
    """Seconds from the first to the last audible 10 ms."""
    w = int(0.01 * sr)
    e = np.array([np.sqrt((x[i:i + w] ** 2).mean()) for i in range(0, len(x) - w, w)])
    if not len(e):
        return 0.0
    loud = np.where(e > max(0.004, e.max() * 0.03))[0]
    return (loud[-1] - loud[0] + 1) * 0.01 if len(loud) else 0.0


def stretch(x, sr, factor):
    """Longer by this factor at the same pitch (WSOLA: overlapping pieces, each shifted to where it fits best)."""
    win = int(0.03 * sr) // 2 * 2
    hop, seek = win // 2, int(0.008 * sr)
    n = int(len(x) * factor)
    pad = np.concatenate([np.zeros(win), x, np.zeros(2 * win + 2 * seek)])
    out, norm = np.zeros(n + 2 * win), np.zeros(n + 2 * win)
    window = np.hanning(win)
    prev = win
    for k, o in enumerate(range(0, n, hop)):
        pos = win + int(o / factor)
        if k:
            want = pad[prev + hop:prev + hop + win]
            lo = max(0, pos - seek)
            area = pad[lo:pos + seek + win]
            if len(want) < win or len(area) < win:
                break
            score = np.correlate(area, want, 'valid')
            power = np.convolve(area ** 2, np.ones(win), 'valid')
            pos = lo + int(np.argmax(score / np.sqrt(power + 1e-6)))
        out[o:o + win] += pad[pos:pos + win] * window
        norm[o:o + win] += window
        prev = pos
    return (out / np.maximum(norm, 0.1))[:n]


def calm(x, sr, text, most=1.4):
    """Single words that are spoken too fast are slowed down to WORD_PACE (by 40 % at most)."""
    span = speech_span(x, sr)
    if not span:
        return x
    factor = min(most, letters(text) / span / WORD_PACE)
    return stretch(x, sr, factor) if factor > 1.05 else x


def plausible(seconds, text, voice=''):
    """Rough check: about 11–16 characters per second at this speed; short texts are not checked strictly."""
    n = len(text)
    if n < 12:
        return 0.15 < seconds < 4
    if voice in RATE:
        return 0.74 <= fit(seconds, text, voice) <= 1.55
    expected = n / 13.5
    return 0.5 * expected < seconds < 2.2 * expected + 1.0


def main():
    jobs = json.load(open(sys.argv[2], encoding='utf-8'))
    out_dir = sys.argv[3]
    os.makedirs(out_dir, exist_ok=True)
    todo = [j for j in jobs if not os.path.exists(os.path.join(out_dir, j['key'] + '.wav'))]
    print(f'{len(todo)} von {len(jobs)} zu vertonen', flush=True)
    if not todo:
        return
    cosy = CosyVoice3(os.path.join(ROOT, 'models', 'Fun-CosyVoice3-0.5B-2512'), fp16=True)
    if LANG == 'no':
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
        best_off = 0.0
        failed = False
        # three tries with the reference sentence, then three with the voice only (cross-lingual)
        word = is_word(job['text'])
        for attempt in range(8 if word else 6):
            random.seed(attempt * 7919 + i)
            np.random.seed(attempt * 7919 + i)
            torch.manual_seed(attempt * 7919 + i)
            try:
                if word:
                    chunks = [o['tts_speech'] for o in cosy.inference_cross_lingual(PREFIX + job['text'] + '.', ref, stream=False, speed=WORD_SPEED)]
                    audio = trim_silence(torch.cat(chunks, dim=1).squeeze(0).cpu().numpy().astype(np.float64), cosy.sample_rate)
                    if len(audio) == 0:
                        continue
                    sec = len(audio) / cosy.sample_rate
                    off = abs(np.log(word_fit(sec, job['text'])))
                    if best is None or off < best_off:
                        best, best_off = audio, off
                    if word_plausible(sec, job['text']):
                        best = audio
                        break
                    continue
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
            off = abs(np.log(fit(len(audio) / cosy.sample_rate, job['text'], job['voice'])))
            if best is None or off < best_off:
                best, best_off = audio, off
            if plausible(len(audio) / cosy.sample_rate, job['text'], job['voice']):
                best = audio
                break
        else:
            if best is None:
                failed = True
            else:
                suspicious += 1
            print(f'AUFFAELLIG: {job["key"]} ({len(best) / cosy.sample_rate:.1f} s) {job["text"][:60]}', flush=True) if best is not None else None
        if failed or best is None:
            continue
        if word:
            best = calm(best, cosy.sample_rate, job['text'])
        sf.write(os.path.join(out_dir, job['key'] + '.wav'), np.clip(normalize(best), -1, 1), cosy.sample_rate, subtype='PCM_16')
        if i % 25 == 0 or i == len(todo):
            el = time.time() - start
            print(f'{i}/{len(todo)} · ca. {el / i * (len(todo) - i) / 60:.0f} Min. übrig', flush=True)
    print(f'FERTIG {len(todo)} Aufnahmen, auffällig: {suspicious}', flush=True)


if __name__ == '__main__':
    main()
