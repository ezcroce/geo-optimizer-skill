# Pacchetti .md di «IL PLAYER SBAGLIATO»: copione con tempi esatti (da data/timeline_psN.json), musica ed effetti (da data/cues_psN.json)
# uso: PYTHONPATH=. python ps_md.py   -> deliverables/59..62-*.md
import json, os
from ps_script import EPS
ROOT = os.path.join(os.path.dirname(__file__), '..')
WHO = dict(nico='Nico', pixel='Pixel', brutus='Brutus', luna='Luna', boss='Boss', voce='Voce del sistema', gioc='Giocatore', twin='La figura (voce di Nico)')
FX = dict(urlo='urlato', boss='voce di mostro, con eco', bossw='il mostro sussurra', sys='voce del sistema, profonda e distorta', whisper='sussurro nel buio', twin='voce identica a quella di Nico, eco freddo')
MUS = dict(chip='musica elettronica allegra: arpeggio 8 bit e cassa in quattro', fun='tema comico elettronico, saltellante', boss='musica epica da boss: tamburi di guerra, arpeggio veloce, ottoni',
           wonder='meraviglia: campanelli e pad luminosi', adventure='avventura: ritmo in levare e synth brillanti', triumph='fanfara di vittoria', tension='tensione: pulsazione synth e archi bassi',
           tension_soft='tensione leggera: drone e note sparse', epic_dark='epico oscuro: taiko, ottoni gravi, coro', hope='speranza: piano e pad', tag='stacco finale (cartello)',
           silence='**silenzio improvviso** (prima della rivelazione)', hack='glitch elettronico a 140 bpm', finale='finale trionfale', chaos='caos: arpeggi a velocità doppia, sirene digitali')
FN = {0: '59-il-player-sbagliato-guida.md', 1: '60-il-player-sbagliato-ep1.md', 2: '61-il-player-sbagliato-ep2.md', 3: '62-il-player-sbagliato-ep3.md'}
def ts(s): m = int(s // 60); return f"{m}:{s - 60 * m:04.1f}"

INFO = {
 1: dict(syn=[
   "Gancio (0-2 s): un drago sorvola la città, tutti scappano urlando; Nico, tranquillo, mangia una mela. Il drago non lo «vede»: ERRORE: IMPOSSIBILE RILEVARE IL GIOCATORE.",
   "Schede statistiche: guerriero, maga, arciere… poi Nico: livello 1, forza 0, «bug non identificato». Pixel: potenziale inferiore a una patata.",
   "Brutus entra nel server nella luce: NUOVA MISSIONE. Luna invita Nico. Ultima missione di Nico: due mele e un pesce.",
   "Un passo e Nico vola via di 20 metri («Ho sbloccato il volo!» — «Hai perso il controllo del personaggio.»). -1 DIGNITÀ.",
   "Teletrasporto al Campo delle Creature Oscure: il boss viola si ferma davanti a Nico: «Aspetta… tu?».",
   "L'interfaccia si blocca, ERRORE 404, il cielo diventa nero, il boss trema e sparisce. VITTORIA? +0 XP.",
   "Interfaccia nera: PLAYER NON REGISTRATO / FINALMENTE TI ABBIAMO TROVATO. Un occhio digitale si apre. «È normale?» «No.»"],
   end="MA CHI È NICO DAVVERO?", next='EPISODIO 2 →',
   shots=["0-2 s — il drago sopra la città, giocatori in fuga, Nico con la mela in primo piano", "il drago passa oltre: errore di rilevamento", "schede statistiche dei giocatori e di Nico",
          "Pixel e la patata", "Brutus in armatura d'oro entra nella luce, Luna", "inventario: 3 mele → due mele e un pesce", "il «volo»: Nico sbalzato di 20 metri",
          "teletrasporto al campo", "il boss viola faccia a faccia con Nico", "ERRORE 404, cielo nero, il boss sparisce", "interfaccia nera e occhio digitale", "Nico e Pixel soli", "cartello finale"],
   pub=("Il giocatore più SCARSO di PLAYWORLD ha spaventato il boss finale 😳 Ep.1", "Nico è livello 1, sbaglia tutto… ma il boss finale ha paura di lui. Chi è davvero? #gaming #animazione #serie #ep1 #playworld")),
 2: dict(syn=[
   "Gancio: nella foresta Nico chiede a un drago dove sia il supermercato; il drago scappa urlando.",
   "NUOVA MISSIONE: catturare il boss leggendario. RUOLO ASSEGNATO: ESCA.",
   "In piazza Brutus non vuole Nico; Luna: il boss è livello 999, abilità sconosciute. Sopravvivenza 3%; il restante 97%: «Nico fa qualcosa di stupido».",
   "Arena con fumo e luci rosse: il boss vede Nico… e scappa. LV 999 IN FUGA DA LV 1, REPUTAZIONE +1.",
   "Nella foresta Nico rimbalza su un albero e gli finisce in groppa («Ma sei tu che mi stai trasportando!»).",
   "Il boss si ferma: «Ti avevano cancellato.» Si dissolve. Nell'elenco dei giocatori Nico non c'è: DATI DI NICO: 0 RISULTATI.",
   "Il viso del boss diventa pixel neri: ACCESSO NEGATO / MEMORIA NON DISPONIBILE / IDENTITÀ SCONOSCIUTA. Un sussurro: «Torna al livello zero.»"],
   end="IL PROSSIMO LIVELLO NON DOVREBBE ESISTERE.", next='EPISODIO 3 →',
   shots=["0-2 s — Nico e il drago nella foresta, il drago fugge", "NUOVA MISSIONE e ruolo ESCA", "piazza: Brutus arrogante, Luna analizza il boss", "percentuali giganti: 3% / 97%",
          "arena: fumo, luci rosse, il boss si gira e fugge", "LV 999 IN FUGA DA LV 1, Brutus a bocca aperta", "inseguimento nella foresta, Nico in groppa al boss",
          "STOP: «Ti avevano cancellato»", "elenco giocatori: 0 risultati", "volto del boss in pixel neri, errori a cascata", "nero: «Torna al livello zero.»", "cartello finale"],
   pub=("Il boss LEGGENDARIO scappa da un livello 1 😱 Ep.2", "Perché il boss ha paura di Nico? E perché il suo profilo non esiste? #gaming #animazione #serie #ep2 #playworld")),
 3: dict(syn=[
   "Gancio: Nico precipita in un vuoto nero tra frammenti di mappa. Ha premuto il pulsante con scritto NON PREMERE («Era una sfida!»).",
   "Attraversa una porta gigante e atterra su un pavimento luminoso: LIVELLO SCONOSCIUTO.",
   "Città sotterranea abbandonata, edifici sospesi, statue di vecchi personaggi. «Oppure siamo morti.» Luna arriva da un portale.",
   "Un muro enorme di nomi cancellati. Tra migliaia: NICO – PLAYER ORIGINALE. STATO: ELIMINATO. DATA: NON DISPONIBILE.",
   "Pixel: «Sei un problema informatico.» In fondo alla sala si accende una luce.",
   "Porta di metallo: ACCESSO CONSENTITO SOLO AL PLAYER ORIGINALE. Mostro? Tesoro? Pizza? Nico appoggia la mano: i simboli si accendono, la porta si apre.",
   "Stanza bianca: una figura seduta davanti a un monitor parla con la voce di Nico: «Finalmente sei arrivato.» Si gira… nero prima del volto.",
   "DUE SESSIONI ATTIVE. PLAYER 1: NICO. PLAYER 2: NICO. «Abbiamo un problema.» «Solo uno?»"],
   end="CHI STA GIOCANDO AL POSTO TUO?", next='EPISODIO 4 →',
   shots=["0-2 s — Nico in caduta libera nel vuoto, frammenti di mappa", "flashback lampo: il pulsante NON PREMERE", "Pixel in caduta accanto a lui, «Era una sfida!»", "la porta gigante, atterraggio con squash e polvere luminosa",
          "LIVELLO SCONOSCIUTO; mappa: ZONA NON TROVATA", "panoramica della città sotterranea, schermi rotti", "portale viola: LUNA SI È UNITA", "il muro dei nomi cancellati, zoom sul nome di Nico in rosso",
          "primi piani: Nico, Pixel, Luna", "la luce si accende in fondo alla sala", "la porta coi simboli, botta e risposta mostro/tesoro/pizza", "mano sulla porta: simboli, terremoto, apertura",
          "stanza bianca, figura di spalle davanti al monitor", "la figura inizia a girarsi → nero", "DUE SESSIONI ATTIVE", "cartello finale"],
   pub=("Ho trovato il livello che NON ESISTE… e qualcuno gioca al posto mio 😨 Ep.3", "Un muro di giocatori cancellati, una porta solo per il player originale e una stanza bianca. Chi è il player 2? #gaming #animazione #serie #ep3 #playworld")),
}

def ep_md(n):
    E = EPS[n]; I = INFO[n]
    tl = json.load(open(f'{ROOT}/data/timeline_ps{n}.json')); cu = json.load(open(f'{ROOT}/data/cues_ps{n}.json'))
    L = [f"# IL PLAYER SBAGLIATO — Episodio {n}/3: «{E['title']}»", "",
         f"Guida della serie: `{FN[0]}`" + (f" · Episodio precedente: `{FN[n - 1]}`" if n > 1 else " · Primo episodio."), "",
         "| File | Contenuto |", "|---|---|",
         f"| `il-player-sbagliato-ep{n}.mp4` | Video verticale 9:16, 1080×1920, **30 fps**, ~90 s, tutto in italiano, sottotitoli grandi sincronizzati, encode reel-safe |",
         f"| `il-player-sbagliato-ep{n}-copertina.png` | Copertina 1080×1920 |", "",
         "Animazione 3D fatta interamente con codice (three.js) dentro il mondo di gioco PLAYWORLD: personaggi a blocchi con volti molto espressivi, luci dinamiche, interfaccia di gioco sempre visibile (barra vita, livello, inventario, obiettivo, notifiche, errori). Ogni personaggio ha la sua voce.", "",
         "## Sinossi"] + [f"- {s}" for s in I['syn']] + ["", f"**Domanda finale:** «{I['end']}» · poi **{I['next']}**", "",
         "## 1. Copione (battute con tempi esatti)", "", "| Tempo | Chi | Battuta |", "|---|---|---|"]
    for l in tl['lines']:
        fx = FX.get(l.get('fx', ''), ''); L.append(f"| {ts(l['t0'])}–{ts(l['t1'])} | {WHO.get(l['who'], l['who'])} | \"{l['text']}\"" + (f" *({fx})*" if fx else '') + " |")
    L += ["", "## 2. Découpage (inquadrature in ordine; un cambio ogni 2-4 s, zoom improvvisi sulle espressioni)", ""] + [f"- {i} — {s}" for i, s in enumerate(I['shots'])]
    L += ["", "## 3. Musica e suoni", "", "Musica (stati, in ordine; sempre sotto la voce, con ducking automatico):"]
    for m in cu['mus']: L.append(f"- **{ts(m['t'])}** — {MUS.get(m['m'], m['m'])}")
    sf = sorted({c['s'] for c in cu['cues']})
    L += ["", f"Effetti sonori di gioco sintetizzati ({len(cu['cues'])} eventi): " + ", ".join(f"`{s}`" for s in sf) + ".", "",
          "## 4. Pubblicazione", "", f"- **Titolo:** {I['pub'][0]}", f"- **Descrizione:** {I['pub'][1]}",
          f"- **Copertina:** `il-player-sbagliato-ep{n}-copertina.png` (titolo della serie, messaggio di sistema, gancio in basso).", ""]
    return "\n".join(L)

GUIDA = """# IL PLAYER SBAGLIATO — guida della serie (3 episodi, 9:16, ~90 s)

Serie animata 3D ambientata interamente dentro **PLAYWORLD**, un enorme gioco online multiplayer. Commedia assurda con mistero che cresce: Nico è il giocatore più scarso del server… ma i boss hanno paura di lui, il suo profilo non esiste e in un livello segreto c'è qualcuno che gioca con il suo nome.

| Ep. | Titolo | File | Domanda finale |
|---|---|---|---|
| 1 | IL GIOCATORE SBAGLIATO | `60-il-player-sbagliato-ep1.md` · `il-player-sbagliato-ep1.mp4` | MA CHI È NICO DAVVERO? |
| 2 | IL BOSS CHE AVEVA PAURA | `61-il-player-sbagliato-ep2.md` · `il-player-sbagliato-ep2.mp4` | IL PROSSIMO LIVELLO NON DOVREBBE ESISTERE. |
| 3 | IL LIVELLO CHE NON ESISTE | `62-il-player-sbagliato-ep3.md` · `il-player-sbagliato-ep3.mp4` | CHI STA GIOCANDO AL POSTO TUO? |

## Personaggi (identici in tutti gli episodi)
- **NICO** — avatar umano giovane: felpa arancione con la N, capelli castani spettinati, pantaloni scuri, sneakers. Simpatico, un po' goffo, faccia espressivissima. Voce giovane, naturale, sarcastica.
- **PIXEL** — piccolo robot volante bianco e azzurro con occhi digitali luminosi (cambiano forma: neutri, felici, allarme, scansione). Voce robotica, piatta, sarcastica.
- **BRUTUS** — guerriero enorme in armatura dorata, spalle larghe, espressione arrogante. Voce profonda e teatrale.
- **LUNA** — giovane maga con capelli viola, cappello da strega viola e abiti magici viola. Intelligente e ironica.
- **Voce del sistema / del mistero** — profonda, inquietante, leggermente distorta.

## Regole della serie
- Qualcosa di assurdo nei primi 2 secondi, niente intro lente né loghi.
- Una nuova informazione, gag o cambio visivo ogni 5-8 secondi; interfaccia di gioco sempre riconoscibile.
- Silenzio improvviso prima delle rivelazioni, piccola pausa prima di ogni battuta finale.
- Nico non diventa mai improvvisamente fortissimo; la sua condizione non viene risolta. Non si spiega chi controlla il sistema né l'origine del gioco. Il volto della figura dell'ep. 3 non si vede mai.
- Ogni episodio finisce con una domanda aperta e lascia spazio a un episodio 4.

## Ricostruzione
```
python ps_vo.py                                   # voci e timeline (data/timeline_psN.json)
M=psN node render.mjs meta ../data/cues_psN.json  # suoni e musica decisi dalla regia
python ps_audio.py N                              # mix (audio/ps/mix_N.wav)
.arena/rnd.sh psN /tmp/fr/psN 2                    # 2700 fotogrammi a 30 fps, poi ffmpeg con mix_N.wav
M=thumb_psN node render.mjs thumb out.png          # copertina
python ps_md.py                                   # questi pacchetti .md
```
"""

if __name__ == '__main__':
    open(f'{ROOT}/deliverables/{FN[0]}', 'w').write(GUIDA)
    for n in (1, 2, 3): open(f'{ROOT}/deliverables/{FN[n]}', 'w').write(ep_md(n)); print('ok', FN[n])
