// Q6-test: eigen hoofden (portretten per Akte, scène met gezichten), stemmen (gebrabbel, browserstem), muziek en omgeving, menu's.
// node tools/bot/q6.mjs   (vereist sync.sh + http-server; PORT=, AKT=, OUT=)
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
import fs from "fs";
const PORT = process.env.PORT || 8765, AKT = process.env.AKT || "/tmp/akt", OUT = process.env.OUT || "/tmp/q6";
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, (r) => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync(AKT + "/package/" + m[1]) }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
await pg.addInitScript(() => { try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 1 })); } catch (e) {} });
await pg.goto(`http://localhost:${PORT}/index.html`); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 60000 });
await pg.waitForTimeout(1200); await pg.mouse.click(5, 400); await pg.evaluate(() => __akg.closeModal());
let fail = 0; const ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) fail++; };

// 1. hoofden: elke hoofdfiguur heeft per Akte een eigen portret, verschillend van de andere figuren met hetzelfde lichaam
const r1 = await pg.evaluate(async () => {
  const T = await import("./js/talk.js"), F = await import("./js/faces.js"); const S = __akg.S, out = {};
  for (const ch of [1, 2, 3, 4]) { S.ch = ch; out[ch] = {};
    for (const [n, fig] of [["Kessler", "fig_stasi"], ["Fuchs", "fig_stasi"], ["You", "fig_stasi"], ["Thomas", "fig_burger"], ["Herr Pohl", "fig_burger"], ["Katrin", "fig_vrouw"], ["Gerd", "fig_arbeider"]]) out[ch][n] = (T.portrait({ n, fig }) || "").length; }
  S.ch = 1; const plain = T.portrait({ fig: "fig_stasi" });
  const ids = ["kessler", "thomas", "katrin", "fuchs", "pohl", "gerd", "you"], ages = ids.map(id => [1, 2, 3, 4].map(c => (F.faceFor(id, c) || {}).age));
  return { out, plain: plain.length, ages, unknown: F.faceId("The jury chairman"), heider: F.faceId("Ralf Heider · IMB „Lenz“"), sabine: F.faceId("Sabine") };
});
ok(Object.values(r1.out).every(o => Object.values(o).every(n => n > 2000)), "portretten per Akte: " + JSON.stringify(r1.out[3]));
ok(r1.heider === "heider" && r1.sabine === "sabine" && r1.unknown === null, "namen → hoofden (Heider, Sabine, onbekend = geen)");
ok(r1.ages.every(a => a.every((x, i) => i === 0 || x > a[i - 1])), "ouder per Akte");
// raster voor het oog
await pg.evaluate(async () => { const T = await import("./js/talk.js"); const S = __akg.S; let h = "";
  for (const ch of [1, 2, 3, 4]) { S.ch = ch; for (const [n, fig] of [["Kessler", "fig_stasi"], ["Fuchs", "fig_stasi"], ["Thomas", "fig_burger"], ["Katrin", "fig_vrouw"], ["Herr Pohl", "fig_burger"], ["Gerd", "fig_arbeider"]]) h += `<img src="${T.portrait({ n, fig })}" style="width:60px">`; h += "<br>"; }
  S.ch = 1; const d = document.createElement("div"); d.id = "q6grid"; d.style.cssText = "position:fixed;inset:0;z-index:999;background:#111"; d.innerHTML = h; document.body.appendChild(d); });
await pg.screenshot({ path: OUT + "/q6-faces.png" }); await pg.evaluate(() => document.getElementById("q6grid").remove());

// 2. een gesprek met gezichten en gebrabbel (Thomas, sep. 1961), en de 3D-scène van x5b met gezichten
await pg.evaluate(() => { const S = __akg.S; const q = { src: "story", key: "1961-sepb", idx: 0 }; S.queue.push(q); __akg.openEvent(q); });
await pg.waitForTimeout(2500);
for (let i = 0; i < 20; i++) { if (await pg.evaluate(() => !!document.querySelector(".tkp.on img[src^=data], .tk.rg") || !document.querySelector("#modal.k-talk.open"))) break; await pg.evaluate(() => { const n = document.querySelector("#nx"); if (n && !n.hidden) n.click(); }); await pg.waitForTimeout(500); }
const r2 = await pg.evaluate(() => ({ talk: document.querySelector("#modal.k-talk.open") != null, img: (document.querySelector(".tkp.on img") || {}).src || "", regie: !!document.querySelector(".tk.rg") && document.body.classList.contains("regie") }));
ok(r2.talk && (r2.regie || r2.img.startsWith("data:image")), "gesprek in 3D (of met portret)");   // R1: gesprekken spelen in de ruimte zelf
await pg.screenshot({ path: OUT + "/q6-talk.png" });
for (let i = 0; i < 60; i++) { const k = await pg.evaluate(() => { if (!document.querySelector("#modal.k-talk.open")) return 0; const o = document.querySelector(".tko"); if (o) { o.click(); return 1; } const n = document.querySelector("#nx"); if (n && !n.hidden) n.click(); return 1; }); if (!k) break; await pg.waitForTimeout(150); }
await pg.evaluate(() => __akg.closeModal());
const r3 = await pg.evaluate(async () => { const F = await import("./js/faces.js"), R = await import("./js/talksX5.js"); const T = Object.values(R)[0]["bell62"];
  const sc = { ix: "op", op: { room: "flat", figs: [{ fig: "fig_arbeider", at: [0, 0] }, { fig: "fig_burger", at: [1, 0] }, { fig: "fig_vrouw", at: [2, 0] }] } };
  const w = F.withFaces(sc, T, {}, __akg.S); return w.op.figs.map(f => f.face ? f.face.id : "-"); });
ok(r3[0] === "gerd" && r3[1] === "thomas", "scène x5b krijgt gezichten: " + r3.join(","));
const r3b = await pg.evaluate(async () => { const I = await import("./js/interiors.js"), F = await import("./js/faces.js"); const M = __akg.world.opsCtx().M;
  const g = I.figure(M, "fig_stasi", 0, 0, 0, 1.68, { face: F.faceFor("kessler", 2) }); let n = 0; g.traverse(o => { if (o.name === "Q6Head") n++; }); return n; });
ok(r3b === 1, "figuur in 3D met eigen hoofd");

// 3. stemmen: instellingen en browserstem zonder fouten
const r4 = await pg.evaluate(async () => { const A = await import("./js/audio.js"); const was = A.voiceSetting();
  A.setVoice("spoken"); const s = A.speak("Write it so Berlin can read it before lunch.", { pitch: 0.75, rate: 0.9 }); A.speakStop();
  A.murmur({ p: 100 }, "a"); A.setVoice(was); return { was, can: A.canSpeak(), s }; });
ok(r4.was === "murmur", "stem standaard: gebrabbel (" + JSON.stringify(r4) + ")");

// 4. muziek en omgeving per plek en Akte
const ms = () => pg.evaluate(async () => (await import("./js/music.js")).musicState());
await pg.evaluate(() => __akg.setMode("office")); await pg.waitForTimeout(1500);
let m = await ms(); ok(m.ctx && m.piece === "brass" && m.amb === "office", "Akte I kantoor: " + JSON.stringify(m));
await pg.evaluate(() => { __akg.S.ch = 3; __akg.setMode("district"); }); await pg.waitForTimeout(1500);
m = await ms(); ok(m.piece === "synth" && m.amb === "district", "Akte III wijk: " + JSON.stringify(m));
await pg.evaluate(() => document.body.classList.add("ops")); await pg.waitForTimeout(1200);
m = await ms(); ok(m.piece === "tense" && !m.amb, "3D-actie: " + JSON.stringify(m));
await pg.evaluate(() => { document.body.classList.remove("ops"); __akg.S.ch = 2; }); await pg.waitForTimeout(1200);
m = await ms(); ok(m.piece === "folk", "Akte II: " + m.piece);
await pg.evaluate(() => { __akg.S.ch = 4; }); await pg.waitForTimeout(1200); m = await ms(); ok(m.piece === "bells", "1992: " + m.piece);
await pg.evaluate(() => { __akg.S.ch = 1; });

// 5. Help: knoppen Music en Voices
await pg.evaluate(async () => { const K = await import("./js/kartei.js"); (K.showHelp || window.showHelp)(); });
await pg.waitForTimeout(400);
const h1 = await pg.evaluate(() => ({ mus: (document.querySelector("#mus") || {}).textContent, vox: (document.querySelector("#vox") || {}).textContent }));
await pg.click("#mus"); await pg.waitForTimeout(300); await pg.click("#vox"); await pg.waitForTimeout(300);
const h2 = await pg.evaluate(() => ({ mus: (document.querySelector("#mus") || {}).textContent, vox: (document.querySelector("#vox") || {}).textContent, ls: localStorage.getItem("akte-music") + "/" + localStorage.getItem("akte-voice") }));
ok(h1.mus === "Music: on" && h2.mus === "Music: off" && /spoken/.test(h2.vox) && h2.ls === "off/spoken", "Help: " + JSON.stringify([h1, h2]));
await pg.waitForTimeout(800); m = await ms(); ok(!m.piece, "muziek uit = stil");
await pg.click("#mus"); await pg.click("#vox"); await pg.click("#vox");
const h3 = await pg.evaluate(() => localStorage.getItem("akte-music") + "/" + localStorage.getItem("akte-voice")); ok(h3 === "on/murmur", "terug: " + h3);
await pg.screenshot({ path: OUT + "/q6-help.png" });

const real = errs.filter(e => !/GL Driver|GPU stall|speech/i.test(e));
console.log(real.slice(0, 8).join("\n") || "no errors");
console.log(fail || real.length ? "Q6 FAIL" : "Q6 OK");
await b.close(); process.exit(fail || real.length ? 1 : 0);
