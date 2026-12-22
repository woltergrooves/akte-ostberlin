// ===================== KARTOTHEEK, INBOX, DOSSIERS, KADERAKTE =====================
import { imPlan, styleKaderHTML } from "./stijl.js";   // L4
import { numbersOn, setNumbers } from "./woorden.js";
import { assembleFile, canCompare, cmpLabel, compareTable, hasJar, scentOK } from "./onderzoek.js";
import { BUILDINGS, INCIDENTS, RANKS, TURNS, WORKPLACES, liveGap } from "./data.js";
import { CODE as MOL_CODE, boardHTML, molState } from "./mole.js";
import { setSound, sfx, soundOn, stopRing, voiceSetting, setVoice, VOICE_NEXT, canSpeak } from "./audio.js";
import { musicSetting, setMusic } from "./music.js";
const VOICE_L = { murmur: "murmur (no words)", spoken: "spoken (main characters)", off: "off" };
import { setSimpleMissions, simpleMissions } from "./ops.js";
import { LITE, liteSource, gfxMode, cycleGfx } from "./perf.js";
import { ERRANDS, REP, SKILLS, SK_MAX, XP, XP_PER_POINT, repWord } from "./rpg.js";
import { LEVELS } from "./balance.js";
import { levenKaderHTML } from "./leven.js";
import { showIntro, susCount, updateCoach } from "./dienstbuch.js";
import { restartLessons } from "./einweisung.js";
import { handbook } from "./interior.js";
import { bindShort, shortHTML } from "./short.js";
import { ACT, accuse, clueText, ev, matchesShown, openEvent, sub } from "./rules.js";
import { mail, $, Bd, P, S, bugCap, completion, esc, free, imCount, obj, points, pool, rand, rank, repV, save, sk, turn, twOf, world } from "./state.js";
import { bar, bar10, bindRows, closeModal, closeSheet, hostility, modal, personView, refresh, sheet, toast } from "./ui.js";
import { appKaderHTML } from "./apparat.js";
import { dayLabel, famL } from "./clock.js";
import { call26, can26 } from "./abt26.js";
import { dueQueue } from "./qengine.js";
import { repsKaderHTML } from "./geheugen.js";

// ---------- kartotheek: zoeken, filters met tellers, laden per adres ----------
const GONE = ["gevangen", "gevlucht", "uitgereisd", "overgeplaatst"];
const KF = [
  ["", "All", () => true],
  ["sus", "Suspect", p => free(p) && (susCount(p) > 0 || ["medium", "high"].includes(hostility(p)))],
  ["im", "IMs", p => p.status === "im"],
  ["case", "Case", p => S.case && free(p) && matchesShown(p, S.case)],
  ["unk", "Unknown", p => free(p) && !Object.keys(p.known).length],
  ["gone", "Gone", p => GONE.includes(p.status)],
];
function susLevel(p) { const h = hostility(p); return h === "high" ? 3 : h === "medium" ? 2 : h === "low" ? 1 : h === "unknown" ? -1 : 0; }
function cardRow(p, sub) {
  const st = { im: `<span class="tag blue">IM „${esc(p.code)}“</span>`, gevangen: '<span class="tag grey">imprisoned</span>', zersetzt: '<span class="tag red">zersetzt</span>', gevlucht: '<span class="tag grey">fled</span>', uitgereisd: '<span class="tag grey">emigrated</span>', overgeplaatst: '<span class="tag grey">transferred</span>' }[p.status] || "";
  const lv = susLevel(p);
  const leds = lv < 0 ? `<span class="sus3 unk" title="nothing known yet">?</span>` : `<span class="sus3">${[1, 2, 3].map(i => `<i class="${i <= lv ? "on" : ""}"></i>`).join("")}</span>`;
  return `<button class="row card${GONE.includes(p.status) ? " gone" : ""}" data-pid="${p.id}"><span class="rn"><b>${esc(p.name)}</b> ${st}${S.taps[p.id] ? ' <span class="tag red">tapped</span>' : ""}<small>${esc(sub)}</small></span><span class="rp">${leds}<span>${p.pages}<small> pp.</small></span>${p.secretIM ? "" : `<small class="pc${p.complete ? " full" : ""}">${completion(p)}%</small>`}</span></button>`;
}
function cartotheek(el) {
  const f = cartotheek.f || (cartotheek.f = { q: "", c: "", v: "adres", open: {} });
  if (f.c === "case" && !S.case) f.c = "";
  const chipsHTML = () => KF.filter(([k]) => k !== "case" || S.case).map(([k, l, fn]) => { const n = S.people.filter(fn).length; return `<button class="kchip${f.c === k ? " on" : ""}${k === "case" ? " red" : ""}" data-c="${k}" ${!n && k ? "disabled" : ""}>${l}<b>${n}</b></button>`; }).join("");
  el.innerHTML = `<div class="kicker">Kartei F16 · ${S.people.length} cards</div><h2>Card index</h2>
   <input id="fq" class="ksearch" type="search" placeholder="Search name, job or workplace" value="${esc(f.q)}" autocomplete="off">
   <div class="kchips" id="kc"></div>
   <div class="kview"><button data-v="adres" class="${f.v === "adres" ? "on" : ""}">By address</button><button data-v="dik" class="${f.v === "dik" ? "on" : ""}">Thickest files</button></div>
   <div id="rows"></div>
   <p class="muted small klegend"><span class="sus3"><i class="on"></i><i class="on"></i><i></i></span> = what you know about their attitude · <b>?</b> = nothing known yet</p>`;
  const rows = el.querySelector("#rows"), kc = el.querySelector("#kc");
  const wp = p => p.work ? (WORKPLACES[p.work] || {}).name || "" : "";
  const draw = () => {
    kc.innerHTML = chipsHTML();
    kc.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { f.c = f.c === b.dataset.c ? "" : b.dataset.c; draw(); });
    el.querySelectorAll("[data-v]").forEach(b => b.classList.toggle("on", b.dataset.v === f.v));
    const fn = (KF.find(x => x[0] === f.c) || KF[0])[2], q = f.q.trim().toLowerCase();
    const list = S.people.filter(fn).filter(p => !q || [p.name, p.job, wp(p), Bd(p.home).name].some(x => x.toLowerCase().includes(q)));
    if (!list.length) { rows.innerHTML = "<p class='muted'>No cards found.</p>"; return; }
    const byPages = (a, b) => b.pages - a.pages || a.name.localeCompare(b.name);
    if (f.v === "dik") {
      rows.innerHTML = list.sort(byPages).map(p => cardRow(p, `${p.job} · ${Bd(p.home).name}`)).join("");
    } else {
      const homes = BUILDINGS.filter(b => b.res && list.some(p => p.home === b.id));
      const auto = !!(q || f.c);   // bij zoeken of filter: alle laden open
      rows.innerHTML = homes.map(b => { const ps = list.filter(p => p.home === b.id).sort(byPages); const ims = ps.filter(p => p.status === "im").length, sus = ps.filter(KF[1][2]).length;
        return `<details class="lade" data-b="${b.id}"${auto || f.open[b.id] ? " open" : ""}><summary><span class="lt">${esc(b.name)}</span><span class="lc">${ims ? `<em class="blue">${ims} IM</em>` : ""}${sus ? `<em class="red">${sus} susp.</em>` : ""}<b>${ps.length}</b></span></summary>${ps.map(p => cardRow(p, `${p.job}${wp(p) ? " · " + wp(p) : ""} · ${p.age}`)).join("")}</details>`; }).join("");
      rows.querySelectorAll("details.lade").forEach(d => d.ontoggle = () => { if (!auto) f.open[d.dataset.b] = d.open; });
    }
    bindRows(rows);
  };
  el.querySelector("#fq").oninput = e => { f.q = e.target.value; draw(); };
  el.querySelectorAll("[data-v]").forEach(b => b.onclick = () => { f.v = b.dataset.v; draw(); });
  draw();
}

const KLAB = { im: "IM report", bug: "Bug", warn: "Warning", info: "Info", case: "Case", life: "District" };
function firstLine(t) {
  const s = String(t || "").trim(), l = s.split("\n")[0];
  const m = l.match(/^.{24,}?[.!?’)](?=\s|$)/); let f = (m ? m[0] : l).trim();
  if (f.length > 96) f = f.slice(0, 90).replace(/\s\S*$/, "") + " …";
  return f;
}
function msgHTML(i) {
  const f = firstLine(i.text), more = f !== String(i.text || "").trim();
  return `<div class="msg k-${i.k}${i.read ? "" : " unread"}${more ? " fold" : ""}" data-i="${i.id}">
    <div class="mh"><span class="mlab">${KLAB[i.k] || "Info"}${i.on && i.t === S.t ? ` · ${esc(dayLabel({ d: i.on }))}` : ""}</span><b>${esc(i.title)}</b>${more ? `<span class="mx">+</span>` : ""}</div>
    <div class="mt short">${esc(f)}</div>${more ? `<div class="mt full">${esc(i.text)}</div>` : ""}
    ${i.pid && P(i.pid) ? `<button class="lnk" data-pid="${i.pid}">Open file ${esc(P(i.pid).name)} →</button>` : ""}</div>`;
}
function inboxView(el) {
  const pend = dueQueue().filter(q => ev(q).via === "dossier");
  const nw = mail().filter(i => !i.read), old = S.inbox.filter(i => i.read);
  const turnsOld = [...new Set(old.map(i => i.t))].sort((a, b) => b - a);
  const todo = pend.length + (S.case ? 1 : 0);
  el.innerHTML = `<div class="kicker">In-tray</div><h2>Post</h2>
   ${todo ? `<div class="ibh red">Waiting for you · ${todo}</div>` : ""}
   ${pend.map((q, i) => `<button class="row hot" data-q="${i}"><span class="rn"><b>Order: ${esc(ev(q).title)}</b><small>Awaiting your decision</small></span><span class="rp">!</span></button>`).join("")}
   ${S.mol && S.mol.notes.length ? `<button class="row" id="molRow"><span class="rn"><b>Who is IM „${MOL_CODE}“?</b><small>${S.mol.notes.length} note${S.mol.notes.length > 1 ? "s" : ""}${S.mol.guess && P(S.mol.guess) ? " · your guess: " + esc(P(S.mol.guess).name) : ""}</small></span><span class="rp">→</span></button>` : ""}
   ${S.case ? `<button class="row red" id="caseRow"><span class="rn"><b>Case: ${esc(INCIDENTS[S.case.tmpl].t)}</b><small>${S.case.turns} month${S.case.turns > 1 ? "s" : ""} left to find the culprit</small></span><span class="rp">→</span></button>` : ""}
   ${nw.length ? `<div class="ibh">New · ${nw.length}</div>${nw.map(msgHTML).join("")}` : ""}
   ${turnsOld.slice(0, 3).map(t => { const its = old.filter(i => i.t === t); const cur = t === S.t;
     return `<details class="ibt"${cur ? " open" : ""}><summary><span>${esc(TURNS[t].label)}</span><small>${its.length}</small></summary>${its.map(msgHTML).join("")}</details>`; }).join("")}
   ${turnsOld.length > 3 ? (() => { const its = old.filter(i => turnsOld.slice(3).includes(i.t)).slice(0, 30); return `<details class="ibt"><summary><span>Older</span><small>${its.length}</small></summary>${its.map(msgHTML).join("")}</details>`; })() : ""}
   ${!mail().length && !todo ? "<p class='muted'>Nothing new. IMs and bugs bring in files.</p>" : ""}`;
  mail().forEach(i => i.read = true);
  el.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { b.disabled = true; openEvent(pend[+b.dataset.q]); });
  el.querySelectorAll(".msg.fold").forEach(m => m.onclick = e => { if (e.target.closest(".lnk")) return; m.classList.toggle("open"); });
  const cr = el.querySelector("#caseRow"); if (cr) cr.onclick = () => sheet(caseView);
  const mr = el.querySelector("#molRow"); if (mr) mr.onclick = () => sheet(molView);
  bindRows(el); save(); setTimeout(refresh, 50);
}

function molView(el) {
  el.innerHTML = boardHTML(S, esc);
  const g = el.querySelector("#molGuess"); if (g) g.onchange = () => { molState(S).guess = g.value || null; sfx.paper(); save(); toast(g.value ? `Noted: <b>${esc(P(g.value).name)}</b>` : "No name"); };
}
function caseView(el) {
  const c = S.case; if (!c) { el.innerHTML = "<h2>No open case</h2>"; return; }
  const sus = S.people.filter(p => free(p) && matchesShown(p, c));
  const mark = (p, k) => { if (k === "tw") { const tw = twOf(p); const tk = tw && p.known[tw] && p.known[tw].s === "zeker"; const noneKnown = !tw && p.twChecked; return tk ? (tw === c.tw ? ["ok", "✓ same machine"] : ["no", "✗ different machine"]) : noneKnown ? ["no", "✗ no machine found"] : ["", "? machine unknown"]; } if (k === "paper") return p.work === c.work ? ["ok", "✓ workplace matches"] : ["no", "✗ workplace"]; return p.home === c.home ? ["ok", "✓ lives there"] : ["no", "✗ lives elsewhere"]; };
  const steps = c.shown.includes("tw") ? `<ol class="howto"><li>The list below only shows people whose ${c.shown.includes("paper") ? "<b>workplace</b>" : "<b>address</b>"} matches.</li><li>Now you need to know <b>who has the right typewriter</b>. Tap <b>Observe</b> on a suspect (1 manpower). Bugs in the building help too.</li><li>Once you have a sample, tap <b>Compare</b> and check it against the leaflet yourself${scentOK() ? ". The <b>dog</b> can help, but dogs make mistakes" : ""}.</li><li>Tap <b>File it</b>: put the strongest sheet on top. Kessler reads the file before the case is closed.</li></ol>` : `<ol class="howto"><li>Workplace and address together usually point to one person. They are listed below.</li><li>Tap <b>File it</b> and put your evidence in order. Kessler reads it before the case is closed.</li></ol>`;
  el.innerHTML = `<div class="stampS">ERMITTLUNG</div><div class="kicker">Case no. ${c.n} · ${c.turns} month${c.turns > 1 ? "s" : ""} left</div><h2>${esc(INCIDENTS[c.tmpl].t)}</h2>
   <div class="report">${esc(INCIDENTS[c.tmpl].d + (c.note || ""))}</div>
   <div class="kicker">Clues</div>${c.shown.map(k => `<div class="clue">• ${esc(clueText(c, k))}</div>`).join("")}
   <div class="kicker">How do you solve it?</div>${steps}
   <div class="kicker">Suspects (${sus.length})</div>
   ${sus.map(p => `<div class="sus"><div class="sn"><a data-pid="${p.id}"><b>${esc(p.name)}</b></a><small>${esc(p.job)}</small><div class="marks">${c.shown.map(k => { const [cl, t] = mark(p, k); return `<span class="${cl}">${t}</span>`; }).join("")}${(x => x ? `<span class="${x[0]}">${x[1]}</span>` : "")(cmpLabel(c, p))}${c.geur[p.id] !== undefined ? `<span class="${c.geur[p.id] ? "ok" : "no"}">${c.geur[p.id] ? "✓ dog reacts" : "✗ no reaction from dog"}</span>` : ""}${c.conf && c.conf[p.id] ? `<span class="ok">✓ named the leaflets</span>` : ""}</div></div>
     <div class="sb">${c.shown.includes("tw") ? `<button class="mini" data-obs="${p.id}" ${S.mk < 1 ? "disabled" : ""}>Observe<small>1 MP</small></button>` : ""}${canCompare(p) ? `<button class="mini" data-cmp="${p.id}">Compare<small>table</small></button>` : ""}${scentOK() && c.geur[p.id] === undefined ? `<button class="mini" data-geur="${p.id}" ${S.mk < 1 ? "disabled" : ""}>Dog<small>1 MP${hasJar(p) ? " · jar" : ""}</small></button>` : ""}<button class="mini red" data-acc="${p.id}">File it</button></div></div>`).join("") || "<p class='muted'>Nobody fits. Perhaps the culprit works or lives somewhere you didn't expect.</p>"}
   <p class="muted small">If you pick the wrong person, Kessler won't notice. But the real culprit will strike again.</p>`;
  el.querySelectorAll("[data-obs]").forEach(b => b.onclick = () => ACT.observe(P(b.dataset.obs)));
  // spoor A · B1: eerst de map (Eröffnungsbericht), Kessler keurt goed of stuurt terug; B4 vergelijken, B3 de hond
  el.querySelectorAll("[data-acc]").forEach(b => b.onclick = () => { const p = P(b.dataset.acc); assembleFile(p, q => { closeSheet(); accuse(q); }); });
  el.querySelectorAll("[data-cmp]").forEach(b => b.onclick = () => compareTable(P(b.dataset.cmp), () => sheet(caseView)));
  el.querySelectorAll("[data-geur]").forEach(b => b.onclick = () => { closeSheet(); ACT.geur(P(b.dataset.geur)); });
  el.querySelectorAll("a[data-pid]").forEach(a => a.onclick = () => sheet(e => personView(e, P(a.dataset.pid))));
}

function familyView(el) {
  const pend = dueQueue().filter(q => ev(q).via === "gezin");
  const g = S.gezin;
  const ch = turn().ch;
  if (ch < 3) {
    const kt = S.flags.katrinHow ? "Katrin" : "nobody yet";
    const k1 = ch === 1 ? (g >= 60 ? `Sunday dinner at your mother's. Thomas talks about bridges, your mother about prices. ${S.flags.katrinHow ? "Katrin brings a cake and charms everyone except Thomas." : "Your mother asks when you will bring a girl home."}` : g >= 35 ? "You miss Sunday dinner more often than you go. Thomas no longer asks about your work." : "Your mother phones the office to ask if you are still alive. Thomas does not phone at all.")
      : (g >= 60 ? "Jens is learning to sit up. Katrin hums while she works. The flat smells of coal and milk." : g >= 35 ? "Katrin is tired. So are you. Jens cries at three every night, as if on a schedule." : "Katrin eats alone. Jens knows your voice better from the telephone.");
    el.innerHTML = `<div class="kicker">Family</div><h2>${ch === 1 ? `Mother, Thomas & ${esc(kt)}` : "Katrin & Jens"}</h2><div class="statline">${bar("Family", g, "sf")}</div><p class="who">${esc(k1)}</p>
     ${pend.map((q, i) => `<button class="row hot" data-q="${i}"><span class="rn"><b>${esc(ev(q).title)}</b><small>${esc(ev(q).who || "")}</small></span><span class="rp">!</span></button>`).join("")}
     <div class="acts"><button class="act" id="home" ${S.home ? "disabled" : ""}><b>${ch === 1 ? "Sunday dinner at your mother's" : "Go home early"}</b><span>The rest of the working day · family +7${S.home ? " · already done" : ""}</span></button></div>${shortHTML()}`;
    el.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { b.disabled = true; openEvent(pend[+b.dataset.q]); });
    el.querySelector("#home").onclick = () => ACT.home(); bindShort(el);
    return;
  }
  const k = S.flags.alone ? "Katrin and Jens live in Rostock. The flat is quiet." : g >= 70 ? "Katrin laughs at your bad jokes again. Jens wants to do ‘something with computers’ when he grows up." : g >= 45 ? "It's quiet at home. Maybe too quiet." : g >= 25 ? "Katrin no longer asks what time you'll be home. Jens stays in his room." : "Katrin sleeps on the sofa. Or you do. It no longer matters who.";
  el.innerHTML = `<div class="kicker">Family</div><h2>Katrin & Jens</h2><div class="statline">${bar("Family", g, "sf")}</div><p class="who">${esc(k)}</p>
   ${pend.map((q, i) => `<button class="row hot" data-q="${i}"><span class="rn"><b>${esc(ev(q).title)}</b><small>${esc(ev(q).who || "")}</small></span><span class="rp">!</span></button>`).join("")}
   <div class="acts"><button class="act" id="home" ${S.home ? "disabled" : ""}><b>Go home early</b><span>The rest of the working day · family +7${S.home ? " · already done" : ""}</span></button></div>
   ${shortHTML()}<p class="muted small">A low family score has consequences. Including for how your story ends.</p>`;
  el.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { b.disabled = true; openEvent(pend[+b.dataset.q]); });
  el.querySelector("#home").onclick = () => ACT.home(); bindShort(el);
}

function calendarView(el) {
  const q = S.quota, r = rank(), nr = RANKS[S.rank + 1];
  el.innerHTML = `<div class="kicker">Annual targets ${turn().y}</div><h2>Kessler's expectations</h2>
   <div class="grid2"><div><small>Results</small>${S.res} / ${q.res}</div><div><small>Active IMs</small>${imPlan()} / ${q.ims}</div><div><small>Rank</small>${esc(r.id)}</div><div><small>Next rank</small>${nr ? `${esc(nr.id)} at ${nr.xp} XP` : "—"}</div></div>
   <p class="who">You earn results by solving cases, arresting enemies of the state or ‘zersetzing’ them, and through some decisions. At the end of every year comes the annual assessment: meet both targets for a bonus of ${XP.review} XP. Promotion comes with experience (XP).</p>
   <div class="acts one"><button class="act" id="kad"><b>Your Kaderakte <em>${S.xp} XP</em></b><span>Rank, skills, reputation and the favours you promised.</span></button></div>
   <div class="kicker">By rank</div><ul class="traits">${RANKS.map((x, i) => `<li class="${i === S.rank ? "" : "muted"}">${x.id} (${x.xp} XP): ${Math.ceil(x.mk * 0.6)} manpower a day, ${x.ims} IMs, ${x.bugs} bugging sets</li>`).join("")}</ul>
   <div class="kicker">Rival</div><p class="who">${S.flags.fuchsMet ? `Oberleutnant Fuchs: ${S.fuchs >= 50 ? "openly hostile" : S.fuchs >= 25 ? "on his guard" : "polite"}.` : "None yet."}</p>`;
  el.querySelector("#kad").onclick = () => openKader();
}

function phoneTap() {
  const q = dueQueue().find(q => ev(q).via === "telefoon");
  if (q) { stopRing(); return world.act("phoneUp", () => openEvent(q)); }
  if (can26()) return world.act("phoneUp", call26);   // Abteilung 26 aansturen
  const home = S.ch === 1 ? [famL() === "your mother" ? "Your mother" : "Katrin", "‘Will you be home for supper? There is soup, and it does not keep.’"] : S.ch === 2 ? ["Katrin", "‘Will you be home on time today? Jens has not slept since four, and neither have I.’"] : ["Katrin", "‘Will you be home on time today? Jens has a football match.’"];   // controleronde: Katrin en Jens pas als ze er zijn
  const lines = [["Kessler", "‘I hope you will have something to report at the annual assessment.’"], ["Switchboard", "‘Wrong number.’ Click. Still, a moment of static on the line."], home];
  const [w, t] = rand(lines); toast(`<b>${w}:</b> ${t}`);
}

function showHelp() {
  // controleronde: de hulp volgt het spel zoals het nu is (strook, dagen, Vorlauf, Treff op de kalender), kort bovenaan, de rest uitklapbaar
  const sec = (t, d) => `<details class="rule"><summary>${t}</summary><p>${d}</p></details>`;
  const top = S && S.civ
    ? `<b>The note</b> at the bottom always shows what comes next. Tap it.\n<b>Days</b>: each month has a few days that matter. <b>End the day</b> moves on to the next one.\n<b>Notebook</b> (bottom bar): what is open, your post, your file, and the people who once reported to you.`
    : `<b>The note</b> at the bottom always shows your next step. Tap it.\n<b>Days</b>: a month is six to eight days that matter, each with a morning, an afternoon and an evening. What you do yourself costs time. <b>End the day</b> moves on; on the last day you type the monthly report.\n<b>Manpower</b> (MP) is what others do for you: observation, post checks, bugs, arrests. You get your men back every morning; what you do not use is gone.`;
  const more = S && S.civ ? [
    ["Walking", "Thumb on the left half of the screen to walk, drag on the right to look around. People and places with a label can be tapped. The U-Bahn stairs take you further."],
    ["Meters", "<b>Conscience</b> and <b>Family</b>. Nobody dismisses or arrests you any more. What you say this year decides how it ends."],
  ] : [
    ["Dienstbuch", "Everything in one place. <b>Orders</b>: what Kessler wants, and today's plan. <b>Side jobs</b>: everything else, no deadline unless it says so. <b>Akten</b>: card index and the open case. <b>Post</b>: reports and letters. <b>Your file</b>: who writes about you, your notebook, targets, family, Kaderakte. <b>Network</b>: your informers and their Treffs."],
    ["Office", "Tap the objects on and around your desk; each opens the right page. The ringing telephone and the typewriter are orders. The handbook explains what is allowed, and the history."],
    ["District", "Drag to look around and tap a building, or walk: thumb on the left half of the screen, drag on the right. Tap a passer-by to talk, a door to go in, the map (top right) for the Stadtplan. Trams, the U-Bahn and later your own car take you further."],
    ["People", "<b>Observe</b> (1 MP) shows what someone hides. <b>Check post</b> (1 MP), <b>Warn</b> (1 MP), <b>Interrogate</b> (2 MP, find the lie in their story). <b>Arrest</b> (2 MP) needs evidence of weight 3: grave offences count 3, serious ones 2, minor ones 1. Church or West radio is not a crime."],
    ["Informers", "Open a <b>Vorlauf</b> on someone's card: find out who they are, talk to them under a pretext, then ask. Each informer has a <b>Treff</b> on a set day in your plan. Go, listen, and write the Treffbericht. One you do not meet stops talking; one you meet too often in the same place gets seen."],
    ["Bugs and taps", "<b>Bugs</b> (2 MP): you sign, Abteilung 26 installs them, and transcripts from that building come every month. A <b>phone tap</b> (1 MP) does the same for one person. Equipment is limited by rank."],
    ["Case", "Leaflets or slogans in the district. Compare typewriter, paper and address in <b>Akten › Case</b>, then <b>File it</b> on the suspect's card. Kessler reads the file. What becomes of the person comes back to you."],
    ["Pinboard", "Threads between residents. Pull a thread (1 MP) to confirm what ties them. An arrested person names everyone on their threads. A complete file is stamped VOLLSTÄNDIG."],
    ["Kaderakte", "Tap your rank at the top. Experience brings promotion and skill points; skills raise the chances shown in %. Your assessments, your old reports and the questionnaire from 1961 are kept there too."],
    ["Off the record", "Not everything you can do is in the Dienstbuch. Nobody will ask you to do it, and nobody will thank you for it. What it costs shows under <b>Suspicion</b>. You are warned twice before that meter reaches 100."],
    ["Meters", "<b>Favour</b> at 0: dismissed. <b>Suspicion</b> at 100: arrested. <b>Conscience</b> decides how it ends. The nearer a meter gets to either end, the less each step moves it. Every month favour cools a little, the district forgets a little, and suspicion fades a little if you give it nothing new. The <b>annual target</b> is what Kessler wants to see by the assessment. Beat it by a wide margin and next year's is higher."],
  ];
  modal(`<h1>Help</h1><div class="result">${top}</div>${more.map(([t, d]) => sec(t, d)).join("")}
<button class="next" id="nx">OK</button><button class="next ghost" id="hb">Handbook: allowed or not, and the history</button><button class="next ghost" id="snd">Sound: ${soundOn() ? "on" : "off"}</button><button class="next ghost" id="mus">Music: ${musicSetting() ? "on" : "off"}</button><button class="next ghost" id="vox">Voices: ${VOICE_L[voiceSetting()]}</button><button class="next ghost" id="cyf">Consequences: ${numbersOn() ? "in numbers" : "in words"}</button><button class="next ghost" id="smp">Missions: ${simpleMissions() ? "simple cards" : "on the street (3D)"}</button><button class="next ghost" id="lite">Graphics: ${gfxMode() === "auto" ? `auto (now ${LITE ? "low" : "high"}${liteSource() === "auto" ? ", switched by itself" : ""})` : gfxMode()}</button>${S && !S.civ ? `<button class="next ghost" id="lvl">Difficulty: ${esc((LEVELS[S.lv] || LEVELS.service).t)}</button>` : ""}<button class="next ghost" id="ri">Tutorial again</button>`, m => { const lb = m.querySelector("#lvl"); if (lb) lb.onclick = () => { const K = Object.keys(LEVELS); S.lv = K[(K.indexOf(S.lv in LEVELS ? S.lv : "service") + 1) % K.length]; save(); showHelp(); toast(`<b>${esc(LEVELS[S.lv].t)}</b>: ${esc(LEVELS[S.lv].d)}`); }; m.querySelector("#nx").onclick = closeModal; m.querySelector("#ri").onclick = () => { if (!S) return showIntro(); closeModal(); closeSheet(); restartLessons(); updateCoach(); }; m.querySelector("#hb").onclick = () => handbook("regels", showHelp); m.querySelector("#snd").onclick = () => { setSound(!soundOn()); showHelp(); }; m.querySelector("#mus").onclick = () => { setMusic(!musicSetting()); showHelp(); }; m.querySelector("#vox").onclick = () => { setVoice(VOICE_NEXT[voiceSetting()] || "murmur"); showHelp(); }; m.querySelector("#cyf").onclick = () => { setNumbers(!numbersOn()); showHelp(); }; m.querySelector("#smp").onclick = () => { setSimpleMissions(!simpleMissions()); showHelp(); }; m.querySelector("#lite").onclick = () => { cycleGfx(); showHelp(); }; });
}

// ---------- Kaderakte (fase 3F): volwaardig overzichtsscherm met staat van dienst ----------
const SVC_L = { start: "Posting", promo: "Promotion", im: "Recruitment", arrest: "Arrest", zers: "Zersetzung", case: "Case solved", wrong: "Case closed", review: "Assessment", medal: "Decoration", favour: "Favour", party: "Office" };
let kaderTab = "overview";
function openKader(tab) { if (!S) return; if (tab) kaderTab = tab; const k = $("#kader"); k.classList.add("open"); document.body.classList.add("kader-open"); renderKader(); sfx.paper(); updateCoach(); }
function closeKader() { $("#kader").classList.remove("open"); document.body.classList.remove("kader-open"); updateCoach(); }
function renderKader() {
  const r = rank(), nr = RANKS[S.rank + 1], pts = points(), st = S.stats;
  const prog = nr ? Math.max(0, Math.min(100, Math.round((S.xp - r.xp) / (nr.xp - r.xp) * 100))) : 100;
  const dots = n => `<span class="kdots">${Array.from({ length: SK_MAX }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</span>`;
  const years = Math.max(0, TURNS[S.t].y - 1961);
  const svcList = (S.service || []).slice().reverse();
  const tile = (n, l) => `<div class="ktile"><b>${n}</b><small>${l}</small></div>`;
  const civ = !!S.civ;   // controleronde: in 1992 is de Kaderakte een gesloten map (lezen, niets meer bijschrijven)
  const tabs = [["overview", "Overview"], ["skills", `Skills${pts && !civ ? ` <em>${pts}</em>` : ""}`], ["record", "Service record"], ["kit", "Favours & kit"], ["app", "Assessments"], ["reps", "Reports"], ...(S.leven ? [["life", "Questionnaire"]] : [])];
  let body = "";
  if (kaderTab === "overview") body = `
    <div class="ktiles">${tile(imCount(), "IMs active")}${tile(st.arrests, "Arrests")}${tile(st.zersetzung, "Zersetzung")}${tile(st.solved, "Cases solved")}${tile(st.complete || 0, "Files complete")}${tile(S.resTotal, "Results")}</div>
    <h3>Reputation</h3>
    <div class="reps">${Object.entries(REP).map(([k, v]) => `<div class="rep"><small>${esc(v.t)}</small>${bar10(repV(k))}<span>${repWord(repV(k))}</span></div>`).join("")}</div>
    <h3>${civ ? "Kessler's last assessment" : "Kessler's assessment"}</h3>
    <p class="kquote">${S.gunst >= 70 ? "‘Reliable, ideologically firm. Recommended for further responsibility.’" : S.gunst >= 40 ? "‘Performs adequately. Needs to show more initiative and vigilance.’" : "‘Lacks zeal. His attitude requires observation.’"}${S.dossier >= 40 ? " <span class='kred'>Handwritten in the margin: ‘Check his contacts.’</span>" : ""}</p>`;
  else if (kaderTab === "skills") body = `
    <p class="kmuted">${civ ? "What you were good at. The file was closed in 1990, and nothing is added to it now." : `One point per ${XP_PER_POINT} XP. ${pts ? `<b class="kred">${pts} to spend.</b>` : "None to spend."}`}</p>
    <div class="kskills">${Object.entries(SKILLS).map(([k, v]) => `<button class="kskill" data-sk="${k}" ${civ || !pts || sk(k) >= SK_MAX ? "disabled" : ""}><span class="kst"><b>${esc(v.t)}</b>${dots(sk(k))}</span><span class="ksd">${esc(v.d)}</span>${pts && !civ && sk(k) < SK_MAX ? `<span class="kplus">+1</span>` : ""}</button>`).join("")}</div>`;
  else if (kaderTab === "record") body = `
    <ol class="ksvc">${svcList.slice(0, 10).map(x => `<li class="k-${x.k}"><span class="kd">${esc((TURNS[x.t] || TURNS[0]).label)}</span><span class="kk">${esc(SVC_L[x.k] || x.k)}</span><span class="kt">${esc(x.txt)}</span></li>`).join("") || "<li><span class='kt'>Nothing yet.</span></li>"}</ol>`;
  else if (kaderTab === "app") body = styleKaderHTML() + appKaderHTML();   // spoor A · Apparaat
  else if (kaderTab === "life") body = levenKaderHTML();   // spoor C · L1
  else if (kaderTab === "reps") body = repsKaderHTML();   // spoor A · Wijk (A1)
  else body = `
    <h3>Favours you promised <small>${S.errands.length}/3</small></h3>
    ${S.errands.map(x => { const p = P(x.pid); return `<button class="row" data-pid="${p.id}"><span class="rn"><b>${esc(p.name)}</b><small>${esc(ERRANDS[x.k].t)}</small></span><span class="rp">${liveGap(S.t, x.due) + 1}<small> mo. left</small></span></button>`; }).join("") || "<p class='kmuted'>None.</p>"}
    <h3>Equipment</h3>
    <div class="ktiles">${tile(`${pool()}/${bugCap()}`, "Bugging sets")}${tile(S.inv.kas || 0, "Cassettes")}${tile(S.inv.minox ? "Yes" : "No", "Minox camera")}${tile(S.inv.dm || 0, "Westgeld")}${tile(S.inv.kaffee || 0, "West coffee")}${tile(S.inv.buck || 0, "Bückware")}</div>`;
  $("#kader").innerHTML = `<div class="kpaper">
    <div class="khead"><div class="kstamp">${civ ? "GESCHLOSSEN · 1990" : "VERTRAULICHE DIENSTSACHE"}</div><div class="kmin">Ministerium für Staatssicherheit · ${S.ch === 1 ? "Verwaltung Groß-Berlin · Prenzlauer Berg" : "Kreisdienststelle Prenzlauer Berg"}</div><h1>Kaderakte</h1></div>
    <div class="kid"><div class="kphoto"><div class="kface"></div><div class="kepau r${S.rank}"><i></i><i></i></div><small>Lichtbild</small></div>
      <dl><dt>Name</dt><dd><span class="kblack">████████████</span></dd><dt>Rank</dt><dd><b>${esc(r.id)}</b></dd><dt>Unit</dt><dd>${turn().ch === 1 ? "Abteilung V · Underground and churches" : "Abteilung XX · Kirche, Kultur, Untergrund"}</dd><dt>In service</dt><dd>${civ ? "1961–1990 · dismissed" : `since 1961 · ${years ? `${years} year${years > 1 ? "s" : ""}` : "first year"}`}</dd><dt>Conscience</dt><dd>${bar10(S.geweten)}</dd></dl></div>
    <div class="kxp"${civ ? " hidden" : ""}><span>${nr ? `To ${esc(nr.id)}` : "Highest rank"}</span><div class="cbar"><i style="width:${prog}%"></i></div><b>${S.xp} XP</b></div>
    <div class="ktabs">${tabs.map(([k, l]) => `<button data-tab="${k}" class="${kaderTab === k ? "on" : ""}">${l}</button>`).join("")}</div>
    <div class="kbody">${body}</div></div>
    <div class="kfoot"><button id="kClose">${civ ? "Close the file" : "Back to duty"}</button></div>`;
  const K = $("#kader");
  { const on = K.querySelector(".ktabs .on"), w = on && on.parentElement; if (w) w.scrollLeft = on.offsetLeft - w.offsetLeft - (w.clientWidth - on.offsetWidth) / 2; }   // zeven tabs: de open tab blijft in beeld
  K.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { kaderTab = b.dataset.tab; sfx.paper(); renderKader(); });
  K.querySelectorAll("[data-sk]").forEach(b => b.onclick = () => { const k = b.dataset.sk; if (S.civ || points() <= 0 || sk(k) >= SK_MAX) return; S.sk[k]++; S.spent++; sfx.stamp(); save(); refresh(); renderKader(); toast(`<b>${esc(SKILLS[k].t)}</b> ${sk(k)}/${SK_MAX}`); });
  K.querySelectorAll("[data-pid]").forEach(b => b.onclick = () => { closeKader(); sheet(e => personView(e, P(b.dataset.pid))); });
  $("#kClose").onclick = closeKader;
}


export { GONE, KF, susLevel, cardRow, cartotheek, KLAB, firstLine, msgHTML, inboxView, molView, caseView, familyView, calendarView, phoneTap, showHelp, SVC_L, kaderTab, openKader, closeKader, renderKader };
