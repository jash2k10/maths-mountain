"""Record clips with MeloTTS.
usage: python gen_clips.py jobs.json outdir
jobs.json: [{"key": "...", "text": "...", "lang": "en"|"ko", "file": "abc123"}]
Writes outdir/<file>.wav, trimmed of leading/trailing silence. Skips files that already exist."""
import sys, os, json
import numpy as np, soundfile as sf
os.environ.setdefault('TOKENIZERS_PARALLELISM', 'false')
from melo.api import TTS

jobs = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
SPEED = {'en': 0.92, 'ko': 0.85}
models = {}
def model(lang):
    if lang not in models:
        models[lang] = TTS(language='EN' if lang == 'en' else 'KR', device='cpu')
    return models[lang]

def trim(wav, sr, pad=0.03):
    a = np.abs(wav); peak = max(a.max(), 1e-6); idx = np.where(a > 0.02 * peak)[0]
    if len(idx) == 0: return wav
    s = max(0, idx[0] - int(pad * sr)); e = min(len(wav), idx[-1] + int(pad * 2 * sr))
    w = wav[s:e]
    rms = np.sqrt(np.mean(w ** 2)) or 1e-6
    w = w * min(0.1 / rms, 0.95 / peak)          # same loudness for every clip, never clipping
    fade = int(0.008 * sr); w[:fade] *= np.linspace(0, 1, fade); w[-fade:] *= np.linspace(1, 0, fade)
    return w

done = 0
for j in jobs:
    path = f"{out}/{j['file']}.wav"
    if os.path.exists(path): continue
    m = model(j['lang']); spk = m.hps.data.spk2id['EN-BR' if j['lang'] == 'en' else 'KR']
    wav = m.tts_to_file(j['text'], spk, None, speed=SPEED[j['lang']], quiet=True)
    sr = m.hps.data.sampling_rate
    sf.write(path, trim(np.asarray(wav, dtype=np.float32), sr), sr)
    done += 1
    if done % 25 == 0: print(f'{done} recorded', flush=True)
print(f'finished: {done} new clips', flush=True)
