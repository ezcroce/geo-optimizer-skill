#!/usr/bin/env python3
"""QA visivo per video verticali: griglia di frame etichettata decodificando in sequenza.

LEZIONE CHIAVE (bug reale incontrato): l'estrazione parallela con `ffmpeg -ss T -i v.mp4`
su più chiamate può restituire frame NON corrispondenti ai tempi richiesti, e ti fa
"c correctionsare" difetti inesistenti. L'unico metodo affidabile è decodificare in
sequenza (imageio reader frame-by-frame) e prelevare per numero di frame.

Uso:
  python qa_frames.py video.mp4 --times 1,4.5,13 --labels hook,caduta,capo --out sheet.jpg
  python qa_frames.py video.mp4 --every 8            # un frame ogni 8 secondi
  python qa_frames.py video.mp4 --frames 30,135,390  # direttamente per numero di frame
"""
import argparse, sys
import imageio.v2 as imageio
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--times", help="tempi in secondi separati da virgola")
    ap.add_argument("--frames", help="numeri di frame separati da virgola")
    ap.add_argument("--every", type=float, default=None, help="campiona ogni N secondi")
    ap.add_argument("--labels", help="etichette separate da virgola (opzionale)")
    ap.add_argument("--out", default="/tmp/qa_sheet.jpg")
    ap.add_argument("--cols", type=int, default=4)
    ap.add_argument("--cell", type=int, default=300)
    args = ap.parse_args()

    meta = imageio.get_reader(args.video).get_meta_data()
    fps = meta.get("fps", 30)
    dur = meta.get("duration", 0)
    size = meta.get("size", ("?", "?"))
    print(f"video: {args.video}  fps={fps}  durata={dur:.2f}s  size={size[0]}x{size[1]}")

    if args.frames:
        frames_want = [int(x) for x in args.frames.split(",")]
        times = [n/fps for n in frames_want]
    elif args.times:
        times = [float(x) for x in args.times.split(",")]
        frames_want = [min(int(round(t*fps)), int(dur*fps)-1) for t in times]
    elif args.every:
        frames_want = list(range(int(args.every*fps), int(dur*fps), int(args.every*fps)))
        times = [n/fps for n in frames_want]
    else:
        ap.error("serve --times, --frames o --every")

    labels = args.labels.split(",") if args.labels else [f"t{t:.1f}" for t in times]
    assert len(labels) == len(frames_want), "labels e frames devono avere la stessa lunghezza"

    want = set(frames_want)
    grabbed = {}
    n_read = 0
    r = imageio.get_reader(args.video)
    for i, fr in enumerate(r):
        if i in want:
            grabbed[i] = fr
        n_read = i
        if i > max(want):
            break
    r.close()
    print(f"letti {n_read+1} frame, catturati {len(grabbed)}/{len(want)}")

    if len(grabbed) != len(want):
        missing = want - set(grabbed)
        print(f"ATTENZIONE: frame mancanti {sorted(missing)} — il file è più corto del previsto?",
              file=sys.stderr)

    cw, ch, lab = args.cell, int(args.cell*16/9), 26
    cols = args.cols
    rows = (len(frames_want)+cols-1)//cols
    sheet = Image.new("RGB", (cw*cols, (ch+lab)*rows), (15, 15, 18))
    d = ImageDraw.Draw(sheet)
    f_lab = ImageFont.truetype(FONT, max(16, cw//14))
    for k, (n, t, lb) in enumerate(zip(frames_want, times, labels)):
        cx, cy = (k % cols)*cw, (k//cols)*(ch+lab)
        d.text((cx+4, cy+4), f"#{n} {lb}", font=f_lab, fill=(255, 255, 100))
        if n in grabbed:
            sheet.paste(Image.fromarray(grabbed[n]).resize((cw, ch)), (cx, cy+lab))
        else:
            d.text((cx+40, cy+ch//2), "MANCANTE", font=f_lab, fill=(255, 80, 80))
    sheet.save(args.out, quality=85)
    print(f"griglia QA: {args.out}")


if __name__ == "__main__":
    main()
