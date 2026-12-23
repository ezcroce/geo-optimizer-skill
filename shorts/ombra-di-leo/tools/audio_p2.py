# Colonna sonora procedurale degli episodi "Parte 2" di L'Ombra di Leo (stessi strumenti di audio.py).
# uso: python audio_p2.py p2a|p2b  ->  audio/<ep>/mix.wav  (musica che cresce nel finale, 1 s di silenzio prima della scelta, effetti, voce)
import os, sys, wave, numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
EP = sys.argv[1] if len(sys.argv) > 1 else 'p2a'
SR = 44100

# ------------------------------------------------------------------ partitura per episodio
# sections: (t0, t1, accordi, opzioni) · S0/S1 = silenzio totale · chimes = cambi d'orologio
EPS = {
  'p2a': dict(DUR=91.6, S=(72.3, 73.3), urg=65.8, final=84.6,
    sections=[(0, 8.9, ['F', 'C', 'Dm', 'Bb'], dict(vol=0.8, bright=0.35, cel=True)),
              (8.9, 26.3, ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Gm', 'A'], dict(vol=0.8, bright=0.35, pizz_pat=(0, 1, 2, 3, 2, 1), div=3, cel=True)),
              (26.3, 38.5, ['Dm', 'Bb', 'Gm', 'A'], dict(vol=0.85)),
              (38.5, 48.2, ['Dm', 'Em7b5', 'Gm', 'A'], dict(vol=0.9, div=4, cres=[0.9, 1.3])),
              (48.2, 58.6, ['Bb', 'F', 'Gm', 'Dm', 'Bb', 'F', 'C', 'A'], dict(vol=0.8, bright=0.2, cel=True, pizz_pat=(0, 2, 1, 2))),
              (58.6, 65.8, ['Dm', 'Bb', 'F', 'A'], dict(vol=0.7, div=1, bass=False, cel=True, synth=1.4)),
              (65.8, 72.3, ['Dm', 'Bb', 'Gm', 'A'], dict(vol=1.0, div=4, bright=0.5, cres=[0.9, 1.6]))],
    chimes=[8.9, 15.2, 26.3, 30.8, 38.5, 48.2, 58.6, 65.8],
    whoosh=[8.9, 15.2, 26.3, 30.8, 38.5, 48.2, 58.6, 65.8], swish_tr=[5.3, 22.8, 34.0, 51.3, 62.0, 68.6, 80.2],
    choice=dict(split=80.2, ab=80.8, comments=81.8, final=84.6)),
  'p2b': dict(DUR=85.1, S=(65.2, 66.2), urg=59.5, final=78.0,
    sections=[(0, 8.7, ['Dm', 'Bb', 'Gm', 'A'], dict(vol=0.85)),
              (8.7, 15.3, ['F', 'C', 'Dm', 'Bb'], dict(vol=0.8, bright=0.35, pizz_pat=(0, 1, 2, 3, 2, 1), div=3, cel=True)),
              (15.3, 19.9, ['Dm', 'Bb', 'F', 'A'], dict(vol=0.7, div=1, bass=False, synth=1.4)),
              (19.9, 28.7, ['Dm', 'Em7b5', 'Gm', 'A'], dict(vol=0.8, div=1, bass=False, cel=True, synth=1.3)),
              (28.7, 36.5, ['Dm', 'Bb', 'Gm', 'A'], dict(vol=0.85)),
              (36.5, 46.1, ['Em7b5', 'Dm', 'Gm', 'A'], dict(vol=0.9, div=4, cres=[0.9, 1.3])),
              (46.1, 53.3, ['Bb', 'F', 'Gm', 'Dm'], dict(vol=0.8, bright=0.2, cel=True, pizz_pat=(0, 2, 1, 2))),
              (53.3, 59.5, ['Dm', 'Bb', 'F', 'A'], dict(vol=0.7, div=1, bass=False, cel=True, synth=1.4)),
              (59.5, 65.2, ['Dm', 'Bb', 'Gm', 'A'], dict(vol=1.0, div=4, bright=0.5, cres=[0.9, 1.6]))],
    chimes=[8.7, 15.3, 19.9, 28.7, 36.5, 41.9, 46.1, 53.3, 59.5],
    whoosh=[8.7, 15.3, 19.9, 28.7, 41.9, 46.1, 53.3, 59.5], swish_tr=[5.0, 73.6],
    choice=dict(split=73.6, ab=74.3, comments=75.3, final=78.0)),
  'giorno': dict(DUR=90.0, S=(76.6, 77.6), urg=59.8, final=83.4,
    sections=[(0, 9.0, ['Dm', 'Bb', 'Gm', 'A'], dict(vol=0.75, div=1, bass=False, cel=True, synth=1.3)),
              (9.0, 17.4, ['Dm', 'Bb', 'Gm', 'A'], dict(vol=0.85, cel=True)),
              (17.4, 24.9, ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'Gm', 'A'], dict(vol=1.0, div=4, bright=0.45)),
              (24.9, 36.6, ['Dm', 'Em7b5', 'Gm', 'A'], dict(vol=0.6, div=1, bass=False, synth=1.2, cel=True)),
              (36.6, 48.2, ['Dm', 'Bb', 'Em7b5', 'A'], dict(vol=0.6, div=1, bass=False, synth=1.4)),
              (48.2, 59.8, ['Dm', 'Bb', 'Gm', 'A'], dict(vol=0.8, pizz_pat=(0, 2, 1, 2))),
              (59.8, 76.6, ['Dm', 'Bb', 'Gm', 'A'], dict(vol=1.0, div=4, bright=0.5, cres=[0.85, 1.6]))],
    chimes=[17.4, 36.6, 48.2, 59.8],
    whoosh=[9.0, 17.4, 19.9, 24.9, 36.6, 48.2, 59.8], swish_tr=[],
    choice=dict(split=77.9, ab=81.2, comments=82.0, final=83.4)),
  'g2a': dict(DUR=81.8, S=(60.2, 61.2), urg=55.2, final=74.4,
    sections=[(0, 6.3, ['Dm', 'Bb', 'Gm', 'A'], dict(vol=0.75, div=1, bass=False, cel=True, synth=1.3)),
              (6.3, 13.4, ['Dm', 'Bb', 'Gm', 'A'], dict(vol=0.85, cel=True, cres=[0.8, 1.3])),
              (13.4, 26.8, ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Bb', 'C'], dict(vol=1.0, div=4, bright=0.5, cel=True)),
              (26.8, 32.8, ['F', 'C', 'Dm', 'Bb'], dict(vol=0.85, bright=0.35, pizz_pat=(0, 1, 2, 3, 2, 1), div=3, cel=True)),
              (32.8, 39.4, ['Dm', 'Em7b5', 'Gm', 'A'], dict(vol=0.6, div=1, bass=False, synth=1.4)),
              (39.4, 47.8, ['Dm', 'Bb', 'Em7b5', 'A'], dict(vol=0.8, div=4, cres=[0.9, 1.2])),
              (47.8, 55.2, ['Dm', 'Bb', 'Gm', 'A'], dict(vol=0.7, div=1, bass=False, cel=True, synth=1.3)),
              (55.2, 60.2, ['Dm', 'Bb', 'Gm', 'A'], dict(vol=1.0, div=4, bright=0.5, cres=[0.85, 1.6]))],
    chimes=[6.3, 13.4, 26.8, 32.8, 39.4, 47.8, 55.2],
    whoosh=[6.3, 13.4, 26.8, 32.8, 39.4, 47.8, 55.2], swish_tr=[],
    choice=dict(split=70.85, ab=71.0, comments=72.05, final=74.4)),
  'g2b': dict(DUR=82.8, S=(64.9, 65.9), urg=60.3, final=75.4,
    sections=[(0, 7.0, ['F', 'C', 'Dm', 'Bb'], dict(vol=0.8, bright=0.35, cel=True)),
              (7.0, 17.4, ['Dm', 'Bb', 'Gm', 'A'], dict(vol=0.75, div=1, bass=False, cel=True, synth=1.3)),
              (17.4, 29.0, ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Gm', 'A'], dict(vol=0.8, bright=0.35, pizz_pat=(0, 1, 2, 3, 2, 1), div=3, cel=True)),
              (29.0, 36.0, ['F', 'C', 'Dm', 'Bb'], dict(vol=0.8, cel=True)),
              (36.0, 43.6, ['Dm', 'Em7b5', 'Gm', 'A'], dict(vol=0.7, div=1, bass=False, synth=1.3)),
              (43.6, 52.7, ['Bb', 'F', 'Gm', 'Dm', 'Bb', 'F', 'C', 'A'], dict(vol=0.8, bright=0.2, cel=True, pizz_pat=(0, 2, 1, 2))),
              (52.7, 60.3, ['Dm', 'Bb', 'F', 'A'], dict(vol=0.7, div=1, bass=False, cel=True, synth=1.4)),
              (60.3, 64.9, ['Dm', 'Bb', 'Gm', 'A'], dict(vol=1.0, div=4, bright=0.5, cres=[0.85, 1.6]))],
    chimes=[7.0, 17.4, 29.0, 43.6, 52.7, 60.3],
    whoosh=[7.0, 17.4, 29.0, 43.6, 52.7, 60.3], swish_tr=[],
    choice=dict(split=72.1, ab=72.2, comments=73.2, final=75.4)),
  'chiave': dict(DUR=90.0, S=(73.95, 74.95), urg=61.1, final=85.6,
    sections=[(0, 4.6, ['F', 'C', 'Dm', 'Bb'], dict(vol=0.75, div=1, bass=False, cel=True, bright=0.35, synth=1.3)),
              (4.6, 17.2, ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Gm', 'C'], dict(vol=0.75, bright=0.35, pizz_pat=(0, 1, 2, 3, 2, 1), div=3, cel=True)),
              (17.2, 28.0, ['Dm', 'Bb', 'F', 'C'], dict(vol=0.6, div=1, bass=False, cel=True, synth=1.3)),
              (28.0, 39.0, ['Dm', 'Em7b5', 'Gm', 'A'], dict(vol=0.8, div=4, cres=[0.8, 1.2])),
              (39.0, 50.4, ['Dm', 'Bb', 'Em7b5', 'A'], dict(vol=0.6, div=1, bass=False, cel=True, synth=1.4)),
              (50.4, 61.1, ['Bb', 'F', 'Gm', 'Dm', 'Bb', 'F', 'C', 'A'], dict(vol=0.65, div=1, bass=False, cel=True, synth=1.4, bright=0.2)),
              (61.1, 73.95, ['Dm', 'Bb', 'Gm', 'A'], dict(vol=1.0, div=4, bright=0.5, cres=[0.85, 1.6]))],
    chimes=[4.6, 17.2, 28.0, 39.0, 50.4, 61.1],
    whoosh=[4.6, 17.2, 28.0, 39.0, 50.4, 61.1], swish_tr=[11.1, 13.2, 21.6, 33.9, 53.6, 55.4, 63.9, 66.3],
    choice=dict(split=83.2, ab=83.5, comments=84.4, final=85.6)),
  'like': dict(DUR=120.8, S=(117.0, 117.5), urg=116.99, final=119.0,
    sections=[(0, 8.1, ['Dm', 'Bb', 'F', 'C'], dict(vol=0.9, bright=0.5, cel=True, synth=1.4, cres=[0.8, 1.25])),
              (8.1, 12.6, ['Dm', 'Em7b5'], dict(vol=0.6, div=1, bass=False, synth=1.3)),
              (12.6, 20.0, ['Dm', 'Bb', 'Em7b5', 'A'], dict(vol=0.6, div=1, bass=False, cel=True, synth=1.4)),
              (20.0, 25.0, ['Dm', 'Em7b5', 'Gm', 'A'], dict(vol=1.0, div=4, cres=[1.0, 1.4])),
              (25.0, 36.3, ['F', 'C', 'Dm', 'Bb'], dict(vol=0.65, div=1, bass=False, cel=True, synth=1.4, bright=0.5)),
              (36.3, 46.8, ['Dm', 'Bb', 'Gm', 'A'], dict(vol=0.85, div=4, cres=[0.8, 1.3])),
              (46.8, 55.8, ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Gm', 'A'], dict(vol=1.0, div=4, bright=0.55)),
              (55.8, 58.0, ['F', 'C'], dict(vol=0.6, div=1, bass=False, cel=True, synth=1.2)),
              (58.0, 70.2, ['Dm', 'Em7b5', 'Gm', 'A'], dict(vol=1.0, div=4, cres=[0.9, 1.4])),
              (70.2, 83.5, ['Dm', 'Bb', 'F', 'C', 'Gm', 'A', 'Dm', 'A'], dict(vol=1.0, div=4, bright=0.6, cres=[0.9, 1.5])),
              (83.5, 101.6, ['Dm', 'Em7b5', 'Bb', 'A'], dict(vol=0.6, div=1, bass=False, synth=1.5)),
              (101.6, 117.0, ['Dm', 'Bb', 'Gm', 'A'], dict(vol=1.0, div=4, bright=0.5, cres=[0.8, 1.6]))],
    chimes=[], whoosh=[4.0, 12.6, 20.0, 36.3, 55.8, 83.5, 101.6], swish_tr=[6.8, 10.3, 15.8, 18.0, 30.0, 33.8, 41.0, 43.7, 46.8, 50.0, 58.0, 60.9, 63.0, 67.0, 70.2, 77.6, 80.4, 86.9, 89.1, 92.4, 95.1, 98.3, 106.4, 114.8],
    choice=None),
  # versione anime: colonna sonora epica (archi in ostinato, ottoni, coro, tamburi) — mode = epic | build | mystery | calm
  'likea': dict(DUR=119.7, S=(115.95, 116.35), urg=115.94, final=118.0,
    sections=[(0, 6.5, ['Dm', 'Bb', 'F', 'C'], dict(mode='epic', vol=0.9, cres=[0.85, 1.1])),
              (6.5, 13.6, ['Dm', 'Em7b5', 'Bb', 'A'], dict(mode='mystery', vol=0.8)),
              (13.6, 20.8, ['Dm', 'Bb', 'Em7b5', 'A'], dict(mode='mystery', vol=0.9)),
              (20.8, 25.2, ['Dm', 'Em7b5', 'Gm', 'A'], dict(mode='epic', vol=1.0, cres=[1.0, 1.3])),
              (25.2, 36.0, ['F', 'C', 'Dm', 'Bb'], dict(mode='calm', vol=0.8)),
              (36.0, 47.2, ['Dm', 'Bb', 'Gm', 'A'], dict(mode='build', vol=0.9, cres=[0.75, 1.35])),
              (47.2, 54.4, ['F', 'C', 'Dm', 'Bb', 'Gm', 'A'], dict(mode='epic', vol=1.0)),
              (54.4, 56.6, ['F', 'C'], dict(mode='calm', vol=0.7)),
              (56.6, 64.2, ['Dm', 'Em7b5', 'Gm', 'A'], dict(mode='build', vol=1.0, cres=[0.9, 1.3])),
              (64.2, 79.6, ['Dm', 'Bb', 'F', 'C', 'Gm', 'A', 'Dm', 'A'], dict(mode='epic', vol=1.0, cres=[0.85, 1.4])),
              (79.6, 99.3, ['Dm', 'Em7b5', 'Bb', 'A'], dict(mode='mystery', vol=1.0)),
              (99.3, 115.95, ['Dm', 'Bb', 'Gm', 'A'], dict(mode='epic', vol=1.0, cres=[0.8, 1.5]))],
    chimes=[], whoosh=[2.6, 6.6, 14.6, 20.8, 25.2, 36.0, 47.2, 57.6, 79.7, 83.8, 99.3], swish_tr=[4.4, 8.6, 9.6, 12.9, 17.0, 18.9, 23.0, 33.4, 39.9, 43.0, 51.3, 54.5, 60.3, 64.2, 71.3, 76.7, 88.5, 91.4, 106.2, 114.4],
    choice=None),
  # Cromìa: musica fantasy (arpa, flauto, archi morbidi) — mode = magic | tender | mystery | chase | grand
  'cromia': dict(DUR=90.0, S=(79.9, 80.9), urg=79.89, final=88.75,
    sections=[(0, 7.2, ['Dm', 'Bb', 'F', 'C'], dict(mode='mystery', vol=0.9)),
              (7.2, 12.8, ['F', 'C', 'Dm', 'Bb'], dict(mode='magic', vol=0.85)),
              (12.8, 20.4, ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Gm', 'C'], dict(mode='magic', vol=1.0)),
              (20.4, 29.4, ['Bb', 'F', 'Gm', 'C', 'Bb', 'F', 'C', 'A'], dict(mode='tender', vol=0.9)),
              (29.4, 36.3, ['Dm', 'Em7b5', 'Bb', 'A'], dict(mode='mystery', vol=0.95)),
              (36.3, 46.8, ['Dm', 'Bb', 'Gm', 'A'], dict(mode='tender', vol=0.8)),
              (46.8, 56.6, ['Dm', 'Bb', 'F', 'C', 'Gm', 'A'], dict(mode='chase', vol=1.0)),
              (56.6, 66.4, ['Dm', 'Em7b5', 'Bb', 'A'], dict(mode='mystery', vol=0.95)),
              (66.4, 76.4, ['Bb', 'F', 'Gm', 'Dm'], dict(mode='tender', vol=0.85)),
              (76.4, 79.9, ['Dm', 'Bb', 'Gm', 'A'], dict(mode='grand', vol=1.0, cres=[1.0, 1.4]))],
    chimes=[30.9, 37.2, 52.0, 58.4, 67.6, 77.0], whoosh=[7.2, 12.8, 20.4, 29.4, 36.3, 46.8, 56.6], swish_tr=[],
    choice=dict(split=84.4, ab=87.1, comments=88.0, final=88.75)),
  # Sigilli di Tempesta (16:9, 180 s): niente scelta finale. kind = anime (orchestra epica) | fairy (arpa e flauto) | piano (tema dolce)
  'sigilli': dict(DUR=180.0, S=(185.0, 186.0), urg=184.0, final=187.0,
    sections=[(0, 9.6, ['Dm', 'Bb', 'F', 'C'], dict(kind='anime', mode='calm', vol=0.9)),
              (9.6, 18.0, ['F', 'C', 'Dm', 'Bb'], dict(kind='anime', mode='build', vol=0.7)),
              (18.0, 22.75, ['Dm', 'Bb', 'Gm', 'A'], dict(kind='anime', mode='build', vol=0.8, cres=[0.8, 1.3])),
              (22.75, 25.1, ['Dm', 'A'], dict(kind='anime', mode='epic', vol=0.9)),
              (25.1, 36.0, ['F', 'C', 'Dm', 'Bb', 'Gm', 'C'], dict(kind='fairy', mode='magic', vol=0.7)),
              (36.0, 46.0, ['Dm', 'Bb', 'Gm', 'A'], dict(kind='anime', mode='build', vol=0.75)),
              (46.0, 48.6, ['Dm', 'A'], dict(kind='anime', mode='epic', vol=0.9)),
              (48.6, 54.0, ['F', 'C', 'Bb', 'C'], dict(kind='fairy', mode='magic', vol=0.6)),
              (54.0, 68.1, ['Dm', 'Em7b5', 'Bb', 'A'], dict(kind='anime', mode='mystery', vol=1.0)),
              (68.1, 72.0, ['Dm', 'Bb', 'Gm', 'A'], dict(kind='anime', mode='build', vol=0.9, cres=[0.9, 1.3])),
              (72.0, 78.6, ['Dm', 'Bb', 'F', 'C', 'Gm', 'A'], dict(kind='anime', mode='epic', vol=1.0)),
              (78.6, 85.8, ['Dm', 'Em7b5', 'Bb', 'A'], dict(kind='anime', mode='mystery', vol=0.9)),
              (85.8, 90.0, ['Dm', 'Bb', 'Gm', 'A'], dict(kind='anime', mode='build', vol=1.0, cres=[1.0, 1.4])),
              (90.0, 93.6, ['Dm', 'Em7b5'], dict(kind='anime', mode='mystery', vol=0.9)),
              (93.6, 98.6, ['Dm', 'Bb', 'Gm', 'A'], dict(kind='anime', mode='build', vol=1.0, cres=[0.8, 1.5])),
              (98.6, 102.8, ['Dm', 'Bb', 'F', 'C'], dict(kind='anime', mode='epic', vol=1.1)),
              (102.8, 107.0, ['Gm', 'A', 'Dm', 'A'], dict(kind='anime', mode='build', vol=0.7)),
              (107.0, 110.2, ['Dm', 'A'], dict(kind='anime', mode='epic', vol=1.0)),
              (110.2, 122.8, ['Dm', 'Em7b5', 'Bb', 'A'], dict(kind='anime', mode='mystery', vol=0.95)),
              (122.8, 126.0, ['Dm', 'Bb'], dict(kind='anime', mode='calm', vol=0.6)),
              (126.0, 144.0, ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Bb', 'C'], dict(kind='piano', vol=1.0)),
              (144.0, 162.0, ['Dm', 'Em7b5', 'Bb', 'A'], dict(kind='anime', mode='mystery', vol=1.0)),
              (162.0, 166.0, ['Dm', 'Bb', 'Gm', 'A'], dict(kind='anime', mode='build', vol=1.0, cres=[0.8, 1.2])),
              (166.0, 170.3, ['Dm', 'Bb', 'F', 'C'], dict(kind='anime', mode='epic', vol=1.1)),
              (170.3, 176.0, ['F', 'C', 'Dm', 'Bb'], dict(kind='anime', mode='epic', vol=0.62)),
              (176.0, 180.0, ['Dm', 'Dm'], dict(kind='anime', mode='epic', vol=1.1))],
    chimes=[], whoosh=[18.0, 60.0, 72.0], swish_tr=[4.2, 7.4, 9.6, 12.8, 25.1, 28.6, 32.3, 36.0, 38.2, 42.8, 48.6, 52.2, 63.2, 65.8, 68.1, 76.6, 78.6, 83.4, 88.4, 90.0, 92.0, 93.6, 98.6, 100.4, 102.6, 106.2, 110.2, 113.0, 114.6, 120.2, 122.8, 129.4, 134.6, 137.4, 142.2, 147.6, 152.6, 156.6, 160.6, 165.6, 170.2],
    choice=None),
  # Sigilli di Tempesta in 1:30 (montaggio di 'sigilli' + problema finale e scelta A/B)
  'sigillib': dict(DUR=90.0, S=(75.7, 76.7), urg=72.4, final=88.6,
    sections=[(0, 4.1, ['Dm', 'Bb', 'F', 'C'], dict(kind='anime', mode='calm', vol=0.9)),
              (4.1, 7.5, ['F', 'C'], dict(kind='anime', mode='build', vol=0.7)),
              (7.5, 9.55, ['Dm', 'A'], dict(kind='anime', mode='build', vol=0.8, cres=[0.8, 1.3])),
              (9.55, 11.9, ['Dm', 'A'], dict(kind='anime', mode='epic', vol=0.9)),
              (11.9, 15.1, ['F', 'C'], dict(kind='fairy', mode='magic', vol=0.7)),
              (15.1, 21.0, ['Dm', 'Bb', 'Gm', 'A'], dict(kind='anime', mode='build', vol=0.75)),
              (21.0, 22.4, ['Dm'], dict(kind='anime', mode='epic', vol=0.9)),
              (22.4, 24.1, ['F'], dict(kind='fairy', mode='magic', vol=0.6)),
              (24.1, 33.3, ['Dm', 'Em7b5', 'Bb', 'A'], dict(kind='anime', mode='mystery', vol=1.0)),
              (33.3, 36.5, ['Dm', 'Bb'], dict(kind='anime', mode='build', vol=0.9, cres=[0.9, 1.3])),
              (36.5, 41.3, ['Dm', 'Bb', 'Gm'], dict(kind='anime', mode='epic', vol=1.0)),
              (41.3, 44.4, ['Dm', 'Em7b5'], dict(kind='anime', mode='mystery', vol=0.9)),
              (44.4, 48.6, ['Dm', 'Bb', 'Gm'], dict(kind='anime', mode='build', vol=1.0, cres=[1.0, 1.4])),
              (48.6, 51.6, ['Dm', 'Em7b5'], dict(kind='anime', mode='mystery', vol=0.9)),
              (51.6, 56.6, ['Dm', 'Bb', 'Gm'], dict(kind='anime', mode='build', vol=0.9, cres=[0.8, 1.5])),
              (56.6, 61.5, ['Dm', 'Bb', 'F'], dict(kind='anime', mode='epic', vol=1.1)),
              (61.5, 68.45, ['Dm', 'Em7b5', 'Bb', 'A'], dict(kind='anime', mode='mystery', vol=0.95)),
              (68.45, 75.7, ['Dm', 'Bb', 'Gm', 'A', 'Dm'], dict(kind='anime', mode='build', vol=0.65, cres=[0.8, 1.4]))],
    chimes=[], whoosh=[24.1, 36.5], swish_tr=[4.1, 15.1, 19.6, 22.4, 27.1, 28.7, 33.3, 39.9, 41.3, 44.4, 57.5, 60.3, 61.5, 70.6, 73.3],
    choice=dict(split=76.7, ab=81.08, comments=86.56, final=88.6)),
  # Sigilli di Tempesta · Parte 2 (scelta A: il frammento · scelta B: insieme)
  'sig2a': dict(DUR=92.5, S=(75.7, 76.7), urg=71.6, final=91.7,
    sections=[(0, 5.6, ['Dm', 'Em7b5', 'Bb', 'A'], dict(kind='anime', mode='mystery', vol=0.9)),
              (5.6, 8.0, ['Dm', 'Bb', 'F'], dict(kind='anime', mode='epic', vol=1.1)),
              (8.0, 11.0, ['Gm', 'A', 'Dm'], dict(kind='anime', mode='build', vol=0.9, cres=[0.9, 1.4])),
              (11.0, 14.5, ['F', 'C', 'Dm', 'Bb'], dict(kind='anime', mode='epic', vol=0.85)),
              (14.5, 21.8, ['Dm', 'Em7b5', 'Bb', 'A'], dict(kind='anime', mode='mystery', vol=0.8)),
              (21.8, 28.6, ['Dm', 'Bb', 'F', 'C'], dict(kind='anime', mode='calm', vol=0.7)),
              (28.6, 36.2, ['Dm', 'Em7b5', 'Bb', 'A'], dict(kind='anime', mode='mystery', vol=0.9)),
              (36.2, 43.6, ['Dm', 'Em7b5', 'Bb', 'A'], dict(kind='anime', mode='mystery', vol=1.0)),
              (43.6, 52.2, ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb'], dict(kind='piano', vol=0.85)),
              (52.2, 57.6, ['F', 'C', 'Dm', 'Bb'], dict(kind='fairy', mode='magic', vol=0.6)),
              (57.6, 65.0, ['Dm', 'Em7b5', 'Bb', 'A'], dict(kind='anime', mode='mystery', vol=1.0)),
              (65.0, 71.6, ['Dm', 'Bb', 'Gm', 'A'], dict(kind='anime', mode='build', vol=1.0, cres=[0.9, 1.4])),
              (71.6, 75.7, ['Dm', 'Bb', 'Gm', 'A'], dict(kind='anime', mode='build', vol=0.65, cres=[0.8, 1.4]))],
    chimes=[], whoosh=[36.2, 65.0], swish_tr=[5.6, 8.0, 11.0, 14.5, 18.0, 21.8, 24.6, 28.6, 32.4, 38.4, 48.2, 52.2, 57.6, 61.2, 68.4, 71.6],
    choice=dict(split=76.7, ab=82.82, comments=89.6, final=91.7)),
  'sig2b': dict(DUR=92.5, S=(75.7, 76.7), urg=72.4, final=90.3,
    sections=[(0, 4.4, ['Dm', 'Bb', 'F', 'C'], dict(kind='anime', mode='build', vol=0.8)),
              (4.4, 7.6, ['F', 'C'], dict(kind='fairy', mode='magic', vol=0.7)),
              (7.6, 11.2, ['Dm', 'Bb', 'Gm', 'A'], dict(kind='anime', mode='build', vol=0.9, cres=[0.9, 1.5])),
              (11.2, 13.6, ['Dm', 'A'], dict(kind='anime', mode='epic', vol=1.0)),
              (13.6, 19.6, ['Dm', 'Em7b5', 'Bb', 'A'], dict(kind='anime', mode='mystery', vol=0.9)),
              (19.6, 22.6, ['Gm', 'A'], dict(kind='anime', mode='build', vol=1.0, cres=[1.0, 1.5])),
              (22.6, 25.0, ['Dm', 'Bb', 'F'], dict(kind='anime', mode='epic', vol=1.1)),
              (25.0, 28.0, ['F', 'C', 'Bb', 'C'], dict(kind='anime', mode='epic', vol=0.8)),
              (28.0, 34.6, ['F', 'C', 'Dm', 'Bb'], dict(kind='anime', mode='calm', vol=0.7)),
              (34.6, 42.4, ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Bb', 'C'], dict(kind='piano', vol=0.9)),
              (42.4, 50.4, ['Dm', 'Em7b5', 'Bb', 'A'], dict(kind='anime', mode='mystery', vol=1.0)),
              (50.4, 53.6, ['F', 'C', 'Dm', 'Bb'], dict(kind='anime', mode='epic', vol=0.9)),
              (53.6, 59.4, ['Dm', 'Bb', 'Gm', 'A'], dict(kind='anime', mode='build', vol=0.85)),
              (59.4, 65.4, ['Dm', 'Bb', 'Gm', 'A'], dict(kind='anime', mode='build', vol=0.8, cres=[0.8, 1.3])),
              (65.4, 72.4, ['Dm', 'Em7b5', 'Bb', 'A'], dict(kind='anime', mode='mystery', vol=0.9)),
              (72.4, 75.7, ['Dm', 'Bb', 'Gm', 'A'], dict(kind='anime', mode='build', vol=0.65, cres=[0.8, 1.4]))],
    chimes=[], whoosh=[19.6, 42.4], swish_tr=[4.4, 7.6, 13.6, 16.3, 25.0, 28.0, 32.2, 34.6, 38.6, 44.8, 53.6, 56.4, 59.4, 65.4, 68.6, 72.4],
    choice=dict(split=76.7, ab=81.84, comments=88.2, final=90.3)),
}
# Il messaggio da me stesso (verticale 2D, 120 s): pad morbido, pianoforte con poche note, xilofono · tic-tac dal messaggio 4, battito nella scena 9
EPS['messaggio'] = dict(DUR=120.0, S=(109.8, 110.3), urg=109.79, final=117.6,
    sections=[(0, 4.8, ['Dm', 'Bb', 'Gm', 'A'], dict(mode='myst', vol=0.8)),
              (4.8, 17.0, ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Gm', 'C'], dict(mode='calm', vol=0.75)),
              (17.0, 25.6, ['Dm', 'Bb', 'F', 'A'], dict(mode='myst', vol=0.8)),
              (25.6, 31.0, ['Dm', 'Em7b5', 'Dm'], dict(mode='hush', vol=0.8)),
              (31.0, 40.6, ['Dm', 'Bb', 'Gm', 'A'], dict(mode='myst', vol=0.8)),
              (40.6, 45.6, ['F', 'C', 'Bb', 'C'], dict(mode='comic', vol=0.8)),
              (45.6, 58.7, ['Dm', 'Em7b5', 'Bb', 'A'], dict(mode='tense', vol=0.75)),
              (58.7, 72.0, ['Dm', 'Bb', 'Em7b5', 'A'], dict(mode='tense', vol=0.7)),
              (72.0, 86.6, ['Dm', 'Em7b5', 'Gm', 'A'], dict(mode='tense', vol=0.8, cres=[0.8, 1.1])),
              (86.6, 98.0, ['Dm', 'Em7b5'], dict(mode='hush', vol=0.45)),
              (98.0, 109.8, ['Dm', 'Bb', 'Gm', 'A'], dict(mode='tense', vol=0.8, cres=[0.8, 1.5]))],
    chimes=[], whoosh=[17.0, 31.0, 45.6, 58.7, 86.6], swish_tr=[2.4, 7.0, 12.0, 20.4, 35.6, 50.2, 64.0, 75.6, 81.0, 90.4, 95.2, 100.0],
    choice=dict(split=114.7, ab=115.3, comments=116.2, final=117.6))
# Il gatto dell'orologio (serie verticale 2D, 5 × 90 s): stessa tavolozza del messaggio · cliffhanger con 0.4–0.6 s di silenzio
import re as _re
_M, _H, _C, _T, _K = 'myst', 'hush', 'calm', 'tense', 'comic'
_DM = ['Dm', 'Bb', 'Gm', 'A']; _CA = ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Gm', 'C']; _HU = ['Dm', 'Em7b5', 'Dm']; _TE = ['Dm', 'Em7b5', 'Bb', 'A']; _CO = ['F', 'C', 'Bb', 'C']
FZ = {
  'fz1': dict(S=(81.45, 81.85), urg=75.9, final=85.6, secs=[(0, 17.4, _DM, _M, 0.8), (17.4, 23.6, _CA, _C, 0.75), (23.6, 35.5, _CA, _C, 0.7), (35.5, 41.3, _DM, _M, 0.8),
         (41.3, 48.0, _HU, _H, 0.8), (48.0, 56.3, _TE, _T, 0.75), (56.3, 75.8, _DM, _M, 0.8), (75.8, 81.45, _TE, _T, 0.8, [0.8, 1.4])]),
  'fz2': dict(S=(84.95, 85.55), urg=81.9, final=86.6, secs=[(0, 12.6, _CO, _K, 0.75), (12.6, 21.9, _CA, _C, 0.75), (21.9, 31.9, _DM, _M, 0.8), (31.9, 45.9, _CA, _C, 0.7),
         (45.9, 57.0, _CO, _K, 0.75), (57.0, 66.7, _TE, _T, 0.75), (66.7, 76.9, _DM, _M, 0.8), (76.9, 84.95, _TE, _T, 0.8, [0.8, 1.5])]),
  'fz3': dict(S=(78.9, 79.5), urg=72.0, final=83.9, secs=[(0, 13.8, _TE, _T, 0.8), (13.8, 27.0, _HU, _H, 0.8), (27.0, 31.6, _CA, _C, 0.7), (31.6, 41.6, _DM, _M, 0.8),
         (41.6, 53.6, _DM, _M, 0.8), (53.6, 69.3, _TE, _T, 0.75), (69.3, 78.9, _TE, _T, 0.8, [0.8, 1.5])]),
  'fz4': dict(S=(82.9, 83.6), urg=82.89, final=86.4, secs=[(0, 7.4, _TE, _T, 0.8), (7.4, 21.5, _TE, _T, 0.85, [0.9, 1.2]), (21.5, 36.3, _DM, _M, 0.8), (36.3, 51.4, _HU, _H, 0.8),
         (51.4, 64.3, _TE, _T, 0.8, [0.8, 1.5]), (64.3, 70.6, _DM, _M, 0.9), (70.6, 77.6, _CA, _C, 0.7), (77.6, 82.9, _HU, _H, 0.45)]),
  'fz5': dict(S=(82.1, 82.7), urg=82.09, final=86.0, secs=[(0, 12.9, _HU, _H, 0.8), (12.9, 21.4, _DM, _M, 0.8), (21.4, 35.4, _CA, _C, 0.7), (35.4, 51.9, _CA, _C, 0.6),
         (51.9, 64.5, _TE, _T, 0.75, [0.8, 1.3]), (64.5, 76.2, _CA, _C, 0.75), (76.2, 82.1, _DM, _M, 0.8, [0.8, 1.3])]),
}
def _fz_entry(ep, c):
    src = open(os.path.join(ROOT, f'js/{ep}.js')).read(); end = float(_re.search(r'const END = ([\d.]+)', src).group(1))
    sh = [(float(a), k) for a, k in _re.findall(r"shot\(([\d.]+), (?:[\d.]+|END|DUR), '(\w+)'", src)]
    wh = [a for a, k in sh if k == 'whoosh' and a > 1]
    sw, last = [], 0
    for a, k in sh:
        if k == 'cut' and a > 1 and a - last >= 3.5 and a < c['S'][0] - 0.5: sw.append(a); last = a
    secs = [(a, b, pr, dict(mode=m, vol=v, **({'cres': x[0]} if x else {}))) for a, b, pr, m, v, *x in c['secs']]
    return dict(DUR=90.0, S=c['S'], urg=c['urg'], final=c['final'], sections=secs, chimes=[], whoosh=wh, swish_tr=sw, choice=None)
if EP in FZ: EPS[EP] = _fz_entry(EP, FZ[EP])
# Il gatto che tutti hanno dimenticato (5 × 90 s): firma sonora = campanellino "tin" · 1 s di silenzio prima del dilemma
GD = {
  'gd1': dict(S=(82.45, 83.7), urg=77.4, final=86.5, secs=[(0, 11.7, _DM, _M, 0.8), (11.7, 21.8, _HU, _H, 0.8), (21.8, 31.0, _CA, _C, 0.7), (31.0, 37.4, _DM, _M, 0.8),
         (37.4, 45.9, _DM, _M, 0.85, [0.8, 1.2]), (45.9, 52.0, _HU, _H, 0.8), (52.0, 62.2, _HU, _H, 0.75), (62.2, 66.8, _TE, _T, 0.75), (66.8, 77.4, _DM, _M, 0.75),
         (77.4, 82.45, _TE, _T, 0.8, [0.8, 1.4])]),
}
if EP in GD: EPS[EP] = _fz_entry(EP, GD[EP])
# gd2–gd5: tempi calcolati dalla timeline (le scene usano c(i), M(i)… come nei moduli js)
import json
def _gd_env(ep):
    d = json.load(open(os.path.join(ROOT, f'data/timeline_{ep}.json'))); L = d['lines']; Wd = d['words']
    T = lambda i: L[i]['t0']; T1 = lambda i: L[i]['t1']; M = lambda i, f=0.5: T(i) + (T1(i) - T(i)) * f
    def W(i, k):
        ws = [w for w in Wd if w['t0'] >= T(i) - 0.05 and w['t1'] <= T1(i) + 0.05]
        return ws[min(k, len(ws) - 1)]['t0'] if ws else T(i)
    NL = len(L)
    return dict(L=L, T=T, T1=T1, M=M, W=W, c=lambda i: T(i) - 0.25, NL=NL, END=T(NL - 2) - 0.02, DUR=90.0)
def _gd_shots(src, env):
    out = []
    for m in _re.finditer(r"\bshot\(", src):
        i, depth, cur, args = m.end(), 0, '', []
        while len(args) < 3 and i < len(src):
            ch = src[i]; i += 1
            if ch in '([': depth += 1
            elif ch in ')]':
                if depth == 0: args.append(cur.strip()); break
                depth -= 1
            if ch == ',' and depth == 0: args.append(cur.strip()); cur = ''
            else: cur += ch
        try: out.append((float(eval(args[0], {}, env)), args[2].strip().strip("'")))
        except Exception: pass
    return sorted(out)
GD_MOOD = {
  'gd2': [(_DM, _M, 0.8), (_HU, _H, 0.8), (_DM, _M, 0.8), (_HU, _H, 0.75), (_TE, _T, 0.85, [0.8, 1.3]), (_CA, _C, 0.7), (_TE, _T, 0.8, [0.8, 1.4])],
  'gd3': [(_DM, _M, 0.8), (_HU, _H, 0.8), (_DM, _M, 0.8), (_TE, _T, 0.75), (_HU, _H, 0.8), (_TE, _T, 0.8, [0.8, 1.4])],
  'gd4': [(_DM, _M, 0.8), (_DM, _M, 0.75), (_TE, _T, 0.7), (_CA, _C, 0.7), (_CA, _C, 0.7), (_TE, _T, 0.8, [0.8, 1.4])],
  'gd5': [(_DM, _M, 0.8), (_HU, _H, 0.8), (_TE, _T, 0.8, [0.8, 1.3]), (_CA, _C, 0.75), (_HU, _H, 0.8), (_CA, _C, 0.65)],
  # Pip e il paese dei dimenticati
  'pp1': [(_DM, _M, 0.8), (_HU, _H, 0.8), (_CA, _C, 0.7), (_CA, _C, 0.75), (_TE, _T, 0.8, [0.8, 1.4])],
  'pp2': [(_CA, _C, 0.75), (_CA, _C, 0.7), (_TE, _T, 0.8, [0.8, 1.3]), (_TE, _T, 0.8, [0.8, 1.4])],
  'pp3': [(_CA, _C, 0.75), (_CA, _C, 0.7), (_HU, _H, 0.8), (_TE, _T, 0.8, [0.8, 1.4])],
  'pp4': [(_HU, _H, 0.8), (_DM, _M, 0.8), (_HU, _H, 0.75), (_CA, _C, 0.75), (_TE, _T, 0.8, [0.8, 1.4])],
  'pp5': [(_DM, _M, 0.8), (_TE, _T, 0.8, [0.8, 1.3]), (_CA, _C, 0.75), (_HU, _H, 0.8)],
  # Chi è davvero il Custode?
  'cu1': [(_DM, _M, 0.8), (_HU, _H, 0.75), (_DM, _M, 0.8), (_CA, _C, 0.7), (_TE, _T, 0.8, [0.8, 1.4])],
  'cu2': [(_DM, _M, 0.8), (_HU, _H, 0.8), (_CA, _C, 0.7), (_DM, _M, 0.75), (_TE, _T, 0.8, [0.8, 1.4])],
  'cu4': [(_DM, _M, 0.8), (_DM, _M, 0.75), (_CA, _C, 0.65), (_HU, _H, 0.75), (_TE, _T, 0.8, [0.8, 1.4])],
  'cu3': [(_DM, _M, 0.8), (_HU, _H, 0.75), (_CA, _C, 0.7), (_CA, _C, 0.65), (_TE, _T, 0.8, [0.8, 1.4])],
  'cu5': [(_DM, _M, 0.8), (_HU, _H, 0.75), (_TE, _T, 0.75, [0.8, 1.3]), (_CA, _C, 0.8), (_CA, _C, 0.7)],
}
def _gd_entry(ep):
    env = _gd_env(ep); src = open(os.path.join(ROOT, f'js/{ep}.js')).read()
    NL, T, T1 = env['NL'], env['T'], env['T1']
    S = (round(T1(NL - 3) + 0.02, 2), round(T(NL - 2) - 0.05, 2))
    sc = [float(eval(m.group(1), {}, env)) for m in _re.finditer(r"\{ t: (.+?), label:", src)] + [S[0]]
    secs = [(a, b) + tuple(GD_MOOD[ep][i]) for i, (a, b) in enumerate(zip(sc[:-1], sc[1:]))]
    urg = S[0] - 0.01 if ep in ('gd5', 'pp5', 'cu5') else sc[-2]
    sh = _gd_shots(src, env); wh = [a for a, k in sh if k == 'whoosh' and a > 1]; sw, last = [], 0
    for a, k in sh:
        if k == 'cut' and a > 1 and a - last >= 3.5 and a < S[0] - 0.5: sw.append(a); last = a
    sections = [(a, b, pr, dict(mode=m, vol=v, **({'cres': x[0]} if x else {}))) for a, b, pr, m, v, *x in secs]
    return dict(DUR=90.0, S=S, urg=urg, final=round(T1(NL - 1) + 0.06, 2), sections=sections, chimes=[], whoosh=wh, swish_tr=sw, choice=None, env=env, labels=sc[1:-1])
if EP in GD_MOOD: EPS[EP] = _gd_entry(EP)
C = EPS[EP]; DUR = C['DUR']; N = int(SR * DUR); S0, S1 = C['S']
SIGEPS = ('sigilli', 'sigillib', 'sig2a', 'sig2b')
rng = np.random.default_rng({'p2a': 11, 'g2a': 31, 'g2b': 37, 'chiave': 41, 'like': 53, 'likea': 59, 'cromia': 61, 'sigilli': 67, 'sigillib': 71, 'sig2a': 73, 'sig2b': 79, 'messaggio': 83, 'fz1': 89, 'fz2': 97, 'fz3': 101, 'fz4': 103, 'fz5': 107, 'gd1': 109, 'gd2': 113, 'gd3': 127, 'gd4': 131, 'gd5': 137, 'pp1': 139, 'pp2': 149, 'pp3': 151, 'pp4': 157, 'pp5': 163, 'cu1': 167, 'cu2': 173, 'cu3': 179, 'cu4': 181, 'cu5': 191}.get(EP, 23))
L = np.zeros(N); R = np.zeros(N); FX_L = np.zeros(N); FX_R = np.zeros(N)

def tt(d): return np.arange(int(d * SR)) / SR
def put(buf, x, at, gain=1.0):
    i = int(at * SR); M = len(buf)
    if i >= M or i + len(x) <= 0: return
    a = max(0, -i); x = x[a:]; i = max(0, i); n = min(len(x), M - i); buf[i:i + n] += x[:n] * gain
def put2(l, r, x, at, gain=1.0, pan=0.0): put(l, x, at, gain * np.sqrt(0.5 * (1 - pan))); put(r, x, at, gain * np.sqrt(0.5 * (1 + pan)))
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, fc): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** 4), len(x))
def bp(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); H = 1 / np.sqrt(1 + (f / hi) ** 4) * (1 - 1 / np.sqrt(1 + (f / lo) ** 4)); return np.fft.irfft(X * H, len(x))
def noise(d): return rng.standard_normal(int(d * SR))
def env_adsr(n, a, d, s, r, dur):
    t = np.arange(n) / SR; e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    return e * (np.clip((dur + r - t) / r, 0, 1) if r > 0 else 1)

# ------------------------------------------------------------------ strumenti
def pizz(f, vel=1.0, d=0.6):        # pizzicato d'archi: attacco secco, corpo caldo
    t = tt(d); e = np.exp(-t * 11) * np.clip(t / 0.003, 0, 1)
    x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) * np.exp(-t * 18) + 0.25 * np.sin(6 * np.pi * f * t) * np.exp(-t * 26)
    return lp(x * e, 3500) * vel
def softsynth(freqs, d, att=0.8, rel=1.0, bright=0.25):
    t = tt(d + rel); e = env_adsr(len(t), att, 2, 0.85, rel, d); x = np.zeros_like(t)
    for f in freqs:
        for det in (-0.08, 0.0, 0.07):
            ff = f * 2 ** (det / 12); ph = rng.random() * 6.28
            x += np.sin(2 * np.pi * ff * t + ph) + bright * 0.5 * np.sin(4 * np.pi * ff * t + ph)
    x *= 1 + 0.12 * np.sin(2 * np.pi * 0.25 * t)
    return x * e / (len(freqs) * 3)
def celesta(f, d=1.2, vel=1.0):
    t = tt(d); e = np.exp(-t * 4.5) * np.clip(t / 0.003, 0, 1)
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 9)) * e * vel
def thump(d=0.6, f0=70, vel=1.0):
    t = tt(d); f = f0 * (1 + 1.5 * np.exp(-t * 30)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6) * vel
def drone(f, d, vol=1.0):
    t = tt(d); x = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 1.5 * t + 1) + 0.3 * np.sin(2 * np.pi * f * 2.003 * t)
    return x * np.clip(t / 1.5, 0, 1) * np.clip((d - t) / 1.0, 0, 1) * vol

CH = {'Dm': [38, 57, 62, 65, 69], 'Bb': [34, 58, 62, 65, 70], 'F': [41, 57, 60, 65, 69], 'C': [36, 55, 60, 64, 67], 'Gm': [43, 55, 58, 62, 67],
      'A': [45, 57, 61, 64, 69], 'Am': [45, 57, 60, 64, 69], 'Em7b5': [40, 55, 58, 62, 67]}
BEAT = 60 / 100

def section(t0, t1, prog, vol=1.0, bright=0.25, pizz_pat=(0, 2, 1, 3), div=2, bass=True, cel=False, cres=None, synth=1.0):
    bar = BEAT * 4; t = t0; k = 0
    while t < t1 - 0.05:
        ch = CH[prog[k % len(prog)]]; dur = min(bar, t1 - t)
        cv = vol * (1 if cres is None else np.interp(t, [t0, t1], cres))
        if synth > 0:
            p = softsynth([mtof(m) for m in ch[1:4]], dur, att=0.7, rel=0.9, bright=bright)
            put2(L, R, p, t, 0.16 * cv * synth, -0.25); put2(L, R, p, t + 0.013, 0.16 * cv * synth, 0.25)
        step = BEAT / div; n = int(round(dur / step))
        for i in range(n):
            m = ch[1 + pizz_pat[i % len(pizz_pat)]] + (12 if (i // len(pizz_pat)) % 2 else 0)
            put2(L, R, pizz(mtof(m), 0.9 if i % div == 0 else 0.6), t + i * step, 0.2 * cv, np.sin(i * 1.7) * 0.4)
        if bass:
            for i in range(int(round(dur / BEAT))):
                put2(L, R, pizz(mtof(ch[0] + (7 if i % 2 else 0)), 1.0, 0.7), t + i * BEAT, 0.28 * cv, 0)
        if cel:
            for i, m in enumerate([ch[4] + 12, ch[3] + 12, ch[2] + 12]): put2(L, R, celesta(mtof(m), 1.4, 0.6), t + i * BEAT * 1.33, 0.08 * cv, 0.3)
        t += bar; k += 1


# ------------------------------------------------------------------ strumenti "anime" (solo likea)
ABEAT = 60 / 140
def saw(f, t, nh=10, tilt=0.0):
    x = np.zeros_like(t)
    for k in range(1, nh + 1):
        if f * k > 9000: break
        x += np.sin(2 * np.pi * f * k * t) / k * np.exp(-tilt * k * t)
    return x
def ostin(f, vel=1.0, d=0.2):          # archi in staccato
    t = tt(d); e = np.clip(t / 0.006, 0, 1) * np.exp(-t * 9)
    return saw(f, t, 8) * e * vel * 0.5
def brass(freqs, d=0.9, vel=1.0):      # colpo di ottoni: attacco brillante che si scurisce
    t = tt(d); e = np.clip(t / 0.02, 0, 1) * np.exp(-t * 2.2) * np.clip((d - t) / 0.1, 0, 1); x = np.zeros_like(t)
    for f in freqs:
        for det in (-0.06, 0.06): x += saw(f * 2 ** (det / 12), t, 12, 2.0)
    return lp(x * e, 3500) * vel / len(freqs) * 0.6
FORM = [(750, 130, 1.0), (1150, 160, 0.55), (2600, 260, 0.22)]
def choir(freqs, d, att=0.5, rel=0.8, vowel=FORM):   # coro "aah": armoniche pesate dalle formanti, vibrato
    t = tt(d + rel); e = env_adsr(len(t), att, 2, 0.9, rel, d); x = np.zeros_like(t)
    for f0 in freqs:
        for v in range(3):
            f = f0 * 2 ** ((v - 1) * 0.1 / 12); vib = 1 + 0.004 * np.sin(2 * np.pi * (5 + v * 0.4) * t + v)
            ph = 2 * np.pi * np.cumsum(f * vib) / SR
            for k in range(1, 40):
                fk = f * k
                if fk > 4500: break
                g = sum(w * np.exp(-((fk - c) / bw) ** 2) for c, bw, w in vowel) + 0.02 / k
                x += np.sin(k * ph) * g
    return x * e / (len(freqs) * 3) * 0.9
def snare(vel=1.0): d = 0.25; t = tt(d); return (bp(noise(d), 1200, 8000) * np.exp(-t * 16) * 0.8 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.5) * vel
def timp(f=55, vel=1.0): d = 1.4; t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 1.5 * t)) * np.exp(-t * 2.6) * np.clip(t / 0.004, 0, 1) * vel
def hat(vel=1.0): d = 0.06; t = tt(d); return bp(noise(d), 6000, 12000) * np.exp(-t * 70) * vel * 0.5
def taikoA(vel=1.0): x = thump(0.9, 56, 1.3); n = lp(noise(0.3), 320) * np.exp(-tt(0.3) * 18) * 0.7; x[:len(n)] += n; return x * vel
def anime_section(t0, t1, prog, mode='mystery', vol=1.0, cres=None, **_):
    bar = ABEAT * 4; t = t0; k = 0
    while t < t1 - 0.05:
        ch = CH[prog[k % len(prog)]]; dur = min(bar, t1 - t)
        cv = vol * (1 if cres is None else np.interp(t, [t0, t1], cres))
        root = ch[0]; tones = ch[1:4]
        if mode in ('epic', 'build', 'calm'):        # coro sostenuto
            c = choir([mtof(m) for m in tones], dur, att=0.3 if mode == 'epic' else 0.6, rel=0.6)
            put2(L, R, c, t, (0.22 if mode == 'epic' else 0.16) * cv, -0.2); put2(L, R, c, t + 0.011, 0.14 * cv, 0.3)
        if mode == 'mystery':                         # coro basso e scuro + drone
            c = choir([mtof(m - 12) for m in tones[:2]], dur, att=1.0, rel=1.0, vowel=[(500, 120, 1.0), (900, 140, 0.4), (2400, 250, 0.1)])
            put2(L, R, c, t, 0.2 * cv, 0); put2(L, R, drone(mtof(root - 12), dur + 0.5, 1.0), t, 0.07 * cv, 0)
            if k % 2 == 0: put2(L, R, celesta(mtof(tones[2] + 12), 2.0, 0.7), t + ABEAT, 0.07 * cv, 0.4)
            if k % 2 == 1: put2(L, R, timp(mtof(root - 12 if root > 36 else root), 0.7), t, 0.18 * cv, 0)
        if mode in ('epic', 'build'):                 # archi in ostinato a sedicesimi
            pat = [0, 2, 1, 2, 0, 2, 1, 2, 0, 2, 1, 2, 0, 1, 2, 1] if mode == 'epic' else [0, 1, 2, 1] * 4
            st16 = ABEAT / 4
            for i in range(int(round(dur / st16))):
                m = tones[pat[i % len(pat)]] - (0 if mode == 'epic' else 12)
                put2(L, R, ostin(mtof(m), 1.0 if i % 4 == 0 else 0.65), t + i * st16, 0.12 * cv, np.sin(i * 1.3) * 0.35)
            for i in range(int(round(dur / (ABEAT / 2)))):   # basso pulsante a ottavi
                put2(L, R, ostin(mtof(root), 1.0, 0.25) + lp(ostin(mtof(root - 12), 1.0, 0.25), 400), t + i * ABEAT / 2, 0.16 * cv, 0)
        if mode == 'epic':                            # ottoni + batteria completa
            put2(L, R, brass([mtof(m) for m in [root + 12] + tones[:2]], 1.1), t, 0.3 * cv, -0.15)
            put2(L, R, brass([mtof(m) for m in tones[1:]], 0.5), t + ABEAT * 2.5, 0.18 * cv, 0.2)
            for b in range(4):
                put2(L, R, taikoA(1.0 if b % 2 == 0 else 0.6), t + b * ABEAT, 0.42 * cv, -0.1)
                if b % 2: put2(L, R, snare(), t + b * ABEAT, 0.22 * cv, 0.1)
                put2(L, R, hat(), t + b * ABEAT + ABEAT / 2, 0.14 * cv, 0.4)
            if k % 4 == 3:                            # rullata di tamburi a fine frase
                for i in range(6): put2(L, R, taikoA(0.5 + i * 0.1), t + ABEAT * 2.5 + i * ABEAT / 4, 0.3 * cv, np.sin(i) * 0.4)
        if mode == 'build':                           # timpani + taiko in crescendo
            put2(L, R, timp(mtof(root - 12 if root > 36 else root), 1.0), t, 0.25 * cv, 0)
            put2(L, R, taikoA(0.8), t + ABEAT * 2, 0.3 * cv, 0.1)
            for b in range(8): put2(L, R, hat(0.7), t + b * ABEAT / 2, 0.1 * cv, 0.4)
        if mode == 'calm':                            # arpeggio di celesta luminoso
            for i, m in enumerate([tones[0] + 12, tones[1] + 12, tones[2] + 12, tones[1] + 24]):
                put2(L, R, celesta(mtof(m), 1.4, 0.7), t + i * ABEAT, 0.1 * cv, 0.3)
            put2(L, R, softsynth([mtof(root), mtof(root + 12)], dur, att=0.4, rel=0.8), t, 0.12 * cv, 0)
        t += bar; k += 1
# ------------------------------------------------------------------ strumenti "fantasy" (solo cromia): arpa, flauto, archi morbidi
FBEAT = 60 / 96
def harp(f, vel=1.0, d=1.8):
    t = tt(d); x = np.zeros_like(t)
    for k, (a, dk) in enumerate([(1, 2.2), (0.5, 3.5), (0.28, 5), (0.14, 7), (0.07, 9)], 1):
        x += a * np.sin(2 * np.pi * f * k * 1.0008 ** (k - 1) * t) * np.exp(-t * dk)
    return lp(x * np.clip(t / 0.002, 0, 1), 5000) * vel * 0.5
def flute(f, d=0.6, vel=1.0):
    t = tt(d + 0.15); vib = 1 + 0.006 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - 0.15) / 0.2, 0, 1)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    x = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph)
    x += bp(noise(d + 0.15), f * 0.8, f * 3) * 0.06
    e = np.clip(t / 0.07, 0, 1) * np.clip((d + 0.15 - t) / 0.15, 0, 1)
    return x * e * vel * 0.35
def strings(freqs, d, att=0.6, rel=0.9):
    t = tt(d + rel); e = env_adsr(len(t), att, 2, 0.9, rel, d); x = np.zeros_like(t)
    for f in freqs:
        for det in (-0.07, 0.0, 0.06):
            ff = f * 2 ** (det / 12); ph = 2 * np.pi * np.cumsum(ff * (1 + 0.003 * np.sin(2 * np.pi * 5 * t + det * 40))) / SR + rng.random() * 6.28
            for kk in range(1, 9):
                if ff * kk > 9000: break
                x += np.sin(kk * ph) / kk
    return lp(x * e, 2200) / (len(freqs) * 3) * 0.7
def bell(f, d=1.6, vel=1.0): t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 4)) * np.exp(-t * 2.2) * np.clip(t / 0.002, 0, 1) * vel * 0.4
MEL = rng.integers(0, 3, 400)
def fairy_section(t0, t1, prog, mode='magic', vol=1.0, cres=None, **_):
    bar = FBEAT * 4; t = t0; k = 0
    while t < t1 - 0.05:
        ch = CH[prog[k % len(prog)]]; dur = min(bar, t1 - t)
        cv = vol * (1 if cres is None else np.interp(t, [t0, t1], cres))
        root = ch[0]; tones = ch[1:4]
        # archi morbidi (sempre)
        sv = {'magic': 0.16, 'tender': 0.15, 'mystery': 0.18, 'chase': 0.17, 'grand': 0.24}[mode]
        put2(L, R, strings([mtof(m - (12 if mode == 'mystery' else 0)) for m in tones], dur, att=0.5 if mode != 'mystery' else 1.0), t, sv * cv, -0.15)
        put2(L, R, strings([mtof(root), mtof(root + 12)], dur, att=0.8), t + 0.01, 0.1 * cv, 0.15)
        # arpa
        if mode in ('magic', 'tender', 'grand'):
            arp = [0, 1, 2, 3, 2, 1, 0, 1] if mode != 'tender' else [0, 1, 2, 3]
            step = FBEAT / 2 if mode != 'tender' else FBEAT
            for i in range(int(round(dur / step))):
                m = [tones[0], tones[1], tones[2], tones[0] + 12][arp[i % len(arp)]] + 12
                put2(L, R, harp(mtof(m), 0.9 if i % 2 == 0 else 0.7), t + i * step, 0.2 * cv, np.sin(i * 1.3) * 0.5)
            put2(L, R, harp(mtof(root + 12), 1.0, 2.4), t, 0.2 * cv, 0)
        if mode == 'chase':
            for i in range(int(round(dur / (FBEAT / 4)))):
                m = [tones[0], tones[2], tones[1], tones[2]][i % 4] + 12
                put2(L, R, harp(mtof(m), 0.8 if i % 4 == 0 else 0.55, 0.9), t + i * FBEAT / 4, 0.16 * cv, np.sin(i * 1.7) * 0.5)
            for b in range(4):
                put2(L, R, pizz(mtof(root + (7 if b % 2 else 0)), 1.0, 0.6), t + b * FBEAT, 0.3 * cv, 0)
                put2(L, R, thump(0.4, 70, 0.8), t + b * FBEAT, 0.18 * cv, 0)
                put2(L, R, hat(0.6), t + b * FBEAT + FBEAT / 2, 0.08 * cv, 0.3)
        if mode == 'mystery':
            put2(L, R, drone(mtof(root - 12), dur + 0.5, 1.0), t, 0.06 * cv, 0)
            if k % 2 == 0: put2(L, R, harp(mtof(tones[2] + 12), 0.7, 2.6), t + FBEAT, 0.16 * cv, 0.4)
            if k % 2 == 1: put2(L, R, bell(mtof(tones[1] + 24), 2.0, 0.6), t + FBEAT * 2, 0.12 * cv, -0.4)
        if mode == 'grand':
            put2(L, R, timp(mtof(root - 12 if root > 36 else root), 0.9), t, 0.22 * cv, 0)
            for b in range(8): put2(L, R, thump(0.3, 80, 0.5), t + b * FBEAT / 2, 0.08 * cv, 0)
        # flauto: melodia sugli accordi
        if mode in ('magic', 'tender', 'grand') or (mode == 'mystery' and k % 2 == 1):
            rhythm = [1.5, 0.5, 1, 1] if mode in ('magic', 'grand') else [2, 2] if mode == 'tender' else [3, 1]
            tt0 = t; up = [tones[0] + 12, tones[1] + 12, tones[2] + 12, tones[1] + 24]
            for j, b in enumerate(rhythm):
                if tt0 - t >= dur - 0.05: break
                m = up[(MEL[(k * 4 + j) % 400] + j) % 4]
                put2(L, R, flute(mtof(m), b * FBEAT * 0.92), tt0, (0.13 if mode != 'grand' else 0.16) * cv, 0.2)
                tt0 += b * FBEAT
        t += bar; k += 1
_section_orig = section
# ------------------------------------------------------------------ pianoforte (solo sigilli, scena 8: tema dolce)
PBEAT = 60 / 72
def piano(f, d=1.8, vel=1.0):
    t = tt(d); x = np.zeros(len(t))
    for k in range(1, 7): x += np.sin(2 * np.pi * f * k * t * (1 + 0.0004 * k * k)) * (0.55 ** (k - 1)) * np.exp(-t * (1.0 + k * 0.9))
    x *= np.clip(t / 0.003, 0, 1); n = int(0.01 * SR); x[:n] += bp(noise(0.01), 1500, 6000)[:n] * 0.05
    return x * vel * 0.5
def piano_section(t0, t1, prog, vol=1.0, **_):
    bar = PBEAT * 4; t = t0; k = 0
    MEL = [[2, 1, 0, 1], [2, 2, 1, 0], [0, 1, 2, 3], [2, 1, 1, 0]]
    while t < t1 - 0.05:
        ch = CH[prog[k % len(prog)]]; dur = min(bar, t1 - t); root = ch[0]; tones = ch[1:4] + [ch[1] + 12]
        put2(L, R, strings([mtof(m) for m in tones[:3]], dur, att=1.2, rel=1.2), t, 0.07 * vol, 0)
        for i in range(8):                                   # mano sinistra: arpeggio a ottavi
            m = [root, root + 7, root + 12, root + 16 if root + 16 in ch else root + 15][i % 4] + 12
            if t + i * PBEAT / 2 < t1: put2(L, R, piano(mtof(m), 1.6, 0.55), t + i * PBEAT / 2, 0.22 * vol, -0.25)
        for i, j in enumerate(MEL[k % 4]):                   # mano destra: melodia semplice
            if t + i * PBEAT < t1: put2(L, R, piano(mtof(tones[j] + 12), 2.2, 0.9 if i == 0 else 0.7), t + i * PBEAT, 0.3 * vol, 0.25)
        t += bar; k += 1
# ------------------------------------------------------------------ mistero leggero (solo messaggio): pad, pianoforte rado, xilofono
MBEAT = 60 / 80
def xylo(f, vel=1.0):
    t = tt(0.6); return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 30)) * np.exp(-t * 11) * np.clip(t / 0.002, 0, 1) * vel * 0.5
def mist_section(t0, t1, prog, mode='calm', vol=1.0, cres=None, **_):
    bar = MBEAT * 4; t = t0; k = 0
    while t < t1 - 0.05:
        ch = CH[prog[k % len(prog)]]; dur = min(bar, t1 - t); root = ch[0]; tones = ch[1:4]
        cv = vol * (1 if cres is None else np.interp(t, [t0, t1], cres))
        p = softsynth([mtof(m) for m in tones], dur, att=1.0 if mode != 'comic' else 0.3, rel=1.2, bright=0.15)
        put2(L, R, p, t, (0.13 if mode != 'hush' else 0.09) * cv, -0.25); put2(L, R, p, t + 0.017, 0.11 * cv, 0.25)
        if mode in ('myst', 'tense', 'hush'): put2(L, R, drone(mtof(root - 12), dur + 0.6, 1.0), t, 0.05 * cv, 0)
        if mode == 'myst':                                   # poche note di pianoforte, che restano nell'aria
            for i, j in enumerate([2, 0, 1] if k % 2 == 0 else [1, 2]):
                put2(L, R, piano(mtof(tones[j] + 12), 2.6, 0.7), t + i * MBEAT * (1.5 if k % 2 == 0 else 2), 0.26 * cv, 0.2)
            if k % 2 == 1: put2(L, R, xylo(mtof(tones[2] + 24), 0.6), t + MBEAT * 3.5, 0.1 * cv, -0.4)
        if mode == 'calm':                                   # curiosità: xilofono in arpeggio + basso di pianoforte
            for i in range(8):
                m = [tones[0], tones[1], tones[2], tones[1]][i % 4] + 24
                put2(L, R, xylo(mtof(m), 0.8 if i % 2 == 0 else 0.55), t + i * MBEAT / 2, 0.12 * cv, np.sin(i * 1.3) * 0.4)
            put2(L, R, piano(mtof(root + 12), 2.0, 0.8), t, 0.22 * cv, -0.2); put2(L, R, piano(mtof(root + 19), 1.6, 0.6), t + MBEAT * 2, 0.18 * cv, -0.2)
        if mode == 'comic':                                  # momento buffo: xilofono saltellante e pizzicato
            pat = [0, 2, 1, 2, 0, 2, 3, 2]
            for i in range(8):
                m = [tones[0], tones[1], tones[2], tones[0] + 12][pat[i]] + 24
                put2(L, R, xylo(mtof(m), 0.9 if i % 2 == 0 else 0.6), t + i * MBEAT / 2, 0.15 * cv, np.sin(i * 1.7) * 0.5)
            for b in range(4): put2(L, R, pizz(mtof(root + (7 if b % 2 else 0)), 1.0, 0.5), t + b * MBEAT, 0.26 * cv, 0)
        if mode == 'tense':                                  # pulsazione bassa morbida + una nota alta che resta sospesa
            for b in range(4): put2(L, R, thump(0.5, 52, 0.7 if b % 2 == 0 else 0.45), t + b * MBEAT, 0.12 * cv, 0)
            put2(L, R, piano(mtof(tones[2] + 24), 2.8, 0.6), t + MBEAT * (0.5 if k % 2 else 2.5), 0.17 * cv, 0.35)
            if k % 2 == 1: put2(L, R, piano(mtof(tones[0] + 12), 2.6, 0.7), t + MBEAT * 2, 0.2 * cv, -0.2)
        t += bar; k += 1
def section(t0, t1, prog, **o):
    if EP == 'messaggio' or EP.startswith('fz') or EP[:2] in ('gd', 'pp', 'cu'): return mist_section(t0, t1, prog, **({'mode': 'calm', 'vol': o.get('vol', 0.8), 'cres': o.get('cres')} if 'mode' not in o else o))
    if EP in SIGEPS:
        kd = o.get('kind', 'anime')
        if kd == 'piano': return piano_section(t0, t1, prog, **o)
        if kd == 'fairy': return fairy_section(t0, t1, prog, **o)
        return anime_section(t0, t1, prog, **({'mode': 'calm', 'vol': 0.8} if 'mode' not in o else o))
    if EP == 'cromia': return fairy_section(t0, t1, prog, **({'mode': 'magic', 'vol': 0.8, 'cres': o.get('cres')} if 'mode' not in o else o))
    if EP == 'likea': return anime_section(t0, t1, prog, **({'mode': 'mystery', 'vol': 0.8} if 'mode' not in o else o))
    return _section_orig(t0, t1, prog, **o)

def fx(x, at, g=1.0, pan=0.0): put2(FX_L, FX_R, x, at, g, pan)
def whoosh(d=0.45): t = tt(d); return bp(noise(d), 400, 4000) * np.sin(np.pi * t / d) ** 2 * 0.5
def swish(d=0.35):   # l'ombra si muove: fruscio scuro e morbido
    t = tt(d); return lp(bp(noise(d), 200, 2500), 1800) * np.sin(np.pi * t / d) ** 1.5 * 0.55
def step(soft=1.0): d = 0.12; t = tt(d); return (lp(noise(d), 500) * 2 + np.sin(2 * np.pi * 90 * t)) * np.exp(-t * 40) * 0.5 * soft
def chime(f=1046):   # rintocco dell'orologio
    t = tt(2.2); x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for a, r, k in [(1, 1, 1.6), (0.5, 2.0, 2.6), (0.3, 2.76, 3.5), (0.4, 0.5, 1.2)])
    return x * np.clip(t / 0.003, 0, 1) * 0.35
def jingle():        # campanellino di Briciola
    out = np.zeros(int(0.6 * SR))
    for i in range(5): put(out, celesta(mtof(96 + (i % 2) * 3), 0.4, 0.6), i * 0.05 + rng.random() * 0.02)
    return out
def hiss(d=0.7):
    t = tt(d); return bp(noise(d), 2500, 9000) * np.clip(t / 0.05, 0, 1) * np.exp(-t * 2.5) * 0.45
def click():
    d = 0.05; t = tt(d); return (bp(noise(d), 1500, 7000) * 0.8 + np.sin(2 * np.pi * 2200 * t) * 0.4) * np.exp(-t * 120)
def bass_hit():
    out = np.zeros(int(2.0 * SR)); put(out, thump(1.6, 42, 1.6), 0); put(out, lp(noise(1.0), 150) * np.exp(-tt(1.0) * 4) * 0.8, 0)
    return lp(out, 400)
def sparkle(n=6, base=88):
    out = np.zeros(int(1.4 * SR))
    for i in range(n): put(out, celesta(mtof(base + rng.integers(0, 10)), 0.8, 0.5 + 0.5 * rng.random()), i * 0.06 + rng.random() * 0.03)
    return out
def pop(f=600): d = 0.18; t = tt(d); fr = f * (1 + 2 * np.exp(-t * 40)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 25) * 0.6
def tick(hi=True): d = 0.06; t = tt(d); return (np.sin(2 * np.pi * (3200 if hi else 2400) * t) + bp(noise(d), 2000, 8000) * 0.5) * np.exp(-t * 90)
def flame():          # la lanterna si accende
    d = 1.0; t = tt(d); return lp(noise(d), 900) * np.exp(-t * 3) * 0.9 * np.clip(t / 0.03, 0, 1)
def clink(): d = 0.4; t = tt(d); return (np.sin(2 * np.pi * 2600 * t) + 0.6 * np.sin(2 * np.pi * 3900 * t)) * np.exp(-t * 14) * 0.3


# ------------------------------------------------------------------ musica
for a, b, prog, o in C['sections']: section(a, b, prog, **o)
if EP != 'sigilli':
    d = 3.2; t = tt(d); rs = bp(noise(d), 800, 6000) * (t / d) ** 2 * 0.22 + 0.07 * np.sin(2 * np.pi * np.cumsum(200 + 600 * (t / d) ** 2) / SR) * (t / d) ** 2
    put2(L, R, rs, S0 - d, 1.0, 0)
    i0 = int(S0 * SR); fade = int(0.02 * SR)
    for b in (L, R): b[i0:i0 + fade] *= np.linspace(1, 0, fade); b[i0 + fade:] = 0
    section(S1, DUR, ['Dm', 'Bb', 'F', 'C'], vol=0.8, div=2, cel=True, cres=[0.7, 1.35], bright=0.35)
    j0, j1 = int(S1 * SR), int((S1 + 0.7) * SR)
    for b in (L, R): b[j0:j1] *= np.linspace(0, 1, j1 - j0)
fo = int(0.4 * SR); L[-fo:] *= np.linspace(1, 0.3, fo); R[-fo:] *= np.linspace(1, 0.3, fo)

# ------------------------------------------------------------------ effetti comuni
for i, c in enumerate(C['chimes']): fx(chime(1046 if i < len(C['chimes']) - 1 else 880), c + 0.02, 0.38 if i < len(C['chimes']) - 1 else 0.5, 0.45)
fx(chime(784), S1, 0.55, 0.3)                       # rintocco dopo il silenzio: è il momento della scelta
for w in C['whoosh']: fx(whoosh(0.5), w - 0.1, 0.5)
for s in C['swish_tr']: fx(whoosh(0.35), s - 0.05, 0.3)
t = C['urg'] + 0.2; hi = True
while t < S0 - 0.05: fx(tick(hi), t, 0.22 + 0.15 * (t - C['urg']) / (S0 - C['urg']), -0.3); hi = not hi; t += np.interp(t, [C['urg'], S0], [0.5, 0.2])
ch = C['choice']
if ch:
    fx(whoosh(0.5), ch['split'] - 0.1, 0.5); fx(pop(650), ch['split'] + 0.3, 0.4, -0.4); fx(pop(750), ch['split'] + 0.45, 0.4, 0.4)
    fx(pop(900), ch['ab'], 0.4); fx(pop(700), ch['comments'], 0.35); fx(sparkle(12, 88), ch['final'], 0.4)
def shutter():   # scatto della macchina fotografica
    out = np.zeros(int(0.3 * SR)); put(out, click() * 1.2, 0); put(out, click() * 0.9, 0.07); put(out, lp(noise(0.12), 3000) * np.exp(-tt(0.12) * 30) * 0.4, 0.02); return out

def ding(f=1568): t = tt(1.4); return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t * 6)) * np.exp(-t * 3.5) * np.clip(t / 0.002, 0, 1) * 0.5
def bellring(f0=1760):
    t = tt(2.5); return sum(a * np.sin(2 * np.pi * f0 * r * t) * np.exp(-t * k) for a, r, k in [(1, 1, 2.2), (0.6, 2.76, 3.4), (0.35, 5.4, 5), (0.5, 0.5, 1.6)]) * np.clip(t / 0.002, 0, 1) * 0.3
def creak(d=0.7):
    t = tt(d); f = 180 + 120 * np.sin(2 * np.pi * 3 * t); return bp(noise(d), 300, 1800) * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * t / d) * 0.5
def tock(hi): d = 0.09; t = tt(d); return (np.sin(2 * np.pi * (1500 if hi else 1100) * t) * 0.7 + lp(noise(d), 3000) * 0.5) * np.exp(-t * 60)
def dong(f=196):     # rintocco grande della torre
    t = tt(3.5); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for a, r, k in [(1, 1, 0.9), (0.5, 2.0, 1.4), (0.35, 2.4, 1.8), (0.25, 3.0, 2.4), (0.6, 0.5, 0.7)]) * np.clip(t / 0.004, 0, 1) * 0.5
def rewind(d=1.2):   # nastro che si riavvolge: fruscio + cinguettio che sale e scende veloce
    t = tt(d); f = 900 + 700 * np.sin(2 * np.pi * 7 * t) + 500 * t / d; ch = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25
    return (bp(noise(d), 1500, 6000) * 0.35 + ch) * np.sin(np.pi * t / d) ** 0.5
def flap(): d = 0.09; t = tt(d); return bp(noise(d), 300, 2500) * np.sin(np.pi * t / d) * 0.6
def sand(d=2.0): t = tt(d); return bp(noise(d), 3000, 9000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 13 * t))) * np.sin(np.pi * t / d) * 0.12

if EP == 'g2a':
    fx(sparkle(8, 86), 0.9, 0.35)                                                   # la chiave brilla
    fx(ding(1320), 2.9, 0.35); t = 3.0; hi = True
    while t < 4.4: fx(tock(hi), t, 0.3, -0.2); hi = not hi; t += 0.35               # l'orologio è ripartito
    fx(rewind(1.4), 4.7, 0.4)                                                       # ...ma va all'indietro
    fx(swish(0.6), 7.0, 0.3, 0.2); fx(clink(), 9.05, 0.45); fx(sparkle(6, 88), 9.3, 0.35)
    fx(sparkle(10, 82), 10.4, 0.45); fx(ding(1568), 10.6, 0.35)                     # diventa un ingranaggio
    t = 11.2; hi = True
    while t < 13.3: fx(tock(hi), t, 0.25 + 0.1 * (t - 11.2), 0.2); hi = not hi; t += np.interp(t, [11.2, 13.3], [0.45, 0.2])
    fx(dong(), 14.58, 0.8); fx(dong(), 15.28, 0.8); fx(dong(), 16.8, 0.35); fx(dong(), 18.6, 0.3)   # DONG! DONG!
    for a in (20.9, 21.2, 21.5): fx(pop(500 + (a - 20.9) * 300), a, 0.3, np.sin(a * 5) * 0.5)        # tutti si svegliano
    fx(sparkle(10, 84), 20.9, 0.4); fx(sparkle(6, 90), 22.5, 0.3)
    fx(sparkle(12, 88), 25.0, 0.45); fx(pop(900), 25.1, 0.4); fx(pop(1100), 25.3, 0.35)                # Evviva!
    fx(swish(0.3), 27.5, 0.3); fx(pop(320), 28.0, 0.45); fx(sparkle(5, 92), 28.0, 0.3)                 # gelato nel cono
    t = 29.2
    while t < 31.6: fx(flap(), t, 0.35, -0.5 + (t - 29.2) * 0.4); t += 0.13                          # il piccione vola via
    fx(bass_hit() * 0.35, 34.0, 0.35); fx(pop(560), 35.2, 0.3)                                       # una cosa strana
    fx(rewind(1.0), 37.4, 0.3); fx(bass_hit() * 0.4, 37.6, 0.4)
    for a in (39.5, 40.8, 42.1, 43.4, 44.7, 46.0): fx(rewind(1.4), a, 0.32, np.sin(a) * 0.3)          # la serata si riavvolge
    fx(swish(0.6), 40.0, 0.3)
    t = 41.3
    while t < 42.9: fx(flap(), t, 0.3, 0.5 - (t - 41.3) * 0.5); t += 0.11
    t = 43.0
    while t < 44.8: fx(step(0.6), t, 0.3, -0.2); t += 0.42
    fx(bass_hit() * 0.6, 48.0, 0.55); fx(swish(0.5), 52.6, 0.3); fx(bass_hit() * 0.4, 53.0, 0.4)      # da capo · domani mai
    for a in (55.4, 55.9, 56.5): fx(clink(), a, 0.3, np.sin(a) * 0.4)
    fx(pop(800), 57.3, 0.35); fx(creak(0.8), 58.3, 0.4, 0.2); fx(creak(0.7), 59.2, 0.4, 0.2)         # la chiave non esce
    fx(sparkle(6, 86), 61.4, 0.3); fx(pop(700), 63.3, 0.3); fx(rewind(0.8), 63.8, 0.2); fx(pop(560), 65.1, 0.3)
    fx(swish(0.5), 66.8, 0.3); fx(sparkle(6, 90), 67.4, 0.3)
elif EP == 'g2b':
    fx(bellring(), 0.3, 0.4, 0.3); fx(bellring(), 1.4, 0.3, 0.3)                    # Leo suona la campanella
    fx(bellring(2350), 3.1, 0.3, -0.2); fx(ding(1980), 3.7, 0.25, -0.2)             # qualcuno risponde
    fx(ding(1760), 5.0, 0.2); fx(ding(1980), 5.9, 0.2); fx(sparkle(5, 92), 5.2, 0.25)
    for i, a in enumerate((7.5, 8.0, 8.5)): fx(bellring(1760 - i * 120), a, 0.35 + 0.08 * i)          # tre rintocchi
    fx(creak(0.8), 9.8, 0.45); fx(sparkle(8, 86), 10.0, 0.35)                        # lo sportellino si apre
    t = 11.6
    while t < 12.4: fx(step(0.3), t, 0.25, 0); t += 0.16                              # passettini
    fx(pop(800), 12.8, 0.35); fx(ding(2640), 15.6, 0.2, 0.2)                          # la lente scintilla
    fx(swish(0.4), 17.6, 0.3); fx(sparkle(6, 90), 17.8, 0.3)                          # Buonasera!
    fx(pop(560), 23.4, 0.3); fx(pop(650), 26.3, 0.25, 0.3)
    fx(sparkle(10, 84), 29.4, 0.4); fx(ding(1568), 29.6, 0.3)                          # ingranaggio d'oro
    fx(pop(800), 32.3, 0.35); fx(sparkle(5, 90), 34.4, 0.3)
    fx(sparkle(6, 80), 36.9, 0.3); fx(sand(3.0), 37.0, 0.5); fx(bass_hit() * 0.35, 37.0, 0.35)       # la clessidra
    fx(sand(3.6), 40.0, 0.4)
    fx(sparkle(8, 86), 43.8, 0.3)
    for a in (46.1, 47.6, 49.0): fx(pop(620), a, 0.3); fx(sparkle(6, 88), a + 0.05, 0.3)             # ricordi
    fx(pop(700), 51.0, 0.25, -0.4); fx(pop(760), 51.2, 0.25, 0.4)
    fx(sparkle(10, 80), 54.9, 0.35, 0.3); fx(ding(1320), 57.3, 0.25)                 # il ricordo svanisce · col cuore
    fx(bass_hit() * 0.5, 62.15, 0.45)                                                # manca un minuto
    fx(pop(620), 66.5, 0.25, -0.3); fx(pop(700), 68.6, 0.25, 0.3)
elif EP == 'likea':
    def roar(d=1.4, f0=70, g=1.0):
        t = tt(d); f = f0 * (1 + 0.25 * np.sin(2 * np.pi * 7 * t) + 0.3 * np.sin(np.pi * t / d)); ph = 2 * np.pi * np.cumsum(f) / SR
        x = np.sign(np.sin(ph)) * 0.3 + np.sin(ph * 2) * 0.3 + bp(noise(d), 120, 1800) * 0.9
        return lp(x, 1600) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.6 * (0.7 + 0.3 * np.sin(2 * np.pi * 23 * t)) * 0.6 * g
    def ui(f=1800, d=0.09): t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t * 30) * 0.4
    def thunder(d=3.0): t = tt(d); return (lp(noise(d), 400) * 2.5 * np.exp(-t * 1.2) + bp(noise(d), 800, 5000) * np.exp(-t * 6) * 1.2) * np.clip(t / 0.01, 0, 1) * 0.5
    def crackle(d=1.0): t = tt(d); n = bp(noise(d), 2000, 9000); g = (rng.random(len(t)) > 0.996).astype(float); g = np.convolve(g, np.ones(300), 'same'); return n * np.clip(g, 0, 1) * 0.5
    def rise(d=2.0, f0=200, f1=1400): t = tt(d); f = f0 * (f1 / f0) ** (t / d); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + bp(noise(d), 1000, 7000) * 0.4) * (t / d) ** 2 * 0.5
    def boom(): d = 2.2; t = tt(d); return thump(d, 45, 1.4) + lp(noise(d), 500) * np.exp(-t * 2.5) * 1.6 + bp(noise(d), 600, 6000) * np.exp(-t * 8) * 0.8
    def wind(d): t = tt(d); return lp(noise(d), 450) * np.sin(np.pi * t / d) * 0.5
    def counter(a, b, f0, f1):
        t = a
        while t < b: fx(ui(f0 + (t - a) / (b - a) * (f1 - f0), 0.04), t, 0.22, np.sin(t * 9) * 0.5); t += np.interp(t, [a, b], [0.16, 0.045])
    def levelup(at, n=4):
        for i, m in enumerate([62, 65, 69, 74, 77][:n]): fx(celesta(mtof(m + 12), 1.4, 1.0), at + i * 0.065, 0.38)
        fx(ding(2093), at, 0.45); fx(sparkle(16, 86), at + 0.05, 0.45)
    # 1 · Aetheria
    fx(whoosh(1.0), 0.05, 0.5); fx(boom() * 0.6, 0.15, 0.55); fx(sparkle(10, 84), 0.4, 0.35)      # gancio
    fx(roar(1.3, 150, 0.7), 2.75, 0.45, 0.3)
    for a in (2.65, 3.15, 3.65, 4.15): fx(lp(whoosh(0.5), 900) * 2, a, 0.5, (a - 3.4) * 0.5)      # ali del drago
    fx(flame(), 4.55, 0.55); fx(sparkle(10, 82), 4.6, 0.4)                                       # il cristallo s'infiamma
    fx(clink(), 8.35, 0.7); fx(bass_hit() * 0.6, 8.35, 0.6); fx(bass_hit(), 8.65, 0.6)           # crack: resta spento
    fx(whoosh(0.3), 9.6, 0.5); fx(bass_hit(), 9.7, 0.7)                                          # il mago, zoom
    for a in (13.0, 13.3, 13.7, 14.0): fx(pop(480 + (a - 13) * 250), a, 0.32, -0.5 if a in (13.0, 13.7) else 0.5)   # risate
    # 2 · la foresta
    fx(wind(10.0), 14.4, 0.32)
    t = 14.8
    while t < 16.9: fx(step(0.6), t, 0.35, 0); t += 0.42
    put2(L, R, drone(mtof(26), 4.0, 1.0), 17.0, 0.12, 0); fx(bass_hit() * 0.5, 17.15, 0.5); fx(sparkle(4, 68), 17.2, 0.3)   # gli occhi
    fx(whoosh(0.4), 18.9, 0.4)
    fx(roar(1.7, 60), 20.85, 0.95); fx(boom() * 0.5, 20.9, 0.5)                                   # RUGGITO
    fx(whoosh(0.5), 22.95, 0.65, 0.3); fx(roar(0.7, 82, 0.7), 23.0, 0.5)
    fx(boom(), 24.5, 0.85); fx(thunder(1.0), 24.5, 0.3); fx(rewind(0.8), 24.8, 0.35)              # colpo -> il tempo si ferma
    for i, a in enumerate((25.15, 25.23, 25.31)): fx(ui(1200 + i * 400), a, 0.45)
    fx(ding(1568), 25.4, 0.4); fx(sparkle(8, 90), 25.45, 0.35)                                   # SISTEMA ATTIVATO
    fx(rise(1.0, 300, 1200), 27.2, 0.35); fx(sparkle(12, 80), 28.1, 0.45); fx(ding(1046), 28.15, 0.35)
    for i in range(5): fx(ui(1000 + i * 200), 29.7 + i * 0.15, 0.35)
    fx(pop(560), 33.6, 0.35)
    # 3 · prima missione
    fx(ui(1600), 36.0, 0.45); fx(ui(2000), 36.15, 0.45); fx(ding(1760), 36.3, 0.35); fx(pop(900), 37.6, 0.35)
    fx(roar(1.6, 58), 39.95, 0.8); fx(boom() * 0.4, 40.0, 0.4)
    fx(pop(700), 43.0, 0.35); fx(pop(820), 45.1, 0.45); fx(click(), 45.4, 0.5); fx(click(), 45.65, 0.5)
    counter(45.3, 47.25, 900, 2100); fx(rise(0.8, 400, 2000), 46.5, 0.35); levelup(47.3)          # 100 LIKE!
    fx(ui(1400), 49.2, 0.4); fx(ui(1800), 49.32, 0.4); fx(flame(), 50.4, 0.55)
    fx(rise(0.9, 150, 900), 51.3, 0.5); fx(lp(whoosh(0.6), 1500) * 2, 52.0, 0.65, 0.3)
    fx(boom(), 52.3, 1.0); fx(thunder(1.6), 52.3, 0.4); fx(sparkle(10, 80), 53.0, 0.35)          # ESPLOSIONE
    fx(crackle(2.0), 54.5, 0.3)
    # 4 · colpo di scena
    for a in (57.6, 57.95, 58.3): fx(bass_hit() * 0.5, a, 0.5, (a - 57.95) * 2)
    fx(roar(1.4, 58), 58.1, 0.6, -0.4); fx(roar(1.5, 50), 58.25, 0.85); fx(roar(1.3, 66), 58.4, 0.55, 0.4)
    fx(whoosh(0.3), 59.25, 0.5); fx(bass_hit(), 59.3, 0.7)
    fx(ui(1600), 60.3, 0.45); fx(ui(2000), 60.45, 0.45); fx(ding(1760), 60.6, 0.35); fx(pop(900), 61.85, 0.35)
    fx(bass_hit() * 0.6, 64.25, 0.6)
    for a, f in ((67.8, 900), (68.2, 1100), (69.3, 1300)): fx(pop(f), a, 0.45); fx(sparkle(6, 90), a, 0.3)
    counter(65.5, 71.3, 800, 2200); fx(rise(2.0, 200, 1600), 69.4, 0.45)
    fx(boom() * 0.6, 71.4, 0.6); levelup(71.4, 5)                                                # 500 LIKE
    fx(bass_hit(), 73.4, 0.6); fx(ding(1568), 73.45, 0.4); fx(ui(1400), 74.2, 0.4)
    fx(crackle(2.0), 74.8, 0.55, 0.2); fx(crackle(0.9), 76.8, 0.7, 0.2)
    fx(thunder(3.0), 77.65, 1.0); fx(boom(), 77.65, 0.85)                                         # FULMINE CELESTE
    for a in (78.1, 78.4, 78.7): fx(roar(0.6, 110, 0.5), a, 0.3, np.sin(a * 7))
    # 5 · il mistero
    fx(wind(5.0) * 1.8, 79.8, 0.5); put2(L, R, drone(mtof(26), 20.0, 1.0) + drone(mtof(33), 20.0, 0.6), 80.0, 0.14, 0)
    fx(thunder(2.5) * 0.6, 82.5, 0.5); fx(bass_hit() * 0.6, 82.55, 0.6)
    for a in np.arange(83.9, 85.9, 0.5): fx(ui(880, 0.18), a, 0.35); fx(ui(660, 0.18), a + 0.22, 0.35)   # allarme
    fx(rewind(0.6), 86.0, 0.3)
    t = 86.2
    while t < 87.25: fx(ui(1500 + (t - 86.2) * 700, 0.03), t, 0.2); t += 0.06
    fx(boom(), 87.3, 0.95)                                                                        # 999
    for a in (89.3, 90.1, 90.9): fx(thump(0.5, 50, 1.0), a, 0.7); fx(thump(0.4, 50, 0.6), a + 0.22, 0.6)   # cuore
    fx(bass_hit() * 0.6, 91.45, 0.5); fx(sparkle(6, 64), 91.6, 0.3)
    # 6 · missione impossibile
    fx(ui(1200), 99.3, 0.4); fx(ui(1600), 99.45, 0.4); fx(ding(1318), 99.6, 0.35)
    for a, f in ((101.25, 900), (101.77, 1100), (103.0, 1300)): fx(pop(f), a, 0.4)
    for a, f in ((108.5, 800), (109.6, 1000), (111.85, 1200)): fx(pop(f), a, 0.45)
    for a in (108.9, 109.2, 110.0, 110.3, 112.4, 112.7): fx(click(), a, 0.45)
    fx(rise(1.4, 300, 1500), 113.2, 0.4); fx(sparkle(10, 78), 114.5, 0.4)                       # la luce viola
    for i in range(30): fx(ui(2400, 0.02), 116.5 + i * 0.05, 0.12)
    fx(sparkle(6, 76), 118.2, 0.35)
elif EP == 'like':
    def roar(d=1.4, f0=70, g=1.0):   # ruggito: ringhio grave modulato + soffio
        t = tt(d); f = f0 * (1 + 0.25 * np.sin(2 * np.pi * 7 * t) + 0.3 * np.sin(np.pi * t / d)); ph = 2 * np.pi * np.cumsum(f) / SR
        x = np.sign(np.sin(ph)) * 0.3 + np.sin(ph * 2) * 0.3 + bp(noise(d), 120, 1800) * 0.9
        return lp(x, 1600) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.6 * (0.7 + 0.3 * np.sin(2 * np.pi * 23 * t)) * 0.6 * g
    def ui(f=1800, d=0.09): t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t * 30) * 0.4
    def thunder(d=3.0): t = tt(d); return (lp(noise(d), 400) * 2.5 * np.exp(-t * 1.2) + bp(noise(d), 800, 5000) * np.exp(-t * 6) * 1.2) * np.clip(t / 0.01, 0, 1) * 0.5
    def crackle(d=1.0): t = tt(d); n = bp(noise(d), 2000, 9000); g = (rng.random(len(t)) > 0.996).astype(float); g = np.convolve(g, np.ones(300), 'same'); return n * np.clip(g, 0, 1) * 0.5
    def rise(d=2.0, f0=200, f1=1400): t = tt(d); f = f0 * (f1 / f0) ** (t / d); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + bp(noise(d), 1000, 7000) * 0.4) * (t / d) ** 2 * 0.5
    def boom(): d = 2.2; t = tt(d); return thump(d, 45, 1.4) + lp(noise(d), 500) * np.exp(-t * 2.5) * 1.6 + bp(noise(d), 600, 6000) * np.exp(-t * 8) * 0.8
    def taiko(g=1.0): x = thump(0.8, 58, 1.2) * g; n = lp(noise(0.3), 300) * np.exp(-tt(0.3) * 20) * 0.6 * g; x[:len(n)] += n; return x
    def drone_dark(d, at, g=0.12): put2(L, R, drone(mtof(26), d, 1.0) + drone(mtof(33), d, 0.6), at, g, 0)
    # tamburi epici nelle scene d'azione (nel bus musicale, così si abbassano sotto la voce)
    for a, b, g in [(20.0, 25.0, 0.5), (36.3, 46.8, 0.35), (46.8, 55.8, 0.55), (58.0, 70.2, 0.55), (70.2, 83.5, 0.6), (101.6, 117.0, 0.55)]:
        t = a
        while t < b - 0.1:
            put2(L, R, taiko(), t, g, -0.1); put2(L, R, taiko(0.6), t + 1.2, g, 0.1)
            if g > 0.4: put2(L, R, taiko(0.45), t + 1.95, g, 0.2); put2(L, R, taiko(0.45), t + 2.1, g, -0.2)
            t += 2.4
    # 1 · il regno, il drago, il cristallo
    fx(whoosh(1.2), 0.3, 0.25, 0.4)
    for a in (1.2, 1.75, 2.3, 2.85): fx(lp(whoosh(0.5), 900) * 2, a, 0.45, (a - 2) * 0.4)       # battiti d'ala
    fx(roar(1.2, 150, 0.6), 2.0, 0.35, 0.2)                                               # verso del drago
    fx(flame(), 4.5, 0.45); fx(sparkle(10, 84), 4.55, 0.4)                                # il cristallo s'accende di fuoco
    for a in (7.05, 7.2, 7.32, 7.42): fx(ui(2600, 0.05), a, 0.25)
    fx(clink(), 7.5, 0.6); fx(bass_hit() * 0.6, 7.5, 0.6)                                 # crack: il cristallo si spegne
    fx(bass_hit(), 8.1, 0.7)
    for a in (10.5, 10.8, 11.3, 11.6): fx(pop(500 + (a - 10) * 200), a, 0.3, -0.5 if a in (10.5, 11.3) else 0.5)
    # 2 · la foresta, la creatura, il Sistema
    t = 12.7
    while t < 15.8: fx(step(0.7), t, 0.35, 0); t += 0.28
    fx(lp(noise(20.0), 500) * np.sin(np.pi * tt(20.0) / 20.0) * 0.5, 12.6, 0.25)          # vento nel bosco
    drone_dark(5.0, 15.8); fx(bass_hit() * 0.5, 16.35, 0.5); fx(sparkle(4, 70), 16.4, 0.3)   # occhi nel buio
    fx(whoosh(0.4), 18.1, 0.35)
    fx(roar(1.6, 62), 20.3, 0.9); fx(boom() * 0.5, 20.3, 0.5)                              # RUGGITO
    fx(whoosh(0.5), 22.95, 0.6, 0.3); fx(roar(0.7, 80, 0.7), 23.0, 0.5)
    fx(boom(), 23.8, 0.85); fx(thunder(1.0), 23.8, 0.3)                                    # colpo
    fx(rewind(0.8), 24.6, 0.35)                                                            # il tempo si ferma
    for i, a in enumerate((25.0, 25.08, 25.16)): fx(ui(1200 + i * 400), a, 0.45)
    fx(ding(1568), 25.25, 0.4); fx(sparkle(8, 90), 25.3, 0.35)                             # SISTEMA ATTIVATO
    fx(ui(1400), 26.6, 0.3); fx(rise(1.2, 300, 1200), 26.9, 0.35); fx(sparkle(12, 80), 27.8, 0.45); fx(ding(1046), 28.3, 0.35)
    for i in range(5): fx(ui(1000 + i * 200), 30.1 + i * 0.15, 0.35)                      # statistiche
    for a in (30.9, 31.8, 32.4): fx(ui(2000, 0.06), a, 0.2)
    fx(pop(560), 34.0, 0.35)
    # 3 · prima missione
    fx(ui(1600), 36.4, 0.45); fx(ui(2000), 36.55, 0.45); fx(ding(1760), 36.7, 0.35)        # MISSIONE
    fx(pop(900), 38.3, 0.35); fx(roar(1.2, 55, 0.6), 39.2, 0.5)                            # il mostro si risveglia
    fx(roar(1.6, 60), 41.3, 0.8); fx(boom() * 0.4, 41.4, 0.4)
    fx(pop(800), 45.75, 0.45); fx(click(), 46.2, 0.5); fx(click(), 46.5, 0.5)              # tocca "mi piace"
    t = 46.0
    while t < 48.4: fx(ui(900 + (t - 46) * 500, 0.05), t, 0.25, np.sin(t * 9) * 0.5); t += np.interp(t, [46, 48.4], [0.2, 0.05])   # il contatore sale
    for i, m in enumerate([62, 65, 69, 74]): fx(celesta(mtof(m + 12), 1.4, 1.0), 48.5 + i * 0.07, 0.35)
    fx(rise(0.8, 400, 2000), 47.7, 0.35); fx(ding(2093), 48.5, 0.45); fx(sparkle(16, 88), 48.55, 0.45)   # 100 LIKE!
    fx(ui(1400), 50.0, 0.4); fx(ui(1800), 50.12, 0.4); fx(flame(), 51.6, 0.5)
    fx(rise(1.3, 150, 900), 52.8, 0.45); fx(whoosh(0.4), 53.25, 0.5)                      # carica della palla di fuoco
    fx(lp(whoosh(0.6), 1500) * 2, 54.15, 0.6, 0.3); fx(boom(), 54.6, 0.95); fx(thunder(1.6), 54.6, 0.35)   # ESPLOSIONE
    fx(sparkle(10, 80), 55.2, 0.35)
    # 4 · colpo di scena
    for a in (58.2, 58.6, 59.0): fx(bass_hit() * 0.5, a, 0.5, (a - 58.6) * 2)
    fx(roar(1.4, 58), 59.6, 0.6, -0.4); fx(roar(1.5, 50), 59.75, 0.8); fx(roar(1.3, 66), 59.9, 0.55, 0.4)
    fx(whoosh(0.3), 60.9, 0.5); fx(bass_hit(), 60.95, 0.7)
    fx(ui(1600), 63.0, 0.45); fx(ui(2000), 63.15, 0.45); fx(ding(1760), 63.3, 0.35)
    fx(bass_hit() * 0.6, 67.1, 0.6)
    for a in np.arange(67.4, 70.2, 0.9): fx(thump(0.7, 40, 1.0), a, 0.6)                 # passi dei mostri
    for a, f in ((71.0, 900), (71.7, 1100), (73.2, 1300)): fx(pop(f), a, 0.45); fx(sparkle(6, 90), a, 0.3)
    t = 70.8
    while t < 75.6: fx(ui(800 + (t - 70.8) * 260, 0.04), t, 0.18, np.sin(t * 7) * 0.6); t += np.interp(t, [70.8, 75.6], [0.18, 0.05])
    fx(rise(2.2, 200, 1600), 73.5, 0.45)
    for i, m in enumerate([62, 65, 69, 74, 77]): fx(celesta(mtof(m + 12), 1.4, 1.0), 75.7 + i * 0.06, 0.38)
    fx(boom() * 0.6, 75.7, 0.6); fx(ding(2093), 75.75, 0.45); fx(sparkle(16, 84), 75.8, 0.45)   # LEVEL UP
    fx(bass_hit(), 77.1, 0.6); fx(ding(1568), 77.15, 0.4)
    fx(ui(1400), 77.6, 0.4); fx(crackle(2.4), 78.6, 0.55, 0.2); fx(crackle(0.8), 80.4, 0.7, 0.2)
    fx(thunder(3.0), 81.0, 1.0); fx(boom(), 81.0, 0.8)                                     # FULMINE CELESTE
    for a in (81.4, 81.7, 82.0): fx(roar(0.6, 110, 0.5), a, 0.3, np.sin(a * 7))            # i mostri fuggono
    # 5 · il mistero
    fx(lp(noise(5.0), 350) * np.sin(np.pi * tt(5.0) / 5.0) * 0.9, 83.8, 0.45); drone_dark(18.0, 84.0, 0.16)   # il cielo diventa nero
    fx(rise(1.5, 60, 200) * 1.5, 86.9, 0.5); fx(bass_hit() * 0.6, 87.6, 0.6)
    for a in np.arange(87.0, 89.0, 0.5): fx(ui(880, 0.18), a, 0.35); fx(ui(660, 0.18), a + 0.22, 0.35)   # allarme
    fx(rewind(0.6), 89.1, 0.3)
    t = 89.3
    while t < 90.75: fx(ui(1500 + (t - 89.3) * 600, 0.03), t, 0.2); t += 0.06              # il numero gira
    fx(boom(), 90.8, 0.9)                                                                  # 999
    for a in (92.6, 93.4, 94.2): fx(thump(0.5, 50, 1.0), a, 0.7); fx(thump(0.4, 50, 0.6), a + 0.22, 0.6)   # battito del cuore
    fx(bass_hit() * 0.6, 95.1, 0.5); fx(sparkle(6, 64), 95.3, 0.3)
    # 6 · missione impossibile
    fx(ui(1200), 101.8, 0.4); fx(ui(1600), 101.95, 0.4); fx(ding(1318), 102.1, 0.35)
    for a, f in ((103.2, 900), (103.9, 1100), (104.8, 1300)): fx(pop(f), a, 0.4)
    for a, f in ((108.4, 800), (109.6, 1000), (111.9, 1200)): fx(pop(f), a, 0.45)
    for a in (108.9, 109.25, 110.1, 110.45, 112.5, 112.85): fx(click(), a, 0.45)
    fx(sparkle(8, 86), 110.3, 0.3)
    fx(rise(1.6, 300, 1500), 115.2, 0.4); fx(sparkle(10, 80), 115.6, 0.4)                 # la luce viola
    for i in range(32): fx(ui(2400, 0.02), 117.3 + i * 0.05, 0.12)                           # scrittura "CONTINUA..."
    fx(sparkle(6, 76), 119.1, 0.35)
elif EP == 'chiave':
    def keynote(m, d=1.6):   # ogni chiave canta una nota (glockenspiel + arpa)
        t = tt(d); f = mtof(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 2.2) + 0.5 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 5) + 0.25 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 9)) * np.clip(t / 0.003, 0, 1) * 0.45
    def leonote(d=2.6):      # la nota di Leo: calda, un po' malinconica (La + Do, lenta)
        t = tt(d); x = sum(a * np.sin(2 * np.pi * mtof(m) * t) for a, m in [(1, 57), (0.55, 60), (0.3, 69)]); return x * np.clip(t / 0.08, 0, 1) * np.exp(-t * 1.1) * 0.4
    def hum(d=2.0):          # la chiave vibra e si scalda
        t = tt(d); return (np.sin(2 * np.pi * 110 * t) + 0.5 * np.sin(2 * np.pi * 220 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 14 * t)) * np.sin(np.pi * t / d) * 0.35
    def drop(f=1400): d = 0.25; t = tt(d); fr = f * (1 + 0.8 * np.exp(-t * 30)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 18) * 0.4
    fx(sparkle(5, 90), 1.0, 0.25); fx(keynote(72) * 0.5, 3.6, 0.3, 0.2)             # le chiavi brillano
    fx(sparkle(10, 84), 8.0, 0.4)                                                    # tutti alzano la chiave
    fx(keynote(76), 11.4, 0.5, -0.3); fx(whoosh(1.0), 11.5, 0.35, -0.2)              # Vento: le foglie volano
    for i, a in enumerate((12.4, 12.7, 13.0)): fx(keynote(79), a, 0.5 * 0.55 ** i, (-1) ** i * 0.5)   # Eco: il suono rimbalza
    fx(keynote(81), 13.5, 0.5); fx(sparkle(12, 86), 13.6, 0.35)                      # Colori: fontana arcobaleno
    fx(keynote(84), 15.2, 0.45, 0.3)                                                 # Fuoco Gentile: candele
    for a in (15.2, 15.6, 16.0): fx(flame() * 0.6, a, 0.35, 0.3)
    fx(pop(380), 23.4, 0.25)                                                         # Leo abbassa la testa
    fx(swish(0.4), 24.6, 0.35, 0.3); fx(step(0.4), 24.95, 0.3, 0.3)                  # Fuffi sulla spalla
    t = 28.1
    while t < 30.5: fx(step(0.8), t, 0.35, 0.4 - (t - 28.1) * 0.3); t += 0.21        # il Sindaco arriva di corsa
    fx(pop(520), 30.6, 0.35); fx(pop(820), 30.95, 0.35)                              # braccia in alto · !
    fx(bass_hit() * 0.35, 34.0, 0.35)                                                # la Porta d'Alba è vuota
    t = 34.4; hi = True
    while t < 61.0: fx(tock(hi), t, 0.16 + 0.06 * (t - 34.4) / 26.6, -0.2); hi = not hi; t += 0.75   # tic... tac...
    fx(hum(2.2), 39.4, 0.45); fx(hum(1.6), 41.2, 0.3)                               # la chiave vibra e si scalda
    fx(leonote(), 41.8, 0.55)                                                        # la prima nota della chiave di Leo
    fx(sparkle(8, 86), 43.0, 0.35); fx(sparkle(10, 82), 43.8, 0.35)                  # stella → porta di luce
    fx(click() * 1.6, 45.2, 0.9); fx(keynote(88) * 0.6, 45.22, 0.4); fx(sparkle(14, 90), 45.3, 0.45)   # CLICK!
    fx(creak(0.8), 45.9, 0.3, 0.1); fx(whoosh(0.7), 46.0, 0.35)                      # la porta si apre
    fx(leonote() * 0.8, 47.0, 0.45); fx(sparkle(6, 88), 48.8, 0.3)
    for a, f in ((53.6, 600), (54.4, 700), (55.4, 800)): fx(pop(f), a, 0.28, np.sin(a) * 0.5)   # calzini, ombrelli, giocattoli
    fx(sparkle(8, 84), 56.5, 0.3); fx(pop(500), 58.5, 0.25)
    fx(sparkle(8, 86), 61.4, 0.35, -0.4); fx(sparkle(8, 80), 61.7, 0.3, 0.4)        # due porte
    fx(keynote(76) * 0.6, 64.0, 0.35, -0.3); fx(sparkle(10, 88), 64.1, 0.35, -0.3)   # bagliore d'oro
    for a in (66.5, 67.1, 67.8, 68.4): fx(drop(1500 - (a - 66.5) * 120), a, 0.3, 0.4)   # gocce di pioggia: qualcuno piange
    fx(swish(0.4), 69.6, 0.3); fx(swish(0.3), 72.3, 0.25, -0.4); fx(swish(0.3), 73.0, 0.25, 0.4)
    fx(leonote() * 0.6, 76.9, 0.3); fx(sparkle(6, 88), 83.4, 0.3)
elif EP == 'messaggio':
    def buzz(d=0.45):        # il tablet vibra
        t = tt(d); return lp(np.sin(2 * np.pi * 140 * t) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 9 * t))), 600) * np.sin(np.pi * t / d) * 0.5
    def notif(): out = np.zeros(int(1.6 * SR)); put(out, ding(1568), 0); put(out, ding(2093) * 0.7, 0.09); return out      # "ding" di notifica
    def okding(): out = np.zeros(int(1.8 * SR)); put(out, ding(2349), 0); put(out, ding(3136) * 0.6, 0.07); put(out, sparkle(6, 96) * 0.6, 0.05); return out   # contatore +1
    def crash():             # la tazza si rompe: breve e morbido
        out = np.zeros(int(0.9 * SR)); put(out, lp(noise(0.25), 2500) * np.exp(-tt(0.25) * 22) * 0.6, 0)
        for i in range(6): put(out, clink() * (0.9 - i * 0.12), 0.02 + i * 0.045 + rng.random() * 0.03)
        return out
    def tump(): out = np.zeros(int(1.6 * SR)); put(out, thump(1.2, 48, 1.4), 0); put(out, lp(noise(0.6), 200) * np.exp(-tt(0.6) * 6) * 0.6, 0); return lp(out, 500)   # blackout
    def boing(d=0.5):        # Fuffi contro il vetro
        t = tt(d); f = 260 * (1 + 0.5 * np.exp(-t * 6)) * (1 + 0.08 * np.sin(2 * np.pi * 18 * t)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5) * 0.5
    def squeak(d=0.6): t = tt(d); f = 1400 - 900 * t / d; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) * 0.18
    def dindon(): out = np.zeros(int(3.2 * SR)); put(out, bellring(1319) * 1.4, 0); put(out, bellring(1047) * 1.4, 0.55); return out
    def beat(): out = np.zeros(int(0.5 * SR)); put(out, thump(0.3, 55, 1.0), 0); put(out, thump(0.3, 50, 0.7), 0.16); return lp(out, 300)
    def tap(): d = 0.03; t = tt(d); return (bp(noise(d), 1500, 5000) * 0.5 + np.sin(2 * np.pi * 900 * t) * 0.3) * np.exp(-t * 150)
    def drawer(d=0.5): t = tt(d); return lp(bp(noise(d), 150, 1500), 1200) * np.sin(np.pi * t / d) * 0.5
    for a in (0.5, 5.0, 18.1, 33.7, 37.7, 48.3, 79.0):                 # nuovi messaggi
        fx(buzz(), a, 0.5, -0.1); fx(notif(), a + 0.25, 0.42, 0.1)
    for a in (16.45, 30.05, 44.95, 60.05): fx(okding(), a, 0.5, 0.35)   # AVVERTIMENTI GIUSTI +1
    for i in range(10): fx(tick(i % 2 == 0), 5.55 + i, 0.18 + i * 0.025, 0.2)   # countdown 10…1
    for a in (11.2, 11.6, 12.3): fx(step(0.35), a, 0.3, 0.3)          # Fuffi sale sul tavolo
    fx(swish(0.4), 13.6, 0.3, 0.3); fx(clink() * 0.5, 14.0, 0.25, 0.3)  # la coda sfiora la tazza
    fx(whoosh(0.3), 15.25, 0.25); fx(crash(), 15.45, 0.6, 0.2)
    fx(drawer(), 21.0, 0.4, -0.3); fx(click(), 22.0, 0.5, -0.2)       # cassetto blu · torcia
    t = 23.4
    while t < 25.5: fx(tick(True), t, 0.16, -0.2); t += 0.09         # il tempo vola
    fx(tump(), 25.6, 0.75); fx(click() * 1.3, 26.7, 0.5, -0.2)        # blackout · torcia accesa
    fx(click(), 31.0, 0.35); fx(whoosh(0.4), 31.0, 0.15)   # torna la luce
    for i in range(6): fx(tap(), 31.9 + i * 0.13, 0.35, 0.1)          # Leo scrive "Chi sei?"
    for i in range(3): fx(pop(1100 + i * 120), 33.3 + i * 0.15, 0.12)  # tre puntini
    t = 40.6
    while t < 41.4: fx(step(0.8), t, 0.35, -0.3 + (t - 40.6) * 0.6); t += 0.16   # Leo corre
    fx(thump(0.4, 90, 1.0), 41.45, 0.4); fx(clink(), 41.47, 0.3)       # finestra chiusa
    fx(boing(), 41.75, 0.55, 0.2); fx(squeak(0.7), 42.15, 0.6, 0.2)   # Fuffi picchia e scivola giù
    fx(bass_hit() * 0.3, 53.9, 0.3)                                    # "NON APRIRE"
    t = 48.9; hi = True
    while t < 109.75:                                                   # tic... tac... sempre più veloce
        fx(tock(hi), t, 0.13 + 0.12 * (t - 48.9) / 60.9, -0.2); hi = not hi; t += float(np.interp(t, [48.9, 86.6, 98.0, 109.8], [0.75, 0.6, 0.5, 0.3]))
    fx(dindon(), 58.75, 0.85, 0.1)                                     # DIN-DON
    for i, a in enumerate(np.arange(60.6, 64.9, 0.62)): fx(step(0.35), a, 0.25, -0.2 + i * 0.05)   # in punta di piedi
    fx(creak(0.6), 65.4, 0.25); fx(swish(0.3), 65.9, 0.2)              # lo spioncino
    fx(bass_hit() * 0.35, 66.9, 0.35)                                  # IDENTICO
    fx(buzz(0.6), 78.9, 0.5); fx(bass_hit() * 0.3, 83.5, 0.3)
    fx(pop(500), 87.4, 0.12); fx(pop(420), 89.9, 0.12)                 # Fuffi si siede · abbassa le orecchie
    t = 98.2
    while t < 109.75: fx(beat(), t, 0.4 + 0.25 * (t - 98.2) / 11.6, 0); t += float(np.interp(t, [98.2, 109.8], [0.9, 0.5]))   # battito del cuore
    for a in (104.0, 105.0, 106.0, 107.0, 108.0): fx(swish(0.25), a, 0.2)   # tagli veloci
elif EP.startswith('gd'):
    def tin(): out = np.zeros(int(1.6 * SR)); put(out, ding(2637), 0); put(out, ding(3951) * 0.45, 0.004); put(out, celesta(mtof(100), 0.5, 0.4), 0.01); return out   # il campanellino di Fuffi
    def purr(d=1.6): t = tt(d); return lp(noise(d), 160) * (0.6 + 0.4 * np.sin(2 * np.pi * 24 * t)) * np.sin(np.pi * t / d) * 0.5
    def meow(d=0.75):
        t = tt(d); u = t / d; f = 560 + 340 * np.sin(np.pi * np.clip(u * 1.3, 0, 1)) - 160 * u; ph = 2 * np.pi * np.cumsum(f) / SR
        x = sum(w * np.sin(k * ph) for k, w in [(1, 1), (2, 0.6), (3, 0.35), (4, 0.2), (5, 0.1)])
        return bp(x, 350, 3500) * np.sin(np.pi * u) ** 1.5 * 0.35
    def run(t0, t1, dt=0.16, g=0.3, pan=0.0):
        t = t0
        while t < t1: fx(step(0.8), t, g, pan + np.sin(t * 3) * 0.2); t += dt
    def ticks(t0, t1, dt0, dt1, g=0.16):
        t = t0; hi = True
        while t < t1: fx(tock(hi), t, g, -0.2); hi = not hi; t += float(np.interp(t, [t0, t1], [dt0, dt1]))
    if EP == 'gd1':
        fx(tin(), 2.24, 0.45, 0.15); fx(tin(), 4.3, 0.4, 0.3)                                # "non esiste" · il campanellino nella mano
        fx(bass_hit() * 0.3, 13.48, 0.3)                                                    # il buco nelle foto
        fx(sparkle(5, 82), 17.7, 0.15)                                                      # cuscino ancora caldo
        fx(tin(), 19.95, 0.45, 0.1); fx(tin(), 20.5, 0.3, -0.1); fx(tin(), 20.95, 0.2, 0.1)  # campanellino nel palmo
        fx(tin(), 37.5, 0.45, 0.3); fx(tin(), 37.85, 0.25, 0.3)                              # vibra da solo
        for a in (38.4, 39.7, 41.0, 42.9, 44.3): fx(creak(0.7), a, 0.22, -0.2)               # l'altalena si muove da sola
        fx(purr(1.8), 43.2, 0.32, -0.1); fx(sparkle(8, 88), 43.0, 0.2)                      # trasparente
        for a in (46.3, 47.4, 48.5, 49.6): fx(sparkle(4, 86 + int(a) % 4), a, 0.16, 0.2)    # impronte dorate
        fx(hiss(0.9), 50.8, 0.18)                                                           # svaniscono
        for i, a in enumerate((53.6, 54.2, 54.8)): fx(step(0.7), a, 0.2, 0.25)              # passi lenti del Custode
        fx(flame(), 59.7, 0.35); fx(sparkle(8, 84), 61.18, 0.25)                            # la lanterna blu · luce a forma di gatto
        fx(bass_hit() * 0.45, 62.82, 0.4); fx(swish(0.4), 63.6, 0.25)                       # si gira verso di me
        run(64.3, 66.6, 0.15, 0.24, 0.1)                                                    # scappai
        fx(sparkle(8, 80), 67.0, 0.22); fx(click(), 68.2, 0.3)                              # biglietto sul cuscino
        ticks(45.9, 77.3, 0.8, 0.6, 0.06)                                                    # tic tac dalla seconda metà
        for a in (21.8, 37.4, 45.9, 52.0, 66.8, 77.4): fx(pop(820), a + 0.12, 0.18, -0.6)   # pop al cambio di etichetta
        fx(pop(750), 84.4, 0.25, -0.4); fx(pop(850), 84.55, 0.25, 0.4); fx(pop(700), 85.1, 0.25); fx(sparkle(10, 88), 86.5, 0.3)   # schermata A/B
        fx(bass_hit() * 0.4, 75.78, 0.35)                                                   # "per sempre"
        fx(meow(0.8), 79.1, 0.45, 0.4); fx(meow(0.6), 79.1, 0.06, -0.4)                    # un miagolio lontano
        fx(tin(), 83.85, 0.5, 0.0)                                                          # firma: il dilemma si apre
    else:
        G = C['env']; T, T1, M, W, END = G['T'], G['T1'], G['M'], G['W'], G['END']; NL = G['NL']
        for a in C['labels']: fx(pop(820), a + 0.12, 0.18, -0.6)                            # pop al cambio di etichetta
        fx(pop(750), END + 0.68, 0.25, -0.4); fx(pop(850), END + 0.83, 0.25, 0.4); fx(pop(700), END + 1.38, 0.25); fx(sparkle(10, 88), C['final'], 0.3)   # schermata A/B
        fx(tin(), END + 0.13, 0.5, 0.0)                                                      # firma: il dilemma si apre
        if EP == 'gd2':
            fx(tin(), W(0, 5), 0.4, 0.2)                                                     # "Fuffi"
            for i in range(5): fx(step(0.6), M(1, 0.55) + i * 0.38, 0.14, 0.4)              # qualcuno mi seguiva
            fx(pop(700), T(2) + 0.05, 0.18, 0.3)
            fx(hiss(1.4) * 0.6, T(3) + 1.6, 0.16); fx(creak(0.9), M(3, 0.7), 0.16, -0.3)     # gli scaffali respirano
            for k in (0.3, 0.5, 0.7): fx(swish(0.3), M(4, k), 0.18, 0.2)                    # pagine bianche
            fx(tin(), T1(7) - 0.25, 0.35, 0.3)                                               # "con un campanellino"
            fx(sparkle(8, 84), T(10) + 0.6, 0.22)                                            # la scritta sul muro
            fx(pop(600), T(13) + 0.05, 0.2); fx(flame(), W(14, 4), 0.3); fx(sparkle(10, 86), W(14, 6), 0.25)   # la lanterna d'oro
            fx(bass_hit() * 0.4, T(16) + 0.05, 0.35); fx(creak(1.0), M(16, 0.7), 0.25, -0.3); fx(creak(0.8), M(16, 0.9), 0.2, 0.3)   # il Custode · gli scaffali
            run(T(17), T(18) - 0.3, 0.15, 0.24, 0.1)                                         # corri!
            fx(sparkle(10, 88), T(18) + 0.3, 0.25); fx(meow(0.8), T1(18) + 0.05, 0.45, 0.2) # il miagolio
            fx(sparkle(14, 84), T(19) + 0.2, 0.25)
            fx(tin(), T(21) + 0.25, 0.45, 0.2)                                               # prima lanterna
            fx(bass_hit() * 0.35, M(22, 0.4), 0.3); fx(creak(1.0), M(22, 0.45), 0.22)        # il pavimento si apre
            fx(hiss(0.8), T(24) + 0.5, 0.18)                                                 # sparisce
            ticks(T(10), S0 - 0.1, 0.8, 0.6, 0.05)
        elif EP == 'gd3':
            fx(sparkle(8, 84), T(0) + 0.4, 0.2)
            fx(pop(500), T(2) + 0.05, 0.2, 0.3); fx(pop(800), T(3) + 0.05, 0.18, -0.3)
            fx(swish(0.8), M(4, 0.75), 0.25)                                                 # capovolta
            for k in (0.2, 0.4, 0.6, 0.8): fx(pop(900 + 120 * k), M(5, k), 0.12, k - 0.5)    # nomi che volano
            fx(sparkle(6, 92), T(6) + 0.05, 0.2)                                             # Pip
            fx(creak(0.8), T(8) + 0.4, 0.22, -0.2); fx(creak(0.6), T1(9) - 0.2, 0.2, 0.2); fx(creak(0.6), T1(10) - 0.2, 0.2, -0.2)   # il ponte
            fx(purr(2.0), W(11, 7), 0.4); fx(tin(), T(11) + 0.3, 0.45, 0.2)                  # seconda lanterna · ronron
            fx(pop(650), T(12) + 0.3, 0.14, -0.4); fx(pop(750), T(12) + 0.7, 0.14, 0.4)     # mercato
            fx(tin(), T(13) + 0.1, 0.3, 0.3)
            fx(sparkle(8, 88), T1(15) - 0.1, 0.22)                                           # la promessa
            fx(tin(), T(16) + 0.3, 0.45, 0.2); fx(swish(0.6), T(16) + 0.6, 0.2)              # terza lanterna · l'ombra
            fx(bass_hit() * 0.4, M(17, 0.85), 0.35); fx(hiss(0.9), M(17, 0.85), 0.18)        # la lanterna spenta
            fx(bass_hit() * 0.3, T(18) + 0.05, 0.25)                                         # tu chi sei?
            fx(sparkle(8, 80), T(20) + 0.4, 0.22); fx(click(), T(21) + 0.1, 0.25)           # la scritta sul quaderno
            for i in range(3): fx(step(0.6), M(22, 0.45) + i * 0.5, 0.12, 0.5)               # il Custode, lontano
            ticks(T(17), S0 - 0.1, 0.8, 0.55, 0.05)
        elif EP == 'gd4':
            fx(pop(600), T1(1) - 0.4, 0.15)                                                  # la mano
            fx(sparkle(12, 84), T(3) + 0.3, 0.25); fx(sparkle(8, 90), M(3, 0.7), 0.2)        # la torre
            fx(hiss(1.0) * 0.5, T(4) + 0.4, 0.2, 0.2); fx(click(), T1(4) - 0.1, 0.22)        # il tè
            fx(swish(1.0), T(7) + 0.4, 0.25); fx(sparkle(8, 80), T(7) + 0.6, 0.2)           # flashback
            fx(hiss(0.35), M(8, 0.75), 0.35, 0.2)                                            # il disegno strappato
            fx(bass_hit() * 0.4, T(9) + 0.05, 0.35)                                          # l'urlo
            fx(creak(0.8), M(10, 0.75), 0.25, 0.3)                                           # la finestra
            fx(tin(), T1(10) + 0.1, 0.18, -0.4)                                              # il campanellino si muove da solo
            fx(bass_hit() * 0.35, T(11) + 0.05, 0.3)                                         # ero stato io
            fx(sparkle(10, 86), T(12) + 0.2, 0.22)                                           # Mia ricorda
            fx(flame(), T(16) + 0.1, 0.3); fx(tin(), T(16) + 0.3, 0.45, 0.2); fx(sparkle(12, 88), T(16) + 0.35, 0.25)   # quarta lanterna
            fx(dong(196), M(18, 0.8), 0.45)                                                  # 17:50
            ticks(T(14), S0 - 0.1, 0.8, 0.5, 0.05)
        elif EP == 'gd5':
            fx(dong(196), T(1) + 0.6, 0.35)                                                  # la torre della piazza
            fx(pop(700), T(2) + 0.05, 0.15)
            fx(pop(800), T(4) + 0.05, 0.15, 0.3); fx(sparkle(5, 92), T(5) + 0.05, 0.18, -0.3)
            fx(dong(196), M(6, 0.75), 0.5)                                                   # 17:55
            ticks(T(6), T(9) - 0.1, 0.7, 0.45, 0.07)
            fx(flame(), T(9) + 0.2, 0.3); fx(tin(), T(9) + 0.35, 0.5, 0.0); fx(sparkle(14, 88), T(9) + 0.4, 0.3)   # quinta lanterna
            fx(whoosh(0.8), T(10) + 0.4, 0.3); fx(sparkle(12, 84), M(10, 0.7), 0.25)        # le lanterne volano
            fx(meow(0.8), W(11, 1), 0.35, -0.2); fx(purr(1.4), W(11, 3), 0.35); fx(swish(0.5), W(11, 4), 0.2); fx(tin(), W(11, 6), 0.35, 0.2); fx(sparkle(12, 90), W(11, 9), 0.3)
            fx(pop(500), M(11, 0.75) + 0.8, 0.2)                                             # Fuffi atterra
            fx(meow(0.6), T1(12) + 0.1, 0.4, 0.3)
            fx(swish(0.4), T(15) + 0.3, 0.2)                                                 # il cappello
            fx(sparkle(8, 86), T(17) + 0.4, 0.22); fx(pop(500), M(17) - 0.1, 0.2, 0.3)      # lanterna gialla · Fuffi sulla spalla
            for i in range(4): fx(step(0.6), T(18) + 0.2 + i * 0.5, 0.12 - i * 0.02, 0.4)    # il Custode se ne va
            fx(tin(), M(18) + 0.6, 0.35, 0.0); fx(sparkle(10, 88), T1(18) + 0.5, 0.3)        # FINE DELLA STAGIONE 1
elif EP.startswith('pp'):
    # firma sonora della serie di Pip: la goccia "plin" (sostituisce il "tin" di Fuffi)
    def plin(f=1975): t = tt(1.2); fr = f * (1 + 0.5 * np.exp(-t * 30)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 6) * np.clip(t / 0.002, 0, 1) * 0.45
    def goccia(): out = np.zeros(int(2.0 * SR)); put(out, plin(1568), 0); put(out, plin(2349) * 0.6, 0.09); put(out, sparkle(8, 94) * 0.6, 0.12); return out   # +1 goccia
    def wind(d=2.0, g=1.0): t = tt(d); return bp(noise(d), 250, 1400) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t + 1)) * np.sin(np.pi * t / d) ** 2 * 0.35 * g
    def rainfx(d=3.0): t = tt(d); x = bp(noise(d), 2500, 9000) * 0.18; return x * np.clip(np.minimum(t, d - t) / 0.5, 0, 1)
    def rumble(d=2.0): t = tt(d); return lp(noise(d), 120) * np.sin(np.pi * t / d) * 0.9
    def drops(t0, t1, n=8, g=0.12):
        for a in np.linspace(t0, t1, n): fx(plin(1400 + 900 * rng.random()) * 0.5, a + rng.random() * 0.1, g, rng.random() * 1.2 - 0.6)
    def run(t0, t1, dt=0.16, g=0.3, pan=0.0):
        t = t0
        while t < t1: fx(step(0.8), t, g, pan + np.sin(t * 3) * 0.2); t += dt
    G = C['env']; T, T1, M, W, END = G['T'], G['T1'], G['M'], G['W'], G['END']; NL = G['NL']
    for a in C['labels']: fx(pop(820), a + 0.12, 0.18, -0.6)                                # pop al cambio di etichetta
    fx(pop(750), END + 0.68, 0.25, -0.4); fx(pop(850), END + 0.83, 0.25, 0.4); fx(pop(700), END + 1.38, 0.25); fx(sparkle(10, 88), C['final'], 0.3)   # schermata A/B
    fx(plin(), END + 0.13, 0.5, 0.0)                                                         # firma: il dilemma si apre
    if EP == 'pp1':
        fx(sparkle(6, 90), T(0) + 0.3, 0.2)
        fx(wind(2.0, 0.8), T(4) + 0.2, 0.4, 0.3)                                            # il vento porta via la voce
        fx(rainfx(T(8) - T(5)), T(5) - 0.2, 0.5); drops(T(5) + 0.4, T(7) - 0.4, 14, 0.1)    # la pioggia sul vetro
        fx(sparkle(8, 84), T(6) + 0.5, 0.2)
        fx(plin(1760), M(7, 0.6), 0.35)                                                      # la goccia d'argento (solo un'idea)
        for i in range(8): fx(step(0.5), T(8) + 0.3 + i * 0.33, 0.12, -0.3 + i * 0.08)       # la scala
        fx(pop(600), T(10) + 0.1, 0.15)
        fx(wind(1.6, 0.5), T(11) + 0.2, 0.25)
        fx(bell(2637, 1.4, 0.9), T(12) + 0.3, 0.35); fx(bell(2637, 1.2, 0.6), T(12) + 0.8, 0.25)   # il campanellino
        fx(flame(), T(14) + 0.7, 0.25); fx(sparkle(10, 86), T(14) + 1.0, 0.22)                # lanterna gialla
        fx(sparkle(8, 88), M(17, 0.4), 0.2)                                                  # ponte delle parole
        fx(plin(2093), T(18) + 1.0, 0.3); fx(sparkle(6, 92), T(18) + 1.1, 0.18)              # quasi una goccia...
        fx(hiss(0.8), T(19) + 0.3, 0.15)                                                     # ...si sciolse
        fx(wind(3.5, 0.9), T(21) + 0.1, 0.3, 0.4)
    elif EP == 'pp2':
        fx(sparkle(6, 90), T(0) + 0.3, 0.2)
        for i in range(6): fx(step(0.6), T(1) + 0.3 + i * 0.3, 0.12, 0.3 - i * 0.1)            # in classe
        fx(swish(0.5), T(4) + 0.8, 0.2, -0.3)                                                # gli passavo attraverso
        fx(sparkle(8, 92), T(5) + 0.05, 0.12)                                                # brivido di freddo
        fx(pop(900), T(7) + 1.3, 0.25); fx(sparkle(5, 96), T(7) + 1.35, 0.18)                # l'idea
        fx(rainfx(T(10) + 1.5 - T(8) - 1.0), T(8) + 1.0, 0.45); drops(T(8) + 1.0, T1(10), 16, 0.08)   # pioggia solo sulla sua testa
        fx(goccia(), T(12) + 1.9, 0.45, 0.2)                                                 # PRIMA GOCCIA
        fx(sparkle(6, 90), T(12) + 0.5, 0.15)
        fx(creak(0.6), T(13) + 0.6, 0.3, -0.3); fx(creak(0.5), T(13) + 0.8, 0.25, 0.3); fx(wind(3.0, 1.1), T(13) + 0.7, 0.45)   # finestre spalancate
        fx(whoosh(0.9), T(14) - 0.2, 0.35); fx(wind(4.0, 1.0), T(14) + 0.5, 0.35, 0.2)      # il vortice di foglie
        fx(wind(2.0, 0.7), T(16) + 0.3, 0.3); fx(whoosh(0.6), M(16, 0.55), 0.4); fx(sparkle(10, 84), M(16, 0.65), 0.2)   # soffiò via un pezzetto
        fx(hiss(0.9), T(17) + 0.3, 0.12)
        fx(whoosh(0.8), T(18) - 0.2, 0.3); fx(wind(3.0, 0.8), T(18) + 0.2, 0.3, 0.5)
        for i in range(4): fx(plin(1200 - i * 120) * 0.6, T(19) + 0.6 + i * 0.3, 0.18)        # quattro gocce
    elif EP == 'pp3':
        for i in range(8): fx(step(0.6), T(1) + 0.2 + i * 0.3, 0.12, -0.3 + i * 0.08)        # su per la collina
        fx(wind(4.0, 0.9), T(2) - 0.2, 0.35); fx(whoosh(0.7), T(2) + 0.6, 0.25)              # il vento gioca
        for k in (0.2, 0.4, 0.6): fx(pop(700 + 200 * k), M(3, k), 0.14, k - 0.4)
        fx(swish(0.6), M(3, 0.78), 0.3, 0.4); fx(sparkle(6, 90), T1(3), 0.18)                # l'aquilone scende
        fx(sparkle(8, 86), T(4) + 0.5, 0.2)
        fx(sparkle(6, 92), T(6) + 0.4, 0.18)                                                 # il ricordo di Mia
        fx(goccia(), T(7) + 0.35, 0.45, 0.2)                                                 # SECONDA GOCCIA
        fx(whoosh(0.9), T(8) - 0.2, 0.35); fx(wind(2.5, 0.8), T(8) + 0.3, 0.3)
        drops(T(9) + 1.0, T(9) + 4.0, 6, 0.08)                                               # geranio bagnato
        fx(sparkle(8, 88), T(11) + 0.6, 0.2); drops(T(11) + 0.8, T1(11), 6, 0.07)
        fx(goccia(), T(12) + 0.25, 0.45, -0.2)                                               # TERZA GOCCIA
        fx(wind(1.4, 0.6), T(13) + 0.1, 0.3); fx(hiss(0.6), T(13) + 1.0, 0.1)               # il vento si ferma
        for i in range(6): fx(swish(0.25), M(13, 0.75) + i * 0.22, 0.14, -0.5 + i * 0.2)      # foglie che scrivono
        fx(bass_hit() * 0.35, T(14) + 0.05, 0.3)                                             # il segreto
        fx(swish(0.4), T(15) + 0.2, 0.18)
    elif EP == 'pp4':
        for i in range(4): fx(swish(0.25), 0.4 + i * 0.25, 0.1, -0.4 + i * 0.25)                 # le foglie del segreto
        fx(rumble(2.4), T(3) + 0.6, 0.35); fx(rumble(2.0), M(3, 0.6), 0.3); fx(rainfx(3.0), T(3) + 1.0, 0.35)   # temporali (morbidi, mai spaventosi)
        for i in range(4): fx(plin(2600 + i * 150) * 0.5, T(4) + 0.6 + i * 0.6, 0.15)         # gocce piccolissime
        fx(wind(3.0, 0.7), T(6) + 0.2, 0.3, 0.3)
        fx(wind(2.5, 0.9), T(7), 0.35); fx(hiss(1.2), T(7) + 0.5, 0.12)                      # il vento mi accontentò
        fx(rainfx(T1(9) - M(9, 0.4)), M(9, 0.4), 0.35); drops(T(10) + 0.3, T1(10), 8, 0.08)  # le lacrime della mamma
        fx(wind(2.0, 0.7), T(11) + 0.1, 0.3); fx(sparkle(12, 86), T(11) + 1.3, 0.22); fx(sparkle(8, 92), T1(11) - 0.2, 0.2)   # il pezzetto torna
        fx(sparkle(6, 84), M(13, 0.6), 0.2)                                                  # il nome
        fx(goccia(), T(15) + 0.3, 0.45, 0.0)                                                 # QUARTA GOCCIA
        fx(wind(3.0, 0.6), T(18) + 0.2, 0.25, 0.4)
    elif EP == 'pp5':
        fx(sparkle(6, 90), T(0) + 0.3, 0.2)
        for i in range(10): fx(step(0.5), T(1) + 0.4 + i * 0.25, 0.08, -0.6 + i * 0.13)        # tutta Aurora sulla collina
        fx(pop(600), W(2, 4), 0.2); fx(pop(700), W(2, 5), 0.2); fx(pop(850), W(2, 6), 0.25)   # uno, due, tre!
        for i in range(10): fx(swish(0.3), T(3) + 0.1 + i * 0.35, 0.12, -0.6 + (i % 5) * 0.3)  # cento aquiloni
        fx(wind(4.0, 1.1), T(4) - 0.1, 0.45); fx(wind(3.0, 1.2), T(5), 0.4, -0.3)            # il vento forte
        fx(whoosh(0.9), T(7) + 0.3, 0.3); fx(wind(5.0, 0.6), T(7) + 0.6, 0.3); fx(sparkle(10, 84), M(7, 0.8), 0.2)   # il Vento mi porta su
        fx(sparkle(14, 88), T(8) + 0.2, 0.3)                                                 # fino a lei
        fx(sparkle(10, 90), T(11) + 1.3, 0.25); fx(pop(500), T(11) + 1.6, 0.18)             # nel suo posticino
        fx(goccia(), T(12) + 0.3, 0.5, 0.0)                                                  # QUINTA GOCCIA
        drops(T(13) + 0.6, T1(13), 10, 0.08)                                                 # lacrime di felicità
        fx(sparkle(16, 84), T(14) + 0.6, 0.3); fx(sparkle(12, 92), T1(14) - 0.3, 0.25)       # l'arcobaleno
        fx(sparkle(10, 88), T(17) + 0.3, 0.25)
        drops(T(18) + 0.2, T1(18), 8, 0.07)                                                  # quando piove piano
        fx(plin(1568), T1(18) + 0.3, 0.4); fx(sparkle(10, 88), T1(18) + 0.4, 0.3)             # FINE
elif EP.startswith('cu'):
    # serie del Custode: firma = il "tin" del campanellino; ogni ricordo = "ding" + lanterna gialla che si accende; neve = fruscio ovattato
    def tin(): out = np.zeros(int(1.6 * SR)); put(out, ding(2637), 0); put(out, ding(3951) * 0.45, 0.004); put(out, celesta(mtof(100), 0.5, 0.4), 0.01); return out
    def ricordo(): out = np.zeros(int(2.2 * SR)); put(out, ding(1568), 0); put(out, ding(2349) * 0.6, 0.08); put(out, flame() * 0.6, 0.15); put(out, sparkle(10, 88) * 0.6, 0.2); return out
    def snowfx(d=3.0, g=1.0): t = tt(d); return lp(bp(noise(d), 300, 2500), 1800) * 0.12 * np.clip(np.minimum(t, d - t) / 0.8, 0, 1) * g
    def wind(d=2.0, g=1.0): t = tt(d); return bp(noise(d), 250, 1400) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t + 1)) * np.sin(np.pi * t / d) ** 2 * 0.3 * g
    def carillon(t0, notes, dt=0.32, g=0.16):
        for i, m in enumerate(notes): fx(celesta(mtof(m), 1.0, 0.7), t0 + i * dt, g, 0.2 * np.sin(i))
    def steps(t0, n, dt=0.32, g=0.12, pan=0.0):
        for i in range(n): fx(step(0.6), t0 + i * dt, g, pan + 0.05 * i)
    def meow(d=0.75):
        t = tt(d); u = t / d; f = 560 + 340 * np.sin(np.pi * np.clip(u * 1.3, 0, 1)) - 160 * u; ph = 2 * np.pi * np.cumsum(f) / SR
        x = sum(w * np.sin(k * ph) for k, w in [(1, 1), (2, 0.6), (3, 0.35), (4, 0.2), (5, 0.1)])
        return bp(x, 350, 3500) * np.sin(np.pi * u) ** 1.5 * 0.35
    G = C['env']; T, T1, M, W, END = G['T'], G['T1'], G['M'], G['W'], G['END']; NL = G['NL']
    for a in C['labels']: fx(pop(820), a + 0.12, 0.18, -0.6)                                # pop al cambio di etichetta
    fx(pop(750), END + 0.68, 0.25, -0.4); fx(pop(850), END + 0.83, 0.25, 0.4); fx(pop(700), END + 1.38, 0.25); fx(sparkle(10, 88), C['final'], 0.3)   # schermata A/B
    fx(tin(), END + 0.13, 0.45, 0.0)                                                         # firma: il dilemma si apre
    if EP == 'cu1':
        fx(tin(), T(0) + 0.6, 0.35, 0.2); fx(sparkle(6, 82), M(0, 0.5), 0.15)
        fx(sparkle(5, 90), T(1) + 2.0, 0.15); fx(clink(), T(1) + 2.2, 0.25); fx(clink(), T(1) + 2.5, 0.2)   # la lanterna trema
        fx(sparkle(10, 86), T(2) + 1.2, 0.22)                                                # la scritta sul vetro
        steps(T(4) + 0.2, 9, 0.24, 0.14, -0.3)                                               # corsi in piazza
        fx(swish(0.6), T(5) + 0.3, 0.18)                                                     # quasi trasparente
        fx(hiss(0.8), T(7) + 1.4, 0.08)
        fx(wind(2.4, 0.6), T(10) + 0.2, 0.25, 0.3)
        fx(pop(500), T(11) + 0.15, 0.2); steps(T(11) + 0.7, 10, 0.15, 0.1, 0.2)              # Fuffi salta giù e corre
        fx(sparkle(6, 78), M(12, 0.6), 0.15)
        fx(sparkle(8, 92), T(13) + 0.25, 0.2)                                                # la E si illumina
        fx(ricordo(), T(14) + 0.3, 0.5, 0.25)                                                # PRIMO RICORDO
        fx(flame(), T(15) + 0.4, 0.2)                                                        # il lampione si accende
        fx(tin(), M(16, 0.55) + 0.1, 0.45, 0.1); fx(tin(), M(16, 0.55) + 0.7, 0.3, 0.1)       # il campanellino
        fx(swish(0.9), T(18) + 0.5, 0.25); fx(sparkle(8, 84), T(18) + 1.0, 0.15)             # sparì
    elif EP == 'cu2':
        fx(tin(), T(0) + 0.4, 0.3, 0.2)
        steps(T(1) + 0.3, 12, 0.3, 0.12, -0.4)                                               # giù per le scale dell'archivio
        fx(hiss(1.0), T(2) + 0.6, 0.15); fx(pop(400), T(2) + 0.7, 0.15)                     # la polvere
        for i in range(5): fx(thump(0.3, 140, 0.6), T(4) + 0.3 + i * 0.4, 0.12, -0.4 + i * 0.2)   # scatole sul tavolo
        fx(swish(0.4), M(4, 0.55) + 0.1, 0.2)                                                # la cartella
        fx(shutter() * 0.5, T(5) + 0.3, 0.2); fx(sparkle(6, 80), T(5) + 0.8, 0.15)          # la foto
        fx(tin(), T(7) + 1.0, 0.25, 0.3)                                                     # "ha un campanellino!"
        fx(sparkle(6, 76), M(10, 0.6), 0.12)                                                 # il nome sbiadito
        fx(ricordo(), T(11) + 0.3, 0.5, 0.25)                                                # SECONDO RICORDO
        for i in range(4): fx(click(), T(12) + 0.2 + i * 0.18, 0.12, 0.2)                     # le luci tremano
        fx(swish(0.7), T(13) + 0.1, 0.2)
        fx(hiss(0.8), T(17) + 0.3, 0.08)
        for i in range(3): fx(tin(), T(18) + 2.2 + i * 0.7, 0.42, 0.1 * (i - 1))               # tre volte, da solo
        fx(sparkle(8, 88), T(19) + 0.7, 0.2)
    elif EP == 'cu4':
        fx(tin(), T(0) + 0.4, 0.3, 0.2)
        steps(T(1) + 0.2, 8, 0.3, 0.12, -0.3)
        fx(sparkle(6, 84), T(2) + 0.3, 0.15)
        fx(whoosh(0.9), T(3) + 1.0, 0.3); fx(snowfx(T(12) - T(3) - 1.5), T(3) + 1.5, 0.45)   # la neve del ricordo
        carillon(T(4) + 0.2, [76, 79, 83, 81, 79, 76, 74, 76], 0.38, 0.14)                   # carillon del flashback
        fx(flame(), M(4, 0.6), 0.2)                                                          # il lampione si accende
        fx(meow(), T(5) + 0.4, 0.25, 0.4); steps(M(5, 0.5), 8, 0.22, 0.1, 0.2)               # Mimì scappa, io la seguo
        fx(wind(2.0, 0.6), T(6) + 0.2, 0.2)
        fx(sparkle(10, 80), T(7) + 0.3, 0.2); fx(whoosh(0.8), M(7, 0.5) - 0.1, 0.25)          # la luce azzurra
        fx(meow(0.6), T(8) + 0.6, 0.2, 0.3); fx(sparkle(6, 90), M(8, 0.6), 0.15)              # la porticina
        fx(tin(), M(9, 0.6) + 0.1, 0.45)                                                     # il campanellino per Rosa
        fx(sparkle(8, 84), T(10) + 1.2, 0.18)
        fx(swish(1.0), T(11) + 0.5, 0.2); fx(hiss(1.0), T(11) + 1.0, 0.06)                   # tutti si dimenticarono
        fx(whoosh(0.6), T(12) - 0.1, 0.3); fx(pop(600), T(12) + 1.3, 0.2)
        fx(tin(), M(13, 0.55) + 0.1, 0.45, 0.1)                                              # il campanellino di Fuffi
        fx(ricordo(), T(14) + 0.3, 0.5, 0.25)                                                # QUARTO RICORDO
        fx(hiss(0.8), T(15) + 0.3, 0.08)
        fx(snowfx(T1(17) - T(16) + 0.5, 1.2), T(16) - 0.25, 0.5); fx(wind(3.0, 0.5), T(16) + 0.2, 0.2)   # la prima neve
        fx(chime(880), T(17) + 1.6, 0.35, 0.2)                                               # le cinque
    elif EP == 'cu3':
        fx(tin(), T(0) + 0.4, 0.4, 0.2); fx(tin(), T(0) + 1.4, 0.25, 0.3)                   # il campanellino ci ha portati a casa
        for i in range(6): fx(creak(0.4), T(1) + 0.4 + i * 0.5, 0.12 + 0.03 * (i % 2), -0.3 + i * 0.1)   # la scala che scricchiola
        fx(creak(0.7), T(2) + 1.3, 0.3, 0.3)                                                 # "se scricchiola…"
        fx(clink(), M(3, 0.5) + 0.2, 0.25)                                                   # la scatola di latta
        fx(creak(0.5), T(4) + 0.1, 0.2); fx(clink(), T(4) + 0.4, 0.3); fx(sparkle(6, 84), T(4) + 0.8, 0.15)   # il coperchio
        fx(pop(800), T(5) + 0.7, 0.15); fx(sparkle(6, 80), T(5) + 0.8, 0.15)                 # la foto nella bolla
        fx(swish(0.5), T(6) + 0.2, 0.18)                                                     # il disegno
        fx(sparkle(5, 88), T(7) + 0.8, 0.12)                                                 # la firma
        for i in range(3): fx(creak(0.4), T(8) - 0.9 + i * 0.3, 0.2, 0.4)                    # arriva la nonna
        fx(snowfx(T1(11) - M(11, 0.5) + 0.5, 0.8), M(11, 0.5) - 0.2, 0.4)                    # la notte di neve
        fx(ricordo(), T(13) + 0.3, 0.5, 0.25)                                                # TERZO RICORDO
        fx(sparkle(10, 78), T(14) + 1.0, 0.18)                                               # la luce azzurra alla finestra
        fx(celesta(mtof(88), 1.2, 0.6), M(15, 0.65), 0.2)                                     # la lacrima
        fx(swish(0.9), M(17, 0.45), 0.2); fx(sparkle(6, 76), M(17, 0.55), 0.12)               # sparì nella notte
        fx(hiss(0.8), T(18) + 0.3, 0.08)
    elif EP == 'cu5':
        fx(tin(), T(0) + 0.4, 0.3, 0.2)
        fx(snowfx(T(10) - T(1) + 1.0, 1.1), T(1) - 0.2, 0.5); fx(wind(3.0, 0.6), T(1) + 0.3, 0.25, 0.3)   # la neve sulla piazza
        for i in range(6): fx(step(0.5), T(2) - 1.2 + i * 0.3, 0.08, -0.4 + i * 0.1)           # passi nella neve
        fx(hiss(0.8), T(4) + 1.4, 0.08)                                                      # quasi spenta
        fx(swish(0.6), T(5) + 0.6, 0.2); fx(sparkle(6, 80), T1(5), 0.15)                      # si tolse il cappello
        steps(T(7) + 0.2, 8, 0.15, 0.08, 0.2)                                                # Fuffi corre
        fx(tin(), M(7, 0.55) + 0.1, 0.5); fx(tin(), M(7, 0.55) + 0.6, 0.3)                    # tin
        fx(sparkle(12, 86), T(9) + 0.7, 0.22)                                                # il nome
        g = M(10, 0.72); fx(flame(), g, 0.3); fx(sparkle(16, 84), g + 0.1, 0.3); fx(bass_hit() * 0.25, g, 0.25)   # la lanterna d'oro
        for i in range(4): fx(flame(), T(11) + 0.4 + i * (T1(11) - T(11) - 0.6) / 4, 0.2, -0.6 + i * 0.4); fx(ding(2093 + 200 * i) * 0.6, T(11) + 0.45 + i * (T1(11) - T(11) - 0.6) / 4, 0.18, -0.6 + i * 0.4)   # tutti i lampioni
        fx(ricordo(), T(13) + 0.2, 0.55, 0.25)                                               # QUINTO RICORDO
        fx(sparkle(8, 88), T(16) + 1.5, 0.15)                                                # il tè della domenica
        fx(whoosh(0.6), T(17) - 0.35, 0.25); fx(clink(), T(17) + 0.8, 0.2); fx(clink(), T(17) + 1.1, 0.15)   # tazzine
        fx(sparkle(10, 90), T(18) + 2.5, 0.25); fx(tin(), T1(18) - 0.1, 0.4)                  # impronte dorate · FINE
elif EP.startswith('fz'):
    def okding(): out = np.zeros(int(1.8 * SR)); put(out, ding(2349), 0); put(out, ding(3136) * 0.6, 0.07); put(out, sparkle(6, 96) * 0.6, 0.05); return out   # contatore indizi +1
    def purr(d=1.6): t = tt(d); return lp(noise(d), 160) * (0.6 + 0.4 * np.sin(2 * np.pi * 24 * t)) * np.sin(np.pi * t / d) * 0.5
    def yawn(d=0.8): t = tt(d); f = 700 - 380 * t / d; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) * 0.14
    def car(d=1.6, flip=1): t = tt(d); return lp(np.sin(2 * np.pi * np.cumsum(70 + 18 * np.sin(2 * np.pi * 9 * t)) / SR) + noise(d) * 0.3, 900) * np.sin(np.pi * t / d) ** 2 * 0.5
    def horn(): t = tt(0.35); return lp(np.sign(np.sin(2 * np.pi * 420 * t)) * 0.3 + np.sign(np.sin(2 * np.pi * 530 * t)) * 0.2, 2000) * np.sin(np.pi * t / 0.35) * 0.35
    def slam(): out = np.zeros(int(1.4 * SR)); put(out, thump(1.0, 55, 1.4), 0); put(out, lp(noise(0.3), 600) * np.exp(-tt(0.3) * 14) * 0.6, 0); return lp(out, 700)
    def run(t0, t1, dt=0.16, g=0.3, pan=0.0):
        t = t0
        while t < t1: fx(step(0.8), t, g, pan + np.sin(t * 3) * 0.2); t += dt
    def ticks(t0, t1, dt0, dt1, g=0.16):
        t = t0; hi = True
        while t < t1: fx(tock(hi), t, g, -0.2); hi = not hi; t += float(np.interp(t, [t0, t1], [dt0, dt1]))
    src = open(os.path.join(ROOT, f'js/{EP}.js')).read()
    for a in [float(x) for x in _re.search(r'const CLUES = \[([^\]]*)\]', src).group(1).split(',')]: fx(okding(), a, 0.4, 0.35)
    if EP == 'fz1':
        fx(sparkle(6, 84), 0.3, 0.25); fx(bass_hit() * 0.35, 5.6, 0.35)                   # "il mio gatto"
        fx(swish(0.4), 30.6, 0.2); ticks(35.6, 41.2, 0.75, 0.75, 0.1)                  # la torre ferma alle 11:59: tic che non c'è
        fx(dong(196), 46.6, 0.75); fx(dong(196), 48.05, 0.5)                            # l'orologio riparte
        ticks(48.9, 56.2, 0.6, 0.5, 0.12)
        run(51.6, 54.6, 0.14, 0.22, 0.2); fx(pop(500), 51.75, 0.2)                      # Fuffi salta giù dalla finestra
        fx(creak(0.8), 56.4, 0.35, 0.2)                                                 # porticina aperta
        fx(sparkle(8, 80), 62.4, 0.25); fx(sparkle(8, 84), 69.4, 0.2); fx(sparkle(8, 76), 71.6, 0.2)
        fx(creak(0.5), 76.6, 0.25, 0.3); fx(shutter(), 77.93, 0.75, 0.3); fx(sparkle(12, 90), 78.0, 0.3)
        fx(bass_hit() * 0.6, 84.03, 0.6)                                                # 1975
    elif EP == 'fz2':
        fx(sparkle(10, 84), 0.4, 0.3); fx(car(1.8), 1.6, 0.45, -0.5); fx(horn(), 2.5, 0.3, -0.3); fx(car(1.6), 4.4, 0.45, 0.5)
        fx(bass_hit() * 0.35, 10.9, 0.3)                                                # nessuna rete
        fx(bass_hit() * 0.5, 23.9, 0.45)                                                # "nonno?!"
        fx(pop(600), 33.4, 0.2); fx(purr(1.4), 41.0, 0.35); fx(yawn(), 44.2, 0.6)       # Fuffi sbadiglia
        fx(pop(900), 46.1, 0.25); run(46.3, 47.3, 0.12, 0.18, 0.3)                      # il custode arriva di corsa
        fx(bass_hit() * 0.35, 59.5, 0.35); fx(slam(), 62.3, 0.6)                        # la porta si chiude per sempre
        fx(sparkle(12, 86), 67.4, 0.35); fx(sparkle(8, 92), 70.4, 0.25)                # il Cuore brilla
        fx(bass_hit() * 0.5, 74.44, 0.45)                                               # SPARIRÀ
        run(77.0, 80.6, 0.15, 0.3, -0.2); fx(whoosh(0.5), 78.2, 0.3)                    # Bruno scappa
        ticks(80.6, 84.9, 0.5, 0.25, 0.14)
        fx(bass_hit() * 0.7, 85.63, 0.6)                                                # MIO NONNO
    elif EP == 'fz3':
        fx(bass_hit() * 0.4, 4.06, 0.35); run(5.9, 8.5, 0.18, 0.2)
        ticks(10.5, 13.8, 0.12, 0.06, 0.1)                                              # il tempo vola
        fx(swish(0.5), 16.3, 0.35, 0.4); fx(pop(700), 16.45, 0.2, 0.4)                  # cespuglio · miagolio
        fx(purr(2.4), 29.3, 0.4)
        fx(sparkle(6, 88), 33.6, 0.2); fx(pop(900), 43.05, 0.3); fx(sparkle(5, 92), 43.1, 0.2)   # lampadina
        for i in range(6): fx(step(0.6), 44.6 + i * 0.6, 0.15, -0.5 + i * 0.2)        # Fuffi corre lungo gli anni
        fx(sparkle(14, 84), 55.8, 0.3); fx(swish(1.2), 56.6, 0.3)                       # la mano diventa trasparente
        fx(pop(500), 58.95, 0.25); fx(bass_hit() * 0.5, 64.18, 0.45)                    # SPARIRAI
        run(69.3, 72.0, 0.14, 0.28); ticks(72.2, 78.85, 0.5, 0.22, 0.16)
        fx(bass_hit() * 0.7, 80.85, 0.6)                                                # VUOTO
    elif EP == 'fz4':
        ticks(0.2, 5.1, 0.5, 0.5, 0.12); fx(bass_hit() * 0.4, 3.22, 0.35); fx(pop(900), 5.3, 0.3)
        run(7.4, 10.0, 0.11, 0.12, 0.3); run(13.1, 16.4, 0.13, 0.3); fx(whoosh(0.4), 16.9, 0.3); fx(pop(400), 17.6, 0.25)   # inseguimento
        run(17.9, 21.4, 0.14, 0.25, -0.2); fx(sparkle(6, 88), 11.6, 0.25)
        fx(sparkle(10, 80), 24.7, 0.3); fx(bass_hit() * 0.5, 27.58, 0.45)               # FUFFI?!
        fx(yawn(0.6) * 0.6, 31.3, 0.4); fx(bass_hit() * 0.6, 38.96, 0.5)                # era stato Fuffi
        fx(clink(), 49.85, 0.45); fx(clink() * 0.6, 50.1, 0.3); fx(sparkle(8, 88), 49.9, 0.25)   # il Cuore cade
        run(51.5, 55.2, 0.16, 0.3); ticks(55.3, 64.2, 0.5, 0.3, 0.18)
        fx(click(), 65.8, 0.5); fx(sparkle(12, 86), 65.85, 0.35)                        # il Cuore entra
        for i in range(11): fx(dong(196), 66.85 + i * 0.33, 0.35 + i * 0.02)          # rintocchi
        fx(dong(147), 71.47, 0.8); fx(whoosh(1.4), 72.4, 0.35); fx(sparkle(16, 90), 73.0, 0.4)   # 12° rintocco · luce
        fx(sparkle(14, 94), 74.9, 0.35)
        fx(thump(1.4, 45, 1.0), 77.6, 0.35)                                             # buio
    elif EP == 'fz5':
        fx(sparkle(5, 84), 0.4, 0.15); fx(pop(400), 8.74, 0.2); fx(bass_hit() * 0.3, 8.74, 0.25)
        ticks(15.3, 19.1, 0.5, 0.5, 0.14); run(19.3, 21.3, 0.13, 0.25)
        fx(sparkle(12, 86), 29.6, 0.35); fx(bass_hit() * 0.45, 29.68, 0.4)              # la foto è cambiata
        fx(sparkle(8, 90), 33.7, 0.25); run(51.9, 53.5, 0.18, 0.18)
        fx(dong(220), 53.76, 0.45); fx(dong(208), 54.8, 0.5); fx(dong(196), 55.7, 0.6)
        for i in range(11): fx(dong(196), 56.0 + i * 0.4, 0.3)                          # dodici rintocchi
        fx(dong(147), 60.3, 0.7); fx(creak(1.0), 62.3, 0.4); fx(sparkle(10, 84), 62.6, 0.3)
        fx(pop(800), 65.3, 0.2); fx(sparkle(6, 92), 66.9, 0.2); fx(sparkle(6, 88), 68.9, 0.2)
        fx(whoosh(0.4), 71.7, 0.3); fx(purr(3.0), 72.4, 0.45)
        fx(creak(0.5), 76.7, 0.25, 0.3); fx(shutter(), 78.46, 0.75, 0.3); fx(sparkle(12, 90), 78.5, 0.3)
        fx(bass_hit() * 0.7, 83.38, 0.6)                                                # 2075
elif EP == 'p2a':
    fx(sparkle(8, 86), 0.9, 0.35); fx(flame(), 1.0, 0.3)                          # "la luce"
    fx(swish(0.4), 2.3, 0.3, 0.3); fx(bass_hit() * 0.6, 7.6, 0.6)                 # "segreto"
    t = 9.0
    while t < 11.8: fx(step(0.8), t, 0.4, 0.1); fx(swish(0.2), t + 0.35, 0.12, -0.3); t += 1 / 3.2
    fx(pop(900), 14.05, 0.4); fx(sparkle(5, 90), 14.1, 0.3)                       # lampadina dell'idea
    fx(swish(0.5), 15.4, 0.3, 0.3); fx(sparkle(8, 80), 18.5, 0.35)                # psst... farfalla
    fx(sparkle(6, 84), 21.4, 0.3); fx(pop(500), 23.0, 0.3); fx(sparkle(6, 88), 25.2, 0.3)
    t = 26.4
    while t < 28.4: fx(step(0.6), t, 0.3, np.sin(t * 3) * 0.5); t += 0.17          # ricreazione, bimbi che corrono
    fx(pop(400), 29.6, 0.3)
    fx(swish(1.0), 31.9, 0.35, -0.2); fx(swish(1.0), 34.4, 0.35, 0.2)             # ombre che girano col sole
    fx(bass_hit() * 0.5, 35.35, 0.5)                                               # "no."
    fx(pop(500), 39.3, 0.3); fx(pop(560), 39.6, 0.3)                               # "! ?"
    fx(swish(0.8), 44.3, 0.4); fx(bass_hit() * 0.4, 44.7, 0.4)                     # "sparisco"
    fx(pop(800), 45.9, 0.4)                                                        # "No!"
    fx(clink(), 48.5, 0.35, -0.3); fx(sparkle(5, 86), 52.2, 0.25); fx(flame() * 0.4, 56.4, 0.4)
    fx(whoosh(0.3), 59.8, 0.3, 0.3); fx(pop(600), 60.7, 0.3)                       # avviso foto
    for c in [62.1, 64.8]: fx(shutter(), c, 0.4, 0.3)
    t = 66.0
    while t < 68.8: fx(step(0.5), t, 0.3, np.sin(t * 2) * 0.4); t += 0.22          # tutti in fila
    fx(shutter(), 67.0, 0.45, 0.4); fx(bass_hit() * 0.6, 71.5, 0.6)                # "al contrario"
elif EP == 'giorno':
    def ding(f=1568): t = tt(1.4); return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t * 6)) * np.exp(-t * 3.5) * np.clip(t / 0.002, 0, 1) * 0.5
    def bellring():
        t = tt(2.5); return sum(a * np.sin(2 * np.pi * 1760 * r * t) * np.exp(-t * k) for a, r, k in [(1, 1, 2.2), (0.6, 2.76, 3.4), (0.35, 5.4, 5), (0.5, 0.5, 1.6)]) * np.clip(t / 0.002, 0, 1) * 0.3
    def creak(d=0.7):
        t = tt(d); f = 180 + 120 * np.sin(2 * np.pi * 3 * t); return bp(noise(d), 300, 1800) * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * t / d) * 0.5
    def tock(hi): d = 0.09; t = tt(d); return (np.sin(2 * np.pi * (1500 if hi else 1100) * t) * 0.7 + lp(noise(d), 3000) * 0.5) * np.exp(-t * 60)
    fx(ding(), 4.3, 0.5, 0.35); fx(sparkle(5, 90), 4.35, 0.25, 0.35)               # Fuffi apre la bocca per la prima volta
    fx(pop(800), 5.05, 0.4); fx(ding(1760), 6.62, 0.35, 0.35)                       # "Tu parli?!" · Fuffi parla
    fx(swish(0.5), 9.1, 0.4, 0.4); fx(step(0.5), 9.75, 0.4)                          # salto sul davanzale
    t = 14.7; hi = True
    while t < 17.3: fx(tock(hi), t, 0.18, 0.2); hi = not hi; t += 0.75             # l'orologio lontano
    t = 17.45
    while t < 19.85: fx(step(0.9), t, 0.4, 0); t += np.pi / 8                        # saltella mettendosi le scarpe
    t = 19.95
    while t < 24.85: fx(step(0.8), t, 0.38, 0.1); fx(step(0.4), t + 0.09, 0.2, 0.4); t += 0.19   # corsa (Leo + Fuffi)
    for a in (19.9, 21.3, 22.6, 23.8): fx(lp(bp(noise(0.9), 1500, 7000), 6000) * np.sin(np.pi * tt(0.9) / 0.9) * 0.25, a, 0.35, np.sin(a))   # foglie
    t = 24.95; hi = True
    while t < 36.5: fx(tock(hi), t, 0.42, -0.2); hi = not hi; t += np.interp(t, [24.9, 36.6], [0.55, 1.6])   # tic... tac... sempre più lento
    for a in (37.2, 39.4, 41.6): fx(tock(True), a, 0.3, -0.2)                         # quasi sparisce
    fx(flame() * 0.4, 40.9, 0.35); fx(lp(noise(0.8), 300) * np.exp(-tt(0.8) * 5) * 0.4, 40.9, 0.4)   # la luce si spegne
    fx(swish(0.6), 43.1, 0.35, 0.3)                                                  # Fuffi sale sulla spalla
    fx(bass_hit(), 46.0, 0.85); fx(bass_hit() * 0.5, 46.75, 0.5)                     # battito sordo
    fx(creak(0.8), 48.5, 0.45, -0.1)                                                 # sportellino
    for a in (51.2, 52.4, 53.2): fx(clink(), a, 0.25, np.sin(a) * 0.5)               # ingranaggi
    fx(sparkle(6, 82), 51.9, 0.3)
    fx(bass_hit() * 0.45, 56.8, 0.45)                                                # "solo uno"
    fx(sparkle(10, 84), 60.5, 0.45, -0.4); fx(sparkle(10, 94), 61.1, 0.4, 0.4)       # appaiono chiave e campanella
    fx(sparkle(6, 86), 62.7, 0.3, -0.3); fx(bellring(), 64.0, 0.45, 0.3)
    fx(pop(700), 66.45, 0.3, -0.3); fx(pop(760), 69.35, 0.3, 0.3)                    # nuvolette dei pensieri
    fx(sparkle(6, 88), 66.9, 0.25, -0.3); fx(swish(0.4), 72.9, 0.25)
elif EP == 'cromia':
    def chirp(f0=1400, d=0.16, up=1.0):      # versetto di Fiocco
        t = tt(d); f = f0 * (1 + up * 0.5 * np.sin(np.pi * t / d)) * (1 + 0.04 * np.sin(2 * np.pi * 28 * t))
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.7 * 0.35
    def giggle(n=4, f0=1500):
        out = np.zeros(int((n * 0.11 + 0.3) * SR))
        for i in range(n): put(out, chirp(f0 * (1.1 - i * 0.05), 0.09, 0.6), i * 0.11)
        return out
    def hoot(): t = tt(0.5); return np.sin(2 * np.pi * np.cumsum(330 + 30 * np.sin(np.pi * t / 0.5)) / SR) * np.sin(np.pi * t / 0.5) ** 1.5 * 0.3
    def hum(d=2.0, f=220):     # la sfera trema
        t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.01 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 16 * t)) * np.sin(np.pi * t / d) * 0.3
    def rise(d=1.2, f0=300, f1=1400): t = tt(d); return np.sin(2 * np.pi * np.cumsum(np.geomspace(f0, f1, len(t))) / SR) * np.sin(np.pi * t / d) * 0.2
    def fall(d=1.0, f0=1400, f1=300): t = tt(d); return np.sin(2 * np.pi * np.cumsum(np.geomspace(f0, f1, len(t))) / SR) * np.sin(np.pi * t / d) * 0.18
    def breath(d=1.4): t = tt(d); return lp(bp(noise(d), 200, 1500), 900) * np.sin(np.pi * t / d) ** 2 * 0.5
    def drawlight(a, b):        # scintillio continuo mentre Leo disegna con la luce
        t = a
        while t < b: fx(sparkle(4, 86 + int(8 * (t - a) / max(0.1, b - a))), t, 0.32, np.sin(t * 5) * 0.4); t += 0.18
        fx(rise(b - a + 0.2, 500, 1600), a, 0.25)
    # gancio
    fx(breath(2.0), 0.0, 0.35); fx(sparkle(6, 84), 0.6, 0.3, 0.4); fx(hum(1.6, 262), 2.8, 0.25)
    # armadio: cigolio + scintillio magico, caduta e atterraggio
    fx(creak(0.9), 7.8, 0.45, 0.2); fx(sparkle(12, 84), 8.3, 0.4); fx(rise(1.0, 400, 1200), 8.2, 0.25)
    fx(whoosh(1.5), 9.4, 0.6); fx(pop(300), 11.35, 0.5); fx(sparkle(8, 88), 11.4, 0.3)
    # Cromìa e Fiocco
    fx(sparkle(10, 90), 13.0, 0.3, -0.3); fx(chirp(1500, 0.18), 15.6, 0.5, 0.4); fx(chirp(1700, 0.14, 1.4), 16.35, 0.5, 0.2)
    fx(pop(700), 16.5, 0.3); fx(giggle(5), 16.7, 0.5, 0.3); fx(giggle(4, 1600), 18.2, 0.45, -0.3); fx(giggle(5, 1400), 19.4, 0.45, 0.3)
    # Orsolo atterra
    for i in range(6): fx(flap(), 20.45 + i * 0.13, 0.5, 0.4)
    fx(hoot(), 21.25, 0.35, 0.3)
    # il Dito di Luce: ponte
    drawlight(23.3, 24.6); fx(bell(mtof(84), 1.6), 24.6, 0.5); fx(sparkle(14, 88), 24.65, 0.4); fx(chirp(1600, 0.2), 25.1, 0.4, -0.2)
    fx(fall(0.6, 1600, 900), 28.0, 0.2); fx(sparkle(10, 80), 28.5, 0.35); fx(fall(0.8, 1200, 400), 28.6, 0.25)
    # la nebbia arriva
    fx(swish(2.0), 29.5, 0.55, -0.4); fx(breath(2.0), 30.0, 0.5); fx(chirp(1800, 0.12, 1.5), 32.2, 0.35, 0.4); fx(chirp(1900, 0.12, 1.5), 32.45, 0.3, -0.4)
    fx(chirp(1300, 0.2, -0.6), 32.9, 0.45, 0.3); fx(swish(1.2), 33.7, 0.3)
    # il libro di Orsolo
    fx(hiss(0.5), 36.8, 0.35); fx(swish(0.4), 37.1, 0.3); fx(hoot(), 36.5, 0.2, 0.3)
    fx(sparkle(8, 86), 41.4, 0.35, -0.4); fx(sparkle(8, 80), 44.6, 0.35, 0.4)
    # corsa sul ponte che si sgretola
    t = 46.9
    while t < 49.0: fx(step(0.7), t, 0.4, 0.1); t += 0.23
    for a in (47.2, 47.6, 47.9, 48.3, 48.6): fx(clink(), a, 0.45, -0.5)
    fx(chirp(1600, 0.14, 1.2), 47.5, 0.35, 0.4)
    drawlight(49.4, 50.3); fx(bell(mtof(81), 1.4), 50.3, 0.45); fx(sparkle(10, 86), 50.35, 0.35)
    for i in range(4): fx(step(0.6), 50.65 + i * 0.17, 0.4, 0.1)
    fx(whoosh(0.9), 51.5, 0.5, 0.5); drawlight(51.75, 52.25); fx(bell(mtof(88), 1.4), 52.25, 0.45)
    fx(thump(0.6, 60, 1.0), 52.4, 0.5); fx(sparkle(12, 84), 52.45, 0.4); fx(swish(1.2), 52.5, 0.4, 0.4)
    fx(breath(1.0), 54.2, 0.3); fx(breath(1.0), 55.2, 0.25)
    # la torre
    fx(hum(2.4, 196), 59.0, 0.4); fx(hum(2.4, 196), 61.4, 0.3); fx(breath(2.4), 61.5, 0.55); fx(swish(2.0), 61.6, 0.35)
    fx(chirp(1200, 0.25, -0.7), 64.6, 0.35, 0.3)
    # Nebbio, la lacrima, la mano
    def drop(f=1400): d = 0.25; t = tt(d); fr = f * (1 + 0.8 * np.exp(-t * 30)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 18) * 0.4
    fx(drop(1200), 72.1, 0.35); fx(chirp(1300, 0.22, 0.4), 74.6, 0.4, -0.3); fx(sparkle(6, 90), 74.7, 0.3)
    # 3%
    fx(hum(1.8, 233), 76.4, 0.5); fx(bass_hit() * 0.6, 76.45, 0.5); fx(hum(1.6, 247), 78.2, 0.4); fx(sparkle(6, 92), 78.4, 0.3)

elif EP in SIGEPS:
    if EP == 'sigillib':     # stessi effetti dell'episodio lungo, spostati sul nuovo montaggio (quelli fuori dai pezzi tenuti si scartano)
        REMAP = [(1.8, 5.9), (13.0, 16.4), (20.7, 28.3), (38.3, 42.8), (44.0, 45.4), (46.0, 47.4), (49.2, 50.9), (55.0, 56.6), (58.2, 59.8), (60.8, 62.2), (63.2, 67.8),
                 (68.2, 71.4), (72.2, 75.6), (76.6, 78.0), (80.3, 83.4), (84.2, 88.4), (91.0, 99.9), (100.4, 101.6), (108.0, 109.6), (110.4, 111.6), (113.0, 119.95)]
        _fx0 = fx; _n0 = np.concatenate([[0], np.cumsum([b - a for a, b in REMAP])])
        def fx(x, at, *a, **k):
            for (o0, o1), n in zip(REMAP, _n0):
                if o0 - 0.15 <= at < o1: return _fx0(x[int(max(0, o0 - at) * SR):], n + max(0, at - o0), *a, **k)
    def thunder(d=3.0): t = tt(d); return (lp(noise(d), 400) * 2.5 * np.exp(-t * 1.2) + bp(noise(d), 800, 5000) * np.exp(-t * 6) * 1.2) * np.clip(t / 0.01, 0, 1) * 0.5
    def lowthunder(d=3.5): t = tt(d); return (lp(noise(d), 160) * 3.2 * np.exp(-t * 0.9) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.3 * t) ** 2) + thump(d, 38, 1.0) * 0.6) * np.clip(t / 0.08, 0, 1) * 0.5
    def boom(): d = 2.2; t = tt(d); return thump(d, 45, 1.4) + lp(noise(d), 500) * np.exp(-t * 2.5) * 1.6 + bp(noise(d), 600, 6000) * np.exp(-t * 8) * 0.8
    def crackle(d=1.0): t = tt(d); n = bp(noise(d), 2000, 9000); g = (rng.random(len(t)) > 0.996).astype(float); g = np.convolve(g, np.ones(300), 'same'); return n * np.clip(g, 0, 1) * 0.5
    def rise(d=2.0, f0=200, f1=1400): t = tt(d); f = f0 * (f1 / f0) ** (t / d); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + bp(noise(d), 1000, 7000) * 0.4) * (t / d) ** 2 * 0.5
    def zapS(d=0.6): t = tt(d); return (bp(noise(d), 1500, 9000) * np.exp(-t * 9) * 1.2 + crackle(d) * 1.4 + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 12) * 0.6) * 0.6
    def pen(d=1.0):          # penna sul foglio: graffi irregolari + luccichio magico che sale
        t = tt(d); strokes = np.abs(np.sin(2 * np.pi * 7.3 * t)) ** 3 * 0.7 + np.abs(np.sin(2 * np.pi * 11.1 * t + 1)) ** 4 * 0.5
        x = bp(noise(d), 2200, 7500) * strokes * 0.55 + bp(noise(d), 500, 1500) * strokes * 0.15
        f = 900 * 2 ** (t / d * 1.5); x += np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.06 * (t / d)
        return x * np.clip(t / 0.03, 0, 1) * np.clip((d - t) / 0.08, 0, 1)
    def splat(): d = 0.5; t = tt(d); return lp(noise(d), 900) * np.exp(-t * 14) * 1.2 + np.pad(thump(0.4, 90, 0.8), (0, len(t)))[:len(t)] * 0.5
    def crowd(d, laugh=0.0, g=1.0):
        t = tt(d); x = sum(bp(noise(d), lo, lo * 2.5) * (0.6 + 0.4 * np.sin(2 * np.pi * (0.3 + i * 0.17) * t + i)) for i, lo in enumerate([300, 500, 800, 1300]))
        if laugh: x *= 1 + laugh * 1.6 * np.abs(np.sin(2 * np.pi * 5.2 * t)) ** 2
        return x * np.clip(t / 0.4, 0, 1) * np.clip((d - t) / 0.6, 0, 1) * 0.08 * g
    def hoot(): t = tt(0.5); return np.sin(2 * np.pi * np.cumsum(520 + 60 * np.sin(np.pi * t / 0.5)) / SR) * np.sin(np.pi * t / 0.5) ** 1.5 * 0.3
    def snore(d=1.6): t = tt(d); return lp(noise(d), 500) * np.sin(np.pi * t / d) ** 2 * 0.5
    def beep(f=1200): d = 0.12; t = tt(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * 20) * 0.35
    def hum(d=2.0, f=220): t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.01 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) * np.sin(np.pi * t / d) * 0.3
    def wind(d, g=0.3): t = tt(d); return lp(noise(d), 300) * np.sin(np.pi * t / d) * g
    def whisper(d=2.4): t = tt(d); return bp(noise(d), 1200, 5000) * (0.5 + 0.5 * np.sin(2 * np.pi * 5.3 * t) * np.sin(2 * np.pi * 0.9 * t)) * np.sin(np.pi * t / d) * 0.35
    if EP == 'sig2a':
        fx(lowthunder(3.0), 0.2, 0.7); fx(rise(2.4, 200, 900), 1.0, 0.45); fx(crackle(4.0), 0.6, 0.35); fx(zapS(1.0), 0.5, 0.35, 0.4)
        fx(boom(), 5.65, 1.0); fx(zapS(1.6), 5.65, 0.8); fx(thunder(3.0), 5.7, 0.7)                     # il fulmine torna nel portale
        fx(lowthunder(3.0), 8.2, 0.8); fx(whoosh(1.4), 8.6, 0.5); fx(boom() * 0.6, 9.9, 0.7); fx(sparkle(14, 86), 10.1, 0.4)
        fx(crowd(3.6, 0, 1.6), 11.0, 0.8); fx(crowd(1.4, 1.0, 1.0), 12.4, 0.4)
        fx(hiss(1.2), 15.0, 0.35); fx(crackle(2.0), 15.2, 0.25); fx(bass_hit() * 0.5, 16.6, 0.5)
        fx(bass_hit() * 0.8, 18.6, 0.7); fx(lowthunder(2.5) * 0.6, 18.6, 0.5); fx(hum(2.0, 147), 18.7, 0.3)
        fx(wind(7.0, 0.25), 21.8, 0.4); fx(crackle(0.9), 26.6, 0.3)
        fx(pen(1.0), 28.8, 0.55, 0.2); fx(sparkle(8, 86), 29.8, 0.3)
        fx(lowthunder(3.0), 32.6, 0.5); fx(hiss(2.0), 33.4, 0.3); fx(crackle(2.4), 33.5, 0.3)
        fx(lowthunder(4.0), 36.2, 0.8); fx(thunder(2.5), 37.4, 0.35, -0.4)
        fx(pen(1.0), 38.6, 0.5, 0.3); fx(sparkle(8, 84), 39.6, 0.3)
        fx(wind(8.6, 0.3), 43.6, 0.45); fx(hoot(), 45.2, 0.35, 0.3); fx(hum(2.4, 147), 46.0, 0.2)
        fx(pen(1.2), 49.4, 0.5, 0.2); fx(crackle(1.2), 50.3, 0.4); fx(bass_hit() * 0.5, 50.4, 0.45)
        fx(pen(1.0), 54.4, 0.45, 0.4); fx(sparkle(8, 88), 55.4, 0.3)
        fx(lowthunder(3.5), 57.8, 0.7); fx(rise(1.8, 150, 700), 57.9, 0.4); fx(whisper(3.0), 58.2, 0.6, -0.3); fx(whisper(2.6), 59.0, 0.5, 0.3)
        fx(lowthunder(3.5), 61.2, 0.7); fx(whisper(3.4), 61.6, 0.4)
        fx(zapS(0.6), 65.4, 0.4); fx(pen(1.0), 65.6, 0.55, -0.3); fx(sparkle(10, 86), 66.6, 0.35); fx(hum(3.0, 196), 66.7, 0.3)
        fx(lowthunder(3.0), 71.6, 0.6); fx(crackle(3.5), 71.8, 0.35); fx(whisper(3.0), 72.2, 0.35, -0.5)
        fx(bass_hit() * 0.7, 76.72, 0.6); fx(lowthunder(2.5) * 0.6, 76.9, 0.4, -0.5); fx(bell(mtof(62), 2.0), 77.0, 0.35, -0.5)
        fx(bell(mtof(81), 2.0), 82.85, 0.35, 0.5); fx(sparkle(10, 88), 82.9, 0.3, 0.5)
        fx(pop(800), 89.65, 0.4, -0.3); fx(pop(950), 90.0, 0.4, 0.3)
    elif EP == 'sig2b':
        fx(crowd(2.0, 0, 0.6), 0.0, 0.3); fx(lowthunder(3.0), 0.3, 0.5); fx(pen(2.4), 1.2, 0.55, 0.0); fx(sparkle(8, 86), 3.6, 0.3)
        fx(clink(), 5.6, 0.5); fx(pen(1.2), 5.6, 0.5); fx(sparkle(10, 88), 6.8, 0.35); fx(zapS(0.5) * 0.4, 7.0, 0.3)
        fx(pop(700), 8.9, 0.35, -0.3); fx(pop(820), 9.5, 0.35, -0.1); fx(bass_hit() * 0.6, 10.2, 0.5); fx(zapS(0.8), 10.2, 0.3)
        fx(boom(), 11.25, 1.0); fx(zapS(1.6), 11.25, 0.8); fx(thunder(3.0), 11.3, 0.7)
        fx(crackle(1.6), 13.7, 0.5); fx(boom() * 0.6, 13.7, 0.7); fx(lowthunder(3.0), 15.0, 0.6); fx(hiss(1.2), 15.4, 0.3)
        fx(wind(3.0, 0.5), 19.6, 0.6); fx(pen(1.0), 20.2, 0.5, 0.3); fx(sparkle(8, 88), 21.2, 0.3)
        fx(rise(0.5, 400, 2000), 22.7, 0.5); fx(boom(), 23.2, 1.0); fx(zapS(1.6), 23.2, 0.8); fx(thunder(3.0), 23.25, 0.8)
        fx(boom() * 0.8, 25.0, 0.8); fx(crackle(2.0), 25.05, 0.4); fx(sparkle(16, 90), 25.1, 0.4); fx(whoosh(1.4), 25.4, 0.4)
        fx(wind(6.0, 0.25), 28.0, 0.35); fx(pop(600), 33.0, 0.35); fx(flap(), 33.1, 0.35); fx(flap(), 33.3, 0.35); fx(hoot(), 33.6, 0.3, 0.3)
        fx(sparkle(10, 86), 41.0, 0.4); fx(pop(900), 41.05, 0.35)
        fx(lowthunder(4.0), 42.4, 0.8); fx(thunder(2.5), 43.6, 0.35, -0.4); fx(pen(1.0), 45.0, 0.5, 0.3); fx(sparkle(8, 84), 46.0, 0.3)
        fx(zapS(0.6) * 0.5, 48.6, 0.4); fx(splat(), 48.65, 0.5); fx(bass_hit() * 0.6, 49.0, 0.5)
        fx(crowd(22.0, 0, 1.0), 50.4, 0.55); fx(bell(mtof(74), 1.6), 50.7, 0.3); fx(bell(mtof(78), 1.6), 51.0, 0.3); fx(bell(mtof(81), 2.0), 51.3, 0.3)
        fx(thump(0.5, 80, 1.0), 53.65, 0.5); fx(bell(mtof(86), 2.0), 57.0, 0.35); fx(pop(700), 57.05, 0.35); fx(crowd(2.0, 1.0, 1.2), 57.6, 0.5)
        fx(crackle(2.4), 63.0, 0.35); fx(snore(1.4), 65.6, 0.3, -0.3)
        fx(hiss(1.0), 69.4, 0.35); fx(bass_hit() * 0.6, 69.5, 0.5); fx(lowthunder(3.0), 70.0, 0.5)
        fx(crowd(3.3, 0, 0.8), 72.4, 0.4); fx(lowthunder(2.5), 72.6, 0.4)
        fx(bass_hit() * 0.7, 76.72, 0.6); fx(zapS(0.6), 77.0, 0.45, -0.5); fx(bell(mtof(81), 2.0), 77.0, 0.35, -0.5)
        fx(lowthunder(2.5) * 0.6, 81.85, 0.4, 0.5); fx(bell(mtof(62), 2.0), 81.9, 0.35, 0.5); fx(sparkle(10, 88), 81.95, 0.3, 0.5)
        fx(pop(800), 88.25, 0.4, -0.3); fx(pop(950), 88.6, 0.4, 0.3)
    else:
        SIG_T = [4.5, 4.9, 5.3, 7.55, 20.9, 70.4, 72.5, 76.8, 90.6, 94.3, 147.8, 166.0]
        for a in SIG_T:                          # ogni Sigillo che si disegna: penna + luccichio quando si accende
            d = {20.9: 1.4, 94.3: 2.0, 166.0: 4.0, 147.8: 1.0}.get(a, 1.0)
            fx(pen(d), a, 0.55 if a not in (94.3, 166.0) else 0.65, 0.2); fx(sparkle(8, 86), a + d, 0.3)
        # scena 1: folla dell'arena
        fx(crowd(54.0, 0, 0.5), 0.0, 0.6); fx(rise(1.0, 300, 1200), 8.0, 0.4); fx(thump(0.5, 80, 1.0), 8.55, 0.5)
        fx(hoot(), 15.6, 0.4, 0.3); fx(clink(), 16.5, 0.4)
        # scena 2: il test
        fx(rise(1.8, 300, 2200), 20.9, 0.5); fx(boom(), 22.75, 0.9); fx(crackle(1.2), 22.8, 0.5)
        for i in range(3): fx(whoosh(0.5), 22.9 + i * 0.15, 0.4, -0.5 + i * 0.5)
        fx(crowd(2.6, 1.0, 1.6), 23.0, 0.8); fx(crowd(1.6, 1.0, 1.0), 28.1, 0.5); fx(zapS(0.3) * 0.4, 33.0, 0.3, 0.3)
        # scena 3: rivali
        fx(zapS(1.2), 46.05, 0.6); fx(crackle(2.0), 46.1, 0.5); fx(snore(1.4), 48.7, 0.35, -0.4); fx(snore(1.4), 50.8, 0.3, -0.4); fx(hiss(0.8), 52.6, 0.25)
        # scena 4: la Regina
        fx(lowthunder(4.0), 54.4, 0.9); fx(lowthunder(4.0), 57.0, 0.9); fx(thunder(3.0), 58.8, 0.7); fx(zapS(0.8), 59.0, 0.4, -0.4); fx(zapS(0.8), 59.4, 0.4, 0.4)
        for i in range(9): fx(splat(), 60.7 + i * 0.25, 0.4, np.sin(i * 1.7) * 0.6)
        fx(crowd(8.0, 0, 1.2), 60.0, 0.5); fx(lowthunder(4.0), 63.3, 0.9); fx(rise(1.0, 300, 1500), 70.4, 0.4); fx(swish(1.0), 71.4, 0.4)
        # scena 5: Selene in pericolo
        fx(whoosh(0.6), 72.1, 0.5); fx(zapS(0.5), 73.25, 0.6)
        for a in (74.45, 74.75, 75.05, 75.35): fx(thunder(1.2), a, 0.55, (a - 74.9) * 2); fx(zapS(0.5), a, 0.5); fx(splat(), a + 0.05, 0.4)
        for i in range(4): fx(beep(1400 if i % 2 else 1100), 77.0 + i * 0.22, 0.4)
        fx(thump(0.5, 70, 1.0), 79.0, 0.6); fx(rise(2.0, 200, 900), 83.5, 0.4); fx(whoosh(0.6), 85.8, 0.6)
        for i in range(4): fx(step(1.0), 85.85 + i * 0.13, 0.5)
        # scena 6: il Sigillo Vuoto
        fx(lowthunder(3.0), 90.1, 0.8); fx(crackle(1.5), 90.6, 0.4); fx(rise(1.0, 400, 3000), 92.4, 0.5); fx(bell(mtof(93), 2.0), 93.0, 0.4)
        fx(thunder(2.0), 97.3, 0.7); fx(zapS(1.0), 97.3, 0.6); fx(rise(1.3, 300, 1800), 97.7, 0.5)
        fx(boom(), 99.0, 1.0); fx(zapS(1.6), 99.0, 0.8); fx(thunder(3.0), 99.1, 0.7); fx(whoosh(1.2), 100.4, 0.6); fx(crackle(1.6), 100.5, 0.4)
        # scena 7: contrattacco
        fx(boom(), 108.3, 1.0); fx(thunder(3.0), 108.35, 0.7); fx(swish(2.0), 110.3, 0.5); fx(lowthunder(3.0), 110.5, 0.6)
        fx(bell(mtof(74), 2.0), 113.3, 0.3); fx(bell(mtof(73), 2.0), 113.8, 0.25); fx(lowthunder(3.5), 118.6, 0.6); fx(swish(2.0), 120.4, 0.45)
        fx(thump(0.6, 60, 1.0), 125.85, 0.6); fx(hoot(), 125.5, 0.4, 0.3)
        # scena 8: dopo la tempesta (solo un po' di vento)
        fx(lp(noise(16.0), 300) * np.sin(np.pi * tt(16.0) / 16.0) * 0.3, 127.0, 0.5); fx(flap(), 135.3, 0.4); fx(flap(), 135.5, 0.4); fx(hoot(), 136.1, 0.35, 0.2)
        # scena 9: la torre della Regina
        fx(lowthunder(4.0), 144.2, 0.8); fx(thunder(2.5), 146.4, 0.4, -0.4); fx(lowthunder(3.5), 152.8, 0.6); fx(lowthunder(3.5), 157.0, 0.6)
        fx(splat(), 160.05, 0.5); fx(sparkle(10, 90), 160.05, 0.3); fx(bass_hit() * 0.8, 160.7, 0.8)
        # scena 10: titolo
        for a in (162.0, 164.4, 167.4, 176.6): fx(thunder(2.5), a, 0.45, np.sin(a) * 0.5)
        fx(thunder(2.5), 172.3, 0.2, 0.5)
        fx(boom() * 0.7, 170.0, 0.8); fx(sparkle(14, 86), 170.05, 0.45); fx(bell(mtof(86), 2.4), 176.2, 0.3)
        if EP == 'sigillib':
            fx = _fx0
            fx(crowd(24.0, 0, 0.5), 0.0, 0.6)                                   # folla dell'arena (il pezzo lungo inizia prima del primo taglio)
            # il Sigillo nero resta aperto e risucchia l'arena
            fx(lowthunder(4.0), 68.5, 0.9); fx(thunder(2.5), 68.6, 0.5); fx(rise(3.0, 120, 600) * 0.8, 68.6, 0.5)
            d = 7.2; t = tt(d); fx(lp(noise(d), 380) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * t) ** 2) * np.clip(t / 1.0, 0, 1) * np.clip((d - t) / 0.3, 0, 1) * 1.6, 68.5, 0.3)
            for a in (69.2, 69.9, 71.0, 72.3): fx(zapS(0.5), a, 0.2, np.sin(a * 3) * 0.6)
            fx(lowthunder(3.0), 71.6, 0.35); fx(thump(0.5, 60, 1.0), 73.3, 0.5)
            for i in range(5): fx(beep(900 if i % 2 else 760), 73.5 + i * 0.42, 0.35)    # l'inchiostro sta finendo
            # la scelta
            fx(bass_hit() * 0.7, 76.72, 0.6); fx(lowthunder(2.5) * 0.6, 76.9, 0.4, -0.5); fx(bell(mtof(62), 2.0), 76.9, 0.35, -0.5)
            fx(zapS(0.6), 81.08, 0.45, 0.5); fx(bell(mtof(81), 2.0), 81.1, 0.35, 0.5); fx(sparkle(10, 88), 81.15, 0.3, 0.5)
            fx(pop(800), 86.6, 0.4, -0.3); fx(pop(950), 86.95, 0.4, 0.3)

else:
    fx(sparkle(8, 86), 1.6, 0.35)                                                  # "Nerino"
    t = 0.7
    while t < 2.3: fx(lp(noise(0.08), 2500) * np.exp(-tt(0.08) * 25) * 0.25, t, 0.4, -0.2); t += 0.11   # penna che scrive
    fx(swish(0.8), 3.3, 0.4, 0.4); fx(sparkle(6, 90), 3.6, 0.3)                    # l'ombra vola libera
    fx(bass_hit() * 0.7, 7.55, 0.7)                                                # "non è più lui"
    t = 8.8
    while t < 11.0: fx(step(0.8), t, 0.4, 0.1); fx(swish(0.2), t + 0.3, 0.12, -0.3); t += 1 / 3.2
    fx(pop(900), 11.9, 0.45); fx(sparkle(8, 88), 11.95, 0.35)                      # batti cinque
    fx(pop(600), 13.6, 0.25); fx(pop(700), 14.1, 0.25)
    t = 15.4
    while t < 17.6: fx(step(0.6), t, 0.35, 0.1); t += 1 / 2.6                      # passi da solo
    fx(pop(450), 18.3, 0.3)
    put2(L, R, drone(mtof(38), 8.8, 0.06), 19.9, 1.0, 0)
    fx(swish(0.6), 20.4, 0.3, 0.3); fx(sparkle(10, 78), 24.1, 0.35); fx(sparkle(6, 92), 27.0, 0.3)
    t = 29.2
    while t < 31.2: fx(step(0.6), t, 0.35, 0.4 - (t - 29.2) * 0.2); t += 0.38      # Tommaso entra
    fx(sparkle(4, 96), 33.0, 0.2); fx(pop(480), 35.4, 0.3)
    fx(bass_hit() * 0.5, 38.0, 0.5); fx(hiss(0.5), 38.05, 0.25)                    # lo sguardo
    for c in [39.35, 39.75, 40.45, 40.9]: fx(swish(0.25), c, 0.35, 0.3)            # sfarfallio dell'ombra
    fx(bass_hit() * 0.4, 40.9, 0.4)
    fx(whoosh(0.6), 43.8, 0.35); fx(sparkle(8, 76), 44.5, 0.3)                     # dentro la pozzanghera
    fx(clink(), 46.5, 0.35, -0.3); fx(sparkle(5, 86), 47.4, 0.25)
    fx(swish(1.0), 53.9, 0.4, 0.3); fx(sparkle(6, 82), 54.3, 0.3)                  # Nerino sul muro
    fx(whoosh(1.0), 56.4, 0.4); fx(sparkle(10, 74), 56.9, 0.35)                    # il portale si apre
    fx(bass_hit() * 0.6, 60.0, 0.6)                                                # "mezzanotte"

# silenzio vero prima della scelta: anche gli effetti si spengono
if EP != 'sigilli':
    i0, i1 = int(S0 * SR), int((S0 + 0.25) * SR)
    for b in (FX_L, FX_R): b[i0:i1] *= np.linspace(1, 0, i1 - i0); b[i1:int(S1 * SR)] = 0
if EP in ('like', 'likea', 'sigillib', 'sig2a', 'sig2b'):                         # anche i tamburi aggiunti dopo si fermano col silenzio
    for b in (L, R): b[i0:i1] *= np.linspace(1, 0, i1 - i0); b[i1:int(S1 * SR)] = 0
# ------------------------------------------------------------------ VOCE + ducking + mix
w = wave.open(os.path.join(ROOT, f'audio/{EP}/vo_full.wav')); vo = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768; vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
hop = 441; ev = np.sqrt(np.convolve(vo ** 2, np.ones(hop * 8) / (hop * 8), 'same'))
duck = 1 - (0.6 if EP not in SIGEPS else 0.78) * np.clip(ev / 0.05, 0, 1); duck = np.convolve(duck, np.ones(4410) / 4410, 'same')
tm = np.arange(N) / SR
mus = 0.55 * np.interp(tm, [0, C['urg'] - 9, C['urg'], S0, S1, C['final'], DUR], [1.6, 1.6, 1.8, 2.3, 1.6, 1.9, 2.6]) if EP not in SIGEPS else (0.36 * np.interp(tm, [0, 176.0, 179.6, DUR], [1.8, 1.9, 0.4, 0.0]) if EP == 'sigilli' else
      0.36 * np.interp(tm, [0, C['urg'] - 4, C['urg'], S0, S1, C['final'], DUR], [1.8, 1.8, 2.0, 2.4, 1.4, 1.7, 1.9]))
FXG = 0.65 if EP not in SIGEPS else 0.42; FXD = 1 if EP not in SIGEPS else (0.45 + 0.55 * duck)
outL = L * duck * mus + FX_L * FXG * FXD + vo; outR = R * duck * mus + FX_R * FXG * FXD + vo
for dl, g in [(0.031, 0.16), (0.053, 0.1)]:
    k = int(dl * SR); outL[k:] += (L[:-k] * duck[:-k] * mus[:-k] + FX_L[:-k] * FXG) * g; outR[k:] += (R[:-k] * duck[:-k] * mus[:-k] + FX_R[:-k] * FXG) * g * 0.9
from scipy.ndimage import maximum_filter1d, minimum_filter1d
from scipy.signal import lfilter
if EP in GD_MOOD:   # 1 s di silenzio vero prima del dilemma (anche le code degli effetti)
    _a, _b, _f, _g = int(S0 * SR), int(S1 * SR), int(0.08 * SR), int(0.02 * SR)
    _e = np.ones(len(outL)); _e[_a:_a + _f] = np.linspace(1, 0, _f); _e[_a + _f:_b] = 0; _e[_b:_b + _g] = np.linspace(0, 1, _g); outL *= _e; outR *= _e
r0 = np.sqrt(((outL ** 2 + outR ** 2) / 2).mean()); g0 = 10 ** (-16 / 20) / r0; outL *= g0; outR *= g0
pk = maximum_filter1d(np.maximum(np.abs(outL), np.abs(outR)), int(0.005 * SR))
gain = minimum_filter1d(np.minimum(1.0, 0.89 / np.maximum(pk, 1e-9)), int(0.01 * SR))
rel = np.exp(-1 / (0.08 * SR)); red = lfilter([1 - rel], [1, -rel], 1 - gain); gain = np.minimum(gain, 1 - red)
la = int(0.004 * SR); gain = np.concatenate([gain[la:], np.ones(la)])
outL *= gain; outR *= gain
st = np.stack([np.clip(outL, -0.95, 0.95), np.clip(outR, -0.95, 0.95)], 1)
w = wave.open(os.path.join(ROOT, f'audio/{EP}/mix.wav'), 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close()
def rms(a, b): s = st[int(a * SR):int(b * SR)]; return 20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-9)
print(EP, 'mix ok; RMS dB 0-15:%.1f urg:%.1f silenzio:%.1f scelta:%.1f totale:%.1f clip:%d' % (rms(0, 15), rms(C['urg'], S0), rms(S0 + 0.1, S1 - 0.1), rms(S1, DUR), rms(0, DUR), int((np.abs(st) >= 0.95).sum())))
