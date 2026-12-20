// ===================== W1a: BEWONERS MET EEN DAGRITME IN 3D =====================
// Wie op straat loopt, gaat ergens heen: van deur naar deur, volgens p.day (life.js). Het vertrekmoment ligt vast per
// persoon en dagdeel, dus je kunt het leren. Zelf opmerken is gratis; te voet volgen kost een dagdeel en geen mankracht.
// world.js loopt de route af (setWalkers: { trip }) en meldt via H.onDoor wie ergens naar binnen gaat.
import { remember } from "./geheugen.js";
import { whereAsk } from "./onderzoek.js";
import { BUILDINGS, STREET_H, TRAITS, makeRng, monthOf, vName } from "./data.js";
import { whereNow } from "./life.js";
import { spotById, spotOpen } from "./spots.js";
import { P, Pron, S, addLog, conf, discoverLinks, esc, free, gainXP, placeName, pron, rand, R, save, sk, trLabel, turn, world } from "./state.js";
import { PART_TOD, clockOn, stepTime, today } from "./clock.js";
import { envFor } from "./turn.js";
import { applyE, chips } from "./rules.js";
import { closeModal, closeSheet, modal, refresh, toast, walkMap } from "./ui.js";
import { opsFor, questMarks } from "./qengine.js";
import { dogPose, makeDog } from "./ops.js";
import { sfx } from "./audio.js";
import { syncStreet } from "./streetlife.js";
import { faceFor, buildHead } from "./faces.js";
import { paint, castPaint, setHead } from "./figs.js";   // G4
import { syncUbahn } from "./ubahn.js";
import { looseAt, looseCard, loosePohl, looseSeen, looseText, syncLoose } from "./loose.js";

const CELL = 9.5, WALK = 1.8, LOOP = 230, EDGE = 44.8;   // EDGE: zover kan de speler naar het westen en oosten
const PREV = { morning: "night", day: "morning", dusk: "day", night: "dusk" };
const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 233280; return h; };
const roll = (...k) => makeRng(hash(k.join("|")) + (S.seed || 1))();

// ---------- plekken ----------
// deur (x, z) en de stoep ervoor (wz); west: de bestemming ligt voorbij de loopgrens, aan de Schönhauser Allee
const DOOR = { konsum: [2.0, 2.2], school: [-1.4, 2.75], kerk: [1.0, 2.85], cafe: [0.9, 1.8], fabriek: [-1.2, 2.3] };
const PLACE_N = { kplatz: "Kollwitzplatz", ubahn: "the U-Bahn at Dimitroffstraße" };
const nameOf = id => PLACE_N[id] || placeName(id).replace(/ \(.*\)$/, "");
function spot(id) {
  if (id === "kplatz") return { x: -18.4, z: 1.7, wz: 2.95, stay: true };
  if (id === "ubahn" || id === "street") return { x: -42.75, z: -8.9, wz: -6.55, west: true };   // W1b: de trap naar het perron, onder de Hochbahn
  const b = BUILDINGS.find(q => q.id === id);
  if (b) { const [dx, dz] = DOOR[id] || [0, 2.1]; return { x: b.x * CELL + dx, z: b.z * CELL + dz, wz: (b.z + 0.5) * CELL - WALK }; }
  const s = spotById(id); if (!s) return null;
  const x = s.at[0] * CELL, z = s.at[1] * CELL;
  // W1b: de Schönhauser Allee is nu te voet bereikbaar; deze deuren kijken naar de straat
  if (id === "konnopke" || id === "kino") return { x: id === "kino" ? -40.85 : -41.5, z: z + 0.2, wz: -6.55 };
  if (id === "dynamo") return { x: -45.1, z: 12.45, wz: 12.45 };
  return { x, z: z + 0.5, wz: (Math.round(s.at[1]) + 0.5) * CELL - WALK };
}
// route van deur naar deur over de stoepen. off = eigen plek op de stoep, zodat mensen niet door elkaar lopen
function route(a, b, off = 0.2) {
  const A = spot(a), B = spot(b); if (!A || !B) return null;
  const az = A.wz + off, bz = B.wz + off, pts = [[A.x, A.z], [A.x, az]];
  if (Math.abs(A.wz - B.wz) > 0.1) {
    let best = null; for (let i = -5; i <= 4; i++) { const vx = (i + 0.5) * CELL, d = Math.abs(A.x - vx) + Math.abs(B.x - vx); if (!best || d < best.d - 0.01) best = { vx, d }; }
    const sx = best.vx + (A.x < best.vx ? -1 : 1) * (WALK - off);
    pts.push([sx, az], [sx, bz]);
  }
  pts.push([B.x, bz], [B.x, B.z]);
  return pts.filter((p, i) => !i || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 0.05);
}

// ---------- waar gaat iemand heen? ----------
const working = p => p.work && BUILDINGS.some(b => b.id === p.work);
const dayFree = () => !!(clockOn() && today() && today().free);
const sunday = () => clockOn() && today() && new Date(today().d + "T12:00").getDay() === 0;
function leisure(p, tod) {
  if (sunday() && tod === "morning" && (p.traits.includes("kerk") || p.work === "kerk")) return "kerk";
  const eis = spotOpen(spotById("eis"), S, turn()) && monthOf(turn()) >= 5 && monthOf(turn()) <= 9;
  const o = [p.home, "kplatz", eis && tod === "day" ? "eis" : "kplatz", p.home, "ubahn"];   // X4: op een vrije dag ook naar de Alexanderplatz
  return o[Math.floor(roll(p.id, tod, "free") * o.length)];
}
function placeAt(p, tod) {
  const lo = looseAt(p, tod); if (lo && !lo.back) return lo.to;   // W1c: een gewoonte die niet klopt
  let w = whereNow(p, tod);
  if (dayFree() && (tod === "morning" || tod === "day") && (w === p.work || w === "street" || w === "konsum")) w = leisure(p, tod);
  return w === "street" ? "ubahn" : w;
}
// de pauze: boodschappen doen onder werktijd, of even lucht
function lunch(p) {
  const at = placeAt(p, "day"), o = ["konsum", "konsum", "konsum", "kplatz", "cafe"].filter(x => x !== at && !(x === "konsum" && p.work === "konsum"));
  return o[Math.floor(roll(p.id, "lunch") * o.length)];
}
// W1c: wie bij een los eindje hoort, vertrekt als eerste (dus altijd te zien), de tweede een minuut later; op het muurtje elk aan een kant
function looseTrip(p, tod, lo) {
  let from = placeAt(p, PREV[tod]); if (lo.back) from = placeAt(p, tod); if (tod === "morning" || lo.home) from = p.home; if (from === lo.to) from = p.home;
  const pts = route(from, lo.to, lo.i ? 0.34 : 0.06); if (!pts) return null;
  const stay = !!spot(lo.to).stay; if (stay) { const dx = lo.i ? 1.3 : -1.1, n = pts.length; for (const k of [n - 1, n - 2]) pts[k] = [pts[k][0] + dx, pts[k][1]]; }
  // weet je het al, dan zitten ze er als je aankomt; anders twee minuten, zodat je ze kunt zien zonder te wachten
  if (stay && lo.s === 2) return { from, to: lo.to, back: false, pts: [[pts[pts.length - 1][0], pts[pts.length - 1][1] + 1.2], pts[pts.length - 1]], stay: 1200, delay: 0.1 + lo.i * 0.4, loop: 170 };
  return { from, to: lo.to, back: lo.back, pts, stay: stay ? 120 : false, delay: 3 + lo.i * 14, loop: 170 };
}
// de tocht van dit dagdeel, of null (blijft binnen). Vertrek: vast per persoon en dagdeel
function tripOf(p, tod) {
  const lo = looseAt(p, tod); if (lo && lo.main) return looseTrip(p, tod, lo);
  let from = placeAt(p, PREV[tod]), to = placeAt(p, tod), back = false;
  if (tod === "morning" && dayFree()) from = whereNow(p, "night");
  if (tod === "day" && (from === to || dayFree())) {
    if (dayFree()) { if (to === p.home) return null; from = p.home; back = true; }
    else { if (from === "ubahn" || p.id === "pohl" || (p.fear || 0) >= 60) return null; to = lunch(p); back = true; }
  }
  if (from === to) return null;
  const off = 0.02 + roll(p.id, "lane") * 0.36, pts = route(from, to, off); if (!pts) return null;
  return { from, to, back, pts, stay: !!spot(to).stay, delay: 2 + roll(p.id, tod, "go") * 120, loop: LOOP };
}
// wie er nu loopt, met zijn tocht (voor assignWalkers in ui.js)
function walkersNow() {
  const tod = envFor().tod;
  return S.people.filter(p => (free(p) || p.status === "im") && !p.family && !p.secretIM).map(p => ({ p, trip: tripOf(p, tod) })).filter(x => x.trip);
}

// ---------- opmerken ----------
// S.watch[pid][tod] = { to, days: [datum], sure }
const dkey = () => clockOn() && today() ? today().d : `t${S.t}`;
const known = p => p.status === "im" || Object.keys(p.known).length > 0 || p.pages >= 6;
const TENS = ["", "in the teens", "in the twenties", "in the thirties", "in the forties", "in the fifties", "in the sixties"];
const who = p => known(p) ? p.name : `A ${p.age < 20 ? (p.sex === "f" ? "girl" : "lad") : p.sex === "f" ? "woman" : "man"} ${p.age < 20 ? "of school-leaving age" : (TENS[Math.floor(p.age / 10)] || "past seventy").replace("in the", p.sex === "f" ? "in her" : "in his")}`;
const PART_W = { morning: "in the morning", day: "in the lunch hour", dusk: "in the evening", night: "at night" };
function note(p, tod, to, sure) {
  const W = S.watch = S.watch || {}, w = W[p.id] = W[p.id] || {}, d = dkey();
  if (!w[tod] || w[tod].to !== to) w[tod] = { to, days: [], sure: false };
  const x = w[tod], first = !x.days.length, isNew = !x.days.includes(d);
  if (isNew) x.days = [...x.days, d].slice(-3);
  const habit = !x.sure && (sure || x.days.length >= 2); if (habit) x.sure = true;
  return { first, isNew, habit };
}
let lastT = 0;
// world.js: walker i gaat bij zijn bestemming naar binnen, dichtbij en in het zicht
function onDoor(i) {
  const w = walkMap[i], p = w && w.pid && P(w.pid); if (!p || !w.trip || !S || S.over || S.civ) return;
  const tod = envFor().tod, lo = looseSeen(p, tod, false), r = note(p, tod, w.trip.to, false);
  if (r.habit) { p.pages += 1; gainXP(1); addLog(p, `Seen again ${PART_W[tod]}: ${nameOf(w.trip.to)}`); }
  save(); if (lo) return;   // W1c: heeft zijn eigen melding
  const now = Date.now(); if (!r.isNew || (!r.habit && now - lastT < 9000)) return; lastT = now;
  toast(r.habit ? `<b>${esc(who(p))}</b>, ${esc(nameOf(w.trip.to))}. Again. Twice is a habit.` : `<b>${esc(who(p))}</b> goes to ${esc(nameOf(w.trip.to))}. You remember it without trying.`);
}
// regels voor het dossier: wat je zelf gezien hebt (state.js lifeRows)
function watchRows(p) {
  const w = S.watch && S.watch[p.id]; if (!w) return "";
  const L = { morning: "Mornings", day: "Lunch hour", dusk: "Evenings", night: "Nights" };
  const r = ["morning", "day", "dusk", "night"].filter(t => w[t]).map(t => `${L[t]}: <b>${esc(w[t].to === p.home ? "home" : nameOf(w[t].to))}</b> <span class="tag ${w[t].sure ? "green" : "amber"}">${w[t].sure ? "habit" : "seen once"}</span>`);
  return r.length ? `<dt>Seen by you</dt><dd>${r.join("<br>")}</dd>` : "";
}

// ---------- te voet volgen ----------
const followed = p => (S.fol || {})[p.id] === dkey();
// kan het nu? tocht van de wandelaar, nog niet (bijna) binnen
function canFollow(i) {
  const w = walkMap[i], p = w && w.pid && P(w.pid); if (!p || !w.trip || S.civ || !clockOn() || S.day.over) return { ok: false, why: "" };
  if (followed(p)) return { ok: false, why: "Once a day. Twice and you are the one with a routine." };
  const q = restOf(i); if (!q) return { ok: false, why: `${Pron(p)} is almost there.` };
  return { ok: true, why: "No manpower. Costs you this part of the day." };
}
// het stuk route dat nog komt, met omkijkpunten en straatnamen. null = te kort om te volgen
function restOf(i) {
  const w = walkMap[i], pr = world.walkerTrip && world.walkerTrip(i); if (!pr) return null;
  let pts = (pr.dir < 0 ? [...pr.pts].reverse() : pr.pts).map(p => [p[0], p[1]]);
  // tot hier gelopen: afknippen
  let s = pr.s, k = 0; while (k < pts.length - 2 && s > Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1])) { s -= Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]); k++; }
  const a = pts[k], b = pts[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, f = Math.min(1, s / L);
  pts = [[a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], ...pts.slice(k + 1)];
  // voorbij de loopgrens kan de speler niet: daar houdt het volgen op
  const cut = pts.findIndex(p => Math.abs(p[0]) > EDGE + 0.8); if (cut > 0) pts = [...pts.slice(0, cut), [Math.sign(pts[cut][0]) * EDGE, pts[cut][1]]]; else if (cut === 0) return null;
  let len = 0; for (let j = 1; j < pts.length; j++) len += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]);
  if (len < 14) return null;
  return { pts, len, to: pr.dir < 0 ? w.trip.from : w.trip.to };
}
const streetOf = (a, b) => { if (Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1])) { const j = Math.floor(b[1] / CELL) + 3; return STREET_H[Math.max(0, Math.min(5, j))]; } const i = Math.max(-5, Math.min(4, Math.floor(b[0] / CELL))); return vName(i, (a[1] + b[1]) / 2); };
function followPath(i, p, q) {
  const { pts } = q, legs = [], out = []; let run = 0, checks = 0;
  pts.forEach((pt, j) => {
    const o = {}; const L = j ? Math.hypot(pt[0] - pts[j - 1][0], pt[1] - pts[j - 1][1]) : 0; run += L;
    if (j && j < pts.length - 1) {
      const n = pts[j + 1], L2 = Math.hypot(n[0] - pt[0], n[1] - pt[1]);
      if (L2 > 6) { o.leg = legs.length; legs.push(`${p.fn} turns into ${streetOf(pt, n).replace("Str.", "Straße").replace("str.", "straße")}.`); }
      if (run > 9.5 && L2 > 4 && checks < 3) { o.check = 1; checks++; run = 0; }
    }
    // lang recht stuk: halverwege een etalage
    if (j && L > 26 && checks < 3) { const a = pts[j - 1]; out.push([(a[0] + pt[0]) / 2, (a[1] + pt[1]) / 2, { check: 1, stop: 2, leg: legs.length }]); legs.push(rand(["A shop window. Empty, so it can only be the reflection.", "A shoelace. It was tied.", "A cigarette. Three matches."])); checks++; run = L / 2; }
    out.push([pt[0], pt[1], o]);
  });
  // beginpunt: zeven meter achter de ander, op de stoep
  const a = out[0], b = out.find(x => Math.hypot(x[0] - a[0], x[1] - a[1]) > 2) || out[1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  let sx = a[0] - (b[0] - a[0]) / d * 7, sz = a[1] - (b[1] - a[1]) / d * 7;
  // komt iemand net de deur uit, dan sta je langs de stoep, niet in de gevel
  if (Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]) && Math.abs(a[0] - Math.round(a[0] / CELL) * CELL) < 2.6) { const wz = out[1][1]; sz = wz; sx = a[0] + (out[2] && out[2][0] > a[0] ? -7 : 7); }
  sx = Math.max(-EDGE, Math.min(EDGE, sx));
  return { legs, path: { fig: world.walkerFig(i), start: [sx, sz], pts: out, who: p.fn } };
}
function followOnFoot(i) {
  const w = walkMap[i], p = P(w.pid), q = restOf(i); if (!q || !canFollow(i).ok) return;
  const tod = envFor().tod, back = q.to !== w.trip.to; closeModal(); closeSheet();
  S.fol = S.fol || {}; S.fol[p.id] = dkey(); save();
  const F = followPath(i, p, q), end = how => { world.walkerDone && world.walkerDone(i); followEnd(p, tod, q.to, back, how); };
  const op = opsFor("shadow", "_path");
  if (op) { world.walkerDone && world.walkerDone(i); return op.run("shadow", { kicker: `On foot · ${p.name}`, title: p.name, path: F.path, legs: F.legs, intro: `${p.name}, seven metres ahead. No radio, no car, no colleague on the other pavement. Just you and a pair of shoes.` }, end); }
  const x = R(), c = 0.5 + sk("obs") * 0.08; end(x < c ? "win" : x < c + (1 - c) / 2 ? "seen" : "lost");
}
// welk geheim past bij welke deur, en wat je dan ziet. {P} = voornaam, {p}/{o} = she/he, her/him
const CLUE = {
  kerk: [["kerk", "{P} has {h} own hook for the coat."], ["vrede", "{P} turns the collar over before going in. There is a badge under it. Swords, ploughshares."], ["milieu", "{P} is carrying jam jars. River water, labelled."], ["punk", "The music starts as {P} reaches the cellar steps. It may be music."]],
  cafe: [["samizdat", "{P} goes in with a fat briefcase and puts it under somebody else's chair."], ["biermann", "Somebody inside is singing, quietly. It stops when the door opens and starts again when they see it is {P}."], ["drank", "The glass is on the table before {P} has sat down."], ["zwart", "{P} gives the waiter something and gets something back. Neither of them is on the menu."]],
  konsum: [["schulden", "{P} counts the money outside, then goes in, then comes out without the bread."], ["zwart", "{P} doesn't queue. {P} goes round the back and knocks twice."], ["klager", "{P} asks for the complaints book by its full title."]],
  kegel: [["drank", "{P} is greeted by name, by everybody, including the dog."]],
  kino: [["affaire", "Two tickets. {P} came alone, and does not sit alone."]],
  kplatz: [["westfam", "{P} reads a letter on the bench, twice, and puts the stamp in a wallet. It is a Western stamp."], ["affaire", "Somebody sits down beside {P}. They don't greet each other. They sit very close for strangers."]],
  flat: [["affaire", "The door opens before {P} has rung."]],
};
const PLAIN = {
  work: ["{P} goes in to work. You stand outside for twenty minutes, in case it was a trick.", "{P} is four minutes early. In this district that is nearly suspicious."],
  home: ["{P} goes home. Light on, curtain shut. A whole life, and you have followed it to the door.", "{P} goes home and checks the letter box. Empty. {P} looks relieved."],
  konsum: ["{P} joins the queue without asking what it is for."], kplatz: ["{P} sits on a wall and looks at the trees. Nothing happens. You note the time at which it happens."],
  kerk: ["{P} goes in. An hour of organ practice. You learn that you don't like organ practice."], cafe: ["{P} orders a coffee and reads the paper from the back."],
  ubahn: ["{P} goes up the steps and takes the train towards Alexanderplatz. You could take the next one."], west: ["{P} crosses under the Hochbahn and is gone among the people who have somewhere to be."], any: ["{P} goes in. You wait. {P} comes out. You have seen a person have an evening."],
};
// spoor A · A2: na een geslaagde achtervolging schrijf je op waar de ander naar binnen ging. Fout = vals spoor.
function followEnd(p, tod, to, back, how) {
  if (how === "win" && !back && !looseText(p, tod) && !followEnd.asked) {
    const dec = [...new Set([p.work && nameOf(p.work), nameOf(p.home), "Café Mosaik", "Kaufhalle (Konsum)", "Zionskirche", "Kollwitzplatz"].filter(x => x && x !== nameOf(to)))].sort(() => R() - 0.5);
    return whereAsk(p, nameOf(to), dec, (ok, said) => { followEnd.asked = { ok, said }; followEnd(p, tod, to, back, how); });
  }
  const ans = followEnd.asked; followEnd.asked = null;
  stepTime({ k: "follow", time: 1 });
  const flat = BUILDINGS.some(b => b.id === to && b.res) && to !== p.home, T = s => s.replaceAll("{P}", p.fn).replaceAll("{p}", pron(p)).replaceAll("{h}", p.sex === "f" ? "her" : "his");
  let h = "", body = "", e = {}; const lt = how === "win" && !back ? looseText(p, tod) : null;
  if (how === "win") {
    const wrongTo = ans && !ans.ok;
    h = "Unseen"; e = { xp: wrongTo ? 2 : 4 }; p.pages += 3; if (!back && !wrongTo) note(p, tod, to, true); addLog(p, `Followed on foot ${PART_W[tod]}: ${wrongTo ? ans.said : nameOf(to)}`);
    const c = to === p.work ? null : (CLUE[flat ? "flat" : to] || []).find(([t]) => p.traits.includes(t) && !conf(p, t) && TRAITS[t]);
    const sp = spot(to), k = to === p.work ? "work" : to === p.home ? "home" : PLAIN[to] ? to : sp && sp.west ? "west" : "any";
    body = `${p.name} · ${nameOf(to)}.\n\n${T(c ? c[1] : rand(PLAIN[k]))}`;
    if (lt) { body = lt + "\n\nNobody asked you to notice. It is in your Dienstbuch, under Loose ends."; looseSeen(p, tod, true); }
    else if (c && !wrongTo) { p.known[c[0]] = { s: "zeker", src: "own" }; discoverLinks(); body += `\n\n✓ ${trLabel(c[0])}`; }
    else if (c) { p.known[c[0]] = p.known[c[0]] || { s: "vermoed", src: "own" }; body += `\n\nYour report says ${ans.said}. Your memory of what you saw there is less sure of itself.\n\n? ${trLabel(c[0])} (suspected)`; }
    if (wrongTo) body += `\n\nIn the card index it now says: ${PART_W[tod]}, ${ans.said}. That is where the next officer will look.`;
  } else if (how === "seen") { h = "Seen"; e = { bu: -1 }; p.fear = Math.min(100, (p.fear || 0) + 8); p.dis = Math.min(95, p.dis + 5); addLog(p, "Noticed you following"); remember(p, "seen"); body = `${p.fn} turns round, looks at your hat, then at your shoes. The shoes decide it. ${Pron(p)} walks home by the longest route there is, and by supper the stairwell knows what you look like.`; }
  else { h = "Lost"; body = `A tram, a pram, a woman asking the way. When the street is clear again, it is clear of ${p.fn} too.`; }
  applyE(e); save(); refresh();
  modal(`<div class="kicker">On foot · ${esc(PART_W[tod])}</div><h1>${h}</h1><div class="result">${esc(body)}</div>${chips(e)}<button class="next" id="nx">OK</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); refresh(); }, { lock: true });
}

// ---------- vaste cast in de straat ----------
// De Volunteers op hun bank (oostbank, bij de zandbak) en Pohl op zijn kussen in het raam van Kollwitzstraße 12
let C = null;
const dogName = () => S.ch === 1 ? "Lotte" : S.ch === 2 ? "Lotte II" : "Lotte III";
const volKnown = () => S.ch > 1 || !!(S.tunnel && S.tunnel.tw && S.tunnel.tw.vol) || !!(S.quests && S.quests.vol1 && S.quests.vol1.done);
function buildCast() {
  const ctx = world.opsCtx(), { THREE, D } = ctx; C = { ctx, THREE };
  const tag = (o, id) => { o.userData.noCol = true; o.traverse(m => { m.userData.bld = "c:" + id; m.userData.noCol = true; }); };
  const V = new THREE.Group(); D.add(V); C.vol = V; C.figs = [];
  // G4: Frau Grabowski en Herr Mundt met hun eigen hoofd en kleding per Akte
  [["fig_vrouw", -0.25, "grab"], ["fig_burger", -0.95, "mundt"]].forEach(([f, z, id]) => { const p = ctx.person(0x5a4a3a, 0, f); p.userData.faceFn = ch => faceFor(id, ch); p.userData.castId = id; p.position.set(-16.7, -0.3, z); p.rotation.y = -Math.PI / 2; if (p.userData.A) p.userData.A.play("sit", 0, 1, Math.random()); V.add(p); C.figs.push(p); });
  C.dogs = [0x8a4a22, 0x94501f, 0x2e221a].map(c => { const d = makeDog(THREE, c); d.position.set(-17.35, 0, 0.2); d.rotation.y = -1.9; V.add(d); return d; });
  tag(V, "vol");
  // Pohl: een buste op een kussen; verder ziet niemand ooit iets van hem
  const W = new THREE.Group(), mt = c => new THREE.MeshLambertMaterial({ color: c }), bx = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; W.add(o); return o; };
  const coat = mt(0x5d6a72), skin = mt(0xd8b89a); C.hair = mt(0x6a5a4a);
  bx(0.62, 0.1, 0.26, mt(0x8a3a34), 0, 0, 0.08); bx(0.4, 0.34, 0.2, coat, 0, 0.2, -0.02); [-1, 1].forEach(s => { const a = bx(0.34, 0.1, 0.11, coat, s * 0.13, 0.09, 0.14); a.rotation.y = s * 0.3; });
  const hd = new THREE.Group(); hd.position.set(0, 0.47, 0.05); W.add(hd); const hm = new THREE.Mesh(new THREE.IcosahedronGeometry(0.125, 1), skin); hd.add(hm); const hr = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.07, 0.2), C.hair); hr.position.set(0, 0.1, -0.03); hd.add(hr); const ns = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.05), skin); ns.position.set(0, -0.01, 0.13); hd.add(ns);
  C.oldHead = [hm, hr, ns];   // G4: Pohls eigen hoofd (faces.js), per Akte opnieuw (castEra)
  W.position.set(-28.5 - 0.757, 1.68, 1.93); D.add(W); C.pohl = W; C.head = hd; tag(W, "pohl");
  world.addTappables && world.addTappables([V, W]);
  ctx.onTick((dt, t) => {
    const ops = document.body.classList.contains("ops"); V.visible = C.volOn && !ops; W.visible = C.pohlOn;
    if (V.visible) { C.figs.forEach(p => p.userData.A && p.userData.A.update(dt)); C.dogs.forEach(d => { if (d.visible) dogPose(d, 0, dt, Math.sin(t * 0.3) > 0.5); }); }
    // hij kijkt je na
    if (W.visible) { const a = Math.atan2(ctx.PL.x - W.position.x, ctx.PL.z - W.position.z), near = Math.hypot(ctx.PL.x - W.position.x, ctx.PL.z - W.position.z) < 16; const g = near ? Math.max(-1.2, Math.min(1.2, a)) : Math.sin(t * 0.25) * 0.9; hd.rotation.y += (g - hd.rotation.y) * Math.min(1, dt * 3); hd.rotation.x = near ? 0.3 : 0.15; }
  });
}
// G4: gezichten en kleding van de vaste cast in de straat bij een nieuwe Akte
function castEra() {
  C.ch = S.ch;
  C.figs.forEach(p => { const f = p.userData.f, id = p.userData.castId; if (!f) return; const fg = id === "grab" ? "fig_vrouw" : "fig_burger"; paint(f, fg, castPaint(id, fg, S.ch)); setHead(f, faceFor(id, S.ch)); });
  const fc = faceFor("pohl", S.ch); if (C.newHead) { C.head.remove(C.newHead); C.newHead = null; }
  if (fc) { const h = buildHead(fc); h.position.y = -0.13; h.traverse(o => { o.userData.bld = "c:pohl"; o.userData.noCol = true; }); C.head.add(h); C.newHead = h; }
  C.oldHead.forEach(m => m.visible = !fc);
}
function syncCast() {
  if (!world.opsCtx || !world.setCast) return;
  if (!C) buildCast();
  const env = envFor(), dry = env.weather !== "rain" && env.weather !== "snow", light = env.tod === "morning" || env.tod === "day", po = P("pohl");
  C.volOn = !S.civ && light && dry && !questMarks().some(m => /^vol/.test(m.id)) && turn().key !== "1989-nov";
  C.pohlOn = !S.civ && !!po && (free(po) || po.status === "im") && dry && (light || (env.tod === "dusk" && !turn().winter)) && placeAt(po, env.tod) === "kollwitz";
  if (C.ch !== S.ch) castEra();
  C.dogs.forEach((d, i) => d.visible = i === Math.min(3, S.ch) - 1); C.hair.color.setHex(S.ch === 1 ? 0x5a4a38 : S.ch === 2 ? 0x8a8478 : 0xc4c0b6);
  world.setCast([...syncUbahn(), ...syncLoose(), ...syncStreet(), ...(C.volOn ? [{ id: "vol", x: -16.9, z: -0.6, r: 1.9, label: volKnown() ? "Frau Grabowski and Herr Mundt" : "The bench" }] : []), ...(C.pohlOn ? [{ id: "pohl", x: -29.26, z: 2.95, r: 1.5, label: "Herr Pohl, at his window" }] : [])]);
}
// één waarneming per dag van de bank: iemand van wie je de gewoonte nog niet kent
function volTip() {
  if (S.volTip === dkey()) return null;
  const tod = envFor().tod, c = walkersNow().filter(({ p, trip }) => !((S.watch || {})[p.id] || {})[tod] && trip.to !== p.work); if (!c.length) return null;
  const x = c.find(q => { const l = looseAt(q.p, tod); return l && l.main; }) || c[Math.floor(roll(dkey(), tod, "tip") * c.length)]; S.volTip = dkey(); note(x.p, tod, x.trip.to, false); looseSeen(x.p, tod, false); if (x.p.pages < 6 && !Object.keys(x.p.known).length) x.p.pages += 1; addLog(x.p, `Reported from the bench: ${nameOf(x.trip.to)}`); save(); return x;
}
const VOL_IDLE = {
  1: ["‘Nothing since ten,’ says Herr Mundt. ‘Suspicious in itself.’", "‘Don't look at us,’ says Frau Grabowski. ‘Sit down and don't look at us.’"],
  2: ["‘We have it all in the book,’ says Frau Grabowski. ‘The book is full. There is no paper at the stationer's.’", "Mundt is timing a pigeon."],
  3: ["‘Quiet today,’ says Mundt. ‘Nineteen sixty-two was better.’", "Frau Grabowski offers you half of a roll. It is wrapped in a report."],
};
const POHL = {
  1: ["‘Ten to eight yesterday, Herr Nachbar. Thursday it was half past seven.’", "‘The tram's late. I don't complain. I write it down.’", "‘Your young lady has a nice step on the stairs. Light. Third stair she skips.’"],
  2: ["‘You've been leaving by the courtyard,’ says Pohl. ‘It is none of my business. Twice last week.’", "‘A cushion is the whole secret,’ says Pohl. ‘Without one you last twenty minutes.’", "‘The boy in number 14 has a Western ball. I only mention it because it bounced.’"],
  3: ["‘In thirty years I have never once been asked what I see,’ says Pohl. He waits.", "‘You walk slower than you used to, Herr Nachbar. About four seconds to the corner.’", "‘People say television. I've got a window. No repeats.’"],
};
function castCard(id) {
  if (!S || S.over) return; sfx.click(); const ch = Math.max(1, Math.min(3, S.ch));
  if (id === "loose") return looseCard();   // W1c
  if (id === "pohl") return modal(`<div class="kicker">Kollwitzstraße 12 · first floor</div><h1>Herr Pohl</h1><div class="result">${esc(loosePohl() || POHL[ch][hash(dkey()) % 3])}</div><button class="next" id="nx">Walk on</button>`, m => m.querySelector("#nx").onclick = closeModal);
  if (!volKnown()) return modal(`<div class="kicker">Kollwitzplatz · the bench by the sandpit</div><h1>Two pensioners and a dachshund</h1><div class="result">They stop talking when you come near. The dachshund doesn't.</div><button class="next" id="nx">Walk on</button>`, m => m.querySelector("#nx").onclick = closeModal);
  const x = volTip(), p = x && x.p;
  const txt = x ? `‘${p.sex === "f" ? "Woman" : "Man"}, ${Math.round(p.age / 5) * 5 || 20}, ${p.name.split(" ").pop()},’ says Frau Grabowski without moving her lips. ‘${nameOf(x.trip.to).replace(/^./, c => c.toUpperCase())}. Alone.’\n\nMundt shows you the stopwatch. ${dogName()} confirms it.` : rand(VOL_IDLE[ch]);
  modal(`<div class="kicker">Kollwitzplatz · the bench by the sandpit</div><h1>Frau Grabowski, Herr Mundt and ${dogName()}</h1><div class="result">${esc(txt)}</div>${x ? `<p class="note">Noted in ${esc(p.name)}'s file: seen once. See it yourself on another day and it is a habit.</p>` : ""}<button class="next" id="nx">Walk on</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); refresh(); });
}

export { note, who, known, dkey, hash, route, spot, placeAt, tripOf, walkersNow, onDoor, watchRows, canFollow, restOf, followPath, followOnFoot, followEnd, syncCast, castCard, nameOf };
