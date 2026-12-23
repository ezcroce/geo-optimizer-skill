# Colonna sonora horror procedurale di «NON RISPONDERE AL BUIO» (nessun campione: tutto sintetizzato).
# uso: python nrb_audio.py nrb1   ->  audio/nrb1/mix.wav
# Legge data/cues_nrbN.json (esportato da `node render.mjs meta`) con:
#   cues: [{t, s, v, p, d}]  effetti sonori sincronizzati alle inquadrature (s = nome, v = volume, p = pan, d = durata)
#   mus:  [{t, m}]           stato della musica: pulse · calm · tense · dread · reveal · chase · hope · end · silence
# La musica scende automaticamente sotto la voce (ducking) e tace del tutto negli stati "silence"
# (il silenzio improvviso prima dei momenti più inquietanti).
import os, sys, json, wave, numpy as np
from scipy.signal import fftconvolve, butter, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
EP = sys.argv[1] if len(sys.argv) > 1 else 'nrb1'
SR = 44100
rng = np.random.default_rng(317)

def tt(d): return np.arange(int(d * SR)) / SR
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def noise(d): return rng.standard_normal(int(d * SR))
def env(n, a, r, d=None):
    t = np.arange(n) / SR; d = d or n / SR
    return np.clip(t / max(a, 1e-4), 0, 1) * np.clip((d - t) / max(r, 1e-4), 0, 1)
def expdec(n, k): return np.exp(-np.arange(n) / SR * k)
def norm(x, p=1.0): m = np.max(np.abs(x)) or 1; return x / m * p
def ir(d=2.2, damp=3.2, bright=5000, seed=1):
    r = np.random.default_rng(seed); n = int(d * SR)
    x = r.standard_normal(n) * np.exp(-np.arange(n) / SR * damp); x = lp(x, bright); x[:int(0.012 * SR)] *= 0.2
    return x / np.sqrt(np.sum(x ** 2))
IR_ROOM, IR_HALL, IR_BIG = ir(1.1, 5.5, 4200, 2), ir(2.4, 2.8, 5000, 3), ir(4.0, 1.5, 3800, 4)
def verb(x, kind=IR_HALL, wet=0.35):
    y = fftconvolve(x, kind)[:len(x) + len(kind)]; out = np.zeros(len(y)); out[:len(x)] += x * (1 - wet * 0.5); out += y * wet
    return out
def saw(f, t, nh=8):
    return sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, nh + 1))

# ------------------------------------------------------------------ effetti sonori
def sfx(name, d=None):
    if name == 'vibrate':            # vibrazione del telefono sul palmo
        n = tt(0.62); x = np.sign(np.sin(2 * np.pi * 168 * n)) * 0.5 + np.sin(2 * np.pi * 336 * n) * 0.3
        x = lp(x, 900) * env(len(n), 0.01, 0.03) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * n)); return x * 0.8
    if name == 'ringtone':           # suoneria: arpeggio freddo e ripetitivo
        d = d or 6; out = np.zeros(int(d * SR)); notes = [659.3, 523.3, 784.0, 523.3]
        for k in range(int(d / 0.26)):
            n = tt(0.24); f = notes[k % 4]; x = (np.sin(2 * np.pi * f * n) + 0.25 * np.sin(2 * np.pi * f * 2 * n)) * expdec(len(n), 9)
            i = int(k * 0.26 * SR); out[i:i + len(x)] += x[:len(out) - i]
        return lp(out, 3500) * env(len(out), 0.01, 0.2) * 0.5
    if name == 'msg_ping':
        n = tt(0.5); return (np.sin(2 * np.pi * 1318 * n) * expdec(len(n), 10) + 0.6 * np.sin(2 * np.pi * 1760 * n) * expdec(len(n), 12) * (n > 0.09)) * 0.5
    if name == 'click':
        n = tt(0.05); return hp(noise(0.05), 1500) * expdec(len(n), 140) * 0.8
    if name == 'beep':
        n = tt(0.11); return np.sin(2 * np.pi * 1180 * n) * env(len(n), 0.003, 0.02) * 0.4
    if name == 'beep_bad':
        n = tt(0.4); return np.sign(np.sin(2 * np.pi * 220 * n)) * env(len(n), 0.003, 0.05) * 0.18
    if name == 'static':             # disturbo della linea telefonica
        d = d or 3; x = bp(noise(d), 900, 4500) * (0.5 + 0.5 * (rng.random(int(d * SR) // 800 + 1).repeat(800)[:int(d * SR)] > 0.6))
        return x * env(len(x), 0.05, 0.3) * 0.25
    if name == 'pa_on':              # altoparlante che si accende
        n = tt(0.9); x = bp(noise(0.9), 600, 3000) * expdec(len(n), 3) * 0.4 + np.sin(2 * np.pi * 60 * n) * 0.25 * expdec(len(n), 2)
        return x
    if name in ('amb_street', 'amb_house', 'amb_forest', 'amb_lab', 'amb_room', 'amb_bed'):
        d = d or 10; n = int(d * SR); ti = np.arange(n) / SR
        if name == 'amb_street':     # vento basso, cani lontani, ronzio del lampione
            x = lp(noise(d), 260) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * ti)) * 0.5 + np.sin(2 * np.pi * 100 * ti) * 0.012
            for k in range(int(d / 9)):
                i = int((3 + k * 9 + rng.random() * 3) * SR); b = tt(0.5); bark = bp(saw(380, b, 6), 300, 1200) * env(len(b), 0.02, 0.2) * 0.05
                for j in range(2): s = i + int(j * 0.45 * SR); seg = bark[:max(0, n - s)]; x[s:s + len(seg)] += seg
        elif name == 'amb_house':    # stanza vuota: rombo, assi che si assestano
            x = lp(noise(d), 120) * 0.5 + lp(noise(d), 1800) * 0.015
            for k in range(int(d / 4)):
                i = int((1 + k * 4 + rng.random() * 3) * SR); c = creak(0.5 + rng.random() * 0.6, 0.25); seg = c[:max(0, n - i)]; x[i:i + len(seg)] += seg
        elif name == 'amb_forest':   # vento fra i rami, foglie, gufo
            x = bp(noise(d), 200, 1400) * (0.45 + 0.55 * np.abs(np.sin(2 * np.pi * 0.07 * ti))) * 0.35 + lp(noise(d), 90) * 0.4
            for k in range(int(d / 11)):
                i = int((4 + k * 11 + rng.random() * 4) * SR); h = owl(); seg = h[:max(0, n - i)]; x[i:i + len(seg)] += seg
        elif name == 'amb_lab':      # ronzio elettrico, ventilazione, gocce
            x = (np.sin(2 * np.pi * 50 * ti) * 0.05 + np.sin(2 * np.pi * 100 * ti) * 0.035 + np.sin(2 * np.pi * 150 * ti) * 0.01) + lp(noise(d), 400) * 0.18
            for k in range(int(d / 2.7)):
                i = int((0.5 + k * 2.7 + rng.random() * 2) * SR); dr = drip(); seg = dr[:max(0, n - i)]; x[i:i + len(seg)] += seg
        elif name == 'amb_bed':      # camera di notte: frigo lontano, orologio
            x = lp(noise(d), 160) * 0.25 + np.sin(2 * np.pi * 55 * ti) * 0.01
            for k in range(int(d)):
                i = int((k + 0.02) * SR); c = hp(noise(0.02), 2500) * expdec(int(0.02 * SR), 300) * 0.08; seg = c[:max(0, n - i)]; x[i:i + len(seg)] += seg
        else:                        # stanzino: aria ferma
            x = lp(noise(d), 150) * 0.4
        return x * env(n, 0.8, 1.0)
    if name in ('steps_road', 'steps_wood', 'steps_leaves', 'steps_metal', 'steps_run', 'steps_run_metal'):
        d = d or 3; per = {'steps_road': 0.52, 'steps_wood': 0.6, 'steps_leaves': 0.55, 'steps_metal': 0.55, 'steps_run': 0.21, 'steps_run_metal': 0.2}[name]
        out = np.zeros(int(d * SR) + SR)
        for k in range(int(d / per)):
            for who in range(3):     # tre persone, leggermente sfasate
                i = int((k * per + who * per * 0.31 + rng.random() * 0.03) * SR); s = step(name) * (0.7 + 0.3 * rng.random()) * (1 - who * 0.2)
                out[i:i + len(s)] += s[:len(out) - i]
        return out
    if name == 'step_above':         # passo sul soffitto: tonfo ovattato
        n = tt(0.5); x = lp(noise(0.5), 180) * expdec(len(n), 14) * 1.2 + np.sin(2 * np.pi * 52 * n) * expdec(len(n), 16) * 0.8; return x
    if name == 'creak_above': return lp(creak(1.4, 1.0), 1200) * 1.4
    if name == 'stairs_creak': return creak(1.1, 0.8)
    if name == 'door_long': return creak(2.4, 1.0, f0=95) + lp(noise(2.4), 300) * env(int(2.4 * SR), 0.1, 0.5) * 0.15
    if name == 'closet': return creak(3.4, 0.9, f0=140, rate=7)
    if name == 'gate':               # cancello di ferro: cigolio metallico acuto
        n = tt(1.5); f = 820 + 260 * np.sin(2 * np.pi * 0.7 * n) + 60 * np.sin(2 * np.pi * 13 * n)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 4 * n))); x += 0.3 * np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR)
        return bp(x, 500, 5000) * env(len(n), 0.05, 0.4) * 0.35
    if name == 'door_slam':
        n = tt(1.2); return (lp(noise(1.2), 400) * expdec(len(n), 9) * 1.5 + np.sin(2 * np.pi * 60 * n) * expdec(len(n), 7)) * 0.9
    if name == 'metal_slam':
        n = tt(2.4); x = sum(np.sin(2 * np.pi * f * n) * expdec(len(n), 2.2 + k) for k, f in enumerate([92, 233, 517, 1120, 1903])) * 0.3
        return x + lp(noise(2.4), 500) * expdec(len(n), 12) * 1.2
    if name == 'hatch':              # botola pesante di metallo che si apre
        return creak(1.6, 0.7, f0=70, rate=11) + sfx('metal_slam')[:int(1.6 * SR)] * np.linspace(0, 1, int(1.6 * SR)) ** 6
    if name == 'ladder':
        out = np.zeros(int((d or 3) * SR))
        for k in range(int((d or 3) / 0.7)):
            i = int(k * 0.7 * SR); n = tt(0.4); s = sum(np.sin(2 * np.pi * f * n) for f in [410, 950, 1630]) * expdec(len(n), 18) * 0.25; out[i:i + len(s)] += s[:len(out) - i]
        return out
    if name == 'knock_glass':        # tocchi sul vetro
        out = np.zeros(int(1.5 * SR))
        for k, ti_ in enumerate([0, 0.32, 0.64]):
            n = tt(0.15); s = (bp(noise(0.15), 1500, 5000) * 0.6 + np.sin(2 * np.pi * 2300 * n) * 0.4) * expdec(len(n), 60); i = int(ti_ * SR); out[i:i + len(s)] += s
        return out * 0.7
    if name == 'snap':               # ramo spezzato
        n = tt(0.4); return (hp(noise(0.4), 800) * expdec(len(n), 35) + lp(noise(0.4), 300) * expdec(len(n), 20) * 0.6) * 1.0
    if name == 'leaves':
        d = d or 1.5; return bp(noise(d), 1500, 7000) * env(int(d * SR), 0.2, 0.6) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3 * tt(d)))) * 0.3
    if name == 'ring_far':           # telefoni che squillano lontano fra gli alberi
        d = d or 4; out = np.zeros(int(d * SR))
        for k in range(int(d / 2.0)):
            n = tt(1.2); f = 1240 + rng.random() * 400; x = np.sin(2 * np.pi * f * n) * (np.sin(2 * np.pi * 22 * n) > 0) * env(len(n), 0.01, 0.05)
            i = int(k * 2.0 * SR + rng.random() * 0.3 * SR); seg = x[:max(0, len(out) - i)]; out[i:i + len(seg)] += seg
        return lp(out, 2500) * 0.18
    if name == 'typing':
        d = d or 2; out = np.zeros(int(d * SR))
        for k in range(int(d / 0.11)):
            i = int((k * 0.11 + rng.random() * 0.05) * SR); n = tt(0.03); s = hp(noise(0.03), 2000) * expdec(len(n), 200) * 0.35; out[i:i + len(s)] += s[:len(out) - i]
        return out
    if name == 'vhs':                # ronzio del nastro
        d = d or 4; ti = tt(d); return (hp(noise(d), 3000) * 0.05 + np.sin(2 * np.pi * 15734 / 4 * ti) * 0.004 + np.sin(2 * np.pi * 60 * ti) * 0.05) * env(len(ti), 0.05, 0.1)
    if name == 'tape_in':            # cassetta inserita nel videoregistratore
        n = tt(0.9); return lp(noise(0.9), 700) * expdec(len(n), 5) * 0.6 + hp(noise(0.9), 2000) * expdec(len(n), 60) * 0.5
    if name == 'neon':               # neon che sfarfalla
        d = d or 1.5; ti = tt(d); g = (rng.random(int(d * 30) + 1).repeat(SR // 30 + 1)[:len(ti)] > 0.45)
        return (np.sin(2 * np.pi * 100 * ti) * 0.4 + bp(noise(d), 2000, 6000) * 0.3) * g * 0.35
    if name == 'power_down':
        n = tt(1.6); f = 120 * np.exp(-n * 2.2) + 20; return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(n), 0.01, 0.6) * 0.6
    if name == 'alarm':              # allarme del laboratorio
        d = d or 4; ti = tt(d); f = 640 + 300 * (np.sin(2 * np.pi * 1.25 * ti) > 0)
        return np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.08 * env(len(ti), 0.02, 0.2)
    if name == 'chain':
        out = np.zeros(int((d or 1.4) * SR))
        for k in range(14):
            i = int(rng.random() * (len(out) - 0.2 * SR)); n = tt(0.18); f = 1800 + rng.random() * 2500
            s = (np.sin(2 * np.pi * f * n) + 0.5 * np.sin(2 * np.pi * f * 1.48 * n)) * expdec(len(n), 30) * 0.2; out[i:i + len(s)] += s
        return out
    if name == 'shutter':            # serranda d'acciaio che scende
        n = tt(1.8); x = lp(noise(1.8), 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 26 * n)) * env(len(n), 0.05, 0.05) * 0.5
        sl = sfx('metal_slam'); out = np.zeros(len(n) + len(sl)); out[:len(n)] += x; out[len(n) - 200:len(n) - 200 + len(sl)] += sl * 1.2; return out
    if name == 'whoosh':
        n = tt(0.9); x = bp(noise(0.9), 300, 3000) * np.sin(np.pi * n / 0.9) ** 2; return x * 0.5
    if name == 'wind_gust':
        n = tt(2.5); return bp(noise(2.5), 200, 1500) * np.sin(np.pi * n / 2.5) ** 2 * 0.6
    if name == 'heartbeat':
        d = d or 6; out = np.zeros(int(d * SR) + SR); per = 0.78
        for k in range(int(d / per)):
            for off, a in ((0, 1), (0.22, 0.7)):
                n = tt(0.3); s = np.sin(2 * np.pi * (48 + 30 * expdec(len(n), 30)) * n) * expdec(len(n), 14) * a
                i = int((k * per + off) * SR); out[i:i + len(s)] += s
            per = max(0.5, per * 0.985)
        return lp(out, 160) * 1.4
    if name == 'breath':             # respiro affannato (rumore filtrato con inviluppo)
        d = d or 3; out = np.zeros(int(d * SR)); per = 0.9
        for k in range(int(d / per)):
            for off, l, f in ((0, 0.35, (700, 2400)), (0.42, 0.4, (500, 1800))):
                n = tt(l); s = bp(noise(l), *f) * np.sin(np.pi * n / l) ** 1.5 * 0.35; i = int((k * per + off) * SR); out[i:i + len(s)] += s[:len(out) - i]
        return out
    if name == 'whisper':            # sussurri indistinti (voci lontane, distorte)
        d = d or 3; ti = tt(d); x = bp(noise(d), 1800, 6000) * (0.3 + 0.7 * (np.sin(2 * np.pi * 3.1 * ti) * np.sin(2 * np.pi * 0.7 * ti) > 0.1))
        return x * env(len(ti), 0.4, 0.6) * 0.18
    if name == 'distant_voices':     # voci lontane e deformate (formanti che scivolano)
        d = d or 4; ti = tt(d); f = 140 + 40 * np.sin(2 * np.pi * 0.3 * ti); x = saw(1, np.cumsum(f) / SR, 12)
        x = bp(x, 400, 1500) * (0.4 + 0.6 * (np.sin(2 * np.pi * 2.3 * ti) > 0)); return verb(x * env(len(ti), 0.6, 1.0) * 0.12, IR_BIG, 0.8)[:len(ti) + SR]
    if name == 'sting':              # "stab" di archi dissonanti
        n = tt(2.2); x = sum(saw(f * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * n + k)), n, 10) for k, f in enumerate([587.3, 622.3, 880, 932.3]))
        return lp(x, 4000) * np.minimum(1, n / 0.02) * expdec(len(n), 2.0) * 0.12
    if name == 'riser':              # crescendo prima della rivelazione
        d = d or 4; n = tt(d); f = 110 * 2 ** (n / d * 1.5); x = sum(saw(f * r, n, 6) for r in (1, 1.06, 1.5))
        return lp(x, 2500) * (n / d) ** 2.5 * 0.12 + bp(noise(d), 2000, 8000) * (n / d) ** 3 * 0.25
    if name == 'hit':                # colpo profondo (boom + sub)
        n = tt(3.0); f = 30 + 70 * np.exp(-n * 9); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * expdec(len(n), 1.4) * 1.3
        return x + lp(noise(3.0), 600) * expdec(len(n), 10) * 0.6
    if name == 'impact':             # taglio al nero
        return sfx('hit') * 1.2 + np.concatenate([sfx('sting')[:int(3.0 * SR)], np.zeros(max(0, int(3.0 * SR) - int(2.2 * SR)))])[:int(3.0 * SR)] * 0.6
    if name == 'screech':            # verso dell'Imitatore: grida sovrapposte, granulose
        n = tt(1.6); x = sum(np.sign(np.sin(2 * np.pi * np.cumsum(f0 + 90 * np.sin(2 * np.pi * 7 * n + k)) / SR)) for k, f0 in enumerate([310, 466, 690]))
        x = bp(x, 400, 5000) * (0.5 + 0.5 * rng.random(len(n)) ** 0.3) * np.sin(np.pi * n / 1.6) ** 0.7; return x * 0.13
    if name == 'glitch':
        n = tt(0.5); x = np.sign(np.sin(2 * np.pi * 90 * n)) * (rng.random(len(n) // 400 + 1).repeat(400)[:len(n)] > 0.5); return bp(x + noise(0.5) * 0.4, 300, 6000) * 0.25
    if name == 'thud':
        n = tt(0.6); return lp(noise(0.6), 250) * expdec(len(n), 12) * 1.3
    if name == 'birds':              # alba: uccelli
        d = d or 6; out = np.zeros(int(d * SR))
        for k in range(int(d * 2.2)):
            i = int(rng.random() * (len(out) - SR)); n = tt(0.15); f = 3000 + 1500 * np.sin(2 * np.pi * (6 + rng.random() * 6) * n); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * n / 0.15) * 0.05
            out[i:i + len(s)] += s
        return out * env(len(out), 1.5, 1.5)
    raise KeyError(name)

def creak(d, a=1.0, f0=110, rate=None):   # cigolio di legno (impulsi risonanti a frequenza variabile)
    n = int(d * SR); ti = np.arange(n) / SR; out = np.zeros(n); rate = rate or (14 + rng.random() * 10)
    ph, k = 0.0, 0
    fr = f0 * (1 + 0.6 * np.sin(2 * np.pi * (0.4 + rng.random() * 0.5) * ti + rng.random() * 6))
    while True:
        i = int(ph * SR)
        if i >= n: break
        imp = int(0.012 * SR); s = np.sin(2 * np.pi * fr[i] * 6 * np.arange(imp) / SR) * expdec(imp, 300) * (0.6 + 0.4 * rng.random())
        out[i:i + imp] += s[:n - i]; ph += 1 / (rate * (fr[i] / f0)); k += 1
    return bp(out, 250, 3000) * np.sin(np.pi * ti / d) ** 0.6 * a * 0.9
def owl():
    n = tt(1.4); x = np.zeros(len(n))
    for o, l in ((0, 0.35), (0.5, 0.25), (0.8, 0.5)):
        m = (n >= o) & (n < o + l); x[m] = np.sin(2 * np.pi * 390 * (n[m] - o)) * np.sin(np.pi * (n[m] - o) / l)
    return lp(x, 900) * 0.05
def drip():
    n = tt(0.2); f = 900 + 1400 * np.exp(-n * 40); return np.sin(2 * np.pi * np.cumsum(f) / SR) * expdec(len(n), 30) * 0.05
def step(kind):
    n = tt(0.3)
    if kind in ('steps_wood',): x = lp(noise(0.3), 500) * expdec(len(n), 22) + creak(0.3, 0.12, f0=150)[:len(n)]
    elif kind == 'steps_leaves': x = bp(noise(0.3), 900, 6000) * expdec(len(n), 12) * 0.6 + lp(noise(0.3), 300) * expdec(len(n), 25) * 0.5
    elif kind in ('steps_metal', 'steps_run_metal'): x = lp(noise(0.3), 700) * expdec(len(n), 25) + sum(np.sin(2 * np.pi * f * n) for f in (380, 870)) * expdec(len(n), 30) * 0.15
    else: x = bp(noise(0.3), 200, 2500) * expdec(len(n), 30) * 0.8 + bp(noise(0.3), 2500, 6000) * expdec(len(n), 45) * 0.2
    return x * 0.35

# ------------------------------------------------------------------ musica (stati)
def note(f, d, kind='pno'):
    n = tt(d)
    if kind == 'pno': x = (np.sin(2 * np.pi * f * n) + 0.4 * np.sin(2 * np.pi * 2 * f * n) * expdec(len(n), 3) + 0.15 * np.sin(2 * np.pi * 3.01 * f * n) * expdec(len(n), 6)) * expdec(len(n), 1.6)
    else: x = np.sin(2 * np.pi * f * n) * expdec(len(n), 4)
    return x * np.minimum(1, n / 0.004)
def layer(state, D):
    n = int(D * SR); ti = np.arange(n) / SR; out = np.zeros(n)
    drone = lp(saw(36.71 * (1 + 0.002 * np.sin(2 * np.pi * 0.05 * ti)), ti, 10) + saw(36.9, ti, 10) + 0.6 * saw(55.0, ti, 8), 180) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.08 * ti)) * 0.1
    if state == 'silence': return out
    if state in ('calm', 'end', 'hope'):
        out += drone * (0.55 if state != 'hope' else 0.35)
        sc = [293.7, 349.2, 440, 466.2, 554.4, 587.3, 698.5] if state != 'hope' else [293.7, 370, 440, 587.3, 740, 880]
        r = np.random.default_rng({'calm': 5, 'end': 8, 'hope': 9}[state]); tcur = 0.6
        while tcur < D - 2:
            f = sc[r.integers(len(sc))] * (2 if r.random() < 0.3 else 1); x = note(f, 3.5) * 0.06; i = int(tcur * SR); out[i:i + len(x)] += x[:n - i]
            tcur += (2.6 if state == 'calm' else 1.9) + r.random() * 1.6
        if state == 'end':
            for k, f in enumerate([293.7, 349.2, 277.2]): x = note(f, 4) * 0.12; i = int((0.4 + k * 1.1) * SR); out[i:i + len(x)] += x[:n - i]
        if state == 'hope': out += lp(sum(saw(f, ti, 5) for f in (146.8, 220, 293.7, 370)), 900) * 0.012 * (0.7 + 0.3 * np.sin(2 * np.pi * 0.1 * ti))
    if state in ('tense', 'dread', 'pulse'):
        out += drone * (0.9 if state != 'pulse' else 0.7)
        trem = 0.6 + 0.4 * np.sin(2 * np.pi * 7 * ti)
        clus = lp(sum(saw(f * (1 + 0.003 * np.sin(2 * np.pi * (4.5 + k) * ti)), ti, 7) for k, f in enumerate([146.8, 155.6, 220, 293.7])), 1600) * trem * 0.018
        if state == 'dread':
            g = 2 ** (np.minimum(ti, 20) / 20 * 0.25); clus = lp(sum(saw(f * g, ti, 7) for f in [293.7, 311.1, 440, 466.2]), 2400) * trem * 0.022 * np.minimum(1, ti / 6 + 0.4)
            out += lp(noise(D), 90) * 0.1
        out += clus
        if state == 'pulse':
            for k in range(int(D / 0.85)):
                x = np.sin(2 * np.pi * 45 * tt(0.4)) * expdec(int(0.4 * SR), 9) * 0.35; i = int(k * 0.85 * SR); out[i:i + len(x)] += x[:n - i]
        if state == 'tense':
            for k in range(int(D)):
                x = hp(noise(0.03), 3000) * expdec(int(0.03 * SR), 200) * 0.03; i = int((k + 0.5) * SR); out[i:i + len(x)] += x[:n - i]
    if state == 'reveal':
        out += drone * 1.4 + lp(noise(D), 70) * 0.2
        out += lp(sum(saw(f * (1 + 0.006 * np.sin(2 * np.pi * (5 + k) * ti)), ti, 10) for k, f in enumerate([73.4, 77.8, 110, 587.3, 622.3, 830.6])), 2600) * 0.03 * (0.8 + 0.2 * np.sin(2 * np.pi * 6 * ti))
    if state == 'chase':             # ostinato d'archi a 150 bpm + tamburi
        out += drone * 0.9; b = 60 / 150
        for k in range(int(D / (b / 4))):
            f = [73.4, 73.4, 77.8, 73.4][k % 4] * (2 if (k // 16) % 2 else 1); x = lp(saw(f, tt(b / 4), 8), 1200) * expdec(int(b / 4 * SR), 10) * 0.05
            i = int(k * b / 4 * SR); out[i:i + len(x)] += x[:n - i]
        for k in range(int(D / b)):
            nn = tt(0.35); x = np.sin(2 * np.pi * (60 + 50 * expdec(len(nn), 25)) * nn) * expdec(len(nn), 9) * (0.4 if k % 2 == 0 else 0.25); i = int(k * b * SR); out[i:i + len(x)] += x[:n - i]
        out += lp(sum(saw(f, ti, 6) for f in [293.7, 311.1]), 2000) * 0.012 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.25 * ti))
    return out

def music(mus, D, duck):
    n = int(D * SR); ti = np.arange(n) / SR; out = np.zeros(n)
    mus = sorted(mus, key=lambda m: m['t']) + [{'t': D + 5, 'm': 'silence'}]
    cache = {}
    for a, b in zip(mus, mus[1:]):
        st = a['m']
        if st == 'silence': continue
        if st not in cache: cache[st] = verb(layer(st, D), IR_HALL, 0.35)[:n]
        fi = 0.08 if st in ('reveal', 'chase') else 0.9           # le rivelazioni attaccano di colpo
        fo = 0.12 if b['m'] == 'silence' else 0.9                   # il silenzio arriva all'improvviso
        g = np.clip((ti - a['t']) / fi, 0, 1) * np.clip((b['t'] + (0 if b['m'] == 'silence' else fo) - ti) / fo, 0, 1)
        g[(ti < a['t'])] = 0
        out += cache[st] * g
    return out * duck

# ------------------------------------------------------------------ mix
def readwav(p):
    with wave.open(p) as w:
        sr, ch, nfr = w.getframerate(), w.getnchannels(), w.getnframes(); x = np.frombuffer(w.readframes(nfr), np.int16).astype(float) / 32768
    x = x.reshape(-1, ch); assert sr == SR, (p, sr)
    return x if ch == 2 else np.repeat(x, 2, axis=1)

def main():
    meta = json.load(open(os.path.join(ROOT, 'data', f'cues_{EP}.json'))); D = meta.get('DUR', 90)
    n = int(D * SR); vo = readwav(os.path.join(ROOT, 'audio', EP, 'vo_full.wav'))[:n]; vo = np.pad(vo, ((0, n - len(vo)), (0, 0)))
    venv = np.abs(vo).mean(1); k = int(0.05 * SR); venv = np.convolve(venv, np.ones(k) / k, 'same')
    act = (venv > 0.01).astype(float); k2 = int(0.35 * SR); act = np.convolve(act, np.ones(k2) / k2, 'same')
    duck = 1 - 0.86 * np.clip(act * 1.6, 0, 1)                   # la musica non copre mai la voce
    mx = music(meta.get('mus', []), D, duck)
    fx = np.zeros((n + 6 * SR, 2))
    for c in meta.get('cues', []):
        try: x = sfx(c['s'], c.get('d'))
        except KeyError: print('?? sfx', c['s']); continue
        if c['s'] in ('amb_house', 'step_above', 'creak_above', 'stairs_creak', 'door_long', 'closet', 'steps_wood'): x = verb(x, IR_ROOM, 0.3)
        elif c['s'] in ('amb_lab', 'metal_slam', 'shutter', 'steps_metal', 'steps_run_metal', 'alarm', 'pa_on', 'ladder', 'hatch', 'chain'): x = verb(x, IR_HALL, 0.35)
        elif c['s'] in ('hit', 'impact', 'sting', 'screech', 'riser', 'ring_far', 'snap'): x = verb(x, IR_BIG, 0.4)
        if c.get('d') and c['s'].startswith(('amb', 'steps', 'static', 'vhs', 'alarm', 'heartbeat', 'breath', 'whisper', 'neon')):
            L = int(c['d'] * SR); x = x[:L] * env(min(L, len(x)), 0.05, 0.25)
        x = x * c.get('v', 1); p = c.get('p', 0); i = int(c['t'] * SR)
        seg = x[:len(fx) - i]; fx[i:i + len(seg), 0] += seg * np.sqrt((1 - p) / 2) * 1.2; fx[i:i + len(seg), 1] += seg * np.sqrt((1 + p) / 2) * 1.2
    fx = fx[:n]
    # gli effetti ambientali scendono leggermente sotto la voce
    fxd = fx * (1 - 0.62 * np.clip(act * 1.6, 0, 1))[:, None]
    bed = np.stack([mx, mx * 0.97], 1) * 0.9 + fxd * 0.75
    # sotto la voce il letto perde i bassi profondi (rombo 20-150 Hz) che mascherano il parlato
    sp = np.clip(act * 1.6, 0, 1)[:, None]
    bed_hp = np.stack([hp(bed[:, 0], 160, 4), hp(bed[:, 1], 160, 4)], 1)
    bed = bed * (1 - sp) + bed_hp * sp * 0.85
    # controllo di intelligibilità per battuta (banda della voce 300-3400 Hz)
    try:
        TL = json.load(open(os.path.join(ROOT, 'data', f'timeline_{EP}.json')))['lines']
        vb, bb = bp(vo.mean(1), 300, 3400), bp(bed.mean(1), 300, 3400)
        for i, l in enumerate(TL):
            a0, a1 = int(l['t0'] * SR), int(l['t1'] * SR)
            snr = 20 * np.log10(np.sqrt(np.mean(vb[a0:a1] ** 2)) / max(1e-6, np.sqrt(np.mean(bb[a0:a1] ** 2))))
            if snr < 9: print(f'  !! battuta {i} ({l["t0"]}s) snr {snr:.1f} dB')
    except FileNotFoundError: pass
    mix = vo * 1.0 + bed
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)                      # limitatore morbido
    mix = mix / max(1e-6, np.max(np.abs(mix))) * 0.93
    out = os.path.join(ROOT, 'audio', EP, 'mix.wav')
    with wave.open(out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
    print('ok', out, f'{D}s', 'rms vo', np.sqrt(np.mean(vo ** 2)).round(4), 'rms mix', np.sqrt(np.mean(mix ** 2)).round(4))

if __name__ == '__main__': main()
