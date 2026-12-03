# Trascrizione con tempi parola per parola delle voci della Parte 2 (faster-whisper small int8) -> tools/asr_p2.json
import json, os, sys
from faster_whisper import WhisperModel
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
MODEL = os.environ.get('WHISPER_MODEL', '/tmp/wm/small')
m = WhisperModel(MODEL, device='cpu', compute_type='int8')
# uso: python asr_p2.py [ep ...]   (default p2a p2b; i risultati si aggiungono a tools/asr_p2.json)
OUT = os.path.join(HERE, 'asr_p2.json')
out = json.load(open(OUT)) if os.path.exists(OUT) else {}
for ep in (sys.argv[1:] or ['p2a', 'p2b']):
    for f in sorted(os.listdir(os.path.join(ROOT, 'audio', ep, 'vo'))):
        segs, _ = m.transcribe(os.path.join(ROOT, 'audio', ep, 'vo', f), language='it', word_timestamps=True, beam_size=5, condition_on_previous_text=False)
        ws = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in s.words]
        out[f'{ep}/{f}'] = ws
        print(ep, f, ' '.join(w[0] for w in ws), flush=True)
json.dump(out, open(OUT, 'w'), ensure_ascii=False, indent=0)
