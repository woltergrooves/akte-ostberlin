// Spoor A · fase Onderzoek (19 dec): test van de vergelijkingstafel (B4), de hond (B3), de map (B1) + gevolgketen,
// formulieren die terugkomen (B8), tegenspraak tussen IM's (A3) en de vraag na het schaduwen (A2).
// node tools/bot/onderzoek.mjs   (CH=2; vereist sync.sh + http-server op 8765). Schermafdrukken in /tmp/ond.
import { chromium } from "/opt/npm-tools/node_modules/playwright/index.mjs";
const OUT = process.env.OUT || "/tmp/ond", fs = await import("fs"); fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ status: 200, contentType: "application/javascript", body: fs.readFileSync((process.env.AKT || "/tmp/akt") + "/package/" + m[1]) }); });
const pg = await ctx.newPage(); const errs = [], fail = [];
pg.on("pageerror", e => errs.push("PAGEERR " + e.message)); pg.on("console", m => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
await pg.addInitScript(CH => { try { sessionStorage.setItem("akte-fresh", JSON.stringify({ mods: [], ch: CH })); } catch (e) {} }, +(process.env.CH || 2));
await pg.goto(`http://localhost:${process.env.PORT || 8765}/index.html`); await pg.waitForFunction(() => window.__akg && window.__akg.S, null, { timeout: 60000 });
await pg.waitForTimeout(1500); await pg.evaluate(() => __akg.closeModal());
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail.push(m); };
const click = async sel => { await pg.locator(sel).first().click(); await pg.waitForTimeout(250); };
const shot = n => pg.screenshot({ path: `${OUT}/${n}.png` });

// --- een zaak met bekende typemachine: dader + een tweede verdachte in hetzelfde huis ---
const setup = await pg.evaluate(async () => {
  const S = __akg.S, R = await import("/js/rules.js");
  const free = S.people.filter(p => p.status === "vrij" && p.work && !p.family && p.id.startsWith("p"));
  const cul = free[0], home = cul.home, other = free.find(p => p !== cul && p.home === home) || free[1];
  other.home = home;
  ["tw1", "tw2", "tw3", "tw4"].forEach(t => { cul.traits = cul.traits.filter(x => x !== t); other.traits = other.traits.filter(x => x !== t); });
  cul.traits.push("tw1"); other.traits.push("tw3"); cul.known.tw1 = { s: "zeker" }; other.known.tw3 = { s: "zeker" };
  S.case = { n: 1, tmpl: 0, culprit: cul.id, tw: "tw1", work: cul.work, home, shown: ["tw", "place"], turns: 2, geur: {} };
  S.mk = 6; return { cul: cul.id, other: other.id };
});
// B4: vergelijken (dader: kenmerk e + juiste conclusie)
await pg.evaluate(async id => { const O = await import("/js/onderzoek.js"); O.compareTable(__akg.P(id)); }, setup.cul);
await pg.waitForSelector("#modal .cmpt"); await shot("1-compare");
await click('[data-f="tw1"]'); await click('[data-v="same"]');
ok(await pg.evaluate(id => { const x = __akg.S.case.cmp[id]; return x && x.v === "same" && x.right && !x.bad.length; }, setup.cul), "B4 vergelijken: same machine, juist");
// tweede verdachte: per ongeluk ‘same’ met een fout kenmerk
await pg.evaluate(async id => { const O = await import("/js/onderzoek.js"); O.compareTable(__akg.P(id)); }, setup.other);
await click('[data-f="rib"]'); await click('[data-v="same"]');
ok(await pg.evaluate(id => { const x = __akg.S.case.cmp[id]; return x && x.v === "same" && !x.right; }, setup.other), "B4 vergelijken: fout conclusie wordt bewaard");
// B3: de hond (pot + vergelijking)
await pg.evaluate(async id => { const R = await import("/js/rules.js"); R.ACT.geur(__akg.P(id)); }, setup.cul);
await pg.waitForTimeout(400); await shot("2-dog");
ok(await pg.evaluate(id => __akg.S.case.geur[id] !== undefined && !!__akg.S.jars[id], setup.cul), "B3 hond: pot in de kelder + uitslag");
await pg.evaluate(() => { __akg.closeModal(); });
// B1: map met een zwak eerste stuk → terug
await pg.evaluate(async id => { const O = await import("/js/onderzoek.js"), R = await import("/js/rules.js"); O.assembleFile(__akg.P(id), q => R.accuse(q)); }, setup.other);
await pg.waitForSelector("#modal .dpile"); await shot("3-file");
const pcs = await pg.evaluate(() => [...document.querySelectorAll(".dpc")].map(b => b.textContent));
console.log("pieces", JSON.stringify(pcs));
await click('.dpc >> nth=0'); await click('[data-w="proven"]'); await click("#sub");
await shot("4-verdict"); const v1 = await pg.evaluate(() => document.querySelector("#modalCard h1").textContent);
ok(v1 === "Back on your desk", "B1 map: verkeerde verdachte met zwak stuk wordt teruggestuurd (" + v1 + ")");
await click("#nx");
ok(await pg.evaluate(() => !!__akg.S.case), "B1: zaak blijft open na terugsturen");
// B1: goede map voor de dader → goedgekeurd → accuse → Arrest → keten
await pg.evaluate(async id => { const O = await import("/js/onderzoek.js"), R = await import("/js/rules.js"); O.assembleFile(__akg.P(id), q => R.accuse(q)); }, setup.cul);
await pg.waitForSelector("#modal .dpile");
const names = await pg.evaluate(() => [...document.querySelectorAll(".dpc")].map(b => b.textContent));
const order = ["comparison", "Typeface", "Registered"].map(w => names.findIndex(n => n.includes(w))).filter(i => i >= 0);
for (const i of order.slice(0, 3)) await click(`.dpc >> nth=${i}`);
await click('[data-w="probable"]'); await click("#sub");
const v2 = await pg.evaluate(() => document.querySelector("#modalCard h1").textContent); await shot("5-approved");
ok(v2 === "Initialled", "B1 map: dader met vergelijking bovenaan wordt goedgekeurd (" + v2 + ")");
await click("#nx"); await pg.waitForTimeout(300);
await click('#modal button.ch[data-k="0"]');
ok(await pg.evaluate(() => (__akg.S.chain || []).length === 1 && __akg.S.chain[0].k === "arrest" && __akg.S.chain[0].right), "B1 keten: gestart na Arrest");
await pg.evaluate(() => __akg.closeModal());
// keten loopt per maand
const inb = await pg.evaluate(async () => { const O = await import("/js/onderzoek.js"); const S = __akg.S, out = []; for (let i = 1; i <= 4; i++) { S.t++; O.researchMonth(); out.push(S.inbox[0].title); } S.t -= 4; return out; });
console.log("chain inbox", JSON.stringify(inb));
ok(inb.filter(t => /What came of it/.test(t)).length >= 2, "B1 keten: berichten in de post");
// B8: formulier komt terug
const fb = await pg.evaluate(async () => { const O = await import("/js/onderzoek.js"), Q = await import("/js/quest.js"); const S = __akg.S; O.formBack(Q.FORMS.zwei, ["Surname", "Address"], "zwei"); const n0 = S.inbox.length; S.t += 1; O.formMonth(); const n1 = S.inbox.length; S.t += 1; O.formMonth(); const n2 = S.inbox.length; S.t -= 2; return [n0, n1, n2, S.inbox[0].title, S.inbox[1].title]; });
console.log("formBack", JSON.stringify(fb));
ok(fb[1] === fb[0] && fb[2] === fb[0] + 2, "B8: twee foute velden komen na twee maanden terug");
// A3: tegenspraak tussen twee IM's, opgelost door waarneming
const a3 = await pg.evaluate(async () => {
  const O = await import("/js/onderzoek.js"), R = await import("/js/rules.js"), S = __akg.S;
  const free = S.people.filter(p => p.status === "vrij" && !p.family && p.id.startsWith("p"));
  const t = free[5], im1 = free[6], im2 = free[7]; __akg.makeIM(im1); __akg.makeIM(im2); im2.honesty = 100;
  const fake = ["rias", "samizdat", "vlucht", "milieu", "zwart"].find(x => !t.traits.includes(x)); t.known[fake] = { s: "IM", im: im1.id };
  let r = null; for (let i = 0; i < 60 && !r; i++) r = O.imContra(im2, t);
  const st = t.known[fake] && t.known[fake].s, tag = O.srcTag(t.known[fake]);
  S.mk = 5; R.ACT.observe(t); return { r: !!r, st, tag, after: t.known[fake] ? t.known[fake].s : "gone", lies: im1.lies || 0 };
});
console.log("A3", JSON.stringify(a3));
ok(a3.r && a3.st === "tegen" && a3.after === "gone" && a3.lies === 1, "A3: IM spreekt tegen, waarneming beslist, IM 1 telt een leugen");
await pg.waitForTimeout(400); await shot("6-observe"); await pg.evaluate(() => { __akg.closeModal(); __akg.closeSheet(); });
// A2: de vraag na het schaduwen
await pg.evaluate(async () => { const O = await import("/js/onderzoek.js"); window.__sa = null; O.shadowAsk(O.SHADOW_ASK.postman, {}, (ok, said) => window.__sa = { ok, said }); });
await pg.waitForSelector("#modal .ch"); await shot("7-ask");
await pg.evaluate(() => [...document.querySelectorAll("#modal .ch")].find(b => b.textContent.includes("HO shop")).click());
ok(await pg.evaluate(() => window.__sa && window.__sa.ok), "A2: juist antwoord herkend");
// kartotheek: bronlabels in de persoonskaart
const tags = await pg.evaluate(async () => { const T = await import("/js/talksO.js"); const O = await import("/js/onderzoek.js"); const p = O.ahlers(__akg.S); const U = await import("/js/ui.js"); U.sheet(e => U.personView(e, p)); await new Promise(r => setTimeout(r, 300)); return [...document.querySelectorAll(".traits .tag")].map(x => x.textContent); });
console.log("tags", JSON.stringify(tags)); await shot("8-card");
ok(tags.some(t => /contradicted/.test(t)), "A3: kaart toont ‘contradicted’ met beide bronnen");
console.log(errs.slice(0, 10).join("\n") || "no errors");
console.log(fail.length || errs.length ? "ONDERZOEK FAIL" : "ONDERZOEK OK");
await b.close();
