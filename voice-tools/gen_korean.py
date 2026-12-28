"""Record the Korean clips with Supertonic 3 (Supertone), voice F2.
usage: python gen_korean.py jobs.json outdir [part parts]
Writes outdir/<file>_<take>.wav, trimmed. Lone letters and short words are recorded several
times, because the first take is not always clear; pick_takes.py then keeps the clearest one.
Add "redo": true to a job that still scores badly, and it gets five more takes."""
import sys, os, json
import numpy as np, soundfile as sf
from supertonic import TTS

SR = 44100
jobs = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
part, parts = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, 1)
tts = TTS(auto_download=True, intra_op_num_threads=1 if parts > 1 else None); voice = tts.get_voice_style('F2')

def takes(text, redo=False):
    n = len(text.rstrip('.,!?'))
    if n <= 2: b = text.rstrip('.,!?'); return [(b + '.', .85), (b + '.', .95), (b + '!', .85)] + [(b + '.', .75), (b + '!', .72), (b + '?', .85), (b + ',', .8), (b, .9)] * redo
    text = text if text[-1] in '.!?' else text + '.'
    return [(text, x) for x in ((.7,) + (.72, .75, .78, .82) * redo)]

def trim(a, pad=.03):
    e = np.abs(a); on = np.where(e > .015 * max(e.max(), 1e-6))[0]
    return a[max(0, on[0] - int(pad * SR)):on[-1] + int(2 * pad * SR)] if len(on) else a

# praise: natural speed, more steps and many takes; pick_takes.py keeps the one with the most life in it
LIVELY = [(s, n) for s in (.82, .88, .94, 1.0) for n in (16, 24, 32)]
sums = lambda j: any(w in j['text'] for w in ('더하기', '빼기', '곱하기'))
for j in sorted(jobs, key=sums)[part::parts]:
    todo = [(j['text'], s, n) for s, n in LIVELY] + [(j['text'].replace(',', '!', 1), s, n) for s in (.85, .95) for n in (16, 24)] * (',' in j['text']) if j.get('lively') else [(t, s, 10 if len(t) < 5 else 8) for t, s in takes(j['text'], j.get('redo', False))]
    for i, (text, speed, steps) in enumerate(todo):
        f = f"{out}/{j['file']}_{i:x}.wav"
        if os.path.exists(f): continue
        a, _ = tts.synthesize(text, voice_style=voice, lang='ko', speed=speed, total_steps=steps)
        a = trim(np.asarray(a).squeeze()); sf.write(f, a / max(np.abs(a).max(), 1e-6) * .85, SR)
