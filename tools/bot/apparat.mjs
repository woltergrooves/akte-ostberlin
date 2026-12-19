// Spoor A · fase Apparaat (19 dec): test van de vaste agenda (gesprekken), de gewone Dienstbesprechung, Der Bericht,
// de Beurteilung (Kessler over jou, jij over Kleist), de dagplan-regel en de regels bij de sprong.
// CH=1|2|3 PATH=0|1|2 node tools/bot/apparat.mjs   (vereist sync.sh + http-server op 8765). Schermafdrukken in /tmp/app.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const OUT = process.env.OUT || "/tmp/app", fs = await import("fs"); fs.mkdirSync(OUT, { recursive: true });
const CH = +(process.env.CH || 1), PATH = +(process.env.PATH_ || process.env.P || 0);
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
// speel een gesprek of kaartje door: #nx als die er is, anders de PATH-ste keuze
async function play(tag) {
  for (let i = 0; i < 160 && await open(); i++) {
    const r = await pg.evaluate(p => { const m = document.querySelector("#modalCard"), nx = m.querySelector("#nx"), vis = x => x && !x.hidden && x.offsetParent !== null && !x.disabled;
      const ch = [...m.querySelectorAll("button.ch")].filter(vis);
      if (vis(nx)) { nx.click(); return "nx"; } if (ch.length) { ch[Math.min(p, ch.length - 1)].click(); return "ch"; }
      const any = [...document.querySelectorAll("#modal button")].filter(vis); if (any.length) { any[0].click(); return "any"; } return null; }, PATH);
    if (i === 3) await shot(tag);
    if (!r) await pg.waitForTimeout(200); else await pg.waitForTimeout(120);
  }
  ok(!(await open()), `${tag}: doorgespeeld`);
}
const keys = await pg.evaluate(async ch => { const A = await import("/js/apparat.js"), D = await import("/js/data.js"); return Object.keys(A.SPECIAL).filter(k => D.TURNS[D.turnIndex(k)].ch === ch); }, CH);
for (const k of keys) {
  await pg.evaluate(async k => { const A = await import("/js/apparat.js"), D = await import("/js/data.js"); __akg.S.t = D.turnIndex(k); A.app().meet = -1;
    if (k === "1989-feb") A.app().kleistB = { score: 1, lie: true, aunt: false, lines: ["x"] };
    A.appGo(A.SPECIAL[k]); }, k);
  await pg.waitForTimeout(900);
  const isBer = await pg.evaluate(() => !!document.querySelector("#modal .berrep"));
  if (isBer) {
    await shot(`ber-${k}`);
    const bad = await pg.evaluate(async k => { const A = await import("/js/apparat.js"); return k === "1976-nov" ? [0, 3] : [1, 2]; }, k);
    const by = k === "1976-nov" ? "luedke" : "matthes", r0 = await pg.evaluate(by => __akg.S.app.rel[by] || 0, by);
    if (PATH === 0) { for (const i of bad) { await pg.locator(`.bs[data-i="${i}"]`).click(); await pg.waitForTimeout(100); } await pg.locator("#bback").click(); }
    else if (PATH === 1) { await pg.locator(`.bs[data-i="4"]`).click(); await pg.locator("#bback").click(); }
    else await pg.locator("#nx").click();
    await pg.waitForTimeout(300); await shot(`ber-${k}-r`); await play(`ber-${k}`);
    const st = await pg.evaluate((k) => ({ d: __akg.S.app.did["ber:" + (k === "1976-nov" ? "b76" : "b85")], l: __akg.S.app.later.length }), k);
    ok(PATH === 0 ? st.d === 2 : PATH === 1 ? st.d === 0 && st.l > 0 : st.d === "signed" && st.l > 0, `Bericht ${k} pad ${PATH}: ${JSON.stringify(st)}`);
  } else { await play(`sp-${k}`); ok(await pg.evaluate(k => !!__akg.S.app.did["sp:" + k], k), `vaste agenda ${k}: uitkomst ${await pg.evaluate(k => __akg.S.app.did["sp:" + k], k)}`); }
}
// gewone Dienstbesprechung: alle items van deze Akte
const pool = await pg.evaluate(async ch => (await import("/js/apparat.js")).POOL.filter(x => x.ch === ch).map(x => x.id), CH);
for (const id of pool) {
  await pg.evaluate(async id => { const A = await import("/js/apparat.js"); A.app().meet = -1; A.appGo({ k: "pool", item: A.POOL.find(x => x.id === id) }); }, id);
  await pg.waitForTimeout(300); if (id === pool[0]) await shot("pool"); await play(`pool-${id}`);
}
ok(await pg.evaluate(ch => __akg.S.app.pool.length, CH) === pool.length, `Dienstbesprechung: ${pool.length} items gedaan`);
// maandtik: wat er later van kwam
const inb = await pg.evaluate(async () => { const A = await import("/js/apparat.js"), n = __akg.S.inbox.length; A.app().later.forEach(l => l.t = 0); A.appMonth(); return __akg.S.inbox.length - n; });
ok(PATH === 0 && CH !== 2 || inb >= 0, `appMonth: ${inb} bericht(en)`);
// dagplan-regel op een werkdag
const row = await pg.evaluate(async () => { const A = await import("/js/apparat.js"), S = __akg.S; A.app().meet = -1; const i = S.days.findIndex((d, j) => j >= 1 && !d.free); if (i < 0) return "geen werkdag"; S.day.i = i; S.day.part = "morning"; const r = A.appRow("desk") || A.appRow("eve"); return r ? r.t : "leeg (alles gedaan)"; });
console.log("     dagplan:", row);
// Beurteilung: Kessler over jou (eerste review-maand van deze Akte; in Akte III december 1984 ook Kleist)
const rk = { 1: "1961-okt", 2: "1976-dec", 3: "1984-dec" }[CH];
await pg.evaluate(async rk => { const D = await import("/js/data.js"), R = await import("/js/rules.js"); __akg.S.t = D.turnIndex(rk); if (rk === "1984-dec") { const A = await import("/js/apparat.js"); A.appSet("kleistAunt", "kept"); delete A.app().kleistB; delete A.app().did.vote89; } R.review(() => { window.__revDone = 1; }); }, rk);
await pg.waitForTimeout(400); await shot("beurt");
if (await pg.locator("#bask").count()) { await pg.locator("#bask").click(); await pg.waitForTimeout(200); await shot("beurt-asked"); }
await pg.locator("#nx").click(); await pg.waitForTimeout(300);
if (CH === 3) { await shot("kleist"); await pg.locator('.bopt[data-k="life"][data-i="2"]').click(); await pg.waitForTimeout(100); await pg.locator("#nx").click(); await pg.waitForTimeout(300); }
await play("beurt-end");
const be = await pg.evaluate(() => ({ n: __akg.S.app.beurt.length, done: !!window.__revDone, k: __akg.S.app.kleistB }));
ok(be.n >= 1 && (be.done || await pg.evaluate(() => !!__akg.S.promo)), `Beurteilung bewaard (${be.n})`);
if (CH === 3) ok(be.k && be.k.aunt, "Kleist: tante in de beoordeling");
// Kaderakte-tab
await pg.evaluate(async () => { const K = await import("/js/kartei.js"); K.openKader("app"); }); await pg.waitForTimeout(300); await shot("kader");
ok(await pg.evaluate(() => /your colleagues/i.test(document.querySelector("#kader").innerText)), "Kaderakte: tab Assessments");
await pg.evaluate(async () => { const K = await import("/js/kartei.js"); K.closeKader(); });
const lines = await pg.evaluate(async ch => (await import("/js/apparat.js")).appLines(ch + 1), CH);
ok(lines.length > 0, `regels bij de sprong naar ${CH + 1}: ${lines.map(l => l[0]).join(", ")}`);
console.log(errs.length ? errs.join("\n") : "no errors");
console.log(fail.length || errs.length ? "APPARAT FAIL" : "APPARAT OK");
await b.close();
