// ===================== VERSCHLUSSSACHEN · zeven spelvormen (22 dec) =====================
// Elke zijmissie uit kuriosa.js heeft één eigen handeling, als DOM-laag op papier (geen 3D). Allemaal: één scherm, een duidelijke toestand,
// altijd vanzelf klaar, stil als de app naar de achtergrond gaat. play(naam, done) → done({ … }) = wat eruit kwam (bewaard in S.kur[naam]).
import { S, esc } from "./state.js";
import { closeModal, modal } from "./ui.js";
import { sfx, tick } from "./audio.js";

const $ = (m, q) => m.querySelector(q), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// klok: fn(dt) in seconden, stopt zodra het papier weg is; achtergrond = pauze
function run(el, fn) {
  let last = 0, on = true;
  const f = t => { if (!on || !el.isConnected) return; const dt = last ? Math.min(0.1, (t - last) / 1000) : 0; last = document.hidden ? 0 : t; if (dt && !document.hidden) fn(dt); if (on) requestAnimationFrame(f); };
  requestAnimationFrame(f); return () => { on = false; };
}
// eerst het briefje met de uitleg, dan het spel zelf
function shell(d, game) {
  modal(`<div class="kicker">${esc(d.k)}</div><h1>${esc(d.h)}</h1><div class="report">${esc(d.intro)}</div><p class="note">${esc(d.how)}</p><button class="next" id="nx">${esc(d.go || "Begin")}</button>`,
    m => $(m, "#nx").onclick = () => modal(`<div class="kicker">${esc(d.k)}</div><div class="kur" id="kur"></div>`, x => game($(x, "#kur")), { lock: true, kind: "kur" }), { lock: true, kind: "note" });
}
const finish = (el, txt, out, done, btn = "Continue →") => { el.insertAdjacentHTML("beforeend", `<div class="result kend">${esc(txt)}</div><button class="next" id="nx">${esc(btn)}</button>`); const b = $(el, "#nx"); b.onclick = () => { closeModal(); done(out); }; b.scrollIntoView({ block: "nearest" }); };

// ---------- 1 · Volume: wie harder draait, krijgt het harder terug ----------
function volume(done) {
  shell({ k: "Oderberger Straße · loudspeaker post", h: "Louder than the West", intro: "Your van stands at one end of the street, and theirs stands behind the Wall. In between is Frau Drews's kitchen. You can see her table through the window, and a cup on it.", how: "Slide to set your volume. Tap the cup to push it back from the edge." }, el => {
    el.innerHTML = `<div class="kmeter"><div><span>West</span><i id="w"></i></div><div><span>Ours</span><i id="o"></i></div></div>
      <div class="ktable"><button id="cup" aria-label="Push the cup back"><svg viewBox="0 0 58 58" aria-hidden="true"><ellipse cx="26" cy="52" rx="24" ry="4" fill="#d9d2bf" stroke="#5f5a48"/><path d="M8 22h36v14c0 9-7 15-18 15S8 45 8 36z" fill="#faf6ea" stroke="#3d3c38" stroke-width="2"/><path d="M44 26c12-2 12 16-2 15" fill="none" stroke="#3d3c38" stroke-width="3"/><path d="M8 28h36" stroke="#a02a20" stroke-width="2"/></svg></button></div>
      <p class="kline" id="ln">Both of them are talking. You can't make out a word.</p>
      <label class="kslide">Our volume<input id="v" type="range" min="0" max="10" step="1" value="4"></label>`;
    let ours = 4, west = 5, x = 12, low = 0, calm = 0, t = 0, over = false, pushed = 0;
    const cup = $(el, "#cup"), ln = $(el, "#ln"), bar = (n, id) => { $(el, id).textContent = "|".repeat(Math.round(n)); };
    $(el, "#v").oninput = e => { ours = +e.target.value; sfx.soft(); };
    cup.onclick = () => { if (over) return; x = Math.max(0, x - 20); pushed++; sfx.soft(); };
    const stop = run(el, dt => {
      t += dt; low = ours < west - 0.5 ? low + dt : 0;
      const goal = ours <= 0 ? 0 : ours + 1; if (goal > west) west = Math.min(goal, 10, west + 1.6 * dt); else if (low > 2.5) west = Math.max(goal, west - 1.8 * dt);
      const noise = Math.max(0, (ours + west) / 2 - 2.5); x += noise * 1.5 * dt; calm = ours + west < 1.2 ? calm + dt : 0;
      bar(west, "#w"); bar(ours, "#o"); cup.style.left = `${clamp(x, 0, 100) * 0.86}%`; cup.style.transform = `rotate(${noise ? Math.sin(t * 40) * Math.min(9, noise * 1.6) : 0}deg)`;
      ln.textContent = calm > 0.8 ? "Somewhere in the kitchen a clock is ticking." : west < 3 ? "They have turned it down as well." : noise > 5 ? "The window panes are humming. Nobody in the street can hear either of you." : noise > 2.5 ? "‘The working class is …’ ‘… moving in slowly from the west, with light …’ ‘… victories on every front!’" : "You can make out single words again.";
      const end = (out, txt) => { over = true; stop(); $(el, "#v").disabled = true; finish(el, txt, { out, pushed }, done); };
      if (x >= 100) { sfx.paper(); cup.style.visibility = "hidden"; return end("cup", "The cup goes over the edge. You don't hear it break. You only see Frau Drews look down."); }
      if (calm > 4) return end("quiet", "It is quiet. The clock ticks. Then a young woman calls from the other side of the Wall, and you understand every word: ‘Mutti! She's here! Her name is Karin!’\n\nFrau Drews is already standing at the window.");
      if (t > 70) return end("time", "It is ten o'clock, and both vans drive home. According to the meter you were louder for most of the evening. At her table Frau Drews is still holding the cup with both hands.");
    });
  });
}

// ---------- 2 · Lipsi: zes tellen die niemand voelt, en dan vier ----------
function lipsi(done) {
  shell({ k: "Dance hall, Schönhauser Allee", h: "Six beats to the bar", intro: "The Lipsi is danced in pairs, in six beats, and nobody lets go of anybody. Katrin has got hold of you. From here you can see the whole floor.", how: "Tap the foot that lights up, in time. To stop dancing, stop tapping." }, el => {
    el.innerHTML = `<p class="kline" id="ln">‘And one,’ says Katrin. ‘No. The other one.’</p><div class="kfeet"><button data-f="0" aria-label="Left foot">L</button><button data-f="1" aria-label="Right foot">R</button></div><p class="note" id="nt">&nbsp;</p>`;
    const F = [...el.querySelectorAll("[data-f]")], ln = $(el, "#ln"), nt = $(el, "#nt"), PAT = [0, 1, 1, 0, 1, 0];
    let beat = -1, acc = 0, phase = 1, want = 0, hit = false, hits = 0, sec = 0, idle = 0, over = false;
    const light = i => { F.forEach((b, k) => b.classList.toggle("on", k === i)); tick(i ? 330 : 262, 2.2); };
    const says = ["‘You're counting aloud,’ says Katrin.", "‘That was my foot.’", "The bandleader looks at the clock over the door.", "‘Who invented this?’ asks Katrin. ‘A committee,’ you say."];
    F.forEach(b => b.onpointerdown = e => { e.preventDefault(); if (over) return; const f = +b.dataset.f; idle = 0;
      if (phase === 1) { if (!hit && f === want) { hit = true; hits++; b.classList.add("ok"); setTimeout(() => b.classList.remove("ok"), 180); } }
      else { b.classList.add("ok"); setTimeout(() => b.classList.remove("ok"), 180); tick(f ? 392 : 330, 2.6); } });
    const stop = run(el, dt => {
      acc += dt; const len = phase === 1 ? 0.68 : 0.42;
      if (acc >= len) { acc -= len; beat++;
        if (phase === 1) { hit = false; const bar = Math.floor(beat / 6); want = PAT[(beat + bar) % 6]; light(want); if (beat % 6 === 5) ln.textContent = says[bar % says.length]; if (beat >= 27) { phase = 2; beat = -1; idle = 0; ln.textContent = "The band has slipped into four beats. Nobody has announced it. Katrin has let go of your hand."; } }
        else { light(beat % 2); if (beat === 8) ln.textContent = "Every foot seems to land where it belongs. There is more light in the hall than before."; if (beat === 40) ln.textContent = "Katrin turns round once, by herself, and laughs. You have never seen her do that."; } }
      if (phase === 2) { idle += dt; if (idle < 2.6) sec += dt; nt.textContent = `Apart: ${Math.round(sec)} s`;
        if (idle >= 2.6 || sec >= 41) { over = true; stop(); const n = Math.max(0, Math.round(sec - (idle >= 2.6 ? 2.6 : 0))); F.forEach(b => b.classList.remove("on"));
          finish(el, n < 4 ? "You stand still in the middle of the floor. All around you people are dancing with nobody's hand in theirs. You take out your notebook." : n < 40 ? "You remember where you are, and you stop. Katrin goes on for two more bars before she notices." : "The number is over. People are clapping, and you are clapping as well. Your notebook is still in your inside pocket.", { sec: n, hits }, done); } }
    });
  });
}

// ---------- 3 · The island: een draaischijf die langzaam terugloopt ----------
const OFFICES = [
  { no: "214", n: "Travel Office, foreign holidays", r: "‘Cuba is abroad,’ says the woman at the Travel Office. ‘But this island is ours, you say? Then it's domestic, and I only do foreign. Try the Foreign Ministry, 683. What's the lady's name, please?’" },
  { no: "683", n: "Foreign Ministry, Latin America", r: "‘The island is a symbol,’ says a man at the Foreign Ministry. ‘One can't take the train to a symbol. If she wants to live by the sea for two weeks, that's a matter for the police. 507. And who is asking?’" },
  { no: "507", n: "Passports and registration", r: "‘If the island is ours, she doesn't need an exit visa,’ says the man at Passports. ‘But without one I can't let her out. Ask state security, 118. And what is the lady called?’" },
];
function island(done) {
  shell({ k: "Your telephone", h: "Whose island is it?", intro: "Somebody must be responsible for the island. On your desk lies the application, and beside it a slip with the first number.", how: "Dial the number on the slip. You can hang up whenever you like.", go: "Pick up the receiver" }, el => {
    let at = 0, got = "", busy = false, names = 0;
    const N = i => (OFFICES[i] || { no: "118", n: "State security, the officer responsible" });
    const draw = msg => {
      const o = N(at);
      el.innerHTML = `<p class="kslip"><b>${o.no}</b> ${esc(o.n)}</p><div class="kdial" id="dial">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, i) => { const a = (-60 + i * 30) * Math.PI / 180; return `<button data-d="${d}" style="left:${50 + Math.cos(a) * 37}%;top:${50 + Math.sin(a) * 37}%">${d}</button>`; }).join("")}<span id="plate">118</span></div>
        <p class="kline" id="ln">${esc(msg || "The dialling tone.")}</p><button class="kbtn" id="hang">Hang up</button>`;
      el.querySelectorAll("[data-d]").forEach(b => b.onclick = () => dial(+b.dataset.d)); $(el, "#hang").onclick = () => end(false);
    };
    const dial = d => {
      if (busy) return; busy = true; const k = d || 10, D = $(el, "#dial"), out = 200 + k * 34, back = 300 + k * 95;
      sfx.soft(); D.style.transition = `transform ${out}ms ease-out`; D.style.transform = `rotate(${40 + k * 26}deg)`;
      setTimeout(() => { if (!D.isConnected) return; D.style.transition = `transform ${back}ms linear`; D.style.transform = "rotate(0deg)"; for (let i = 0; i < k; i++) setTimeout(() => D.isConnected && tick(900, 0.8), i * back / k); }, out);
      setTimeout(() => { if (!D.isConnected) return; busy = false; got += d; const no = N(at).no;
        if (!no.startsWith(got)) { got = ""; $(el, "#ln").textContent = "‘Wrong number,’ says a tired voice. Start again from the first figure."; return; }
        $(el, "#ln").textContent = got.split("").join(" "); if (got === no) { got = ""; at === 3 ? full() : answer(); } }, out + back + 60);
    };
    const answer = () => { const o = OFFICES[at]; sfx.hook();
      el.innerHTML = `<p class="kslip"><b>${o.no}</b> ${esc(o.n)}</p><div class="report">${esc(o.r)}</div><div class="choices"><button class="ch" id="give"><b>Give her name</b></button><button class="ch" id="stop"><b>Hang up</b></button></div>`;
      $(el, "#give").onclick = () => { names++; at++; draw(names === 1 ? "‘Paschke, Irmgard.’ You hear a pencil. Then the dialling tone again." : "They ask you to spell it. You spell it. The dialling tone."); }; $(el, "#stop").onclick = () => end(false); };
    const full = () => end(true);
    const end = circle => { sfx.hang(); el.innerHTML = ""; finish(el, circle ? "Engaged. You put the receiver down and look at the number in the middle of the dial. It says 118. It has said that since you moved into this office.\n\nThree offices now have Frau Paschke's name, and all three expect to hear from you."
      : names === 0 ? "You put the receiver down. Nobody outside this room has heard her name." : `You put the receiver down. ${names === 1 ? "One office has" : names === 2 ? "Two offices have" : "Three offices have"} written down her name. An island nobody is responsible for now has a file.`, { names, circle }, done); };
    draw();
  });
}

// ---------- 4 · Skat: geloofwaardig verliezen ----------
const RANK = ["9", "Q", "K", "10", "A"];
function skat(done) {
  const H = ["J♠", "A♥", "9♥", "10♦", "K♠"], L = ["K♥", "Q♦", "10♠", "A♣", "J♣"];
  const su = c => c.slice(-1), ra = c => c.slice(0, -1), jack = c => ra(c) === "J";
  const beats = (c, l) => jack(l) ? false : jack(c) ? true : su(c) === su(l) && RANK.indexOf(ra(c)) > RANK.indexOf(ra(l));
  shell({ k: "Kessler's office · after work", h: "Thursday, once more", intro: "Kessler deals the hand again from memory. You are to play Hauptmann Wenzel, who won. ‘Play it exactly as you think best,’ says Kessler. ‘This isn't about winning.’", how: "Follow suit if you can. Ace, ten, king, queen, nine. Jacks beat everything. Whoever takes three of the five tricks has won.", go: "Pick up the cards" }, el => {
    const hand = [...H]; let t = 0, mine = 0, brow = 0, found = false, msg = "Kessler leads.";
    const card = (c, x = "") => `<button class="kcard${/[♥♦]/.test(c) ? " red" : ""}" ${x}>${c}</button>`;
    const draw = () => {
      const l = L[t], fol = hand.filter(c => !jack(c) && !jack(l) && su(c) === su(l)), tr = jack(l) ? hand.filter(jack) : [], legal = fol.length ? fol : tr.length ? tr : hand;
      el.innerHTML = `<p class="kline">${esc(msg)}</p><div class="kled">${card(l, "disabled")}<button class="ksauce" id="sauce" aria-label="Kessler's saucer">${found ? "◯" : "◯<i>J</i>"}</button></div><p class="note">Tricks: Kessler ${t - mine}, you ${mine}. ${brow >= 2 ? "Both his eyebrows are up." : brow >= 1 ? "One of his eyebrows is up." : "He is looking at his cards."}</p>
        <div class="khand">${hand.map(c => card(c, `data-c="${c}" ${legal.includes(c) ? "" : "disabled"}`)).join("")}</div>`;
      $(el, "#sauce").onclick = () => { if (found) return; found = true; msg = "There is a corner of a card under his saucer. It is the jack of diamonds. You push it back in. Kessler goes on looking at his hand."; sfx.paper(); draw(); };
      el.querySelectorAll("[data-c]").forEach(b => b.onclick = () => play(b.dataset.c, legal, l));
    };
    const play = (c, legal, l) => {
      sfx.card(); const w = beats(c, l); hand.splice(hand.indexOf(c), 1); if (w) mine++;
      else if (legal.some(x => beats(x, l))) brow += ra(c) === "A" ? 1.5 : t === 0 ? 1 : 0.5;
      msg = w ? `Your ${c} takes the ${l}. ‘Good,’ says Kessler. He doesn't say it warmly.` : legal.length === 1 ? `You have to play the ${c}. Kessler takes the trick.` : ra(c) === "A" ? `You throw an ace away. Kessler looks at it for longer than at the others.` : `Kessler takes it with the ${l}.`;
      t++; if (t < 5) return draw();
      const out = mine >= 3 ? "won" : brow >= 2 ? "obvious" : brow >= 1 ? "eyebrow" : "lost";
      el.innerHTML = ""; finish(el, `${msg}\n\n${{ won: "Three tricks to you. The hand was won on Thursday because it was a good hand. Kessler gathers up the cards and counts them.", obvious: "Kessler has won, and he knows why. He squares the cards on the desk without looking at you.", eyebrow: "Kessler has won. He turns over your last card and thinks about the first one.", lost: "Kessler has won. You held the jack back a moment too long, the way anybody might. He is almost sure." }[out]}`, { out, jack: found }, done);
    };
    draw();
  });
}

// ---------- 5 · Hand signals: niet krabben ----------
const MOVES = ["Kleist folds his newspaper and follows a woman with a pram.", "Matthes gets up and goes after a man with a ladder.", "Dörre crosses the road, because Matthes has crossed the road.", "Herr Mundt notes the time and follows Dörre.", "Kleist comes back round the corner. He is now following the pram from the front.", "Matthes ties his shoelace. That means ‘stop’. Nobody was looking.", "The man with the ladder has noticed Matthes. He walks faster. So does Matthes.", "Dörre opens his briefcase. That means that he wants to speak to you. He is standing in front of a lady in a blue hat.", "Two people at the tram stop have begun to follow Kleist. You don't know them.", "Herr Mundt has blown his whistle. That isn't one of the signals.", "The woman with the pram asks Kleist to hold it for a moment.", "All four of them are walking round the square in a circle, at the same distance."];
function signals(done) {
  shell({ k: "Kollwitzplatz · 15.00", h: "Please don't scratch", intro: "Four men are watching you and nobody else. Nose: the target is coming. Hair: he is moving on. Ear: change over. It is June, and the grass is in flower.", how: "Tap an itch to scratch it. Every scratch is a signal. ‘Think of something else’ helps a little. Hold out for fifty seconds." }, el => {
    el.innerHTML = `<div class="kjeuk"><svg viewBox="0 0 200 200" aria-hidden="true"><path d="M58 70c-4-46 88-50 86 2 2 40-8 84-44 88-36-4-44-52-42-90z M58 74c10-20 60-32 86-6 M78 92h14 M110 92h14 M100 96c-2 14-8 22 4 22 M84 134c12 6 22 6 34 0 M56 92c-12-4-8 24 4 24 M146 92c12-4 8 24-4 24"/></svg>
      <button data-i="0" style="left:52%;top:56%">nose</button><button data-i="1" style="left:50%;top:20%">hair</button><button data-i="2" style="left:22%;top:50%">ear</button></div>
      <button class="kbtn" id="think">Think of something else</button><p class="kline" id="ln">Everybody is in position. Nobody is moving.</p><p class="note" id="nt"></p>`;
    const I = [...el.querySelectorAll("[data-i]")], v = [18, 6, 28], sp = [8.4, 7.2, 9.3], ln = $(el, "#ln"), nt = $(el, "#nt"), th = $(el, "#think"); let t = 0, n = 0, cool = 0, sick = 9, sneeze = 0, over = false;
    const move = pre => { ln.textContent = `${pre} ${MOVES[Math.min(n, MOVES.length - 1)]}`; n++; };
    I.forEach((b, i) => b.onclick = () => { if (over || v[i] < 12) return; v[i] = 0; sfx.pencil(); move(["You touch your nose.", "You smooth your hair.", "You rub your ear."][i]); });
    th.onclick = () => { if (over || cool > 0) return; const i = v.indexOf(Math.max(...v)); v[i] = Math.max(0, v[i] - 24); cool = 1.3; sfx.soft(); };
    const stop = run(el, dt => {
      t += dt; cool = Math.max(0, cool - dt); sick -= dt; th.style.opacity = cool ? 0.45 : 1;
      for (let i = 0; i < 3; i++) { v[i] += sp[i] * dt; I[i].style.setProperty("--v", clamp(v[i] / 100, 0, 1)); }
      nt.textContent = `${Math.max(0, Math.ceil(50 - t))} s`;
      if (sick <= 0) { sick = 13; move("A man by the kiosk blows his nose."); }
      const mx = v.findIndex(x => x >= 100); if (mx >= 0) { sneeze++; v.fill(8); move("You sneeze, with your whole body. It is every signal at once."); if (n < MOVES.length) n++; }
      if (t >= 50) { over = true; stop(); finish(el, n <= 5 ? "Fifty seconds. Your eyes are streaming, but most of the square is still where it was. The man by the kiosk blows his nose again." : "Fifty seconds. There is nobody left on any of the benches. Only the man by the kiosk is still standing in his place, with a handkerchief, and is looking round for somebody.", { n, sneeze }, done); }
    });
  });
}

// ---------- 6 · High score: punten voor ramen, niets voor de straat ----------
function score(done) {
  shell({ k: "House of Young Talents · computer club", h: "KOSMONAUT", intro: "The screen is green and black. A boy pushes a chair up for you and shows you the keys. There are only two.", how: "Tap the screen when a lit window is in the sights: that is a picture, ten points a window. DOWN lands the ship and costs you all your points.", go: "Start" }, el => {
    let plays = 0, helped = false, best = { score: 0, landed: false };
    const game = () => {
      plays++; el.innerHTML = `<canvas id="cv" width="320" height="220" class="kscr"></canvas><button class="kbtn" id="dn">▼ DOWN</button>`;
      const cv = $(el, "#cv"), g = cv.getContext("2d"), G = "#5dff8a", D = "#145c2c"; let t = 0, off = 0, pts = 0, fl = 0, over = false, land = 0; const cols = Array.from({ length: 170 }, () => [0, 1, 2].map(() => Math.random() < 0.3 ? 1 : 0));
      const FX = 1180;   // hier ligt iemand op straat; het spel zegt er niets over
      const paint = () => { g.fillStyle = "#031007"; g.fillRect(0, 0, 320, 220); g.fillStyle = D; g.fillRect(0, 186, 320, 2);
        const a = Math.floor(off / 24); for (let i = a; i < a + 15; i++) { const c = cols[i]; if (!c) continue; const x = i * 24 - off; c.forEach((w, r) => { if (w === 1) { g.fillStyle = G; g.fillRect(x + 5, 44 + r * 44, 13, 20); } else { g.strokeStyle = w ? "#2b9c50" : D; g.strokeRect(x + 5.5, 44.5 + r * 44, 12, 19); } }); }
        const fx = FX - off; if (fx > -20 && fx < 330) { g.fillStyle = G; g.fillRect(fx, 180, 12, 4); g.fillRect(fx + 13, 179, 4, 4); if (Math.floor(t * 2) % 2) g.fillRect(fx + 8, 174, 2, 6); }
        g.strokeStyle = fl > 0 ? "#fff" : G; g.strokeRect(146.5, 38.5 , 27, 124); g.fillStyle = G; g.font = "14px monospace"; g.fillText(`SCORE ${String(pts).padStart(4, "0")}`, 10, 20); g.fillText(`TIME ${String(Math.max(0, Math.ceil(60 - t))).padStart(2, "0")}`, 240, 20); if (land) g.fillText("_/^\\_", 135, Math.min(184, 60 + land * 90)); };
      cv.onpointerdown = e => { e.preventDefault(); if (over || land) return; fl = 0.12; let n = 0; const i = Math.floor((off + 160) / 24); [i - 1, i].forEach(k => { const x = k * 24 - off + 11; if (x < 144 || x > 176 || !cols[k]) return; cols[k].forEach((w, r) => { if (w === 1) { n++; cols[k][r] = 2; } }); }); if (n) { pts += n * 10; tick(880, 3); } else { pts = Math.max(0, pts - 5); tick(160, 3); } };
      let there = false;
      $(el, "#dn").onclick = () => { if (over || land) return; const fx = FX - off; there = fx > 20 && fx < 300; if (there) helped = true; land = 0.01; pts = 0; };
      const stop = run(el, dt => { t += dt; fl -= dt; if (!land) off += 34 * dt; else land += dt; paint();
        if (land > 2.2 || t >= 60) { over = true; stop(); $(el, "#dn").remove(); g.fillStyle = "#031007"; g.fillRect(70, 86, 180, 46); g.strokeStyle = G; g.strokeRect(70.5, 86.5, 180, 46); g.fillStyle = G; g.fillText("GAME OVER", 122, 106); g.fillText(`SCORE ${String(pts).padStart(4, "0")}`, 118, 124);
          best = { score: pts, landed: !!land }; el.insertAdjacentHTML("beforeend", `<div class="choices"><button class="ch" id="again"><b>Play again</b></button><button class="ch" id="sign"><b>Enter three letters</b></button></div>`); $(el, "#again").onclick = game; $(el, "#sign").onclick = sign; } });
    };
    const sign = () => { const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", nm = [0, 0, 0];
      const d = () => { el.innerHTML = `<p class="kline">The game would like to know who you are.</p><div class="kabc">${nm.map((x, i) => `<div><button data-u="${i}" aria-label="Next letter">▲</button><b>${A[x]}</b><button data-n="${i}" aria-label="Previous letter">▼</button></div>`).join("")}</div><button class="next" id="nx">Enter</button>`;
        el.querySelectorAll("[data-u]").forEach(b => b.onclick = () => { nm[+b.dataset.u] = (nm[+b.dataset.u] + 1) % 26; sfx.soft(); d(); }); el.querySelectorAll("[data-n]").forEach(b => b.onclick = () => { nm[+b.dataset.n] = (nm[+b.dataset.n] + 25) % 26; sfx.soft(); d(); });
        $(el, "#nx").onclick = () => list(nm.map(x => A[x]).join("")); }; d(); };
    const list = nm => { const R = [["FLK", 870], ["OLF", 640], ["RON", 520], ["KAI", 410], ["MIK", 300], ["TOM", 120], [nm, best.score, 1], ["JNS", 0]].sort((a, b) => b[1] - a[1] || (a[0] === "JNS" ? 1 : -1));
      el.innerHTML = `<div class="kscr klist">${R.map((r, i) => `<div${r[2] ? ' class="me"' : ""}><span>${i + 1}</span><span>${r[0]}</span><span>${String(r[1]).padStart(4, "0")}</span></div>`).join("")}</div>`;
      finish(el, `${plays > 1 && !helped ? `You have played it ${plays === 2 ? "twice" : `${plays} times`}. In your report that will be ‘a thorough assessment’.` : "The boy looks at your three letters, and then at you. ‘Is that your real name?’ he asks."}`, { name: nm, score: best.score, helped, landed: best.landed, plays }, done); };
    game();
  });
}

// ---------- 7 · Fancy dress: je broer, volgens het dossier en volgens jou ----------
const COSTUME = [["cord", "Corduroy jacket, brown", 1, "‘That's him,’ says somebody by the window."], ["karo", "Cigarettes, brand Karo", 1, "Kleist asks you for one, in a bishop's voice."], ["rule", "Slide rule", 1, "Somebody whistles. It is in the file, page thirty-one."], ["sums", "A sheet of sums, unfinished", 1, "‘He never does finish them,’ says Dörre. Dörre has never met him."], ["pipe", "Pipe", 0, "Nobody recognises the pipe."], ["hat", "Hunting hat", 0, "‘Is that the Minister?’ asks somebody, quietly."], ["fan", "Football scarf", 0, "Matthes has got the same one, and he looks offended."]];
const OWN = [["knock", "Knock on the door frame: two short, one long", "The room has stopped talking. Then everybody laughs at once, and somebody claps."], ["laugh", "Laugh before the end of your own sum", "Kessler has turned round. He has known Thomas for twenty-six years, on paper."], ["watch", "Look at your watch and count under your breath", "It is very quiet for a moment. ‘Uncanny,’ says Fuchs, and he writes something on his paper napkin."]];
function dress(done) {
  shell({ k: "The canteen · 19.00", h: "Come as a case", intro: "Everybody goes as somebody from his files. The canteen has made a list. Next to your name stands: ‘Thomas’. In front of the mirror is a chest, and every item in it has a case number.", how: "Tap what you put on. Then go in." }, el => {
    const on = new Set(); let msg = "In the mirror there is a man in his own suit.", inside = false; const own = new Set();
    const draw = () => { el.innerHTML = `<p class="kline">${esc(msg)}</p><div class="kchest">${inside ? OWN.map(([k, t]) => `<button class="${own.has(k) ? "on" : ""}" data-o="${k}">${esc(t)}</button>`).join("") : COSTUME.map(([k, t], i) => `<button class="${on.has(k) ? "on" : ""}" data-c="${k}"><small>${["XX/61", "XX/61", "XX/76", "XX/76", "XX/83", "XX/79", "XX/84"][i]}</small>${esc(t)}</button>`).join("")}</div><button class="next" id="nx">${inside ? "Fetch yourself a beer" : "Go in"}</button>`;
      el.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const k = b.dataset.c; on.has(k) ? on.delete(k) : on.add(k); sfx.soft(); msg = on.has("cord") && on.has("rule") ? "In the mirror there is somebody you know." : on.size ? "You turn a little to the left. He stands more to the left." : "In the mirror there is a man in his own suit."; draw(); });
      el.querySelectorAll("[data-o]").forEach(b => b.onclick = () => { const k = b.dataset.o; if (own.has(k)) return; own.add(k); sfx.soft(); msg = OWN.find(x => x[0] === k)[2]; draw(); });
      $(el, "#nx").onclick = () => { if (!inside) { inside = true; const c = COSTUME.filter(x => on.has(x[0])); msg = !c.length ? "You go in as yourself. ‘And who are you supposed to be?’ asks Kleist, who is a bishop. There are other things that Thomas does. None of them is in the chest." : `${c[c.length - 1][3]} There are other things that Thomas does. None of them is in the chest.`; return draw(); }
        const f = COSTUME.filter(x => x[2] && on.has(x[0])).length; el.innerHTML = ""; finish(el, own.size ? "At nine a colleague takes a photograph. You are standing in the middle. Everybody is looking at you, and you are looking at your watch." : f ? "At nine a colleague takes a photograph. You are standing at the edge, in things that belong to a case." : "At nine a colleague takes a photograph. You are standing at the edge, next to Kessler.", { file: f, own: own.size, knock: own.has("knock"), plain: !on.size && !own.size }, done); }; };
    draw();
  });
}

// ---------- 1992 · de vitrine: kaartjes met woorden die je kunt doorstrepen ----------
// cards: [{ id, obj, t: ["tekst", ["oud", "nieuw"], …] }] ; nieuw "" = alleen weg
function vitrine(done, cards) {
  let i = 0, struck = 0, max = 0; const per = {};
  shell({ k: "A former district office · room 9", h: "What it says on the cards", intro: "Frau Ahrens has laid everything out on a table and typed the cards. She has used the words from the files. ‘Read them, please,’ she says, ‘and correct them, if something is wrong.’", how: "Tap an underlined word to cross it out. Tap it again to leave it as it was.", go: "Pick up the pencil" }, el => {
    const draw = () => { const c = cards[i], st = new Set(); const parts = c.t.filter(Array.isArray).length;
      const card = () => { let k = 0; el.innerHTML = `<p class="note">${i + 1} of ${cards.length}</p><div class="kcase"><b>${esc(c.obj)}</b><p>${c.t.map(x => { if (!Array.isArray(x)) return esc(x); const n = k++, on = st.has(n); return `<button data-w="${n}" class="${on ? "x" : ""}">${esc(x[0])}</button>${on && x[1] ? `<em>${esc(x[1])}</em>` : ""}`; }).join("")}</p></div><button class="next" id="nx">${i + 1 < cards.length ? "Put it in the case" : "Close the case"}</button>`;
        el.querySelectorAll("[data-w]").forEach(b => b.onclick = () => { const n = +b.dataset.w; st.has(n) ? st.delete(n) : st.add(n); sfx.pencil(); card(); });
        $(el, "#nx").onclick = () => { struck += st.size; max += parts; per[c.id] = st.size; i++; if (i < cards.length) return draw(); el.innerHTML = ""; finish(el, struck === 0 ? "You give her back the pencil. The point is still sharp." : struck >= max ? "There is hardly a typed word left without a line through it. Under the lamp you can read both versions." : "Some cards have a line in them now, and some haven't. She reads them all once more.", { struck, max, per }, done); }; };
      card(); };
    draw();
  });
}

const GAMES = { volume, lipsi, island, skat, signals, score, dress, vitrine };
export const hasPlay = k => !!GAMES[k];
export function play(k, done, arg) { GAMES[k](o => { (S.kur = S.kur || {})[k] = o; done(o); }, arg); }
