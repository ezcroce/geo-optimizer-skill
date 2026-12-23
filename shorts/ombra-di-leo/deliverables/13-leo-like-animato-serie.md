# LEO – Il ragazzo che diventa più forte con i like · Episodio 1, VERSIONE ANIMATA CON IL DESIGN DELLA SERIE

È la stessa versione animata di `leo-like-animato.mp4`, con la stessa regia, gli stessi tempi, lo stesso doppiaggio e la stessa musica epica. **Personaggi e ambienti hanno però il design originale della serie** (`leo-like.mp4`): il Leo della serie, i giovani maghi con i mantelli, il vecchio mago, la creatura d'ombra, la figura incappucciata e gli sfondi piatti in 2D di Aetheria. Tutto è disegnato col codice, senza immagini. Dura 119,7 s e finisce con lo stesso cliffhanger.

| File | Contenuto |
|---|---|
| `leo-like-animato-serie.mp4` | Video verticale 1080×1920, 24 fps, 119,7 s, doppiaggio italiano, sottotitoli dinamici, musica epica ed effetti sonori |
| `leo-like-animato-serie-copertina.png` | Copertina: Leo scatena il Fulmine Celeste contro la creatura d'ombra, "PIÙ LIKE = PIÙ POTERE!", 500 like, LV 2, LIVELLO NEMICO 999 |

## Personaggi (design della serie)
- **Leo** (`drawLeo` di `js/characters.js`): **lo stesso Leo della serie**, con felpa gialla, jeans blu, capelli neri a punte e occhi grandi. Sbatte le palpebre e **muove la bocca sul doppiaggio**. Cambia espressione (triste, spaventato con la goccia di sudore, determinato, sollevato), muove le braccia per toccare il cristallo, lanciare la palla di fuoco e chiamare il fulmine, e compare anche di spalle.
- **I giovani maghi** Ryo, Elara, Brann e Nyx: gli stessi della serie, con i mantelli colorati. Ridono e indicano Leo.
- **Il vecchio mago** con barba, cappello e bastone.
- **La creatura d'ombra** e le **tre bestie** con gli occhi rossi: occhi luminosi, fauci che si aprono, artigli. Si dissolvono quando vengono colpite.
- **La figura incappucciata** gigante con gli occhi viola.

## Scene (stessi tempi del doppiaggio)
| Tempo | Cosa si vede |
|---|---|
| 0–4,4 s | Titolo su Aetheria: isole volanti, castelli e il drago che sfreccia davanti alla camera |
| 4,4–9,6 s | Cerimonia nella sala del cristallo: Ryo fa esplodere il cristallo di fuoco. Leo lo tocca ("Ti prego… brilla…"), ma il cristallo resta spento e si crepa |
| 9,6–14,6 s | Il vecchio mago: "Impossibile…". I maghi ridono e Leo abbassa la testa |
| 14,6–25,2 s | Leo da solo nella foresta notturna. Occhi rossi nel buio, poi "Chi c'è?!". La creatura d'ombra ruggisce e attacca, poi il tempo si ferma |
| 25,2–36 s | Pannelli del SISTEMA e STATO DI LEO. "Che cosa significa?" |
| 36–49,2 s | MISSIONE SPECIALE, Leo in pericolo, contatore dei like da 0 a 100 |
| 49,2–54,5 s | NUOVA ABILITÀ: Leo lancia la PALLA DI FUOCO e la creatura esplode (BOOM!) |
| 54,5–64,2 s | Sollievo, poi arrivano tre bestie. NUOVA MISSIONE: 500 LIKE |
| 64,2–79,7 s | Like, commenti e follower volano verso Leo: LIVELLO 2. "Fulmine… CELESTE!" e i fulmini colpiscono le bestie (KRAAK!) |
| 79,7–98,6 s | Il cielo di Aetheria diventa nero. ATTENZIONE, presenza rilevata: la figura incappucciata sopra il castello, LIVELLO DEL NEMICO 999. "Finalmente… ti ho trovato…" |
| 98,6–116 s | MISSIONE IMPOSSIBILE (1.000 like, 100 commenti, 50 follower). Leo di spalle davanti al gigante, con i pulsanti LIKE, COMMENTA e SEGUI. Poi: "Non ho paura di te." |
| 116–119,7 s | "CONTINUA NEL PROSSIMO EPISODIO..." |

## File e rendering
- `js/likec.js`: inquadrature, camera, effetti, interfaccia RPG e contatore. Usa `characters.js`, `backgrounds.js` e `like_bg.js` (gli stessi moduli di `leo-like.mp4`) e lo stesso audio della versione anime (`audio/likea/mix.wav`, `data/timeline_likea.json`).
- `js/thumb_likec.js`: copertina.
- Anteprima: `stage.html?m=likec&play=1`. Render: `M=likec FPS=24 node tools/render.mjs video <cartella>`, poi la codifica con `audio/likea/mix.wav`.
