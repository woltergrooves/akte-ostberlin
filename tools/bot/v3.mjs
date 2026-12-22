// V3 · elke voorwaarde en elke regel in alle gesprekken één keer uitgerekend, met alle vlaggen uit en met alle vlaggen aan.
import { open } from "./lib.mjs";
const { b, pg, errs, game } = await open(); await game(3);
await pg.waitForFunction(() => window.__akg && __akg.S && __akg.world, null, { timeout: 60000 });
const r = await pg.evaluate(async () => {
  const out = [], base = JSON.parse(JSON.stringify(__akg.S)); let n = 0;
  const all = new Proxy({}, { get: (t, k) => typeof k === "string", has: () => true });
  const Ss = [base, { ...base, flags: all, tunnel: { ...base.tunnel, pic61: "crowd", v2: "pulled", v5: "page" }, skat: { p: [base.people[5].id] }, short: { carGot: 1987, car: { y: 1977 } }, app: { did: { vote89: "out" }, rel: {} }, loose: { a: { s: 3 } }, post12: 20 }];
  for (const f of ["talks", "talks1", "talks2", "talks3", "talks92"]) { const M = await import(`./js/${f}.js`);
    for (const T of Object.values(M)) if (T && typeof T === "object") for (const [id, t] of Object.entries(T)) for (const [nid, N] of Object.entries((t && t.nodes) || {})) for (const x of [...(N.lines || []), ...(N.opts || [])]) for (const S of Ss) {
      try { const on = !x.if || x.if(S); n++; const s = typeof x.t === "function" ? x.t(S) : x.t; if (on && (!s || /undefined|NaN/.test(s))) out.push(`${id}.${nid}: ${s}`); if (x.go && !t.nodes[x.go]) out.push(`${id}.${nid} → ${x.go}`); } catch (e) { out.push(`${id}.${nid}: ${e.message}`); } } }
  return [`${n} regels`, ...out];
});
console.log(r.slice(0, 30).join("\n")); console.log(errs.length ? errs.join("\n") : "geen fouten"); await b.close();
