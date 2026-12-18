// ===================== X4a: DE U-BAHN RIJDT =====================
// Lijn A op de Hochbahn: treinen die echt rijden en stoppen, het perron van station Dimitroffstraße (je kunt erop), en de
// rit naar de Alexanderplatz (alex.js = 3D, alexlife.js = wat je er doet). Een uitstap kost één dagdeel, afgerekend bij
// terugkomst (S.trip); hoe je ook teruggaat (trein, kantoor, kaart, een missie), `syncUbahn` rekent het af.
// Feiten: BRONNEN.md → X4. Saves: alles lui, geen saveversie.
import { HB, trackX } from "./landmarks.js";
import { OX, buildAlex } from "./alex.js";
import { alexFolk, alexPts, placeFolk } from "./alexlife.js";
import { instance } from "./assets.js";
import { monthOf } from "./data.js";
import { clockOn, spendTime, today } from "./clock.js";
import { envFor } from "./turn.js";
import { S, esc, save, turn, world } from "./state.js";
import { closeModal, closeSheet, modal, refresh, toast } from "./ui.js";
import { walkThere } from "./map.js";
import { sfx } from "./audio.js";

const ch = () => Math.max(1, Math.min(4, S.ch));
// namen per jaar: Luxemburgplatz heette vanaf 1978 Rosa-Luxemburg-Platz; Thälmannplatz 1986 Otto-Grotewohl-Straße, 1991 Mohrenstraße
const here = () => turn().y >= 1992 ? "Eberswalder Straße" : "Dimitroffstraße";
const stops = () => [here(), "Senefelderplatz", turn().y < 1978 ? "Luxemburgplatz" : "Rosa-Luxemburg-Platz", "Alexanderplatz"];
const terminus = () => { const T = turn(); return T.y >= 1992 ? "Mohrenstraße" : T.y > 1986 || T.y === 1986 && monthOf(T) > 4 ? "Otto-Grotewohl-Straße" : "Thälmannplatz"; };
const tripKey = () => clockOn() ? `${today().d}.${S.day.part}` : `t${S.t}`;

// ---------- 3D: de treinen ----------
let U = null;
const STAND = 9, RUN = 6.5, DIST = 46, GAP = 34;
function build() {
  const ctx = world.opsCtx(), { THREE, D, HBAHN, canvasTex, box, mat, lam } = ctx; ctx.clipOn();
  U = { ctx, trains: [], riders: [] };
  const clip = [new THREE.Plane(new THREE.Vector3(0, 0, 1), -(HBAHN.z0 - 1)), new THREE.Plane(new THREE.Vector3(0, 0, -1), HBAHN.z1)];
  // twee soorten: de vooroorlogse gele wagens (A-I/A-II, tot november 1989) en de GI uit Hennigsdorf (serie vanaf 1978)
  const side = gi => canvasTex(320, 120, (c, w, h) => {
    c.fillStyle = gi ? "#e7dcb8" : "#d9a82c"; c.fillRect(0, 0, w, h); if (gi) { c.fillStyle = "#d9a02a"; c.fillRect(0, h * 0.58, w, h * 0.42); } else { c.fillStyle = "#b98a1e"; c.fillRect(0, h * 0.56, w, 3); for (let x = 0; x < w; x += 16) { c.fillStyle = "rgba(60,40,0,.10)"; c.fillRect(x, h * 0.6, 1, h * 0.4); } }
    const doors = gi ? [40, 136, 232] : [62, 206]; c.fillStyle = "#262c2e"; const win = (x, ww) => { c.fillStyle = "#4a4436"; c.fillRect(x - 2, 18, ww + 4, 46); c.fillStyle = "#2c3638"; c.fillRect(x, 20, ww, 42); c.fillStyle = "rgba(235,215,150,.35)"; c.fillRect(x, 20, ww, 10); };
    (gi ? [[6, 28], [92, 38], [188, 38], [284, 30]] : [[10, 44], [118, 36], [160, 36], [262, 46]]).forEach(([x, ww]) => win(x, ww));
    doors.forEach(x => { c.fillStyle = gi ? "#c9bd92" : "#c59622"; c.fillRect(x, 14, 48, 98); c.fillStyle = "#2c3638"; c.fillRect(x + 4, 20, 18, 46); c.fillRect(x + 26, 20, 18, 46); c.fillStyle = "#5a4a1a"; c.fillRect(x + 23, 14, 2, 98); }); c.fillStyle = "#4a463a"; c.fillRect(0, h - 5, w, 5); });
  const front = gi => canvasTex(96, 140, (c, w, h) => { c.fillStyle = gi ? "#e7dcb8" : "#d9a82c"; c.fillRect(0, 0, w, h); if (gi) { c.fillStyle = "#d9a02a"; c.fillRect(0, h * 0.58, w, h); } c.fillStyle = "#20282a"; if (gi) c.fillRect(8, 24, 80, 46); else { c.fillRect(8, 26, 22, 44); c.fillRect(37, 26, 22, 44); c.fillRect(66, 26, 22, 44); } c.fillStyle = "#efe8cc"; c.fillRect(34, 6, 28, 13); c.fillStyle = "#1c1c1c"; c.font = "bold 12px Arial"; c.textAlign = "center"; c.fillText("A", 48, 17); c.fillStyle = "#fff2c0"; [18, 78].forEach(x => { c.beginPath(); c.arc(x, 104, 6, 0, 7); c.fill(); }); });
  const L = 5.0, H = 1.85, mk = gi => { const m = t => { const q = lam({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.04 }); q.clippingPlanes = clip; return q; }, sm = m(side(gi)), fm = m(front(gi)), rm = mat(gi ? 0x8a8c88 : 0x6d6a60); rm.clippingPlanes = clip; const um = mat(0x2a2926); um.clippingPlanes = clip;
    return () => { const c = new THREE.Group(); c.add(box(0.9, H, L, [sm, sm, rm, um, fm, fm], 0, H / 2 + 0.12, 0)); c.add(box(0.6, 0.12, L * 0.8, rm, 0, H + 0.17, 0)); c.add(box(0.7, 0.2, L * 0.7, um, 0, 0.05, 0)); c.traverse(q => { q.userData.noCol = true; q.castShadow = true; }); return c; }; };
  const old = mk(false), gi = mk(true);
  [-1, 1].forEach(sd => { const g = new THREE.Group(); D.add(g); const set = f => [0, 1].map(i => { const c = f(); c.userData.i = i; g.add(c); return c; }); U.trains.push({ sd, dir: -sd, g, old: set(old), gi: set(gi), st: "away", t: sd < 0 ? GAP - 8 : GAP * 0.45, off: -DIST, n: 0 }); });
  // wachtenden op het perron
  const X = HBAHN.x, Z = HBAHN.stationZ; [["fig_burgeres", 0.35, -3.6, 1.2], ["fig_arbeider", -0.4, -0.6, -1.4]].forEach(([f, dx, dz, ry], i) => { const p = ctx.person(0x4a5560, i + 3, f); p.position.set(X + dx, HB.PF, Z + dz); p.rotation.y = ry; p.traverse(q => { q.userData.noCol = true; }); if (p.userData.A) p.userData.A.play("idle", 0, 1, i * 0.4); D.add(p); U.riders.push(p); });
  ctx.onTick(tick);
}
const south = () => U.trains[0];   // sd −1: rechts rijdend naar het zuiden (+z), naar de Alexanderplatz
function vol() { const PL = U.ctx.PL, H = U.ctx.HBAHN; if (world.place() === "alex") return 0; return Math.max(0, 1 - Math.hypot(PL.x - H.x, PL.z - H.stationZ) / 30) * (world.place() ? 1 : 0.6); }
function tick(dt) {
  const { HBAHN } = U.ctx, gi = turn() && turn().y >= 1978, ease = k => k * k;
  U.trains.forEach(T => {
    T.t += dt;
    if (T.st === "away" && T.t > GAP) { T.st = "in"; T.t = 0; T.n++; const v = vol(); if (v > 0.1) sfx.train(v, RUN); }
    else if (T.st === "in" && T.t >= RUN) { T.st = "stand"; T.t = 0; if (vol() > 0.3) sfx.door(); }
    else if (T.st === "stand" && T.t >= STAND && !U.hold) { T.st = "out"; T.t = 0; const v = vol(); if (v > 0.1) sfx.train(v * 0.9, RUN); if (T === south()) { U.riders.forEach(p => { p.userData.gone = 1; }); if (world.place() === "perron") toast("‘Zurückbleiben!’ calls the guard: stand back. The train leaves without you, but there will be another one soon."); } }
    else if (T.st === "out" && T.t >= RUN) { T.st = "away"; T.t = T.sd < 0 ? 0 : 4; }
    T.off = T.st === "away" ? -999 : T.st === "in" ? -DIST * ease(1 - T.t / RUN) : T.st === "stand" ? 0 : DIST * ease(T.t / RUN);
    T.g.visible = T.st !== "away"; if (!T.g.visible) return;
    T.old.forEach(c => { c.visible = !gi || T.n % 3 === 0; }); T.gi.forEach((c, i) => { c.visible = !T.old[i].visible; });   // na 1978 rijden de oude wagens nog mee
    (T.old[0].visible ? T.old : T.gi).forEach(c => { const dz = -1.9 + T.dir * T.off + (c.userData.i ? 2.55 : -2.55), x = T.sd * trackX(dz), x2 = T.sd * trackX(dz + 0.6); c.position.set(HBAHN.x + x, HB.H + 0.2, HBAHN.stationZ + dz); c.rotation.y = Math.atan2(x2 - x, 0.6); });
  });
  const on = world.place() === "perron", s = south();
  U.riders.forEach((p, i) => { if (p.userData.gone && s.st === "away" && s.t > 3 && !on) p.userData.gone = 0; const tod = envFor && S && !S.over ? U.tod : "day"; p.visible = !p.userData.gone && tod !== "night" && (i === 0 || tod !== "dusk"); if (p.visible && p.userData.A) p.userData.A.update(dt); });
}

// ---------- het station ----------
const TXT = {
  1: ["The old yellow carriages run over the street on iron legs. Until August this line went on into West Berlin. Now it stops at Thälmannplatz, and the driver walks to the other end.", "Twenty pfennigs. On the line map by the stairs somebody has pasted white paper over the western half. You can still feel the stations with your thumb."],
  2: ["Twenty pfennigs. The carriages are older than most of the passengers, and they are in better condition than the stairs.", "Berliners call the elevated railway the Magistrate's umbrella, because the whole street can shelter under it when it rains."],
  3: ["Twenty pfennigs, the same as in 1961. It is the only price in the city that has never needed an explanation.", "One train is new and comes from Hennigsdorf, the next is from 1928. You pay the same for both, and the old one is warmer."],
  4: ["The station has been renamed, but the street below still has its old name, Dimitroffstraße. Most people go on using the old name for both.", "The fare isn't twenty pfennigs any more. An old man at the machine is explaining this to the machine."],
};
const pick = a => a[(S.day ? S.day.i : 0) % a.length];
const late = () => clockOn() && (S.day.over ? "The month is over. Type your report." : S.day.part === "night" ? "It is too late for a trip into town." : "");
function station() {
  if (!S || S.over || document.body.classList.contains("ops")) return; sfx.click();
  if (world.place() === "perron") return down();
  const no = late();
  modal(`<div class="kicker">U-Bahn · Linie A · elevated railway</div><h1>${esc(here())}</h1><div class="result">${esc(pick(TXT[ch()]))}</div>
    <div class="choices"><button class="ch" id="ride" ${no ? "disabled" : ""}><b>Take the train to Alexanderplatz</b><span>${no ? esc(no) : `Three stops. The trip takes the ${{ morning: "morning", day: "afternoon", evening: "evening" }[clockOn() ? S.day.part : "day"]}.`}</span></button>
    <button class="ch" id="up"><b>Go up to the platform</b><span>It costs nothing to look. You can see the whole street from there.</span></button></div>
    <button class="next" id="nx">Walk on</button>${world.walking() ? "" : `<button class="next ghost" id="wy">Walk there</button>`}`, m => {
    m.querySelector("#ride").onclick = () => { closeModal(); platform(true); }; m.querySelector("#up").onclick = () => { closeModal(); platform(false); };
    m.querySelector("#nx").onclick = closeModal; const w = m.querySelector("#wy"); if (w) w.onclick = () => { const H = world.opsCtx().HBAHN; walkThere(H.x, H.stationZ + 6.6, "U " + here()); };
  });
}
function platform(call) {
  if (!U) build(); closeSheet(); const H = U.ctx.HBAHN, [a, b] = HB.pz, s = south();
  if (world.getMode() !== "district") return; world.setWalking(true);
  world.setPlace({ id: "perron", y: HB.PF, camY: HB.PF + 2.3, b: [H.x - HB.pw + 0.3, H.x + HB.pw - 0.3, H.stationZ + a + 0.3, H.stationZ + b], at: [H.x, H.stationZ + b - 0.5, Math.PI], pitch: 0.12,
    pts: () => [...(s.st === "stand" ? [{ id: "ubahn-in", x: U.ctx.PL.x, z: U.ctx.PL.z, r: 3, pri: late() ? -5 : 5, label: "Get on · Alexanderplatz" }] : []), { id: "ubahn-down", x: H.x, z: H.stationZ + b, r: 1.5, label: "Down to the street" }] });
  if (call && (s.st === "away" || s.st === "out")) { s.st = "away"; s.t = GAP - 2.5; }
  toast(call ? `Platform, direction <b>${esc(terminus())}</b>. The train is coming in. Get on when it has stopped.` : `You can see as far as the Wall from here. Nobody on the platform is looking in that direction.`, 4200);
}
const down = () => { world.setPlace(null); refresh(); };

// ---------- de rit ----------
const RIDE = {
  1: ["Everybody in the carriage is reading the same newspaper, and nobody is turning the pages.", "The guard calls out ‘Thälmannplatz, all change!’ three stations too early, as if he were still practising.", "A woman asks whether this train goes to Zoo. It hasn't gone there since the thirteenth of August, and the whole carriage looks at its shoes."],
  2: ["After Dimitroffstraße the line goes down into the tunnel, and forty people look at themselves in the windows.", "Two schoolboys are counting the stations aloud. They stop when they see your coat.", "A man gives up his seat to a woman with a string bag. There are oranges in the bag, and he asks her where she got them before he asks whether she wants to sit."],
  3: ["A girl with green hair is sitting opposite a captain of the Volkspolizei. They both got on at Pankow, and neither of them has blinked since.", "The seats run along the walls, so everybody has to look at somebody. Most people have learned to look at the floor.", "Somebody has scratched a word into the window and somebody else has scratched it out. You can read both."],
  4: ["The advertisements are new. A very clean family is eating yoghurt and looking at you.", "People talk more loudly than they used to. You notice that you are the only one who still lowers his voice.", "A ticket inspector gets on. Half the carriage goes pale, then remembers, and looks for its ticket."],
};
function ride() {
  if (late()) return toast(esc(late())); const s = stops(), f = alexFolk()[0]; U && (U.hold = true);
  sfx.door(); world.fade(0.75);
  modal(`<div class="kicker">Linie A · direction ${esc(terminus())}</div><h1>Three stops</h1>
    <div class="ubl">${s.map((n, i) => `<span class="${i === 0 ? "a" : i === 3 ? "z" : ""}"><i></i>${esc(n)}</span>`).join("")}<em></em></div>
    <div class="result">${esc(pick(RIDE[ch()]))}${f && !S.civ ? `\n\n${esc(f.seen ? `${f.p.name} is in the next carriage, reading.` : "Somebody from your own district is in the next carriage. You know the back of the head.")}` : ""}</div>
    <button class="next" id="nx">Get off at Alexanderplatz</button>`, m => { m.querySelector("#nx").onclick = () => { closeModal(); arrive(); }; }, { lock: true });
  sfx.train(0.6, 4);
}
let AX = null;
const alexV = () => turn().key === "1989-nov4" ? 4 : S.ch >= 4 ? 5 : S.ch;
function arrive() {
  if (!U) build(); U.hold = false; const ctx = U.ctx, o = { v: alexV(), late62: turn().y === 1962 }, key = JSON.stringify(o);
  if (!AX || AX.key !== key) { if (AX) AX.dispose(); AX = buildAlex({ ...ctx, car: n => { const c = instance(ctx.M, n); if (!c) return null; c.scale.setScalar(0.5); c.traverse(q => { q.userData.noCol = true; }); return c; } }, o); }
  S.trip = { k: tripKey(), act: 0 }; S.alexN = (S.alexN || 0) + 1; placeFolk(AX); save();
  const [ux, uz] = AX.spot.ubahn; AX.g.visible = true;
  world.setPlace({ id: "alex", b: [OX - 21, OX + 21.5, AX.v === 1 ? -11.4 : -11, 17], boxes: AX.boxes, at: [OX + ux, uz - 1.2, Math.PI], pitch: 0.1, pts: () => alexPts(AX), tick: AX.tick, env: AX.env, leave: () => { AX.g.visible = false; setTimeout(() => { if (S && S.trip && world.place() !== "alex") refresh(); }, 60); } });
  world.fade(0); refresh();
  toast(S.alexN === 1 ? "<b>Alexanderplatz.</b> You have until the end of this part of the day. The U-Bahn home leaves from the same stairs." : "<b>Alexanderplatz.</b>", 4200);
}
function home() {
  sfx.click();
  modal(`<div class="kicker">U-Bahn · Alexanderplatz</div><h1>The train home</h1><div class="result">Three stops, direction ${turn().y >= 1992 ? "Vinetastraße" : "Pankow"}. ${S.trip && !S.trip.act && !S.civ ? "You haven't done anything here yet. That has never stopped anyone from writing a report." : "It will be later than you think when you come up the stairs."}</div><button class="next" id="nx">Take the train to ${esc(here())}</button><button class="next ghost" id="st">Stay a little longer</button>`, m => {
    m.querySelector("#nx").onclick = () => { closeModal(); sfx.train(0.6, 3); world.setPlace(null); refresh(); }; m.querySelector("#st").onclick = closeModal; });
}

// ---------- afrekenen en bijwerken (elke refresh, via syncCast) ----------
function syncUbahn() {
  if (!world || !world.setPlace || !world.opsCtx) return []; if (!U) build();
  U.tod = envFor().tod;
  const at = world.place();
  if (S.trip) {
    const same = S.trip.k === tripKey();
    if (at === "alex" && !same) { delete S.trip; world.setPlace(null); save(); }          // de dag is doorgegaan terwijl je er stond
    else if (at !== "alex") { delete S.trip; save(); if (same && clockOn() && !S.day.over) { spendTime(1); setTimeout(() => refresh(), 0); } }
  } else if (at === "alex") world.setPlace(null);
  const H = U.ctx.HBAHN; return [{ id: "ubahn", x: H.x, z: H.stationZ + 5.9, r: 1.35, label: `U-Bahn · ${here()}` }];
}
// tikken op een punt (game.js onBuilding „c:…“); geeft true als het hier hoort
function ubahnTap(id) { if (id === "ubahn") { station(); return true; } if (id === "ubahn-in") { ride(); return true; } if (id === "ubahn-down") { down(); return true; } if (id === "alex-home") { home(); return true; } return false; }
// dagplan: op een vrije dag een uitstap, zolang je er deze Akte nog niet was (daarna om de andere dag)
function tripRow() {
  if (!clockOn() || late() || !S.day || S.day.part === "evening" || ((S.alexN || 0) > 0 && S.day.i % 2)) return null;
  return { t: "A trip into town", s: `The U-Bahn from ${here()} to Alexanderplatz. Three stops, and nobody there knows you.`, go: () => { closeSheet(); const H = world.opsCtx().HBAHN; walkThere(H.x, H.stationZ + 6.6, "U " + here()); } };
}

export { station, platform, ride, arrive, syncUbahn, ubahnTap, tripRow, stops, terminus };
