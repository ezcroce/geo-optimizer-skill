#!/usr/bin/env python3
"""Character sheet di approvazione: rende i personaggi della lib in celle pulite
con le 3 forme bocca e le palette. Da fare APPROVARE prima di generare il video.

Uso: python character_sheet.py --out character_sheet.jpg
"""
import argparse, math, os, sys
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from lib.style import OUT_C, CHOUT, FONT_PATH          # noqa: E402
from lib import characters as C                        # noqa: E402

FONT = FONT_PATH


def render(w, h, painter):
    tmp = Image.new("RGB", (w, h), (255, 255, 255))
    painter(ImageDraw.Draw(tmp))
    return tmp


def cell(img, draw, crop, paste_xy, name, sub, f_lab, f_small):
    """Cella = rettangolo arrotondato bianco con il personaggio dentro + etichette."""
    global crop_img
    crop_img = crop
    x, y = paste_xy
    w, h = crop_img.size
    pad = 22
    draw.rounded_rectangle([x-pad, y-pad, x+w+pad, y+h+pad], radius=26,
                           fill=(255, 255, 255), outline=(226, 214, 196), width=4)
    img.paste(crop_img, (x, y))
    cx = x + w//2
    draw.text((cx, y+h+38), name, font=f_lab, fill=(60, 48, 42), anchor="mm")
    draw.text((cx, y+h+68), sub, font=f_small, fill=(150, 130, 115), anchor="mm")
    return y + h + 92


crop_img = None  # settato prima della chiamata (workaround semplice)


def main():
    global crop_img
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="character_sheet.jpg")
    args = ap.parse_args()

    W, H = 1080, 1560
    img = Image.new("RGB", (W, H), (250, 243, 231))
    d = ImageDraw.Draw(img)
    f_title = ImageFont.truetype(FONT, 40)
    f_lab = ImageFont.truetype(FONT, 28)
    f_small = ImageFont.truetype(FONT, 21)
    d.text((W/2, 42), "CHARACTER SHEET", font=f_title, fill=(60, 48, 42), anchor="mm")
    d.text((W/2, 84), "design pulito · teste grandi · due toni · <=6 colori", font=f_small,
           fill=(150, 130, 115), anchor="mm")

    # --- render dei personaggi (ognuno sul proprio canvas, coordinate comode) ---
    leo = render(1080, 1280, lambda dt: C.toon_leo(dt, 300, 660, s=1.3, expr="determined",
                                                   arms="forward", t=0.8, mouth="grit"))
    marco = render(1080, 1280, lambda dt: C.toon_marco(dt, 760, 700, s=1.5, t=0.35, mouth="smile"))
    foreman = render(1080, 1800, lambda dt: C.toon_foreman(dt, 300, 1300, s=1.05, t=0.9,
                                                           point=True, talk=0.6))
    mamma = render(1080, 1280, lambda dt: C.toon_mamma(dt, t=1.1))

    crops = {
        "leo":     (leo.crop((100, 180, 540, 740))),      # 440x560
        "marco":   (marco.crop((560, 540, 1020, 780))),   # 460x240
        "foreman": (foreman.crop((100, 880, 540, 1360))), # 440x480
        "mamma":   (mamma.crop((40, 690, 470, 1010))),    # 430x320
    }

    crop_img = crops["leo"]
    cell(img, d, crops["leo"], (80, 140), "LEO", "dolce · determinato", f_lab, f_small)
    crop_img = crops["marco"]
    cell(img, d, crops["marco"], (560, 250), "MARCO", "ingrandito · simpatico", f_lab, f_small)
    crop_img = crops["foreman"]
    cell(img, d, crops["foreman"], (80, 900), "CAPOREPARTO", "burbero · soft", f_lab, f_small)
    crop_img = crops["mamma"]
    cell(img, d, crops["mamma"], (585, 950), "MAMMA", "a letto · tenera", f_lab, f_small)

    # --- fila bocche (sotto Marco, colonna destra) ---
    d.text((790, 600), "BOCCA (3 forme):", font=f_small, fill=(90, 75, 65), anchor="mm")
    for i, (mk, lab) in enumerate([("talk", "parla"), ("o", "sorpresa"), ("grit", "determinato")]):
        bx = 660 + i*130
        d.ellipse([bx-44, 625, bx+44, 713], fill=(242, 201, 160), outline=OUT_C, width=3)
        C.mouth9(d, bx, 680, 1.0, kind=mk, open_amt=0.8 if mk == "talk" else 0)
        d.text((bx, 724), lab, font=f_small, fill=(120, 100, 85), anchor="mm")

    # --- palette (sotto le bocche) ---
    d.text((790, 780), "PALETTE (<=6 per personaggio):", font=f_small, fill=(90, 75, 65), anchor="mm")
    pal_leo = [(242, 201, 160), (107, 66, 38), (88, 179, 104), (255, 217, 90), (74, 144, 217), (240, 244, 248)]
    pal_for = [(240, 186, 140), (245, 158, 56), (226, 116, 40), (250, 214, 90), (86, 90, 110), (96, 66, 44)]
    for pal, yy0, lab in [(pal_leo, 805, "Leo"), (pal_for, 845, "Capo")]:
        for i, c in enumerate(pal):
            d.rectangle([650+i*46, yy0, 650+i*46+38, yy0+30], fill=c, outline=OUT_C, width=2)
        d.text((650+6*46+8, yy0+15), lab, font=f_small, fill=(120, 100, 85), anchor="lm")

    img.save(args.out, quality=92)
    print(f"character sheet: {args.out}")


if __name__ == "__main__":
    main()
