# Analizza le clip della voce: inizio/fine del parlato e pause interne (per allineare le parole).
import sys, glob, json, wave, numpy as np
def load(f):
    w = wave.open(f); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    return x, sr
def env(x, sr, hop=0.01):
    n = int(sr * hop); m = len(x) // n
    return np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(1) + 1e-12)
if __name__ == '__main__':
    for f in sorted(glob.glob(sys.argv[1] + '/*.wav')):
        x, sr = load(f); e = env(x, sr); db = 20 * np.log10(e); thr = db.max() - 38
        sp = db > thr; idx = np.where(sp)[0]; s0, s1 = idx[0], idx[-1]
        gaps = []; i = s0
        while i < s1:
            if not sp[i]:
                j = i
                while j < s1 and not sp[j]: j += 1
                if j - i >= 8: gaps.append((round(i / 100, 2), round(j / 100, 2)))
                i = j
            else: i += 1
        print(f.split('/')[-1], 'len %.2f speech %.2f-%.2f' % (len(x) / sr, s0 / 100, s1 / 100), 'gaps', gaps)
