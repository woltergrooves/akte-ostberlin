// ===================== X4a: DE U-BAHN RIJDT =====================
// Lijn A op de Hochbahn: treinen die echt rijden en stoppen, het perron van station Dimitroffstraße (je kunt erop), en de
// rit naar de Alexanderplatz (alex.js = 3D, alexlife.js = wat je er doet). Een uitstap kost één dagdeel, afgerekend bij
// terugkomst (S.trip); hoe je ook teruggaat (trein, kantoor, kaart, een missie), `syncUbahn` rekent het af.
// Feiten: BRONNEN.md → X4. Saves: alles lui, geen saveversie.
import { HB, trackX } from "./landmarks.js";
import { OX, buildAlex } from "./alex.js";
import { alexFolk, alexPts, placeFolk } from "./alexlife.js";
import { FX, buildFhain } from "./fhain.js";
import { BX, buildBornholm } from "./bornholm.js";
import { PX, buildPankow } from "./pankow.js";
import { WX, buildWeissensee } from "./weissensee.js";
import { MX, buildMitte } from "./mitte.js";
import { tripPts, setV, nameOf } from "./triplife.js";
import { placeTrip } from "./regulars.js";
import { instance } from "./assets.js";
import { monthOf } from "./data.js";
import { clockOn, spendTime, today } from "./clock.js";
import { envFor } from "./turn.js";
import { S, esc, save, turn, world } from "./state.js";
import { closeModal, closeSheet, modal, refresh, setMode, toast } from "./ui.js";
import { walkThere } from "./map.js";
import { sfx } from "./audio.js";
import { tramPts, tramTap } from "./tram.js";
import { DRIVE_HOME, carPts, carTap, driveRide } from "./trabant.js";
import { westTap } from "./westreise.js";
import { ZX, buildZoo } from "./zoo.js";
import { KX, buildKreuzberg } from "./kreuzberg.js";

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
    <button class="ch" id="rideE" ${no ? "disabled" : ""}><b>Change at Alexanderplatz for Strausberger Platz</b><span>${no ? esc(no) : `Line E to the ${y61() ? "Stalinallee" : "Karl-Marx-Allee"}. The trip takes the ${partW()}.`}</span></button>
    <button class="ch" id="rideN" ${no ? "disabled" : ""}><b>One stop north, to Schönhauser Allee</b><span>${no ? esc(no) : `Then ten minutes on foot up Bornholmer Straße, as far as you are allowed. The trip takes the ${partW()}.`}</span></button>
    <button class="ch" id="rideM" ${no ? "disabled" : ""}><b>Change at Alexanderplatz for Friedrichstraße</b><span>${no ? esc(no) : `You take the S-Bahn to Friedrichstraße, then walk a few minutes to Unter den Linden. The trip takes the ${partW()}.`}</span></button>
    <button class="ch" id="rideS" ${no ? "disabled" : ""}><b>One stop north, then the S-Bahn to Pankow</b><span>${no ? esc(no) : `Change at Schönhauser Allee. The trip takes the ${partW()}.`}</span></button>
    ${S.ch >= 4 ? `<button class="ch" id="rideZ" ${no ? "disabled" : ""}><b>To Bahnhof Zoo, in the West</b><span>${no ? esc(no) : `Alexanderplatz, then the S-Bahn straight through. Nobody checks anything. The trip takes the ${partW()}.`}</span></button>
    <button class="ch" id="rideK" ${no ? "disabled" : ""}><b>To Kreuzberg, in the West</b><span>${no ? esc(no) : `Alexanderplatz, then the U8 under the old border. The trip takes the ${partW()}.`}</span></button>` : ""}
    <button class="ch" id="up"><b>Go up to the platform</b><span>It costs nothing to look. You can see the whole street from there.</span></button></div>
    <button class="next" id="nx">Walk on</button>${world.walking() ? "" : `<button class="next ghost" id="wy">Walk there</button>`}`, m => {
    m.querySelector("#ride").onclick = () => { closeModal(); VIA = "u"; DEST = "alex"; platform(true); }; m.querySelector("#rideE").onclick = () => { closeModal(); VIA = "u"; DEST = "fhain"; platform(true); }; m.querySelector("#rideN").onclick = () => { closeModal(); VIA = "u"; DEST = "bornholm"; ride(); }; m.querySelector("#rideS").onclick = () => { closeModal(); farGo("pankow", "s"); }; m.querySelector("#rideM").onclick = () => { closeModal(); farGo("mitte", "u"); }; const rz = m.querySelector("#rideZ"); if (rz) rz.onclick = () => { closeModal(); farGo("zoo92", "u"); }; const rk = m.querySelector("#rideK"); if (rk) rk.onclick = () => { closeModal(); farGo("xberg", "u"); }; m.querySelector("#up").onclick = () => { closeModal(); DEST = "alex"; platform(false); };
    m.querySelector("#nx").onclick = closeModal; const w = m.querySelector("#wy"); if (w) w.onclick = () => { const H = world.opsCtx().HBAHN; walkThere(H.x, H.stationZ + 6.6, "U " + here()); };
  });
}
function platform(call) {
  if (!U) build(); closeSheet(); const H = U.ctx.HBAHN, [a, b] = HB.pz, s = south();
  if (world.getMode() !== "district") return; world.setWalking(true);
  world.setPlace({ id: "perron", y: HB.PF, camY: HB.PF + 2.3, b: [H.x - HB.pw + 0.3, H.x + HB.pw - 0.3, H.stationZ + a + 0.3, H.stationZ + b], at: [H.x, H.stationZ + b - 0.5, Math.PI], pitch: 0.12,
    pts: () => [...(s.st === "stand" ? [{ id: "ubahn-in", x: U.ctx.PL.x, z: U.ctx.PL.z, r: 3, pri: late() ? -5 : 5, label: DEST === "fhain" ? "Get on · change at Alexanderplatz" : "Get on · Alexanderplatz" }] : []), { id: "ubahn-down", x: H.x, z: H.stationZ + b, r: 1.5, label: "Down to the street" }] });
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
  if (late()) return toast(esc(late())); if (DEST !== "alex") return rideFar(); const s = stops(), f = alexFolk()[0]; U && (U.hold = true);
  sfx.door(); world.fade(0.75);
  modal(`<div class="kicker">Linie A · direction ${esc(terminus())}</div><h1>Three stops</h1>
    <div class="ubl">${s.map((n, i) => `<span class="${i === 0 ? "a" : i === 3 ? "z" : ""}"><i></i>${esc(n)}</span>`).join("")}<em></em></div>
    <div class="result">${esc(pick(RIDE[ch()]))}${f && !S.civ ? `\n\n${esc(f.seen ? `${f.p.name} is in the next carriage, reading.` : "Somebody from your own district is in the next carriage. You know the back of the head.")}` : ""}</div>
    <button class="next" id="nx">Get off at Alexanderplatz</button>`, m => { m.querySelector("#nx").onclick = () => { closeModal(); arrive(); }; }, { lock: true });
  sfx.train(0.6, 4);
}
// ---------- X4c/X4d: verder weg ----------
let DEST = "alex";
const y61 = () => turn().y === 1961;
const partW = () => ({ morning: "morning", day: "afternoon", evening: "evening" }[clockOn() ? S.day.part : "day"]);
const RIDE_FAR = {
  fhain: ["You change at Alexanderplatz and take line E for two stops. The carriages are just as full and the faces are just as careful, but the people on this line carry more shopping.", "At Alexanderplatz you change trains in a crowd that knows the way without looking up. Two stops later you come up the stairs into a street that is wider than any street ought to be."],
  bornholm: ["One stop north. At Schönhauser Allee you come out under the railway bridge and walk up Bornholmer Straße, past the cobbler, the pub and the coal yard. The closer you get to the bridge, the fewer people there are, and the more of them look at you.", "One stop, and then the walk. Bornholmer Straße climbs a little towards the bridge, and halfway up you can already see the tall lamps of the crossing. They are switched on even in daylight."],
  // X4e (teksten na de historicus-pass; zie BRONNEN.md → X4e)
  pankow_s: ["One stop north to Schönhauser Allee, then down the stairs to the S-Bahn. The train takes a long curve past Bornholmer Straße without stopping. Below you is the empty platform where the trains from the West run through, also without stopping, and two soldiers stand on it. Then comes Pankow, and the passengers look at the floor until the doors open.", "At Schönhauser Allee you change to the S-Bahn. Between there and Pankow the train runs past Bornholmer Straße without stopping. The station is still there, with its roof and its signs, but nobody is allowed to use it. A woman opposite you closes her eyes until it has gone past."],
  pankow_s92: ["One stop north, and then the S-Bahn. The train stops at Bornholmer Straße now, like any other train at any other station. A man gets off with a bicycle, and nobody in the carriage looks up."],
  pankow_t: ["The tram goes up Schönhauser Allee and under the railway bridge, past the shops and the cinema, and the houses get lower and the gardens get bigger. At the church in Pankow you get off and walk for ten minutes, until the street goes quiet.", "The tram is full as far as Schönhauser Allee station and almost empty after it. An old woman with a bunch of dahlias gets off with you at the church in Pankow. She walks ahead of you for a long time, and she doesn't look back once."],
  weissensee_t: ["The tram leaves from the loop by the U-Bahn and winds east through the back streets, past the railway and the allotments, to Antonplatz. From there it is a short walk along the Allee to the lake.", "The tram to Weißensee takes the back streets, and everybody on it seems to have time. A man reads the whole of a newspaper between Dimitroffstraße and Antonplatz, and then he reads the sports page again."],
  // spoor C · X4f: via Alexanderplatz met de S-Bahn naar Friedrichstraße (één station ertussen)
  mitte: ["At Alexanderplatz you change to the S-Bahn, which stops at Marx-Engels-Platz and then at Friedrichstraße. You get off on the platform for the East. On the other side of a wall of white tiles is the platform for the West, and you can hear its trains.", "The S-Bahn from Alexanderplatz runs on the viaduct over the Spree, past the cathedral and the Spree. At Friedrichstraße half the carriage gets off with you, and they all walk the same way, towards the Linden, without hurrying."],
  mitte92: ["At Alexanderplatz you change to the S-Bahn. The station after Alexanderplatz is called Hackescher Markt now, and at Friedrichstraße the white tiled wall between the platforms has gone. People get off and walk wherever they like."],
  // spoor C · W5b (1992): S-Bahn Alexanderplatz–Zoo weer door sinds juli 1990; U8 weer met haltes sinds 1 juli 1990
  zoo92: ["At Alexanderplatz you change to the S-Bahn, and the train simply keeps going: Friedrichstraße, where the hall is empty, then the Reichstag on the left, the Tiergarten, and Zoo. Nobody stands up at Friedrichstraße. You do, nearly, out of habit.", "The S-Bahn rattles west over the old line. At Friedrichstraße two old women get on with shopping bags from the East and get off at Zoo with shopping bags from the West, and they talk about their grandchildren the whole way."],
  xberg: ["At Alexanderplatz you change to the U8. For twenty-nine years its trains ran through here without stopping, under your feet. Now it stops at Jannowitzbrücke and Heinrich-Heine-Straße like any other line, and at Moritzplatz you are in the West.", "The U8 is full of people who look as if they still can't quite believe it, and some who have stopped noticing. At Heinrich-Heine-Straße a man opposite you says, to nobody, ‘Here was the border.’ Nobody answers him."],
  bornholm92: ["One stop north, and then the walk up Bornholmer Straße. Nobody looks at you any more. At the top of the street the bridge is simply a bridge, with traffic on it going both ways."],
};
const FAR = {
  fhain: { ox: FX, build: buildFhain, start: [-32, 5.2, Math.PI], b: () => farV() >= 2 ? [-70, 41, -22, 12.8] : [-37, 41, -22, 12.8], o: () => ({ v: farV(), stalin: turn().y === 1961, tiles: turn().y >= 1987, parade: turn().key === "1989-okt" ? "40 JAHRE DDR" : null }),
    stops: () => [here(), "Alexanderplatz", "Schillingstraße", "Strausberger Platz"], kick: () => "Linie A, then Linie E", title: () => "To Strausberger Platz", get: "Get off at Strausberger Platz" },
  bornholm: { ox: BX, build: buildBornholm, start: [-70, 0, Math.PI / 2], b: () => farV() === 5 ? [-74, 56, -3.8, 3.8] : [-74, 6.5, -3.8, 3.8], o: () => ({ v: farV() }),
    stops: () => [here(), "Schönhauser Allee"], kick: () => `Linie A · direction ${turn().y >= 1992 ? "Vinetastraße" : "Pankow"}`, title: () => "One stop north", get: "Walk up Bornholmer Straße" },
  pankow: { ox: PX, build: buildPankow, start: [-80, 0.6, Math.PI / 2], b: () => farV() === 5 ? [-84, 44, -16, 16] : [-84, 25.6, -3.5, 3.5], o: () => pankowO(),
    stops: () => VIA === "s" ? [here(), "Schönhauser Allee", "Bornholmer Straße", "Pankow"] : TRAM_STOPS.pankow(), skip: () => VIA === "s" && turn().y < 1991 ? 2 : -1,
    kick: () => VIA === "s" ? "Linie A, then the S-Bahn" : "Tram · direction Pankow", title: () => VIA === "s" ? "Two trains to Pankow" : "The tram to Pankow", get: "Walk to the Majakowskiring" },
  // spoor C · W5b: 1992, vrij naar het Westen
  zoo92: { ox: ZX, build: buildZoo, start: [-8, -27.8, 0], b: () => [-64, 44, -29.8, 12], o: () => ({ v: 3 }),
    stops: () => [here(), "Alexanderplatz", "Friedrichstraße", "Zoologischer Garten"], skip: () => -1, kick: () => "Linie A, then the S-Bahn", title: () => "To Bahnhof Zoo", get: "Out into the Breitscheidplatz" },
  xberg: { ox: KX, build: buildKreuzberg, start: [-44, -2.6, Math.PI / 2], b: () => [-50, 48, -3.8, 30], o: () => ({ v: 5 }),
    stops: () => [here(), "Alexanderplatz", "Heinrich-Heine-Straße", "Kottbusser Tor"], skip: () => -1, kick: () => "Linie A, then the U8", title: () => "To Kottbusser Tor", get: "Up into Kreuzberg" },
  weissensee: { ox: WX, build: buildWeissensee, start: [-50, -3.4, Math.PI / 2], b: () => [-56, 52.4, -4.2, 17.6], o: () => ({ v: farV(), fountain: FOUNTAIN(), ice: turn().winter && monthOf(turn()) <= 2 }),
    stops: () => TRAM_STOPS.weissensee(), skip: () => -1, kick: () => "Tram · direction Weißensee", title: () => "The tram to Weißensee", get: "Walk to the lake" },
};
FAR.mitte = { ox: MX, build: buildMitte, start: [-33, 12.4, Math.PI / 2], b: () => farV() === 5 ? [-90, 62, -16, 16] : [-64, 62, -16, 16], o: () => ({ v: farV() }),   // spoor C · X4f
  stops: () => [here(), "Alexanderplatz", turn().y >= 1992 ? "Hackescher Markt" : "Marx-Engels-Platz", "Friedrichstraße"], skip: () => -1, kick: () => "Linie A, then the S-Bahn", title: () => "To Friedrichstraße", get: "Walk up to Unter den Linden" };
const farV = () => S.ch >= 4 ? 5 : S.ch;
// X4e: haltes en wat er in Pankow staat (na de historicus-pass)
const TRAM_STOPS = {
  pankow: () => ["Dimitroffstraße", "Schönhauser Allee", "Pankow, Kirche"],
  weissensee: () => ["Dimitroffstraße", "Wisbyer Straße", "Antonplatz"],
};
const FOUNTAIN = () => false;
const pankowO = () => { const v = farV(); return { v, guards: v < 5, cars: v === 2 || v === 3, flagpole: v < 5, open: v === 5, lit: v === 5 ? 0.02 : 0.25 }; };
let VIA = "u";
function farGo(dest, via) { if (late()) return toast(esc(late())); DEST = dest; VIA = via; rideFar(); }
const FARX = {};
// spoor C: met de eigen Trabant (trabant.js); zelfde plekken, eigen teksten
const CAR_TO = { fhain: "Strausberger Platz", bornholm: "Bornholmer Straße", pankow: "Pankow", weissensee: "the Weißer See" };
function driveTo(dest) { if (late()) return toast(esc(late())); DEST = dest; VIA = "car"; rideFar(); }
function rideFar() {
  const F = FAR[DEST], car = VIA === "car", s = car ? ["Kollwitzstraße", CAR_TO[DEST]] : F.stops(); U && (U.hold = true); sfx.door(); world.fade(0.75);
  if (car) { modal(`<div class="kicker">Trabant 601 · your own car</div><h1>By car to ${esc(CAR_TO[DEST])}</h1>
    <div class="ubl n2"><span class="a"><i></i>${esc(s[0])}</span><span class="z"><i></i>${esc(s[1])}</span><em></em></div>
    <div class="result">${esc(driveRide(DEST))}</div><button class="next" id="nx">Park and get out</button>`, m => { m.querySelector("#nx").onclick = () => { closeModal(); arriveFar(DEST); }; }, { lock: true }); return; }
  modal(`<div class="kicker">${esc(F.kick())}</div><h1>${esc(F.title())}</h1>
    <div class="ubl n${s.length}${VIA === "t" && DEST !== "fhain" && DEST !== "bornholm" ? " tram" : ""}">${s.map((n, i) => `<span class="${i === 0 ? "a" : i === s.length - 1 ? "z" : i === (F.skip ? F.skip() : -1) ? "x" : ""}"><i></i>${esc(n)}</span>`).join("")}<em></em></div>
    <div class="result">${esc(pick(RIDE_FAR[rideKey()]))}</div><button class="next" id="nx">${esc(F.get)}</button>`, m => { m.querySelector("#nx").onclick = () => { closeModal(); arriveFar(DEST); }; }, { lock: true });
  sfx.train(0.6, 4);
}
const rideKey = () => DEST === "mitte" ? (S.ch >= 4 ? "mitte92" : "mitte") : DEST === "bornholm" ? (S.ch >= 4 ? "bornholm92" : DEST) : DEST === "pankow" ? (VIA === "s" ? (S.ch >= 4 ? "pankow_s92" : "pankow_s") : "pankow_t") : DEST === "weissensee" ? "weissensee_t" : DEST;
// een film op een verre plek (film89.js): de plek klaarzetten zonder rit, melding of tochtstaat
export function filmPlace(dest) {
  if (!U) build(); const F = FAR[dest], o = F.o(), key = JSON.stringify(o); let X = FARX[dest];
  if (!X || X.key !== key) { if (X) X.dispose(); X = FARX[dest] = F.build({ ...U.ctx, car: n => { const c = instance(U.ctx.M, n); if (!c) return null; c.scale.setScalar(0.5); c.traverse(q => { q.userData.noCol = true; }); return c; } }, o); }
  if (world.getMode() !== "district") setMode("district"); X.g.visible = true; const [a, b, c, d] = F.b(), [sx, sz, sr] = F.start;
  world.setPlace({ id: "film", b: [F.ox + a, F.ox + b, c, d], boxes: X.boxes, at: [F.ox + sx, sz, sr], pitch: 0.1, pts: () => [], tick: X.tick, env: X.env, leave: () => { X.g.visible = false; } });
  return X;
}
function arriveFar(dest) {
  if (!U) build(); U.hold = false; const F = FAR[dest], o = F.o(), key = JSON.stringify(o);
  let X = FARX[dest]; if (!X || X.key !== key) { if (X) X.dispose(); X = FARX[dest] = F.build({ ...U.ctx, car: n => { const c = instance(U.ctx.M, n); if (!c) return null; c.scale.setScalar(0.5); c.traverse(q => { q.userData.noCol = true; }); return c; } }, o); }
  setV(dest, X.v); placeTrip(dest, X); S.trip = { k: tripKey(), act: 0, at: dest }; S.farN = S.farN || {}; S.farN[dest] = (S.farN[dest] || 0) + 1; save();
  if (world.getMode() !== "district") setMode("district");   // spoor C: vanaf een kaart of het kantoor eerst de wijk
  X.g.visible = true; const [bx0, bx1, bz0, bz1] = F.b(), [sx, sz, sr] = F.start;
  world.setPlace({ id: dest, b: [F.ox + bx0, F.ox + bx1, bz0, bz1], boxes: X.boxes, at: [F.ox + sx, sz, sr], pitch: 0.1, pts: () => tripPts(dest, X), tick: X.tick, env: X.env, leave: () => { X.g.visible = false; setTimeout(() => { if (S && S.trip && world.place() !== dest) refresh(); }, 60); } });
  world.fade(0); refresh();
  toast(`<b>${esc(nameOf(dest))}.</b>${S.farN[dest] === 1 ? " You have until the end of this part of the day." : ""}`, 4200);
}
function homeFar() {
  const dest = world.place(); sfx.click();
  modal(`<div class="kicker">${esc(nameOf(dest))}</div><h1>The way home</h1><div class="result">${esc(VIA === "car" ? DRIVE_HOME : HOME_T[dest] ? HOME_T[dest]() : "")}</div><button class="next" id="nx">Go home</button><button class="next ghost" id="st">Stay a little longer</button>`, m => {
    m.querySelector("#nx").onclick = () => { closeModal(); if (VIA !== "car") sfx.train(0.6, 3); world.setPlace(null); refresh(); }; m.querySelector("#st").onclick = closeModal; });
}
const HOME_T = {
  mitte: () => S.ch >= 4 ? "You walk back down Friedrichstraße to the station and take the S-Bahn to Alexanderplatz, then the U-Bahn north. It will be later than you think when you come up the stairs." : "You walk back down Friedrichstraße to the station and up the stairs to the platform for the East. You change at Alexanderplatz and come home later than you meant to.",
  zoo92: () => "The S-Bahn east, over the Spree and through Friedrichstraße, where nobody looks at anybody's passport any more. You change at Alexanderplatz and come up the stairs at Eberswalder Straße with Western carrier bags, like half the carriage.",
  xberg: () => "The U8 back under the old border, then line A north. At Moritzplatz a boy asks you which side you are from. You tell him, and he says ‘Doesn't matter now’, and gets off.",
  bornholm: () => "Ten minutes back down to Schönhauser Allee, and one stop south. Nobody follows you, as far as you can tell, and you can tell quite far.",
  fhain: () => "Two stops back to Alexanderplatz, a change of trains, and three stops north. It will be later than you think when you come up the stairs.",
  pankow: () => VIA === "s" && turn().y < 1991 ? "Back to the station, two trains, and past Bornholmer Straße again with the lights off. It will be later than you think when you come up the stairs." : "Ten minutes to the church and then the tram down Schönhauser Allee. It will be later than you think when you get off.",
  weissensee: () => "Back along the Allee to Antonplatz, and the tram home through the back streets. It will be later than you think when you get off.",
};
const AWAY = ["alex", "fhain", "bornholm", "pankow", "weissensee", "zoo92", "xberg", "mitte"];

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
    if (AWAY.includes(at) && !same) { delete S.trip; world.setPlace(null); save(); }          // de dag is doorgegaan terwijl je er stond
    else if (!AWAY.includes(at)) { delete S.trip; save(); if (same && clockOn() && !S.day.over) { spendTime(1); setTimeout(() => refresh(), 0); } }
  } else if (AWAY.includes(at)) world.setPlace(null);
  const H = U.ctx.HBAHN; return [{ id: "ubahn", x: H.x, z: H.stationZ + 5.9, r: 1.35, label: `U-Bahn · ${here()}` }, ...tramPts(), ...carPts()];
}
// tikken op een punt (game.js onBuilding „c:…“); geeft true als het hier hoort
function ubahnTap(id) { if (tramTap(id) || carTap(id) || westTap(id)) return true; if (id === "ubahn") { station(); return true; } if (id === "ubahn-in") { ride(); return true; } if (id === "ubahn-down") { down(); return true; } if (id === "alex-home") { home(); return true; } if (id === "trip-home") { homeFar(); return true; } return false; }
// dagplan: op een vrije dag een uitstap, zolang je er deze Akte nog niet was (daarna om de andere dag)
function tripRow() {
  if (!clockOn() || late() || !S.day || S.day.part === "evening" || ((S.alexN || 0) > 0 && S.day.i % 2)) return null;
  return { t: "A trip into town", s: `The U-Bahn from ${here()} to Alexanderplatz. Three stops, and nobody there knows you.`, go: () => { closeSheet(); const H = world.opsCtx().HBAHN; walkThere(H.x, H.stationZ + 6.6, "U " + here()); } };
}

export { AWAY, driveTo, farGo, here as stationName, late as tooLate, station, platform, ride, arrive, syncUbahn, ubahnTap, tripRow, stops, terminus };
// test (E7): direct op een verre plek staan, en het x-nulpunt ervan
export const _go = pl => { if (!U) build(); if (!pl) world.setPlace(null); else if (pl === "alex") arrive(); else { DEST = pl; arriveFar(pl); } };
export const _ox = pl => pl === "alex" ? OX : FAR[pl].ox;
