#!/usr/bin/env python3
"""Episodio 1 v3 STICKMAN 2D curato: sfondi dettagliati, personaggi espressivi, fumetti per chi parla."""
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
    draw.rounded_rectangle([x0, y0, x0+pw, y0+block_h], radius=18, fill=(8, 12, 20), outline=accent, width=3)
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
    for t, y in [("SCINTILLE", 120), ("NEL BUIO", 200)]:
        tw = draw.textlength(t, font=font_title)
        x = (W-tw)/2
        for dx in range(-3,4,2):
            draw.text((x+dx, y), t, font=font_title, fill=(0,180,255))
        draw.text((x, y), t, font=font_title, fill=(255,255,255))
    ep = "EPISODIO 1"
    tw = draw.textlength(ep, font=font_ep)
    draw.text(((W-tw)/2, 285), ep, font=font_ep, fill=(120,220,255))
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

def caption(draw, text, dot=(160, 210, 255)):
    tw = draw.textlength(text, font=font_caption)
    draw.rounded_rectangle([20, 20, 20+tw+56, 66], radius=12, fill=(10, 16, 28))
    draw.ellipse([34, 35, 50, 51], fill=dot)
    draw.text((62, 43), text, font=font_caption, fill=(200, 225, 250), anchor="lm")

def name_tag(draw, x, y, name, color):
    tw = draw.textlength(name, font=font_tag)
    draw.rounded_rectangle([x-tw/2-10, y-16, x+tw/2+10, y+16], radius=10, fill=(10, 16, 28))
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

# ---------- SFONDI DETTAGLIATI ----------
def bg_workshop(draw, dark=False):
    wall = (24, 34, 52) if dark else (38, 52, 74)
    floor = (20, 28, 42) if dark else (30, 40, 58)
    draw.rectangle([0, 0, W, H], fill=wall)
    # mattoni
    line_c = (36, 48, 68) if dark else (52, 68, 92)
    for yy in range(0, 980, 60):
        draw.line([(0, yy), (W, yy)], fill=line_c, width=2)
    for row, yy in enumerate(range(0, 980, 60)):
        off = 40 if row % 2 else 0
        for xx in range(off, W, 120):
            draw.line([(xx, yy), (xx, yy+60)], fill=line_c, width=2)
    # finestra con luna
    draw.rectangle([480, 120, 660, 300], fill=(12, 20, 36), outline=(90, 110, 140), width=4)
    draw.line([(570, 120), (570, 300)], fill=(90, 110, 140), width=3)
    draw.line([(480, 210), (660, 210)], fill=(90, 110, 140), width=3)
    draw.ellipse([600, 140, 640, 180], fill=(230, 235, 245))
    # pavimento a tavole
    draw.rectangle([0, 980, W, H], fill=floor)
    for xx in range(0, W, 90):
        draw.line([(xx, 980), (xx-30, H)], fill=(22, 30, 44), width=2)
    draw.line([(0, 980), (W, 980)], fill=(80, 100, 130), width=3)
    # banco da lavoro con attrezzi
    draw.rectangle([30, 780, 320, 820], fill=(110, 80, 50), outline=(70, 50, 30), width=3)
    draw.rectangle([50, 820, 80, 980], fill=(90, 65, 40))
    draw.rectangle([270, 820, 300, 980], fill=(90, 65, 40))
    # chiave inglese + martello sul banco
    draw.line([(80, 770), (130, 770)], fill=(190, 195, 205), width=7)
    draw.ellipse([70, 760, 90, 780], outline=(190, 195, 205), width=4)
    draw.rectangle([180, 745, 230, 765], fill=(150, 110, 70), outline=(90, 65, 40), width=2)
    draw.rectangle([200, 765, 212, 800], fill=(120, 85, 55))
    # scaffale con bottiglie e scatole
    draw.rectangle([380, 420, 700, 436], fill=(100, 75, 50), outline=(60, 45, 30), width=3)
    for i, bx in enumerate([400, 460, 540, 610]):
        draw.rectangle([bx, 360, bx+45, 420], fill=(70, 90, 120), outline=(45, 60, 85), width=2)
    for i, bx in enumerate([420, 500, 580, 650]):
        draw.rectangle([bx, 380, bx+22, 420], fill=(90, 130, 110), outline=(60, 90, 75), width=2)
        draw.rectangle([bx+4, 368, bx+18, 380], fill=(60, 90, 75))
    # lampada appesa
    draw.line([(360, 0), (360, 180)], fill=(60, 65, 75), width=4)
    draw.polygon([(320, 180), (400, 180), (380, 230), (340, 230)], fill=(60, 65, 75))
    draw.ellipse([345, 225, 375, 245], fill=(255, 230, 150))
    if dark:
        draw.polygon([(342, 235), (378, 235), (500, 980), (220, 980)], fill=(46, 50, 52))
    # generatore
    draw.rectangle([520, 800, 690, 980], fill=(70, 80, 96), outline=(150, 165, 195), width=4)
    for yy in (830, 860, 890):
        draw.line([(540, yy), (670, yy)], fill=(30, 38, 50), width=4)
    draw.ellipse([575, 920, 635, 965], outline=(150, 165, 190), width=4)
    draw.line([(605, 920), (605, 965)], fill=(150, 165, 190), width=3)
    # macchie olio
    for (ex, ey) in [(150, 1060), (450, 1110), (620, 1030)]:
        draw.ellipse([ex-70, ey-13, ex+70, ey+13], fill=(8, 12, 20))

def bg_bedroom(draw):
    draw.rectangle([0, 0, W, H], fill=(58, 50, 74))
    draw.rectangle([0, 980, W, H], fill=(92, 70, 52))
    for xx in range(0, W, 90):
        draw.line([(xx, 980), (xx-20, H)], fill=(75, 56, 42), width=2)
    draw.line([(0, 980), (W, 980)], fill=(120, 95, 70), width=3)
    # finestra con tende e luna
    draw.rectangle([60, 120, 300, 380], fill=(16, 22, 40), outline=(110, 95, 70), width=5)
    draw.line([(180, 120), (180, 380)], fill=(110, 95, 70), width=4)
    draw.line([(60, 250), (300, 250)], fill=(110, 95, 70), width=4)
    draw.ellipse([220, 150, 265, 195], fill=(235, 240, 250))
    draw.polygon([(40, 100), (110, 100), (90, 400), (40, 400)], fill=(140, 70, 90))
    draw.polygon([(320, 100), (250, 100), (270, 400), (320, 400)], fill=(140, 70, 90))
    # orologio + poster
    draw.ellipse([480, 140, 560, 220], fill=(240, 240, 240), outline=(90, 85, 110), width=4)
    draw.line([(520, 180), (520, 155)], fill=(40, 40, 50), width=4)
    draw.line([(520, 180), (540, 190)], fill=(40, 40, 50), width=4)
    draw.rectangle([600, 140, 690, 260], fill=(200, 190, 160), outline=(120, 110, 90), width=3)
    draw.text((645, 200), "★", font=font_title, fill=(200, 140, 60), anchor="mm")
    # letto con testiera, cuscino, coperta
    draw.rectangle([50, 700, 430, 760], fill=(110, 85, 60), outline=(70, 52, 38), width=4)
    draw.rectangle([50, 760, 430, 980], fill=(70, 60, 95), outline=(45, 40, 65), width=3)
    draw.rectangle([70, 720, 220, 800], fill=(235, 230, 220), outline=(180, 175, 165), width=2)
    draw.rectangle([50, 830, 430, 980], fill=(150, 70, 90), outline=(110, 50, 65), width=3)
    for xx in range(70, 430, 60):
        draw.line([(xx, 850), (xx, 970)], fill=(120, 55, 72), width=2)
    # comodino + lampada con paralume + medicine + bicchiere
    draw.rectangle([470, 800, 660, 980], fill=(100, 78, 55), outline=(65, 50, 35), width=4)
    draw.line([(565, 800), (565, 700)], fill=(60, 55, 60), width=6)
    draw.polygon([(520, 700), (610, 700), (590, 640), (540, 640)], fill=(255, 225, 140), outline=(200, 170, 90), width=3)
    draw.ellipse([545, 690, 585, 715], fill=(255, 245, 190))
    for mx in (490, 540, 590):
        draw.rectangle([mx, 745, mx+42, 800], fill=(245, 245, 245), outline=(170, 170, 170), width=2)
        draw.line([(mx+21, 758), (mx+21, 788)], fill=(220, 60, 60), width=5)
        draw.line([(mx+10, 773), (mx+32, 773)], fill=(220, 60, 60), width=5)
    draw.rectangle([630, 750, 655, 800], fill=(180, 220, 255), outline=(120, 160, 200), width=2)
    draw.line([(630, 760), (655, 760)], fill=(140, 190, 230), width=2)

def bg_blackout(draw):
    bg_workshop(draw, dark=True)
    # quadro elettrico
    draw.rectangle([280, 300, 440, 520], fill=(40, 48, 62), outline=(120, 135, 160), width=5)
    for i, sy in enumerate([340, 390, 440]):
        draw.rectangle([310, sy, 350, sy+30], fill=(20, 26, 36), outline=(100, 115, 140), width=2)
        draw.line([(330, sy+5), (330, sy+25)], fill=(200, 60, 60), width=4)
    draw.rectangle([370, 340, 410, 480], fill=(25, 32, 44), outline=(100, 115, 140), width=2)
    # cavi penzolanti
    for cx in (120, 200, 520, 600):
        pts = [(cx, 0), (cx+15, 150), (cx-10, 300), (cx+5, 420)]
        draw.line(pts, fill=(30, 34, 42), width=6)

def draw_forklift(draw, cx, cy, s=1.0):
    # base + contrappeso
    draw.rectangle([cx-120*s, cy-50*s, cx+120*s, cy+50*s], fill=(200, 150, 40), outline=(130, 95, 25), width=4)
    draw.rectangle([cx-120*s, cy-50*s, cx-60*s, cy+50*s], fill=(170, 125, 35))
    # cabina con vetro
    draw.rectangle([cx-80*s, cy-160*s, cx+30*s, cy-50*s], fill=(60, 68, 82), outline=(150, 158, 172), width=4)
    draw.rectangle([cx-65*s, cy-145*s, cx+15*s, cy-70*s], fill=(150, 200, 235), outline=(90, 110, 140), width=3)
    # montante con catene
    draw.rectangle([cx+85*s, cy-180*s, cx+120*s, cy+50*s], fill=(70, 78, 92), outline=(150, 158, 172), width=3)
    for yy in range(int(cy-170*s), int(cy+40*s), 18):
        draw.line([(cx+90*s, yy), (cx+115*s, yy)], fill=(45, 52, 65), width=2)
    # forche
    draw.line([(cx+120*s, cy+25*s), (cx+210*s, cy+25*s)], fill=(150, 158, 172), width=9)
    draw.line([(cx+120*s, cy+50*s), (cx+210*s, cy+50*s)], fill=(150, 158, 172), width=9)
    # ruote con mozzi
    for wx in (cx-75*s, cx+75*s):
        draw.ellipse([wx-30*s, cy+40*s, wx+30*s, cy+100*s], fill=(22, 26, 34), outline=(130, 138, 152), width=4)
        draw.ellipse([wx-10*s, cy+60*s, wx+10*s, cy+80*s], fill=(130, 138, 152))
    # strisce pericolo
    for i in range(4):
        x0 = cx-115*s + i*22*s
        draw.line([(x0, cy+50*s), (x0+14*s, cy+30*s)], fill=(30, 30, 30), width=6)

# ---------- PERSONAGGI ESPRESSIVI ----------
def face(draw, cx, cy, r, expr, color):
    # occhi
    if expr == "scared":
        for ex in (cx-r*0.38, cx+r*0.38):
            draw.ellipse([ex-r*0.20, cy-r*0.18, ex+r*0.20, cy+r*0.18], fill=(255,255,255))
            draw.ellipse([ex-r*0.08, cy-r*0.08, ex+r*0.08, cy+r*0.08], fill=(20,25,35))
        # sopracciglia alzate
        draw.line([(cx-r*0.58, cy-r*0.42), (cx-r*0.18, cy-r*0.52)], fill=color, width=4)
        draw.line([(cx+r*0.18, cy-r*0.52), (cx+r*0.58, cy-r*0.42)], fill=color, width=4)
        draw.ellipse([cx-r*0.14, cy+r*0.28, cx+r*0.14, cy+r*0.52], outline=color, width=4)  # bocca O
    elif expr == "angry":
        for ex in (cx-r*0.38, cx+r*0.38):
            draw.ellipse([ex-r*0.12, cy-r*0.10, ex+r*0.12, cy+r*0.10], fill=color)
        draw.line([(cx-r*0.58, cy-r*0.38), (cx-r*0.16, cy-r*0.22)], fill=color, width=5)
        draw.line([(cx+r*0.16, cy-r*0.22), (cx+r*0.58, cy-r*0.38)], fill=color, width=5)
        draw.line([(cx-r*0.22, cy+r*0.42), (cx+r*0.22, cy+r*0.42)], fill=color, width=4)  # bocca piatta
    elif expr == "tired":
        for ex in (cx-r*0.38, cx+r*0.38):
            draw.ellipse([ex-r*0.14, cy-r*0.06, ex+r*0.14, cy+r*0.06], fill=color)
            draw.line([(ex-r*0.16, cy+r*0.10), (ex+r*0.16, cy+r*0.10)], fill=color, width=3)  # palpebre
        draw.line([(cx-r*0.20, cy+r*0.40), (cx+r*0.20, cy+r*0.40)], fill=color, width=4)
    elif expr == "pain":
        for ex in (cx-r*0.38, cx+r*0.38):
            draw.line([(ex-r*0.12, cy-r*0.08), (ex+r*0.12, cy+r*0.08)], fill=color, width=4)
            draw.line([(ex+r*0.12, cy-r*0.08), (ex-r*0.12, cy+r*0.08)], fill=color, width=4)
        draw.line([(cx-r*0.20, cy+r*0.48), (cx+r*0.20, cy+r*0.34)], fill=color, width=4)
    else:  # worried / neutral / determined
        for ex in (cx-r*0.38, cx+r*0.38):
            draw.ellipse([ex-r*0.10, cy-r*0.10, ex+r*0.10, cy+r*0.10], fill=color)
        if expr == "determined":
            draw.line([(cx-r*0.56, cy-r*0.30), (cx-r*0.18, cy-r*0.40)], fill=color, width=5)
            draw.line([(cx+r*0.18, cy-r*0.40), (cx+r*0.56, cy-r*0.30)], fill=color, width=5)
            draw.line([(cx-r*0.18, cy+r*0.42), (cx+r*0.18, cy+r*0.42)], fill=color, width=4)
        else:
            draw.line([(cx-r*0.56, cy-r*0.44), (cx-r*0.18, cy-r*0.36)], fill=color, width=4)
            draw.line([(cx+r*0.18, cy-r*0.36), (cx+r*0.56, cy-r*0.44)], fill=color, width=4)
            draw.line([(cx-r*0.16, cy+r*0.44), (cx+r*0.16, cy+r*0.44)], fill=color, width=4)

def draw_leo(draw, x, y, s=1.0, expr="worried", walk=0.0, lean=0.0, arms="down", glow=False, dim=False):
    color = (140, 150, 165) if dim else (255, 255, 255)
    lw = max(4, int(9*s))
    hip_y = y - 95*s
    neck_y = y - 165*s
    head_r = 32*s
    top_x = x + lean*60*s
    head_cy = neck_y - head_r - 8*s
    swing = math.sin(walk) * 42*s
    lift = max(0, math.cos(walk)) * 14*s
    draw.line([(x, hip_y), (x - 18*s + swing*0.4, y - lift)], fill=color, width=lw)
    draw.line([(x, hip_y), (x + 18*s - swing*0.4, y - max(0, -math.cos(walk))*14*s)], fill=color, width=lw)
    draw.line([(x, hip_y), (top_x, neck_y)], fill=color, width=lw+2)
    draw.ellipse([top_x-head_r, head_cy-head_r, top_x+head_r, head_cy+head_r], outline=color, width=lw)
    # capelli spettinati (punte)
    for i, dx in enumerate([-22, -8, 8, 22]):
        draw.line([(top_x+dx*s, head_cy-head_r+4*s), (top_x+dx*s*1.4, head_cy-head_r-16*s)], fill=color, width=lw)
    face(draw, top_x, head_cy, head_r, expr, color)
    # macchie grasso
    for (dx, dy) in [(-14, 10), (12, 16), (0, -4)]:
        draw.ellipse([top_x+dx*s-3, head_cy+dy*s-3, top_x+dx*s+3, head_cy+dy*s+3], fill=(90, 95, 105))
    sh_y = neck_y + 8*s
    if arms == "down":
        draw.line([(top_x, sh_y), (top_x-42*s, sh_y+62*s)], fill=color, width=lw)
        draw.line([(top_x, sh_y), (top_x+42*s, sh_y+62*s)], fill=color, width=lw)
    elif arms == "forward":
        draw.line([(top_x, sh_y), (top_x-30*s, sh_y+45*s)], fill=color, width=lw)
        draw.line([(top_x, sh_y), (top_x+30*s, sh_y+45*s)], fill=color, width=lw)
    elif arms == "back":
        draw.line([(top_x, sh_y), (top_x-38*s, sh_y+55*s)], fill=color, width=lw)
        draw.line([(top_x, sh_y), (top_x+38*s, sh_y+55*s)], fill=color, width=lw)
    elif arms == "up":
        draw.line([(top_x, sh_y), (top_x-45*s, sh_y-55*s)], fill=color, width=lw)
        draw.line([(top_x, sh_y), (top_x+45*s, sh_y-55*s)], fill=color, width=lw)
    if glow:
        for hx in (top_x-45*s, top_x+45*s):
            hy = sh_y-55*s
            for r in (26, 18, 10):
                draw.ellipse([hx-r*s, hy-r*s, hx+r*s, hy+r*s], outline=(0,200,255), width=3)
            draw.ellipse([hx-7*s, hy-7*s, hx+7*s, hy+7*s], fill=(120,230,255))
    return (top_x, head_cy - head_r - 30*s)

def draw_foreman(draw, x, y, s=1.0, expr="angry", point=False, dim=False):
    color = (150, 110, 80) if dim else (255, 159, 67)
    lw = max(4, int(11*s))
    hip_y = y - 85*s
    neck_y = y - 150*s
    head_r = 34*s
    head_cy = neck_y - head_r - 8*s
    draw.line([(x, hip_y), (x-22*s, y)], fill=color, width=lw)
    draw.line([(x, hip_y), (x+22*s, y)], fill=color, width=lw)
    draw.line([(x, hip_y), (x, neck_y)], fill=color, width=lw+3)
    # pancia
    draw.ellipse([x-30*s, neck_y+10*s, x+30*s, hip_y-10*s], outline=color, width=lw)
    draw.ellipse([x-head_r, head_cy-head_r, x+head_r, head_cy+head_r], outline=color, width=lw)
    # berretto
    draw.arc([x-head_r-4*s, head_cy-head_r-10*s, x+head_r+4*s, head_cy+head_r], start=180, end=360, fill=color, width=lw+2)
    draw.line([(x-head_r-10*s, head_cy-6*s), (x+head_r+10*s, head_cy-6*s)], fill=color, width=lw)
    face(draw, x, head_cy, head_r, expr, color)
    # baffi
    draw.line([(x-16*s, head_cy+18*s), (x+16*s, head_cy+18*s)], fill=color, width=5)
    sh_y = neck_y + 8*s
    if point:
        draw.line([(x, sh_y), (x-75*s, sh_y+15*s)], fill=color, width=lw)
        draw.line([(x, sh_y), (x+45*s, sh_y+60*s)], fill=color, width=lw)
    else:
        draw.line([(x, sh_y), (x-45*s, sh_y+60*s)], fill=color, width=lw)
        draw.line([(x, sh_y), (x+45*s, sh_y+60*s)], fill=color, width=lw)
    return (x, head_cy - head_r - 30*s)

def draw_marco(draw, x, y, s=1.0, t=0.0):
    color = (184, 192, 204)
    # corpo sdraiato
    draw.line([(x-85, y), (x+85, y)], fill=color, width=10)
    draw.ellipse([x+65, y-32, x+105, y+8], outline=color, width=7)  # testa
    # occhiali
    draw.ellipse([x+72, y-22, x+86, y-8], outline=color, width=3)
    draw.ellipse([x+90, y-22, x+104, y-8], outline=color, width=3)
    draw.line([(x+86, y-15), (x+90, y-15)], fill=color, width=3)
    # bocca dolore
    draw.line([(x+78, y+2), (x+98, y-4)], fill=color, width=3)
    wave = math.sin(t*10)*28
    draw.line([(x-15, y), (x-15+wave, y-70)], fill=color, width=8)
    draw.line([(x+30, y), (x+30-wave*0.5, y-55)], fill=color, width=8)
    # gamba incastrata (bancale)
    draw.rectangle([x-40, y+5, x+60, y+30], fill=(110, 85, 60), outline=(70, 52, 38), width=3)

def draw_hand(draw, hx, hy, side):
    skin, edge = (240, 244, 250), (185, 192, 205)
    # manicchio sul lato esterno
    xa, xb = sorted((hx - side*95, hx - side*45))
    draw.rounded_rectangle([xa, hy-32, xb, hy+32], radius=10, fill=(150, 165, 185), outline=(110, 125, 150), width=3)
    # palma
    xa, xb = sorted((hx - side*34, hx + side*40))
    draw.ellipse([xa, hy-36, xb, hy+36], fill=skin, outline=edge, width=4)
    # quattro dita verso l'interno
    for i in range(4):
        fy = hy - 25 + i*16
        xa, xb = sorted((hx + side*8, hx + side*82))
        draw.rounded_rectangle([xa, fy-7, xb, fy+7], radius=7, fill=skin, outline=edge, width=3)
    # pollice
    xa, xb = sorted((hx - side*20, hx + side*55))
    draw.rounded_rectangle([xa, hy+16, xb, hy+44], radius=9, fill=skin, outline=edge, width=3)

# ---------- SCENE ----------
def scene_frame(scene, t, frac, frame_idx, speaker):
    img = Image.new("RGB", (W, H), (10, 14, 22))
    draw = ImageDraw.Draw(img)
    rnd = random.Random(frame_idx)
    foreman_talking = (speaker == "CAPOREPARTO")
    if scene == "hook":
        # VERO macro: primo piano generatore + mani con archi elettrici
        bg_workshop(draw, dark=True)
        draw.rectangle([0, 950, W, H], fill=(24, 28, 36))
        draw.rectangle([130, 690, 590, 970], fill=(72, 64, 52), outline=(36, 32, 26), width=6)
        draw.rectangle([160, 720, 300, 850], fill=(200, 170, 60), outline=(120, 100, 30), width=5)
        draw.text((230, 785), "12V", font=font_tag, fill=(60, 50, 15), anchor="mm")
        for gy in (880, 910, 940):
            draw.line([(320, gy), (560, gy)], fill=(40, 46, 56), width=4)
        draw.rectangle([300, 860, 340, 930], fill=(95, 101, 113), outline=(170, 178, 192), width=4)
        draw.rectangle([380, 860, 420, 930], fill=(95, 101, 113), outline=(170, 178, 192), width=4)
        jitter = math.sin(t*40)*4
        for r, c in ((48, (0, 130, 210)), (32, (0, 200, 255)), (16, (170, 240, 255))):
            draw.ellipse([360+jitter-r, 895-r, 360+jitter+r, 895+r], outline=c, width=4)
        sparks(draw, 360+jitter, 895, n=16, seed=frame_idx, spread=120)
        draw.line([(320, 900), (205, 815), (110, 1030)], fill=(40, 44, 52), width=14)
        draw.line([(400, 900), (515, 815), (610, 1030)], fill=(40, 44, 52), width=14)
        draw_hand(draw, 205, 760, +1)
        draw_hand(draw, 515, 760, -1)
        caption(draw, "OFFICINA — MACRO SULLE MANI", dot=(120, 220, 255))
    elif scene in ("foreman", "context"):
        bg_workshop(draw)
        caption(draw, "OFFICINA — TURNO DI LEO", dot=(120, 220, 255))
        walk = t*6
        lx = 250 + math.sin(t*0.7)*20
        expr = "tired" if t < 3.5 else ("angry" if False else "worried")
        hx, hy = draw_leo(draw, lx, 980, s=1.25, expr=expr, walk=walk, lean=0.35, arms="back", dim=foreman_talking)
        bx = lx - 150
        draw.rectangle([bx-55, 900, bx+55, 980], fill=(200, 170, 60), outline=(120, 100, 30), width=4)
        draw.line([(bx-55, 940), (bx+55, 940)], fill=(120, 100, 30), width=3)
        draw.text((bx, 925), "12V", font=font_tag, fill=(60, 50, 15), anchor="mm")
        draw.line([(lx-30, 860), (bx+40, 920)], fill=(170, 175, 185), width=4)
        name_tag(draw, lx, 620, "LEO", (120, 220, 255))
        if scene == "foreman" and t > 3.0:
            fx = 560 if t < 4.5 else 510 + math.sin(t*30)*4
            fxh, fyh = draw_foreman(draw, fx, 980, s=1.45, expr="angry", point=True, dim=False)
            name_tag(draw, fx, 500, "CAPOREPARTO", (255, 170, 90))
            if foreman_talking:
                # fumetto con battuta breve
                short = "Ehi, moccioso! Te ne puoi andare a casa!" if t < 6.0 else "Hai un'ora! O niente soldi!"
                speech_bubble(draw, fx, fyh - 10, short)
        if scene == "context" and frac > 0.78:
            img = Image.new("RGB", (W, H), (58, 50, 74))
            draw = ImageDraw.Draw(img)
            bg_bedroom(draw)
            caption(draw, "STANZA DI MAMMA — SERA", dot=(232, 160, 191))
            # mamma a letto: occhi chiusi, bocca aperta (tossisce)
            breath = math.sin(t*2)*4
            draw.ellipse([110, 740, 180, 810], outline=(232, 160, 191), width=7)
            draw.arc([122, 758, 142, 778], 20, 160, fill=(150, 80, 110), width=3)
            draw.arc([148, 758, 168, 778], 20, 160, fill=(150, 80, 110), width=3)
            draw.ellipse([134, 784, 156, 802], outline=(150, 80, 110), width=3)
            draw.rectangle([50, 830+breath, 430, 980], fill=(150, 70, 90), outline=(110, 50, 65), width=3)
            draw.text((240, 640), "mamma tossisce...", font=font_caption, fill=(200, 200, 230), anchor="mm")
            for _ in range(3):
                px, py = rnd.uniform(200, 320), rnd.uniform(600, 700)
                draw.ellipse([px, py, px+8, py+8], fill=(170, 170, 200))
    elif scene == "incident":
        if frac < 0.33:
            bg_blackout(draw)
            caption(draw, "BLACKOUT TOTALE", dot=(255, 80, 80))
            for _ in range(16):
                sx, sy = rnd.uniform(50, 670), rnd.uniform(0, 450)
                draw.line([(sx, sy), (sx+rnd.uniform(-8, 8), sy+rnd.uniform(20, 60))], fill=(80, 210, 255), width=3)
            draw.line([(340, 500), (300, 570), (330, 640), (280, 700)], fill=(140, 220, 255), width=5)
            draw_leo(draw, 360, 980, s=1.2, expr="scared", arms="down")
            name_tag(draw, 360, 655, "LEO", (120, 220, 255))
        elif frac < 0.66:
            bg_blackout(draw)
            caption(draw, "PERICOLO — MONTACARICHI", dot=(255, 80, 80))
            local = (frac-0.33)/0.33
            fy = -80 + local*700
            draw_forklift(draw, 430, fy, s=1.05)
            draw_marco(draw, 360, 930, t=t)
            name_tag(draw, 360, 858, "MARCO", (200, 205, 215))
            sparks(draw, 170, 300, n=7, seed=frame_idx, spread=65)
            draw.rounded_rectangle([40, 470, 250, 522], radius=10, fill=(150, 25, 25), outline=(255, 120, 120), width=3)
            draw.text((145, 496), "STA CADENDO!", font=font_caption, fill=(255, 225, 225), anchor="mm")
        else:
            bg_blackout(draw)
            caption(draw, "LEO — IL POTERE", dot=(120, 220, 255))
            for r, c in ((190, (0, 110, 180)), (150, (0, 150, 220)), (110, (0, 200, 255))):
                draw.ellipse([360-r, 640-r, 360+r, 640+r], outline=c, width=5)
            draw_leo(draw, 360, 980, s=1.3, expr="determined", arms="up", glow=True)
            sparks(draw, 360, 600, n=18, seed=frame_idx, spread=150)
            name_tag(draw, 360, 545, "LEO", (120, 220, 255))
            draw.text((360, 130), "L'ENERGIA TRABOCCA!", font=font_caption, fill=(120, 220, 255), anchor="mm")
    elif scene == "eyes":
        draw.rectangle([0, 0, W, H], fill=(8, 12, 20))
        caption(draw, "LA SCELTA", dot=(120, 220, 255))
        cx, cy, r = 360, 480, 250
        draw.ellipse([cx-r, cy-r, cx+r, cy+r], outline=(255,255,255), width=12)
        for ex in (cx-95, cx+95):
            draw.ellipse([ex-55, cy-45, ex+55, cy+45], fill=(255,255,255))
            draw.ellipse([ex-20, cy-20, ex+20, cy+20], fill=(0, 160, 255))
            draw.ellipse([ex-7, cy-7, ex+7, cy+7], fill=(10, 20, 40))
        trem = math.sin(t*25)*6
        draw.line([(cx-45, cy+150+trem), (cx+45, cy+150-trem)], fill=(255,255,255), width=8)
        for (sx, sy) in [(cx-150, cy-120), (cx+160, cy-90), (cx-60, cy-190)]:
            draw.ellipse([sx, sy, sx+10, sy+18], fill=(140, 220, 255))
        name_tag(draw, 360, 165, "LEO", (120, 220, 255))
    return img

import imageio.v2 as imageio
silent_path = os.path.join(BASE, "v3_silent.mp4")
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
print(f"Video silenzioso v3: {frame_idx} frame", flush=True)

inputs = []
for i, seg in enumerate(segments):
    inputs += ["-i", os.path.join(AUD_DIR, seg["audio"])]
    if i < len(segments)-1:
        inputs += ["-f", "lavfi", "-t", str(GAP), "-i", "anullsrc=r=44100:cl=stereo"]
n = len(segments)*2 - 1
filt = "".join(f"[{i}:a]" for i in range(n)) + f"concat=n={n}:v=0:a=1[a]"
concat_wav = os.path.join(BASE, "v3_voice.wav")
subprocess.run([FFMPEG, "-y"] + inputs + ["-filter_complex", filt, "-map", "[a]", "-ar", "44100", "-ac", "2", concat_wav],
               check=True, capture_output=True, text=True)
print("concat voci ok (niente musica)", flush=True)

final_mp4 = os.path.join(BASE, "Scintille_nel_Buio_Ep1_Stickman_v3.mp4")
subprocess.run([FFMPEG, "-y", "-i", silent_path, "-i", concat_wav,
                "-map", "0:v", "-map", "1:a",
                "-c:v", "libx264", "-crf", "28", "-preset", "medium", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", final_mp4],
               check=True, capture_output=True, text=True)
print(f"FINALE: {final_mp4}", flush=True)
r = subprocess.run([FFMPEG, "-i", final_mp4], capture_output=True, text=True)
print(r.stderr, flush=True)
