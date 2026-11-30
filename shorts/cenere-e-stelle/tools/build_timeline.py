# Costruisce la traccia voce completa (audio/vo_full.wav) e data/timeline.json di "Cenere e Stelle":
#  - posizione di ogni clip nel video (180 s, 24 fps)
#  - tempi parola per parola: le pause della voce (analisi dell'inviluppo) dividono il testo in gruppi,
#    le parole si distribuiscono nei gruppi proporzionalmente alla lunghezza
#  - inviluppo della voce per ogni personaggio a 24 fps (bocca sincronizzata)
import json, os, re, wave, numpy as np
from scipy.signal import resample_poly
from vo_analyze import load, env

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SR = 44100; DUR = 180.0; FPS = 24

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
    ('00_narr_alba',    'narr',   1.0,  (0.0, 9.5),  "In Aurelia, ogni anima nasce con una Scintilla. Una fiammella di luce che si accende a quindici anni, durante la Cerimonia dell'Alba."),
    ('01_ragazzo',      'ragazzo', 10.9, None,        "Guarda, quello non ha niente! Che ridicolo!"),
    ('01b_ragazzo2',    'ragazzo', 14.0, None,        "Impossibile! Non si è mai vista una cosa del genere!"),
    ('02_ren_pugni',    'ren',    17.6, None,         "Si accenderà. Lo so."),
    ('03_ren_sogno',    'ren',    21.5, None,         "Non mi importa cosa dicono. Un giorno sarò il più forte mago di Aurelia."),
    ('04_abitante',     'abitante', 39.5, None,       "Un Divoratore d'Ombra! Scappate!"),
    ('05_ren_vincolo',  'ren',    57.0, None,         "Non lascerò morire nessuno… questo è il mio Vincolo!"),
    ('06_narr_scintilla', 'narr', 63.5, None,         "Una Scintilla… che nessuno aveva mai visto."),
    ('07_ren_ansima',   'ren',    77.0, None,         "Ho… ho fatto io questo?"),
    ('07b_bambino',     'bambino', 81.0, None,        "Ci hai salvati!"),
    ('08_ren_ricordo',  'ren',    95.0, None,         "Aspetta… chi era… la persona che mi cantava la ninna nanna?"),
    ('09_kaira_chi',    'kaira',  112.5, None,        "Quella magia… non è nei libri. Chi sei, ragazzo?"),
    ('10_brokk_aura',   'brokk',  118.0, None,        "Ha un'aura strana… ma mi piace."),
    ('11_ren_nome',     'ren',    121.5, None,        "Io sono… Ren!"),
    ('12_kaira_invito', 'kaira',  128.0, None,        "Entra nella Compagnia Cometa. Qui le Scintille strane sono benvenute."),
    ('13_ren_ci_sto',   'ren',    136.5, None,        "Se potrò diventare più forte… ci sto!"),
    ('14_vexar_tornata', 'vexar', 147.5, None,        "La Cenere è tornata… finalmente."),
    ('15_soldato',      'soldato', 150.8, None,       "Signore, la catturiamo?"),
    ('16_vexar_lasciamo', 'vexar', 153.0, None,        "No. Lasciamo che cresca. Poi la prenderò."),
    ('17_narr_finale',  'narr',   169.5, None,        "Una Scintilla grigia. Un destino dimenticato. Il viaggio comincia ora."),
]
# parole evidenziate
YEL = {'scintilla', 'cerimonia', "dell'alba", 'niente', 'ridicolo', 'impossibile', 'vincolo', 'visto', 'scintilla…', 'salvati', 'cenere', 'grigia', 'dimenticato', 'viaggio', 'divoratore', "d'ombra", 'forte'}
BLU = {'ren', 'kaira', 'brokk', 'cometa', 'compagnia', 'aurelia', 'pip'}
POP = {'scintilla', 'cerimonia', 'vincolo', 'salvati', 'cenere', 'grigia', 'viaggio', 'ren', 'cometa', 'niente', 'ridicolo', 'impossibile', 'divoratore'}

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
