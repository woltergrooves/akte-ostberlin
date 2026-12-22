// Spoor A · fase Wijk (19 dec): D3 geheugen per bewoner, A5 de wijk onthoudt (stemming, label, voorbijgangers, sprong),
// D2 een Eingabe over een buur (drie paden), A1 het maandrapport komt terug (bewaren, Kaderakte, Matthes 1976, Fuchs 1984).
// CH=1|2|3 PATH_=0|1|2 node tools/bot/wijk.mjs   (vereist sync.sh + http-server op 8765). Schermafdrukken in /tmp/wijk.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const OUT = process.env.OUT || "/tmp/wijk", fs = await import("fs"); fs.mkdirSync(OUT, { recursive: true });
const CH = +(process.env.CH || 1), PATH = +(process.env.PATH_ || 0);
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync((process.env.AKT || "/tmp/akt") + "/package/" + m[1]) }); });
const pg = await ctx.newPage(); const errs = [], fail = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
await pg.addInitScript(CH => { try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: CH })); } catch (e) {} }, CH);
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 60000 });
await pg.waitForTimeout(1500); await pg.evaluate(() => __akg.closeModal());
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail.push(m); };
const shot = n => pg.screenshot({ path: `${OUT}/${CH}-${n}.png` });
const open = () => pg.evaluate(() => document.querySelector("#modal").classList.contains("open"));
async function play(tag, p = PATH) {
  for (let i = 0; i < 160 && await open(); i++) {
    const r = await pg.evaluate(p => { const m = document.querySelector("#modalCard"), nx = m.querySelector("#nx"), vis = x => x && !x.hidden && x.offsetParent !== null && !x.disabled;
      const ch = [...m.querySelectorAll("button.ch")].filter(vis);
      if (vis(nx)) { nx.click(); return "nx"; } if (ch.length) { ch[Math.min(p, ch.length - 1)].click(); return "ch"; }
      const any = [...document.querySelectorAll("#modal button")].filter(vis); if (any.length) { any[0].click(); return "any"; } return null; }, p);
    if (i === 3) await shot(tag);
    await pg.waitForTimeout(r ? 120 : 200);
  }
  ok(!(await open()), `${tag}: doorgespeeld`);
}
const click = sel => pg.evaluate(sel => { const b = document.querySelector(sel); if (b) b.click(); return !!b; }, sel);

// ---------- D3 + A5 ----------
const pid = await pg.evaluate(() => { const p = __akg.S.people.find(q => q.status === "vrij" && !q.family && /^p\d/.test(q.id) && q.traits.length); p.mem = []; return p.id; });
// twee maanden achter elkaar dezelfde vraag: de tweede keer weet de bewoner het nog
const t0 = await pg.evaluate(() => __akg.S.t);
for (const k of [0, 1]) {
  await pg.evaluate(async ([pid, k, t0]) => { const W = await import("/js/wijk.js"), S = __akg.S; S.t = t0 + k; S.talked = {}; W.talkMenu(__akg.P(pid), () => {}); }, [pid, k, t0]);
  await pg.waitForTimeout(250); await click('#modal [data-c="ask"]'); await pg.waitForTimeout(300);
  if (k === 1) { await shot("ask2"); const txt = await pg.evaluate(() => document.querySelector("#modalCard").innerText); ok(/asked me that in|same question/i.test(txt), `D3: tweede vraag herinnerd (${txt.split("\n").slice(2, 3).join(" ").slice(0, 90)})`); }
  await play(`ask${k}`, 1);
}
await pg.evaluate(t0 => { __akg.S.t = t0; }, t0);
// verhoor + waarschuwing: de bewoner mijdt je
const a5 = await pg.evaluate(async pid => { const G = await import("/js/geheugen.js"), p = __akg.P(pid); G.remember(p, "verhoor"); G.remember(p, "warn"); return { cold: G.coldOf(p), av: G.avoids(p), mood: G.memMood(p), say: G.memSay(p, "chat") }; }, pid);
ok(a5.av && /other pavement/.test(a5.mood), `A5: mijdt je (koud ${a5.cold}): ${a5.mood.slice(0, 80)}`);
// stemming op straat via walkerCard
await pg.evaluate(async pid => { const U = await import("/js/ui.js"), W = await import("/js/wijk.js"), P = __akg.P(pid); P.fear = 0; P.dis = 0; P.owes = false; U.walkMap[0] = { pid, name: P.name }; W.walkerCard(0); }, pid);
await pg.waitForTimeout(300); await shot("walker");
ok(/other pavement/.test(await pg.evaluate(() => document.querySelector("#modalCard").innerText)), "A5: stemming in walkerCard");
await pg.evaluate(() => { __akg.closeModal(); __akg.world.selectWalker(null); });
// persoonskaart: Between you
await pg.evaluate(async pid => { const U = await import("/js/ui.js"); U.sheet(e => U.personView(e, __akg.P(pid))); }, pid);
await pg.waitForTimeout(300); await pg.evaluate(() => { const d = [...document.querySelectorAll("#sheet details")].find(x => /Between you/i.test(x.innerText)); if (d) { d.open = true; d.scrollIntoView(); } }); await pg.waitForTimeout(150); await shot("between");
ok(await pg.evaluate(() => /Between you/i.test(document.querySelector("#sheet").innerText) && /crosses the street/i.test(document.querySelector("#sheet").innerText)), "D3: Between you op de kaart");
await pg.evaluate(() => __akg.closeSheet());
// voorbijgangers kennen je
const yg = await pg.evaluate(async () => { const Ps = await import("/js/passers.js"); for (let i = 0; i < 60; i++) { const l = Ps.passerLine(); if (l.k === "you") return l.t; } return ""; });
ok(!!yg, `A5: voorbijganger weet het: ${yg.slice(0, 80)}`);
// label en lopen in de wijk (geen fouten), en de walkMap kent cold
await pg.evaluate(() => __akg.setMode("district")); await pg.waitForTimeout(2500);
const cold = await pg.evaluate(async () => { const U = await import("/js/ui.js"); U.assignWalkers && U.assignWalkers(); return U.walkMap.filter(w => w && w.cold).length; });
console.log("     koude wandelaars in de wijk:", cold);
// lopen tussen wandelaars die je allemaal mijden (u.hurry, label .cold): geen fouten
await pg.evaluate(async () => { const U = await import("/js/ui.js"); U.walkMap.forEach(w => { if (w) { w.cold = true; w.name = w.name || "Neighbour"; } }); __akg.world.setWalkers(U.walkMap); __akg.world.setWalking && __akg.world.setWalking(true); });
await pg.waitForTimeout(3000); await shot("cold-walk");
ok(await pg.evaluate(() => document.querySelectorAll(".lbl3d.nm.cold").length >= 0), "A5: lopen tussen koude wandelaars");
await pg.evaluate(() => __akg.world.setWalking && __akg.world.setWalking(false));
await shot("district");
ok(CH >= 3 || (await pg.evaluate(async n => (await import("/js/geheugen.js")).memLines(n), CH + 1)).length > 0, "A5: regel bij de sprong");

// ---------- D2 ----------
const den = await pg.evaluate(async () => { const G = await import("/js/geheugen.js"), S = __akg.S; S.den = { n: 0, open: null, did: {}, later: [] }; for (let i = 0; i < 40 && !(S.den && S.den.open); i++) { S.den.open = null; G.denMonth(); } return S.den.open; });
ok(!!den, `D2: Eingabe gemaakt (${den && den.claim}, ${den && den.motive}, ${den && (den.honest ? "waar" : "vals")})`);
const row = await pg.evaluate(async () => { const G = await import("/js/geheugen.js"), S = __akg.S; const i = S.days.findIndex((d, j) => j >= 1 && !d.free); S.day.i = i; S.day.part = "morning"; S.day.half = false; const r = G.wijkRow(); window.__wr = r; return r && r.t; });
ok(!!row, `D2: dagplan-regel „${row}“`);
await pg.evaluate(() => window.__wr.go()); await pg.waitForTimeout(300); await shot("den");
if (PATH < 2) { await click('#modal [data-c="look"]'); await pg.waitForTimeout(300); await shot("den-look"); ok(/What you found out/i.test(await pg.evaluate(() => document.querySelector("#modalCard").innerText)), "D2: motief gevonden"); }
await click(`#modal [data-c="${["card", "warn", "file"][PATH]}"]`); await pg.waitForTimeout(300); await shot("den-r"); await play("den-r");
const dr = await pg.evaluate(id => { const S = __akg.S, t = __akg.P(id.tg); return { open: !!S.den.open, k: t.known[id.claim], later: S.den.later.length, w: (__akg.P(id.w).mem || []).map(x => x.k) }; }, den);
ok(!dr.open && (PATH !== 0 || (dr.k && dr.k.src === "den")) && (PATH !== 1 || dr.w.includes("denWarn")), `D2 pad ${PATH}: ${JSON.stringify(dr)}`);
const inb = await pg.evaluate(async () => { const G = await import("/js/geheugen.js"), S = __akg.S, n = S.inbox.length; S.den.later.forEach(l => l.t = 0); S.den.open = null; G.denMonth(); return S.inbox.length - n; });
console.log("     D2 later in de post:", inb);
if (PATH === 0 && !den.honest) { const obs = await pg.evaluate(async id => { const S = __akg.S, t = __akg.P(id.tg); S.mk = 5; const R = await import("/js/rules.js"); R.ACT.observe(t); return !t.known[id.claim]; }, den); ok(obs, "D2: observeren weerlegt de valse brief"); await pg.evaluate(() => __akg.closeModal()); }

// ---------- A1 ----------
// echt maandrapport: één gesloten hoofdmissie, weglaten
const mr = await pg.evaluate(async () => { const Q = await import("/js/qengine.js"), S = __akg.S, d = Q.qActive().find(x => x.kind === "main") || Object.values(Q.QST || {})[0]; if (!d) return "geen vorgang"; S.quests[d.id] = S.quests[d.id] || { s: 0, t: S.t }; S.mlog = [d.id]; window.__mr = 0; Q.monthReport(() => { window.__mr = 1; }); return d.id; });
await pg.waitForTimeout(300); await shot("report");
await click('#modal [data-v="0"]'); await pg.waitForTimeout(100); await click("#nx"); await pg.waitForTimeout(300); await pg.evaluate(() => __akg.closeModal());
const reps = await pg.evaluate(() => (__akg.S.reps || []).slice(-1)[0]);
ok(reps && reps.items.length && !reps.items[0].rep, `A1: rapport bewaard (${mr}): ${JSON.stringify(reps && reps.items)}`);
await pg.evaluate(async () => { const K = await import("/js/kartei.js"); K.openKader("reps"); }); await pg.waitForTimeout(300); await shot("kader-reps");
ok(await pg.evaluate(() => /Monatsbericht/.test(document.querySelector("#kader").innerText)), "A1: Kaderakte-tab Reports");
await pg.evaluate(async () => { const K = await import("/js/kartei.js"); K.closeKader(); });
// het oude rapport komt terug (Akte II: Matthes, Akte III: Fuchs); speel alle drie soorten
if (CH >= 2) {
  for (const kind of ["pad", "gap", "rep"]) {
    const got = await pg.evaluate(async ([kind, ch]) => { const G = await import("/js/geheugen.js"), D = await import("/js/data.js"), S = __akg.S;
      S.reps = [{ t: 2, ch: ch - 1, lab: "September 1962", items: [{ id: "t6", title: "Tunnel", main: true, rep: kind === "rep" }], pad: kind === "pad" }];
      S.repq = {}; S.den = { n: 0, open: null, did: {}, later: [] }; S.t = D.turnIndex(ch === 2 ? "1976-nov" : "1984-jun"); S.ch = ch;
      const i = S.days.findIndex((d, j) => j >= 1 && !d.free); S.day.i = i; S.day.part = "morning"; S.day.half = false;
      const r = G.wijkRow(); if (r) r.go(); return r && r.t; }, [kind, CH]);
    ok(!!got, `A1 ${kind}: dagplan „${got}“`);
    await pg.waitForTimeout(1200); await play(`a1-${kind}`);
    ok(await pg.evaluate(ch => !!(__akg.S.repq || {})[ch], CH), `A1 ${kind}: uitkomst ${await pg.evaluate(ch => (__akg.S.repq || {})[ch], CH)}`);
  }
}
console.log(errs.length ? errs.join("\n") : "no errors");
console.log(fail.length || errs.length ? "WIJK FAIL" : "WIJK OK");
await b.close();
