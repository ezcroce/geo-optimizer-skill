"""Sottotitoli karaoke stile TikTok: parola-per-parola, chiavi colorate, max 2 righe."""
from PIL import Image, ImageDraw, ImageFont

try:
    from .style import FONT_PATH, W, H
except ImportError:
    from style import FONT_PATH, W, H

font_sub8 = ImageFont.truetype(FONT_PATH, 76)   # 76px su 1280 = 6% altezza (regola Shorts)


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


def _chunk_lines(draw, words, font, max_w=660):
    lines, cur, cur_w = [], [], 0.0
    for w in words:
        ww = draw.textlength(w + " ", font=font)
        if cur and cur_w + ww > max_w:
            lines.append(cur); cur, cur_w = [], 0.0
        cur.append(w); cur_w += ww
    if cur: lines.append(cur)
    return lines


def draw_sub_karaoke(img, chunk, frac_in, kws, font=None, max_w=660, y_top=None):
    """Sottotitolo TikTok karaoke: 76px (6% dell'altezza), bianco con contorno scuro,
    parola corrente in giallo, parole chiave colorate, max 2 righe, zona alta del frame
    (fuori da UI bassa e laterale destro). font/max_w/y_top sovrascrivibili."""
    draw = ImageDraw.Draw(img)
    f8 = font if font is not None else font_sub8
    lines = _chunk_lines(draw, chunk["words"], f8, max_w=max_w)
    words = chunk["words"]
    cur = min(int(frac_in * len(words)), len(words) - 1)
    lh = 88
    y = (y_top if y_top is not None else (238 if len(lines) > 1 else 272))
    idx = 0
    for line in lines:
        widths = [draw.textlength(w + " ", font=f8) for w in line]
        tw_line = sum(widths) - widths[-1] + draw.textlength(line[-1], font=f8)
        small = tw_line > max_w * 1.06
        f_use = ImageFont.truetype(FONT_PATH, 62) if small else f8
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

