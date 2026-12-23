# Costruisce la traccia voce completa (audio/vo_full.wav) e data/timeline.json:
#  - posizione di ogni clip nel video (90 s, 24 fps)
#  - tempi parola per parola (da trascrizione con timestamp, tools/asr_words.json, con correzioni del testo)
#  - inviluppo della voce per ogni personaggio a 24 fps (bocca sincronizzata)
import json, re, wave, os, numpy as np
from vo_analyze import load, env

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SR = 44100; DUR = 90.0; FPS = 24

# (file, chi parla, inizio nel video, [taglio clip t0, t1] opzionale)
CLIPS = [
    ('00_leo', 'leo', 0.15, None),
    ('01_narr', 'narr', 8.90, None),
    ('02_narr', 'narr', 15.00, None),
    ('03_narr', 'narr', 20.80, None),
    ('04_nonna', 'nonna', 30.60, None),
    ('05_nonna', 'nonna', 36.80, None),
    ('06_narr', 'narr', 46.00, (0.0, 3.92)),     # scena 6
    ('06_narr', 'narr', 52.80, (3.92, 7.34)),    # scena 7 ("E per la prima volta…")
    ('08_ombra', 'ombra', 62.20, None),
    ('09_narr', 'narr', 69.20, None),
    ('10_leo', 'leo', 78.30, None),
]
# correzioni della trascrizione automatica: (parole vecchie, parole nuove); i tempi delle nuove si ripartiscono sullo stesso intervallo
FIX = {
    '01_narr': [(['stamattina,'], ['stamattina.']), (['muoveva'], ['muoveva…'])],
    '02_narr': [(['L', "'ombra"], ["L'ombra"]), (['Ma', 'lei', 'o', 'no?'], ['Ma', 'Leo', 'no.'])],
    '03_narr': [(['toccava', 'e'], ['toccava.', 'E'])],
    '04_nonna': [(['età,'], ['età.']), (['alla', 'mezzanotte'], ['Alla', 'mezzanotte,']), (['l', "'ombra"], ["l'ombra"])],
    '05_nonna': [(['e', 'la', 'legate.'], ['la', 'lega', 'a', 'te.'])],
    '06_narr': [(['mezz', "'ora"], ["mezz'ora,"]), (['muoversi'], ['muoversi.']), (['e', 'per'], ['E', 'per']), (['volta'], ['volta,'])],
    '08_ombra': [(['robarti'], ['rubarti'])],
    '09_narr': [(['nell', "'altra"], ["nell'altra"])],
    '10_leo': [(['uno,'], ['uno:'])],
}
def apply_fix(ws, fixes):
    ws = [list(w) for w in ws]
    for old, new in fixes:
        n = len(old)
        for i in range(len(ws) - n + 1):
            if [w[0] for w in ws[i:i + n]] == old:
                a, b = ws[i][1], ws[i + n - 1][2]; L = [max(1, len(x)) for x in new]; tot = sum(L); t = a; rep = []
                for x, l in zip(new, L): d = (b - a) * l / tot; rep.append([x, round(t, 3), round(t + d, 3)]); t += d
                ws[i:i + n] = rep; break
        else: raise SystemExit(f'fix non trovato: {old}')
    return ws
YEL = {'mezzanotte', 'ombra', 'posto', 'tre', 'ore', 'attimo', 'dopo', 'sorrideva', 'tutto', 'penna', 'lui', 'successo', 'sceglie',
       'due', 'modi', 'luce', 'prezzo', "mezz'ora", 'muoversi', 'staccò', 'vita', 'minuto', 'scegliere', 'soluzioni', 'commenti', 'fermarla', 'copiava'}
BLU = {'nome', 'libera'}
POP = {'mezzanotte', 'posto', 'tre', 'attimo', 'sorrideva', 'tutto', 'lui', 'successo', 'sceglie', 'due', 'luce', 'nome', 'prezzo', "mezz'ora",
       'staccò', 'vita', 'minuto', 'scegliere', 'a', 'b', 'commenti', 'fermarla', 'una'}

def main():
    asr = json.load(open(os.path.join(HERE, 'asr_words.json')))
    full = np.zeros(int(SR * DUR), np.float32); spk = {k: np.zeros(int(SR * DUR), np.float32) for k in ('leo', 'narr', 'nonna', 'ombra')}
    words = []
    for f, who, at, cut in CLIPS:
        x, sr = load(os.path.join(ROOT, 'audio/vo', f + '.wav')); assert sr == SR
        c0, c1 = cut or (0, len(x) / SR)
        seg = x[int(c0 * SR):int(c1 * SR)].copy()
        fade = int(0.02 * SR); seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
        i0 = int(at * SR); n = min(len(seg), len(full) - i0)
        full[i0:i0 + n] += seg[:n]; spk[who][i0:i0 + n] += seg[:n]
        ws = apply_fix(asr[f + '.wav'], FIX.get(f, []))
        for k, (w, a, b) in enumerate(ws):
            if not (c0 - 0.05 <= a < c1): continue
            if a < 0.1: a = 0.12                       # il parlato inizia ~0.15 s dentro la clip
            key = w.lower().strip('.,!?:…')
            col = 'blu' if key in BLU else ('yel' if key in YEL else '')
            if f == '08_ombra' and key == 'una': col = 'yel'
            if f == '10_leo' and k > 0 and ws[k - 1][0].lower() == 'scrivi' and key == 'a': col = 'yel'
            if f == '10_leo' and key == 'b': col = 'blu'
            nxt = ws[k + 1][1] if k + 1 < len(ws) else b + 0.3
            words.append({'w': w.upper(), 't0': round(at + a - c0, 3), 't1': round(at + min(b, nxt) - c0, 3), 'col': col,
                          'pop': bool(col) and key in POP, 'end': bool(re.search(r'[.!?…:,]$', w)), 'who': who})
    full *= 0.7 / (np.abs(full).max() + 1e-9)
    w = wave.open(os.path.join(ROOT, 'audio/vo_full.wav'), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(full, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
    mouths = {}
    for k, v in spk.items():
        e = env(v, SR, 1 / FPS); e = e / (np.percentile(e[e > 1e-4], 95) + 1e-9) if (e > 1e-4).any() else e
        mouths[k] = [round(float(m), 2) for m in np.clip((20 * np.log10(e + 1e-4) + 30) / 30, 0, 1)]
    os.makedirs(os.path.join(ROOT, 'data'), exist_ok=True)
    json.dump({'dur': DUR, 'fps': FPS, 'words': words, 'mouth': mouths}, open(os.path.join(ROOT, 'data/timeline.json'), 'w'), ensure_ascii=False)
    for wd in words: print(f"{wd['t0']:6.2f} {wd['t1']:6.2f} {wd['who']:5s} {wd['col']:3s} {'*' if wd['pop'] else ' '} {wd['w']}")

if __name__ == '__main__': main()
