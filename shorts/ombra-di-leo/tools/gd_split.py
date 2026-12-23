# Divide le clip "per personaggio" registrate per più episodi (audio/gdall/<who>.wav) nei file audio/gdN/raw/<who>.wav.
# Trascrive la clip con faster-whisper (tempi parola per parola), allinea le parole al copione di gd_script.py e taglia
# a metà della pausa tra l'ultima parola di un episodio e la prima del successivo.
# Uso: python gd_split.py leo mia custode pip tommaso nonna [narr_2 ...]
#      un nome "who_N" (es. narr_2) indica una clip già di un solo episodio: viene solo copiata in gdN/raw/who.wav
import os, sys, re, wave, difflib, shutil
import numpy as np
from gd_script import S
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SER = os.environ.get('SER', 'gd')                         # gd · pp (Pip) · cu (Custode)
SRC = os.path.join(ROOT, 'audio', SER + 'all')
EPS = ['gd2', 'gd3', 'gd4', 'gd5'] if SER == 'gd' else [f'{SER}{i}' for i in range(1, 6)]
_FIX = {'piip': 'pip', 'pipp': 'pip', 'tomaso': 'tommaso'}
norm = lambda w: (lambda x: _FIX.get(x, x))(re.sub(r"[^a-zàèéìòù0-9]", '', w.lower()))

def words(t): return [norm(x) for x in re.split(r"[\s']+", t) if norm(x)]

model = None
for key in sys.argv[1:]:
    m = re.match(r'(\w+?)_(\d)$', key)
    if m:
        who, n = m.group(1), m.group(2); dst = os.path.join(ROOT, 'audio', f'{SER}{n}', 'raw'); os.makedirs(dst, exist_ok=True)
        shutil.copy(os.path.join(SRC, key + '.wav'), os.path.join(dst, who + '.wav')); print('copia', key, '->', f'{SER}{n}/raw/{who}.wav'); continue
    who = key
    if model is None:
        from faster_whisper import WhisperModel
        model = WhisperModel(os.environ.get('WHISPER_MODEL', '/tmp/wm/small'), device='cpu', compute_type='int8')
    path = os.path.join(SRC, who + '.wav')
    segs, _ = model.transcribe(path, language='it', word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    asr = [(norm(w.word), w.start, w.end) for s in segs for w in s.words if norm(w.word)]
    eps = [ep for ep in EPS if any(w == who and g != 'skip' for w, _, g in S[ep])]
    exp, owner = [], []
    for ep in eps:
        for w, t, g in S[ep]:
            if w == who and g != 'skip':
                ws = words(t); exp += ws; owner += [ep] * len(ws)
    sm = difflib.SequenceMatcher(None, exp, [a[0] for a in asr], autojunk=False)
    e2a = {}
    for b in sm.get_matching_blocks():
        for k in range(b.size): e2a[b.a + k] = b.b + k
    with wave.open(path) as f:
        sr, ch, sw = f.getframerate(), f.getnchannels(), f.getsampwidth(); x = np.frombuffer(f.readframes(f.getnframes()), np.int16)
    cuts = [0.0]
    for i in range(1, len(eps)):
        first = owner.index(eps[i]); last = first - 1
        ia = next(e2a[k] for k in range(first, len(exp)) if k in e2a); ib = next(e2a[k] for k in range(last, -1, -1) if k in e2a)
        cuts.append((asr[ib][2] + asr[ia][1]) / 2)
    cuts.append(len(x) / sr)
    for i, ep in enumerate(eps):
        a, b = int(cuts[i] * sr), int(cuts[i + 1] * sr)
        dst = os.path.join(ROOT, 'audio', ep, 'raw'); os.makedirs(dst, exist_ok=True)
        with wave.open(os.path.join(dst, who + '.wav'), 'wb') as g:
            g.setnchannels(ch); g.setsampwidth(sw); g.setframerate(sr); g.writeframes(x[a:b].tobytes())
        print(who, ep, f'{cuts[i]:.2f}-{cuts[i + 1]:.2f}', ' '.join(w for w, s, e in asr if cuts[i] <= s < cuts[i + 1])[:120])
