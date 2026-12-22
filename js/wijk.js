// ===================== WIJK INTERACTIEF + VERHOOR =====================
import { readLine } from "./echo.js";   // L5
import { scentOK, takeJar } from "./onderzoek.js";
import { FAKEABLE, TRAITS, fakeable, plusT } from "./data.js";
import { sfx } from "./audio.js";
import { playMinigame } from "./minigames.js";
import { ERRANDS, XP, buildStory, errandFor, repWord } from "./rpg.js";
import { ACT, after, applyE, chips, spend } from "./rules.js";
import { Bd, INV, P, Pron, R, S, deed, addLog, churchy, completion, conf, discoverLinks, esc, free, invAdd, medal, obj, pron, rand, save, sk, svc, talkChance, trLabel, world } from "./state.js";
import { canFollow, followOnFoot, nameOf } from "./residents.js";
import { envFor, mgUI } from "./turn.js";
import { looseCard, looseWho } from "./loose.js";
import { passerLine } from "./passers.js";
import { avoids, remember, memSay, memMood, warmTo } from "./geheugen.js";
import { skatHello } from "./weekend.js";
import { closeModal, modal, personView, refresh, sheet, toast, walkMap } from "./ui.js";

// ===================== WIJK INTERACTIEF (fase 3D) =====================
const GOSSIP = {
  rias: "never misses the Western charts on a Sunday", westfam: "gets a Westpaket every Christmas, coffee you can smell in the stairwell", kerk: "is at the church more than the pastor",
  ausreise: "has been to the Department of Internal Affairs twice. You know what that means", affaire: "has a visitor on Tuesdays, when the husband is on late shift", schulden: "owes half the building money",
  zwart: "can get you West marks, four to one", drank: "is at the Kneipe from five o'clock", kindstudie: "would do anything to get the kid into the EOS", milieu: "goes on about the air in Bitterfeld",
  vrede: "still wears that badge under the collar", samizdat: "types at night, you can hear it through the wall", vlucht: "keeps asking about Hungary", punk: "goes to those concerts in the church",
  loyaal: "would report their own mother", klager: "writes an Eingabe about everything", grenzg: "worked in Wedding until August and still talks about the wages", biermann: "plays those Biermann tapes with the window open",
};
const DAILY = ["carries a string bag with three cucumbers and a jar of Spreewald gherkins.", "is reading the Junge Welt on a bench.", "is carrying coal up from the cellar in two buckets.", "has a Westpaket under one arm, wrapped in brown paper.", "is waiting for the tram and smoking a Club.", "walks past with a pram and a net of potatoes.", "stops to read the Litfaßsäule, then walks on quickly.", "comes out of the Kaufhalle with nothing in their hands."];
function gossip(srcName, sure) {
  const c = S.people.filter(q => free(q) && !q.secretIM && q.traits.some(t => !q.known[t] && GOSSIP[t]));
  const q = rand(c); if (!q) return { line: "‘Nothing happens here, comrade. Nothing at all.’" };
  const truth = sure || R() < 0.7 + sk("obs") * 0.05 + (S.rep.buurt - 50) / 500;
  let t = truth ? rand(q.traits.filter(t => !q.known[t] && GOSSIP[t])) : rand(fakeable(S.ch).filter(t => !q.traits.includes(t) && !q.known[t] && GOSSIP[t]));
  if (!t) t = rand(q.traits.filter(t => !q.known[t] && GOSSIP[t]));
  q.known[t] = { s: sure ? "zeker" : "talk" }; q.pages += 1; if (sure) discoverLinks();
  return { line: `‘${q.name}? ${GOSSIP[t].charAt(0).toUpperCase() + GOSSIP[t].slice(1)}.’`, q, t, sure };
}
function walkerCard(i) {
  const w = walkMap[i]; if (!w || S.over) return;
  const p = w.pid ? P(w.pid) : null; if (p && looseWho(p.id)) return looseCard();   // W1c
  sfx.click();
  world.selectWalker(i, p ? p.name : w.anon === "vopo" ? (S.civ ? "Police" : "Volkspolizist") : w.anon === "stasi" ? "Leather coat" : w.anon === "post" ? "Postman" : "Passer-by");
  if (!p) {
    // 6c: iedereen is aanspreekbaar; een onbekende zegt iets over de wijk, soms een roddel (niet in de kartotheek)
    const pl = !w.anon || w.anon === "anon" ? passerLine() : null;
    // controleronde: in 1992 geen Volkspolizei en geen collega's meer op straat
    // G4: de Briefträger (Deutsche Post; in 1992 Bundespost)
    if (w.anon === "post") return modal(`<div class="kicker">On the street</div><h1>The postman</h1><div class="result">${esc(S.civ ? "The postman has a new badge on the same cap. Half the names on the letterboxes have changed since last year, and he tells anyone who stops, quite cheerfully, which ones." : "The postman, bag on his hip, cap pushed back. He knows every name on every letterbox in the street, and he nods to you as if yours were one of them.")}</div><button class="next" id="nx">Walk on</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); world.selectWalker(null); });
    const t = S.civ ? (w.anon === "vopo" ? "A policeman writes a ticket for a Trabant parked across the pavement. The uniform is green and new, and the creases from the box are still in it." : w.anon === "stasi" ? "A man in a leather coat. He looks at you a moment too long, and you look back. Then both of you find something to read in a shop window." : `Someone you don't know ${rand(DAILY)}\n\n${pl.t}`)
      : w.anon === "vopo" ? "A Volkspolizist checks the papers of a Trabant driver. He salutes you without quite knowing why." : w.anon === "stasi" ? "A man in a leather coat. He looks at you, you look at him. Colleagues. Neither of you nods." : `Someone you don't know ${rand(DAILY)}\n\n${pl.t}`;
    return modal(`<div class="kicker">On the street${pl && pl.k === "gossip" ? " · gossip, not evidence" : ""}</div><h1>${w.anon === "vopo" ? (S.civ ? "Police" : "Volkspolizei") : w.anon === "stasi" ? (S.civ ? "A familiar coat" : "A colleague?") : "A passer-by"}</h1><div class="result">${esc(t)}</div><button class="next" id="nx">Walk on</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); world.selectWalker(null); });
  }
  const fol = canFollow(i), seen = ((S.watch || {})[p.id] || {})[envFor().tod], going = w.trip && (seen || p.pages >= 5 || p.status === "im") ? ` On the way to ${nameOf(w.trip.to)}.` : "";
  const mood = (p.imEnd && p.imEnd.k === "burned" && p.status === "vrij" ? `Was IM „${p.exIM}“. The whole stairwell knows. ${p.fn} looks at you as if you had done it.` : p.status === "im" ? (p.suspected ? `IM „${p.code}“. Doesn't look at you. Doesn't look at anyone.` : `IM „${p.code}“. Nods at you, a fraction too quickly.`) : p.owes ? `${p.fn} raises a hand to you from across the street. Means it.` : p.goal && p.goal.k === "rise" && p.goal.seen ? `${p.fn} greets you a fraction too warmly.` : p.hide > S.t ? `${p.fn} sees you and checks the street behind ${obj(p)}.` : p.fear > 40 ? "Sees you and crosses the street." : p.dis > 50 ? "Looks straight through you." : memMood(p) || `${p.fn} ${rand(DAILY)}`) + going;   // spoor A · Wijk (A5): de wijk onthoudt
  if (S.civ) return civWalker(p);   // controleronde: 1992, geen dossierwerk op straat
  const sh = p.status !== "im" && !p.imEnd && skatHello(p);   // 6c: de Skatspelers op straat
  const talked = S.talked[p.id], er = S.errands.find(x => x.pid === p.id);
  modal(`<div class="kicker">On the street · ${esc(Bd(p.home).name)}</div><h1>${esc(p.name)}</h1><div class="who">${esc(p.job)}, ${p.age}${sh ? " · plays Skat with you" : ""}</div><div class="result">${esc(sh ? sh + going : mood)}</div>
    ${er ? `<p class="note">${esc(p.fn)} is still waiting for the favour you promised: ${esc(ERRANDS[er.k].t.toLowerCase())}.</p>` : ""}
    <div class="choices"><button class="ch" id="talk" ${talked ? "disabled" : ""}><b>Talk to ${obj(p)}</b><span>${talked ? "Already spoke today." : S.rep.buurt < 20 ? "The district has turned cold on you. Hard going." : "Free. You choose how to play it."}</span></button>
    ${fol.why ? `<button class="ch" id="foot" ${fol.ok ? "" : "disabled"}><b>Follow ${obj(p)} on foot</b><span>${fol.why}</span></button>` : ""}
    ${S.civ ? "" : `<button class="ch" id="fol" ${S.mk < 1 ? "disabled" : ""}><b>Have ${obj(p)} observed</b><span>1 MP · colleagues do the walking</span></button>`}
    <button class="ch" id="fil"><b>Open the file</b><span>${p.pages} pages · ${completion(p)}% complete${er ? " · favour waiting" : ""}</span></button></div>`, m => {
    const end = () => { world.selectWalker(null); };
    m.querySelector("#talk").onclick = () => talkMenu(p, end);
    const ft = m.querySelector("#foot"); if (ft) ft.onclick = () => { end(); followOnFoot(i); };
    if (m.querySelector("#fol")) m.querySelector("#fol").onclick = () => { closeModal(); end(); sheet(e => personView(e, p)); ACT.observe(p); };
    m.querySelector("#fil").onclick = () => { closeModal(); end(); sheet(e => personView(e, p)); };
  });
}
// 1992: iemand uit je oude wijk. Geen kaart, geen papieren, geen Westgeld: een groet, of geen groet.
function civWalker(p) {
  const end = () => { world.selectWalker(null); }, talked = S.talked[p.id];
  const mood = p.imEnd && p.exIM ? `${p.fn} reported to you once, as „${p.exIM}“. ${p.sex === "f" ? "She" : "He"} sees you first, and decides not to have seen you.`
    : avoids(p) ? `${p.fn} sees you coming and crosses the street. Nobody needs a reason for that any more, so it must be you.`
    : warmTo(p) ? `${p.fn} lifts a hand to you from across the street, and means it.`
    : `${p.fn} nods the way neighbours nod. You know more about ${obj(p)} than ${pron(p)} will ever know about you, unless ${pron(p)} applies to read it.`;
  const rd = !talked && readLine(p);   // L5: wat er in de kopieën stond
  modal(`<div class="kicker">On the street · ${esc(Bd(p.home).name)}</div><h1>${esc(p.name)}</h1><div class="who">${esc(p.job)}, ${p.age}</div><div class="result">${esc(rd || mood)}</div>
    <div class="choices"><button class="ch" id="talk" ${talked || avoids(p) ? "disabled" : ""}><b>Say good morning</b><span>${talked ? "Already spoke today." : avoids(p) ? `${esc(p.fn)} is already on the other pavement.` : "Just that. See what comes back."}</span></button>
    <button class="ch" id="fil"><b>What you remember</b><span>${p.pages} pages, once. They are in an archive now.</span></button></div><button class="next ghost" id="nx">Walk on</button>`, m => {
    m.querySelector("#nx").onclick = () => { closeModal(); end(); };
    m.querySelector("#fil").onclick = () => { closeModal(); end(); sheet(e => personView(e, p)); };
    m.querySelector("#talk").onclick = () => { S.talked[p.id] = true; save(); const said = memSay(p, "chat"), l = passerLine();
      modal(`<div class="kicker">${esc(p.name)}</div><h1>Good morning</h1><div class="report">${esc((said ? said + "\n\n" : "") + l.t)}</div><button class="next" id="nx">Walk on</button>`, m2 => m2.querySelector("#nx").onclick = () => { closeModal(); end(); }); };
  });
}
// gesprek op straat: één keuze, met vaardigheidscheck in procenten
function talkMenu(p, end) {
  const cAsk = talkChance(p, "ueb", 50), cPress = talkChance(p, "verh", 40), cold = S.rep.buurt < 20;
  const own = p.traits.filter(t => !conf(p, t) && TRAITS[t] && !TRAITS[t].tw);
  modal(`<div class="kicker">${esc(p.name)} · how do you play it?</div><h1>A word on the street</h1><div class="result">District ${repWord(S.rep.buurt)}${churchy(p) ? ` · church ${repWord(S.rep.kerk)}` : ""}${p.owes ? ` · ${esc(p.fn)} owes you` : ""}.</div>
    <div class="choices">
    <button class="ch" data-c="chat"><b>Small talk <em class="pct">free</em></b><span>${cold ? "People change the subject when you come near." : "Neighbours talk about neighbours. Gossip, unconfirmed."}</span></button>
    <button class="ch" data-c="ask"><b>Ask about the neighbours <em class="pct">${cAsk}%</em></b><span>Persuasion ${sk("ueb")}. Success: something true about someone else. Failure: ${pron(p)} grows wary.</span></button>
    <button class="ch" data-c="press" ${own.length ? "" : "disabled"}><b>Ask for ${p.sex === "f" ? "her" : "his"} papers <em class="pct">${cPress}%</em></b><span>${own.length ? `Interrogation ${sk("verh")}. Success: ${pron(p)} lets something slip about ${obj(p)}self. Failure: the whole street saw it.` : "Nothing left to find out this way."}</span></button>
    <button class="ch" data-c="cof" ${S.inv.kaffee ? "" : "disabled"}><b>Offer West coffee <em class="pct">sure</em></b><span>${S.inv.kaffee ? `You have ${S.inv.kaffee}. Buys a true story about a neighbour.` : "You have no West coffee."}</span></button>
    <button class="ch" data-c="dm" ${S.inv.dm && own.length ? "" : "disabled"}><b>Slip ${obj(p)} 50 DM <em class="pct">sure</em></b><span>${S.inv.dm ? `A bribe in Westgeld (${S.inv.dm} left). ${pron(p).replace(/^./, c => c.toUpperCase())} tells you something about ${obj(p)}self. Suspicion +1.` : "You have no Westgeld."}</span></button>
    </div><button class="next ghost" id="bk">Walk on</button>`, m => {
    m.querySelector("#bk").onclick = () => { closeModal(); end(); };
    m.querySelectorAll("[data-c]").forEach(b => b.onclick = () => {
      const c = b.dataset.c; S.talked[p.id] = true; sfx.paper(); let h = "", body = "", note = "", e = {}, g = null; const said = memSay(p, c);   // spoor A · Wijk (D3)
      if (c === "chat") { if (cold && R() < 0.7) body = "‘Weather's turning.’ That is all you get."; else { g = gossip(p.name, false); } h = "Small talk"; }
      if (c === "cof") { invAdd("kaffee", -1); g = gossip(p.name, true); h = "Over coffee"; e = { bu: 1 }; }
      if (c === "ask") { h = "Asking around"; if (R() * 100 < cAsk) { g = gossip(p.name, true); e = { xp: XP.talk }; note = "✓ Check passed"; } else { p.dis = Math.min(95, p.dis + 4); body = `‘Why do you want to know?’ ${Pron(p)} looks at you a moment too long and goes inside.`; e = { bu: -2 }; note = "✗ Check failed"; } }
      if (c === "press") { h = "Your papers, please"; if (R() * 100 < cPress) { const t = rand(own); p.known[t] = { s: "zeker" }; p.pages += 2; p.fear += 8; discoverLinks(); body = `${Pron(p)} fumbles with the Ausweis, talks too much, and says more than intended.\n\n✓ ${trLabel(t)}`; e = { xp: XP.talk, c: -1 }; note = "✓ Check passed"; } else { p.fear += 10; p.dis = Math.min(95, p.dis + 6); body = "The papers are in order. Two women at the tram stop watched the whole thing."; e = { bu: -3, c: -1 }; note = "✗ Check failed"; } }
      if (c === "dm") { invAdd("dm", -1); const t = rand(own); p.known[t] = { s: "zeker" }; p.pages += 2; discoverLinks(); body = `The envelope vanishes into a coat pocket. Then, quietly:\n\n✓ ${trLabel(t)}`; e = { d: 1 }; }
      remember(p, c === "ask" && note.startsWith("✗") ? "askF" : c === "press" && note.startsWith("✗") ? "pressF" : c);
      if (g) body = g.line + (g.q ? `\n\n${g.sure ? "Confirmed" : "Gossip, unconfirmed"}: ${g.q.name} · ${trLabel(g.t).toLowerCase()}.${g.sure ? "" : " Observe to check it."}` : "");
      // soms vraagt iemand je om een gunst (bijmissie)
      const offer = !S.errands.find(x => x.pid === p.id) && S.errands.length < 3 && p.status === "vrij" && !p.owes && !p.family && S.rep.buurt >= 20 && R() < 0.35 ? errandFor(p, R) : null;
      if (said) body = said + "\n\n" + body;
      applyE(e); save(); refresh();
      modal(`<div class="kicker">${esc(p.name)} talks${note ? " · " + note : ""}</div><h1>${esc(h)}</h1><div class="report">${esc(body)}</div>${chips(e)}
        ${offer ? `<div class="box"><div class="kicker">Before you go</div><div class="clue">${esc(ERRANDS[offer].ask)}</div></div><div class="choices"><button class="ch" id="yes"><b>‘I'll see what I can do.’</b><span>A favour (three months). Do it and ${pron(p)} owes you.</span></button><button class="ch" id="no"><b>‘Not my department.’</b></button></div>` : `<button class="next" id="nx">OK</button>`}
        ${g && g.q ? `<button class="next ghost" id="op">Open file ${esc(g.q.name)}</button>` : ""}`, m2 => {
        const nx = m2.querySelector("#nx"); if (nx) nx.onclick = () => { closeModal(); end(); };
        const y = m2.querySelector("#yes"); if (y) y.onclick = () => { S.errands.push({ pid: p.id, k: offer, due: plusT(S.t, 2) }); addLog(p, `Asked a favour: ${ERRANDS[offer].t.toLowerCase()}`); save(); closeModal(); end(); toast(`Favour noted in ${esc(p.name)}'s file. Open the file to do it.`); };
        const n = m2.querySelector("#no"); if (n) n.onclick = () => { closeModal(); end(); };
        const o = m2.querySelector("#op"); if (o) o.onclick = () => { closeModal(); end(); sheet(e2 => personView(e2, g.q)); };
      });
    });
  }, { lock: true });
}
function doErrand(p) {
  const er = S.errands.find(x => x.pid === p.id); if (!er) return; const E = ERRANDS[er.k];
  if (E.need) { if (!S.inv[E.need]) return toast(`You have no ${INV[E.need][0]}.`); invAdd(E.need, -1); } else if (!spend(E.mp)) return;
  S.errands = S.errands.filter(x => x !== er); remember(p, "favour"); p.owes = true; p.fear = Math.max(0, p.fear - 10); p.dis = Math.max(0, p.dis - 6); p.loyal = Math.min(100, (p.loyal || 0) + 10);
  S.stats.errands = (S.stats.errands || 0) + 1; svc("favour", `A favour for ${p.name}: ${E.t.toLowerCase()}.`); addLog(p, `You did them a favour: ${E.t.toLowerCase()}`); sfx.good();
  const t = rand(p.traits.filter(t => !conf(p, t) && TRAITS[t] && !TRAITS[t].tw)); if (t) { p.known[t] = { s: "zeker" }; p.pages += 2; discoverLinks(); }
  if (S.stats.errands >= 4) medal("helfer");
  after(`<h1>Favour: ${esc(E.t)}</h1><div class="result">${esc(E.done)}${t ? `\n\nGrateful, ${esc(p.fn)} tells you more than ${pron(p)} should.\n✓ ${esc(trLabel(t))}` : ""}\n\n${esc(p.fn)} owes you now. Recruiting ${obj(p)} will be easier.</div>`, { ...(E.e || {}), xp: XP.quest, bu: 5, ki: churchy(p) ? 4 : 0 });
}
// ---------- verhoor (Befragung) ----------
function interrogate(p) {
  if (!spend(2)) return; deed("verhoor"); S.used["v" + p.id] = 1;
  const known = p.traits.filter(t => conf(p, t));
  const nb = rand(S.people.filter(q => q !== p && (q.home === p.home || q.work === p.work)));
  const story = buildStory(p, known, nb && nb.name, R);
  const file = known.filter(t => TRAITS[t] && !TRAITS[t].tw).map(trLabel);
  const kas = (S.inv.kas || 0) > 0, lives = 1 + Math.floor(sk("verh") / 2) + (kas ? 1 : 0);
  addLog(p, S.ch === 1 ? "Questioned at the district office" : "Questioned at the Kreisdienststelle"); remember(p, "verhoor"); if (scentOK()) takeJar(p, "verhoor");   // B3: de doek van de stoel gaat in een pot
  playMinigame("verhoor", mgUI, { kicker: `Befragung · Interrogation ${sk("verh")}${kas ? " · cassette running" : ""}`, name: p.name, story, file, time: 30 + sk("verh") * 4, lives }, res => {
    closeModal(); const base = lives - (kas ? 1 : 0); let kasNote = "";
    if (kas && (res.used || 0) >= base) { invAdd("kas", -1); kasNote = "\n\n(You replayed the cassette to catch your mistake. It is used up.)"; }
    if (res.ok) {
      const unk = p.traits.filter(t => !conf(p, t) && TRAITS[t]); const got = [];
      for (let k = 0; k < 2 && unk.length; k++) { const t = unk.splice(Math.floor(R() * unk.length), 1)[0]; p.known[t] = { s: "zeker" }; got.push(t); }
      p.fear += 20; p.dis = Math.max(0, p.dis - 8); p.pages += 8;
      const conf2 = S.case && S.case.culprit === p.id; if (conf2) (S.case.conf = S.case.conf || {})[p.id] = true;
      discoverLinks();
      return after(`<h1>${esc(p.name)} breaks</h1><div class="result">‘${esc(story.lines[story.lie])}’ You read it back. Then you read the other line back.${got.length ? "\n\n" + got.map(t => "✓ " + esc(trLabel(t))).join("\n") : "\n\nThere was nothing more to find."}${conf2 ? "\n\nAnd then, unasked: the leaflets. The case file now marks " + esc(p.fn) + "." : ""}${kasNote}</div>`, { c: -3, xp: XP.verhoor, bu: -1 });
    }
    if (res.skipped) return after(`<h1>Let go</h1><div class="result">You close the folder. ‘You may go.’ ${esc(p.fn)} doesn't believe it until the door opens.</div>`, { c: 1 });
    p.dis = Math.min(95, p.dis + 8); p.fear += 10;
    after(`<h1>Nothing</h1><div class="result">Three hours, two ashtrays. ${esc(p.fn)} walks out with the same story ${pron(p)} came in with, and a new reason to hate you.</div>`, { c: -3, bu: -2, ki: churchy(p) ? -2 : 0 });
  });
}

export { GOSSIP, DAILY, gossip, walkerCard, talkMenu, doErrand, interrogate };
