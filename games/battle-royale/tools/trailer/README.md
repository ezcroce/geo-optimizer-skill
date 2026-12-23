# Trailer di Arena Royale (media/arena-royale-trailer.mp4)

Generato dal gioco vero, un frame alla volta, in Chromium headless:

1. `trailer.mjs` (puppeteer): avvia una partita, ferma il ciclo del gioco, usa un orologio virtuale a 24 fps e
   gira 11 scene scriptate (cielo, bus, lancio, città, fattoria, castello, scontro, razzo, costruzione, tempesta, finale).
   `W=1280 H=720 OUT=cartella node trailer.mjs` (anteprima veloce: `W=640 H=360 STEP=6`).
2. `titles.py` (Pillow): titoli (font Luckiest Guy e Bebas Neue da @fontsource), barre cinema, lampi sui tagli, finale.
3. `music.py` (numpy): colonna sonora procedurale sincronizzata ai tagli di scena.
4. ffmpeg: `-framerate 24 -i final/%05d.jpg -i music.wav -c:v libx264 -crf 25 -c:a aac -movflags +faststart`.
