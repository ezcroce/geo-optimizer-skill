#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
IL QUADERNO CHE SCRIVE IL DOMANI — Episodio 1
Render parametrico 2D verticale (1080x1920, 30fps) per TikTok/Reels/Shorts.
Tutto disegnato in PIL: personaggi, sfondi, quaderno, orologio, magia, UI, sottotitoli.
"""
import math, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import imageio.v2 as imageio

W, H = 1080, 1920
FPS = 30
# TOTAL calcolata dinamicamente dalle durate dei segmenti audio (vedi SEG)
N = 0  # impostata dopo il caricamento dei segmenti
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

# ------------------------------------------------------------------ palette
ZOE = dict(skin=(246,201,166), skin_sh=(224,169,130), hair=(138,90,43),
           hoodie=(255,210,63), hoodie_sh=(226,178,38), backpack=(123,94,167),
           pants=(72,92,142), shoe=(58,48,54), outline=(58,42,31), blush=(255,150,150))
TOM = dict(skin=(242,194,155), skin_sh=(217,169,130), hair=(92,62,42),
           cap=(62,120,178), glasses=(34,34,34), hoodie=(143,191,159),
           hoodie_sh=(110,160,128),
           pants=(82,82,98), shoe=(55,50,60), outline=(42,42,42), blush=(255,160,160))
BRI = dict(fur=(217,161,91), fur_sh=(185,126,60), muzzle=(242,216,176),
           outline=(90,58,30), tongue=(214,110,110))

# ------------------------------------------------------------------ fonts
def font(sz): return ImageFont.truetype(FONT, sz)
def sfont(sz): return ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", sz)

# ------------------------------------------------------------------ helpers
def glow(size, rgb):
    a = np.zeros((size, size, 4), dtype=np.float64)
    Y, X = np.mgrid[0:size, 0:size]
    cx = cy = size / 2.0
    r = np.sqrt((X - cx) ** 2 + (Y - cy) ** 2) / (size / 2.0)
    r = np.clip(r, 0, 1)
    alpha = (1 - r) ** 2 * 255
    a[..., 0] = rgb[0]; a[..., 1] = rgb[1]; a[..., 2] = rgb[2]; a[..., 3] = alpha
    return Image.fromarray(a.astype(np.uint8), "RGBA")

def ac(scene, glow_img, cx, cy):
    x = int(cx - glow_img.width / 2); y = int(cy - glow_img.height / 2)
    scene.alpha_composite(glow_img, (x, y))

def vgrad(h, c0, c1, w=W):
    c0 = np.array(c0, float); c1 = np.array(c1, float)
    t = np.linspace(0, 1, h)[:, None]
    arr = (c0[None, None, :] * (1 - t)[:, :, None] + c1[None, None, :] * t[:, :, None])
    return np.repeat(arr, w, axis=1).astype(np.uint8)

def blank(): return Image.new("RGBA", (W, H), (0, 0, 0, 255))

def place(scene, sprite, cx, cy_bottom, target_h, angle=0.0, breath=0.0):
    sh = int(target_h * (1 + 0.02 * math.sin(breath)))
    scale = sh / sprite.height
    w = int(sprite.width * scale); h = int(sh)
    s = sprite.resize((w, h), Image.LANCZOS)
    if angle:
        s = s.rotate(angle, expand=True, resample=Image.BICUBIC)
    x = int(cx - s.width / 2); y = int(cy_bottom - s.height)
    scene.paste(s, (x, y), s)
    return (x, y, w, h)

# ------------------------------------------------------------------ backgrounds
def bg_nbook():
    img = blank()
    a = vgrad(H, (38, 28, 48), (62, 42, 58))
    img.paste(Image.fromarray(a, "RGB").convert("RGBA"))
    rd = ImageDraw.Draw(img)
    rnd = random.Random(3)
    for _ in range(26):
        x, y, r = rnd.randint(0, W), rnd.randint(0, H), rnd.randint(6, 22)
        rd.ellipse([x - r, y - r, x + r, y + r], fill=(255, 220, 160, 22))
    g = glow(900, (255, 200, 110)).resize((900, 900))
    img.alpha_composite(g, (W // 2 - 450, H // 2 - 520))
    return img

def bg_bedroom():
    img = blank()
    a = vgrad(H, (35, 28, 55), (74, 54, 84))
    img.paste(Image.fromarray(a, "RGB").convert("RGBA"))
    d = ImageDraw.Draw(img)
    # window
    d.rounded_rectangle([742, 175, 1010, 560], radius=18, fill=(30, 36, 72), outline=(120, 86, 62), width=12)
    d.line([876, 175, 876, 560], fill=(120, 86, 62), width=6)
    d.line([742, 367, 1010, 367], fill=(120, 86, 62), width=6)
    d.ellipse([905, 250, 968, 313], fill=(240, 236, 205))
    rnd = random.Random(5)
    for _ in range(30):
        x0, x1 = sorted([rnd.randint(752, 1000), rnd.randint(752, 1000)])
        y0, y1 = sorted([rnd.randint(190, 545), rnd.randint(190, 545)])
        d.ellipse([x0, y0, x1 + 3, y1 + 3], fill=(255, 255, 255, 180))
    # floor
    d.rectangle([0, 1730, W, H], fill=(92, 72, 96))
    d.ellipse([260, 1690, 920, 1900], fill=(150, 110, 142))
    # bed
    d.rounded_rectangle([90, 1400, 640, 1830], radius=40, fill=(196, 150, 172), outline=(120, 86, 110), width=8)
    d.ellipse([140, 1410, 360, 1560], fill=(248, 244, 236), outline=(150, 120, 140), width=6)
    # lamp glow
    gl = glow(520, (255, 200, 120))
    img.alpha_composite(gl, (60, 760))
    return img

def bg_park():
    img = blank()
    a = vgrad(H, (150, 200, 240), (206, 230, 246))
    img.paste(Image.fromarray(a, "RGB").convert("RGBA"))
    d = ImageDraw.Draw(img)
    # sun
    img.alpha_composite(glow(360, (255, 240, 170)), (40, 60))
    d.ellipse([120, 130, 250, 260], fill=(255, 244, 180))
    # clouds
    for cx, cy, s in [(760, 250, 1.0), (420, 360, 0.7), (900, 520, 0.8)]:
        for ox, oy, r in [(-70, 10, 60), (0, -10, 80), (70, 10, 60), (0, 30, 70)]:
            d.ellipse([cx + ox * s - r, cy + oy * s - r, cx + ox * s + r, cy + oy * s + r], fill=(255, 255, 255, 230))
    # grass
    d.polygon([(0, 1180), (W, 1080), (W, H), (0, H)], fill=(104, 178, 96))
    d.polygon([(0, 1320), (W, 1240), (W, H), (0, H)], fill=(86, 160, 80))
    # path
    d.polygon([(380, H), (520, 1180), (760, 1180), (900, H)], fill=(206, 180, 140))
    # trees
    for tx in (150, 940):
        d.rectangle([tx - 26, 980, tx + 26, 1320], fill=(120, 84, 56), outline=(90, 60, 40), width=4)
        for ex, ey, r in [(-90, 900, 120), (90, 900, 120), (0, 800, 140)]:
            d.ellipse([tx + ex - r, ey - r, tx + ex + r, ey + r], fill=(70, 150, 78), outline=(50, 120, 60), width=5)
    # bench
    d.rounded_rectangle([470, 1380, 760, 1440], radius=14, fill=(150, 104, 66), outline=(110, 74, 46), width=6)
    d.rectangle([490, 1440, 510, 1540], fill=(150, 104, 66))
    d.rectangle([720, 1440, 740, 1540], fill=(150, 104, 66))
    # flowers
    rnd = random.Random(9)
    for _ in range(22):
        x = rnd.randint(40, W - 40); y = rnd.randint(1380, 1860)
        col = rnd.choice([(255, 120, 150), (255, 220, 120), (255, 255, 255)])
        d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=col)
    return img

def bg_magic():
    img = blank()
    Y, X = np.mgrid[0:H, 0:W]
    cx, cy = W / 2, H * 0.42
    r = np.sqrt((X - cx) ** 2 + (Y - cy) ** 2) / 1000.0
    r = np.clip(r, 0, 1)
    base = np.array([40, 24, 56], float)
    edge = np.array([18, 10, 26], float)
    col = (base[None, None, :] * (1 - r[..., None]) + edge[None, None, :] * r[..., None]).astype(np.uint8)
    img.paste(Image.fromarray(col, "RGB").convert("RGBA"))
    img.alpha_composite(glow(1000, (150, 90, 180)).resize((1000, 1000)), (W // 2 - 500, int(H * 0.42) - 500))
    d = ImageDraw.Draw(img)
    rnd = random.Random(11)
    for _ in range(40):
        x, y, r2 = rnd.randint(0, W), rnd.randint(0, H), rnd.randint(3, 9)
        d.ellipse([x - r2, y - r2, x + r2, y + r2], fill=(200, 150, 255, 40))
    return img

BG = {"NBOOK": bg_nbook(), "BED": bg_bedroom(), "PARK": bg_park(), "MAGIC": bg_magic()}

# NOTE: PHASES viene definita dinamicamente dopo il caricamento dei segmenti audio
FADE = 0.7

def get_bg(t):
    cur = None; nxt = None
    for i, (s, e, k) in enumerate(PHASES):
        if t < e or i == len(PHASES) - 1:
            cur = k
            if t > e - FADE and i < len(PHASES) - 1:
                nxt = PHASES[i + 1][2]
            break
    base = BG[cur].copy()
    if nxt is not None:
        w = (PHASES[[p[2] for p in PHASES].index(cur)][1] - t) / FADE
        tmp = BG[nxt].copy()
        tmp.putalpha(int(255 * (1 - w)))
        base.alpha_composite(tmp)
    return base

# ------------------------------------------------------------------ characters
def make_kid(p, blink=False, mouth=0.0, surprise=False, look=0):
    L = Image.new("RGBA", (600, 900)); d = ImageDraw.Draw(L); cx = 300; ol = p["outline"]
    if "backpack" in p:
        d.rounded_rectangle([cx - 120, 300, cx + 120, 480], radius=42, fill=p["backpack"], outline=ol, width=4)
    d.rounded_rectangle([cx - 82, 700, cx - 22, 884], radius=26, fill=p["pants"], outline=ol, width=4)
    d.rounded_rectangle([cx + 22, 700, cx + 82, 884], radius=26, fill=p["pants"], outline=ol, width=4)
    for sx in (cx - 80, cx + 24):
        d.ellipse([sx, 852, sx + 96, 896], fill=p["shoe"], outline=ol, width=3)
    d.rounded_rectangle([cx - 142, 360, cx + 142, 724], radius=72, fill=p["hoodie"], outline=ol, width=5)
    d.rounded_rectangle([cx + 8, 360, cx + 142, 724], radius=72, fill=p["hoodie_sh"])
    d.rounded_rectangle([cx - 142, 360, cx + 142, 724], radius=72, outline=ol, width=5)
    d.rounded_rectangle([cx - 178, 400, cx - 120, 604], radius=28, fill=p["hoodie"], outline=ol, width=4)
    d.rounded_rectangle([cx + 120, 400, cx + 178, 604], radius=28, fill=p["hoodie"], outline=ol, width=4)
    for hx in (cx - 150, cx + 118):
        d.ellipse([hx, 580, hx + 58, 638], fill=p["skin"], outline=ol, width=3)
    d.rectangle([cx - 30, 308, cx + 30, 366], fill=p["skin"])
    d.ellipse([cx - 132, 150, cx + 132, 332], fill=p["hair"])
    d.ellipse([cx - 122, 120, cx + 122, 360], fill=p["skin"], outline=ol, width=4)
    d.ellipse([cx - 128, 235, cx - 90, 277], fill=p["skin"], outline=ol, width=3)
    d.ellipse([cx + 90, 235, cx + 128, 277], fill=p["skin"], outline=ol, width=3)
    if p.get("cap"):
        d.rounded_rectangle([cx - 126, 92, cx + 126, 176], radius=42, fill=p["cap"], outline=ol, width=4)
        d.ellipse([cx - 132, 116, cx + 132, 200], fill=p["cap"])
        d.rounded_rectangle([cx - 132, 158, cx + 34, 192], radius=16, fill=p["cap"], outline=ol, width=3)
    else:
        d.pieslice([cx - 122, 86, cx + 122, 262], 180, 360, fill=p["hair"])
        d.ellipse([cx - 134, 150, cx + 6, 256], fill=p["hair"])
        d.ellipse([cx - 6, 150, cx + 134, 256], fill=p["hair"])
    ey = 236; er = 38 if surprise else 30
    for ex in (cx - 56, cx + 56):
        if blink:
            d.line([ex - 30, ey, ex + 30, ey], fill=p["skin_sh"], width=10)
            d.line([ex - 30, ey, ex + 30, ey], fill=ol, width=3)
        else:
            d.ellipse([ex - er, ey - er, ex + er, ey + er], fill=(255, 255, 255), outline=ol, width=3)
            pr = 17 if not surprise else 13
            d.ellipse([ex - er // 2 + look, ey - pr, ex + er // 2 + look, ey + pr], fill=(42, 32, 32))
            d.ellipse([ex - er // 2 + look - 9, ey - pr - 9, ex - er // 2 + look - 1, ey - pr - 1], fill=(255, 255, 255))
    if p.get("glasses"):
        for ex in (cx - 56, cx + 56):
            d.ellipse([ex - 42, ey - 42, ex + 42, ey + 42], outline=p["glasses"], width=6)
        d.line([cx - 14, ey, cx + 14, ey], fill=p["glasses"], width=6)
    d.ellipse([cx - 9, ey + 32, cx + 9, ey + 48], fill=p["skin_sh"])
    if surprise:
        d.ellipse([cx - 24, ey + 62, cx + 24, ey + 104], fill=(150, 60, 60), outline=ol, width=3)
    elif mouth > 0.15:
        mo = int(22 * mouth) + 8
        d.ellipse([cx - mo, ey + 64, cx + mo, ey + 64 + mo], fill=(160, 62, 62), outline=ol, width=3)
    else:
        d.arc([cx - 32, ey + 56, cx + 32, ey + 98], 20, 160, fill=ol, width=6)
    for bx in (cx - 98, cx + 64):
        d.ellipse([bx, ey + 52, bx + 36, ey + 78], fill=p["blush"] + (70,))
    return L

def make_puppy(blink=False, mouth=0.0, surprise=False):
    L = Image.new("RGBA", (520, 520)); d = ImageDraw.Draw(L); cx = 260; ol = BRI["outline"]
    # tail
    d.ellipse([400, 250, 500, 330], fill=BRI["fur"], outline=ol, width=4)
    # body
    d.ellipse([120, 250, 410, 470], fill=BRI["fur"], outline=ol, width=5)
    d.ellipse([260, 250, 410, 470], fill=BRI["fur_sh"])
    d.ellipse([120, 250, 410, 470], outline=ol, width=5)
    # legs
    for lx in (160, 300):
        d.rounded_rectangle([lx, 410, lx + 60, 500], radius=22, fill=BRI["fur"], outline=ol, width=4)
    # head
    d.ellipse([150, 70, 370, 300], fill=BRI["fur"], outline=ol, width=5)
    # ears (floppy)
    d.ellipse([120, 90, 200, 250], fill=BRI["fur_sh"], outline=ol, width=4)
    d.ellipse([320, 90, 400, 250], fill=BRI["fur_sh"], outline=ol, width=4)
    # muzzle
    d.ellipse([210, 200, 360, 300], fill=BRI["muzzle"], outline=ol, width=3)
    # eyes
    for ex in (225, 320):
        if blink:
            d.line([ex - 18, 165, ex + 18, 165], fill=ol, width=6)
        else:
            d.ellipse([ex - 20, 145, ex + 20, 185], fill=(255, 255, 255), outline=ol, width=3)
            d.ellipse([ex - 11, 156, ex + 11, 178], fill=(42, 32, 32))
            d.ellipse([ex - 13, 150, ex - 4, 159], fill=(255, 255, 255))
    # nose
    d.ellipse([248, 215, 292, 252], fill=(60, 40, 30), outline=ol, width=3)
    if surprise:
        d.ellipse([255, 250, 285, 290], fill=BRI["tongue"], outline=ol, width=3)
    elif mouth > 0.15:
        d.ellipse([255, 252, 285, 252 + int(20 * mouth) + 6], fill=BRI["tongue"], outline=ol, width=3)
    else:
        d.arc([248, 248, 292, 286], 20, 160, fill=ol, width=5)
    d.ellipse([200, 215, 228, 240], fill=(255, 170, 170, 90))
    d.ellipse([292, 215, 320, 240], fill=(255, 170, 170, 90))
    return L

def make_notebook(open_lines=3):
    L = Image.new("RGBA", (760, 560)); d = ImageDraw.Draw(L)
    d.rounded_rectangle([20, 40, 740, 520], radius=24, fill=(120, 80, 60), outline=(70, 45, 35), width=8)
    d.rounded_rectangle([44, 64, 716, 496], radius=14, fill=(250, 242, 220), outline=(200, 190, 170), width=4)
    d.line([380, 70, 380, 492], fill=(180, 170, 150), width=6)
    for i in range(1, 12):
        y = 110 + i * 32
        d.line([70, y, 360, y], fill=(200, 195, 180), width=3)
        d.line([400, y, 690, y], fill=(200, 195, 180), width=3)
    return L

# ------------------------------------------------------------------ effects
def draw_sparkles(scene, t, count=16):
    d = ImageDraw.Draw(scene); rnd = random.Random(7)
    for i in range(count):
        x = (i * 103 + math.sin(t * 1.3 + i) * 130) % W
        y = (H - ((t * 50 + i * 149) % (H + 100)))
        tw = 0.5 + 0.5 * math.sin(t * 5 + i * 1.7)
        a = int(210 * tw); s = 5 + int(7 * tw)
        col = (255, 224, 130, a)
        d.line([x - s, y, x + s, y], fill=col, width=3)
        d.line([x, y - s, x, y + s], fill=col, width=3)
        d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=col)

def draw_clock(scene, cx, cy, r, t, tension=0.0):
    d = ImageDraw.Draw(scene)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(250, 244, 224), outline=(70, 50, 40), width=10)
    for i in range(12):
        ang = i * math.pi / 6
        x0 = cx + math.sin(ang) * (r - 22); y0 = cy - math.cos(ang) * (r - 22)
        x1 = cx + math.sin(ang) * (r - 8); y1 = cy - math.cos(ang) * (r - 8)
        d.line([x0, y0, x1, y1], fill=(70, 50, 40), width=5)
    if tension > 0:
        mAng = -math.pi / 2 + t * 9.0
        hAng = -math.pi / 2 + t * 0.8
    else:
        mAng = -math.pi / 2 + (t * 0.6) % (2 * math.pi)
        hAng = -math.pi / 2 + (t * 0.05) % (2 * math.pi)
    for ang, ln, w, c in [(hAng, r * 0.55, 9, (70, 50, 40)), (mAng, r * 0.82, 6, (150, 40, 40))]:
        x1 = cx + math.sin(ang) * ln; y1 = cy - math.cos(ang) * ln
        d.line([cx, cy, x1, y1], fill=c, width=w, joint="curve")
    d.ellipse([cx - 12, cy - 12, cx + 12, cy + 12], fill=(70, 50, 40))
    if tension > 0:
        ft = font(54)
        d.text((cx, cy + r + 30), "16:00", font=ft, fill=(255, 220, 120), anchor="mm")
        # depleting ring
        frac = max(0.0, min(1.0, (42.24 - t) / 11.5))
        d.arc([cx - r - 26, cy - r - 26, cx + r + 26, cy + r + 26], -90,
              -90 + int(360 * frac), fill=(255, 200, 110), width=12)

def draw_button(scene, cx, cy, w, h, letter, label, accent, appear):
    a = max(0.0, min(1.0, appear))
    d = ImageDraw.Draw(scene)
    bw = int(w * (0.7 + 0.3 * a)); bh = int(h * (0.7 + 0.3 * a))
    x = int(cx - bw / 2); y = int(cy - bh / 2)
    d.rounded_rectangle([x, y, x + bw, y + bh], radius=30, fill=(24, 18, 34, 235),
                        outline=accent, width=8)
    d.text((x + bw * 0.18, cy), letter, font=font(int(70 * a + 20)), fill=accent, anchor="lm")
    d.text((x + bw * 0.34, cy - 14), label[0], font=font(int(26 * a + 6)), fill=(255, 255, 255), anchor="lm")
    d.text((x + bw * 0.34, cy + 18), label[1], font=font(int(26 * a + 6)), fill=(230, 230, 240), anchor="lm")

# ------------------------------------------------------------------ subtitles
import wave as _wave
SEG_TEXTS = [
    "Ferma lo scorrimento. Questo quaderno ha già scritto il domani… prima che succedesse.",
    "Zoe l'ha trovato in soffitta. Ogni notte, a mezzanotte, scrive il giorno dopo. Ieri ha scritto: \"Piove alle 15:00\". E alle 15:00… ha davvero piovuto.",
    "Stasera il quaderno ha scritto: \"Domani, alle 16:00, Briciola scomparirà dal parco.\" Zoe è scioccata. Tommaso adora il suo Briciola.",
    "Le 16:00 si avvicinano. L'orologio corre veloce. Zoe cammina avanti e indietro. Il quaderno brilla, e la penna scrive da sola, tremante.",
    "Zoe deve scegliere. Cambiare il domani… o leggerlo, anche se il futuro si fissa?",
    "Scrivere o leggere? Vota A o B nei commenti. Nella parte 2 scopriremo cosa succede davvero!",
]
SEG_FILES = [f"audio/seg{i}.wav" for i in range(6)]
GAPS = [0.6, 0.4, 0.4, 0.4, 0.4]
MIST = set("quaderno scritto scrive scrivere leggere leggere leggere futuro fissa fissa prezzo scorrimento ferma domani succedesse succede scomparirà scomparsa profezia mistero magia mezzanotte parco 16:00 15:00".split())
PERS = set("zoe tommaso briciola".split())

def load_dur(f):
    w = _wave.open(os.path.join(os.path.dirname(__file__), f), "rb")
    return w.getnframes() / w.getframerate()

SEG = []
_t = 0.0
for i, txt in enumerate(SEG_TEXTS):
    d = load_dur(SEG_FILES[i])
    SEG.append((_t, _t + d, txt))
    _t += d + (GAPS[i] if i < len(GAPS) else 0.0)

TOTAL = round(_t, 2)
N = int(TOTAL * FPS)

# Fasi sfondo allineate ai segmenti audio (una scena per segmento)
_SCENE_KEYS = ["NBOOK", "BED", "PARK", "BED", "MAGIC", "NBOOK"]
PHASES = [(s, e, _SCENE_KEYS[i]) for i, (s, e, _) in enumerate(SEG)]

def build_subs():
    out = []
    for s, e, txt in SEG:
        words = txt.split()
        tot = max(1, sum(len(w) for w in words))
        cum = 0
        for k, wd in enumerate(words):
            frac0 = cum / tot; frac1 = (cum + len(wd)) / tot
            ws = s + frac0 * (e - s); we = s + frac1 * (e - s)
            lw = wd.lower().strip(".,!?…\":")
            if lw in MIST: col = "yellow"
            elif lw in PERS: col = "blue"
            else: col = "white"
            out.append((wd, ws, we, col))
            cum += len(wd)
    return out

SUBS = build_subs()

def draw_subtitle(scene, word, color, t_in):
    d = ImageDraw.Draw(scene)
    base = 86
    if len(word) > 11: base = 64
    elif len(word) > 8: base = 74
    ft = font(base)
    pop = max(0.0, 1 - t_in / 0.14)
    sc = 1 + 0.35 * pop
    layer = Image.new("RGBA", (W, 240))
    ld = ImageDraw.Draw(layer)
    tw = ld.textlength(word, font=ft)
    tx = (W - tw) / 2
    colmap = {"white": (255, 255, 255), "yellow": (255, 214, 90), "blue": (120, 200, 255)}
    fill = colmap[color]
    # outline
    for ox in (-4, -2, 0, 2, 4):
        for oy in (-4, -2, 0, 2, 4):
            ld.text((tx + ox, 70 + oy), word, font=ft, fill=(20, 14, 28))
    ld.text((tx, 70), word, font=ft, fill=fill)
    if sc != 1.0:
        nw, nh = int(layer.width * sc), int(layer.height * sc)
        layer = layer.resize((nw, nh), Image.LANCZOS)
    x = (W - layer.width) // 2; y = H - 300
    scene.alpha_composite(layer, (x, y))

# ------------------------------------------------------------------ camera
def camera(scene, t, zoom, panx=0.0, pany=0.0, shake=0.0):
    z = zoom
    sw = int(W * z); sh = int(H * z)
    big = scene.resize((sw, sh), Image.LANCZOS)
    sx = int((sw - W) / 2 + panx + (random.uniform(-shake, shake) if shake else 0))
    sy = int((sh - H) / 2 + pany + (random.uniform(-shake, shake) if shake else 0))
    sx = max(0, min(sw - W, sx)); sy = max(0, min(sh - H, sy))
    return big.crop((sx, sy, sx + W, sy + H))

# ------------------------------------------------------------------ compose
def cur_sub(t):
    for wd, ws, we, col in SUBS:
        if ws <= t < we:
            return wd, col, t - ws
    return None

def compose(t):
    # confine delle scene calcolati dai segmenti audio
    _s = [s for s, e, _ in SEG]
    _e = [e for s, e, _ in SEG]
    S0, E0 = _s[0], _e[0]   # HOOK
    S1, E1 = _s[1], _e[1]   # DISCOVERY
    S2, E2 = _s[2], _e[2]   # PROPHECY
    S3, E3 = _s[3], _e[3]   # TENSION
    S4, E4 = _s[4], _e[4]   # CHOICE
    S5, E5 = _s[5], _e[5]   # ENDING
    scene = get_bg(t)
    d = ImageDraw.Draw(scene)
    blink_z = (math.sin(t * 0.9) > 0.965) or (math.sin(t * 0.7 + 1) > 0.97)
    blink_t = math.sin(t * 0.8 + 2) > 0.97
    blink_b = math.sin(t * 1.1 + 0.5) > 0.96
    sub = cur_sub(t)
    mouth_z = 0.6 if sub and sub[0].lower().startswith(("zoe", "qua", "cos", "pri", "sto", "og", "do", "le", "tom", "bri", "fer", "scri")) else 0.0
    if t < E0:  # HOOK — quaderno che si scrive + GANCIO forte
        # === GANCIO: testo in Overlay che ferma chi scorre ===
        hook_txt = "FERMA LO SCORRIMENTO"
        pop = min(1.0, t / 0.25)
        scl = 1.0 + 0.5 * (1 - pop)
        ft = font(120)
        hw = d.textlength(hook_txt, font=ft)
        hx = (W - hw) / 2; hy = H * 0.16
        # outline nero con bombe
        for ox in (-6, -3, 0, 3, 6):
            for oy in (-6, -3, 0, 3, 6):
                d.text((hx + ox, hy + oy), hook_txt, font=ft, fill=(10, 6, 18))
        col = (255, 86, 86) if pop > 0.5 else (255, 210, 120)
        d.text((hx, hy), hook_txt, font=ft, fill=col)
        # sottotitolo secondario
        sub2 = "Il quaderno ha già scritto il domani"
        ft2 = font(46)
        w2 = d.textlength(sub2, font=ft2)
        for ox in (-4, -2, 0, 2, 4):
            for oy in (-4, -2, 0, 2, 4):
                d.text(((W - w2) / 2 + ox, H * 0.30 + oy), sub2, font=ft2, fill=(10, 6, 18))
        d.text(((W - w2) / 2, H * 0.30), sub2, font=ft2, fill=(255, 235, 200))
        # quaderno che si scrive
        prog = min(1.0, (t - 0.4) / (E0 - 0.4))
        nb = make_notebook()
        place(scene, nb, W / 2, H * 0.74, 620, breath=t * 2)
        # glow
        g = glow(700, (255, 210, 120)); ac(scene, g, W // 2, int(H * 0.74) - 620 - 120 + 350)
        # growing handwritten line
        px0, py0 = W / 2 - 230, H * 0.74 - 470
        pts = [(px0 + i * 14, py0 + math.sin(i * 0.5) * 18) for i in range(34)]
        nshow = int(len(pts) * prog)
        if nshow > 1:
            d.line(pts[:nshow + 1], fill=(60, 40, 120), width=7, joint="curve")
            tip = pts[nshow - 1]
            d.rounded_rectangle([tip[0] - 6, tip[1] - 90, tip[0] + 10, tip[1] - 6], radius=6, fill=(40, 40, 60))
            d.polygon([tip, (tip[0] + 10, tip[1] - 6), (tip[0] + 2, tip[1] + 4)], fill=(200, 180, 160))
        draw_sparkles(scene, t, 16)
    elif S1 <= t < E1:  # DISCOVERY
        zoe = make_kid(ZOE, blink=blink_z, mouth=0.5, look=-10)
        place(scene, zoe, W * 0.40, H * 0.92, 900, breath=t * 2.2, angle=math.sin(t * 1.5) * 1.5)
        nb = make_notebook(4)
        place(scene, nb, W * 0.72, H * 0.55, 360, breath=t * 2, angle=-6)
        g = glow(420, (255, 210, 120)); ac(scene, g, W * 0.72, int(H * 0.55) - 360 - 60 + 210)
        if S1 + 4.0 < t < S1 + 6.2:  # flashback pioggia
            ov = Image.new("RGBA", (W, H), (40, 60, 110, 90)); d2 = ImageDraw.Draw(ov)
            d2.ellipse([W * 0.55, 120, W * 0.85, 280], fill=(120, 120, 140, 200))
            for i in range(60):
                x = (i * 53 + t * 600) % W; y = (i * 71 + t * 900) % H
                d2.line([x, y, x - 14, y + 40], fill=(180, 210, 255, 180), width=4)
            scene.alpha_composite(ov)
        draw_sparkles(scene, t, 8)
    elif S2 <= t < E2:  # PROPHECY
        tom = make_kid(TOM, blink=blink_t, mouth=0.2)
        place(scene, tom, W * 0.66, H * 0.94, 880, breath=t * 2, angle=math.sin(t * 1.3) * 1.2)
        bri = make_puppy(blink=blink_b, mouth=0.3)
        place(scene, bri, W * 0.92, H * 0.90, 460, breath=t * 3, angle=math.sin(t * 4) * 4)
        zoe = make_kid(ZOE, blink=False, mouth=0.0, surprise=True)
        place(scene, zoe, W * 0.28, H * 0.92, 900, breath=0.0, angle=-3)
        # notebook fluttuante con profezia
        nb = make_notebook(5)
        place(scene, nb, W * 0.5, H * 0.40, 360, breath=t * 2, angle=math.sin(t) * 3)
        prop = Image.new("RGBA", (520, 220)); pd = ImageDraw.Draw(prop)
        for ox in (-3, 0, 3):
            for oy in (-3, 0, 3):
                pd.multiline_text((20 + ox, 20 + oy),
                                  "Domani, alle 16:00,\nBriciola scomparirà\ndal parco!",
                                  font=sfont(34), fill=(255, 200, 90), align="center")
        scene.alpha_composite(prop, (W // 2 - 260, int(H * 0.40) - 360 - 30))
        g = glow(460, (255, 200, 110)); ac(scene, g, W // 2, int(H * 0.40) - 360 - 80 + 230)
        draw_sparkles(scene, t, 14)
    elif S3 <= t < E3:  # TENSION
        zx = W * 0.5 + math.sin(t * 2.4) * W * 0.28
        zoe = make_kid(ZOE, blink=blink_z, mouth=0.5)
        place(scene, zoe, zx, H * 0.92, 880, breath=t * 3, angle=math.sin(t * 5) * 3)
        nb = make_notebook(4)
        place(scene, nb, W * 0.80, H * 0.40, 320, breath=t * 3, angle=math.sin(t * 2) * 6 + 8)
        g = glow(420, (255, 210, 130)); ac(scene, g, W * 0.80, int(H * 0.40) - 320 - 60 + 210)
        draw_clock(scene, W * 0.34, H * 0.34, 200, t, tension=1.0)
        draw_sparkles(scene, t, 14)
        # flash di luce
        fl = max(0.0, 0.5 - abs((t % 2.0) - 0.0)) * 0.0
    elif S4 <= t < E4:  # CHOICE — dilemma intelligente
        zoe = make_kid(ZOE, blink=blink_z, mouth=0.2, surprise=True)
        place(scene, zoe, W * 0.5, H * 0.86, 820, breath=t * 2, angle=math.sin(t * 1.5) * 2)
        ap = min(1.0, max(0.0, (t - S4 - 0.3) / 1.2))
        bp = min(1.0, max(0.0, (t - S4 - 0.8) / 1.2))
        draw_button(scene, W * 0.28, H * 0.62, 380, 210, "A", ["SCRIVERE", "IL DOMANI"], (255, 214, 90), ap)
        draw_button(scene, W * 0.72, H * 0.62, 380, 210, "B", ["LEGGERLO", "IL FUTURO"], (120, 200, 255), bp)
        # teaser delle trappole
        d.text((W * 0.5, H * 0.30), "MA OGNI SCELTA HA IL PREZZO SUO", font=sfont(40),
               fill=(255, 230, 200), anchor="mm")
        draw_sparkles(scene, t, 10)
    else:  # ENDING
        nb = make_notebook()
        place(scene, nb, W / 2, H * 0.46, 560, breath=t * 2)
        g = glow(640, (255, 210, 120)); ac(scene, g, W // 2, int(H * 0.46) - 560 - 100 + 320)
        # nuova riga illeggibile
        px0, py0 = W / 2 - 210, H * 0.46 - 360
        pts = [(px0 + i * 13, py0 + math.sin(i * 0.6) * 16) for i in range(30)]
        nshow = int(len(pts) * max(0.0, min(1.0, (t - S5) / (E5 - S5))))
        if nshow > 1:
            d.line(pts[:nshow + 1], fill=(70, 50, 130), width=7, joint="curve")
        ap = 1.0; bp = 1.0
        draw_button(scene, W * 0.28, H * 0.80, 400, 210, "A", ["SCRIVERE", "IL DOMANI"], (255, 214, 90), ap)
        draw_button(scene, W * 0.72, H * 0.80, 400, 210, "B", ["LEGGERLO", "IL FUTURO"], (120, 200, 255), bp)
        draw_sparkles(scene, t, 14)
    # subtitle
    if sub:
        draw_subtitle(scene, sub[0], sub[1], sub[2])
    # gentle global zoom
    zoom = 1.03 + 0.04 * math.sin(t * 0.5)
    _sb = [s for s, e, _ in SEG]; _eb = [e for s, e, _ in SEG]
    shake = 7.0 if _sb[3] <= t < _eb[3] else (3.0 if _sb[4] <= t < _eb[4] else 0.0)
    panx = 30 * math.sin(t * 0.35)
    out = camera(scene, t, zoom, panx=panx, shake=shake)
    # vignette
    vg = Image.new("L", (W, H), 0)
    vd = ImageDraw.Draw(vg)
    vd.ellipse([-120, -120, W + 120, H + 120], fill=60)
    vg = vg.filter(ImageFilter.GaussianBlur(160))
    dark = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dark.putalpha(vg)
    out = Image.alpha_composite(out.convert("RGBA"), dark).convert("RGB")
    return out

# ------------------------------------------------------------------ main
def main():
    out_path = os.path.join(os.path.dirname(__file__), "silent.mp4")
    writer = imageio.get_writer(out_path, fps=FPS, codec="libx264", quality=8,
                                macro_block_size=1, ffmpeg_params=["-pix_fmt", "yuv420p"])
    frame0 = None
    for f in range(N):
        t = f / FPS
        img = compose(t)
        if frame0 is None:
            frame0 = img.copy()
        writer.append_data(np.array(img))
    # loop: ultimo fotogramma = primo (notebook aperto)
    writer.append_data(np.array(frame0))
    writer.close()
    print("written", out_path)

if __name__ == "__main__":
    main()
