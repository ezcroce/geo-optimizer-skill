#!/usr/bin/env python3
"""Episodio 1 v4 — FLAT VECTOR stile documentale (rif. orche): blu profondi, raggi di luce,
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
    # sottotitolo con "chip" nome parlante colorato: si capisce sempre CHI parla
    draw = ImageDraw.Draw(img)
    accent = {"NARRATORE": (120, 190, 255), "CAPOREPARTO": (255, 159, 67)}.get(speaker, (255, 255, 255))
    lines = wrap(draw, text, font_sub, 600)
    lh = 42
    name_h = 34
    block_h = name_h + 10 + lh*len(lines) + 18
    y0 = H - 40 - block_h
    maxw = max([draw.textlength(l, font=font_sub) for l in lines] + [draw.textlength(speaker, font=font_name)])
    pw = min(maxw + 70, W - 40)
    x0 = (W - pw)/2
    draw.rounded_rectangle([x0, y0, x0+pw, y0+block_h], radius=18, fill=(7, 17, 32))
    cx = W/2
    nw = draw.textlength(speaker, font=font_name) + 26
    draw.rounded_rectangle([cx-nw/2, y0+12, cx+nw/2, y0+12+name_h], radius=9, fill=accent)
    draw.text((cx, y0+12+name_h/2), speaker, font=font_name, fill=(12, 16, 26), anchor="mm")
    y = y0 + 12 + name_h + 12
    for line in lines:
        tw = draw.textlength(line, font=font_sub)
        x = (W - tw)/2
        for dx, dy in [(-2,0),(2,0),(0,-2),(0,2)]:
            draw.text((x+dx, y+dy), line, font=font_sub, fill=(0,0,0))
        draw.text((x, y), line, font=font_sub, fill=(255,255,255))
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

def prop_window_moon(draw, x0, y0, x1, y1, frame_c=(70, 100, 135)):
    draw.rectangle([x0, y0, x1, y1], fill=(8, 18, 34), outline=frame_c, width=5)
    mx = (x0+x1)/2
    draw.line([(mx, y0), (mx, y1)], fill=frame_c, width=3)
    draw.line([(x0, (y0+y1)/2), (x1, (y0+y1)/2)], fill=frame_c, width=3)
    draw.ellipse([x1-70, y0+22, x1-30, y0+62], fill=(236, 240, 248))

def prop_shelf(draw):
    draw.rectangle([380, 430, 700, 446], fill=(72, 52, 38))
    for bx in (398, 452, 538, 606):
        draw.rounded_rectangle([bx, 366, bx+42, 430], radius=5, fill=(58, 88, 118))
        draw.rectangle([bx+12, 356, bx+30, 368], fill=(44, 66, 90))
    for bx in (420, 500, 580, 650):
        draw.rounded_rectangle([bx, 384, bx+24, 430], radius=5, fill=(78, 118, 102))
        draw.rectangle([bx+7, 372, bx+17, 386], fill=(58, 88, 78))

def prop_bench(draw):
    draw.rectangle([30, 790, 320, 826], fill=(92, 66, 46))
    capsule(draw, (62, 826), (62, 980), 18, (70, 50, 36))
    capsule(draw, (288, 826), (288, 980), 18, (70, 50, 36))
    draw.line([(90, 780), (140, 780)], fill=(168, 178, 194), width=8)
    draw.ellipse([76, 770, 100, 790], outline=(168, 178, 194), width=5)
    draw.rectangle([185, 758, 232, 778], fill=(122, 92, 66))
    capsule(draw, (208, 778), (208, 806), 10, (100, 74, 52))

def prop_lamp(draw, dark=False):
    draw.line([(360, 0), (360, 170)], fill=(40, 52, 66), width=4)
    draw.polygon([(325, 170), (395, 170), (375, 226), (345, 226)], fill=(30, 42, 58))
    draw.ellipse([348, 220, 372, 240], fill=(255, 232, 160))
    if not dark:
        draw.polygon([(344, 236), (376, 236), (505, 980), (215, 980)], fill=(56, 92, 128))

def prop_generator(draw, dark=False):
    draw.rounded_rectangle([520, 800, 690, 980], radius=6,
                           fill=(44, 58, 78) if not dark else (30, 42, 58),
                           outline=(95, 120, 150) if not dark else (60, 80, 105), width=4)
    for yy in (832, 862, 892):
        draw.line([(540, yy), (670, yy)], fill=(26, 36, 52), width=5)
    draw.ellipse([575, 918, 635, 962], outline=(120, 150, 185), width=4)
    draw.ellipse([650, 812, 664, 826], fill=(255, 190, 70))

def prop_oil(draw):
    for (ex, ey) in [(150, 1060), (450, 1110), (620, 1030)]:
        draw.ellipse([ex-70, ey-12, ex+70, ey+12], fill=(18, 34, 52))

def prop_fusebox(draw):
    draw.rounded_rectangle([280, 300, 440, 520], radius=6, fill=(26, 36, 52), outline=(70, 92, 120), width=4)
    for sy in (340, 390, 440):
        draw.rectangle([310, sy, 350, sy+30], fill=(14, 20, 30), outline=(55, 72, 95), width=2)
        draw.line([(330, sy+6), (330, sy+24)], fill=(215, 70, 70), width=5)
    draw.rectangle([370, 340, 412, 480], fill=(20, 28, 40), outline=(55, 72, 95), width=2)
    for cx in (120, 200, 520, 600):
        draw.line([(cx, 0), (cx+15, 150), (cx-10, 300), (cx+5, 420)], fill=(26, 34, 44), width=6)


# ---------- PERSONAGGI FLAT ----------
def flat_leo(draw, x, y, s=1.0, expr="worried", walk=0.0, lean=0.0, arms="down", glow=False, dim=False, t=0.0):
    c = (166, 176, 192) if dim else (232, 236, 242)
    f = (24, 34, 54)
    lw = max(8, int(11*s))
    hip = (x, y - 95*s)
    neck = (x + lean*40*s, y - 165*s)
    head_r = 30*s
    head_cy = neck[1] - head_r - 6*s
    swing = math.sin(walk)*38*s
    liftA = max(0.0, math.cos(walk))*12*s
    liftB = max(0.0, -math.cos(walk))*12*s
    capsule(draw, hip, (x-16*s + swing*0.5, y - liftA), lw, c)
    capsule(draw, hip, (x+16*s - swing*0.5, y - liftB), lw, c)
    capsule(draw, hip, neck, lw+7, c)
    draw.ellipse([neck[0]-head_r, head_cy-head_r, neck[0]+head_r, head_cy+head_r], fill=c)
    for dx in (-20, -7, 7, 20):
        capsule(draw, (neck[0]+dx*s, head_cy-head_r+4*s),
                (neck[0]+dx*s*1.5, head_cy-head_r-14*s), max(5, int(7*s)), c)
    grain(draw, neck[0]-head_r*0.6, head_cy-head_r*0.6, neck[0]+head_r*0.6, head_cy+head_r*0.6,
          int(x+t*7), (195, 203, 214), 6)
    ex_l, ex_r = neck[0]-head_r*0.38, neck[0]+head_r*0.38
    if expr == "scared":
        for ex in (ex_l, ex_r):
            draw.ellipse([ex-6*s, head_cy-5*s, ex+6*s, head_cy+5*s], fill=f)
        draw.line([(ex_l-8*s, head_cy-14*s), (ex_l+6*s, head_cy-17*s)], fill=f, width=3)
        draw.line([(ex_r-6*s, head_cy-17*s), (ex_r+8*s, head_cy-14*s)], fill=f, width=3)
        draw.ellipse([neck[0]-7*s, head_cy+9*s, neck[0]+7*s, head_cy+19*s], outline=f, width=3)
    elif expr == "tired":
        for ex in (ex_l, ex_r):
            draw.line([(ex-6*s, head_cy), (ex+6*s, head_cy)], fill=f, width=4)
        draw.line([(neck[0]-8*s, head_cy+13*s), (neck[0]+8*s, head_cy+13*s)], fill=f, width=3)
    elif expr == "determined":
        for ex in (ex_l, ex_r):
            draw.ellipse([ex-4*s, head_cy-3*s, ex+4*s, head_cy+3*s], fill=f)
        draw.line([(ex_l-9*s, head_cy-11*s), (ex_l+5*s, head_cy-14*s)], fill=f, width=4)
        draw.line([(ex_r-5*s, head_cy-14*s), (ex_r+9*s, head_cy-11*s)], fill=f, width=4)
        draw.line([(neck[0]-8*s, head_cy+13*s), (neck[0]+8*s, head_cy+13*s)], fill=f, width=4)
    else:
        for ex in (ex_l, ex_r):
            draw.ellipse([ex-4*s, head_cy-4*s, ex+4*s, head_cy+4*s], fill=f)
        draw.line([(ex_l-8*s, head_cy-12*s), (ex_l+5*s, head_cy-9*s)], fill=f, width=3)
        draw.line([(ex_r-5*s, head_cy-9*s), (ex_r+8*s, head_cy-12*s)], fill=f, width=3)
        draw.line([(neck[0]-6*s, head_cy+13*s), (neck[0]+6*s, head_cy+13*s)], fill=f, width=3)
    sh_y = neck[1] + 8*s
    if arms == "down":
        capsule(draw, (neck[0], sh_y), (neck[0]-40*s, sh_y+58*s), lw, c)
        capsule(draw, (neck[0], sh_y), (neck[0]+40*s, sh_y+58*s), lw, c)
    elif arms == "back":
        capsule(draw, (neck[0], sh_y), (neck[0]-34*s, sh_y+50*s), lw, c)
        capsule(draw, (neck[0], sh_y), (neck[0]+34*s, sh_y+50*s), lw, c)
    elif arms == "forward":
        capsule(draw, (neck[0], sh_y), (neck[0]-26*s, sh_y+42*s), lw, c)
        capsule(draw, (neck[0], sh_y), (neck[0]+26*s, sh_y+42*s), lw, c)
    elif arms == "up":
        capsule(draw, (neck[0], sh_y), (neck[0]-42*s, sh_y-54*s), lw, c)
        capsule(draw, (neck[0], sh_y), (neck[0]+42*s, sh_y-54*s), lw, c)
        if glow:
            for hx in (neck[0]-42*s, neck[0]+42*s):
                hy = sh_y-54*s
                for r, col in ((26, (0, 130, 200)), (17, (0, 195, 255))):
                    draw.ellipse([hx-r*s, hy-r*s, hx+r*s, hy+r*s], outline=col, width=4)
                draw.ellipse([hx-7*s, hy-7*s, hx+7*s, hy+7*s], fill=(150, 235, 255))

def flat_foreman(draw, x, y, s=1.0, t=0.0, point=True, dim=False):
    c = (172, 122, 72) if dim else (244, 160, 58)
    cap_c = (214, 134, 44) if not dim else (140, 100, 62)
    f = (66, 36, 12)
    lw = max(9, int(13*s))
    hip = (x, y - 85*s)
    neck = (x, y - 150*s)
    head_r = 33*s
    head_cy = neck[1] - head_r - 6*s
    capsule(draw, hip, (x-20*s, y), lw, c)
    capsule(draw, hip, (x+20*s, y), lw, c)
    capsule(draw, hip, neck, lw+6, c)
    draw.ellipse([x-34*s, neck[1]+12*s, x+34*s, hip[1]-8*s], fill=c)
    draw.ellipse([x-head_r, head_cy-head_r, x+head_r, head_cy+head_r], fill=c)
    draw.pieslice([x-head_r-4*s, head_cy-head_r-6*s, x+head_r+4*s, head_cy+8*s], 180, 360, fill=cap_c)
    capsule(draw, (x-head_r-12*s, head_cy-2*s), (x+head_r+12*s, head_cy-2*s), max(6, int(8*s)), cap_c)
    ex_l, ex_r = x-head_r*0.38, x+head_r*0.38
    for ex in (ex_l, ex_r):
        draw.ellipse([ex-5*s, head_cy-4*s, ex+5*s, head_cy+4*s], fill=f)
    draw.line([(ex_l-9*s, head_cy-12*s), (ex_l+5*s, head_cy-5*s)], fill=f, width=4)
    draw.line([(ex_r-5*s, head_cy-5*s), (ex_r+9*s, head_cy-12*s)], fill=f, width=4)
    capsule(draw, (x-14*s, head_cy+13*s), (x+14*s, head_cy+13*s), 6, f)
    draw.line([(x-7*s, head_cy+20*s), (x+7*s, head_cy+20*s)], fill=f, width=4)
    sh_y = neck[1] + 8*s
    osc = math.sin(t*6)*10*s
    if point:
        capsule(draw, (x, sh_y), (x-78*s - osc, sh_y+12*s + osc*0.4), lw, c)
        capsule(draw, (x, sh_y), (x+42*s, sh_y+58*s), lw, c)
    else:
        capsule(draw, (x, sh_y), (x-44*s, sh_y+58*s), lw, c)
        capsule(draw, (x, sh_y), (x+44*s, sh_y+58*s), lw, c)

def flat_marco(draw, x, y, t=0.0):
    c = (150, 160, 175)
    f = (20, 30, 48)
    capsule(draw, (x-85, y), (x+85, y), 18, c)
    draw.ellipse([x+65, y-34, x+107, y+8], fill=c)
    draw.ellipse([x+72, y-24, x+88, y-8], outline=f, width=3)
    draw.ellipse([x+90, y-24, x+106, y-8], outline=f, width=3)
    draw.line([(x+88, y-16), (x+90, y-16)], fill=f, width=3)
    draw.line([(x+76, y+1), (x+98, y-5)], fill=f, width=3)
    wave = math.sin(t*10)*26
    capsule(draw, (x-15, y-2), (x-15+wave, y-66), 11, c)
    capsule(draw, (x+30, y-2), (x+30-wave*0.5, y-50), 11, c)
    draw.rectangle([x-40, y+8, x+60, y+32], fill=(96, 70, 48))

def flat_mamma(draw, t=0.0):
    c = (226, 148, 176)
    f = (120, 55, 85)
    breath = math.sin(t*2)*4
    draw.ellipse([110, 738, 180, 808], fill=c)
    draw.arc([122, 756, 142, 776], 20, 160, fill=f, width=3)
    draw.arc([148, 756, 168, 776], 20, 160, fill=f, width=3)
    draw.ellipse([134, 782, 156, 800], outline=f, width=3)
    draw.rectangle([50, 828+breath, 430, 985], fill=(176, 88, 118))
    for xx in range(80, 430, 60):
        draw.line([(xx, 840+breath), (xx, 975)], fill=(146, 70, 98), width=3)

def draw_hand_flat(draw, hx, hy, side):
    skin = (235, 240, 246)
    edge = (200, 208, 218)
    capsule(draw, (hx - side*10, hy+70), (hx - side*55, hy+160), 30, (30, 46, 68))
    capsule(draw, (hx - side*55, hy+160), (hx - side*95, hy+250), 34, (235, 240, 246))
    for i in range(4):
        fy = hy - 24 + i*16
        xa, xb = sorted((hx + side*6, hx + side*80))
        draw.rounded_rectangle([xa, fy-7, xb, fy+7], radius=7, fill=skin, outline=edge, width=2)
    xa, xb = sorted((hx - side*26, hx + side*34))
    draw.ellipse([xa, hy-32, xb, hy+32], fill=skin, outline=edge, width=3)

def draw_forklift_flat(draw, cx, cy, s=1.0):
    amber = (240, 168, 60)
    dark = (20, 32, 50)
    steel = (150, 165, 185)
    draw.rounded_rectangle([cx-120*s, cy-50*s, cx+120*s, cy+50*s], radius=8*s, fill=amber)
    draw.rectangle([cx-120*s, cy-50*s, cx-58*s, cy+50*s], fill=(206, 138, 46))
    draw.rectangle([cx-80*s, cy-160*s, cx+30*s, cy-50*s], fill=(30, 44, 62), outline=amber, width=4)
    draw.rectangle([cx-64*s, cy-142*s, cx+14*s, cy-66*s], fill=(120, 180, 220))
    draw.rectangle([cx+85*s, cy-180*s, cx+120*s, cy+50*s], fill=(60, 76, 96))
    for yy in range(int(cy-170*s), int(cy+40*s), 20):
        draw.line([(cx+90*s, yy), (cx+115*s, yy)], fill=(40, 54, 70), width=3)
    capsule(draw, (cx+120*s, cy+26*s), (cx+208*s, cy+26*s), 10, steel)
    capsule(draw, (cx+120*s, cy+50*s), (cx+208*s, cy+50*s), 10, steel)
    for wx in (cx-75*s, cx+75*s):
        draw.ellipse([wx-30*s, cy+40*s, wx+30*s, cy+100*s], fill=dark, outline=(110, 130, 155), width=4)
        draw.ellipse([wx-9*s, cy+61*s, wx+9*s, cy+79*s], fill=(110, 130, 155))
    for i in range(4):
        x0 = cx-112*s + i*24*s
        draw.line([(x0, cy+46*s), (x0+14*s, cy+26*s)], fill=dark, width=6)

# ---------- SCENE ----------
def scene_frame(scene, t, frac, frame_idx, speaker):
    rnd = random.Random(frame_idx)
    foreman_talking = (speaker == "CAPOREPARTO")
    if scene == "hook":
        img = grad_bg((8, 34, 62), (20, 74, 118))
        img = add_rays(img, t, seed=7, alpha=40, n=6)
        draw = ImageDraw.Draw(img)
        speckles(draw, t, 11, n=30)
        draw.rounded_rectangle([90, 900, 630, 985], radius=10, fill=(16, 30, 48))
        draw.rounded_rectangle([130, 700, 590, 905], radius=8, fill=(24, 42, 66), outline=(46, 72, 104), width=3)
        draw.rounded_rectangle([160, 730, 300, 880], radius=8, fill=(198, 168, 64), outline=(120, 100, 30), width=4)
        draw.text((230, 805), "12V", font=font_tag, fill=(70, 58, 18), anchor="mm")
        draw.rounded_rectangle([320, 760, 560, 900], radius=8, fill=(30, 48, 74), outline=(60, 88, 120), width=4)
        for gy in (800, 830, 860):
            draw.line([(340, gy), (540, gy)], fill=(20, 34, 52), width=5)
        draw.ellipse([520, 775, 534, 789], fill=(255, 190, 70))
        draw.line([(300, 815), (208, 760)], fill=(30, 42, 58), width=10)
        draw.line([(420, 815), (512, 760)], fill=(30, 42, 58), width=10)
        jit = math.sin(t*40)*4
        for (hx, hy) in [(205, 745), (515, 745)]:
            for r, col in ((46, (0, 120, 190)), (30, (0, 190, 255)), (16, (170, 240, 255))):
                draw.ellipse([hx+jit-r, hy-r, hx+jit+r, hy+r], outline=col, width=4)
        electric_arc(draw, (225, 745), (495, 745), frame_idx)
        electric_arc(draw, (240, 768), (480, 768), frame_idx+501, w=3)
        sparks(draw, 360+jit, 745, n=14, seed=frame_idx, spread=110)
        draw_hand_flat(draw, 205, 745, +1)
        draw_hand_flat(draw, 515, 745, -1)
        scene_caption(draw, "OFFICINA — ", "MACRO SULLE MANI", y=150)
        return img

    if scene in ("foreman", "context"):
        if scene == "context" and frac > 0.78:
            img = grad_bg((36, 34, 66), (58, 52, 92))
            img = add_rays(img, t, seed=19, alpha=26, n=5, color=(190, 195, 240))
            draw = ImageDraw.Draw(img)
            speckles(draw, t, 23, n=18, cmax=(160, 160, 200))
            prop_window_moon(draw, 60, 210, 300, 430, frame_c=(110, 100, 90))
            draw.polygon([(40, 210), (110, 210), (90, 500), (40, 500)], fill=(150, 80, 105))
            draw.polygon([(320, 210), (250, 210), (270, 500), (320, 500)], fill=(150, 80, 105))
            draw.polygon([(100, 370), (260, 370), (300, 760), (60, 760)], fill=(52, 64, 104))
            draw.ellipse([480, 225, 560, 305], fill=(236, 238, 245), outline=(90, 85, 115), width=4)
            draw.line([(520, 275), (520, 247)], fill=(40, 40, 55), width=4)
            draw.line([(520, 275), (542, 285)], fill=(40, 40, 55), width=4)
            draw.rectangle([600, 225, 690, 345], fill=(210, 200, 175), outline=(120, 110, 90), width=3)
            draw.text((645, 285), "★", font=font_title, fill=(200, 140, 60), anchor="mm")
            draw.rectangle([50, 700, 430, 764], fill=(105, 82, 60))
            draw.rectangle([50, 764, 430, 985], fill=(222, 218, 228))
            draw.rectangle([70, 720, 220, 800], fill=(240, 238, 232))
            flat_mamma(draw, t)
            draw.rectangle([470, 800, 660, 985], fill=(95, 74, 56), outline=(65, 50, 35), width=4)
            draw.line([(565, 800), (565, 700)], fill=(60, 55, 60), width=6)
            draw.polygon([(520, 700), (610, 700), (590, 640), (540, 640)], fill=(255, 224, 140), outline=(200, 170, 90), width=3)
            for mx in (488, 538, 588):
                draw.rectangle([mx, 745, mx+40, 800], fill=(246, 246, 246), outline=(160, 160, 165), width=2)
                draw.line([(mx+20, 756), (mx+20, 790)], fill=(220, 60, 60), width=5)
                draw.line([(mx+8, 773), (mx+32, 773)], fill=(220, 60, 60), width=5)
            draw.rectangle([636, 748, 660, 800], fill=(180, 220, 250), outline=(120, 160, 200), width=2)
            draw.text((240, 620), "mamma tossisce...", font=font_caption, fill=(205, 205, 230), anchor="mm")
            scene_caption(draw, "STANZA DI MAMMA — ", "SERA", y=150)
            return img
        img = grad_bg((22, 48, 80), (44, 92, 132))
        img = add_rays(img, t, seed=3, alpha=30, n=5)
        draw = ImageDraw.Draw(img)
        speckles(draw, t, 5, n=22)
        prop_window_moon(draw, 470, 205, 660, 355)
        prop_shelf(draw)
        prop_bench(draw)
        draw.rectangle([0, 980, W, H], fill=(26, 48, 72))
        draw.line([(0, 980), (W, 980)], fill=(70, 110, 150), width=3)
        prop_lamp(draw, dark=False)
        prop_generator(draw, dark=False)
        prop_oil(draw)
        lx = 250 + math.sin(t*0.7)*20
        bx = lx - 150
        draw.rounded_rectangle([bx-55, 905, bx+55, 980], radius=6, fill=(200, 170, 60), outline=(120, 100, 30), width=4)
        draw.line([(bx-55, 942), (bx+55, 942)], fill=(120, 100, 30), width=3)
        draw.text((bx, 922), "12V", font=font_tag, fill=(70, 58, 18), anchor="mm")
        draw.line([(lx-30, 862), (bx+40, 920)], fill=(120, 130, 148), width=5)
        flat_leo(draw, lx, 980, s=1.25, expr="tired" if t < 3.5 else "worried",
                 walk=t*6, lean=0.35, arms="back", dim=foreman_talking, t=t)
        name_tag(draw, lx, 640, "LEO", (130, 200, 240))
        if scene == "foreman" and t > 3.0:
            fx = 560 if t < 4.5 else 510 + math.sin(t*30)*4
            flat_foreman(draw, fx, 980, s=1.45, t=t, point=True, dim=False)
            name_tag(draw, fx, 560, "CAPOREPARTO", (255, 170, 90))
        scene_caption(draw, "OFFICINA — ", "TURNO DI LEO", y=150)
        return img

    if scene == "incident":
        img = grad_bg((4, 10, 20), (10, 22, 38))
        img = add_rays(img, t, seed=9, alpha=10, n=5, color=(120, 160, 210))
        draw = ImageDraw.Draw(img)
        speckles(draw, t, 21, n=12, cmax=(90, 120, 160))
        if frac < 0.33:
            prop_fusebox(draw)
            if frame_idx % 3:
                electric_arc(draw, (300, 520), (270, 640), frame_idx)
                electric_arc(draw, (420, 300), (470, 210), frame_idx+101, w=3)
            for _ in range(10):
                sx, sy = rnd.uniform(50, 670), rnd.uniform(0, 430)
                draw.line([(sx, sy), (sx+rnd.uniform(-8, 8), sy+rnd.uniform(18, 50))],
                          fill=(90, 200, 250), width=3)
            flat_leo(draw, 360, 980, s=1.2, expr="scared", arms="down", t=t)
            name_tag(draw, 360, 660, "LEO", (130, 200, 240))
            scene_caption(draw, "BLACKOUT ", "TOTALE", y=150)
        elif frac < 0.66:
            prop_fusebox(draw)
            local = (frac-0.33)/0.33
            fy = -90 + local*700
            draw_forklift_flat(draw, 430, fy, s=1.05)
            flat_marco(draw, 360, 930, t=t)
            name_tag(draw, 360, 858, "MARCO", (185, 200, 220))
            sparks(draw, 170, 300, n=7, seed=frame_idx, spread=65)
            draw.rounded_rectangle([40, 470, 252, 522], radius=10, fill=(172, 34, 34))
            draw.text((146, 496), "STA CADENDO!", font=font_caption, fill=(255, 230, 230), anchor="mm")
            scene_caption(draw, "PERICOLO — ", "MONTACARICHI", y=150)
        else:
            prop_fusebox(draw)
            pr = 150 + 16*math.sin(t*3)
            for r, col in ((pr+40, (0, 110, 175)), (pr, (0, 175, 240)), (pr-38, (90, 220, 255))):
                draw.ellipse([360-r, 620-r, 360+r, 620+r], outline=col, width=5)
            flat_leo(draw, 360, 980, s=1.3, expr="determined", arms="up", glow=True, t=t)
            sparks(draw, 360, 610, n=16, seed=frame_idx, spread=140)
            name_tag(draw, 360, 540, "LEO", (130, 200, 240))
            draw.text((360, 300), "L'ENERGIA TRABOCCA!", font=font_scene, fill=(120, 210, 250), anchor="mm")
            scene_caption(draw, "LEO — ", "IL POTERE", y=150)
        return img

    if scene == "eyes":
        img = grad_bg((6, 26, 50), (16, 58, 98))
        img = add_rays(img, t, seed=13, alpha=34, n=6)
        draw = ImageDraw.Draw(img)
        speckles(draw, t, 17, n=26)
        cx, cy, r = 360, 470, 250
        draw.ellipse([cx-r, cy-r, cx+r, cy+r], fill=(234, 238, 244))
        grain(draw, cx-160, cy-160, cx+160, cy+160, frame_idx//6, (200, 208, 218), 12)
        f = (24, 34, 54)
        for ex in (cx-100, cx+100):
            draw.ellipse([ex-60, cy-48, ex+60, cy+48], fill=(255, 255, 255))
            draw.ellipse([ex-20, cy-20, ex+20, cy+20], fill=(62, 128, 190))
            draw.ellipse([ex-8, cy-8, ex+8, cy+8], fill=(12, 24, 44))
        draw.line([(cx-155, cy-78), (cx-60, cy-100)], fill=f, width=8)
        draw.line([(cx+60, cy-100), (cx+155, cy-78)], fill=f, width=8)
        trem = math.sin(t*25)*6
        capsule(draw, (cx-45, cy+150+trem), (cx+45, cy+150-trem), 10, f)
        for i, (dx, dy0) in enumerate([(-190, 0), (185, 70), (-120, 150)]):
            yy = cy - 160 + dy0 + (t*70 + i*90) % 130
            xx = cx + dx
            draw.ellipse([xx-7, yy-10, xx+7, yy+10], fill=(120, 210, 255))
        name_tag(draw, 555, 205, "LEO", (130, 200, 240))
        scene_caption(draw, "LA ", "SCELTA", y=150)
        return img
    raise ValueError(scene)

import imageio.v2 as imageio
silent_path = os.path.join(BASE, "v4_silent.mp4")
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
        writer.append_data(np.asarray(frame)); frame_idx += 1
        if frame_idx % 400 == 0:
            print(f"frame {frame_idx}...", flush=True)
for _ in range(int(1.0*FPS)):
    writer.append_data(np.zeros((H, W, 3), dtype=np.uint8))
writer.close()
print(f"Video silenzioso v4: {frame_idx} frame", flush=True)

inputs = []
for i, seg in enumerate(segments):
    inputs += ["-i", os.path.join(AUD_DIR, seg["audio"])]
    if i < len(segments)-1:
        inputs += ["-f", "lavfi", "-t", str(GAP), "-i", "anullsrc=r=44100:cl=stereo"]
n = len(segments)*2 - 1
filt = "".join(f"[{i}:a]" for i in range(n)) + f"concat=n={n}:v=0:a=1[a]"
concat_wav = os.path.join(BASE, "v4_voice.wav")
subprocess.run([FFMPEG, "-y"] + inputs + ["-filter_complex", filt, "-map", "[a]", "-ar", "44100", "-ac", "2", concat_wav],
               check=True, capture_output=True, text=True)
print("concat voci ok (niente musica)", flush=True)

final_mp4 = os.path.join(BASE, "Scintille_nel_Buio_Ep1_v4.mp4")
subprocess.run([FFMPEG, "-y", "-i", silent_path, "-i", concat_wav,
                "-map", "0:v", "-map", "1:a",
                "-c:v", "libx264", "-crf", "28", "-preset", "medium", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", final_mp4],
               check=True, capture_output=True, text=True)
print(f"FINALE: {final_mp4}", flush=True)
r = subprocess.run([FFMPEG, "-i", final_mp4], capture_output=True, text=True)
print(r.stderr, flush=True)
