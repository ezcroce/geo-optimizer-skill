# NON RISPONDERE AL BUIO — voci
#  1) taglia le clip per personaggio (audio/nrball/<chi>.wav) nelle singole battute del copione (nrb_script.py),
#     allineando la trascrizione parola per parola (faster-whisper) al testo  -> audio/nrball/lines/<chi>_<k>.wav
#  2) per ogni episodio applica gli effetti (telefono, Imitatore, nastro, altoparlanti...), dispone le battute nel tempo
#     e scrive audio/<ep>/vo_full.wav + data/timeline_<ep>.json (battute con tempi, effetto e bocca a 30 fps)
# Uso: python nrb_vo.py cut            (una volta)
#      python nrb_vo.py nrb1 [nrb2 ...]
import os, sys, re, json, wave, difflib, subprocess
import numpy as np
from nrb_script import S, CREATURA_VOCI
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, 'audio', 'nrball'); LINES = os.path.join(SRC, 'lines')
FF = os.environ.get('FFMPEG', '/tmp/ffmpeg'); SR = 44100; FPS = 30
EPS = ['nrb1', 'nrb2', 'nrb3', 'nrb4', 'nrb5']
# fine dell'ultima battuta di ogni episodio (le pause "lunghe" vengono riscalate per arrivarci)
TARGET = {'nrb1': 84.6, 'nrb2': 84.8, 'nrb3': 85.6, 'nrb4': 83.6, 'nrb5': 77.4}
BASE = 'acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80'
IMIT = 'asetrate=44100*0.93,aresample=44100,atempo=1.0753,aecho=0.8:0.55:21|43:0.32|0.18,lowshelf=g=4:f=150'
FX = {
    '': BASE + ',volume=1.1',
    'urlo': 'acompressor=threshold=-24dB:ratio=4:attack=3:release=60,volume=1.25',
    'sus': 'highpass=f=160,' + BASE + ',volume=0.9',
    'imit': IMIT + ',' + BASE + ',volume=1.25',
    'tel': 'highpass=f=380,lowpass=f=3300,acrusher=bits=10:mix=0.25,' + BASE + ',volume=1.5',
    'telimit': IMIT + ',highpass=f=380,lowpass=f=3300,acrusher=bits=10:mix=0.25,' + BASE + ',volume=1.5',
    'lontano': 'lowpass=f=4200,aecho=0.8:0.85:110|250|420:0.38|0.26|0.15,volume=0.8',
    'vhs': 'highpass=f=260,lowpass=f=3900,acrusher=bits=8:mix=0.22,vibrato=f=1.3:d=0.025,' + BASE + ',volume=1.45',
    'pa': 'highpass=f=420,lowpass=f=3000,acrusher=bits=9:mix=0.3,aecho=0.8:0.85:170|340:0.38|0.22,' + BASE + ',volume=1.5',
}
_FIX = {'millenovecentottantasette': 'millenovecentoottantasette'}
norm = lambda w: (lambda x: _FIX.get(x, x))(re.sub(r"[^a-zàèéìòù0-9]", '', w.lower()))
words = lambda t: [norm(x) for x in re.split(r"[\s'’]+", t) if norm(x)]

def load(p):
    out = subprocess.run([FF, '-loglevel', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(out, np.float32).copy()

def save(p, x):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    y = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(p, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())

def fx(x, f):
    p = subprocess.run([FF, '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', FX[f], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                       input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(p, np.float32).copy()

def script_for(who):
    out = []
    for ep in EPS:
        for i, (w, t, g, f) in enumerate(S[ep]):
            if w == who or (w == 'creatura' and who in CREATURA_VOCI): out.append((ep, i, t))
    return out

def cut():
    from faster_whisper import WhisperModel
    m = WhisperModel(os.environ.get('WHISPER_MODEL', '/tmp/wm/small'), device='cpu', compute_type='int8')
    index = {}
    for who in ['alex', 'mia', 'leo', 'mamma', 'dottore']:
        x = load(os.path.join(SRC, who + '.wav'))
        segs, _ = m.transcribe(os.path.join(SRC, who + '.wav'), language='it', word_timestamps=True, beam_size=5, condition_on_previous_text=False)
        asr = [(norm(w.word), w.start, w.end) for s in segs for w in s.words if norm(w.word)]
        lines = script_for(who); exp, owner = [], []
        for k, (_, _, t) in enumerate(lines):
            ws = words(t); exp += ws; owner += [k] * len(ws)
        sm = difflib.SequenceMatcher(None, exp, [a[0] for a in asr], autojunk=False)
        e2a = {}
        for b in sm.get_matching_blocks():
            for q in range(b.size): e2a[b.a + q] = b.b + q
        spans = []
        for k in range(len(lines)):
            idx = [e2a[j] for j in range(len(exp)) if owner[j] == k and j in e2a]
            if not idx: raise SystemExit(f'{who}: battuta {k} non trovata: {lines[k][2]}')
            spans.append([asr[min(idx)][1], asr[max(idx)][2]])
        env = np.convolve(np.abs(x), np.ones(441) / 441, 'same')
        for k, (ep, i, t) in enumerate(spans and lines):
            a, b = spans[k]
            lo = spans[k - 1][1] if k else 0.0; hi = spans[k + 1][0] if k + 1 < len(spans) else len(x) / SR
            a = (a + lo) / 2 if k else max(0.0, a - 0.5); b = (b + hi) / 2 if k + 1 < len(spans) else min(len(x) / SR, b + 0.8)
            ia, ib = int(a * SR), int(b * SR); thr = 0.01
            on = np.nonzero(env[ia:ib] > thr)[0]
            s0, e0 = (ia + on[0], ia + on[-1]) if len(on) else (int(spans[k][0] * SR), int(spans[k][1] * SR))
            seg = x[max(0, s0 - 1200):min(len(x), e0 + 2400)].copy()
            n = len(seg); r = np.ones(n, np.float32); f = min(600, n // 4); r[:f] = np.linspace(0, 1, f); r[-f:] = np.linspace(1, 0, f)
            name = f'{who}_{k:02d}'; save(os.path.join(LINES, name + '.wav'), seg * r)
            index.setdefault(ep, {}).setdefault(str(i), {})[who] = name
            print(name, ep, i, f'{n / SR:.2f}s', t)
    json.dump(index, open(os.path.join(LINES, 'index.json'), 'w'), indent=1)

def build(ep):
    index = json.load(open(os.path.join(LINES, 'index.json')))[ep]
    L = S[ep]; clips = []
    for i, (w, t, g, f) in enumerate(L):
        if w == 'creatura':           # tre voci sovrapposte, leggermente sfasate
            parts = [fx(load(os.path.join(LINES, index[str(i)][v] + '.wav')), 'imit') for v in CREATURA_VOCI]
            n = max(len(p) + int(0.06 * SR * j) for j, p in enumerate(parts)); y = np.zeros(n + SR // 2, np.float32)
            for j, p in enumerate(parts): o = int(0.06 * SR * j); y[o:o + len(p)] += p * [0.75, 0.55, 0.6][j]
            z = fx(y, 'lontano'); n = max(len(z), len(y)); y = np.pad(z, (0, n - len(z))) * 1.4 + np.pad(y, (0, n - len(y))) * 0.6
        else:
            y = fx(load(os.path.join(LINES, index[str(i)][w] + '.wav')), f)
        clips.append(y)
    # pause: reazioni (< 1 s) fisse, pause "di scena" (>= 1 s) riscalate per arrivare a TARGET
    def place(scale):
        t, out = 0.0, []
        for (w, txt, g, f), y in zip(L, clips):
            if isinstance(g, str): t = float(g[1:])
            else: t += g * (scale if g >= 1.0 else 1.0)
            out.append(t); t += len(y) / SR
        return out, t
    lo, hi = 0.2, 6.0
    for _ in range(50):
        mid = (lo + hi) / 2; _, end = place(mid)
        lo, hi = (mid, hi) if end < TARGET[ep] else (lo, mid)
    starts, end = place(lo)
    print(ep, f'scala pause {lo:.2f}, fine ultima battuta {end:.2f}s')
    DUR = 90.0; vo = np.zeros(int(DUR * SR) + SR, np.float32); out = []
    for (w, txt, g, f), y, t0 in zip(L, clips, starts):
        a = int(t0 * SR); vo[a:a + len(y)] += y[:len(vo) - a]
        e = np.abs(y); hop = SR // FPS
        env = [float(np.sqrt(np.mean(y[k:k + hop] ** 2))) for k in range(0, len(y), hop)]
        mx = max(env) or 1; env = [round(min(1, v / mx * 1.3), 2) for v in env]
        # tempi parlati effettivi (senza silenzi di testa e coda)
        on = [k for k, v in enumerate(env) if v > 0.12]; s1 = on[0] / FPS if on else 0; s2 = (on[-1] + 1) / FPS if on else len(y) / SR
        out.append(dict(who=w, fx=f, text=txt, t0=round(t0 + s1, 3), t1=round(t0 + s2, 3), a0=round(t0, 3), env=env))
        print(f'  {len(out) - 1:2d} {t0 + s1:6.2f}-{t0 + s2:6.2f} {w:8s} {f:8s} {txt}')
    vo = vo[:int(DUR * SR)]; vo *= 0.89 / max(1e-6, np.abs(vo).max())
    save(os.path.join(ROOT, 'audio', ep, 'vo_full.wav'), vo)
    json.dump(dict(dur=DUR, fps=FPS, lines=out), open(os.path.join(ROOT, 'data', f'timeline_{ep}.json'), 'w'), ensure_ascii=False)

if __name__ == '__main__':
    for a in sys.argv[1:]:
        cut() if a == 'cut' else build(a)
