# L'Ombra di Leo — Ep.1 (video 2D verticale, 90 s)

Storia originale per bambini e famiglie: gancio, countdown 21:00 → 23:59 e finale con scelta **A (la luce) / B (un nome)**.
Tutto è disegnato via codice (Canvas 2D), frame per frame, con rendering deterministico.

## Consegne (`deliverables/`)
| File | Contenuto |
|---|---|
| `ombra-di-leo.mp4` | Video finale 1080×1920, 24 fps, 90 s, H.264 + AAC |
| `1-tavola-personaggi.png` | Leo, l'Ombra (sorride / triste), Nonna Ada con lanterna, Briciola (normale, soffia, corre), espressioni di Leo |
| `2-copione.md` | Copione con i tempi reali, etichette, orologio, inquadrature, audio |
| `3-pubblicazione.md` | Titolo, descrizione, commento fissato, hashtag |
| `4-episodio-2.md` | Ep.2 se vince A / se vince B, varianti di potere |
| `5-thumbnail.png` | Copertina 1080×1920 |

## Struttura
- `stage.html` — pagina di rendering (`?m=video`, `?m=sheet`, `?m=thumb`, `&play=1` per l'anteprima live).
- `js/draw.js` — primitive (forme a due toni, contorni morbidi, easing); `js/kit.js` — volto, gambe e braccia condivisi.
- `js/characters.js` — Leo, Ombra (silhouette di Leo con occhi bianchi, sorriso, tristezza, ritardo), Nonna Ada, lanterna, Briciola.
- `js/backgrounds.js` — cameretta, strada al mattino, cucina, tavolo dall'alto, corridoio, giardino di notte.
- `js/props.js` — penna, cartellino del nome, tazza fumante, filo di luce, i due disegni della scena 5.
- `js/video.js` — inquadrature, transizioni, etichetta in alto, orologio, titolo, sottotitoli parola per parola.
- `audio/vo/*.wav` — voci (Narratore, Leo, Ombra, Nonna).
- `tools/asr_words.json` — tempi parola per parola delle voci (trascrizione con timestamp).
- `tools/build_timeline.py` — posiziona le voci, corregge il testo, crea `data/timeline.json` (parole, colori, pop, bocche a 24 fps) e `audio/vo_full.wav`.
- `tools/audio.py` — musica procedurale (pizzicato + synth), effetti, ducking, loudness → `audio/mix.wav`.
- `tools/render.mjs` — rendering con Chromium headless.

## Ricostruire il video
```bash
cd shorts/ombra-di-leo/tools
npm i puppeteer-core @sparticuz/chromium        # una volta (oppure node_modules già presente)
python build_timeline.py && python audio.py      # richiede numpy + scipy
node render.mjs sheet ../deliverables/1-tavola-personaggi.png
node render.mjs thumb ../deliverables/5-thumbnail.png
node render.mjs still /tmp/prova.jpg 12.5 40 85   # singoli frame di prova
FPS=24 node render.mjs video /tmp/frames          # 2160 frame JPEG
ffmpeg -framerate 24 -i /tmp/frames/f%05d.jpg -i ../audio/mix.wav \
  -vf scale=in_range=pc:out_range=tv,format=yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -preset slow -crf 21 -c:a aac -b:a 192k -shortest -movflags +faststart ../deliverables/ombra-di-leo.mp4
```

## Note
- Nessuna scritta con il profilo, come concordato. Per aggiungerla, disegna un testo in basso a sinistra alla fine di `draw()` in `js/video.js`.
- Le battute sono quelle del prompt. La scena 0 dura 8,7 s invece di 5 per far stare tutta la frase di Leo; le altre scene sono spostate di conseguenza e il totale resta 90 s.
