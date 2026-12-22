// ===================== Animaties voor de figuren (fase 4) =====================
// De Quaternius-figuren hebben een skelet maar geen clips. Hier bouwen we clips met keyframes op de botten
// (QuaternionKeyframeTrack), één set per figuursoort, en spelen ze af met een AnimationMixer met overgangen.
// Assen (zie HANDOFF): armen omlaag = lokale X −1,3; zwaaien om lokale Z. Links naar voren = +Z, rechts = −Z.
import * as THREE from "three";

const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, 1);
const BONES = ["Hips", "Abdomen", "Torso", "Chest", "Neck", "Head", "UpperArmL", "LowerArmL", "HandL", "UpperArmR", "LowerArmR", "HandR", "UpperLegL", "LowerLegL", "FootL", "UpperLegR", "LowerLegR", "FootR"];
const qa = new THREE.Quaternion();
const TAU = Math.PI * 2;

// pose(ph) geeft per bot een lijst [as, hoek]; ph loopt van 0 tot 1 over de clip
const POSES = {
  // lopen: benen ±0,5, knie buigt als het been naar voren zwaait, armen tegengesteld, romp draait mee
  // (gekalibreerd: been L voor = +Z, R voor = −Z; arm L voor = −Z, R voor = +Z; knie = +X; elleboog L = −Z, R = +Z; voorover = Abdomen +X)
  walk: { dur: 1.0, pose: ph => { const s = Math.sin(ph * TAU), c = Math.cos(ph * TAU), k = v => Math.max(0, v);
    return {
      UpperLegL: [[AZ, s * 0.5]], UpperLegR: [[AZ, s * 0.5]],
      LowerLegL: [[AX, 0.08 + k(c) * 0.7]], LowerLegR: [[AX, 0.08 + k(-c) * 0.7]],
      UpperArmL: [[AX, -1.3], [AZ, s * 0.4]], UpperArmR: [[AX, -1.3], [AZ, s * 0.4]],
      LowerArmL: [[AZ, -0.2 - k(-s) * 0.3]], LowerArmR: [[AZ, 0.2 + k(s) * 0.3]],
      Abdomen: [[AX, 0.04]], Torso: [[AY, s * 0.08]], Head: [[AY, -s * 0.05]],
    }; } },
  // rennen (de menigte op 9 november)
  run: { dur: 0.62, pose: ph => { const s = Math.sin(ph * TAU), c = Math.cos(ph * TAU), k = v => Math.max(0, v);
    return {
      UpperLegL: [[AZ, s * 0.8]], UpperLegR: [[AZ, s * 0.8]],
      LowerLegL: [[AX, 0.25 + k(c) * 1.3]], LowerLegR: [[AX, 0.25 + k(-c) * 1.3]],
      UpperArmL: [[AX, -1.2], [AZ, s * 0.75]], UpperArmR: [[AX, -1.2], [AZ, s * 0.75]],
      LowerArmL: [[AZ, -1.3]], LowerArmR: [[AZ, 1.3]],
      Abdomen: [[AX, 0.2]], Torso: [[AY, s * 0.12]],
    }; } },
  // stilstaan: ademen, rondkijken, gewicht verplaatsen
  idle: { dur: 4.0, pose: ph => { const s = Math.sin(ph * TAU), s2 = Math.sin(ph * TAU * 2);
    return {
      UpperArmL: [[AX, -1.32], [AZ, s2 * 0.03]], UpperArmR: [[AX, -1.32], [AZ, -s2 * 0.03]],
      LowerArmL: [[AZ, -0.14]], LowerArmR: [[AZ, 0.14]],
      Chest: [[AX, s2 * 0.025]], Head: [[AY, Math.sin(ph * TAU + 1) * 0.35]],
      UpperLegL: [[AZ, 0.04]], LowerLegR: [[AX, 0.08]], Hips: [[AY, s * 0.04]],
    }; } },
  // praten: rechterhand gebaart naar voren, hoofd knikt
  talk: { dur: 2.4, pose: ph => { const s = Math.sin(ph * TAU), s3 = Math.sin(ph * TAU * 3);
    return {
      UpperArmL: [[AX, -1.3]], LowerArmL: [[AZ, -0.2]],
      UpperArmR: [[AX, -1.15 + s * 0.1], [AZ, 0.45 + s * 0.12]], LowerArmR: [[AZ, 1.15 + s3 * 0.25]], HandR: [[AY, s3 * 0.4]],
      Head: [[AY, s * 0.18]], Torso: [[AY, s * 0.06]], Abdomen: [[AX, 0.03 + s3 * 0.02]],
    }; } },
  // 22 dec: het gebaar bij het praten buiten een gesprek: één onderarm komt rustig omhoog en zakt weer; de rest komt uit de opname
  gebaar: { dur: 5, pose: ph => { const p = (a, b) => { const x = Math.max(0, Math.min(1, (ph - a) / 0.14)), y = Math.max(0, Math.min(1, (b - ph) / 0.18)), e = Math.min(x, y); return e * e * (3 - 2 * e); }, e = p(0.12, 0.62), f = p(0.66, 0.96) * 0.35, w = Math.sin(ph * TAU * 4) * 0.05 * e;
    return { UpperArmL: [[AX, -1.32]], LowerArmL: [[AZ, -0.16 - f * 0.8]], UpperArmR: [[AX, -1.32 + e * 0.06], [AZ, 0.04 + e * 0.2]], LowerArmR: [[AZ, 0.16 + e * 0.85 + w]] }; } },
  // juichen: armen omhoog, zwaaien
  cheer: { dur: 0.8, pose: ph => { const s = Math.sin(ph * TAU);
    return {
      UpperArmL: [[AX, 0.85 + s * 0.3]], UpperArmR: [[AX, 0.85 - s * 0.3]],
      LowerArmL: [[AZ, -0.3 - s * 0.3]], LowerArmR: [[AZ, 0.3 - s * 0.3]],
      Abdomen: [[AX, -0.08]], Hips: [[AY, s * 0.08]],
    }; } },
  // dansen (West-Berlijn): op de maat (2 tellen), heupen, armen gebogen omhoog, door de knieën
  dance: { dur: 0.98, pose: ph => { const s = Math.sin(ph * TAU * 2), h = Math.sin(ph * TAU), k = v => Math.max(0, v);
    return {
      Hips: [[AY, h * 0.28]], Abdomen: [[AX, 0.06 + k(s) * 0.06]], Torso: [[AY, -h * 0.15]],
      UpperArmL: [[AX, -0.25 + s * 0.4], [AZ, -0.35]], UpperArmR: [[AX, -0.25 - s * 0.4], [AZ, 0.35]],
      LowerArmL: [[AZ, -1.3]], LowerArmR: [[AZ, 1.3]],
      UpperLegL: [[AZ, h * 0.12]], UpperLegR: [[AZ, h * 0.12]],
      LowerLegL: [[AX, 0.12 + k(s) * 0.4]], LowerLegR: [[AX, 0.12 + k(-s) * 0.4]], Head: [[AX, s * 0.14]],
    }; } },
  // F5.2: zitten (op een bank): dijen naar voren, knieën 90°, handen voor de buik (krant)
  sit: { dur: 9.0, pose: ph => { const a = Math.sin(ph * TAU), b = Math.sin(ph * TAU * 2 + 1), c = Math.sin(ph * TAU * 3);   // E7: benen niet gelijk, romp leunt en ademt, blik dwaalt af en toe
    return {
      UpperLegL: [[AZ, 1.46], [AY, 0.1]], UpperLegR: [[AZ, -1.52], [AY, -0.06]], LowerLegL: [[AX, 1.62]], LowerLegR: [[AX, 1.36]],
      UpperArmL: [[AX, -1.22 + b * 0.02], [AZ, -0.55 + a * 0.03]], UpperArmR: [[AX, -1.28 - b * 0.02], [AZ, 0.52 + a * 0.02]], LowerArmL: [[AZ, -1.02 + b * 0.03]], LowerArmR: [[AZ, 0.94 + a * 0.04]],
      Abdomen: [[AX, 0.05 + a * 0.02], [AZ, 0.02 + a * 0.02]], Torso: [[AY, a * 0.05]], Chest: [[AX, 0.03 + c * 0.018]], Head: [[AX, 0.2 - Math.max(0, b) * 0.14], [AY, Math.max(0, a) ** 3 * 0.42 - Math.max(0, -b) ** 3 * 0.24]],
    }; } },
  // vegen (Subbotnik): beide armen naar voren, heen en weer, licht door de knieën
  sweep: { dur: 1.4, pose: ph => { const s = Math.sin(ph * TAU);
    return {
      UpperArmL: [[AX, -1.1], [AZ, -0.6 - s * 0.2]], UpperArmR: [[AX, -1.1], [AZ, 0.45 - s * 0.2]],
      LowerArmL: [[AZ, -0.5]], LowerArmR: [[AZ, 0.5]],
      Torso: [[AY, s * 0.3]], Abdomen: [[AX, 0.3]],
      UpperLegL: [[AZ, 0.2]], UpperLegR: [[AZ, -0.2]], LowerLegL: [[AX, 0.35]], LowerLegR: [[AX, 0.35]],
    }; } },
};

// ---------- echte bewegingen (tools/build-mocap.py → assets/anim/mocap.json) ----------
// Per bot de draaiing ten opzichte van de T-houding, in modelruimte. Hier omgezet naar het skelet van elke figuur, dus los van lokale assen.
// Lopen en rennen krijgen een duur waarbij „tempo 1“ hoort bij REF (eenheden per seconde in de wijk, schaal 0,78): dan schuiven de voeten niet.
let MO = null;
export async function loadMotion() { try { MO = await (await fetch(new URL("../assets/anim/mocap.json", import.meta.url))).json(); } catch (e) { MO = null; } }
const SC = 0.78, REF = { walk: 0.9, walk2: 0.9, stroll: 0.9, run: 3.6 };
function mocapClips(root) {
  const out = {}; if (!MO) return out; root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), rq = new THREE.Quaternion(); new THREE.Matrix4().copy(root.matrixWorld).decompose(new THREE.Vector3(), rq, new THREE.Vector3()); rq.invert();
  const bones = {}; [...BONES, "Root"].forEach(n => { bones[n] = root.getObjectByName(n); }); const G = {}, L = {}; for (const n in bones) if (bones[n]) { G[n] = bones[n].getWorldQuaternion(new THREE.Quaternion()).premultiply(rq); L[n] = bones[n].quaternion.clone(); }
  const parQ = n => bones[n].parent.getWorldQuaternion(new THREE.Quaternion()).premultiply(rq), nm = b => Object.keys(bones).find(k => bones[k] === b);
  const hip = bones.UpperLegL.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv).y, foot = bones.FootL.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv).y, k = (hip - foot) / MO.leg;
  const R = bones.Root, R0 = R.position.clone(), w0 = R.getWorldPosition(new THREE.Vector3()), v = new THREE.Vector3(), q = new THREE.Quaternion(), g = {};
  Object.entries(MO.clips).forEach(([name, C]) => {
    const dur = REF[name] ? C.d * C.v * k / (REF[name] / SC) : C.d, times = [], pos = [], vals = {}; MO.bones.forEach(b => vals[b] = []);
    for (let i = 0; i <= C.n; i++) { const j = i % C.n; times.push(i / C.n * dur);
      MO.bones.forEach(b => { const a = C.q[b]; g[b] = (g[b] || new THREE.Quaternion()).set(a[j * 4], a[j * 4 + 1], a[j * 4 + 2], a[j * 4 + 3]).normalize().multiply(G[b]); });
      MO.bones.forEach(b => { if (!bones[b]) return;
        // de ouder kan een bot zijn dat zelf niet meebeweegt (schouder): dan zijn eigen rusthouding op de dichtstbijzijnde bewegende ouder
        let o = bones[b].parent; const chain = []; while (o && !(nm(o) && g[nm(o)]) && o !== root) { chain.push(o); o = o.parent; }
        const base = o && o !== root ? g[nm(o)].clone() : new THREE.Quaternion(); chain.reverse().forEach(c => base.multiply(c.quaternion));
        q.copy(base.invert()).multiply(g[b]); const V = vals[b], n = V.length; if (n && V[n - 4] * q.x + V[n - 3] * q.y + V[n - 2] * q.z + V[n - 1] * q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); V.push(q.x, q.y, q.z, q.w); });
      v.set(C.p[j * 3], C.p[j * 3 + 1], C.p[j * 3 + 2]).multiplyScalar(k / 1000).transformDirection(root.matrixWorld); const len = Math.hypot(C.p[j * 3], C.p[j * 3 + 1], C.p[j * 3 + 2]) * k / 1000 * root.getWorldScale(new THREE.Vector3()).x;
      v.multiplyScalar(len).add(w0); R.parent.worldToLocal(v); pos.push(v.x, v.y, v.z); }
    // de armen naar hun gemiddelde houding toe: rustiger dan de opname (de acteurs zwaaien ruim)
    const demp = { walk: 0.35, walk2: 0.45, stroll: 0.3, idle: 0.3, idle2: 0.15 }[name] || 0;
    if (demp) ["UpperArmL", "UpperArmR", "LowerArmL", "LowerArmR"].forEach(b => { const V = vals[b]; if (!V) return; const m = new THREE.Quaternion(0, 0, 0, 0), x = new THREE.Quaternion(); for (let i = 0; i < V.length; i += 4) { m.x += V[i]; m.y += V[i + 1]; m.z += V[i + 2]; m.w += V[i + 3]; } m.normalize(); for (let i = 0; i < V.length; i += 4) { x.set(V[i], V[i + 1], V[i + 2], V[i + 3]).slerp(m, demp).toArray(V, i); } });
    const tr = MO.bones.filter(b => bones[b]).map(b => new THREE.QuaternionKeyframeTrack(`${b}.quaternion`, times, vals[b])); tr.push(new THREE.VectorKeyframeTrack("Root.position", times, pos));
    ["HandL", "HandR"].forEach(b => { if (bones[b]) tr.push(new THREE.QuaternionKeyframeTrack(`${b}.quaternion`, [0], L[b].toArray())); });
    out[name] = new THREE.AnimationClip(name, dur, tr); });
  out.rest = [R0.x, R0.y, R0.z]; return out;
}
// welke opname iemand heeft: ouderen slenteren, de rest loopt en wacht elk op zijn eigen manier
// vingers en duim licht gebogen (in de T-houding staan ze stijf gespreid); één keer per figuur, geen enkele clip beweegt ze
export function relaxHands(root) {
  if (root.userData.relaxed) return; root.userData.relaxed = true; root.updateMatrixWorld(true); const rq = root.getWorldQuaternion(new THREE.Quaternion()).invert(), todo = [];
  ["L", "R"].forEach(sd => { const sg = sd === "L" ? -1 : 1; ["Index", "Middle", "Ring", "Pinky"].forEach((f, fi) => [2, 3, 4].forEach(j => { const b = root.getObjectByName(f + j + sd); if (b) todo.push([b, new THREE.Vector3(0, 0, 1), sg * ([0.5, 0.72, 0.45][j - 2] + fi * 0.06)]); }));
    [2, 3].forEach(j => { const b = root.getObjectByName("Thumb" + j + sd); if (b) todo.push([b, new THREE.Vector3(0.2 * -sg, 0.75, 0.6).normalize(), sg * (j === 2 ? 0.3 : 0.25)]); }); });
  todo.map(([b, ax, a]) => [b, ax.applyQuaternion(b.getWorldQuaternion(new THREE.Quaternion()).premultiply(rq).invert()).normalize(), a]).forEach(([b, ax, a]) => b.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(ax, a)));
}
const VARIANT = { walk: ["walk", "walk2", "walk"], idle: ["idle", "idle", "idle2"], talk: ["talk"], sweep: ["sweep"], cheer: ["cheer"], dance: ["dance", "dance2"] };   // E7: ook vegen, zwaaien en dansen
let vary = 0;

const cache = new Map();
function restOf(root) {
  const rest = {};
  BONES.forEach(n => { const b = root.getObjectByName(n); if (b) rest[n] = b.quaternion.clone(); });
  return rest;
}
// X4: bij de vrouwenfiguren (fig_vrouw, fig_burgeres) staan de assen van de benen een kwartslag anders: AZ/AX zwaaiden opzij.
// Per beenbot de lokale as bepalen die echt naar voren draait; wijkt die af van AZ/AX, dan gebruikt de clip die.
function legAxes(root) {
  const out = {}, inv = new THREE.Quaternion(), q = new THREE.Quaternion(); root.updateMatrixWorld(true); root.getWorldQuaternion(inv).invert();
  [["UpperLegL", -1, AZ], ["UpperLegR", 1, AZ], ["LowerLegL", 1, AX], ["LowerLegR", 1, AX]].forEach(([n, sg, std]) => { const b = root.getObjectByName(n); if (!b) return;
    const a = new THREE.Vector3(sg, 0, 0).applyQuaternion(b.getWorldQuaternion(q).premultiply(inv).invert()).normalize(); if (a.dot(std) < 0.8) out[n] = { std, a }; });
  return out;
}
function buildClips(rest, legs = {}) {
  const clips = {};
  Object.entries(POSES).forEach(([name, P]) => {
    const steps = name === "gebaar" ? 40 : name === "idle" ? 16 : 12; const times = []; const vals = {};
    for (let i = 0; i <= steps; i++) {
      const ph = i / steps; times.push(ph * P.dur); const pose = P.pose(ph % 1);
      Object.keys(rest).forEach(bn => {
        const q = rest[bn].clone(); (pose[bn] || []).forEach(([ax, a]) => q.multiply(qa.setFromAxisAngle(legs[bn] && legs[bn].std === ax ? legs[bn].a : ax, a)));
        (vals[bn] || (vals[bn] = [])).push(q.x, q.y, q.z, q.w);
      });
    }
    const tracks = Object.keys(rest).map(bn => new THREE.QuaternionKeyframeTrack(`${bn}.quaternion`, times, vals[bn]));
    clips[name] = new THREE.AnimationClip(name, P.dur, tracks);
  });
  return clips;
}

// Koppel een mixer aan een figuur (de skinned kopie van instance()). kind = figuursoort (cache-sleutel)
export function animate(root, kind) {
  let clips = cache.get(kind);
  if (!clips) { clips = buildClips(restOf(root), legAxes(root)); const M = mocapClips(root), r = M.rest; delete M.rest;
    if (r) Object.values(clips).forEach(c => c.tracks.push(new THREE.VectorKeyframeTrack("Root.position", [0], r)));   // de getekende clips zetten de heup terug op zijn plek
    if (M.talk) { const arm = /^(Upper|Lower)Arm/, G = clips.gebaar, k = M.talk.duration / G.duration; M.talk.tracks = [...M.talk.tracks.filter(t => !arm.test(t.name)), ...G.tracks.filter(t => arm.test(t.name)).map(t => { const c = t.clone(); c.times = c.times.map(x => x * k); return c; })]; }
    Object.entries(M).forEach(([n, c]) => { clips["m:" + n] = c; }); cache.set(kind, clips); }
  relaxHands(root);
  const nr = vary++, slow = kind === "fig_vrouw", pickOf = n => { if (!MO) return n; if (n === "walk" && slow) return "m:stroll"; if (n === "run") return "m:run"; const V = VARIANT[n]; return V ? "m:" + V[(nr * 7 + (nr >> 2)) % V.length] : n; }, use = {}; ["walk", "run", "idle", "talk", "sweep", "cheer", "dance"].forEach(n => use[n] = pickOf(n));
  const mixer = new THREE.AnimationMixer(root);
  const acts = {}, act = n => { const c = use[n] || n; return acts[c] || (clips[c] ? acts[c] = mixer.clipAction(clips[c]) : null); };
  const A = { mixer, acts, cur: null,
    play(name, fade = 0.3, ts = 1, phase) {
      const a = act(name); if (!a) return;
      a.timeScale = ts;
      if (A.cur === a) return;
      const was = A.cur, gait = was && /walk|run/.test(A.nm || "") && /walk|run/.test(name) ? was.time / was.getClip().duration : null; A.nm = name;
      a.reset(); a.enabled = true; a.setEffectiveWeight(1); a.play();
      if (gait !== null) phase = gait; if (phase === undefined && /idle|talk|dance|cheer|sit/.test(name)) phase = Math.random(); if (phase !== undefined) a.time = phase * a.getClip().duration;   // van lopen naar rennen blijft het juiste been voor
      if (A.cur && fade > 0) A.cur.crossFadeTo(a, fade, false); else if (A.cur) A.cur.stop();
      A.cur = a;
    },
    raw: c => acts[c] || (clips[c] ? acts[c] = mixer.clipAction(clips[c]) : null),   // test: een clip rechtstreeks
    speed(ts) { if (A.cur) A.cur.timeScale = ts; },
    name: () => A.nm || null, phase: () => A.cur ? A.cur.time / A.cur.getClip().duration : 0,
    update(dt) { mixer.update(dt); },
  };
  return A;
}
