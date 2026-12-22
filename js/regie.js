// ===================== R1 · REGIE: gesprekken als scène (21 dec) =====================
// Een gesprek (talk.js) wordt gespeeld op de plek waar het hoort: echte figuren in de ruimte die er al staat (kantoor, wijk,
// binnenruimte), met een camera die per regel een beeld kiest. Vervangt de stilstaande portretten; lukt het niet (geen wereld,
// geen model), dan geeft `regie()` null en laat talk.js de portretten zien.
//  - Spelers: Quaternius-figuur + eigen hoofd met uitdrukkingen (figs.liveHead); houding, gebaren en blik per beeld uit hoeken
//    (geen clips), met een houding per figuur (WAYS) en gebaren uit de toon en de leestekens van de regel.
//  - Camera: wide · two · ots (over de schouder) · mcu · cu; altijd aan dezelfde kant van de as; het vrije deel boven het
//    tekstvlak is het kader (setViewOffset), dus gezichten vallen nooit achter de tekst.
//  - Script (talks*.js), alles optioneel: regel { cam: "cu", act: "point", mood: "sad", look: "you|away|down|<id>", on: "<id>" };
//    regel { exit: "<id>" } laat iemand weggaan. Vaste opstelling per gesprek: STAGE in regiedata.js.
import * as THREE from "three";
import { instance } from "./assets.js";
import { animate } from "./anim.js";
import { EXPR, holderOf, liveHead, paint, castFace, dressFor } from "./figs.js";
import { STAGE, SETS, SPOTS, WAYS, PROPS } from "./regiedata.js";
import { BUILD } from "./regiescenes.js";

const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, 1), UP = AY;
const ROMP = ["Abdomen", "Torso", "Chest"];   // in een gesprek beweegt de romp maar half mee met de opname
const BONES = ["Hips", "Abdomen", "Torso", "Chest", "Neck", "Head", "UpperArmL", "LowerArmL", "HandL", "UpperArmR", "LowerArmR", "HandR", "UpperLegL", "LowerLegL", "UpperLegR", "LowerLegR"];
const HM = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const damp = (k, dt) => 1 - Math.exp(-k * dt);

// ---------- houdingen en gebaren ----------
// De armen gaan met IK: R/L = plek van de pols [naar buiten, hoogte, naar voren] in meters voor een figuur van 1,75 m (hangend: 0,25 · 0,86 · 0,03);
// Rp/Lp = waar de elleboog heen wijst (zelfde assen); hide = handen in de zakken. b = extra hoeken op romp, hals en hoofd (x = knikken, y = draaien, z = kantelen).
const HANG = [0.245, 0.865, 0.04], POLE = [0.35, -0.55, -0.75];
export const STANCE = {
  open: {},
  pocket: { R: [0.2, 0.93, 0.1], L: [0.2, 0.93, 0.1], Rp: [0.8, 0.1, -0.7], Lp: [0.8, 0.1, -0.7], hide: 1 },
  back: { R: [0.02, 0.97, -0.19], L: [0.06, 1.0, -0.17], Rp: [0.9, -0.2, -0.5], Lp: [0.9, -0.2, -0.5], b: { Chest: [-0.05, 0, 0] } },
  cross: { R: [-0.1, 1.16, 0.15], L: [-0.07, 1.13, 0.2], Rp: [0.8, -0.6, 0], Lp: [0.8, -0.6, 0], hideR: 1, hideL: 1, b: { Chest: [0.03, 0, 0] } },
  strap: { R: [0.13, 1.33, 0.13], Rp: [0.4, -0.9, 0] },
  fold: { R: [0.03, 1.0, 0.21], L: [0.035, 1.03, 0.19], Rp: [0.8, -0.4, -0.4], Lp: [0.8, -0.4, -0.4] },
  hip: { R: [0.21, 1.03, 0.04], Rp: [1, 0.1, -0.35] },
  sit: { R: [0.13, 0.99, 0.33], L: [0.13, 0.99, 0.33], Rp: [0.6, -0.5, -0.5], Lp: [0.6, -0.5, -0.5] },
};
// d = duur (s), w = kleine beweging (rad/s) van de hand (wa = hoeveel [x, y, z])
export const ACTS = {
  open: { d: 1.5, R: [0.23, 1.1, 0.33], w: 5, wa: [0.02, 0.025, 0.02] },
  openL: { d: 1.5, L: [0.23, 1.1, 0.33], w: 5, wa: [0.02, 0.025, 0.02] },
  both: { d: 1.8, R: [0.24, 1.12, 0.32], L: [0.24, 1.12, 0.32], w: 6, wa: [0.03, 0.03, 0.01], b: { Chest: [-0.03, 0, 0] } },
  shrug: { d: 1.4, R: [0.37, 1.13, 0.2], L: [0.37, 1.13, 0.2], b: { Head: [0, 0, 0.13], Chest: [-0.03, 0, 0] } },
  point: { d: 1.5, R: [0.14, 1.27, 0.47], w: 8, wa: [0, 0.02, 0.02] },
  chop: { d: 1.3, R: [0.15, 1.13, 0.34], w: 11, wa: [0, 0.05, 0.01] },
  chin: { d: 2.6, R: [0.07, 1.29, 0.21], Rp: [0.5, -0.9, 0.1], b: { Head: [0.05, 0, 0.05] } },
  chest: { d: 1.9, R: [0.06, 1.2, 0.2], Rp: [0.8, -0.5, 0] },
  brow: { d: 1.7, R: [0.12, 1.42, 0.2], Rp: [0.7, -0.6, 0.3], b: { Head: [0.12, 0, 0] } },
  neck: { d: 2.2, b: { Head: [0.16, 0.1, 0], Neck: [0.05, 0, 0] } },
  nod: { d: 0.9, b: { Head: [0.2, 0, 0] } },
  no: { d: 1.1, bw: 11, b: { Head: [0, 0.2, 0] } },
  down: { d: 2.2, b: { Head: [0.36, 0, 0], Neck: [0.1, 0, 0] } },
  lean: { d: 2.6, b: { Abdomen: [0.14, 0, 0], Head: [-0.06, 0, 0] } },
  back: { d: 2.0, b: { Abdomen: [-0.09, 0, 0], Head: [0.06, 0, 0] } },
  sigh: { d: 2.0, b: { Chest: [0.08, 0, 0], Head: [0.18, 0, 0] } },
  give: { d: 2.4, R: [0.1, 1.1, 0.48] },
  write: { d: 2.8, L: [0.0, 1.07, 0.27], R: [0.05, 1.12, 0.29], w: 14, wa: [0.02, 0.006, 0], b: { Head: [0.3, 0, 0] } },
  phone: { d: 4.0, R: [0.15, 1.38, 0.1], Rp: [0.8, -0.6, 0], b: { Head: [0.05, 0, 0.1] } },
  smoke: { d: 2.4, R: [0.08, 1.31, 0.2], Rp: [0.6, -0.8, 0.1] },
};
const MOOD = {
  calm: {}, sad: { sad: 0.8, up: 0.15 }, hard: { frown: 0.8 }, angry: { frown: 1, up: 0 }, warm: { smile: 0.7 }, thin: { smile: 0.4, frown: 0.25 }, fear: { up: 0.75, sad: 0.6 }, wry: { smile: 0.45, up: 0.35 }, tired: { sad: 0.35, blink: 0.3 }, ask: { up: 0.6 },
};

// ---------- een speler ----------
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _m = new THREE.Matrix4();
export function actor(M, id, c, u, ch) {
  const fig = c.fig, f = instance(M, fig); if (!f) return null;
  const face = castFace(c, id, fig, ch);
  if (c.tint === "coat") paint(f, fig, [["coat", 0xb5a582], ["tie", 0x3a3a34]]); else { const cp = dressFor(face, fig, ch); if (cp) paint(f, fig, cp); }
  const g = new THREE.Group(), rest = {}, bones = {};
  let head = null; const hold = holderOf(f);
  if (face && hold) {
    const hd = hold.userData.bone; head = new THREE.Mesh(liveHead(face), HM); head.morphTargetInfluences = EXPR.map(() => 0); head.position.y = -0.02; head.scale.setScalar(1.75 / 1.68 * (face.small ? 1.1 : 1)); head.castShadow = true;
    hold.add(head); hd.scale.setScalar(1e-4); hold.scale.setScalar(hold.userData.base / 1e-4);
  }
  const h = c.kid ? 1.42 : c.teen ? 1.64 : face && face.fem ? 1.63 : 1.72; f.scale.setScalar(h / 1.75); g.add(f); g.scale.setScalar(u);
  f.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  BONES.forEach(n => { const b = f.getObjectByName(n); if (b) { bones[n] = b; rest[n] = b.quaternion.clone(); } });
  // de benen van de vrouwenfiguren staan een kwartslag anders (zie anim.legAxes): zitten met de echte as
  const legs = {}; g.updateMatrixWorld(true); [["UpperLegL", -1], ["UpperLegR", 1]].forEach(([n, sg]) => { const b = bones[n]; if (b) legs[n] = new THREE.Vector3(sg, 0, 0).applyQuaternion(b.getWorldQuaternion(_q).invert()).normalize(); });
  const W = WAYS[c.way || (face && face.id)] || WAYS[id] || {};
  const A = { id, c, g, f, face, head, h, way: W, stance: W.stance || "open", act: null, actT: 0, cur: {}, ex: {}, mood: {}, bias: W.mood || {}, look: null, talk: 0, jaw: 0, jawT: 0, blinkT: rand(1, 4), ph: rand(0, 9), away: 0, vis: true, yaw: 0, sit: false, tremble: 0, walk: null, lean: 0 };
  // R2: echte bewegingen als ondergrond (anim.js): benen, heup en romp staan en verplaatsen gewicht zoals een mens; bij lopen ook de armen
  const root = f.getObjectByName("Root"), root0 = root && root.position.clone(), MX = animate(f, fig), base = {}, UNDER = ["Hips", "Abdomen", "Torso", "Chest", "UpperLegL", "LowerLegL", "FootL", "UpperLegR", "LowerLegR", "FootR"], ARMS = ["UpperArmL", "LowerArmL", "HandL", "UpperArmR", "LowerArmR", "HandR"], bone = {}, rq = {};
  [...UNDER, ...ARMS].forEach(n => { const b = f.getObjectByName(n); if (b) { bone[n] = b; rq[n] = b.quaternion.clone(); base[n] = b.quaternion.clone(); } }); MX.play("idle", 0); let wk = 0, st0 = 1; const rp = new THREE.Vector3();
  BONES.forEach(n => A.cur[n] = [0, 0, 0]); EXPR.forEach(k => A.ex[k] = 0);
  // armen: lengtes en de as waarlangs elk bot wijst (naar zijn kind)
  const arms = {}; ["R", "L"].forEach(sd => { const up = bones["UpperArm" + sd], lo = bones["LowerArm" + sd], ha = bones["Hand" + sd] || (lo && lo.children.find(x => x.isBone)); if (!up || !lo || !ha) return; const p0 = up.getWorldPosition(new THREE.Vector3()), p1 = lo.getWorldPosition(new THREE.Vector3()), p2 = ha.getWorldPosition(new THREE.Vector3()); arms[sd] = { up, lo, ha, a: p0.distanceTo(p1) / u, b: p1.distanceTo(p2) / u, sg: sd === "L" ? 1 : -1, t: [...HANG], p: [...POLE], s0: g.worldToLocal(p0.clone()), hs: ha.scale.x * 0.86, h: 1 }; });
  ((c.prop && PROPS[c.prop]) ? [c.prop] : []).forEach(k => PROPS[k](THREE, A, hold));
  A.headPos = (v = _v) => { const b = bones.Head; if (b) b.getWorldPosition(v); else v.set(g.position.x, g.position.y + 1.45 * u, g.position.z); v.y += 0.115 * u * (h / 1.75); return v; };
  A.do = (k, speed = 1) => { if (ACTS[k]) { A.act = ACTS[k]; A.actK = k; A.actT = 0; A.actV = speed; } };
  A.update = (dt, t) => {
    MX.play(A.walk ? (A.walk.v > 1.9 ? "run" : "walk") : "idle", 0.35, A.walk ? A.walk.v / (A.walk.v > 1.9 ? 4.6 : 1.15) : 1); MX.update(dt);
    wk += ((A.walk ? 1 : 0) - wk) * damp(7, dt); st0 += ((A.sit ? 0 : 1) - st0) * damp(8, dt); for (const n in bone) base[n].copy(bone[n].quaternion); if (root) { rp.copy(root.position); root.position.lerpVectors(root0, rp, st0); }
    const s = Math.sin, br = s(t * 1.7 + A.ph), sw = s(t * 0.43 + A.ph * 2), T = {};
    const S0 = STANCE[A.sit ? "sit" : A.stance] || STANCE.open; for (const n of BONES) T[n] = [0, 0, 0]; const add = (b0, k) => { for (const n in b0) for (let i = 0; i < 3; i++) T[n][i] += b0[n][i] * k; }; if (S0.b) add(S0.b, 1);
    if (A.sit) { T.UpperLegL[2] = 1.5; T.UpperLegR[2] = -1.5; T.LowerLegL[0] = T.LowerLegR[0] = 1.5; }
    const hT = { R: [...(S0.R || HANG)], L: [...(S0.L || HANG)] }, hP = { R: S0.Rp || POLE, L: S0.Lp || POLE }, hide = { R: S0.hide || S0.hideR ? 1 : 0, L: S0.hide || S0.hideL ? 1 : 0 };
    if (A.act) { A.actT += dt * (A.actV || 1); const k = A.actT / (A.act.d * 1.45); if (k >= 1) A.act = null; else { const e = Math.min(1, Math.min(k * 3, (1 - k) * 2.6)), ee = e * e * (3 - 2 * e), osc = A.act.w ? s(A.actT * A.act.w * 0.45) * 0.5 : 0;   // 22 dec: rustiger (Sam: „druk, armen alle kanten op“)
      if (A.act.b) add(A.act.b, ee * (A.act.bw ? s(A.actT * A.act.bw) : 1));
      ["R", "L"].forEach(q => { const g0 = A.act[q]; if (!g0) return; hide[q] = 0; for (let i = 0; i < 3; i++) hT[q][i] += (g0[i] - hT[q][i]) * ee * 0.86 + (A.act.wa ? A.act.wa[i] * osc * ee : 0); const pa = A.act[q + "p"] || POLE; hP[q] = hP[q].map((v, i) => v + (pa[i] - v) * ee); }); } }
    hT.R[1] += br * 0.003; hT.L[1] += br * 0.003; hT.R[2] += sw * 0.006;
    // ademen, gewicht verplaatsen, praten geeft het hoofd en de romp wat leven
    T.Chest[0] += br * 0.014; T.Hips[1] += sw * 0.035; T.Torso[1] += -sw * 0.02 + s(t * 2.3 + A.ph) * 0.018 * A.talk; T.Abdomen[0] += A.lean * 0.1; T.Head[0] += s(t * 5.1 + A.ph) * 0.016 * A.talk + s(t * 0.9 + A.ph) * 0.012; T.Head[2] += s(t * 0.6 + A.ph * 3) * 0.02 + (A.way.tilt || 0);
    // blik: hoofd en nek draaien naar het doel, de ogen (oogleden) volgen mee
    let yaw = 0, pitch = 0; if (A.look) { A.headPos(_v); const l = typeof A.look === "function" ? A.look() : A.look; if (l) { const dx = l.x - _v.x, dz = l.z - _v.z; yaw = clamp(wrap(Math.atan2(dx, dz) - g.rotation.y), -1.05, 1.05); pitch = clamp(-Math.atan2(l.y - _v.y, Math.hypot(dx, dz)), -0.5, 0.6); } }
    if (A.away > 0) { A.away -= dt; yaw += (A.awayY || 0.5); pitch += 0.16; }
    T.Neck[1] += yaw * 0.35; T.Head[1] += yaw * 0.6; T.Neck[0] += pitch * 0.3; T.Head[0] += pitch * 0.6;
    if (A.tremble) { T.Head[2] += (Math.random() - 0.5) * 0.03 * A.tremble; T.Chest[0] += (Math.random() - 0.5) * 0.012 * A.tremble; }
    const k = damp(A.act && A.act.d < 1.3 ? 8 : 5, dt);
    for (const n in bones) { const c0 = A.cur[n], g0 = T[n]; for (let i = 0; i < 3; i++) c0[i] += (g0[i] - c0[i]) * k; const b = bones[n]; if (UNDER.includes(n)) b.quaternion.slerpQuaternions(rq[n], base[n], ROMP.includes(n) ? st0 * (0.55 + 0.45 * wk) : st0); else b.quaternion.copy(rest[n]); if (/^UpperArm/.test(n)) b.quaternion.multiply(_q.setFromAxisAngle(AX, -1.3));
      if (c0[0]) b.quaternion.multiply(_q.setFromAxisAngle(AX, c0[0])); if (c0[1]) b.quaternion.multiply(_q.setFromAxisAngle(AY, c0[1])); if (c0[2]) b.quaternion.multiply(_q.setFromAxisAngle(A.sit && legs[n] ? legs[n] : AZ, c0[2])); }
    g.updateMatrixWorld(true); const kh = h / 1.75, ka = damp(A.act ? 6 : 4.5, dt); for (const q in arms) reach(arms[q], hT[q], hP[q], hide[q], ka, kh);
    ["FootL", "FootR"].forEach(n => bone[n] && bone[n].quaternion.slerpQuaternions(rq[n], base[n], st0));
    if (wk > 0.01 && !A.act) ARMS.forEach(n => bone[n] && !S0[n.slice(-1)] && !S0.hide && bone[n].quaternion.slerp(base[n], wk));   // wie iets draagt, blijft dragen
    // lopen (opkomen, weggaan)
    if (A.walk) { const w = A.walk, dx = w.x - g.position.x, dz = w.z - g.position.z, d = Math.hypot(dx, dz), st = Math.min(d, w.v * u * dt); w.s += st; if (d > 0.03) { g.position.x += dx / d * st; g.position.z += dz / d * st; A.yaw = Math.atan2(dx, dz); } else { const e = w.end; A.walk = null; if (w.ry != null) A.yaw = w.ry; if (e) e(); } }
    g.rotation.y += wrap(A.yaw - g.rotation.y) * damp(6, dt);
    // gezicht
    if (head) {
      A.blinkT -= dt; const bl = A.blinkT < 0 ? (A.blinkT < -0.13 ? (A.blinkT = rand(1.6, 5), 0) : 1) : 0;
      A.jawT = Math.max(0, A.jawT - dt * 7.5); A.jaw += (A.jawT - A.jaw) * damp(26, dt);
      const m = { ...A.bias }; for (const q in A.mood) m[q] = Math.max(m[q] || 0, A.mood[q]);
      EXPR.forEach((q, i) => { let v = m[q] || 0; if (q === "jaw") v = A.jaw; if (q === "blink") v = Math.max(v, bl); A.ex[q] += (v - A.ex[q]) * damp(q === "blink" ? 40 : q === "jaw" ? 60 : 5, dt); head.morphTargetInfluences[i] = A.ex[q]; });
    }
  };
  // twee-bots IK: schouder → elleboog → pols, vanuit de hanghouding (zo blijft de draaiing van de arm natuurlijk)
  function reach(R, t, pl, hd, k, kh) {
    for (let i = 0; i < 3; i++) { R.t[i] += (t[i] - R.t[i]) * k; R.p[i] += (pl[i] - R.p[i]) * k; } R.h += ((hd ? 0.02 : 1) - R.h) * Math.min(1, k * 1.6); R.ha.scale.setScalar(R.hs * R.h);
    const S = R.up.getWorldPosition(new THREE.Vector3()), G = g.matrixWorld, sl = g.worldToLocal(S.clone()).sub(R.s0), W = new THREE.Vector3(R.t[0] * R.sg * kh + sl.x, R.t[1] * kh + (A.sit ? 0 : sl.y), R.t[2] * kh + sl.z).applyMatrix4(G), P = new THREE.Vector3(R.p[0] * R.sg, R.p[1], R.p[2]).transformDirection(G);
    const a = R.a * u, b = R.b * u, D = W.clone().sub(S); let d = clamp(D.length(), Math.abs(a - b) + 0.01, (a + b) * 0.995); D.normalize(); W.copy(S).addScaledVector(D, d);
    const x = (a * a - b * b + d * d) / (2 * d), y = Math.sqrt(Math.max(0, a * a - x * x)); P.addScaledVector(D, -P.dot(D)).normalize(); const E = S.clone().addScaledVector(D, x).addScaledVector(P, y);
    aim(R.up, R.lo, S, E); aim(R.lo, R.ha, E, W);
  }
  function aim(bone, child, from, to) {   // draai het bot zo dat zijn kind op de lijn from → to ligt
    const c0 = child.getWorldPosition(new THREE.Vector3()).sub(bone.getWorldPosition(new THREE.Vector3())).normalize(), c1 = to.clone().sub(from).normalize();
    _q2.setFromUnitVectors(c0, c1); bone.getWorldQuaternion(_q); _q.premultiply(_q2); bone.parent.getWorldQuaternion(_q2).invert(); bone.quaternion.copy(_q2.multiply(_q)); bone.updateMatrixWorld(true);
  }
  A.place = (x, z, ry, y = 0) => { g.position.set(x, y, z); g.rotation.y = A.yaw = ry; A.y0 = y; };
  A.setSit = b => { A.sit = b; g.position.y = (A.y0 || 0) - (b ? 0.44 * u : 0); };
  A.hideLegs = () => ["UpperLegL", "UpperLegR"].forEach(n => bones[n] && bones[n].scale.setScalar(1e-3));
  A.dispose = () => { if (g.parent) g.parent.remove(g); };
  return A;
}

// V1: het decor van een scène zonder gesprek (de foto op 13 augustus): zelfde figuren, zelfde plekken, dus het gesprek erna sluit aan.
// who = extra figuren { id: { c: castlid, at: [x, z], ry } }. Geeft { poi, tick(dt, t), end } of null.
export function tableau(X, name, who = {}, ch = 1) {
  if (!X || !BUILD[name]) return null; const SC = X.scene, u = X.u, all = [];
  const extra = (k, c, at, ry, y = 0) => { const A = actor(X.M, k, c, u, ch); if (!A) return { on: 0, do() {}, hideLegs() {}, headPos: v => v }; SC.add(A.g); A.place(at[0], at[1], ry, (X.y || 0) + y); all.push(A); return A; };
  const D = BUILD[name]({ SC, u, X, M: X.M, extra, made: {} }), cast = {}; for (const k in who) cast[k] = extra(k, who[k].c, who[k].at, who[k].ry);
  all.forEach(A => A.g.traverse(o => { o.userData.noCol = true; }));
  return { poi: D.poi, cast, tick(dt, t) { D.tick(dt, t); all.forEach(A => A.update(dt, t)); }, end() { D.end(); all.forEach(A => A.dispose()); } };
}

// ---------- de scène ----------
// world: createWorld-API · cast: { id: { n, fig, face, kid, teen } } (you hoort erbij) · o = { id (gesprek), ch }
export function regie(world, cast, o = {}) {
  const X = world && world.regieCtx && world.regieCtx(); if (!X || !cast.you) return null;
  const SC = X.scene, u = X.u, key = X.kind, ST = STAGE[o.id] || {}, SET = ST.set || SETS[key] || (X.room && !(X.figs || []).some(f => f.visible) ? SETS.room : {});
  if (ST.extraCast) cast = { ...cast, ...ST.extraCast };
  const made = {}, hidden = [], ids = Object.keys(cast).filter(k => k !== "you" && k !== "nar" && cast[k].fig);
  const R = { on: true, made };
  // ---- opstelling ----
  const spots = [], room = X.room; let you;
  const opF = (X.figs || []).filter(f => f.visible);
  if (room && !SET.cast && opF.length) { opF.forEach(f => spots.push([f.position.x, f.position.z, f.rotation.y])); const a = spots[0]; you = SET.you || [clamp(a[0] - 0.25, -room.w / 2 + 0.5, room.w / 2 - 0.5), Math.min(room.d / 2 - 0.45, a[1] + 1.35)]; }
  else if (SET.cast) { spots.push(...SET.cast); you = SET.you; }
  else if (X.clear && ST.you && ST.at) { spots.push(...Object.values(ST.at)); you = ST.you; }
  else if (X.clear) { const L = SPOTS.find(q => Math.hypot(q.c[0] - X.at[0], q.c[1] - X.at[1]) < 1.6) || streetSpot(X, ST); you = L.you; spots.push(...L.cast); R.side = L.side; }
  if (ST.you) you = ST.you; if (!you || !spots.length) return null;
  // wie er al stond en nu meespeelt, verdwijnt zolang; publiek blijft staan
  opF.forEach((f, i) => { const fid = f.userData.faceId, mine = ids.find(k => cast[k].face && fid && cast[k].face.id === fid); if ((SET.cast && !SET.keep) || mine || i < ids.length) { f.visible = false; hidden.push(f); } });
  if (X.player) { X.player.visible = false; }
  // op straat: wie als vaste figuur al in de wijk staat (de Volunteers op hun bank), staat er tijdens zijn eigen gesprek niet dubbel
  if (!room && key === "street") { const cid = new Set(ids.map(k => cast[k].face && cast[k].face.id)); SC.traverseVisible(o => { if (o.userData.castId && cid.has(o.userData.castId)) hidden.push(o); }); hidden.forEach(o => o.visible = false); }
  const YOU = actor(X.M, "you", { ...cast.you }, u, o.ch); if (!YOU) { hidden.forEach(f => f.visible = true); return null; }
  made.you = YOU; SC.add(YOU.g);
  const order = ST.order || ids;
  const spotOf = {}; order.forEach((k, i) => { const s = (ST.at && ST.at[k]) || spots[i % spots.length], off = i >= spots.length ? 0.55 * Math.floor(i / spots.length) : 0; if (off && room && !(ST.at && ST.at[k])) { const free = [[1.45, -0.35], [-1.5, -0.45], [0.05, -1.45], [1.5, -1.3], [-1.5, -1.3], [-0.7, -1.5]].map(([x, z]) => [clamp(x, -room.w / 2 + 0.4, room.w / 2 - 0.4), clamp(z, -room.d / 2 + 0.4, 9)]).filter(p => !Object.values(spotOf).some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.55) && Math.hypot(you[0] - p[0], you[1] - p[1]) > 0.8); if (free.length) { spotOf[k] = free[0]; return; } } spotOf[k] = [s[0] + off * u, s[1] - off * 0.4 * u, s[2]]; });
  const face2 = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  YOU.place(you[0], you[1], you[2] != null ? you[2] : face2(you, spotOf[order[0]] || spots[0]), X.y || 0); if (SET.sit || SET.youSit) YOU.setSit(true);
  function enter(k, how) {   // iemand komt in beeld (bij de eerste regel, of vanaf het begin)
    if (made[k] || !cast[k] || !cast[k].fig) return made[k] || null;
    const A = actor(X.M, k, { ...cast[k], prop: ST.props && ST.props[k], way: ST.ways && ST.ways[k] }, u, o.ch); if (!A) return null; made[k] = A; SC.add(A.g);
    const s = spotOf[k]; A.place(s[0], s[1], face2(s, you), X.y || 0); if (SET.sit) A.setSit(true); A.look = () => YOU.headPos(new THREE.Vector3());
    if (how && !SET.sit) { const d = how; A.g.position.x += d[0] * u; A.g.position.z += d[1] * u; A.walk = { x: s[0], z: s[1], v: 1.05, s: 0, ry: face2(s, you) }; }
    return A;
  }
  (ST.start || (opF.length && room ? ids.slice(0, Math.max(1, opF.length)) : ids.slice(0, 1))).forEach(k => enter(k));
  // figuranten en decor (regiescenes.js): doen mee in beeld, maar tellen niet als gesprekspartner
  const extras = []; const extra = (k, c, at, ry, y = 0) => { const A = actor(X.M, k, c, u, o.ch); if (!A) return { on: 0, do() {}, hideLegs() {}, headPos: v => v }; A.extra = true; SC.add(A.g); A.place(at[0], at[1], ry, (X.y || 0) + y); extras.push(A); return A; };
  const decor = ST.build && BUILD[ST.build] ? BUILD[ST.build]({ SC, u, X, M: X.M, extra, made, you: YOU }) : null, poi = decor && decor.poi || {};
  let main = order.find(k => made[k]) || null;
  YOU.look = () => { const a = made[focus] || made[main]; return a ? a.headPos(new THREE.Vector3()) : null; };

  // ---- camera ----
  const cam = new THREE.PerspectiveCamera(34, 1, 0.04, X.far || 60), goal = { p: new THREE.Vector3(), l: new THREE.Vector3(), fov: 34 }, cur = { p: new THREE.Vector3(), l: new THREE.Vector3(), fov: 34 };
  let focus = main, shot = "wide", shotT = 0, push = 0, side = R.side || ST.side || SET.side || 1, shake = 0, safe = 0.5, safeT = 0, first = true, hand = 0;
  const midH = new THREE.Vector3(), a3 = new THREE.Vector3(), b3 = new THREE.Vector3();
  function frame0(kind, who) { if (kind.startsWith("poi:")) return poi[kind.slice(4)] ? framePoi(kind.slice(4)) : frame1("wide", who); frame1(kind, who); }
  function frame1(kind, who) {   // zet goal voor dit beeld; asp = verhouding van het vrije kader
    const S = made[who] || YOU, O = who === "you" ? made[focusO()] || YOU : YOU, asp = R.asp || 0.9;
    S.headPos(a3); O.headPos(b3); const dir = _w.set(b3.x - a3.x, 0, b3.z - a3.z); let L = dir.length(); if (L < 0.05) { dir.set(Math.sin(S.g.rotation.y), 0, Math.cos(S.g.rotation.y)); L = 1; } else dir.divideScalar(L);
    const sd = who === "you" ? -side : side, perp = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(sd);   // altijd dezelfde kant van de as
    const fit = (hgt, fov) => hgt * u / 2 / Math.tan(THREE.MathUtils.degToRad(fov / 2));
    const top = () => { const H = 2 * Math.tan(THREE.MathUtils.degToRad(goal.fov / 2)) * goal.p.distanceTo(a3); goal.l.copy(a3); goal.l.y -= Math.max(0.015 * u, H * 0.36 - 0.125 * u); };   // hoofd in het bovenste derde
    if (kind === "cu") { const fov = 24, d = fit(0.42 / Math.min(1, asp * 1.15), fov); goal.p.copy(a3).addScaledVector(dir, d * 0.93).addScaledVector(perp, d * 0.36); goal.fov = fov; top(); }
    else if (kind === "mcu") { const fov = 28, d = fit(0.74 / Math.min(1, asp * 1.1), fov); goal.p.copy(a3).addScaledVector(dir, d * 0.9).addScaledVector(perp, d * 0.43); goal.fov = fov; top(); }
    else if (kind === "ots") { const back = 0.56 * u, D = L + back; goal.p.copy(b3).addScaledVector(dir, back).addScaledVector(perp, 0.205 * u); goal.p.y = Math.max(b3.y, a3.y - 0.05 * u) + 0.03 * u; goal.fov = clamp(2 * Math.atan(0.43 * u / Math.min(1, asp * 1.12) / D) * 57.3, 18, 42); top(); goal.l.addScaledVector(perp, 0.045 * u); }
    else { const wide = kind === "wide", all = Object.values(made).filter(x => x.vis), c = midH.set(0, 0, 0); all.forEach(x => { x.headPos(_v); c.add(_v); }); c.divideScalar(all.length); let ext = 0; all.forEach(x => { x.headPos(_v); ext = Math.max(ext, Math.hypot(_v.x - c.x, _v.z - c.z)); });
      const fov = wide ? 46 : 38, wid = ext * 2 + (wide ? 1.5 : 0.75) * u, need = Math.max(wid / 2 / Math.tan(THREE.MathUtils.degToRad(fov / 2)) / asp, fit(wide ? 1.95 : 1.15, fov)), ax = room ? 0.85 : 0.42;
      goal.p.copy(c).addScaledVector(perp, need * (room ? 0.5 : 0.9)); if (room) goal.p.z += need * ax; else goal.p.addScaledVector(dir, need * ax * (who === "you" ? -1 : 1)); goal.p.y += (wide ? 0.22 : 0.02) * u; goal.l.copy(c); goal.l.y -= (wide ? 0.52 : 0.27) * u; goal.fov = fov; }
    // staat er iemand in het zicht, dan van de andere kant
    if (kind === "cu" || kind === "mcu") { const inWay = p => Object.values(made).some(x => { if (x === S || !x.vis) return false; x.headPos(_v); const ax = p.x - a3.x, az = p.z - a3.z, l2 = ax * ax + az * az, f = clamp(((_v.x - a3.x) * ax + (_v.z - a3.z) * az) / l2, 0, 1.15); return Math.hypot(_v.x - a3.x - ax * f, _v.z - a3.z - az * f) < 0.3 * u; }); if (inWay(goal.p)) { const q = goal.p.clone(), k = (q.x - a3.x) * perp.x + (q.z - a3.z) * perp.z; q.addScaledVector(perp, -2 * k); if (!inWay(q)) goal.p.copy(q); } }
    // binnen de kamer blijven; op straat niet door een muur
    const d0 = goal.p.distanceTo(goal.l);
    if (room) { const toBack = goal.l.z > goal.p.z; goal.p.x = clamp(goal.p.x, -room.w / 2 + 0.16, room.w / 2 - 0.16); goal.p.z = clamp(goal.p.z, -room.d / 2 + 0.16, toBack ? room.d / 2 - 0.2 : room.d / 2 + (room.open || 1.1)); goal.p.y = Math.min(goal.p.y, (room.h || 2.8) - 0.18); }
    else if (X.clear) { const fr = kind === "cu" || kind === "mcu" ? a3 : kind === "ots" ? b3 : goal.l, dx = goal.p.x - fr.x, dz = goal.p.z - fr.z, D = Math.hypot(dx, dz), free = X.clear(fr.x, fr.z, goal.p.x, goal.p.z); if (free < D) { const k = Math.max(0.3, (free - 0.12) / D); goal.p.x = fr.x + dx * k; goal.p.z = fr.z + dz * k; } }
    const d1 = goal.p.distanceTo(goal.l); if (d1 < d0 * 0.97) goal.fov = clamp(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(goal.fov / 2)) * d0 / Math.max(0.2, d1)) * 57.3, 16, 64);
  }
  const V3 = q => typeof q === "function" ? q() : new THREE.Vector3(...q);
  function framePoi(k) { const q = poi[k]; goal.p.copy(V3(q.p)); goal.l.copy(V3(q.l)); goal.fov = q.fov / Math.min(1, Math.max(0.72, (R.asp || 0.7) * 1.25)); if (safe < 0.6) goal.l.y -= 0.05; }
  const focusO = () => focus && focus !== "you" && made[focus] ? focus : main;
  function cut(kind, who, o2 = {}) { shot = kind; frameWho = who; shotT = 0; push = o2.push == null ? (kind === "wide" || kind === "two" ? 0.03 : 0.05) : o2.push; drift = rand(-1, 1) > 0 ? 1 : -1; frame0(kind, who); if (!o2.glide || first) { cur.p.copy(goal.p); cur.l.copy(goal.l); cur.fov = goal.fov; first = false; } glide = !!o2.glide; }
  let frameWho = main, drift = 1, glide = false;
  // sleutellicht: volgt het onderwerp, van de kant tegenover de camera
  const KL = X.light || (() => { const l = new THREE.PointLight(0xffe2b8, 0, 4 * u, 1.6); SC.add(l); return l; })(), klOld = KL.intensity, klCol = KL.color.getHex(), klD = KL.distance;
  const klI = (X.kl || 1) * u * u * (ST.key || 1);
  // ST.dark: het licht is uit (0–1 = hoeveel er van de lampen overblijft), koel sleutellicht van het raam
  const dimmed = []; if (ST.dark != null && room) { SC.traverse(l => { if (l.isLight && l !== KL) { dimmed.push([l, l.intensity, l.color.clone()]); l.intensity *= ST.dark; l.color.lerp(new THREE.Color(0x7f9cc8), 0.7); } if (l.userData.raam) { dimmed.push([l.material, 1, l.material.color.clone()]); l.material.color.setHex(0x1c2740); } if (l.isMesh && l.material && l.material.type === "MeshBasicMaterial" && l.material.color && l.material.color.getHex() === 0xffe9b8) { dimmed.push([l, null]); l.visible = false; } }); KL.color.setHex(0x9db8e0); } else if (ST.keyCol) KL.color.setHex(ST.keyCol); const klC = 0xffe2b8;

  // ---- wat talk.js aanroept ----
  let lineN = 0, gestT = 9, speaker = null, tone = "calm", lastWho = null;
  const cue = (txt, tn) => /\?\s*$/.test(txt) ? "ask" : /!/.test(txt) || tn === "cut" ? "hard" : tn === "shake" ? "fear" : tn === "whisper" ? "sad" : null;
  const POOL = { calm: ["open", "openL", "both", "nod", "chop", "open"], whisper: ["lean", "lean", "chest"], shake: ["both", "brow", "neck"], cut: ["point", "chop", "lean"] };
  R.line = (ln, txt) => {
    lineN++; const who = ln.who, A = who === "nar" ? null : who === "you" ? YOU : enter(who, lineN > 1 && ST.walkIn !== false && room ? null : null);
    Object.values(made).forEach(x => { x.talk = 0; x.jawT = 0; x.tremble = 0; if (x !== A) { x.mood = {}; } x.lean = 0; });
    if (ln.enter) ln.enter.split(" ").forEach(k => enter(k));
    if (ln.ev && decor && decor.on && decor.on[ln.ev]) decor.on[ln.ev]();
    if (ln.exit) R.exit(ln.exit);
    if (who !== "nar" && who !== "you" && A) { focus = who; main = made[main] ? main : who; }
    if (ln.focus && made[ln.focus]) focus = main = ln.focus;
    speaker = A; tone = ln.tone || "calm"; gestT = Math.random() < 0.55 ? rand(0.6, 1.4) : rand(3, 5);
    if (A) {
      A.vis = true; const md = ln.mood || cue(txt, tone); A.mood = { ...(MOOD[md] || {}) }; if (tone === "shake") A.tremble = 1; if (tone === "whisper") A.lean = 1;
      const tgt = ln.look; A.look = tgt === "away" ? () => { const p = A.headPos(new THREE.Vector3()); return new THREE.Vector3(p.x + Math.sin(A.g.rotation.y + 0.9 * side) * 2, p.y - 0.1, p.z + Math.cos(A.g.rotation.y + 0.9 * side) * 2); } : tgt === "down" ? () => { const p = A.headPos(new THREE.Vector3()); return new THREE.Vector3(p.x + Math.sin(A.g.rotation.y), p.y - 0.9, p.z + Math.cos(A.g.rotation.y)); } : tgt && made[tgt] ? () => made[tgt].headPos(new THREE.Vector3()) : A === YOU ? () => (made[focus] || made[main] || YOU).headPos(new THREE.Vector3()) : () => YOU.headPos(new THREE.Vector3());
      Object.values(made).forEach(x => { if (x !== A && x !== YOU) x.look = () => A.headPos(new THREE.Vector3()); });
    }
    if (ln.act) { const T = made[ln.on || (who === "nar" ? main : who)] || YOU; ln.act.split(" ").forEach((a, i) => a === "sit" ? T.setSit(true) : a === "stand" ? T.setSit(false) : STANCE[a] && !ACTS[a] ? T.stance = a : setTimeout(() => R.on && T.do(a), i * 900)); gestT = 2.4; }
    else if (who === "nar") { /* de verteller: iedereen wacht */ }
    // beeldkeuze
    const long = txt.length > 95; let k = ln.cam, w = who === "nar" ? ln.on || (ln.cam && ln.cam !== "wide" && ln.cam !== "two" ? main : main) : who;
    if (!k) { if (who === "nar") k = lineN === 1 ? "wide" : lineN % 3 === 0 ? "wide" : "two"; else if (tone === "cut" || tone === "whisper") k = "cu"; else if (tone === "shake") k = "mcu"; else if (who === lastWho) k = shot === "ots" ? "mcu" : shot === "mcu" ? (long ? "ots" : "cu") : "ots"; else k = who === "you" ? (lineN % 2 ? "mcu" : "ots") : lineN % 2 ? "ots" : "mcu"; }
    if (!made[w] || !made[w].vis) w = made[main] && made[main].vis ? main : "you"; if (!main) k = "mcu"; const pp = k.startsWith("poi:") && poi[k.slice(4)];
    hand = tone === "shake" ? 1 : 0; if (tone === "cut") shake = 1;
    cut(k, w, { push: pp ? pp.push : tone === "cut" ? 0.02 : tone === "whisper" ? 0.09 : undefined }); lastWho = who === "nar" ? null : who;
  };
  R.mouth = ch => { if (!speaker) return; speaker.talk = 1; if (/[aeiouyäöüAEIOUY]/.test(ch)) speaker.jawT = rand(0.38, 0.78) * (tone === "whisper" ? 0.55 : tone === "cut" ? 1.25 : 1); else if (/[.,!?;:—…]/.test(ch)) speaker.jawT = 0; else if (/[mbpMBP]/.test(ch)) speaker.jawT = 0.02; };
  R.done = () => { if (speaker) { speaker.talk = 0; speaker.jawT = 0; } };
  R.listen = (clock) => { // jouw beurt: over je schouder naar wie wacht; met een klok schuift de camera langzaam in
    if (speaker) { speaker.talk = 0; speaker.jawT = 0; } speaker = null; const w = made[focus] && made[focus].vis ? focus : made[main] && made[main].vis ? main : Object.keys(made).find(k => k !== "you" && made[k].vis); if (!w) return cut("mcu", "you"); made[w].look = () => YOU.headPos(new THREE.Vector3());
    cut("ots", w, { glide: shot === "ots" && frameWho === w, push: clock ? 0.24 : 0.07 }); if (clock) made[w].mood = { up: 0.25 }; waitT = clock || 0; };
  let waitT = 0;
  R.exit = k => { const A = made[k]; if (!A) return; const to = ST.exitTo && ST.exitTo[k]; if (to) { A.look = null; A.walk = { x: to[0], z: to[1], v: to[3] || 1.3, s: 0, ry: to[2], end: () => { if (to[4]) A.stance = to[4]; } }; return; } const a = A.g.position, dx = a.x - YOU.g.position.x, dz = a.z - YOU.g.position.z, L = Math.hypot(dx, dz) || 1; A.look = null; A.walk = { x: a.x + dx / L * 2.4 * u, z: a.z + dz / L * 2.4 * u, v: 1.1, s: 0, end: () => { A.g.visible = false; A.vis = false; } }; };
  R.act = (k, id) => { const A = made[id || "you"]; if (A) A.do(k); };
  R.shot = (k, w, o2) => cut(k, w || main, o2);
  R.state = () => ({ shot, who: frameWho, cast: Object.keys(made), kind: key, safe: +safe.toFixed(2), cam: cam.position.toArray().map(x => +x.toFixed(2)), fov: +cam.fov.toFixed(1) });

  // ---- per beeld (world.js) ----
  let gone = 0;
  R.frame = (dt, t, W, H) => {
    if (!document.querySelector("#modal.open.k-talk")) { gone += dt; if (gone > 0.4) { R.end(); return cam; } } else gone = 0;   // het gesprek is weg zonder netjes te eindigen (sluiten, laden): camera terug
    // vrij kader = alles boven het tekstvlak
    if ((safeT -= dt) < 0) { safeT = 0.12; const bx = document.querySelector("#modal.k-talk .tkbox"); const top = bx ? bx.getBoundingClientRect().top + (parseFloat(getComputedStyle(bx).getPropertyValue("--cut")) || 0) : H * 0.55; R.safeGoal = clamp(top / H, 0.3, 0.92); if (first || R.sg0 == null) { safe = R.safeGoal; R.sg0 = 1; } }
    safe += ((R.safeGoal || 0.5) - safe) * damp(9, dt); const hs = Math.max(80, H * safe); R.asp = W / hs;
    for (const k in made) if (made[k].vis) made[k].update(dt, t); extras.forEach(a => { if (a.g.visible) a.update(dt, t); }); if (decor && decor.tick) decor.tick(dt, t);
    // gebaren tijdens het praten
    if (speaker && speaker.talk && (gestT -= dt) < 0 && !speaker.act) { const P = speaker.way.acts || POOL[tone] || POOL.calm; speaker.do(P[Math.floor(Math.random() * P.length)], 0.9 + Math.random() * 0.2); gestT = rand(4.5, 8) * (speaker.way.slow || 1); if (Math.random() < (speaker.way.shy || 0.12)) { speaker.away = rand(0.5, 1.2); speaker.awayY = rand(0.3, 0.7) * (Math.random() < 0.5 ? -1 : 1); } }
    // wie luistert, knikt of kijkt even weg
    for (const k in made) { const A = made[k]; if (A !== speaker && !A.act && !A.walk && Math.random() < dt * 0.04) { if (Math.random() < 0.5) A.do("nod", 1.1); else { A.away = rand(0.5, 1.3); A.awayY = rand(-0.5, 0.5); } } }
    shotT += dt; frame0(shot, frameWho); const kk = damp(glide ? 2.6 : 5, dt); cur.p.lerp(goal.p, kk); cur.l.lerp(goal.l, kk); cur.fov += (goal.fov - cur.fov) * kk;
    // langzaam inschuiven + ademende camera; bij onrust uit de hand
    const pp = push * (waitT ? Math.min(1, shotT / waitT) : 1 - Math.exp(-shotT * 0.22)); const hs2 = (0.004 + hand * 0.011) * u;
    cam.position.copy(cur.p).lerp(cur.l, Math.min(0.4, pp)); cam.position.x += Math.sin(t * 0.7) * hs2 + (hand ? Math.sin(t * 7.3) * 0.004 * u : 0); cam.position.y += Math.sin(t * 0.9 + 1) * hs2 * 0.7 + (hand ? Math.sin(t * 9.1) * 0.003 * u : 0);
    if (shake > 0) { shake = Math.max(0, shake - dt * 4); cam.position.x += (Math.random() - 0.5) * 0.05 * shake * u; cam.position.y += (Math.random() - 0.5) * 0.05 * shake * u; }
    cam.up.copy(UP); cam.lookAt(cur.l); cam.fov = cur.fov; cam.aspect = W / hs; cam.setViewOffset(W, hs, 0, 0, W, H); cam.updateProjectionMatrix();
    const sub = made[frameWho] || YOU; sub.headPos(_v); _w.set(cam.position.x - _v.x, 0, cam.position.z - _v.z).normalize(); KL.position.set(_v.x + (_w.x * 0.75 - _w.z * 0.75 * side) * 1.0 * u, _v.y + 0.55 * u, _v.z + (_w.z * 0.75 + _w.x * 0.75 * side) * 1.0 * u); KL.distance = 3.6 * u; KL.intensity = klI * (shot === "wide" ? 0.6 : 1);
    return cam;
  };
  R.end = () => { if (!R.on) return; R.on = false; Object.values(made).forEach(a => a.dispose()); extras.forEach(a => a.dispose()); if (decor && decor.end) decor.end(); hidden.forEach(f => f.visible = true); dimmed.forEach(([l, i, c]) => { if (i == null) l.visible = true; else { l.intensity = i; l.color.copy(c); } }); KL.color.setHex(X.light ? klCol : klC); KL.intensity = klOld; KL.distance = klD; if (!X.light) SC.remove(KL); if (X.player) X.player.visible = true; world.regie(null); };
  world.regie(R);
  return R;
}

// op straat: een plek voor twee mensen met ruimte voor de camera; de speler blijft staan waar hij staat
function streetSpot(X, ST) {
  const u = X.u, x0 = ST.xz ? ST.xz[0] : X.at[0], z0 = ST.xz ? ST.xz[1] : X.at[1], D = 1.12 * u; let best = null;
  const free = (ax, az, bx, bz, m) => Math.min(m, X.clear(ax, az, bx, bz));
  for (const [ox, oz] of ST.xz ? [[0, 0]] : [[0, 0], [0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8], [1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]]) for (let i = 0; i < 12; i++) {
    const a = ST.dir != null ? ST.dir : i * Math.PI / 6, sx = Math.sin(a), cz = Math.cos(a), yx = x0 + ox, yz = z0 + oz, cx = yx + sx * D, cy = yz + cz * D; if (!X.standable(yx, yz) || !X.standable(cx, cy)) continue;
    const mx = (yx + cx) / 2, mz = (yz + cy) / 2;
    for (const sd of [1, -1]) { const px = -cz * -1 * sd, pz = sx * -1 * sd; const cam = free(mx, mz, mx + px * 3, mz + pz * 3, 3), bk = free(yx, yz, yx - sx * 1.6, yz - cz * 1.6, 1.6), bk2 = free(cx, cy, cx + sx * 1.6, cy + cz * 1.6, 1.6), far = free(cx, cy, cx + sx * 9, cy + cz * 9, 9);
      const sc = cam * 1.4 + bk + bk2 * 0.7 + (far > 2 && far < 8.5 ? 1.2 : 0) - Math.hypot(ox, oz) * 0.7; if (!best || sc > best.sc) best = { sc, you: [yx, yz], cast: [[cx, cy], [cx + px * -0.62 * u + sx * 0.2 * u, cy + pz * -0.62 * u + cz * 0.2 * u], [cx + px * 0.62 * u + sx * 0.25 * u, cy + pz * 0.62 * u + cz * 0.25 * u]], side: sd }; }
    if (ST.dir != null) break;
  }
  return best || { you: [x0, z0], cast: [[x0, z0 - D]], side: 1 };
}
