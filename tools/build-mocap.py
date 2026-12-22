"""Echte bewegingen: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu), BVH-omzetting van Bruce Hahne (cgspeed).
Haalt opnames op, knipt er een lus uit en schrijft per bot de draaiing ten opzichte van de T-houding (modelruimte, gezicht +z)
naar assets/anim/mocap.json. js/anim.js zet dat om naar het skelet van elke figuur. Gebruik: python3 tools/build-mocap.py [map met .bvh]"""
import json, os, sys, urllib.request
import numpy as np
SRC = "https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/%03d/%s.bvh"
DIR = sys.argv[1] if len(sys.argv) > 1 else "/tmp/mocap"
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "anim", "mocap.json")
MAP = {"Hips": "Hips", "Abdomen": "LowerBack", "Torso": "Spine", "Chest": "Spine1", "Neck": "Neck1", "Head": "Head",
       "UpperArmL": "LeftArm", "LowerArmL": "LeftForeArm", "UpperArmR": "RightArm", "LowerArmR": "RightForeArm",
       "UpperLegL": "LeftUpLeg", "LowerLegL": "LeftLeg", "FootL": "LeftFoot", "UpperLegR": "RightUpLeg", "LowerLegR": "RightLeg", "FootR": "RightFoot"}
B = list(MAP)
CAN = {"UpperArmL": (1, 0, 0), "LowerArmL": (1, 0, 0), "UpperArmR": (-1, 0, 0), "LowerArmR": (-1, 0, 0), "UpperLegL": (0, -1, 0), "LowerLegL": (0, -1, 0), "UpperLegR": (0, -1, 0), "LowerLegR": (0, -1, 0)}
KID = {"LeftArm": "LeftForeArm", "LeftForeArm": "LeftHand", "RightArm": "RightForeArm", "RightForeArm": "RightHand", "LeftUpLeg": "LeftLeg", "LeftLeg": "LeftFoot", "RightUpLeg": "RightLeg", "RightLeg": "RightFoot"}
TH, SH, HX = 0.433, 0.511, 0.121          # maten van de figuur (m, bij 1,75): dijbeen, scheenbeen, heup
CLIPS = {                                  # naam: (opname, soort, [begin, eind] in s of None, beeldjes)
  "walk": ("07_01", "gait", None, 28), "walk2": ("08_01", "gait", None, 28), "stroll": ("07_04", "gait", None, 28), "run": ("09_01", "run", None, 22),
  "idle": ("18_08", "rust", None, 66), "idle2": ("111_28", "rust", None, 72), "talk": ("18_08", "praat", None, 60),
  # E7: vegen, dansen, zwaaien met een arm boven het hoofd
  "sweep": ("13_23", "still", None, 60), "dance": ("60_05", "still", None, 72), "dance2": ("60_08", "still", None, 72), "cheer": ("14_24", "high", None, 54),
}

def rot(ax, d):
    a = np.radians(d); c, s = np.cos(a), np.sin(a); o, z = np.ones_like(a), np.zeros_like(a)
    M = {"X": [[o, z, z], [z, c, -s], [z, s, c]], "Y": [[c, z, s], [z, o, z], [-s, z, c]], "Z": [[c, -s, z], [s, c, z], [z, z, o]]}[ax]
    return np.moveaxis(np.array(M), -1, 0)
def between(a, b):
    a, b = np.array(a, float), np.array(b, float); a /= np.linalg.norm(a); b /= np.linalg.norm(b); v, c = np.cross(a, b), a @ b
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def load(name):
    p = os.path.join(DIR, name + ".bvh")
    if not os.path.exists(p): urllib.request.urlretrieve(SRC % (int(name.split('_')[0]), name), p)
    off, par, ch, order, st, L = {}, {}, {}, [], [], open(p).read().split("\n"); i = 0
    while "MOTION" not in L[i]:
        t = L[i].split()
        if t and t[0] in ("ROOT", "JOINT"): st.append(t[1]); par[t[1]] = st[-2] if len(st) > 1 else None; order.append(t[1])
        elif t and t[0] == "End": st.append(None)
        elif t and t[0] == "OFFSET" and st[-1]: off[st[-1]] = np.array(list(map(float, t[1:4])))
        elif t and t[0] == "CHANNELS": ch[st[-1]] = t[2:]
        elif t and t[0] == "}": st.pop()
        i += 1
    dt = float(L[i + 2].split()[-1]); D = np.array([list(map(float, l.split())) for l in L[i + 3:] if l.strip()])[1:]   # beeld 0 is de T-houding
    G, k, pos = {}, 0, None
    for j in order:
        R = np.eye(3)[None].repeat(len(D), 0)
        for c in ch[j]:
            if c.endswith("position"):
                if pos is None: pos = np.zeros((len(D), 3))
                pos[:, "XYZ".index(c[0])] = D[:, k]
            else: R = R @ rot(c[0], D[:, k])
            k += 1
        G[j] = R if par[j] is None else G[par[j]] @ R
    return G, pos, off, dt
def quat(R):
    q = np.zeros((len(R), 4))
    for i, m in enumerate(R):
        K = np.array([[m[0, 0] - m[1, 1] - m[2, 2], 0, 0, 0], [m[0, 1] + m[1, 0], m[1, 1] - m[0, 0] - m[2, 2], 0, 0], [m[0, 2] + m[2, 0], m[1, 2] + m[2, 1], m[2, 2] - m[0, 0] - m[1, 1], 0], [m[2, 1] - m[1, 2], m[0, 2] - m[2, 0], m[1, 0] - m[0, 1], m[0, 0] + m[1, 1] + m[2, 2]]]) / 3
        w, v = np.linalg.eigh(K); q[i] = v[:, -1]
    for i in range(1, len(q)):
        if q[i] @ q[i - 1] < 0: q[i] *= -1
    return q
def mat(q):
    q = q / np.linalg.norm(q, axis=1, keepdims=True); x, y, z, w = q.T
    return np.moveaxis(np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]), -1, 0)
def feet(M):       # enkels en contactpunten van de figuur zelf, heup-midden = 0
    out = []
    for s, sg in (("L", 1), ("R", -1)):
        hip = M["Hips"] @ np.array([sg * HX, 0.0, 0]) ; an = hip + M["UpperLeg" + s] @ np.array([0, -TH, 0]) + M["LowerLeg" + s] @ np.array([0, -SH, 0])
        out.append((an, an + M["Foot" + s] @ np.array([0, -0.02, -0.05]), an + M["Foot" + s] @ np.array([0, -0.02, 0.15])))
    return out
def resample(Q, P, a, b, n):       # lus van beeld a tot b in n stappen
    t = np.linspace(a, b, n, endpoint=False); i = np.floor(t).astype(int); f = (t - i)[:, None]
    q = {k: (1 - f) * v[i] + f * v[np.minimum(i + 1, len(v) - 1)] for k, v in Q.items()}
    return {k: v / np.linalg.norm(v, axis=1, keepdims=True) for k, v in q.items()}, (1 - f) * P[i] + f * P[np.minimum(i + 1, len(P) - 1)]
def build(name, src, kind, win, n):
    G, pos, off, dt = load(src); Ls = np.linalg.norm(off["LeftLeg"]) + np.linalg.norm(off["LeftFoot"]); k = (TH + SH) / Ls
    M = {}
    for b in B:
        j = MAP[b]; A = between(CAN[b], off[KID[j]]) if b in CAN else np.eye(3); M[b] = G[j] @ A
    fps = 1 / dt; N = len(pos)
    if kind in ("gait", "run"):
        d = pos[-1] - pos[0]; yaw = np.arctan2(d[0], d[2])
        R = rot("Y", np.array([-np.degrees(yaw)]))[0]; M = {b: R @ m for b, m in M.items()}; pos = pos @ R.T
        F = feet(M); z = F[0][0][:, 2] - F[1][0][:, 2]                                 # links min rechts
        V = np.concatenate([M[b].reshape(N, 9) for b in B if b != "Head"], 1)
        best = None; lo, hi = (0.75, 1.6) if kind == "gait" else (0.5, 0.95)
        for a in range(int(0.15 * fps), N - int(lo * fps) - 2, 2):
            for T in range(int(lo * fps), min(int(hi * fps), N - a - 2), 2):
                e = np.linalg.norm(V[a] - V[a + T]) + 0.6 * np.linalg.norm((V[a + 2] - V[a]) - (V[a + T + 2 if a + T + 2 < N else N - 1] - V[a + T])) * 10
                if best is None or e < best[0]: best = (e, a, a + T)
        e, a, b2 = best; T = b2 - a; dur = T * dt; speed = np.linalg.norm((pos[b2] - pos[a])[[0, 2]]) * k / dur
        Q = {b: quat(m) for b, m in M.items()}; q, p = resample(Q, pos, a, b2, n)
        s = np.arange(n) / n                                                              # sluit de lus: het verschil begin/eind uitsmeren
        for b in q:
            e1, e0 = Q[b][b2] / np.linalg.norm(Q[b][b2]), q[b][0]; e1 = e1 if e1 @ e0 > 0 else -e1; q[b] = q[b] - s[:, None] * (e1 - e0); q[b] /= np.linalg.norm(q[b], axis=1, keepdims=True)
        lin = (pos[a] + s[:, None] * (pos[b2] - pos[a])); p = (p - lin) * k
        m = {b: mat(v) for b, v in q.items()}; F = feet(m); st = int(np.argmax(F[0][0][:, 2] - F[1][0][:, 2]))       # begin: linkervoet voor
        q = {b: np.roll(v, -st, 0) for b, v in q.items()}; p = np.roll(p, -st, 0); p -= p.mean(0)
    else:
        a, b2 = win_still(pos, M, fps, n / 12.0, name.startswith("talk"), kind); dur = (b2 - a) * dt; Q = {b: quat(m) for b, m in M.items()}
        # gezicht naar +z: de gemiddelde draaiing van de heup eruit
        f = M["Hips"][a:b2] @ np.array([0, 0, 1.0]); f = f.mean(0); R = rot("Y", np.array([-np.degrees(np.arctan2(f[0], f[2]))]))[0]
        M = {b: R @ m for b, m in M.items()}; Q = {b: quat(m) for b, m in M.items()}; q, p = resample(Q, pos * 0, a, b2, n)
        x = 14                                                                            # laatste ±1,2 s overvloeien naar het begin
        for b in q:
            h = Q[b][max(0, a - 1):a + 1][-1]; pre, _ = resample({b: Q[b]}, pos * 0, max(0, a - x * (b2 - a) / n), a, x); pre = pre[b]
            for i in range(x):
                w = (i + 1) / (x + 1); w = w * w * (3 - 2 * w); u, v = q[b][n - x + i], pre[i]; v = v if u @ v > 0 else -v; r = (1 - w) * u + w * v; q[b][n - x + i] = r / np.linalg.norm(r)
        speed = 0
    m = {b: mat(v) for b, v in q.items()}; F = feet(m); low = np.min([np.minimum(h[:, 1], t[:, 1]) for _, h, t in F], 0); stand = -(TH + SH) - 0.02
    if kind == "run": p[:, 1] = p[:, 1] - (p[:, 1] + low).min() + stand
    else: p[:, 1] = -low + stand
    if kind in ("still", "high", "rust", "praat"): c = -(F[0][0] + F[1][0]) / 2; p[:, 0], p[:, 2] = c[:, 0] - c[:, 0].mean(), c[:, 2] - c[:, 2].mean()
    print(f"{name:7s} {src} {dur:5.2f}s  {speed:4.2f} m/s  hoogte {p[:,1].min():+.3f}..{p[:,1].max():+.3f}  zij {p[:,0].min():+.3f}..{p[:,0].max():+.3f}" + (f"  lusfout {e:.2f}" if kind in ("gait", "run") else f"  van {a/fps:.1f}s"))
    return {"d": round(dur, 3), "v": round(float(speed), 3), "n": n, "p": [int(round(v * 1000)) for v in p.reshape(-1)], "q": {b: [int(round(v * 9999)) for v in q[b].reshape(-1)] for b in B}}
def win_still(pos, M, fps, sec, calm=False, kind=''):       # het rustigste stuk: heup en voeten bewegen het minst van hun plek
    n = int(sec * fps); pos = pos * 0.0566; best = None
    F = feet(M); an = [pos + f[0] for f in F]; m = int(1.5 * fps)
    ha = [M['UpperArm' + q] @ np.array([g * 0.18, 0, 0]) + M['LowerArm' + q] @ np.array([g * 0.24, 0, 0]) for q, g in (('L', 1), ('R', -1))]; hi = np.maximum(ha[0][:, 1], ha[1][:, 1])
    act = np.maximum(*[np.linalg.norm(np.gradient(h, axis=0), axis=1) * fps for h in ha])
    for a in range(min(m, max(0, len(pos) - n - 4)), len(pos) - n - 2, 12):
        e = sum(np.ptp(x[a:a + n][:, [0, 2]], 0).sum() for x in an) + 0.4 * np.linalg.norm((M["Hips"][a] - M["Hips"][a + n]))
        if calm: e += 1.2 * max(0, hi[a:a + n].max() + 0.12) * 5 + 0.25 * abs(act[a:a + n].mean() - 0.35)      # handen onder de schouders, wel gebaren
        if kind in ('rust', 'praat'):      # rustig: romp rechtop, handen laag en langzaam, geen stap
            up = 1 - (M['Torso'][a:a + n] @ np.array([0, 1.0, 0]))[:, 1].min(); hh = hi[a:a + n].max(); v = np.sort(act[a:a + n])[int(n * 0.97)]
            e = 3 * sum(np.ptp(x[a:a + n][:, [0, 2]], 0).sum() for x in an) + 14 * up + (6 * max(0, hh + 0.33) + 4 * v if kind == 'rust' else 9 * max(0, hh + 0.13) + 3 * max(0, v - 0.7) + 3 * max(0, 0.3 - v))
        if kind == 'high': e += 3.0 * max(0, 0.75 - np.sort(hi[a:a + n])[n // 3]) * 4
        if best is None or e < best[0]: best = (e, a)
    return best[1], best[1] + n
if __name__ == "__main__":
    os.makedirs(os.path.dirname(OUT), exist_ok=True); R = {k: build(k, *v) for k, v in CLIPS.items()}
    json.dump({"bones": B, "leg": TH + SH, "clips": R}, open(OUT, "w"), separators=(",", ":")); print(os.path.getsize(OUT) // 1024, "kB")
