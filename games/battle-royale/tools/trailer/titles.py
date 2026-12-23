# Titoli del trailer sopra i frame: testo grande con contorno e ombra, entrata con zoom/dissolvenza,
# lampo bianco e dissolvenza al nero sui tagli, barre cinema e logo finale.
import json, os, sys, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
SRC, DST = sys.argv[1], sys.argv[2]
os.makedirs(DST, exist_ok=True)
FT = '/tmp/trailer/fontsource-luckiest-guy-5.3.0/package/files/luckiest-guy-latin-400-normal.woff'
FB = '/tmp/trailer/fontsource-bebas-neue-5.3.0/package/files/bebas-neue-latin-400-normal.woff'
sc = json.load(open(os.path.join(SRC, 'scenes.json')))
start = {}; t = 0
for s in sc: start[s['name']] = t; t += s['n']
TOTAL = t
W, H = 1280, 720
# (scena, frame d'inizio relativo, durata in frame, testo grande, sottotitolo)
CARDS = [
    ('intro', 30, 66, 'ARENA ROYALE', '3D'),
    ('bus', 8, 70, '100 GIOCATORI', 'UN SOLO VINCITORE'),
    ('jump', 10, 90, 'SALTA E PLANA', 'SCEGLI DOVE ATTERRARE'),
    ('town', 8, 82, '18 LUOGHI', 'CITTÀ, PORTI, CASTELLI'),
    ('farm', 6, 62, 'FATTORIE E DESERTI', ''),
    ('castle', 6, 62, 'NEVE E MONTAGNE', ''),
    ('combat', 8, 64, 'COMBATTI', '21 ARMI'),
    ('combat', 80, 60, 'MIRA, SPARA', 'SOPRAVVIVI'),
    ('boom', 26, 34, 'BOOM!', ''),
    ('build', 6, 74, 'COSTRUISCI', 'MURI, RAMPE, PAVIMENTI'),
    ('storm', 6, 74, 'LA TEMPESTA AVANZA', 'RESTA NELLA ZONA'),
]
END = start['end']; END_N = sc[-1]['n']

def font(path, size):
    return ImageFont.truetype(path, size)

def draw_title(im, text, sub, a, scale, y=0.72, big=86, small=46):
    if a <= 0: return
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    f = font(FT, int(big * scale)); fs = font(FB, int(small * scale))
    tw = d.textlength(text, font=f)
    x = (W - tw) / 2; yy = H * y - big * scale / 2
    # ombra morbida
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
    sd.text((x + 4, yy + 6), text, font=f, fill=(0, 0, 0, 170))
    if sub:
        sw = sd.textlength(sub, font=fs); sd.text(((W - sw) / 2 + 3, yy + big * scale + 8 + 4), sub, font=fs, fill=(0, 0, 0, 170))
    sh = sh.filter(ImageFilter.GaussianBlur(6))
    layer = Image.alpha_composite(sh, layer); d = ImageDraw.Draw(layer)
    # testo: giallo caldo con contorno scuro (stile del gioco)
    d.text((x, yy), text, font=f, fill=(255, 214, 64, 255), stroke_width=max(3, int(5 * scale)), stroke_fill=(40, 20, 70, 255))
    if sub:
        sw = d.textlength(sub, font=fs)
        d.text(((W - sw) / 2, yy + big * scale + 8), sub, font=fs, fill=(255, 255, 255, 255), stroke_width=2, stroke_fill=(30, 20, 60, 255))
    if a < 1:
        al = layer.split()[3].point(lambda v: int(v * a)); layer.putalpha(al)
    im.alpha_composite(layer)

def ease(k): k = max(0, min(1, k)); return 1 - (1 - k) ** 3

cuts = [start[s['name']] for s in sc][1:]
for i in range(TOTAL):
    p = os.path.join(SRC, f'{i:05d}.jpg')
    if not os.path.exists(p): continue
    im = Image.open(p).convert('RGBA')
    if im.size != (W, H): im = im.resize((W, H))
    # grading leggero: un filo di contrasto e saturazione, vignettatura
    for name, f0, n, text, sub in CARDS:
        rf = i - (start[name] + f0)
        if 0 <= rf < n:
            a = min(1, rf / 6) * min(1, (n - rf) / 6)
            sc_ = 1.25 - 0.25 * ease(rf / 10)
            yy = 0.5 if name == 'intro' else 0.74
            big = 120 if name == 'intro' else 86
            if name == 'boom': yy, big = 0.3, 110
            draw_title(im, text, sub, a, sc_, y=yy, big=big, small=60 if name == 'intro' else 46)
    # finale: logo + invito
    if i >= END:
        rf = i - END
        a = min(1, max(0, (rf - 6) / 10))
        dark = Image.new('RGBA', (W, H), (8, 6, 20, int(110 * a))); im.alpha_composite(dark)
        draw_title(im, 'ARENA ROYALE 3D', 'GIOCA GRATIS NEL BROWSER · PC E TELEFONO', a, 1.15 - 0.15 * ease(rf / 14), y=0.44, big=104, small=44)
        a2 = min(1, max(0, (rf - 40) / 10))
        if a2 > 0:
            layer = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
            f = font(FB, 34); txt = 'NOVITÀ v52 · CIELO FOTOGRAFICO E TEXTURE REALISTICHE'
            tw = d.textlength(txt, font=f); d.text(((W - tw) / 2, H * 0.66), txt, font=f, fill=(200, 230, 255, int(255 * a2)), stroke_width=2, stroke_fill=(20, 10, 40, int(255 * a2)))
            im.alpha_composite(layer)
    # barre cinema (2.2:1 circa)
    bar = 44
    d = ImageDraw.Draw(im); d.rectangle([0, 0, W, bar], fill=(0, 0, 0, 255)); d.rectangle([0, H - bar, W, H], fill=(0, 0, 0, 255))
    # tagli: lampo bianco breve dopo il taglio, nero all'inizio e alla fine
    for c in cuts:
        if 0 <= i - c < 4:
            k = 1 - (i - c) / 4
            im.alpha_composite(Image.new('RGBA', (W, H), (255, 255, 255, int(150 * k))))
    if i < 18: im.alpha_composite(Image.new('RGBA', (W, H), (0, 0, 0, int(255 * (1 - i / 18)))))
    if i > TOTAL - 20: im.alpha_composite(Image.new('RGBA', (W, H), (0, 0, 0, int(255 * min(1, (i - (TOTAL - 20)) / 18)))))
    im.convert('RGB').save(os.path.join(DST, f'{i:05d}.jpg'), quality=94)
print('titles ok', TOTAL)
