#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Build the full 58s audio mix: gentle mystery music (rises, stops 1s before
the choice) + 6 narration segments placed on the timeline. Output audio.wav
(24000 Hz mono), aligned to the render timeline."""
import wave, os, numpy as np

SR = 24000
TOTAL = 58.0
N = int(TOTAL * SR)
HERE = os.path.dirname(os.path.abspath(__file__))

SEG_FILES = [f"audio/seg{i}.wav" for i in range(6)]
GAPS = [0.6, 0.4, 0.4, 0.4, 0.4]
MUSIC_END = 41.6   # music stops ~1s before the choice scene (42.64)

def load(path):
    w = wave.open(os.path.join(HERE, path), "rb")
    a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
    return a, w.getframerate()

# ---- schedule narration
sched = []
t = 0.0
for i, f in enumerate(SEG_FILES):
    a, sr = load(f)
    assert sr == SR, f"sr mismatch {sr}"
    sched.append((t, a))
    t += len(a) / SR + (GAPS[i] if i < len(GAPS) else 0.0)

mix = np.zeros(N, dtype=np.float64)
for start, a in sched:
    i0 = int(start * SR)
    i1 = min(N, i0 + len(a))
    mix[i0:i1] += a

# ---- procedural gentle mystery music: warm evolving pad, slow rise
n = N
tt = np.arange(n) / SR
music = np.zeros(n, dtype=np.float64)
# a Dm-ish warm chord with shimmer: D3, A3, D4, F4, A4
def note(freq, amp, phase=0.0, lfo=0.0, lfo_depth=0.0):
    inst = amp * np.sin(2 * np.pi * freq * tt + phase)
    if lfo_depth:
        inst *= (1.0 + lfo_depth * np.sin(2 * np.pi * lfo * tt))
    return inst
chord = [
    (146.83, 0.16, 0.0, 0.07, 0.35),   # D3
    (220.00, 0.14, 0.3, 0.07, 0.4),    # A3
    (293.66, 0.13, 0.6, 0.07, 0.4),    # D4
    (349.23, 0.10, 0.1, 0.09, 0.5),    # F4
    (440.00, 0.08, 0.8, 0.11, 0.6),    # A4 shimmer
]
for f, a, ph, lfo, dep in chord:
    music += note(f, a, ph, lfo, dep)
# soft sparkly high octave that rises
shimmer = 0.05 * np.sin(2 * np.pi * 880.0 * tt) * (1 + 0.8 * np.sin(2 * np.pi * 0.09 * tt))
music += shimmer
# gentle tremolo / swell
env = 1.0 + 0.25 * np.sin(2 * np.pi * 0.06 * tt)
music *= env
# amplitude ramps up over time (rising), capped
ramp = np.clip((tt / 30.0), 0.0, 1.0)
ramp = 0.25 + 0.75 * ramp
music *= ramp
# gentle low-pass by smoothing
k = int(0.012 * SR)
kern = np.ones(k) / k
music = np.convolve(music, kern, mode="same")
# normalize
music /= (np.max(np.abs(music)) + 1e-9)
music *= 0.5
# hard stop at MUSIC_END (with tiny 30ms fade to avoid click)
stop = int(MUSIC_END * SR)
fade = int(0.03 * SR)
music[stop - fade:stop] *= np.linspace(1, 0, fade)
music[stop:] = 0.0

# ---- procedural SFX: pen writing, clock ticks, sparkles, footsteps, bark
sfx = np.zeros(n, dtype=np.float64)

def add(buf, start, gain=0.6):
    i0 = int(start * SR); i1 = min(n, i0 + len(buf))
    sfx[i0:i1] += buf[:i1 - i0] * gain

def pen_scribble(dur):
    dur = int(dur * SR)
    t = np.arange(dur) / SR
    rng = np.random.RandomState(1)
    nz = rng.standard_normal(dur) * (0.5 + 0.5 * np.sin(2 * np.pi * 8 * t))
    k = int(0.004 * SR); nz = np.convolve(nz, np.ones(k) / k, mode="same")
    return nz * 0.18

def tick():
    d = int(0.06 * SR); t = np.arange(d) / SR
    return np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 60) * 0.25

def sparkle():
    d = int(0.25 * SR); t = np.arange(d) / SR
    v = (np.sin(2 * np.pi * (1800 + 1200 * (1 - t * 4)) * t) * np.exp(-t * 12))
    return v * 0.12

def step():
    d = int(0.12 * SR); t = np.arange(d) / SR
    return np.sin(2 * np.pi * 120 * t) * np.exp(-t * 18) * 0.22

def bark(distant=True):
    d = int(0.45 * SR); t = np.arange(d) / SR
    f = 300 + 120 * np.sin(2 * np.pi * 6 * t)
    v = np.sin(2 * np.pi * f * t) * np.exp(-t * 8) * np.sin(np.pi * t / 0.45)
    v = np.convolve(v, np.ones(int(0.006 * SR)) / int(0.006 * SR), mode="same")
    if distant:
        v = np.convolve(v, np.ones(int(0.02 * SR)) / int(0.02 * SR), mode="same") * 0.4
    return v * 0.18

# pen writing during hook and ending notebook writes
for s in (0.3, 1.0, 1.7, 2.4, 3.1):
    add(pen_scribble(0.9), s, 0.6)
for s in (49.2, 50.2, 51.2, 52.2, 53.2):
    add(pen_scribble(0.9), s, 0.6)
# clock ticks during tension
tk = 31.0
while tk < 42.0:
    add(tick(), tk, 0.9); tk += 0.62
# sparkles during magic/prophecy scenes
sp = 19.5
while sp < 30.2:
    add(sparkle(), sp + np.random.rand() * 0.4, 0.5); sp += 1.3
# footsteps while Zoe walks (tension)
st = 31.4
while st < 42.0:
    add(step(), st, 0.5); st += 0.7
add(bark(True), 21.5, 1.0)   # distant bark in park/prophecy
add(sparkle(), 42.8, 0.6)
add(sparkle(), 43.4, 0.6)

# mix: duck music under narration, keep SFX audible
speech_env = np.zeros(n)
for start, a in sched:
    i0 = int(start * SR); i1 = min(N, i0 + len(a))
    speech_env[i0:i1] = 1.0
# smooth duck
kd = int(0.05 * SR)
duck = np.convolve(speech_env, np.ones(kd) / kd, mode="same")
duck_gain = 1.0 - 0.75 * np.clip(duck, 0, 1)
music_mixed = music * duck_gain

final = music_mixed + mix * 0.9 + sfx * 0.9
final = np.clip(final, -1.0, 1.0)
out = (final * 32767).astype(np.int16)

with wave.open(os.path.join(HERE, "audio.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(out.tobytes())
print("audio.wav written", len(out) / SR, "s; narration ends at %.2f" % (max(s + len(a) / SR for s, a in sched)))
print("music ends at %.2f" % MUSIC_END)
