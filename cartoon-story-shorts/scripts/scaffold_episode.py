#!/usr/bin/env python3
"""Crea la struttura di un nuovo episodio a partire dal template verificato.

Uso: python scaffold_episode.py ep2-nome --out /percorso/progetto
Genera:
  <out>/ep2-nome/build.py        template completo (modifica i blocchi [EDIT])
  <out>/ep2-nome/audio/          qui le voci generate (add_voice + generate_speech)
  <out>/ep2-nome/checklist.md    checklist QA passo-passo
"""
import argparse, os, shutil, ast

HERE = os.path.dirname(os.path.abspath(__file__))
SKILL = os.path.dirname(HERE)

CHECKLIST = """# Checklist episodio {name}

## 0. Preflight
- [ ] Font DejaVuSans-Bold presente in `/usr/share/fonts/truetype/dejavu/`
- [ ] `imageio_ffmpeg`, `PIL`, `numpy`, `imageio` importabili
- [ ] Test glifi: NESSUNA emoji nei testi PIL (-renderizzano come tofu □).
      Solo ASCII + àèéìòù + — + ★ (verificati). Per simboli usa forme disegnate.

## 1. Storia e voci
- [ ] 60-75s totali; gancio sul PERICOLO nei primi 2 secondi (niente presentazioni)
- [ ] Ogni frase detta UNA volta sola; un'idea per inquadratura
- [ ] Voci generate (add_voice -> generate_speech), tono 8+, pause prima dei momenti chiave
- [ ] Durate lette con get_duration() e timeline costruita (GAP 0.5s, hold per respiro,
      auto-pad fino a ~62s)

## 2. Design
- [ ] Character sheet generato e APPROVATO dall'utente (scripts/character_sheet.py)
- [ ] <=6 colori per personaggio, due toni, teste grandi, occhi con riflesso, guance
- [ ] Stesso identico design in ogni scena

## 3. Build
- [ ] build.py: blocchi [EDIT-1..5] compilati
- [ ] python build.py  ->  finisce con "FINALE 1080x1920@30"

## 4. QA (OBBLIGATORIO, mai a campione)
- [ ] python <skill>/scripts/qa_frames.py finale.mp4 --every 6 --out qa.jpg
- [ ] Verifica di OGNI cella: niente tofu, niente sovrapposizioni (sottotitoli vs
      personaggi/tag), niente testo sfiorato ai bordi, look coerente
- [ ] Fix -> rebuild -> re-QA finché pulito

## 5. Consegna
- [ ] MP4 H.264 1080x1920@30, faststart
- [ ] Titolo accattivante + descrizione con 3 hashtag
- [ ] Miniatura 1080x1920: volto grande + testo "A o B?" (vedi assets/thumbnail_example.jpg)
- [ ] Push su GitHub + link raw scaricabile (mobile-friendly)
"""

TEMPLATE = os.path.join(SKILL, "templates", "episode_build.py")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("name")
    ap.add_argument("--out", default=".")
    args = ap.parse_args()
    dest = os.path.join(args.out, args.name)
    os.makedirs(os.path.join(dest, "audio"), exist_ok=True)
    shutil.copy(TEMPLATE, os.path.join(dest, "build.py"))
    with open(os.path.join(dest, "checklist.md"), "w") as f:
        f.write(CHECKLIST.format(name=args.name))
    src = open(os.path.join(dest, "build.py")).read()
    ast.parse(src)  # sanity
    print(f"episodio scaffolzato in {dest}")
    print("prossimi passi: genera le voci -> compila i blocchi [EDIT] in build.py -> python build.py -> QA con scripts/qa_frames.py")


if __name__ == "__main__":
    main()
