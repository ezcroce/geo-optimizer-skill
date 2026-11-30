# LEO – Il ragazzo che diventa più forte con i like · Episodio 1, VERSIONE ANIME ANIMATA

Questa versione è **tutta animata e disegnata col codice, senza immagini**. I personaggi sono in stile anime: proporzioni da ragazzo, occhi grandi con i riflessi, capelli a punte e ombre nette. **Si muovono davvero**: camminano, corrono, sbattono le palpebre, cambiano espressione, **muovono la bocca sul doppiaggio**, lanciano la palla di fuoco e chiamano il fulmine. Doppiaggio e musica epica sono quelli della versione anime. Dura 119,7 s e finisce con lo stesso cliffhanger.

| File | Contenuto |
|---|---|
| `leo-like-animato.mp4` | Video verticale 1080×1920, 24 fps, 119,7 s, doppiaggio italiano, sottotitoli dinamici, musica epica ed effetti sonori |
| `leo-like-animato-copertina.png` | Copertina disegnata: Leo lancia la palla di fuoco davanti al mostro d'ombra, "DIVENTO PIÙ FORTE CON I TUOI LIKE!", 1.000?, LIVELLO NEMICO 999 |

## Personaggi animati
- **Leo** (`js/anime_rig.js`) ha **gli stessi colori della serie**: felpa gialla con cappuccio e cordini, jeans blu, scarpe bianche, capelli neri con le tre punte grandi in cima e occhi castani.
  - Ha uno scheletro con anche, ginocchia, spalle, gomiti e testa. Le pose sono: in piedi, spaventato, in guardia, pugni stretti, mano verso la camera (palla di fuoco), braccio al cielo (fulmine), che tocca il cristallo, abbattuto e "power-up".
  - Passa da una posa all'altra in modo fluido e ha un ciclo di corsa.
  - Espressioni: triste, supplicante, spaventato con le pupille piccole e la goccia di sudore, arrabbiato che urla, determinato, confuso, sollevato. La bocca segue la voce.
  - C'è anche una vista di spalle e un primo piano mezzo busto.
- **Compagni di classe** che ridono e indicano Leo: stesso scheletro, ma colori e capelli diversi.
- **Il vecchio mago** (`js/anime_world.js`) ha barba bianca, cappello a punta e un bastone con cristallo luminoso. Trema, sgrana gli occhi, indica Leo e parla.
- **Il mostro d'ombra**: lupo gigante con pelo a punte, bordo di luce viola, occhi luminosi, fauci che si aprono, artiglio che si alza e fumo scuro. Le **tre varianti** hanno occhi rossi e corna.
- **La figura incappucciata gigante** ha un cappuccio vuoto con due occhi viola che pulsano quando parla, un mantello strappato che ondeggia e fumo viola.

## Scene (stessi tempi del doppiaggio)
| Tempo | Cosa si vede |
|---|---|
| 0–4,4 s | Aetheria all'alba: isole volanti con cascate, le 7 torri degli ordini con i raggi colorati, il castello reale. Il drago sfreccia davanti alla camera. |
| 4,4–6,6 s | Cerimonia nella sala del cristallo (vetrata colorata, colonne con gli stendardi, folla): un ragazzo fa esplodere di fuoco il cristallo. |
| 6,6–9,6 s | Leo allunga la mano e tocca il cristallo ("Ti prego… brilla…"). Una piccola luce di speranza si spegne subito e il cristallo si crepa. |
| 9,6–14,6 s | Il mago sconvolto indica Leo ("Impossibile!"). I compagni ridono, Leo abbassa la testa e piange. |
| 14,6–25,2 s | Leo corre da solo nella foresta notturna (luna, nebbia, alberi in parallasse). Occhi rossi nel buio, poi Leo terrorizzato si guarda intorno ("Chi c'è?!"). Il mostro ruggisce e si avventa con l'artiglio, poi **il tempo si ferma**. |
| 25,2–36 s | Pannelli del SISTEMA sulla scena congelata. Leo confuso ("Cosa? Che cosa significa?"). |
| 36–49,2 s | MISSIONE SPECIALE, il mostro pronto ad attaccare, Leo spaventato. Pulsante mi piace e contatore da 0 a 100. |
| 49,2–54,5 s | Aura di fuoco e NUOVA ABILITÀ. Leo tende la mano verso la camera e la palla di fuoco cresce nel palmo ("Palla… di… FUOCO!"), poi colpisce il mostro, che si dissolve nel fumo (BOOM!). |
| 54,5–64,2 s | Leo riprende fiato e sorride. Escono **tre mostri** dalla foresta. NUOVA MISSIONE 500 LIKE. |
| 64,2–79,7 s | Like, commenti e follower volano verso Leo, poi una colonna di luce dorata: LIVELLO 2. Leo alza il braccio al cielo ("Fulmine… CELESTE!") e tre fulmini colpiscono i mostri, che fuggono. |
| 79,7–98,6 s | Il cielo di Aetheria diventa nero. La figura incappucciata si alza dietro il castello; LIVELLO DEL NEMICO 999. Leo terrorizzato ("Livello… 999?!"), poi il primo piano del cappuccio con gli occhi viola ("Finalmente… ti ho trovato…"). |
| 98,6–116 s | Leo determinato con la MISSIONE IMPOSSIBILE. Leo di spalle sulla roccia davanti al gigante, con una luce viola nella mano e i pulsanti LIKE, COMMENTA e SEGUI. Primo piano finale: "Non ho paura di te." |
| 116–119,7 s | "CONTINUA NEL PROSSIMO EPISODIO..." |

## File e rendering
- `js/anime_rig.js`: personaggi anime con scheletro, pose, corsa, espressioni, labiale e posizione della mano (`handPos`) per le magie.
- `js/anime_world.js`: regno, sala, cristallo, mago, foresta, mostri, figura incappucciata, roccia finale.
- `js/likeb.js`: inquadrature, camera, effetti, interfaccia RPG e contatore. Usa lo stesso audio della versione anime (`audio/likea/mix.wav`, `data/timeline_likea.json`).
- `js/thumb_likeb.js`: copertina.
- Anteprima: `stage.html?m=likeb&play=1`. Render: `M=likeb FPS=24 node tools/render.mjs video <cartella>`, poi la codifica con `audio/likea/mix.wav`.
