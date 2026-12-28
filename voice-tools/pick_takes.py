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

rep = []
for j in jobs[part::parts]:
    want = ''.join(c for c in j['text'] if c.isalnum() or c == ' ').strip(); best = None
    for f in sorted(glob.glob(f"{src}/{j['file']}_*.wav")):
        lp = listen(f); s = score(lp, want)
        if best is None or s > best[0]: best = (s, f, P.batch_decode(lp.argmax(-1)[None])[0])
    if best is None: print('missing', j['key']); continue
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', best[1], '-af', f"atempo={pace(best[1], j['text']):.3f}", '-ac', '1', '-ar', '24000', '-c:a', 'aac', '-b:a', '32k', '-movflags', '+faststart', '-map_metadata', '-1', f"{out}/{j['file']}.m4a"], check=True)
    rep.append(dict(key=j['key'], take=best[1][-5], heard=best[2], score=round(best[0], 2)))
json.dump(rep, open(f'report_{part}.json', 'w'), ensure_ascii=False, indent=0)
print(len(rep), 'clips')
