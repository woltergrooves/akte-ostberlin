// ===================== D1 · GESPREKSMOTOR =====================
// Gesprekken in plaats van kaartjes (Hoofdlijn 2.0). Visueel naar Hotline Miami, maar DDR: de 3D-scène blijft donker en
// getint zichtbaar, een groot PS2-portret schuift in beeld, tekst letter voor letter in grote vette letters met een eigen
// kleur, beweging en tikgeluid per figuur. Keuzes onderaan in de duimzone, soms met een klok (tijd om = zwijgen, en dat telt).
// Stasi-werkwoorden: Notieren (regel met `note` → notitieboek S.notes), Nachfragen, Schweigen, Drohen, Lügen, Melden.
//
// Script (TALKS in talks.js): { cast: { id: { n, fig, col } }, start, nodes: { id: { lines, opts, clock, silent, go, end } } }
//   regel:  { who, t, tone: calm|shake|whisper|cut, note: { k, txt }, if: S => bool }
//   optie:  { t, v (werkwoord), say, go | end, e (zoals kaartjes, telt op bij de eindkeuze), flag, bond: { thomas: 1 }, note, fx, if }
//   end:    sleutel van de keuze in het kaartje (choice.key); die keuze geeft de gevolgen (flag, fx, fate, resultaat).
// N9 (writers' room-velden, zie AKTE1-WR.md):
//   nr9:    { p, k, t } op een regel (bij tonen) of optie (bij kiezen): regel op pagina p van tab „Nr. 9“
//           (p = you|thomas|child|kessler|fuchs|fifth). Zelfde k + zelfde jaartal = vervangen (één versie per moment).
//   ask:    "katrin" op een regel of optie: getuige van de nacht staat als „asked“ op de lijst.
//   ends:   { key: { e, flag, bond, wit, nr9, ask, fx, r, t } } bovenaan het script: de motor past dit zelf toe bij `end: key`;
//           `e` telt op bij de som, `wit` zet een getuige op de lijst. Heeft het kaartje geen keuze met die key, dan maakt
//           openEvent er een uit `ends` (resultaattekst `r`, kop `t`). Gevolgen staan óf in `ends`, óf in het kaartje, niet in allebei.
// Het gesprek wordt in #modal getoond (kind "talk"), zodat alles wat op een open modal wacht ook op een gesprek wacht.
import * as THREE from "three";
import { modal } from "./ui.js";
import { S, esc, save, world } from "./state.js";
import { sfx, tick, murmur, speak, speakStop, voiceSetting } from "./audio.js";
import { figure } from "./interiors.js";
import { faceId, faceFor, faceKey } from "./faces.js";
import { castFace } from "./figs.js";
import { regie } from "./regie.js";   // R1: het gesprek als scène in 3D

// stijl per figuur: kleur, beweging, tikgeluid (Hz), tempo (ms per letter)
const STYLE = {
  nar: { col: "#cfc9b4", mo: "none", hz: 0, ms: 14, font: "mono" },
  you: { col: "#e6dec6", mo: "none", hz: 300, ms: 22 },
  thomas: { col: "#f2a663", mo: "restless", hz: 660, ms: 30 },      // Plaste-oranje, onrustig
  gerd: { col: "#bccd9c", mo: "sway", hz: 220, ms: 34 },             // legergroen, traag
  kessler: { col: "#e8dcb0", mo: "wave", hz: 180, ms: 36 },          // vergeeld ivoor, rustig
  fuchs: { col: "#f4f4f0", mo: "none", hz: 880, ms: 18 },            // wit, strak, geen trilling
  katrin: { col: "#a3c3e2", mo: "none", hz: 520, ms: 24, small: 1 }, // Trabant-blauw, klein en hard
  pohl: { col: "#d9cfa8", mo: "none", hz: 1200, ms: 26, font: "type" },
  im: { col: "#c8b890", mo: "sway", hz: 420, ms: 26 },                // X2a: informanten op de Treff, gedempt okergeel
};
const YOU = { n: "You", fig: "fig_stasi", ry: -0.35, faceId: "you" };
// Q6b: stemmen. vo = gebrabbel (toonhoogte p, golfvorm w, formant f, lengte d); sp = browserstem (alleen de vijf hoofdfiguren)
const VO = {
  you: { p: 118, f: 1, d: 0.07 }, thomas: { p: 140, f: 1.08, d: 0.06, bend: 1.05 }, gerd: { p: 96, w: "square", f: 0.85, d: 0.09 },
  kessler: { p: 92, f: 0.9, d: 0.09, bend: 0.9 }, fuchs: { p: 150, w: "square", f: 1.15, d: 0.05, bend: 1.0, g: 0.8 },
  katrin: { p: 228, f: 1.15, d: 0.06 }, pohl: { p: 126, f: 1.05, d: 0.06, bend: 1.12 }, jens: { p: 300, f: 1.25, d: 0.05 },
};
const SP = { kessler: { pitch: 0.75, rate: 0.88 }, thomas: { pitch: 1.05, rate: 1.05 }, katrin: { pitch: 1.1, rate: 1.0, fem: 1 }, fuchs: { pitch: 1.0, rate: 1.12 }, pohl: { pitch: 0.9, rate: 0.95 } };
function voiceOf(who, c) {
  const id = who === "you" ? "you" : (c.face && c.face.id) || faceId(c.n) || who;
  if (VO[id]) return { vo: VO[id], sp: SP[id] };
  const f = c.face, fem = f ? f.fem : /^(Frau|Fräulein)\b/.test(c.n || ""), age = f ? f.age : 45;
  return { vo: { p: (fem ? 210 : 115) * (age > 60 ? 0.88 : 1) * (f && f.small ? 1.4 : 1), f: fem ? 1.12 : 1, d: 0.065 } };
}
const VERB = { notieren: "Notieren", nachfragen: "Nachfragen", schweigen: "Schweigen", drohen: "Drohen", luegen: "Lügen", melden: "Melden" };

// ---------- portretten: PS2-low-poly uit de bestaande figuren, één keer gerenderd en bewaard ----------
const PORT = {};
// Q6a: eigen hoofd per castlid (op naam, ouder per Akte); c.face = opgeloste stijl
const faceOf = c => { if (c.face === undefined || (c.face && c.face.ch !== S.ch)) c.face = c.noFace ? null : faceFor(c.faceId || faceId(c.n), S.ch); return c.face; };
const pk = c => c.fig + (c.tint || "") + (c.kid ? ":kid" : "") + (c.teen ? ":teen" : "") + (faceOf(c) ? ":" + faceKey(c.face) : ":" + (c.n || "") + "@" + S.ch);   // B3b: Jens als kind heeft een eigen portret
function portraits(cast) {
  const need = Object.entries(cast).filter(([, c]) => c.fig && !PORT[pk(c)]);
  if (!need.length) return;
  const M = world && world.opsCtx && world.opsCtx().M;
  let r = null;
  try {
    r = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true });
    r.setPixelRatio(1); r.setSize(120, 150); r.outputColorSpace = THREE.SRGBColorSpace;
    for (const [, c] of need) {
      const sc = new THREE.Scene();
      const f = figure(M, c.fig, 0, 0, c.ry == null ? 0.35 : c.ry, 1.68, { kid: c.kid, teen: c.teen, face: faceOf(c) || castFace(c, "", c.fig, S.ch), still: true }); sc.add(f); f.updateMatrixWorld(true);
      const hd = f.getObjectByName("Head"); const hp = new THREE.Vector3(0, 1.5, 0); if (hd) hd.getWorldPosition(hp); if (c.face) hp.y += 0.01;
      // kop en schouders: het Head-bot zit bij de nek, het midden van het hoofd ±10 cm hoger; hoofd in het bovenste derde
      const cam = new THREE.PerspectiveCamera(30, 120 / 150, 0.05, 20);
      cam.position.set(hp.x + 0.1, hp.y + 0.08, hp.z + 0.95); cam.lookAt(hp.x, hp.y + 0.0, hp.z);
      // schuin licht: warme lamp van boven opzij, koude rand van achteren (trappenhuis, straatlantaarn)
      sc.add(new THREE.AmbientLight(0x6a6658, 0.55));
      const k = new THREE.DirectionalLight(c.key || 0xffd59a, 2.2); k.position.set(-1.6, 2.6, 1.4); sc.add(k);
      const rim = new THREE.DirectionalLight(0x8aa6c8, 1.6); rim.position.set(1.8, 1.2, -1.5); sc.add(rim);
      if (c.face) { const fl = new THREE.DirectionalLight(0xb8a890, 0.7); fl.position.set(1.4, -0.2, 2); sc.add(fl); }   // Q6a: zachte vullamp, anders lijkt elke kaak een baard
      if (c.lit) { const f2 = new THREE.DirectionalLight(0xfff2dc, 1.5); f2.position.set(0.2, -0.35, 3); sc.add(f2); }   // W4: licht van voren, zoals aan een loket
      r.render(sc, cam);
      PORT[pk(c)] = r.domElement.toDataURL("image/png");
    }
  } catch (e) { console.warn("portret", e && e.message); }
  if (r) { r.dispose(); try { r.forceContextLoss(); } catch (e) { } }
}
const portOf = c => c && c.fig ? PORT[pk(c)] || "" : "";
// X2a: portret los (Dienstbuch-tab Network): { fig, ry, kid } → dataURL
// W4: een hele rij in één keer (één renderer)
export function portraitAll(cs) { portraits(Object.fromEntries(cs.map((c, i) => [i, c]))); return cs.map(portOf); }
export function portrait(c) { if (!c || !c.fig) return ""; portraits({ x: c }); return portOf(c); }

// ---------- tekst: letters als spans, met beweging per figuur en toon ----------
function letters(txt, mo) {
  let i = 0;
  // woorden blijven heel (nowrap), zodat de regel alleen bij spaties breekt
  return txt.split(" ").map(w => `<span class="wd">${[...w].map(ch => {
    const d = mo === "restless" ? (Math.random() * 0.9).toFixed(2) : (i * 0.06).toFixed(2);
    return `<i style="--d:${d}s;--j:${(Math.random() < 0.5 ? -1 : 1) * (0.4 + Math.random() * 0.6)}" data-n="${i++}">${esc(ch)}</i>`;
  }).join("")}</span>`).join(" ");
}
const sub = (t, ctx) => String(typeof t === "function" ? t(S) : t).replace(/\{(\w+)\}/g, (m, k) => ctx && ctx[k] != null ? ctx[k] : m);

// notitieboek: wat je noteert, kan later bewijs of een spoor worden (Hoofdlijn 2.0, tabblad „Nr. 9“)
export function noteDown(n, who) {
  S.notes = S.notes || [];
  if (S.notes.some(x => x.k === n.k)) return false;
  S.notes.push({ k: n.k, who: who || "", txt: n.txt, t: S.t }); save(); return true;
}
// ---------- N9: tabblad „Nr. 9“ (één pagina per persoon) en de getuigenlijst van de nacht ----------
export const NR9_P = ["you", "thomas", "child", "kessler", "fuchs", "fifth"];
export function nr9() {
  S.nr9 = S.nr9 || {}; for (const p of NR9_P) S.nr9[p] = S.nr9[p] || []; S.nr9.wit = S.nr9.wit || {}; return S.nr9;
}
export function nr9Add(x, ctx) {
  if (!x || !NR9_P.includes(x.p) || !x.t) return false;
  const N = nr9(), t = sub(x.t, ctx), y = (t.match(/\b(19\d\d)\b/) || [])[1] || "";
  const pg = N[x.p], i = pg.findIndex(r => r.k === x.k && r.y === y), row = { y, k: x.k, t, at: S.t };
  if (i >= 0) { if (pg[i].t === t) return false; pg[i] = row; } else pg.push(row);
  return true;
}
export function witness(w, asked) {
  if (!w) return; const W = nr9().wit;
  if (!W[w]) { if (asked) return; W[w] = { at: S.t, asked: null }; }   // vragen naar iemand die niet op de lijst staat: niets
  if (asked && W[w].asked == null) W[w].asked = S.t;
}
function bond(b) { if (!b) return; S.bond = S.bond || {}; for (const k in b) S.bond[k] = Math.max(-10, Math.min(10, (S.bond[k] || 0) + b[k])); }

// ---------- het gesprek ----------
// talk(script, { ctx, title, done(endKey, eSum, said) })
export function talk(T0, o = {}) {
  // B2: cast `fig` mag een functie van S zijn, `n` mag {N} enz. bevatten
  const T = { ...T0, cast: Object.fromEntries(Object.entries(T0.cast || {}).map(([k, c]) => [k, { ...c, fig: typeof c.fig === "function" ? c.fig(S) : c.fig, n: sub(c.n || "", o.ctx) }])) };
  // R1: eerst de regie proberen (echte figuren op de plek zelf); anders de portretten van vroeger
  let RG = null; const full = { ...T.cast, you: { ...YOU } }; if (!o.flat && !/[?&]portraits\b/.test(location.search)) try { Object.values(full).forEach(faceOf); RG = regie(world, full, { id: o.id, ch: S.ch }); } catch (e) { console.warn("regie", e && e.message); if (world && world.regie) world.regie(null); RG = null; }
  if (!RG) portraits({ ...T.cast, you: YOU });
  const st = { node: null, lines: [], li: 0, typing: null, e: {}, said: [], timer: null, side: "" };
  const cast = id => id === "nar" ? { n: "" } : id === "you" ? YOU : T.cast[id] || { n: id };
  modal(`<div class="tk${RG ? " rg" : ""}">
      <div class="tkp L"><img alt=""></div><div class="tkp R"><img alt=""></div>
      <div class="tkbox"><div class="tkprev"></div><div class="tkwho"></div><h1 class="tkline"></h1>
        <button class="tknote" hidden>✎ Notieren</button>
        <div class="tkclock" hidden><i></i></div><div class="tkopts"></div>
        <button id="nx" class="tknext">▸</button></div></div>`,
  m => {
    const $ = s => m.querySelector(s);
    const L = $(".tkp.L"), Rr = $(".tkp.R"), who = $(".tkwho"), prev = $(".tkprev"), line = $(".tkline"), nb = $(".tknote"), opts = $(".tkopts"), nx = $("#nx"), clk = $(".tkclock");
    const ok = x => !x.if || x.if(S);
    function face(id) {
      if (RG) return;
      const c = cast(id), right = id === "you";
      const P = right ? Rr : L, Q = right ? L : Rr;
      if (id !== "nar") {
        const src = portOf(c);
        if (src && P.querySelector("img").getAttribute("src") !== src) P.querySelector("img").src = src;
        P.classList.toggle("noimg", !src); P.classList.add("in", "on"); Q.classList.remove("on");
      } else { L.classList.remove("on"); Rr.classList.remove("on"); }
    }
    function show(ln) {
      const sty = STYLE[ln.who] || STYLE.you, c = cast(ln.who);
      // D2: de vorige regel blijft klein en grijs staan, zodat je de draad houdt
      prev.textContent = st.last || "";
      face(ln.who);
      if (ln.nr9) nr9Add(ln.nr9, o.ctx); if (ln.ask) witness(ln.ask, true);
      who.textContent = c.n || ""; who.style.background = ln.who === "nar" ? "transparent" : sty.col; who.style.setProperty("--who", sty.col);
      const txt = sub(ln.t, o.ctx); st.last = (c.n ? c.n + ": " : "") + txt;
      line.className = `tkline mo-${sty.mo} t-${ln.tone || "calm"} w-${ln.who}${sty.small ? " small" : ""}${txt.length > 130 ? " xlong" : txt.length > 80 ? " long" : ""}${sty.font ? " f-" + sty.font : ""}`;
      line.style.color = sty.col; line.innerHTML = letters(txt, sty.mo);
      if (RG) RG.line(ln, txt);
      const V = ln.who === "nar" ? {} : voiceOf(ln.who, c); speakStop(); const spoke = V.sp && speak(txt, V.sp);
      if (ln.tone === "cut") { m.classList.remove("jolt"); void m.offsetWidth; m.classList.add("jolt"); sfx.stamp(); }
      nb.hidden = true; opts.innerHTML = ""; clk.hidden = true; nx.hidden = false;
      const ch = [...line.querySelectorAll("i")]; let k = 0;
      const ms = (ln.tone === "whisper" ? 1.4 : ln.tone === "cut" ? 0.4 : 1) * sty.ms * (o.fast ? 0.2 : 1);
      clearTimeout(st.typing);
      const done = () => { clearTimeout(st.typing); st.typing = null; if (RG) RG.done(); ch.forEach(x => x.classList.add("v")); if (ln.note && /^s\d/.test(ln.note.k) && noteDown(ln.note, c.n)) { nb.hidden = false; nb.textContent = "✎ Sample kept"; nb.disabled = true; sfx.type(4); } /* 6c: typemachineproeven = papier dat je meeneemt, altijd bewaard */
      else if (ln.note && !(S.notes || []).some(x => x.k === ln.note.k)) { nb.hidden = false; nb.onclick = () => { if (noteDown(ln.note, c.n)) { sfx.type(4); nb.textContent = "✎ Noted"; nb.disabled = true; } }; nb.textContent = "✎ Notieren"; nb.disabled = false; } };
      // letter voor letter; na leestekens een pauze (Thomas laat stiltes vallen, een beletselteken duurt lang)
      const next = () => {
        if (k >= ch.length) return done();
        const x = ch[k++]; x.classList.add("v"); if (RG) RG.mouth(x.textContent);
        const vl = ln.tone === "whisper" ? 0.3 : ln.tone === "shake" ? 1.3 : 1;
        if (V.vo && !spoke && voiceSetting() !== "off") murmur(V.vo, x.textContent, vl); else if (!V.vo && sty.hz && k % 2) tick(sty.hz * (0.92 + Math.random() * 0.16), vl);
        const p = x.textContent === "…" ? 9 : /[.?!—]/.test(x.textContent) ? 4 : x.textContent === "," ? 2 : 1;
        st.typing = setTimeout(next, ms * (o.fast ? 1 : p));
      };
      st.typing = setTimeout(next, ms);
      st.finish = done;
    }
    function goto(id) {
      const n = T.nodes[id]; if (!n) return end(null);
      st.node = n; st.lines = (n.lines || []).filter(ok); st.li = 0; step();
    }
    function step() {
      if (st.li < st.lines.length) return show(st.lines[st.li++]);
      const n = st.node;
      if (n.end) return end(n.end);
      if (n.opts) return choose(n);
      if (n.go) return goto(n.go);
      end(null);
    }
    function choose(n) {
      nx.hidden = true; nb.hidden = true; if (RG) RG.listen(n.clock && !o.fast ? n.clock : 0);
      const list = n.opts.filter(ok);
      opts.innerHTML = list.map((x, i) => `<button class="ch tko" data-i="${i}">${x.v ? `<span class="vb vb-${x.v}">${VERB[x.v]}</span>` : ""}<b>${esc(sub(x.t, o.ctx))}</b></button>`).join("");
      opts.querySelectorAll("button").forEach(b => b.onclick = () => pick(list[+b.dataset.i]));
      if (n.clock && !o.fast) {
        clk.hidden = false; const bar = clk.querySelector("i"); bar.style.transition = "none"; bar.style.width = "100%"; void bar.offsetWidth;
        bar.style.transition = `width ${n.clock}s linear`; bar.style.width = "0%";
        st.timer = setTimeout(() => { opts.innerHTML = ""; clk.hidden = true; st.said.push("(silence)"); goto(n.silent); }, n.clock * 1000);
      }
    }
    function pick(x) {
      clearTimeout(st.timer); clk.hidden = true; opts.innerHTML = ""; sfx.click();
      if (x.e) for (const k in x.e) st.e[k] = (st.e[k] || 0) + x.e[k];
      if (x.flag) S.flags[x.flag] = true;
      bond(x.bond); if (x.note) noteDown(x.note, ""); if (x.fx) x.fx(S);
      if (x.nr9) nr9Add(x.nr9, o.ctx); if (x.ask) witness(x.ask, true);
      st.said.push(x.t.replace(/[‘’]/g, ""));
      const then = () => x.end ? end(x.end) : goto(x.go);
      if (x.say) { st.lines = [{ who: "you", t: x.say, tone: x.tone, act: x.act, mood: x.mood, cam: x.cam }]; st.li = 0; st.node = { go: x.go, end: x.end }; return step(); }
      then();
    }
    function end(key) {
      clearTimeout(st.typing); clearTimeout(st.timer); speakStop(); if (RG) { const r = RG; RG = null; r.end(); }
      const en = key && T.ends && T.ends[key];
      if (en) {
        if (en.e) for (const k in en.e) st.e[k] = (st.e[k] || 0) + en.e[k];
        if (en.flag) S.flags[en.flag] = true; bond(en.bond); if (en.fx) en.fx(S);
        if (en.wit) witness(en.wit); if (en.ask) witness(en.ask, true); if (en.nr9) nr9Add(en.nr9, o.ctx);
      }
      save();
      if (o.done) o.done(key, st.e, st.said, en);
    }
    nx.onclick = e => { e.stopPropagation(); if (st.typing) return st.finish(); step(); };
    m.querySelector(".tk").onclick = e => { if (e.target.closest("button")) return; if (!nx.hidden) nx.onclick(e); };
    goto((typeof T.start === "function" ? T.start(S) : T.start) || Object.keys(T.nodes)[0]);   // D3 ronde 2: start mag van de save afhangen
  }, { lock: true, kind: "talk" });
}
