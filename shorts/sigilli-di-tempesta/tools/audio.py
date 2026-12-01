# Colonna sonora procedurale di "Cenere e Stelle" (numpy): orchestra epica stile anime
# (archi pizzicato, pad sintetico, coro, celesta, taiko) + effetti + voce → audio/mix.wav (180 s).
# Silenzio totale 71.3–72.2 prima dell'esplosione della Cenere.
import os, wave, numpy as np
from scipy.ndimage import maximum_filter1d, minimum_filter1d
from scipy.signal import lfilter

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SR = 44100; DUR = 68.0; N = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N); FX_L = np.zeros(N); FX_R = np.zeros(N)

def tt(d): return np.arange(int(d * SR)) / SR
def put(buf, x, at, gain=1.0):
    i = int(at * SR); M = len(buf)
    if i >= M or i + len(x) <= 0: return
    a = max(0, -i); x = x[a:]; i = max(0, i); n = min(len(x), M - i); buf[i:i + n] += x[:n] * gain
def put2(l, r, x, at, gain=1.0, pan=0.0): put(l, x, at, gain * np.sqrt(0.5 * (1 - pan))); put(r, x, at, gain * np.sqrt(0.5 * (1 + pan)))
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, fc): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** 4), len(x))
def bp(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); H = 1 / np.sqrt(1 + (f / hi) ** 4) * (1 - 1 / np.sqrt(1 + (f / lo) ** 4)); return np.fft.irfft(X * H, len(x))
def noise(d): return rng.standard_normal(int(d * SR))
def env_adsr(n, a, d, s, r, dur):
    t = np.arange(n) / SR; e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    return e * (np.clip((dur + r - t) / r, 0, 1) if r > 0 else 1)

# ------------------------------------------------------------------ strumenti
def pizz(f, vel=1.0, d=0.6):
    t = tt(d); e = np.exp(-t * 11) * np.clip(t / 0.003, 0, 1)
    x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) * np.exp(-t * 18) + 0.25 * np.sin(6 * np.pi * f * t) * np.exp(-t * 26)
    return lp(x * e, 3500) * vel
def softsynth(freqs, d, att=0.8, rel=1.0, bright=0.25, det=0.08, vib=0.12):
    t = tt(d + rel); e = env_adsr(len(t), att, 2, 0.85, rel, d); x = np.zeros_like(t)
    for f in freqs:
        for dd in (-det, 0.0, det):
            ff = f * 2 ** (dd / 12); ph = rng.random() * 6.28
            x += np.sin(2 * np.pi * ff * t + ph) + bright * 0.5 * np.sin(4 * np.pi * ff * t + ph)
    x *= 1 + vib * np.sin(2 * np.pi * 0.25 * t)
    return x * e / (len(freqs) * 3)
def choir(freqs, d, att=1.2, rel=1.4, bright=0.12):
    # coro "ah": sintesi soffusa con vibrato lento e ottave
    t = tt(d + rel); e = env_adsr(len(t), att, 2.5, 0.9, rel, d); x = np.zeros_like(t)
    for f in freqs:
        for mult, g in [(1, 1.0), (2, 0.4), (0.5, 0.5)]:
            for dd in (-0.1, 0.0, 0.1):
                ff = f * mult * 2 ** (dd / 12); ph = rng.random() * 6.28
                vibf = 1 + 0.008 * np.sin(2 * np.pi * 4.6 * t + ph)
                x += g * np.sin(2 * np.pi * ff * vibf * t + ph)
    x *= e; return x / (len(freqs) * 4)
def celesta(f, d=1.2, vel=1.0):
    t = tt(d); e = np.exp(-t * 4.5) * np.clip(t / 0.003, 0, 1)
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 9)) * e * vel
def brassish(freqs, d, att=0.25, rel=0.5):
    # fiato sintetico per gli accenti epici
    t = tt(d + rel); e = env_adsr(len(t), att, 0.6, 0.8, rel, d); x = np.zeros_like(t)
    for f in freqs:
        for h, g in [(1, 1.0), (2, 0.55), (3, 0.3), (4, 0.15)]:
            x += g * np.sin(2 * np.pi * f * h * t + rng.random() * 6.28)
    x = lp(x * e, 2600); return x / (len(freqs) * 2.4)
def thump(d=0.6, f0=70, vel=1.0):
    t = tt(d); f = f0 * (1 + 1.5 * np.exp(-t * 30)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6) * vel
def taiko(d=0.7, vel=1.0):
    t = tt(d); x = np.sin(2 * np.pi * np.cumsum(82 * (1 + 0.8 * np.exp(-t * 22))) / SR) * np.exp(-t * 7)
    x += bp(noise(d), 100, 400) * np.exp(-t * 24) * 0.7
    return lp(x * np.clip(t / 0.002, 0, 1), 900) * vel
def drone(f, d, vol=1.0):
    t = tt(d); x = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 1.5 * t + 1) + 0.3 * np.sin(2 * np.pi * f * 2.003 * t)
    return x * np.clip(t / 1.5, 0, 1) * np.clip((d - t) / 1.0, 0, 1) * vol

CH = {'F': [41, 57, 60, 65, 69], 'C': [36, 55, 60, 64, 67], 'Dm': [38, 57, 62, 65, 69], 'Bb': [34, 58, 62, 65, 70],
      'Gm': [43, 55, 58, 62, 67], 'A': [45, 57, 61, 64, 69], 'Am': [45, 57, 60, 64, 69], 'G': [43, 55, 59, 62, 67],
      'Em': [40, 52, 59, 64, 67], 'Eb': [39, 55, 58, 62, 65], 'D': [38, 50, 57, 62, 66]}
BEAT = 60 / 96                                   # 96 bpm

def section(t0, t1, prog, vol=1.0, bright=0.25, pizz_pat=(0, 2, 1, 3), div=2, bass=True, cel=False, cres=None,
            synth=1.0, cho=0.0, brass=0.0, drum=None, pan_cho=0.0):
    bar = BEAT * 4; t = t0; k = 0
    while t < t1 - 0.05:
        ch = CH[prog[k % len(prog)]]; dur = min(bar, t1 - t)
        cv = vol * (1 if cres is None else np.interp(t, [t0, t1], cres))
        if synth > 0:
            p = softsynth([mtof(m) for m in ch[1:4]], dur, att=0.7, rel=0.9, bright=bright)
            put2(L, R, p, t, 0.16 * cv * synth, -0.25); put2(L, R, p, t + 0.013, 0.16 * cv * synth, 0.25)
        if cho > 0:
            p = choir([mtof(m) for m in ch[1:4]], dur, att=1.0, rel=1.2)
            put2(L, R, p, t, 0.10 * cv * cho, pan_cho)
        if brass > 0 and (k % 2 == 0):
            b = brassish([mtof(ch[0] + 12), mtof(ch[3]), mtof(ch[4])], min(BEAT * 2, dur), att=0.22)
            put2(L, R, b, t, 0.14 * cv * brass, 0)
        step = BEAT / div; n = int(round(dur / step))
        for i in range(n):
            m = ch[1 + pizz_pat[i % len(pizz_pat)]] + (12 if (i // len(pizz_pat)) % 2 else 0)
            put2(L, R, pizz(mtof(m), 0.9 if i % div == 0 else 0.6), t + i * step, 0.2 * cv, np.sin(i * 1.7) * 0.4)
        if bass:
            for i in range(int(round(dur / BEAT))):
                put2(L, R, pizz(mtof(ch[0] + (7 if i % 2 else 0)), 1.0, 0.7), t + i * BEAT, 0.28 * cv, 0)
        if cel:
            for i, m in enumerate([ch[4] + 12, ch[3] + 12, ch[2] + 12]): put2(L, R, celesta(mtof(m), 1.4, 0.6), t + i * BEAT * 1.33, 0.085 * cv, 0.3)
        if drum:
            pat = drum
            for i in range(int(round(dur / (BEAT / 2)))):
                tt2 = t + i * BEAT / 2
                if pat == 'march':
                    if i % 4 == 0: fx_put2(taiko(0.7, 1.0), tt2, 0.5 * cv)
                    elif i % 4 == 2: fx_put2(taiko(0.5, 0.55), tt2, 0.4 * cv)
                elif pat == 'epic':
                    if i % 8 in (0, 4): fx_put2(taiko(0.9, 1.15), tt2, 0.6 * cv)
                    if i % 8 == 6: fx_put2(taiko(0.5, 0.5), tt2, 0.45 * cv)
        t += bar; k += 1

def fx_put2(x, at, gain=1.0, pan=0.0): put2(FX_L, FX_R, x, at, gain, pan)

# ------------------------------------------------------------------ MUSIC
# ------------------------------------------------------------------ MUSIC (Sigilli di Tempesta, 68 s)
# S1 0-13: la Cerimonia — meraviglia tenera
section(0.0, 13.0, ['F', 'C', 'Dm', 'Bb'], vol=0.8, bright=0.4, div=2, cel=True, cres=[0.7, 1.0])
# S2 13-21: il Tratto Vuoto — svolta malinconica
section(13.0, 21.0, ['Dm', 'Bb', 'Gm', 'A'], vol=0.7, bright=0.3, div=3, cel=True, cres=[0.9, 0.7])
# S3 21-26: la Promessa — marcia determinata
section(21.0, 26.0, ['Bb', 'F', 'C', 'Dm'], vol=0.9, bright=0.45, div=3, cel=True, drum='march', cres=[0.8, 1.1])
# S4 26-33: il Sogno — etereo
section(26.0, 33.0, ['C', 'G', 'Am', 'F'], vol=0.75, bright=0.35, div=1, bass=False, cel=True, synth=1.2, cho=0.5)
# S5 33-38: l'Attacco — pericolo
section(33.0, 38.0, ['Dm', 'Bb', 'Gm', 'A'], vol=1.0, bright=0.18, div=4, drum='march', cres=[1.0, 1.3])
put2(L, R, drone(mtof(38), 6.0, 0.07), 33.0, 1.0, 0)
# S6 38-43: il Mio Tratto — build epica
section(38.0, 43.0, ['Gm', 'Eb', 'Bb', 'F'], vol=1.1, bright=0.4, div=4, drum='epic', cres=[1.2, 1.7], cho=0.6, brass=0.6)
# S7 43-47: i Salvati — risoluzione calda
section(43.0, 47.0, ['Bb', 'F', 'Gm', 'C'], vol=0.9, bright=0.45, div=2, cel=True, cho=0.5)
# S8 47-53: Chi sei, ragazzo? — curiosita
section(47.0, 53.0, ['Am', 'F', 'C', 'G'], vol=0.7, bright=0.4, div=2, cel=True, synth=1.0, cho=0.3)
# S9 53-57: Io sono Nimbo — fiero
section(53.0, 57.0, ['F', 'C', 'G', 'Dm'], vol=0.95, bright=0.5, div=3, cel=True, cho=0.5, brass=0.4)
# S10 57-68: la Compagnia del Fulmine — finale
section(57.0, 63.0, ['Bb', 'F', 'Gm', 'C', 'Bb', 'F', 'Eb', 'C'], vol=1.0, bright=0.5, div=3, cel=True, cho=0.8, brass=0.8, drum='epic', cres=[0.9, 1.5])
section(63.0, 68.0, ['Bb', 'F'], vol=0.8, div=1, bass=False, cel=True, cho=0.9, synth=1.2)
fo = int(1.6 * SR)
for b in (L, R): b[-fo:] *= np.linspace(1, 0.25, fo)
# ------------------------------------------------------------------ EFFETTI
def whoosh(d=0.45):
    t = tt(d); return bp(noise(d), 400, 4000) * np.sin(np.pi * t / d) ** 2 * 0.5
def swish(d=0.35):
    t = tt(d); return lp(bp(noise(d), 200, 2500), 1800) * np.sin(np.pi * t / d) ** 1.5 * 0.55
def chime(f=1046):
    t = tt(2.2); x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for a, r, k in [(1, 1, 1.6), (0.5, 2.0, 2.6), (0.3, 2.76, 3.5), (0.4, 0.5, 1.2)])
    return x * np.clip(t / 0.003, 0, 1) * 0.35
def sparkle(n=6, base=88):
    out = np.zeros(int(1.4 * SR))
    for i in range(n): put(out, celesta(mtof(base + rng.integers(0, 10)), 0.8, 0.5 + 0.5 * rng.random()), i * 0.06 + rng.random() * 0.03)
    return out
def bass_hit(d=2.2, f0=42):
    out = np.zeros(int(d * SR)); put(out, thump(d * 0.8, f0, 1.7), 0); put(out, lp(noise(d * 0.5), 150) * np.exp(-tt(d * 0.5) * 4) * 0.9, 0)
    return lp(out, 400)
def roar(d=2.0):
    # ruggito del Divoratore: saw grave modulata + growl di rumore
    t = tt(d); f = 60 * (1 + 0.25 * np.sin(2 * np.pi * 2.6 * t)) * (1 + 0.3 * np.exp(-t * 2))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.6 * np.sin(2 * ph) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 13 * t)))
    x += bp(noise(d), 150, 900) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 9 * t)))
    e = np.clip(t / 0.06, 0, 1) * np.exp(-t * 1.4)
    return lp(x * e, 1400) * 0.85
def stomp(vel=1.0): return lp(bass_hit(1.2, 55) * vel, 500)
def squeak(base=1100, d=0.16):
    t = tt(d); fr = base * (1 + 0.9 * np.sin(np.pi * t / d)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / d) * 0.5
def hiss(d=0.7, fc=4000):
    t = tt(d); return bp(noise(d), 2500, fc) * np.clip(t / 0.05, 0, 1) * np.exp(-t * 2.5) * 0.45
def flame():
    d = 1.0; t = tt(d); return lp(noise(d), 900) * np.exp(-t * 3) * 0.9 * np.clip(t / 0.03, 0, 1)
def clink():
    d = 0.4; t = tt(d); return (np.sin(2 * np.pi * 2600 * t) + 0.6 * np.sin(2 * np.pi * 3900 * t)) * np.exp(-t * 14) * 0.3
def pop(f=600):
    d = 0.18; t = tt(d); fr = f * (1 + 2 * np.exp(-t * 40)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 25) * 0.6
def heartbeat(at):
    for k, (dt, g) in enumerate([(0, 0.5), (0.18, 0.32), (1.05, 0.45), (1.23, 0.28), (2.1, 0.4), (2.28, 0.24)]):
        fx_put2(thump(0.5, 48, g), at + dt, 0.9, 0)

# rintocchi ai cambi scena
for i, c in enumerate([19, 36, 54, 90, 108, 126, 144, 162]): fx_put2(chime(1046 if i % 2 else 880), c + 0.02, 0.4, 0.4)
# whoosh transizioni
for w in [19, 36, 54, 90, 108.5, 126, 144, 162]: fx_put2(whoosh(0.5), w - 0.08, 0.5)
# S1: scintille che si accendono
for c, f in [(2.2, 92), (3.0, 89), (3.8, 95), (5.4, 87), (6.2, 90), (7.0, 84)]: fx_put2(sparkle(5, f), c, 0.35, np.sin(c) * 0.4)
fx_put2(pop(700), 10.9, 0.3, -0.3); fx_put2(pop(650), 14.0, 0.3, 0.3)
fx_put2(sparkle(4, 84), 17.9, 0.2)                      # pugno che si stringe
# S2: corsa
t = 19.4
while t < 23.8: fx_put2(bp(noise(0.06), 300, 1200) * np.exp(-tt(0.06) * 30) * 0.5, t, 0.35, 0.1); t += 0.26
fx_put2(whoosh(0.4), 23.6, 0.3)                          # arrivo sulla scogliera
fx_put2(sparkle(6, 90), 26.4, 0.3, 0.2)                  # pugni al cielo
fx_put2(squeak(1150), 27.6, 0.5, 0.35); fx_put2(sparkle(3, 96), 27.7, 0.25, 0.35)
fx_put2(squeak(900, 0.2), 28.6, 0.45, 0.3)
fx_put2(squeak(1250, 0.12), 31.4, 0.4, -0.25)            # Pip strofina il muso
# S3: bestia
fx_put2(roar(2.2), 36.6, 1.0, 0)
fx_put2(bass_hit(1.6, 50), 36.7, 0.8)
for s, g in [(41.2, 0.9), (43.4, 0.8), (45.6, 0.95), (47.8, 0.7)]: fx_put2(stomp(g), s, 1.0, np.sin(s) * 0.3)
fx_put2(sparkle(5, 74), 42.5, 0.25, -0.4); fx_put2(pop(300), 42.55, 0.3, -0.4)     # magia che rimbalza
fx_put2(sparkle(5, 70), 44.5, 0.25, 0.4); fx_put2(pop(280), 44.55, 0.3, 0.4)
fx_put2(roar(1.6), 49.5, 0.8, 0)
fx_put2(swish(0.8), 52.6, 0.5)                           # artiglio che si alza
fx_put2(bass_hit(1.4, 60), 54.15, 1.0); fx_put2(hiss(0.9), 54.2, 0.6)               # colpo che si abbatte (in S4)
# S4: Ren si para
fx_put2(swish(0.5), 54.4, 0.45); fx_put2(hiss(0.6), 54.55, 0.4)
fx_put2(flame(), 60.3, 0.7); fx_put2(sparkle(10, 82), 60.35, 0.5)                   # la Cenere si accende
fx_put2(heartbeat(66.0), 0, 0) if False else None
heartbeat(66.0); heartbeat(68.3)
# S5: esplosione
fx_put2(bass_hit(3.0, 38), 72.25, 1.2)
fx_put2(bp(noise(2.5), 800, 8000) * np.exp(-tt(2.5) * 1.8) * 0.9, 72.25, 1.0)
fx_put2(sparkle(14, 78), 72.6, 0.6)
fx_put2(whoosh(1.2), 72.2, 0.7)
fx_put2(hiss(6.0, 3000) * 0.35, 74.0, 0.5)               # pioggia di cenere
fx_put2(sparkle(8, 84), 79.0, 0.3, -0.2)
fx_put2(pop(800), 81.05, 0.3, 0.3)                       # il bambino corre
fx_put2(sparkle(6, 88), 84.5, 0.3, 0.2)
# S6: ricordo
fx_put2(whoosh(0.8), 91.8, 0.4)
fx_put2(swish(1.4), 99.6, 0.4)                           # i bordi che bruciano
fx_put2(hiss(2.5, 6000) * 0.4, 100.0, 0.4)
fx_put2(squeak(700, 0.24), 104.6, 0.5, 0.3)              # Pip tristezza
fx_put2(sparkle(4, 64), 105.4, 0.25, 0.2)
# S7: la nave
fx_put2(whoosh(1.1), 108.4, 0.7)
fx_put2(swish(0.5), 110.4, 0.5); fx_put2(bp(noise(0.5), 200, 1000) * np.exp(-tt(0.5) * 8) * 0.6, 110.55, 0.5)  # atterraggio Kaira
fx_put2(clink(), 112.8, 0.35, 0.3)                       # pugnali
fx_put2(bass_hit(1.2, 48), 116.6, 0.9); fx_put2(hiss(0.8), 116.65, 0.55)            # atterraggio Brokk
fx_put2(pop(500), 118.1, 0.3, 0.2)
fx_put2(sparkle(6, 84), 121.6, 0.3)
# S8: invito
fx_put2(sparkle(5, 86), 127.4, 0.25, -0.2)
fx_put2(sparkle(10, 88), 139.3, 0.55); fx_put2(pop(900), 139.35, 0.45)              # stretta di mano
fx_put2(squeak(1400, 0.14), 140.2, 0.4, 0.3); fx_put2(sparkle(4, 94), 140.25, 0.3, 0.3)
# S9: torre
fx_put2(sparkle(8, 80), 145.0, 0.35, 0.3)                # cannocchiale di luce
fx_put2(chime(1318), 147.6, 0.3, -0.3)
fx_put2(pop(600), 150.85, 0.3, 0.3)                      # soldato che si inginocchia
fx_put2(sparkle(6, 76), 153.1, 0.3)
for i in range(4): fx_put2(chime(1568 - i * 60) * 0.4, 158.5 + i * 0.7, 0.25, 0.2 * (1 if i % 2 else -1))  # piume
# S10: titolo
fx_put2(whoosh(0.7), 162.0, 0.5)
fx_put2(bass_hit(1.8, 44), 168.5, 1.0)                   # slam del titolo
fx_put2(bp(noise(1.2), 3000, 12000) * np.exp(-tt(1.2) * 3) * 0.5, 168.5, 0.8)
fx_put2(sparkle(12, 84), 168.6, 0.6)
fx_put2(sparkle(10, 90), 174.0, 0.5)
fx_put2(sparkle(14, 96), 176.5, 0.6)

# S10: titolo
fx_put2(whoosh(0.7), 63.0, 0.5)
fx_put2(bass_hit(1.8, 44), 63.5, 1.0)                   # slam del titolo
fx_put2(bp(noise(1.2), 3000, 12000) * np.exp(-tt(1.2) * 3) * 0.5, 63.5, 0.8)
fx_put2(sparkle(12, 84), 63.6, 0.6)
fx_put2(sparkle(10, 90), 66.0, 0.5)
# ------------------------------------------------------------------ VOICE + ducking + mix
w = wave.open(os.path.join(ROOT, 'audio/vo_full.wav')); vo = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
hop = 441; ev = np.sqrt(np.convolve(vo ** 2, np.ones(hop * 8) / (hop * 8), 'same'))
duck = 1 - 0.6 * np.clip(ev / 0.05, 0, 1); duck = np.convolve(duck, np.ones(4410) / 4410, 'same')
tm = np.arange(N) / SR
mus = 0.55 * np.interp(tm, [0, 13, 33, 38, 43, 57, 63, 68], [1.4, 1.6, 1.9, 2.2, 1.7, 2.0, 2.4, 2.2])
outL = L * duck * mus + FX_L * 0.65 + vo; outR = R * duck * mus + FX_R * 0.65 + vo
for dl, g in [(0.031, 0.16), (0.053, 0.1)]:
    k = int(dl * SR); outL[k:] += (L[:-k] * duck[:-k] * mus[:-k] + FX_L[:-k] * 0.65) * g; outR[k:] += (R[:-k] * duck[:-k] * mus[:-k] + FX_R[:-k] * 0.65) * g * 0.9
r0 = np.sqrt(((outL ** 2 + outR ** 2) / 2).mean()); g0 = 10 ** (-16 / 20) / r0; outL *= g0; outR *= g0
pk = maximum_filter1d(np.maximum(np.abs(outL), np.abs(outR)), int(0.005 * SR))
gain = minimum_filter1d(np.minimum(1.0, 0.89 / np.maximum(pk, 1e-9)), int(0.01 * SR))
rel = np.exp(-1 / (0.08 * SR)); red = lfilter([1 - rel], [1, -rel], 1 - gain); gain = np.minimum(gain, 1 - red)
la = int(0.004 * SR); gain = np.concatenate([gain[la:], np.ones(la)])
outL *= gain; outR *= gain
st = np.stack([np.clip(outL, -0.95, 0.95), np.clip(outR, -0.95, 0.95)], 1)
w = wave.open(os.path.join(ROOT, 'audio/mix.wav'), 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close()
def rms(a, b): s = st[int(a * SR):int(b * SR)]; return 20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-9)
print('mix ok; RMS dB S1:%.1f S5:%.1f S6:%.1f S10:%.1f tot:%.1f clip:%d' % (rms(0, 13), rms(33, 38), rms(38, 43), rms(57, 68), rms(0, 68), int((np.abs(st) >= 0.95).sum())))