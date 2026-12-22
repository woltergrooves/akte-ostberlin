// V5 · geluid: komen de opnames binnen, klopt de ijktik, speelt elk geluid, en staan de lussen aan en uit waar dat hoort?
// Gebruik: node tools/bot/v5.mjs
import { open } from "./lib.mjs";
const { b, pg, errs, game } = await open();
await game(1); await pg.waitForFunction(() => window.__akg && __akg.S && __akg.world, null, { timeout: 60000 });
await pg.mouse.click(5, 5); await pg.waitForTimeout(500);
const r = await pg.evaluate(async () => {
  const A = await import("./js/audio.js"), O = await import("./js/opname.js"), D = await import("./js/opnamedata.js"), w = ms => new Promise(r => setTimeout(r, ms)), uit = {};
  A.unlock(); const t0 = Date.now(); while (!O.sndState().los && Date.now() - t0 < 20000) await w(200);
  uit.geladen = O.sndState(); uit.ms = Date.now() - t0; const n = A.audioNow(); uit.ctx = n && (n.ctx || n).state;
  // elk geluid: niet stil, en begint het binnen 0,12 s? (in de opname zelf gemeten; live meten is in een trage testbrowser te grof)
  const c = n.ctx || n, ab = await fetch("./assets/snd/los.mp3").then(r => r.arrayBuffer()).then(a => c.decodeAudioData(a)), d = ab.getChannelData(0), sr = ab.sampleRate; let z = 0; for (let i = 0; i < sr * 0.6; i++) if (Math.abs(d[i]) > Math.abs(d[z])) z = i;
  uit.stil = []; uit.laat = []; for (const [k, L] of Object.entries(D.CUES)) L.forEach(([t, len], i) => { const a = z + Math.round(t * sr), e = Math.min(d.length, a + Math.round(len * sr)); let m = 0, on = -1; for (let q = a; q < e; q++) m = Math.max(m, Math.abs(d[q])); for (let q = a; q < e && on < 0; q++) if (Math.abs(d[q]) > m * 0.12) on = (q - a) / sr; if (m < 0.2) uit.stil.push(k + i); if (on > 0.12 && k !== "tram" && k !== "train") uit.laat.push(k + i + ":" + on.toFixed(2)); });
  // alle spelgeluiden één keer, op fouten
  for (const k of Object.keys(A.sfx)) { try { A.sfx[k](1, 1); } catch (e) { uit["fout_" + k] = e.message; } }
  A.startRing(); await w(300); A.stopRing(); A.step(true, 1); A.step(false, 1);
  const amb = c.createGain(); amb.connect(c.destination); O.loop(c, amb, "regen", 0.2); await w(2500); uit.lus = [O.sndState().lussen.regen]; O.loop(c, amb, "regen", 0.2); uit.lus.push(O.sndState().lussen.regen); O.loop(c, amb, "regen", 0); uit.lus.push(O.sndState().lussen.regen);
  const W = __akg.world, zet = m => { document.body.dataset.mode = m; }, kijk = async () => { await w(4500); return { md: document.body.dataset.mode, kamer: document.body.dataset.room, ...O.sndState().lussen }; };
  __akg.closeModal(); __akg.closeSheet(); W.setMode("office", true); zet("office"); uit.kantoor = await kijk();
  W.setMode("district", true); zet("district"); uit.wijk = await kijk();
  W.enterInterior("kneipe", {}); zet("interior"); uit.kroeg = await kijk();
  W.enterInterior("flat", { seed: 3 }); uit.woning = await kijk();
  W.enterInterior("kneipe", {}); await w(3000); A.setSound(false); await w(300); uit.gedempt = O.sndState().lussen; return uit;
});
console.log(JSON.stringify(r, null, 1)); console.log(errs.length ? [...new Set(errs)].join("\n") : "geen fouten"); await b.close();
