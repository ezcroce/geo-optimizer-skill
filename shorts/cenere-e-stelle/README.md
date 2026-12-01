# Cenere e Stelle — Ep.1 "La Scintilla Grigia" (video 2D 16:9, 180 s)

Anime shonen action-fantasy originale: linee nette e spesse, cel-shading a due toni, sfondi dipinti
(ad acquerello via codice), speed lines, flash sugli impatti, animazione "on twos" (pose a 12 fps).
Tutto è disegnato via codice (Canvas 2D), frame per frame, con rendering deterministico.

**Consegne (`deliverables/`)**
| File | Contenuto |
|---|---|
| `cenere-e-stelle.mp4` | Video finale 1920×1080, 24 fps, 180 s, H.264 + AAC |
| `1-tavola-personaggi.png` | Ren, Kaira, Brokk, Vexar, Isolde, Pip (2 pose), Divoratore d'Ombra, le 6 Scintille |
| `2-copione.md` | Copione con i tempi reali del montaggio, inquadrature, voci e audio |
| `3-pubblicazione.md` | Titolo, descrizione, commento fissato, hashtag |
| `4-episodio-2.md` | Ep.2 "Il Test della Cometa": scala dei tempi e i nuovi personaggi |
| `5-copertina.png` | Copertina 1920×1080 |

## Struttura
- `stage.html` — pagina di rendering (`?m=video`, `?m=sheet`, `?m=thumb`, `&play=1` per l'anteprima live).
- `js/draw.js` — primitive (cel-shading a due toni, acquerello, speed lines, glow, easing).
- `js/kit.js` — volto anime condiviso (occhi grandi, ciglia spesse), braccia IK, gambe.
- `js/characters.js` — Ren, Kaira, Brokk, Vexar, Isolde, Pip, Divoratore d'Ombra, la figura del ricordo.
- `js/backgrounds.js` — piazza del villaggio (alba/notte/crepuscolo), scogliera sul mare di nuvole,
  void del ricordo (seppia), nave volante, torre di Ordane, cielo finale con costellazioni.
- `js/props.js` — la Scintilla (fiammella a due toni), anelli d'urto, dissoluzioni in cenere.
- `js/sheet.js`, `js/thumb.js` — tavola personaggi e copertina.
- `js/video.js` — inquadrature (una nuova ogni 2–7 s), transizioni, HUD di scena, sottotitoli
  parola per parola, sequenza del titolo, composizione finale.
- `audio/vo/*.wav` — le voci (Narratore, Ren, Kaira, Brokk, Vexar, giovani del villaggio, bambino).
- `tools/build_timeline.py` — posiziona le voci, ricava i tempi parola per parola dalle pause del
  parlato, crea `data/timeline.json` (parole, colori, pop, bocche a 24 fps) e `audio/vo_full.wav`.
- `tools/audio.py` — colonna sonora procedurale (pizzicato d'archi, pad, coro, celesta, taiko,
  carillon) + effetti (ruggito, stomp, whoosh, chime) + ducking e loudness → `audio/mix.wav`.
- `tools/render.mjs` — rendering deterministico con Chromium headless (puppeteer-core).

## Ricostruire il video
```bash
cd shorts/cenere-e-stelle/tools
npm i puppeteer-core @sparticuz/chromium            # una volta (node_modules già presente)
python3 build_timeline.py && python3 audio.py       # richiede numpy + scipy
node render.mjs sheet ../deliverables/1-tavola-personaggi.png
node render.mjs thumb ../deliverables/5-copertina.png
FPS=24 node render.mjs video /tmp/frames            # 4320 frame JPEG (≈40–70 min)
ffmpeg -framerate 24 -i /tmp/frames/f%05d.jpg -i ../audio/mix.wav \
  -vf scale=in_range=pc:out_range=tv,format=yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -preset slow -crf 21 -c:a aac -b:a 192k -shortest -movflags +faststart ../deliverables/cenere-e-stelle.mp4
```
Render parallelo (3 atti da 60 s):
```bash
FPS=24 FROM=0 TO=60 node render.mjs video /tmp/frames_a &
FPS=24 FROM=60 TO=120 node render.mjs video /tmp/frames_b &
FPS=24 FROM=120 TO=180 node render.mjs video /tmp/frames_c &
```
Anteprima live nel browser: `python3 -m http.server` nella cartella `cenere-e-stelle/`, poi
apri `index.html` (player) o `stage.html?play=1` (solo animazione).
Episodio pubblicato su Vercel: https://cenere-e-stelle-five.vercel.app — il deploy usa una pagina
statica (`tools/deploy-index.html`) che carica codice/font/timeline/audio dal CDN jsDelivr pinnato
al tag git `cenere-ep1`; per aggiornare il sito: commit → `git push` → sposta il tag `cenere-ep1`
(`git tag -f cenere-ep1 && git push -f origin cenere-ep1`) → ri-deploya `tools/deploy-index.html`
via connettore Vercel (progetto `cenere-e-stelle-web`).

## Note
- Il ritmo reale delle scene è nel copione (`deliverables/2-copione.md`): la Cerimonia dura 19 s
  (servono al narratore), l'esplosione della Cenere entra a 72,25 s dopo **~0,8 s di silenzio
  totale**, il titolo slamma a 168,5 s.
- Le voci sono generate con un modello TTS italiano espressivo (8 voci registrate); i sottotitoli
  karaoke e il lip-sync derivano dall'inviluppo audio reale (`tools/vo_analyze.py`).
- Le pose usano animazione "on twos" (12 fps) via `q2()`; camera e particelle scorrono a 24 fps.
