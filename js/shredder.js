// Q4a · De shredder van 9 november 1989 (Q34-OPZET.md)
// Mappen op tafel, één Reißwolf met een hittebalk. Echte klok: 90 s = 23.40–00.40.
// Dikte = tijd; foto's laten hem vastlopen (tikken om los te trekken); te heet = 10 s stil (dan met de hand scheuren).
// Zonder klok (*Simple missions* of de test-bot): de oude keuzelijst, nu met dezelfde mappen.
// Uitkomst: S.shredded (ids, "own", "list89", "box"), S.torn (met de hand gescheurd), p.shred89 bij IM's,
// S.tunnel.folder89 = "shred" als de doos er nog lag, S.tunnel.list89.shred. Gevolgen in 1992: netcast.files92, ending.js, own92.
import { P, R, S, STATUS_L, esc, save } from "./state.js";
import { closeModal, modal, refresh } from "./ui.js";
import { simpleMissions } from "./ops.js";
import { sfx } from "./audio.js";

const SECS = 90, STALL = 10, JAM_TAPS = 3;
const clockOff = () => simpleMissions() || navigator.webdriver;
const speed = () => globalThis.__shredSpeed || 1;   // alleen voor de test
const hhmm = f => { const m = 40 + Math.min(60, Math.floor(f * 60)); return m >= 60 ? `00:${String(m - 60).padStart(2, "0")}` : `23:${m}`; };
const isIM = p => p.status === "im" || p.exIM || p.imEnd || ((S.net && S.net.ever) || []).includes(p.id);

// de stapel op tafel
function folders() {
  const F = [];
  // je Kaderakte ligt bij de Kaderabteilung van de Bezirksverwaltung (historicus); hier ligt alleen wat Kessler over jou bijhoudt
  F.push({ id: "own", name: "Kessler's folder on you", sub: `${S.ownLog.length} notes on your conduct · your personnel file is at the Bezirksverwaltung`, pages: 12 + S.ownLog.length * 2 });
  const ims = S.people.filter(isIM).sort((a, b) => (b.id === "heider") - (a.id === "heider") || (b.pages || 0) - (a.pages || 0)).slice(0, 4);
  ims.forEach(p => F.push({ id: p.id, im: true, name: `IM „${p.exIM || p.code}“`, sub: `${p.name} · ${p.status === "im" ? "active" : "former"}`, pages: Math.max(15, p.pages || 0) }));
  const L = (S.tunnel || {}).list89;
  if (L && L.by !== "none") F.push({ id: "list89", name: "The list of 7 October", sub: `${L.took.length} name${L.took.length === 1 ? "" : "s"}, in your hand${L.by === "fuchs" ? " (Fuchs's, signed by you)" : ""}`, pages: 4 });
  if ((S.tunnel || {}).folder89 === "archive") F.push({ id: "box", name: "Box 1977/0412", sub: "Your report of 1962", pages: 30, photos: true });
  S.people.filter(p => !p.secretIM && !isIM(p) && p.pages >= 8).sort((a, b) => b.pages - a.pages).slice(0, 5)
    .forEach(p => F.push({ id: p.id, name: p.name, sub: `${p.pages} pages · ${STATUS_L[p.status] || ""}`, pages: p.pages, photos: p.pages >= 25 }));
  F.forEach(f => f.secs = (2 + f.pages / 8) * (S.flags.sorted ? 0.7 : 1));
  return F;
}

// ---------- de werktafel ----------
function shredDesk(mode, done) {
  const F = folders();
  if (mode === "walk") return byColleagues(F, done);
  if (clockOff()) return picker(F, done);
  const st = { t: 0, heat: 0, stall: 0, cur: null, prog: 0, jam: 0, jammed: false, done: new Set(), torn: new Set(), over: false, last: Date.now() };
  modal(`<div class="stamp">VERNICHTEN</div><div class="kicker">9 November 1989 · <b id="shClk">23:40</b> · Kreisdienststelle, your office</div>
    <h1>The shredder</h1>
    <div class="result">The shredders have been running since Monday. Tonight nobody pretends otherwise. Kessler, in the door: ‘Everything with names in it.’ One machine, one sack at a time. It runs hot. Photographs jam it.</div>
    <div class="shbar"><span>Heat</span><i><b id="shHeat"></b></i></div>
    <div class="shbar"><span id="shName">—</span><i><b id="shProg" class="g"></b></i></div>
    <div id="shAct" class="shact"></div>
    <div class="choices" id="shList"></div>
    <button class="next" id="shStop">That's enough</button>`, m => {
    m.querySelector("#shStop").onclick = () => end(false);
    m.querySelector("#shList").onclick = ev => { const b = ev.target.closest("[data-f]"); if (!b || st.cur || st.over) return; const f = F.find(x => x.id === b.dataset.f); if (!f || st.done.has(f.id)) return;
      st.cur = f; st.prog = 0; st.jam = 0; st.jammed = false; sfx.paper(); draw(); };
    m.querySelector("#shAct").onclick = ev => { const b = ev.target.closest("[data-a]"); if (!b || st.over) return;
      if (b.dataset.a === "jam") { st.jam++; sfx.paper(); if (st.jam >= JAM_TAPS) { st.jammed = false; st.cur.jamDone = true; } }
      if (b.dataset.a === "tear" && st.cur) { st.prog += 0.06; st.torn.add(st.cur.id); sfx.paper(); if (st.prog >= 1) finishCur(); }
      draw(); };
  }, { lock: true });
  const finishCur = () => { st.done.add(st.cur.id); st.cur = null; st.prog = 0; sfx.type(6); };
  const draw = () => {
    const q = id => document.getElementById(id); if (!q("shList")) return;
    q("shClk").textContent = hhmm(st.t / SECS);
    q("shHeat").style.width = `${Math.min(100, st.heat)}%`; q("shHeat").className = st.heat > 80 || st.stall ? "hot" : "";
    q("shName").textContent = st.cur ? st.cur.name : "—"; q("shProg").style.width = `${Math.round(st.prog * 100)}%`;
    q("shAct").innerHTML = st.stall ? `<p>The machine coughs, stalls, smells of hot dust. It won't start for ${Math.ceil(st.stall)} seconds.</p>${st.cur ? `<button class="ch" data-a="tear"><b>Tear by hand</b><span>Four pieces a page. Slow. Torn paper can be pieced together again.</span></button>` : ""}`
      : st.jammed ? `<p>A photograph has wrapped itself round the blades.</p><button class="ch" data-a="jam"><b>Pull it free</b><span>${JAM_TAPS - st.jam} more</span></button>`
        : st.cur ? `<p>Feeding: ${esc(st.cur.name)}</p>` : `<p>Pick the next folder.</p>`;
    q("shList").innerHTML = F.map(f => { const d = st.done.has(f.id), on = st.cur && st.cur.id === f.id;
      return `<button class="ch pick${d || on ? " on" : ""}" data-f="${f.id}"${d ? " disabled" : ""}><b>${d ? "▣" : on ? "▶" : "□"} ${esc(f.name)}</b><span>${esc(f.sub)}${f.photos ? " · photographs" : ""}${d ? (st.torn.has(f.id) ? " · torn by hand" : " · in the sack") : ""}</span></button>`; }).join("");
  };
  const tick = () => {
    if (st.over) return; const now = Date.now(), dt = Math.min(0.5, (now - st.last) / 1000) * speed(); st.last = now; st.t += dt;
    if (st.stall) { st.stall = Math.max(0, st.stall - dt); st.heat = Math.max(0, st.heat - 4 * dt); if (!st.stall) st.heat = 40; }
    else if (st.cur && !st.jammed) {
      st.prog += dt / st.cur.secs; st.heat += 11 * dt; if ((st.snd = (st.snd || 0) + dt) > 0.6) { st.snd = 0; sfx.type(2); }
      if (st.cur.photos && !st.cur.jamDone && st.prog >= 0.5) { st.jammed = true; st.jam = 0; sfx.bad(); }
      if (st.heat >= 100) { st.stall = STALL; sfx.steam(); }
      if (st.prog >= 1) finishCur();
    } else st.heat = Math.max(0, st.heat - 6 * dt);
    if (st.t >= SECS) return end(true);
    draw();
  };
  const end = late => { if (st.over) return; st.over = true; clearInterval(tm);
    const ids = [...st.done]; if (st.cur && st.prog >= 0.5) ids.push(st.cur.id);   // half door de machine telt
    apply(F, ids, [...st.torn].filter(id => ids.includes(id)), "you"); closeModal(); summary(F, late ? "clock" : "you", done); };
  const tm = setInterval(tick, 100);
  draw();
}

// zonder klok: de oude keuzelijst
function picker(F, done) {
  const max = 4 + (S.flags.sorted ? 2 : 0); const pick = new Set();
  const draw = () => modal(`<div class="stamp">VERNICHTEN</div><div class="kicker">9 November 1989, 23:40</div><h1>Which files?</h1>
    <div class="result">The shredders have been running since Monday. Kessler, in the door: ‘Everything with names in it.’ The machine runs hot. You have time for <b>${max} sacks</b>${S.flags.sorted ? " (you sorted ahead on 4 November)" : ""}.</div>
    <div class="choices">${F.map(f => `<button class="ch pick${pick.has(f.id) ? " on" : ""}" data-f="${f.id}"><b>${pick.has(f.id) ? "▣" : "□"} ${esc(f.name)}</b><span>${esc(f.sub)}</span></button>`).join("")}</div>
    <button class="next" id="go">Shred ${pick.size} of ${max}</button>`, m => {
    m.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { const f = b.dataset.f; if (pick.has(f)) pick.delete(f); else if (pick.size < max) pick.add(f); sfx.paper(); draw(); });
    m.querySelector("#go").onclick = () => { apply(F, [...pick], [], "you"); sfx.type(14); closeModal(); summary(F, "you", done); };
  }, { lock: true });
  draw();
}

// *To Bornholmer Straße*: collega's doen de helft (niet je eigen dossier, niet de doos)
function byColleagues(F, done) {
  const ids = F.filter(f => f.id !== "own" && f.id !== "box" && R() < 0.5).map(f => f.id);
  apply(F, ids, [], "colleagues"); summary(F, "colleagues", done);
}

// ---------- gevolgen ----------
function apply(F, ids, torn, by) {
  S.shredded = ids; S.torn = torn; (S.tunnel ||= {}).shred89 = by;
  ids.forEach(id => {
    if (id === "box") { S.tunnel.folder89 = "shred"; return; }
    if (id === "list89") { S.tunnel.list89.shred = true;
      Object.keys(S.fates).forEach(k => { if (/7 October 1989/.test(S.fates[k])) S.fates[k] = "Taken in near the Gethsemanekirche on 7 October 1989. Held until the early hours of the 9th. Never found out whose list it was: it went through a shredder a month later."; });
      return; }
    const p = P(id); if (p && isIM(p)) p.shred89 = by;
  });
  save(); refresh();
}

function summary(F, by, done) {
  const set = new Set(S.shredded), n = S.shredded.length;
  const head = by === "colleagues" ? "What the others did" : by === "clock" ? "00:40" : "The sacks";
  const say = by === "colleagues" ? "You come back at three in the morning, wine on your coat. The corridor smells of hot motors. Somebody has been at your cupboard."
    : by === "clock" ? `The machine is still warm when the radio says the crossings are open everywhere. ${n} sack${n === 1 ? "" : "s"}. Kessler takes them down himself.`
      : n ? `${n} sack${n === 1 ? "" : "s"}, tied with string. Kessler takes them down himself. He doesn't ask what was in them.` : "You leave the folders where they are. Kessler looks at the empty sack, then at you, and goes back to his own office.";
  modal(`<div class="stamp">VERNICHTEN</div><div class="kicker">9 November 1989</div><h1>${head}</h1>
    <div class="result">${esc(say)}</div>
    ${F.map(f => `<div class="ep-item"><b>${esc(f.name)}</b><p>${set.has(f.id) ? ((S.torn || []).includes(f.id) ? "Torn by hand" : "Shredded") : "Still in the cupboard"}</p></div>`).join("")}
    <button class="next" id="nx">Continue →</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); done(); }, { lock: true });
}

export { shredDesk, folders };
