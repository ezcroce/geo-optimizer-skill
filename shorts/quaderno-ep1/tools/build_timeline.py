# Costruisce la traccia voce completa (audio/vo_full.wav) e data/timeline.json:
#  - posizione di ogni clip nel video
#  - tempi parola per parola (pause reali rilevate nell'audio + ripartizione per sillabe dentro ogni frase)
#  - inviluppo della voce a 30 fps (per la bocca sincronizzata)
import json, re, wave, os, numpy as np
from vo_analyze import load, env

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SR = 44100; DUR = 59.0; FPS = 30

# clip: (file, inizio nel video, frasi con [t0,t1] relativi alla clip, rilevati con vo_analyze.py)
CLIPS = [
    ('01', 0.05, [('Questo quaderno ha scritto una cosa…', 0.18, 2.15), ('prima che succedesse.', 2.60, 3.75)]),
    ('02', 3.90, [("Zoe l'ha trovato in soffitta.", 0.19, 1.94), ('Ogni notte,', 2.20, 2.96), ('a mezzanotte,', 3.19, 4.02), ('scrive il giorno dopo.', 4.26, 5.43)]),
    ('03', 9.50, [('Ieri ha scritto:', 0.17, 1.19), ('piove alle quindici.', 1.43, 2.64), ('E alle quindici…', 2.96, 3.98), ('è piovuto davvero.', 4.31, 5.47)]),
    ('04', 15.40, [('Ma stanotte,', 0.18, 1.04), ('la penna si muove di nuovo.', 1.39, 2.66), ('Domani, alle sedici,', 2.99, 4.15), ('Briciola scomparirà dal parco.', 4.49, 6.04)]),
    ('05', 22.10, [('Briciola!', 0.18, 0.78), ('La cagnolina di Tommaso, il suo migliore amico.', 1.10, 3.66), ('Tommaso la adora.', 4.03, 4.99)]),
    ('06', 27.50, [('Zoe non riesce a dormire.', 0.17, 1.62), ('Tic,', 2.62, 3.00), ('tac.', 3.40, 3.83), ('Mancano sedici ore.', 4.60, 5.89)]),
    ('07', 33.60, [('Il quaderno brilla…', 0.17, 1.26), ('e la penna batte da sola,', 1.59, 2.90), ('come se aspettasse una risposta.', 3.24, 4.83)]),
    ('08', 39.90, [('Zoe deve scegliere.', 0.14, 1.28), ('Dirlo a Tommaso,', 1.62, 2.61), ('rischiando di non essere creduta?', 2.91, 4.52), ('O seguire Briciola in segreto,', 4.81, 6.42), ('rischiando di farsi scoprire?', 6.65, 8.11)]),
    ('09', 48.80, [('Cosa farebbe Zoe?', 0.14, 1.20), ('Vota A o B nei commenti.', 1.48, 3.56), ('Nella parte due', 3.99, 4.92), ('scopri cosa succede!', 5.23, 6.52)]),
]
# parole chiave: giallo = mistero, azzurro = personaggi ; POP = parole importanti con "pop"
CHAR = {'zoe', 'tommaso', 'briciola'}
MYST = {'quaderno', 'succedesse', 'soffitta', 'mezzanotte', 'domani', '15:00', '16:00', 'scomparirà', 'piovuto', 'davvero', 'brilla', 'sola', 'risposta', '16', 'ore', 'segreto', 'creduta', 'scoprire', 'scegliere', 'tic,', 'tac.', '2', 'succede'}
POP = {'quaderno', 'succedesse', 'mezzanotte', '15:00', 'davvero', '16:00', 'briciola', 'scomparirà', 'tommaso', 'adora', 'tic', 'tac', '16', 'brilla', 'sola', 'scegliere', '2', 'segreto', 'zoe'}

def syl(w):
    w = w.lower(); return max(1, len(re.findall(r'[aeiouàèéìòù]+', w))) + 0.35

def display(words):
    out = []; i = 0
    while i < len(words):
        w = words[i]; lw = w.lower().strip('.,!?:…')
        prev = words[i - 1].lower() if i else ''
        if lw == 'quindici' and prev == 'alle': w = w.replace('quindici', '15:00')
        elif lw == 'sedici' and prev == 'alle': w = w.replace('sedici', '16:00')
        elif lw == 'sedici': w = w.replace('sedici', '16')
        elif lw == 'due' and prev == 'parte': w = w.replace('due', '2')
        out.append(w); i += 1
    return out

def main():
    full = np.zeros(int(SR * DUR), np.float32); words = []; phrases = []
    for f, at, ph in CLIPS:
        x, sr = load(os.path.join(ROOT, 'audio/vo', f + '.wav')); assert sr == SR
        i0 = int(at * SR); full[i0:i0 + len(x)] += x[:len(full) - i0]
        for text, a, b in ph:
            raw = text.split(); disp = display(raw)
            ws = [syl(w) for w in raw]; tot = sum(ws); t = at + a; span = b - a
            phrases.append({'t0': round(at + a, 3), 't1': round(at + b, 3), 'text': ' '.join(disp)})
            for k, (w, d) in enumerate(zip(raw, disp)):
                dt = span * ws[k] / tot
                key = d.lower().strip('.,!?:…')
                vote = text.startswith('Vota') and key in ('a', 'b')
                words.append({'w': d.upper(), 't0': round(t, 3), 't1': round(t + dt, 3),
                              'col': 'char' if key in CHAR else ('myst' if vote or key in MYST or d.lower() in MYST else ''),
                              'pop': vote or key in POP, 'end': bool(re.search(r'[.!?…:,]$', d))})
                t += dt
    # normalizza la voce a ~ -3 dBFS di picco
    full *= 0.7 / (np.abs(full).max() + 1e-9)
    w = wave.open(os.path.join(ROOT, 'audio/vo_full.wav'), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(full, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
    e = env(full, SR, 1 / FPS); e = e / (np.percentile(e, 98) + 1e-9)
    mouth = np.clip((20 * np.log10(e + 1e-4) + 30) / 30, 0, 1)   # 0..1, già "compressa"
    os.makedirs(os.path.join(ROOT, 'data'), exist_ok=True)
    json.dump({'dur': DUR, 'fps': FPS, 'words': words, 'phrases': phrases, 'mouth': [round(float(v), 3) for v in mouth]},
              open(os.path.join(ROOT, 'data/timeline.json'), 'w'), ensure_ascii=False)
    print(len(words), 'parole; ultima fine', words[-1]['t1'])

if __name__ == '__main__': main()
