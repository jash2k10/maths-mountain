"""Check every Korean recording with a Korean speech recogniser, keep the clearest take of each
and turn it into a small AAC file.
usage: python pick_takes.py jobs.json takesdir ../docs/voice [part parts]
Writes report_<part>.json: key, take kept, what the recogniser heard, score per letter (0 = certain)."""
import sys, os, json, glob, subprocess, unicodedata
import numpy as np, librosa, torch
from transformers import Wav2Vec2Processor, Wav2Vec2ForCTC, logging
logging.set_verbosity_error()
N = 'kresnik/wav2vec2-large-xlsr-korean'
P = Wav2Vec2Processor.from_pretrained(N); M = Wav2Vec2ForCTC.from_pretrained(N).eval(); V = P.tokenizer.get_vocab(); B = P.tokenizer.pad_token_id
jobs = json.load(open(sys.argv[1])); src, out = sys.argv[2:4]
part, parts = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (0, 1)
torch.set_num_threads(max(1, 4 // parts))

LOUD = 10 ** (-18 / 20)  # the same level as the English clips

def listen(f):
    a, _ = librosa.load(f, sr=16000)
    with torch.inference_mode():
        return M(P(np.pad(a, (6000, 8000)), sampling_rate=16000, return_tensors='pt').input_values).logits[0].log_softmax(-1)

def score(lp, text):
    ids = [V.get(c, V['[UNK]']) for c in text.replace(' ', '|')]
    return -torch.nn.functional.ctc_loss(lp[:, None], torch.tensor([ids]), torch.tensor([len(lp)]), torch.tensor([len(ids)]), blank=B, reduction='sum', zero_infinity=False).item() / len(ids)

def pace(f, text):
    """Speed change that brings a clip to a pace children can follow: 4.4 to 5.3 syllables a second, 4.6 for lone words and sums."""
    n = sum(c.isalnum() for c in text)
    if n <= 2: return 1
    top = 4.6 if n <= 4 or any(w in text for w in ('더하기', '빼기', '곱하기')) else 5.3
    per_sec = n / librosa.get_duration(path=f)
    return max(.72, top / per_sec) if per_sec > top else min(1.35, 4.4 / per_sec) if n > 4 and per_sec < 4.4 else 1

def life(f):
    """How much the voice goes up and down, in semitones. Flat praise sounds like a machine."""
    x, sr = librosa.load(f, sr=16000); p, v, _ = librosa.pyin(x, fmin=120, fmax=600, sr=sr, frame_length=1024)
    p = 12 * np.log2(p[v]) if v.any() else np.zeros(2); return float(np.percentile(p, 90) - np.percentile(p, 10))

def finish(f, text, dest, lively=False):
    """Trim, set the pace, stretch very short sounds, bring every clip to the same loudness, write AAC."""
    x, sr = librosa.load(f, sr=24000); e = librosa.feature.rms(y=x, frame_length=480, hop_length=120)[0]
    on = np.where(e > .04 * e.max())[0]; dur = (on[-1] - on[0] + 1) * 120 / sr; t = 1 if lively else pace(f, text)  # stretching is what made praise sound like a robot
    if dur < .24: t = min(t, max(.6, dur / .24))
    if len(text.strip('.!?,')) == 1: t = min(t, max(.6, (e > .3 * e.max()).sum() * .005 / .17))  # the vowel itself must be long enough to hear
    y = subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-i', f, '-af', f'atempo={t:.3f}' if abs(t - 1) > .002 else 'anull', '-ac', '1', '-ar', '24000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    y = np.frombuffer(y, np.float32); e = librosa.feature.rms(y=y, frame_length=480, hop_length=120)[0]
    y = y * (LOUD / np.sqrt(np.mean(e[e > .1 * e.max()] ** 2))); y = np.where(np.abs(y) > .7, np.sign(y) * (.7 + .28 * np.tanh((np.abs(y) - .7) / .28)), y)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', '24000', '-ac', '1', '-i', '-', '-c:a', 'aac', '-b:a', '32k', '-movflags', '+faststart', '-map_metadata', '-1', dest], input=y.astype(np.float32).tobytes(), check=True)

def length(f, level=.04):
    x, sr = librosa.load(f, sr=24000); e = librosa.feature.rms(y=x, frame_length=480, hop_length=120)[0]; on = np.where(e > level * e.max())[0]
    return (len(on) if level > .1 else on[-1] - on[0] + 1) * 120 / sr

# takes chosen in an earlier run are kept, except for jobs marked "redo"
old = {x['key']: x for f in sorted(glob.glob('report*.json')) for x in json.load(open(f))}
rep = []
for j in jobs[part::parts]:
    want = ''.join(c for c in j['text'] if c.isalnum() or c == ' ').strip(); best = None; o = old.get(j['key'])
    files = sorted(glob.glob(f"{src}/{j.get('take', j['file'])}_*.wav"))
    if o and not j.get('redo'): best = (o['score'], [f for f in files if f[-5] == o['take']][0], o['heard'])
    else:
        ls = {f: length(f) for f in files}; ok = [f for f in files if ls[f] >= .17] or sorted(files, key=ls.get)[-2:]  # a clipped take is no use
        if len(want) == 1: ok = [f for f in ok if length(f, .3) >= .12] or sorted(ok, key=lambda f: length(f, .3))[-2:]
        heard = []
        for f in ok:
            lp = listen(f); s = score(lp, want)
            heard.append((s, f, P.batch_decode(lp.argmax(-1)[None])[0]))
            if best is None or s > best[0]: best = (s, f, P.batch_decode(lp.argmax(-1)[None])[0])
        if j.get('lively'): best = max((h for h in heard if h[0] >= best[0] - .8), key=lambda h: h[0] + min(life(h[1]), 12) / 4)
    if best is None: print('missing', j['key']); continue
    finish(best[1], j['text'], f"{out}/{j['file']}.m4a", j.get('lively', False))
    rep.append(dict(key=j['key'], take=best[1][-5], heard=best[2], score=round(best[0], 2)))
json.dump(rep, open(f'report_{part}.json', 'w'), ensure_ascii=False, indent=0)
print(len(rep), 'clips')
