# Colonna sonora di «L'ANOMALIA» (anime fantasy 3D, tutto sintetizzato, nessun campione). Derivata da ps_audio.py.
# uso: python ano_audio.py N   ->  audio/ano/mix_N.wav
# Legge data/cues_anoN.json (esportato da `M=anoN node render.mjs meta ../data/cues_anoN.json`),
# audio/ano/vo_N.wav e data/timeline_anoN.json. Musica orchestrale epica («boss»: tamburi di guerra, ottoni, coro scuro),
# tensione, meraviglia, speranza e lo stinger finale; suoni fantasy: magia, spade, ruggiti, terremoti, porte di pietra, level up.
import os, sys, json, wave, numpy as np
EP = int(sys.argv[1]) if len(sys.argv) > 1 else 1
import vx_audio as VA
from vx_audio import put, chirp, bell, sparkle_cloud, boom, formant_voice, roar, pluck, brass, kick, taiko, hat, clap, D_MIN, D_MAJ
from nrb_audio import SR, tt, lp, hp, bp, noise, env, expdec, verb, saw, IR_ROOM, IR_HALL, IR_BIG, readwav
import nrb_audio as NA

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
rng = np.random.default_rng(286 + EP)

def square(f, n): return np.sign(np.sin(2 * np.pi * f * n))
def bitcrush(x, steps=16, hold=6):
    y = np.round(x * steps) / steps; return np.repeat(y[::hold], hold)[:len(x)]

def sfx(name, d=None):
    if name == 'type':               # tastiera meccanica: clic rapidi e irregolari
        d = d or 1.0; out = np.zeros(int((d + 0.2) * SR)); t = 0.0
        while t < d:
            n = tt(0.04); k = bp(noise(0.04), 2500, 7000) * expdec(len(n), 120) * (0.25 + rng.random() * 0.15)
            k += np.sin(2 * np.pi * (180 + rng.random() * 60) * n) * expdec(len(n), 90) * 0.12; put(out, k, t)
            t += 0.055 + rng.random() * 0.06
        return out
    if name == 'cmd':                # comando inviato: «invio» + doppio bip digitale + basso
        out = np.zeros(int(1.0 * SR)); n = tt(0.08)
        put(out, bp(noise(0.06), 1500, 6000) * expdec(int(0.06 * SR), 60) * 0.5, 0)
        put(out, square(1046, n) * expdec(len(n), 30) * 0.12, 0.05); put(out, square(1568, n) * expdec(len(n), 30) * 0.12, 0.13)
        put(out, boom(0.8, 45, 110, 5, 0.7), 0.05); return out
    if name == 'glitch':             # disturbo digitale breve
        L = 0.45; n = tt(L); x = bitcrush(square(220 + 600 * rng.random(), n) * 0.3 + noise(L) * 0.3, 6, 40)
        g = (rng.random(len(n) // 900 + 1) > 0.4).repeat(900)[:len(n)]; return bp(x * g, 200, 6000) * 0.5
    if name == 'glitch_loop':        # il corpo che si sgretola: ronzio digitale che sfarfalla
        d = d or 4; n = tt(d); x = bitcrush(saw(110, n, 5) * 0.3 + noise(d) * 0.25, 8, 30)
        g = 0.3 + 0.7 * (rng.random(len(n) // 2200 + 1) > 0.5).repeat(2200)[:len(n)]
        return bp(x * g, 150, 5000) * 0.35 * env(len(n), 0.1, 0.4) * (0.6 + 0.4 * n / d)
    if name in ('delete', 'delete_big'):  # cancellazione: suono che collassa in pixel + sbuffo
        L = 1.0 if name == 'delete' else 2.0; n = tt(L)
        f = 1400 * np.exp(-n * (4 if name == 'delete' else 2.2)) + 60
        x = bitcrush(square(1, n * 0 + 1) * np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 4, 20) * expdec(len(n), 3 if name == 'delete' else 1.6) * 0.18
        x += bp(noise(L), 2000, 9000) * expdec(len(n), 5) * 0.2
        if name == 'delete_big': x += boom(L, 30, 70, 1.8, 0.9)[:len(n)]
        return x
    if name == 'float':              # gravità zero: suono che sale e fluttua
        L = 2.6; n = tt(L); x = sum(np.sin(2 * np.pi * np.cumsum(f * (1 + 0.6 * n / L) * (1 + 0.01 * np.sin(2 * np.pi * 5 * n))) / SR) for f in (440, 660, 880)) / 3
        return x * env(len(n), 0.4, 1.0) * 0.18 + sparkle_cloud(L, 18)[:len(n)] * 0.6
    if name in ('shrink', 'grow'):   # rimpicciolire / ingrandire
        L = 1.2; n = tt(L); f0, f1 = (900, 1800) if name == 'shrink' else (500, 70)
        x = np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (n / L)) / SR) * env(len(n), 0.02, 0.3) * 0.28
        if name == 'grow': x += boom(L, 25, 60, 1.5, 0.9)[:len(n)]
        return x + sparkle_cloud(L, 15)[:len(n)] * 0.4
    if name == 'teleport':           # teletrasporto: «vuuum» + scintille
        L = 1.1; n = tt(L); x = bp(noise(L), 400, 5000) * (n / L) ** 2 * 0.5; x = np.concatenate([x, boom(0.6, 80, 200, 8, 0.6)])
        return x + np.pad(sparkle_cloud(1.0, 30), (0, max(0, len(x) - int(1.0 * SR))))[:len(x)] * 0.5
    if name == 'denied':             # accesso negato: buzzer digitale
        n = tt(0.7); return square(110, n) * (n < 0.3) * 0.18 + square(98, n) * (n > 0.36) * 0.18
    if name == 'lava':               # lava che ribolle: gorgoglii bassi
        d = d or 6; n = tt(d); out = lp(noise(d), 220) * 0.4
        for k in range(int(d * 5)):
            m = tt(0.15); put(out, np.sin(2 * np.pi * np.cumsum(140 + 260 * m / 0.15) / SR) * expdec(len(m), 22) * 0.2, rng.random() * (d - 0.2))
        return out * env(len(n), 0.3, 0.5)
    if name == 'lava_on':            # il pavimento si trasforma: sfrigolio + boato
        L = 1.8; n = tt(L); return hp(noise(L), 1500) * expdec(len(n), 2) * 0.3 + boom(L, 30, 80, 1.6, 1.0)[:len(n)] + sfx('glitch')[:len(n)].sum() * 0
    if name == 'sizzle':
        L = 0.8; n = tt(L); return hp(noise(L), 3000) * expdec(len(n), 4) * 0.25
    if name == 'clone':              # un clone che compare: «plop» digitale
        n = tt(0.18); f = 700 + rng.random() * 800; return square(f, n) * expdec(len(n), 30) * 0.08 + np.sin(2 * np.pi * f * 0.5 * n * (1 + n * 6)) * expdec(len(n), 25) * 0.2
    if name == 'clones':             # cinquanta cloni: raffica di «plop»
        d = d or 2; out = np.zeros(int((d + 0.3) * SR))
        for k in range(int(d * 22)): put(out, sfx('clone') * (0.4 + rng.random() * 0.4), rng.random() * d)
        return out
    if name == 'speed':              # velocità cento: sfreccio
        L = 0.7; n = tt(L); return bp(noise(L), 600, 7000) * np.sin(np.pi * n / L) ** 4 * 0.6 + np.sin(2 * np.pi * np.cumsum(300 + 900 * n / L) / SR) * np.sin(np.pi * n / L) ** 2 * 0.1
    if name == 'night':              # imposta notte: «clunk» + calo d'energia
        L = 1.6; n = tt(L); return boom(L, 40, 90, 3, 0.9)[:len(n)] + np.sin(2 * np.pi * np.cumsum(400 * np.exp(-n * 2) + 40) / SR) * expdec(len(n), 2) * 0.2
    if name == 'day':                # ritorno della luce
        L = 1.6; n = tt(L); return sum(np.sin(2 * np.pi * f * n) for f in (587, 740, 880)) / 3 * env(len(n), 0.3, 1.0) * 0.12 + sparkle_cloud(L, 20)[:len(n)] * 0.5
    if name == 'monster':            # il mostro di pixel si risveglia
        x = roar(3.2, 50, 1.1); return bitcrush(x, 10, 12) * 0.7 + x * 0.5
    if name == 'monster_step': return boom(1.8, 24, 55, 2.4, 1.2) + bitcrush(bp(noise(1.8), 300, 2000) * expdec(int(1.8 * SR), 5), 8, 20) * 0.2
    if name == 'alarm': return NA.sfx('alarm') * 0.6
    if name == 'error':              # password errata
        n = tt(0.9); return (square(330, n) * (n < 0.2) + square(262, n) * ((n > 0.25) & (n < 0.45)) + square(196, n) * (n > 0.5)) * expdec(len(n), 1.5) * 0.15
    if name == 'restore':            # ripristina: onda luminosa che sale + accordo
        L = 4.0; n = tt(L); x = lp(sum(saw(f * 2 ** (n / L), n, 6) for f in (146.8, 220, 293.7, 370)), 2600) * (n / L) ** 1.5 * 0.06
        out = np.zeros(int((L + 2) * SR)); put(out, x, 0); put(out, VA.sfx('magic_gold'), L - 0.2); put(out, sparkle_cloud(L, 30), 0.5); return out
    if name == 'hum':                # ronzio dei server nella sala segreta
        d = d or 8; n = tt(d); return (lp(saw(60, n, 4), 300) * 0.08 + bp(noise(d), 2000, 5000) * 0.015) * env(len(n), 0.5, 0.5)
    if name == 'void':               # il Vuoto: drone vuoto e lontano
        d = d or 10; n = tt(d); return (sum(np.sin(2 * np.pi * f * n) for f in (55, 82.4, 110.3)) / 3 * 0.18 + bp(noise(d), 300, 900) * 0.05) * env(len(n), 1.0, 1.0)
    if name == 'amb_night':          # paese di notte: grilli + vento
        d = d or 10; n = tt(d); out = VA.sfx('wind', d) * 0.5
        for k in range(int(d * 2)): m = tt(0.25); put(out, np.sin(2 * np.pi * 4200 * m) * (np.sin(2 * np.pi * 30 * m) > 0) * env(len(m), 0.02, 0.1) * 0.03, rng.random() * (d - 0.3))
        return out
    if name == 'phone_crack':        # schermo del telefono che si crepa
        n = tt(0.4); o = hp(noise(0.4), 2500) * expdec(len(n), 18) * 0.4; b = bell(3200, 0.3, 20) * 0.1; o[:len(b)] += b[:len(o)]; return o
    if name == 'jump':               # salto da videogioco: «buiip» che sale
        n = tt(0.28); return lp(np.sign(np.sin(2 * np.pi * np.cumsum(np.linspace(260, 900, len(n))) / SR)), 3000) * expdec(len(n), 7) * 0.22
    if name == 'land':  x = boom(0.5, 60, 140, 1.0, 0.5); put(x, lp(noise(0.2), 900) * expdec(int(0.2 * SR), 20) * 0.4, 0); return x
    if name == 'levelup':            # arpeggio 8 bit maggiore
        out = np.zeros(int(0.9 * SR))
        for k, f in enumerate([523.3, 659.3, 784, 1046.5]): put(out, lp(square(f, tt(0.16)), 4000) * expdec(int(0.16 * SR), 8) * 0.16, k * 0.09)
        return out
    if name == 'coin':
        out = np.zeros(int(0.5 * SR)); put(out, square(988, tt(0.07)) * 0.14, 0); put(out, square(1319, tt(0.3)) * expdec(int(0.3 * SR), 9) * 0.14, 0.07); return out
    if name == 'ui':                 # clic dell'interfaccia
        n = tt(0.09); return np.sin(2 * np.pi * 1500 * n) * expdec(len(n), 40) * 0.4 + np.sin(2 * np.pi * 2250 * n) * expdec(len(n), 60) * 0.2
    if name == 'ui_open':
        n = tt(0.3); return lp(np.sin(2 * np.pi * np.cumsum(np.linspace(400, 1400, len(n))) / SR), 5000) * env(len(n), 0.01, 0.15) * 0.35
    if name == 'err':                # errore di sistema: doppio «bonk» digitale
        out = np.zeros(int(0.7 * SR))
        for k in range(2): put(out, lp(square(196 if k else 233, tt(0.22)), 1800) * env(int(0.22 * SR), 0.005, 0.05) * 0.3, k * 0.25)
        return out
    if name == 'err_big':            # errore grave: buzzer + distorsione
        x = sfx('err'); y = bitcrush(lp(square(110, tt(1.2)), 1200) * env(int(1.2 * SR), 0.01, 0.4) * 0.35, 8, 12); out = np.zeros(int(1.3 * SR)); put(out, y, 0); put(out, x, 0); return out
    if name == 'loading':            # caricamento: bip regolari
        d = d or 2; out = np.zeros(int(d * SR))
        for k in range(int(d / 0.25)): put(out, np.sin(2 * np.pi * 880 * tt(0.05)) * expdec(int(0.05 * SR), 30) * 0.2, k * 0.25)
        return out
    if name == 'sword':              # spada sguainata: «shiiing»
        n = tt(1.0); x = hp(noise(1.0), 3000) * expdec(len(n), 9) * 0.22
        for f in (2200, 3310, 4870): x += np.sin(2 * np.pi * f * n) * expdec(len(n), 4) * 0.08
        return x
    if name == 'spell':              # incantesimo di Luna: scintille + «fuuu» che sale
        n = tt(1.2); x = addm(bp(noise(1.2), 600, 5000) * np.sin(np.pi * n / 1.2) * 0.25, sparkle_cloud(1.2, 26) * 0.6)
        return x
    if name == 'catapult':           # il passo che lancia Nico a 20 metri: molla + fischio
        n = tt(1.4); x = np.sin(2 * np.pi * np.cumsum(np.linspace(300, 1600, len(n))) / SR) * expdec(len(n), 2) * 0.18
        return addm(x, sfx('boing') * 0.8)
    if name == 'freeze':             # schermo bloccato: ronzio + taglio
        n = tt(1.6); return bitcrush(lp(saw(60, n, 6), 900) * 0.25, 6, 30) * env(len(n), 0.005, 0.1)
    if name == 'eye':                # l'occhio digitale: drone basso che si apre
        n = tt(4.0); return lp(saw(55, n, 5) + saw(55.7, n, 5), 400) * np.minimum(1, n / 1.5) * 0.18 + bitcrush(bp(noise(4.0), 200, 1200) * 0.05, 8, 20)
    if name == 'dissolve':           # il boss che si sbriciola in particelle
        n = tt(2.2); x = bitcrush(bp(noise(2.2), 800, 6000) * np.exp(-n * 1.3) * 0.4, 6, 8)
        return addm(x, sparkle_cloud(2.2, 30) * 0.5)
    if name == 'door_big':           # porta enorme che si apre: rombo + cigolio metallico
        n = tt(4.0); g = np.asarray(NA.sfx('gate')); g = g.mean(1) if g.ndim > 1 else g; x = lp(noise(4.0), 160) * np.minimum(1, n / 0.8) * 0.6; put(x, g * 0.6, 0.2); return x
    if name == 'fall':               # caduta nel vuoto: vento che urla
        d = d or 9; n = tt(d); return bp(noise(d), 300, 2600) * (0.4 + 0.3 * np.sin(n * 2.1)) * 0.5
    if name == 'portal':             # portale magico: vortice
        n = tt(1.6); return bp(noise(1.6), 300, 2000) * np.sin(np.pi * n / 1.6) * 0.3 + np.sin(2 * np.pi * (300 + 200 * np.sin(n * 18)) * n) * np.sin(np.pi * n / 1.6) * 0.1
    try: return VA.sfx(name, d)
    except KeyError: return NA.sfx(name, d) if d else NA.sfx(name)

# ------------------------------------------------------------------ musica: riuso di vx + stato «hack» (synth arpeggiato)
def addm(a, b):
    n = max(len(a), len(b)); o = np.zeros(n); o[:len(a)] += a; o[:len(b)] += b; return o

def seg_music(state, L):
    if state == 'chip':                          # musica elettronica allegra: arpeggio 8 bit in Re maggiore + cassa in quattro
        n = int(L * SR); out = np.zeros(n + 2 * SR); b = 60 / 128; prog = ['D', 'A', 'Bm', 'G']
        for k in range(int(L / (b / 4)) + 1):
            ch = D_MAJ[prog[(k // 16) % 4]]; t0 = k * b / 4; f = [ch[0] * 2, ch[1] * 2, ch[2] * 2, ch[1] * 4][k % 4]
            put(out, lp(square(f, tt(b / 4)), 3500) * expdec(int(b / 4 * SR), 12) * 0.03, t0)
        for k in range(int(L / b) + 1):
            put(out, kick(0.35), k * b); put(out, hat(0.035), k * b + b / 2)
            if k % 2: put(out, clap(0.07), k * b)
            put(out, lp(square(D_MAJ[prog[(k // 4) % 4]][0] / 2, tt(b * 0.45)), 700) * env(int(b * 0.45 * SR), 0.005, 0.1) * 0.05, k * b); put(out, lp(square(D_MAJ[prog[(k // 4) % 4]][0], tt(b * 0.2)), 900) * env(int(b * 0.2 * SR), 0.005, 0.05) * 0.04, k * b + b * 0.5)
        return out
    if state == 'boss':                          # battaglia: tamburi di guerra, ottoni gravi, coro scuro + ostinato d'archi
        out = VA.seg_music('epic_dark', L); out = np.pad(out, (0, max(0, int((L + 2) * SR) - len(out))))
        h = VA.seg_music('tension', L); out[:min(len(h), len(out))] += h[:len(out)] * 0.6
        b = 60 / 150
        for k in range(int(L / b) + 1):
            if k % 4 in (0, 3): put(out, taiko(0.5), k * b)
        return out
    if state not in ('hack', 'hack_soft', 'finale'): return VA.seg_music(state, L)
    n = int(L * SR); out = np.zeros(n + 2 * SR); ti = np.arange(len(out)) / SR; grow = np.clip(ti / max(L, 0.1), 0, 1)
    if state in ('hack', 'hack_soft'):           # arpeggio da sintetizzatore in Re minore + cassa: inseguimenti, codici
        b = 60 / (140 if state == 'hack' else 110); prog = ['Dm', 'Bb', 'Gm', 'A']
        for k in range(int(L / (b / 4)) + 1):
            ch = D_MIN[prog[(k // 16) % 4]]; t0 = k * b / 4; g = 0.6 + 0.4 * grow[min(int(t0 * SR), len(grow) - 1)]
            f = [ch[0] * 2, ch[1] * 2, ch[2] * 2, ch[1] * 4][k % 4]
            put(out, lp(square(f, tt(b / 4)) * 0.5, 2400) * expdec(int(b / 4 * SR), 10) * 0.035 * g, t0)
        for k in range(int(L / b) + 1):
            g = 0.6 + 0.4 * grow[min(int(k * b * SR), len(grow) - 1)]
            put(out, kick(0.4 * g), k * b); put(out, hat(0.03), k * b + b / 2)
            if state == 'hack' and k % 2 == 1: put(out, clap(0.08 * g), k * b)
            put(out, lp(saw(D_MIN[prog[(k // 4) % 4]][0] / 2, tt(b * 0.9), 6), 500) * env(int(b * 0.9 * SR), 0.01, 0.2) * 0.06, k * b)
    if state == 'finale':                        # finale trionfale: fanfara + arpeggi
        out[:] += np.pad(VA.seg_music('adventure', L), (0, 0))[:len(out)]
        b = 60 / 132
        for k in range(int(L / (b * 2)) + 1): put(out, brass([c * 2 for c in D_MAJ[['D', 'G', 'Bm', 'A'][k % 4]]], b * 1.8, 3000, 0.03, 0.02), k * b * 2)
    return out

def music(mus, D, duck):
    n = int(D * SR); out = np.zeros(n + 3 * SR)
    mus = sorted(mus, key=lambda m: m['t']) + [{'t': D + 5, 'm': 'silence'}]
    for a, b in zip(mus, mus[1:]):
        st = a['m']
        if st == 'silence': continue
        L = min(b['t'], D) - a['t']
        if L <= 0.05: continue
        x = seg_music(st, L)
        fo = 0.08 if b['m'] in ('silence', 'triumph', 'hope', 'epic_dark', 'wonder', 'tag', 'finale') else 0.6
        ln = int((L + (0 if fo < 0.1 else fo)) * SR); x = x[:ln].copy(); fl = min(len(x), int(max(fo, 0.02) * SR))
        x[-fl:] *= np.linspace(1, 0, fl); fi = min(len(x), int(0.02 * SR)); x[:fi] *= np.linspace(0, 1, fi)
        x = verb(x, IR_HALL, 0.25)[:len(x)]; put(out, x, a['t'])
    return out[:n] * duck

BIG = ('err_big', 'door_big', 'eye', 'roar', 'roar_far', 'thunder', 'thunder_far', 'magic_gold', 'impact', 'hit', 'sting', 'zoom_hit', 'thud_big', 'delete_big', 'monster', 'monster_step', 'grow', 'night', 'restore', 'lava_on')
HALL = ('spell', 'portal', 'levelup', 'poof_big', 'ding_big', 'cheer', 'teleport', 'float', 'day', 'cmd')
LOOPS = ('loading', 'fall', 'wings', 'wings_far', 'amb_village', 'amb_night', 'steps_run', 'wind', 'cheer', 'cheer_small', 'heartbeat', 'sparkle', 'rumble', 'type', 'glitch_loop', 'lava', 'hum', 'void', 'clones', 'crowd_panic', 'quake', 'alarm')

def main():
    meta = json.load(open(os.path.join(ROOT, 'data', f'cues_ano{EP}.json'))); D = meta.get('DUR', 90)
    n = int(D * SR); vo = readwav(os.path.join(ROOT, 'audio', 'ano', f'vo_{EP}.wav'))[:n]; vo = np.pad(vo, ((0, n - len(vo)), (0, 0)))
    venv = np.abs(vo).mean(1); k = int(0.05 * SR); venv = np.convolve(venv, np.ones(k) / k, 'same')
    act = (venv > 0.01).astype(float); k2 = int(0.3 * SR); act = np.convolve(act, np.ones(k2) / k2, 'same'); sp = np.clip(act * 1.6, 0, 1)
    # livellamento per battuta (voci troppo basse alzate fino a +6 dB) e ducking pieno per tutta la durata di ogni battuta
    TL0 = json.load(open(os.path.join(ROOT, 'data', f'timeline_ano{EP}.json')))['lines']; win = np.zeros(n); g = np.ones(n)
    for l in TL0:
        a0, a1 = int(l['t0'] * SR), min(n, int(l['t1'] * SR) + int(0.15 * SR)); r = np.sqrt(np.mean(vo[a0:a1] ** 2)) + 1e-6
        g[a0:a1] = np.clip(0.075 / r, 0.9, 2.0); win[max(0, a0 - int(0.12 * SR)):min(n, a1 + int(0.1 * SR))] = 1
    kk = int(0.04 * SR); g = np.convolve(g, np.ones(kk) / kk, 'same'); vo = vo * g[:, None]
    kw = int(0.08 * SR); win = np.convolve(win, np.ones(kw) / kw, 'same'); sp = np.maximum(sp, win * 0.92)
    duck = 1 - 0.8 * sp
    mx = music(meta.get('mus', []), D, duck)
    fx = np.zeros((n + 8 * SR, 2)); miss = set()
    for c in meta.get('cues', []):
        try: x = sfx(c['s'], c.get('d'))
        except KeyError: miss.add(c['s']); continue
        if c['s'] in BIG: x = verb(x, IR_BIG, 0.3)
        elif c['s'] in HALL: x = verb(x, IR_HALL, 0.18)
        if c.get('d') and c['s'] in LOOPS:
            L = int(c['d'] * SR); x = x[:L] * env(min(L, len(x)), 0.05, 0.3)
        x = x * c.get('v', 1); p = c.get('p', 0); i = int(c['t'] * SR)
        if i >= len(fx): continue
        seg = x[:len(fx) - i]; fx[i:i + len(seg), 0] += seg * np.sqrt((1 - p) / 2) * 1.3; fx[i:i + len(seg), 1] += seg * np.sqrt((1 + p) / 2) * 1.3
    if miss: print('?? sfx mancanti', sorted(miss))
    fx = fx[:n]
    fxd = fx * (1 - 0.78 * sp)[:, None]
    bed = np.stack([mx, mx * 0.97], 1) * 1.0 + fxd * 0.8
    bed_hp = np.stack([hp(bed[:, 0], 160, 4), hp(bed[:, 1], 160, 4)], 1)
    bed = bed * (1 - sp[:, None]) + bed_hp * sp[:, None] * 0.8
    TL = json.load(open(os.path.join(ROOT, 'data', f'timeline_ano{EP}.json')))['lines']
    vb, bb = bp(vo.mean(1), 300, 3400), bp(bed.mean(1), 300, 3400); low = 0
    for i, l in enumerate(TL):
        a0, a1 = int(l['t0'] * SR), int(l['t1'] * SR)
        snr = 20 * np.log10(np.sqrt(np.mean(vb[a0:a1] ** 2)) / max(1e-6, np.sqrt(np.mean(bb[a0:a1] ** 2))))
        if snr < 9: print(f'  !! battuta {i} ({l["t0"]}s) snr {snr:.1f} dB'); low += 1
    mix = vo * 1.0 + bed
    mix = np.tanh(mix * 1.2) / np.tanh(1.2)
    mix = mix / max(1e-6, np.max(np.abs(mix))) * 0.93
    out = os.path.join(ROOT, 'audio', 'ano', f'mix_{EP}.wav')
    with wave.open(out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
    print('ok', out, f'{D}s', 'snr<9:', low, 'rms vo', np.sqrt(np.mean(vo ** 2)).round(4), 'rms mix', np.sqrt(np.mean(mix ** 2)).round(4))

if __name__ == '__main__': main()
