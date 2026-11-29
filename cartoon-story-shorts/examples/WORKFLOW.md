# WORKFLOW — diario delle iterazioni (v1 → v9)

Lezioni in ordine di apprendimento su "Leo e il blackout". Ogni voce = cosa ha rotto / cosa ha insegnato.

## v1 — cinematica (immagini generate + pan/zoom)
- Immagini AI beautiful ma **non coerenti tra loro** (personaggi diversi di scena in scena).
- **Lezione**: per storie seriali servono personaggi coerenti → passare a 2D disegnato in codice.

## v2 — stickman (RIFIUTATA dall'utente)
- Sfondi rettangoli, personaggi senza espressione, speaker poco chiaro.
- **Lezione**: "casa = una casa". L'utente riconosce subito il minimo sforzo. Sfondi montati, 
  personaggi con personalità, speaker chiarissimo.

## v3 — stickman curato
- Fix: emoji tofu ovunque (non usare emoji in PIL), tag coperti dai sottotitoli, bocca coperta 
  dall'overlay. Introdotti chip del nome parlante nei sottotitoli (risolve "non si capisce chi parla").
- **Lezione**: il chip parlante + scatola sottotitoli = chiarore universale; verificare frame per frame.

## v4 — flat vector stile riferimento (video orche)
- Niente fumetti: solo sottotitoli con chip. Blu profondi, raggi di luce, polvere, figure piatte, 
  caption grigio+bianco in alto. Correzione: finestre abbassate per non toccare le caption.
- **Lezione**: copiare lo stile di un riferimento funziona se portato in OGNI elemento (anche caption).

## v5 — cartoon chunky con contorni spessi (riferimento: screenshot Instagram)
- Corpi solidi colorati, maglia a righe, gilet arancione, outline spesso. Fix: capelli sulla faccia 
  grande, lacrime che partono dagli occhi, tag spostati.
- **Lezione**: quando l'utente manda uno screenshot, replicare palette+outline+proporzioni, 
  e coordinare anche gli sfondi (strisce, legno).

## v6 — fluidità
- Walk-cycle con contro-swing, respiro, blink, ingresso caporeparto con easing, caduta con gravità 
  + camera shake, push-in lenti, dissolvenze.
- **Lezione**: "movimenti realistici" = easing + fisica (gravità) + vita da fermi (blink/respiro).

## v7 — dettaglio del disegno
- Iride/pupilla/riflesso, occhiali caporeparto, colletto/orlo, scarpe con cinturino, pegboard, 
  rivetti, catena, beacon lampeggiante, camera da letto completa, titolo con fascia+fulmine.
- **Lezione**: il "migliora il disegno" si risolve con micro-dettagli mirati, non ridisegnando tutto.

## v8 — regia (62s, 1080x1920@30)
- Gancio pericolo nei primi 2s, tagli ripetizioni, sottotitoli karaoke 76px con keyword colorate, 
  countdown 3-2-1, montacarichi ingrandito (>1/3 frame), musica+SFX sintetizzati con ducking, 
  icone A/B + freccia animata, tono 8+ (mamma rimossa dalla storia), miniatura "A o B?".
- **Lezione**: regia = vincoli misurabili (durata, % frame, dim. font, ordine delle scene). 
  Il gancio-sul-pericolo è la singola modifica di maggiore impatto.

## v9 — animazione + design carino (finale)
- Personaggi cute teste grandi (sheet approvato), lip-sync 3 bocche, vita da fermi, lampada che 
  oscilla, vapore, fusibili lampeggianti, occhi che brillano, slow-mo, countdown vibrante, 
  sguardo A↔B, pulse alternato, zoom d'ingresso.
- **Lezione**: sheet d'approvazione PRIMA del video evita ricostruzioni; con teste grandi 
  ri-verificare posizioni di tag/effetti sul viso (aura spostata sul petto).

## Errori trasversali (ora in SKILL.md)
- ffmpeg -ss parallelo → QA inaffidabile (frame sbagliati) → solo decodifica sequenziale.
- Emoji in PIL → tofu. Splice per marker → verificare duplicati/anchor. Celle sheet nere → canvas dedicati.
