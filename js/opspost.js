// ===================== X3a: POST OPENSTOMEN · Stelle 12 (W2-X3-OPZET.md) =====================
// Abteilung M had eigen kamers in de Briefverteilämter („Stelle 12“) om te sorteren; geopend werd met hete stoom, meestal in MfS-gebouwen.
// Spelvrijheid: jij bekijkt de brieven op jouw Fahndungsauftrag zelf, en de Abt. M-man laat je ze zelf openen (BRONNEN.md → X3a).
// Eén keer per maand, kost een half dagdeel. Drie brieven, 60 s echte klok (10.00–12.00, „the post leaves at noon“):
// stomen (knop vasthouden; te vroeg = scheur, te lang = de inkt loopt) → lezen (hoogstens twee regels in de Abschrift) → dichtplakken.
// Zonder klok (*Simple missions* / bot): een keuzelijst per brief. Staat: S.post12 = beurt (S.t) waarin je er was.
import { remember } from "./geheugen.js";
import { monthOf } from "./data.js";
import { clockOn, spendHalf, today } from "./clock.js";
import { applyE, chips } from "./rules.js";
import { simpleMissions } from "./ops.js";
import { sfx } from "./audio.js";
import { S, conf, discoverLinks, esc, free, inbox, save, trLabel, turn } from "./state.js";
import { closeModal, closeSheet, modal, refresh } from "./ui.js";

const SECS = 60, PER = 3;
const clockOff = () => simpleMissions() || navigator.webdriver;
const speed = () => globalThis.__postSpeed || 1;   // alleen voor de test
const ym = () => { const T = turn(); return T.y * 100 + monthOf(T); };

// wat iemand per post verraadt (alleen eigenschappen die in een brief passen; per tijdvak)
const LINES = {
  westfam: () => "Thank you for the parcel. The coffee lasted until Easter, and the children wore the jeans to school every day.",
  ausreise: () => ym() >= 197508 && "We have made up our minds. The application goes in after the summer, whatever they say about it at work.",
  affaire: () => "Please don't write to the house any more. Write to the post office box instead, and sign it ‘your cousin’.",
  schulden: () => "I can't pay you back in March either. The repairs took everything we had, and more besides.",
  zwart: () => "Put the West marks between the pages of the magazine, as you did last time. Nobody ever looks inside a magazine.",
  kindstudie: () => "Our eldest wants to study medicine. Everybody tells us it depends on what is in his file, not on his marks.",
  vlucht: () => "We will see you at the lake this summer. You know which lake I mean. Tell nobody, not even Uncle Horst.",
  samizdat: () => "The pages you sent arrived safely inside the knitting pattern. I have already typed out four more copies.",
  klager: () => "I have written to the Staatsrat about the roof again. It is my eleventh letter, and I have kept copies of all of them.",
  grenzg: () => S.ch === 1 && "My job in Wedding is gone, of course. Please tell the foreman that I won't be coming back on Monday.",
  biermann: () => ym() >= 197611 && "Did you hear the concert from Cologne on the radio? I listened to all of it with the window shut.",
  milieu: () => ym() >= 198609 && "The library in the church cellar needs paper for the next issue. Can you bring some when you visit at Easter?",
  vrede: () => ym() >= 198111 && "They made Michael take the patch off his jacket at school. His mother has sewn a plain patch over the place.",
  punk: () => S.ch === 3 && "The band is playing in the church hall on Saturday, if the pastor says yes again. Bring earplugs for your mother.",
  rias: () => "We heard on RIAS that it snowed in Munich. Here it only rained, as usual, and the trams were late.",
  kerk: () => "The congregation is collecting for the new organ. Every Sunday there are a few more of us in the pews.",
};
const FILL = [
  "The weather has been dreadful all month. The washing hasn't dried since Tuesday.",
  "Grandmother sends her love. Her knee is better, but she still won't use the stick.",
  "The tomatoes in the allotment came to nothing this year. The snails had all of them.",
  "We are all well here. Uwe has grown out of his shoes again, and it is only October.",
  "Write soon and tell us everything. Your letters are read out at the table every time.",
  "The new neighbours are quiet. He works shifts, so we hardly ever see either of them.",
];
const WEST = ["Hamburg-Altona", "Hannover", "Westberlin-Neukölln", "Bielefeld", "Kassel", "Westberlin-Wedding", "Köln-Ehrenfeld"];
const PEOPLE_W = ["Erna", "Hildegard", "Onkel Horst", "Gisela", "Tante Ilse", "Werner", "Lotte"];

// wie er per post iets kan verraden: in je kartotheek, vrij, met een eigenschap die je nog niet zeker weet
function cands() {
  return (S.people || []).filter(p => free(p) && !p.wary && p.status !== "im" && (p.pages || 0) > 0 && (p.traits || []).some(t => LINES[t] && LINES[t]() && !conf(p, t)));
}
// W4: een goede dienst bij Abteilung M levert één bevestigde eigenschap op
export function postHint() {
  const p = cands()[0]; if (!p) return null; const t = p.traits.find(x => LINES[x] && LINES[x]() && !conf(p, x)); if (!t) return null;
  p.known[t] = { s: "zeker", src: "doc", w: "Abteilung M, a copy" }; p.pages = (p.pages || 0) + 2; discoverLinks();
  return { p, l: trLabel(t) };
}
export function postDue() {
  if (!S || S.civ || S.ch >= 4 || !clockOn() || S.post12 === S.t) return false;
  const dy = today(); if (!dy || dy.free || S.day.i < 1) return false;
  return cands().length > 0;
}
export function postRow() {
  if (!postDue()) return null;
  return { t: "Stelle 12", s: "Abteilung M has put aside the letters named in your Fahndungsauftrag. Read them before noon; it costs you half a morning.", go: () => { closeSheet(); postDesk(); } };
}

// drie brieven; minstens één met iets erin
function letters() {
  const C = cands().sort(() => Math.random() - 0.5), L = [];
  C.slice(0, PER).forEach((p, i) => {
    const ts = p.traits.filter(t => LINES[t] && LINES[t]() && !conf(p, t)), t = ts[i % ts.length];
    const out = i % 2 === 0, far = WEST[(p.id.length + i) % WEST.length], w = PEOPLE_W[(S.t + i) % PEOPLE_W.length];
    const fill = [...FILL].sort(() => Math.random() - 0.5).slice(0, 2);
    const lines = [{ t: fill[0] }, { t: LINES[t](), p: p.id, tr: t }, { t: fill[1] }];
    if (i % 2) lines.reverse();
    const cash = S.ch === 3 && !out && (t === "westfam" || t === "zwart");
    L.push({ p, out, addr: out ? `${w}, ${far}` : `${p.name}, Prenzlauer Berg`, from: out ? p.name : `${w}, ${far}`, lines, cash, thin: i === 1, wet: 0, flap: 0 });
  });
  return L;
}

// het resultaat van één brief toepassen
function result(L, res) {
  const got = [];
  L.forEach((l, i) => { const r = res[i]; if (!r) return;
    r.copy.forEach(k => { const ln = l.lines[k]; if (!ln || !ln.tr) return; const p = l.p; if (!p.known[ln.tr] || p.known[ln.tr].s !== "zeker") { p.known[ln.tr] = { s: "zeker", src: "doc", w: "Stelle 12, a letter" }; p.pages = (p.pages || 0) + 2; got.push({ p, t: ln.tr, line: ln.t }); } });
    if (r.dmg) { l.p.wary = (l.p.wary || 0) + 1; remember(l.p, "post"); }
  });
  if (got.length) { discoverLinks(); got.forEach(g => inbox("post", `Abschrift: ${g.p.name}`, `Stelle 12, a copy in your own hand:\n‘${g.line}’\n\n✓ ${trLabel(g.t)}`, g.p.id)); }
  return got;
}
function finish(L, res, timeUp) {
  S.post12 = S.t;
  const got = result(L, res), dmg = res.filter(r => r && r.dmg).length, cashK = res.filter(r => r && r.cash === "m").length, cashL = res.filter(r => r && r.cash === "l").length;
  const e = { xp: 2 + got.length * 2, g: got.length ? 1 : 0 };
  if (dmg) e.g -= 1; if (cashK) { e.g += 1; e.c = -2 * cashK; } if (cashL) e.c = (e.c || 0) + 2 * cashL;
  applyE(e); spendHalf(); save(); refresh();
  const lines = [
    timeUp ? "At noon the man from Abteilung M takes the tray away from you. ‘The post doesn't wait for anybody, Comrade,’ he says. ‘Not even for us.’" : "You hand back the tray. The man from Abteilung M weighs each letter in his hand before he lets it go.",
    got.length ? `${got.length} new line${got.length > 1 ? "s" : ""} in your Abschrift. ${got.map(g => esc(g.p.name)).join(", ")}: in your card index.` : "Nothing in the Abschrift that you didn't already know.",
    dmg ? (dmg === 1 ? "One letter goes back into the post with a mark on it. Somebody will notice it at the breakfast table, and will write less from now on." : `${dmg} letters go back into the post with marks on them. Somebody will notice at the breakfast table, and will write less from now on.`) : "",
    cashK ? "The West money goes into a grey envelope marked ‘Abt. M’. Nobody writes down the amount in front of you." : cashL ? "You leave the money in the letter. The man from Abteilung M watches you do it and says nothing at all." : "",
  ].filter(Boolean);
  modal(`<div class="kicker">Stelle 12 · ${esc(today() ? today().d.split("-").reverse().join(".") : turn().label)}</div><h1>The morning post</h1><div class="result">${lines.join("\n\n")}</div>${chips(e)}<button class="next" id="nx">Back to the office</button>`, m => m.querySelector("#nx").onclick = () => closeModal());
}

// ---------- de tafel van Stelle 12 ----------
export function postDesk(done) {
  const L = letters(); if (!L.length) return;
  if (clockOff()) return picker(L, done);
  const res = L.map(() => null), st = { i: 0, ph: "steam", t: 0, hold: false, copy: new Set(), dmg: false, over: false, last: Date.now(), say: 0 };
  const hhmm = () => { const m = Math.min(120, Math.floor(st.t / SECS * 120)); return `${10 + Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`; };
  modal(`<div class="stamp">STELLE 12</div><div class="kicker">Briefverteilamt · <b id="pmClk">10:00</b> · the post leaves at noon</div>
    <h1>The letters</h1>
    <div class="result pmsay" id="pmSay">A man from Abteilung M, in a post-office coat, puts a wire tray in front of you. ‘Here are the letters from your Fahndung. There are three this week.’ He points at the kettle. ‘Use steam, not boiling water. You open them yourself, and you close them yourself.’</div>
    <div class="pmenv" id="pmEnv"></div>
    <div class="shbar"><span>Flap</span><i><b id="pmFlap" class="g"></b></i></div>
    <div class="shbar"><span>Damp</span><i><b id="pmWet"></b></i></div>
    <div id="pmAct" class="pmact"></div>`, m => {
    const act = m.querySelector("#pmAct");
    const down = ev => { const b = ev.target.closest("[data-a=steam]"); if (!b || st.over) return; ev.preventDefault(); st.hold = true; sfx.steam(); };
    const up = () => { st.hold = false; };
    act.addEventListener("pointerdown", down); act.addEventListener("pointerup", up); act.addEventListener("pointerleave", up); act.addEventListener("pointercancel", up);
    act.onclick = ev => { const b = ev.target.closest("[data-a]"); if (!b || st.over) return; const a = b.dataset.a, l = L[st.i];
      if (a === "lift") { if (l.flap < 1) { st.dmg = true; say("The flap tears along the fold. ‘That one will be noticed,’ says the man from Abteilung M, without looking up."); sfx.paper(); } else { say("The flap comes away cleanly. The glue is still soft and shiny."); sfx.paper(); } st.ph = "read"; }
      else if (a === "line") { const k = +b.dataset.k; if (st.copy.has(k)) st.copy.delete(k); else if (st.copy.size < 2) { st.copy.add(k); sfx.type(3); } else say("Two lines is enough. ‘Copy the letter and you'll be here until Christmas,’ says the man."); }
      else if (a === "read") st.ph = l.cash ? "cash" : "close";
      else if (a === "m" || a === "l") { st.cash = a; st.ph = "close"; }
      else if (a === "close") { res[st.i] = { copy: [...st.copy], dmg: st.dmg, cash: st.cash }; sfx.paper(); next(); }
      draw(); };
  }, { lock: true });
  const say = t => { const e = document.getElementById("pmSay"); if (e) e.textContent = t; };
  const next = () => { st.i++; st.ph = "steam"; st.copy = new Set(); st.dmg = false; st.cash = null; st.hold = false; if (st.i >= L.length) end(false); };
  const end = timeUp => { if (st.over) return; st.over = true; closeModal(); finish(L, res, timeUp); done && done(); };
  const draw = () => {
    const q = id => document.getElementById(id); if (!q("pmAct") || st.over) return; const l = L[st.i];
    q("pmClk").textContent = hhmm();
    q("pmEnv").innerHTML = `<div class="pmhead"><span>Letter ${st.i + 1} of ${L.length}${l.thin ? " · airmail paper" : ""}</span><b>To: ${esc(l.addr)}</b><small>From: ${esc(l.from)}</small></div>`;
    q("pmFlap").style.width = `${Math.round(Math.min(1, l.flap) * 100)}%`; q("pmWet").style.width = `${Math.round(Math.min(1, l.wet) * 100)}%`; q("pmWet").className = l.wet > 0.8 ? "hot" : "";
    q("pmAct").innerHTML = st.ph === "steam" ? `<button class="ch pmhold" data-a="steam"><b>Hold it over the steam</b><span>Keep holding until the flap lets go. Paper does not like it.</span></button><button class="ch" data-a="lift"><b>Lift the flap</b><span>${l.flap >= 1 ? "It should come away now." : "Too early, and it tears."}</span></button>`
      : st.ph === "read" ? `<p>${st.dmg ? "The ink has run in places. " : ""}Tap up to two lines for the Abschrift.</p>${l.lines.map((ln, k) => `<button class="ch pick pmline${st.copy.has(k) ? " on" : ""}" data-a="line" data-k="${k}"><span>${st.copy.has(k) ? "✎ " : ""}${esc(ln.t)}</span></button>`).join("")}<button class="ch" data-a="read"><b>That's enough</b></button>`
        : st.ph === "cash" ? `<p>Between the pages there is a twenty-mark note from the Bundesbank.</p><button class="ch" data-a="m"><b>For Abteilung M</b><span>Valuta goes to the state. That is the rule here.</span></button><button class="ch" data-a="l"><b>Leave it in</b><span>It was sent to somebody. Let it arrive.</span></button>`
          : `<button class="ch" data-a="close"><b>Glue it and press it</b><span>${st.dmg ? "The tear will show, however carefully you press." : "A thin line of glue, then under the weight for a minute."}</span></button>`;
  };
  const tick = () => {
    if (st.over) return; const now = Date.now(), dt = Math.min(0.5, (now - st.last) / 1000) * speed(); st.last = now; st.t += dt;
    const l = L[st.i];
    if (l && st.ph === "steam" && st.hold) {
      l.flap += dt / (l.thin ? 1.6 : 2.4); l.wet += dt / (l.thin ? 2.4 : 3.6);
      if ((st.snd = (st.snd || 0) + dt) > 0.7) { st.snd = 0; sfx.steam(); }
      if (l.wet >= 1 && !st.dmg) { st.dmg = true; say("The ink of the address starts to run. ‘Too long,’ says the man. ‘Now it looks as if it has been out in the rain.’"); }
      const f = document.getElementById("pmFlap"), w = document.getElementById("pmWet"); if (f) { f.style.width = `${Math.round(Math.min(1, l.flap) * 100)}%`; w.style.width = `${Math.round(Math.min(1, l.wet) * 100)}%`; w.className = l.wet > 0.8 ? "hot" : ""; }
    }
    const c = document.getElementById("pmClk"); if (c) c.textContent = hhmm();
    if (st.t >= SECS) return end(true);
    requestAnimationFrame(tick);
  };
  draw(); requestAnimationFrame(tick);
}

// zonder klok: per brief een keuze
function picker(L, done) {
  const res = L.map(() => null); let i = 0;
  const show = () => {
    if (i >= L.length) { closeModal(); finish(L, res, false); return done && done(); }
    const l = L[i], k = l.lines.findIndex(x => x.tr);
    modal(`<div class="stamp">STELLE 12</div><div class="kicker">Letter ${i + 1} of ${L.length} · to ${esc(l.addr)}</div><h1>${esc(l.from)}</h1><div class="result">${l.lines.map(x => esc(x.t)).join("\n")}</div>
      <div class="choices"><button class="ch" id="pc"><b>Copy the line that matters</b><span>Open it carefully, copy it, close it.</span></button><button class="ch" id="pn"><b>Back into the post unread</b></button></div>`,
      m => { m.querySelector("#pc").onclick = () => { res[i] = { copy: [k], dmg: false, cash: l.cash ? "m" : null }; i++; show(); }; m.querySelector("#pn").onclick = () => { res[i] = { copy: [], dmg: false }; i++; show(); }; });
  };
  show();
}
