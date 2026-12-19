// ===================== SPOOR C · DE EIGEN TRABANT =====================
// Pas als de wachtlijst uit W2b (short.js: S.short.car → S.short.carGot) je er een gegeven heeft, of Kessler het versnelde
// (events.js „trabant“). Hij staat aan de stoeprand voor Kollwitzstraße 12, of waar je hem het laatst parkeerde.
// Tik erop: rond rijden in de wijk (gratis, je bent zelf de chauffeur), of naar een plek buiten de wijk (zoals de U-Bahn:
// één dagdeel, afgerekend bij terugkomst; ubahn.js driveTo). Benzine in kwarten (S.car.fuel 0–4); tanken bij de Minol
// kost een half dagdeel. Rijden: world.setDrive (PL.drive in walkTick). Saves: alles lui, geen saveversie.
// Feiten: BRONNEN.md → *Spoor C · Trabant*.
import { instance } from "./assets.js";
import { clockOn, spendHalf } from "./clock.js";
import { S, esc, save, turn, world } from "./state.js";
import { closeModal, modal, refresh, toast } from "./ui.js";
import { sfx } from "./audio.js";
import { driveTo, tooLate } from "./ubahn.js";

const HOME = [-25.6, 3.95, Math.PI / 2];   // aan de stoeprand van de Wörther Straße, voor Kollwitzstraße 12
const car = () => (S.car = S.car || { at: HOME.slice(), fuel: 3, n: 0 });
const ch = () => Math.max(1, Math.min(3, S.ch));
export function carOn() { const sh = S && S.short; return !!(sh && sh.carGot > 0 && sh.carGot <= turn().y && !S.civ && S.ch <= 3 && clockOn()); }

// ---------- 3D: de auto, een rookwolkje, de knop Parkeren ----------
let C = null;
function build() {
  const ctx = world.opsCtx(), { THREE, D } = ctx; let m = instance(ctx.M, "trabant601"); if (!m) return null;
  // het model kijkt langs +x; de wikkel draait mee met PL.rot (vooruit = sin/cos van rot), net als de auto's in world.js
  const mod = m; mod.scale.setScalar(0.5); mod.rotation.y = -Math.PI / 2; m = new THREE.Group(); m.add(mod);
  m.traverse(q => { q.userData.noCol = true; q.userData.bld = "c:car"; q.castShadow = true; }); m.visible = false; D.add(m); world.addTappables && world.addTappables([m]);
  // tweetakt: blauwgrijze wolkjes achter de uitlaat
  const pm = new THREE.MeshBasicMaterial({ color: 0x9aa3a8, transparent: true, opacity: 0.4, depthWrite: false }), puffs = [];
  for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 0), pm.clone()); p.visible = false; p.userData = { t: 9, noCol: true }; D.add(p); puffs.push(p); }
  let next = 0;
  const tick = (dt, speed) => {
    next -= dt; if (next <= 0) { next = 0.18 - Math.min(0.12, speed * 0.01); const p = puffs.find(q => q.userData.t > 1.4); if (p) { const r = m.rotation.y; p.position.set(m.position.x - Math.sin(r) * 1.75 + Math.cos(r) * 0.35, 0.28, m.position.z - Math.cos(r) * 1.75 - Math.sin(r) * 0.35); p.userData.t = 0; p.visible = true; } }
    puffs.forEach(p => { if (p.userData.t > 1.4) { p.visible = false; return; } p.userData.t += dt; const k = p.userData.t; p.scale.setScalar(1 + k * 1.4); p.position.y += dt * 0.25; p.material.opacity = 0.3 * (1 - k / 1.4); });
  };
  const btn = document.createElement("button"); btn.id = "carPark"; btn.type = "button"; btn.textContent = "Park"; btn.hidden = true; document.body.appendChild(btn);
  btn.onclick = e => { e.stopPropagation(); park(true); };
  C = { m, tick, btn }; return C;
}
const driving = () => !!(C && world._pl && world._pl().drive);
function place() { if (!C) return; const a = car().at; C.m.position.set(a[0], 0, a[1]); C.m.rotation.y = a[2]; }
function park(say) {
  if (!C) return; const pl = world._pl(); if (pl.drive) { car().at = [pl.x, pl.z, pl.rot]; world.setDrive(null); }
  C.btn.hidden = true; place(); save(); if (say) { sfx.door && sfx.door(); toast(rand(PARKED[ch()]), 3800); refresh(); }
}
const rand = a => a[Math.floor(Math.random() * a.length)];
const PARKED = {
  2: ["You park with two wheels on the kerb, like everybody else in the street. The engine ticks for a minute after you switch it off.", "You lock the doors, then check them twice. Nobody steals a Trabant, but people do steal the wipers."],
  3: ["You park and take the wipers off, the way everybody does, and put them in your coat pocket.", "The engine coughs once more after you switch it off, as if it wanted the last word."],
  1: ["You park and lock up."],
};

// ---------- punten in de wijk (via syncUbahn) ----------
export function carPts() {
  if (!carOn()) { if (C) { if (driving()) park(false); C.m.visible = false; C.btn.hidden = true; } return []; }
  if (!C && !build()) return [];
  const away = world.place && world.place(), walk = world.walking && world.walking() && world.getMode && world.getMode() === "district";
  if (driving() && (!walk || away)) park(false);   // naar kantoor, een plek of de kaart: de auto blijft staan waar je was
  if (!driving()) { place(); C.m.visible = !away; }
  C.btn.hidden = !driving();
  if (driving() || away) return [];
  const a = car().at; return [{ id: "car", x: a[0], z: a[1], r: 2.2, label: "Your Trabant" }];
}

// ---------- het kaartje ----------
const TANK = ["empty", "a quarter", "half full", "three quarters", "full"];
const DESTS = [["fhain", "To Strausberger Platz", "Prenzlauer Allee, Alexanderplatz, and east along the Allee."], ["bornholm", "To Bornholmer Straße", "Up Schönhauser Allee, as far as the bridge allows."],
  ["pankow", "To Pankow", "Past the church, into the quiet streets."], ["weissensee", "To the Weißer See", "North-east to the Berliner Allee and the lake."]];
const LOOK = {
  2: "Papyrus white, with a grey roof and a dent in the rear wing that came with it. Children stop to look at it. So do adults, more quietly.",
  3: "Papyrus white, a little yellower every year. The neighbours still say ‘your car’ in the tone people use for ‘your promotion’.",
};
export function carTap(id) {
  if (id !== "car") return false; if (!carOn() || driving()) return true; sfx.click(); const c = car(), late = tooLate();
  const row = (k, t, s, dis) => `<button class="ch" data-k="${k}"${dis ? " disabled" : ""}><b>${esc(t)}</b><span>${esc(s)}</span></button>`;
  modal(`<div class="kicker">Trabant 601 · registered ${esc(String(S.short.carGot))}</div><h1>Your car</h1>
    <div class="result">${esc(LOOK[ch()] || LOOK[2])}\n\nTank: ${TANK[c.fuel]}.</div><div class="choices">
    ${row("drive", "Drive round the district", "No orders and no passengers. You are the driver.", !c.fuel)}
    ${DESTS.map(([k, t, s]) => row("to:" + k, t, late || (c.fuel ? s + " It takes up this part of the day." : "The tank is empty."), !!late || !c.fuel)).join("")}
    ${c.fuel < 4 ? row("fill", "Fill up at the Minol station", late || "It takes half of this part of the day, mostly spent in the queue.", !!late) : ""}
    </div><button class="next ghost" id="nx">Leave it parked</button>`, m => {
    m.querySelector("#nx").onclick = closeModal;
    m.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { const k = b.dataset.k; closeModal();
      if (k === "drive") return startDrive();
      if (k === "fill") return fill();
      if (k.startsWith("to:")) { c.fuel = Math.max(0, c.fuel - 1); c.n++; c.at = HOME.slice(); save(); driveTo(k.slice(3)); }
    });
  });
  return true;
}
function startDrive() {
  if (!C) return; const c = car(), pl = world._pl(); c.n++;
  world.setWalking(true); pl.x = c.at[0]; pl.z = c.at[1]; pl.rot = c.at[2]; pl.yaw = pl.rot + Math.PI; pl.pitch = 0.22;
  C.m.visible = true; world.setDrive({ mesh: C.m, tick: C.tick }); C.btn.hidden = false; save();
  sfx.door && sfx.door(); toast(rand(START[ch()]), 4200);
}
const START = {
  2: ["The engine starts at the second try, with a noise like a sewing machine in a tin bath. Behind you the street disappears in blue smoke.", "Choke out, foot down, and the whole car shakes itself awake. A pensioner on the pavement waves the smoke away from her face."],
  3: ["It starts first time, which is so rare that you look at the dashboard as if it might explain. The smoke drifts across the pavement.", "You pull the choke, and the car clears its throat for the whole street. Two boys on the kerb hold their noses, very politely."],
};
function fill() {
  const c = car(); c.fuel = 4; spendHalf(); save(); refresh();
  modal(`<div class="kicker">Minol · the petrol station</div><h1>Full tank</h1><div class="result">${esc(rand(FILL[ch()]))}</div><button class="next" id="nx">OK</button>`, m => m.querySelector("#nx").onclick = closeModal);
}
const FILL = {
  2: ["Eleven cars wait in front of you, and every driver has got out to talk. The pump mixes the two-stroke oil in for you, and the attendant counts your coins without looking up from his crossword.", "The queue at the Minol moves one car every few minutes. A man behind you pushes his Trabant forward by hand each time, to save petrol, and looks proud of it."],
  3: ["Fourteen cars ahead of you, and an hour gone. The attendant has a sign on the pump that says ‘No change given’, and nobody argues with it.", "At the Minol a man in front of you fills up and then fills two canisters as well. ‘For a friend,’ he tells nobody in particular. Everybody nods."],
};
// tekst voor de rit (ubahn.js rideFar) en de terugweg
export const DRIVE_T = {
  fhain: ["You drive down Prenzlauer Allee and across Alexanderplatz, and then east along the Allee. There are more lanes than cars, and a Volkspolizist at the junction watches your Trabant the way he watches everything.", "On the Allee a Wartburg overtakes you with a man in a hat at the wheel, and he looks at you as if you were holding him up. You park in a side street, where the Trabants stand in a row like a delivery."],
  bornholm: ["Up Schönhauser Allee and under the railway bridge, then into Bornholmer Straße. Halfway up you park by the kerb, because the closer you drive to the bridge, the more people want to know why.", "You drive up Bornholmer Straße in second gear. A man on the pavement writes down your number, then sees your face and crosses it out."],
  pankow: ["Up Schönhauser Allee all the way to Pankow, past the church, into streets with gardens. Nobody looks twice at your car here, because the cars in this part of town have always been bigger than yours.", "The Allee goes on for ever, and the houses get lower. You park near the church in Pankow and walk the last part, because the streets are quiet there and you want to hear them."],
  weissensee: ["You drive north-east through the back streets, past the railway and the allotments, to the Berliner Allee, and you park under the trees by the lake.", "A tram rings at you on the Berliner Allee, because you are in its way and it is bigger. You park by the lake with the engine ticking and the windows steamed up."],
};
export const DRIVE_HOME = "You walk back to the car, check that the wipers are still there, and drive home the long way, because it is your petrol. You park in Kollwitzstraße again, in your old place.";
export function driveRide(dest) { const a = DRIVE_T[dest] || DRIVE_T.fhain, t = a[(S.day ? S.day.i : 0) % a.length]; return Math.random() < 0.12 ? t + "\n\nAt a red light the engine dies. You get out, open the bonnet, wipe a spark plug on your handkerchief, and it starts again. Two pedestrians nod, as if you had passed an exam." : t; }
