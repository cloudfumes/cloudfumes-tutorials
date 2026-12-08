"""Synthesises the small sound effects used in the tutorials (all original, no samples).
    python3 tools/make_sfx.py assets/sfx"""
import sys, wave
import numpy as np

R = 48000
out = sys.argv[1]
rng = np.random.default_rng(7)

def save(name, x):
    x = np.clip(x / (np.max(np.abs(x)) + 1e-9) * 0.9, -1, 1)
    with wave.open(f"{out}/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(R)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def t(sec): return np.arange(int(R * sec)) / R

def lowpass(x, a):  # one-pole
    y = np.zeros_like(x); acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc); y[i] = acc
    return y

# click: a short, soft mouse click
n = rng.standard_normal(len(t(0.03)))
click = lowpass(n, 0.35) * np.exp(-t(0.03) * 260) + 0.4 * np.sin(2 * np.pi * 2200 * t(0.03)) * np.exp(-t(0.03) * 400)
save("click", click)

# whoosh: filtered noise swelling and fading
n = rng.standard_normal(len(t(0.45)))
env = np.sin(np.pi * np.clip(t(0.45) / 0.45, 0, 1)) ** 2
whoosh = lowpass(n, 0.08) * env
save("whoosh", whoosh)

# pop: a soft bubble for items appearing
f = 520 + 380 * np.exp(-t(0.12) * 30)
pop = np.sin(2 * np.pi * np.cumsum(f) / R) * np.exp(-t(0.12) * 32)
save("pop", pop)

# marker: a quick dry-erase scribble
n = rng.standard_normal(len(t(0.35)))
mod = 0.6 + 0.4 * np.sin(2 * np.pi * 11 * t(0.35))
marker = (n - lowpass(n, 0.25)) * mod * np.sin(np.pi * t(0.35) / 0.35)
save("marker", marker * 0.6)

# chime: a gentle two-note ding for a reveal
tt = t(0.9)
chime = (np.sin(2 * np.pi * 880 * tt) * np.exp(-tt * 5) + 0.6 * np.sin(2 * np.pi * 1318.5 * tt) * np.exp(-(tt - 0.12).clip(0) * 5) * (tt > 0.12))
save("chime", chime)
print("ok")
