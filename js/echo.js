// ===================== L5 · GEVOLGEN OVER JAREN: wie je liet oppakken of liet lopen, komt jaren later terug =====================
// Geen eigen staat: alles komt uit de notities in het dossier (p.log: „August 1961: Arrested …“), dus ook in oude saves.
// echo(S, soort, van, tot) = de bewoner met het dikste dossier die in die jaren door jou …
//   jail = werd opgepakt · fright = met een waarschuwing naar huis mocht · saved = door jou gewaarschuwd werd (en dat nooit wist)
// De regels staan als `if` + `t` in bestaande gesprekken (alex77, candles89, thomas92, own92, katrin92): ECHO.<naam>(…).
// 1992: wie zijn dossier las, zegt er op straat iets over (readLine, wijk.js), en één sollicitatie (jobRow, dagplan): S.job92 = { t, a, who, k, got }.
import { S as cur, P, esc, save } from "./state.js";
import { turnIndex } from "./data.js";
import { applyE, chips } from "./rules.js";
import { closeModal, closeSheet, modal, refresh } from "./ui.js";
import { sfx } from "./audio.js";

const KINDS = { jail: /^Arrested/, fright: /^(Warning interview|Named as the culprit)/, saved: /^(Received an anonymous warning call|A word on the stairs|Found something on the doormat)/ };
const generic = p => /^p\d/.test(p.id) && !p.family && !p.secretIM && !p.cast && !p.exIM && !p.imEnd && p.role !== "mole";
const yearOf = (p, k, a, b) => { for (const l of p.log || []) { const m = /^[^:]*?(19\d\d): (.*)$/.exec(l); if (m && +m[1] >= a && +m[1] <= b && KINDS[k].test(m[2])) return +m[1]; } return 0; };
export function echo(S, k, a = 1961, b = 1989) {
  const ok = S.ch === 4 ? ["vrij", "uitgereisd"] : ["vrij"]; let best = null;
  for (const p of S.people || []) {
    if (!generic(p) || !ok.includes(p.status)) continue; const y = yearOf(p, k, a, b); if (!y) continue;
    if (k !== "jail" && yearOf(p, "jail", y, 1989)) continue;   // eerst laten lopen, later toch opgepakt: dan telt dat
    if (!best || p.pages > best.p.pages || (p.pages === best.p.pages && p.id < best.p.id)) best = { p, y, k };
  }
  return best;
}
const he = p => p.sex === "f" ? "she" : "he", him = p => p.sex === "f" ? "her" : "him", He = p => p.sex === "f" ? "She" : "He", mr = p => `${p.sex === "f" ? "Frau" : "Herr"} ${p.ln}`;
const wronged = (S, p) => (S.wrongs || []).some(w => w.innocent === p.id);
// een regel voor een gesprek: { who, if, t }
const line = (k, a, b, txt, o = {}) => ({ who: "nar", ...o, if: S => (!o.if || o.if(S)) && !!echo(S, k, a, b), t: S => { const e = echo(S, k, a, b); return e ? txt(e.p, e.y, S) : ""; } });
export const ECHO = {
  alexJail: f => line("jail", 1961, 1962, (p, y) => `Halfway down the list of people arrested last night is a name you know: ${p.name}, ${p.age}. In ${y} you had ${him(p)} fetched at five in the morning. This time somebody else did it.`, { if: f }),
  alexFright: () => line("fright", 1961, 1962, (p, y) => `On the way out you pass ${p.name}. In ${y} you sent ${him(p)} home with a fright. ${He(p)} steps aside for you now, a little quicker than ${he(p)} needs to.`),
  churchJail: () => line("jail", 1961, 1988, (p, y) => `By the railings stands ${p.name}, ${p.age} now, with a candle. In ${y} you had ${him(p)} taken away at five in the morning. ${He(p)} recognises you, and moves up to make room.`),
  churchFright: () => line("fright", 1961, 1988, (p, y) => `${p.name} is standing at the edge of the crowd. In ${y} you let ${him(p)} go with a warning. ${He(p)} nods to you as if the two of you had agreed to meet here.`),
  churchSaved: () => line("saved", 1961, 1988, (p, y) => `${p.name} asks you for a light. In ${y} somebody warned ${him(p)} just in time. ${He(p)} has no idea that it was you, and you give ${him(p)} the matches.`, { if: S => !echo(S, "fright", 1961, 1988) }),
  queueJail: () => line("jail", 1961, 1989, (p, y, S) => wronged(S, p) ? `${p.name} comes down the steps with a thick envelope. You had ${him(p)} arrested in ${y}. ‘It wasn't even me,’ ${he(p)} says to you in passing, quite calmly.` : `${p.name} comes down the steps with a thick envelope. You had ${him(p)} arrested in ${y}. ${He(p)} stops and looks at you for as long as it takes to be sure, and then walks on.`),
  ownJail: () => line("jail", 1961, 1989, (p, y) => `${mr(p)} had this table before you. ${He(p)} asked me whether you still live in Kollwitzstraße. I said that we don't give out addresses. ${He(p)} said that ${he(p)} only wanted to know if you were ever coming in.`, { who: "arch", if: S => S.tunnel?.own92 !== "not" }),
  ownFright: () => line("fright", 1961, 1989, (p, y) => `${mr(p)} was here in October, and read one page three times. It says: ‘Sent home. No further measures. ${y}.’ ${He(p)} wanted to know whose initials those were.`, { who: "arch", if: S => S.tunnel?.own92 !== "not" && !echo(S, "jail", 1961, 1989) }),
};
// een buur uit het eigen huis met een dossier
export const upstairs = S => (S.people || []).filter(p => generic(p) && p.home === "kollwitz" && p.status === "vrij" && p.pages >= 8).sort((a, b) => b.pages - a.pages || (a.id < b.id ? -1 : 1))[0] || null;
ECHO.upstairs = f => ({ who: "katrin", if: S => f(S) && !!upstairs(S), t: S => { const p = upstairs(S); return p ? `${mr(p)} from upstairs got the copies on Tuesday. ${He(p)} always used to hold the door for me.` : ""; } });

// ---------- 1992 op straat: wat er in de kopieën stond ----------
export function readLine(p) {
  const S = cur; if (!S.civ || S.t < turnIndex("1992-mei") || !generic(p) || p.pages < 8) return null;
  const has = r => (p.log || []).some(l => r.test(l.replace(/^[^:]*?19\d\d: /, "")));
  if (has(/^Arrested/)) return wronged(S, p) ? `${p.fn} stops in front of you. ‘They have given me the name of the one who really did it,’ ${he(p)} says. ‘It was in your file as well. You had both names, and there was only one form.’` : `${p.fn} stops in front of you. ‘“The subject was allowed to pack a bag,”’ ${he(p)} says. ‘That's what it says. I had forgotten the bag. I've been looking for it at home ever since.’`;
  if (has(/^Zersetzung/)) return `‘For years I thought it was me,’ says ${p.fn}. ‘The letters, the tyres, the chairs that had moved. It's all in there, with a plan and a date.’ ${He(p)} looks at you. ‘I just wanted to see your face when I told you.’`;
  if (has(/^(Received an anonymous warning call|A word on the stairs)/)) return `‘Somebody told me to be careful once,’ says ${p.fn}. ‘It isn't in the file. I've been through it twice.’ ${He(p)} waits for a moment. ‘Well. Good morning.’`;
  if (has(/^Phone tapped/)) return `‘You've got my mother in there,’ says ${p.fn}, ‘every Sunday, word for word. She's dead now. I've copied those pages. The rest you can keep.’`;
  if (has(/^Post checked/)) return `‘So that's where my sister's letters went,’ says ${p.fn}. ‘They're all there, in the right order. You kept them better than I would have.’`;
  return `‘${p.pages} pages,’ says ${p.fn}. ‘I go to work, I buy bread, I come home again. You must have been bored to death.’`;
}

// ---------- 1992: een advertentie, vraag negentien, en wie het formulier leest ----------
const Q = "19. Were you ever employed by the former Ministry for State Security or the Office for National Security, or did you work for them in any other way?";
function reader() {
  const S = cur, home = k => { const e = echo(S, k); return e && e.p.status === "vrij" ? e : null; };
  const e = home("jail") || home("fright") || home("saved"); if (e) return { id: e.p.id, k: e.k, y: e.y };
  const p = (S.people || []).filter(q => generic(q) && q.status === "vrij" && q.age < 65).sort((a, b) => b.pages - a.pages || (a.id < b.id ? -1 : 1))[0]; return p ? { id: p.id, k: "read", y: 0 } : null;
}
const OUT = {
  jail: {
    yes: [(p, y) => `Behind the desk sits ${p.name}. You had ${him(p)} arrested in ${y}. ${He(p)} reads your form to the end, one question at a time. ‘You've written it down,’ ${he(p)} says. ‘Most of them don't.’ Then ${he(p)} stamps it, and the stamp says no. ‘That isn't me. That's the regulation. I wanted you to know that there is a difference.’`, { c: 3 }, 0],
    blank: [(p, y) => `Behind the desk sits ${p.name}. You had ${him(p)} arrested in ${y}. ‘You've left one out,’ ${he(p)} says. ${He(p)} turns the form round, holds out a pen, and waits. You know this kind of silence. You used to be the one who kept it.`, { c: -2 }, 0],
    no: [(p, y) => `Behind the desk sits ${p.name}. ${He(p)} reads your ‘No’, opens a drawer and puts a photocopy next to it. It is an arrest form from ${y}, with ${his(p)} name on it and your signature. ‘You always had such nice handwriting,’ ${he(p)} says.`, { c: -4, fam: -2 }, 0],
  },
  fright: {
    yes: [(p, y) => `Behind the desk sits ${p.name}. ‘In ${y} you sent me home,’ ${he(p)} says. ‘I never found out why.’ ${He(p)} reads question nineteen again. ‘The check takes a year. Until it comes back, somebody has to see to the boiler. Seven o'clock on Monday.’`, { c: 4, fam: 2 }, 1],
    blank: [(p, y) => `Behind the desk sits ${p.name}, whom you once sent home with a warning, in ${y}. ‘You've left one out,’ ${he(p)} says. ‘Then I'll do the same.’ The box marked ‘Decision’ stays empty. You never hear from them again.`, { c: -1 }, 0],
    no: [(p, y) => `Behind the desk sits ${p.name}. ‘In ${y} I told you that it wasn't me,’ ${he(p)} says, ‘and you decided to believe it.’ ${He(p)} looks at your ‘No’ for a long time. ‘I'm afraid I'm not as good at that as you were.’`, { c: -3 }, 0],
  },
  saved: {
    yes: [(p, y) => `Behind the desk sits ${p.name}. ${He(p)} listens to you say good morning, and puts down the pen. ‘Somebody warned me once, in ${y},’ ${he(p)} says. ‘I would know that voice anywhere.’ ${He(p)} reads question nineteen. ‘The check takes a year. Until then the boiler needs somebody.’`, { c: 5, fam: 2 }, 1],
    blank: [(p, y) => `Behind the desk sits ${p.name}. ‘Question nineteen,’ ${he(p)} says. ‘In ${y} somebody told me something that wasn't on any form either.’ ${He(p)} looks at you, and you look at the boiler plan on the wall. Neither of you fills it in.`, { c: 1 }, 0],
    no: [(p, y) => `Behind the desk sits ${p.name}. ${He(p)} takes your ‘No’, stamps it, and only then looks up. ‘Say that again,’ ${he(p)} says. ‘Just good morning.’ You say it. ${He(p)} takes the form back. ‘In ${y} that voice did me a favour. Why does it have to lie to me now?’`, { c: -3 }, 0],
  },
  read: {
    yes: [p => `Behind the desk sits ${p.name}. ‘I saw your name on the pile and asked for it,’ ${he(p)} says. ‘I wanted to see if you would write it down.’ ${He(p)} puts the form in the tray on the left. ‘Thank you. The answer is no. But thank you.’`, { c: 3 }, 0],
    blank: [p => `Behind the desk sits ${p.name}. ‘You've left out number nineteen,’ ${he(p)} says. ‘That's a pity. It was the only one I wanted to read.’`, { c: -2 }, 0],
    no: [p => `Behind the desk sits ${p.name}. ${He(p)} reads your ‘No’ and nods, the way one nods at a child. ‘I've got my copies in my bag,’ ${he(p)} says. ‘${p.pages > 1 ? `${p.pages} pages` : "One page"}. Would you like to see them?’`, { c: -3, fam: -1 }, 0],
  },
};
function his(p) { return p.sex === "f" ? "her" : "his"; }
// regel in het dagplan (dienstbuch.js, ochtend in 1992)
export function jobRow() {
  const S = cur; if (!S.civ || S.t < turnIndex("1992-mei")) return null; const J = S.job92;
  if (!J) return reader() ? { t: "An advert in the paper", s: "The district council is looking for a school caretaker. They have sent you the form.", go: () => { closeSheet(); form(); } } : null;
  return J.done || S.t <= J.t ? null : { t: "The personnel office", s: "First floor, on the left. They have your form in front of them.", go: () => { closeSheet(); interview(); } };
}
function form() {
  const S = cur, L = S.leven, row = (q, a) => `<div class="lvq"><small>${esc(q)}</small><p>${a}</p></div>`; sfx.paper();
  modal(`<div class="kicker">Personalfragebogen · 1992</div><h1>School caretaker</h1><div class="lvform">${row("4. Last employer", "Ministry of the Interior, in the widest sense.")}${row("11. Can you repair a boiler?", "Yes.")}${row(Q, `<span class="lvblank"></span>`)}</div>
    ${L ? `<p class="note">${L.st === "told" ? "It is question nineteen again. The last time, you wrote something down." : "It is question nineteen again. You have left that line empty before."}</p>` : ""}
    <div class="choices"><button class="ch" data-a="yes"><b>Yes, 1961 to 1989</b><span>It fits on the line.</span></button><button class="ch" data-a="blank"><b>Leave the line empty</b><span>Perhaps nobody will notice.</span></button><button class="ch" data-a="no"><b>No</b><span>It is only two letters.</span></button></div>`,
    m => m.querySelectorAll("[data-a]").forEach(b => b.onclick = () => { const r = reader(); S.job92 = { t: S.t, a: b.dataset.a, who: r.id, k: r.k, y: r.y }; sfx.stamp(); save(); closeModal(); refresh(); }), { lock: true });
}
function interview() {
  const S = cur, J = S.job92, p = P(J.who); J.done = 1; if (!p) { save(); return refresh(); }
  const [txt, e, got] = OUT[J.k][J.a]; J.got = got; applyE(e); save(); refresh(); sfx.paper();
  modal(`<div class="kicker">Personnel office</div><h1>${esc(p.name)}</h1><div class="result">${esc(txt(p, J.y))}</div>${chips(e)}<button class="next" id="nx">${got ? "Seven o'clock" : "Good day"}</button>`, m => m.querySelector("#nx").onclick = () => { closeModal(); refresh(); }, { lock: true });
}
export function echoEnd() {   // eindscherm
  const S = cur, J = S.job92; if (!J || !J.done) return [];
  return [["Work", J.got ? "School caretaker, from Monday, ‘until the check comes back’. It comes back after fourteen months. By then the boiler is running better than it ever did, and nobody brings the subject up." : { yes: "You applied for eleven more jobs, and wrote ‘yes’ on every form. In the end a car park took you. They had no form.", blank: "You applied for eleven more jobs. On every form there was one line you left empty, and nobody ever wrote back to ask about it.", no: "You applied for eleven more jobs, and wrote ‘no’ each time. One of them believed you, for five months." }[J.a]]];
}
export const _t = { OUT, form, interview, reader };
