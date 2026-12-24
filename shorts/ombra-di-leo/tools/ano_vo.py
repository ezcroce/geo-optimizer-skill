# L'ANOMALIA — voci dei 3 episodi
#  python ano_vo.py  -> taglia audio/anoall/<take>_raw.wav nelle battute (segmentazione sui silenzi + allineamento a programmazione
#                       dinamica sulla lunghezza attesa di ogni battuta), applica gli effetti, dispone le battute ai tempi del copione
#                       (tools/ano_script.py) e scrive audio/ano/vo_N.wav + data/timeline_anoN.json (battute, tempi, bocca a 30 fps)
# Voci: narr = voice-37 · leo = voice-38 (tre take: leo1..3) · aria = voice-42 · kael = voice-40 · sys = voice-41
#       admin e mostro = voice-36 (take 'boss') · guer = voice-32
import os, re, json, wave, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, 'audio', 'anoall'); FF = os.environ.get('FFMPEG', '/tmp/ffmpeg'); SR = 44100; FPS = 30
from ano_script import EPS
S = [(w, t, t0, f) for e in sorted(EPS) for (w, t, t0, f) in EPS[e]['lines']]
EPOF = [e for e in sorted(EPS) for _ in EPS[e]['lines']]
take = lambda w: {'admin': 'boss', 'mostro': 'boss'}.get(w, w)
BASE = 'acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80'
FX = {
    '': BASE + ',volume=1.1',
    'urlo': 'acompressor=threshold=-24dB:ratio=4:attack=3:release=60,volume=1.25',
    'fiato': 'acompressor=threshold=-22dB:ratio=3.5:attack=3:release=60,volume=1.2',
    'narr': 'aecho=0.8:0.85:70|160:0.22|0.14,lowpass=f=11000,' + BASE + ',volume=1.15',
    'sys': 'highpass=f=160,aecho=0.8:0.8:7|13:0.3|0.2,lowpass=f=9000,' + BASE + ',volume=1.2',
    'syserr': 'highpass=f=160,acrusher=bits=8:mix=0.25:samples=1,aecho=0.8:0.8:7|13|120:0.35|0.25|0.18,tremolo=f=22:d=0.25,lowpass=f=8000,' + BASE + ',volume=1.25',
    'admin': 'asetrate=44100*0.74,aresample=44100,atempo=1.25,acrusher=bits=8:mix=0.18:samples=1,aecho=0.8:0.85:9|140|300:0.5|0.35|0.2,lowpass=f=6000,' + BASE + ',volume=1.45',
    'mostro': 'asetrate=44100*0.82,aresample=44100,atempo=1.22,aecho=0.8:0.85:110|260:0.4|0.28,highpass=f=120,lowpass=f=6000,' + BASE + ',volume=1.25',
    'kael': 'asetrate=44100*0.95,aresample=44100,atempo=1.053,aecho=0.8:0.88:90|210|420:0.35|0.25|0.15,lowpass=f=8500,' + BASE + ',volume=1.25',
}
sys.path.insert(0, '/tmp'); 

def load(p, sr=SR):
    out = subprocess.run([FF, '-loglevel', 'error', '-i', p, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(out, np.float32).copy()
def save(p, x):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with wave.open(p, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
def fx(x, f):
    p = subprocess.run([FF, '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', FX[f], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                       input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(p, np.float32).copy()

def units(x, mins=0.12):
    h = SR // 100; e = np.array([np.sqrt(np.mean(x[i:i + h] ** 2)) for i in range(0, len(x) - h, h)]); db = 20 * np.log10(e + 1e-9); sp = db >= db.max() - 38
    U = []; i = 0; n = len(sp)
    while i < n:
        if sp[i]:
            j = i
            while True:
                while j < n and sp[j]: j += 1
                k = j
                while k < n and not sp[k]: k += 1
                if k < n and (k - j) < mins * 100: j = k; continue
                break
            if j - i >= 4: U.append((i / 100, j / 100))
            i = j
        else: i += 1
    return U
frags = lambda t: len([f for f in re.split(r'(?<=[.?!…])\s+', t.strip()) if f])
def align(U, L):
    N, M = len(L), len(U); C = np.array([len(re.sub(r'[^\wàèéìòù]', '', t)) for t in L], float); F = [frags(t) for t in L]
    rate = sum(b - a for a, b in U) / C.sum(); gap = [U[i + 1][0] - U[i][1] for i in range(M - 1)]
    INF = 1e18; D = np.full((N + 1, M + 1), INF); P = np.zeros((N + 1, M + 1), int); D[0, 0] = 0
    for k in range(1, N + 1):
        for j in range(k, M + 1):
            for i in range(k - 1, j):
                if D[k - 1, i] >= INF: continue
                sp = sum(U[q][1] - U[q][0] for q in range(i, j)); exp = rate * C[k - 1]
                c = ((sp - exp) / (0.35 + 0.25 * exp)) ** 2 + 0.6 * abs((j - i) - F[k - 1]) - (3 * gap[j - 1] if j < M else 0)
                if D[k - 1, i] + c < D[k, j]: D[k, j] = D[k - 1, i] + c; P[k, j] = i
    G = []; j = M
    for k in range(N, 0, -1): i = P[k, j]; G.append((i, j)); j = i
    return G[::-1]

def cut():
    clips = {}
    for who in ['narr', 'sys', 'leo', 'aria', 'kael', 'boss', 'guer']:
        x = np.concatenate([np.concatenate([load(os.path.join(SRC, f'leo{k}_raw.wav')), np.zeros(SR, np.float32)]) for k in (1, 2, 3)]) if who == 'leo' else load(os.path.join(SRC, who + '_raw.wav')); U = units(x)
        lines = [(i, t) for i, (w, t, _, f) in enumerate(S) if take(w) == who]
        G = align(U, [t for _, t in lines])
        for (i, t), (a, b) in zip(lines, G):
            s0, e0 = int(U[a][0] * SR), int(U[b - 1][1] * SR)
            seg = x[max(0, s0 - 1500):min(len(x), e0 + 2600)].copy(); n = len(seg)
            r = np.ones(n, np.float32); f = min(600, n // 4); r[:f] = np.linspace(0, 1, f); r[-f:] = np.linspace(1, 0, f)
            clips[i] = seg * r; print(who, i, f'{n / SR:.2f}s', t)
    return clips

def build(clips, ep):
    DUR = 90.0; vo = np.zeros(int(DUR * SR) + 4 * SR, np.float32); out = []; t = 0.0
    for i, (w, txt, t0, f) in enumerate(S):
        if EPOF[i] != ep: continue
        y = fx(clips[i], f); t0 = max(t0, t + 0.12)
        a = int(t0 * SR); vo[a:a + len(y)] += y[:len(vo) - a]; t = t0 + len(y) / SR
        hop = SR // FPS; env = [float(np.sqrt(np.mean(y[k:k + hop] ** 2))) for k in range(0, len(y), hop)]
        mx = max(env) or 1; env = [round(min(1, v / mx * 1.3), 2) for v in env]
        on = [k for k, v in enumerate(env) if v > 0.12]; s1 = on[0] / FPS if on else 0; s2 = (on[-1] + 1) / FPS if on else len(y) / SR
        out.append(dict(who=w, fx=f, text=txt, t0=round(t0 + s1, 3), t1=round(t0 + s2, 3), a0=round(t0, 3), env=env))
        print(f'  ep{ep} {len(out) - 1:2d} {t0 + s1:6.2f}-{t0 + s2:6.2f} {w:7s} {f:6s} {txt}')
    if t > DUR - 0.3: print(f'!! ep{ep}: la voce sfora: {t:.2f}s')
    vo = vo[:int(DUR * SR)]; vo *= 0.89 / max(1e-6, np.abs(vo).max())
    save(os.path.join(ROOT, 'audio', 'ano', f'vo_{ep}.wav'), vo)
    json.dump(dict(dur=DUR, fps=FPS, lines=out), open(os.path.join(ROOT, 'data', f'timeline_ano{ep}.json'), 'w'), ensure_ascii=False)

if __name__ == '__main__':
    import pickle; cache = '/tmp/ano_clips.pkl'
    clips = pickle.load(open(cache, 'rb')) if os.path.exists(cache) and os.environ.get('RECUT') != '1' else cut()
    pickle.dump(clips, open(cache, 'wb'))
    for ep in sorted(EPS): build(clips, ep)
