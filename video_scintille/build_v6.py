#!/usr/bin/env python3
"""Episodio 1 v5 — FLAT VECTOR stile documentale (rif. orche): blu profondi, raggi di luce,
polvere sospesa, figure piatte; niente fumetti, speaker nei sottotitoli con chip nome."""
import os, subprocess, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

BASE = os.path.dirname(os.path.abspath(__file__))
AUD_DIR = os.path.join(BASE, "audio")
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
W, H, FPS = 720, 1280, 24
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
segments = []
def add_seg(audio, scene, subs, title=False, overlay_ab=False):
    d = get_duration(os.path.join(AUD_DIR, audio))
    segments.append(dict(audio=audio, dur=d, scene=scene, subs=subs, title=title, overlay_ab=overlay_ab))

add_seg("clip1_hook.mp3", "hook",
    [(0.0, 99, "NARRATORE", "E se avessi un potere che può salvare la vita a chi ami... ma ogni volta che lo usi, ti consuma dall'interno?")], title=True)
add_seg("clip2_foreman.mp3", "foreman",
    [(0.0, 6.0, "CAPOREPARTO", "Ehi, moccioso! Se pensi di poter lavorare a metà prezzo te ne puoi andare a casa adesso!"),
     (6.0, 99, "CAPOREPARTO", "Hai un'ora per riparare quel generatore secondario, o non vedrai un becco d'un quattrino!")])
add_seg("clip3_context.mp3", "context",
    [(0.0, 6.9, "NARRATORE", "Lui è Leo. Vive nel quartiere industriale più povero della città."),
     (6.9, 13.8, "NARRATORE", "Lavora quindici ore al giorno solo per permettere a sua madre di comprare le medicine che la tengono in vita."),
     (13.8, 99, "NARRATORE", "Ma Leo custodisce un segreto mortale: il suo corpo assorbe e genera energia elettrica incontrollabile.")])
add_seg("clip4_incident.mp3", "incident",
    [(0.0, 7.6, "NARRATORE", "Improvvisamente, un cortocircuito generale blocca l'intero stabile."),
     (7.6, 15.2, "NARRATORE", "Il montacarichi principale sta precipitando dritto sul vecchio Marco."),
     (15.2, 99, "NARRATORE", "Nell'oscurità totale, Leo sente l'energia pronta a esplodere. Se usa il suo potere, salva Marco... ma si condanna a diventare un bersaglio per sempre.")])
add_seg("clip5_choice_intro.mp3", "eyes",
    [(0.0, 99, "NARRATORE", "Il tempo è scaduto. La scelta adesso è solo vostra.")])
add_seg("clip6_options.mp3", "eyes",
    [(0.0, 10.0, "NARRATORE", "Opzione A: Leo scarica un fascio di energia sul montacarichi, bloccandolo e salvando Marco... ma rischia di svenire e farsi scoprire."),
     (10.0, 20.0, "NARRATORE", "Opzione B: Leo reprime il potere e fugge nell'ombra, lasciando che il collega subisca il colpo."),
     (20.0, 99, "NARRATORE", "Scrivete A o B nei commenti adesso. Il destino dell'episodio si decide con il vostro voto!")], overlay_ab=True)

total_dur = sum(s["dur"] for s in segments) + GAP*(len(segments)-1) + 0.5 + 1.0
print(f"Durata totale: {total_dur:.1f}s", flush=True)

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

def draw_subtitle(img, speaker, text):
    # sottotitolo meme: testo bianco bordo nero + chip nome parlante colorato
    draw = ImageDraw.Draw(img)
    accent = {"NARRATORE": (120, 190, 255), "CAPOREPARTO": (255, 159, 67)}.get(speaker, (240, 244, 250))
    lines = wrap(draw, text, font_sub, 640)
    lh = 44
    chip_h = 34
    block_h = chip_h + 12 + lh*len(lines)
    y0 = H - 36 - block_h
    nw = draw.textlength(speaker, font=font_name) + 28
    draw.rounded_rectangle([W/2-nw/2, y0, W/2+nw/2, y0+chip_h], radius=10, fill=accent, outline=(16, 14, 20), width=3)
    draw.text((W/2, y0+chip_h/2), speaker, font=font_name, fill=(12, 16, 26), anchor="mm")
    y = y0 + chip_h + 12
    for line in lines:
        tw = draw.textlength(line, font=font_sub)
        x = (W - tw)/2
        draw.text((x, y), line, font=font_sub, fill=(255, 255, 255), stroke_width=5, stroke_fill=(10, 12, 18))
        y += lh
    return img

def draw_title(img):
    img = Image.blend(img, Image.new("RGB",(W,H),(0,0,0)), 0.35)
    draw = ImageDraw.Draw(img)
    for t, y in [("SCINTILLE", 330), ("NEL BUIO", 405)]:
        tw = draw.textlength(t, font=font_title)
        x = (W-tw)/2
        for dx in range(-3,4,2):
            draw.text((x+dx, y), t, font=font_title, fill=(0,180,255))
        draw.text((x, y), t, font=font_title, fill=(255,255,255))
    ep = "EPISODIO 1"
    tw = draw.textlength(ep, font=font_ep)
    draw.text(((W-tw)/2, 492), ep, font=font_ep, fill=(120, 210, 250))
    return img

def draw_ab_overlay(img, active=None, pulse=0.0):
    draw = ImageDraw.Draw(img)
    y0, y1 = 653, 947
    wa = 9 if active == "A" else 4
    wb = 9 if active == "B" else 4
    if active == "A":
        gl = int(8 + 4*pulse)
        draw.rounded_rectangle([47-gl, y0-gl, 340+gl, y1+gl], radius=26, outline=(0, 220, 255), width=3)
    if active == "B":
        gl = int(8 + 4*pulse)
        draw.rounded_rectangle([380-gl, y0-gl, 673+gl, y1+gl], radius=26, outline=(255, 110, 110), width=3)
    draw.rounded_rectangle([47, y0, 340, y1], radius=20, fill=(5,20,40), outline=(0,200,255), width=wa)
    draw.text((193, y0+20), "A", font=font_ab_big, fill=(0,220,255), anchor="mm")
    draw.text((193, y0+128), "SALVA", font=font_ab_small, fill=(255,255,255), anchor="mm")
    draw.text((193, y0+165), "MARCO", font=font_ab_small, fill=(255,255,255), anchor="mm")
    draw.text((193, y0+222), "rischia di farsi", font=font_ab_tiny, fill=(180,220,255), anchor="mm")
    draw.text((193, y0+252), "scoprire", font=font_ab_tiny, fill=(180,220,255), anchor="mm")
    draw.rounded_rectangle([380, y0, 673, y1], radius=20, fill=(30,10,10), outline=(255,90,90), width=wb)
    draw.text((526, y0+20), "B", font=font_ab_big, fill=(255,110,110), anchor="mm")
    draw.text((526, y0+128), "FUGGI", font=font_ab_small, fill=(255,255,255), anchor="mm")
    draw.text((526, y0+165), "NELL'OMBRA", font=font_ab_small, fill=(255,255,255), anchor="mm")
    draw.text((526, y0+222), "protegge il", font=font_ab_tiny, fill=(255,200,200), anchor="mm")
    draw.text((526, y0+252), "segreto", font=font_ab_tiny, fill=(255,200,200), anchor="mm")
    return img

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

def speech_bubble(draw, x, y, text, border=(255,170,90)):
    lines = wrap(draw, text, font_bubble, 300)
    lh = 28
    bh = lh*len(lines) + 20
    bw = 330
    x0, y0 = x-bw/2, y-bh
    draw.rounded_rectangle([x0, y0, x0+bw, y], radius=16, fill=(255,255,255), outline=border, width=4)
    # coda fumetto
    draw.polygon([(x-14, y), (x+14, y), (x, y+22)], fill=(255,255,255), outline=border)
    ty = y0 + 10
    for line in lines:
        draw.text((x, ty), line, font=font_bubble, fill=(20, 25, 35), anchor="ma")
        ty += lh

def sparks(draw, cx, cy, n=8, seed=0, spread=70):
    rnd = random.Random(seed)
    for _ in range(n):
        ang = rnd.uniform(0, 2*math.pi)
        ln = rnd.uniform(15, spread)
        x2, y2 = cx + math.cos(ang)*ln, cy + math.sin(ang)*ln
        draw.line([(cx, cy), (x2, y2)], fill=(80,210,255), width=3)
        draw.ellipse([x2-3, y2-3, x2+3, y2+3], fill=(180,240,255))

# ---------- PROPS FLAT ----------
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

def wall_stripes(draw, base, stripe, floor_col, floor_dark):
    """Muro a strisce verticali + pavimento in legno, stile cartoon outlined."""
    OUT = (16, 14, 20)
    draw.rectangle([0, 0, W, 980], fill=base)
    for xx in range(-12, W, 96):
        draw.rectangle([xx, 0, xx+52, 980], fill=stripe)
    draw.rectangle([0, 980, W, H], fill=floor_col)
    draw.line([(0, 980), (W, 980)], fill=OUT, width=6)
    for xx in range(40, W, 110):
        draw.line([(xx, 994), (xx, H)], fill=floor_dark, width=4)
    for yy in (1042, 1124, 1206):
        draw.line([(0, yy), (W, yy)], fill=floor_dark, width=3)

def prop_window_moon(draw, x0, y0, x1, y1, frame_c=(200, 70, 50)):
    """Finestra con cornice rossa-arancio, luna e stelline, outline spesso."""
    OUT = (16, 14, 20)
    draw.rectangle([x0-10, y0-10, x1+10, y1+10], fill=frame_c, outline=OUT, width=5)
    draw.rectangle([x0, y0, x1, y1], fill=(12, 24, 48), outline=OUT, width=4)
    mx, my = (x0+x1)/2, (y0+y1)/2
    draw.line([(mx, y0), (mx, y1)], fill=OUT, width=4)
    draw.line([(x0, my), (x1, my)], fill=OUT, width=4)
    draw.ellipse([x1-58, y0+16, x1-20, y0+54], fill=(240, 236, 214), outline=OUT, width=3)
    for (sx, sy) in [(x0+20, y0+16), (x0+36, y0+48), (mx-28, y1-22), (mx+16, y0+30)]:
        draw.ellipse([sx-3, sy-3, sx+3, sy+3], fill=(240, 244, 250))

def prop_shelf(draw):
    OUT = (16, 14, 20)
    draw.rectangle([372, 424, 700, 450], fill=(96, 66, 44), outline=OUT, width=4)
    for bx in (398, 452, 538, 606):
        draw.rounded_rectangle([bx, 366, bx+42, 426], radius=6, fill=(58, 88, 118), outline=OUT, width=3)
        draw.rectangle([bx+12, 354, bx+30, 368], fill=(44, 66, 90), outline=OUT, width=2)
    for bx in (420, 500, 580, 650):
        draw.rounded_rectangle([bx, 384, bx+24, 426], radius=5, fill=(78, 118, 102), outline=OUT, width=3)
        draw.rectangle([bx+7, 372, bx+17, 386], fill=(58, 88, 78), outline=OUT, width=2)

def prop_bench(draw):
    OUT = (16, 14, 20)
    draw.rectangle([28, 786, 322, 828], fill=(110, 78, 52), outline=OUT, width=5)
    for gx in (58, 282):
        draw.rounded_rectangle([gx, 826, gx+22, 980], radius=6, fill=(84, 58, 40), outline=OUT, width=4)
    # chiave inglese
    draw.line([(92, 778), (146, 778)], fill=(178, 188, 202), width=10)
    draw.line([(92, 778), (146, 778)], fill=OUT, width=4)
    draw.ellipse([76, 766, 102, 790], fill=(178, 188, 202), outline=OUT, width=4)
    # martello
    draw.rounded_rectangle([186, 756, 236, 776], radius=4, fill=(130, 96, 66), outline=OUT, width=3)
    draw.line([(210, 776), (210, 810)], fill=OUT, width=10)
    draw.line([(210, 776), (210, 810)], fill=(104, 74, 50), width=6)

def prop_lamp(draw, dark=False):
    OUT = (16, 14, 20)
    draw.line([(360, 0), (360, 168)], fill=OUT, width=6)
    draw.polygon([(322, 168), (398, 168), (376, 228), (344, 228)], fill=(28, 40, 56), outline=OUT, width=4)
    draw.ellipse([346, 220, 374, 242], fill=(255, 230, 150), outline=OUT, width=3)
    if not dark:
        draw.polygon([(342, 238), (378, 238), (505, 980), (215, 980)], fill=(50, 64, 94))

def prop_generator(draw, dark=False):
    OUT = (16, 14, 20)
    draw.rounded_rectangle([518, 798, 692, 980], radius=8,
                           fill=(44, 58, 78) if not dark else (30, 42, 58), outline=OUT, width=5)
    for yy in (834, 864, 894):
        draw.line([(540, yy), (670, yy)], fill=(22, 32, 48), width=6)
    draw.ellipse([575, 916, 637, 964], fill=(24, 36, 54), outline=(120, 150, 185), width=4)
    draw.ellipse([648, 810, 666, 828], fill=(255, 190, 70), outline=OUT, width=3)

def prop_oil(draw):
    for (ex, ey) in [(150, 1060), (450, 1110), (620, 1030)]:
        draw.ellipse([ex-70, ey-12, ex+70, ey+12], fill=(22, 38, 56))

def prop_fusebox(draw):
    OUT = (16, 14, 20)
    draw.rounded_rectangle([278, 298, 442, 522], radius=8, fill=(28, 38, 54), outline=OUT, width=5)
    for sy in (338, 388, 438):
        draw.rectangle([308, sy, 352, sy+32], fill=(14, 20, 30), outline=OUT, width=3)
        draw.line([(330, sy+6), (330, sy+26)], fill=(220, 66, 66), width=6)
    draw.rectangle([368, 338, 414, 482], fill=(20, 28, 40), outline=OUT, width=3)
    for cx in (120, 200, 520, 600):
        draw.line([(cx, 0), (cx+15, 150), (cx-10, 300), (cx+5, 420)], fill=(26, 34, 44), width=6)

# ---------- PERSONAGGI FLAT ----------
# ---------- PERSONAGGI CARTOON (outline spesso, stile riferimento) ----------
OUT_C = (16, 14, 20)

def outlined_limb(draw, p1, p2, w, fill, out=OUT_C, ow=6):
    draw.line([p1, p2], fill=out, width=int(w+2*ow))
    draw.line([p1, p2], fill=fill, width=int(w))
    r = (w+2*ow)/2
    for (px, py) in (p1, p2):
        draw.ellipse([px-r, py-r, px+r, py+r], fill=out)
    r = w/2
    for (px, py) in (p1, p2):
        draw.ellipse([px-r, py-r, px+r, py+r], fill=fill)

def fist(draw, cx, cy, r, fill, ow=4):
    draw.ellipse([cx-r, cy-r, cx+r, cy+r], fill=fill, outline=OUT_C, width=ow)

def stubble(draw, cx, cy, s, col=(150, 118, 92)):
    for (dx, dy) in [(-40, -2), (-28, 8), (-14, 14), (0, 18), (14, 12), (28, 6), (40, 0),
                     (-34, -12), (34, -10), (-8, 6), (10, 8), (22, -6), (-22, -4)]:
        draw.ellipse([cx+(dx-2.5)*s, cy+(dy-2.5)*s, cx+(dx+2.5)*s, cy+(dy+2.5)*s], fill=col)

def sweat_drop(draw, cx, cy, s):
    draw.polygon([(cx, cy-10*s), (cx+6*s, cy), (cx, cy+8*s), (cx-6*s, cy)], fill=(185, 225, 250),
                 outline=(90, 140, 190), width=2)
    draw.ellipse([cx-6*s, cy-2*s, cx+6*s, cy+10*s], fill=(185, 225, 250), outline=(90, 140, 190), width=2)

def toon_leo(draw, x, y, s=1.0, expr="worried", walk=0.0, arms="down", t=0.0, dim=False):
    skin = (176, 140, 110) if dim else (233, 183, 142)
    skin2 = tuple(max(0, c-26) for c in skin)
    shirtA = (52, 130, 70) if dim else (64, 170, 84)
    shirtB = (186, 158, 52) if dim else (242, 208, 64)
    pants = (50, 88, 164) if dim else (62, 112, 214)
    hair = (56, 36, 24) if dim else (74, 46, 30)
    lw = max(4, int(5*s))
    bob = -abs(math.sin(walk))*5*s + (math.sin(t*1.9)*1.6*s if walk == 0 else 0)
    yy = y + bob
    stride = 26*s
    # gambe che marciano davvero: fasi opposte, piede che si solleva
    for k, ph in ((0, walk+math.pi), (1, walk)):
        sk = skin2 if k == 0 else skin
        ax_ = x + (24 if k else -20)*s
        fx_ = ax_ + stride*math.cos(ph)*0.9
        fy_ = yy - max(0.0, math.sin(ph))*17*s
        outlined_limb(draw, (ax_, yy-104*s), (fx_, fy_-12*s), int(23*s), sk)
        draw.ellipse([fx_-19*s, fy_-14*s, fx_+25*s, fy_+4*s],
                     fill=(226, 229, 235) if k == 0 else (240, 242, 246), outline=OUT_C, width=lw)
    draw.rounded_rectangle([x-54*s, yy-162*s, x+54*s, yy-86*s], radius=int(14*s), fill=pants, outline=OUT_C, width=lw+1)
    for gx in (-40, 16):
        draw.line([(x+gx*s, yy-128*s), (x+(gx+16)*s, yy-118*s), (x+(gx+32)*s, yy-128*s)],
                  fill=(250, 210, 90), width=max(3, int(4*s)))
    draw.rounded_rectangle([x-66*s, yy-268*s, x+66*s, yy-148*s], radius=int(18*s), fill=shirtB, outline=OUT_C, width=lw+1)
    for i in range(4):
        by = yy-(254-24*i)*s
        draw.rounded_rectangle([x-60*s, by, x+60*s, by+16*s], radius=int(8*s), fill=shirtA)
    draw.ellipse([x-4*s, yy-174*s, x+4*s, yy-160*s], fill=(150, 110, 60))
    # braccia con contro-swing rispetto alle gambe
    sh_y = yy-248*s
    arm_sw = stride*math.cos(walk)*0.6
    if arms == "down":
        tgt = [(-66-arm_sw, 92), (66-arm_sw, 92)]
    elif arms == "forward":
        tgt = [(-42+arm_sw*0.25, 62), (42+arm_sw*0.25, 62)]
    elif arms == "up":
        tgt = [(-92, -94), (92, -94)]
    else:
        tgt = [(-72-arm_sw*0.7, 74), (72-arm_sw*0.7, 74)]
    for (ex, ey) in tgt:
        sx_ = x+56*s if ex > 0 else x-56*s
        outlined_limb(draw, (sx_, sh_y+6*s), (x+ex*s, sh_y+ey*s), int(20*s), skin)
        fist(draw, x+ex*s, sh_y+ey*s, int(14*s), skin)
    draw.rounded_rectangle([x-18*s, yy-298*s, x+18*s, yy-258*s], radius=int(6*s), fill=skin, outline=OUT_C, width=lw)
    draw.ellipse([x-80*s, yy-436*s, x+80*s, yy-286*s], fill=skin, outline=OUT_C, width=lw+1)
    draw.pieslice([x-80*s, yy-436*s, x+80*s, yy-286*s], 180, 344, fill=hair, outline=OUT_C, width=lw)
    for i, dx in enumerate((-52, -18, 18, 52)):
        ty2 = yy-(456+(i % 2)*12)*s
        draw.polygon([(x+(dx-15)*s, yy-428*s), (x+dx*s, ty2), (x+(dx+15)*s, yy-428*s)],
                     fill=hair, outline=OUT_C, width=max(2, int(3*s)))
    for exx in (-92, 72):
        draw.ellipse([x+exx*s, yy-352*s, x+(exx+20)*s, yy-318*s], fill=skin, outline=OUT_C, width=lw)
    ey_ = yy-372*s
    blink = ((t*0.9+0.13) % 1.0) < 0.055 and expr not in ("scared", "determined")
    for exn in (-30, 30):
        ex = x+exn*s
        draw.ellipse([ex-24*s, ey_-26*s, ex+24*s, ey_+22*s], fill=(255, 255, 255), outline=OUT_C, width=max(3, int(4*s)))
        if blink:
            draw.rectangle([ex-24*s, ey_-10*s, ex+24*s, ey_+10*s], fill=skin)
            draw.line([(ex-24*s, ey_-2*s), (ex+24*s, ey_-2*s)], fill=OUT_C, width=4)
        elif expr == "tired":
            draw.rectangle([ex-24*s, ey_-26*s, ex+24*s, ey_-2*s], fill=skin)
            draw.line([(ex-24*s, ey_-2*s), (ex+24*s, ey_-2*s)], fill=OUT_C, width=4)
            draw.ellipse([ex-8*s, ey_+2*s, ex+8*s, ey_+14*s], fill=OUT_C)
        else:
            pr = 8*s if expr != "scared" else 6*s
            pox = 0 if expr in ("scared", "worried") else (-3*s if exn < 0 else 3*s)
            poy = 4*s if expr != "scared" else 0
            draw.ellipse([ex+pox-pr, ey_+poy-pr, ex+pox+pr, ey_+poy+pr], fill=OUT_C)
    bw = max(4, int(6*s))
    if expr == "determined":
        draw.line([(x-48*s, ey_-40*s), (x-14*s, ey_-28*s)], fill=hair, width=bw)
        draw.line([(x+14*s, ey_-28*s), (x+48*s, ey_-40*s)], fill=hair, width=bw)
    elif expr == "scared":
        draw.line([(x-48*s, ey_-34*s), (x-14*s, ey_-42*s)], fill=hair, width=bw)
        draw.line([(x+14*s, ey_-42*s), (x+48*s, ey_-34*s)], fill=hair, width=bw)
    elif expr == "tired":
        draw.line([(x-46*s, ey_-26*s), (x-16*s, ey_-26*s)], fill=hair, width=bw)
        draw.line([(x+16*s, ey_-26*s), (x+46*s, ey_-26*s)], fill=hair, width=bw)
    else:
        draw.line([(x-48*s, ey_-36*s), (x-16*s, ey_-30*s)], fill=hair, width=bw)
        draw.line([(x+16*s, ey_-30*s), (x+48*s, ey_-36*s)], fill=hair, width=bw)
    draw.ellipse([x-6*s, yy-352*s, x+6*s, yy-340*s], outline=(170, 120, 80), width=max(2, int(3*s)))
    my2 = yy-316*s
    if expr == "scared":
        draw.ellipse([x-26*s, my2-6*s, x+26*s, my2+30*s], fill=(120, 44, 44), outline=OUT_C, width=max(3, int(4*s)))
        draw.rectangle([x-20*s, my2-3*s, x+20*s, my2+9*s], fill=(255, 255, 255))
        for vx in (-10, 0, 10):
            draw.line([(x+vx*s, my2-3*s), (x+vx*s, my2+9*s)], fill=(150, 150, 155), width=2)
    elif expr == "determined":
        draw.rounded_rectangle([x-24*s, my2, x+24*s, my2+16*s], radius=int(4*s),
                               fill=(255, 255, 255), outline=OUT_C, width=max(3, int(4*s)))
        for vx in (-8, 0, 8):
            draw.line([(x+vx*s, my2), (x+vx*s, my2+16*s)], fill=(150, 150, 155), width=2)
    elif expr == "tired":
        draw.line([(x-18*s, my2+8*s), (x+18*s, my2+8*s)], fill=OUT_C, width=max(3, int(4*s)))
    else:
        draw.arc([x-22*s, my2-8*s, x+22*s, my2+12*s], 20, 160, fill=OUT_C, width=max(3, int(4*s)))
    stubble(draw, x, yy-300*s, s)
    if expr in ("scared", "tired"):
        sweat_drop(draw, x-62*s, yy-408*s, s)
        if expr == "scared":
            sweat_drop(draw, x+66*s, yy-420*s, s)

def toon_foreman(draw, x, y, s=1.0, t=0.0, point=True):
    skin = (232, 176, 132)
    vest = (244, 158, 56)
    capc = (226, 116, 40)
    pants = (70, 74, 92)
    lw = max(4, int(5*s))
    br = math.sin(t*2.2)*2.5*s  # respiro
    yy = y + br
    for gx in (-46, 14):
        draw.rounded_rectangle([x+gx*s, y-104*s, x+(gx+32)*s, y-10*s], radius=int(8*s),
                               fill=pants, outline=OUT_C, width=lw)
    for gx in (-52, 8):
        draw.ellipse([x+gx*s, y-18*s, x+(gx+52)*s, y+2*s], fill=(70, 50, 34), outline=OUT_C, width=lw)
    draw.rounded_rectangle([x-80*s, yy-288*s, x+80*s, yy-142*s], radius=int(26*s),
                           fill=vest, outline=OUT_C, width=lw+1)
    for gx in (-44, 28):
        draw.rounded_rectangle([x+gx*s, yy-278*s, x+(gx+16)*s, yy-152*s], radius=int(6*s), fill=(250, 214, 90))
    sh_y = yy-262*s
    osc = math.sin(t*2.8)*9*s
    if point:
        outlined_limb(draw, (x-64*s, sh_y+8*s), (x-150*s-osc, sh_y+34*s+osc*0.3), int(24*s), skin)
        fist(draw, x-150*s-osc, sh_y+34*s+osc*0.3, int(16*s), skin)
        outlined_limb(draw, (x+64*s, sh_y+8*s), (x+84*s, sh_y+96*s), int(24*s), skin)
        fist(draw, x+84*s, sh_y+96*s, int(16*s), skin)
    else:
        outlined_limb(draw, (x-64*s, sh_y+8*s), (x-84*s, sh_y+96*s), int(24*s), skin)
        outlined_limb(draw, (x+64*s, sh_y+8*s), (x+84*s, sh_y+96*s), int(24*s), skin)
        fist(draw, x-84*s, sh_y+96*s, int(16*s), skin)
        fist(draw, x+84*s, sh_y+96*s, int(16*s), skin)
    draw.rounded_rectangle([x-20*s, yy-320*s, x+20*s, yy-278*s], radius=int(6*s), fill=skin, outline=OUT_C, width=lw)
    draw.ellipse([x-76*s, yy-446*s, x+76*s, yy-302*s], fill=skin, outline=OUT_C, width=lw+1)
    draw.pieslice([x-76*s, yy-446*s, x+76*s, yy-302*s], 180, 360, fill=capc, outline=OUT_C, width=lw)
    draw.rounded_rectangle([x-88*s, yy-404*s, x+88*s, yy-384*s], radius=int(8*s), fill=capc, outline=OUT_C, width=lw)
    for exx in (-86, 66):
        draw.ellipse([x+exx*s, yy-356*s, x+(exx+20)*s, yy-322*s], fill=skin, outline=OUT_C, width=lw)
    ey_ = yy-378*s
    bl = ((t*0.83+0.47) % 1.0) < 0.05
    for exn in (-28, 28):
        ex = x+exn*s
        draw.ellipse([ex-20*s, ey_-18*s, ex+20*s, ey_+16*s], fill=(255, 255, 255), outline=OUT_C, width=max(3, int(4*s)))
        if bl:
            draw.rectangle([ex-20*s, ey_-6*s, ex+20*s, ey_+12*s], fill=skin)
            draw.line([(ex-20*s, ey_), (ex+20*s, ey_)], fill=OUT_C, width=4)
        else:
            pr2 = 6*s
            draw.ellipse([ex-pr2, ey_+2*s-pr2, ex+pr2, ey_+2*s+pr2], fill=OUT_C)
    draw.line([(x-46*s, ey_-26*s), (x-10*s, ey_-8*s)], fill=(90, 60, 30), width=max(4, int(7*s)))
    draw.line([(x+10*s, ey_-8*s), (x+46*s, ey_-26*s)], fill=(90, 60, 30), width=max(4, int(7*s)))
    draw.rounded_rectangle([x-32*s, yy-344*s, x+32*s, yy-326*s], radius=int(6*s),
                           fill=(110, 70, 40), outline=OUT_C, width=max(2, int(3*s)))
    draw.ellipse([x-22*s, yy-322*s, x+22*s, yy-292*s], fill=(110, 40, 40), outline=OUT_C, width=max(3, int(4*s)))
    draw.rectangle([x-16*s, yy-320*s, x+16*s, yy-310*s], fill=(255, 255, 255))
    stubble(draw, x, yy-312*s, s, col=(120, 84, 58))

def toon_marco(draw, x, y, t=0.0):
    lw = 5
    skin = (210, 172, 138)
    # bancale sotto la gamba
    draw.rectangle([x-40, y+12, x+60, y+34], fill=(96, 70, 48), outline=OUT_C, width=4)
    # corpo sdraiato
    draw.rounded_rectangle([x-90, y-44, x+34, y+12], radius=14, fill=(120, 132, 152), outline=OUT_C, width=lw+1)
    # braccia che sbattono
    wave = math.sin(t*10)*26
    outlined_limb(draw, (x-28, y-38), (x-28+wave, y-96), 14, skin, ow=5)
    fist(draw, x-28+wave, y-96, 10, skin)
    outlined_limb(draw, (x+8, y-38), (x+8-wave*0.5, y-82), 14, skin, ow=5)
    fist(draw, x+8-wave*0.5, y-82, 10, skin)
    # testa con berretto piatto
    draw.ellipse([x+34, y-52, x+94, y+8], fill=skin, outline=OUT_C, width=lw+1)
    draw.pieslice([x+32, y-54, x+96, y+6], 190, 320, fill=(108, 78, 52), outline=OUT_C, width=4)
    # occhiali
    for gx in (52, 74):
        draw.ellipse([x+gx-10, y-36, x+gx+10, y-16], outline=OUT_C, width=3)
    draw.line([(x+62, y-26), (x+64, y-26)], fill=OUT_C, width=3)
    # baffi grigi + grimace
    draw.rounded_rectangle([x+60, y-14, x+90, y-6], radius=4, fill=(222, 222, 226), outline=OUT_C, width=3)
    draw.line([(x+66, y+0), (x+88, y-6)], fill=OUT_C, width=3)

def toon_mamma(draw, t=0.0):
    skin = (226, 180, 150)
    breath = math.sin(t*2)*4
    # coperta
    draw.rectangle([48, 828+breath, 432, 985], fill=(176, 88, 118), outline=OUT_C, width=5)
    for xx in range(84, 430, 62):
        draw.line([(xx, 840+breath), (xx, 975)], fill=(146, 70, 98), width=4)
    # cappello a pigiami
    draw.ellipse([126, 712, 170, 752], fill=(120, 88, 66), outline=OUT_C, width=4)
    draw.ellipse([138, 700, 160, 718], fill=(120, 88, 66), outline=OUT_C, width=3)
    # testa
    draw.ellipse([108, 736, 184, 810], fill=skin, outline=OUT_C, width=5)
    # occhi chiusi
    draw.arc([120, 756, 142, 776], 20, 160, fill=OUT_C, width=3)
    draw.arc([148, 756, 170, 776], 20, 160, fill=OUT_C, width=3)
    # bocca che tossisce
    draw.ellipse([132, 780, 158, 800], fill=(150, 70, 80), outline=OUT_C, width=3)

def toon_hand(draw, hx, hy, side):
    skin = (235, 190, 150)
    lw = 5
    # manica (lati ordinati: rounded_rectangle esige x0<=x1)
    xa, xb = sorted((hx-side*100, hx-side*44))
    draw.rounded_rectangle([xa, hy-30, xb, hy+30], radius=10,
                           fill=(40, 50, 70), outline=OUT_C, width=lw)
    # palma
    xa, xb = sorted((hx-side*34, hx+side*40))
    draw.ellipse([xa, hy-36, xb, hy+36], fill=skin, outline=OUT_C, width=lw)
    # dita verso il centro
    for i in range(4):
        fy = hy-25+i*16
        xa, xb = sorted((hx+side*8, hx+side*86))
        draw.rounded_rectangle([xa, fy-8, xb, fy+8], radius=8, fill=skin, outline=OUT_C, width=3)
    # pollice
    xa, xb = sorted((hx-side*22, hx+side*30))
    draw.ellipse([xa, hy+14, xb, hy+44], fill=skin, outline=OUT_C, width=3)

def draw_forklift_flat(draw, cx, cy, s=1.0):
    amber = (240, 168, 60)
    dark = (20, 32, 50)
    steel = (150, 165, 185)
    lw = max(4, int(5*s))
    draw.rounded_rectangle([cx-120*s, cy-50*s, cx+120*s, cy+50*s], radius=int(10*s),
                           fill=amber, outline=OUT_C, width=lw+1)
    draw.rectangle([cx-120*s, cy-50*s, cx-58*s, cy+50*s], fill=(206, 138, 46))
    draw.rectangle([cx-80*s, cy-160*s, cx+30*s, cy-50*s], fill=(30, 44, 62), outline=OUT_C, width=lw)
    draw.rectangle([cx-64*s, cy-142*s, cx+14*s, cy-66*s], fill=(120, 180, 220), outline=OUT_C, width=lw)
    draw.rectangle([cx+85*s, cy-180*s, cx+120*s, cy+50*s], fill=(60, 76, 96), outline=OUT_C, width=lw)
    for yy in range(int(cy-170*s), int(cy+40*s), 20):
        draw.line([(cx+90*s, yy), (cx+115*s, yy)], fill=(40, 54, 70), width=3)
    outlined_limb(draw, (cx+120*s, cy+26*s), (cx+208*s, cy+26*s), int(10*s), steel, ow=4)
    outlined_limb(draw, (cx+120*s, cy+50*s), (cx+208*s, cy+50*s), int(10*s), steel, ow=4)
    for wx in (cx-75*s, cx+75*s):
        draw.ellipse([wx-30*s, cy+40*s, wx+30*s, cy+100*s], fill=dark, outline=OUT_C, width=lw)
        draw.ellipse([wx-9*s, cy+61*s, wx+9*s, cy+79*s], fill=(110, 130, 155))
    for i in range(4):
        x0 = cx-112*s + i*24*s
        draw.line([(x0, cy+46*s), (x0+14*s, cy+26*s)], fill=dark, width=6)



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

# ---------- SCENE ----------
def scene_frame(scene, t, frac, frame_idx, speaker):
    rnd = random.Random(frame_idx)
    foreman_talking = (speaker == "CAPOREPARTO")
    if scene == "hook":
        img = grad_bg((8, 34, 62), (20, 74, 118))
        img = add_rays(img, t, seed=7, alpha=40, n=6)
        draw = ImageDraw.Draw(img)
        speckles(draw, t, 11, n=30)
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
        electric_arc(draw, (240, 766+hb), (480, 766-hb), frame_idx+501, w=3)
        sparks(draw, 360+jit, 742, n=14, seed=frame_idx, spread=110)
        toon_hand(draw, 203, 742+hb, +1)
        toon_hand(draw, 517, 742-hb, -1)
        scene_caption(draw, "OFFICINA — ", "MACRO SULLE MANI", y=150)
        return cam(img, zoom=1.03+0.07*smooth(t/7.9), cy=760)

    if scene in ("foreman", "context"):
        if scene == "context" and frac > 0.78:
            img = Image.new("RGB", (W, H), (40, 38, 74))
            draw = ImageDraw.Draw(img)
            wall_stripes(draw, (40, 38, 74), (52, 50, 88), (96, 68, 48), (70, 48, 34))
            grain(draw, 40, 200, 680, 620, 5, (210, 215, 235), 16)
            prop_window_moon(draw, 60, 210, 300, 430)
            draw.ellipse([480, 225, 560, 305], fill=(236, 238, 245), outline=OUT_C, width=4)
            draw.line([(520, 265), (520, 240)], fill=OUT_C, width=4)
            draw.line([(520, 265), (540, 275)], fill=OUT_C, width=4)
            draw.rectangle([600, 225, 690, 345], fill=(210, 200, 175), outline=OUT_C, width=4)
            draw.text((645, 285), "★", font=font_title, fill=(200, 140, 60), anchor="mm")
            draw.rectangle([50, 700, 430, 764], fill=(105, 82, 60), outline=OUT_C, width=5)
            draw.rectangle([50, 764, 430, 985], fill=(222, 218, 228), outline=OUT_C, width=5)
            draw.rounded_rectangle([70, 722, 220, 800], radius=10, fill=(245, 242, 238), outline=OUT_C, width=4)
            toon_mamma(draw, t)
            draw.rectangle([470, 800, 660, 985], fill=(95, 74, 56), outline=OUT_C, width=5)
            draw.line([(565, 800), (565, 700)], fill=OUT_C, width=6)
            draw.polygon([(520, 700), (610, 700), (590, 640), (540, 640)], fill=(255, 224, 140), outline=OUT_C, width=4)
            for mx in (488, 538, 588):
                draw.rectangle([mx, 745, mx+40, 800], fill=(246, 246, 246), outline=OUT_C, width=3)
                draw.line([(mx+20, 756), (mx+20, 790)], fill=(220, 60, 60), width=5)
                draw.line([(mx+8, 773), (mx+32, 773)], fill=(220, 60, 60), width=5)
            draw.rectangle([636, 748, 660, 800], fill=(180, 220, 250), outline=OUT_C, width=3)
            draw.text((240, 620), "mamma tossisce...", font=font_caption, fill=(215, 215, 235), anchor="mm")
            scene_caption(draw, "STANZA DI MAMMA — ", "SERA", y=150)
            return img
        img = Image.new("RGB", (W, H), (24, 38, 64))
        draw = ImageDraw.Draw(img)
        wall_stripes(draw, (24, 38, 64), (34, 50, 78), (86, 60, 42), (60, 42, 30))
        prop_window_moon(draw, 470, 205, 660, 355)
        prop_shelf(draw)
        prop_bench(draw)
        prop_lamp(draw, dark=False)
        prop_generator(draw, dark=False)
        prop_oil(draw)
        lx = 250 + math.sin(t*0.7)*20
        bx = lx - 150
        cbob = math.sin(t*6.3)*2.5
        draw.rounded_rectangle([bx-55, 905+cbob, bx+55, 980+cbob], radius=6, fill=(222, 186, 62), outline=OUT_C, width=4)
        draw.line([(bx-55, 942+cbob), (bx+55, 942+cbob)], fill=OUT_C, width=3)
        draw.text((bx, 922+cbob), "12V", font=font_tag, fill=(70, 58, 18), anchor="mm")
        toon_leo(draw, lx, 980, s=1.25, expr="tired" if t < 3.5 else "worried",
                 walk=t*6, arms="forward", t=t, dim=foreman_talking)
        draw.line([(lx-53, 743), (bx+40, 912+cbob)], fill=OUT_C, width=9)
        draw.line([(lx-53, 743), (bx+40, 912+cbob)], fill=(120, 130, 148), width=5)
        name_tag(draw, lx, 380, "LEO", (130, 200, 240))
        if scene == "foreman" and t > 3.0:
            eo = ease_out((t-3.0)/0.9)
            fx = (W+90)*(1-eo) + 510*eo
            fyb = -abs(math.sin(clamp((t-3.0)/0.9, 0, 1)*math.pi*2))*12*(1-clamp((t-3.0)/0.9, 0, 1))
            toon_foreman(draw, fx, 980+fyb, s=1.45, t=t, point=True)
            name_tag(draw, fx, 980+fyb-668, "CAPOREPARTO", (255, 170, 90))
        scene_caption(draw, "OFFICINA — ", "TURNO DI LEO", y=150)
        return cam(img, zoom=1.0+0.03*smooth(min(t/8, 1)), cy=700)

    if scene == "incident":
        img = grad_bg((4, 10, 20), (10, 22, 38))
        img = add_rays(img, t, seed=9, alpha=10, n=5, color=(120, 160, 210))
        draw = ImageDraw.Draw(img)
        speckles(draw, t, 21, n=12, cmax=(90, 120, 160))
        prop_fusebox(draw)
        if frac < 0.33:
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
            scene_caption(draw, "BLACKOUT ", "TOTALE", y=150)
            if t < 0.3 and frame_idx % 2 == 0:
                return cam(Image.blend(img, Image.new("RGB", (W, H), (225, 232, 245)), 0.4*(1-t/0.3)))
            return cam(img, zoom=1.04, cy=660)
        elif frac < 0.66:
            local = (frac-0.33)/0.33
            fy = -90 + 700*ease_in(local)
            fxk = 430 + math.sin(local*7)*12*(1-local)
            draw_forklift_flat(draw, fxk, fy, s=1.05)
            tremble = 2.6*local**2 if local > 0.45 else 0
            toon_marco(draw, 360+rnd.uniform(-tremble, tremble), 930+rnd.uniform(-tremble, tremble), t=t)
            name_tag(draw, 360, 856, "MARCO", (185, 200, 220))
            sparks(draw, fxk-260, 300, n=7, seed=frame_idx, spread=65)
            draw.rounded_rectangle([40, 470, 252, 522], radius=10, fill=(172, 34, 34), outline=OUT_C, width=4)
            draw.text((146, 496), "STA CADENDO!", font=font_caption, fill=(255, 230, 230), anchor="mm")
            scene_caption(draw, "PERICOLO — ", "MONTACARICHI", y=150)
            amp = 3 + 15*local**2
            return cam(img, zoom=1.05, cy=640, shx=rnd.uniform(-amp, amp), shy=rnd.uniform(-amp, amp)*0.6)
        else:
            pr = 150 + 16*math.sin(t*3)
            for r, col in ((pr+40, (0, 110, 175)), (pr, (0, 175, 240)), (pr-38, (90, 220, 255))):
                draw.ellipse([360-r, 620-r, 360+r, 620+r], outline=col, width=5)
            tx = 360 + math.sin(t*32)*2.2
            toon_leo(draw, tx, 980, s=1.3, expr="determined", arms="up", t=t)
            for hx in (tx-120, tx+120):
                for r, col in ((26, (0, 130, 200)), (17, (0, 195, 255))):
                    draw.ellipse([hx-r, 536-r, hx+r, 536+r], outline=col, width=4)
            sparks(draw, tx, 610, n=16, seed=frame_idx, spread=140)
            for _ in range(4):
                py = 940 - ((t*260 + rnd.uniform(0, 220)) % 560)
                draw.line([(tx+rnd.uniform(-90, 90), py), (tx+rnd.uniform(-90, 90), py-26)],
                          fill=(120, 225, 255), width=3)
            name_tag(draw, 360, 350, "LEO", (130, 200, 240))
            draw.text((360, 300), "L'ENERGIA TRABOCCA!", font=font_scene, fill=(120, 210, 250), anchor="mm")
            scene_caption(draw, "LEO — ", "IL POTERE", y=150)
            amp = 2 + 3*math.sin(t*3)**2
            return cam(img, zoom=1.0+0.08*smooth(t/22.9), cy=680, shx=rnd.uniform(-amp, amp))
        return img

    if scene == "eyes":
        img = grad_bg((6, 26, 50), (16, 58, 98))
        img = add_rays(img, t, seed=13, alpha=34, n=6)
        draw = ImageDraw.Draw(img)
        speckles(draw, t, 17, n=26)
        cx, cy, r = 360 + math.sin(t*1.1)*7, 470, 250
        # orecchie sporgenti
        for exx in (cx-r+2, cx+r-42):
            draw.ellipse([exx, cy-30, exx+40, cy+40], fill=(233, 183, 142), outline=OUT_C, width=6)
        draw.ellipse([cx-r, cy-r, cx+r, cy+r], fill=(233, 183, 142), outline=OUT_C, width=10)
        # capelli a caschetto (metà superiore fino a sopra le sopracciglia)
        draw.chord([cx-r, cy-r, cx+r, cy-118], 180, 360, fill=(74, 46, 30), outline=OUT_C, width=10)
        for i, dx in enumerate((-150, -70, 0, 70, 150)):
            ty = cy-(170+(i % 2)*18)
            draw.polygon([(cx+dx-16, cy-152), (cx+dx, ty), (cx+dx+16, cy-152)],
                         fill=(74, 46, 30), outline=OUT_C, width=3)
        bl = (t % 4.3) < 0.13
        for ex in (cx-100, cx+100):
            draw.ellipse([ex-62, cy-50, ex+62, cy+50], fill=(255, 255, 255), outline=OUT_C, width=5)
            if bl:
                draw.rectangle([ex-62, cy-50, ex+62, cy-6], fill=(233, 183, 142))
                draw.line([(ex-62, cy-6), (ex+62, cy-6)], fill=OUT_C, width=5)
            else:
                draw.ellipse([ex-20, cy-20, ex+20, cy+20], fill=(62, 128, 190), outline=OUT_C, width=3)
                draw.ellipse([ex-7, cy-7, ex+7, cy+7], fill=(12, 24, 44))
        draw.line([(cx-165, cy-88), (cx-50, cy-112)], fill=(74, 46, 30), width=12)
        draw.line([(cx+50, cy-112), (cx+165, cy-88)], fill=(74, 46, 30), width=12)
        trem = math.sin(t*25)*6
        draw.rounded_rectangle([cx-48, cy+140+trem, cx+48, cy+166+trem], radius=10,
                               fill=(255, 255, 255), outline=OUT_C, width=5)
        for vx in (-16, 0, 16):
            draw.line([(cx+vx, cy+140+trem), (cx+vx, cy+166+trem)], fill=(150, 150, 155), width=3)
        for i, (dx, dy0) in enumerate([(-150, 0), (155, 60), (-150, 130)]):
            yy = cy+30+dy0+(t*70+i*90) % 150
            xx = cx+dx + math.sin(t*3+i)*6
            draw.polygon([(xx, yy-12), (xx+8, yy), (xx, yy+12), (xx-8, yy)],
                         fill=(120, 210, 255), outline=(60, 140, 190), width=2)
        name_tag(draw, 555, 205, "LEO", (130, 200, 240))
        scene_caption(draw, "LA ", "SCELTA", y=150)
        return cam(img, zoom=1.02+0.06*smooth(t/28.9), cy=470)
    raise ValueError(scene)

import imageio.v2 as imageio
silent_path = os.path.join(BASE, "v6_silent.mp4")
writer = imageio.get_writer(silent_path, fps=FPS, codec="libx264", quality=7, macro_block_size=None)
frame_idx = 0
for seg_i, seg in enumerate(segments):
    if seg_i > 0:
        for _ in range(int(GAP*FPS)):
            writer.append_data(np.zeros((H, W, 3), dtype=np.uint8)); frame_idx += 1
    seg_frames = int(seg["dur"] * FPS)
    for fi in range(seg_frames):
        t = fi / FPS
        frac = fi / max(seg_frames-1, 1)
        speaker = "NARRATORE"
        for (s0, s1, sp, txt) in seg["subs"]:
            if s0 <= t <= s1:
                speaker = sp; break
        frame = scene_frame(seg["scene"], t, frac, frame_idx, speaker)
        global_t = frame_idx / FPS
        if global_t < 0.5:
            frame = Image.blend(Image.new("RGB",(W,H),(0,0,0)), frame, global_t/0.5)
        if seg.get("title") and t < 2.5:
            frame = draw_title(frame)
        if seg.get("overlay_ab") and t > 0.8:
            active = "A" if t < 10 else ("B" if t < 20 else None)
            frame = draw_ab_overlay(frame, active=active, pulse=math.sin(t*6))
            if t >= 20:
                d2 = ImageDraw.Draw(frame)
                d2.rounded_rectangle([140, 88, 580, 140], radius=12, fill=(255, 200, 60), outline=(255, 240, 180), width=3)
                d2.text((360, 114), "VOTA A o B NEI COMMENTI!", font=font_caption, fill=(70, 45, 10), anchor="mm")
        for (s0, s1, sp, txt) in seg["subs"]:
            if s0 <= t <= s1:
                frame = draw_subtitle(frame, sp, txt); break
        if seg_i > 0 and fi < 8:
            frame = Image.blend(frame, Image.new("RGB", (W, H), (0, 0, 0)), (1-fi/8)*0.9)
        if seg_i < len(segments)-1 and fi > seg_frames-9:
            frame = Image.blend(frame, Image.new("RGB", (W, H), (0, 0, 0)), ((seg_frames-1-fi)/8)*0.9)
        writer.append_data(np.asarray(frame)); frame_idx += 1
        if frame_idx % 400 == 0:
            print(f"frame {frame_idx}...", flush=True)
for _ in range(int(1.0*FPS)):
    writer.append_data(np.zeros((H, W, 3), dtype=np.uint8))
writer.close()
print(f"Video silenzioso v6: {frame_idx} frame", flush=True)

inputs = []
for i, seg in enumerate(segments):
    inputs += ["-i", os.path.join(AUD_DIR, seg["audio"])]
    if i < len(segments)-1:
        inputs += ["-f", "lavfi", "-t", str(GAP), "-i", "anullsrc=r=44100:cl=stereo"]
n = len(segments)*2 - 1
filt = "".join(f"[{i}:a]" for i in range(n)) + f"concat=n={n}:v=0:a=1[a]"
concat_wav = os.path.join(BASE, "v6_voice.wav")
subprocess.run([FFMPEG, "-y"] + inputs + ["-filter_complex", filt, "-map", "[a]", "-ar", "44100", "-ac", "2", concat_wav],
               check=True, capture_output=True, text=True)
print("concat voci ok (niente musica)", flush=True)

final_mp4 = os.path.join(BASE, "Scintille_nel_Buio_Ep1_v6.mp4")
subprocess.run([FFMPEG, "-y", "-i", silent_path, "-i", concat_wav,
                "-map", "0:v", "-map", "1:a",
                "-c:v", "libx264", "-crf", "28", "-preset", "medium", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", final_mp4],
               check=True, capture_output=True, text=True)
print(f"FINALE: {final_mp4}", flush=True)
r = subprocess.run([FFMPEG, "-i", final_mp4], capture_output=True, text=True)
print(r.stderr, flush=True)
