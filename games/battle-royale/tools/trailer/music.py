# Colonna sonora procedurale del trailer: pad cupo, basso pulsante, percussioni da trailer, "braam", whoosh e colpo finale.
# Tagli di scena (in secondi) letti da scenes.json per piazzare i colpi.
import numpy as np, json, sys, wave
SR = 44100
fps = 24
sc = json.load(open(sys.argv[1]))
out = sys.argv[2]
cuts = []; t = 0
for s in sc: cuts.append(t / fps); t += s['n']
DUR = t / fps + 1.0
N = int(DUR * SR)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)
tt = np.arange(N) / SR

def add(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N: return
    sig = sig[:N - i]
    L[i:i + len(sig)] += sig * gain * (1 - max(0, pan))
    R[i:i + len(sig)] += sig * gain * (1 + min(0, pan))

def env(n, a, d):
    e = np.ones(n); na = int(a * SR); e[:na] = np.linspace(0, 1, na) if na else 1
    e *= np.exp(-np.arange(n) / SR / d); return e

def kick(d=0.5, f0=120, f1=38):
    n = int(d * SR); x = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-x * 30)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-x * 6) + 0.25 * np.tanh(4 * np.sin(ph)) * np.exp(-x * 14)

def tom(d=0.7, f=70):
    n = int(d * SR); x = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * x * (1 + 0.5 * np.exp(-x * 20))) * np.exp(-x * 5)
    nz = rng.standard_normal(n) * np.exp(-x * 30) * 0.3
    return s + nz

def snare(d=0.35):
    n = int(d * SR); x = np.arange(n) / SR
    nz = rng.standard_normal(n); nz = np.convolve(nz, np.ones(3) / 3, 'same')
    return (nz * np.exp(-x * 14) * 0.6 + np.sin(2 * np.pi * 190 * x) * np.exp(-x * 25) * 0.5)

def braam(d=2.6, f=55):
    n = int(d * SR); x = np.arange(n) / SR
    s = np.zeros(n)
    for k, det in enumerate([1, 1.006, 0.994, 2.003, 1.498]):
        ph = 2 * np.pi * f * det * x
        saw = 2 * ((ph / (2 * np.pi)) % 1) - 1
        s += saw * (0.5 if k < 3 else 0.25)
    # filtro passa-basso che si apre e si richiude
    cut = 0.02 + 0.12 * np.exp(-x * 1.5)
    y = np.zeros(n); acc = 0.0
    for i in range(n): acc += cut[i] * (s[i] - acc); y[i] = acc
    e = np.minimum(1, x / 0.04) * np.exp(-x * 0.9)
    return np.tanh(y * 2.5) * e

def whoosh(d=0.9, rise=True):
    n = int(d * SR); x = np.arange(n) / SR
    nz = rng.standard_normal(n)
    e = (x / d) ** 2 if rise else np.exp(-x * 4)
    # passa-banda che sale
    y = np.zeros(n); a = 0.0; b = 0.0
    for i in range(n):
        c = 0.01 + 0.25 * (i / n if rise else 1 - i / n)
        a += c * (nz[i] - a); b += c * (a - b); y[i] = a - b
    return y * e * 3

def hit_final(d=4.0):
    return kick(1.2, 90, 30) * 1.2

# pad: accordo minore lento (La minore → Fa → Do → Sol), sinusoidi + ottave, leggero tremolo
chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
bar = 60 / 100 * 4   # 100 BPM, 4/4
pad = np.zeros(N)
for i in range(int(DUR / bar) + 1):
    ch = chords[i % 4]; t0 = i * bar
    n = int(bar * SR * 1.15); x = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * mtof(m) * x) + 0.4 * np.sin(2 * np.pi * mtof(m) * 2.001 * x) for m in ch) / 3
    e = np.minimum(1, x / 0.6) * np.minimum(1, (bar * 1.15 - x) / 0.6)
    j = int(t0 * SR); seg = (s * e)[:max(0, N - j)]; pad[j:j + len(seg)] += seg
pad *= 0.16 * (0.85 + 0.15 * np.sin(2 * np.pi * 0.25 * tt))
L += pad; R += pad

beat = 60 / 100
intro_end = cuts[1]
end_start = cuts[-1]
# basso pulsante a crome dopo l'intro, sale di intensità
b = 0.0
for i in range(int(DUR / (beat / 2))):
    at = i * beat / 2
    if at < intro_end - 0.05 or at > end_start + 0.1: continue
    ch = chords[int(at / bar) % 4]
    f = mtof(ch[0] - 24)
    n = int(beat / 2 * SR); x = np.arange(n) / SR
    s = np.tanh(2 * np.sin(2 * np.pi * f * x)) * np.exp(-x * 7)
    add(s, at, 0.22 + 0.1 * min(1, (at - intro_end) / 20))
# percussioni: cassa sui quarti, rullante sul 2 e 4 (da metà trailer), tom in crescendo prima del finale
for i in range(int(DUR / beat)):
    at = i * beat
    if at < intro_end - 0.05 or at > end_start: continue
    add(kick(), at, 0.55)
    if at > cuts[6] - 0.05 and i % 2 == 1: add(snare(), at, 0.35)
fill_t = end_start - 2 * beat
for j in range(8): add(tom(0.5, 90 - j * 4), fill_t + j * beat / 4, 0.35 + j * 0.04, pan=(-0.4 if j % 2 else 0.4))
# colpi sui tagli di scena + whoosh prima
for c in cuts[1:]:
    add(whoosh(0.7), c - 0.7, 0.18)
    add(kick(0.8, 100, 34), c, 0.5)
# braam all'apertura (titolo) e al finale
add(braam(3.2, 55), 1.4, 0.55)
add(braam(4.2, 41.2), end_start, 0.7)
add(hit_final(), end_start, 0.9)
add(whoosh(1.2), end_start - 1.2, 0.25)
# sfumatura finale
fade = np.ones(N); fs = int((DUR - 3.0) * SR); fade[fs:] = np.linspace(1, 0, N - fs) ** 1.5
L *= fade; R *= fade
# normalizza con un soft clip
m = max(np.abs(L).max(), np.abs(R).max())
L = np.tanh(L / m * 1.3) * 0.89; R = np.tanh(R / m * 1.3) * 0.89
pcm = (np.stack([L, R], 1) * 32767).astype(np.int16)
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok', DUR, 'cuts', [round(c, 2) for c in cuts])
