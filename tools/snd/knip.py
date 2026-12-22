#!/usr/bin/env python3
"""V5 · opnames knippen. Haalt CC0-opnames van freesound.org (de openbare voorbeelden, 128 kbit/s), knipt ze en maakt:
  assets/snd/los.mp3     alle losse geluiden achter elkaar, met een tik als ijkpunt aan het begin (zie js/opname.js)
  assets/snd/<naam>.mp3  lussen (kneipe, kantoor, regen)
  js/opnamedata.js       waar elk geluid staat
Gebruik: python3 tools/snd/knip.py [map met downloads]     Nodig: numpy, scipy, ffmpeg. Bronnen: CREDITS.md."""
import os, subprocess, sys, json
import numpy as np
from scipy.signal import butter, sosfiltfilt
SR = 44100; D = sys.argv[1] if len(sys.argv) > 1 else "/tmp/snd"; OUT = "assets/snd"
SRC = {332073: 5832939, 616840: 97550, 177046: 71257, 334143: 5902878, 380651: 5902878, 334140: 5902878, 205817: 770707, 208104: 2943165, 164807: 1460963, 318687: 1147663, 345955: 191884,
       470710: 9906084, 320148: 140737, 136778: 2207512, 421030: 7478740, 676375: 14682229, 395876: 2808036, 380686: 5734792, 843683: 5832939, 540770: 10953720, 170445: 1661766, 360488: 1738686}
def load(i):
    p = f"{D}/{i}.mp3"
    if not os.path.exists(p): subprocess.run(["curl", "-s", "-m", "90", "-o", p, f"https://cdn.freesound.org/previews/{i // 1000}/{i}_{SRC[i]}-hq.mp3"], check=True)
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).astype(np.float64)
C = {}
def src(i):
    if i not in C: C[i] = load(i)
    return C[i]
def filt(x, lo=None, hi=None):
    if lo: x = sosfiltfilt(butter(3, lo, "high", fs=SR, output="sos"), x)
    if hi: x = sosfiltfilt(butter(3, hi, "low", fs=SR, output="sos"), x)
    return x
def cut(i, a, b, lo=40, hi=None, fi=0.004, fo=0.05, peak=0.8):
    x = filt(src(i)[int(max(0, a - 0.2) * SR):int((b + 0.2) * SR)].copy(), lo, hi); s = int((a - max(0, a - 0.2)) * SR); x = x[s:s + int((b - a) * SR)]
    n = min(len(x), int(fi * SR)); m = min(len(x), int(fo * SR)); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 1.5
    return x / max(1e-6, np.abs(x).max()) * peak
def onsets(i, a, b, gap, lo=80, thr=0.25, pre=0.012):
    """begin van elke tik of stap tussen a en b"""
    x = np.abs(filt(src(i)[int(a * SR):int(b * SR)].copy(), lo)); h = 220; e = np.array([x[k * h:(k + 1) * h].max() for k in range(len(x) // h)]); t = thr * np.percentile(e, 99.5); r = []; last = -9
    for k in range(1, len(e)):
        if e[k] > t and k * h / SR - last > gap: r.append(a + k * h / SR - pre); last = k * h / SR
    return r
def best(i, on, d, n, **kw):
    """de n stukken met de minste rommel vlak vóór de volgende tik"""
    c = [cut(i, t, t + d, **kw) for t in on]; tail = [np.sqrt((x[int(len(x) * 0.7):int(len(x) * 0.9)] ** 2).mean()) for x in c]
    return [c[k] for k in sorted(np.argsort(tail)[:n])]
def mix(*parts):
    n = max(int(t * SR) + len(x) for t, x in parts); y = np.zeros(n)
    for t, x in parts: k = int(t * SR); y[k:k + len(x)] += x
    return y
Z = {}
Z["ring"] = [cut(332073, 0.0, 2.9, lo=200, fo=1.2, peak=0.7)]
Z["hook"] = [cut(616840, 3.02, 3.62, lo=120)]
Z["hang"] = [cut(616840, 5.82, 6.35, lo=120)]
Z["doorin"] = [cut(334143, 18.42, 20.4, lo=45, fo=0.9, peak=0.85)]
Z["knock"] = [cut(540770, 0.535, 0.735, lo=60, fo=0.04), cut(540770, 1.20, 1.55, lo=60, fo=0.12)]
Z["stamp"] = [cut(470710, 0.465, 0.95, lo=35, fo=0.2, peak=0.95)]
Z["drawer"] = [cut(421030, 1.95, 2.75, lo=50, fi=0.03, fo=0.15), cut(421030, 5.32, 6.05, lo=50, fi=0.03, fo=0.15)]
Z["paper"] = [cut(320148, 6.9, 7.7, lo=250, fo=0.1, peak=0.6), cut(320148, 1.95, 2.55, lo=250, fo=0.1, peak=0.6), cut(136778, 0.55, 1.5, lo=250, fo=0.3, peak=0.6)]
Z["shutter"] = [mix((0, cut(676375, 2.17, 2.52, lo=80)), (0.42, cut(676375, 0.08, 1.16, lo=200, peak=0.35)))]
Z["bell"] = [cut(318687, 0.0, 0.88, lo=400, fo=0.3, peak=0.5)]
Z["carriage"] = [cut(345955, 1.68, 2.72, lo=100, fo=0.15, peak=0.6)]
Z["key"] = best(164807, onsets(164807, 8.5, 20.5, 0.35, lo=300), 0.2, 7, lo=150, fo=0.08)
Z["stone"] = best(205817, onsets(205817, 0.4, 39.5, 0.45, lo=150), 0.34, 8, lo=70, fo=0.12, peak=0.7)
Z["wood"] = best(208104, onsets(208104, 12.6, 29.0, 0.6, lo=60), 0.42, 6, lo=45, fo=0.15, peak=0.7)
Z["coal"] = [cut(395876, 17.4, 18.9, lo=350, fo=0.4), cut(395876, 1.0, 2.0, lo=350, fo=0.3)]
Z["shred"] = [cut(360488, 9.0, 11.2, lo=60, fi=0.25, fo=0.5, peak=0.6)]
Z["tick"] = best(170445, onsets(170445, 2.0, 14.0, 0.3, lo=500), 0.09, 2, lo=500, fo=0.03, peak=0.6)
Z["tram"] = [cut(177046, 176.0, 191.5, lo=35, hi=2600, fi=3.0, fo=4.0, peak=0.8)]
Z["train"] = [cut(380686, 2.0, 13.5, lo=35, hi=3500, fi=2.0, fo=3.0, peak=0.8)]
GAP = 0.12; y = [np.zeros(int(0.15 * SR))]; tik = np.zeros(int(0.002 * SR)); tik[:] = 0.99; y += [tik, np.zeros(int(0.25 * SR))]; pos = sum(map(len, y)); cues = {}
for k, L in Z.items():
    cues[k] = []
    for x in L: cues[k].append([round((pos - 0.15 * SR) / SR, 4), round(len(x) / SR, 3)]); y += [x, np.zeros(int(GAP * SR))]; pos += len(x) + int(GAP * SR)
def mp3(x, name, br):
    p = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", br, f"{OUT}/{name}.mp3"], input=np.clip(x, -1, 1).astype(np.float32).tobytes()); assert p.returncode == 0
os.makedirs(OUT, exist_ok=True); mp3(np.concatenate(y), "los", "80k")
# lussen: het einde loopt over in het begin (2 s); daarna een stukje vóór en na de lus, zodat de stilte die mp3 toevoegt buiten de lus valt
loops = {}
def loop(name, i, a, n, lo=60, hi=None, rms=0.08, br="56k"):
    f = int(2 * SR); N = int(n * SR); x = filt(src(i)[int(a * SR):int(a * SR) + N + f].copy(), lo, hi); w = np.linspace(0, np.pi / 2, f)
    L = x[:N].copy(); L[:f] = x[:f] * np.sin(w) + x[N:N + f] * np.cos(w); L *= rms / np.sqrt((L ** 2).mean()); L = np.tanh(L * 1.2) / 1.2
    p = int(0.25 * SR); mp3(np.concatenate([L[-p:], L, L[:p]]), name, br); loops[name] = [0.12, round(N / SR, 4)]
loop("kneipe", 334140, 42, 26, hi=6000)
loop("kantoor", 843683, 33.2, 10.2, lo=120, hi=2200)
loop("regen", 380651, 30, 20, lo=120, hi=5500)
open("js/opnamedata.js", "w").write("// Gemaakt door tools/snd/knip.py: niet met de hand aanpassen. [begin na de ijktik, duur] in seconden.\nexport const CUES = " + json.dumps(cues) + ";\nexport const LOOPS = " + json.dumps(loops) + ";   // [begin van de lus in het bestand, lengte]\n")
for k, v in cues.items(): print(k, len(v), [d for _, d in v][:8])
