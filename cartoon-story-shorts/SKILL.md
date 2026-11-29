---
name: cartoon-story-shorts
description: Create and refine interactive vertical cartoon videos (9:16, 1080x1920@30, 60-75s) for YouTube Shorts / Reels / TikTok with A/B choice endings. Use when asked to make an animated story video, an interactive A/B episode, or to improve pacing, character design, animation fluidity, karaoke subtitles, countdowns, sound design or thumbnails of a vertical short. Encodes the full workflow learned while producing the "Leo e il blackout" episode (v1->v9 iterations).
---

# Cartoon Story Shorts

> Pipeline completa per episodi cartoon verticali interattivi (scelta A/B nei commenti), 
> distillata da 9 versioni successive di un episodio reale (v1 cinematografica -> v9 animazione 
> approvata). Contiene librerie di disegno verificate, tool QA, regole di regia e i bug da non 
> ripetere. Non è una libreria generica: è il metodo che ha superato il controllo frame-per-frame.

## Quando usare questa skill

- "Crea un video cartoon 9:16 con scelta A/B" (episodio da zero)
- "Il video è lento/laggy/meno fluido", "migliora l'animazione", "personaggi più carini"
- "Non si capisce chi parla", "riduci a 60-75s", "sottotitoli più grandi"
- "Fai il montatore/regista": tagli, countdown, slow-mo, musica che sale, SFX
- Miniatura con volto + "A o B?"

## Pipeline in 6 passi (seguire in ordine, mai saltare il QA)

```
1. STORIA     -> 2. VOCI      -> 3. DESIGN      -> 4. BUILD     -> 5. QA       -> 6. CONSEGNA
   (regia)        (add_voice      (character        (template      (griglia       (mp4 + titolo
   60-75s         generate_       sheet DA          episode.py     qa_frames,     + descrizione
   gancio         speech)         APPROVARE)        blocchi        OGNI cella)    + miniatura)
   pericolo                                         [EDIT])
```

### 1. Storia e regia (le regole che non si negoziano)

- **Durata 60-75s** (target interno: auto-pad a ~62s). Nessuna inquadratura statica >3-4s.
- **Gancio nei primi 2 secondi = il pericolo** (scintille, blackout, montacarichi che cade),
  MAI la presentazione del personaggio.
- Ogni frase del narratore **una sola volta**. Un'idea per inquadratura, un'azione per scena.
- Il momento più teso va **alla schermata di scelta**: silenzio 1s + riser prima delle opzioni,
  poi "Vota A o B nei commenti" con freccia animata. Mai mostrare l'esito.
- Tono per **8+ anni**: niente morte/malattia grave; la posta in gioco è "il segreto scoperto".

### 2. Voci

- `add_voice` per il/i parlante/i (es. narratore, caporeparto), poi `generate_speech` per le clip.
- Script caldo: pause ("...") prima dei momenti chiave; una battuta per segmento.
- Misurare le durate con `lib.audio.get_duration()` e costruire la timeline (GAP 0.5s).
- NON cambiare i testi dei sottotitoli rispetto alla voce: i sottotitoli devono combaciare
  parola per parola (i tempi del karaoke sono proporzionali ai caratteri).

### 3. Design (character sheet OBBLIGATORIO)

```bash
python3 <skill>/scripts/character_sheet.py --out character_sheet.jpg   # -> mostrare e far approvare
```

- Stile approvato: cartoon pulito, **teste grandi**, occhi con iride+pupilla+**riflesso**,
  **guance rosate**, 2 toni per superficie, **massimo 6 colori per personaggio**.
- Lo stesso identico design in ogni scena (coerenza assoluta): usa SOLO `lib/characters.py`.
- 3+ forme bocca per il lip-sync: `talk` (parla), `o` (sorpresa), `grit` (determinato), `frown`.

### 4. Build

```bash
python3 <skill>/scripts/scaffold_episode.py ep2-nome --out .   # crea build.py + checklist + audio/
# genera le voci in ep2-nome/audio/ e compila i blocchi [EDIT-1..5] di build.py
python3 ep2-nome/build.py    # -> "FINALE 1080x1920@30"
```

Il template produce da solo: karaoke sottotitoli, countdown 3-2-1 vibrante, overlay A/B con icone,
freccia ai commenti, zoom d'ingresso, dissolvenze, musica+SFX sintetizzati con ducking.

### 5. QA — la lezione più importante

**BUG REALE INCONTRATO**: estrarre frame con `ffmpeg -ss T -i v.mp4` in chiamate separate ha
restituito frame di tempi sbagliati -> ho "corretto" difetti inesistenti e perso un ciclo completo.

```bash
python3 <skill>/scripts/qa_frames.py finale.mp4 --every 6 --out qa.jpg
# oppure momenti chiave: --times 1,4.5,13 --labels hook,caduta,capo
```

- Decodifica **sequenziale** (frame-by-frame, imageio) e prelievo per **numero di frame**:
  è l'unico metodo affidabile. Non usare `-ss` parallelo multipli.
- Ispezionare **OGNI cella** della griglia: tofu □, sovrapposizioni (sottotitoli vs personaggi/
  tag), testo tagliato ai bordi, look incoerente, elementi coperti.
- Fix -> rebuild -> re-QA. Ciclare finché la griglia è pulita. Mai dichiarare finito prima.

### 6. Consegna

- MP4 H.264 1080x1920 30fps `+faststart` (il template lo fa).
- Titolo accattivante, descrizione con 3 hashtag, miniatura 1080x1920
  (volto grande + countdown/montacarichi + badge "A o B?"; esempio in `assets/thumbnail_example.jpg`).
- Su GitHub: push sul branch di lavoro e dare il **link raw** scaricabile dal telefono.

## Librerie (`lib/`) — cosa c'è e quando usarlo

| Modulo | Contenuto | Note |
|--------|-----------|------|
| `style.py` | OUT_C/CHOUT (contorni), palette, dimensioni | OUT_C per props, CHOUT per personaggi |
| `atmosphere.py` | `grad_bg`, `add_rays`, `speckles`, `electric_arc`, `sparks`, `grain`, `contact_shadow`, `capsule`, easing (`smooth/ease_in/ease_out`), `cam` (zoom/pan/shake) | il look "documentale" (riferimento: video orche flat-vector) |
| `props.py` | muri a strisce, finestra+luna, scaffale, banco, **lampada con sway**, generatore, **fusibili con blink**, oil, pegboard | t=0 fermo; t>0 animati |
| `characters.py` | `toon_leo/marco/foreman/mamma/hand`, `eye9`, `mouth9`, blink/respiro/walk-cycle/glow_eyes | design v9 approvato; non riscrivere a mano |
| `subtitles.py` | `build_chunks` (2-4 parole, <=2 righe), `draw_sub_karaoke` (76px=6% altezza, bianco+contorno, corrente gialla, keyword colorate) | zona ALTA del frame (fuori da UI bassa/destra) |
| `overlay.py` | `draw_title` (fascia+fulmine), `draw_countdown` (vibra), `draw_ab_overlay` (icone, pulse alternato, freccia che rimbalza) | testi parametrici |
| `audio.py` | `mix_timeline`: voci + drone musicale a intensità per scena + ducking + SFX (crackle/beep/thump/sweep/heartbeat/riser/ding/rumble) | zero asset esterni |

## Regole di animazione (già nel template, verificarle al QA)

- 30fps con easing ovunque (niente movimenti lineari); zoom d'ingresso 0.27s su ogni scena.
- I personaggi vivono da fermi: respiro, dondolio, ciuffi che ondeggiano, blink ogni 2-4s,
  braccia con micro-swing; **bocca sincronizzata** quando il narratore descrive chi parla.
- Caduta del montacarichi: **gravità (ease_in) + slow-mo sull'hold + rumble + heartbeat**;
  Marco trema con intensità crescente; camera shake crescente.
- Aura di Leo: anelli pulsanti **sul petto** (mai sul viso: con teste grandi y=700 copre gli occhi),
  occhi che brillano (`glow_eyes=True`), archi elettrici frame-per-frame dalle mani.
- Scelta: occhi che passano da A a B, bottoni che pulsano a turno, freccia che rimbalza.

## Bug e trappole (già pagati — non ripetere)

1. **Emoji in PIL = tofu □** su DejaVuSans. Consentiti solo: ASCII, `àèéìòù — ' ★`.
   Per simboli (fulmine, occhio, alert) disegnare forme.
2. **ffmpeg `-ss` parallelo** -> frame fuori tempo -> QA inaffidabile. Solo decodifica sequenziale.
3. **rounded_rectangle/ellipse con x0>x1** -> `ValueError`. Sempre `sorted()` sugli estremi
   quando si disegna con `side=-1` (mane, palme, pollici).
4. **ellissi/arc con y invertiti** (`ValueError: y1 >= y0`) nel disegno di pance/corpi: ordinare.
5. **Titolo/sub/tag sovrapposti ai personaggi**: verificare in QA a griglia; le teste grandi
   hanno spostato occhi-sfera e tag LEO in v9.
6. **Sottotitoli non combacianti con la voce** -> rigenerare i testi identici alla voce.
7. **Splice di script per marker testuali**: usare ancore ESATTE e verificare assenze di
   duplicati (`collections.Counter` sui def) e chiamate senza definizione (AST check).
8. **Celle nere nel character sheet**: crop fuori dal canvas -> ogni personaggio sul suo
   canvas dedicato con coordinate comode.
9. **Spazio telefono**: compilare sempre `-movflags +faststart` e link raw GitHub.
10. **Audio concat**: sempre `-map "[a]"` + gap con durata esplicita; il mix finale è
    mono 44.1k WAV -> aac.

## Struttura della skill

```
cartoon-story-shorts/
├── SKILL.md                  <- questo file (il metodo)
├── lib/                      <- librerie verificate (importa, non riscrivere)
│   ├── style.py  atmosphere.py  props.py  characters.py
│   ├── subtitles.py  overlay.py  audio.py
├── scripts/
│   ├── qa_frames.py          <- QA griglia (metodo sequenziale, ANTI-BUG #2)
│   ├── character_sheet.py    <- sheet da approvare
│   └── scaffold_episode.py   <- nuovo episodio da template + checklist
├── templates/episode_build.py<- episodio completo con blocchi [EDIT-1..5]
├── assets/                   <- sheet approvato + esempio miniatura
└── examples/WORKFLOW.md      <- diario v1->v9 con le lezioni per versione
```

## Esempio di riferimento (episodio completo)

`video_scintille/` nel repo: `Scintille_nel_Buio_Ep1_v9.mp4` (finale), `build_v9.py`
(il template è estratto da qui), `character_sheet_v9.jpg`, `thumbnail_AoB.jpg`, `audio/n*.mp3`.
Usarlo come "golden path": stesso flusso, stessi strumenti, stesso QA.
