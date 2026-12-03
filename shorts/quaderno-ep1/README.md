# IL QUADERNO CHE SCRIVE IL DOMANI — Episodio 1 (video verticale 2D)

Cartone 2D procedurale: ogni frame è disegnato in Canvas 2D a partire dal tempo `t`, quindi è deterministico e rifacibile.

| File | Contenuto |
|---|---|
| `deliverables/quaderno-ep1.mp4` | **video finale**: 1080×1920, 30 fps, 59 s, H.264 + AAC |
| `deliverables/1-tavola-personaggi.png` | tavola personaggi e ambientazioni (approvata) |
| `deliverables/2-copione.md` | copione definitivo con i tempi scena per scena |
| `deliverables/4-titolo-descrizione-hashtag.md` | titolo, descrizione, hashtag, testo thumbnail |
| `deliverables/5-thumbnail.png` | thumbnail 1080×1920 |
| `deliverables/6-idea-parte-2.md` | idea della Parte 2 ("XX% HA SCELTO…") |
| `js/` | disegno: `characters.js` (Zoe, Tommaso, Briciola), `backgrounds.js`, `props.js` (quaderno, penna, sveglia), `video.js` (inquadrature, camera, transizioni, sottotitoli, countdown) |
| `audio/vo/*.wav` | le 9 battute della voce narrante |
| `tools/` | pipeline di rendering e audio |

## Rifare il video
```bash
cd shorts/quaderno-ep1/tools
ln -sfn /percorso/a/node_modules node_modules       # serve puppeteer-core + @sparticuz/chromium
python build_timeline.py                            # voce completa + tempi parola per parola + bocca
python audio.py                                     # musica + effetti + voce → audio/mix.wav
node render.mjs video /tmp/q/frames                 # 1770 frame JPEG
ffmpeg -framerate 30 -i /tmp/q/frames/f%05d.jpg -i ../audio/mix.wav \
  -vf "scale=in_range=pc:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf 20 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -c:a aac -b:a 192k -movflags +faststart -shortest ../deliverables/quaderno-ep1.mp4
```
Anteprime: `node render.mjs still out.jpg 12.5 30 45` · `node render.mjs sheet tavola.png` · `node render.mjs thumb thumb.png`.
Anteprima live nel browser: servire la cartella e aprire `stage.html?play=1`.
