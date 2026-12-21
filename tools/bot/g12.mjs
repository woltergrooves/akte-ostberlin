// G1 + G2 (licht en nabewerking): vaste schermafdrukken per tijdvak, om vóór en na te vergelijken.
// Gebruik: OUT=/tmp/g12-na node tools/bot/g12.mjs [1961-sep 1976-jul 1986-sep 1992-mei]   (PORT=, AKT= zoals de andere tests)
// Per beurt: kantoor, de wijk van boven, lopen (start bij Kollwitzstraße), de Muur (Bernauer Straße), schemer, nacht met regen,
// thuis (flat) en een kamer van de dienst (op-kantoor). Meldt fouten, en controleert dat het beeld niet zwart of uitgebeten is.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const fs = await import("fs"), OUT = process.env.OUT || "/tmp/g12", AKT = process.env.AKT || "/tmp/akt"; fs.mkdirSync(OUT, { recursive: true });
const keys = process.argv.slice(2).length ? process.argv.slice(2) : ["1961-sep", "1976-jul", "1986-sep", "1992-mei"];
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const pg = await ctx.newPage(), errs = []; pg.on("pageerror", e => errs.push(e.message));
await pg.addInitScript(() => { if (!sessionStorage.getItem("akte-fresh")) sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 1 })); });
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && __akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(2000);
await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); }); await pg.addStyleTag({ content: "#hud,#nav,#coach,#mini,#miniw,#viewBtn,#labels,#toast,#popup,#flash,#abar,#modal,#sheet,#strip,#daycard{display:none!important}" });
// gemiddelde helderheid van het canvas (0–255): zwart of wit = fout
const sharp = (await import("module")).createRequire(new URL("../package.json", import.meta.url))("sharp");
const lum = async file => { const { data } = await sharp(file).resize(48, 96).removeAlpha().raw().toBuffer({ resolveWithObject: true }); let t = 0; for (let i = 0; i < data.length; i += 3) t += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]; return Math.round(t / (data.length / 3)); };
const bad = [];
async function shot(name, lo = 8, hi = 235) { await pg.waitForTimeout(1600); await pg.screenshot({ path: `${OUT}/${name}.png` }); const l = await lum(`${OUT}/${name}.png`); if (l < lo || l > hi) bad.push(`${name}: helderheid ${l}`); return l; }
for (const key of keys) {
  const set = (tod, weather) => pg.evaluate(async ([key, tod, weather]) => { const d = await import("./js/data.js"); const T = d.TURNS[d.turnIndex(key)]; const w = __akg.world; if (!w._sky0) { w._sky0 = w.setSky; w.setSky = () => {}; } w._sky0({ tod, weather }); __akg.world.setDistrict({ era: T.ch, key, bugs: {}, ims: {}, info: {}, spots: {}, spotsDim: {}, year: T.y, finale: false }); }, [key, tod, weather]);
  const row = [];
  await set("day", "clear"); await pg.evaluate(() => __akg.setMode("office")); row.push("office " + await shot(`${key}-1-kantoor`, 6));
  await pg.evaluate(() => { __akg.setMode("district", true); __akg.world.setWalking(false); }); row.push("top " + await shot(`${key}-2-wijk`));
  await pg.evaluate(() => { __akg.world.setWalking(true); const p = __akg.world._pl(); p.x = -24; p.z = 6.5; p.yaw = Math.PI * 0.75; p.rot = -Math.PI * 0.25; p.pitch = 0.12; }); row.push("walk " + await shot(`${key}-3-lopen`));
  await pg.evaluate(() => { const p = __akg.world._pl(); p.x = -8.6; p.z = __akg.world.opsCtx().borderZ().hint - 2.2; p.yaw = Math.PI; p.rot = 0; p.pitch = 0.16; }); row.push("wall " + await shot(`${key}-4-muur`));
  await set("morning", "clear"); await pg.evaluate(() => { const p = __akg.world._pl(); p.x = -24; p.z = 6.5; p.yaw = Math.PI * 0.75; p.rot = -Math.PI * 0.25; p.pitch = 0.12; }); row.push("morning " + await shot(`${key}-4b-ochtend`));
  await set("dusk", "clear"); await pg.evaluate(() => { const p = __akg.world._pl(); p.x = -24; p.z = 6.5; p.yaw = Math.PI * 0.75; p.rot = -Math.PI * 0.25; }); row.push("dusk " + await shot(`${key}-5-schemer`));
  await set("night", "rain"); row.push("night " + await shot(`${key}-6-nacht-regen`, 3));
  await set("day", "clear"); await pg.evaluate(() => { __akg.world.setWalking(false); __akg.ix.enterInterior("flat", "kollwitz"); }); row.push("flat " + await shot(`${key}-7-thuis`, 6));
  await pg.evaluate(() => { __akg.ix.enterInterior("op", "mfs", { op: { room: "office", figs: [] } }); }); row.push("op " + await shot(`${key}-8-dienst`, 6));
  await pg.evaluate(() => { __akg.setMode("district", true); });
  console.log(key, row.join(" · "));
}
console.log(bad.length ? "FOUT helderheid (te donker of te licht):\n" + bad.join("\n") : "helderheid ok");
console.log(errs.length ? "FOUTEN:\n" + errs.join("\n") : "G12 OK"); await b.close();
