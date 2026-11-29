"""Personaggi cartoon v9 (stile approvato): teste grandi, occhi con iride+pupilla+riflesso,
guance rosate, 3+ forme bocca, blink, respiro, camminata con contro-swing, due toni."""
import math
from PIL import ImageDraw

try:
    from .style import CHOUT, FONT_PATH
    from .atmosphere import contact_shadow, _rope_line, outlined_limb
except ImportError:
    from style import CHOUT, FONT_PATH
    from atmosphere import contact_shadow, _rope_line, outlined_limb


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

