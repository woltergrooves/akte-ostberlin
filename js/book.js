// ===================== HANDBOEK als echt boek (fase 5c) =====================
// Omslag die opengaat, inhoudsopgave, hoofdstukken als pagina's met kopregel, paginanummer en leeslint.
// Regels met rubberstempels, kroniek per jaar met krantenknipsels. Bladeren: knoppen of vegen, met een omslaande pagina.
// Alle tekst in het spel is Engels; Duitse periodetermen blijven.

const STAMP = { ok: ["Allowed", "ok"], grey: ["Grey area", "grey"], no: ["Crime", "no"] };
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const MONTH = { jan: "January", feb: "February", mrt: "March", apr: "April", mei: "May", jun: "June", jul: "July", aug: "August", sep: "September", okt: "October", nov: "November", dec: "December" };

// opts: { start: "cover" | "regels" | "kroniek", upto, current (beurtsleutel), RULES, CHRONICLE, TURNS, NEWS_SRC, esc, sound(), onClose() }
export function openBook(o) {
  const esc = o.esc;
  // ---------- pagina's opbouwen ----------
  const pages = [];   // { head, html, toc? }
  const tocRules = [], tocYears = [];
  pages.push({ id: "toc" });
  o.RULES.forEach((c, i) => {
    tocRules.push({ t: c.cat, p: pages.length });
    pages.push({ head: `Part One · Allowed or not?`, part: "rules", html:
      `<div class="bk-chap">Chapter ${ROMAN[i] || i + 1}</div><h2 class="bk-h">${esc(c.cat)}</h2>
       ${i === 0 ? `<p class="bk-lead">What was allowed in the GDR, what was a crime, and the large grey area in between. Paragraphs (§) refer to the criminal code of 1968. Before that, the old code and the Passgesetz of 1957 applied: leaving without permission was ‘Republikflucht’ even then.</p>` : ""}
       ${c.items.map(([k, t, d], n) => `<section class="bk-entry"><div class="bk-stamp ${STAMP[k][1]}">${STAMP[k][0]}</div><h3>${esc(t)}</h3><p${n === 0 ? ' class="drop"' : ""}>${esc(d)}</p></section>`).join("")}` });
  });
  // kroniek: per jaar, alleen beurten tot nu toe
  const CL = o.CLIPS || {};
  const turns = o.TURNS.slice(0, o.upto + 1).filter(T => o.CHRONICLE[T.key] || (T.news && T.news.length) || CL[T.key]);
  const years = [...new Set(turns.map(T => T.key.slice(0, 4)))];
  let curPage = null;
  years.forEach(y => {
    const list = turns.filter(T => T.key.startsWith(y));
    tocYears.push({ t: y, p: pages.length, n: list.length });
    const pg = pages.length;
    pages.push({ head: `Part Two · Chronicle`, part: "chron", html:
      `<div class="bk-year">${y}</div>
       ${list.map(T => { const c = o.CHRONICLE[T.key]; const m = MONTH[T.key.slice(5)] || ""; const cur = T.key === o.current;
         if (cur) curPage = pg;
         return `<section class="bk-entry chron${cur ? " now" : ""}"><div class="bk-date">${esc(m)} ${y}${cur ? ` <span class="bk-now">you are here</span>` : ""}</div>
           <h3>${esc(c ? c[0] : T.news && T.news[0] ? T.news[0][1].split(/[.(]/)[0] : "From the other side")}</h3>${c ? `<p>${esc(c[1])}</p>` : ""}
           ${(T.news || []).map(([s, t]) => `<div class="bk-clip"><span class="src">${esc(o.NEWS_SRC[s] || s)}</span>${esc(t)}</div>`).join("")}
           ${CL[T.key] ? `<div class="bk-clip west"><span class="src">${esc((o.SAT_SRC || {})[CL[T.key].src] || "West Berlin")}</span>${esc(CL[T.key].head)}${CL[T.key].leak ? ` <b class="bk-leak">your operation</b>` : ""}<small>${esc(CL[T.key].sub)}</small></div>` : ""}</section>`; }).join("")}` });
  });
  if (!years.length) pages.push({ head: "Part Two · Chronicle", part: "chron", html: `<div class="bk-year">—</div><p class="bk-lead">Nothing has happened yet. The chronicle fills up month by month.</p>` });
  pages[0].html = `<div class="bk-chap">Contents</div><h2 class="bk-h">Handbook</h2>
    <p class="bk-lead">For the new Leutnant at the Prenzlauer Berg office of the Ministry. Read, learn, return to the Abteilung when transferred.</p>
    <div class="bk-part">Part One — Allowed or not?</div>
    ${tocRules.map((r, i) => `<button class="bk-toc" data-go="${r.p}"><span>${ROMAN[i]}. ${esc(r.t)}</span><i></i><b>${r.p + 1}</b></button>`).join("")}
    <div class="bk-legend"><span class="bk-stamp ok">Allowed</span><span class="bk-stamp grey">Grey area</span><span class="bk-stamp no">Crime</span></div>
    <div class="bk-part">Part Two — Chronicle</div>
    ${tocYears.length ? tocYears.map(r => `<button class="bk-toc" data-go="${r.p}"><span>${r.t} <small>· ${r.n} ${r.n === 1 ? "entry" : "entries"}</small></span><i></i><b>${r.p + 1}</b></button>`).join("") : `<p class="bk-note">Opens up as the years go by.</p>`}
    <p class="bk-note">The people in this game are invented. So are Radio Mauerblick, the Mauerspecht and a few television programmes: Plan erfüllt!, Unser ABV, Unsere Straße, Kochen mit dem, was da ist and Die Ostexperten. The history is not.</p>`;

  // ---------- DOM ----------
  const root = document.createElement("div"); root.id = "book";
  root.innerHTML = `<div class="bk">
      <div class="bk-pages"><div class="bk-page cur"></div></div>
      <div class="bk-cover"><div class="cv-in">
        <div class="cv-band">VVS · Vertrauliche Verschlusssache</div>
        <div class="cv-emb"><div class="cv-ring"></div><span>MfS</span></div>
        <div class="cv-t">Handbuch</div>
        <div class="cv-s">Handbook for the new Leutnant</div>
        <div class="cv-rule"></div>
        <div class="cv-f">Ministerium für Staatssicherheit<br>Hauptabteilung XX · Berlin 1961</div>
        <div class="cv-nr">Nr. 0047/83</div>
        <button class="cv-open">Open</button>
      </div></div>
      <button class="bk-ribbon" title="Contents">Contents</button>
    </div>
    <div class="bk-nav"><button class="bk-prev">‹ Back</button><span class="bk-fol"></span><button class="bk-next">Next ›</button></div>
    <button class="bk-close">Close</button>`;
  document.body.appendChild(root);
  const $ = s => root.querySelector(s);
  const pageEl = $(".bk-page"), cover = $(".bk-cover"), fol = $(".bk-fol");
  let idx = 0, busy = false;

  function render(el, i) {
    const P = pages[i];
    el.innerHTML = `<div class="bk-run"><span>${P.head ? esc(P.head) : "Handbuch"}</span></div><div class="bk-body">${P.html}</div><div class="bk-folio">— ${i + 1} —</div>`;
    el.querySelectorAll("[data-go]").forEach(b => b.onclick = () => go(+b.dataset.go));
    const now = el.querySelector(".now"); if (now) setTimeout(() => now.scrollIntoView({ block: "center" }), 30);
  }
  function sync() { fol.textContent = `Page ${idx + 1} of ${pages.length}`; $(".bk-prev").disabled = idx === 0; $(".bk-next").disabled = idx === pages.length - 1; }
  function go(n) {
    if (busy || n === idx || n < 0 || n >= pages.length) return;
    busy = true; o.sound && o.sound();
    const fwd = n > idx;
    const flip = document.createElement("div"); flip.className = "bk-page flip " + (fwd ? "out" : "in");
    if (fwd) { render(flip, idx); flip.querySelector(".bk-body").scrollTop = pageEl.querySelector(".bk-body").scrollTop; render(pageEl, n); }
    else render(flip, n);
    $(".bk-pages").appendChild(flip);
    flip.addEventListener("animationend", () => { if (!fwd) render(pageEl, n); flip.remove(); busy = false; }, { once: true });
    idx = n; sync();
  }
  function openCover(instant) {
    if (instant) { cover.classList.add("open", "gone"); return; }
    o.sound && o.sound(); cover.classList.add("open"); setTimeout(() => cover.classList.add("gone"), 700);
  }
  function close() { root.classList.add("bye"); setTimeout(() => { root.remove(); o.onClose && o.onClose(); }, 220); }

  $(".cv-open").onclick = () => openCover(); cover.onclick = e => { if (e.target === cover || e.target.closest(".cv-in")) openCover(); };
  $(".bk-prev").onclick = () => go(idx - 1); $(".bk-next").onclick = () => go(idx + 1);
  $(".bk-ribbon").onclick = () => go(0); $(".bk-close").onclick = close;
  // vegen
  let sx = null, sy = 0;
  $(".bk-pages").addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  $(".bk-pages").addEventListener("touchend", e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(idx + (dx < 0 ? 1 : -1)); }, { passive: true });
  root.addEventListener("keydown", e => { if (e.key === "ArrowRight") go(idx + 1); if (e.key === "ArrowLeft") go(idx - 1); if (e.key === "Escape") close(); });
  root.tabIndex = -1; root.focus();

  // startpagina
  if (o.start === "kroniek") idx = curPage !== null ? curPage : (tocYears.length ? tocYears[tocYears.length - 1].p : 0);
  else if (o.start === "regels") idx = 0;
  render(pageEl, idx); sync();
  if (o.start !== "cover") openCover(true);
  return { close };
}
