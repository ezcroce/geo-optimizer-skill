# Pacchetti .md di «L'ANOMALIA»: copione con tempi esatti (da data/timeline_anoN.json), musica ed effetti (da data/cues_anoN.json)
# uso: PYTHONPATH=. python ano_md.py   -> deliverables/63..66-*.md
import json, os
from ano_script import EPS
ROOT = os.path.join(os.path.dirname(__file__), '..')
WHO = dict(narr='Narratore', leo='Leo', aria='Aria', kael='Voce nell\u2019oscurità (Kael)', sys='Il Sistema', admin='L\u2019amministratore', mostro='La creatura', guer='Giovane guerriero')
FX = dict(urlo='urlato', fiato='sotto sforzo, ansimando', sys='voce del Sistema, fredda e digitale', syserr='il Sistema si guasta: voce spezzata, glitch',
          admin='profonda e distorta', mostro='la creatura sussurra', kael='dall\u2019oscurità, eco del tempio', narr='narratore epico, riverbero ampio')
MUS = dict(boss='battaglia: tamburi di guerra, ottoni gravi, coro scuro, ostinato d\u2019archi', tension='tensione: ostinato grave in Re minore, tremolo e riser',
           tension_soft='tensione leggera: drone e note sparse', wonder='meraviglia: pad e campanelle che salgono', hope='speranza: archi caldi e campanelle',
           tag='stinger finale (domanda sospesa)', silence='**silenzio improvviso** (prima della rivelazione)')
FN = {0: '63-l-anomalia-guida.md', 1: '64-l-anomalia-ep1.md', 2: '65-l-anomalia-ep2.md', 3: '66-l-anomalia-ep3.md'}
def ts(s): m = int(s // 60); return f"{m}:{s - 60 * m:04.1f}"

INFO = {
 1: dict(syn=[
   "Gancio: un mostro gigantesco assalta una città fantasy di notte; i giocatori lo affrontano con spade, frecce e incantesimi.",
   "Il narratore: «In questo mondo, ogni persona nasce con un livello, una classe e un destino già scritto dal Sistema.»",
   "Cerimonia delle classi nella piazza: il Sistema assegna guerriero, maga, assassino, arciere.",
   "Tocca a Leo: il Sistema si blocca. NOME: LEO / LIVELLO: 1 / CLASSE: ERRORE / ABILITÀ: NESSUNA. La folla ride.",
   "Un giovane guerriero: «Senza una classe non sopravviverai nemmeno al primo mostro.» Leo lo fissa in silenzio.",
   "Un mostro sfonda una casa ed entra in piazza; tutti fuggono, Leo resta intrappolato. Schiva, raccoglie una spada abbandonata, colpisce il cristallo sul petto e vince.",
   "ABILITÀ SPECIALE SBLOCCATA: ASSIMILAZIONE — consente di acquisire frammenti delle abilità delle creature sconfitte. Luce blu sulle mani, occhi blu: «Che cosa... sono diventato?»",
   "Stacco in una sala oscura: un amministratore davanti a uno schermo gigante. «L\u2019anomalia è riapparsa.»"],
   end="CHI HA GIÀ VISTO QUESTO POTERE PRIMA DI OGGI?", next='EPISODIO 2 →',
   shots=["0-3 s — campo lunghissimo: il mostro tra le case in fiamme, giocatori all\u2019attacco", "incantesimi e frecce contro il mostro, luci volumetriche", "titolo", "panoramica della piazza e del cerchio rituale",
          "primi piani dei candidati e delle classi che compaiono", "Leo nel cerchio: interfaccia bloccata, CLASSE: ERRORE in rosso", "la folla che ride; controcampo sul giovane guerriero", "primo piano di Leo, silenzio",
          "la casa che crolla, il mostro entra in piazza, fuga", "schivata, spada abbandonata, cristallo sul petto: colpo finale", "notifica ASSIMILAZIONE; mani che si illuminano di blu", "Leo in primo piano, occhi blu", "carrellata indietro: sala oscura, amministratore e schermo", "cartello finale"],
   pub=("Il Sistema gli ha dato CLASSE: ERRORE… ma ora assorbe i poteri dei mostri ⚔️ Ep.1", "In un mondo dove il Sistema decide il destino di tutti, Leo nasce senza classe. Poi sconfigge il suo primo mostro… #anime #fantasy #animazione3d #mmorpg #serie #ep1")),
 2: dict(syn=[
   "Foresta Nera, notte: Leo corre inseguito da tre lupi d\u2019ombra. Usa VELOCITÀ AUMENTATA (frammento assimilato) e li abbatte uno dopo l\u2019altro: LIVELLO AUMENTATO: 3.",
   "Ogni creatura sconfitta lascia un frammento di potere che entra nella sua mano.",
   "Arriva Aria, guerriera di alto livello dai capelli d\u2019argento, che lo tratta da principiante: «Non hai idea di cosa stai facendo. Il tuo potere è pericoloso.» — «Allora insegnami a controllarlo.»",
   "Prova in una zona infestata: Leo viene circondato dalle ombre e dalla Madre delle ombre; Aria cerca di raggiungerlo. Leo viene colpito (HP 28%).",
   "Unisce velocità e artiglio d\u2019ombra in una lama di energia blu: NUOVA TECNICA CREATA: TAGLIO DELL\u2019ANOMALIA · LIVELLO 5.",
   "Dal corpo della creatura emerge un simbolo rosso: «Tu sei uno dei cancellati...»",
   "Aria: «Leo, dobbiamo scoprire chi sei davvero.» Un\u2019ombra incappucciata dagli occhi d\u2019oro li osserva da lontano."],
   end="CHI SONO I CANCELLATI?", next='EPISODIO 3 →',
   shots=["0-2 s — corsa notturna nella foresta, i lupi d\u2019ombra dietro", "VELOCITÀ AUMENTATA: scie di luce, colpi in sequenza", "LIVELLO 3; frammenti che entrano nella mano", "Aria entra in scena; botta e risposta in campo/controcampo",
          "zona infestata: colonne, miasma, ombre che circondano Leo", "Aria bloccata, Leo colpito", "fusione delle abilità: lama blu", "TAGLIO DELL\u2019ANOMALIA, LIVELLO 5", "simbolo rosso e sussurro della creatura", "Aria e Leo", "l\u2019ombra sul cornicione, occhi d\u2019oro", "cartello finale"],
   pub=("Ha unito due poteri rubati in una lama PROIBITA 🔵 Ep.2", "Leo impara a combinare i frammenti dei mostri. Ma la creatura sconfitta lo riconosce: «Tu sei uno dei cancellati...» #anime #fantasy #animazione3d #mmorpg #serie #ep2")),
 3: dict(syn=[
   "Ingresso di un dungeon sconosciuto: ZONA NON REGISTRATA / ACCESSO RISERVATO. «Nessuna mappa segna questo posto.» Leo tocca la parete: le rune si accendono e si apre una porta segreta.",
   "Tempio sotterraneo con statue, colonne e iscrizioni luminose.",
   "Un muro con i nomi dei giocatori scomparsi. Tra centinaia di nomi: LEO — STATO: CANCELLATO. «Come è possibile?» — «Non lo so. Ma qualcuno ha cercato di nascondere la mia esistenza.»",
   "INTRUSIONE RILEVATA: il Guardiano del Tempio (LV 25) emerge dal pavimento. Aria lo attacca e viene scaraventata via (HP 19%).",
   "Leo unisce velocità, artiglio d\u2019ombra e la pietra del guardiano: TAGLIO DELL\u2019ANOMALIA dorato. Il guardiano crolla.",
   "LIVELLO 10 RAGGIUNTO / NUOVA FUNZIONE SBLOCCATA: ANALISI DELLE ABILITÀ. «Posso vedere dentro i frammenti... e cambiarli.» Un frammento resta BLOCCATO.",
   "Una porta gigante con il simbolo dell\u2019Assimilazione si apre lentamente. Una voce nel buio: «Leo... finalmente.» — «Chi sei?» — «Questa volta non permetteremo al Sistema di cancellarti.»",
   "Schermo nero: NUOVA MISSIONE DISPONIBILE / OBIETTIVO: RICORDARE CHI SEI / FINE EPISODIO."],
   end="OBIETTIVO: RICORDARE CHI SEI", next="L\u2019ANOMALIA CONTINUA...",
   shots=["0-4 s — facciata del dungeon al tramonto, finestra rossa del Sistema", "primi piani di Aria e Leo", "la mano sulla parete, rune che si accendono, apertura", "ingresso nel tempio, panoramica di statue e colonne",
          "il muro dei nomi; zoom sul nome di Leo che diventa rosso (CANCELLATO)", "primi piani: Aria, Leo", "terremoto, il guardiano emerge", "dal basso sul guardiano, etichetta LV 25", "il pugno: Aria scaraventata via",
          "schivata di Leo, frammenti che si raccolgono", "lama dorata, salto e taglio", "il guardiano crolla; LIVELLO 10", "ANALISI DELLE ABILITÀ: tabella dei frammenti", "la porta gigante con il simbolo che si apre",
          "la figura incappucciata nel buio, occhi d\u2019oro", "schermo nero: nuova missione"],
   pub=("Il suo nome era sul muro dei CANCELLATI 😨 Ep.3", "Un dungeon che non esiste su nessuna mappa, un guardiano di pietra e una voce che conosce Leo. Chi ha cercato di cancellarlo? #anime #fantasy #animazione3d #mmorpg #serie #ep3")),
}

def ep_md(n):
    E = EPS[n]; I = INFO[n]
    tl = json.load(open(f'{ROOT}/data/timeline_ano{n}.json')); cu = json.load(open(f'{ROOT}/data/cues_ano{n}.json'))
    L = [f"# L\u2019ANOMALIA — Episodio {n}/3: «{E['title']}»", "",
         f"Guida della serie: `{FN[0]}`" + (f" · Episodio precedente: `{FN[n - 1]}`" if n > 1 else " · Primo episodio."), "",
         "| File | Contenuto |", "|---|---|",
         f"| `l-anomalia-ep{n}.mp4` | Video verticale 9:16, 1080×1920, **30 fps**, ~{cu.get('DUR', 90)} s, dialoghi in italiano, sottotitoli sincronizzati, encode reel-safe |",
         f"| `l-anomalia-ep{n}-copertina.png` | Copertina 1080×1920 |", "",
         "Anime fantasy in 3D fatto interamente con codice (three.js): personaggi con contorno anime, luci volumetriche, effetti magici a particelle, interfaccia del Sistema in stile MMORPG (finestre, notifiche, barra HP/MP, livello). Ogni personaggio ha la sua voce.", "",
         "## Sinossi"] + [f"- {s}" for s in I['syn']] + ["", f"**Domanda finale:** «{I['end']}» · poi **{I['next']}**", "",
         "## 1. Copione (battute con tempi esatti)", "", "| Tempo | Chi | Battuta |", "|---|---|---|"]
    for l in tl['lines']:
        fx = FX.get(l.get('fx', ''), ''); L.append(f"| {ts(l['t0'])}–{ts(l['t1'])} | {WHO.get(l['who'], l['who'])} | \"{l['text']}\"" + (f" *({fx})*" if fx else '') + " |")
    L += ["", "## 2. Découpage (inquadrature in ordine)", ""] + [f"- {i} — {s}" for i, s in enumerate(I['shots'])]
    L += ["", "## 3. Musica e suoni", "", "Musica (stati, in ordine; sempre sotto la voce, con ducking automatico):"]
    for m in cu['mus']: L.append(f"- **{ts(m['t'])}** — {MUS.get(m['m'], m['m'])}")
    sf = sorted({c['s'] for c in cu['cues']})
    L += ["", f"Effetti sonori sintetizzati ({len(cu['cues'])} eventi): " + ", ".join(f"`{s}`" for s in sf) + ".", "",
          "## 4. Pubblicazione", "", f"- **Titolo:** {I['pub'][0]}", f"- **Descrizione:** {I['pub'][1]}",
          f"- **Copertina:** `l-anomalia-ep{n}-copertina.png` (titolo della serie, messaggio del Sistema, gancio in basso).", ""]
    return "\n".join(L)

GUIDA = """# L\u2019ANOMALIA — guida della serie (anime fantasy 3D, 3 episodi, 9:16, 60-90 s)

Serie animata originale in stile anime fantasy cinematografico, in un universo che funziona come un MMORPG: ogni persona nasce con un livello, una classe e un destino scritto dal **Sistema**. Leo riceve CLASSE: ERRORE… e scopre l\u2019**Assimilazione**, un potere che il Sistema sembra voler cancellare. Tono serio, epico e misterioso; combattimenti spettacolari, progressione rapida, colpi di scena continui.

| Ep. | Titolo | File | Nuovo potere / rivelazione | Domanda finale |
|---|---|---|---|---|
| 1 | LA CLASSE CHE NON ESISTE | `64-l-anomalia-ep1.md` · `l-anomalia-ep1.mp4` | ASSIMILAZIONE | CHI HA GIÀ VISTO QUESTO POTERE PRIMA DI OGGI? |
| 2 | IL POTERE PROIBITO | `65-l-anomalia-ep2.md` · `l-anomalia-ep2.mp4` | TAGLIO DELL\u2019ANOMALIA · «uno dei cancellati» | CHI SONO I CANCELLATI? |
| 3 | IL LIVELLO NASCOSTO | `66-l-anomalia-ep3.md` · `l-anomalia-ep3.mp4` | LIVELLO 10 · ANALISI DELLE ABILITÀ · LEO: CANCELLATO | OBIETTIVO: RICORDARE CHI SEI |

## Personaggi (identici in tutti gli episodi: stesso modello 3D, stessi colori)
- **LEO** — capelli neri spettinati, occhi scuri che diventano blu luminosi quando il potere si attiva, abiti da avventuriero neri e grigi, fisico atletico ma non muscoloso.
- **ARIA** — capelli argentati, occhi blu, armatura elegante, spada lunga, movimenti rapidi. Ha un ruolo attivo nei combattimenti (e ne paga le conseguenze).
- **KAEL** — cappuccio scuro, occhi dorati, abiti da mago; il volto resta sempre in parte nascosto. Nell\u2019ep. 2 è l\u2019ombra che osserva, nell\u2019ep. 3 la voce oltre la porta.
- **Il Sistema** — voce fredda e digitale, finestre blu (rosse quando è ostile).

## Regole della serie
- Progressione veloce e visibile: ogni episodio porta un\u2019abilità nuova, una rivelazione o un cambiamento importante.
- I combattimenti hanno conseguenze reali: Leo non è mai invincibile (HP 28% nell\u2019ep. 2), Aria viene ferita nell\u2019ep. 3.
- Il Sistema è misterioso e forse ostile. Non si risolve l\u2019identità di Leo e non si rivela chi ha creato l\u2019Assimilazione.
- Ogni episodio finisce con una domanda aperta; la storia continua dopo l\u2019ep. 3.

## Ricostruzione
```
python ano_vo.py                                    # voci e timeline (data/timeline_anoN.json)
M=anoN node render.mjs meta ../data/cues_anoN.json  # suoni e musica decisi dalla regia
python ano_audio.py N                               # mix (audio/ano/mix_N.wav)
.arena/rnd.sh anoN /tmp/fr/anoN 2                    # fotogrammi a 30 fps, poi ffmpeg con mix_N.wav
M=thumb_anoN node render.mjs thumb out.png           # copertina
python ano_md.py                                    # questi pacchetti .md
```
"""

if __name__ == '__main__':
    open(f'{ROOT}/deliverables/{FN[0]}', 'w').write(GUIDA)
    for n in (1, 2, 3): open(f'{ROOT}/deliverables/{FN[n]}', 'w').write(ep_md(n)); print('ok', FN[n])
