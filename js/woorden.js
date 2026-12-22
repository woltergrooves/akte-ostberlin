// ===================== V1 · Keuzes in woorden (22 dec, AKTE deep dive punt 5) =====================
// Vóór een keuze staat nooit het getal: „Favour −4“ wordt „Kessler will not forget it“. Het getal komt pas ná de keuze (chips, strookje).
// Eén plek: ui.js (modal, sheet) en dienstbuch.js (strook) halen hun tekst hier doorheen, dus `d:`-regels mogen gewoon getallen houden.
// Wie wil rekenen: Help → „Consequences: in numbers“ (localStorage).
const KEY = "akte-cijfers";
export function numbersOn() { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
export function setNumbers(b) { try { localStorage.setItem(KEY, b ? "1" : "0"); } catch (e) { } }

// per meter: [een beetje erbij, veel erbij, een beetje eraf, veel eraf]; veel = 4 of meer
const W = {
  favour: ["Kessler will like it", "Kessler will be very pleased", "Kessler will hear of it", "Kessler will not forget it"],
  conscience: ["you will sleep better for it", "you will sleep a good deal better", "you will sleep worse for it", "this one will stay with you"],
  suspicion: ["somebody may write it down", "somebody will write it down", "there will be fewer questions about you", "there will be fewer questions about you"],
  family: ["they will be glad at home", "they will be very glad at home", "they will notice at home", "it will cost you at home"],
  district: ["the street will like you for it", "the street will not forget that you did", "the street will see it", "the street will not forgive it quickly"],
  church: ["the parish will hear of it", "the parish will remember it", "the parish will hear of it", "the parish will remember it"],
  experience: ["you will learn from it", "you will learn from it", "", ""],
  "rivalry fuchs": ["Fuchs will not like it", "Fuchs will hate it", "Fuchs will be calmer", "Fuchs will be calmer"],
};
W.neighbourhood = W.district;
const ONE = "(Rivalry Fuchs|Favour|Conscience|Suspicion|Family|District|Neighbourhood|Church|Experience)\\s*([+−–-])\\s*(\\d*)";
const RUN = new RegExp(`${ONE}(?:(?:,| and|, and)\\s+${ONE.replace(/\((?!\?)/g, "(?:")})*`, "gi"), EACH = new RegExp(ONE, "gi");
export function inWords(txt) {
  if (!txt || numbersOn() || !/[+−–-]\s*\d|[+−]/.test(txt)) return txt;
  return String(txt).replace(RUN, (run, ...a) => {
    const at = a[a.length - 2], p = [];
    for (const [, k, s, n] of run.matchAll(EACH)) { const w = W[k.toLowerCase()], big = +n >= 4, t = w && w[(s === "+" ? 0 : 2) + (big ? 1 : 0)]; if (t && !p.includes(t)) p.push(t); }
    if (!p.length) return "";
    const s = p.length > 1 ? `${p.slice(0, -1).join(", ")} and ${p[p.length - 1]}` : p[0];
    const before = String(txt).slice(0, at).trimEnd();
    return !before || /[.!?’:(]$/.test(before) ? s[0].toUpperCase() + s.slice(1) : s;
  });
}
// alle kleine regels onder een keuze in dit scherm (alleen tekst, dus knoppen en handlers blijven heel)
export function soften(root) {
  if (!root || numbersOn()) return;
  root.querySelectorAll("button span, button small").forEach(e => { for (const n of e.childNodes) if (n.nodeType === 3) { const t = inWords(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; } });
}
