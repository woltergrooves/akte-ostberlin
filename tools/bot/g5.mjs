// G5 (gevels): per tijdvak grauwer en vervallener (kogelgaten 1945, afgevallen pleister, roet), Husemannstraße 1984–86
// in de steigers en vanaf juni 1987 hersteld, WBS 70 met loggia's in 3D die verouderen, 1992 graffiti, schotels en steigers.
// Meet de gemiddelde helderheid/verzadiging van een gevelstrook per tijdvak en maakt schermafdrukken van dichtbij.
// Gebruik: OUT=/tmp/g5 node tools/bot/g5.mjs [beurt …]   (PORT=, AKT= zoals de andere tests)
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const fs = await import("fs"), OUT = process.env.OUT || "/tmp/g5", AKT = process.env.AKT || "/tmp/akt"; fs.mkdirSync(OUT, { recursive: true });
const keys = process.argv.slice(2).length ? process.argv.slice(2) : ["1961-sep", "1976-jul", "1985-sep", "1987-okt", "1992-mei"];
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const pg = await ctx.newPage(), errs = []; pg.on("pageerror", e => errs.push(e.message)); pg.on("console", m => { if (m.type() === "error" || /Model niet geladen/.test(m.text())) errs.push(m.text()); });
await pg.addInitScript(() => { if (!sessionStorage.getItem("akte-fresh")) sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 1 })); });
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && __akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(2000);
await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); }); await pg.addStyleTag({ content: "#hud,#nav,#coach,#mini,#miniw,#viewBtn,#labels,#toast,#popup,#flash,#abar,#modal,#sheet,#strip,#daycard{display:none!important}" });
let fail = 0; const ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) fail++; };
const shot = async n => { await pg.waitForTimeout(1400); await pg.screenshot({ path: `${OUT}/${n}.png` }); };
const look = (x, z, a, p = 0.12) => pg.evaluate(([x, z, a, p]) => { const PL = __akg.world._pl(); PL.x = x; PL.z = z; PL.rot = a; PL.yaw = a + Math.PI; PL.pitch = p; }, [x, z, a, p]);
const CELL = 9.5, res = {};
for (const key of keys) {
  const st = await pg.evaluate(async key => { const d = await import("./js/data.js"); const T = d.TURNS[d.turnIndex(key)]; const w = __akg.world; if (!w._sky0) { w._sky0 = w.setSky; w.setSky = () => {}; } w._sky0({ tod: "day", weather: "clear" });
    const S = __akg.S; S.ch = T.ch; S.civ = T.ch >= 4; S.t = d.turnIndex(key);
    const t0 = performance.now(); w.setDistrict({ era: T.ch, key, bugs: {}, ims: {}, info: {}, spots: {}, spotsDim: {}, year: T.y, finale: false }); const ms = performance.now() - t0;
    __akg.setMode("district", true); w.setWalking(true); const ui = await import("./js/ui.js"); ui.setWalkTurn(-1); __akg.refresh();
    // gevelstrook meten: gemiddelde kleur van alle geregistreerde strookcanvassen
    const F = await import("./js/facades.js"); return { ch: T.ch, y: T.y, ms: Math.round(ms), ...w.facStats(), tone: F.tone(0xb59a7a, false) }; }, key);
  res[key] = st; const ch = st.ch;
  console.log(`  ${key}: stadium ${st.st}${st.hus ? " (Husemann hersteld)" : ""}, ${st.tex} gevelteksturen, setDistrict ${st.ms} ms, Kollwitzstraße 12 #${st.tone.toString(16)}`);
  ok(st.st === ch, `${key}: gevelstadium ${st.st} = Akte ${ch}`);
  ok(st.hus === (st.y > 1987 || key === "1987-okt"), `${key}: Husemannstraße ${st.hus ? "hersteld" : "nog niet hersteld"}`);
  ok(st.scafHus === (ch === 3 && st.y >= 1984 && !st.hus), `${key}: steiger Husemannstraße ${st.scafHus ? "staat" : "weg"}`);
  ok((st.scaf92 === 2) === (ch === 4) && (st.dishes > 0) === (ch === 4), `${key}: 1992-steigers ${st.scaf92}, schotels ${st.dishes}`);
  // straatbeeld: Kollwitzstraße 12 en de buren, Husemannstraße, Plattenbau Greifswalder Straße
  await look(-3 * CELL + 1.4, 0.5 * CELL - 0.6, -2.5, 0.25); await shot(`${key}-1-kollwitz`);
  await look(-3.5 * CELL + 0.6, 0.38 * CELL, -2.0, 0.18); await shot(`${key}-2-husemann`);
  await look(-3 * CELL + 1.5, -1.5 * CELL + 0.2, -2.6, 0.3); await shot(`${key}-3-lychener`);
  if (ch >= 2) { await look(3 * CELL - 3.0, -1.5 * CELL + 0.8, Math.PI - 0.35, 0.5); await shot(`${key}-4-greif`); }
  if (ch === 4) { await look(-1 * CELL + 0.4, -0.5 * CELL + 0.9, 0.2, 0.25); await shot(`${key}-5-steiger`); }
}
// verval neemt toe: Kollwitzstraße 12 wordt per Akte donkerder/grauwer
const lum = h => { const r = (h >> 16) & 255, g = (h >> 8) & 255, b = h & 255; return { l: 0.3 * r + 0.59 * g + 0.11 * b, s: Math.max(r, g, b) - Math.min(r, g, b) }; };
const seq = keys.filter(k => res[k]).map(k => lum(res[k].tone));
ok(seq.every((v, i) => !i || v.l <= seq[i - 1].l + 0.5) && seq.every((v, i) => !i || v.s <= seq[i - 1].s + 0.5), `gevels worden per Akte grauwer en donkerder (${seq.map(v => Math.round(v.l) + "/" + v.s).join(" → ")})`);
// terug naar 1961: alles weer zoals het was (zelfde zaadje)
const back = await pg.evaluate(async () => { const w = __akg.world; w.setDistrict({ era: 1, key: "1961-sep", bugs: {}, ims: {}, info: {}, spots: {}, spotsDim: {}, year: 1961, finale: false }); return w.facStats(); });
ok(back.st === 1 && !back.scafHus && !back.scaf92 && !back.dishes, "terug naar 1961: geen steigers, geen schotels");
ok(!errs.length, errs.length ? "FOUTEN:\n" + errs.join("\n") : "geen fouten");
console.log(fail ? `G5 FAIL (${fail})` : "G5 OK"); await b.close(); process.exit(fail ? 1 : 0);
