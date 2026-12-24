# L’ANOMALIA — guida della serie (anime fantasy 3D, 3 episodi, 9:16, 60-90 s)

Serie animata originale in stile anime fantasy cinematografico, in un universo che funziona come un MMORPG: ogni persona nasce con un livello, una classe e un destino scritto dal **Sistema**. Leo riceve CLASSE: ERRORE… e scopre l’**Assimilazione**, un potere che il Sistema sembra voler cancellare. Tono serio, epico e misterioso; combattimenti spettacolari, progressione rapida, colpi di scena continui.

| Ep. | Titolo | File | Nuovo potere / rivelazione | Domanda finale |
|---|---|---|---|---|
| 1 | LA CLASSE CHE NON ESISTE | `64-l-anomalia-ep1.md` · `l-anomalia-ep1.mp4` | ASSIMILAZIONE | CHI HA GIÀ VISTO QUESTO POTERE PRIMA DI OGGI? |
| 2 | IL POTERE PROIBITO | `65-l-anomalia-ep2.md` · `l-anomalia-ep2.mp4` | TAGLIO DELL’ANOMALIA · «uno dei cancellati» | CHI SONO I CANCELLATI? |
| 3 | IL LIVELLO NASCOSTO | `66-l-anomalia-ep3.md` · `l-anomalia-ep3.mp4` | LIVELLO 10 · ANALISI DELLE ABILITÀ · LEO: CANCELLATO | OBIETTIVO: RICORDARE CHI SEI |

## Personaggi (identici in tutti gli episodi: stesso modello 3D, stessi colori)
- **LEO** — capelli neri spettinati, occhi scuri che diventano blu luminosi quando il potere si attiva, abiti da avventuriero neri e grigi, fisico atletico ma non muscoloso.
- **ARIA** — capelli argentati, occhi blu, armatura elegante, spada lunga, movimenti rapidi. Ha un ruolo attivo nei combattimenti (e ne paga le conseguenze).
- **KAEL** — cappuccio scuro, occhi dorati, abiti da mago; il volto resta sempre in parte nascosto. Nell’ep. 2 è l’ombra che osserva, nell’ep. 3 la voce oltre la porta.
- **Il Sistema** — voce fredda e digitale, finestre blu (rosse quando è ostile).

## Regole della serie
- Progressione veloce e visibile: ogni episodio porta un’abilità nuova, una rivelazione o un cambiamento importante.
- I combattimenti hanno conseguenze reali: Leo non è mai invincibile (HP 28% nell’ep. 2), Aria viene ferita nell’ep. 3.
- Il Sistema è misterioso e forse ostile. Non si risolve l’identità di Leo e non si rivela chi ha creato l’Assimilazione.
- Ogni episodio finisce con una domanda aperta; la storia continua dopo l’ep. 3.

## Ricostruzione
```
python ano_vo.py                                    # voci e timeline (data/timeline_anoN.json)
M=anoN node render.mjs meta ../data/cues_anoN.json  # suoni e musica decisi dalla regia
python ano_audio.py N                               # mix (audio/ano/mix_N.wav)
.arena/rnd.sh anoN /tmp/fr/anoN 2                    # fotogrammi a 30 fps, poi ffmpeg con mix_N.wav
M=thumb_anoN node render.mjs thumb out.png           # copertina
python ano_md.py                                    # questi pacchetti .md
```
