// V1 · het eerste uur: (1) de foto op 13 augustus (3D) en wat Thomas, het rapport en Kessler ermee doen; (2) sleuteldagen en
// systemen één voor één in Akte I; (3) keuzes in woorden. node tools/bot/v1.mjs [window|door|crowd]  (vereist sync.sh + http-server; OUT = map voor beelden)
import { open } from "./lib.mjs";
import fs from "fs";
const PIC = process.argv[2] || "crowd", OUT = process.env.OUT || "/tmp/v1"; fs.mkdirSync(OUT, { recursive: true });
const { b, pg, errs, game, clear } = await open(); const ok = (c, m) => { if (!c) errs.push("FAIL " + m); console.log((c ? "  ok  " : "  FOUT ") + m); };
const shot = n => pg.screenshot({ path: `${OUT}/${n}.png` }), wait = ms => pg.waitForTimeout(ms);
await game(1); await clear();
// ---- (1) de foto ----
await pg.evaluate(() => { sessionStorage.setItem("akte-ops-force", "1"); const S = __akg.S; S.quests.t1.s = 1; __akg.setMode("district"); __akg.world.setWalking(true); __akg.questDo("t1"); });
await wait(5000); await shot("1-zoeker");
ok(await pg.evaluate(() => !!(__akg.ops && __akg.ops.active())), "de foto-actie loopt in 3D");
const aim = { window: [0, -0.62], door: [0, 0.03], crowd: [0, 0.03] };
await pg.evaluate(async ([k, p]) => { const q = (await import("./js/quest.js")).OPSDEF.crowd61.subjects.find(x => x.k === k), P = __akg.world._pl(); P.yaw = Math.atan2(q.at[0] - P.x, q.at[1] - P.z) + Math.PI; P.pitch = p; P.speed = 0; }, [PIC, aim[PIC][1]]);
await pg.waitForFunction(() => __akg.ops.state().focus >= 1, null, { timeout: 90000 }).catch(() => {}); await shot("2-" + PIC); console.log(JSON.stringify(await pg.evaluate(() => [__akg.ops.state(), document.querySelector(".opfinder .fl")?.textContent])));
await pg.evaluate(() => document.querySelector("#ops .opdo").click()); await pg.waitForFunction(() => document.querySelector("#modal").classList.contains("k-talk"), null, { timeout: 40000 }).catch(() => {}); await wait(2500); await shot("3-na");
ok(await pg.evaluate(() => __akg.S.tunnel.pic61) === PIC, "onderwerp van de foto: " + await pg.evaluate(() => __akg.S.tunnel.pic61));
ok(await pg.evaluate(() => document.querySelector("#modal").classList.contains("k-talk")), "daarna begint meteen het gesprek met Thomas");
const seen = []; const play = async (want, max = 90) => { for (let i = 0; i < max; i++) { const r = await pg.evaluate(w => { const m = document.querySelector("#modalCard"); if (!document.querySelector("#modal").classList.contains("k-talk")) return null; const o = [...m.querySelectorAll(".tko")]; if (o.length) { const t = o.map(x => x.textContent); (o.find(x => w.some(q => x.textContent.includes(q))) || o[0]).click(); return "? " + t.join(" / "); } const l = m.querySelector(".tkline").textContent, n = m.querySelector("#nx"); if (!n.hidden) n.click(); return l; }, want); if (r == null) break; if (r !== seen[seen.length - 1]) seen.push(r); await wait(140); } };
await play(["Ask why", "Open the camera", "Call Thomas"]); await wait(500);
const has = re => seen.some(x => re.test(x));
ok(has({ window: /just taken her picture/, door: /took his picture and not hers/, crowd: /in your picture now/ }[PIC]), "Thomas zegt iets over de foto"); ok(has(/Open the camera/), "de camera openen is een keuze"); ok(has(/property of the people/), "en Thomas antwoordt erop");
const txt = f => pg.evaluate(f);
// rapport en Kessler, met en zonder foto
const rep = await txt(async () => { const r = await import("./js/rules.js"), q = await import("./js/quest.js"), S = __akg.S, o = {}; __akg.closeModal(); for (const out of [true, false]) { S.flags.film61out = out; delete S.flags.pic61kept; const x = { src: "quest", key: "t1rep", qid: "zz" }; S.queue.push(x); r.openEvent(x); await new Promise(z => setTimeout(z, 700)); o[out] = document.querySelector("#modalCard").innerText; S.queue = S.queue.filter(z => z !== x); __akg.closeModal(); } return o; });
ok(/camera is empty/.test(rep.true) && !/keep the photograph/i.test(rep.true), "rapport zonder foto"); ok(/photograph belongs to it/.test(rep.false) && /keep the photograph/i.test(rep.false), "rapport met foto en de keuze om hem te houden");
seen.length = 0; await txt(async () => { const { talk } = await import("./js/talk.js"), { TALKS1 } = await import("./js/talks1.js"); __akg.setMode("office"); setTimeout(() => talk(TALKS1.lunch61, { id: "lunch61", fast: true, done() { __akg.closeModal(); } }), 300); }); await wait(900); await play([]);
ok(has({ window: /counted the windows/, door: /a different door/, crowd: /looking at his watch/ }[PIC]), "Kessler heeft de foto gezien");
// ---- (2) het dagplan ----
if (process.env.PART === "1") { console.log(errs.join("\n") || "V1 OK (deel 1)"); await b.close(); process.exit(errs.length ? 1 : 0); }
await game(1); const plan = await txt(async () => { const m = await import("./js/turn.js"), db = await import("./js/dienstbuch.js"), S = __akg.S, out = {}; const ims = () => S.people.filter(p => p.status === "im").length;
  for (let t = 0; t < 6; t++) { if (t) { S.t = t; S.queue.length = 0; m.startTurn(); } __akg.closeModal(); for (let i = 0; i < S.days.length; i++) { if (i) { S.day.i = i - 1; S.day.part = "night"; for (const k in S.quests) if (S.quests[k].t === S.t && !/adenauer|pohl|vol1/.test(k)) S.quests[k].done = true; __akg.nextDay(false); } const rows = []; for (const part of ["morning", "day", "evening"]) { S.day.part = part; S.day.plan = null; db.dayPlan(); db.guideSections(); (db.guideSections.plan || []).filter(x => x.it.part === part).forEach(x => rows.push(part[0] + ":" + x.r.t)); } out[S.days[S.day.i].d + (S.days[S.day.i].free ? "*" : "")] = rows.join(" | ") + "  (IM " + ims() + ")" + (db.freeItems().length ? " vrij: " + db.freeItems().map(f => f.t).join("; ") : ""); } } return out; });
Object.entries(plan).forEach(([d, r]) => console.log(d, r));
const P = d => plan[Object.keys(plan).find(k => k.startsWith(d))] || "";
ok(!/allotment|wallpaper|Treff|Coal|manpower/.test(P("1961-08-13") + P("1961-08-16")), "13 en 16 augustus: alleen wat bij die dag past"); ok(/IM 0/.test(P("1961-08-18")) && /IM 1/.test(P("1961-08-21")), "het eerste IM komt op 21 augustus");
ok(!/wallpaper/.test(P("1961-08-24")) && !/Treff|allotment|wallpaper/.test(P("1962-02-03") + P("1962-09-14") + P("1962-09-16") + P("1961-10-28") + P("1962-08-20")), "ook de andere sleuteldagen zijn schoon");
// een sleutelkaartje spelen
await game(1); await clear(); await txt(async () => { const S = __akg.S; for (const k in S.quests) S.quests[k].done = true; S.day.part = "day"; S.day.plan = null; __akg.refresh(); }); await wait(700); await txt(() => __akg.guideTop().go()); await wait(700); await shot("4-sleutelkaart");
await txt(() => document.querySelector("#modalCard .ch").click()); await wait(400); await shot("5-uitkomst"); ok(await txt(() => /[+−-]\d/.test(document.querySelector("#modalCard .chips")?.innerText || "")), "na de keuze staat het getal er wel"); await txt(() => document.querySelector("#modalCard #nx").click()); await wait(600);
ok(/baker/i.test(await txt(() => __akg.guideTop()?.text || "")), "daarna komt de avond: " + await txt(() => document.querySelector("#coach").innerText.replace(/\n/g, " ")));
// ---- (3) woorden ----
const w = await txt(async () => { const u = await import("./js/ui.js"), o = await import("./js/woorden.js"); const f = () => { u.modal(`<h1>T</h1><div class="choices"><button class="ch"><b>A</b><span>Rest. Favour −4, Family +2.</span></button></div>`); return document.querySelector("#modalCard .ch span").textContent; }; const a = f(); o.setNumbers(true); const b = f(); o.setNumbers(false); return [a, b]; });
console.log(w); ok(!/\d/.test(w[0]) && /−4/.test(w[1]), "woorden standaard, getallen met de instelling");
console.log(errs.length ? errs.join("\n") : "no errors"); console.log(errs.length ? "V1 FOUT" : "V1 OK"); await b.close(); process.exit(errs.length ? 1 : 0);
