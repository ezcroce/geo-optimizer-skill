# Sigilli di Tempesta — Ep.1 "Il Tratto Vuoto"

Corto animato 2D **disegnato interamente in codice** (Canvas 2D), stesso metodo di *Cenere e Stelle*.
16:9 · 1080p · 24 fps (on twos) · ~1:08 · colonna sonora e voci sincronizzate al frame.

## Cast (dal design della copertina)
- **Nimbo** — felpona gialla, occhi ambra che si accendono bianco-ciano. Il Tratto Vuoto.
- **Fulvia** — caschetto rosso, impermeabile giallo col fulmine bianco. Sigillo Fulmine.
- **Cirro** — sciarpa grigia, il silenzioso. Sigillo Nebbia.
- **Regina Vortice** — vestito viola a campana, ali di pipistrello, corona scura.
- **Bufera** — bestia di nuvola, occhi rossi, corni, fulmini.
- **Ugo** — gufo famiglio. **Voce** — figura luminosa che canta nella pioggia.

## Pipeline
1. `audio/vo/*.wav` — 10 clip VO (generate via TTS).
2. `tools/build_timeline.py` → `data/timeline.json` (parole + bocca per personaggio) + `audio/vo_full.wav`.
3. `tools/audio.py` → `audio/mix.wav` (musica orchestrale procedurale + effetti + ducking) → `audio/mix_web.mp3`.
4. `tools/render.mjs sheet|thumb|still|video` → frame via Chromium headless (Canvas 2D).
5. encode ffmpeg → `deliverables/sigilli-di-tempesta.mp4` (24 fps, fotogrammi pari duplicati per l'on-twos).

## Disegno
- `js/draw.js` — primitive condivise (tavolozza, contorni spessi, cel-shading due toni).
- `js/kit.js` — volti/arti/particle.
- `js/characters.js` — cast.
- `js/backgrounds.js` — Sette Torri, ponte di nuvola, occhio della tempesta, cerchio di Vortice, cielo finale.
- `js/video.js` — 10 scene, karaoke, cartello titolo.
- `js/sheet.js` / `js/thumb.js` — tavola personaggi e copertina.

## Deploy (Vercel)
1. Creare progetto Vercel `sigilli-di-tempesta-web` (framework `vite`, build `mkdir -p dist && cp index.html dist/`, install `echo skip`, output `dist`).
2. `index.html` carica codice/font/timeline/audio da `https://cdn.jsdelivr.net/gh/ezcroce/geo-optimizer-skill@<tag>/shorts/sigilli-di-tempesta`.
3. Taggitare il commit con `sigilli-ep1` (pinnare il CDN allo SHA per evitare cache jsDelivr).

## Deliverables (`deliverables/`)
`1-tavola.png` · `2-copione.md` · `3-pubblicazione.md` · `4-episodio-2.md` · `5-copertina.png` · `sigilli-di-tempesta.mp4`.
