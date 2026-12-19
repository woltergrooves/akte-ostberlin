// Testbot, stap 2: speelt N beurten vanaf Akte CH door de strook (coach) te volgen.
// node tools/bot/run.mjs <beurten> [akte]   env: INV=1 (spelstaat bewaken), STEPS=n (grens, standaard 6000), TIME=0 (kalender uit), DAYS=1 (eerst de dagen uitspelen met End the day), KEEP=1 (gunst/verdenking bijhouden), TEAM=1 (Abteilung VIII inzetten), SKIPSIDE=1 (zijmissies laten liggen), TRACK=<id> (die Vorgang volgen zodra hij open is)
// Vereist: sync.sh gedraaid en http-server op poort 8765. Playwright uit /opt/npm-tools, Chrome in /usr/bin/google-chrome.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const N = +process.argv[2] || 5, CH = +process.argv[3] || 1, KEEP = process.env.KEEP === "1", TEAM = process.env.TEAM === "1";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 820, height: 1180 } });
const fs = await import("fs");
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, (r) => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); const f = "" + (process.env.AKT || "/tmp/akt") + "/package/" + m[1]; r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(f) }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); if (m.type() === "warning" && !/WebGL|GPU/.test(m.text())) console.log("WARN", m.text().slice(0, 200)); });
await pg.addInitScript(ch => { try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch })); } catch (e) {} }, CH);
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 60000 });
// DAYLOG=1: volg de datum; meld elke stap terug in de tijd (wens Sam 18 dec: „van 13 naar 16 en dan weer naar 14“)
if (process.env.DAYLOG) await pg.evaluate(() => { window.__dl = []; let last = ""; setInterval(() => { const S = __akg.S; if (!S || !S.days || !S.days[S.day.i]) return; const d = S.days[S.day.i].d; if (d !== last) { if (last && d < last && d.slice(0, 7) === last.slice(0, 7)) window.__dl.push(`BACK ${last} → ${d} (t${S.t}, i${S.day.i}, days ${S.days.map(x => x.d.slice(8)).join(",")})`); last = d; window.__dl.push(d); } }, 50); });
// X2a: IMS=n maakt bij de start n IM's (Treffs komen in het dagplan)
if (process.env.IMS) await pg.evaluate(n => { const S = __akg.S; S.people.filter(p => p.status === "vrij" && !p.family && /^p\d/.test(p.id)).slice(0, n).forEach(p => __akg.makeIM(p)); }, +process.env.IMS);
// Controleronde: INV=1 bewaakt de spelstaat tijdens het spelen (elke 400 ms): meters binnen hun grenzen, geen NaN, de dag binnen
// de maand, elk wachtend kaartje bestaat, elke open Vorgang heeft een stap, elke Treff een IM, geen „undefined“ op het scherm,
// geen kaartje zonder knoppen. Elke schending één keer, met maand en dag.
if (process.env.INV) await pg.evaluate(async () => {
  const ru = await import("./js/rules.js"), qe = await import("./js/qengine.js"), da = await import("./js/data.js"); window.__inv = []; const seen = new Set(); let dead = 0;
  const bad = m => { const S = __akg.S, k = m.replace(/\d+/g, "#"); if (seen.has(k)) return; seen.add(k); window.__inv.push(`t${S.t} ${S.days && S.days[S.day.i] ? S.days[S.day.i].d + " " + S.day.part : ""}: ${m}`); };
  setInterval(() => { try {
    const S = __akg.S; if (!S || S.over) return;
    for (const k of ["gunst", "geweten", "dossier", "gezin", "onrust", "fuchs"]) { const v = S[k]; if (!Number.isFinite(v) || v < 0 || v > 100) bad(`${k} = ${v}`); }
    for (const k of ["mk", "res", "xp", "t", "rank"]) { const v = S[k]; if (!Number.isFinite(v) || v < 0) bad(`${k} = ${v}`); }
    if (!da.TURNS[S.t]) bad("maand bestaat niet");
    if (S.days && S.day) { if (!S.days[S.day.i]) bad(`dag ${S.day.i} buiten de maand (${S.days.length})`); if (!["morning", "day", "evening", "night"].includes(S.day.part)) bad(`dagdeel ${S.day.part}`); for (let i = 1; i < S.days.length; i++) if (S.days[i].d <= S.days[i - 1].d) bad("dagen niet oplopend"); }
    (S.queue || []).forEach(q => { let e = null; try { e = ru.ev(q); } catch (x) { } if (!e) bad(`kaartje zonder inhoud: ${q.src}:${q.key || q.id}`); else if (!e.choices && !e.talk) bad(`kaartje zonder keuzes: ${q.src}:${q.key || q.id}`); });
    Object.entries(S.quests || {}).forEach(([id, q]) => { if (!q.done && !qe.qDef) return; });
    qe.qActive().forEach(d => { const s = S.quests[d.id]; if (!s.done && !d.steps[s.s]) bad(`Vorgang ${d.id} voorbij zijn laatste stap`); });
    if (S.track && !(S.quests || {})[S.track]) bad(`gevolgde Vorgang ${S.track} bestaat niet`);
    ((S.net || {}).treffs || []).forEach(t => { if (!t.st && !__akg.P(t.im)) bad(`Treff zonder IM ${t.im}`); });
    S.people.forEach(p => { if (!["vrij", "im", "gevangen", "zersetzt", "gevlucht", "uitgereisd", "overgeplaatst"].includes(p.status)) bad(`status ${p.status} (${p.id})`); if (!Number.isFinite(p.pages) || !Number.isFinite(p.dis)) bad(`getal stuk bij ${p.id}`); if (p.status === "im" && !p.code) bad(`IM zonder decknaam ${p.id}`); });
    if ((S.inbox || []).length > 60) bad("post langer dan 60");
    for (const sel of ["#coach", "#hud", "#modalCard", "#sheetBody", "#nav"]) { const e = document.querySelector(sel); if (!e || !e.getClientRects().length) continue; const m = (e.innerText || "").match(/.{0,30}(undefined|NaN|\[object).{0,30}/); if (m) bad(`${sel}: „${m[0].replace(/\s+/g, " ")}“`); }
    const M = document.querySelector("#modal"); if (M.classList.contains("open") && !M.classList.contains("k-talk") && ![...M.querySelectorAll("button, input")].some(b => !b.disabled && b.offsetParent !== null)) { if (++dead > 12) bad(`kaartje zonder knoppen: „${(M.innerText || "").slice(0, 60).replace(/\s+/g, " ")}“`); } else dead = 0;
  } catch (e) { bad("controle zelf: " + e.message); } }, 400);
});
const log = []; let last = "", same = 0, t0 = await pg.evaluate(() => __akg.S.t), steps = 0, reports = 0, teams = 0, days = 0, plans = 0;
while (steps++ < (+process.env.STEPS || 6000)) {
  const st = await pg.evaluate(() => { const A = __akg, S = A.S; return { t: S.t, over: S.over, modal: document.querySelector("#modal").classList.contains("open"), sheet: document.querySelector("#sheet").classList.contains("open"), h1: (document.querySelector("#modalCard h1") || {}).textContent || "", top: A.guideTop() }; });
  if (st.over || st.t - t0 >= N) break;
  if (process.env.TRACK) await pg.evaluate(id => { const q = __akg.S.quests[id]; if (q && !q.done) __akg.S.track = id; }, process.env.TRACK);
  if (process.env.TIME === "0") await pg.evaluate(() => { __akg.S.noClock = true; });
  if (KEEP) await pg.evaluate(() => { const S = __akg.S; S.gunst = Math.max(S.gunst, 50); S.dossier = Math.min(S.dossier, 60); });
  if (st.modal) {
    const mk = st.h1 + "|" + st.t; if (mk === globalThis._mk) globalThis._mc = (globalThis._mc || 0) + 1; else { globalThis._mk = mk; globalThis._mc = 0; globalThis._m0 = Date.now(); }
    // controleronde: het afluisterspel (stemmen die voorbijkomen) loopt op de klok; de bot tikt de stemmen aan en wacht het af
    if (await pg.evaluate(() => { const v = [...document.querySelectorAll("#modalCard button.voice")].filter(b => !b.dataset.done); v.forEach(b => b.click()); return !!document.querySelector("#modalCard .film.listen"); })) { if (Date.now() - globalThis._m0 > 90000) { console.log("MODAL STUCK (listen)", st.h1); break; } await pg.waitForTimeout(400); continue; }
    if (process.env.DEBUG && steps % 10 === 0) console.log("dbgM", steps, st.h1.slice(0, 60), globalThis._mc);
    if (globalThis._mc > 40) { console.log("MODAL STUCK", st.h1, await pg.evaluate(() => document.querySelector("#modalCard").innerText.slice(0, 900))); break; }
    if (/monthly report/i.test(st.h1)) reports++;
    const did = await pg.evaluate(() => { const m = document.querySelector("#modalCard");
      window.__sw = window.__sw || new Set(); const words = [...m.querySelectorAll("[data-w]")].filter(b => !window.__sw.has(b.dataset.w)); if (words.length) { window.__sw.add(words[0].dataset.w); words[0].click(); return "w"; }
      const btns = [...m.querySelectorAll("button")].filter(b => !b.disabled && !b.classList.contains("on") && b.offsetParent !== null);
      const pref = btns.find(b => /^(nx|y)$/.test(b.id)) || btns.find(b => b.classList.contains("ch")) || btns[0];
      if (pref) { pref.click(); return pref.textContent.slice(0, 30); } return null; });
    if (!did) await pg.evaluate(() => __akg.closeModal());
    await pg.waitForTimeout(60); continue;
  }
  if (st.sheet) await pg.evaluate(() => __akg.closeSheet());
  // spoor C · W5: in West-Berlijn de opdracht doen en terug (anders blijft de bot op de Breitscheidplatz staan)
  if (await pg.evaluate(() => __akg.world.place && __akg.world.place() === "zoo" && __akg.S.west && !__akg.S.west.back)) { await pg.evaluate(async () => { const u = await import("./js/ubahn.js"), W = __akg.S.west; if (!W.task) { u.ubahnTap(W.trip === "w76" ? "west:station" : "west:church"); const b = document.querySelector("#modal button.ch:not([disabled])"); if (b) b.click(); } else { u.ubahnTap("west:station"); const g = document.querySelector("#modal #go"); if (g) g.click(); } }); await pg.waitForTimeout(900); continue; }
  if (st.t !== globalThis._lt) { globalThis._lt = st.t; console.log("turn", st.t, "step", steps); }
  if (same > 25) { console.log("STUCK", JSON.stringify(st.top && st.top.text).slice(0, 200)); console.log("STUCK-STATE", JSON.stringify(await pg.evaluate(async () => { const sc = await import("./js/scene.js"), W = __akg.world; return { mode: W.getMode(), place: W.place && W.place(), walking: W.walking(), staging: sc.staging && sc.staging(), ix: (await import("./js/interior.js")).IX && (await import("./js/interior.js")).IX.kind, modal: document.querySelector("#modal").className, warns: window.__warns, ops: document.body.classList.contains("ops"), sheet: document.querySelector("#sheet").classList.contains("open"), trip: __akg.S.trip, part: __akg.S.day && __akg.S.day.part, net: (__akg.S.net && __akg.S.net.treffs || []).filter(x => !x.st).map(x => x.d + x.part) }; }))); break; }
  if (process.env.DEBUG && steps % 5 === 0) console.log("dbg", steps, st.t, JSON.stringify(await pg.evaluate(() => __akg.S.day && [__akg.S.day.i, __akg.S.day.part])), st.top && st.top.kind, st.top && st.top.text.replace(/<[^>]+>/g, "").slice(0, 80));
  const top = st.top; const key = top ? top.kind + "|" + top.text + "|" + st.t : "none";
  if (key === last) same++; else { same = 0; last = key; }
  // X2a: PLAN=1 speelt de routine van het dagplan (strook „free“) in plaats van de dag te beëindigen
  if (process.env.PLAN === "1" && top && top.kind === "free" && await pg.evaluate(() => __akg.clock.clockOn())) { plans++; await pg.evaluate(() => { const g = __akg.guideTop(); if (g && g.go) g.go(); __akg.closeSheet(); }); await pg.waitForTimeout(120); continue; }
  if (top && top.kind === "quest" && process.env.SKIPSIDE === "1" && top.text.includes("Nebenvorgang") && await pg.evaluate(() => __akg.clock.clockOn())) { log.push(`t${st.t} skipside`); await pg.evaluate(id => { const P = __akg.S.day.plan; if (P) P.items.forEach(i => { if (i.id === id) i.done = true; }); __akg.S.track = null; __akg.updateCoach(); }, top.id); continue; }
  if (process.env.DAYS === "1" && (!top || top.kind === "end" || top.kind === "free") && await pg.evaluate(() => __akg.clock.clockOn() && !__akg.clock.lastDay())) { days++; await pg.evaluate(() => __akg.endDay()); await pg.waitForTimeout(80); continue; }
  if (!top || top.kind === "end" || (top.kind === "free" && !KEEP)) { log.push(`t${st.t} end`); await pg.evaluate(() => __akg.endTurn()); await pg.waitForTimeout(80); continue; }
  if (top.kind === "free") { await pg.evaluate(() => __akg.endTurn()); continue; }
  if (top.kind === "quest" && process.env.SKIPSIDE === "1" && top.text.includes("Nebenvorgang")) { log.push(`t${st.t} skipside`); await pg.evaluate(() => { __akg.S.track = null; __akg.endTurn(); }); await pg.waitForTimeout(80); continue; }
  if (top.kind === "quest" && TEAM) { const ok = await pg.evaluate(id => { const st = __akg.qStepOf(id); if (st && ["listen", "shadow"].includes(st.k) && __akg.S.mk) { __akg.questTeam(id); return true; } return false; }, top.id); if (ok) { teams++; continue; } }
  if (top.kind === "quest" && same >= 2) { await pg.evaluate(id => __akg.questDo(id), top.id); same = 0; await pg.waitForTimeout(800); continue; }
  await pg.evaluate(() => __akg.coach && __akg.coach.go && __akg.coach.go()); await pg.waitForTimeout(250);
}
const S = await pg.evaluate(() => { const S = __akg.S; return { t: S.t, label: S.over || "", day: S.day, res: S.res, quota: S.quota, quests: Object.fromEntries(Object.entries(S.quests).map(([k, v]) => [k, (v.done ? (v.lapsed ? "lapsed" : "done") : "open@" + v.s) + " t" + v.t])) }; });
if (process.env.DAYLOG) { const dl = await pg.evaluate(() => window.__dl); console.log("daylog", dl.filter(x => !x.startsWith("BACK")).join(" ")); dl.filter(x => x.startsWith("BACK")).forEach(x => console.log(x)); }
console.log(JSON.stringify(S)); console.log("net", JSON.stringify(await pg.evaluate(() => { const S = __akg.S; return { ims: S.people.filter(p => p.status === "im").map(p => p.code + ":" + (p.hist || []).map(h => h.k[0]).join("")), m: S.net && S.net.m }; }))); console.log("plans", typeof plans === "number" ? plans : 0, "reports", reports, "teams", teams, "days", days, "steps", steps); if (process.env.INV) { const iv = await pg.evaluate(() => window.__inv || []); console.log(iv.length ? "INV " + iv.join("\nINV ") : "invariants ok"); }
console.log(log.join(" ")); console.log(errs.slice(0, 15).join("\n") || "no errors");
await b.close();
