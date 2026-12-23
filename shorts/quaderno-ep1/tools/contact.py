# contact sheet dai frame di anteprima: python contact.py out.jpg cols files...
import sys
from PIL import Image, ImageDraw, ImageFont
out, cols, files = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
labels = [f.split('@')[1] if '@' in f else '' for f in files]; files = [f.split('@')[0] for f in files]
tw, th = 270, 480; rows = (len(files) + cols - 1) // cols
im = Image.new('RGB', (cols * tw, rows * (th + 26)), (30, 30, 30)); d = ImageDraw.Draw(im)
for i, (f, l) in enumerate(zip(files, labels)):
    x, y = (i % cols) * tw, (i // cols) * (th + 26)
    im.paste(Image.open(f).convert('RGB').resize((tw - 4, th)), (x + 2, y)); d.text((x + 6, y + th + 6), l, fill=(255, 255, 0))
im.save(out, quality=88)
