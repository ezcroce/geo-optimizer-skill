# Illustrazioni della versione anime: anime/*.png (768x1376) -> anime/hd/*.jpg ingrandite (Lanczos + leggera nitidezza)
# Le hd non si salvano su git (si rigenerano): python anime_hd.py
import glob, os
from PIL import Image, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
src = os.path.join(ROOT, 'anime'); dst = os.path.join(src, 'hd'); os.makedirs(dst, exist_ok=True)
for f in sorted(glob.glob(os.path.join(src, 'k*.png'))):
    out = os.path.join(dst, os.path.basename(f)[:-4] + '.jpg')
    if os.path.exists(out) and os.path.getmtime(out) > os.path.getmtime(f): continue
    im = Image.open(f).convert('RGB'); w, h = im.size; s = 1440 / w
    im = im.resize((round(w * s), round(h * s)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.6, percent=70, threshold=2))
    im.save(out, quality=93); print('hd', os.path.basename(out), im.size)
