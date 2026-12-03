# SIGILLI DI TEMPESTA · Parte 2B "Insieme"

È il seguito della **scelta B** della parte 1. Leo e Selene disegnano **un solo fulmine in due**. Il colpo è più debole: apre solo una crepa nel Sigillo nero. Poi arriva Dorian, e **in tre** lo spezzano.

Orfeo li iscrive al Torneo del Tratto come squadra. Ma la Regina vuole dividerli e trucca il sorteggio: **primo turno, Leo contro Selene**.

Personaggi, mondo, voci e regole dei colori sono quelli del pilota. Durata circa 1:30. Alla fine c'è una **nuova scelta A/B**.

| File | Contenuto |
|---|---|
| `sigilli-di-tempesta-parte2-B.mp4` | Versione 16:9 in stile anime (1920×1080, 24 fps "on twos"), 1:32 |
| `sigilli-di-tempesta-parte2-B-copertina.png` | Copertina 16:9 |
| `sigilli-di-tempesta-parte2-B-verticale.mp4` | Versione verticale 9:16 in stile "3D morbido" (1080×1920), stesso audio |
| `sigilli-di-tempesta-parte2-B-verticale-copertina.png` | Copertina 9:16 |

**Colori della magia**
- **Giallo:** il fulmine di Selene.
- **Bianco-azzurro:** il tratto di Leo.
- **Acqua chiaro:** il Vento di Dorian.
- **Viola scuro con venature nere:** tutto ciò che viene dalla Regina, compreso il piccolo simbolo nascosto sul tabellone.

## Copione e tempi

| Tempo | Scena | Voce |
|---|---|---|
| 0:00–0:08 | "Parte 2 · scelta B". Leo e Selene tracciano lo stesso Sigillo del Fulmine, le due punte si toccano | LEO: "Avete scelto B. Un solo fulmine… ma disegnato in due." |
| 0:08–0:11 | Selene conta, "1", "2", "3!" a schermo | SELENE: "Al mio tre. Uno, due… tre!" |
| 0:11–0:16 | Da dietro: il fulmine parte e apre una crepa luminosa nel Sigillo nero | — |
| 0:16–0:20 | La crepa si richiude | LEO: "Non basta! Si sta richiudendo!" |
| 0:20–0:23 | Arriva Dorian con un Sigillo del Vento | DORIAN: "Tre tratti sono meglio di due." |
| 0:23–0:28 | Tre Sigilli in un solo colpo, "TRIPLO TRATTO!". Il Sigillo nero va in pezzi e il cielo si apre al tramonto | — |
| 0:28–0:35 | Selene a braccia conserte, Leo ride con Nib | SELENE: "Non pensare che questo ci renda amici." · LEO: "Troppo tardi!" |
| 0:35–0:42 | Orfeo guarda l'anello di tre colori nel cielo | ORFEO: "Un Sigillo disegnato in tre… non lo vedevo da trent'anni. Domani vi iscrivo al Torneo. Come squadra." |
| 0:42–0:50 | La torre della Regina. Lo specchio con Leo e Selene si spacca in due | MALVIA: "Hanno chiuso il mio portale insieme. Bene. Allora li dividerò." |
| 0:50–0:59 | Il giorno dopo, il Torneo del Tratto. Il giudice, poi il tabellone: LEO VS SELENE ARK | GIUDICE: "Primo turno del Torneo del Tratto! Leo… contro Selene Ark!" |
| 0:59–1:05 | Selene nell'arena, il Calamo carico di scintille | SELENE: "Il sorteggio è truccato. Ma se combatti, combatti sul serio." |
| 1:05–1:12 | Dorian si sveglia sulle gradinate. Zoom sull'angolo del tabellone: il simbolo viola | DORIAN: "Il simbolo sul tabellone… è viola. È stata la Regina." |
| 1:12–1:16 | Leo tra il fulmine di Selene e il simbolo della Regina. Compare "COSA FAI, LEO?" | — |
| 1:15,7–1:16,7 | **1 secondo di silenzio** | — |
| 1:16,7–1:32 | **La nuova scelta A / B** | LEO: "A: combatto contro Selene sul serio… ma la Regina ottiene quello che vuole. B: smaschero il sorteggio davanti a tutti… ma senza prove posso essere squalificato. Cosa faccio? Scrivi A o B nei commenti!" |

**La nuova scelta**
- **A · COMBATTO SUL SERIO:** un duello vero con Selene, per rispetto. Ma la Regina ottiene proprio ciò che vuole: dividerli.
- **B · SVELO IL TRUCCO:** Leo indica il simbolo viola davanti a tutti. È la verità, ma senza prove rischia la squalifica.

---

## Pubblicazione
- **Titolo:** Hanno battuto la Regina INSIEME… ora devono combattere uno contro l'altra. A o B? ⚡
- **Testo:** Avete scelto B: in tre hanno spezzato il Sigillo nero. Ma la Regina ha truccato il sorteggio: Leo contro Selene. Combattere sul serio o smascherare il trucco davanti a tutti? Scrivi A o B 👇
- **Commento da fissare:** A = combatte sul serio · B = svela il trucco. Vince la scelta più votata!
- **Hashtag:** #animazione #anime #fantasy #magia #scegli #shorts #reels

---

## File e rendering
- **Codice:**
  - `js/sigilli2b.js`: l'episodio 16:9, con 24 inquadrature tutte nuove.
  - `js/sigilli2b_v.js`: la versione verticale, impaginata da `js/sigv.js`.
  - `js/sig2kit.js`: aiuti in comune con la Parte 2A.
  - `js/thumb_sigilli2b.js` e `js/thumb_sigilli2b_v.js`: le copertine.
- **Audio e voci:**
  - Le voci sono `tools/vo_fx.py sig2b`.
  - La timeline è in `tools/build_p2.py sig2b` e `data/timeline_sig2b.json`.
  - Musica ed effetti sono in `tools/audio_p2.py sig2b`, con il risultato in `audio/sig2b/mix.wav`.
- **Render:**
  - 16:9: `M=sigilli2b FPS=24 node tools/render.mjs video <cartella>`
  - 9:16: `M=sigilli2b_v FPS=24 node tools/render.mjs video <cartella>`
  - Copertine: `M=thumb_sigilli2b` e `M=thumb_sigilli2b_v` con `node tools/render.mjs thumb out.png`.
