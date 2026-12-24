# Pacchetti .md degli episodi 4 e 5 di «IL PAESE HACKERATO» (stesso formato di 54-56): copione da data/timeline_hkN.json, musica/suoni da data/cues_hkN.json
# uso: PYTHONPATH=. python hk_md45.py   -> deliverables/57-il-paese-hackerato-ep4.md, 58-il-paese-hackerato-ep5.md
import json, os
from hk_script import EPS
ROOT = os.path.join(os.path.dirname(__file__), '..')
WHO = dict(narr='Narratore', leo='Leo', mia='Mia', nonno='Nonno Guglielmo', sindaco='Sindaco', tommi='Tommi')
FX = dict(urlo='urlato', cmd='voce della console, con eco digitale', deny='comando rifiutato: buzzer digitale', sus='sospeso', dark='il vero Glitch: voce profonda e distorta')
MUS = dict(hack='tema «hacker»: synth arpeggiato a 8 bit con cassa', fun='tema comico: pizzicati e fiati saltellanti', tension='tensione: pulsazione synth e archi bassi',
           tension_soft='tensione leggera: drone e note sparse', silence='**silenzio improvviso**', epic_dark='epico oscuro: taiko, ottoni gravi, coro', hope='speranza: archi caldi e campanelle',
           tag='stacco finale (cartello A/B)', adventure='avventura: archi ritmici e corni', triumph='trionfo: ottoni e timpani in crescendo', wonder='meraviglia: pad e campanelle', finale='finale trionfale: fanfara e arpeggi')
def ts(s): m = int(s // 60); return f"{m}:{s - 60 * m:04.1f}"
INFO = {
 4: dict(fn='57-il-paese-hackerato-ep4.md', syn=[
   "La figura incappucciata li vede e scrive /velocità 100: inseguimento velocissimo attorno alla fontana.",
   "/imposta notte: il paese piomba nel buio, ma gli occhi della maschera brillano.",
   "Mia: «/glitch fermo, per favore» → la figura si blocca a mezz'aria e rotola davanti a loro.",
   "Leo le toglie il cappuccio: è TOMMI. «Nessuno mi ascoltava…». Il nonno lo sgrida.",
   "Tommi prova a spegnere tutto — ma la console scrive da sola: /cancella paese. Le case si sgretolano in pixel e dietro il paese si alza il vero Glitch, un gigante di pixel."],
   q='COME SI FERMA IL VERO GLITCH?', A='CON LA PASSWORD', B="CON L'AIUTO DI TUTTI", at=83.3, next='FINALE →',
   shots=["0-3 s — /VELOCITÀ 100: la figura scatta, scie di velocità", "inseguimento attorno alla fontana", "/IMPOSTA NOTTE: buio, occhi della maschera che brillano", "«/glitch fermo, per favore»: la figura congelata a mezz'aria",
          "il cappuccio cade: Tommi", "Tommi si confessa, il nonno lo sgrida", "la console scrive da sola: /CANCELLA PAESE", "case che si sgretolano in pixel", "il vero Glitch gigante si alza dietro il paese", "cartello A/B"],
   pub=("Abbiamo SMASCHERATO il Glitch di Roblox… ma non era lui il vero problema 😱 Ep.4", "Sotto il cappuccio c'era Tommi. Ma la console ha scritto da sola /cancella paese… Come si ferma il vero Glitch? A o B? #roblox #glitch #hacker #serie #ep4")),
 5: dict(fn='58-il-paese-hackerato-ep5.md', syn=[
   "Il vero Glitch cancella il paese pezzo dopo pezzo. Serve /ripristina, ma ci vuole la password dell'admin.",
   "Leo ricorda il primo messaggio nel cielo: «CIAO PAESE».",
   "Il nonno lancia il bastone in testa al mostro, il Sindaco guida i paesani a distrarlo; Leo, Mia e Tommi corrono nel castello.",
   "«Ciao paese» → PASSWORD ERRATA. Mia: «metteva sempre la faccina!» «Ciao paese :)» → OK.",
   "/ripristina paese: il mostro si sgretola, case e torre tornano. Tommi chiede scusa e diventa amico del gruppo.",
   "Ma qualcun altro… aveva appena scritto."],
   q="CHI HA SCRITTO L'ULTIMO MESSAGGIO?", A='UN NUOVO HACKER', B='IL VERO ADMIN', at=85.3, next='STAGIONE 2?',
   shots=["0-3 s — il gigante di pixel cancella le case", "la password dell'admin: flashback del primo messaggio CIAO PAESE", "il nonno lancia il bastone, il Sindaco guida i paesani", "corsa nel castello: Leo, Mia e Tommi",
          "console: PASSWORD ERRATA", "«metteva sempre la faccina!» → CIAO PAESE :) → OK", "/RIPRISTINA PAESE: il mostro si sgretola, il paese torna", "Tommi chiede scusa, abbraccio di gruppo", "un nuovo messaggio nel cielo", "cartello A/B"],
   pub=("La password per salvare il paese era… una FACCINA 😂 Ep.5 FINALE", "Il vero Glitch sta cancellando tutto. Serve la password dell'admin… e il primo messaggio nel cielo. Ma chi ha scritto l'ultimo? A o B? #roblox #glitch #finale #serie #ep5")),
}
def ep_md(n):
    E = EPS[n]; I = INFO[n]
    tl = json.load(open(f'{ROOT}/data/timeline_hk{n}.json')); cu = json.load(open(f'{ROOT}/data/cues_hk{n}.json'))
    L = [f"# IL PAESE HACKERATO — Episodio {n}/5: «{E['title']}»" + (" — FINALE" if n == 5 else ''), "",
         f"Guida della serie: `53-il-paese-hackerato-guida.md` · Segue l'episodio {n - 1}.", "",
         "| File | Contenuto |", "|---|---|",
         f"| `il-paese-hackerato-ep{n}.mp4` | Video verticale 9:16, 1080×1920, **30 fps**, 90 s, italiano, sottotitoli grandi sempre attivi, encode reel-safe |",
         f"| `il-paese-hackerato-ep{n}-copertina.png` | Copertina 1080×1920 |", "",
         "3D in stile Roblox fatto interamente con codice (three.js): avatar R6 a blocchi con volti espressivi, materiali lisci, effetti a pixel (cancellazioni, cloni, teletrasporti), chat e comandi a schermo. Narratore energico e una voce diversa per ogni personaggio.", "",
         "## Sinossi"] + [f"- {s}" for s in I['syn']] + ["", "## 1. Copione (battute con tempi esatti)", "", "| Tempo | Chi | Battuta |", "|---|---|---|"]
    for l in tl['lines']:
        fx = FX.get(l.get('fx', ''), ''); L.append(f"| {ts(l['t0'])}–{ts(l['t1'])} | {WHO.get(l['who'], l['who'])} | \"{l['text']}\"" + (f" *({fx})*" if fx else '') + " |")
    L += ["", "## 2. Découpage (inquadrature in ordine; un cambio ogni 2-4 s)", ""] + [f"- {i} — {s}" for i, s in enumerate(I['shots'])]
    L += ["", "## 3. Musica e suoni", "", "Musica (stati, in ordine; sempre sotto la voce, con ducking automatico):"]
    for m in cu['mus']: L.append(f"- **{ts(m['t'])}** — {MUS.get(m['m'], m['m'])}")
    sf = sorted({c['s'] for c in cu['cues']})
    L += ["", f"Effetti sonori sintetizzati ({len(cu['cues'])} eventi): " + ", ".join(f"`{s}`" for s in sf) + ".", "",
          "## 4. Finale A/B", "", f"Cartello a {ts(I['at'])}: **{I['q']}**", f"- **A** — {I['A']}", f"- **B** — {I['B']}", f"- «SCRIVI A O B NEI COMMENTI» · poi **{I['next']}**", "",
          "## 5. Pubblicazione", "", f"- **Titolo:** {I['pub'][0]}", f"- **Descrizione:** {I['pub'][1]}",
          f"- **Copertina:** `il-paese-hackerato-ep{n}-copertina.png` (titolo della serie, comando in stile chat, gancio in basso).", ""]
    return "\n".join(L)
if __name__ == '__main__':
    for n in (4, 5): open(f"{ROOT}/deliverables/{INFO[n]['fn']}", 'w').write(ep_md(n)); print('ok', INFO[n]['fn'])
