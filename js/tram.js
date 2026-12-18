// ===================== X4e: DE TRAMHALTE IN DE WIJK =====================
// Halte op de Dimitroffstraße, vlak naast de Hochbahn. Tik op het bordje: kies een lijn (Pankow of Weißensee), wacht tot
// de tram stopt (world.tram: de tram uit world.js stopt bij de halte en blijft staan zolang jij erbij staat), stap in.
// De rit en de plek zelf: ubahn.js (FAR, farGo) en pankow.js/weissensee.js. Kost één dagdeel, zoals de U-Bahn.
// Feiten: BRONNEN.md → X4e. Saves: niets nieuws.
import { S, esc, turn, world } from "./state.js";
import { closeModal, modal, toast } from "./ui.js";
import { farGo, tooLate } from "./ubahn.js";
import { walkThere } from "./map.js";
import { sfx } from "./audio.js";

let T = null;
const W = { dest: null };
// halte: oostkant van de Hochbahn, op de stoep aan de noordkant van de tramlijn
function build() {
  const ctx = world.opsCtx(); if (!ctx.tram) return null;
  const { THREE, D, HBAHN, box, cyl, mat, lam, canvasTex } = ctx, X = HBAHN.x + 7.5, Z = ctx.tram.Z + 2.25;
  T = { ctx, X, Z, g: new THREE.Group() }; T.g.position.set(X, 0, Z); D.add(T.g);
  const tex = canvasTex(64, 64, (c, w, h) => { c.fillStyle = "#e6c53a"; c.fillRect(0, 0, w, h); c.fillStyle = "#2c6a3a"; c.beginPath(); c.arc(32, 32, 26, 0, 7); c.fill(); c.fillStyle = "#e6c53a"; c.font = "bold 40px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("H", 32, 34); });
  T.g.add(cyl(0.05, 0.05, 2.6, mat(0x3a3a36), 0, 1.3, 0, 6));
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.55), lam({ map: tex, side: THREE.DoubleSide })); s.position.set(0, 2.6, 0); T.g.add(s);
  const tt = canvasTex(64, 96, (c, w, h) => { c.fillStyle = "#efe8d4"; c.fillRect(0, 0, w, h); c.fillStyle = "#1c1c1c"; for (let y = 10; y < h - 6; y += 7) c.fillRect(6, y, 18 + (y * 7) % 30, 2); }); const tb = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.46), lam({ map: tt, side: THREE.DoubleSide })); tb.position.set(0, 1.55, 0.04); T.g.add(tb);   // dienstregeling
  T.g.add(box(1.6, 0.08, 0.42, mat(0x6a4a2c), 1.4, 0.45, 0.35), box(0.06, 0.45, 0.06, mat(0x3a3a36), 0.8, 0.22, 0.35), box(0.06, 0.45, 0.06, mat(0x3a3a36), 2.0, 0.22, 0.35));   // bankje
  ctx.tram.stop(X - 1.6, 9);   // de deur van de tram staat dan ter hoogte van het bordje
  ctx.onTick(tick);
  return T;
}
const here = () => Math.hypot(T.ctx.PL.x - T.X, T.ctx.PL.z - T.Z);
const standing = () => T && T.ctx.tram.hold() > 0 && Math.abs(T.ctx.tram.x() - (T.X - 1.6)) < 0.2;
function tick() {
  if (!W.dest || !T) return;
  if (here() > 9) { W.dest = null; return; }                       // weggelopen: je wacht niet meer
  if (standing()) T.ctx.tram.keep(here() < 5);                     // hij wacht op je zolang je erbij staat
}
const NAME = { pankow: "Pankow", weissensee: "Weißensee" };
const stopName = () => "Dimitroffstraße";   // de straat heette zo tot 1995
// ---------- het bordje ----------
function card() {
  if (!S || S.over || document.body.classList.contains("ops")) return; sfx.click();
  if (W.dest && standing()) return board();
  const no = tooLate();
  modal(`<div class="kicker">Tram stop · ${esc(stopName())}</div><h1>The tram</h1><div class="result">${esc(TXT())}</div>
    <div class="choices">${["pankow", "weissensee"].map(d => `<button class="ch" data-d="${d}" ${no ? "disabled" : ""}><b>Wait for the tram to ${NAME[d]}</b><span>${no ? esc(no) : esc(LINE[d]())}</span></button>`).join("")}</div>
    <button class="next" id="nx">Walk on</button>${world.walking() ? "" : `<button class="next ghost" id="wy">Walk there</button>`}`, m => {
    m.querySelectorAll("[data-d]").forEach(b => b.onclick = () => { closeModal(); wait(b.dataset.d); });
    m.querySelector("#nx").onclick = closeModal; const w = m.querySelector("#wy"); if (w) w.onclick = () => { closeModal(); walkThere(T.X, T.Z + 0.6, "Tram stop"); };
  });
}
function wait(dest) {
  W.dest = dest; T.ctx.tram.call();
  toast(standing() ? `The tram to <b>${esc(NAME[dest])}</b> is standing at the stop. Get on.` : `You wait for the tram to <b>${esc(NAME[dest])}</b>. Get on when it has stopped.`, 4200);
}
function board() { const d = W.dest; W.dest = null; sfx.bell(); farGo(d, "t"); }
// ---------- wat er op het bordje staat ----------
const ch = () => Math.max(1, Math.min(4, S.ch));
const TXT = () => ({
  1: "Twenty pfennigs. On the timetable somebody has added the times of the last tram in pencil, because the printed ones are wrong.", 2: "Twenty pfennigs. The timetable is behind glass that nobody has cleaned since it was put there, so the times are a matter of faith.", 3: "Twenty pfennigs into the box by the door, the same as when you were young. The tram comes when it comes, and the people at the stop have stopped looking for it.", 4: "The fare has gone up, and the new timetable has a coloured map of the whole city on it, both halves. Two schoolgirls are looking for Weißensee on it.",
})[ch()];
const LINE = {
  pankow: () => "Up Schönhauser Allee to the church in Pankow, then on foot to the Majakowskiring. The trip takes this part of the day.",
  weissensee: () => "Through the back streets to Antonplatz, then on foot to the lake. The trip takes this part of the day.",
};
// ---------- punt in de wijk (via ubahn.syncUbahn) en tikken ----------
function tramPts() {
  if (!T && !build()) return [];
  return [{ id: "tram", x: T.X, z: T.Z + 0.5, r: 1.6, get label() { return W.dest && standing() ? `Get on · ${NAME[W.dest]}` : W.dest ? `Waiting for the tram to ${NAME[W.dest]}` : "Tram stop"; } }];
}
function tramTap(id) { if (id !== "tram") return false; card(); return true; }

export { tramPts, tramTap, W as tramWait };
