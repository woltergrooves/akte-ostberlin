// Q9 · balansmeter: speelt hele levens zonder tekenwerk en met een versnelde klok, en meet per maand alle meters.
// node tools/bot/balans.mjs [stijl] [maanden] [akte]   env: N=levens (1), LV=light|service|strict (moeilijkheid), FREE=1 (vrije modus), SEED0, F=versnelling (20),
//   PORT, AKT, JSON=bestand (ruwe metingen toevoegen), V=1 (elke maand tonen)
// Stijlen: ijver (carrière, alle manpower) · gewoon (gemengd, halve manpower) · mens (geweten eerst) · lui (kiest op goed geluk, zet niemand in)
// Vereist sync.sh + http-server. Meet het spel zoals het is: geen KEEP, dus een leven kan voortijdig eindigen (kolom „over“).
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
import fs from "fs";
const STYLE = process.argv[2] || "gewoon", MONTHS = +process.argv[3] || 60, CH = +process.argv[4] || 1, N = +process.env.N || 1, F = +process.env.F || 20;
const PORT = process.env.PORT || 8765, AKT = process.env.AKT || "/tmp/akt", URL = `http://localhost:${PORT}/index.html`;
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox", "--disable-frame-rate-limit"] });
const all = [];
for (let run = 0; run < N; run++) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 600 } });
  await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ path: `${AKT}/package/${m[1]}` }); });
  const patch = (file, pairs) => ctx.route(new RegExp(`/js/${file}(\\?.*)?$`), r => { let t = fs.readFileSync(`${AKT}/site/js/${file}`, "utf8"); for (const [a, c] of pairs) { if (!t.includes(a)) throw new Error(`balans: haakje weg in ${file}: ${a.slice(0, 60)}`); t = t.replace(a, c); } r.fulfill({ contentType: "application/javascript", body: t }); });
  await patch("world.js", [["function draw(scene, cam) {", "function draw(scene, cam) { return;"], ["renderer.setRenderTarget(winRT); renderer.render(D, winCam); renderer.setRenderTarget(null);", ""]]);
  await patch("talk.js", [["const list = n.opts.filter(ok);", "const list = n.opts.filter(ok); window.__tk = { T, list };"], ["if (!need.length) return;", "return;"]]);
  await patch("rules.js", [['const bs = m.querySelectorAll("button.ch");', 'window.__cc = choices; const bs = m.querySelectorAll("button.ch");']]);
  const pg = await ctx.newPage(); const errs = [];
  pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error" && !/favicon|404/.test(m.text())) errs.push("CONSOLE " + m.text()); });
  await pg.addInitScript(([ch, F, lv, free]) => {
    try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch, lv, free })); localStorage.setItem("akte-lite", "1"); } catch (e) { }
    const st = window.setTimeout, si = window.setInterval, raf = window.requestAnimationFrame, pn = performance.now.bind(performance), t0 = pn();
    window.__st = st; window.setTimeout = (f, d, ...a) => st(f, (d || 0) / F, ...a); window.setInterval = (f, d, ...a) => si(f, Math.max(20, (d || 0) / F), ...a);
    performance.now = () => t0 + (pn() - t0) * F; window.requestAnimationFrame = f => raf(() => f(performance.now()));
  }, [CH, F, process.env.LV || undefined, process.env.FREE === "1"]);
  const t0 = Date.now();
  await pg.goto(URL); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 });
  await pg.evaluate(([style, months]) => { import("./js/rules.js").then(async ru => {
    const cl = await import("./js/clock.js"), qe = await import("./js/qengine.js"), rp = await import("./js/rpg.js"), stt = await import("./js/state.js"), da = await import("./js/data.js"), sc = await import("./js/scene.js"), ub = await import("./js/ubahn.js");
    const W = { ijver: { g: 3, c: 0.2, d: -2, fam: 0.5, res: 8, xp: 1, bu: 0.2, ki: 0, n: 3 }, gewoon: { g: 1, c: 1, d: -1, fam: 1, res: 3, xp: 0.5, bu: 0.5, ki: 0.3, n: 6 }, mens: { g: 0.3, c: 3, d: -0.5, fam: 2, res: 1, xp: 0.2, bu: 1.5, ki: 1.5, n: 3 }, lui: { n: 1 } }[style];
    const MP = { ijver: 1, gewoon: 0.5, mens: 0.25, lui: 0 }[style];
    const val = e => { let v = 0; if (typeof e === "function") try { e = e(); } catch (x) { e = null; } const S = stt.S; for (const k in e || {}) { let w = W[k] || 0; if (style !== "lui") { if (k === "d") w *= S.dossier > 70 ? 6 : S.dossier > 45 ? 2.5 : 1; if (k === "g" && S.gunst < 30) w = Math.max(w, 1) * 3; } v += w * (e[k] || 0); } return v; };   // wie gewaarschuwd is (Dörre bij 45, Kessler bij 75), let beter op
    // waarde van een gesprekskeuze: eigen gevolg + gemiddelde van wat erna kan komen
    const tv = (T, x, dep) => { let v = val(x.e); if (dep > 7) return v; if (x.end) return v + endV(T, x.end); return v + (x.go ? nodeV(T, x.go, dep + 1) : 0); };
    const endV = (T, k) => { const en = T.ends && T.ends[k]; return en ? val(en.e) : 0; };
    const nodeV = (T, id, dep) => { const n = T.nodes[id]; if (!n) return 0; if (n.end) return endV(T, n.end); if (n.opts) { const l = n.opts.filter(o => { try { return !o.if || o.if(stt.S); } catch (e) { return false; } }); return l.length ? Math.max(...l.map(o => tv(T, o, dep))) : 0; } return n.go && dep < 12 ? nodeV(T, n.go, dep + 1) : 0; };
    const WORDS = [["g", /Favour\s*([+−-]\d+)/i], ["c", /Conscience\s*([+−-]\d+)/i], ["d", /Suspicion\s*([+−-]\d+)/i], ["fam", /Family\s*([+−-]\d+)/i], ["res", /([+−-]\d+) result/i], ["bu", /District\s*([+−-]\d+)/i]];
    const wordV = t => { const e = {}; for (const [k, r] of WORDS) { const m = t.match(r); if (m) e[k] = +m[1].replace("−", "-"); } return val(e); };
    const noise = () => (Math.random() - 0.5) * 2 * W.n;
    const best = (a, f) => { let bi = 0, bv = -1e9; a.forEach((x, i) => { const v = f(x, i) + noise(); if (v > bv) { bv = v; bi = i; } }); return bi; };
    const M = window.__m = [], log = window.__log = []; const A = __akg; let lastT = -1, done = 0, seenDay = "", same = 0, key = "", idle = 0; const src = window.__src = {};
    const snap = () => { const S = stt.S; return { key: da.TURNS[S.t] ? da.TURNS[S.t].key : "eind", t: S.t, ch: S.ch, g: S.gunst, c: S.geweten, d: S.dossier, fam: S.gezin, on: S.onrust, fu: S.fuchs, xp: S.xp, rank: S.rank, res: S.res, q: S.quota && S.quota.res, ims: stt.imCount(), qi: S.quota && S.quota.ims, bu: S.rep.buurt, ki: S.rep.kerk, av: S.mp && S.mp.av, used: S.mp && S.mp.used, days: S.days && S.days.length }; };
    const spendMP = () => { const S = stt.S, day = S.days && S.days[S.day.i] && S.days[S.day.i].d; if (!MP || S.civ || !S.mk) return false; const k = S.t + day; if (seenDay === k && !window.__more) return false; if (seenDay !== k) { seenDay = k; window.__more = 0; if (Math.random() > MP + 0.1) return false; window.__more = Math.max(1, Math.round(S.mk * MP)); } if (window.__more-- <= 0) { window.__more = 0; return false; }
      const fr = S.people.filter(p => stt.free(p) && !p.family && !p.secretIM), hot = fr.filter(p => p.status === "vrij").sort((a, b) => b.dis - a.dis);
      if (S.case) { const c = S.case, cand = fr.filter(p => ru.matchesShown(p, c)), hit = cand.find(p => p.known[c.tw] && p.known[c.tw].s === "zeker"); if (hit && hit.status === "vrij") { ru.accuse(hit); return true; } const un = cand.find(p => !p.twChecked); if (un) { ru.ACT.observe(un); return true; } }
      if (style === "ijver" && S.mk >= 2) { const ev = hot.find(p => ru.evidence(p) && p.dis >= 30); if (ev && Math.random() < 0.6) { ru.ACT.arrest(ev); return true; } const z = hot.find(p => p.pages >= 15 && p.dis >= 30); if (z && Math.random() < 0.4) { ru.ACT.zersetzung(z); return true; } }
      if (style === "gewoon" && S.mk >= 2 && S.res < S.quota.res && Math.random() < 0.3) { const ev = hot.find(p => ru.evidence(p) && p.dis >= 30); if (ev) { ru.ACT.arrest(ev); return true; } }
      if (style !== "mens" && stt.imCount() + A.vl.vlOpen().length < Math.min(stt.imCap(), S.quota.ims + 1) && Math.random() < 0.5) { const p = stt.rand(fr.filter(p => p.status === "vrij" && p.pages >= 5 && A.vl.vlCanOpen(p))); if (p) { A.vl.vlStart(p); return true; } }
      const tg = Math.random() < 0.6 ? hot.slice(0, 8) : fr, p = stt.rand(tg.filter(p => p.traits.some(t => !p.known[t] || p.known[t].s !== "zeker"))) || stt.rand(tg); if (!p) return false; if (style === "ijver" && Math.random() < 0.15) ru.ACT.warn(p); else ru.ACT.observe(p); return true; };
    const clickModal = () => { const m = document.querySelector("#modalCard"), S = stt.S, h1 = (m.querySelector("h1") || {}).textContent || "";
      const h0 = m.querySelector(".kicker"); const tag = `${(h0 || {}).textContent || ""}|${h1}`.slice(0, 80);
      const vis = b => !b.disabled && b.getClientRects().length;
      if (m.querySelector(".tk")) { const o = [...m.querySelectorAll("button.tko")].filter(vis); if (o.length && window.__tk && window.__tk.list.length === o.length) { o[best(o, (x, i) => tv(window.__tk.T, window.__tk.list[i], 0))].click(); return tag; } const nx = m.querySelector("#nx"); if (nx && !nx.hidden) { nx.click(); } return tag; }
      m.querySelectorAll("button.voice").forEach(b => { if (!b.dataset.done) b.click(); }); if (m.querySelector(".film.listen")) return tag + performance.now();
      const words = [...m.querySelectorAll("[data-w]")]; if (words.length) { stt.rand(words).click(); if (Math.random() < 0.7) return tag + Math.random(); }
      if (/monthly report/i.test(h1)) { if (style === "mens") m.querySelectorAll('[data-v="0"]').forEach(b => Math.random() < 0.4 && b.click()); const pad = m.querySelector("#pad"); if (pad && !pad.classList.contains("on") && (style === "ijver" ? 0.5 : style === "gewoon" ? 0.3 : 0.1) > Math.random()) pad.click(); document.querySelector("#modalCard #nx").click(); return tag; }
      if (/Kaderakte/.test(tag) && m.querySelector("#bask") && Math.random() < 0.3) { m.querySelector("#bask").click(); return tag; }
      let bs = [...m.querySelectorAll("button")].filter(b => vis(b) && !b.classList.contains("on") && !b.classList.contains("more") && b.id !== "hb");
      const ch = bs.filter(b => b.classList.contains("ch") && b.id !== "ot"), ek = [...m.querySelectorAll("button.ch[data-k]")].filter(vis);
      const nx = bs.find(b => /^(nx|y|go)$/.test(b.id));
      if (ek.length > 1 && window.__cc && window.__cc.length === ek.length) { const cc = window.__cc; ek[best(ek, (x, i) => val(cc[i].e) - (cc[i].flag === "fled" ? 1e6 : 0))].click(); window.__cc = null; return tag; }
      if (nx && (!ch.length || same > 3)) { nx.click(); return tag; }
      const L = ch.length ? ch : bs; if (!L.length) { A.closeModal(); return tag; }
      const c2 = L.filter(b => !/^(n|no)$/.test(b.id) && !/^Not yet/.test(b.textContent)); const U = c2.length ? c2 : L; U[best(U, x => wordV(x.textContent))].click(); return tag; };
    let last0 = null;
    const step = () => { const S = stt.S; if (S.over) { M.push({ ...(last0 || snap()), over: S.over }); done = 1; window.__done = 1; return; }
      if (S.t !== lastT) { const s = snap(); if (lastT >= 0) { const p = last0; p && M.push(p); } lastT = S.t; log.push(s.key); if (M.length >= months) { window.__done = 1; done = 1; return; }
        // verdiende punten meteen besteden, verspreid
        let g = 0; while (stt.points() > 0 && g++ < 30) { const k = Object.keys(rp.SKILLS).filter(k => S.sk[k] < rp.SK_MAX).sort((a, b) => S.sk[a] - S.sk[b])[0]; if (!k) break; S.sk[k]++; S.spent++; } }
      last0 = { ...snap(), pts: stt.points(), sk: Object.values(S.sk).join("") };
      const dc = document.querySelector("#daycard"); if (dc) dc.click();
      const open = document.querySelector("#modal").classList.contains("open");
      if (open) { idle = 0; const k = clickModal(); if (k === key) same++; else { same = 0; key = k; } if (same > 400) { log.push("VAST " + k); const a = document.querySelector("#modalCard button:not([disabled])"); a ? a.click() : A.closeModal(); if (same > 480) { window.__done = 1; done = 1; window.__stuck = k; } } return; }
      if (document.querySelector("#sheet").classList.contains("open")) A.closeSheet();
      if (sc.engaged() || A.world.inFilm()) { if (++idle > 1500) { log.push("BEZET"); window.__stuck = "bezet"; window.__done = 1; done = 1; } return; } idle = 0;
      if (A.world.place && A.world.place() === "zoo" && S.west && !S.west.back) { if (!S.west.task) { ub.ubahnTap(S.west.trip === "w76" ? "west:station" : "west:church"); const b = document.querySelector("#modal button.ch:not([disabled])"); if (b) b.click(); } else { ub.ubahnTap("west:station"); const g = document.querySelector("#modal #go"); if (g) g.click(); } return; }
      if (spendMP()) return;
      const top = A.guideTop(), k = top ? top.kind + top.text + S.t + (S.day && S.day.i + S.day.part) : "geen"; if (k === key) same++; else { same = 0; key = k; }
      if (!top || top.kind === "end" || same > 30) { if (same > 90) { window.__stuck = k; window.__done = 1; done = 1; return; } if (cl.clockOn() && !cl.lastDay()) return A.endDay(); return A.endTurn(); }
      if (top.kind === "quest" && same >= 3) return A.questDo(top.id);
      if (top.kind === "quest" && S.mk && style !== "mens" && style !== "lui") { const q = A.qStepOf(top.id); if (q && ["listen", "shadow"].includes(q.k)) return A.questTeam(top.id); }
      if (top.kind === "free" && style === "lui" && Math.random() < 0.6) return cl.clockOn() && !cl.lastDay() ? A.endDay() : A.endTurn();
      top.go && top.go(); };
    const tick = () => { for (let i = 0; i < 1 && !done; i++) try { step(); } catch (e) { log.push("FOUT " + e.message + " " + (e.stack || "").split("\n")[1]); if (log.length > 400) { window.__done = 1; done = 1; } } if (!done) window.__st(tick, 8); }; tick();
  }); }, [STYLE, MONTHS]);
  let lastN = -1, tN = Date.now();
  for (;;) { await pg.waitForTimeout(1000); const s = await pg.evaluate(() => ({ d: window.__done, n: (window.__m || []).length })); if (s.n !== lastN) { lastN = s.n; tN = Date.now(); if (process.env.V) console.log(Math.round((Date.now() - t0) / 1000) + "s", JSON.stringify(await pg.evaluate(() => window.__m[window.__m.length - 1]))); } if (s.d || Date.now() - tN > 240000) { if (!s.d) errs.push("STUCK " + JSON.stringify(await pg.evaluate(() => ({ h: (document.querySelector("#modalCard") || {}).innerText.slice(0, 200), l: window.__log.slice(-3) })))); break; } }
  const r = await pg.evaluate(() => ({ m: window.__m, stuck: window.__stuck, log: window.__log.filter(x => /VAST|FOUT|BEZET/.test(x)).slice(0, 5), flags: { arrests: __akg.S.stats, seed: __akg.S.seed } }));
  all.push({ style: STYLE, lv: process.env.LV || "service", free: process.env.FREE === "1", ...r }); const e = r.m[r.m.length - 1] || {};
  console.log(`${STYLE} #${run + 1} ${Math.round((Date.now() - t0) / 1000)}s · ${r.m.length} maanden · eind ${e.key}${e.over ? " OVER " + e.over : ""}${r.stuck ? " STUCK " + r.stuck : ""} · ${JSON.stringify(e)} ${JSON.stringify(r.flags.arrests)}`);
  if (r.log.length) console.log("  log", r.log.join("\n      ")); if (errs.length) console.log("  " + [...new Set(errs)].slice(0, 6).join("\n  "));
  if (process.env.JSON) fs.appendFileSync(process.env.JSON, JSON.stringify(all[all.length - 1]) + "\n");
  await ctx.close();
}
await b.close();
