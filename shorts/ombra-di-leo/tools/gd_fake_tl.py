# Timeline provvisoria (tempi stimati dal copione) per provare i disegni di un episodio prima di avere tutte le voci.
# Uso: python gd_fake_tl.py gd2   -> data/timeline_gd2.json (viene poi sovrascritta da build_p2.py con i tempi veri)
import json, os, sys, math
from gd_script import S
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
ep = sys.argv[1]; CPS = 14.5
t = 0; lines = []; words = []
for who, text, g in S[ep]:
    if g == 'skip': continue
    t = float(g[1:]) if isinstance(g, str) else t + g
    d = max(0.6, len(text) / CPS); ws = text.split(); dt = d / len(ws)
    for i, w in enumerate(ws): words.append(dict(w=w.upper(), t0=round(t + i * dt, 2), t1=round(t + (i + 1) * dt, 2), col='', pop=False, end=w[-1] in '.!?', who=who))
    lines.append(dict(t0=round(t, 2), t1=round(t + d, 2), who=who, text=text)); t += d
spk = ['leo', 'narr', 'nonna', 'custode', 'mia', 'tommaso', 'pip', 'fuffi']
mouth = {k: [0.0] * 2160 for k in spk}
for L in lines:
    for i in range(int(L['t0'] * 24), min(2160, int(L['t1'] * 24))): mouth[L['who']][i] = round(0.5 + 0.5 * math.sin(i * 1.7), 2)
json.dump(dict(dur=90.0, fps=24, words=words, lines=lines, mouth=mouth), open(os.path.join(ROOT, f'data/timeline_{ep}.json'), 'w'))
print(ep, 'fine storia', round(t, 1), 'righe', len(lines))
