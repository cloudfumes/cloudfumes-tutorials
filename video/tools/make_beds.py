# Synthesised music beds for Shorts (no licences, no credits): "news" (driving pulse) and "pulse" (soft arpeggio).
import numpy as np, wave, subprocess, sys
SR = 44100
def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def tone(f, dur, wave_="sine", d=0.2, vol=0.3):
    n = int(SR * dur); t = np.arange(n) / SR
    w = np.sin(2*np.pi*f*t) if wave_ == "sine" else (2*((f*t) % 1)-1) if wave_ == "saw" else np.sign(np.sin(2*np.pi*f*t))
    return w * env(n, d=d) * vol
def kick():
    n = int(SR*0.35); t = np.arange(n)/SR; fr = 120*np.exp(-t*18)+45
    return np.sin(2*np.pi*np.cumsum(fr)/SR) * np.exp(-t*9) * 0.9
def hat():
    n = int(SR*0.05); return np.random.uniform(-1,1,n) * env(n, 0.001, 0.015) * 0.18
def bed(kind, secs=100):
    out = np.zeros(int(SR*secs)+SR)
    bpm = 112 if kind == "news" else 96; beat = 60/bpm
    prog = [55, 55, 43.65, 49] if kind == "news" else [220, 261.6, 196, 174.6]
    nb = int(secs/beat)
    for b in range(nb):
        i = int(b*beat*SR); root = prog[(b//8) % 4]
        def add(x, at=i):
            out[at:at+len(x)] += x[:len(out)-at]
        if kind == "news":
            if b % 2 == 0: add(kick())
            add(hat(), i + int(beat/2*SR))
            for s in range(2): add(tone(root*2 if s else root, beat/2, "saw", 0.12, 0.16), i + int(s*beat/2*SR))
            if b % 8 == 0: add(tone(root*4, beat*4, "sine", 1.2, 0.07))
        else:
            arp = [1, 1.25, 1.5, 2]
            for s in range(4): add(tone(root*arp[s], beat/4, "sine", 0.18, 0.12), i + int(s*beat/4*SR))
            if b % 4 == 0: add(tone(root/2, beat*4, "sine", 1.5, 0.12)); add(kick()*0.5)
    out = out / np.max(np.abs(out)) * 0.8
    return out
for kind in ["news", "pulse"]:
    d = (bed(kind) * 32767).astype(np.int16)
    with wave.open(f"/tmp/{kind}.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"/tmp/{kind}.wav", "-b:a", "128k", f"assets/{kind}.mp3"], check=True)
    print(kind, "ok")
