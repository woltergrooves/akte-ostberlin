// Spoor B · X5 Akte II (19 dec): Fuchs handelt zelf. Drie zetten (hinweis, bench, abv): spoor in de post → lezen →
// dagplan-regel *Something is not right* → keuze (PATH_) of niets doen (PATH_=9: de zet loopt vanzelf).
// Daarna: fuchs77 („A candidate“) kent wat hij wist, box77 toont „R. F.“, het tussenstuk naar 1983.
// CH=2 PATH_=0|1|2|3|9 node tools/bot/fuchs.mjs  (vereist sync.sh + http-server). Schermafdrukken in /tmp/fx.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const OUT = process.env.OUT || "/tmp/fx", fs = await import("fs"); fs.mkdirSync(OUT, { recursive: true });
const PATH = +(process.env.PATH_ || 0);
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync((process.env.AKT || "/tmp/akt") + "/package/" + m[1]) }); });
const pg = await ctx.newPage(); const errs = [], fail = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
await pg.addInitScript(() => { try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: 2 })); } catch (e) {} });
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 60000 });
await pg.waitForTimeout(1500); await pg.evaluate(() => __akg.closeModal());
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail.push(m); };
const shot = n => pg.screenshot({ path: `${OUT}/${PATH}-${n}.png` });
const ids = ["hinweis", "bench", "abv"]; await pg.evaluate(() => { __akg.S.fx = null; });
for (const id of ids) {
  const r = await pg.evaluate(async ([id, PATH]) => { const F = await import("/js/fuchs.js"), D = await import("/js/data.js"), S = __akg.S, m = F.FPLAN[2].find(x => x.id === id);
    S.t = D.turnIndex(m.prep); const n = S.inbox.length; F.fxMonth(); const tr = S.inbox.length - n;
    if (PATH !== 9) S.inbox.forEach(i => i.read = true);
    const i = S.days.findIndex((d, j) => j >= 1 && !d.free); S.day.i = i; S.day.part = "morning"; S.day.half = false;
    const row = F.fxRow(); window.__fr = row; return { tr, row: row && row.t, txt: S.inbox[0].title }; }, [id, PATH]);
  ok(r.tr === 1, `${id}: spoor in de post („${r.txt}“)`);
  ok(PATH === 9 ? !r.row : !!r.row, `${id}: dagplan-regel ${r.row || "(geen: niet gelezen)"}`);
  if (r.row) {
    await pg.evaluate(() => window.__fr.go()); await pg.waitForTimeout(300); await shot(`${id}-card`);
    const n = await pg.evaluate(() => document.querySelectorAll("#modal button.ch").length);
    await pg.evaluate(k => document.querySelectorAll("#modal button.ch")[k].click(), Math.min(PATH, n - 1)); await pg.waitForTimeout(300); await shot(`${id}-r`);
    await pg.evaluate(() => document.querySelector("#nx").click()); await pg.waitForTimeout(200);
  }
  const run = await pg.evaluate(async id => { const F = await import("/js/fuchs.js"), D = await import("/js/data.js"), S = __akg.S, m = F.FPLAN[2].find(x => x.id === id); S.t = D.turnIndex(m.at); const n = S.inbox.length; F.fxMonth(); return { did: S.fx.did[id], add: S.inbox.length - n, ran: S.fx.ran[id] }; }, id);
  ok(run.ran && (run.did ? run.add === 0 : run.add === 1), `${id}: uitvoering (${JSON.stringify(run)})`);
}
const iv = await pg.evaluate(async () => (await import("/js/fuchs.js")).fxInterview(__akg.S));
ok(iv.length > 10, `fuchs77 weet: ${iv.slice(0, 100)}`);
const kn = await pg.evaluate(async () => (await import("/js/fuchs.js")).fxKnew(__akg.S));
ok(PATH === 9 ? !kn : kn, `box77 „R. F.“-regel: ${kn}`);
const ln = await pg.evaluate(async () => (await import("/js/fuchs.js")).fxLines(3));
ok(ln.length >= 2, `tussenstuk: ${ln.map(l => l[0]).join(", ")}`);
// het echte kaartje fuchs77 met `more`
await pg.evaluate(async () => { const D = await import("/js/data.js"), S = __akg.S; S.t = D.turnIndex("1977-okt"); S.queue.push({ src: "story", key: "1977-oktb", idx: 0 }); __akg.openEvent(S.queue[S.queue.length - 1]); });
await pg.waitForTimeout(500); const mb = await pg.evaluate(() => { const b = document.querySelector("#modal .more"); if (b) b.click(); return document.querySelector("#modalCard").innerText; });
await pg.waitForTimeout(200); await shot("fuchs77");
ok(/A candidate/i.test(mb), "fuchs77 opent");
console.log(errs.length ? errs.join("\n") : "no errors");
console.log(fail.length || errs.length ? "FUCHS FAIL" : "FUCHS OK");
await b.close();
