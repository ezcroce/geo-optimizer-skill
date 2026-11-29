# ============================================================================
#  TEMPLATE EPISODIO — come usarlo
#  1) COPIA questo file nella cartella del tuo episodio (es. ep2/build.py)
#  2) Modifica SOLO i blocchi marcati [EDIT] in ordine:
#     [EDIT-1] SEGS      : scene, audio, hold, intensità musica
#     [EDIT-2] SEG_TEXT  : testo esatto di ogni voce (usato per i sottotitoli)
#     [EDIT-3] KWS       : parole chiave da evidenziare per scena
#     [EDIT-4] scene_frame(): l'arte di ogni scena (copia/adatta da build_v9)
#     [EDIT-5] SFX       : eventi sonori nel blocco audio
#  3) Regole di regia incorporate nel template: vedi SKILL.md della skill.
#  Genera il finale 1080x1920@30 con musica+SFX e ducking sulla voce.
# ============================================================================

#!/usr/bin/env python3
"""[EDIT] Titolo episodio — v9 REGIA v8 (da v7): 5 — FLAT VECTOR stile documentale (rif. orche): blu profondi, raggi di luce,
polvere sospesa, figure piatte; niente fumetti, speaker nei sottotitoli con chip nome."""
import os, subprocess, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

BASE = os.path.dirname(os.path.abspath(__file__))
AUD_DIR = os.path.join(BASE, "audio")
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
W, H, FPS = 720, 1280, 30
FONT_PATH = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
GAP = 0.5

def get_duration(path):
    r = subprocess.run([FFMPEG, "-i", path], capture_output=True, text=True)
    for line in r.stderr.splitlines():
        if "Duration:" in line:
            t = line.split("Duration:")[1].split(",")[0].strip()
            h, m, s = t.split(":")
            return int(h)*3600 + int(m)*60 + float(s)
    raise RuntimeError(path)

# (audio, scena, [(t0,t1,speaker,text)])

OUT_C = (16, 14, 20)

def wrap(draw, text, font, max_w):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=font) <= max_w:
            cur = t
        else:
            if cur: lines.append(cur)
            cur = w
    if cur: lines.append(cur)
    return lines

def scene_caption(draw, gray, white, y=150):
    tg = draw.textlength(gray, font=font_scene)
    tw2 = draw.textlength(white, font=font_scene) if white else 0
    x0 = (W - (tg + tw2)) / 2
    draw.text((x0, y), gray, font=font_scene, fill=(148, 176, 204))
    if white:
        draw.text((x0 + tg, y), white, font=font_scene, fill=(246, 250, 254))

def name_tag(draw, x, y, name, color):
    tw = draw.textlength(name, font=font_tag)
    draw.rounded_rectangle([x-tw/2-12, y-16, x+tw/2+12, y+16], radius=9, fill=(9, 22, 42))
    draw.text((x, y), name, font=font_tag, fill=color, anchor="mm")

def sparks(draw, cx, cy, n=8, seed=0, spread=70):
    rnd = random.Random(seed)
    for _ in range(n):
        ang = rnd.uniform(0, 2*math.pi)
        ln = rnd.uniform(15, spread)
        x2, y2 = cx + math.cos(ang)*ln, cy + math.sin(ang)*ln
        draw.line([(cx, cy), (x2, y2)], fill=(80,210,255), width=3)
        draw.ellipse([x2-3, y2-3, x2+3, y2+3], fill=(180,240,255))

def capsule(draw, p1, p2, w, fill):
    draw.line([p1, p2], fill=fill, width=int(w))
    r = w/2
    for (px, py) in (p1, p2):
        draw.ellipse([px-r, py-r, px+r, py+r], fill=fill)

_GRAD = {}

def grad_bg(top, bottom):
    key = (top, bottom)
    if key in _GRAD:
        return _GRAD[key]
    arr = np.zeros((H, W, 3), np.uint8)
    for c in range(3):
        col = np.linspace(top[c], bottom[c], H).astype(np.uint8)
        arr[:, :, c] = np.repeat(col[:, None], W, axis=1)
    img = Image.fromarray(arr)
    _GRAD[key] = img
    return img

def add_rays(img, t, seed=0, alpha=38, n=6, color=(185, 220, 250)):
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    rnd = random.Random(seed)
    for i in range(n):
        x = 30 + i*(W-60)/max(n-1, 1) + rnd.uniform(-35, 35)
        wtop = rnd.uniform(34, 84)
        drift = math.sin(t*0.5 + i*1.7)*14
        tilt = rnd.uniform(20, 60)
        a = max(int(alpha*(0.65 + 0.35*math.sin(t*0.7 + i*1.3))), 6)
        d.polygon([(x+drift, 0), (x+wtop+drift, 0),
                   (x+wtop*0.8+drift-tilt, H), (x-tilt+drift, H)], fill=color+(a,))
    return Image.alpha_composite(img.convert("RGBA"), ov).convert("RGB")

def speckles(draw, t, seed, n=24, cmax=(140, 180, 220)):
    rnd = random.Random(seed)
    for _ in range(n):
        x0, y0 = rnd.uniform(0, W), rnd.uniform(0, H)
        sp = rnd.uniform(5, 22)
        x = (x0 + t*sp*0.6) % W
        y = (y0 + t*sp*0.22) % H
        r = rnd.uniform(0.8, 2.2)
        f = rnd.uniform(0.4, 1.0)
        draw.ellipse([x-r, y-r, x+r, y+r], fill=tuple(int(c*f) for c in cmax))

def electric_arc(draw, p0, p1, seed, color=(120, 225, 255), w=4):
    rnd = random.Random(seed)
    pts = []
    for i in range(7):
        f = i/6
        px = p0[0] + (p1[0]-p0[0])*f
        py = p0[1] + (p1[1]-p0[1])*f
        if 0 < i < 6:
            px += rnd.uniform(-24, 24)
            py += rnd.uniform(-26, 26)
        pts.append((px, py))
    draw.line(pts, fill=color, width=w, joint="curve")

def grain(draw, x0, y0, x1, y1, seed, col=(170, 180, 195), n=10):
    rnd = random.Random(seed)
    for _ in range(n):
        px = rnd.uniform(x0, x1)
        py = rnd.uniform(y0, y1)
        r = rnd.uniform(0.7, 1.6)
        draw.ellipse([px-r, py-r, px+r, py+r], fill=col)

def draw_title(img):
    img = Image.blend(img, Image.new("RGB", (W, H), (4, 10, 20)), 0.45)
    draw = ImageDraw.Draw(img)
    for r, col in ((215, (13, 38, 68)), (155, (17, 50, 86))):
        draw.ellipse([360-r, 395-r, 360+r, 395+r], fill=col)
    draw.rounded_rectangle([78, 298, 642, 472], radius=26, fill=(10, 26, 48), outline=(0, 150, 210), width=5)
    draw.rounded_rectangle([92, 312, 628, 458], radius=20, outline=(0, 90, 140), width=3)
    draw.polygon([(150, 338), (124, 394), (146, 394), (130, 448), (174, 386), (148, 386), (168, 338)],
                 fill=(255, 208, 70), outline=(16, 14, 20), width=3)
    for t_, y in [("SCINTILLE", 330), ("NEL BUIO", 402)]:
        tw = draw.textlength(t_, font=font_title)
        x = (W+50-tw)/2
        draw.text((x, y+3), t_, font=font_title, fill=(0, 90, 150))
        draw.text((x, y), t_, font=font_title, fill=(250, 252, 255))
    draw.rounded_rectangle([262, 480, 458, 524], radius=10, fill=(0, 140, 200), outline=(16, 14, 20), width=3)
    ep = "EPISODIO 1"
    tw = draw.textlength(ep, font=font_ep)
    draw.text(((W-tw)/2, 502), ep, font=font_ep, fill=(255, 255, 255), anchor="mm")
    return img

def wall_stripes(draw, base, stripe, floor_col, floor_dark, pipes=True):
    """Muro a strisce + condotte + pavimento in legno con chiodi."""
    OUT = OUT_C
    draw.rectangle([0, 0, W, 980], fill=base)
    for xx in range(-12, W, 96):
        draw.rectangle([xx, 0, xx+52, 980], fill=stripe)
    if pipes:
        draw.rectangle([0, 96, W, 114], fill=(70, 78, 92), outline=OUT, width=4)
        for bx in (90, 250, 410, 570):
            draw.rectangle([bx, 90, bx+18, 120], fill=(52, 58, 70), outline=OUT, width=3)
    draw.rectangle([0, 980, W, H], fill=floor_col)
    draw.line([(0, 980), (W, 980)], fill=OUT, width=6)
    for xx in range(40, W, 110):
        draw.line([(xx, 994), (xx, H)], fill=floor_dark, width=4)
    for yy in (1042, 1124, 1206):
        draw.line([(0, yy), (W, yy)], fill=floor_dark, width=3)
    for xx in range(60, W, 180):
        draw.ellipse([xx-3, 1018, xx+3, 1024], fill=floor_dark)

def contact_shadow(draw, x, y, w, h=16, col=(14, 22, 34)):
    for k, f in ((0, 1.0), (1, 0.74), (2, 0.48)):
        ww, hh = w*f, max(4, h*(1-0.22*k))
        draw.ellipse([x-ww/2, y-hh/2+3*k, x+ww/2, y+hh/2+3*k], fill=col)

def rivets(draw, x0, y0, x1, y1, col=(210, 218, 230)):
    for rx in (x0+10, x1-10):
        for ry in (y0+10, (y0+y1)//2, y1-10):
            draw.ellipse([rx-3, ry-3, rx+3, ry+3], fill=col)

def prop_wall_extras(draw):
    OUT = OUT_C
    # poster PERICOLO
    draw.rectangle([64, 190, 236, 336], fill=(236, 200, 72), outline=OUT, width=5)
    draw.polygon([(150, 214), (196, 292), (104, 292)], fill=(220, 60, 50), outline=OUT, width=4)
    draw.text((150, 318), "PERICOLO", font=font_caption, fill=(60, 40, 10), anchor="mm")
    # pannello attrezzi con fori
    draw.rounded_rectangle([70, 560, 300, 742], radius=8, fill=(120, 90, 62), outline=OUT, width=5)
    for gx in range(94, 292, 36):
        for gy in range(586, 730, 30):
            draw.ellipse([gx-2, gy-2, gx+2, gy+2], fill=(92, 68, 46))
    # chiave appesa
    _rope_line(draw, (120, 600), (120, 690), 9, (178, 188, 202))
    draw.ellipse([108, 584, 132, 608], fill=(178, 188, 202), outline=OUT, width=4)
    draw.ellipse([116, 592, 124, 600], fill=(92, 68, 46))
    # martello appeso
    _rope_line(draw, (196, 636), (252, 636), 9, (122, 92, 66))
    draw.rectangle([188, 616, 210, 656], fill=(140, 148, 160), outline=OUT, width=4)
    # cavo con spina
    draw.line([(300, 600), (300, 668)], fill=OUT_C, width=7)
    draw.line([(300, 600), (300, 668)], fill=(40, 48, 62), width=3)
    draw.rounded_rectangle([288, 666, 312, 692], radius=4, fill=(226, 60, 60), outline=OUT, width=3)
    # presa a muro
    draw.rounded_rectangle([332, 700, 374, 748], radius=5, fill=(214, 210, 200), outline=OUT, width=4)
    draw.rectangle([344, 712, 350, 722], fill=OUT_C)
    draw.rectangle([356, 712, 362, 722], fill=OUT_C)
    # catena con gancio dal soffitto
    _rope_line(draw, (605, 114), (605, 208), 5, (130, 140, 156))
    for cy2 in range(128, 208, 22):
        draw.ellipse([599, cy2, 611, cy2+12], outline=OUT, width=3)
    draw.arc([591, 202, 619, 230], 290, 140, fill=OUT_C, width=6)

def prop_window_moon(draw, x0, y0, x1, y1, frame_c=(200, 70, 50)):
    OUT = OUT_C
    draw.rectangle([x0-10, y0-10, x1+10, y1+10], fill=frame_c, outline=OUT, width=5)
    draw.rectangle([x0, y0, x1, y1], fill=(12, 24, 48), outline=OUT, width=4)
    mx, my = (x0+x1)/2, (y0+y1)/2
    mgx, mgy = x1-39, y0+35
    for r, col in ((36, (56, 74, 108)), (28, (104, 116, 146))):
        draw.ellipse([mgx-r, mgy-r, mgx+r, mgy+r], fill=col)
    draw.line([(mx, y0), (mx, y1)], fill=OUT, width=4)
    draw.line([(x0, my), (x1, my)], fill=OUT, width=4)
    draw.ellipse([mgx-19, mgy-19, mgx+19, mgy+19], fill=(240, 236, 214), outline=OUT, width=3)
    draw.ellipse([mgx-12, mgy-10, mgx-2, mgy-2], fill=(222, 218, 198))
    draw.ellipse([mgx+2, mgy+4, mgx+12, mgy+12], fill=(222, 218, 198))
    for (sx, sy) in [(x0+20, y0+16), (x0+36, y0+48), (mx-28, y1-22), (mx+16, y0+30)]:
        draw.ellipse([sx-3, sy-3, sx+3, sy+3], fill=(240, 244, 250))
    draw.rectangle([x0-20, y1+8, x1+20, y1+22], fill=(150, 62, 44), outline=OUT, width=4)

def prop_shelf(draw):
    OUT = OUT_C
    draw.rectangle([372, 424, 700, 450], fill=(96, 66, 44), outline=OUT, width=4)
    for bx in (384, 688):
        draw.polygon([(bx-8, 450), (bx+8, 450), (bx, 470)], fill=(70, 50, 36), outline=OUT, width=3)
    for bx in (398, 452, 538, 606):
        draw.rounded_rectangle([bx, 366, bx+42, 426], radius=6, fill=(58, 88, 118), outline=OUT, width=3)
        draw.rectangle([bx+12, 354, bx+30, 368], fill=(44, 66, 90), outline=OUT, width=2)
    for bx in (420, 500, 580):
        draw.rounded_rectangle([bx, 384, bx+24, 426], radius=5, fill=(78, 118, 102), outline=OUT, width=3)
        draw.rectangle([bx+7, 372, bx+17, 386], fill=(58, 88, 78), outline=OUT, width=2)
    # lattina d'olio
    draw.rounded_rectangle([656, 382, 690, 426], radius=4, fill=(180, 120, 60), outline=OUT, width=3)
    draw.rectangle([663, 374, 683, 386], fill=(140, 92, 46), outline=OUT, width=2)
    draw.line([(673, 396), (673, 414)], fill=(60, 40, 20), width=3)

def prop_bench(draw):
    OUT = OUT_C
    draw.rectangle([28, 786, 322, 828], fill=(110, 78, 52), outline=OUT, width=5)
    for gx in (58, 282):
        draw.rounded_rectangle([gx, 826, gx+22, 980], radius=6, fill=(84, 58, 40), outline=OUT, width=4)
    draw.line([(92, 778), (146, 778)], fill=(178, 188, 202), width=10)
    draw.ellipse([76, 766, 102, 790], fill=(178, 188, 202), outline=OUT, width=4)
    draw.rounded_rectangle([186, 756, 236, 776], radius=4, fill=(130, 96, 66), outline=OUT, width=3)
    draw.line([(210, 776), (210, 810)], fill=OUT, width=10)
    draw.line([(210, 776), (210, 810)], fill=(104, 74, 50), width=6)
    # morsa sul bordo
    draw.rectangle([252, 754, 290, 786], fill=(150, 158, 170), outline=OUT, width=4)
    draw.rectangle([246, 762, 254, 778], fill=(120, 128, 140), outline=OUT, width=3)
    draw.ellipse([266, 764, 276, 774], fill=(90, 98, 110), outline=OUT, width=3)

def prop_generator(draw, dark=False):
    OUT = OUT_C
    draw.rounded_rectangle([518, 798, 692, 980], radius=8,
                           fill=(44, 58, 78) if not dark else (30, 42, 58), outline=OUT, width=5)
    rivets(draw, 518, 798, 692, 980, (200, 210, 225) if not dark else (120, 135, 155))
    for yy in (834, 864, 894):
        draw.line([(540, yy), (670, yy)], fill=(22, 32, 48), width=6)
    draw.ellipse([575, 916, 637, 964], fill=(24, 36, 54), outline=(120, 150, 185), width=4)
    draw.ellipse([648, 810, 666, 828], fill=(255, 190, 70), outline=OUT, width=3)
    # tubo di scarico
    draw.rectangle([556, 768, 578, 800], fill=(70, 80, 96), outline=OUT, width=3)
    # adesivo avvertimento
    draw.rectangle([596, 898, 664, 950], fill=(240, 205, 80), outline=OUT, width=3)
    draw.polygon([(630, 904), (652, 938), (608, 938)], fill=(210, 60, 50), outline=OUT, width=2)
    _rope_line(draw, (520, 856), (452, 700), 5, (30, 38, 52))

def prop_oil(draw):
    for (ex, ey) in [(150, 1060), (450, 1110), (620, 1030)]:
        draw.ellipse([ex-70, ey-12, ex+70, ey+12], fill=(22, 38, 56))
        draw.ellipse([ex-40, ey-7, ex+10, ey+2], fill=(34, 56, 78))

def _rope_line(draw, p1, p2, w, col):
    draw.line([p1, p2], fill=OUT_C, width=int(w+6))
    draw.line([p1, p2], fill=col, width=int(w))

def clamp(v, a, b):
    return max(a, min(b, v))

def smooth(p):
    p = clamp(p, 0.0, 1.0)
    return p*p*(3-2*p)

def ease_in(p):
    p = clamp(p, 0.0, 1.0)
    return p**1.7

def ease_out(p):
    p = clamp(p, 0.0, 1.0)
    return 1-(1-p)**3

def cam(img, zoom=1.0, cx=W/2, cy=H/2, shx=0.0, shy=0.0):
    """Movimento camera: zoom lento + shake. UI (sottotitoli/overlay) resta stabile."""
    if zoom <= 1.0002 and abs(shx) < 0.5 and abs(shy) < 0.5:
        return img
    w2, h2 = W/zoom, H/zoom
    x0 = clamp(cx - w2/2 + shx, 0, W-w2)
    y0 = clamp(cy - h2/2 + shy, 0, H-h2)
    return img.crop((int(x0), int(y0), int(x0+w2), int(y0+h2))).resize((W, H), Image.BILINEAR)

def outlined_limb(draw, p1, p2, w, fill, out=OUT_C, ow=6):
    draw.line([p1, p2], fill=out, width=int(w+2*ow))
    draw.line([p1, p2], fill=fill, width=int(w))
    r = (w+2*ow)/2
    for (px, py) in (p1, p2):
        draw.ellipse([px-r, py-r, px+r, py+r], fill=out)
    r = w/2
    for (px, py) in (p1, p2):
        draw.ellipse([px-r, py-r, px+r, py+r], fill=fill)

def prop_lamp(draw, dark=False, sway=0.0):
    OUT = OUT_C
    draw.line([(360, 0), (360+sway*0.4, 168)], fill=OUT, width=6)
    draw.polygon([(322+sway, 168), (398+sway, 168), (376+sway, 228), (344+sway, 228)], fill=(28, 40, 56), outline=OUT, width=4)
    draw.ellipse([346+sway, 220, 374+sway, 242], fill=(255, 230, 150), outline=OUT, width=3)
    _rope_line(draw, (394+sway, 172), (402+sway, 208), 3, (200, 205, 215))
    draw.ellipse([397+sway, 206, 409+sway, 218], fill=(230, 232, 238), outline=OUT, width=3)
    if not dark:
        draw.polygon([(342+sway, 238), (378+sway, 238), (505+sway*1.4, 980), (215+sway*1.4, 980)], fill=(50, 64, 94))

def prop_fusebox(draw, t=0.0):
    OUT = OUT_C
    draw.rounded_rectangle([278, 298, 442, 522], radius=8, fill=(28, 38, 54), outline=OUT, width=5)
    rivets(draw, 278, 298, 442, 522, (150, 160, 175))
    for i, sy in enumerate((338, 388, 438)):
        draw.rectangle([308, sy, 352, sy+32], fill=(14, 20, 30), outline=OUT, width=3)
        lc = (220, 66, 66) if (int(t*3)+i) % 2 == 0 else (96, 30, 30)
        draw.line([(330, sy+6), (330, sy+26)], fill=lc, width=6)
    draw.rectangle([368, 338, 414, 482], fill=(20, 28, 40), outline=OUT, width=3)
    draw.polygon([(382, 352), (402, 388), (362, 388)], fill=(240, 205, 80), outline=OUT, width=2)
    draw.rectangle([350, 262, 370, 300], fill=(60, 70, 86), outline=OUT, width=3)
    # cavi recisi che pendono con rame a nudo
    for (wx, wr) in [(298, 46), (382, 64), (424, 40)]:
        draw.line([(wx, 522), (wx+10, 522+wr*0.6), (wx-4, 522+wr)], fill=OUT_C, width=6)
        draw.line([(wx, 522), (wx+10, 522+wr*0.6), (wx-4, 522+wr)], fill=(40, 48, 62), width=3)
        draw.ellipse([wx-9, 522+wr-7, wx-1, 522+wr+1], fill=(224, 164, 96), outline=OUT, width=2)


CHOUT = (34, 28, 36)

# ---------- PERSONAGGI v9 (cute, teste grandi, due toni, bocche multiple) ----------
CHOUT = (34, 28, 36)

def darken(c, f=0.84):
    return tuple(max(0, int(v*f)) for v in c)

def lighten(c, f=1.14):
    return tuple(min(255, int(v*f)) for v in c)

def soft_limb(draw, p1, p2, w, fill, ow=5):
    draw.line([p1, p2], fill=CHOUT, width=int(w+2*ow))
    draw.line([p1, p2], fill=fill, width=int(w))
    r = (w+2*ow)/2
    for (px, py) in (p1, p2):
        draw.ellipse([px-r, py-r, px+r, py+r], fill=CHOUT)
    r = w/2
    for (px, py) in (p1, p2):
        draw.ellipse([px-r, py-r, px+r, py+r], fill=fill)

def fist9(draw, cx, cy, r, fill, ow=4):
    draw.ellipse([cx-r, cy-r, cx+r, cy+r], fill=fill, outline=CHOUT, width=ow)
    draw.ellipse([cx-r*0.45, cy-r*0.5, cx+r*0.05, cy-r*0.05], fill=lighten(fill))

def stubble9(draw, cx, cy, s, col):
    for (dx, dy) in [(-38, 0), (-26, 9), (-12, 15), (2, 17), (16, 12), (30, 5), (40, -2),
                     (-32, -11), (32, -9)]:
        draw.ellipse([cx+(dx-2)*s, cy+(dy-2)*s, cx+(dx+2)*s, cy+(dy+2)*s], fill=col)

def sweat9(draw, cx, cy, s):
    draw.polygon([(cx, cy-9*s), (cx+5.5*s, cy), (cx, cy+7*s), (cx-5.5*s, cy)],
                 fill=(190, 228, 252), outline=(110, 160, 205), width=2)
    draw.ellipse([cx-5*s, cy-2*s, cx+5*s, cy+9*s], fill=(190, 228, 252), outline=(110, 160, 205), width=2)

def eye9(draw, ex, ey, rx, ry, iris=(79, 163, 217), look=(0.0, 0.0), blink=False, skin=None, closed_lash=False):
    if closed_lash:
        draw.line([(ex-rx, ey), (ex+rx, ey)], fill=CHOUT, width=4)
        draw.arc([ex-rx, ey-6, ex, ey+6], 180, 320, fill=CHOUT, width=3)
        return
    draw.ellipse([ex-rx, ey-ry, ex+rx, ey+ry], fill=(255, 255, 255), outline=CHOUT, width=4)
    if blink:
        if skin:
            draw.rectangle([ex-rx, ey-ry, ex+rx, ey+ry*0.2], fill=skin)
        draw.line([(ex-rx, ey), (ex+rx, ey)], fill=CHOUT, width=4)
        draw.arc([ex-rx*0.6, ey+2, ex+rx*0.6, ey+14], 20, 160, fill=CHOUT, width=3)
        return
    px = ex + look[0]*rx*0.45
    py = ey + look[1]*ry*0.35
    ir = rx*0.55
    draw.ellipse([px-ir, py-ir, px+ir, py+ir], fill=iris)
    pu = rx*0.28
    draw.ellipse([px-pu, py-pu, px+pu, py+pu], fill=(22, 20, 28))
    hl = rx*0.16
    draw.ellipse([px-ir*0.55-hl, py-ir*0.55-hl, px-ir*0.55+hl, py-ir*0.55+hl], fill=(255, 255, 255))
    draw.ellipse([px+ir*0.35, py+ir*0.3, px+ir*0.35+hl*0.7, py+ir*0.3+hl*0.7], fill=(235, 246, 255))

def mouth9(draw, cx, cy, s, kind="smile", open_amt=0.0):
    """3+ forme: smile / o (sorpresa) / grit (determinato) / talk (aperta-chiusa) / frown."""
    if kind == "talk" or open_amt > 0:
        h = (6 + 12*open_amt)*s
        w = (20 + 6*open_amt)*s
        draw.rounded_rectangle([cx-w, cy-h*0.4, cx+w, cy+h*0.6], radius=int(6*s),
                               fill=(122, 52, 52), outline=CHOUT, width=3)
        lw = w*0.7
        draw.ellipse([cx-lw*0.5, cy+h*0.6-lw*0.36, cx+lw*0.5, cy+h*0.6+lw*0.04],
                     fill=(235, 130, 130))
        tw = w*0.8
        draw.rectangle([cx-tw, cy-h*0.4, cx+tw, cy-h*0.4+4*s], fill=(255, 255, 255))
        return
    if kind == "o":
        r = 9*s
        draw.ellipse([cx-r, cy-r*0.8, cx+r, cy+r*0.8], fill=(122, 52, 52), outline=CHOUT, width=3)
    elif kind == "grit":
        draw.rounded_rectangle([cx-20*s, cy-5*s, cx+20*s, cy+9*s], radius=int(4*s),
                               fill=(255, 255, 255), outline=CHOUT, width=3)
        for vx in (-8, 0, 8):
            draw.line([(cx+vx*s, cy-5*s), (cx+vx*s, cy+9*s)], fill=(175, 175, 180), width=2)
    elif kind == "frown":
        draw.arc([cx-14*s, cy-2*s, cx+14*s, cy+12*s], 200, 340, fill=CHOUT, width=4)
    else:
        draw.arc([cx-16*s, cy-8*s, cx+16*s, cy+10*s], 15, 165, fill=CHOUT, width=4)

def toon_leo(draw, x, y, s=1.0, expr="worried", walk=0.0, arms="down", t=0.0, dim=False,
             mouth=None, talk=0.0, look=(0.0, 0.0), sweat=False, glow_eyes=False):
    skin = (176, 140, 110) if dim else (242, 201, 160)
    skin2 = darken(skin, 0.88)
    hair = (107, 66, 38) if dim else (107, 66, 38)
    gA = (62, 142, 79) if dim else (88, 179, 104)
    gB = (196, 164, 52) if dim else (255, 217, 90)
    pants = (74, 144, 217) if dim else (74, 144, 217)
    lw = max(3, int(4*s))
    contact_shadow(draw, x, y+6*s, 150*s, h=12)
    bob = -abs(math.sin(walk))*4.5*s + (math.sin(t*1.8)*1.4*s if walk == 0 else 0)
    yy = y + bob
    stride = 24*s
    # gambe corte + scarpette tonde
    for k, ph in ((0, walk+math.pi), (1, walk)):
        sk = skin2 if k == 0 else skin
        ax_ = x + (20 if k else -20)*s
        fx_ = ax_ + stride*math.cos(ph)*0.85
        fy_ = yy - max(0.0, math.sin(ph))*13*s
        soft_limb(draw, (ax_, yy-64*s), (fx_, fy_-10*s), int(20*s), sk)
        sh = darken((240, 244, 248), 0.9) if k == 0 else (240, 244, 248)
        draw.ellipse([fx_-20*s, fy_-13*s, fx_+24*s, fy_+5*s], fill=sh, outline=CHOUT, width=lw)
        draw.arc([fx_-13*s, fy_-16*s, fx_+12*s, fy_-2*s], 180, 360, fill=CHOUT, width=2)
    # torso tondo (maglia a righe morbide) con tono scuro sul lato
    draw.rounded_rectangle([x-52*s, yy-150*s, x+52*s, yy-62*s], radius=int(30*s),
                           fill=gB, outline=CHOUT, width=lw+1)
    draw.rounded_rectangle([x-52*s, yy-150*s, x-4*s, yy-62*s], radius=int(30*s), fill=darken(gB, 0.92))
    for i in range(3):
        by = yy-(136-24*i)*s
        draw.rounded_rectangle([x-46*s, by, x+46*s, by+15*s], radius=int(7*s), fill=gA)
        draw.rounded_rectangle([x-46*s, by, x-4*s, by+15*s], radius=int(7*s), fill=darken(gA, 0.9))
    draw.ellipse([x-2*s, yy-156*s, x+2*s, yy-146*s], fill=(150, 110, 60))
    # braccia con contro-swing
    sh_y = yy-136*s
    arm_sw = stride*math.cos(walk)*0.55
    if walk == 0:
        arm_sw += math.sin(t*1.6)*5*s
    if arms == "down":
        tgt = [(-58-arm_sw, 74), (58-arm_sw, 74)]
    elif arms == "forward":
        tgt = [(-36, 48), (36, 48)]
    elif arms == "up":
        tgt = [(-74, -76), (74, -76)]
    else:
        tgt = [(-58-arm_sw*0.6, 58), (58-arm_sw*0.6, 58)]
    for (ex, ey) in tgt:
        sx_ = x+44*s if ex > 0 else x-44*s
        soft_limb(draw, (sx_, sh_y+4*s), (x+ex*s, sh_y+ey*s), int(16*s), skin)
        fist9(draw, x+ex*s, sh_y+ey*s, int(11*s), skin)
    # TESTA GRANDE
    hr = 56*s
    hcy = yy-150*s-hr-6*s
    # orecchie
    for exx in (-hr+4, hr-4):
        draw.ellipse([x+exx-12*s, hcy-12*s, x+exx+12*s, hcy+16*s], fill=skin, outline=CHOUT, width=lw)
        draw.arc([x+exx-6*s, hcy-4*s, x+exx+6*s, hcy+10*s], 290, 110, fill=CHOUT, width=2)
    draw.rounded_rectangle([x-14*s, hcy+hr-14*s, x+14*s, yy-150*s+4], radius=int(6*s),
                           fill=skin, outline=CHOUT, width=lw)
    draw.ellipse([x-hr, hcy-hr, x+hr, hcy+hr], fill=skin, outline=CHOUT, width=lw+1)
    draw.ellipse([x-hr+6*s, hcy-hr+6*s, x-hr+26*s, hcy-hr+26*s], fill=lighten(skin, 1.06))
    # capelli a ciuffi morbidi che oscillano
    sw2 = math.sin(t*2.1)*2.5*s
    draw.chord([x-hr, hcy-hr, x+hr, hcy-6*s], 180, 342, fill=hair, outline=CHOUT, width=lw)
    draw.arc([x-hr*0.62, hcy-hr*0.9, x+hr*0.2, hcy-hr*0.25], 220, 262, fill=(150, 100, 60), width=max(3, int(4*s)))
    for i, dx in enumerate((-40, -20, 0, 20, 40)):
        top = hcy-hr-(14+(i % 2)*7)*s + sw2*(1 if i % 2 else -1)
        draw.polygon([(x+(dx-13)*s, hcy-hr+6*s), (x+dx*s+sw2*0.4, top), (x+(dx+13)*s, hcy-hr+6*s)],
                     fill=hair, outline=CHOUT, width=max(2, int(3*s)))
    # guance rosate
    for chx in (-38, 38):
        draw.ellipse([x+(chx-11)*s, hcy+14*s, x+(chx+11)*s, hcy+26*s], fill=(244, 160, 150) if not dim else (150, 96, 92))
    # occhi grandi
    ey_ = hcy-4*s
    if glow_eyes:
        for exn in (-22, 22):
            draw.ellipse([x+(exn-26)*s, ey_-30*s, x+(exn+26)*s, ey_+28*s], outline=(0, 210, 255), width=3)
    blink = ((t*0.45 + 0.2) % 1.0) < 0.05
    for exn in (-22, 22):
        eye9(draw, x+exn*s, ey_, 15*s, 17*s, iris=(120, 235, 255) if glow_eyes else ((79, 163, 217) if not dim else (60, 110, 150)),
             look=look, blink=blink, skin=skin)
    if not blink:
        draw.line([(x-32*s, ey_-16*s), (x-12*s, ey_-20*s)], fill=hair, width=max(3, int(4*s)))
        draw.line([(x+12*s, ey_-20*s), (x+32*s, ey_-16*s)], fill=hair, width=max(3, int(4*s)))
    draw.ellipse([x-5*s, hcy+2*s, x+5*s, hcy+12*s], outline=(190, 130, 92), width=max(2, int(3*s)))
    # bocca
    mk = mouth if mouth else {"scared": "o", "determined": "grit", "tired": "frown"}.get(expr, "smile")
    mouth9(draw, x, hcy+34*s, s, kind=mk, open_amt=talk)
    stubble9(draw, x, hcy+30*s, s, (196, 156, 122) if not dim else (110, 84, 66))
    if sweat or expr == "scared":
        sweat9(draw, x-48*s, hcy-40*s, s)

def toon_foreman(draw, x, y, s=1.0, t=0.0, point=True, talk=0.0, mouth="talk"):
    skin = (240, 186, 140)
    vest = (245, 158, 56)
    capc = (226, 116, 40)
    pants = (86, 90, 110)
    lw = max(3, int(4*s))
    contact_shadow(draw, x, y+6*s, 170*s, h=12)
    br = math.sin(t*2.0)*2.2*s
    yy = y + br
    for gx in (-42, 12):
        soft_limb(draw, (x+gx*s+14*s, yy-60*s), (x+(gx+14)*s, y-12*s), int(22*s), pants)
    for gx in (-50, 6):
        draw.ellipse([x+gx*s, y-16*s, x+(gx+50)*s, y+4*s], fill=(96, 66, 44), outline=CHOUT, width=lw)
    # pancia grande morbida
    draw.rounded_rectangle([x-72*s, yy-250*s, x+72*s, yy-90*s], radius=int(44*s),
                           fill=vest, outline=CHOUT, width=lw+1)
    draw.rounded_rectangle([x-72*s, yy-250*s, x-6*s, yy-90*s], radius=int(44*s), fill=darken(vest, 0.93))
    for gx in (-42, 26):
        draw.rounded_rectangle([x+gx*s, yy-238*s, x+(gx+14)*s, yy-102*s], radius=int(5*s), fill=(250, 214, 90))
    sh_y = yy-228*s
    osc = math.sin(t*2.6)*8*s
    if point:
        soft_limb(draw, (x-56*s, sh_y+6*s), (x-138*s-osc, sh_y+30*s+osc*0.3), int(20*s), skin)
        fist9(draw, x-138*s-osc, sh_y+30*s+osc*0.3, int(13*s), skin)
        soft_limb(draw, (x+56*s, sh_y+6*s), (x+70*s, sh_y+78*s), int(20*s), skin)
        fist9(draw, x+70*s, sh_y+78*s, int(13*s), skin)
    else:
        soft_limb(draw, (x-56*s, sh_y+6*s), (x-70*s, sh_y+78*s), int(20*s), skin)
        soft_limb(draw, (x+56*s, sh_y+6*s), (x+70*s, sh_y+78*s), int(20*s), skin)
        fist9(draw, x-70*s, sh_y+78*s, int(13*s), skin)
        fist9(draw, x+70*s, sh_y+78*s, int(13*s), skin)
    hr = 58*s
    hcy = yy-250*s-hr-4*s
    for exx in (-hr+6, hr-6):
        draw.ellipse([x+exx-12*s, hcy-10*s, x+exx+12*s, hcy+16*s], fill=skin, outline=CHOUT, width=lw)
    draw.rounded_rectangle([x-16*s, hcy+hr-16*s, x+16*s, yy-250*s+4], radius=int(6*s),
                           fill=skin, outline=CHOUT, width=lw)
    draw.ellipse([x-hr, hcy-hr, x+hr, hcy+hr], fill=skin, outline=CHOUT, width=lw+1)
    draw.ellipse([x-hr+6*s, hcy-hr+6*s, x-hr+26*s, hcy-hr+26*s], fill=lighten(skin, 1.05))
    # berretto morbido
    draw.chord([x-hr, hcy-hr, x+hr, hcy-4*s], 180, 356, fill=capc, outline=CHOUT, width=lw)
    draw.rounded_rectangle([x-hr-10*s, hcy-16*s, x+hr+10*s, hcy-2*s], radius=int(7*s),
                           fill=capc, outline=CHOUT, width=lw)
    draw.ellipse([x-7*s, hcy-hr-8*s, x+7*s, hcy-hr+6*s], fill=capc, outline=CHOUT, width=3)
    for chx in (-38, 38):
        draw.ellipse([x+(chx-11)*s, hcy+16*s, x+(chx+11)*s, hcy+28*s], fill=(238, 150, 132))
    ey_ = hcy-2*s
    blink = ((t*0.38 + 0.55) % 1.0) < 0.05
    for exn in (-21, 21):
        draw.ellipse([x+(exn-14)*s, ey_-15*s, x+(exn+14)*s, ey_+13*s], fill=(255, 255, 255), outline=CHOUT, width=4)
        if blink:
            draw.rectangle([x+(exn-14)*s, ey_-15*s, x+(exn+14)*s, ey_+3*s], fill=skin)
            draw.line([(x+(exn-14)*s, ey_-1*s), (x+(exn+14)*s, ey_-1*s)], fill=CHOUT, width=4)
        else:
            pu = 5.5*s
            draw.ellipse([x+exn*s-pu, ey_+1*s-pu, x+exn*s+pu, ey_+1*s+pu], fill=(22, 20, 28))
    # occhialini tondi
    for exn in (-21, 21):
        draw.ellipse([x+(exn-16)*s, ey_-17*s, x+(exn+16)*s, ey_+15*s], outline=CHOUT, width=max(2, int(3*s)))
    draw.line([(x-5*s, ey_-3*s), (x+5*s, ey_-3*s)], fill=CHOUT, width=3)
    # sopracciglia grosse ma soft + baffi
    draw.line([(x-40*s, ey_-24*s), (x-8*s, ey_-14*s)], fill=(90, 60, 30), width=max(4, int(6*s)))
    draw.line([(x+8*s, ey_-14*s), (x+40*s, ey_-24*s)], fill=(90, 60, 30), width=max(4, int(6*s)))
    draw.rounded_rectangle([x-30*s, hcy+16*s, x+30*s, hcy+30*s], radius=int(7*s),
                           fill=(128, 84, 48), outline=CHOUT, width=max(2, int(3*s)))
    mk = mouth if (mouth and talk > 0) else "frown"
    if mk == "talk":
        draw.rounded_rectangle([x-16*s, hcy+36*s, x+16*s, hcy+(36+10+12*talk)*s], radius=int(6*s),
                               fill=(122, 52, 52), outline=CHOUT, width=3)
        draw.rectangle([x-11*s, hcy+37*s, x+11*s, hcy+41*s], fill=(255, 255, 255))
    else:
        draw.line([(x-12*s, hcy+42*s), (x+12*s, hcy+42*s)], fill=CHOUT, width=4)
    stubble9(draw, x, hcy+34*s, s, (150, 108, 72))

def toon_marco(draw, x, y, t=0.0, s=1.0, mouth="frown"):
    """Marco ingrandito e simpatico."""
    lw = 4
    skin = (226, 184, 148)
    contact_shadow(draw, x-6*s, y+16*s, 200*s, h=14)
    draw.rounded_rectangle([x-44*s, y+8*s, x+64*s, y+30*s], radius=8, fill=(96, 70, 48), outline=CHOUT, width=lw)
    for nx in (x-28*s, x+10*s, x+48*s):
        draw.ellipse([nx-2, y+16*s, nx+2, y+20*s], fill=(60, 44, 30))
    draw.rounded_rectangle([x-84*s, y-46*s, x+36*s, y+12*s], radius=int(16*s),
                           fill=(126, 138, 160), outline=CHOUT, width=lw+1)
    draw.rounded_rectangle([x-84*s, y-46*s, x-20*s, y+12*s], radius=int(16*s), fill=darken((126, 138, 160), 0.92))
    wave = math.sin(t*9)*24*s
    soft_limb(draw, (x-24*s, y-40*s), (x-24*s+wave, y-92*s), 13, skin, ow=4)
    fist9(draw, x-24*s+wave, y-92*s, 9*s, skin)
    soft_limb(draw, (x+8*s, y-40*s), (x+8*s-wave*0.5, y-78*s), 13, skin, ow=4)
    fist9(draw, x+8*s-wave*0.5, y-78*s, 9*s, skin)
    hr = 40*s
    hcx, hcy = x+58*s, y-32*s
    draw.ellipse([hcx-hr, hcy-hr, hcx+hr, hcy+hr], fill=skin, outline=CHOUT, width=lw+1)
    draw.ellipse([hcx-hr+5, hcy-hr+5, hcx-hr+22, hcy-hr+22], fill=lighten(skin, 1.05))
    draw.chord([hcx-hr, hcy-hr, hcx+hr, hcy], 190, 320, fill=(108, 78, 52), outline=CHOUT, width=lw)
    draw.rounded_rectangle([hcx-hr+6, hcy-hr-8, hcx+hr-6, hcy-hr+10], radius=int(8*s),
                           fill=(108, 78, 52), outline=CHOUT, width=lw)
    for chx in (-20, 20):
        draw.ellipse([hcx+(chx-8)*s, hcy+12*s, hcx+(chx+8)*s, hcy+20*s], fill=(232, 148, 130))
    for gx in (-16, 12):
        draw.ellipse([hcx+(gx-9)*s, hcy-18*s, hcx+(gx+9)*s, hcy-0*s], fill=(255, 255, 255), outline=CHOUT, width=3)
        draw.ellipse([hcx+(gx-3)*s, hcy-13*s, hcx+(gx+3)*s, hcy-7*s], fill=(22, 20, 28))
        draw.ellipse([hcx+(gx-6)*s, hcy-16*s, hcx+(gx-3)*s, hcy-13*s], fill=(255, 255, 255))
    draw.line([(hcx-7*s, hcy-9*s), (hcx-3*s, hcy-9*s)], fill=CHOUT, width=2)
    draw.rounded_rectangle([hcx-24*s, hcy+8*s, hcx+24*s, hcy+16*s], radius=int(4*s),
                           fill=(226, 226, 230), outline=CHOUT, width=3)
    mk = mouth if mouth != "frown" else ("o" if (t % 2) < 0.5 else "frown")
    mouth9(draw, hcx, hcy+22*s, s*0.9, kind=mk)
    for (bxm, bym) in [(58, 4), (66, 9), (74, 5), (82, 8)]:
        draw.ellipse([hcx+bxm-2, hcy+bym-2, hcx+bxm+2, hcy+bym+2], fill=(190, 190, 196))

def toon_mamma(draw, t=0.0, s=1.0):
    skin = (236, 194, 162)
    breath = math.sin(t*2)*3
    draw.rounded_rectangle([96, 742, 198, 804], radius=12, fill=(248, 245, 240), outline=CHOUT, width=4)
    # cappello da notte con ponpon
    draw.chord([126, 714, 170, 752], 180, 360, fill=(150, 110, 150), outline=CHOUT, width=4)
    draw.ellipse([126, 728, 170, 754], fill=(150, 110, 150), outline=CHOUT, width=4)
    draw.ellipse([138, 704, 158, 722], fill=(170, 130, 170), outline=CHOUT, width=3)
    hr = 34
    hcx, hcy = 146, 772
    draw.ellipse([hcx-hr, hcy-hr, hcx+hr, hcy+hr], fill=skin, outline=CHOUT, width=4)
    draw.ellipse([hcx-hr+4, hcy-hr+4, hcx-hr+18, hcy-hr+18], fill=lighten(skin, 1.05))
    for chx in (-20, 20):
        draw.ellipse([hcx+(chx-8), hcy+10, hcx+(chx+8), hcy+18], fill=(238, 158, 146))
    eye9(draw, hcx-13, hcy-4, 8, 8, closed_lash=True)
    eye9(draw, hcx+13, hcy-4, 8, 8, closed_lash=True)
    cough = (t % 2.6) < 0.5
    if cough:
        mouth9(draw, hcx, hcy+18, 1.0, kind="o")
        for i in range(3):
            a = t*5 + i*2.1
            px, py = hcx+26+math.cos(a)*8, hcy+8+math.sin(a)*11
            draw.ellipse([px-3, py-3, px+3, py+3], fill=(210, 214, 228))
    else:
        draw.arc([hcx-10, hcy+10, hcx+10, hcy+24], 15, 165, fill=CHOUT, width=3)
    draw.rectangle([48, 828+breath, 432, 985], fill=(178, 92, 120), outline=CHOUT, width=4)
    draw.rectangle([48, 828+breath, 150, 985], fill=darken((178, 92, 120), 0.93))
    for xx in range(84, 430, 62):
        draw.line([(xx, 840+breath), (xx, 975)], fill=(148, 74, 100), width=3)

def toon_hand(draw, hx, hy, side):
    skin = (242, 201, 160)
    lw = 4
    xa, xb = sorted((hx-side*92, hx-side*40))
    draw.rounded_rectangle([xa, hy-26, xb, hy+26], radius=10, fill=(40, 50, 70), outline=CHOUT, width=lw)
    xa, xb = sorted((hx-side*30, hx+side*36))
    draw.ellipse([xa, hy-32, xb, hy+32], fill=skin, outline=CHOUT, width=lw)
    for i in range(3):
        fy = hy-20+i*17
        xa, xb = sorted((hx+side*8, hx+side*80))
        draw.rounded_rectangle([xa, fy-9, xb, fy+9], radius=9, fill=skin, outline=CHOUT, width=3)
        nxa, nxb = (xb-9, xb-1) if side > 0 else (xa+1, xa+9)
        draw.ellipse([nxa, fy-4, nxb, fy+4], fill=(214, 176, 142))
    xa, xb = sorted((hx-side*20, hx+side*26))
    draw.ellipse([xa, hy+12, xb, hy+40], fill=skin, outline=CHOUT, width=3)
    draw.ellipse([hx+side*4-5, hy-8, hx+side*4+5, hy+2], fill=lighten(skin, 1.05))

def draw_forklift_flat(draw, cx, cy, s=1.0, t=0.0):
    amber = (240, 168, 60)
    dark = (20, 32, 50)
    steel = (150, 165, 185)
    lw = max(4, int(5*s))
    if t:
        on = (t*3.0) % 1.0 < 0.5
        bx0 = cx-25*s
        draw.rectangle([bx0-6*s, cy-186*s, bx0+6*s, cy-168*s], fill=(120, 60, 30), outline=CHOUT, width=3)
        if on:
            for r, col in ((15*s, (255, 120, 60)), (8*s, (255, 214, 120))):
                draw.ellipse([bx0-r, cy-186*s-r, bx0+r, cy-186*s+r], fill=col)
        else:
            draw.ellipse([bx0-8*s, cy-194*s, bx0+8*s, cy-178*s], fill=(150, 70, 40), outline=CHOUT, width=3)
    draw.rounded_rectangle([cx-120*s, cy-50*s, cx+120*s, cy+50*s], radius=int(12*s),
                           fill=amber, outline=CHOUT, width=lw+1)
    draw.rounded_rectangle([cx-120*s, cy-50*s, cx-70*s, cy+50*s], radius=int(12*s), fill=darken(amber, 0.9))
    draw.rectangle([cx-80*s, cy-160*s, cx+30*s, cy-50*s], fill=(30, 44, 62), outline=CHOUT, width=lw)
    draw.rectangle([cx-64*s, cy-142*s, cx+14*s, cy-66*s], fill=(120, 180, 220), outline=CHOUT, width=lw)
    draw.rectangle([cx+85*s, cy-180*s, cx+120*s, cy+50*s], fill=(60, 76, 96), outline=CHOUT, width=lw)
    for yy in range(int(cy-170*s), int(cy+40*s), 20):
        draw.line([(cx+90*s, yy), (cx+115*s, yy)], fill=(40, 54, 70), width=3)
    _rope_line(draw, (cx+102*s, cy-176*s), (cx+102*s, cy+30*s), 6, (110, 125, 145))
    outlined_limb(draw, (cx+120*s, cy+26*s), (cx+208*s, cy+26*s), int(10*s), steel, ow=4)
    outlined_limb(draw, (cx+120*s, cy+50*s), (cx+208*s, cy+50*s), int(10*s), steel, ow=4)
    draw.rectangle([cx+150*s, cy+38*s, cx+232*s, cy+58*s], fill=(96, 70, 48), outline=CHOUT, width=3)
    for wx in (cx-75*s, cx+75*s):
        draw.ellipse([wx-30*s, cy+40*s, wx+30*s, cy+100*s], fill=dark, outline=CHOUT, width=lw)
        draw.ellipse([wx-9*s, cy+61*s, wx+9*s, cy+79*s], fill=(110, 130, 155))
    for i in range(4):
        x0 = cx-112*s + i*24*s
        draw.line([(x0, cy+46*s), (x0+14*s, cy+26*s)], fill=dark, width=6)


font_sub = ImageFont.truetype(FONT_PATH, 32)
font_title = ImageFont.truetype(FONT_PATH, 60)
font_ep = ImageFont.truetype(FONT_PATH, 34)
font_ab_big = ImageFont.truetype(FONT_PATH, 72)
font_ab_small = ImageFont.truetype(FONT_PATH, 26)
font_ab_tiny = ImageFont.truetype(FONT_PATH, 21)
font_tag = ImageFont.truetype(FONT_PATH, 24)
font_bubble = ImageFont.truetype(FONT_PATH, 22)
font_caption = ImageFont.truetype(FONT_PATH, 24)
font_scene = ImageFont.truetype(FONT_PATH, 30)
font_name = ImageFont.truetype(FONT_PATH, 22)


font_sub8 = ImageFont.truetype(FONT_PATH, 76)
font_num = ImageFont.truetype(FONT_PATH, 150)
font_cnt = ImageFont.truetype(FONT_PATH, 64)
font_pill = ImageFont.truetype(FONT_PATH, 30)


GAP = 0.5
TAIL = 1.2
# [EDIT-3] parole chiave per sottotitoli colorati
KWS = {
    "hook":     {"cadendo", "marco", "leo", "fermarlo", "aiuto"},
    "foreman":  {"un'ora", "generatore", "soldi"},
    "context":  {"segreto", "energia", "elettrica"},
    "blackout": {"blackout", "totale"},
    "forklift": {"precipita", "marco"},
    "power":    {"energia", "segreto", "trabocca"},
    "choice":   {"fulmine", "ombra", "vota", "a", "b"},
}
# [EDIT-1] timeline: scene + audio + hold (sosta dopo la voce) + intensità musica
SEGS = [
    dict(scene="hook",     audio="n1_hook.mp3",    hold=0.6, intensity=0.50),
    dict(scene="title",    audio=None,             dur=1.6,  hold=0.0, intensity=0.70),
    dict(scene="foreman",  audio="n2_foreman.mp3", hold=0.4, intensity=0.30),
    dict(scene="context",  audio="n3_context.mp3", hold=0.5, intensity=0.35),
    dict(scene="blackout", audio="n4_blackout.mp3", hold=0.5, intensity=0.62),
    dict(scene="forklift", audio="n5_forklift.mp3", hold=2.4, intensity=0.78),
    dict(scene="power",    audio="n6_power.mp3",   hold=0.8, intensity=0.90),
    dict(scene="choice",   audio="n7_choice.mp3",  hold=0.2, intensity=0.85),
]
for _s in SEGS:
    _s["dur"] = _s.get("dur") or get_duration(os.path.join(AUD_DIR, _s["audio"]))
    _s["total"] = _s["dur"] + _s["hold"]
    _s["kws"] = KWS.get(_s["scene"], set())
# auto-pad: porta il totale a >= 62s allungando hold chiave
_target = 62.0
def _total(): return sum(s["total"] for s in SEGS) + GAP*(len(SEGS)-1) + TAIL
_pad_order = ["forklift", "title", "power", "hook", "context"]
_pi = 0
while _total() < _target:
    _k = _pad_order[_pi % len(_pad_order)]; _pi += 1
    _s = next(s for s in SEGS if s["scene"] == _k)
    _s["hold"] += 0.2; _s["total"] += 0.2
STARTS = []
_t = 0.0
for _s in SEGS:
    STARTS.append(_t); _t += _s["total"] + GAP
TOTAL = _t - GAP + TAIL
print(f"Durata totale: {TOTAL:.1f}s", flush=True)

# ---------- CHUNKS KARAOKE ----------
def _chunk_lines(draw, words, font, max_w=660):
    lines, cur, cur_w = [], [], 0.0
    for w in words:
        ww = draw.textlength(w + " ", font=font)
        if cur and cur_w + ww > max_w:
            lines.append(cur); cur, cur_w = [], 0.0
        cur.append(w); cur_w += ww
    if cur: lines.append(cur)
    return lines

def build_chunks(seg):
    """Divide il testo in gruppi di 2-4 parole (max 2 righe da 660px), tempi proporzionali."""
    tmp = Image.new("RGB", (8, 8)); dd = ImageDraw.Draw(tmp)
    text = seg["audio"].replace("n", "", 1) if False else None
    texts = SEG_TEXT[seg["scene"]]
    words = texts.split()
    chunks, cur, cur_chars = [], [], 0
    for w in words:
        trial = cur + [w]
        lines = _chunk_lines(dd, trial, font_sub8)
        if len(lines) <= 2 and all(dd.textlength(" ".join(l), font=font_sub8) <= 660 for l in lines):
            cur = trial
        else:
            chunks.append(cur); cur = [w]
    if cur: chunks.append(cur)
    tot = sum(len(" ".join(c)) + 4 for c in chunks)
    t0 = 0.0
    out = []
    for c in chunks:
        d = seg["dur"] * (len(" ".join(c)) + 4) / tot
        out.append(dict(t0=t0, t1=t0 + d, words=c))
        t0 += d
    return out

font_sub8 = ImageFont.truetype(FONT_PATH, 76)
font_num = ImageFont.truetype(FONT_PATH, 150)
font_cnt = ImageFont.truetype(FONT_PATH, 64)
font_pill = ImageFont.truetype(FONT_PATH, 30)

# [EDIT-2] testi ESATTI delle voci (per il karaoke)
SEG_TEXT = {
    "hook":     "Aiuto! Il montacarichi sta cadendo... e Marco non si accorge di niente! Solo Leo puo fermarlo!",
    "foreman":  "Ehi, moccioso! Hai un'ora per sistemare quel generatore... o niente soldi!",
    "context":  "Questo e Leo. Lavora tutto il giorno per aiutare la sua famiglia... Ma ha un segreto: il suo corpo genera energia elettrica!",
    "blackout": "Improvvisamente... blackout totale!",
    "forklift": "Il montacarichi precipita... dritto su Marco!",
    "power":    "Leo sente l'energia che trabocca dalle mani. Ma se la usa... tutti scopriranno il suo segreto!",
    "choice":   "Che cosa deve fare Leo? Opzione A: un fulmine per fermare il montacarichi! Opzione B: fuggire nell'ombra! Vota A o B nei commenti!",
}
for _s in SEGS:
    _s["chunks"] = build_chunks(_s) if _s["audio"] else []
_choice = next(s for s in SEGS if s["scene"] == "choice")
OVERLAY_START = next(c["t0"] for c in _choice["chunks"] if "A:" in c["words"])
VOTE_START = next(c["t0"] for c in _choice["chunks"] if any(w.lower().startswith("vota") for w in c["words"]))
print(f"overlay A/B da {OVERLAY_START:.1f}s (voce), vota da {VOTE_START:.1f}s", flush=True)


def draw_sub_karaoke(img, chunk, frac_in, kws):
    """Sottotitolo TikTok: 76px (6% altezza), bianco contorno scuro, parola corrente gialla,
    parole chiave ciano, max 2 righe, zona alta (fuori da UI bassa/destra)."""
    draw = ImageDraw.Draw(img)
    words = chunk["words"]
    cur = min(int(frac_in * len(words)), len(words) - 1)
    lines = _chunk_lines(draw, words, font_sub8)
    lh = 88
    y = 238 if len(lines) > 1 else 272
    idx = 0
    for line in lines:
        widths = [draw.textlength(w + " ", font=font_sub8) for w in line]
        tw_line = sum(widths) - widths[-1] + draw.textlength(line[-1], font=font_sub8)
        small = tw_line > 700
        f_use = ImageFont.truetype(FONT_PATH, 62) if small else font_sub8
        if small:
            widths = [draw.textlength(w + " ", font=f_use) for w in line]
            tw_line = sum(widths) - widths[-1] + draw.textlength(line[-1], font=f_use)
        x = (W - tw_line) / 2
        for j, w in enumerate(line):
            wl = w.lower().strip("!?.,:;")
            if idx == cur:
                col = (255, 215, 80)
            elif wl in ("a", "b") and any(":" in o for o in words):
                col = (0, 200, 255) if wl == "a" else (255, 110, 110)
            elif wl in kws:
                col = (120, 210, 255)
            else:
                col = (255, 255, 255)
            draw.text((x, y), w, font=f_use, fill=col, stroke_width=7, stroke_fill=(10, 12, 18))
            x += widths[j]
            idx += 1
        y += lh
    return img

def draw_countdown(img, num, ph):
    draw = ImageDraw.Draw(img)
    cx, cy = 360 + 3*math.sin(ph*40), 520 + 2*math.cos(ph*33)
    scale = 1.0 + 0.3 * (1 - ph)
    r = int(95 * scale)
    draw.ellipse([cx-r, cy-r, cx+r, cy+r], fill=(150, 25, 25), outline=(255, 235, 235), width=8)
    draw.ellipse([cx-int(r*0.82), cy-int(r*0.82), cx+int(r*0.82), cy+int(r*0.82)],
                 outline=(255, 120, 120), width=5)
    f = ImageFont.truetype(FONT_PATH, int(150*scale))
    draw.text((cx, cy-8), str(num), font=f, fill=(255, 255, 255), stroke_width=8, stroke_fill=(16, 14, 20), anchor="mm")
    draw.text((cx, cy+r+34), "ALLO SCHIANTO!", font=font_cnt, fill=(255, 90, 90),
              stroke_width=6, stroke_fill=(16, 14, 20), anchor="mm")
    return img

def draw_ab_overlay(img, active=None, pulse=0.0, show_arrow=False, arrow_ph=0.0):
    """Scelta A/B unica schermata con icone + freccia animata verso i commenti."""
    draw = ImageDraw.Draw(img)
    y0, y1 = 640, 950
    alt = active if active else ("A" if math.sin(pulse*2.4) > 0 else "B")
    if alt == "A":
        gl = int(8 + 4*pulse)
        draw.rounded_rectangle([40-gl, y0-gl, 345+gl, y1+gl], radius=26, outline=(0, 210, 255), width=4)
    if alt == "B":
        gl = int(8 + 4*pulse)
        draw.rounded_rectangle([375-gl, y0-gl, 680+gl, y1+gl], radius=26, outline=(255, 105, 105), width=4)
    draw.rounded_rectangle([40, y0, 345, y1], radius=22, fill=(9, 30, 54), outline=(0, 185, 255),
                           width=9 if active == "A" else 5)
    # icona fulmine
    draw.polygon([(192, 668), (166, 726), (186, 726), (170, 780), (214, 716), (188, 716), (206, 668)],
                 fill=(255, 208, 70), outline=OUT_C, width=4)
    draw.text((192, 828), "A", font=font_ab_big, fill=(0, 215, 255), stroke_width=6, stroke_fill=(10, 20, 34), anchor="mm")
    draw.text((192, 880), "FERMA IL", font=font_ab_small, fill=(240, 248, 255), anchor="mm")
    draw.text((192, 908), "MONTACARICHI", font=font_ab_small, fill=(240, 248, 255), anchor="mm")
    draw.text((192, 936), "salva Marco", font=font_ab_tiny, fill=(150, 205, 245), anchor="mm")
    draw.rounded_rectangle([375, y0, 680, y1], radius=22, fill=(42, 14, 20), outline=(255, 100, 100),
                           width=9 if active == "B" else 5)
    # icona occhio chiuso / fuga nell'ombra
    draw.ellipse([487, 682, 567, 742], outline=(255, 140, 140), width=6)
    draw.line([(487, 682), (567, 742)], fill=(255, 140, 140), width=6)
    draw.text((527, 828), "B", font=font_ab_big, fill=(255, 115, 115), stroke_width=6, stroke_fill=(34, 10, 12), anchor="mm")
    draw.text((527, 880), "FUGGI", font=font_ab_small, fill=(250, 240, 240), anchor="mm")
    draw.text((527, 908), "NELL'OMBRA", font=font_ab_small, fill=(250, 240, 240), anchor="mm")
    draw.text((527, 936), "nessuno lo vede", font=font_ab_tiny, fill=(250, 190, 190), anchor="mm")
    if show_arrow:
        by = 1000
        draw.rounded_rectangle([130, by, 590, by+52], radius=26, fill=(250, 204, 74), outline=(16, 14, 20), width=4)
        draw.text((360, by+26), "VOTA A O B NEI COMMENTI!", font=font_pill, fill=(60, 40, 8), anchor="mm")
        ay = 1078 + 12*math.sin(arrow_ph*6)
        for k, (w, h) in enumerate(((64, 26), (44, 20), (26, 14))):
            yy = ay + k*24
            draw.polygon([(360-w/2, yy), (360+w/2, yy), (360, yy+h)], fill=(250, 204, 74), outline=OUT_C)
    return img


# ---------- SCENE v8 ----------
def scene_frame(s, t, fv, fa, frame_idx):
    """fv = frazione voce (0..1 durante l'audio), fa = frazione totale del segmento."""
    scene = s["scene"]
    rnd = random.Random(frame_idx)
    if scene == "hook":
        if fv < 0.42:
            img = grad_bg((8, 34, 62), (20, 74, 118))
            img = add_rays(img, t, seed=7, alpha=40, n=6)
            draw = ImageDraw.Draw(img)
            speckles(draw, t, 11, n=26)
            draw.rounded_rectangle([88, 898, 632, 985], radius=10, fill=(22, 34, 52), outline=OUT_C, width=5)
            draw.rounded_rectangle([128, 698, 592, 906], radius=8, fill=(26, 44, 68), outline=OUT_C, width=5)
            draw.rounded_rectangle([158, 728, 302, 882], radius=8, fill=(222, 186, 62), outline=OUT_C, width=5)
            draw.text((230, 805), "12V", font=font_tag, fill=(70, 58, 18), anchor="mm")
            draw.rounded_rectangle([322, 758, 562, 900], radius=8, fill=(30, 48, 74), outline=OUT_C, width=5)
            for gy in (800, 830, 860):
                draw.line([(342, gy), (542, gy)], fill=(20, 34, 52), width=5)
            draw.ellipse([520, 772, 538, 790], fill=(255, 190, 70), outline=OUT_C, width=3)
            hb = math.sin(t*2.6)*5
            jit = math.sin(t*40)*4
            hp = 1 + 0.10*math.sin(t*6)
            for (ax, bx2, hb2) in [(300, 206, hb), (420, 514, -hb)]:
                draw.line([(ax, 815), (bx2, 758+hb2)], fill=OUT_C, width=14)
                draw.line([(ax, 815), (bx2, 758+hb2)], fill=(44, 54, 70), width=8)
            for (hx, hy) in [(203, 742+hb), (517, 742-hb)]:
                for r, col in ((48*hp, (0, 120, 190)), (32*hp, (0, 190, 255)), (16*hp, (170, 240, 255))):
                    draw.ellipse([hx+jit-r, hy-r, hx+jit+r, hy+r], outline=col, width=4)
            electric_arc(draw, (225, 742+hb), (495, 742-hb), frame_idx)
            sparks(draw, 360+jit, 742, n=14, seed=frame_idx, spread=110)
            toon_hand(draw, 203, 742+hb, +1)
            toon_hand(draw, 517, 742-hb, -1)
            scene_caption(draw, "OFFICINA — ", "ATTENZIONE!", y=90)
            return cam(img, zoom=1.05+0.06*smooth(fv/0.42), cy=760)
        f = (fv-0.42)/0.58
        img = grad_bg((4, 10, 20), (10, 22, 38))
        img = add_rays(img, t, seed=9, alpha=10, n=5, color=(120, 160, 210))
        draw = ImageDraw.Draw(img)
        speckles(draw, t, 21, n=12, cmax=(90, 120, 160))
        prop_fusebox(draw, t=t)
        fy = -160 + 640*ease_in(min(f*1.15, 1.0))
        fxk = 430 + math.sin(f*7)*10*(1-f)
        draw_forklift_flat(draw, fxk, fy, s=1.15, t=t)
        tr = 2.5*f
        toon_marco(draw, 360+rnd.uniform(-tr, tr), 930+rnd.uniform(-tr, tr), t=t)
        name_tag(draw, 360, 856, "MARCO", (185, 200, 220))
        sparks(draw, fxk-250, 300, n=8, seed=frame_idx, spread=70)
        if frame_idx % 5 == 0:
            img = Image.blend(img, Image.new("RGB", (W, H), (180, 40, 30)), 0.16)
            draw = ImageDraw.Draw(img)
        draw.rounded_rectangle([40, 470, 252, 522], radius=10, fill=(172, 34, 34), outline=OUT_C, width=4)
        draw.text((146, 496), "STA CADENDO!", font=font_caption, fill=(255, 230, 230), anchor="mm")
        scene_caption(draw, "IL MONTACARICHI — ", "STA CADENDO!", y=90)
        return cam(img, zoom=1.10+0.08*smooth(f), cy=640)

    if scene == "title":
        img = grad_bg((6, 22, 44), (12, 40, 72))
        img = add_rays(img, t, seed=31, alpha=30, n=6)
        draw = ImageDraw.Draw(img)
        speckles(draw, t, 33, n=22)
        return draw_title(img)

    if scene in ("foreman", "context"):
        img = Image.new("RGB", (W, H), (24, 38, 64))
        draw = ImageDraw.Draw(img)
        wall_stripes(draw, (24, 38, 64), (34, 50, 78), (86, 60, 42), (60, 42, 30))
        prop_wall_extras(draw)
        prop_window_moon(draw, 470, 205, 660, 355)
        prop_shelf(draw)
        prop_bench(draw)
        prop_lamp(draw, dark=False, sway=math.sin(t*1.2)*7)
        prop_generator(draw, dark=False)
        prop_oil(draw)
        for pi2 in range(3):
            py2 = 756 - ((t*38 + pi2*46) % 120)
            pr2 = 8 + pi2*4
            draw.ellipse([567-pr2, py2-pr2, 567+pr2, py2+pr2], fill=(196, 204, 216))
        foreman_talking = (scene == "foreman")
        lx = 250 + math.sin(t*0.7)*20
        bx = lx - 150
        cbob = math.sin(t*6.3)*2.5
        draw.rounded_rectangle([bx-55, 905+cbob, bx+55, 980+cbob], radius=6,
                               fill=(222, 186, 62), outline=OUT_C, width=4)
        draw.line([(bx-55, 942+cbob), (bx+55, 942+cbob)], fill=OUT_C, width=3)
        draw.text((bx, 922+cbob), "12V", font=font_tag, fill=(70, 58, 18), anchor="mm")
        toon_leo(draw, lx, 980, s=1.25, expr="tired" if t < 2.5 else "worried",
                 walk=t*6, arms="forward", t=t, dim=foreman_talking,
                 mouth="talk", talk=(0.3+0.6*abs(math.sin(t*7.5))) if fv < 0.98 else 0.0)
        draw.line([(lx-53, 743), (bx+40, 912+cbob)], fill=OUT_C, width=9)
        draw.line([(lx-53, 743), (bx+40, 912+cbob)], fill=(120, 130, 148), width=5)
        name_tag(draw, lx, 380, "LEO", (130, 200, 240))
        if scene == "foreman" and t > 1.6:
            eo = ease_out((t-1.6)/0.9)
            fx = (W+90)*(1-eo) + 510*eo
            fyb = -abs(math.sin(clamp((t-1.6)/0.9, 0, 1)*math.pi*2))*12*(1-clamp((t-1.6)/0.9, 0, 1))
            toon_foreman(draw, fx, 980+fyb, s=1.45, t=t, point=True,
                         talk=0.35+0.65*abs(math.sin(t*7)) if fv < 1 else 0.0)
            name_tag(draw, fx, 980+fyb-430, "CAPOREPARTO", (255, 170, 90))
        if scene == "context" and fv > 0.62:
            pz = smooth((fv-0.62)/0.38)
            if fv > 0.74:
                for r, col in ((60+8*math.sin(t*7), (0, 150, 220)), (42, (0, 200, 255))):
                    draw.ellipse([lx-r, 878-r, lx+r, 878+r], outline=col, width=4)
                sparks(draw, lx, 700, n=8, seed=frame_idx, spread=60)
                draw.ellipse([lx-46, 842, lx+46, 922], fill=(170, 240, 255))
                draw.ellipse([lx-30, 856, lx+30, 908], fill=(225, 250, 255))
            scene_caption(draw, "IL SEGRETO DI LEO — ", "ENERGIA!", y=90)
            return cam(img, zoom=1.0+0.55*pz, cx=lx, cy=760)
        scene_caption(draw, "OFFICINA — ", "TURNO DI LEO", y=90)
        return cam(img, zoom=1.0+0.04*smooth(min(t/6, 1)), cy=700)

    if scene == "blackout":
        img = grad_bg((4, 10, 20), (10, 22, 38))
        img = add_rays(img, t, seed=9, alpha=8, n=5, color=(120, 160, 210))
        draw = ImageDraw.Draw(img)
        speckles(draw, t, 21, n=12, cmax=(90, 120, 160))
        prop_fusebox(draw, t=t)
        if frame_idx % 3:
            electric_arc(draw, (300, 522), (270, 642), frame_idx)
            electric_arc(draw, (420, 300), (470, 210), frame_idx+101, w=3)
        for _ in range(10):
            sx, sy = rnd.uniform(50, 670), rnd.uniform(0, 430)
            draw.line([(sx, sy), (sx+rnd.uniform(-8, 8), sy+rnd.uniform(18, 50))],
                      fill=(90, 200, 250), width=3)
        lx2 = 170 + math.sin(t*1.6)*7
        toon_leo(draw, lx2, 980, s=1.2, expr="scared", arms="down", t=t)
        name_tag(draw, lx2, 395, "LEO", (130, 200, 240))
        al = 0.25 + 0.2*math.sin(t*9)
        draw.ellipse([310, 180, 410, 250], fill=(220, 60, 50))
        draw.polygon([(360, 260), (300, 980), (420, 980)], fill=(200, 50, 40))
        scene_caption(draw, "BLACKOUT — ", "TOTALE", y=90)
        if frame_idx % 9 in (3, 4):
            img = Image.blend(img, Image.new("RGB", (W, H), (0, 0, 0)), 0.3)
        if t < 0.3 and frame_idx % 2 == 0:
            return cam(Image.blend(img, Image.new("RGB", (W, H), (225, 232, 245)), 0.4*(1-t/0.3)))
        return cam(img, zoom=1.06, cy=660)

    if scene == "forklift":
        img = grad_bg((4, 10, 20), (10, 22, 38))
        img = add_rays(img, t, seed=9, alpha=10, n=5, color=(120, 160, 210))
        draw = ImageDraw.Draw(img)
        speckles(draw, t, 21, n=12, cmax=(90, 120, 160))
        prop_fusebox(draw, t=t)
        local = ease_in(min(fa*1.02, 1.0))
        fy = -90 + 710*local
        fxk = 430 + math.sin(fa*7)*12*(1-fa)
        draw_forklift_flat(draw, fxk, fy, s=1.3, t=t)
        tr = 2.6*fa**2 if fa > 0.4 else 0
        toon_marco(draw, 360+rnd.uniform(-tr, tr), 930+rnd.uniform(-tr, tr), t=t)
        name_tag(draw, 360, 856, "MARCO", (185, 200, 220))
        sparks(draw, fxk-280, 300, n=8, seed=frame_idx, spread=70)
        draw.rounded_rectangle([170, 452, 382, 504], radius=10, fill=(172, 34, 34), outline=OUT_C, width=4)
        draw.text((276, 478), "STA CADENDO!", font=font_caption, fill=(255, 230, 230), anchor="mm")
        scene_caption(draw, "PERICOLO — ", "3..2..1", y=90)
        amp = 3 + 14*fa**2
        return cam(img, zoom=1.30, cx=420, cy=620, shx=rnd.uniform(-amp, amp), shy=rnd.uniform(-amp, amp)*0.6)

    if scene == "power":
        img = grad_bg((4, 10, 20), (10, 22, 38))
        img = add_rays(img, t, seed=9, alpha=10, n=5, color=(120, 160, 210))
        draw = ImageDraw.Draw(img)
        speckles(draw, t, 21, n=14, cmax=(90, 120, 160))
        prop_fusebox(draw, t=t)
        pr = 150 + 18*math.sin(t*6)
        for r, col in ((pr+40, (0, 110, 175)), (pr, (0, 175, 240)), (pr-38, (90, 220, 255))):
            draw.ellipse([360-r, 620-r, 360+r, 620+r], outline=col, width=5)
        tx = 360 + math.sin(t*32)*2.2
        toon_leo(draw, tx, 980, s=1.3, expr="determined", arms="up", t=t, glow_eyes=True,
                 talk=(0.25+0.6*abs(math.sin(t*8))) if fv < 1 else 0.0)
        for hx in (tx-120, tx+120):
            for r, col in ((26, (0, 130, 200)), (17, (0, 195, 255))):
                draw.ellipse([hx-r, 536-r, hx+r, 536+r], outline=col, width=4)
        electric_arc(draw, (tx-120, 520), (tx-60, 380), frame_idx, w=3)
        electric_arc(draw, (tx+120, 520), (tx+60, 380), frame_idx+77, w=3)
        sparks(draw, tx, 610, n=18, seed=frame_idx, spread=150)
        for _ in range(4):
            py = 940 - ((t*260 + rnd.uniform(0, 220)) % 560)
            draw.line([(tx+rnd.uniform(-90, 90), py), (tx+rnd.uniform(-90, 90), py-26)],
                      fill=(120, 225, 255), width=3)
        name_tag(draw, 645, 520, "LEO", (130, 200, 240))
        draw.text((360, 130), "L'ENERGIA TRABOCCA!", font=font_scene, fill=(120, 210, 250), anchor="mm")
        scene_caption(draw, "LEO — ", "IL POTERE", y=90)
        amp = 2 + 3*math.sin(t*3)**2
        return cam(img, zoom=1.0+0.10*smooth(fa), cy=680, shx=rnd.uniform(-amp, amp))

    if scene == "choice":
        img = grad_bg((6, 26, 50), (16, 58, 98))
        img = add_rays(img, t, seed=13, alpha=34, n=6)
        draw = ImageDraw.Draw(img)
        speckles(draw, t, 17, n=26)
        lk = math.sin(t*0.85)*16
        cx, cy, r = 360 + math.sin(t*1.1)*7, 470 + math.sin(t*1.8)*4, 250
        for exx in (cx-r+2, cx+r-42):
            draw.ellipse([exx, cy-30, exx+40, cy+40], fill=(233, 183, 142), outline=OUT_C, width=6)
        draw.ellipse([cx-r, cy-r, cx+r, cy+r], fill=(233, 183, 142), outline=OUT_C, width=10)
        draw.chord([cx-r, cy-r, cx+r, cy-118], 180, 360, fill=(74, 46, 30), outline=OUT_C, width=10)
        for i, dx in enumerate((-150, -70, 0, 70, 150)):
            ty = cy-(170+(i % 2)*18)
            draw.polygon([(cx+dx-16, cy-152), (cx+dx, ty), (cx+dx+16, cy-152)],
                         fill=(74, 46, 30), outline=OUT_C, width=3)
        for sgn in (-1, 1):
            draw.line([(cx+sgn*218, cy-150), (cx+sgn*232, cy+50)], fill=OUT_C, width=30)
            draw.line([(cx+sgn*218, cy-150), (cx+sgn*232, cy+50)], fill=(74, 46, 30), width=22)
        bl = (t % 4.3) < 0.13
        for ex in (cx-100, cx+100):
            draw.ellipse([ex-62, cy-50, ex+62, cy+50], fill=(255, 255, 255), outline=OUT_C, width=5)
            if bl:
                draw.rectangle([ex-62, cy-50, ex+62, cy-6], fill=(233, 183, 142))
                draw.line([(ex-62, cy-6), (ex+62, cy-6)], fill=OUT_C, width=5)
            else:
                draw.ellipse([ex+lk-20, cy-20, ex+lk+20, cy+20], fill=(62, 128, 190), outline=OUT_C, width=3)
                draw.ellipse([ex+lk-8, cy-8, ex+lk+8, cy+8], fill=(12, 24, 44))
                draw.ellipse([ex+lk-15, cy-17, ex+lk-6, cy-8], fill=(210, 235, 255))
        draw.line([(cx-165, cy-88), (cx-50, cy-112)], fill=(74, 46, 30), width=12)
        draw.line([(cx+50, cy-112), (cx+165, cy-88)], fill=(74, 46, 30), width=12)
        trem = math.sin(t*25)*6
        draw.rounded_rectangle([cx-48, cy+140+trem, cx+48, cy+166+trem], radius=10,
                               fill=(255, 255, 255), outline=OUT_C, width=5)
        for vx in (-16, 0, 16):
            draw.line([(cx+vx, cy+140+trem), (cx+vx, cy+166+trem)], fill=(150, 150, 155), width=3)
        for sbx in (cx-195, cx+155):
            draw.ellipse([sbx, cy+85, sbx+42, cy+120], fill=(224, 148, 128))
        draw.arc([cx-60, cy+180, cx+60, cy+228], 20, 160, fill=OUT_C, width=5)
        name_tag(draw, 555, 155, "LEO", (130, 200, 240))
        scene_caption(draw, "LA SCELTA — ", "A O B?", y=90)
        return cam(img, zoom=1.02+0.05*smooth(fa), cy=470)
    raise ValueError(scene)


import imageio.v2 as imageio
silent_path = os.path.join(BASE, "v9_silent.mp4")
writer = imageio.get_writer(silent_path, fps=FPS, codec="libx264", quality=7, macro_block_size=None)
frame_idx = 0
for seg_i, seg in enumerate(SEGS):
    if seg_i > 0:
        for _ in range(int(GAP*FPS)):
            writer.append_data(np.zeros((H, W, 3), dtype=np.uint8)); frame_idx += 1
    n_frames = int(round(seg["total"] * FPS))
    for fi in range(n_frames):
        t = fi / FPS
        fa = fi / max(n_frames-1, 1)
        fv = min(t / seg["dur"], 1.0)
        frame = scene_frame(seg, t, fv, fa, frame_idx)
        if fi < 8:
            frame = cam(frame, zoom=1.0+0.055*(1-fi/8.0))
        global_t = frame_idx / FPS
        if global_t < 0.5:
            frame = Image.blend(Image.new("RGB", (W, H), (0, 0, 0)), frame, global_t/0.5)
        if seg["audio"] and fv < 1.0:
            for c in seg["chunks"]:
                if c["t0"] <= t < c["t1"]:
                    fr_in = (t - c["t0"]) / max(c["t1"] - c["t0"], 1e-3)
                    frame = draw_sub_karaoke(frame, c, fr_in, seg["kws"])
                    break
        if seg["scene"] == "forklift" and t >= seg["dur"]:
            h = t - seg["dur"]
            num = max(1, 3 - int(h / 0.8))
            ph = (h % 0.8) / 0.8
            frame = draw_countdown(frame, num, ph)
        if seg["scene"] == "choice" and t >= OVERLAY_START:
            active = None
            for c in seg["chunks"]:
                if c["t0"] <= t < c["t1"]:
                    wl = [w.lower() for w in c["words"]]
                    if any(w.startswith("a:") for w in wl): active = "A"
                    if any(w.startswith("b:") for w in wl): active = "B"
            frame = draw_ab_overlay(frame, active=active, pulse=math.sin(t*6),
                                    show_arrow=(t >= VOTE_START), arrow_ph=t)
        if seg_i > 0 and fi < 6:
            frame = Image.blend(frame, Image.new("RGB", (W, H), (0, 0, 0)), (1-fi/6)*0.9)
        if seg_i < len(SEGS)-1 and fi > n_frames-7:
            frame = Image.blend(frame, Image.new("RGB", (W, H), (0, 0, 0)), ((n_frames-1-fi)/6)*0.9)
        if global_t > TOTAL - 1.0:
            frame = Image.blend(frame, Image.new("RGB", (W, H), (0, 0, 0)),
                                clamp((global_t-(TOTAL-1.0))/1.0, 0, 1))
        writer.append_data(np.asarray(frame)); frame_idx += 1
        if frame_idx % 300 == 0:
            print(f"frame {frame_idx}...", flush=True)
for _ in range(int(TAIL*FPS)):
    writer.append_data(np.zeros((H, W, 3), dtype=np.uint8)); frame_idx += 1
writer.close()
print(f"Video silenzioso v9: {frame_idx} frame", flush=True)

# ---------- AUDIO: voci + musica + SFX sintetizzati ----------
SR = 44100
def decode_pcm(path):
    r = subprocess.run([FFMPEG, "-i", path, "-f", "f32le", "-acodec", "pcm_f32le",
                        "-ac", "1", "-ar", str(SR), "-"], capture_output=True)
    return np.frombuffer(r.stdout, dtype=np.float32).copy()

N = int((TOTAL + 1.0) * SR)
voice = np.zeros(N, np.float32)
for seg, st in zip(SEGS, STARTS):
    if seg["audio"]:
        v = decode_pcm(os.path.join(AUD_DIR, seg["audio"]))
        i0 = int(st * SR)
        voice[i0:i0+len(v)] += v
mask = (np.abs(voice) > 1e-3).astype(np.float32)
mask = np.convolve(mask, np.ones(4410, np.float32)/4410, mode="same")
duck = 1.0 - 0.68*np.clip(mask*8, 0, 1)

tt = np.arange(N) / SR
env = np.zeros(N, np.float32)
for seg, st in zip(SEGS, STARTS):
    i0, i1 = int(st*SR), int(min(st+seg["total"], TOTAL)*SR)
    env[i0:i1] = seg["intensity"]
music = (0.16*np.sin(2*np.pi*55*tt) + 0.10*np.sin(2*np.pi*82.5*tt)
         + 0.06*np.sin(2*np.pi*110*tt)*(0.6+0.4*np.sin(2*np.pi*1.3*tt)))
music += 0.09*(np.sin(2*np.pi*2.2*tt)**2)*(0.4+0.6*env)
music = (music*env*duck*0.55).astype(np.float32)

sfx = np.zeros(N, np.float32)
def add(sig, t0):
    i0 = int(t0*SR)
    i1 = min(i0+len(sig), N)
    if i1 > i0: sfx[i0:i1] += sig[:i1-i0]
def crackle(t0, amp=0.5):
    d = 0.07; n = int(d*SR)
    add((np.random.randn(n)*np.exp(-np.linspace(0, 6, n))*amp).astype(np.float32), t0)
def beep(t0, f=880, d=0.09, amp=0.35):
    n = int(d*SR); x = np.arange(n)/SR
    add((np.sin(2*np.pi*f*x)*amp).astype(np.float32), t0)
def thump(t0, f=52, d=0.30, amp=0.85):
    n = int(d*SR); x = np.arange(n)/SR
    add((np.sin(2*np.pi*f*x)*np.exp(-x*9)*amp).astype(np.float32), t0)
def sweep(t0, d=1.3, amp=0.22):
    n = int(d*SR); x = np.arange(n)/SR
    f = 600 + 400*(x/d)
    add((np.sin(2*np.pi*f*x)*(0.6+0.4*np.sin(2*np.pi*6*x))*amp).astype(np.float32), t0)
def heartbeat(t0, beats=3, amp=0.75):
    for k in range(beats):
        t1 = t0 + k*1.0
        thump(t1, 48, 0.14, amp); thump(t1+0.22, 44, 0.12, amp*0.6)
# [EDIT-5] eventi SFX: crackle|beep|thump|sweep|heartbeat|riser|ding|rumble
st_hook, st_title, st_fore, st_ctx, st_blk, st_fork, st_pow, st_ch = STARTS
seg_f = next(s for s in SEGS if s["scene"] == "forklift")
for tt0 in (st_hook+0.15, st_hook+1.3, st_hook+2.8, st_blk+0.5, st_blk+1.2, st_pow+1.0, st_pow+3.0):
    crackle(tt0)
sweep(st_blk+0.05); thump(st_blk+0.1)
r0, r1 = int(st_fork*SR), int((st_fork+seg_f["total"])*SR)
rng = np.random.randn(r1-r0).astype(np.float32)
rum = np.cumsum(rng); rum -= np.linspace(rum[0], rum[-1], len(rum))
rum /= (np.abs(rum).max()+1e-9)
sfx[r0:r1] += (rum*0.28).astype(np.float32)
heartbeat(st_fork+seg_f["dur"]-1.6, 4)
beep(st_fork+seg_f["dur"]); beep(st_fork+seg_f["dur"]+0.8); beep(st_fork+seg_f["dur"]+1.6, f=990)
riser0 = st_ch - 3.2
rn = int(4.2*SR); x = np.arange(rn)/SR
rz = np.random.randn(rn).astype(np.float32)
rr = np.convolve(rz, np.ones(24, np.float32)/24, mode="same")
add((rr*np.linspace(0, 1, rn)**2*0.42).astype(np.float32), riser0)
thump(st_ch+0.05, 40, 0.5, 0.9)
ding = np.sin(2*np.pi*1320*np.arange(int(0.5*SR))/SR)*np.exp(-np.arange(int(0.5*SR))/SR*6)
add((ding*0.28).astype(np.float32), VOTE_START + st_ch)
mix = voice + music + sfx
mix = np.clip(mix / (np.abs(mix).max()+1e-9) * 0.9, -0.95, 0.95)
mix_wav = os.path.join(BASE, "v9_mix.wav")
import wave as _wave
with _wave.open(mix_wav, "w") as wf:
    wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR)
    wf.writeframes((mix*32767).astype(np.int16).tobytes())
print("mix audio ok (musica+SFX sintetizzati, ducking sulla voce)", flush=True)

final_mp4 = os.path.join(BASE, "Scintille_nel_Buio_Ep1_v9.mp4")
subprocess.run([FFMPEG, "-y", "-i", silent_path, "-i", mix_wav,
                "-vf", "scale=1080:1920:flags=lanczos",
                "-c:v", "libx264", "-crf", "22", "-preset", "medium", "-r", "30", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", final_mp4],
               check=True, capture_output=True, text=True)
print(f"FINALE 1080x1920@30: {final_mp4}", flush=True)
os.remove(silent_path); os.remove(mix_wav)
