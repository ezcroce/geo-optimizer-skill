# SIGILLI DI TEMPESTA · versione 1:30 con scelta A/B

Versione corta del pilota (vedi `15-sigilli-di-tempesta.md`): **1:30 invece di 3:00**, sempre orizzontale 16:9. Alla fine c'è **un problema da risolvere**, e il pubblico sceglie A o B nei commenti.

| File | Contenuto |
|---|---|
| `sigilli-di-tempesta-scelta.mp4` | Video 1920×1080, 24 fps (personaggi "a due"), 1:30, voci italiane, sottotitoli, orchestra ed effetti, 1 secondo di silenzio prima della scelta |
| `sigilli-di-tempesta-scelta-copertina.png` | Copertina 16:9 con il badge "A O B?" |

**Il problema:** la Regina se ne va, ma il suo **Sigillo nero resta aperto** e sta inghiottendo l'arena. A Leo resta Inchiostro d'Anima per **un solo tratto**.

- **A · COPIO LA REGINA** (viola, a sinistra): Leo usa il Sigillo Vuoto per copiare la magia viola e chiudere il portale. È la mossa più forte, ma il buio della Regina potrebbe restargli dentro (occhi e venature viola).
- **B · INSIEME A SELENE** (giallo, a destra): Leo e Selene tracciano insieme un solo Sigillo del Fulmine. È più debole, ma Leo non è solo, come dice la Gilda del Gufo.

Nessuna delle due è sbagliata: ognuna ha un prezzo.

**Come è stata accorciata:**
- **0:00–1:08:** è un montaggio dell'episodio lungo. Ho tenuto 21 pezzi delle stesse inquadrature, con tagli più rapidi da anime d'azione. L'audio delle voci è tagliato negli stessi punti, quindi labiale e sottotitoli restano perfettamente in sincrono.
- **Battute tolte:**
  - "Ma… la luce era bellissima, no?";
  - "Scappa prima di farti male.";
  - "Il Sigillo proibito… esiste ancora!";
  - tutta la scena del tramonto (Orfeo e Selene);
  - la torre della Regina;
  - il titolo finale.
- **1:08–1:30 è nuovo:**
  - il Sigillo nero che risucchia i detriti;
  - Orfeo che dà l'allarme;
  - l'indicatore dell'inchiostro di Leo, rosso e lampeggiante, con la scritta "1 SOLO TRATTO";
  - **1 secondo di silenzio vero**, sul primissimo piano di Leo in bianco e nero;
  - la scelta: schermo diviso da un fulmine, Leo che parla in camera nel medaglione al centro, e il banner "SCRIVI A O B NEI COMMENTI!".
- **Due battute nuove**, con le stesse voci dell'episodio:
  - ORFEO: "Il Sigillo nero sta inghiottendo l'arena! Leo, ti resta inchiostro per un solo tratto!"
  - LEO: "A: copio la magia della Regina… ma il suo buio può restarmi dentro. B: un fulmine insieme a Selene… più debole, ma non sono solo. Cosa faccio? Scrivi A o B nei commenti!"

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

## Pubblicazione
- **Titolo:** Gli resta UN SOLO tratto di magia… cosa deve fare Leo? ⚡ A o B?
- **Descrizione:** A Vortea la magia si disegna. Leo scopre il Sigillo Vuoto, quello proibito, che copia qualsiasi magia… ma il Sigillo nero della Regina sta inghiottendo l'arena e gli resta inchiostro per un solo tratto. Copia la magia della Regina o disegna un fulmine insieme a Selene? Decidi tu 👇
- **Commento da fissare:** A = Leo copia la magia della Regina · B = Leo disegna il fulmine insieme a Selene. Vince la scelta con più voti!
- **Hashtag:** #anime #animazione #2d #fantasy #shonen #magia #scegli

---

## File e rendering
- **Codice:**
  - `js/sigillib.js`: la lista dei pezzi rimontati (`REMAP`) e le inquadrature nuove (il problema, il silenzio, la scelta A/B).
  - `js/thumb_sigillib.js`: la copertina.
  - Usa `js/sigilli.js`, `js/sigilli_bg.js` e `js/wide.js` dell'episodio lungo.
- **Voci:** le battute riprese hanno `base='sigilli'` in `tools/build_p2.py` e usano gli stessi tagli dell'episodio lungo. Le battute nuove sono in `audio/sigillib/raw/` → `tools/vo_fx.py sigillib` → `tools/asr_p2.py sigillib` → `tools/build_p2.py sigillib`.
- **Audio:** `tools/audio_p2.py sigillib`. Gli effetti dell'episodio lungo vengono spostati sul nuovo montaggio con la stessa lista di pezzi; poi musica nuova, ticchettio, silenzio e scelta.
- **Anteprima:** `stage.html?m=sigillib&play=1`.
- **Render:** `M=sigillib FPS=24 node tools/render.mjs video <cartella>`.
