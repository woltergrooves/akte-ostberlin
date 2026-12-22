// Spoor C · W4: tweede loopbaan. Aanbod, dienst (met en zonder klok), gesprekken, Vollmer, 9 november, 1992, eindes, save-code v1/v2.
// node tools/bot/w4.mjs   (env PORT, AKT, OUT)
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
import fs from "fs";
const PORT = process.env.PORT || 8765, AKT = process.env.AKT || "/tmp/akt", OUT = process.env.OUT || "/tmp/w4"; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ path: `${AKT}/package/${m[1]}` }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error" && !/favicon|404/.test(m.text())) errs.push("CONSOLE " + m.text()); });
const ok = (c, m) => { if (!c) errs.push("FAIL " + m); console.log((c ? "  ok  " : "  FOUT ") + m); };
const URL = `http://localhost:${PORT}/index.html`;
const start = async (ch, key) => { await pg.goto(URL.replace(/index.*/, "css/fonts.css")); await pg.evaluate(c => { localStorage.clear(); sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: c })); }, ch); await pg.goto(URL);
  await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1000);
  await pg.evaluate(async key => { const D = await import("/js/data.js"), S = __akg.S; __akg.closeModal(); S.queue.length = 0; if (key) S.t = D.turnIndex(key); S.weekDue = null; S.freiDue = 0; }, key); };
const open = () => pg.evaluate(() => document.querySelector("#modal").classList.contains("open"));
const text = () => pg.evaluate(() => document.querySelector("#modal").innerText);
// speel door: keuzes op begin van de knoptekst, anders de eerste
async function play(pref = [], shot) {
  const seen = []; let n = 0;
  for (let i = 0; i < 400; i++) {
    if (!(await open())) { if (n++ > 6) break; await pg.waitForTimeout(150); continue; } n = 0;
    const r = await pg.evaluate(pref => { const m = document.querySelector("#modalCard"), vis = x => x && !x.hidden && x.offsetParent !== null && !x.disabled, nx = m.querySelector("#nx");
      const ch = [...m.querySelectorAll("button.ch")].filter(vis);
      if (ch.length) { const c = ch.find(x => pref.some(p => x.innerText.toLowerCase().includes(p.toLowerCase()))) || ch[0], t = c.innerText; c.click(); return "ch:" + t; }
      if (vis(nx)) { const res = m.querySelector(".result"); const t = res ? res.innerText : ""; nx.click(); return "nx:" + t; } return null; }, pref);
    if (r) seen.push(r); if (shot && i === 3) await pg.screenshot({ path: `${OUT}/${shot}.png` });
    await pg.waitForTimeout(r ? 90 : 150);
  }
  ok(!(await open()), "doorgespeeld" + (shot ? ": " + shot : "")); const all = seen.join("\n"); ok(!/undefined|\bNaN\b|\[object|\{C\}/.test(all), "geen gaten in de tekst"); return all;
}
const S = f => pg.evaluate(f);
const run = (fn, ...a) => pg.evaluate(async ([fn, a]) => { const P = await import("/js/posten.js"); P[fn](...a); }, [fn, a]);

// 1. Akte II: aanbod → M → dienst → verhaal
for (const [post, pick, st] of [["m", "Abteilung M", ["back on the belt"]], ["pke", "the crossing", ["Stamp it anyway"]]]) {
  await start(2, "1976-jul"); await run("offer"); await play([pick], "offer-" + post);
  ok(await S(() => __akg.S.w4.post) === post, "geplaatst bij " + post);
  await S(() => { __akg.S.t++; __akg.S.day.part = "morning"; }); await run("shift"); await pg.waitForTimeout(700); await pg.screenshot({ path: `${OUT}/desk-${post}.png` });
  if (post === "pke") ok(await S(() => [...document.querySelectorAll(".w4win img")].every(i => i.src.startsWith("data:image") && i.src.length > 2000)), "twee portretten in beeld");
  await play([], "shift-" + post);
  await S(() => { __akg.S.t++; }); await run("shift"); await pg.waitForTimeout(900); await play(st, "verhaal-" + post);
  ok(await S(p => 0, 0) === 0 && await S(() => !!(__akg.S.flags.w4PagelPass || __akg.S.flags.w4RadIn)), "vlag van het verhaal gezet");
  const L = await S(async () => { const P = await import("/js/posten.js"); return P.w4Lines(3).map(x => x.join(": ")).join("\n"); }); ok(L.length > 60 && !/undefined/.test(L), "regel in het tussenstuk"); ok(await S(() => __akg.S.w4.post) === null, "uitlenen eindigt met de Akte");
}
// 2. puzzels zijn eerlijk: goed beantwoorden = alles goed, in beide Aktes
for (const [ch, key] of [[2, "1976-nov"], [3, "1985-mrt"]]) { await start(ch, key);
  const r = await S(async () => { const P = await import("/js/posten.js"); const bad = [];
    for (let i = 0; i < 60; i++) { const X = P.mkTravellers(); X.T.forEach(t => {
      const onList = X.list.includes(t.name.split(" ")[1]), date = t.date !== X.D, money = t.paid !== P.dayRate(X.y, X.mo, t.pens), face = t.c.face.id !== t.ph.face.id;
      const n = [onList, date, money, face].filter(Boolean).length; if (n !== (t.f ? 1 : 0)) bad.push([t.f, onList, date, money, face, t.name].join()); });
      X.T.filter(t => t.f === "face").forEach(t => { if (P.unlike(t.c.face, t.ph.face) < 4) bad.push("foto lijkt te veel"); }); const M = P.mkLetters(); M.L.forEach(l => { const [, st] = (l.from || "x, ?").split(", "); const F = { sender: !l.from, block: l.to === l.to.toUpperCase(), box: /^postfach/i.test(l.to), stiff: l.stiff, town: !!l.from && st !== l.pm };
        const h = M.feats.some(f => F[f]); if (h !== l.hit) bad.push("brief " + JSON.stringify(l)); }); }
    return bad.slice(0, 4); });
  ok(!r.length, `Akte ${ch}: elke reiziger/brief heeft precies de bedoelde fout ${r.join(" | ")}`); }
// 3. met klok: de tijd loopt af en de dienst eindigt
await start(3, "1984-jun"); await S(async () => { Object.defineProperty(navigator, "webdriver", { get: () => false }); __akg.S.w4 = { post: "pke", off: { 3: "pke" }, k: { m: 0, pke: 0 }, did: {}, ch: {} }; globalThis.__w4Speed = 40; }); await run("shift"); await pg.waitForTimeout(4500);
ok(/End of the shift/i.test(await text()), "klok loopt af → einde dienst"); await play();
// 4. Akte III: beide verhalen, alle keuzes
for (const [id, post, key, picks] of [["w4m2", "m", "1989-mei", ["Take the sack", "Post every", "Burn it"]], ["w4p2", "pke", "1985-mrt", ["Let him in", "Pass on", "Send him"]]]) for (const p of picks) { await start(3, key);
  await S(post => { __akg.S.w4 = { post, off: { 3: post }, k: { m: 1, pke: 1 }, did: {}, ch: { 3: 1 } }; }, post).catch(() => 0);
  await pg.evaluate(post => { __akg.S.w4 = { post, off: { 3: post }, k: { m: 1, pke: 1 }, did: {}, ch: { 3: 1 } }; }, post); await run("shift"); await pg.waitForTimeout(700); await play([p]); ok(await pg.evaluate(id => !!__akg.S.w4.did[id], id), `${id}: ${p}`); }
// 5. Gunst 0 → Vollmer: ja en nee; drie Treffs en een vraag
await start(2, "1976-nov"); await S(async () => { const R = await import("/js/rules.js"); __akg.S.gunst = 0; R.checkOver(); }); ok(await S(() => !__akg.S.over && __akg.S.w4.disz === "due"), "nog geen Bitterfeld: Vollmer wacht");
await pg.waitForTimeout(2500); await play(["Ask what", "Nachtdienst"], "vollmer"); ok(await S(() => !!__akg.S.w4.im && __akg.S.gunst > 0 && !__akg.S.over), "bron geworden, Gunst " + await S(() => __akg.S.gunst));
for (let i = 0; i < 4; i++) { await S(() => { __akg.S.t++; __akg.S.gunst = 40; }); await run("imMeet"); await pg.waitForTimeout(700); await play([], i ? null : "treff"); } ok(await S(() => __akg.S.w4.im.n) === 4, "vier Treffs");
await S(async () => { const R = await import("/js/rules.js"); __akg.S.gunst = 0; R.checkOver(); }); ok(await S(() => __akg.S.over) === "overgeplaatst", "tweede keer nul = Bitterfeld");
await start(3, "1985-mrt"); await S(async () => { const R = await import("/js/rules.js"); __akg.S.gunst = 0; R.checkOver(); }); await pg.waitForTimeout(2500);
for (let i = 0; i < 60 && !(await S(() => __akg.S.over)); i++) { await pg.evaluate(() => { const m = document.querySelector("#modalCard"), c = [...m.querySelectorAll("button.ch")].find(x => /Refuse/i.test(x.innerText)), nx = m.querySelector("#nx"); (c || nx).click(); }); await pg.waitForTimeout(120); }
ok(await S(() => __akg.S.over) === "overgeplaatst", "weigeren = Bitterfeld"); await pg.waitForTimeout(300); ok(/Bitterfeld/i.test(await text()), "eindscherm Bitterfeld");
// 6. 9 november aan de slagboom, via het echte kaartje
for (const [a, c, d] of [["Tell them quietly", "Let her go home", "Lift the barrier"], ["Stamp the photographs", "Say what the order", "Take off the jacket"], ["Stamp the empty", "Fetch the officer", "Stay in the booth"]]) {
  await start(3, "1989-nov"); await pg.evaluate(() => { __akg.S.w4 = { post: "pke", off: {}, k: { m: 0, pke: 3 }, did: {}, ch: { 3: 3 } }; });
  await S(async () => { const R = await import("/js/rules.js"); const V = await import("/js/events.js"); __akg.S.queue = [{ src: "story", key: "1989-nov", idx: V.STORY["1989-nov"].findIndex(e => e.id === "muur") }]; R.openEvent(__akg.S.queue[0]); }); await pg.waitForTimeout(900);
  const t0 = await text(); ok(/tonight's shift/i.test(t0) && /To your shift/i.test(t0) && !/Just watch/i.test(t0), "kaartje kent je dienst");
  for (let i = 0; i < 160 && !(await S(() => __akg.S.flags._mauerFilm)); i++) { await pg.evaluate(p => { const m = document.querySelector("#modalCard"), vis = x => x && !x.hidden && x.offsetParent !== null, ch = [...m.querySelectorAll("button.ch")].filter(vis), nx = m.querySelector("#nx"); const x = ch.find(k => p.some(q => k.innerText.toLowerCase().includes(q.toLowerCase()))) || (vis(nx) ? nx : null); if (x) x.click(); }, ["To your shift", a, c, d]); await pg.waitForTimeout(110); }
  ok(await S(() => !!(__akg.S.flags._mauerFilm && __akg.S.flags.walk && (__akg.S.flags.w4Lift || __akg.S.flags.w4Cross || __akg.S.flags.w4Booth))), `9 november: ${a} / ${c} / ${d}`);
}
// 7. 1992 en de eindes
for (const [id, fl, extra] of [["w4m92", "w4Sack"], ["w4p92", "w4RadIn2"], ["w4p92", "w4RadBack2"], ["w4p92", "w4RadIn"], ["w4i92", "w4IM", 1]]) { await start(4, "1992-mei");
  await pg.evaluate(([fl, x]) => { const S = __akg.S; S.flags[fl] = true; S.w4 = { post: null, off: {}, k: { m: 1, pke: 1 }, did: {}, ch: {}, im: x ? { n: 2, last: 1 } : null }; }, [fl, extra]);
  const row = await S(async () => { const P = await import("/js/posten.js"); const r = P.w4Row(); if (r) r.go(); return r && r.t; }); ok(!!row, `1992: ${row}`); await pg.waitForTimeout(900); await play([], id); ok(await pg.evaluate(id => !!__akg.S.w4.did[id], id), id); }
const ends = { bron: S => { S.w4 = { im: { n: 3 } }; }, slagboom: S => { S.flags.w4Lift = S.flags.w4Told = true; }, brieven: S => { S.flags.w4Posted = S.flags.w4PagelHold = true; }, tafel: S => { S.own = { keeper: "katrin" }; S.tunnel = { ...S.tunnel, e92: { katrin: "forgave" } }; S.gezin = 60; }, paginas: S => { S.dossier = 80; }, alleen: S => { S.gezin = 5; }, nee: S => { S.flags.refuse = true; S.geweten = 80; S.gezin = 5; } };
for (const [id, f] of Object.entries(ends)) { await start(4, "1992-dec"); await pg.evaluate(async f => { const S = __akg.S; S.flags.refuse = false; S.dossier = 20; S.gezin = 50; (0, eval)("(" + f + ")")(S); const E = await import("/js/ending.js"); E.finish(); }, f.toString()); await pg.waitForTimeout(400);
  const t = await text(), o = await S(() => __akg.S.over); ok(o === id && t.length > 400 && !/undefined|NaN/.test(t), `einde ${id} (${o})`); if (id === "slagboom") await pg.screenshot({ path: `${OUT}/einde.png` });
  const c = await pg.evaluate(async () => { const m = await import("/js/b26.js"); return m.readCode(m.codeOf(__akg.S)).end; }); ok(c === id, "code bewaart het einde"); }
const v1 = await pg.evaluate(async () => { const m = await import("/js/b26.js"); return m.readCode(globalThis.__old || "AKTE-0000-0000-0000-0000"); }); ok(v1 === null, "lege code geweigerd");
console.log(errs.length ? "FAIL\n" + errs.join("\n") : "W4 OK"); await b.close(); process.exit(errs.length ? 1 : 0);
