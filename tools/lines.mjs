// Dialoogregels eruit en erin, zonder de code aan te raken.
//   node tools/lines.mjs out js/talks1.js            → regelnummer, knoop, spreker, tekst (± say van een optie)
//   node tools/lines.mjs in  js/talks1.js nieuw.txt  → per regel: "<regelnummer> <t|say|r> <nieuwe tekst>"
import fs from "fs";
const [, , mode, file, src] = process.argv, L = fs.readFileSync(file, "utf8").split("\n");
const get = (l, k) => { const m = l.match(new RegExp(`(?:[{,]\\s*|^\\s*)${k}: "((?:[^"\\\\]|\\\\.)*)"`)); return m ? m[1] : null; };
if (mode === "out") L.forEach((l, i) => {
  const s = l.match(/^  (\w+): \{$/), n = l.match(/^\s{6}(\w+): \{/), who = get(l, "who"), say = get(l, "say"), r = get(l, "r");
  if (s) console.log(`\n# ${s[1]}`); else if (n) console.log(`[${n[1]}]`);
  if (who) console.log(`${i + 1} ${who}: ${get(l, "t")}${/ if:/.test(l) ? "  ‹if›" : ""}${/ note:/.test(l) ? "  ‹note›" : ""}`);
  else if (/(go|end): "/.test(l) && get(l, "t")) console.log(`${i + 1}   > ${get(l, "t")}${say ? ` | say: ${say}` : ""} → ${get(l, "go") || "end " + get(l, "end")}`);
  else if (say) console.log(`${i + 1}   > ${get(l, "t") || ""} | say: ${say}`);
  else if (r) console.log(`${i + 1} r: ${r}`);
});
else {
  let n = 0;
  for (const row of fs.readFileSync(src, "utf8").split("\n")) {
    const m = row.match(/^(\d+) (t|say|r) (.+)$/); if (!m) { if (row.trim()) throw new Error("onleesbaar: " + row); continue; }
    const i = m[1] - 1, old = get(L[i], m[2]); if (old == null) throw new Error(`regel ${m[1]}: geen ${m[2]}`);
    if (/"/.test(m[3])) throw new Error(`regel ${m[1]}: recht aanhalingsteken`);
    const vars = s => (s.match(/\{\w+\}/g) || []).sort().join(); if (vars(old) !== vars(m[3])) console.log(`let op ${m[1]}: variabelen ${vars(old)} → ${vars(m[3])}`);
    L[i] = L[i].replace(`${m[2]}: "${old}"`, () => `${m[2]}: "${m[3]}"`); n++;
  }
  fs.writeFileSync(file, L.join("\n")); console.log(n, "regels vervangen");
}
