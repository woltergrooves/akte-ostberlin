// W1c-test in echte tijd: speler staat bij de plek, de bewoner loopt er zelf heen en valt op (onDoor uit world.js), daarna zit hij er.
// (de tocht wordt doorgespoeld tot acht meter voor de deur: software-rendering is traag)
// CH=3 ID=watch88 AT=-17,4.5 node tools/bot/loosewalk.mjs
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const fs = await import("fs"), OUT = process.env.OUT || "/tmp/w1c", AKT = process.env.AKT || "/tmp/akt"; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const pg = await ctx.newPage(), errs = []; pg.on("pageerror", e => errs.push(e.message)); const ch = +(process.env.CH || 3), id = process.env.ID || "watch88", at = (process.env.AT || "-17,5").split(",").map(Number);
await pg.addInitScript(c => { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: c })); }, ch);
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 }); await pg.waitForTimeout(1500);
const clear = () => pg.evaluate(() => { for (let k = 0; k < 20; k++) { __akg.closeModal(); __akg.closeSheet(); } }); await clear(); await pg.evaluate(() => __akg.setMode("district")); await pg.waitForTimeout(1000); await clear();
const set = d => pg.evaluate(async ([id, d, at]) => { const D = await import("./js/data.js"), L = await import("./js/loose.js"), ui = await import("./js/ui.js"), st = await import("./js/state.js"), S = st.S, E = L.LOOSE[id];
  if (!d) { S.t = D.turnIndex(E.from); S.days = __akg.clock.monthDays(S, {}); S.day = { i: 0, part: "morning" }; S.days.forEach(x => x.free = false); S.queue = []; S.loose = {}; S.str = { t: S.t, list: {}, done: {}, skip: {} }; L.looseMonth(); }
  S.day.i = d; S.day.part = { morning: "morning", day: "day", dusk: "evening" }[E.tod]; ui.refresh(); st.world.setWalking(true); const PL = st.world.opsCtx().PL; PL.x = at[0]; PL.z = at[1]; PL.yaw = 0.5; PL.rot = 3; PL.pitch = 0.1; return S.loose[id].who.map(q => st.P(q).name); }, [id, d, at]);
let bad = 0; console.log(await set(0));
for (const d of [0, 1]) { if (d) await set(1); let s = d, t = 0; while (s < d + 1 && t < 150) { await pg.waitForTimeout(1000); t++; await pg.evaluate(async id => { const ui = await import("./js/ui.js"), o = (await import("./js/state.js")).world.opsCtx(); ui.walkMap.forEach((w, i) => { const T = w && __akg.S.loose[id].who.includes(w.pid) && o.walkers[i].userData.trip; if (T && T.st === "go" && T.dir > 0 && T.s < T.len - 8) T.s = T.len - 8; }); }, id); s = await pg.evaluate(id => __akg.S.loose[id].s, id); } console.log(`day ${d + 1}: s=${s} after ${t}s`, await pg.evaluate(() => document.querySelector("#toast").innerText + " ‖ " + (document.querySelector("#modal").classList.contains("open") ? document.querySelector("#modalCard").innerText.slice(0, 90).replace(/\n+/g, " | ") : ""))); if (s !== d + 1) bad++; await pg.screenshot({ path: `${OUT}/walk-${id}-${d + 1}.png` }); await clear(); }
await set(2); await pg.waitForTimeout(4000); await pg.screenshot({ path: `${OUT}/walk-${id}-3.png` }); console.log("act:", await pg.evaluate(() => document.querySelector("#act").textContent));
console.log(errs.join("\n") || "no errors", bad ? "BAD" : "WALK OK"); await b.close();
