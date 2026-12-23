# IL PLAYER SBAGLIATO — guida della serie (3 episodi, 9:16, ~90 s)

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
