# Cartoon Story Shorts

Skill per creare e migliorare **video cartoon verticali interattivi** (9:16, 1080x1920@30, 60-75s)
con finale a scelta A/B per YouTube Shorts / Reels / TikTok.

Metodo, librerie di disegno e tool estratti dalla produzione reale dell'episodio
"Leo e il blackout" (9 iterazioni, finale approvato v9).

## Uso rapido

```bash
# 1) nuovo episodio (template + checklist)
python3 scripts/scaffold_episode.py ep2-il-tempo --out ~/progetti

# 2) character sheet da far approvare
python3 scripts/character_sheet.py --out sheet.jpg

# 3) genera le voci (narratore, caporeparto, ...) in ep2-il-tempo/audio/
#    compila i blocchi [EDIT-1..5] in ep2-il-tempo/build.py
python3 ep2-il-tempo/build.py         # -> FINALE 1080x1920@30

# 4) QA a griglia (obbligatorio)
python3 scripts/qa_frames.py ep2-il-tempo/*.mp4 --every 6 --out qa.jpg
```

Il metodo completo (regole di regia, animazione, bug conosciuti) è in [SKILL.md](SKILL.md).

## Contenuto

- `lib/` — disegno e audio verificati: atmosfera (raggi, polvere, camera), props animati,
  personaggi cute v9, sottotitoli karaoke, overlay A/B/countdown/titolo, mix musica+SFX con ducking
- `scripts/` — QA griglia anti-bug, character sheet, scaffold
- `templates/episode_build.py` — episodio completo con blocchi `[EDIT]`
- `examples/WORKFLOW.md` — diario v1→v9 con le lezioni
- `assets/` — character sheet approvato + esempio miniatura

## Dipendenze

Python 3.10+, `pillow`, `numpy`, `imageio`, `imageio-ffmpeg` (porta il binario ffmpeg).
Font: DejaVuSans-Bold (già presente su Linux; per altri OS cambiare `FONT_PATH` in `lib/style.py`).
