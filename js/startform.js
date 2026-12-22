// ===================== L3 · ONTGRENDELEN: wat eerdere levens openen, en het formulier van een nieuw spel =====================
// Beloningen zijn andere mogelijkheden, geen extra kracht: waar je begint, wie je bent, aan wie je wordt uitgeleend, wat je van huis meeneemt.
// Alles komt uit lijstjes naast de save: akte-career-v1 (loopbaan.js), akte-truths-v1 (archive.js), akte-endings-v2, en hier:
//   akte-reach-v1 = de verste Akte die je ooit begon · akte-carry-v1 = { 2: stand, 3: stand } wat er in je laatste leven aan die Akte voorafging.
// Een start in Akte II of III neemt die stand over (tunnelnacht, vlaggen, Nr. 9), zodat het verhaal klopt; de schrijver van je dossier is nieuw.
import { CHALS, SEALED, bestHeat, heatOf, strokes } from "./heat.js";   // L6
import { ORIGIN, TRAINER } from "./levendata.js";
import { CHAPTERS } from "./data.js";
import { MODS, unlockedMods } from "./meta.js";
import { LEVELS } from "./balance.js";
import { bestCh, bestRank, careers } from "./loopbaan.js";
import { found } from "./archive.js";
import { DEAD } from "./quest.js";
import { RELICS } from "./relics.js";
import { S, R, endings, esc } from "./state.js";
import { closeModal, modal } from "./ui.js";
import { sfx, unlock as unlockAudio } from "./audio.js";

const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? d; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
export const livesDone = () => Math.max(careers().length, endings().length);

// ---------- hoe ver je ooit kwam, en wat eraan voorafging ----------
export function reach(n) { if (n > (get("akte-reach-v1", 1))) put("akte-reach-v1", n); }
const reached = () => Math.min(3, Math.max(get("akte-reach-v1", 1), bestCh(), found().some(k => /^(keeper|box|list|nov9)/.test(k)) ? 3 : found().some(k => k.startsWith("child")) ? 2 : 1));
export function keepCarry(n) {   // turn.js enterChapter, vóór de sprong
  if (n !== 2 && n !== 3 || S.free) return; const F = Object.fromEntries(Object.entries(S.flags || {}).filter(([k]) => k[0] !== "_"));
  const N = S.nr9 ? JSON.parse(JSON.stringify(S.nr9)) : null; if (N) N.fifth = [];
  put("akte-carry-v1", { ...get("akte-carry-v1", {}), [n]: { tunnel: S.tunnel || {}, flags: F, bond: S.bond || {}, nr9: N } });
}
const pick = a => a[Math.floor(R() * a.length)];
export function applyCarry(n) {   // turn.js newGame, start in Akte II of III
  const c = get("akte-carry-v1", {})[n]; if (S.free) return;
  if (c && c.tunnel && c.tunnel.dead) { S.tunnel = { ...c.tunnel }; Object.assign(S.flags, c.flags || {}); S.bond = { ...(c.bond || {}) }; if (c.nr9) S.nr9 = c.nr9; }
  else {   // nog nooit bewaard: een gewone versie van die nacht
    const path = pick(["A", "B", "C"]), d = DEAD[path][S.seed % 2]; S.tunnel = { path, dead: d.dead, report62: pick(["true", "edited", "false"]) }; if (S.tunnel.report62 !== "edited") S.flags[S.tunnel.report62 === "true" ? "rep62t" : "rep62f"] = true;
    if (n === 3) { const k = d.dead === "Horst Wendt" ? "monika" : d.dead === "Achim Lenz" ? "sabine" : path === "B" && d.dead === "Bernd Kalinke" ? "peterW" : "peterE"; S.tunnel.kid = k; S.tunnel.kidEnd = { monika: "moved", sabine: "none", peterW: "ban", peterE: "court" }[k]; }
  }
  if (S.leven) { S.leven.asked = true; S.leven.log.push({ t: S.t, txt: "Question 19 left empty." }); }
}

// ---------- wat er open is ----------
export function open() {
  const n = livesDone(), f = found(), e = endings(), rk = bestRank();
  const posts = [["m", "Abteilung M", "One shift a month at the sorting office, from 1976. The letters come to you.", n >= 2 || e.includes("brieven")], ["pke", "Bornholmer Straße", "One shift a month at passport control, from 1976. The people come to you.", n >= 2 || e.includes("slagboom")],
    ["im", "Under a cover name", "Major Vollmer runs you as his own source, from 1976. You report on Kessler.", n >= 4 || e.includes("bron")]];
  return { n, ch: reached(), org: Object.keys(ORIGIN).filter(k => !ORIGIN[k].lock || n >= ORIGIN[k].lock), pickTr: rk >= 1 && n > 0, pickOrg: rk >= 2 && n > 0, slots: rk >= 3 ? 2 : 1,
    posts: posts.filter(p => p[3]), postsN: posts.length, relics: Object.keys(RELICS).filter(k => RELICS[k].open(n, f, e)), mods: unlockedMods() };
}
export const orgOpen = () => { const n = livesDone(); return Object.keys(ORIGIN).filter(k => !ORIGIN[k].lock || n >= ORIGIN[k].lock); };

// ---------- het formulier ----------
export function pickNew(start) {
  unlockAudio(); const U = open(), sel = new Set(), rel = []; let lv = "service", free = false, page = 0, ch = 1, org = null, tr = null, post = null, chal = null;
  const row = (id, on, t, d, dis) => `<button class="ch pick${on ? " on" : ""}" ${id} aria-pressed="${on}"${dis ? " disabled" : ""}><b>${esc(t)}</b>${d ? `<span>${esc(d)}</span>` : ""}</button>`;
  const sec = (t, rows, note = "") => `<div class="kicker dbsec">${esc(t)}</div><div class="choices">${rows.join("")}</div>${note ? `<p class="note">${esc(note)}</p>` : ""}`;
  const later = (have, all) => have < all ? `${all - have} more, in a later life.` : "";
  const p0 = () => `<div class="kicker">New game</div><h1>Your posting</h1>
    ${sec("Difficulty", Object.entries(LEVELS).map(([k, L]) => row(`data-lv="${k}"`, lv === k, L.t, L.d)), "You can change this later under Help.")}
    ${sec("Mode", [row('data-fr="0"', !free, "The story", "Your brother, and one night in 1962 that follows you for thirty years, as far as the reading room."), row('data-fr="1"', free, "Free service", "No main story. The district, your informers, the side jobs and the calendar of history, until the Wall opens.")])}
    ${U.n ? sec("The rest of the form", [row('data-pg="1"', false, "Fill it in yourself", "Where you begin, who you are, what you take with you. If you leave it, Kader decides.")]) : ""}`;
  const p1 = () => `<div class="kicker">Personalfragebogen · life ${U.n + 1}</div><h1>The rest of the form</h1><p class="note">What you leave empty, Kader fills in.</p>
    ${U.ch > 1 ? sec("Where you begin", [1, 2, 3].slice(0, U.ch).map(n => row(`data-ch="${n}"`, ch === n, `Akte ${CHAPTERS[n - 1].roman} · ${CHAPTERS[n - 1].title}`, n === 1 ? "13 August 1961." : `${CHAPTERS[n - 1].years}. What came before is what you last did there.`))) : ""}
    ${U.pickOrg ? sec("Where you come from", U.org.map(k => row(`data-org="${k}"`, org === k, ORIGIN[k].t, ORIGIN[k].d)), later(U.org.length, Object.keys(ORIGIN).length)) : ""}
    ${U.pickTr ? sec("Who trained you", Object.entries(TRAINER).map(([k, T]) => row(`data-tr="${k}"`, tr === k, `${T.n} · ${T.l}`, T.d))) : ""}
    ${U.posts.length ? sec("On loan to", U.posts.map(p => row(`data-po="${p[0]}"`, post === p[0], p[1], p[2])), later(U.posts.length, U.postsN)) : ""}
    ${U.relics.length ? sec(U.slots > 1 ? "What you take from home · two things" : "What you take from home · one thing", U.relics.map(k => row(`data-re="${k}"`, rel.includes(k), RELICS[k].t, `${RELICS[k].d} ${RELICS[k].bad}`)), later(U.relics.length, Object.keys(RELICS).length)) : ""}
    ${U.mods.length ? sec("Conditions", U.mods.map(k => row(`data-m="${k}"`, sel.has(k), MODS[k].t, MODS[k].d).replace("<b>", `<em>${strokes(MODS[k].h)}</em><b>`)), later(U.mods.length, Object.keys(MODS).length)) + heatNote() : ""}
    ${U.n && ch === 1 && !free ? sec("One thing to hold on to", Object.entries(CHALS).map(([k, c]) => row(`data-cl="${k}"`, chal === k, c.t, c.d))) : ""}
    ${U.pickOrg ? "" : `<p class="note">${esc(U.pickTr ? "A Hauptmann may say where he comes from." : "An Oberleutnant may choose who trained him.")} Your highest rank so far counts, over all your lives.</p>`}`;
  const heatNote = () => { const h = heatOf([...sel]), nx = SEALED.find(x => x[0] > bestHeat()); return `<p class="note">${h ? `Red pencil: ${strokes(h)} ` : ""}${nx ? `Serve a life to the end with ${nx[0]} strokes, and a sealed paper is opened in the archive.` : "Every sealed paper has been opened."}</p>`; };
  const html = () => `${page ? p1() : p0()}<button class="next" id="go">Start</button><button class="next ghost" id="no">Back</button>`;
  const bind = m => {
    const again = top => { const y = m.scrollTop; sfx.click(); m.innerHTML = html(); bind(m); m.scrollTop = top ? 0 : y; };
    const on = (a, f) => m.querySelectorAll(`[data-${a}]`).forEach(b => b.onclick = () => { f(b.dataset[a]); again(a === "pg"); });
    on("lv", v => lv = v); on("fr", v => free = v === "1"); on("pg", () => { page = 1; sfx.paper(); });
    on("ch", v => ch = +v); on("org", v => org = org === v ? null : v); on("tr", v => tr = tr === v ? null : v); on("po", v => post = post === v ? null : v);
    on("re", v => { const i = rel.indexOf(v); if (i >= 0) rel.splice(i, 1); else { rel.push(v); if (rel.length > U.slots) rel.shift(); } }); on("cl", v => chal = chal === v ? null : v); on("m", v => sel.has(v) ? sel.delete(v) : sel.add(v));
    m.querySelector("#go").onclick = () => { closeModal(); start([...sel], { ch, lv, free, org, tr, post, relic: rel, chal: ch === 1 && !free ? chal : null }); };
    m.querySelector("#no").onclick = () => { if (page) { page = 0; return again(true); } closeModal(); };
  };
  modal(html(), bind, { lock: true });
}
// het archief op het titelscherm: je kaderaktes over alle levens heen
export function careersHTML(names) {
  const l = careers(); if (!l.length) return "";
  const RK = ["Leutnant", "Oberleutnant", "Hauptmann", "Major", "Oberstleutnant"];
  return `<div class="kicker">Personnel files · ${l.length}</div><ol class="kadl">${l.map((x, i) => [x, i]).reverse().slice(0, 12).map(([x, i]) => `<li><i>${i + 1}</i><b>${esc(RK[x.rank] || RK[0])}</b> ${esc(x.org && ORIGIN[x.org] ? ORIGIN[x.org].t : "Origin not on file")}. ${esc(names[x.end] || x.end)}, ${esc(x.at)}. ${strokes(x.heat || 0)}</li>`).join("")}</ol>`;
}
