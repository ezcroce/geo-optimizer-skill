# Colonna sonora procedurale (numpy): musica misteriosa ma dolce + effetti + voce → audio/mix.wav (stereo 44.1 kHz)
# La musica cresce nel build-up e si interrompe a 39.0 s (1 s prima della scelta), poi torna leggera per il finale.
import os, json, wave, numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SR = 44100; DUR = 59.0; N = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)          # musica
FX_L = np.zeros(N); FX_R = np.zeros(N)    # effetti

def tt(d): return np.arange(int(d * SR)) / SR
def put(buf, x, at, gain=1.0):
    i = int(at * SR); M = len(buf)
    if i >= M or i + len(x) <= 0: return
    a = max(0, -i); x = x[a:]; i = max(0, i); n = min(len(x), M - i); buf[i:i + n] += x[:n] * gain
def put2(l, r, x, at, gain=1.0, pan=0.0):
    put(l, x, at, gain * np.sqrt(0.5 * (1 - pan))); put(r, x, at, gain * np.sqrt(0.5 * (1 + pan)))
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, fc):   # passa-basso 1 polo (via FFT: abbastanza preciso per i nostri usi)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); H = 1 / np.sqrt(1 + (f / fc) ** 4); return np.fft.irfft(X * H, len(x))
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); H = 1 / np.sqrt(1 + (f / hi) ** 4) * (1 - 1 / np.sqrt(1 + (f / lo) ** 4)); return np.fft.irfft(X * H, len(x))
def env_adsr(n, a, d, s, r, dur):
    t = np.arange(n) / SR; e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    e *= np.clip((dur + r - t) / r, 0, 1) if r > 0 else 1; return e

# ------------------------------------------------------------------ strumenti
def musicbox(f, d=1.6, vel=1.0):
    t = tt(d); e = np.exp(-t * 3.2) * np.clip(t / 0.002, 0, 1)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 6) + 0.18 * np.sin(2 * np.pi * f * 5.04 * t) * np.exp(-t * 12)
    return x * e * vel
def celesta(f, d=1.2, vel=1.0):
    t = tt(d); e = np.exp(-t * 4.5) * np.clip(t / 0.003, 0, 1)
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 9)) * e * vel
def pad(freqs, d, att=1.2, rel=1.2, bright=0.3):
    t = tt(d + rel); e = env_adsr(len(t), att, 2, 0.85, rel, d)
    x = np.zeros_like(t)
    for f in freqs:
        for det in (-0.12, 0.0, 0.11):
            ff = f * 2 ** (det / 12); ph = rng.random() * 6.28
            x += np.sin(2 * np.pi * ff * t + ph) + bright * 0.5 * np.sin(4 * np.pi * ff * t + ph) + bright * 0.25 * np.sin(6 * np.pi * ff * t + ph)
    x *= (1 + 0.15 * np.sin(2 * np.pi * 0.3 * t))
    return x * e / (len(freqs) * 3)
def pluck(f, d=0.5, vel=1.0):
    t = tt(d); e = np.exp(-t * 9)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t) * np.exp(-t * 20)) * e * vel
def thump(d=0.6, f0=70, vel=1.0):
    t = tt(d); f = f0 * (1 + 1.5 * np.exp(-t * 30)); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 6) * vel
def noise(d): return rng.standard_normal(int(d * SR))

# accordi (MIDI): misterioso in Re minore
CH = {'Dm': [50, 57, 62, 65, 69], 'Bb': [46, 58, 62, 65, 70], 'F': [41, 57, 60, 65, 69], 'C': [48, 55, 60, 64, 67], 'Gm': [43, 55, 58, 62, 67], 'A': [45, 57, 61, 64, 69], 'Am': [45, 57, 60, 64, 69]}
BEAT = 60 / 96

def section(t0, t1, prog, bar_beats=4, arp_div=2, vol=1.0, bright=0.3, box=True, bass=False, perc=False, crescendo=None):
    bar = BEAT * bar_beats; t = t0; k = 0
    while t < t1 - 0.05:
        ch = CH[prog[k % len(prog)]]; dur = min(bar, t1 - t)
        cv = vol * (1 if crescendo is None else np.interp(t, [t0, t1], crescendo))
        p = pad([mtof(m) for m in ch[1:4]], dur, att=0.6, rel=0.8, bright=bright)
        put2(L, R, p, t, 0.22 * cv, -0.2); put2(L, R, p, t + 0.012, 0.22 * cv, 0.2)
        if box:
            step = BEAT / arp_div; n = int(round(dur / step)); seq = [ch[2], ch[3], ch[4], ch[3] + 12 if False else ch[4] + 5, ch[4], ch[3]]
            for i in range(n):
                m = seq[i % len(seq)] + 12; at = t + i * step
                put2(L, R, musicbox(mtof(m), 1.4, 0.8 if i % 4 == 0 else 0.55), at, 0.12 * cv, np.sin(i * 1.3) * 0.5)
        if bass:
            for i in range(int(round(dur / (BEAT / 2)))):
                put2(L, R, pluck(mtof(ch[0] - 12 + (12 if i % 2 else 0)), 0.4), t + i * BEAT / 2, 0.30 * cv, 0)
        if perc:
            for i in range(int(round(dur / BEAT))):
                put2(L, R, thump(0.5, 62, 1.0), t + i * BEAT, 0.35 * cv, 0)
        t += bar; k += 1

# 1) intro magica + racconto (0 – 27.5)
gl = np.zeros(int(1.5 * SR))
for i, m in enumerate([74, 77, 81, 84, 86, 89, 93]): put(gl, celesta(mtof(m), 1.2, 0.8), i * 0.07)
put2(L, R, gl, 0.0, 0.25, 0.3)
section(0.0, 15.3, ['Dm', 'Bb', 'F', 'C'], vol=0.9)
section(15.3, 27.45, ['Dm', 'Bb', 'Gm', 'A'], vol=0.95, bright=0.4)
# 2) build-up: basso pulsante, percussioni, crescendo (27.45 – 39.0)
section(27.45, 33.45, ['Dm', 'Bb', 'Gm', 'A'], arp_div=4, vol=1.0, bright=0.5, bass=True, crescendo=[0.9, 1.15])
section(33.45, 39.0, ['Dm', 'Bb', 'Gm', 'A'], bar_beats=2, arp_div=4, vol=1.2, bright=0.7, bass=True, perc=True, crescendo=[1.1, 1.6])
# riser
d = 3.0; t = tt(d); rs = bp(noise(d), 800, 6000) * (t / d) ** 2 * 0.25
rs += 0.08 * np.sin(2 * np.pi * np.cumsum(200 + 600 * (t / d) ** 2) / SR) * (t / d) ** 2
put2(L, R, rs, 36.0, 1.0, 0)
# STOP netto a 39.0 s
i0 = int(39.0 * SR); fade = int(0.025 * SR)
for b in (L, R): b[i0:i0 + fade] *= np.linspace(1, 0, fade); b[i0 + fade:] = 0
# 3) finale: carillon leggero (48.8 – 59)
section(48.8, 59.0, ['F', 'C', 'Dm', 'Bb'], vol=0.85, bright=0.25)
fo = int(0.5 * SR); L[-fo:] *= np.linspace(1, 0.35, fo); R[-fo:] *= np.linspace(1, 0.35, fo)
for b in (L, R): b[int(48.8 * SR):int(49.6 * SR)] *= np.linspace(0, 1, int(0.8 * SR))

# ------------------------------------------------------------------ EFFETTI
def fx(x, at, g=1.0, pan=0.0): put2(FX_L, FX_R, x, at, g, pan)
def scratch(d):     # penna che scrive
    t = tt(d); x = bp(noise(d), 2500, 9000)
    strokes = 0.5 + 0.5 * np.sin(2 * np.pi * 7.3 * t + 3 * np.sin(2 * np.pi * 1.7 * t)); strokes = strokes ** 2
    return x * strokes * np.clip(t / 0.05, 0, 1) * np.clip((d - t) / 0.05, 0, 1) * 0.5
def pageflip():
    d = 0.35; t = tt(d); return bp(noise(d), 600, 5000) * np.sin(np.pi * t / d) ** 2 * (1 + np.sin(2 * np.pi * 40 * t)) * 0.4
def tick(hi=True):
    d = 0.06; t = tt(d); f = 3200 if hi else 2400
    return (np.sin(2 * np.pi * f * t) + bp(noise(d), 2000, 8000) * 0.5) * np.exp(-t * 90)
def chime(f=1760, d=1.2): return celesta(f, d, 1.0) + 0.5 * celesta(f * 1.5, d, 0.6)
def spark_burst(n=6, base=88):
    out = np.zeros(int(1.4 * SR))
    for i in range(n): put(out, celesta(mtof(base + rng.integers(0, 10)), 0.8, 0.5 + 0.5 * rng.random()), i * 0.06 + rng.random() * 0.03)
    return out
def bell(f=523, d=3.0):
    t = tt(d); x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for a, r, k in [(1, 1, 1.2), (0.6, 2.0, 2), (0.4, 2.76, 3), (0.25, 5.4, 5), (0.5, 0.5, 0.8)])
    return x * np.clip(t / 0.003, 0, 1) * 0.4
def step(soft=1.0):
    d = 0.12; t = tt(d); return (lp(noise(d), 500) * 2 + np.sin(2 * np.pi * 90 * t)) * np.exp(-t * 40) * 0.5 * soft
def bark():
    d = 0.22; t = tt(d); f = 520 * (1 + 0.35 * np.sin(np.pi * t / d)) ; ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sign(np.sin(ph)) * 0.3 + np.sin(ph) + 0.4 * np.sin(2 * ph); x = bp(x + noise(d) * 0.3, 350, 2200)
    return lp(x * np.sin(np.pi * t / d) ** 0.6, 1500) * 0.6
def whoosh(d=0.45):
    t = tt(d); x = noise(d); f = 300 + 3000 * np.sin(np.pi * t / d) ** 2
    X = bp(x, 400, 4000) * np.sin(np.pi * t / d) ** 2; return X * 0.5
def tap():
    d = 0.08; t = tt(d); return (np.sin(2 * np.pi * 900 * t) * 0.6 + bp(noise(d), 1500, 6000) * 0.6) * np.exp(-t * 70)
def heartbeat():
    out = np.zeros(int(0.6 * SR)); put(out, thump(0.25, 55, 1.0), 0); put(out, thump(0.25, 50, 0.7), 0.18); return lp(out, 200)
def pop(f=600):
    d = 0.18; t = tt(d); fr = f * (1 + 2 * np.exp(-t * 40)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 25) * 0.6
def rain(d):
    t = tt(d); x = bp(noise(d), 1000, 9000) * 0.25
    for _ in range(int(d * 40)):
        at = rng.random() * d; put_i = int(at * SR); dr = pop(2000 + rng.random() * 3000)[: int(0.03 * SR)] * 0.3
        x[put_i:put_i + len(dr)] += dr[: len(x) - put_i]
    return x * np.clip(t / 0.6, 0, 1) * np.clip((d - t) / 0.4, 0, 1)
def sting():
    out = np.zeros(int(2.0 * SR)); put(out, thump(1.2, 45, 1.4), 0)
    for m in [62, 65, 69, 74]: put(out, pad([mtof(m)], 0.4, att=0.01, rel=0.9, bright=0.8) * 2.5, 0)
    put(out, spark_burst(5, 90), 0.02); return out

# --- piazzamento (tempi = timeline del video)
fx(spark_burst(8, 86), 0.05, 0.5)
fx(scratch(3.35), 0.35, 0.35, 0.15)
fx(whoosh(), 3.8, 0.5); fx(spark_burst(6, 84), 4.05, 0.45, -0.3)
fx(whoosh(), 5.95, 0.45)
for i in range(3): fx(tick(i % 2 == 0), 6.15 + i * 0.5, 0.35, -0.4)
fx(bell(392, 3.5), 7.25, 0.55, -0.3); fx(spark_burst(10, 88), 7.27, 0.4)
fx(whoosh(), 8.15, 0.45)
for i in range(4): fx(pageflip(), 8.25 + i / 2.6, 0.6, 0.2 * (-1) ** i)
fx(scratch(0.8), 9.6, 0.3); fx(scratch(1.25), 10.9, 0.35)
fx(whoosh(), 12.25, 0.5)
fx(rain(2.2), 13.15, 0.55); fx(lp(noise(1.6), 120) * np.exp(-tt(1.6) * 2.5) * 0.8, 13.8, 0.6)
fx(bell(659, 2.0) * 0.6, 15.3, 0.25); fx(spark_burst(6, 82), 15.6, 0.35, -0.5)
fx(scratch(2.4), 15.7, 0.12, -0.6)
fx(whoosh(), 18.1, 0.45); fx(spark_burst(8, 84), 18.3, 0.4)
fx(scratch(1.25), 18.35, 0.38); fx(scratch(1.6), 19.85, 0.4)
fx(sting(), 21.62, 0.16); fx(pop(500), 21.75, 0.35, 0.4); fx(pop(420), 21.85, 0.3, -0.4)
fx(whoosh(0.5), 23.05, 0.45)
for i in range(6): fx(step(0.5), 23.2 + i * 0.2, 0.35, 0.5)
fx(bark(), 23.95, 0.35, 0.4); fx(bark(), 24.22, 0.3, 0.4)
fx(spark_burst(6, 90), 26.05, 0.35); fx(bark(), 26.2, 0.3, 0.2); fx(bark(), 26.5, 0.25, 0.2)
fx(whoosh(), 27.35, 0.45); fx(pop(900), 27.6, 0.3)
for n in range(10):
    at = 27.45 + n / 3.8
    if at < 30.0: fx(step(0.9), at, 0.5, np.sin(n) * 0.3)
# tic tac continuo, che accelera
t = 27.6; hi = True
while t < 39.0:
    if not (29.95 < t < 31.2): fx(tick(hi), t, 0.28 if t < 33.5 else 0.35)
    hi = not hi; t += np.interp(t, [27.6, 33.5, 39.0], [0.5, 0.42, 0.22])
fx(tick(True) * 2.5, 30.12, 0.6, -0.3); fx(thump(0.4, 120, 0.5), 30.12, 0.4); fx(tick(False) * 2.5, 30.9, 0.6, 0.3); fx(thump(0.4, 100, 0.5), 30.9, 0.4)
fx(whoosh(0.8), 32.0, 0.45)
fx(spark_burst(10, 86), 33.6, 0.45); fx(pageflip(), 33.6, 0.5); fx(pageflip(), 34.1, 0.4)
t = 35.15
while t < 36.1: fx(tap(), t, 0.55, 0.25); t += 1 / 3.3
fx(whoosh(), 35.95, 0.4)
t = 36.3
while t < 41.3:
    fx(heartbeat(), t, 0.7 if t < 39 else 0.9 * np.interp(t, [39, 41.3], [1, 0.3])); t += np.interp(t, [36.3, 39, 41.3], [0.85, 0.7, 0.8])
fx(lp(noise(0.8), 300) * np.exp(-tt(0.8) * 6), 39.0, 0.5)   # "stacco" quando la musica si ferma
fx(spark_burst(8, 80), 39.9, 0.45); fx(whoosh(0.5), 39.85, 0.5)
fx(whoosh(0.5), 41.4, 0.5); fx(pop(700), 41.5, 0.35, -0.5); fx(pop(800), 41.6, 0.35, 0.5)
fx(chime(1320, 1.0), 41.55, 0.25, -0.5); fx(chime(1568, 1.0), 44.65, 0.25, 0.5)
for i in range(6): fx(step(0.4), 44.8 + i * 0.4, 0.3, 0.5)
fx(bark(), 45.6, 0.2, 0.6)
fx(whoosh(), 48.55, 0.45)
fx(pop(650), 48.95, 0.4, -0.4); fx(pop(750), 49.07, 0.4, 0.4)
fx(chime(1046, 0.8), 50.55, 0.3, -0.4); fx(chime(1318, 0.8), 50.95, 0.3, 0.4); fx(pop(900), 50.3, 0.35)
fx(spark_burst(8, 90), 52.75, 0.45, 0.4); fx(pop(500), 52.75, 0.4, 0.4)
fx(whoosh(0.5), 55.35, 0.45); fx(pageflip(), 55.45, 0.55)
fx(scratch(1.9), 56.0, 0.35); fx(spark_burst(6, 84), 56.2, 0.3)
fx(spark_burst(12, 88), 57.95, 0.45)

# ------------------------------------------------------------------ VOCE + ducking + mix
w = wave.open(os.path.join(ROOT, 'audio/vo_full.wav')); vo = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768; vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
hop = 441; ev = np.sqrt(np.convolve(vo ** 2, np.ones(hop * 8) / (hop * 8), 'same'))
duck = 1 - 0.55 * np.clip(ev / 0.05, 0, 1)
duck = np.convolve(duck, np.ones(4410) / 4410, 'same')     # morbido
tm = np.arange(N) / SR
mus = 0.55 * np.interp(tm, [0, 27.0, 27.6, 39.0, 48.6, 59], [1.9, 1.9, 1.15, 1.15, 1.9, 1.9])
outL = L * duck * mus + FX_L * 0.65 + vo * 1.0
outR = R * duck * mus + FX_R * 0.65 + vo * 1.0
# un po' di "stanza" sulla musica e sugli effetti (eco corta)
for d, g in [(0.031, 0.18), (0.053, 0.12)]:
    k = int(d * SR); outL[k:] += (L[:-k] * duck[:-k] * mus[:-k] + FX_L[:-k] * 0.65) * g; outR[k:] += (R[:-k] * duck[:-k] * mus[:-k] + FX_R[:-k] * 0.65) * g * 0.9
# loudness: porta l'RMS globale a ~ -16 dBFS, poi limitatore con look-ahead (ceiling -1 dBFS)
from scipy.ndimage import maximum_filter1d, minimum_filter1d
from scipy.signal import lfilter
r0 = np.sqrt(((outL ** 2 + outR ** 2) / 2).mean()); g0 = 10 ** (-16 / 20) / r0
outL *= g0; outR *= g0
pk = maximum_filter1d(np.maximum(np.abs(outL), np.abs(outR)), int(0.005 * SR))
gain = np.minimum(1.0, 0.89 / np.maximum(pk, 1e-9))
gain = minimum_filter1d(gain, int(0.01 * SR))
rel = np.exp(-1 / (0.08 * SR)); red = lfilter([1 - rel], [1, -rel], 1 - gain); gain = np.minimum(gain, 1 - red)
la = int(0.004 * SR); gain = np.concatenate([gain[la:], np.ones(la)])
outL *= gain; outR *= gain
outL = np.clip(outL, -0.95, 0.95); outR = np.clip(outR, -0.95, 0.95)
st = np.stack([outL, outR], 1)
w = wave.open(os.path.join(ROOT, 'audio/mix.wav'), 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
def rms(a, b): s = st[int(a * SR):int(b * SR)]; return 20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-9)
print('mix ok; RMS dB  0-15:%.1f  27-39:%.1f  39-48:%.1f  48-59:%.1f  totale:%.1f' % (rms(0, 15), rms(27, 39), rms(39, 48), rms(48, 59), rms(0, 59)))
print('musica 39.05-48.7 max:', np.abs(L[int(39.05 * SR):int(48.7 * SR)]).max())
if os.environ.get('STEMS'):
    def db(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)
    for a, b in [(0, 15), (15, 27.4), (27.4, 39), (39, 48.7), (48.7, 59)]:
        i, j = int(a * SR), int(b * SR)
        print(f'{a:5.1f}-{b:5.1f}  voce {db(vo[i:j]):6.1f}  musica {db((L * duck * mus)[i:j]):6.1f}  fx {db((FX_L * 0.65)[i:j]):6.1f}')
    print('campioni clippati:', int((np.abs(st) >= 0.95).sum()))
