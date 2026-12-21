// G3 (straatmeubilair en voorwerpen per jaar): telt per beurt wat er in de wijk staat en maakt schermafdrukken
// (bij de voordeur van Kollwitzstraße 12, de wijk van boven, het kantoor, thuis). Controleert de regels van de historicus:
// geen Schwalbe in Akte I, kolen alleen in het stookseizoen, vuilniszakken alleen in 1992, auto's onder een zeil vanaf Akte II.
// Gebruik: OUT=/tmp/g3 node tools/bot/g3.mjs [beurt …]   (PORT=, AKT= zoals de andere tests)
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const fs = await import("fs"), OUT = process.env.OUT || "/tmp/g3", AKT = process.env.AKT || "/tmp/akt"; fs.mkdirSync(OUT, { recursive: true });
const keys = process.argv.slice(2).length ? process.argv.slice(2) : ["1961-sep", "1962-jan", "1976-jul", "1976-dec", "1986-sep", "1988-jan", "1992-jan", "1992-mei"];
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const pg = await ctx.newPage(), errs = []; pg.on("pageerror", e => errs.push(e.message)); pg.on("console", m => { if (/Model niet geladen/.test(m.text())) errs.push(m.text()); });
await pg.addInitScript(() => { if (!sessionStorage.getItem("akte-fresh")) sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 1 })); });
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && __akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(2000);
await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); }); await pg.addStyleTag({ content: "#hud,#nav,#coach,#mini,#miniw,#viewBtn,#labels,#toast,#popup,#flash,#abar,#modal,#sheet,#strip,#daycard{display:none!important}" });
const bad = [], shot = async n => { await pg.waitForTimeout(1500); await pg.screenshot({ path: `${OUT}/${n}.png` }); };
for (const key of keys) {
  const c = await pg.evaluate(async key => { const d = await import("./js/data.js"); const T = d.TURNS[d.turnIndex(key)]; const w = __akg.world; if (!w._sky0) { w._sky0 = w.setSky; w.setSky = () => {}; } w._sky0({ tod: "day", weather: "clear" });
    __akg.S.ch = T.ch; __akg.S.civ = T.ch >= 4; w.setDistrict({ era: T.ch, key, bugs: {}, ims: {}, info: {}, spots: {}, spotsDim: {}, year: T.y, finale: false }); return { ch: T.ch, n: w.furniture() }; }, key);
  const n = c.n, sum = p => Object.entries(n).filter(([k]) => k.startsWith(p)).reduce((a, [, v]) => a + v, 0), mon = key.split("-")[1].slice(0, 3);
  const heat = ["okt", "nov", "dec", "jan", "feb", "mrt", "apr"].includes(mon);
  if (c.ch === 1 && sum("schw") > 0) bad.push(`${key}: Schwalbe in Akte I`);
  if (c.ch >= 2 && sum("schw") === 0) bad.push(`${key}: geen Schwalbe`);
  if (heat !== (n.coal > 0)) bad.push(`${key}: kolen ${n.coal} in ${mon}`);
  if ((c.ch >= 4) !== (n.bag > 0)) bad.push(`${key}: vuilniszakken ${n.bag}`);
  if ((c.ch >= 2) !== (n.covered > 0)) bad.push(`${key}: auto onder zeil ${n.covered}`);
  if (!n.bin || !n.letterbox) bad.push(`${key}: geen tonnen of brievenbus`);
  console.log(key, JSON.stringify(n));
  await pg.evaluate(() => { __akg.setMode("district", true); __akg.world.setWalking(false); }); await shot(`${key}-1-wijk`);
  await pg.evaluate(() => { const w = __akg.world; w.setWalking(true); const p = w._pl(); p.x = -24; p.z = 6.5; p.yaw = Math.PI * 0.75; p.rot = -Math.PI * 0.25; p.pitch = 0.12; }); await shot(`${key}-2-straat`);
  await pg.evaluate(() => { const p = __akg.world._pl(); p.x = -29.6; p.z = 3.2; p.yaw = 0; p.rot = Math.PI; p.pitch = 0.1; }); await shot(`${key}-3-nr12`);
  for (const k of ["coal", "schw", "bike", "covered", "bag", "letterbox"]) { const at = await pg.evaluate(k => __akg.world.furniture(k)[1] || __akg.world.furniture(k)[0], k); if (!at) continue;
    await pg.evaluate(([x, z]) => { __akg.world.setWalking(false); __akg.world.look(x, z, 30); }, at); await shot(`${key}-z-${k}`); }
  await pg.evaluate(() => { __akg.world.setWalking(false); __akg.setMode("office"); }); await shot(`${key}-4-kantoor`);
  await pg.evaluate(() => { __akg.ix.enterInterior("flat", "kollwitz"); }); await shot(`${key}-5-thuis`);
  await pg.evaluate(() => { __akg.setMode("district", true); });
}
console.log(bad.length ? "FOUT:\n" + bad.join("\n") : "regels ok");
console.log(errs.length ? "FOUTEN:\n" + errs.join("\n") : "G3 OK"); await b.close();
