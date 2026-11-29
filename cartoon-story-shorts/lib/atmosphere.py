"""Atmosfera e camera: gradienti, raggi di luce, polvere, archi elettrici,
easing e movimenti camera (zoom/pan/shake). Estratto e verificato sul campo."""
import math, random
import numpy as np
from PIL import Image, ImageDraw

try:
    from .style import W, H, OUT_C
except ImportError:
    from style import W, H, OUT_C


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


def sparks(draw, cx, cy, n=8, seed=0, spread=70):
    rnd = random.Random(seed)
    for _ in range(n):
        ang = rnd.uniform(0, 2*math.pi)
        ln = rnd.uniform(15, spread)
        x2, y2 = cx + math.cos(ang)*ln, cy + math.sin(ang)*ln
        draw.line([(cx, cy), (x2, y2)], fill=(80,210,255), width=3)
        draw.ellipse([x2-3, y2-3, x2+3, y2+3], fill=(180,240,255))


def _rope_line(draw, p1, p2, w, col):
    draw.line([p1, p2], fill=OUT_C, width=int(w+6))
    draw.line([p1, p2], fill=col, width=int(w))


def contact_shadow(draw, x, y, w, h=16, col=(14, 22, 34)):
    for k, f in ((0, 1.0), (1, 0.74), (2, 0.48)):
        ww, hh = w*f, max(4, h*(1-0.22*k))
        draw.ellipse([x-ww/2, y-hh/2+3*k, x+ww/2, y+hh/2+3*k], fill=col)


def rivets(draw, x0, y0, x1, y1, col=(210, 218, 230)):
    for rx in (x0+10, x1-10):
        for ry in (y0+10, (y0+y1)//2, y1-10):
            draw.ellipse([rx-3, ry-3, rx+3, ry+3], fill=col)


def outlined_limb(draw, p1, p2, w, fill, out=OUT_C, ow=6):
    draw.line([p1, p2], fill=out, width=int(w+2*ow))
    draw.line([p1, p2], fill=fill, width=int(w))
    r = (w+2*ow)/2
    for (px, py) in (p1, p2):
        draw.ellipse([px-r, py-r, px+r, py+r], fill=out)
    r = w/2
    for (px, py) in (p1, p2):
        draw.ellipse([px-r, py-r, px+r, py+r], fill=fill)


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

