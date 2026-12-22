// ===================== VRIJE TIJD, HERKENNINGSPUNTEN, STADSPLAN, MINIKAART =====================
import { BUILDINGS, LANDMARKS, LINKS, STREET_H, TRAITS, turnIndex, vName } from "./data.js";
import { sfx } from "./audio.js";
import { FILM_REELS, STAR_SHOW, bowlGame, eavesdrop, playFilm } from "./leisure.js";
import { TODS, whereNow } from "./life.js";
import { SPOTS, spotById, spotChoices, spotClosedLine, spotOpen } from "./spots.js";
import { CELL, drawPlan, fitView } from "./plan.js";
import { trackedPlace } from "./qengine.js";
import { XP } from "./rpg.js";
import { updateCoach } from "./dienstbuch.js";
import { applyE, chips, evidence } from "./rules.js";
import { $, P, R, S, addLog, conf, discoverLinks, esc, free, invAdd, rand, save, sk, trLabel, turn, world } from "./state.js";
import { TOD_L, envFor } from "./turn.js";
import { clockOn, spendTime, today } from "./clock.js";
import { VIEW_KEY, closeModal, closeSheet, modal, openBuilding, personView, refresh, setMode, sheet, toast } from "./ui.js";
import { GOSSIP } from "./wijk.js";
import { kinoNight } from "./kino.js";
import { kiosk } from "./collect.js";   // spoor D · W6d

// ===================== R3: vrije tijd, herkenningspunten, stadsplan, minikaart =====================
function spotHere(id) { return S.people.filter(p => (free(p) || p.status === "im") && !p.family && !p.secretIM && p.day && TODS.some(t => p.day[t] === id)).sort(() => R() - 0.5).slice(0, 3); }
function landmarkView(id) {
  const l = LANDMARKS.find(x => x.id === id); if (!l) return; sfx.paper();
  const near = SPOTS.filter(sp => Math.abs(sp.at[0] - l.x) < 0.9 && Math.abs(sp.at[1] - l.z) < 0.9);
  modal(`<div class="kicker">Prenzlauer Berg</div><h1>${esc(l.name)}</h1><div class="result">${esc(l.desc)}</div>${near.map(sp => `<button class="ch" data-s="${sp.id}"><b>${esc(sp.name)}</b><span>${esc(sp.desc)}</span></button>`).join("")}<button class="next" id="nx">Walk on</button>${world.walking() ? "" : wayBtn(l.x * 9.5, l.z * 9.5 + 3.6, l.name)}`, m => { m.querySelector("#nx").onclick = closeModal; bindWay(m); m.querySelectorAll("[data-s]").forEach(b => b.onclick = () => spotView(b.dataset.s)); });
}
const SH = {
  get T() { return turn(); }, here: spotHere,
  gossip(here, where, sure) {
    const pool2 = [...here, ...S.people.filter(q => free(q) && !q.secretIM && !q.family)];
    const q = pool2.find(q => q.traits.some(t => !q.known[t] && GOSSIP[t]));
    if (!q) return { r: "The talk is about football and the price of a Trabant exhaust. Nothing for you." };
    const t = rand(q.traits.filter(t => !q.known[t] && GOSSIP[t])); q.known[t] = { s: sure ? "zeker" : "talk" }; q.pages += 1; discoverLinks();
    return { r: `${here.includes(q) ? `${q.name} is standing two people away.` : "Someone at the counter knows everybody."} ‘${q.name}? ${GOSSIP[t].charAt(0).toUpperCase() + GOSSIP[t].slice(1)}.’\n\n${sure ? "Confirmed" : "Gossip, unconfirmed"}: ${q.name} · ${trLabel(t).toLowerCase()}.`, e: sure ? { bu: 1, xp: XP.talk } : { xp: XP.talk }, pid: q.id };
  },
  watch(here) {
    if (!here.length) return { r: "Couples, pensioners, a class of FDJ pupils with their teacher. Nobody from your card index. You watch the film after all.", e: { c: 1 } };
    const out = here.map(q => { q.pages += 2; const t = R() < 0.45 ? rand(q.traits.filter(t => !conf(q, t) && TRAITS[t] && !TRAITS[t].tw)) : null; if (t) q.known[t] = { s: "zeker" }; addLog(q, "Seen at the Colosseum"); return `${q.name}${t ? `: ${trLabel(t).toLowerCase()}` : ": nothing remarkable"}`; });
    discoverLinks(); return { r: `From the back row you can see who sits with whom, and who reacts at the wrong moment.\n\n${out.join("\n")}`, e: { c: -1, xp: XP.observe } };
  },
  // R4: afluisteren (minigame). m = { good, bad, pid, t }
  listened(here, where, m) {
    if (!m || !m.pid) return { r: where === "dynamo" ? "Bratwurst, a thermos with something in it that isn't tea, and a 3–0 nobody doubted. Nobody you know." : "The talk is about football and the price of a car exhaust. Nothing for you.", e: { bu: 1 } };
    const q = P(m.pid);
    if (!m.good) return { r: `You were listening to the wrong table. Something about ${q.fn} went past, and you missed it.`, e: {} };
    q.known[m.t] = { s: m.bad ? "talk" : "zeker" }; q.pages += 1; discoverLinks();
    return { r: `You caught it: ‘${q.name}? ${GOSSIP[m.t].charAt(0).toUpperCase() + GOSSIP[m.t].slice(1)}.’\n\n${m.bad ? "Gossip, unconfirmed (you were distracted)" : "Confirmed"}: ${q.name} · ${trLabel(m.t).toLowerCase()}.`, e: { xp: XP.talk, bu: where === "dynamo" ? 2 : 0 }, pid: q.id };
  },
  bowl(here, score) {
    if (score != null) {
      if (score >= 15) { const g = SH.gossip(here, "kegel", true); return { r: `${score} skittles in three balls. The regulars buy you a Pilsner and stop lowering their voices.\n\n${g.r}`, e: { bu: 2, xp: XP.talk }, pid: g.pid, note: `${score}/27` }; }
      return { r: `${score} skittles. They are kind about it, which is worse. Nobody says anything that matters while you are there.`, e: { bu: score >= 9 ? 0 : -1 }, note: `${score}/27` };
    }
    const ch = Math.min(90, 45 + sk("ueb") * 9 + (S.rep.buurt - 50) / 4);
    if (R() * 100 < ch) { const g = SH.gossip(here, "kegel", true); return { r: `Alle Neune with your third ball. The regulars buy you a Pilsner and stop lowering their voices.\n\n${g.r}`, e: { bu: 2, xp: XP.talk }, pid: g.pid, note: `✓ Check passed (${Math.round(ch)}%)` }; }
    return { r: "Three skittles, then a gutter ball. They are kind about it, which is worse. Nobody says anything that matters while you are there.", e: { bu: -1 }, note: `✗ Check failed (${Math.round(ch)}%)` };
  },
  couple() {
    const l = rand(S.links.filter(l => !l.found && P(l.a) && P(l.b) && free(P(l.a)) && free(P(l.b)) && !P(l.a).secretIM && !P(l.b).secretIM));
    if (!l) return { r: "Mothers with prams, two old men playing chess, a punk asleep on a bench. Spring, more or less.", e: { c: 1 } };
    l.found = true; const a = P(l.a), b = P(l.b); a.pages += 1; b.pages += 1;
    return { r: `${a.name} sits down next to ${b.name} on the far bench, as if by chance. They talk without looking at each other.\n\nNew thread on your pinboard: ${a.name} ${LINKS[l.k].l} ${b.name}.`, e: { xp: XP.trait } };
  },
  terrace(here) {
    const q = here.find(q => q.traits.some(t => ["punk", "zwart", "drank", "rias"].includes(t) && !conf(q, t)));
    if (q) { const t = q.traits.find(t => ["punk", "zwart", "drank", "rias"].includes(t) && !conf(q, t)); q.known[t] = { s: "zeker" }; q.pages += 2; return { r: `On the terrace, ${q.name} is in full voice. Between the chants, enough slips out.\n\n✓ ${q.name}: ${trLabel(t)}`, e: { bu: 2, c: -1, xp: XP.trait }, pid: q.id }; }
    return { r: "Bratwurst, a thermos with something in it that isn't tea, and a 3–0 nobody doubted. Nobody you know.", e: { bu: 2 } };
  },
};
function spotView(id) {
  const sp = spotById(id); if (!sp || !S || S.over) return; sfx.paper();
  if (!spotOpen(sp, S, turn())) return modal(`<div class="kicker">Feierabend</div><h1>${esc(sp.name)}</h1><div class="result">${esc(spotClosedLine(sp, turn()))}</div><button class="next" id="nx">Walk on</button>${world.walking() ? "" : wayBtn(sp.at[0] * 9.5, sp.at[1] * 9.5, sp.name)}`, m => { m.querySelector("#nx").onclick = closeModal; bindWay(m); });
  if (sp.id === "kiosk") return kiosk();   // spoor D · W6d
  // X1b: met de klok één avond (of vrije-dagdeel) per dag; op een werkdag pas na het werk
  const ck = clockOn(), used = ck ? S.day.act : S.used.act;
  const tod = envFor().tod, late = ck ? (!today().free && ["morning", "day"].includes(S.day.part)) || S.day.over : tod === "morning";
  // spoor D · W6c: het Colosseum heeft een eigen avond (kino.js)
  if (sp.id === "kino") return kinoNight("col", { H: SH, block: used ? `You have already had your evening off ${ck ? "today" : "this turn"}.` : late ? (ck ? (S.day.over ? "The month is over. Type your report." : "It is a working day. The first showing is after work.") : "It is morning. The first showing is after work.") : null,
    pay() { S.used.act = true; if (ck) S.day.act = true; spendTime(1); } });
  const C = spotChoices(sp, SH);
  // R4: in 1961 heb je nog geen gezin; Katrin en Jens worden je moeder en je broer
  if (turn().ch === 1) { const fx = t => typeof t === "string" ? t.replace(/Katrin and Jens/g, "your mother and Thomas").replace(/Jens/g, "Thomas").replace(/Katrin/g, "your mother") : t; C.intro = fx(C.intro); C.ch.forEach(c => { c.t = fx(c.t); c.r = fx(c.r); c.d = fx(c.d); }); }
  modal(`<div class="kicker">Feierabend · ${esc(TOD_L[tod].toLowerCase())}</div><h1>${esc(sp.name)}</h1><div class="result">${esc(sp.desc)}\n\n${esc(C.intro)}</div>
    ${used ? `<p class="note">You have already had your evening off ${ck ? "today" : "this turn"}. Kessler expects you at your desk.</p>` : late ? `<p class="note">${ck ? (S.day.over ? "The month is over. Type your report." : "It is a working day. Come back after work.") : "It is morning. Come back after work."}</p>` : ""}
    <div class="choices">${C.ch.map((c, k) => `<button class="ch" data-k="${k}" ${used || late || (c.need && !S.inv[c.need]) ? "disabled" : ""}><b>${esc(c.t)} <em class="pct">free</em></b><span>${esc(c.d)}</span></button>`).join("")}</div><button class="next ghost" id="bk">Walk on</button>${world.walking() ? "" : wayBtn(sp.at[0] * 9.5, sp.at[1] * 9.5, sp.name)}`, m => {
    m.querySelector("#bk").onclick = closeModal; bindWay(m);
    m.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
      const c = C.ch[+b.dataset.k]; S.used.act = true; if (ck) S.day.act = true; if (c.need) invAdd(c.need, -1);
      if (c.mini && !c._played) { c._played = true; save(); return runMini(sp, c, m, here => { c._m = here; b.onclick(); }); }
      const res = c.go ? c.go(c._m) : { r: c.r, e: c.e }; S.stats.leisure = (S.stats.leisure || 0) + 1; (S.spotN = S.spotN || {})[sp.id] = (S.spotN[sp.id] || 0) + 1;
      applyE(res.e); spendTime(1); save(); refresh(); sfx.paper();
      modal(`<div class="kicker">${esc(sp.short)}${res.note ? " · " + esc(res.note) : ""}</div><h1>${esc(c.t)}</h1><div class="report">${esc(res.r)}</div>${chips(res.e)}<button class="next" id="nx">Home</button>${res.pid ? `<button class="next ghost" id="op">Open file ${esc(P(res.pid).name)}</button>` : ""}`, m2 => { m2.querySelector("#nx").onclick = closeModal; const o = m2.querySelector("#op"); if (o) o.onclick = () => { closeModal(); sheet(e => personView(e, P(res.pid))); }; });
    });
  });
}
// R4: interactieve vrije tijd (leisure.js): film, sterrenshow, kegelen, afluisteren
function runMini(sp, c, m, done) {
  const card = $("#modalCard"); card.innerHTML = `<div class="kicker">${esc(sp.short)}</div><h1>${esc(c.t)}</h1><div id="lgame"></div>`;
  const host = card.querySelector("#lgame"), T = turn();
  if (c.mini === "film") {
    const reel = FILM_REELS[T.y] || FILM_REELS[1988];
    return playFilm(host, reel, { audience: c.audience ? () => sfx.paper() : null, color: T.y >= 1976 }, seen => done(seen));
  }
  if (c.mini === "stars") return playFilm(host, STAR_SHOW, { color: true, studio: "VEB Carl Zeiss Jena" }, () => done(1));
  if (c.mini === "bowl") return bowlGame(host, score => done(score));
  if (c.mini === "listen") {
    const here = spotHere(sp.id), pool2 = [...here, ...S.people.filter(q => free(q) && !q.secretIM && !q.family)];
    const q = pool2.find(q => q.traits.some(t => !q.known[t] && GOSSIP[t])); const t = q && rand(q.traits.filter(t => !q.known[t] && GOSSIP[t]));
    const chat = sp.id === "dynamo" ? ["‘Ref! Are you blind or just paid?’", "‘Pass me the thermos.’", "‘Two-nil by half time, I'm telling you.’", "‘My brother-in-law has tickets for the cup.’", "‘Who's got a light?’", "‘Watch the left wing, he's slow.’"]
      : ["‘Extra mustard, please.’", "‘The 46 was late again.’", "‘Our foreman has a new Wartburg. Don't ask me how.’", "‘Rain tomorrow, they say.’", "‘Is the Kaufhalle open on Saturday?’", "‘My knee is killing me.’"];
    const lines = chat.sort(() => R() - 0.5).slice(0, 5).map(x => ({ t: x }));
    if (q) lines.splice(2 + Math.floor(R() * 3), 0, { t: `‘${q.fn}? ${GOSSIP[t].charAt(0).toUpperCase() + GOSSIP[t].slice(1)}.’`, hit: true });
    return eavesdrop(host, "Voices around you. Tap the one that matters.", lines, (good, bad) => done({ good, bad, pid: q && q.id, t }));
  }
  done(null);
}
// --- filterbalk boven de wijk van bovenaf ---
function mapBar() {
  let el = $("#abar");
  if (!el) { el = document.createElement("div"); el.id = "abar"; document.body.appendChild(el); }
  const k = planFilter + "|" + (S ? S.t : "");
  if (el._k === k) return; el._k = k;
  el.innerHTML = `${MAP_FILTERS.map(([f, l]) => `<button data-f="${f}" class="${f === planFilter ? "on" : ""}">${l}</button>`).join("")}<button class="pl" id="abPlan">Stadtplan</button>`;
  el.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { planFilter = b.dataset.f; sfx.click(); refresh(); });
  el.querySelector("#abPlan").onclick = () => { sfx.click(); openPlan(); };
}
// --- route: ‘Walk there’ zet een baken en een pijl op de minikaart ---
let wayP = null; function setWayP(v) { wayP = v; }
function walkThere(x, z, label) {
  if (world.place && world.place()) world.setPlace(null);   // X4
  wayP = { x, z, label }; world.beacon({ x, z }); world.pointer({ x, z }, label); closeModal(); closeSheet(); closePlan();
  setMode("district"); world.setWalking(true); try { localStorage.setItem(VIEW_KEY, "walk"); } catch (e) {}
  toast(`Route set: <b>${esc(label)}</b>. Follow the beacon, or the arrow on the small map.`);
}
function wayBtn(x, z, label) { return `<button class="next ghost wayb" data-wx="${x}" data-wz="${z}" data-wl="${esc(label)}">Walk there</button>`; }
function bindWay(m) { m.querySelectorAll(".wayb").forEach(b => b.onclick = () => walkThere(+b.dataset.wx, +b.dataset.wz, b.dataset.wl)); }
// --- stadsplan ---
const MAP_FILTERS = [["", "All"], ["fun", "Free time"], ["now", "Who is where"], ["ims", "Informers"], ["sus", "Suspects"], ["bugs", "Bugs"]];
let planV = null, planFilter = "", planHits = [];
function planInfo() {
  const tod = envFor().tod, I = {};
  BUILDINGS.forEach(b => { I[b.id] = { bug: !!S.bugs[b.id], ims: S.people.filter(p => p.status === "im" && p.home === b.id).length, sus: S.people.filter(p => p.home === b.id && free(p) && !p.family && !p.secretIM && evidence(p)).length, here: S.people.filter(p => (free(p) || p.status === "im") && !p.family && !p.secretIM && whereNow(p, tod) === b.id).length }; });
  SPOTS.forEach(sp => { I["s:" + sp.id] = { here: S.people.filter(p => (free(p) || p.status === "im") && !p.family && !p.secretIM && whereNow(p, tod) === sp.id).length }; });
  return I;
}
function openPlan() {
  if (!S) return; let el = $("#plan");
  if (!el) {
    el = document.createElement("div"); el.id = "plan"; document.body.appendChild(el);
    el.innerHTML = `<div class="ptop"><div class="pcart"><b>Berlin · Prenzlauer Berg</b><small id="pUit"></small></div><button id="pX" aria-label="Close">×</button></div>
      <div class="pfil">${MAP_FILTERS.map(([k, l]) => `<button data-f="${k}">${l}</button>`).join("")}</div>
      <canvas id="pC"></canvas><div class="pzoom"><button id="pIn">+</button><button id="pOut">−</button></div>
      <div class="pbot"><button id="pWalk">Walk</button><button id="p3d">Tilt · 3D</button><button id="pPaper">Paper map</button></div>
      <div class="pleg"><span><i class="lg y"></i>main road</span><span><i class="lg r"></i>tram</span><span><i class="lg b"></i>U-Bahn</span><span><i class="lg g"></i>park</span><span><i class="lg w"></i>free time</span><span class="lgp"><i class="lg p"></i>border gate</span></div>`;
    el.querySelector("#pX").onclick = closePlan;
    el.querySelector("#pWalk").onclick = () => { closePlan(); world.setWalking(true); try { localStorage.setItem(VIEW_KEY, "walk"); } catch (e) {} };
    el.querySelector("#p3d").onclick = () => { const c = [planV.cx, planV.cz]; goAerial(c[0], c[1]); };
    el.querySelector("#pPaper").onclick = () => { planPaper = !planPaper; sfx.paper(); drawPlanNow(); };
    el.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { planFilter = b.dataset.f; sfx.click(); drawPlanNow(); });
    el.querySelector("#pIn").onclick = () => { planV.s = Math.min(14, planV.s * 1.35); drawPlanNow(); };
    el.querySelector("#pOut").onclick = () => { planV.s = Math.max(1.5, planV.s / 1.35); drawPlanNow(); };
    const cv = el.querySelector("#pC"); const ptrs = new Map(); let moved = 0, pinch = 0;
    cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.offsetX, e.offsetY]); moved = 0; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    cv.addEventListener("pointermove", e => { const p = ptrs.get(e.pointerId); if (!p) return; const dx = e.offsetX - p[0], dy = e.offsetY - p[1]; ptrs.set(e.pointerId, [e.offsetX, e.offsetY]);
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) planV.s = Math.max(1.5, Math.min(14, planV.s * d / pinch)); pinch = d; moved = 99; }
      else { moved += Math.abs(dx) + Math.abs(dy); planV.cx -= dx / planV.s; planV.cz -= dy / planV.s; }
      drawPlanNow(); });
    const up = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = 0; if (moved < 8 && e.type === "pointerup") { const h = planHits.filter(h => Math.hypot(h.a - e.offsetX, h.y - e.offsetY) < h.r).sort((x, y) => Math.hypot(x.a - e.offsetX, x.y - e.offsetY) - Math.hypot(y.a - e.offsetX, y.y - e.offsetY))[0]; if (h) { sfx.click(); openBuilding(h.id); } } };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", e => { e.preventDefault(); planV.s = Math.max(1.5, Math.min(14, planV.s * (e.deltaY < 0 ? 1.15 : 0.87))); drawPlanNow(); }, { passive: false });
    window.addEventListener("resize", () => { if (el.classList.contains("open")) drawPlanNow(); });
  }
  if (world.walking() || world.getMode() !== "district") { world.setWalking(false); setMode("district"); }
  el.classList.add("open"); document.body.classList.add("plan-open"); sfx.paper();
  requestAnimationFrame(() => { const cv = $("#pC"); const r = cv.getBoundingClientRect(); if (!planV) { const pl = world._pl(), f0 = fitView(r.width, r.height); planV = { cx: Math.max(-40, Math.min(40, pl.x)), cz: Math.max(-22, Math.min(22, pl.z)), s: Math.max(f0.s, Math.min(r.width, r.height * 1.3) / (6.5 * 9.5)), rot: 0 }; } drawPlanNow(); });
}
function closePlan() { const el = $("#plan"); if (el && el.classList.contains("open")) { el.classList.remove("open"); world.topView(null); } document.body.classList.remove("plan-open"); }
// District = de wijk van bovenaf, gecentreerd op waar je bent
function goAerial(x, z) { closePlan(); const pl = world._pl(); world.setWalking(false); try { localStorage.setItem(VIEW_KEY, "map"); } catch (e) {} const fromOffice = world.getMode() === "office"; setMode("district"); const go = () => world.look(x ?? pl.x, z ?? pl.z, 0.85, 0.5); if (fromOffice) setTimeout(go, 1500); else go(); }
let planPaper = true;   // E5: de papieren kaart is de kaart; van bovenaf kijken kan nog steeds
function drawPlanNow() {
  const cv = $("#pC"); if (!cv || !S) return; const r = cv.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1);
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  $("#pUit").textContent = "Stadtplan 1 : 7 500" + (turn().y < 1977 ? ", VEB Landkartenverlag" : turn().y < 1991 ? ", VEB Tourist Verlag" : "");
  $("#plan .lgp").hidden = turn().y >= 1990; const pl = world._pl();
  planHits = drawPlan(g, r.width, r.height, planV, { y: turn().y, over: !planPaper, closed: Object.fromEntries(SPOTS.filter(sp => !spotOpen(sp, S, turn())).map(sp => [sp.id, 1])), info: planInfo(), filter: planFilter, planet: S.t >= turnIndex("1987-okt"), gas: turn().y < 1984, player: { x: pl.x, z: pl.z, rot: pl.rot } });
  // de 3D-wijk recht van boven, precies onder de kaart: het midden van het canvas = planV.cx/cz
  const st = $("#stage").getBoundingClientRect(); world.topView({ cx: planV.cx - (r.left + r.width / 2 - st.left - st.width / 2) / planV.s, cz: planV.cz - (r.top + r.height / 2 - st.top - st.height / 2) / planV.s, s: planV.s });
  const pp = $("#pPaper"); if (pp) pp.textContent = planPaper ? "From above" : "Paper map";
  $("#plan").querySelectorAll("[data-f]").forEach(b => b.classList.toggle("on", b.dataset.f === planFilter));
}
// --- minikaart in de loopmodus (herzien 7 dec, wens Sam: werkend en handig) ---
// Kijkrichting boven; jij altijd in het midden. Doel = route (‘Walk there’) of anders de plek van de gevolgde Vorgang,
// met een pijl op de rand en de afstand. Onderin de straat waar je loopt. Tik = stadsplan, knop = in- en uitzoomen.
let miniInfo = null, miniT = 0, miniZ = 1, miniRot = null;
const MINI_Z = [1.5, 2.4, 3.6];
function streetAt(x, z) {
  const i = Math.round(x / CELL - 0.5), j = Math.round(z / CELL - 0.5), dv = Math.abs(x - (i + 0.5) * CELL), dh = Math.abs(z - (j + 0.5) * CELL);
  if (dv < dh && i >= -5 && i <= 4) return vName(i, z);
  if (j >= -3 && j <= 2) return STREET_H[j + 3];
  return i >= -5 && i <= 4 ? vName(i, z) : "";
}
function miniEl() {
  let w = $("#miniw");
  if (!w) {
    w = document.createElement("div"); w.id = "miniw";
    w.innerHTML = `<canvas id="mini"></canvas><div class="mstreet"></div><div class="mgoal"></div><button class="mzoom" type="button" aria-label="Zoom">+</button>`;
    document.body.appendChild(w);
    ["pointerdown", "touchstart", "mousedown"].forEach(k => w.addEventListener(k, e => e.stopPropagation()));
    w.querySelector("#mini").onclick = () => { sfx.click(); openPlan(); };
    w.querySelector(".mzoom").onclick = e => { e.stopPropagation(); sfx.click(); miniZ = (miniZ + 1) % MINI_Z.length; w.querySelector(".mzoom").textContent = miniZ === 2 ? "−" : "+"; };
  }
  return w;
}
function miniTick() {
  const show = S && !S.over && world && world.walking() && world.getMode() === "district" && !document.body.classList.contains("plan-open") && !world.inFilm() && !(world.place && ["alex", "fhain", "bornholm", "pankow", "weissensee", "zoo", "zoo92", "xberg", "xwest", "mitte"].includes(world.place()));
  const w = miniEl(), el = w.querySelector("#mini");
  w.style.display = show ? "block" : "none";
  if (show) {
    // net onder de HUD, wat die ook hoog is
    const hud = $("#hud"), hb = hud ? hud.getBoundingClientRect().bottom : 110; w.style.top = Math.round(hb + 8) + "px";
    const D = window.innerHeight < 500 ? 104 : 136, dpr = Math.min(3, window.devicePixelRatio || 1); if (el.width !== D * dpr) { el.width = el.height = D * dpr; el.style.width = el.style.height = D + "px"; }
    const g = el.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); const pl = world._pl(), sc = MINI_Z[miniZ];
    if (!miniInfo || ++miniT % 20 === 0) miniInfo = planInfo();
    // kijkrichting zacht volgen (geen geschud bij rondkijken)
    const yaw = pl.yaw || 0; if (miniRot == null) miniRot = yaw; let dr = yaw - miniRot; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); miniRot += dr * 0.35;
    const c = Math.cos(miniRot), sn = Math.sin(miniRot), r0 = 10;
    g.clearRect(0, 0, D, D); g.save(); g.beginPath(); g.roundRect ? g.roundRect(0, 0, D, D, 0) : g.rect(0, 0, D, D); g.clip();
    drawPlan(g, D, D, { cx: pl.x, cz: pl.z, s: sc, rot: miniRot, mini: true }, { y: turn().y, info: miniInfo, planet: S.t >= turnIndex("1987-okt"), gas: turn().y < 1984 });
    // doel: route of gevolgde Vorgang
    let goal = wayP ? { x: wayP.x, z: wayP.z, label: wayP.label, route: true } : null;
    if (!goal) { const tp = trackedPlace(); if (tp) goal = { x: tp.x, z: tp.z, label: tp.label }; }
    const gl = w.querySelector(".mgoal");
    if (goal) { const dx = goal.x - pl.x, dz = goal.z - pl.z, dist = Math.hypot(dx, dz);
      if (goal.route && dist < 3) { wayP = null; world.beacon(null); world.pointer(null); toast("You are there."); updateCoach(); gl.style.display = "none"; }
      else { let sx = (dx * c - dz * sn) * sc, sy = (dx * sn + dz * c) * sc; const lim = D / 2 - 11, out = Math.max(Math.abs(sx), Math.abs(sy)) > lim; if (out) { const k = lim / Math.max(Math.abs(sx), Math.abs(sy)); sx *= k; sy *= k; }
        g.save(); g.translate(D / 2 + sx, D / 2 + sy); if (out) { g.rotate(Math.atan2(sy, sx)); g.beginPath(); g.moveTo(10, 0); g.lineTo(-6, -8); g.lineTo(-6, 8); g.closePath(); } else { g.beginPath(); g.arc(0, 0, 6.5, 0, 7); }
        g.fillStyle = goal.route ? "#f2b01e" : "#e8d05a"; g.fill(); g.strokeStyle = "#2a2620"; g.lineWidth = 2; g.stroke(); g.restore();
        gl.style.display = "block"; gl.textContent = `${goal.label} · ${Math.round(dist)} m`; } }
    else gl.style.display = "none";
    // jij: pijl in het midden, wijst omhoog = jouw looprichting t.o.v. de kijkrichting
    { let a = (pl.rot || 0) - miniRot; g.save(); g.translate(D / 2, D / 2); g.rotate(Math.PI - a); g.beginPath(); g.moveTo(0, -9); g.lineTo(6.5, 7); g.lineTo(0, 3.5); g.lineTo(-6.5, 7); g.closePath(); g.fillStyle = "#b8231a"; g.fill(); g.strokeStyle = "#f6efdc"; g.lineWidth = 2; g.stroke(); g.restore(); }
    g.restore();
    // noorden op de rand
    const nx = -sn, ny = -c, k = (D / 2 - 10) / Math.max(Math.abs(nx), Math.abs(ny), 1e-3), ax = D / 2 + nx * k, ay = D / 2 + ny * k;
    g.beginPath(); g.arc(ax, ay, 7, 0, 7); g.fillStyle = "#2a2620"; g.fill(); g.fillStyle = "#f6efdc"; g.font = "700 10px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("N", ax, ay + 0.5);
    w.querySelector(".mstreet").textContent = streetAt(pl.x, pl.z);
  }
  setTimeout(miniTick, show ? 80 : 400);
}
export { spotHere, landmarkView, SH, spotView, runMini, mapBar, wayP, setWayP, walkThere, wayBtn, bindWay, MAP_FILTERS, planV, planFilter, planHits, planInfo, openPlan, closePlan, goAerial, planPaper, drawPlanNow, miniInfo, miniT, miniTick };
