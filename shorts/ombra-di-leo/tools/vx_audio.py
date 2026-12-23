# Colonna sonora di «IL PAESE DOVE I COMMENTI DIVENTANO REALTÀ» (tutto sintetizzato, nessun campione).
# uso: python vx_audio.py   ->  audio/vx/mix.wav
# Legge data/cues_vx.json (esportato da `M=vx node render.mjs meta ../data/cues_vx.json`):
#   cues: [{t, s, v, p, d}]   un effetto diverso per ogni apparizione magica + passi, pecore, terremoto, ruggiti...
#   mus:  [{t, m}]            fun · wonder · chaos · adventure · triumph · tension · epic_dark · hope · party · tension_soft · tag · silence
# Ogni stato musicale è generato sul proprio segmento, così può avere il suo crescendo interno.
import os, sys, json, wave, numpy as np
sys.argv = [sys.argv[0], 'vx']
import nrb_audio as NA
from nrb_audio import SR, tt, lp, hp, bp, noise, env, expdec, verb, saw, IR_ROOM, IR_HALL, IR_BIG, readwav

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
rng = np.random.default_rng(82)

def put(out, x, t):
    i = int(t * SR)
    if i >= len(out) or i + len(x) <= 0: return
    if i < 0: x = x[-i:]; i = 0
    seg = x[:len(out) - i]; out[i:i + len(seg)] += seg
def chirp(f0, f1, d, shape=1.0):
    n = tt(d); f = f0 + (f1 - f0) * (n / d) ** shape; return np.sin(2 * np.pi * np.cumsum(f) / SR)
def bell(f, d=1.2, k=3.0):
    n = tt(d); return (np.sin(2 * np.pi * f * n) + 0.5 * np.sin(2 * np.pi * 2.76 * f * n) * expdec(len(n), k * 2) + 0.25 * np.sin(2 * np.pi * 5.4 * f * n) * expdec(len(n), k * 4)) * expdec(len(n), k) * np.minimum(1, n / 0.002)
def sparkle_cloud(d, dens=30, lo=1800, hi=5200, a=0.08):
    out = np.zeros(int(d * SR) + SR)
    for k in range(int(d * dens)): put(out, bell(lo + rng.random() * (hi - lo), 0.35, 12) * a * (0.4 + rng.random() * 0.6), rng.random() * d)
    return out
def boom(d=2.5, f0=28, f1=90, k=1.6, a=1.3):
    n = tt(d); f = f0 + f1 * np.exp(-n * 8); return np.sin(2 * np.pi * np.cumsum(f) / SR) * expdec(len(n), k) * a + lp(noise(d), 500) * expdec(len(n), 7) * 0.5
def formant_voice(f0, d, vowels=((700, 1200), (500, 900)), jitter=0.02, growl=0.0):
    n = tt(d); f = f0 * (1 + jitter * np.sin(2 * np.pi * 5.5 * n)); x = saw(1, np.cumsum(f) / SR, 30)
    if growl: x = x * (1 + growl * np.sign(np.sin(2 * np.pi * 31 * n)))
    a = vowels[0]; y = bp(x, a[0] * 0.8, a[0] * 1.2) + 0.6 * bp(x, a[1] * 0.85, a[1] * 1.15)
    return y
def baa(pitch=1.0):
    d = 0.75 + rng.random() * 0.25; n = tt(d); f = (310 + 40 * rng.random()) * pitch * (1 + 0.06 * np.sin(2 * np.pi * 26 * n)) * (1 - 0.15 * n / d)
    x = saw(1, np.cumsum(f) / SR, 25); y = bp(x, 600, 1100) + 0.7 * bp(x, 1800, 2600) + 0.3 * bp(x, 2900, 3500)
    return y * env(len(n), 0.05, 0.25) * (0.8 + 0.2 * np.sin(2 * np.pi * 7 * n)) * 0.55
def roar(d=2.6, f0=62, a=1.0, far=False):
    n = tt(d); f = f0 * (1 + 0.35 * np.sin(np.pi * n / d)) * (1 + 0.04 * np.sin(2 * np.pi * 23 * n))
    x = saw(1, np.cumsum(f) / SR, 40) * (1 + 0.5 * np.sign(np.sin(2 * np.pi * 37 * n))); x = bp(x, 90, 2600) + bp(noise(d), 300, 2200) * 0.6
    x = x * np.sin(np.pi * n / d) ** 0.6 * (0.7 + 0.3 * np.sin(2 * np.pi * 4 * n))
    if far: x = lp(x, 1400)
    return norm(x, 0.9 * a)
def norm(x, p=1.0): m = np.max(np.abs(x)) or 1; return x / m * p

# ------------------------------------------------------------------ effetti sonori
def sfx(name, d=None):
    if name == 'amb_village':        # piazza al tramonto: brusio lontano, vento leggero, galline, campanella
        d = d or 40; out = bp(noise(d), 200, 1200) * 0.035 + bp(noise(d), 120, 600) * 0.03 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.09 * tt(d)))
        for k in range(int(d / 5)): put(out, formant_voice(180 + rng.random() * 80, 0.5, ((600, 1100),)) * env(int(0.5 * SR), 0.05, 0.2) * 0.012, rng.random() * (d - 1))
        for k in range(int(d / 9)): put(out, bp(chirp(900, 600, 0.18), 600, 2400) * env(int(0.18 * SR), 0.01, 0.05) * 0.05, rng.random() * (d - 1))
        return out
    if name == 'swish':              # stacco rapido d'inquadratura
        n = tt(0.35); return bp(noise(0.35), 1200, 7000) * np.sin(np.pi * n / 0.35) ** 2 * 0.35
    if name in ('whoosh', 'whoosh_big'):
        L = 0.9 if name == 'whoosh' else 1.8; n = tt(L); x = bp(noise(L), 200, 3500) * np.sin(np.pi * n / L) ** 2 * 0.55
        if name == 'whoosh_big': x += lp(noise(L), 150) * np.sin(np.pi * n / L) ** 2 * 0.6
        return x
    if name == 'notif':              # notifica del telefono: «plin-plon» brillante
        return bell(1568, 0.5, 9) * 0.25 + np.concatenate([np.zeros(int(0.09 * SR)), bell(2093, 0.45, 9) * 0.22])[:int(0.5 * SR)]
    if name == 'notif_dark':         # notifica distorta, grave
        x = np.concatenate([bell(392, 0.6, 5) * 0.3, np.zeros(1)])[:int(0.6 * SR)] + np.concatenate([np.zeros(int(0.12 * SR)), bell(370, 0.48, 5) * 0.3])[:int(0.6 * SR)]
        g = NA.sfx('glitch'); x[:len(g)] += g[:len(x)] * 0.5; return np.tanh(x * 3) * 0.3
    if name == 'notif_gold':         # notifica magica dorata
        out = np.zeros(int(1.6 * SR))
        for k, f in enumerate([1047, 1319, 1568, 2093]): put(out, bell(f, 1.0, 4) * 0.18, k * 0.07)
        return out + sparkle_cloud(1.0, 25)[:len(out)] * 0.6
    if name == 'zap':                # fulmine verde: scarica elettrica + boato
        n = tt(1.2); x = np.sign(np.sin(2 * np.pi * np.cumsum(80 + 900 * rng.random(len(n)) ** 4) / SR)) * expdec(len(n), 4)
        return bp(x, 400, 6000) * 0.25 + boom(1.6, 30, 70, 2.2, 0.9)[:len(n)] * 0.8
    if name == 'thunder_crack':
        n = tt(2.5); x = hp(noise(2.5), 600) * expdec(len(n), 9) * 0.6 + lp(noise(2.5), 300) * expdec(len(n), 1.6) * 0.8; return x
    if name in ('thunder', 'thunder_far'):
        L = 3.5; n = tt(L); k = rng.random(len(n) // 2000 + 1).repeat(2000)[:len(n)]
        x = lp(noise(L), 400 if name == 'thunder' else 220) * (0.4 + 0.6 * k) * np.minimum(1, n / (0.02 if name == 'thunder' else 0.4)) * expdec(len(n), 1.2)
        if name == 'thunder': x += hp(noise(L), 1500) * expdec(len(n), 14) * 0.5
        return x * 1.2
    if name == 'poof_big':           # apparizione magica grande: whoosh inverso + pop + scintille
        rev = (bp(noise(0.5), 500, 6000) * (tt(0.5) / 0.5) ** 3) * 0.5; pop = boom(1.0, 60, 220, 6, 0.8)
        out = np.zeros(int(2.2 * SR)); put(out, rev, 0); put(out, pop, 0.48); put(out, sparkle_cloud(1.3, 35), 0.5); return out
    if name == 'poof':               # apparizione piccola (ogni gruppo di pecore/cavalieri)
        n = tt(0.45); x = chirp(300, 1400, 0.12, 0.5); x = np.concatenate([x * env(len(x), 0.002, 0.03), np.zeros(len(n) - len(x))])
        return x * 0.25 + bp(noise(0.45), 1500, 7000) * expdec(len(n), 14) * 0.25
    if name == 'pop':
        n = tt(0.2); return chirp(500, 1200, 0.2, 0.4) * expdec(len(n), 25) * 0.4
    if name == 'pop_small':          # commento che compare (bolla)
        n = tt(0.12); f = 900 + rng.random() * 700; return np.sin(2 * np.pi * f * n * (1 + n * 4)) * expdec(len(n), 40) * 0.35
    if name == 'chirp':              # verso del draghetto: trillo acuto e simpatico
        out = np.zeros(int(1.0 * SR))
        for k in range(3): put(out, bp(chirp(1400 + k * 200, 2400 + k * 250, 0.13, 0.6), 900, 5000) * env(int(0.13 * SR), 0.01, 0.04) * 0.3, k * 0.15)
        return out
    if name in ('wings', 'wings_far'):   # battito d'ali
        d = d or 6; out = np.zeros(int(d * SR)); per = 0.16 if name == 'wings' else 0.11
        for k in range(int(d / per)):
            n = tt(per); w = bp(noise(per), 150 if name == 'wings_far' else 300, 1500) * np.sin(np.pi * n / per) ** 3 * (0.4 if name == 'wings' else 0.6)
            put(out, w * (0.7 + 0.3 * rng.random()), k * per)
        if name == 'wings_far': out = lp(out, 900) * np.minimum(1, tt(d) / 3)
        return out * env(len(out), 0.1, 0.5)
    if name == 'fire_puff':          # starnuto di fuoco del draghetto
        n = tt(0.9); return bp(noise(0.9), 300, 4000) * np.minimum(1, n / 0.03) * expdec(len(n), 4.5) * 0.7 + lp(noise(0.9), 200) * expdec(len(n), 6) * 0.5
    if name == 'boing':
        n = tt(0.5); return np.sin(2 * np.pi * np.cumsum(220 + 160 * np.sin(2 * np.pi * 9 * n) * expdec(len(n), 5)) / SR) * expdec(len(n), 6) * 0.35
    if name in ('zoom', 'zoom_hit'): # zoom improvviso sull'espressione
        n = tt(0.3); x = bp(noise(0.3), 2000, 8000) * (n / 0.3) ** 2 * 0.4
        if name == 'zoom_hit': x = np.concatenate([x, boom(1.4, 40, 120, 3, 0.9) + bell(220, 1.4, 3) * 0.2])
        return x
    if name == 'steps_run':          # corsa sul selciato
        d = d or 2; out = np.zeros(int(d * SR))
        for k in range(int(d / 0.17)): put(out, NA.step('cobble') * 1.6, k * 0.17)
        return out
    if name == 'stampede':           # cento pecore che corrono
        d = d or 3; out = lp(noise(d), 300) * 0.22 * (0.7 + 0.3 * np.sin(2 * np.pi * 7.5 * tt(d)))
        for k in range(int(d * 40)): put(out, NA.step('cobble') * (0.4 + rng.random() * 0.4), rng.random() * d)
        return out * env(len(out), 0.2, 0.6)
    if name == 'baa': return baa(0.9 + rng.random() * 0.3)
    if name == 'bonk':               # il nonno travolto: colpo buffo
        n = tt(0.5); return np.sin(2 * np.pi * np.cumsum(520 * expdec(len(n), 6) + 140) / SR) * expdec(len(n), 9) * 0.5 + lp(noise(0.5), 600) * expdec(len(n), 25) * 0.6
    if name == 'thud': return NA.sfx('thud')
    if name == 'thud_big': return boom(2.2, 26, 60, 2.0, 1.2)
    if name == 'tweet':              # uccellini che girano sopra la testa (stordito)
        out = np.zeros(int(1.6 * SR))
        for k in range(6): put(out, bell(2600 + (k % 2) * 500, 0.2, 18) * 0.12, k * 0.22)
        return out
    if name == 'rec':                # «bip» di registrazione
        return bell(880, 0.25, 14) * 0.2 + np.concatenate([np.zeros(int(0.12 * SR)), bell(1320, 0.25, 14) * 0.2])[:int(0.25 * SR)]
    if name == 'posted':             # video pubblicato: «swoosh» + ding
        out = np.zeros(int(1.2 * SR)); put(out, sfx('swish'), 0); put(out, bell(1760, 0.8, 5) * 0.25, 0.2); return out
    if name == 'splash':             # la piscina che compare: tuffo d'acqua
        n = tt(1.6); x = bp(noise(1.6), 400, 5000) * np.minimum(1, n / 0.01) * expdec(len(n), 3.5) * 0.7 + lp(noise(1.6), 250) * expdec(len(n), 5) * 0.5
        for k in range(14): put(x, np.sin(2 * np.pi * (700 + rng.random() * 900) * tt(0.08) * (1 + tt(0.08) * 8)) * expdec(int(0.08 * SR), 40) * 0.12, 0.2 + rng.random() * 1.2)
        return x
    if name == 'water':
        d = d or 10; return bp(noise(d), 600, 3000) * 0.04 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.5 * tt(d)))
    if name == 'magic_rise':         # il castello: accordo magico ascendente
        L = 2.2; n = tt(L); out = np.zeros(int((L + 1) * SR))
        for k, f in enumerate([294, 370, 440, 587, 740, 880]): put(out, bell(f, 1.6, 2.2) * 0.12, k * 0.25)
        put(out, lp(sum(saw(f * 2 ** (n / L * 0.5), n, 6) for f in (147, 220)), 1800) * (n / L) ** 2 * 0.08, 0); return out
    if name == 'rumble':             # terreno che si apre
        d = d or 2.5; n = tt(d); return lp(noise(d), 160) * 0.9 * env(len(n), 0.2, 0.5) + lp(noise(d), 900) * 0.15 * (rng.random(len(n) // 1500 + 1).repeat(1500)[:len(n)] > 0.6) * env(len(n), 0.2, 0.5)
    if name == 'impact': return boom(2.6, 30, 80, 1.6, 1.2)
    if name == 'march':              # esercito di cavalieri: passi metallici a tempo
        d = d or 10; out = np.zeros(int(d * SR))
        for k in range(int(d / 0.5)):
            for j in range(5): put(out, NA.step('steps_metal') * (0.7 + 0.3 * rng.random()), k * 0.5 + j * 0.012)
            put(out, bp(noise(0.2), 2000, 7000) * expdec(int(0.2 * SR), 20) * 0.08, k * 0.5)
        return out * env(len(out), 0.3, 0.8)
    if name == 'horn':               # corno dei cavalieri
        L = 1.8; n = tt(L); out = np.zeros(int(2.4 * SR))
        for f, t0, l in ((220, 0, 0.5), (330, 0.55, 1.2)): nn = tt(l); put(out, lp(saw(f, nn, 12), 1600) * env(len(nn), 0.05, 0.25) * 0.12, t0)
        return out
    if name == 'counter':            # contatore che sale
        d = d or 1.6; out = np.zeros(int(d * SR)); tcur = 0; g = 0.12
        while tcur < d: put(out, np.sin(2 * np.pi * 2200 * tt(0.02)) * expdec(int(0.02 * SR), 120) * 0.15, tcur); tcur += g; g = max(0.03, g * 0.9)
        return out
    if name == 'ding_big':
        out = np.zeros(int(2.0 * SR))
        for k, f in enumerate([1047, 1319, 1568]): put(out, bell(f, 1.8, 2.5) * 0.18, 0)
        return out
    if name in ('cheer', 'cheer_small'):  # folla che esulta
        d = d or 3; n = tt(d); x = bp(noise(d), 500, 3000) * 0.18 * env(len(n), 0.3, 1.0)
        for k in range(int(d * (14 if name == 'cheer' else 5))): v = formant_voice(220 + rng.random() * 250, 0.4, ((700 + rng.random() * 200, 1200),)) * env(int(0.4 * SR), 0.03, 0.15) * 0.03; put(x, v, rng.random() * (d - 0.4))
        return x * (1 if name == 'cheer' else 0.5)
    if name == 'crowd_panic':        # urla di folla in fuga
        d = d or 5; out = bp(noise(d), 600, 3500) * 0.08 * env(int(d * SR), 0.3, 1)
        for k in range(int(d * 6)):
            L = 0.5 + rng.random() * 0.5; nn = tt(L); f = (350 + rng.random() * 300) * (1 + 0.3 * nn / L)
            v = bp(saw(1, np.cumsum(f) / SR, 20), 700, 3200) * env(len(nn), 0.04, 0.2) * 0.03; put(out, v, rng.random() * (d - 1))
        return out
    if name == 'glitch': return NA.sfx('glitch')
    if name == 'wind':
        d = d or 10; n = tt(d); return bp(noise(d), 150, 1200) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.17 * n) ** 2) * 0.3 * env(len(n), 1.0, 1.0)
    if name == 'quake':              # terremoto: rombo profondo + oggetti che tremano
        d = d or 8; n = tt(d); x = lp(noise(d), 110) * 1.1 * (0.6 + 0.4 * np.sin(2 * np.pi * 1.3 * n)) * env(len(n), 1.0, 1.5)
        x += bp(noise(d), 1500, 5000) * 0.05 * (rng.random(len(n) // 900 + 1).repeat(900)[:len(n)] > 0.7) * env(len(n), 1.0, 1.5)
        return x
    if name == 'giant_rise':         # il gigante emerge da dietro le montagne
        L = 3.4; n = tt(L); return lp(noise(L), 120) * (n / L) ** 1.5 * 1.2 + lp(sum(saw(f * (1 + 0.1 * n / L), n, 8) for f in (36.7, 55)), 300) * (n / L) ** 2 * 0.3
    if name == 'roar': return roar(2.8, 58, 1.0)
    if name == 'roar_far': return roar(2.2, 180 + rng.random() * 60, 0.5, far=True)
    if name == 'giant_step':         # passo del gigante: boato + detriti
        x = boom(2.0, 24, 55, 2.2, 1.3); x += bp(noise(2.0), 800, 4000) * expdec(len(x), 6) * 0.15; return x
    if name == 'magic_gold':         # luce dorata: accordo luminoso ascendente con scintille
        L = 3.5; out = np.zeros(int((L + 1.5) * SR))
        for k, f in enumerate([587, 740, 880, 1175, 1480, 1760, 2349]): put(out, bell(f, 2.5, 1.4) * 0.11, k * 0.09)
        n = tt(L); put(out, lp(sum(saw(f, n, 6) for f in (294, 370, 440, 587)), 2400) * np.minimum(1, n / 0.4) * expdec(len(n), 0.8) * 0.03, 0)
        put(out, sparkle_cloud(L, 40), 0.1); return out
    if name == 'choir':              # coro «aah»
        d = d or 4; n = tt(d); x = sum(formant_voice(f, d, ((750, 1150),), 0.012) for f in (294, 370, 440, 587)) * 0.05
        return x * env(len(n), 0.6, 1.2)
    if name == 'sparkle': return sparkle_cloud(d or 3, 20) * 0.8
    if name == 'giant_happy':        # il gigante ride: «oh-oh-oh» profondo
        out = np.zeros(int(1.8 * SR))
        for k in range(3): v = formant_voice(85, 0.32, ((550, 850),), 0.03) * env(int(0.32 * SR), 0.03, 0.12) * 0.35; put(out, v, k * 0.38)
        return out
    if name == 'confetti':           # scoppio di coriandoli
        out = np.zeros(int(1.5 * SR)); put(out, boom(0.5, 120, 300, 12, 0.4), 0); put(out, bp(noise(1.2), 3000, 9000) * expdec(int(1.2 * SR), 3) * 0.15, 0.02); return out
    if name == 'vibrate': return NA.sfx('vibrate')
    if name == 'sting': return NA.sfx('sting') * 1.3
    if name == 'heartbeat': return NA.sfx('heartbeat', d)
    if name == 'hit': return NA.sfx('hit')
    raise KeyError(name)

# ------------------------------------------------------------------ musica d'avventura (Re maggiore / Re minore)
def pluck(f, d=0.5, k=7.0, b=0.4):
    n = tt(d); return (np.sin(2 * np.pi * f * n) + b * np.sin(2 * np.pi * 2 * f * n) * expdec(len(n), k * 2) + 0.2 * np.sin(2 * np.pi * 3 * f * n) * expdec(len(n), k * 3)) * expdec(len(n), k) * np.minimum(1, n / 0.003)
def brass(fs, d, cut=1800, a=0.05, att=0.05):
    n = tt(d); return lp(sum(saw(f * (1 + 0.003 * np.sin(2 * np.pi * (5 + i) * n)), n, 10) for i, f in enumerate(fs)), cut) * env(len(n), att, 0.15) * a
def kick(a=0.5):
    n = tt(0.4); return np.sin(2 * np.pi * np.cumsum(50 + 90 * expdec(len(n), 30)) / SR) * expdec(len(n), 8) * a
def taiko(a=0.7):
    n = tt(0.9); return (np.sin(2 * np.pi * np.cumsum(60 + 60 * expdec(len(n), 18)) / SR) * expdec(len(n), 5) + lp(noise(0.9), 400) * expdec(len(n), 14) * 0.5) * a
def hat(a=0.05):
    n = tt(0.06); return hp(noise(0.06), 7000) * expdec(len(n), 70) * a
def clap(a=0.12):
    n = tt(0.18); return bp(noise(0.18), 900, 5000) * (expdec(len(n), 30) + 0.5 * (n > 0.012) * expdec(len(n), 22)) * a
D_MAJ = {'D': [146.8, 185.0, 220.0], 'G': [196.0, 246.9, 293.7], 'A': [220.0, 277.2, 329.6], 'Bm': [246.9, 293.7, 370.0], 'Em': [164.8, 196.0, 246.9], 'F#m': [185.0, 220.0, 277.2]}
D_MIN = {'Dm': [146.8, 174.6, 220.0], 'Bb': [116.5, 146.8, 174.6], 'C': [130.8, 164.8, 196.0], 'A': [110.0, 138.6, 164.8], 'Gm': [98.0, 116.5, 146.8], 'F': [87.3, 110.0, 130.8]}

def seg_music(state, L):
    n = int(L * SR); out = np.zeros(n + 2 * SR); ti = np.arange(len(out)) / SR; grow = np.clip(ti / max(L, 0.1), 0, 1)
    if state in ('fun', 'party', 'chaos'):       # pizzicato saltellante + basso + percussioni leggere
        bpm = {'fun': 124, 'party': 132, 'chaos': 150}[state]; b = 60 / bpm; prog = ['D', 'G', 'A', 'D'] if state != 'chaos' else ['D', 'A', 'Bm', 'G']
        mel = [0, 2, 1, 2, 0, 2, 1, 2]
        for k in range(int(L / (b / 2)) + 1):
            ch = D_MAJ[prog[(k // 8) % 4]]; t0 = k * b / 2
            put(out, pluck(ch[mel[k % 8]] * 2, 0.35, 9) * 0.07, t0)
            if k % 2 == 0: put(out, pluck(ch[0] / 2, 0.45, 6, 0.6) * 0.16, t0)
            put(out, hat(0.035 if k % 2 else 0.05), t0)
            if k % 4 == 2 and state != 'fun': put(out, clap(0.1), t0)
            if k % 4 == 0: put(out, kick(0.35), t0)
        if state == 'chaos':                     # tuba buffa a salti
            for k in range(int(L / b) + 1): ch = D_MAJ[prog[(k // 4) % 4]]; put(out, brass([ch[0] / 2 if k % 2 == 0 else ch[2] / 2], b * 0.8, 900, 0.07, 0.01), k * b)
        if state == 'party':
            for k in range(int(L / (b * 4)) + 1): ch = D_MAJ[prog[k % 4]]; put(out, brass([c * 2 for c in ch], b * 3.5, 2600, 0.025), k * b * 4)
    if state == 'wonder':                        # meraviglia: pad + arpeggio di campanelle che sale
        n2 = tt(L + 1); put(out, lp(sum(saw(f, n2, 6) for f in (146.8, 220, 293.7, 370)), 1500) * np.minimum(1, n2 / 0.3) * 0.016, 0)
        for k, f in enumerate([587, 740, 880, 1175, 1480, 1760, 2349, 2960]): put(out, bell(f, 1.6, 2.5) * 0.09, k * 0.18)
    if state == 'adventure':                     # ostinato d'archi + timpani + ottoni: crescendo verso il sindaco
        b = 60 / 132; prog = ['D', 'Bm', 'G', 'A']
        for k in range(int(L / (b / 4)) + 1):
            ch = D_MAJ[prog[(k // 16) % 4]]; t0 = k * b / 4; g = 0.5 + 0.5 * grow[min(int(t0 * SR), len(grow) - 1)]
            put(out, lp(saw([ch[0], ch[0] * 2, ch[1], ch[0] * 2][k % 4], tt(b / 4), 8), 1500 + 1500 * g) * expdec(int(b / 4 * SR), 9) * 0.045 * g, t0)
        for k in range(int(L / b) + 1):
            g = 0.5 + 0.5 * grow[min(int(k * b * SR), len(grow) - 1)]
            put(out, taiko(0.45 * g if k % 2 == 0 else 0.25 * g), k * b); put(out, hat(0.04), k * b + b / 2)
        for k in range(int(L / (b * 4)) + 1): ch = D_MAJ[prog[k % 4]]; g = grow[min(int(k * b * 4 * SR), len(grow) - 1)]; put(out, brass(ch + [ch[0] * 2], b * 3.6, 2200, 0.035 * (0.4 + g)), k * b * 4)
    if state == 'triumph':                       # fanfara: «sono famoso!»
        b = 60 / 120
        for k, (ch, l) in enumerate([('D', 0.5), ('D', 0.25), ('G', 0.25), ('A', 1.0), ('D', 1.5)]):
            t0 = sum(x[1] for x in [('D', 0.5), ('D', 0.25), ('G', 0.25), ('A', 1.0), ('D', 1.5)][:k]) * b * 2
            put(out, brass([c * 2 for c in D_MAJ[ch]] + [D_MAJ[ch][0]], l * b * 2, 3000, 0.05, 0.02), t0); put(out, taiko(0.5), t0)
    if state in ('tension', 'tension_soft'):     # ostinato grave in Re minore + tremolo + riser
        b = 60 / 120; prog = ['Dm', 'Dm', 'Bb', 'A']
        for k in range(int(L / (b / 2)) + 1):
            ch = D_MIN[prog[(k // 8) % 4]]; t0 = k * b / 2; g = 0.5 + 0.5 * grow[min(int(t0 * SR), len(grow) - 1)]
            put(out, lp(saw(ch[0] / 2, tt(b / 2), 8), 600) * expdec(int(b / 2 * SR), 6) * (0.07 if state == 'tension' else 0.045) * g, t0)
            if state == 'tension_soft': put(out, np.sin(2 * np.pi * 1760 * tt(0.03)) * expdec(int(0.03 * SR), 90) * 0.04, t0)
        n2 = tt(L + 1); trem = 0.6 + 0.4 * np.sin(2 * np.pi * 9 * n2)
        put(out, lp(sum(saw(f, n2, 7) for f in (293.7, 349.2, 440)), 1800) * trem * 0.012 * np.minimum(1, n2 / max(L, 0.5)) ** 1.5 * (1 if state == 'tension' else 0.6), 0)
        if state == 'tension': put(out, NA.sfx('riser', L) * 0.8, 0)
    if state == 'epic_dark':                     # tamburi da guerra, ottoni gravi, coro scuro
        b = 60 / 100; prog = ['Dm', 'Bb', 'Gm', 'A']
        for k in range(int(L / b) + 1):
            g = 0.6 + 0.4 * grow[min(int(k * b * SR), len(grow) - 1)]
            put(out, taiko(0.6 * g if k % 4 in (0, 2) else 0.35 * g), k * b)
            if k % 4 == 3: put(out, taiko(0.3 * g), k * b + b / 2)
        for k in range(int(L / (b * 4)) + 1):
            ch = D_MIN[prog[k % 4]]; t0 = k * b * 4; put(out, brass([c / 2 for c in ch] + [ch[0]], b * 3.8, 1100, 0.07, 0.12), t0)
            put(out, sum(formant_voice(f, b * 3.8, ((600, 1000),), 0.01) for f in (ch[0], ch[1], ch[2])) * env(int(b * 3.8 * SR), 0.4, 0.4) * 0.03, t0)
    if state == 'hope':                          # speranza: archi caldi + campanelle
        n2 = tt(L + 1); put(out, lp(sum(saw(f, n2, 6) for f in (146.8, 220, 293.7, 370, 440)), 1800) * np.minimum(1, n2 / 0.8) * 0.016, 0)
        for k in range(int(L / 0.6)): put(out, bell([587, 740, 880, 1175][k % 4] * (2 if k % 8 > 4 else 1), 1.2, 3) * 0.05, k * 0.6)
    if state == 'tag':                           # stinger finale: domanda sospesa
        put(out, brass([146.8, 220, 293.7, 329.6], 2.0, 2600, 0.05, 0.01), 0); put(out, taiko(0.6), 0)
        put(out, brass([164.8, 246.9, 329.6, 370], 1.6, 2600, 0.05, 0.02), 2.2); put(out, taiko(0.5), 2.2)
    return out

def music(mus, D, duck):
    n = int(D * SR); ti = np.arange(n) / SR; out = np.zeros(n + 3 * SR)
    mus = sorted(mus, key=lambda m: m['t']) + [{'t': D + 5, 'm': 'silence'}]
    for a, b in zip(mus, mus[1:]):
        st = a['m']
        if st == 'silence': continue
        L = min(b['t'], D) - a['t']; x = seg_music(st, L)
        fo = 0.08 if b['m'] in ('silence', 'triumph', 'hope', 'epic_dark', 'wonder', 'tag') else 0.6
        ln = int((L + (0 if fo < 0.1 else fo)) * SR); x = x[:ln].copy(); fl = int(max(fo, 0.02) * SR)
        x[-fl:] *= np.linspace(1, 0, fl); fi = int(0.02 * SR); x[:fi] *= np.linspace(0, 1, fi)
        x = verb(x, IR_HALL, 0.25)[:len(x)]; put(out, x, a['t'])
    return out[:n] * duck

# ------------------------------------------------------------------ mix
def main():
    meta = json.load(open(os.path.join(ROOT, 'data', 'cues_vx.json'))); D = meta.get('DUR', 90)
    n = int(D * SR); vo = readwav(os.path.join(ROOT, 'audio', 'vx', 'vo_full.wav'))[:n]; vo = np.pad(vo, ((0, n - len(vo)), (0, 0)))
    venv = np.abs(vo).mean(1); k = int(0.05 * SR); venv = np.convolve(venv, np.ones(k) / k, 'same')
    act = (venv > 0.01).astype(float); k2 = int(0.3 * SR); act = np.convolve(act, np.ones(k2) / k2, 'same'); sp = np.clip(act * 1.6, 0, 1)
    duck = 1 - 0.8 * sp                                  # la musica scende sotto la voce ma resta energica
    mx = music(meta.get('mus', []), D, duck)
    fx = np.zeros((n + 6 * SR, 2))
    for c in meta.get('cues', []):
        try: x = sfx(c['s'], c.get('d'))
        except KeyError: print('?? sfx', c['s']); continue
        if c['s'] in ('roar', 'roar_far', 'giant_step', 'thunder', 'thunder_far', 'magic_gold', 'magic_rise', 'horn', 'choir', 'zap', 'impact', 'hit', 'sting', 'giant_happy', 'zoom_hit'): x = verb(x, IR_BIG, 0.3)
        elif c['s'] in ('poof_big', 'splash', 'notif_gold', 'ding_big', 'cheer', 'baa'): x = verb(x, IR_HALL, 0.18)
        if c.get('d') and c['s'] in ('amb_village', 'steps_run', 'stampede', 'water', 'march', 'counter', 'wind', 'quake', 'crowd_panic', 'cheer', 'cheer_small', 'heartbeat', 'wings', 'wings_far', 'sparkle', 'choir', 'rumble'):
            L = int(c['d'] * SR); x = x[:L] * env(min(L, len(x)), 0.05, 0.3)
        x = x * c.get('v', 1); p = c.get('p', 0); i = int(c['t'] * SR)
        seg = x[:len(fx) - i]; fx[i:i + len(seg), 0] += seg * np.sqrt((1 - p) / 2) * 1.3; fx[i:i + len(seg), 1] += seg * np.sqrt((1 + p) / 2) * 1.3
    fx = fx[:n]
    fxd = fx * (1 - 0.78 * sp)[:, None]
    bed = np.stack([mx, mx * 0.97], 1) * 1.0 + fxd * 0.8
    bed_hp = np.stack([hp(bed[:, 0], 160, 4), hp(bed[:, 1], 160, 4)], 1)
    bed = bed * (1 - sp[:, None]) + bed_hp * sp[:, None] * 0.8
    TL = json.load(open(os.path.join(ROOT, 'data', 'timeline_vx.json')))['lines']
    vb, bb = bp(vo.mean(1), 300, 3400), bp(bed.mean(1), 300, 3400)
    for i, l in enumerate(TL):
        a0, a1 = int(l['t0'] * SR), int(l['t1'] * SR)
        snr = 20 * np.log10(np.sqrt(np.mean(vb[a0:a1] ** 2)) / max(1e-6, np.sqrt(np.mean(bb[a0:a1] ** 2))))
        if snr < 9: print(f'  !! battuta {i} ({l["t0"]}s) snr {snr:.1f} dB')
    mix = vo * 1.0 + bed
    mix = np.tanh(mix * 1.2) / np.tanh(1.2)
    mix = mix / max(1e-6, np.max(np.abs(mix))) * 0.93
    out = os.path.join(ROOT, 'audio', 'vx', 'mix.wav')
    with wave.open(out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
    print('ok', out, f'{D}s', 'rms vo', np.sqrt(np.mean(vo ** 2)).round(4), 'rms mix', np.sqrt(np.mean(mix ** 2)).round(4))

if __name__ == '__main__': main()
