# SIGILLI DI TEMPESTA · verticale 9:16 in stile "3D morbido"

La versione 1:30 con la scelta A/B (vedi `16-sigilli-di-tempesta-scelta.md`) rifatta **in verticale** per Reels, TikTok e Shorts, nello **stile dell'immagine di riferimento**: un look da film d'animazione 3D, con volumi morbidi, luce calda dell'ora dorata e riflessi lucidi.

È **tutto disegnato in codice**, come prima. Personaggi, labiale e movimenti sono gli stessi, e anche voci, musica e sottotitoli. Il look è vicino allo stile 3D ma non è un vero render 3D: è una resa 2D sfumata.

| File | Contenuto |
|---|---|
| `sigilli-di-tempesta-verticale.mp4` | Video 1080×1920, 24 fps, 1:30, voci italiane, sottotitoli, stesso audio della versione 16:9 |
| `sigilli-di-tempesta-verticale-copertina.png` | Copertina 9:16 con il badge "A O B?" |

**Cosa cambia rispetto alla versione 16:9**

- **Stile "3D morbido"** (modalità `soft` di `js/draw.js`, valida per tutti i personaggi e gli scenari):
  - Ogni forma a due toni diventa un **volume sfumato**: l'ombra scivola in un gradiente sul lato lontano dalla luce, e una **luce di bordo calda** compare sul lato illuminato.
  - Anche le forme piatte "solide" (teste, vestiti, oggetti) prendono volume, con un'ombra calcolata dal loro colore.
  - **Contorni sottili e semitrasparenti** al posto delle linee spesse da anime.
  - **Grading da ora dorata:** luce arancio dall'alto a destra, ombre leggermente viola, **bloom** (alone luminoso morbido) e vignettatura dolce.
- **Formato verticale:**
  - Ogni inquadratura è **reinquadrata a mano**, con un centro e uno zoom per inquadratura e qualche panoramica morbida. Il reinquadro cambia sempre sul taglio di montaggio.
  - Sopra e sotto il quadro c'è lo stesso fotogramma **molto sfocato**, come fondo.
  - In alto c'è il titolo "SIGILLI DI TEMPESTA · scegli tu come finisce". I **sottotitoli** sono più grandi e su una riga, nella fascia in basso.
- **Scelta A/B impilata:**
  - **A sopra** (viola) e **B sotto** (giallo), separati da una linea frastagliata.
  - Leo parla in camera dal medaglione sulla linea.
  - I titoli delle due scelte sono impaginati per il verticale, e "SCRIVI A O B NEI COMMENTI!" compare al centro del pannello B.

**Il problema e la scelta** non cambiano:
- **A · COPIO LA REGINA:** Leo usa il Sigillo Vuoto per chiudere il portale, ma il buio della Regina può restargli dentro.
- **B · INSIEME A SELENE:** un fulmine disegnato in due, più debole, ma Leo non è solo.

---

## Copione e tempi

| Tempo | Scena | Voce |
|---|---|---|
| 0:00–0:07 | Vortea, l'arena, Leo con Nib | NARRATORE: "A Vortea, la magia non si pronuncia. Si disegna." · LEO: "Oggi entro nella Gilda del Gufo. Fidati." |
| 0:07–0:15 | Il test: il tratto trema, esplosione bianca (impact frame), i cappelli volano | GIUDICE: "Questo non è un Sigillo. È un pasticcio!" |
| 0:15–0:24 | Selene e Leo, scintille negli occhi, Dorian dorme | SELENE: "Io vincerò il Torneo. Tu non arriverai nemmeno al primo turno." · LEO: "Scommettiamo?" · DORIAN: "Che rumorosi…" |
| 0:24–0:36 | Il cielo diventa viola, il Sigillo nero, le creature d'inchiostro, la Regina | MALVIA: "Vortea ha dimenticato cosa significa disegnare davvero." · ORFEO: "Tutti dietro di me! È la Regina Noctis!" |
| 0:36–0:48 | Selene combatte, l'inchiostro finisce, cade; Leo si lancia | SELENE: "Non… riesco più a muovermi…" · LEO: "Non permetterò che ti facciano del male!" |
| 0:48–1:01 | Occhi bianchi, il Sigillo Vuoto copia il fulmine viola, la scarica gialla colpisce la Regina (impact frame) | LEO: "Questo è il mio Sigillo… Vuoto!" |
| 1:01–1:08 | La Regina si dissolve in inchiostro e si ricompone | MALVIA: "Interessante. Un ragazzo che copia la mia magia… Ti troverò di nuovo." |
| 1:08–1:16 | **Il problema:** il Sigillo nero resta aperto e risucchia l'arena; l'inchiostro di Leo lampeggia | ORFEO: "Il Sigillo nero sta inghiottendo l'arena! Leo, ti resta inchiostro per un solo tratto!" |
| 1:15,7–1:16,7 | **1 secondo di silenzio** | — |
| 1:16,7–1:30 | **La scelta A / B** | LEO: "A: copio la magia della Regina… ma il suo buio può restarmi dentro. B: un fulmine insieme a Selene… più debole, ma non sono solo. Cosa faccio? Scrivi A o B nei commenti!" |

---

## Pubblicazione (Reels / TikTok / Shorts)
- **Titolo:** Gli resta UN SOLO tratto di magia… A o B? ⚡
- **Testo:** A Vortea la magia si disegna. Il Sigillo nero della Regina sta inghiottendo l'arena e Leo ha inchiostro per un solo tratto. Copia la magia della Regina o disegna un fulmine insieme a Selene? Scrivi A o B 👇
- **Commento da fissare:** A = copia la Regina · B = fulmine con Selene. Vince la scelta più votata!
- **Hashtag:** #animazione #anime #fantasy #magia #scegli #shorts #reels

---

## File e rendering
- **Codice:**
  - `js/sigillib_v.js`: il modulo verticale. Contiene la modalità morbida, i keyframe di reinquadratura (`KF`, agganciati ai tagli), le fasce sfocate, il grading, i pannelli A/B impilati e i sottotitoli 9:16.
  - `js/thumb_sigillib_v.js`: la copertina.
  - In `js/draw.js`, `setSoft(true)` attiva lo stile morbido per `tone`, `toneU` e `flat`. Senza, tutto resta com'era.
  - In `js/wide.js`, `E.base` è la trasformazione con cui il 16:9 viene disegnato direttamente nel canvas 9:16, senza buffer intermedio (molto più veloce). `subY` e `subSize` sono configurabili.
- **Audio:** lo stesso della versione 16:9, cioè `audio/sigillib/mix.wav` e `data/timeline_sigillib.json`.
- **Anteprima:** `stage.html?m=sigillib_v&play=1`.
- **Render:** `M=sigillib_v FPS=24 node tools/render.mjs video <cartella>` (circa 0,5 s per fotogramma). Copertina: `M=thumb_sigillib_v node tools/render.mjs thumb out.png`.

**Correzione sulle versioni 16:9:** nelle versioni orizzontali consegnate prima (`sigilli-di-tempesta.mp4` e `sigilli-di-tempesta-scelta.mp4`) i sottotitoli comparivano solo sull'ultima frase, per un errore nel calcolo dei tempi in `js/wide.js`. L'errore è corretto e i due video sono stati rigenerati con i sottotitoli completi. Immagini e audio non cambiano.
