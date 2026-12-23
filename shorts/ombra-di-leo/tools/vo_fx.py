# Effetti sulle voci registrate: audio/<ep>/raw/*.wav -> audio/<ep>/vo/*.wav (44,1 kHz mono)
#   narr: un po' più veloce · figura: più grave + eco · sistema: robotico (chorus metallico + tremolo) e più veloce
# Uso: python vo_fx.py likea
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
FF = os.environ.get('FFMPEG', '/tmp/ffmpeg')
FX = {
    'likea': {
        'narr': 'atempo=1.13,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,volume=1.1',
        'leo': 'acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80',
        'mago': 'aecho=0.85:0.5:60:0.18',
        'figura': 'asetrate=44100*0.8,aresample=44100,atempo=1.35,lowshelf=g=5:f=160,aecho=0.8:0.75:140|300:0.38|0.22,volume=1.25',
        'sistema': 'highpass=f=200,lowpass=f=7200,chorus=0.7:0.9:6|11:0.5|0.4:0.5|0.8:1.2|1.8,tremolo=f=55:d=0.22,atempo=1.3,volume=1.3',
    },
    'sigilli': {
        'narr': 'atempo=1.05,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,volume=1.1',
        'leo': 'acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80',
        'leo2': 'acompressor=threshold=-20dB:ratio=3:attack=3:release=60,volume=1.15',
        'giudice': 'aecho=0.85:0.9:70:0.15,acompressor=threshold=-24dB:ratio=3:attack=5:release=80,volume=15dB',
        'selene': 'acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80',
        'dorian': 'atempo=0.95,lowshelf=g=2:f=160',
        'malvia': 'lowshelf=g=3:f=170,aecho=0.8:0.7:110|240:0.28|0.16,volume=1.15',
        'orfeo': 'lowshelf=g=2:f=180,aecho=0.85:0.8:50:0.12,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=80,volume=2dB',
        'servitore': 'asetrate=44100*0.92,aresample=44100,atempo=1.06,highpass=f=90,aecho=0.8:0.6:90:0.15',
    },
    'sigillib': {      # versione 1:30 con scelta A/B: battute nuove (le altre vengono da audio/sigilli)
        'orfeo_p': 'lowshelf=g=2:f=180,aecho=0.85:0.8:50:0.12,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=80,volume=2dB',
        'leo_ab': 'atempo=1.06,acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80',
    },
    'sig2a': {         # Sigilli di Tempesta parte 2 (scelta A): stesse voci ed effetti del pilota
        'leo': 'atempo=1.04,acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80',
        'selene': 'acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80',
        'dorian': 'atempo=0.97,lowshelf=g=2:f=160',
        'malvia': 'lowshelf=g=3:f=170,aecho=0.8:0.7:110|240:0.28|0.16,volume=1.15',
        'orfeo': 'lowshelf=g=2:f=180,aecho=0.85:0.8:50:0.12,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=80,volume=2dB',
    },
    'sig2b': {         # Sigilli di Tempesta parte 2 (scelta B): stesse voci ed effetti del pilota
        'leo': 'atempo=1.04,acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80',
        'selene': 'acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80',
        'dorian': 'atempo=0.97,lowshelf=g=2:f=160',
        'malvia': 'lowshelf=g=3:f=170,aecho=0.8:0.7:110|240:0.28|0.16,volume=1.15',
        'orfeo': 'lowshelf=g=2:f=180,aecho=0.85:0.8:50:0.12,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=80,volume=2dB',
        'giudice': 'aecho=0.85:0.9:70:0.15,acompressor=threshold=-24dB:ratio=3:attack=5:release=80,volume=15dB',
    },
    'messaggio': {     # Il messaggio da me stesso: narratore intimo (Leo), messaggi del tablet "digitali", l'altro Leo dietro la porta
        'narr': 'atempo=1.02,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,lowshelf=g=2:f=180,volume=1.1',
        'leo': 'atempo=1.03,acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80',
        'msg': 'atempo=1.04,highpass=f=260,lowpass=f=6500,aecho=0.8:0.5:28:0.22,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,volume=1.2',
        'altro': 'atempo=1.08,asetrate=44100*1.015,aresample=44100,tremolo=f=6:d=0.12,lowpass=f=3800,aecho=0.8:0.6:35|70:0.2|0.1,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,volume=1.3',
    },
    # Il gatto dell'orologio (serie in 5 episodi): narratore = Leo; i dialoghi sono in una clip sola (nonno, Bruno e Custode ricevono il loro effetto in build_p2)
    **{f'fz{i}': {'narr': 'atempo=1.04,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,lowshelf=g=2:f=180,volume=1.1',
                  'dlg': 'atempo=1.02,acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80'} for i in range(1, 6)},
    'fz1': {'narr': 'atempo=1.08,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,lowshelf=g=2:f=180,volume=1.1',
            'dlg': 'atempo=1.02,acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80'},
    # Il gatto che tutti hanno dimenticato: voci diverse per personaggio (narratore = Leo intimo, Custode basso e caldo con eco leggera)
    **{f'gd{i}': {'narr': 'atempo=1.04,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,lowshelf=g=2:f=180,volume=1.1',
                  'leo': 'atempo=1.03,acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80',
                  'nonna': 'acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80',
                  'custode': 'atempo=0.97,lowshelf=g=3:f=170,aecho=0.85:0.7:90|190:0.22|0.12,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=80,volume=1.1',
                  'mia': 'acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80',
                  'tommaso': 'acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80',
                  'pip': 'highshelf=g=2:f=3500,acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80'} for i in range(1, 6)},
    'gd1': {'narr': 'atempo=1.10,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,lowshelf=g=2:f=180,volume=1.1',
            'leo': 'atempo=1.07,acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80',
            'nonna': 'acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80',
            'custode': 'atempo=0.97,lowshelf=g=3:f=170,aecho=0.85:0.7:90|190:0.22|0.12,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=80,volume=1.1',
            'mia': 'acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80',
            'tommaso': 'acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80'},
    'cromia': {
        'narr': 'atempo=1.1,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,volume=1.1',
        'leo': 'acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80',
        'orsolo': 'lowshelf=g=2:f=180,aecho=0.85:0.4:50:0.12',
        'nebbio': 'asetrate=44100*0.9,aresample=44100,atempo=1.05,lowshelf=g=4:f=150,aecho=0.8:0.7:120|260:0.3|0.18,volume=1.2',
    },
}
# Pip (pp): narratore = Pip (voice-23, voce leggera) · Mamma Nuvola con un velo d'eco · Custode (cu): narratore = Leo
_cmp = 'acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80'
for _i in range(1, 6):
    FX[f'pp{_i}'] = {'narr': 'atempo=1.0,highshelf=g=2:f=3500,' + _cmp + ',volume=1.05', 'leo': 'atempo=1.0,' + _cmp, 'mia': _cmp, 'nonna': _cmp, 'tommaso': _cmp,
                     'mamma': 'lowshelf=g=2:f=200,aecho=0.85:0.6:70|150:0.18|0.1,' + _cmp + ',volume=1.1'}
    FX[f'cu{_i}'] = {'narr': FX['gd2']['narr'].replace('atempo=1.04', 'atempo=1.10'), 'custode': FX['gd2']['custode'].replace('atempo=0.97', 'atempo=1.0'), 'mia': _cmp, 'nonna': _cmp, 'tommaso': _cmp, 'ettore': _cmp}
# gd2/gd3: copione più lungo -> narratore e Leo un po' più veloci (come gd1) per stare nei 90 s
for _e in ('gd2', 'gd3'):
    FX[_e]['narr'] = FX[_e]['narr'].replace('atempo=1.04', 'atempo=1.12')
    FX[_e]['leo'] = FX[_e]['leo'].replace('atempo=1.03', 'atempo=1.06')
ep = sys.argv[1]
src = os.path.join(ROOT, 'audio', ep, 'raw'); dst = os.path.join(ROOT, 'audio', ep, 'vo'); os.makedirs(dst, exist_ok=True)
for name, flt in FX[ep].items():
    if not os.path.exists(os.path.join(src, name + '.wav')): continue
    subprocess.run([FF, '-loglevel', 'error', '-y', '-i', os.path.join(src, name + '.wav'), '-af', 'aresample=44100,' + flt, '-ar', '44100', '-ac', '1',
                    os.path.join(dst, name + '.wav')], check=True)
    print('ok', name)
