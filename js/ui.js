// ===================== UI: balk, sheet/modal/toast, personen en gebouwen =====================
import { lifeIntro } from "./leven.js";
import { memHTML, avoids, warmTo } from "./geheugen.js";
import { assembleFile, srcTag } from "./onderzoek.js";
import { needText } from "./netcast.js";
import { houseTag } from "./passers.js";
import { skatMate } from "./weekend.js";
import { RANKS, BUILDINGS, CHAPTERS, INCIDENTS, LINKS, NEEDS, TRAITS, TURNS, WORKPLACES, applyEra, monthOf, turnIndex, vitaOf, liveGap, nextT } from "./data.js";
import { sfx, startRing, stopRing, unlock as unlockAudio } from "./audio.js";
import { dailyResult, openDaily, todayKey } from "./daily.js";
import { ARCHIVE, MEDALS, MODS, medals, unlockedMods } from "./meta.js";
import { boardHTML, boardOpen, boardThreads, tally } from "./archive.js";
import { codesHTML } from "./b26.js";
import { whereNow } from "./life.js";
import { syncCast, walkersNow } from "./residents.js";
import { streetIs } from "./streetlife.js";
import { SPOTS, spotOpen } from "./spots.js";
import { ERRANDS } from "./rpg.js";
import { LEVELS } from "./balance.js";
import { openDienstbuch, deskItems, explainMeters, fitSheet, moleBlock, personAdvice, showIntro, updateCoach } from "./dienstbuch.js";
import { INSIDE, IX, enterInterior, handbook, setIX } from "./interior.js";
import { imLabel, nextTreff, treffWhen } from "./net.js";
import { VLN, vlCanOpen, vlOf, vlStart, vlWhen, vlWhy } from "./vorlauf.js";
import { GONE, openKader, showHelp } from "./kartei.js";
import { landmarkView, mapBar, openPlan, planFilter, spotView, walkThere } from "./map.js";
import { dueQueue, mainPending, notYet, questMarks } from "./qengine.js";
import { residentFace, pioneer } from "./figs.js";   // G4
import { faceId, FACES } from "./faces.js";
import { ACT, EV_NEED, SEV_TAG, accuse, bestLever, chips, clueText, endTurn, ev, evScore, evidence, openEvent, recruitChance } from "./rules.js";
import { $, Bd, dayMk, imCap, ENDINGS, FRESH, INV, P, R, S, STATUS_L, bugCap, clamp, clearSave, completion, endings, esc, free, imCount, lifeRows, linksOf, load, medal, obj, points, pool, rank, save, setS, svc, trLabel, turn, twOf, world } from "./state.js";
import { TOD_L, envFor, newGame, resumeTurn } from "./turn.js";
import { clockLabel, clockOn, daysLeft, lastDay, navEndHTML, nextDated, questJump } from "./clock.js";
import { doErrand, interrogate } from "./wijk.js";
import { engaged } from "./scene.js";
import { dayCardBusy } from "./daycard.js";
import { weekReport } from "./weekrep.js";
import { diszCard, diszDue } from "./posten.js";
import { chapterFilm, filmBusy } from "./prolog.js";   // R1
import { soften } from "./woorden.js";   // V1: keuzes in woorden, het getal pas erna
import { isOpen } from "./opening.js";
import { bindOffRecord, freiCard, offRecordHTML } from "./frei.js";

// ===================== UI =====================
function bar10(v) { const n = Math.round(clamp(v) / 10); return `<span class="sus3 l10">${Array.from({ length: 10 }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</span>`; }
function bar(lbl, v, cls) { const seg = Math.round(v / 10); return `<div class="stat ${cls || ""}"><div class="sl"><span>${lbl}</span><b>${String(v).padStart(3, "0")}</b></div><div class="bar">${Array.from({ length: 10 }, (_, i) => `<i class="${i < seg ? "on" : ""}"></i>`).join("")}</div></div>`; }
// Bovenbalk: alles komt hier uit S; `syncTick` tekent hem opnieuw zodra de stand verandert, ook als een scherm vergeet refresh() te doen.
let lastHud = {}, hudRun = null, slipT = 0;
const DAYN = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };
// het strookje met de meters: ms = hoe lang het blijft hangen, 0 = weg
function hudSlip(ms) { clearTimeout(slipT); $("#hud").classList.toggle("slipon", ms > 0); if (ms > 0) slipT = setTimeout(() => $("#hud").classList.remove("slipon"), ms); }
function renderHud() {
  if (!S || !turn()) return;
  const T = turn(), civ = !!S.civ;
  document.body.classList.toggle("civ", civ);   // B4: 1992, geen dienst meer
  const meters = civ ? [["Conscience", S.geweten, "sc"], ["Family", S.gezin, "sg"]] : [["Favour", S.gunst, "sg"], ["Conscience", S.geweten, "sc"], ["Suspicion", S.dossier, "sd"]];
  const q = S.quota || { res: 0, ims: 0 }, n = imCount(), tile = (k, l, v, max, cls) => `<span class="${cls}" data-k="${k}">${l}<b>${v}/${max}</b></span>`;
  const [dt, pt] = clockOn() ? clockLabel().split(" · ") : [T.label, ""];
  // E3 · de bovenkant bestaat uit dingen: een scheurkalender, een schouderstuk en een strookje met de meters dat er alleen is als het nodig is
  const m = /^(?:([A-Za-z]+) )?(\d+)? ?([A-Za-z]+) (\d{4})$/.exec(dt) || [], RI = RANKS.findIndex(r => r.id === rank().id), pips = RI >= 3 ? RI - 2 : RI + 2;
  $("#hud").innerHTML = `<button class="cal date" id="calBtn" aria-label="${esc(dt)}${pt ? ", " + esc(pt) : ""}. Show the meters"><small>${esc(m[3] ? `${m[3]} ${m[4]}` : dt)}</small><b>${esc(m[2] || (m[3] || "").slice(0, 3))}</b><span>${esc(DAYN[m[1]] || (m[2] ? m[1] || "" : ""))}</span>${pt ? `<i>${esc(pt)}</i>` : ""}</button>
   <div class="slip"><div class="stats">${meters.map(([l, v, c]) => bar(l, Math.round(v), c)).join("")}</div>${civ ? "" : `<div class="mk">${!isOpen("mp") ? "" : tile("mk", "Manpower", S.mk, Math.max(S.mk, dayMk()), S.mk ? "" : "nil")}${tile("res", "Results", S.res, q.res, S.res >= q.res ? "ok" : "")}${tile("ims", "Informers", n, q.ims, n >= q.ims ? "ok" : "")}</div>`}</div>
   <button class="sb${civ ? " civ" : RI >= 3 ? " braid" : ""}" id="rkBtn" aria-label="${civ ? "ex-" : ""}${esc(rank().id)}">${civ ? "" : `<span class="pips p${pips}">${"<i></i>".repeat(pips)}</span>`}<small>${civ ? "ex-" : ""}${esc(rank().id)}</small>${!civ && points() > 0 ? `<b>+${points()}</b>` : ""}</button><button class="help" id="helpBtn" aria-label="Help">?</button>`;
  $("#helpBtn").onclick = showHelp; $("#rkBtn").onclick = () => openKader();
  $("#calBtn").onclick = () => { sfx.paper(); hudSlip($("#hud").classList.contains("slipon") ? 0 : 9000); };
  $("#hud .slip").onclick = explainMeters;
  const mpn = $("#sheetMp"); if (mpn) mpn.textContent = civ ? "" : `Manpower ${S.mk} of ${Math.max(S.mk, dayMk())}`;
  // wat veranderde: het verschil stijgt op naast de meter, de tegel licht op
  const now = { mk: S.mk, res: S.res, ims: n }; meters.forEach(m => now[m[2]] = Math.round(m[1]));
  const run = S.seed + ":" + civ + ":" + S.ch; if (hudRun !== run) { hudRun = run; lastHud = {}; }
  meters.forEach(([, , k]) => { const d = now[k] - lastHud[k]; if (!d) return; const e = $(`#hud .stat.${k}`); if (!e || !isFinite(d)) return; e.classList.add(d > 0 ? "pulseUp" : "pulseDown"); e.insertAdjacentHTML("beforeend", `<span class="dl${(k === "sd") === (d > 0) ? " bad" : ""}">${d > 0 ? "+" : "−"}${Math.abs(d)}</span>`); });
  ["mk", "res", "ims"].forEach(k => { if (lastHud[k] !== undefined && lastHud[k] !== now[k]) { const e = $(`#hud [data-k=${k}]`); if (e) e.classList.add("bump"); } });
  if (["mk", "res", "ims", ...meters.map(m => m[2])].some(k => lastHud[k] !== undefined && isFinite(lastHud[k]) && lastHud[k] !== now[k])) hudSlip(5200);
  now.part = pt; document.body.dataset.part = clockOn() ? S.day.part : "day"; if (pt && lastHud.part && lastHud.part !== pt) { const e = $("#hud .cal"); if (e) e.classList.add("bump"); }
  lastHud = now;
  const h = $("#hud").getBoundingClientRect().height; if (h) document.documentElement.style.setProperty("--hudH", Math.round(h) + "px");
}
// het horloge: de wijzers blijven staan (en draaien), alleen de tekst wisselt
function setNavEnd() { const e = $("#navEnd"); if (!e) return; if (!e.querySelector(".wt")) e.innerHTML = `<span class="wt"><i class="hh"></i><i class="mh"></i></span><span class="tx"></span>`; const h = navEndHTML(), t = e.querySelector(".tx"); if (t._h !== h) { t._h = h; t.innerHTML = h; } }
// Eén keer per 0,5 s: klopt wat er op het scherm staat nog met S? Zo niet, dan opnieuw tekenen.
let sig = "";
// één plek die beslist of de bel gaat: er is een telefoontje, je bent op kantoor en er loopt geen film, kaartje of titelscherm (elke 0,5 s nagekeken, zodat hij na een kaartje weer begint)
function bell() {
  const p = S && !S.over && world && dueQueue().some(q => ev(q).via === "telefoon");
  if (p && world.getMode() === "office" && !filmBusy() && !world.holding() && !engaged() && !$("#modal").classList.contains("open") && !$("#title").classList.contains("open")) startRing(); else stopRing();
}
const stateSig = () => S && turn() ? [S.seed, S.t, S.day && S.day.i, S.day && S.day.part, S.gunst, S.geweten, S.dossier, S.gezin, S.mk, S.res, S.quota && S.quota.res, S.quota && S.quota.ims, imCount(), S.rank, points(), S.queue.length, S.inbox.filter(i => !i.read).length, S.track, world && world.getMode(), Object.entries(S.quests || {}).map(([k, v]) => k + v.s + (v.done ? "x" : "")).join()].join("|") : "";
setInterval(() => {
  bell(); if (!S || S.over || !world || document.hidden) return;
  const n = stateSig(); if (n === sig) return; sig = n;
  renderHud(); updateCoach(); setNavEnd(); if (world.setMarks) world.setMarks(questMarks());
}, 500);
// de weekmelding wacht tot het scherm vrij is (geen gesprek, kaartje, Dienstbuch, dagovergang)
setInterval(() => { if (!S || S.over || !(S.weekDue || S.freiDue || diszDue()) || !world || document.hidden || engaged() || dayCardBusy() || $("#modal").classList.contains("open") || $("#sheet").classList.contains("open") || $("#title").classList.contains("open") || $("#kader").classList.contains("open")) return; if (diszDue()) return diszCard(); if (S.freiDue) return freiCard(); weekReport(); }, 700);
addEventListener("resize", () => { const h = $("#hud") && $("#hud").getBoundingClientRect().height; if (h) document.documentElement.style.setProperty("--hudH", Math.round(h) + "px"); });

function refresh() {
  if (S && turn()) applyEra(turn().ch);   // R4: namen van gebouwen per hoofdstuk (ook na laden)
  if (S && turn()) { const y = turn().y || 1976; document.body.dataset.era = y >= 1990 ? "1992" : y >= 1980 ? "1983" : y >= 1970 ? "1976" : "1961"; }   // UI v2: huid per tijdvak (alleen CSS)
  if (!S) return;
  const T = turn();
  renderHud();
  const unread = S.inbox.filter(i => !i.read).length;
  const pend = via => dueQueue().filter(q => ev(q).via === via).length;
  const phone = pend("telefoon");
  world.setRinging(phone > 0);
  bell();
  world.setOffice({ folders: unread + pend("dossier"), caseOpen: !!S.case, date: T.label.split(" ").slice(0, -1).join(" ").replace(/^\d+ /, m => m), month: String(T.y), badges: { telefoon: phone ? "!" : "", dossiers: (unread + pend("dossier")) || "", gezin: pend("gezin") ? "!" : "", onderzoek: S.case ? `${S.case.turns} mo.` : "", typemachine: "" } });
  const ims = {}; S.people.filter(p => p.status === "im").forEach(p => ims[p.home] = (ims[p.home] || 0) + 1);
  // R3b: wat de kaart van bovenaf toont hangt af van het filter (zelfde filters als het stadsplan)
  const f = planFilter, tod0 = envFor().tod, info = {}, spI = {}, spD = {};
  BUILDINGS.forEach(b => { let t = ""; if (S.bugs[b.id] && (!f || f === "bugs")) t += " "; if (ims[b.id] && (!f || f === "ims")) t += ` <b style="background:#2f5a8a">IM ${ims[b.id]}</b>`; const sus = S.people.filter(p => p.home === b.id && free(p) && !p.family && !p.secretIM && evidence(p)).length; if (sus && (!f || f === "sus")) t += ` <b>${sus} susp.</b>`; if (S.case && S.case.shown.includes("place") && S.case.home === b.id) t += " <b>!</b>"; if (f === "now") { const n = S.people.filter(p => (free(p) || p.status === "im") && !p.family && !p.secretIM && whereNow(p, tod0) === b.id).length; if (n) t += ` <b style="background:#2f6a1c">${n} here</b>`; } info[b.id] = t; });
  SPOTS.forEach(sp => { const k = "s:" + sp.id; if (!spotOpen(sp, S, T) || (f && f !== "fun" && f !== "now")) spD[k] = 1; if (f === "now") { const n = S.people.filter(p => (free(p) || p.status === "im") && !p.family && !p.secretIM && whereNow(p, tod0) === sp.id).length; if (n) spI[k] = ` <b>${n}</b>`; } });
  mapBar();
  const mo = monthOf(T); const env = envFor(); world.setSky(env);
  const gone = {}; S.people.forEach(p => { if (GONE.includes(p.status) && !(S.life && S.life.taken[p.id])) gone[p.home] = (gone[p.home] || 0) + 1; });
  world.setDistrict({ era: T.ch, key: T.key, spots: spI, spotsDim: spD, gone, planet: S.t >= turnIndex("1987-okt"), info, bugs: S.bugs, ims, winter: !!T.winter, finale: T.key === "1989-nov", year: T.y, festive: !S.civ && (mo === 5 || T.key === "1987-okt" || T.key === "1989-okt"), subbotnik: !S.civ && streetIs("subbotnik"), fdj: !S.civ && (mo === 5 || T.key === "1989-okt" || T.key === "1987-okt"), pioneers: !S.civ && mo === 6, queue: (S.buck || streetIs("delivery") ? 12 : 4) >> (env.weather === "rain" || env.tod === "night" ? 1 : 0), intershop: T.y >= 1984 && T.y < 1990 });
  world.setClip(S.clips && S.clips[T.key] || null);
  world.setNews((T.news.find(n => n[0] === "ND" || n[0] === "AK") || ["", "Plan fulfilled: our factories report record figures."])[1]);
  world.setPinboard({ cards: S.people.filter(p => !p.secretIM && Object.keys(p.known).length).length, threads: S.links.filter(l => l.found).length });
  if (walkTurn !== wKey()) assignWalkers();
  else walkMap.forEach(w => { const p = w && w.pid && P(w.pid); if (p) { w.name = p.status === "im" ? `IM „${p.code}“` : (Object.keys(p.known).length || p.pages >= 6) ? p.name : null; w.hot = p.status !== "im" && evidence(p); } });
  setNavEnd();
  if (world.setMarks) world.setMarks(questMarks().map(markFig));
  syncCast();
  const nb = $("#navDb"); if (nb) { const n = deskItems().length + S.inbox.filter(i => !i.read).length, mp = mainPending(); nb.innerHTML = `<span class="tx">${S.civ ? "Notebook" : "Dienstbuch"}</span>${(mp && !notYet(mp)) || n ? `<b>${n || "!"}</b>` : ""}`; }
  updateCoach();
}

// G4: wie bij een Vorgang op straat wacht, krijgt zijn eigen hoofd (op naam) en als Pionier het uniform
function markFig(m) {
  if (!m.fig) return m; const id = faceId(m.label || ""), pio = /\bPioneer\b/.test(m.label || "") && (m.fig === "fig_burger" || m.fig === "fig_burgeres");
  return { ...m, faceId: id && FACES[id] ? id : null, out: pio ? pioneer(S.ch, 3, m.fig) : null };
}
let walkTurn = -1, walkMap = []; function setWalkTurn(v) { walkTurn = v; }
// X1: voorbijgangers wisselen per dag en dagdeel
const wKey = () => S.day ? `${S.t}.${S.day.i}.${S.day.part}` : S.t;
// voorbijgangers koppelen aan bewoners: zelfde soort figuur, alleen wie vrij rondloopt
const FIGSEX = { fig_burger: "m", fig_arbeider: "m", fig_dominee: "m", fig_punk: "m", fig_burgeres: "f", fig_vrouw: "f" };
function assignWalkers() {
  walkTurn = wKey(); walkMap = [];
  // W1a: alleen wie volgens zijn dagritme ergens heen gaat (residents.js); wie het eerst vertrekt, komt het eerst aan de beurt
  const trips = new Map(walkersNow().map(x => [x.p.id, x.trip])), pool = S.people.filter(p => trips.has(p.id)).sort((a, b) => trips.get(a.id).delay - trips.get(b.id).delay);
  const used = new Set();
  for (let i = 0; i < 32; i++) {
    const fig = world.walkerFig(i); const sx = FIGSEX[fig];
    let p = null;
    if (fig === "fig_dominee") p = pool.find(q => q.id === "kuehn" && !used.has(q.id));
    else if (fig === "fig_punk") p = S.ch < 3 ? null : pool.find(q => q.traits.includes("punk") && !used.has(q.id)) || pool.find(q => q.sex === "m" && q.age < 30 && !used.has(q.id));
    else if (sx && used.size < 20) p = pool.find(q => q.sex === sx && !used.has(q.id) && (fig !== "fig_vrouw" || q.age > 45));
    if (p) used.add(p.id);
    walkMap[i] = p ? { pid: p.id, trip: trips.get(p.id), name: p.status === "im" ? `IM „${p.code}“` : (Object.keys(p.known).length || p.pages >= 6 || skatMate(p)) ? p.name : null, tag: houseTag(p), hot: p.status !== "im" && evidence(p), cold: avoids(p), warm: warmTo(p), face: fig === "fig_punk" ? null : residentFace(p, S.ch, { hat: world.walkerHat(i) }) } : { anon: fig === "fig_vopo" ? "vopo" : fig === "fig_stasi" ? "stasi" : fig === "fig_post" ? "post" : "anon" };
  }
  world.setWalkers(walkMap);
}

// ---------- sheet / modal / toast ----------
let stack = [];
function sheet(fn, push = true) {
  if (push) stack.push(fn); const el = $("#sheet"); if (!el.classList.contains("open")) sfx.folder(); else if (push) sfx.paper(); el.classList.add("open"); document.body.classList.add("sheet-open"); fitSheet();
  el.classList.remove("folder"); el.dataset.tab = ""; const inner = $("#sheetBody"); inner.innerHTML = ""; fn(inner); soften(inner); inner.scrollTop = 0; updateCoach();
  $("#sheetBack").style.visibility = stack.length > 1 ? "visible" : "hidden";
}
function closeSheet() { stack = []; $("#sheet").classList.remove("open", "folder"); document.body.classList.remove("sheet-open"); world.select(null); world.setKassette(false); updateCoach(); }
function back() { stack.pop(); const f = stack[stack.length - 1]; if (f) sheet(f, false); else closeSheet(); }
function sheetTop() { return stack[stack.length - 1]; }
function rerender() { const f = stack[stack.length - 1]; if (f) sheet(f, false); }
function resultSheet(html, e) {
  modal(`${html}${chips(e)}<button class="next" id="nx">OK</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); rerender(); });
}
function modal(html, mount, opt = {}) {
  stopRing();
  const m = $("#modal"); if (opt.kind !== "talk" && !m.classList.contains("open")) sfx.card(); m.className = "modal open" + (opt.wide ? " wide" : "") + (opt.kind ? " k-" + opt.kind : ""); m.dataset.lock = opt.lock ? "1" : "";
  m.style.zIndex = $("#title").classList.contains("open") ? "60" : "";   // boven het titelscherm (keuze hoofdstuk, voorwaarden)
  $("#modalCard").innerHTML = html; $("#modalCard").scrollTop = 0; if (mount) mount($("#modalCard")); soften($("#modalCard"));
}
function closeModal() { $("#modal").className = "modal"; if (world && world.holding()) world.act("phoneDown"); }
let flashT;
function flash(html) { const f = $("#flash"); f.innerHTML = html; f.classList.add("show"); clearTimeout(flashT); flashT = setTimeout(() => f.classList.remove("show"), 4500); f.onclick = () => f.classList.remove("show"); }
let toastT;
function toast(html, ms = 2600) { const t = $("#toast"); t.innerHTML = html; if (!t.classList.contains("show")) sfx.toast(); t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), ms); }

// ---------- schermen ----------
function personRow(p, extra = "") {
  const st = { im: `<span class="tag blue">IM „${esc(p.code)}“</span>`, gevangen: '<span class="tag grey">imprisoned</span>', zersetzt: '<span class="tag red">zersetzt</span>', gevlucht: '<span class="tag grey">fled</span>', uitgereisd: '<span class="tag grey">emigrated</span>' }[p.status] || "";
  const nk = Object.keys(p.known).length;
  return `<button class="row" data-pid="${p.id}"><span class="rn"><b>${esc(p.name)}</b> ${st}${S.taps[p.id] ? ' <span class="tag red">tapped</span>' : ""}<small>${esc(p.job)} · ${p.age}</small></span><span class="rp">${extra}<span>${p.pages}<small> pp.</small></span>${nk ? `<small>${nk} trait${nk > 1 ? "s" : ""}</small>` : ""}</span></button>`;
}
function bindRows(el) { el.querySelectorAll("[data-pid]").forEach(b => b.onclick = () => sheet(e => personView(e, P(b.dataset.pid)))); }

function hostility(p) {
  const ks = Object.keys(p.known).filter(t => TRAITS[t]); if (!ks.length) return "unknown";
  const s = ks.reduce((a, t) => a + (TRAITS[t].dis || 0), 0);
  return s >= 35 ? "high" : s >= 15 ? "medium" : s > 0 ? "low" : "no signs";
}
function personView(el, p) {
  const b = Bd(p.home); const work = p.work ? WORKPLACES[p.work].name : "—";
  const known = Object.entries(p.known).map(([t, k]) => `<li>${esc(trLabel(t))}${TRAITS[t] && TRAITS[t].law ? ` <span class="tag sev${TRAITS[t].sev || 0}" title="${esc(TRAITS[t].law)}">${TRAITS[t].sev ? SEV_TAG[TRAITS[t].sev] + " · " + esc(TRAITS[t].law.split(":")[0]) : "no crime"}</span>` : ""} ${srcTag(k)}</li>`).join("") || "<li class='muted'>Nothing yet.</li>";
  const pct = completion(p), lk = linksOf(p), lkF = lk.filter(l => l.found);
  const linkHTML = `<div class="kicker">Connections <small class="muted">· ${lkF.length} of ${lk.length}</small></div>${lkF.length ? `<ul class="traits">${lkF.map(l => { const o = P(l.a === p.id ? l.b : l.a); return `<li><span class="thr" style="background:${LINKS[l.k].col}"></span>${l.a === p.id ? "" : esc(o.name) + " "}${esc(LINKS[l.k].l)}${l.a === p.id ? " " + `<a data-pid="${o.id}">${esc(o.name)}</a>` : " " + esc(p.fn)}</li>`; }).join("")}</ul>` : `<p class="muted small">${lk.length ? `${lk.length} hidden thread${lk.length > 1 ? "s" : ""} to someone else. Confirm traits to find out who.` : "No known ties to other residents."}</p>`}`;
  const r = rank(); const info = [], hard = [];
  const can = free(p) || p.status === "im";
  const btn = (arr, k, l, cost, dis, why) => arr.push(`<button class="act" data-a="${k}" ${dis ? "disabled" : ""}><b>${l} <em>${cost ? cost + " MP" : "free"}</em></b>${dis && why ? `<span>${why}</span>` : ""}</button>`);
  if (can) {
    btn(info, "observe", "Observe", 1, S.mk < 1, "Find out what they hide.");
    if (p.status !== "im") btn(info, "post", "Check post", 1, S.mk < 1, "Abteilung M reads their letters.");
  }
  if (free(p) && p.status === "vrij") {
    btn(hard, "warn", "Warn", 1, S.mk < 1, "Scare them. Less defiant.");
    btn(hard, "verhoor", "Interrogate", 2, S.mk < 2 || p.pages < 10 || S.used["v" + p.id], S.used["v" + p.id] ? "Done this month." : p.pages < 10 ? `Needs 10 pages (${p.pages}).` : "");
    btn(hard, "arrest", "Arrest", 2, S.mk < 2 || !evidence(p), evidence(p) ? "" : `Evidence ${evScore(p)}/${EV_NEED}.`);
  }
  const levs = Object.keys(p.known).filter(t => TRAITS[t] && TRAITS[t].lev);
  const recruitable = p.status === "vrij" && !p.family && !p.secretIM;
  let caseBox = "";
  if (S.case && free(p)) {
    const c = S.case; const tw = twOf(p); const twKnown = tw && p.known[tw] && p.known[tw].s === "zeker";
    const m = k => k === "tw" ? (twKnown ? (tw === c.tw ? "✓" : "✗") : "?") : k === "paper" ? (p.work === c.work ? "✓" : "✗") : (p.home === c.home ? "✓" : "✗");
    caseBox = `<div class="box red"><div class="kicker">Open case: ${esc(INCIDENTS[c.tmpl].t)}</div>${c.shown.map(k => `<div class="clue">${m(k)} ${esc(clueText(c, k))}</div>`).join("")}${c.geur[p.id] !== undefined ? `<div class="clue">${c.geur[p.id] ? "✓ Scent sample: the dog reacted" : "✗ Scent sample: no reaction"}</div>` : ""}
     <div class="acts"><button class="act danger" data-a="accuse"><b>File it</b><span>Kessler reads it, then the case is closed</span></button></div></div>`;
  }
  let imBox = "";
  if (p.status === "im") {
    const rel = p.known.dubbel ? "Double agent exposed" : p.lies ? `Low: ${p.lies} lie${p.lies > 1 ? "s" : ""} caught` : "Unknown (check reports by observing, or cross-check at a Treff)";
    const targets = S.people.filter(q => q !== p && free(q) && (q.home === p.home || (q.work && q.work === p.work)));
    imBox = `<div class="box blue"><div class="kicker">Informer „${esc(p.code)}“</div><div class="clue">Reliability: ${esc(rel)}</div><div class="clue">Loyalty: ${bar10(p.loyal || 0)} · Wants: ${esc(NEEDS[p.need] || needText(p.need) || "nothing you know of")}</div>${liveGap(p.lastTreff ?? S.t, S.t) > 2 ? `<div class="clue red">No Treff for ${S.t - p.lastTreff} months. Loyalty is dropping.</div>` : ""}${p.assign ? `<div class="clue">Assignment: ${esc(P(p.assign).name)}</div>` : ""}
      <label class="sel">Give an assignment (1 MP): <select id="assignSel"><option value="">— choose a neighbour or colleague —</option>${targets.map(q => `<option value="${q.id}">${esc(q.name)}</option>`).join("")}</select></label>
      <div class="clue">Next Treff: ${nextTreff(p) ? esc(treffWhen(nextTreff(p))) : "none planned this month"}</div><div class="acts"><button class="act" data-a="treff"><b>Network</b><span>${esc(imLabel(p))} in your Dienstbuch</span></button><button class="act" data-a="drop"><b>Drop</b><span>0 MP</span></button></div></div>`;
  }
  const er = S.errands.find(x => x.pid === p.id);
  const erBox = er ? (() => { const E = ERRANDS[er.k], ok = E.need ? (S.inv[E.need] || 0) > 0 : S.mk >= (E.mp || 0); return `<div class="box"><div class="kicker">Favour asked · ${liveGap(S.t, er.due) + 1} month${er.due > S.t ? "s" : ""} left</div><div class="clue">${esc(E.ask)}</div><div class="acts one"><button class="act" data-a="errand" ${ok ? "" : "disabled"}><b>${esc(E.t)} <em>${E.need ? `1×` : `${E.mp} MP`}</em></b><span>${E.need ? `Costs 1 ${esc(INV[E.need][0])} (you have ${S.inv[E.need] || 0}). ` : ""}${ok ? "Do it. They will owe you: easier to recruit, and the district hears about it." : E.need ? `You have no ${esc(INV[E.need][0])}.` : "Not enough manpower."}</span></button></div></div>`; })() : "";
  const sh = $("#sheet"); sh.classList.add("folder"); sh.dataset.tab = `${p.ln || p.fn} · ${4000 + S.people.indexOf(p) * 37}/85`;
  const stamp = p.complete ? "VOLLSTÄNDIG" : p.status === "vrij" ? "" : (STATUS_L[p.status] || p.status).toUpperCase();
  el.innerHTML = `<div class="fhead"><div class="foto ${p.sex}"><i></i><small>${4000 + S.people.indexOf(p) * 37}</small></div>
   <div class="fid"><h2>${esc(p.name)}</h2><div class="who">${esc(p.job)}, ${p.age}</div>
   <dl><dt>Lives</dt><dd><a data-b="${b.id}">${esc(b.name)}</a></dd><dt>Works</dt><dd>${p.work && Bd(p.work) ? `<a data-b="${p.work}">${esc(work)}</a>` : esc(work)}</dd><dt>Attitude</dt><dd>${hostility(p)}</dd>${p.secretIM ? "" : `<dt>File</dt><dd><span class="cbar"><i style="width:${pct}%"></i></span> ${pct}%</dd>`}</dl></div>
   ${stamp ? `<div class="fstamp">${esc(stamp)}</div>` : ""}</div>
   <div class="vita">${esc(vitaOf(p))}</div>
   ${(() => { const r = lifeRows(p); return r ? `<details class="ibt fold"><summary><span>Daily life</span></summary><dl class="lifebox">${r}</dl></details>` : ""; })()}
   ${p.secretIM ? `<div class="fstamp big">GESPERRT</div>` : ""}
   <div class="advice">${personAdvice(p)}</div>
   ${erBox}${caseBox}${imBox}
   <div class="kicker">Findings</div><ul class="traits">${known}</ul>
   ${S.civ || p.secretIM || !(info.length + hard.length) ? "" : `<div class="kicker">Actions</div><div class="acts">${[...info, ...hard].join("")}</div>`}
   ${recruitable && !S.civ && clockOn() ? (() => { const v = vlOf(p); return `<div class="kicker">Make an informer <small class="muted">· ${imCount()}/${imCap()}</small></div>${v ? `<div class="clue">${esc(VLN())} open · next: ${esc(v.st === "auf" ? "Aufklärung" : v.st === "kontakt" ? "Kontaktgespräch" : "Werbung")}, ${esc(vlWhen(v))}</div>` : `<div class="acts one"><button class="act" data-a="vorlauf" ${vlCanOpen(p) ? "" : "disabled"}><b>Open a ${esc(VLN())}</b><span>${esc(vlWhy(p) || "Find out who they are, talk to them under a pretext, then ask. Takes days, not minutes.")}</span></button></div>`}`; })() : ""}
   ${recruitable && !S.civ && !clockOn() ? (() => { const how = bestLever(p); const pct = Math.round(recruitChance(p, how) * 100); return `<div class="kicker">Make an informer <small class="muted">· ${imCount()}/${imCap()}</small></div><div class="acts one"><button class="act" data-a="recruit" data-h="${how}" ${S.mk < 1 || imCount() >= imCap() ? "disabled" : ""}><b>Recruit as IM <em>1 MP · ${pct}% chance</em></b><span>${how !== "gunst" ? `Leverage: ${esc(trLabel(how).toLowerCase())}.` : "No leverage yet."}</span></button></div>`; })() : ""}
   ${p.secretIM ? "" : `<details class="ibt fold"><summary><span>Connections</span><small>${lkF.length}/${lk.length}</small></summary>${linkHTML.replace(/^<div class="kicker">.*?<\/div>/, "")}</details>`}
   ${memHTML(p)}
   ${offRecordHTML(p)}
   ${p.log.length ? `<details class="ibt fold"><summary><span>Notes</span><small>${p.log.length}</small></summary><ul class="log">${p.log.slice(-6).reverse().map(l => `<li>${esc(l)}</li>`).join("")}</ul></details>` : ""}`;
  el.querySelectorAll("[data-b]").forEach(a => a.onclick = () => openBuilding(a.dataset.b));
  el.querySelectorAll("ul.traits a[data-pid]").forEach(a => a.onclick = () => sheet(e => personView(e, P(a.dataset.pid))));
  bindOffRecord(el, p, () => sheet(e => personView(e, p)));
  el.querySelectorAll("button.act[data-a]").forEach(bt => bt.onclick = () => {
    const a = bt.dataset.a;
    if (a === "accuse") return assembleFile(p, q => { closeSheet(); accuse(q); });   // spoor A · B1: eerst de map
    if ((p.role === "mole" || p.haxx) && ["warn", "verhoor", "arrest", "zersetzung", "recruit", "accuse"].includes(a)) return moleBlock(p);
    if (a === "recruit") return ACT.recruit(p, bt.dataset.h);
    if (a === "vorlauf") { closeSheet(); return vlStart(p); }   // X2b
    if (a === "drop") return ACT.drop(p);
    if (a === "treff") return openDienstbuch("net");
    if (a === "errand") return doErrand(p);
    if (a === "verhoor") return interrogate(p);
    ACT[a](p);
  });
  const sel = el.querySelector("#assignSel"); if (sel) sel.onchange = () => { if (sel.value) ACT.assign(p, P(sel.value)); };
}

function openBuilding(id) {
  if (id === "booth" || id === "litfass") { return enterInterior(id); }
  if (id.startsWith("s:")) return spotView(id.slice(2));
  if (id.startsWith("l:")) return landmarkView(id.slice(2));
  world.select(id); if (world.getMode() === "district") world.focus(id); sheet(el => buildingView(el, id));
}
function buildingView(el, id) {
  const b = Bd(id);
  if (id === "mfs" && !S.civ) { el.innerHTML = `<h2>${esc(b.name)}</h2><p class="who">${esc(b.desc)}</p><button class="next" id="go">To your office</button>`; el.querySelector("#go").onclick = () => { closeSheet(); setMode("office"); }; return; }
  const res = S.people.filter(p => p.home === id), wrk = S.people.filter(p => p.work === id);
  const r = rank();
  const inside = INSIDE[id] && !(IX && IX.bid === id);
  el.innerHTML = `<div class="kicker">${b.res ? "Residential" : "Workplace"}</div><h2>${esc(b.name)}</h2><p class="who">${esc(b.desc)}</p>
    ${inside ? `<div class="acts one"><button class="act in" id="goIn"><b>${b.res ? "Into the stairwell" : "Go inside"} <em>free</em></b><span>${S.civ ? { kollwitz: "Letterboxes, and your own flat.", lychener: "The stairwell. Third floor left has new tenants.", greif: "Letterboxes, and the lift.", dimi: "Letterboxes, and thin walls.", cafe: "A beer, and the notice board.", konsum: "The shelves are full now." }[id] : { kollwitz: "Letterboxes, the Hausbuch, your own flat.", lychener: "The Hausbuch, and the Konspirative Wohnung „Linde“ on the third floor.", greif: "Letterboxes, the Hausbuch, the lift.", dimi: "Letterboxes, the Hausbuch, thin walls.", cafe: "Listen in at the tables. Talk to the barman.", konsum: "Queues, gossip and Bückware under the counter." }[id]}</span></button></div>` : ""}
    ${S.civ ? "" : `<div class="acts one"><button class="act ${S.bugs[id] ? "danger" : ""}" id="bugBtn" ${!S.bugs[id] && (S.mk < 2 || pool() >= bugCap()) ? "disabled" : ""}><b>${S.bugs[id] ? "Remove bugs" : "Order bugs"}</b><span>${S.bugs[id] ? "frees the equipment" : `2 MP · Abteilung 26 installs them · transcripts every month · ${pool()}/${bugCap()} in use`}</span></button></div>`}
    ${(() => { const tod = envFor().tod; const here = S.people.filter(p => (free(p) || p.status === "im") && !p.family && whereNow(p, tod) === id && (p.pages >= 5 || p.status === "im" || p.home === id || p.work === id)); return here.length ? `<div class="kicker">Here now <small class="muted">· ${esc(TOD_L[tod].toLowerCase())}</small></div>${here.map(p => personRow(p)).join("")}` : ""; })()}
    ${(() => { const g = res.filter(p => GONE.includes(p.status)); return b.res && g.length ? `<p class="note">${g.length} flat${g.length > 1 ? "s" : ""} with a paper seal on the door or a new name in the Hausbuch: ${g.map(p => esc(p.name)).join(", ")}.</p>` : ""; })()}
    ${res.length ? `<div class="kicker">Residents</div>${res.map(p => personRow(p)).join("")}` : ""}
    ${wrk.length ? `<div class="kicker">Works here</div>${wrk.map(p => personRow(p)).join("")}` : ""}`;
  if (!world.walking()) { const wb = document.createElement("div"); wb.className = "acts one"; wb.innerHTML = `<button class="act" id="wayB"><b>Walk there <em>free</em></b><span>Street level, with a beacon over the door.</span></button>`; (el.querySelector(".acts") || el.querySelector(".who")).after(wb); wb.querySelector("#wayB").onclick = () => walkThere(b.x * 9.5, b.z * 9.5 + 3.4, b.name); }
  const bb = el.querySelector("#bugBtn"); if (bb) bb.onclick = () => ACT.bug(id);
  const gi = el.querySelector("#goIn"); if (gi) gi.onclick = () => enterInterior(INSIDE[id], id);
  bindRows(el);
}

function setMode(m) {
  setIX(null); world.setMode(m); document.body.dataset.mode = m; if (m !== "office") stopRing(); else refresh();
  $("#navOffice").classList.toggle("on", m === "office"); $("#navWijk").classList.toggle("on", m === "district");
  if (m === "district" && S && !S.flags._wijkHint) { S.flags._wijkHint = true; toast("Drag to look around. Tap a building to see who lives or works there."); }
  updateCoach();
}

function archiveView() {
  const f = endings(), ms = medals();
  modal(`<div class="kicker">Archive · Stasi Records Agency</div><h1>Archive</h1>
    <div class="kicker">Endings · ${f.length} of ${Object.keys(ENDINGS).length}</div><ul class="traits">${Object.entries(ENDINGS).map(([k, v]) => `<li class="${f.includes(k) ? "" : "muted"}">${f.includes(k) ? esc(v) : "???"}</li>`).join("")}</ul>
    ${codesHTML()}
    <div class="kicker">Documents · one per ending found</div>${ARCHIVE.map(([t, d], i) => i < f.length ? `<details class="rule"><summary><span class="rk dt">No. ${i + 1}</span>${esc(t)}</summary><p>${esc(d)}</p></details>` : `<div class="rule locked">No. ${i + 1} · sealed</div>`).join("")}
    <div class="kicker">Decorations · ${ms.length} of ${Object.keys(MEDALS).length}</div><div class="medals">${Object.entries(MEDALS).map(([k, m]) => `<div class="md${ms.includes(k) ? "" : " off"}"><i style="background:${m.col}"></i><b>${ms.includes(k) ? esc(m.t) : "???"}</b><small>${esc(m.d)}</small></div>`).join("")}</div>
    <div class="kicker">Conditions for a new game</div><ul class="traits">${Object.values(MODS).map(m => `<li class="${f.length >= m.need ? "" : "muted"}"><b>${esc(m.t)}</b>: ${esc(m.d)} ${f.length >= m.need ? "" : `(after ${m.need} ending${m.need > 1 ? "s" : ""})`}</li>`).join("")}</ul>
    <button class="next" id="nx">Close</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); }, { wide: true });
}
function boardView() {   // L2 · het bord met waarheden over alle levens heen
  sfx.paper(); modal(boardHTML(), m => { boardThreads(m); m.querySelector("#nx").onclick = () => closeModal(); }, { wide: true, kind: "bord" });
}
function showTitle() {
  const sv = load(); const f = endings();
  $("#title").classList.add("open"); document.body.classList.add("title-open");
  $("#title").classList.add("v3"); $("#title").innerHTML = `<div class="tcard"><div class="kicker">East Berlin · 1961–1992</div>
   <h1 class="logo">AKTE<span>.</span></h1><div class="sub">A Stasi simulator</div>
   <p>You are a Stasi officer in Prenzlauer Berg. From the night the Wall goes up to the night it falls, and then the day everybody reads the files.</p>
   ${sv && !sv.over && TURNS[sv.t] ? `<button class="next" id="cont">Continue · ${esc(TURNS[sv.t].label)}</button>` : ""}<button class="next${sv && !sv.over ? " ghost" : ""}" id="ng">New game</button>
   <div class="trow"><button class="next ghost" id="dly">Daily Akte${dailyResult(todayKey()) ? " ✓" : ""}</button>${boardOpen() ? `<button class="next ghost" id="brd">The board</button>` : ""}<button class="next ghost" id="arc">Archive</button><button class="next ghost" id="hbk">Handbook</button></div>
   <p class="muted small">Endings found: ${tally().ends}/${tally().endsN} · truths ${tally().truths}/${tally().truthsN} · decorations ${medals().length}/${Object.keys(MEDALS).length} · fictional people, real history</p></div>`;
  // Nieuw spel = echt helemaal nieuw: save wissen; was er deze sessie al gespeeld, dan de pagina schoon herladen
  // (3D-wereld, open schermen, losse variabelen) en daarna direct starten (zie FRESH in boot()).
  const start = (mods, o = {}) => {
    clearSave();
    if (S) { try { sessionStorage.setItem(FRESH, JSON.stringify({ mods, ch: startCh, ...o })); } catch (e) { } location.reload(); return; }
    $("#title").classList.remove("open"); document.body.classList.remove("title-open"); newGame(mods, startCh, o); save(); const go = () => { setMode(S.civ ? "district" : "office"); lifeIntro(showIntro); }; if (o.free) go(); else chapterFilm(startCh, go);
  };
  const startCh = 1;   // je begint altijd bij Akte I (wens Sam 6 dec); de oude hoofdstukkeuze is weg
  // Q9: eerst hoe zwaar, dan met of zonder de hoofdlijn; de voorwaarden uit het archief blijven eronder staan
  const pickNew = () => {
    unlockAudio(); const um = unlockedMods(), sel = new Set(); let lv = "service", free = false;
    const pick = (id, on, t, d, dis) => `<button class="ch pick${on ? " on" : ""}" ${id} aria-pressed="${on}"${dis ? " disabled" : ""}><b>${esc(t)}</b><span>${esc(d)}</span></button>`;
    const html = () => `<div class="kicker">New game</div><h1>Your posting</h1>
      <div class="kicker dbsec">Difficulty</div><div class="choices">${Object.entries(LEVELS).map(([k, L]) => pick(`data-lv="${k}"`, lv === k, L.t, L.d)).join("")}</div><p class="note">You can change this later under Help.</p>
      <div class="kicker dbsec">Mode</div><div class="choices">${pick('data-fr="0"', !free, "The story", "Your brother, and one night in 1962 that follows you for thirty years, as far as the reading room.")}${pick('data-fr="1"', free, "Free service", "No main story. The district, your informers, the side jobs and the calendar of history, until the Wall opens.")}</div>
      ${um.length ? `<div class="kicker dbsec">Conditions</div><div class="choices">${Object.entries(MODS).map(([k, m]) => pick(`data-m="${k}"`, sel.has(k), m.t, um.includes(k) ? m.d : `Unlocks after ${m.need} ending${m.need > 1 ? "s" : ""}.`, !um.includes(k))).join("")}</div>` : ""}
      <button class="next" id="go">Start</button><button class="next ghost" id="no">Back</button>`;
    const bind = m => {
      const again = () => { const y = m.scrollTop; sfx.click(); m.innerHTML = html(); bind(m); m.scrollTop = y; };
      m.querySelectorAll("[data-lv]").forEach(b => b.onclick = () => { lv = b.dataset.lv; again(); });
      m.querySelectorAll("[data-fr]").forEach(b => b.onclick = () => { free = b.dataset.fr === "1"; again(); });
      m.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { const k = b.dataset.m; sel.has(k) ? sel.delete(k) : sel.add(k); again(); });
      m.querySelector("#go").onclick = () => { closeModal(); start([...sel], { lv, free }); }; m.querySelector("#no").onclick = closeModal;
    };
    modal(html(), bind, { lock: true });
  };
  $("#ng").onclick = () => {
    if (!(sv && !sv.over && TURNS[sv.t])) return pickNew();
    unlockAudio();
    modal(`<div class="kicker">New game</div><h1>Start over?</h1><div class="result">Your current game (${esc(TURNS[sv.t].label)}) will be deleted for good. Endings, archive and decorations stay.</div><button class="next" id="yes">Delete and start a new game</button><button class="next ghost" id="no">Keep my game</button>`,
      m => { m.querySelector("#yes").onclick = () => { closeModal(); pickNew(); }; m.querySelector("#no").onclick = closeModal; });
  };
  $("#dly").onclick = () => { unlockAudio(); openDaily({ modal, closeModal, toast, sfx, esc, twLabel: t => TRAITS[t].l }, () => { if (dailyResult(todayKey()) && dailyResult(todayKey()).ok) medal("daily"); showTitle(); }); };
  $("#arc").onclick = archiveView; { const b = $("#brd"); if (b) b.onclick = boardView; }
  $("#hbk").onclick = () => handbook("regels");
  const c = $("#cont"); if (c) c.onclick = () => { unlockAudio(); setS(sv); $("#title").classList.remove("open"); document.body.classList.remove("title-open"); if (!S.service) { S.service = []; svc("start", "Assigned to the Kreisdienststelle Prenzlauer Berg."); } setMode(S.civ ? "district" : "office"); refresh(); lifeIntro(() => { if (!resumeTurn()) toast(S.civ ? `<b>${esc(turn().label)}</b>` : `<b>${esc(turn().label)}</b> · ${S.mk} manpower`); }); };
}


// keuze: wijk als kaart (overzicht) of in 3D lopen; laatste keuze wordt onthouden
const VIEW_KEY = "akte-view";
function viewPref() { try { return localStorage.getItem(VIEW_KEY) || "walk"; } catch (e) { return "walk"; } }
function chooseView(v) { try { localStorage.setItem(VIEW_KEY, v); } catch (e) {} $("#viewPick").classList.remove("open"); world.setWalking(v === "walk" || v === "map"); setMode("district"); if (v === "map") openPlan(); }
function viewChooser() {
  let el = $("#viewPick");
  if (!el) { el = document.createElement("div"); el.id = "viewPick"; document.body.appendChild(el); el.addEventListener("click", e => { if (e.target === el) el.classList.remove("open"); }); }
  const pref = viewPref();
  el.innerHTML = `<div class="vp"><div class="kicker">District</div>
    <button class="vbtn${pref === "map" ? " on" : ""}" data-v="map"><b>Stadtplan</b><span>The district map. Streets, buildings, what you know. Tap to open.</span></button>
    <button class="vbtn${pref === "walk" ? " on" : ""}" data-v="walk"><b>3D · Walk</b><span>Street level. Walk the district yourself.</span></button></div>`;
  el.querySelectorAll("[data-v]").forEach(b => b.onclick = () => { sfx.click(); chooseView(b.dataset.v); });
  el.classList.add("open");
}
function confirmEnd() {
  if (!S || S.over) return;
  { const w = dueQueue(); if (w.length) { toast("Deal with the waiting matters first."); return openEvent(w[0]); } }
  { const f = nextDated(); if (f) { closeSheet(); questJump(f); save(); return refresh(); } }   // de maand is pas om als alles wat moest gebeuren, gebeurd is
  if (S.civ) return modal(`<h1>Let the month go?</h1><div class="result">${clockOn() && !lastDay() ? `${daysLeft()} more day${daysLeft() > 1 ? "s" : ""} that matter${daysLeft() > 1 ? "" : "s"} this month. ${daysLeft() > 1 ? "They pass" : "It passes"} without you.\n\n` : ""}Next comes <b>${esc((TURNS[nextT(S.t)] || turn()).label)}</b>.</div>
   <div class="choices"><button class="ch" id="y"><b>Let it go</b></button><button class="ch" id="n"><b>Not yet</b></button></div>`,
    m => { m.querySelector("#y").onclick = () => { closeModal(); closeSheet(); endTurn(); }; m.querySelector("#n").onclick = closeModal; });
  modal(`<h1>End the month?</h1><div class="result">${clockOn() && !lastDay() ? `${daysLeft()} more day${daysLeft() > 1 ? "s" : ""} that matter${daysLeft() > 1 ? "" : "s"} this month. ${daysLeft() > 1 ? "They pass" : "It passes"} without you.\n\n` : ""}Next comes <b>${esc((TURNS[nextT(S.t)] || turn()).label)}</b>.${S.case ? `\n\nThe case runs for ${S.case.turns} more month${S.case.turns > 1 ? "s" : ""}.${S.case.turns === 1 ? " After that it is too late." : ""}` : ""}${turn().review ? "\n\nThe annual assessment follows." : ""}</div>
   <div class="choices"><button class="ch" id="y"><b>Type the monthly report</b></button><button class="ch" id="n"><b>Not yet</b></button></div>`,
    m => { m.querySelector("#y").onclick = () => { closeModal(); closeSheet(); if (S.queue.length) return endTurn(); world.act("type", endTurn); }; m.querySelector("#n").onclick = closeModal; });
}

export { sheetTop, bar10, bar, refresh, walkTurn, walkMap, setWalkTurn, FIGSEX, assignWalkers, stack, sheet, closeSheet, back, rerender, resultSheet, modal, closeModal, flashT, flash, toastT, toast, personRow, bindRows, hostility, personView, openBuilding, buildingView, setMode, archiveView, showTitle, VIEW_KEY, viewPref, chooseView, viewChooser, confirmEnd };
