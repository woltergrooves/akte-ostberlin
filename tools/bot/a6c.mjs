// 6c · losse test van de nieuwe dingen: fotolab (eigen rolletje + afdruk 1962), proeven altijd bewaard,
// voorbijgangers (regel/roddel/merkje), Skatspelers op straat, speeltijdteller. node tools/bot/a6c.mjs
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const PORT = process.env.PORT || 8765, AKT = process.env.AKT || "/tmp/akt", URL = `http://localhost:${PORT}/index.html`;
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ path: `${AKT}/package/${m[1]}` }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error" && !/favicon|404/.test(m.text())) errs.push("CONSOLE " + m.text()); });
const ok = (c, msg) => { if (!c) errs.push("FAIL " + msg); console.log((c ? "  ok  " : "  FOUT ") + msg); };
const fresh = async ch => { await pg.goto(URL.replace(/index.*/, "css/fonts.css")); await pg.evaluate(ch => { localStorage.clear(); sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch })); }, ch); await pg.goto(URL); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 }); await pg.evaluate(() => __akg.closeModal()); };
const clickAll = async (max = 60) => { for (let i = 0; i < max; i++) { const did = await pg.evaluate(() => { const m = document.querySelector("#modal"); if (!m.classList.contains("open")) return false; const b = m.querySelector("#nx:not([hidden]):not([disabled])") || m.querySelector("button.ch:not([disabled])") || m.querySelector("button.next:not([disabled])"); if (!b) return false; b.click(); return true; }); if (!did) return; await pg.waitForTimeout(150); } };

// 1 · fotolab
await fresh(2);
let r = await pg.evaluate(async () => { const S = __akg.S, m = await import("./js/opsphoto.js"), ck = __akg.clock; S.day.i = Math.max(1, S.day.i); while (ck.today() && ck.today().free && S.day.i < S.days.length - 1) S.day.i++;
  S.flags.photoKept = 1; const due62 = m.print62Due(); m.print62(); return { due62 }; });
ok(r.due62, "afdruk 1962 staat klaar met photoKept");
for (let i = 0; i < 2; i++) { await pg.click("#modal [data-k]"); await pg.waitForTimeout(200); }
const txt62 = await pg.evaluate(() => document.querySelector("#modal").innerText);
await pg.click("#modal #nx"); await pg.waitForTimeout(300);
r = await pg.evaluate(() => { const S = __akg.S; return { lab: S.lab62 && S.lab62.picks.length, notes: (S.notes || []).filter(n => /^n62p_/.test(n.k)).map(n => n.k), keeper: S.own.keeper, half: S.day.half }; });
ok(r.lab === 2, `twee details vergroot (${r.keeper}; notities ${r.notes.join(",") || "geen"}; half dagdeel ${r.half})`);
console.log("     " + txt62.replace(/\s+/g, " ").slice(0, 420));
await pg.evaluate(() => __akg.closeModal());
r = await pg.evaluate(async () => { const S = __akg.S, m = await import("./js/opsphoto.js"); S.lab12 = null; S.films = [{ id: "m25ball", t: S.t }]; m.labDesk(); return document.querySelector("#modal").innerText.slice(0, 80); });
await pg.evaluate(() => { const b = [...document.querySelectorAll("#modal button.ch")].find(x => /foot of the wall/.test(x.innerText)); b && b.click(); }); await pg.waitForTimeout(300); await clickAll(4);
r = await pg.evaluate(() => { const S = __akg.S; return { done: S.films.every(f => f.done), inbox: (S.inbox || []).some(x => /Lichtbild/.test(x.title)) }; });
ok(r.done && r.inbox, "eigen rolletje (m25ball) ontwikkeld, Lichtbild in de post");

// 2 · proef altijd bewaard
await pg.evaluate(async () => { const { talk } = await import("./js/talk.js"); talk({ cast: {}, start: "a", nodes: { a: { lines: [{ who: "nar", t: "A sample of type.", note: { k: "s99test", txt: "Sample · test" } }], end: "k" } } }, { done: () => __akg.closeModal() }); });
await pg.waitForTimeout(2500); await clickAll(6);
r = await pg.evaluate(() => (__akg.S.notes || []).some(n => n.k === "s99test"));
ok(r, "typemachineproef zonder Notieren toch in het notitieboek");

// 3 · voorbijgangers en Skat
r = await pg.evaluate(async () => { const S = __akg.S, ps = await import("./js/passers.js"), out = { k: {}, ex: [] };
  for (const ch of [1, 2, 3]) { S.ch = ch; for (let i = 0; i < 40; i++) { const x = ps.passerLine(); out.k[x.k] = (out.k[x.k] || 0) + 1; if (i < 2) out.ex.push(x.t); } }
  S.ch = 2; S.civ = true; out.ex.push(ps.passerLine().t); S.civ = false;
  const ui = await import("./js/ui.js"); ui.assignWalkers(); out.tags = ui.walkMap.filter(w => w.pid).map(w => w.name || w.tag).slice(0, 5);
  const we = await import("./js/weekend.js"), p = S.people.find(p => /^p\d/.test(p.id) && p.status === "vrij" && !p.family), q = S.people.find(x => x !== p && /^p\d/.test(x.id) && x.status === "vrij");
  S.skat = { ch: S.ch, p: [p.id, q.id], tr: 0, n: {}, pts: 0 }; out.s0 = we.skatHello(p); S.skat.n = { [S.t]: 1 }; S.skat.tr = -1; out.s1 = we.skatHello(p); out.mate = we.skatMate(p);
  return out; });
ok(r.k.line > 0 && r.k.gossip > 0, `voorbijgangers: ${JSON.stringify(r.k)}`); r.ex.forEach(x => console.log("     " + x));
ok(r.tags.length > 0 && r.tags.every(Boolean), `merkjes bewoners: ${r.tags.join(" | ")}`);
ok(r.s0 && r.s1 && r.mate, "Skatspeler groet op straat"); console.log("     " + r.s0 + "\n     " + r.s1);
// kaartje van een onbekende voorbijganger echt openen
r = await pg.evaluate(async () => { const ui = await import("./js/ui.js"), w = await import("./js/wijk.js"); const i = ui.walkMap.findIndex(x => x.anon === "anon"); if (i < 0) return "geen"; w.walkerCard(i); return document.querySelector("#modal").innerText.replace(/\s+/g, " ").slice(0, 200); });
ok(r && r !== "geen", "kaartje voorbijganger: " + r); await clickAll(3);

// 4 · speeltijd
await pg.evaluate(() => __akg.setMode("district"));
for (let i = 0; i < 4; i++) { await pg.mouse.click(5, 300); await pg.waitForTimeout(3200); }
r = await pg.evaluate(() => ({ p: __akg.S.play, g: localStorage.getItem("akte-play-v1") }));
ok(r.p && r.p["2"] && r.p["2"].all > 0, `speeltijd: ${JSON.stringify(r.p)}`);

await b.close();
console.log(errs.length ? "FOUTEN:\n" + [...new Set(errs)].join("\n") : "A6C OK");
process.exit(errs.length ? 1 : 0);
