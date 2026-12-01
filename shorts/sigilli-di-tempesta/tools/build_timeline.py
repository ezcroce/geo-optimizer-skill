# Costruisce la traccia voce completa (audio/vo_full.wav) e data/timeline.json di "Cenere e Stelle":
#  - posizione di ogni clip nel video (180 s, 24 fps)
#  - tempi parola per parola: le pause della voce (analisi dell'inviluppo) dividono il testo in gruppi,
#    le parole si distribuiscono nei gruppi proporzionalmente alla lunghezza
#  - inviluppo della voce per ogni personaggio a 24 fps (bocca sincronizzata)
import json, os, re, wave, numpy as np
from scipy.signal import resample_poly
from vo_analyze import load, env

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SR = 44100; DUR = 68.0; FPS = 24

def load44(f):
    """carica e ricampiona a 44100 Hz mono"""
    x, sr = load(f)
    if sr != SR:
        from fractions import Fraction
        fr = Fraction(SR, sr).limit_denominator(1000)
        x = resample_poly(x, fr.numerator, fr.denominator).astype(np.float32)
    return x, SR

# (file, chi parla, inizio nel video, [taglio clip t0, t1] opzionale, testo della clip)
CLIPS = [
    ('00_narr_apertura', 'narr',    0.8,  None, "Nelle Sette Torri, al compimento dei quindici anni, ogni ragazzo disegna il proprio Sigillo. Un dono della tempesta che decide il destino. Ma quella notte, davanti a tutti, il Sigillo di Nimbo restò vuoto."),
    ('01_ragazzo',       'ragazzo', 13.6, None, "Guarda! Il suo Sigillo è vuoto! Che ridicolo!"),
    ('02_nimbo_pugni',   'nimbo',   21.2, None, "Disegnerò la tempesta più forte che sia mai esistita."),
    ('03_nimbo_sogno',   'nimbo',   26.0, None, "Nel buio della notte, Nimbo sognò una tempesta sua: non presa in prestito, ma disegnata con le sue mani."),
    ('04_abitante',      'abitante',33.0, None, "È la Regina Vortice! Scappate, scappate!"),
    ('05_nimbo_tratto',  'nimbo',   38.0, None, "Non lascerò morire nessuno. Questo… questo è il mio Tratto!"),
    ('06_bambino',       'bambino', 43.0, None, "Ci hai salvati! Grazie, Nimbo!"),
    ('07_fulvia_chi',    'fulvia',  47.0, None, "Quel Sigillo… non è segnato in nessun libro. Chi sei, ragazzo?"),
    ('08_nimbo_nome',    'nimbo',   53.0, None, "Io sono… io sono Nimbo!"),
    ('09_fulvia_invito', 'fulvia',  57.0, None, "Allora vieni con noi. Nella Compagnia del Fulmine c'è posto per i Sigilli che nessuno ha mai visto."),
]
# parole evidenziate
YEL = {'tempesta', 'tratto', 'sigillo', 'sigilli', 'nimbo', 'vortice', 'fulmini', 'fulmine', 'salvati', 'vuoto', 'disegnerò', 'mani', 'tempeste'}
BLU = {'fulvia', 'compagnia', 'fulmine'}
POP = {'tempesta', 'tratto', 'sigillo', 'sigilli', 'nimbo', 'vortice', 'compagnia', 'fulmine', 'salvati', 'vuoto'}

def spans_of(x, sr, cut):
    """gruppi di parlato: pause >= 0.34s dividono, il resto è continuo"""
    c0, c1 = cut
    seg = x[int(c0 * SR):int(c1 * SR)]
    e = env(seg, sr, 0.01); db = 20 * np.log10(e + 1e-9); thr = db.max() - 36
    sp = db > thr
    idx = np.where(sp)[0]
    if not len(idx): return []
    s0, s1 = idx[0], idx[-1]
    runs = []; i = s0
    while i <= s1:
        if sp[i]:
            j = i
            while j <= s1 and sp[j]: j += 1
            runs.append([i, j]); i = j
        else: i += 1
    # unisci i gruppi separati da pause brevi
    merged = [runs[0]]
    for a, b in runs[1:]:
        if a - merged[-1][1] < 34: merged[-1][1] = b
        else: merged.append([a, b])
    return [(r[0] / 100 + c0, r[1] / 100 + c0) for r in merged]

def words_in(text):
    return [w for w in re.findall(r"[\w'’…]+", text, flags=re.UNICODE)]

def main():
    full = np.zeros(int(SR * DUR), np.float32)
    speakers = {}
    words = []
    for f, who, at, cut, text in CLIPS:
        path = os.path.join(ROOT, 'audio/vo', f + '.wav')
        if not os.path.exists(path):
            print('MANCA', f); continue
        x, sr = load44(path); assert sr == SR
        c0, c1 = cut or (0.0, len(x) / SR)
        seg = x[int(c0 * SR):int(c1 * SR)].copy()
        fade = int(0.02 * SR)
        seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
        i0 = int(at * SR); n = min(len(seg), len(full) - i0)
        full[i0:i0 + n] += seg[:n]
        speakers.setdefault(who, np.zeros(int(SR * DUR), np.float32))[i0:i0 + n] += seg[:n]
        # parole
        wlist = words_in(text)
        spans = spans_of(x, sr, (c0, c1))
        if not spans: spans = [(c0, c1)]
        # distribuisce le parole nei gruppi proporzionalmente alla durata
        tot = sum(b - a for a, b in spans)
        k = 0
        for a, b in spans:
            share = max(1, round(len(wlist) * (b - a) / tot))
            group = wlist[k:k + share]; k += share
            chars = sum(len(w) + 1 for w in group) or 1
            tt = a
            for w in group:
                d = (b - a) * (len(w) + 1) / chars
                key = w.lower().strip('.,!?:…')
                col = 'blu' if key in BLU else ('yel' if key.rstrip('…') in {y.rstrip('…') for y in YEL} else '')
                nxt = min(b, tt + d + d)
                words.append({'w': w.upper(), 't0': round(at + tt - c0, 3), 't1': round(at + max(tt + 0.12, min(b, nxt)) - c0, 3),
                              'col': col, 'pop': bool(col) and key.rstrip('…') in POP, 'end': bool(re.search(r'[.!?…:,]$', w)), 'who': who})
                tt += d
        if k < len(wlist):
            # gruppo mancante: aggiungi in coda all'ultimo span
            a, b = spans[-1]
            for w in wlist[k:]:
                words.append({'w': w.upper(), 't0': round(at + b - 0.2 - c0, 3), 't1': round(at + b - c0, 3), 'col': '', 'pop': False, 'end': False, 'who': who})
        print(f"{f:18s} @ {at:6.1f}  fine {at + (c1 - c0):6.1f}  span {[(round(a,1), round(b,1)) for a,b in spans]}  {len(wlist)} parole")
    full *= 0.7 / (np.abs(full).max() + 1e-9)
    w = wave.open(os.path.join(ROOT, 'audio/vo_full.wav'), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(full, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
    mouths = {}
    for k, v in speakers.items():
        e = env(v, SR, 1 / FPS)
        e = e / (np.percentile(e[e > 1e-4], 95) + 1e-9) if (e > 1e-4).any() else e
        mouths[k] = [round(float(m), 2) for m in np.clip((20 * np.log10(e + 1e-4) + 30) / 30, 0, 1)]
    os.makedirs(os.path.join(ROOT, 'data'), exist_ok=True)
    json.dump({'dur': DUR, 'fps': FPS, 'words': words, 'mouth': mouths}, open(os.path.join(ROOT, 'data/timeline.json'), 'w'), ensure_ascii=False)
    print('timeline.json ok,', len(words), 'parole,', len(speakers), 'voci')

if __name__ == '__main__':
    main()
