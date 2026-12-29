"""Records the English side's voice clips with Kokoro and checks each one by speech recognition.

usage: python record_en.py jobs.json outdir shard nshards           record clips not yet in outdir
       python record_en.py --redo jobs.json outdir shard nshards    try again on single words that were unclear
       python record_en.py --index jobs.json outdir                 write index.json, report gaps, remove old clips

jobs.json comes from ../inventory.js. Results are logged beside outdir as <outdir>.log*.
Model files go in ./models (see README.md).
"""
import difflib, glob, json, os, re, subprocess, sys

import numpy as np
import onnxruntime as ort
import sherpa_onnx
from kokoro_onnx.config import DEFAULT_VOCAB as VOCAB
from kokoro_onnx.tokenizer import Tokenizer

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 24000
_voices = np.load(HERE + '/models/voices-v1.0.bin')
VOICES = {k: _voices[k] for k in ('bf_isabella', 'af_bella')}
# A blend: the British voice alone smears the edges of single words.
VOICES['ib4'] = .4 * VOICES['bf_isabella'] + .6 * VOICES['af_bella']
VOICES['ib5'] = .5 * VOICES['bf_isabella'] + .5 * VOICES['af_bella']
TOK = Tokenizer()

# ---- text to British phonemes ----
MAP = [('dʒ', 'ʤ'), ('tʃ', 'ʧ'), ('eɪ', 'A'), ('aɪ', 'I'), ('aʊ', 'W'), ('ɔɪ', 'Y'), ('əʊ', 'Q'), ('eə', 'ɛː'), ('iə', 'ɪə'), ('ɐ', 'ə'), ('əl', 'ᵊl')]
SINGLE = {'one': 'wˈʌn', 'was': 'wˈɒz', 'of': 'ˈɒv', 'into': 'ˈɪntuː', 'though': 'ðˈəʊ', 'what': 'wˈɒt', 'when': 'wˈɛn', 'our': 'ˈaʊə', 'some': 'sˈʌm', 'the': 'ðə', 'to': 'tˈuː', 'live': 'lˈɪv'}
# words with two pronunciations, fixed by the phrase they appear in
FIX = [('cousin lives', 'lˈaɪvz', 'lˈɪvz'), ('made of lead', 'lˈiːd', 'lˈɛd'), ('live on?', 'lˈaɪv', 'lˈɪv'), ('"permit"', 'pˈɜːmɪt', 'pəmˈɪt'), ('close each', 'klˈəʊs', 'klˈəʊz'), ('at the bow', 'bˈəʊ', 'bˈaʊ'), ('capital of a is', 'əvəɹ', 'ɒv ˈeɪ')]


def phonemes(t):
    t = re.sub(r'\.\.+', '.', t.replace(' · ', ' ')).strip()
    one = ' ' not in t
    word = re.sub(r'[^a-z]', '', t.lower())
    p = SINGLE[word] if one and word in SINGLE else TOK.phonemize(t, 'en-gb')
    if one and 'ˈ' not in p:
        p = re.sub(r'([aɑɒɔəɛɜeiɪuʊʌ])', r'ˈ\1', p.replace('ˌ', ''), count=1)
    for k, a, b in FIX:
        if k in t:
            p = p.replace(a, b)
    p = p.replace('wˌɒn', 'wˌʌn').replace('wˈɒn', 'wˈʌn')
    for a, b in MAP:
        if len(a) > 1 and a != 'əl':
            p = re.sub(a[0] + '([ˈˌ]?)' + a[1:], lambda m, b=b: m.group(1) + b, p)
        else:
            p = p.replace(a, b)
    return p


# ---- speech ----
def session(n=1):
    o = ort.SessionOptions()
    o.intra_op_num_threads = n
    return ort.InferenceSession(HERE + '/models/kokoro-v1.0.onnx', o, providers=['CPUExecutionProvider'])


def speak(s, ph, voice, speed):
    ids = [VOCAB[c] for c in ph if c in VOCAB][:509]
    names = [i.name for i in s.get_inputs()]
    out = s.run(None, {names[0]: np.array([[0, *ids, 0]], dtype=np.int64), 'style': VOICES[voice][len(ids)], 'speed': np.array([speed], dtype=np.float32)})
    return np.asarray(out[0]).reshape(-1)


def env(w, h=240):
    n = len(w) // h
    return np.sqrt(np.mean(w[:n * h].reshape(n, h) ** 2, 1)), h


def tidy(w):
    """Trim silence and faint blips, fade the edges, level the loudness."""
    e, h = env(w)
    pk = e.max()
    on = e > .035 * pk
    segs, i = [], 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and (on[j] or (j + 4 < len(on) and on[j:j + 5].any())):
                j += 1
            segs.append((i, j))
            i = j
        else:
            i += 1
    while len(segs) > 1 and e[segs[-1][0]:segs[-1][1]].max() < .14 * pk and segs[-1][1] - segs[-1][0] < 9:
        segs.pop()
    while len(segs) > 1 and e[segs[0][0]:segs[0][1]].max() < .1 * pk and segs[0][1] - segs[0][0] < 9:
        segs.pop(0)
    w = w[max(0, segs[0][0] * h - int(.03 * SR)):min(len(w), segs[-1][1] * h + int(.04 * SR))].copy()
    f, g = int(.035 * SR), int(.01 * SR)
    w[-f:] *= np.linspace(1, 0, f) ** 1.5
    w[:g] *= np.linspace(0, 1, g)
    rms = np.sqrt(np.mean(w ** 2)) or 1e-6
    return w * min(.1 / rms, .95 / np.abs(w).max())


def end_cut(w, ph):
    """The model often adds a small "uh" after the last sound. Cut it, going by what the last sound is."""
    long = ' ' in ph.strip() or len(re.findall(r'[aæɑɒɔəɛɜiɪuʊʌAIWYQ]ː?', ph)) > 1
    e, h = env(w)
    last = re.sub(r'[^a-zA-Zɑɒɔəɛɜɪʊʌɡʃʒθðŋʤʧᵊ]', '', ph)[-1:]
    # longer phrases end softly, so judge the ending against its own last half second
    pk = e[-50:].max() if long else e.max()
    on = np.where(e > (.08 if long else .12) * pk)[0]
    if last in 'ptkbdɡ':
        core = k = np.where(e > .3 * pk)[0][-1]
        while k > 0 and e[k] > .12 * pk:
            k -= 1
        if core - k < 10 and k > 5 and (e[:k] > .3 * pk).any():
            core = np.where(e[:k] > .3 * pk)[0][-1]
        tail = e[core + 1:core + 26]
        end, fade = len(w), int(.03 * SR)
        if len(tail) > 4:
            d = core + 1 + int(np.argmin(tail[:14]))
            end = (d + int(np.argmax(e[d:d + 14])) + 4) * h
    elif last in 'sfʃθʧ':
        end, fade = (np.where(e > .05 * pk)[0][-1] + 2) * h, int(.03 * SR)
    else:
        end, fade = (on[-1] + 3) * h, int(.05 * SR)
    w = w[:min(len(w), end)].copy()
    fade = min(fade, len(w) // 3)
    w[-fade:] *= np.linspace(1, 0, fade)
    return np.concatenate([w, np.zeros(int(.03 * SR), w.dtype)])


# ---- checking by ear ----
def recogniser():
    b = glob.glob(HERE + '/models/sherpa-onnx-whisper-base.en')[0] + '/base.en-'
    return sherpa_onnx.OfflineRecognizer.from_whisper(encoder=b + 'encoder.int8.onnx', decoder=b + 'decoder.int8.onnx', tokens=b + 'tokens.txt', num_threads=1)


def hear(r, w):
    s = r.create_stream()
    s.accept_waveform(SR, np.concatenate([np.zeros(6000), w, np.zeros(12000)]).astype(np.float32))
    r.decode_stream(s)
    return s.result.text


NUM = dict(zip('0 1 2 3 4 5 6 7 8 9 10'.split(), 'zero one two three four five six seven eight nine ten'.split()))
SHORT = [(r'<[^>]*>?', ' '), (r"\bi'm\b", 'i am'), (r"\b(it|he|she|that|what|who|there)'s\b", r'\1 is'), (r"\b(you|we|they)'re\b", r'\1 are'), (r"n't\b", ' not')]


def words(t):
    t = t.lower().replace('’', "'")
    for a, b in SHORT:  # "I'm" heard for "I am" is fine
        t = re.sub(a, b, t)
    return ' '.join(NUM.get(x, x) for x in re.sub(r'[^a-z0-9 ]', '', t.replace('-', ' ')).split())


flat = lambda t: re.sub(r'[ˈˌː\W_]', '', TOK.phonemize(t, 'en-gb')).replace('ɐ', 'ə').replace('ɪ', 'i')


def score(t, heard):
    """1 = heard exactly, .99 = heard a word that sounds the same, less = how close it came."""
    a, b = words(t), words(heard)
    if ' ' not in a:
        b = re.sub(r'^(a|the|an) (?=\w)', '', b)
    if a.replace(' ', '') == b.replace(' ', ''):
        return 1.0
    fa, fb = flat(a), flat(b)
    return .99 if fa == fb else difflib.SequenceMatcher(None, fa, fb, autojunk=False).ratio() * .98


def best(s, r, t, takes, good, floor=-1):
    top = (floor, None, '')
    for voice, speed, p in takes:
        w = end_cut(tidy(speak(s, p, voice, speed)), p)
        h = hear(r, w)
        c = score(t, h)
        if c > top[0]:
            top = (c, w, h)
        if c >= good:
            break
    return top


def takes_for(t, redo):
    p = phonemes(t)
    if redo:
        ps = ([p.replace('a', 'æ')] if 'a' in p else []) + [p]
        return [(v, sp, x) for v, sp in (('ib4', .85), ('ib5', 1.0), ('bf_isabella', 1.0), ('af_bella', .95), ('ib5', .85), ('af_bella', .8), ('bf_isabella', .85), ('ib4', 1.0)) for x in ps], .99
    if ' ' in t.strip():
        return [('ib4', .92, p), ('ib4', .97, p), ('ib4', .88, p)], .93
    return [('ib4', 1.0, p), ('ib4', .92, p if p[-1] in '.?!' else p + '.'), ('ib4', 1.08, p)], .99


def save(w, path):
    pcm = (np.clip(w, -1, 1) * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'aac', '-b:a', '28k', '-movflags', '+faststart', '-map_metadata', '-1', path + '.tmp.m4a'], input=pcm, check=True)
    os.rename(path + '.tmp.m4a', path)


def results(out):
    R = {}
    for f in sorted(glob.glob(out + '.log*')):
        for line in open(f):
            q = json.loads(line)
            R[q[0]] = q
    return R


def main():
    args = sys.argv[1:]
    redo, index = args[0] == '--redo', args[0] == '--index'
    if redo or index:
        args = args[1:]
    jobs, out = json.load(open(args[0])), args[1]
    os.makedirs(out, exist_ok=True)
    path = lambda k: f'{out}/{k}.m4a'
    if index:
        want = {j['k'] for j in jobs}
        missing = [j['t'] for j in jobs if not os.path.exists(path(j['k']))]
        for f in glob.glob(out + '/*.m4a'):
            if os.path.basename(f)[:-4] not in want:
                os.remove(f)
        json.dump({'keys': sorted(want)}, open(out + '/index.json', 'w'), separators=(',', ':'))
        print(len(want), 'clips,', len(missing), 'missing', missing[:10])
        return
    i, n = int(args[2]), int(args[3])
    done = results(out)
    if redo:
        todo = [(j, done[j['k']][1]) for j in jobs if j['k'] in done and ' ' not in j['t'] and done[j['k']][1] < .99]
    else:
        todo = [(j, -1) for j in jobs if not os.path.exists(path(j['k']))]
    todo.sort(key=lambda x: (len(x[0]['t']), x[0]['k']))
    s, r = session(), recogniser()
    with open(f'{out}.log{"r" if redo else ""}{i}', 'a') as log:
        for j, floor in todo[i::n]:
            takes, good = takes_for(j['t'], redo)
            c, w, h = best(s, r, j['t'], takes, good, floor)
            if w is None:
                continue
            save(w, path(j['k']))
            log.write(json.dumps([j['k'], round(c, 3), round(len(w) / SR, 2), j['t'], h], ensure_ascii=False) + '\n')
            log.flush()


if __name__ == '__main__':
    main()
