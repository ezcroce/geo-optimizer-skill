# SIGILLI DI TEMPESTA · Parte 2A "Il frammento"

È il seguito della **scelta A** della parte 1. Leo usa il Sigillo Vuoto per copiare la magia della Regina e chiude il portale. Il prezzo arriva subito: **un frammento della Regina gli resta dentro**.

Personaggi, mondo, voci e regole dei colori sono quelli del pilota. Durata circa 1:30. Alla fine c'è una **nuova scelta A/B**, così la storia continua a ramificarsi.

| File | Contenuto |
|---|---|
| `sigilli-di-tempesta-parte2-A.mp4` | Versione 16:9 in stile anime (1920×1080, 24 fps "on twos"), 1:32 |
| `sigilli-di-tempesta-parte2-A-copertina.png` | Copertina 16:9 |
| `sigilli-di-tempesta-parte2-A-verticale.mp4` | Versione verticale 9:16 in stile "3D morbido" (1080×1920), stesso audio |
| `sigilli-di-tempesta-parte2-A-verticale-copertina.png` | Copertina 9:16 |

**Colori della magia**
- **Viola con venature nere:** il frammento della Regina. Compare negli occhi di Leo, nelle vene sulle guance e sulla mano, e nel filo che lo tira verso la torre.
- **Bianco con bordo azzurro:** il Sigillo Vuoto.
- **Azzurro:** il Sigillo d'Acqua di Orfeo.

## Copione e tempi

| Tempo | Scena | Voce |
|---|---|---|
| 0:00–0:08 | "Parte 2 · scelta A". Il Sigillo Vuoto si riempie del fulmine viola, poi Leo lo rimanda nel portale | LEO: "Avete scelto A. Ho copiato la magia della Regina… e qualcosa è rimasto dentro di me." |
| 0:08–0:14 | Il Sigillo nero si chiude, la Regina si sfalda, il cielo torna azzurro, la folla esulta | — |
| 0:14–0:22 | Vene nere salgono dal dito di Leo. Primissimo piano: gli occhi diventano viola | — |
| 0:22–0:29 | Arena al tramonto | SELENE: "Leo… i tuoi occhi sono viola." · LEO: "Sto bene! Davvero… credo." |
| 0:29–0:36 | Orfeo esamina il dito con un Sigillo d'Acqua. Dentro il Sigillo Vuoto, una scheggia viola cresce | ORFEO: "Il Sigillo Vuoto ha trattenuto un frammento della Regina. Ogni volta che lo userai, il buio crescerà." |
| 0:36–0:44 | La torre della Regina. Nello specchio viola, Leo con gli occhi viola | MALVIA: "Adesso una parte di me vive in te, ragazzo. Mi basterà chiamarti." |
| 0:44–0:52 | Notte sul tetto della Gilda. Leo non dorme e prova un Sigillo, che esce mezzo viola | LEO: "Posso controllarlo. Devo controllarlo." |
| 0:52–0:58 | Arriva Dorian con un Sigillo del Vento | DORIAN: "Oppure… lo usiamo contro di lei. Se lei può chiamarti, tu puoi trovarla." |
| 0:58–1:05 | Il cielo si fa viola, voci che sussurrano, il volto della Regina tra le nuvole tira Leo con un filo | MALVIA: "Vieni da me… Sigillo Vuoto." |
| 1:05–1:12 | Orfeo traccia un cerchio d'Acqua attorno a Leo | ORFEO: "Leo! Resisti! Posso sigillare il frammento, ma il tuo Sigillo Vuoto si spegnerà!" |
| 1:12–1:16 | Leo tirato da due parti: metà viola, metà azzurra. Compare "QUALE STRADA?" | — |
| 1:15,7–1:16,7 | **1 secondo di silenzio** | — |
| 1:16,7–1:32 | **La nuova scelta A / B** | LEO: "A: seguo la voce fino alla torre della Regina… scopro il suo piano, ma rischio di perdermi. B: lascio che Orfeo sigilli il buio… resto me stesso, ma perdo il Sigillo Vuoto. Cosa faccio? Scrivi A o B nei commenti!" |

**La nuova scelta**
- **A · SEGUO LA VOCE:** Leo segue il filo viola fino alla torre. Scopre il piano della Regina, ma rischia di perdersi nel buio.
- **B · SIGILLO IL BUIO:** Orfeo sigilla il frammento. Leo resta se stesso, ma perde il Sigillo Vuoto.

---

## Pubblicazione
- **Titolo:** Ha copiato la magia della Regina… e ora lei è DENTRO di lui. A o B? 💜
- **Testo:** Avete scelto A: Leo ha chiuso il portale, ma un frammento della Regina gli è rimasto dentro. Seguire la sua voce fino alla torre o farsi sigillare il buio e perdere il Sigillo Vuoto? Scrivi A o B 👇
- **Commento da fissare:** A = segue la voce · B = sigilla il buio. Vince la scelta più votata!
- **Hashtag:** #animazione #anime #fantasy #magia #scegli #shorts #reels

---

## File e rendering
- **Codice:**
  - `js/sigilli2a.js`: l'episodio 16:9, con 22 inquadrature tutte nuove.
  - `js/sigilli2a_v.js`: la versione verticale, impaginata da `js/sigv.js`.
  - `js/sig2kit.js`: aiuti in comune con la Parte 2B (occhi viola, vene, filo, specchio, crepa, tabellone, schermata della scelta A/B).
  - `js/thumb_sigilli2a.js` e `js/thumb_sigilli2a_v.js`: le copertine, costruite con `js/thumb2.js`.
- **Audio e voci:**
  - Le voci sono quelle dei doppiatori del pilota, con gli stessi effetti: `tools/vo_fx.py sig2a`.
  - La timeline è in `tools/build_p2.py sig2a` e `data/timeline_sig2a.json`.
  - Musica ed effetti sono in `tools/audio_p2.py sig2a`, con il risultato in `audio/sig2a/mix.wav`.
- **Render:**
  - 16:9: `M=sigilli2a FPS=24 node tools/render.mjs video <cartella>`
  - 9:16: `M=sigilli2a_v FPS=24 node tools/render.mjs video <cartella>`
  - Copertine: `M=thumb_sigilli2a` e `M=thumb_sigilli2a_v` con `node tools/render.mjs thumb out.png`.
