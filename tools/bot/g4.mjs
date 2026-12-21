// G4 (eigen figuren): uniformen per tijdvak (Volkspolizei/Polizei, Briefträger, Pioniere, FDJ), eigen hoofden op de wandelaars
// en de speler (ouder per Akte, ver weg het oude hoofd), cast met eigen kleding in de scènes, Pohl en de Volunteers in de straat.
// Gebruik: OUT=/tmp/g4 node tools/bot/g4.mjs [beurt …]   (PORT=, AKT= zoals de andere tests)
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const fs = await import("fs"), OUT = process.env.OUT || "/tmp/g4", AKT = process.env.AKT || "/tmp/akt"; fs.mkdirSync(OUT, { recursive: true });
const keys = process.argv.slice(2).length ? process.argv.slice(2) : ["1961-sep", "1976-jul", "1986-sep", "1992-mei"];
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const pg = await ctx.newPage(), errs = []; pg.on("pageerror", e => errs.push(e.message)); pg.on("console", m => { if (m.type() === "error" || /Model niet geladen/.test(m.text())) errs.push(m.text()); });
await pg.addInitScript(() => { if (!sessionStorage.getItem("akte-fresh")) sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 1 })); });
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && __akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(2000);
await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); }); await pg.addStyleTag({ content: "#hud,#nav,#coach,#mini,#miniw,#viewBtn,#labels,#toast,#popup,#flash,#abar,#modal,#sheet,#strip,#daycard{display:none!important}" });
let fail = 0; const ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) fail++; };
const shot = async n => { await pg.waitForTimeout(1400); await pg.screenshot({ path: `${OUT}/${n}.png` }); };
for (const key of keys) {
  const st = await pg.evaluate(async key => { const d = await import("./js/data.js"); const T = d.TURNS[d.turnIndex(key)]; const w = __akg.world; if (!w._sky0) { w._sky0 = w.setSky; w.setSky = () => {}; } w._sky0({ tod: "day", weather: "clear" });
    const S = __akg.S; S.ch = T.ch; S.civ = T.ch >= 4; S.t = d.turnIndex(key);
    w.setDistrict({ era: T.ch, key, bugs: {}, ims: {}, info: {}, spots: {}, spotsDim: {}, year: T.y, finale: false, pioneers: true, fdj: true });
    __akg.setMode("district", true); w.setWalking(true); const ui = await import("./js/ui.js"); ui.setWalkTurn(-1); __akg.refresh(); return { ch: T.ch, ...w.figStats() }; }, key);
  const W = st.walkers, ch = st.ch;
  const withHead = W.filter(x => x.fig !== "fig_punk" && x.head).length, punks = W.filter(x => x.fig === "fig_punk" && x.head).length;
  ok(withHead === W.filter(x => x.fig !== "fig_punk").length && !punks, `${key}: ${withHead} wandelaars met eigen hoofd, punk houdt zijn kuif`);
  ok(String(st.player).startsWith("you@" + ch), `${key}: speler = ${st.player}`);
  const uni = W.filter(x => x.fig === "fig_vopo" || x.fig === "fig_post");
  ok(uni.length === 3 && uni.every(x => x.uni === ch || (ch < 4 && x.uni < 4)), `${key}: uniformen (${uni.map(x => x.fig.slice(4) + x.uni).join(", ")})`);
  ok(st.pio.filter(Boolean).every(t => ch < 2 ? t[0] && !t[1] : !t[0] && t[1]), `${key}: Halstuch ${ch < 2 ? "alleen blauw" : "rood voor Thälmannpioniere"}`);
  ok(st.fdj.length === 8 && st.fdj.every(Boolean), `${key}: FDJ met hoofden`);
  // LOD: dichtbij eigen hoofd, ver weg niet
  const lod = await pg.evaluate(async () => { const w = __akg.world, PL = w._pl(), s = w.figStats(), v = s.walkers.find(x => x.vis && x.head && x.fig !== "fig_vopo"); PL.x = v.x + 2.5; PL.z = v.z + 0.4; PL.rot = Math.atan2(v.x - PL.x, v.z - PL.z); PL.yaw = PL.rot + Math.PI; PL.pitch = 0.1;
    await new Promise(r => setTimeout(r, 2500)); const s2 = w.figStats(); return { near: s2.near, faced: s2.faced }; });
  ok(lod.near > 0 && lod.near < lod.faced, `${key}: LOD ${lod.near} van ${lod.faced} dichtbij`);
  await shot(`${key}-1-dichtbij`);
  // uniform in beeld: naar de eerste zichtbare Vopo of postbode
  for (const f of ["fig_vopo", "fig_post"]) {
    const vis = await pg.evaluate(async f => { const w = __akg.world; const i = w.figStats().walkers.findIndex(x => x.fig === f && x.vis); if (i < 0) return false; w._camAt({ i, d: 2.0, h: 1.25 }); return true; }, f);
    if (vis) await shot(`${key}-2-${f.slice(4)}`);
    await pg.evaluate(() => __akg.world._camAt(null));
  }
  // Pioniere en FDJ bij de school
  await pg.evaluate(async key => { const d = await import("./js/data.js"); const T = d.TURNS[d.turnIndex(key)]; __akg.world.setDistrict({ era: T.ch, key, bugs: {}, ims: {}, info: {}, spots: {}, spotsDim: {}, year: T.y, finale: false, pioneers: true, fdj: true }); __akg.world._camAt({ group: "pioneers", k: 2, d: 2.6, h: 0.95, a: 0.5 }); }, key); await shot(`${key}-3-pioniere`);
  await pg.evaluate(() => __akg.world._camAt({ group: "fdj", k: 1, d: 3.0, h: 1.5, a: 0.4 })); await shot(`${key}-4-fdj`);
  // een gewone bewoner van dichtbij
  await pg.evaluate(() => { const w = __akg.world, W = w.figStats().walkers; const i = W.findIndex((x, j) => x.vis && x.head && !/vopo|post|stasi/.test(x.fig) && j > 2); w._camAt({ i, d: 1.6, h: 1.3 }); }); await shot(`${key}-5-bewoner`);
  await pg.evaluate(() => __akg.world._camAt(null));
  // cast in een scène: eigen kleding per Akte (geometrie wijkt af van het origineel)
  const cast = await pg.evaluate(async ch => { const I = await import("./js/interiors.js"), F = await import("./js/faces.js"), M = __akg.world.opsCtx().M;
    const geo = g => { let x; g.traverse(o => { if (o.isSkinnedMesh) x = o.geometry; }); return x; };
    const plain = geo(I.figure(M, "fig_stasi", 0, 0)), k = geo(I.figure(M, "fig_stasi", 0, 0, 0, 1.68, { face: F.faceFor("kessler", ch) })), t = geo(I.figure(M, "fig_burger", 0, 0, 0, 1.68, { face: F.faceFor("thomas", ch) }));
    const v = I.figure(M, "fig_vopo", 0, 0); let cap = 0; v.traverse(o => { if (o.userData.gear === "peak" && o.visible) cap++; });
    return { kessler: k !== plain, thomas: !!t, cap }; }, ch);
  ok(cast.kessler && cast.cap === 1, `${key}: Kessler in eigen kleding, Vopo in een scène met pet`);
}
// Pohl en de Volunteers in de straat (Akte I, ochtend)
const vol = await pg.evaluate(async () => { const d = await import("./js/data.js"); const T = d.TURNS[d.turnIndex("1961-sep")]; const S = __akg.S, w = __akg.world; S.ch = 1; S.civ = false; S.t = d.turnIndex("1961-sep");
  w.setDistrict({ era: 1, key: "1961-sep", bugs: {}, ims: {}, info: {}, spots: {}, spotsDim: {}, year: 1961, finale: false }); __akg.refresh();
  const PL = w._pl(); PL.x = -19.6; PL.z = -0.9; PL.rot = Math.PI / 2; PL.yaw = PL.rot + Math.PI; PL.pitch = 0.15; return true; });
await shot(`zz-bank`);
await pg.evaluate(() => { const PL = __akg.world._pl(); PL.x = -27.6; PL.z = 4.6; PL.rot = -Math.PI * 0.62; PL.yaw = PL.rot + Math.PI; PL.pitch = -0.15; });
await shot(`zz-pohl`);
ok(!errs.length, errs.length ? "FOUTEN:\n" + errs.join("\n") : "geen fouten");
console.log(fail ? `G4 FAIL (${fail})` : "G4 OK"); await b.close(); process.exit(fail ? 1 : 0);
