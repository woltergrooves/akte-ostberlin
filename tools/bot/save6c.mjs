// 6c · oude saves en de overgang tussen de Aktes.
// (1) OLD: per Akte een nieuw spel, dan een „oude“ save nabootsen (velden van latere fases weg, lager versienummer),
//     herladen, Continue, en alles aanraken (balk, strook, alle Dienstbuch-tabs, wandelaars, End the day ×2).
// (2) JUMP: laatste maand van Akte I, II en III afsluiten en doorklikken tot de volgende Akte; controleren wat moet blijven.
// node tools/bot/save6c.mjs [old|jump|all]   (sync.sh + server op PORT, standaard 8765)
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const MODE = process.argv[2] || "all", PORT = process.env.PORT || 8765, AKT = process.env.AKT || "/tmp/akt";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ path: `${AKT}/package/${m[1]}` }); });
const pg = await ctx.newPage(); const errs = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error" && !/favicon|404/.test(m.text())) errs.push("CONSOLE " + m.text()); });
const URL = `http://localhost:${PORT}/index.html`;
const fresh = async ch => { if (!pg.url().startsWith("http")) await pg.goto(URL.replace(/index.*/, "css/fonts.css")); await pg.evaluate(ch => { localStorage.clear(); sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch })); }, ch); await pg.goto(URL); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 150000 }); };
const clickAll = async (max = 200) => { for (let i = 0; i < max; i++) { const did = await pg.evaluate(() => { const m = document.querySelector("#modal"); if (!m.classList.contains("open")) return false; const c = document.querySelector("#modalCard") || m; const b = c.querySelector("#nx:not([hidden]):not([disabled])") || c.querySelector("button.ch:not([disabled])") || c.querySelector("button.next:not([disabled])") || c.querySelector("button:not([disabled])"); if (!b) return "nobutton"; b.click(); return true; }); if (!did) return i; if (did === "nobutton") return -1; await pg.waitForTimeout(120); } return -2; };
const touch = async () => pg.evaluate(async () => { const A = __akg, out = []; A.refresh(); A.updateCoach && A.updateCoach(); const g = A.guideTop && A.guideTop(); out.push("strip:" + (g && (g.t || g.h || "").toString().slice(0, 40)));
  for (const [t, s] of [["auftrag"], ["neben"], ["akten", "people"], ["akten", "case"], ["akten", "mol"], ["post"], ["akte", "own"], ["akte", "targets"], ["akte", "family"]]) { try { A.openDienstbuch(t, s); } catch (e) { out.push("TABERR " + t + " " + e.message); } }
  document.querySelectorAll(".dbhead [data-t],.dbhead button").forEach(x => { try { x.click(); } catch (e) { out.push("CLICKERR " + e.message); } });
  A.closeSheet(); A.setMode("district"); await new Promise(r => setTimeout(r, 600)); A.setMode(A.S.civ ? "district" : "office"); return out; });
const ok = (c, msg) => { if (!c) errs.push("FAIL " + msg); console.log((c ? "  ok  " : "  FOUT ") + msg); };

if (MODE === "old" || MODE === "all") for (const ch of [1, 2, 3, 4]) for (const v of [0, 2, 3]) {
  await fresh(ch); await clickAll(30);
  await pg.evaluate(v => { const S = JSON.parse(JSON.stringify(__akg.S));
    // velden die later kwamen (luie velden van W/X/6c) weghalen; dan het versienummer terug
    ["play", "films", "lab62", "lab12", "post12", "skat", "outW", "short", "homeL", "clash", "loose", "house", "str", "strN", "popQ", "watch", "fol", "volTip", "trip", "alexN", "disg", "tapePad", "nr9", "notes", "looseT"].forEach(k => delete S[k]);
    if (v <= 3) delete S.net; if (v <= 2) { delete S.days; delete S.day; } S.v = v;
    localStorage.setItem("akte-save-v9", JSON.stringify(S)); }, v);
  await pg.goto(URL); await pg.waitForSelector("#cont", { timeout: 150000 }); await pg.click("#cont"); await pg.waitForTimeout(1500);
  await clickAll(40); const out = await touch(); const T = out.filter(x => /ERR/.test(x)); T.forEach(x => errs.push(x));
  for (let d = 0; d < 2; d++) { await pg.evaluate(() => { try { __akg.endDay(); } catch (e) { window.__e = e.message; } }); await clickAll(60); }
  const st = await pg.evaluate(() => ({ v: __akg.S.v, ch: __akg.S.ch, days: !!(__akg.S.days || __akg.S.civ), keeper: __akg.S.own && __akg.S.own.keeper, e: window.__e || "" }));
  ok(st.v === 5 && st.ch === ch && st.days && st.keeper && !st.e && !T.length, `OLD Akte ${ch} v${v} → v${st.v}, kalender ${st.days}, keeper ${st.keeper} ${st.e}`);
}
if (MODE === "jump" || MODE === "all") for (const ch of [1, 2, 3]) {
  await fresh(ch); await clickAll(30);
  const pre = await pg.evaluate(ch => { const S = __akg.S; S.notes = [{ k: "s83erika", txt: "test", t: S.t }]; S.films = [{ id: "castpic", t: S.t }]; S.play = { [ch]: { all: 60 } };
    const last = [6, 12, 41][ch - 1] - 1; S.t = last; __akg.startTurn(); return { keeper: S.own.keeper, t: S.t }; }, ch);
  await clickAll(60);
  // hoofdmissies van deze maand als gedaan markeren (anders houdt endTurn je tegen), dan de maand sluiten en doorklikken
  for (let i = 0; i < 8; i++) { const c = await pg.evaluate(() => { const S = __akg.S; if (S.ch > (window.__ch0 ||= S.ch)) return S.ch; Object.values(S.quests || {}).forEach(q => { q.done = true; q.at = q.at ?? S.t; }); S.queue = []; try { __akg.endTurn(); } catch (e) { window.__e = e.message; } return S.ch; });
    const n = await clickAll(120); await pg.waitForTimeout(500); const c2 = await pg.evaluate(() => __akg.S.ch); if (c2 > ch && n >= 0) break; }
  await pg.evaluate(() => { delete window.__ch0; });
  const st = await pg.evaluate(() => { const S = __akg.S; return { ch: S.ch, keeper: S.own && S.own.keeper, notes: (S.notes || []).length, films: (S.films || []).length, play: !!S.play, days: !!(S.days || S.civ), e: window.__e || "" }; });
  ok(st.ch === ch + 1 && st.keeper === pre.keeper && st.notes >= 1 && st.films === 0 && st.play && st.days && !st.e, `JUMP Akte ${ch} → ${st.ch}: keeper ${st.keeper}, notities ${st.notes}, rolletjes ${st.films}, speeltijd ${st.play}, kalender ${st.days} ${st.e}`);
  await touch().then(o => o.filter(x => /ERR/.test(x)).forEach(x => errs.push(x)));
}
await b.close();
console.log(errs.length ? "FOUTEN:\n" + [...new Set(errs)].slice(0, 30).join("\n") : "SAVE6C OK");
process.exit(errs.length ? 1 : 0);
