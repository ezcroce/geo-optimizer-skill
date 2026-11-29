"""Overlay di consegna: titolo con fulmine, countdown 3-2-1 vibrante, scelta A/B con icone
e freccia animata verso i commenti. Testi parametrici (default = episodio Leo)."""
import math
from PIL import Image, ImageDraw, ImageFont

try:
    from .style import FONT_PATH, W, H, OUT_C
except ImportError:
    from style import FONT_PATH, W, H, OUT_C

font_title = ImageFont.truetype(FONT_PATH, 60)
font_ep = ImageFont.truetype(FONT_PATH, 34)
font_ab_big = ImageFont.truetype(FONT_PATH, 72)
font_ab_small = ImageFont.truetype(FONT_PATH, 26)
font_ab_tiny = ImageFont.truetype(FONT_PATH, 21)
font_cnt = ImageFont.truetype(FONT_PATH, 64)
font_pill = ImageFont.truetype(FONT_PATH, 30)


def draw_title(img, title_lines=("SCINTILLE", "NEL BUIO"), episode="EPISODIO 1"):
    img = Image.blend(img, Image.new("RGB", (W, H), (4, 10, 20)), 0.45)
    draw = ImageDraw.Draw(img)
    for r, col in ((215, (13, 38, 68)), (155, (17, 50, 86))):
        draw.ellipse([360-r, 395-r, 360+r, 395+r], fill=col)
    draw.rounded_rectangle([78, 298, 642, 472], radius=26, fill=(10, 26, 48), outline=(0, 150, 210), width=5)
    draw.rounded_rectangle([92, 312, 628, 458], radius=20, outline=(0, 90, 140), width=3)
    draw.polygon([(150, 338), (124, 394), (146, 394), (130, 448), (174, 386), (148, 386), (168, 338)],
                 fill=(255, 208, 70), outline=(16, 14, 20), width=3)
    ys = (330, 402)
    for t_, y in zip(title_lines, ys):
        tw = draw.textlength(t_, font=font_title)
        x = (W+50-tw)/2
        draw.text((x, y+3), t_, font=font_title, fill=(0, 90, 150))
        draw.text((x, y), t_, font=font_title, fill=(250, 252, 255))
    draw.rounded_rectangle([262, 480, 458, 524], radius=10, fill=(0, 140, 200), outline=(16, 14, 20), width=3)
    ep = episode
    tw = draw.textlength(ep, font=font_ep)
    draw.text(((W-tw)/2, 502), ep, font=font_ep, fill=(255, 255, 255), anchor="mm")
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


def draw_ab_overlay(img, active=None, pulse=0.0, show_arrow=False, arrow_ph=0.0,
                    a_label=("FERMA IL", "MONTACARICHI"), b_label=("FUGGI", "NELL'OMBRA"),
                    a_note="salva Marco", b_note="nessuno lo vede", vote_text="VOTA A O B NEI COMMENTI!"):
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
    draw.text((192, 880), a_label[0], font=font_ab_small, fill=(240, 248, 255), anchor="mm")
    draw.text((192, 908), a_label[1], font=font_ab_small, fill=(240, 248, 255), anchor="mm")
    draw.text((192, 936), a_note, font=font_ab_tiny, fill=(150, 205, 245), anchor="mm")
    draw.rounded_rectangle([375, y0, 680, y1], radius=22, fill=(42, 14, 20), outline=(255, 100, 100),
                           width=9 if active == "B" else 5)
    # icona occhio chiuso / fuga nell'ombra
    draw.ellipse([487, 682, 567, 742], outline=(255, 140, 140), width=6)
    draw.line([(487, 682), (567, 742)], fill=(255, 140, 140), width=6)
    draw.text((527, 828), "B", font=font_ab_big, fill=(255, 115, 115), stroke_width=6, stroke_fill=(34, 10, 12), anchor="mm")
    draw.text((527, 880), b_label[0], font=font_ab_small, fill=(250, 240, 240), anchor="mm")
    draw.text((527, 908), b_label[1], font=font_ab_small, fill=(250, 240, 240), anchor="mm")
    draw.text((527, 936), b_note, font=font_ab_tiny, fill=(250, 190, 190), anchor="mm")
    if show_arrow:
        by = 1000
        draw.rounded_rectangle([130, by, 590, by+52], radius=26, fill=(250, 204, 74), outline=(16, 14, 20), width=4)
        draw.text((360, by+26), vote_text, font=font_pill, fill=(60, 40, 8), anchor="mm")
        ay = 1078 + 12*math.sin(arrow_ph*6)
        for k, (w, h) in enumerate(((64, 26), (44, 20), (26, 14))):
            yy = ay + k*24
            draw.polygon([(360-w/2, yy), (360+w/2, yy), (360, yy+h)], fill=(250, 204, 74), outline=OUT_C)
    return img

