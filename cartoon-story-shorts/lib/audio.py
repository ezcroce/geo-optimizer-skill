"""Audio engine: decodifica voci, ducking automatico della musica sotto la voce,
catalogo SFX sintetizzati (scintille, beep, tonfo, sweep, battito, riser) e mix finale.
Ricette identiche a quelle verificate nell'episodio "Leo e il blackout" v8/v9."""
import os, subprocess, wave as _wave
import numpy as np
import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
SR = 44100


def get_duration(path):
    """Durata di un file audio tramite ffmpeg (parse di Duration)."""
    r = subprocess.run([FFMPEG, "-i", path], capture_output=True, text=True)
    for line in r.stderr.splitlines():
        if "Duration:" in line:
            t = line.split("Duration:")[1].split(",")[0].strip()
            h, m, s = t.split(":")
            return int(h)*3600 + int(m)*60 + float(s)
    raise RuntimeError(path)


def decode_pcm(path):
    """Decodifica mono float32 a SR fissa (pipeline ffmpeg -> pcm_f32le)."""
    r = subprocess.run([FFMPEG, "-i", path, "-f", "f32le", "-acodec", "pcm_f32le",
                        "-ac", "1", "-ar", str(SR), "-"], capture_output=True)
    return np.frombuffer(r.stdout, dtype=np.float32).copy()


def _crackle(amp=0.5, dur=0.07):
    n = int(dur*SR)
    return (np.random.randn(n)*np.exp(-np.linspace(0, 6, n))*amp).astype(np.float32)


def _beep(f=880, d=0.09, amp=0.35):
    x = np.arange(int(d*SR))/SR
    return (np.sin(2*np.pi*f*x)*amp).astype(np.float32)


def _thump(f=52, d=0.30, amp=0.85):
    x = np.arange(int(d*SR))/SR
    return (np.sin(2*np.pi*f*x)*np.exp(-x*9)*amp).astype(np.float32)


def _sweep(d=1.3, amp=0.22):
    x = np.arange(int(d*SR))/SR
    f = 600 + 400*(x/d)
    return (np.sin(2*np.pi*f*x)*(0.6+0.4*np.sin(2*np.pi*6*x))*amp).astype(np.float32)


def _heartbeat(beats=3, amp=0.75):
    """Sequenza lub-dub; usare per il panico (es. sotto il countdown)."""
    out, pos = [], 0.0
    for k in range(beats):
        out.append((pos, _thump(48, 0.14, amp)))
        out.append((pos+0.22, _thump(44, 0.12, amp*0.6)))
        pos += 1.0
    return out


def _riser(d=4.2, amp=0.42):
    """Rumore filtrato che cresce: mettere prima della scelta per la tensione."""
    n = int(d*SR)
    rz = np.random.randn(n).astype(np.float32)
    rr = np.convolve(rz, np.ones(24, np.float32)/24, mode="same")
    return (rr*np.linspace(0, 1, n)**2*amp).astype(np.float32)


def _ding(f=1320, d=0.5, amp=0.28):
    x = np.arange(int(d*SR))/SR
    return (np.sin(2*np.pi*f*x)*np.exp(-x*6)*amp).astype(np.float32)


def _rumble(d, amp=0.28):
    n = int(d*SR)
    rng = np.random.randn(n).astype(np.float32)
    rum = np.cumsum(rng)
    rum -= np.linspace(rum[0], rum[-1], n)
    rum /= (np.abs(rum).max()+1e-9)
    return (rum*amp).astype(np.float32)


def add_event(buf, sig, t0):
    i0 = int(t0*SR)
    i1 = min(i0+len(sig), len(buf))
    if i1 > i0:
        buf[i0:i1] += sig[:i1-i0]


def mix_timeline(voice_clips, starts, intensities, total, sfx_events, out_wav,
                 music_base=0.55, duck_gain=0.68, peak=0.9):
    """Mix finale.

    voice_clips : lista di percorsi mp3/wav (None = solo musica), uno per segmento
    starts      : tempi di inizio di ogni segmento (secondi)
    intensities : intensità musica per segmento 0..1 (sale con la tensione)
    total       : durata totale del video (secondi)
    sfx_events  : lista di dict {kind, t, ...} con kind in
                  crackle|beep|thump|sweep|heartbeat|riser|ding|rumble
    """
    N = int((total + 1.0) * SR)
    voice = np.zeros(N, np.float32)
    for clip, st in zip(voice_clips, starts):
        if clip:
            v = decode_pcm(clip)
            i0 = int(st*SR)
            i1 = min(i0+len(v), N)
            if i1 > i0:
                voice[i0:i1] += v[:i1-i0]
    # ducking: maschera attorno alla voce (smorzata) -> musica abbassata quando parla il narratore
    mask = (np.abs(voice) > 1e-3).astype(np.float32)
    mask = np.convolve(mask, np.ones(4410, np.float32)/4410, mode="same")
    duck = 1.0 - duck_gain*np.clip(mask*8, 0, 1)

    # musica: drone basso con intensità per segmento
    tt = np.arange(N)/SR
    env = np.zeros(N, np.float32)
    for inten, st in zip(intensities, starts):
        i0 = int(st*SR)
        i1 = min(i0+int(4.0*SR), N)   # l'intensità vale per il segmento (stima generica: max 4s)
        env[i0:i1] = np.maximum(env[i0:i1], inten)
    music = (0.16*np.sin(2*np.pi*55*tt) + 0.10*np.sin(2*np.pi*82.5*tt)
             + 0.06*np.sin(2*np.pi*110*tt)*(0.6+0.4*np.sin(2*np.pi*1.3*tt)))
    music += 0.09*(np.sin(2*np.pi*2.2*tt)**2)*(0.4+0.6*env)
    music = (music*env*duck*music_base).astype(np.float32)

    # sfx
    sfx = np.zeros(N, np.float32)
    for ev in sfx_events:
        k, t0 = ev["kind"], ev["t"]
        if k == "crackle":
            add_event(sfx, _crackle(ev.get("amp", 0.5)), t0)
        elif k == "beep":
            add_event(sfx, _beep(ev.get("f", 880), ev.get("d", 0.09), ev.get("amp", 0.35)), t0)
        elif k == "thump":
            add_event(sfx, _thump(ev.get("f", 52), ev.get("d", 0.30), ev.get("amp", 0.85)), t0)
        elif k == "sweep":
            add_event(sfx, _sweep(ev.get("d", 1.3), ev.get("amp", 0.22)), t0)
        elif k == "heartbeat":
            for pos, sig in _heartbeat(ev.get("beats", 3), ev.get("amp", 0.75)):
                add_event(sfx, sig, t0+pos)
        elif k == "riser":
            add_event(sfx, _riser(ev.get("d", 4.2), ev.get("amp", 0.42)), t0)
        elif k == "ding":
            add_event(sfx, _ding(ev.get("f", 1320), ev.get("d", 0.5), ev.get("amp", 0.28)), t0)
        elif k == "rumble":
            add_event(sfx, _rumble(ev.get("d", 7.0), ev.get("amp", 0.28)), t0)
        else:
            raise ValueError(k)

    mix = voice + music + sfx
    mix = np.clip(mix/(np.abs(mix).max()+1e-9)*peak, -0.95, 0.95)
    with _wave.open(out_wav, "w") as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR)
        wf.writeframes((mix*32767).astype(np.int16).tobytes())
    return out_wav
