// Q7 · koppeling Berlin Metro Life (besluit Sam 20 dec: alleen aan de kant van Akte).
// Aan het einde van elk spel: „Berlin, 2026“ (iemand leest jouw naam in het archief in Lichtenberg)
// + een save-code die Berlin Metro Life later kan inlezen. Formaat in KOPPELING.md.
// localStorage `akte-codes-v1` = de laatste vijf codes (titelscherm › Archive).
import { esc } from "./state.js";
import { kidOf } from "./quest.js";
import { RANKS } from "./data.js";

// ---------- de code ----------
// Elk veld = lijst met mogelijke waarden; index 0 = onbekend/geen. Volgorde nooit veranderen, alleen achteraan aanvullen (en V ophogen).
export const V = 2;   // 2 = W4: zes eindes erbij
export const FIELDS = [
  ["end", [null, "overgelopen", "gearresteerd", "overgeplaatst", "nee", "major", "kantoor", "werk", "naam", "westen", "flight", "bron", "slagboom", "brieven", "tafel", "paginas", "alleen"]],
  ["ch", [null, 1, 2, 3, 4]],
  ["rank", [null, 0, 1, 2, 3, 4]],
  ["keeper", [null, "pohl", "gerd", "kessler", "katrin"]],
  ["guess", [null, "pohl", "gerd", "kessler", "katrin"]],
  ["kid", [null, "monika", "peterE", "peterW", "sabine"]],
  ["dead", [null, "Horst Wendt", "Ilse Brenner", "Achim Lenz", "Bernd Kalinke"]],
  ["report62", [null, "true", "edited", "false"]],
  ["thomas", [null, "forgave", "not", "never"]],
  ["kidEnd", [null, "forgave", "not", "never"]],
  ["katrin", [null, "forgave", "not", "never"]],
  ["kessler", [null, "forgave", "not", "never"]],
  ["writer", [null, "kind", "ask", "quiet"]],
  ["jens", [null, "all", "yours", "read", "later"]],
  ["box", [null, "shred", "home", "fuchs", "kid", "archive"]],
  ["list", [null, "you", "late", "fuchs", "none"]],
  ["nov9", [null, "you", "colleagues", "keep"]],
  ["conscience", [null, "low", "mid", "high"]],
  ["family", [null, "low", "mid", "high"]],
  ["district", [null, "low", "mid", "high"]],
  ["harmed", [0, 1, 2, 3]],          // mensen met een kapot leven door jou: 0, 1–2, 3–5, 6+
];
const A = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";   // Crockford base32 (geen I, L, O, U)
const band = v => v == null ? null : v < 30 ? "low" : v < 60 ? "mid" : "high";
const harmN = n => n <= 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : 3;

export function facts(S) {
  const t = S.tunnel || {}, e = t.e92 || {}, own = S.own || {}, F = S.flags || {};
  const harmed = (S.people || []).filter(p => !p.family && ["gevangen", "zersetzt"].includes(p.status)).length + (S.wrongs || []).length;
  const fled = S.frei && S.frei.end && S.frei.end.id === S.over;
  return {
    end: fled ? "flight" : S.over || null, ch: S.ch || null, rank: S.rank ?? null,
    keeper: own.keeper || null, guess: own.guess || null, kid: t.kidEnd || S.ch >= 2 ? safeKid(S) : null, dead: t.dead || null,
    report62: t.report62 != null ? String(t.report62) : null,
    thomas: e.thomas || null, kidEnd: e.kid || null, katrin: e.katrin || null, kessler: S.ch === 4 ? (e.kessler || "never") : null,
    writer: S.ch === 4 ? (e.writer || "quiet") : null, jens: t.told92 || null, box: t.folder89 || null, list: (t.list89 || {}).by || null,
    nov9: t.shred89 || (F.keep ? "keep" : null),
    conscience: band(S.geweten), family: band(S.gezin), district: band((S.rep || {}).buurt), harmed: harmN(harmed),
  };
}
function safeKid(S) { try { return kidOf(S); } catch (e) { return null; } }

const enc = n => { let s = ""; do { s = A[Number(n % 32n)] + s; n /= 32n; } while (n > 0n); return s; };
const sum = s => [...s].reduce((a, c, i) => (a * 31 + A.indexOf(c) * (i + 7)) % 1024, 17);
export function codeOf(S) {
  const f = facts(S); let n = 0n;
  for (const [k, vals] of [...FIELDS].reverse()) { const i = Math.max(0, vals.indexOf(f[k])); n = n * BigInt(vals.length) + BigInt(i); }
  n = n * 8n + BigInt(V);
  const body = enc(n).padStart(14, "0"), c = sum(body), cs = A[c >> 5] + A[c & 31];
  return ("AKTE" + body + cs).match(/.{1,4}/g).join("-");
}
export function readCode(code) {
  const s = String(code || "").toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
  if (!s.startsWith("AKTE") || s.length !== 20) return null;
  const body = s.slice(4, 18), c = sum(body); if (A[c >> 5] + A[c & 31] !== s.slice(18)) return null;
  let n = 0n; for (const ch of body) { const i = A.indexOf(ch); if (i < 0) return null; n = n * 32n + BigInt(i); }
  const v = Number(n % 8n); n /= 8n; if (v < 1 || v > V) return null;
  const out = { v };
  for (const [k, all] of FIELDS) { const vals = v === 1 && k === "end" ? all.slice(0, 11) : all; const L = BigInt(vals.length); out[k] = vals[Number(n % L)] ?? null; n /= L; }
  return out;
}

// ---------- Berlin, 2026 ----------
const KIDB = { monika: ["Monika Wendt", 1955, "her"], peterE: ["Peter Brenner", 1962, "his"], peterW: ["Peter Brenner", 1962, "his"], sabine: ["Sabine Lenz", 1964, "her"] };

// wie leest er in 2026 jouw naam? Eerst wie je ten onrechte liet oppakken, dan wie je het zwaarst trof, dan het kind van nr. 9, dan Jens.
export function reader(S) {
  const P = id => (S.people || []).find(p => p.id === id);
  const w = (S.wrongs || []).map(x => P(x.innocent)).find(Boolean);
  if (w) return { k: "wrong", p: w };
  const hit = (S.people || []).filter(p => !p.family && !p.secretIM && ["gevangen", "zersetzt"].includes(p.status)).sort((a, b) => b.pages - a.pages)[0];
  if (hit) return { k: hit.status, p: hit };
  const tu = S.tunnel || {}, kid = S.ch >= 2 && (tu.dead || tu.kidEnd) && safeKid(S); if (kid && KIDB[kid]) return { k: "kid", kid };
  if (S.ch >= 2) return { k: "jens" };
  return { k: "none" };
}
const fn = p => p.name.split(" ")[0];
const child = p => p.sex === "f" ? "The son" : "The daughter";

export function berlin26(S) {
  const r = reader(S), rk = (RANKS[S.rank] || RANKS[0]).id;
  const L = [];
  L.push("A wet morning in Lichtenberg. The U5 to Magdalenenstraße, past the old Ministry on Ruschestraße, then to the reading room on Frankfurter Allee. The Federal Archives keep the files now, as the Stasi Records Archive. Most of the visitors have grey hair, and some bring their children.");
  if (r.k === "wrong") L.push(`${child(r.p)} of ${r.p.name} sits in the reading room with ${fn(r.p)}'s folder, which a child may read once the parent is dead. Page after page, it accuses ${fn(r.p)} of something ${fn(r.p)} never did. On the last page stands a name that is not blacked out, because officers' names never are: yours, ${rk}, Kreisdienststelle Prenzlauer Berg.`);
  else if (r.k === "gevangen") L.push(`${child(r.p)} of ${r.p.name} has waited a long time for this appointment. ${fn(r.p)} never talked about the prison, only about the cold. The folder has ${r.p.pages} pages, and under every report stands the same signature: yours. The names of informers come only on request, but the names of officers are simply there, rank and all: ${rk}.`);
  else if (r.k === "zersetzt") L.push(`${child(r.p)} of ${r.p.name} reads, slowly, why ${fn(r.p)}'s life fell apart in the years nobody could explain. The flat tyres, the letters to colleagues, the friends who stopped visiting. Every step was part of a plan with a number and a deadline, and under the plan stands your name, ${rk}.`);
  else if (r.k === "kid") { const [n, b] = KIDB[r.kid]; L.push(`${n} is ${2026 - b}, and has requested the file on number 9 again, for the grandchildren this time. The report of that night is still in a grey folder, ${{ true: "and it tells the truth", edited: "in the version you tidied for the file", false: "in the version Berlin wanted" }[(S.tunnel || {}).report62] || "but the page for that night is thin, and every line of it is yours"}. At the bottom of the page stands the officer: you.`); }
  else if (r.k === "jens") L.push(`Jens, your son, is fifty. He has been here before, in 1996. Today he brings his daughter, who is doing a school project on the fall of the Wall and wanted the real thing. She finds your name on the third page and reads it out, too loud for a reading room. Jens doesn't stop her.`);
  else L.push("Nobody in particular reads your name today. It is in more files than you would think, between the reports and the stamps, typed by someone else. The archive keeps it as carefully as everything else.");
  L.push("On the way back you change at Alexanderplatz. Until July 1990 the U8 platform down there was dark, and West Berlin trains ran through it without stopping, West to West, under the East. The people who remember that don't say it.");
  return L;
}

// ---------- bewaren en tonen ----------
const KEY = "akte-codes-v1";
export function keptCodes() { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } }
export function keepCode(code, label) {
  try { const l = keptCodes().filter(x => x.c !== code); l.unshift({ c: code, t: label, d: new Date().toISOString().slice(0, 10) });
    localStorage.setItem(KEY, JSON.stringify(l.slice(0, 5))); } catch (e) { }
}
export function b26HTML(S, label) {
  const code = codeOf(S); keepCode(code, label);
  return `<div class="ep-item b26"><b>Berlin, 2026</b>${berlin26(S).map(t => `<p>${esc(t)}</p>`).join("")}
    <div class="b26c"><small>Save code for Berlin Metro Life</small><code id="b26code">${esc(code)}</code><button class="next ghost" id="b26copy">Copy code</button></div></div>`;
}
export function bindB26(m) {
  const b = m.querySelector("#b26copy"); if (!b) return;
  b.onclick = () => { const c = m.querySelector("#b26code").textContent;
    const done = () => { b.textContent = "Copied"; };
    try { navigator.clipboard.writeText(c).then(done, () => sel()); } catch (e) { sel(); }
    function sel() { const r = document.createRange(); r.selectNodeContents(m.querySelector("#b26code")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = "Selected: copy it now"; } };
}
export function codesHTML() {
  const l = keptCodes(); if (!l.length) return "";
  return `<div class="kicker">Berlin, 2026 · codes for Berlin Metro Life</div><ul class="traits b26l">${l.map(x => `<li><code>${esc(x.c)}</code> <small>${esc(x.t)} · ${esc(x.d)}</small></li>`).join("")}</ul>`;
}
