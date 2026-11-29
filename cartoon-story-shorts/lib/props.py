"""Props d'ambiente outline-style con animazione integrata:
lampada che oscilla (sway), fusibili che lampeggiano (t), legno/strisce/rivetti."""
import math
from PIL import ImageDraw

try:
    from .style import W, H, OUT_C
    from .atmosphere import _rope_line, rivets
except ImportError:
    from style import W, H, OUT_C
    from atmosphere import _rope_line, rivets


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


def prop_lamp(draw, dark=False, sway=0.0):
    OUT = OUT_C
    draw.line([(360, 0), (360+sway*0.4, 168)], fill=OUT, width=6)
    draw.polygon([(322+sway, 168), (398+sway, 168), (376+sway, 228), (344+sway, 228)], fill=(28, 40, 56), outline=OUT, width=4)
    draw.ellipse([346+sway, 220, 374+sway, 242], fill=(255, 230, 150), outline=OUT, width=3)
    _rope_line(draw, (394+sway, 172), (402+sway, 208), 3, (200, 205, 215))
    draw.ellipse([397+sway, 206, 409+sway, 218], fill=(230, 232, 238), outline=OUT, width=3)
    if not dark:
        draw.polygon([(342+sway, 238), (378+sway, 238), (505+sway*1.4, 980), (215+sway*1.4, 980)], fill=(50, 64, 94))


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

