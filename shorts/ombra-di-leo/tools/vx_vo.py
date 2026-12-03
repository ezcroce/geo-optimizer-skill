# IL PAESE DOVE I COMMENTI DIVENTANO REALTÀ — voci
#  python vx_vo.py   -> taglia audio/vxall/<chi>_raw.wav nelle battute (faster-whisper, allineamento parola per parola),
#                       applica gli effetti, dispone le battute ai tempi del copione e scrive
#                       audio/vx/vo_full.wav + data/timeline_vx.json (battute con tempi, effetto, bocca a 30 fps)
# Voci: narr = voice-29 (narratore energico, legge anche i commenti) · leo = voice-28 · nonno = voice-30 · sindaco = voice-31
import os, re, json, wave, difflib, subprocess
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, 'audio', 'vxall'); FF = os.environ.get('FFMPEG', '/tmp/ffmpeg'); SR = 44100; FPS = 30
# (chi, testo, inizio [s] — se la battuta precedente non è finita, slitta dopo di lei, fx)
S = [
 ('narr', "Voglio un drago!", 1.9, 'comm'),                                          # SCENA 1 · 0-8
 ('leo', "Ma dai! Immagina se i commenti diventassero realtà!", 3.2, ''),
 ('narr', "Aspetta... è successo davvero?!", 7.0, ''),
 ('leo', "Nonno! Guarda cosa succede quando qualcuno commenta!", 9.2, ''),           # SCENA 2 · 8-20
 ('nonno', "Ma smettila con queste sciocchezze!", 12.3, ''),
 ('narr', "Voglio cento pecore!", 14.6, 'comm'),
 ('nonno', "Ma cosa hai combinato?!", 17.6, 'urlo'),
 ('narr', "Il potere dei commenti è reale!", 19.2, ''),
 ('leo', "Questo lo devono vedere tutti!", 21.6, ''),                                 # SCENA 3 · 20-35
 ('narr', "Voglio una piscina!", 23.6, 'comm'),
 ('narr', "Voglio un castello!", 26.0, 'comm'),
 ('narr', "Voglio un esercito di cavalieri!", 28.5, 'comm'),
 ('sindaco', "Ferma tutto! Il paese non può più contenere tutta questa roba!", 31.0, 'urlo'),
 ('leo', "Un milione di visualizzazioni! Sono famoso!", 36.0, ''),                    # SCENA 4 · 35-52
 ('narr', "Voglio che arrivi un gigante.", 39.4, 'dark'),
 ('nonno', "Ti avevo detto di non leggere tutti i commenti!", 47.0, 'urlo'),
 ('leo', "Aspettate! C'è un altro commento!", 52.6, ''),                              # SCENA 5 · 52-70
 ('leo', "Voglio che il gigante diventi buono!", 55.0, ''),
 ('sindaco', "Evviva! Il gigante è buono!", 62.6, ''),
 ('leo', "Ce l'abbiamo fatta!", 64.6, ''),
 ('narr', "Ma il telefono... continuava a vibrare.", 67.2, 'sus'),
 ('narr', "Voglio che arrivino mille draghi!", 71.0, 'comm'),                        # SCENA 6 · 70-90
 ('nonno', "Leo! Butta quel telefono!", 79.6, 'urlo'),
 ('narr', "Qual è il prossimo commento?", 86.0, ''),
 ('narr', "Parte due?", 88.2, ''),
]
BASE = 'acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80'
FX = {
    '': BASE + ',volume=1.1',
    'urlo': 'acompressor=threshold=-24dB:ratio=4:attack=3:release=60,volume=1.25',
    'comm': 'highpass=f=140,' + BASE + ',aecho=0.8:0.5:45:0.18,volume=1.2',      # il commento "letto ad alta voce", un filo di eco
    'dark': 'asetrate=44100*0.86,aresample=44100,atempo=1.08,aecho=0.8:0.8:90|200:0.35|0.22,' + BASE + ',volume=1.3',
    'sus': 'highpass=f=120,' + BASE + ',volume=1.0',
}
norm = lambda w: re.sub(r"[^a-zàèéìòù0-9]", '', w.lower())
words = lambda t: [norm(x) for x in re.split(r"[\s'’]+", t) if norm(x)]

def load(p):
    out = subprocess.run([FF, '-loglevel', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(out, np.float32).copy()
def save(p, x):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with wave.open(p, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
def fx(x, f):
    p = subprocess.run([FF, '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', FX[f], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                       input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(p, np.float32).copy()

def cut():
    from faster_whisper import WhisperModel
    m = WhisperModel(os.environ.get('WHISPER_MODEL', '/tmp/wm/small'), device='cpu', compute_type='int8')
    clips = {}
    for who in ['narr', 'leo', 'nonno', 'sindaco']:
        x = load(os.path.join(SRC, who + '_raw.wav'))
        segs, _ = m.transcribe(os.path.join(SRC, who + '_raw.wav'), language='it', word_timestamps=True, beam_size=5, condition_on_previous_text=False)
        asr = [(norm(w.word), w.start, w.end) for s in segs for w in s.words if norm(w.word)]
        lines = [(i, t) for i, (w, t, _, _) in enumerate(S) if w == who]; exp, owner = [], []
        for k, (_, t) in enumerate(lines): ws = words(t); exp += ws; owner += [k] * len(ws)
        sm = difflib.SequenceMatcher(None, exp, [a[0] for a in asr], autojunk=False); e2a = {}
        for b in sm.get_matching_blocks():
            for q in range(b.size): e2a[b.a + q] = b.b + q
        spans = []
        for k in range(len(lines)):
            idx = [e2a[j] for j in range(len(exp)) if owner[j] == k and j in e2a]
            if not idx: raise SystemExit(f'{who}: battuta {k} non trovata: {lines[k][1]}  ASR={[a[0] for a in asr]}')
            spans.append([asr[min(idx)][1], asr[max(idx)][2]])
        env = np.convolve(np.abs(x), np.ones(441) / 441, 'same')
        for k, (i, t) in enumerate(lines):
            a, b = spans[k]; lo = spans[k - 1][1] if k else 0.0; hi = spans[k + 1][0] if k + 1 < len(spans) else len(x) / SR
            a = (a + lo) / 2 if k else max(0.0, a - 0.5); b = (b + hi) / 2 if k + 1 < len(spans) else min(len(x) / SR, b + 0.8)
            ia, ib = int(a * SR), int(b * SR); on = np.nonzero(env[ia:ib] > 0.01)[0]
            s0, e0 = (ia + on[0], ia + on[-1]) if len(on) else (int(spans[k][0] * SR), int(spans[k][1] * SR))
            seg = x[max(0, s0 - 1200):min(len(x), e0 + 2400)].copy(); n = len(seg)
            r = np.ones(n, np.float32); f = min(600, n // 4); r[:f] = np.linspace(0, 1, f); r[-f:] = np.linspace(1, 0, f)
            clips[i] = seg * r; print(who, i, f'{n / SR:.2f}s', t)
    return clips

def build(clips):
    DUR = 90.0; vo = np.zeros(int(DUR * SR) + SR, np.float32); out = []; t = 0.0
    for i, (w, txt, t0, f) in enumerate(S):
        y = fx(clips[i], f); t0 = max(t0, t + 0.15)
        a = int(t0 * SR); vo[a:a + len(y)] += y[:len(vo) - a]; t = t0 + len(y) / SR
        hop = SR // FPS; env = [float(np.sqrt(np.mean(y[k:k + hop] ** 2))) for k in range(0, len(y), hop)]
        mx = max(env) or 1; env = [round(min(1, v / mx * 1.3), 2) for v in env]
        on = [k for k, v in enumerate(env) if v > 0.12]; s1 = on[0] / FPS if on else 0; s2 = (on[-1] + 1) / FPS if on else len(y) / SR
        out.append(dict(who=w, fx=f, text=txt, t0=round(t0 + s1, 3), t1=round(t0 + s2, 3), a0=round(t0, 3), env=env))
        print(f'  {i:2d} {t0 + s1:6.2f}-{t0 + s2:6.2f} {w:8s} {f:5s} {txt}')
    vo = vo[:int(DUR * SR)]; vo *= 0.89 / max(1e-6, np.abs(vo).max())
    save(os.path.join(ROOT, 'audio', 'vx', 'vo_full.wav'), vo)
    json.dump(dict(dur=DUR, fps=FPS, lines=out), open(os.path.join(ROOT, 'data', 'timeline_vx.json'), 'w'), ensure_ascii=False)

if __name__ == '__main__': build(cut())
