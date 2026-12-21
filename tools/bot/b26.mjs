// Q7 · Berlin, 2026: tekst per lezer, code heen en terug, eindscherm met code + kopieerknop, archief toont de codes.
// node tools/bot/b26.mjs   (env PORT, AKT, OUT)
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const PORT = process.env.PORT || 8765, AKT = process.env.AKT || "/tmp/akt", URL = `http://localhost:${PORT}/index.html`, OUT = process.env.OUT || "/tmp";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ path: `${AKT}/package/${m[1]}` }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error" && !/favicon|404/.test(m.text())) errs.push("CONSOLE " + m.text()); });
const ok = (c, msg) => { if (!c) errs.push("FAIL " + msg); console.log((c ? "  ok  " : "  FOUT ") + msg); };
const bad = t => /undefined|NaN|\[object|null/.test(t);
const start = async ch => { await pg.goto(URL.replace(/index.*/, "css/fonts.css")); await pg.evaluate(c => { localStorage.clear(); sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: c })); }, ch); await pg.goto(URL);
  await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1000); await pg.evaluate(() => { __akg.closeModal(); __akg.S.queue.length = 0; }); };

// 1. code: willekeurige feiten heen en terug, en een fout teken wordt geweigerd
await start(1);
const rt = await pg.evaluate(async () => { const m = await import("./js/b26.js"); const S = __akg.S, res = [];
  for (let i = 0; i < 300; i++) {
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const fake = { over: pick(["overgelopen", "major", "naam", "westen", "nee"]), ch: pick([1, 2, 3, 4]), rank: pick([0, 1, 2, 3, 4]), geweten: Math.random() * 100, gezin: Math.random() * 100, rep: { buurt: Math.random() * 100 },
      own: { keeper: pick(["pohl", "gerd", "kessler", "katrin", undefined]), guess: pick(["pohl", "gerd", undefined]) }, flags: {}, people: [], wrongs: [], frei: {},
      tunnel: { dead: pick(["Horst Wendt", "Ilse Brenner", undefined]), report62: pick([true, false, "edited", undefined]), kidEnd: null, e92: { thomas: pick(["forgave", "not", "never"]), kid: "not", katrin: "never", kessler: "forgave", writer: "ask" }, told92: pick(["all", "read", undefined]), folder89: pick(["shred", "kid", undefined]), list89: { by: pick(["you", "none"]) }, shred89: pick(["you", "colleagues", undefined]) } };
    const f = m.facts(fake); f.kid = null; const c = m.codeOf({ ...fake, ch: fake.ch < 2 ? fake.ch : 1 });   // kidOf hangt aan S; niet in de nep-staat
    const f1 = m.facts({ ...fake, ch: fake.ch < 2 ? fake.ch : 1 }), back = m.readCode(c);
    const same = back && m.FIELDS.every(([k]) => (f1[k] ?? null) === (back[k] ?? null) || (k === "rank" && f1[k] === back[k]));
    res.push({ c, same });
  }
  const one = res[0].c, broken = one.slice(0, -1) + (one.endsWith("0") ? "1" : "0");
  return { all: res.every(r => r.same), len: res.map(r => r.c.length), first: one, broken: m.readCode(broken), lower: !!m.readCode(one.toLowerCase().replace(/-/g, " ")) };
});
ok(rt.all, "300 codes: alle velden komen terug");
ok(rt.len.every(n => n === 24), "altijd 24 tekens (AKTE-XXXX-…): " + rt.first);
ok(rt.broken === null, "fout controleteken wordt geweigerd");
ok(rt.lower, "kleine letters en spaties worden gelezen");

// 2. lezers: elke soort tekst zonder gaten
const rd = await pg.evaluate(async () => { const m = await import("./js/b26.js"); const S = __akg.S, out = {};
  const p = S.people.find(q => !q.family && !q.secretIM && q.status === "vrij");
  const base = () => { S.wrongs = []; S.people.forEach(q => { if (q._st) { q.status = q._st; delete q._st; } }); };
  base(); S.wrongs = [{ innocent: p.id, culprit: p.id, month: "Oct 1961" }]; out.wrong = [m.reader(S).k, m.berlin26(S).join(" ")];
  base(); p._st = p.status; p.status = "gevangen"; p.pages = 23; out.gevangen = [m.reader(S).k, m.berlin26(S).join(" ")];
  base(); p._st = p.status; p.status = "zersetzt"; out.zersetzt = [m.reader(S).k, m.berlin26(S).join(" ")];
  base(); out.none = [m.reader(S).k, m.berlin26(S).join(" ")];
  base(); return out; });
for (const [k, [got, t]] of Object.entries(rd)) ok(got === k && /Frankfurter Allee/.test(t) && /U8/.test(t) && !bad(t), `lezer ${k}: ${t.slice(230, 360)}`);
await start(2);
const rd2 = await pg.evaluate(async () => { const m = await import("./js/b26.js"); const S = __akg.S; S.people.forEach(p => { if (["gevangen", "zersetzt"].includes(p.status)) p.status = "vrij"; }); S.wrongs = [];
  const a = [m.reader(S).k, m.berlin26(S).join(" ")]; S.tunnel = S.tunnel || {}; const kid = a[0]; return { a }; });
ok(["kid", "jens"].includes(rd2.a[0]) && !bad(rd2.a[1]), `Akte II zonder slachtoffers: ${rd2.a[0]}: ${rd2.a[1].slice(230, 380)}`);

// 3. eindscherm: blok + code + kopiëren; archief toont de code
await start(3);
await pg.evaluate(async () => { const e = await import("./js/ending.js"); e.finish("naam"); });
await pg.waitForTimeout(500);
const es = await pg.evaluate(() => { const m = document.querySelector("#modal.open #modalCard"); const b = m && m.querySelector(".b26"); return b ? { t: b.textContent.replace(/\s+/g, " "), code: b.querySelector("#b26code").textContent } : null; });
ok(es && /Berlin, 2026/.test(es.t) && /^AKTE-/.test(es.code) && !bad(es.t), "eindscherm: Berlin, 2026 + code " + (es && es.code));
await pg.evaluate(() => document.querySelector(".b26").scrollIntoView()); await pg.screenshot({ path: OUT + "/b26-end.png" });
await pg.evaluate(() => document.querySelector("#b26copy").click()); await pg.waitForTimeout(300);
ok(await pg.evaluate(() => /Copied|Selected/.test(document.querySelector("#b26copy").textContent)), "kopieerknop reageert");
const back = await pg.evaluate(async c => (await import("./js/b26.js")).readCode(c), es.code);
ok(back && back.end === "naam" && back.ch === 3, "code van het eindscherm leest terug: " + JSON.stringify(back));
await pg.evaluate(() => document.querySelector("#nx").click()); await pg.waitForTimeout(800);
await pg.evaluate(() => document.querySelector("#arc").click()); await pg.waitForTimeout(400);
const ar = await pg.evaluate(() => (document.querySelector("#modal.open #modalCard") || {}).textContent || "");
ok(ar.includes(es.code) && /codes for Berlin Metro Life/.test(ar), "archief op het titelscherm toont de code");

console.log(errs.length ? "FOUTEN:\n" + errs.join("\n") : "B26 OK");
await b.close(); process.exit(errs.length ? 1 : 0);
