// ===================== R2: LEVENDE NPC'S =====================
// Dagritme per dagdeel, een eigen doel per bewoner dat ze zelf najagen,
// en reacties op elkaar: roddel, angst die zich verspreidt, verraad.
// Alles in-game Engels; commentaar Nederlands.

import { BUILDINGS, makeRng } from "./data.js";

// ---------- dagritme ----------
export const TODS = ["morning", "day", "dusk", "night"];
export const TOD_WORD = { morning: "Mornings", day: "Afternoons", dusk: "Evenings", night: "Nights" };
const has = (p, t) => p.traits.includes(t);

// vast ritme per persoon (bij het begin van de save), daarna aangepast door angst en status
export function makeRoutine(p, r, partner) {
  const home = p.home, work = p.work && BUILDINGS.some(b => b.id === p.work) ? p.work : null;
  const day = { morning: work || (r() < 0.6 ? "konsum" : home), day: work || home, dusk: home, night: home };
  if (!work && (p.work === "uni" || p.work === "alex")) { day.morning = "street"; day.day = "street"; }   // Humboldt-Uni ligt buiten de wijk
  // avonden: wat iemand is, bepaalt waar je hem vindt
  const ev = [];
  if (has(p, "drank")) ev.push("cafe", "cafe");
  if (has(p, "kerk") || has(p, "milieu") || has(p, "vrede")) ev.push("kerk", "kerk");
  if (has(p, "punk")) ev.push("kerk", "cafe");
  if (has(p, "samizdat")) ev.push("cafe");
  if (p.age > 55) ev.push("konsum");
  // R3: vrije tijd (spots.js): currywurst onder de Hochbahn, kegelen, de bioscoop, BFC op zaterdag
  ev.push("konnopke");
  if (has(p, "drank") || (p.sex === "m" && p.age > 40)) ev.push("kegel", "kegel");
  if (p.age < 35 || has(p, "affaire")) ev.push("kino");
  if (p.sex === "m" && p.age < 40 && !has(p, "kerk")) ev.push("dynamo");
  ev.push(home, "konsum", "cafe");
  day.dusk = ev[Math.floor(r() * ev.length)];
  // nachten: thuis, behalve de drinker (soms) en wie een affaire heeft
  if (has(p, "drank") && r() < 0.5) day.night = "cafe";
  if (partner && partner.home !== home && r() < 0.6) day.night = partner.home;
  return day;
}
// waar is iemand nu? Angst en Zersetzung houden mensen binnen.
export function whereNow(p, tod) {
  if (!p.day) return p.home;
  if (p.status === "zersetzt" && tod !== "day") return p.home;
  if ((p.fear || 0) >= 60 && (tod === "dusk" || tod === "night")) return p.home;
  return p.day[tod] || p.home;
}
// vaste bezoeker van een gebouw (voor microfoons): woont, werkt of komt er geregeld
export const regular = (p, bid) => p.home === bid || p.work === bid || (p.day && TODS.some(t => p.day[t] === bid));
// loopt iemand nu op straat? (onderweg of buiten de deur)
export function outNow(p, tod) {
  const w = whereNow(p, tod);
  if (w === "street") return true;
  if (tod === "night") return w !== p.home && Math.random() < 0.5;
  return w !== p.home || tod === "morning" || Math.random() < 0.25;
}

// ---------- doelen ----------
export const GOALS = {
  flee: { l: "Wants out. Not by application.", tag: "escape" },
  exit: { l: "Has applied to leave and will not withdraw it.", tag: "exit" },
  love: { l: "Wants to leave their marriage for {T}.", tag: "love" },
  child: { l: "Will do anything to get their child into the EOS.", tag: "a child's future" },
  rise: { l: "Wants a better post, and knows how posts are handed out.", tag: "promotion" },
  publish: { l: "Wants the next samizdat issue out before anyone finds the machine.", tag: "the next issue" },
  protect: { l: "Will protect {T}, whatever it costs.", tag: "protecting someone" },
  flat: { l: "Wants a bigger flat. The waiting list is eleven years.", tag: "a flat" },
  quiet: { l: "Wants to be left alone.", tag: "peace and quiet" },
};
// vaste wensen van de verhaalpersonages (karakter), met een doelwit als dat er is
const STORY_GOALS = {
  kuehn: ["protect", "micha"], richter: ["protect", "micha"], herta: ["child"], anna: ["exit"], jutta: ["publish"],
  micha: ["publish"], brandt: ["flat"], lena: ["protect", "anna"], pohl: ["quiet"],
};
// R4: andere wensen per hoofdstuk (1961: weg, nu het nog kan; 1976: Helsinki in de zak)
const ERA_GOALS = {
  1: { lena: ["flee"], kuehn: ["protect"], richter: ["rise"], herta: ["flat"], pohl: ["quiet"], jutta: ["quiet"] },
  2: { brandt: ["flat"], kuehn: ["protect"], richter: ["protect"], lena: ["exit"], jutta: ["publish"], herta: ["flat"], pohl: ["quiet"] },
};
export function assignLife(people, links, seed, era = 3) {
  const r = makeRng(seed + 31 + era * 101), pick = a => a[Math.floor(r() * a.length)];
  const P = id => people.find(p => p.id === id);
  const lover = p => { const l = links.find(l => l.k === "affaire" && (l.a === p.id || l.b === p.id)); return l ? P(l.a === p.id ? l.b : l.a) : null; };
  people.forEach(p => {
    if (p.family) return;
    let k = null, tgt = null;
    const sg = era === 3 ? STORY_GOALS[p.id] : (ERA_GOALS[era] || {})[p.id];
    if (p.role === "flight") k = "flee";
    else if (p.role === "watcher") k = "quiet";
    else if (sg && (!sg[1] || P(sg[1]))) { k = sg[0]; tgt = sg[1] || null; if (p.id === "kuehn" && r() < 0.5) { const c = people.filter(q => q !== p && has(q, "kerk") && !q.secretIM && q.age < 40); if (c.length) tgt = pick(c).id; } }
    else if (lover(p) && r() < 0.7) { k = "love"; tgt = lover(p).id; }
    else if (has(p, "ausreise")) k = "exit";
    else if (has(p, "kindstudie")) k = "child";
    else if (has(p, "loyaal")) k = r() < 0.7 ? "rise" : "flat";
    else if (p.role === "writer" || has(p, "samizdat") || (has(p, "milieu") && r() < 0.5)) k = "publish";
    else if (has(p, "vlucht")) k = "flee";
    else {
      const x = r();
      if (x < 0.3) { const c = people.filter(q => q !== p && !q.family && !q.secretIM && (q.home === p.home || q.work === p.work) && q.age < p.age); if (c.length) { k = "protect"; tgt = pick(c).id; } }
      if (!k) k = x < 0.6 ? "flat" : x < 0.75 ? "rise" : "quiet";
    }
    if (k === "protect" && !tgt) { const c = people.filter(q => q !== p && !q.family && !q.secretIM && (q.home === p.home || q.work === p.work || has(q, "kerk")) && q.age < p.age); if (c.length) tgt = pick(c).id; else k = "quiet"; }
    if (era === 1 && k === "exit") k = "flee";
    p.goal = { k, tgt, prog: Math.round(r() * 30), seen: false };
    p.day = makeRoutine(p, r, k === "love" ? P(tgt) : lover(p));
  });
}
export function goalText(p, P) {
  if (!p.goal) return "";
  const g = GOALS[p.goal.k]; const t = p.goal.tgt && P(p.goal.tgt);
  return g.l.replace("{T}", t ? t.name : "someone");
}

// wat een IM-rapport zegt over een écht geheim (voor vaste scèneteksten, R1-restpunt)
export const SECRET_LINE = {
  rias: "Listens to RIAS in the evenings.", westfam: "Gets Westpakete from relatives in the Federal Republic.", kerk: "Seen at the Zionskirche more than once.",
  ausreise: "Has asked colleagues how an exit application works.", affaire: "Leaves early on Tuesdays and does not go home.", schulden: "Owes money to half the canteen.",
  zwart: "Has West marks and knows where to change them.", drank: "Drinks on the job, and more after it.", kindstudie: "Talks about nothing but his son's grades.",
  milieu: "Brought a petition about the air in Bitterfeld to work.", vrede: "Wears a ‘Swords into Ploughshares’ badge under his collar.", samizdat: "Lends out books that are not in any library.",
  vlucht: "Keeps asking about holidays in Hungary.", grenzg: "Worked in West Berlin until August and talks about it.", biermann: "Plays Biermann tapes with the window open.", punk: "Goes to concerts in church cellars.", loyaal: "Reliable at Party meetings.", klager: "Writes Eingaben about everything.",
};

// ---------- de wijk leeft: elke beurt ----------
// h = helpers uit game.js: { P, Bd, free, rand, R, inbox, addLog, applyE, Pron, pron, obj, label, year, t, queue }
export function lifeTick(S, h) {
  const out = [];   // regels voor de briefing (straatpraat)
  const free = h.free, P = h.P;
  const alive = S.people.filter(p => free(p) || p.status === "im");
  const circle = p => {
    const ids = new Set();
    S.people.forEach(q => { if (q !== p && (q.home === p.home || (q.work && q.work === p.work))) ids.add(q.id); });
    S.links.forEach(l => { if (l.a === p.id) ids.add(l.b); if (l.b === p.id) ids.add(l.a); });
    S.people.forEach(q => { if (q.goal && q.goal.tgt === p.id) ids.add(q.id); });
    return [...ids].map(P).filter(q => q && (free(q) || q.status === "im") && !q.family);
  };
  const last = S.life.st || {};

  // 1. wat er met iemand gebeurd is, gaat rond: angst verspreidt zich
  S.people.forEach(p => {
    const was = last[p.id];
    if (!was || was === p.status) return;
    const bad = { gevangen: "taken", zersetzt: "broken", gevlucht: "gone West", uitgereisd: "allowed to leave" }[p.status];
    if (!bad) return;
    const c = circle(p); let scared = 0;
    c.forEach(q => {
      const close = q.home === p.home || S.links.some(l => (l.a === p.id && l.b === q.id) || (l.b === p.id && l.a === q.id));
      if (p.status === "gevangen" || p.status === "zersetzt") { q.fear = Math.min(100, (q.fear || 0) + (close ? 18 : 10)); scared++; if ((q.loyal || 0) < 55) q.dis = Math.min(95, q.dis + (p.status === "gevangen" ? 6 : 3)); }
      else if (p.status === "gevlucht" && q.goal && q.goal.k === "flee") q.goal.prog += 20;   // als hij het kan, kan ik het ook
      // wie hem beschermde of van hem hield, reageert
      if (q.goal && q.goal.tgt === p.id && free(q)) {
        if (q.goal.k === "protect" || q.goal.k === "love") {
          if (p.status === "gevangen" || p.status === "zersetzt") { q.dis = Math.min(95, q.dis + 20); if (!S.life.plea[p.id] && q.status === "vrij") { S.life.plea[p.id] = q.id; h.queue("plea", { pid: q.id, tid: p.id }); } }
          h.addLog(q, `Lost ${p.name}`);
          q.goal = { k: q.goal.k === "love" ? (p.status === "gevlucht" ? "flee" : "exit") : "quiet", tgt: null, prog: 30, seen: q.goal.seen };
        }
      }
    });
    if (scared >= 2) out.push(`Word travels in ${bn(h, p.home)}: ${p.name} has been ${bad}. ${scared >= 8 ? "The whole stairwell has gone quiet." : `${scared} people are more careful now.`}`);
    else if (p.status === "gevlucht") out.push(`The stairwell in ${bn(h, p.home)} talks about nothing else: ${p.name} is gone.`);
  });

  // 2. angst fluistert door het trappenhuis
  BUILDINGS.filter(b => b.res).forEach(b => {
    const ppl = alive.filter(p => p.home === b.id && !p.family);
    if (ppl.some(p => (p.fear || 0) >= 55)) ppl.forEach(p => { p.fear = Math.min(100, (p.fear || 0) + 3); });
  });

  // 3. iedereen jaagt zijn eigen doel na
  alive.forEach(p => {
    const g = p.goal; if (!g || p.family || p.secretIM) return;
    if (p.status === "im" && g.k !== "rise" && g.k !== "child" && g.k !== "flat") return;
    const f = p.fear || 0;
    if (f >= 70 && g.k !== "flee") { if (!g.frozen) { g.frozen = true; h.addLog(p, "Has gone quiet"); } return; }
    g.frozen = false;
    let step = 6 + Math.round(h.R() * 8);
    if (["exit", "publish", "flee"].includes(g.k)) step += Math.round(p.dis / 12);
    if (h.year >= 1988 && ["exit", "publish", "flee"].includes(g.k)) step += 4;
    step = Math.round(step * (1 - f / 140));
    g.prog += step;
    // tussentijds: verklikken voor een post of een flat
    if ((g.k === "rise" || (g.k === "flat" && g.prog > 60) || (g.k === "child" && g.prog > 50)) && h.R() < (g.k === "rise" ? 0.3 : 0.15)) denounce(S, h, p, out);
    // tussentijds: wie beschermt, waarschuwt
    if (g.k === "protect" && g.tgt) {
      const t = P(g.tgt), snap = (S.life.pg || {})[g.tgt] || 0;
      if (t && free(t) && t.pages - snap >= 3 && (t.hide || 0) <= h.t && h.R() < 0.6) {
        t.hide = h.plus(2); h.addLog(t, `Warned by ${p.name}`); h.addLog(p, `Warned ${t.name}`);
        out.push(`${p.name} was seen on the stairs with ${t.name}, talking quietly. Since then ${t.fn} has been careful.`);
        g.seen = true;
      }
    }
    if (g.prog >= 100) reach(S, h, p, out);
  });

  // 4. de buren vertrouwen een IM niet meer
  S.people.filter(p => p.status === "im" && !p.secretIM && !p.suspected).forEach(im => {
    let c = 0.03 + (im.lies || 0) * 0.02 + (h.year >= 1988 ? 0.03 : 0) + (im.risk || 0) / 400;   // X2c: wie vaak gezien wordt, valt op
    if (S.people.some(q => q.home === im.home && q.status === "gevangen" && last[q.id] && last[q.id] !== "gevangen")) c += 0.25;
    if (h.R() < c) { im.suspected = true; im.risk = Math.min(100, (im.risk || 0) + 25); h.queue("spitzel", { pid: im.id }); }
  });

  // 5. onder grote druk verraadt iemand een ander om zichzelf te redden
  alive.filter(p => p.status === "vrij" && (p.fear || 0) >= 65 && !p.secretIM && !p.betrayed).forEach(p => {
    if (h.R() > 0.25) return;
    const l = S.links.find(l => (l.a === p.id || l.b === p.id)); const o = l && P(l.a === p.id ? l.b : l.a);
    if (!o || !free(o)) return;
    const t = h.rand(o.traits.filter(t => !o.known[t] && SECRET_LINE[t])); if (!t) return;
    p.betrayed = o.id; o.known[t] = { s: "zeker" }; o.pages += 3; p.fear -= 20;
    h.addLog(p, `Came in unasked and talked about ${o.name}`); h.addLog(o, `Named by ${p.name}`);
    h.inbox("life", "Walked in off the street", `${p.name} came to the Kreisdienststelle without being summoned. Sat down, did not take off ${h.pron(p) === "she" ? "her" : "his"} coat, and talked about ${o.name}.\n→ ${SECRET_LINE[t]} (confirmed)\n\nFear does your work for you. ${h.Pron(p)} asked for nothing in return.`, o.id);
  });

  // momentopname voor volgende beurt
  S.life.st = {}; S.life.pg = {};
  S.people.forEach(p => { S.life.st[p.id] = p.status; S.life.pg[p.id] = p.pages; });
  S.life.buzz = out.slice(-4);
  return out;
}

const bn = (h, id) => h.Bd(id).name.replace(/\.$/, "");
// iemand verklikt een buur of collega (echt of verzonnen)
function denounce(S, h, p, out) {
  const P = h.P;
  const c = S.people.filter(q => q !== p && h.free(q) && !q.family && !q.secretIM && (q.home === p.home || (q.work && q.work === p.work)));
  const q = h.rand(c); if (!q) return;
  const honest = h.R() < 0.6;
  const t = honest ? h.rand(q.traits.filter(t => !q.known[t] && SECRET_LINE[t] && t !== "loyaal")) : h.rand(["rias", "westfam", "vlucht", "samizdat", "zwart"].filter(t => !q.traits.includes(t) && !q.known[t]));
  if (!t) return;
  q.known[t] = { s: "talk", by: p.id }; q.pages += 1;
  h.addLog(p, `Denounced ${q.name}`);
  const why = p.goal.k === "rise" ? "who would like to be considered for a better post" : p.goal.k === "flat" ? "who notes that the flat would then be free" : "whose child is applying to the EOS this year";
  h.inbox("life", "A letter without a stamp", `Handwritten, signed ‘a vigilant citizen’. You know the handwriting: ${p.name}, ${why}.\n\nAbout ${q.name}: ‘${SECRET_LINE[t]}’\n→ Unconfirmed. Observe to check it.`, q.id);
  p.goal.seen = true;
  if (!S.life.fired.denounce) { S.life.fired.denounce = true; h.queue("denouncer", { pid: p.id, tid: q.id }); }
}

// een doel is bereikt
function reach(S, h, p, out) {
  const g = p.goal, P = h.P, B = h.Bd;
  g.prog = 0;
  if (g.k === "exit") {
    if (h.year >= 1980 && p.dis >= 25 && p.status === "vrij" && !S.life.fired["cand" + p.id]) { S.life.fired["cand" + p.id] = true; h.queue("candle", { pid: p.id }); return; }
    if (p.status === "vrij" && h.R() < 0.4) { p.status = "uitgereisd"; h.addLog(p, "Exit application approved"); h.inbox("life", "Exit approved", `${p.name}'s application has been approved, after ${2 + Math.floor(h.R() * 5)} years. Twenty-four hours to leave. ${h.Pron(p)} gives the plants to the neighbours.`, p.id); S.fates[p.id] = S.fates[p.id] || "Left with an approved application and a suitcase of books. Came back in 1990 to see the old street. Nobody recognised " + h.obj(p) + "."; return; }
    g.prog = 60; return;
  }
  if (g.k === "publish") {
    S.onrust = Math.min(100, S.onrust + 3); S.life.issues = (S.life.issues || 0) + 1;
    const n = S.life.issues, name = ["Grenzfall", "Umweltblätter", "Kopfsprung", "Mahnwache"][(S.seed + n) % 4];
    h.addLog(p, `Helped print issue ${n} of „${name}“`);
    const im = S.people.find(q => q.status === "im" && !q.doubleAgent && (q.home === p.home || q.work === p.work || S.links.some(l => (l.a === q.id && l.b === p.id) || (l.b === q.id && l.a === p.id))));
    if (im) { const t = p.traits.find(t => ["samizdat", "milieu", "vrede"].includes(t)) || "samizdat"; if (!p.traits.includes(t)) p.traits.push(t); p.known[t] = { s: "IM", im: im.id }; g.seen = true; }
    h.inbox("life", `„${name}“, issue ${n}`, `A new issue of „${name}“ is going round the district: eight pages, carbon copies, the last ones barely legible. It has a piece about Prenzlauer Berg.${im ? `\n\nIM „${im.code}“: ‘It was typed at ${p.name}'s. I saw the stencils.’ → unconfirmed` : "\n\nNobody knows where it was typed. Yet."}`, im ? p.id : null);
    return;
  }
  if (g.k === "rise") {
    p.loyal = Math.min(100, (p.loyal || 0) + 10);
    const nj = { nurse: "ward sister", cashier: "store manager", welder: "shift foreman", "lathe operator": "shift foreman", "maths teacher": "deputy head", "Russian teacher": "deputy head" }[p.job];
    if (nj) p.job = nj; h.addLog(p, "Promoted");
    out.push(`${p.name} has been promoted${nj ? ` to ${nj}` : ""}. The Party remembers who was vigilant.`);
    S.fates[p.id] = S.fates[p.id] || `Got the better post in ${h.year}. In 1992 the neighbours read why. ${h.Pron(p)} moved to Marzahn the same year.`;
    g.k = "quiet"; return;
  }
  if (g.k === "flat") {
    const gone = S.people.find(q => ["gevangen", "gevlucht", "uitgereisd"].includes(q.status) && B(q.home).res && !S.life.taken[q.id]);
    if (gone) {
      S.life.taken[gone.id] = p.id; const from = p.home; p.home = gone.home; if (p.day) TODS.forEach(t => { if (p.day[t] === from) p.day[t] = gone.home; });
      h.addLog(p, `Moved into ${gone.name}'s flat`);
      h.inbox("life", "A new name in the Hausbuch", `${p.name} has moved into ${B(gone.home).name}, into the flat that was ${gone.name}'s. ${gone.status === "gevangen" ? "The paper seal on the door was cut a week ago." : "The wallpaper is still the same."}`, p.id);
      S.fates[p.id] = S.fates[p.id] || `Lived in ${gone.name}'s flat until 1994. In 1992 ${gone.fn} rang the bell. Nobody opened the door.`;
      g.k = "quiet";
    } else g.prog = 70;
    return;
  }
  if (g.k === "love") {
    const t = P(g.tgt); if (!t || !h.free(t)) { g.k = "quiet"; return; }
    if (h.R() < 0.5 && t.home !== p.home) { const from = p.home; p.home = t.home; if (p.day) TODS.forEach(x => { if (p.day[x] === from) p.day[x] = t.home; }); }
    ["affaire"].forEach(k => { [p, t].forEach(x => { if (!x.known[k]) x.known[k] = { s: "talk" }; }); });
    h.addLog(p, `Left the marriage for ${t.name}`); h.addLog(t, `${p.name} left the marriage for ${h.obj(t)}`);
    out.push(`${p.name} has left the marriage for ${t.name}. The whole building knows. Nobody knows who told whom.`);
    S.fates[p.id] = S.fates[p.id] || `Stayed with ${t.name}. ${p.status === "im" ? `In 1992 ${t.fn} read who had been reporting on ${h.obj(t)}.` : "Married in 1990, in a registry office that still had Honecker on the wall."}`;
    g.k = "quiet"; return;
  }
  if (g.k === "child") { if (!S.life.fired["eos" + p.id]) { S.life.fired["eos" + p.id] = true; h.queue("eos", { pid: p.id }); } return; }
  if (g.k === "protect") { g.prog = 40; return; }
  if (g.k === "flee" && h.year <= 1962 && p.status === "vrij") {
    // R4: in 1961/62 is vluchten nog een sprong, een kanaal of een tunnel
    if (!p.id.startsWith("p") || h.R() < 0.5) { h.addLog(p, "Got as far as the wire at night, and turned back"); g.prog = 40; return; }
    if (h.R() < 0.6) { p.status = "gevlucht"; h.addLog(p, "Went over the wire at night"); S.fates[p.id] = S.fates[p.id] || `Got across in ${h.year}, at night, with one bag. Sent a postcard from Wedding every Christmas, to an address that no longer answered.`; }
    else { p.status = "gevangen"; h.addLog(p, "Caught at the wire by the border police"); }
    return;
  }
  if (g.k === "flee") { if (p.role !== "flight" && h.year >= 1987 && p.status === "vrij" && h.R() < 0.5) { p.role = "flight"; p.flightAt = h.plus(2 + Math.floor(h.R() * 3)); h.addLog(p, "Made up their mind to go"); } g.prog = 50; return; }
  g.prog = 0;
}

// ---------- scènes die uit het leven van de bewoners komen ----------
// Zelfde vorm als CONDITIONAL; tekst komt uit ctx (dyn). {N} = naam, {T} = doelwit, {Z} = Hij/Zij.
export const LIFE_EVENTS = {
  // X2c: het risico van een IM is te hoog (netctl.js riskTick). Eén waarschuwing; wie doorgaat, kan opbranden.
  dekon: {
    id: "dekon", via: "dossier", title: "Seen", who: "A note from the ABV",
    dyn: (S, A, c) => { const p = A.p(c.pid); return { ...c, N: p.code, text: `The ABV mentions it in passing, the way he mentions everything: a neighbour of ${p.name} has asked him who ${p.fn} meets, and why always on the same evening.\n\nNothing has happened. That is how it starts. ${A.year() < 1968 ? "GI" : "IM"} „${p.code}“ has been seen once too often.` }; },
    choices: [
      { t: "Lie low", d: "Fewer Treffs, and only in a flat.", e: { mk: -1 }, fx: (S, A, c) => { const p = A.p(c.pid); p.place = "linde"; p.every = 28; p.risk = Math.max(0, (p.risk || 0) - 20); p.loyal = Math.max(0, (p.loyal || 0) - 5); p.dkIgnored = false; if (S.net) S.net.treffs.forEach(x => { if (x.im === p.id && !x.st) x.place = "linde"; }); A.log(c.pid, "Treffs moved to a flat after being seen"); }, r: "Once a month, a flat, a different time each time. „{N}“ says it is a relief. It sounds like one." },
      { t: "Switch them off", d: "Quietly, before the street does it for you.", e: {}, fx: (S, A, c) => { A.switchOff(c.pid, "exposed"); }, r: "A last meeting, short. The file on „{N}“ goes to the archive. The neighbour will find something else to wonder about." },
      { t: "Carry on", d: "It is probably nothing.", e: { g: 1 }, fx: (S, A, c) => { const p = A.p(c.pid); p.dkIgnored = true; A.log(c.pid, "Kept on after being seen"); }, r: "It is probably nothing. It usually is. Kessler likes a source that keeps producing." },
    ],
  },
  plea: {
    id: "plea", via: "dossier", title: "Someone in the corridor", who: "The duty officer",
    dyn: (S, A, c) => { const p = A.p(c.pid), t = A.p(c.tid); const why = p.goal && p.goal.k === "love" ? "They were not married. They were not anything, on paper." : p.id === "kuehn" ? "He has his collar on. He came on foot." : `${p.fn} has been sitting there since seven.`; return { ...c, text: `${p.name} is sitting on the bench outside your office and will not leave. ${p.fn} wants to talk about ${t.name}.\n\n${why}\n\n‘I am not asking you to undo anything. I am asking you to tell me where ${t.fn} is. And whether ${t.fn} is warm.’` }; },
    choices: [
      { t: "Tell the truth", d: "Where, and how long.", e: { c: 5, g: -2, d: 2 }, fx: (S, A, c) => { const p = A.p(c.pid); p.owes = true; p.fear = Math.max(0, p.fear - 15); A.log(c.pid, "You told the truth about " + A.p(c.tid).name); }, r: "{Z} listens without moving. Then says ‘thank you’, which is the worst thing anyone has said to you this year." },
      { t: "Send them home", d: "‘There is nothing to discuss.’", e: { c: -2 }, fx: (S, A, c) => { const p = A.p(c.pid); p.dis = Math.min(95, p.dis + 10); A.log(c.pid, "Turned away at the Kreisdienststelle"); }, r: "The duty officer walks {Z} to the door. On the bench there is a jar of plum jam. Nobody knows what to do with it." },
      { t: "Use it", d: "‘That depends on you.’ Lever for recruitment.", e: { c: -9, g: 2 }, fx: (S, A, c) => { const p = A.p(c.pid); p.fear = Math.min(100, p.fear + 25); if (A.recruitRoom() && Math.random() < 0.65) { A.makeIM(c.pid); A.log(c.pid, "Signed, to help " + A.p(c.tid).name); } else { p.dis = Math.min(95, p.dis + 15); A.log(c.pid, "Refused to sign, even for " + A.p(c.tid).name); } }, r: "You slide the form across. What {Z} does next is in the file now, whatever it was." },
    ],
  },
  denouncer: {
    id: "denouncer", via: "dossier", title: "A vigilant citizen", who: "Letter, no stamp",
    dyn: (S, A, c) => { const p = A.p(c.pid), t = A.p(c.tid); return { ...c, text: `The second letter this month from ${p.name}. This time about ${t.name}, with dates and times. ${p.fn} wants nothing, the letter says. Just order.\n\nEveryone in the Kreisdienststelle knows letters like this. Half are true. All of them want something.` }; },
    choices: [
      { t: "Thank them", d: "A note back. Keep the letters coming.", e: { g: 2, c: -2 }, fx: (S, A, c) => { const p = A.p(c.pid); p.loyal = Math.min(100, (p.loyal || 0) + 10); if (p.goal) p.goal.prog += 25; A.log(c.pid, "Thanked by the Ministry"); }, r: "{Z} will tell nobody. {Z} will tell everybody." },
      { t: "File it away", d: "Not every grudge is a case.", e: { c: 1 }, fx: (S, A, c) => { const t = A.p(c.tid); Object.keys(t.known).forEach(k => { if (t.known[k].by === c.pid) delete t.known[k]; }); }, r: "The letter goes in a drawer. The drawer is full of them." },
      { t: "Open a file on the writer", d: "People who write letters like this have reasons.", e: { c: -1 }, fx: (S, A, c) => { A.pages(c.pid, 6); const p = A.p(c.pid); p.goal.seen = true; A.log(c.pid, "File opened after denouncing a neighbour"); }, r: "Now there are two files. That is how it usually goes." },
    ],
  },
  candle: {
    id: "candle", via: "telefoon", title: "A candle in the window", who: "Volkspolizei, Abschnitt 72",
    dyn: (S, A, c) => { const p = A.p(c.pid); return { ...c, text: `‘Comrade, ${p.name} from ${A.bd(p.home).name.replace(/\.$/, "")}. Third exit application, all refused. Now there is a candle in the window every night and a sheet with a big white A on the balcony. The neighbours are asking what we are going to do. So are we.’` }; },
    choices: [
      { t: "Let them go", d: "Approve the exit. Quietly.", e: { c: 4, g: -3, o: -2 }, fx: (S, A, c) => { A.setStatus(c.pid, "uitgereisd"); A.log(c.pid, "Exit approved after the protest"); S.fates[c.pid] = S.fates[c.pid] || "Left with two suitcases and a cat. Sent nobody a postcard, which was its own kind of message."; }, r: "Six weeks later the flat is empty. The candle is still on the windowsill. Somebody lit it again." },
      { t: "Ignore it", d: "A sheet is not a crime.", e: { o: 4, g: -1 }, fx: (S, A, c) => { const p = A.p(c.pid); p.goal.prog = 60; A.log(c.pid, "Protested in the window. Nobody came."); }, r: "Two more balconies have an A by the weekend." },
      { t: "Zuführung", d: "Pick them up. §214, interference with the state.", e: { c: -8, g: 3, bu: -4 }, fx: (S, A, c) => { A.setStatus(c.pid, "gevangen"); A.log(c.pid, "Arrested for a candle in the window"); if (A.year() >= 1988) S.onrust = Math.min(100, S.onrust + 4); }, r: "The candle goes out. The window stays dark, and that is worse: now everybody looks at it." },
    ],
  },
  eos: {
    id: "eos", via: "telefoon", title: "A place at the EOS", who: "The headmaster, EOS Carl von Ossietzky",
    dyn: (S, A, c) => { const p = A.p(c.pid); return { ...c, text: `‘Comrade, a delicate one. The child of ${p.name}. Excellent grades, FDJ, all of it. Only, the family… you will know better than I do. Do I give the place or not? I would rather it was your decision.’` }; },
    choices: [
      { t: "Give the place", d: "The child did nothing.", e: { c: 4, g: -1 }, fx: (S, A, c) => { const p = A.p(c.pid); p.owes = true; p.loyal = Math.min(100, (p.loyal || 0) + 15); p.dis = Math.max(0, p.dis - 10); p.goal.k = "quiet"; A.log(c.pid, "The child got the EOS place"); S.fates[c.pid] = S.fates[c.pid] || "The child studied medicine in Leipzig. The parent never knew whose signature it had needed."; }, r: "Two weeks later there is a jar of honey outside your door. No note." },
      { t: "Refuse", d: "Places are for reliable families.", e: { g: 2, c: -5 }, fx: (S, A, c) => { const p = A.p(c.pid); p.dis = Math.min(95, p.dis + 25); p.goal = { k: "exit", tgt: null, prog: 30, seen: true }; if (!p.traits.includes("ausreise")) p.traits.push("ausreise"); A.log(c.pid, "The child was refused a place at the EOS"); }, r: "The headmaster sounds relieved. A month later the family files an exit application." },
      { t: "Make it conditional", d: "The place, in exchange for a signature.", e: { c: -8, g: 2 }, fx: (S, A, c) => { const p = A.p(c.pid); if (A.recruitRoom()) { A.makeIM(c.pid); A.log(c.pid, "Signed for the child's EOS place"); } else { p.owes = true; } p.goal.k = "quiet"; }, r: "{Z} signs without reading. It is the child's future. That is what everybody says, afterwards." },
    ],
  },
  spitzel: {
    id: "spitzel", via: "dossier", title: "Chalk on a door", who: "IM handler's note",
    dyn: (S, A, c) => { const p = A.p(c.pid); return { ...c, N: p.code, text: `Somebody has written one word on the door of ${p.name} in ${A.bd(p.home).name.replace(/\.$/, "")}, in chalk, in capitals: SPITZEL. IM „${p.code}“ has scrubbed it off twice. It comes back.\n\nThe neighbours have stopped talking when ${p.fn} is on the stairs.` }; },
    choices: [
      { t: "Protect your source", d: "A flat elsewhere, through the housing office.", e: { mk: -1, c: -1 }, fx: (S, A, c) => { const p = A.p(c.pid), from = p.home; p.home = A.rand(["greif", "dimi", "lychener"].filter(b => b !== from)); if (p.day) Object.keys(p.day).forEach(k => { if (p.day[k] === from) p.day[k] = p.home; }); p.loyal = Math.min(100, (p.loyal || 0) + 15); p.suspected = false; p.risk = Math.max(0, (p.risk || 0) - 30); A.log(c.pid, "Moved by the Ministry after being exposed"); }, r: "A van, two men, one afternoon. „{N}“ is grateful, and will be useful again. In a new stairwell." },
      { t: "Let it blow over", d: "Chalk washes off.", e: {}, fx: (S, A, c) => { const p = A.p(c.pid); p.loyal = Math.max(0, (p.loyal || 0) - 20); p.fear = Math.min(100, (p.fear || 0) + 25); p.honesty = Math.max(10, p.honesty - 15); A.log(c.pid, "Left alone after the word on the door"); }, r: "The reports get shorter. One of them is just the date." },
      { t: "Burn them", d: "Drop the IM. Let the street have them.", e: { c: -4, bu: 3 }, fx: (S, A, c) => { S.fates[c.pid] = S.fates[c.pid] || "Was called Spitzel in the stairwell until 1989, and in the newspaper after 1992. Moved to the Baltic coast."; A.burnIM(c.pid, "dropped"); A.log(c.pid, "Dropped as an IM once the street knew"); }, r: "The street trusts you a little more, for reasons it would rather not think about." },
    ],
  },
};
