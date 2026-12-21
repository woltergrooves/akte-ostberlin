// ===================== Vrije tijd, interactief (wens Sam, 6 dec) =====================
// Kino: een echte (korte) film om naar te kijken. Planetarium: sterrenshow. Kegelbahn: zelf gooien.
// Konnopke en Dynamo: afluisteren (tik op de zin die ertoe doet). Alles op één canvas in het kaartje.
// Filmteksten zijn eigen samenvattingen in ondertitels, geen dialogen uit de films.

export const FILM_REELS = {
  1961: ["Der Fall Gleiwitz", [
    ["radio", "August 1939. A radio station on the German–Polish border."],
    ["coats", "Men in civilian coats arrive at night. They are not Poles."],
    ["mic", "A short speech in bad Polish goes out on the air."],
    ["coats", "They leave a dead man behind, as ‘evidence’."],
    ["march", "The next morning, the war begins."]]],
  1962: ["Königskinder", [
    ["lovers", "Berlin, the early thirties. Two young people who belong together."],
    ["march", "He is a communist. The streets turn brown."],
    ["bars", "Prison. Then a punishment battalion in the East."],
    ["front", "Across the line: a chance to change sides."],
    ["window", "In Berlin, she waits for news."]]],
  1976: ["an Indianerfilm with Gojko Mitić", [
    ["riders", "The prairie. Riders on a ridge, against the sun."],
    ["wagons", "Settlers with wagons, and soldiers behind them."],
    ["camp", "The chief speaks for peace. The treaty is written in English."],
    ["riders", "The treaty is broken before the ink is dry."],
    ["sunset", "He rides on. The children in the stalls cheer anyway."]]],
  1977: ["Mama, ich lebe", [
    ["front", "1944. Four German soldiers on the Soviet side of the front."],
    ["coats", "In Red Army coats, among the people they were fighting."],
    ["snow", "They are sent back across the line, as scouts."],
    ["front", "One of them hesitates at the wire."],
    ["window", "A letter home: four words."]]],
  1983: ["Insel der Schwäne", [
    ["field", "A boy and a lake in the countryside."],
    ["platte", "Then Marzahn: concrete, mud, a new flat on the ninth floor."],
    ["platte", "The playground is a building site. The caretaker has the keys."],
    ["field", "He wants his lake back."]]],
  1984: ["Erscheinen Pflicht", [
    ["rally", "A rally. Attendance compulsory."],
    ["window", "A functionary's daughter, after her father's death."],
    ["platte", "She starts to look properly at the town she lives in."],
    ["rally", "And at the people who march past."]]],
  1985: ["Ete und Ali", [
    ["road", "Two lads just out of the army. A borrowed motorbike."],
    ["field", "A village that does not want them back."],
    ["road", "A wife who has moved on. A friend who hasn't."]]],
  1986: ["Das Haus am Fluß", [
    ["lake", "1942. A house on a river, a family of women."],
    ["window", "Little to eat, and someone always watching."],
    ["lake", "Who betrays whom, when there is nothing left?"]]],
  1987: ["Die Alleinseglerin", [
    ["lake", "A single mother inherits an old sailing boat."],
    ["platte", "Everyone tells her to sell it."],
    ["lake", "She doesn't."]]],
  1988: ["Einer trage des anderen Last", [
    ["room", "1950. A sanatorium. Two beds in one room."],
    ["room", "A young People's Police officer and a vicar."],
    ["window", "They argue about God and the Party."],
    ["room", "Slowly, they stop hating each other."]]],
};
FILM_REELS[1989] = FILM_REELS[1988];
export const STAR_SHOW = ["Zeiss-Großplanetarium", [
  ["stars", "The lights go down. The dome becomes the sky over Berlin."],
  ["stars", "The Great Bear, the Pole Star. Sailors used them to find their way home."],
  ["orbit", "In 1978 Sigmund Jähn of the GDR flew in space. The voice says so twice."],
  ["stars", "No lamp-posts, no searchlights. No Wall up there."]]];

const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

// ---------- de film ----------
// host = element in het kaartje; done() na de laatste scène of na 'Leave'
export function playFilm(host, reel, opt, done) {
  const [title, shots] = reel;
  host.innerHTML = `<div class="film"><canvas width="360" height="220"></canvas><div class="sub"></div><div class="fbtn">${opt.audience ? '<button class="ghost" id="aud">Look at the audience</button>' : ""}<button class="ghost" id="skip">Leave</button></div></div>`;
  const cv = host.querySelector("canvas"), g = cv.getContext("2d"), subEl = host.querySelector(".sub");
  const W = cv.width, H = cv.height, SHOT = 3.6, total = 2.4 + shots.length * SHOT + 1.6;
  let t0 = performance.now(), raf = 0, over = false, seen = 0;
  const finish = () => { if (over) return; over = true; cancelAnimationFrame(raf); done(seen); };
  host.querySelector("#skip").onclick = finish;
  const ab = host.querySelector("#aud"); if (ab) ab.onclick = () => { seen++; ab.disabled = true; ab.textContent = "You glance along the rows…"; opt.audience(); };
  const sil = "#0d0c0a";
  const person = (x, y, s, hat) => { g.fillStyle = sil; g.beginPath(); g.arc(x, y - 30 * s, 6 * s, 0, 7); g.fill(); g.fillRect(x - 7 * s, y - 24 * s, 14 * s, 24 * s); g.fillRect(x - 5 * s, y, 4 * s, 14 * s); g.fillRect(x + 1 * s, y, 4 * s, 14 * s); if (hat) g.fillRect(x - 9 * s, y - 37 * s, 18 * s, 3 * s); };
  const horse = (x, y, s) => { g.fillStyle = sil; g.fillRect(x - 16 * s, y - 14 * s, 30 * s, 12 * s); g.fillRect(x + 10 * s, y - 24 * s, 7 * s, 14 * s); g.fillRect(x - 14 * s, y - 2 * s, 3 * s, 12 * s); g.fillRect(x + 9 * s, y - 2 * s, 3 * s, 12 * s); person(x - 2 * s, y - 14 * s, s * 0.7); };
  const SC = {
    radio(p) { sky("#1b2230", "#3a4256"); ground("#14161a", 170); g.fillStyle = sil; for (let i = 0; i < 9; i++) { g.fillRect(200 + p * 30 - i * 2, 40 + i * 14, 4 + i * 4, 3); } g.fillRect(212 + p * 30, 40, 4, 132); g.strokeStyle = "rgba(255,240,200,.4)"; for (let r = 1; r < 4; r++) { g.beginPath(); g.arc(214 + p * 30, 40, r * 12 + (p * 40 % 12), -2.6, -0.5); g.stroke(); } },
    coats(p) { sky("#20201e", "#3c3a34"); ground("#191815", 175); for (let i = 0; i < 4; i++) person(80 + i * 50 + p * 40, 168, 1.3, true); },
    mic(p) { sky("#2a241a", "#4a3e2a"); g.fillStyle = "#6a5a3a"; g.fillRect(0, 150, W, 70); g.fillStyle = sil; g.fillRect(170, 90, 6, 70); g.beginPath(); g.arc(173, 86, 12, 0, 7); g.fill(); person(130 - p * 10, 170, 1.6, true); },
    march(p) { sky("#26221c", "#4a4234"); ground("#1a1814", 165); for (let i = 0; i < 8; i++) person(((i * 45 + p * 120) % (W + 60)) - 30, 162 + (i % 2) * 6, 1.1, true); g.fillStyle = "#5a1a14"; g.fillRect(60 + p * 60, 70, 34, 22); },
    lovers(p) { sky("#1a1c26", "#30344a"); ground("#121318", 172); g.fillStyle = "#e8d8a0"; g.beginPath(); g.arc(250, 60, 9, 0, 7); g.fill(); g.fillStyle = sil; g.fillRect(250, 66, 3, 110); person(150 + p * 8, 168, 1.4); person(176 - p * 8, 168, 1.3); },
    bars(p) { sky("#1e1e1e", "#2e2e2c"); g.fillStyle = "#3a3a38"; g.fillRect(100, 40, 160, 120); g.fillStyle = "#cfc7b0"; g.fillRect(110, 50, 140, 100); g.fillStyle = sil; for (let i = 0; i < 7; i++) g.fillRect(116 + i * 21, 50, 5, 100); person(180 + p * 10, 190, 1.2); },
    front(p) { sky("#2a2620", "#55493a"); ground("#1d1a15", 160); g.fillStyle = sil; for (let x = 0; x < W; x += 18) g.fillRect(x, 150 + Math.sin(x) * 3, 12, 3); g.fillStyle = "rgba(255,220,150," + (0.6 + Math.sin(p * 20) * 0.3) + ")"; g.beginPath(); g.arc(80 + p * 200, 40 + p * 10, 4, 0, 7); g.fill(); person(200, 168, 1.2, true); person(240, 172, 1.1, true); },
    window(p) { sky("#2c2a26", "#3e3a34"); g.fillStyle = "#c9c2ae"; g.fillRect(140, 40, 90, 110); g.fillStyle = sil; g.fillRect(183, 40, 4, 110); g.fillRect(140, 93, 90, 4); person(110, 180, 1.6 + p * 0.1); },
    riders(p) { sky("#e0a050", "#7a3a20"); ground("#3a2412", 160); for (let i = 0; i < 4; i++) horse(40 + i * 70 + p * 60, 160, 1.1); },
    wagons(p) { sky("#c8a060", "#6a4a2a"); ground("#3a2a18", 165); g.fillStyle = sil; for (let i = 0; i < 3; i++) { const x = 40 + i * 110 - p * 50; g.fillRect(x, 130, 60, 22); g.beginPath(); g.arc(x + 30, 130, 30, Math.PI, 0); g.fill(); g.beginPath(); g.arc(x + 10, 156, 8, 0, 7); g.arc(x + 50, 156, 8, 0, 7); g.fill(); } },
    camp(p) { sky("#402a1a", "#1a120c"); ground("#120c08", 170); g.fillStyle = sil; g.beginPath(); g.moveTo(80, 170); g.lineTo(120, 90); g.lineTo(160, 170); g.fill(); g.fillStyle = `rgba(255,${140 + Math.sin(p * 40) * 40},60,.9)`; g.beginPath(); g.arc(220, 165, 10 + Math.sin(p * 50) * 2, 0, 7); g.fill(); person(260, 172, 1.3); person(185, 172, 1.2); },
    sunset(p) { sky("#f0b060", "#a04020"); g.fillStyle = "#f8e0a0"; g.beginPath(); g.arc(180, 150 + p * 20, 30, 0, 7); g.fill(); ground("#2a160a", 160); horse(80 + p * 160, 160, 1.3); },
    snow(p) { sky("#cfd4d8", "#9aa2a8"); ground("#e8ecee", 165); g.fillStyle = "#fff"; for (let i = 0; i < 60; i++) g.fillRect((i * 53 + p * 30) % W, (i * 37 + p * 160) % H, 2, 2); person(150 + p * 40, 168, 1.2, true); person(190 + p * 40, 170, 1.1, true); },
    field(p) { sky("#a8c0d0", "#d8e0c8"); ground("#6a7a3a", 150); g.fillStyle = "#5a7a9a"; g.fillRect(40, 150, 180, 16); person(250 - p * 30, 168, 1.0); },
    platte(p) { sky("#9aa0a4", "#c0c2bc"); ground("#5a5650", 175); for (let i = 0; i < 4; i++) { const x = 20 + i * 90 - p * 30; g.fillStyle = "#b8b4a8"; g.fillRect(x, 50, 70, 125); g.fillStyle = "#5a5a58"; for (let r = 0; r < 9; r++) for (let c = 0; c < 5; c++) g.fillRect(x + 6 + c * 13, 56 + r * 13, 8, 6); } person(160, 190, 0.9); },
    rally(p) { sky("#b0b4b8", "#d0ccc0"); ground("#6a645a", 160); for (let i = 0; i < 12; i++) person(((i * 32 + p * 60) % (W + 40)) - 20, 175 + (i % 3) * 4, 0.9); g.fillStyle = "#2f5aa8"; for (let i = 0; i < 4; i++) g.fillRect(40 + i * 90 + p * 30, 90, 24, 16); },
    road(p) { sky("#a8b8c8", "#d8d0b0"); ground("#7a7a5a", 140); g.fillStyle = "#4a4a44"; g.beginPath(); g.moveTo(150, 140); g.lineTo(210, 140); g.lineTo(320, H); g.lineTo(40, H); g.fill(); const x = 180 + Math.sin(p * 6) * 10, y = 150 + p * 40, s = 0.6 + p * 0.8; g.fillStyle = sil; g.beginPath(); g.arc(x - 10 * s, y + 10 * s, 6 * s, 0, 7); g.arc(x + 10 * s, y + 10 * s, 6 * s, 0, 7); g.fill(); person(x - 3 * s, y + 4 * s, 0.6 * s); person(x + 5 * s, y + 4 * s, 0.6 * s); },
    lake(p) { sky("#b8c4c8", "#e0dcc8"); g.fillStyle = "#5a7a8a"; g.fillRect(0, 130, W, 90); g.strokeStyle = "rgba(255,255,255,.25)"; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo((i * 47 + p * 40) % W, 150 + i * 8); g.lineTo((i * 47 + p * 40) % W + 30, 150 + i * 8); g.stroke(); } g.fillStyle = sil; const x = 120 + p * 80; g.beginPath(); g.moveTo(x, 140); g.lineTo(x + 50, 140); g.lineTo(x + 40, 150); g.lineTo(x + 8, 150); g.fill(); g.beginPath(); g.moveTo(x + 24, 140); g.lineTo(x + 24, 80); g.lineTo(x + 50, 136); g.fill(); },
    room(p) { sky("#cfc8b4", "#b8b0a0"); g.fillStyle = "#8a8070"; g.fillRect(0, 150, W, 70); g.fillStyle = "#e8e4d8"; g.fillRect(50, 130, 100, 20); g.fillRect(210, 130, 100, 20); g.fillStyle = sil; g.fillRect(50, 150, 4, 20); g.fillRect(146, 150, 4, 20); g.fillRect(210, 150, 4, 20); g.fillRect(306, 150, 4, 20); person(110 + p * 10, 132, 0.9); person(255 - p * 10, 132, 0.9, true); },
    stars(p) { g.fillStyle = "#05070d"; g.fillRect(0, 0, W, H); for (let i = 0; i < 140; i++) { const a = i * 2.399 + p * 0.4, r = (i * 7919 % 170); const x = 180 + Math.cos(a) * r, y = 200 + Math.sin(a) * r * 0.9; g.fillStyle = `rgba(255,255,240,${0.3 + (i % 5) / 7})`; g.fillRect(x, y, i % 9 ? 1 : 2, i % 9 ? 1 : 2); } g.fillStyle = "#0d0c0a"; g.beginPath(); g.ellipse(180, 240, 220, 50, 0, 0, 7); g.fill(); },
    // spoor D · W6c: drie scènes erbij (stad bij nacht, dansen, bouwplaats met kranen)
    city(p) { sky("#10131c", "#2a2e3e"); ground("#0d0e12", 180); for (let i = 0; i < 9; i++) { const x = i * 44 - p * 30, h = 60 + (i * 37 % 70); g.fillStyle = sil; g.fillRect(x, 180 - h, 36, h); g.fillStyle = "rgba(255,220,140,.7)"; for (let r = 0; r < h / 12 - 1; r++) for (let c = 0; c < 3; c++) if ((i + r * 3 + c) % 4) g.fillRect(x + 4 + c * 11, 186 - h + r * 12, 5, 4); } person(150 + p * 40, 200, 1.1); },
    dance(p) { sky("#2a1a20", "#4a2a2a"); g.fillStyle = "#5a3a2a"; g.fillRect(0, 160, W, 60); g.fillStyle = "rgba(255,210,150,.35)"; g.beginPath(); g.arc(180, 60, 50, 0, 7); g.fill(); const a = Math.sin(p * 9) * 10; person(160 + a, 172 - Math.abs(Math.sin(p * 9)) * 18 * p, 1.4); person(200 - a, 172, 1.5); for (let i = 0; i < 5; i++) person(30 + i * 70, 178, 0.8); },
    crane(p) { sky("#9aa4aa", "#c8c4b4"); ground("#6a6052", 170); g.fillStyle = sil; [[90, 40], [250, 60]].forEach(([x, y], k) => { g.fillRect(x, y, 6, 170 - y); const sw = Math.sin(p * 2 + k) * 0.3; g.save(); g.translate(x + 3, y); g.rotate(sw); g.fillRect(-60, -3, 140, 5); g.fillRect(70, 0, 2, 40); g.restore(); }); g.fillStyle = "#8a7a62"; g.fillRect(140, 120, 70, 50); for (let i = 0; i < 4; i++) person(130 + i * 30 + p * 10, 172, 0.9, true); },
    orbit(p) { g.fillStyle = "#05070d"; g.fillRect(0, 0, W, H); g.fillStyle = "#2a5a8a"; g.beginPath(); g.arc(180, 300, 180, 0, 7); g.fill(); g.strokeStyle = "rgba(255,255,255,.3)"; g.beginPath(); g.ellipse(180, 160, 150, 40, 0, 0, 7); g.stroke(); const a = p * 6.28; g.fillStyle = "#eee"; g.fillRect(180 + Math.cos(a) * 150 - 3, 160 + Math.sin(a) * 40 - 2, 6, 4); },
  };
  function sky(a, b) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  function ground(c, y) { g.fillStyle = c; g.fillRect(0, y, W, H - y); }
  const bw = opt.color ? 0 : 1;
  function frame(now) {
    const t = (now - t0) / 1000;
    g.save();
    if (t < 2.4) { g.fillStyle = "#000"; g.fillRect(0, 0, W, H); g.fillStyle = "#e8e0c8"; g.textAlign = "center"; g.font = "600 13px Oswald, sans-serif"; g.fillText(opt.studio || "DEFA", W / 2, H / 2 - 14); g.font = "italic 22px 'EB Garamond', serif"; g.fillText(title, W / 2, H / 2 + 16); subEl.textContent = ""; }
    else if (t < 2.4 + shots.length * SHOT) {
      const i = Math.floor((t - 2.4) / SHOT), p = ease(((t - 2.4) % SHOT) / SHOT);
      (SC[shots[i][0]] || SC.window)(p); subEl.textContent = shots[i][1];
      const f = ((t - 2.4) % SHOT); if (f < 0.25 || f > SHOT - 0.25) { g.fillStyle = `rgba(0,0,0,${1 - Math.min(f, SHOT - f) / 0.25})`; g.fillRect(0, 0, W, H); }
    } else { g.fillStyle = "#000"; g.fillRect(0, 0, W, H); g.fillStyle = "#e8e0c8"; g.textAlign = "center"; g.font = "italic 26px 'EB Garamond', serif"; g.fillText("Ende", W / 2, H / 2); subEl.textContent = ""; }
    g.restore();
    // filmkorrel, krassen, flikkering; zwart-wit voor de oude films
    if (bw) { const d = g.getImageData(0, 0, W, H), a = d.data; for (let k = 0; k < a.length; k += 4) { const v = a[k] * 0.3 + a[k + 1] * 0.59 + a[k + 2] * 0.11; a[k] = a[k + 1] = a[k + 2] = v; } g.putImageData(d, 0, 0); }
    g.fillStyle = `rgba(255,250,230,${0.03 + Math.random() * 0.04})`; g.fillRect(0, 0, W, H);
    for (let k = 0; k < 80; k++) { g.fillStyle = Math.random() < 0.5 ? "rgba(0,0,0,.25)" : "rgba(255,255,255,.18)"; g.fillRect(Math.random() * W, Math.random() * H, 1, 1); }
    if (Math.random() < 0.15) { g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(Math.random() * W, 0, 1, H); }
    if (t >= total) return finish();
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  return { stop: finish };
}

// ---------- kegelen: drie worpen, tik als de bal goed staat ----------
export function bowlGame(host, done) {
  host.innerHTML = `<div class="film bowl"><canvas width="240" height="300"></canvas><div class="sub">Tap to throw. Three balls, all nine skittles each time.</div><div class="fbtn"><button class="ghost" id="throw">Throw</button></div></div>`;
  const cv = host.querySelector("canvas"), g = cv.getContext("2d"), W = cv.width, H = cv.height;
  const pins0 = []; [[0], [-1, 1], [-2, 0, 2], [-1, 1], [0]].forEach((row, r) => row.forEach(c => pins0.push({ x: W / 2 + c * 16, y: 40 + r * 16, up: true })));
  let pins = pins0.map(p => ({ ...p })), ball = null, t0 = performance.now(), n = 0, score = 0, raf = 0, wait = 0, over = false;
  const subEl = host.querySelector(".sub"), btn = host.querySelector("#throw");
  const aimX = t => W / 2 + Math.sin(t * 2.6) * (W / 2 - 34);
  const thr = () => { if (ball || over || wait) return; ball = { x: aimX((performance.now() - t0) / 1000), y: H - 30, curve: (Math.random() - 0.5) * 30 }; };
  btn.onclick = thr; cv.onclick = thr;
  function frame(now) {
    const t = (now - t0) / 1000;
    g.fillStyle = "#3a2a1a"; g.fillRect(0, 0, W, H); g.fillStyle = "#c8a46a"; g.fillRect(30, 0, W - 60, H); g.fillStyle = "#2a1e12"; g.fillRect(20, 0, 10, H); g.fillRect(W - 30, 0, 10, H);
    pins.forEach(p => { g.fillStyle = p.up ? "#f2ecdc" : "rgba(120,100,70,.5)"; if (p.up) { g.beginPath(); g.arc(p.x, p.y, 5, 0, 7); g.fill(); g.fillStyle = "#b8231a"; g.fillRect(p.x - 4, p.y - 1, 8, 2); } else g.fillRect(p.x - 7, p.y - 2, 14, 4); });
    if (ball) {
      ball.y -= 5.5; ball.x += ball.curve * 0.004 * (H - ball.y) / 10;
      pins.forEach(p => { if (p.up && Math.hypot(p.x - ball.x, p.y - ball.y) < 13) { p.up = false; pins.forEach(q => { if (q.up && Math.hypot(q.x - p.x, q.y - p.y) < 20 && Math.random() < 0.55) q.up = false; }); } });
      g.fillStyle = "#1a1a1a"; g.beginPath(); g.arc(ball.x, ball.y, 9, 0, 7); g.fill();
      if (ball.y < 10 || ball.x < 30 || ball.x > W - 30) { const k = pins.filter(p => !p.up).length; score += k; n++; subEl.textContent = `Ball ${n}: ${k === 9 ? "Alle Neune!" : k + " down"} · total ${score}`; ball = null; wait = 1; setTimeout(() => { wait = 0; pins = pins0.map(p => ({ ...p })); if (n >= 3) { over = true; done(score); } }, 1100); }
    } else if (!wait) { const x = aimX(t); g.fillStyle = "#1a1a1a"; g.beginPath(); g.arc(x, H - 30, 9, 0, 7); g.fill(); g.strokeStyle = "rgba(0,0,0,.25)"; g.setLineDash([4, 6]); g.beginPath(); g.moveTo(x, H - 40); g.lineTo(x, 60); g.stroke(); g.setLineDash([]); }
    if (!over) raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
}

// ---------- afluisteren: zinnen komen voorbij, tik op wat ertoe doet ----------
// lines = [{ t, hit }]; done(aantal goed, aantal fout)
export function eavesdrop(host, intro, lines, done) {
  host.innerHTML = `<div class="film listen"><div class="sub">${intro}</div><div class="voices"></div><div class="fbtn"><button class="ghost" id="skip">Stop listening</button></div></div>`;
  const box = host.querySelector(".voices"); let i = 0, good = 0, bad = 0, over = false, tm = 0;
  const end = () => { if (over) return; over = true; clearTimeout(tm); done(good, bad); };
  host.querySelector("#skip").onclick = end;
  const next = () => {
    if (over) return; if (i >= lines.length) { tm = setTimeout(end, 900); return; }
    const L = lines[i++], b = document.createElement("button"); b.className = "voice"; b.textContent = L.t; b.style.marginLeft = (i % 3) * 14 + "px";
    b.onclick = () => { if (b.dataset.done) return; b.dataset.done = 1; if (L.hit) { good++; b.classList.add("good"); } else { bad++; b.classList.add("bad"); } };
    box.appendChild(b); setTimeout(() => b.classList.add("fade"), 2600); setTimeout(() => b.remove(), 3400);
    tm = setTimeout(next, 1500);
  };
  next();
}
