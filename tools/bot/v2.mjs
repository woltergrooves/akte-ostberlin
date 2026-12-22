// V2 · Akte III ingekort: loopt alle maanden af (zonder te spelen) en zet twee oude saves om.
import { open } from "./lib.mjs";
const { b, pg, errs, game } = await open(); await game(3);
await pg.waitForFunction(() => window.__akg && __akg.S && __akg.world, null, { timeout: 60000 });
const r = await pg.evaluate(async () => {
  const D = await import("./js/data.js"), Ru = await import("./js/rules.js"), Tu = await import("./js/turn.js"), out = [];
  const S = () => __akg.S;
  const ids = () => S().queue.map(q => { try { const e = Ru.ev(q); Ru.evView(e, q); return q.src + ":" + (e.id || q.id); } catch (x) { return "FOUT " + JSON.stringify(q) + x.message; } });
  for (let i = 0; i < 25 && S().ch === 3; i++) {
    const T = D.TURNS[S().t], n = Object.entries(S().quests).filter(([, q]) => q.t === S().t).map(([k]) => k);
    out.push(`${T.key}${T.skip ? " SKIP!" : ""} | plan ${S().quota.res}/${S().quota.ims} rev ${Tu.monthsToReview()} | ${ids().join(" ")} | Q ${n.join(" ")}`);
    if (T.end) break;
    S().queue.length = 0; S().gunst = 60; S().dossier = 5; __akg.closeModal(); Ru.advance(); __akg.closeModal();
  }
  const mig = (key, q) => { const s = JSON.parse(JSON.stringify(S())); s.v = 5; s.ch = 3; s.t = D.turnIndex(key); s.queue = q; const m = __akg.migrate(s); return `${key} v${m.v} seen ${m.seen5} queue ${m.queue.map(x => x.key + "#" + x.idx + "=" + Ru.ev(x).id)}`; };
  out.push(mig("1985-sep", [{ src: "story", key: "1985-sep", idx: 0 }, { src: "story", key: "1985-sepb", idx: 0 }]), mig("1984-jun", [{ src: "story", key: "1984-jun", idx: 0 }]), mig("1987-okt", []));
  return out;
});
console.log(r.join("\n")); console.log(errs.length ? errs.join("\n") : "geen fouten"); await b.close();
