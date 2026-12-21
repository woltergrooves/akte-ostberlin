// ===================== Spoor D · W6d · eigen tekeningen (SVG) voor de la: kaftje, ansichtkaart, insigne =====================
// Alles algemeen en zelf getekend: geen omslagen, figuren of logo's uit het echt.
const W = 120, H = 84;
const svg = (w, h, b) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${b}</svg>`;
const r = (x, y, w, h, f, o = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const c = (x, y, q, f, o = "") => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${o}/>`;
const p = (d, f, o = "") => `<path d="${d}" fill="${f}" ${o}/>`;
const wins = (x, y, n, m, dx, dy, w, h, f) => { let s = ""; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) s += r(x + i * dx, y + j * dy, w, h, f); return s; };
const TINT = { 1: ["#b9c4bd", "#d9d2b8"], 2: ["#7fb0d0", "#e6d9a8"], 3: ["#8fa9bd", "#d5cbb4"], 4: ["#3f8fd8", "#ffd9e6"] };
const SCENE = {
  allee: () => r(4, 26, 34, 40, "#cdbb95") + wins(8, 30, 5, 5, 6, 7, 3, 4, "#6c5f49") + r(82, 26, 34, 40, "#cdbb95") + wins(86, 30, 5, 5, 6, 7, 3, 4, "#6c5f49") + r(44, 16, 10, 50, "#d8c9a6") + r(66, 16, 10, 50, "#d8c9a6") + c(49, 15, 5, "#8d8a6a") + c(71, 15, 5, "#8d8a6a") + p("M40 84L56 60H64L80 84Z", "#8d8778"),
  gate: () => r(24, 28, 72, 9, "#cdb98c") + [26, 38, 50, 64, 76, 88].map(x => r(x, 37, 6, 28, "#c2ad7f")).join("") + r(22, 65, 76, 4, "#a89670") + r(50, 21, 20, 7, "#7d8f72") + p("M54 21l3-6 3 6 3-6 3 6z", "#5f7058"),
  bear: () => p("M10 66q20-26 44-20 30-10 56 20z", "#8d9599") + p("M44 48q4-12 18-11 6-6 12 0l4 7-7 3-3 12h-6l-1-7h-8l-1 7h-6z", "#f3efe2") + r(0, 66, 120, 18, "#5d8ea0"),
  boat: () => r(0, 52, 120, 32, "#5a8a9c") + p("M18 52h84l-8 12H28z", "#f2eee0") + r(36, 40, 44, 12, "#f8f4e6") + wins(40, 43, 6, 1, 7, 1, 4, 5, "#5a7a86") + r(58, 28, 7, 12, "#b8342a") + p("M22 40L60 24 98 40", "none", "stroke=\"#d8b23e\" stroke-width=\"1\""),
  tower: () => p("M57 70L59 26H61L63 70Z", "#d8d4c8") + c(60, 28, 7, "#b8bcc0") + c(58, 26, 2.2, "#f4f4f0") + r(59.4, 4, 1.4, 18, "#b8342a") + r(6, 54, 30, 16, "#a9a291") + r(84, 48, 28, 22, "#b5ad9a") + wins(87, 51, 5, 3, 5, 6, 3, 3, "#6c6757"),
  palast: () => r(10, 38, 100, 28, "#efeade") + r(16, 42, 88, 20, "#a8662c") + wins(16, 42, 11, 2, 8, 10, 7.2, 9, "#c88a48") + r(0, 66, 120, 18, "#b9b3a2"),
  clock: () => r(57, 44, 6, 26, "#8a8d90") + r(36, 30, 48, 14, "#c4c8ca") + wins(38, 32, 8, 1, 6, 1, 4.6, 10, "#5c666e") + p("M44 30Q60 6 76 30", "none", "stroke=\"#8a8d90\" stroke-width=\"1.4\"") + c(60, 18, 4, "#d8b23e") + r(28, 70, 64, 4, "#8d8778"),
  platte: () => [[6, 24, 32], [44, 16, 34], [84, 28, 30]].map(([x, y, w]) => r(x, y, w, 68 - y, "#cfc8b6") + wins(x + 3, y + 4, Math.floor((w - 4) / 6), Math.floor((62 - y) / 7), 6, 7, 4, 4, "#77705e")).join("") + r(80, 58, 1.4, 12, "#5d4a30") + c(80.6, 56, 4, "#6e8a4c"),
  bust: () => wins(4, 26, 2, 1, 84, 1, 28, 40, "#c9c2b0") + r(46, 54, 28, 14, "#8a5a3a") + p("M50 54q-3-20 10-22 14 1 11 14l3 4-4 2v4q-8 4-20-2z", "#7a4a2c") + r(74, 22, 20, 14, "#8a4a30") + r(74, 22, 1.4, 34, "#5a3a24"),
  houses: () => [["#d8a878", 4], ["#b8c49a", 34], ["#d8cc98", 64], ["#c89a92", 94]].map(([f, x]) => r(x, 22, 28, 46, f) + p(`M${x} 22h28l-4-7h-20z`, "#7a4a3a") + wins(x + 4, 28, 3, 4, 8, 9, 5, 6, "#f0ead8")).join("") + r(58, 48, 1.6, 22, "#2c2c28") + c(58.8, 46, 3, "#f0d880"),
  church: () => p("M48 30l6-26 6 26zM60 30l6-26 6 26z", "#6f8a78") + r(48, 30, 24, 38, "#a8573c") + p("M8 40l12-12 12 12v28H8zM88 40l12-12 12 12v28H88z", "#d8c49a") + wins(12, 44, 3, 3, 6, 8, 4, 5, "#6a5f4a") + wins(92, 44, 3, 3, 6, 8, 4, 5, "#6a5f4a") + r(57, 52, 6, 16, "#4a2c1c"),
  crumb: () => r(8, 30, 104, 36, "#c8c4ba") + p("M12 60q10-24 22-10t24-8 20 12 28-10", "none", "stroke=\"#e0509a\" stroke-width=\"6\"") + p("M14 38q14 10 30 0t34 4 28-6", "none", "stroke=\"#3a9ad8\" stroke-width=\"4\"") + `<ellipse cx="92" cy="22" rx="16" ry="13" fill="#ffffffaa" stroke="#fff"/>` + p("M84 24l5-8 9 2 3 8-9 4z", "#d870a8"),
};
export function cardArt(art, era) {
  const [a, b] = TINT[era] || TINT[2];
  return svg(W, H, `<defs><linearGradient id="g${era}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>` + r(0, 0, W, H, `url(#g${era})`) + r(0, 66, W, 18, era === 2 ? "#8fae62" : "#9a957f") + (SCENE[art] || SCENE.gate)() + r(1.5, 1.5, W - 3, H - 3, "none", "stroke=\"#fdfaf0\" stroke-width=\"3\""));
}
const EMB = {
  star: r(0, 24, 90, 76, "#1c2a4a") + c(66, 82, 14, "#7a8a9a") + p("M45 34l5 13h14l-11 8 4 14-12-9-12 9 4-14-11-8h14z", "#f4e6a0"),
  comet: r(0, 24, 90, 76, "#24324e") + c(58, 50, 8, "#f4e6a0") + p("M52 56L20 84 48 48z", "#f4d070", "opacity=\".8\""),
  steam: r(24, 60, 42, 16, "#3a3a38") + r(52, 44, 14, 18, "#3a3a38") + r(28, 48, 6, 13, "#3a3a38") + c(32, 80, 6, "#7a2a20") + c(56, 80, 6, "#7a2a20") + c(34, 38, 6, "#f0ece0", "opacity=\".8\"") + c(44, 32, 8, "#f0ece0", "opacity=\".6\""),
  saur: p("M14 78q8-26 28-24 6-22 16-22 10 0 12 7l-10 2q-4 14-6 20 14 6 20 17z", "#4a6a3a"),
  gondola: r(0, 70, 90, 30, "#3a7a8a") + p("M14 60q30 18 62 0l4-10-4 18q-32 16-60 0z", "#1e1c1a") + r(56, 36, 2, 28, "#6a4a2a"),
  mill: p("M36 84l5-34h10l5 34z", "#d8cdb0") + p("M46 50L24 30M46 50l22-20M46 50L26 72M46 50l22 22", "none", "stroke=\"#5a3a22\" stroke-width=\"4\""),
  elephant: p("M18 82V60q4-16 26-16 8-8 20-4 12 6 10 20l2 18h-6l-3-14-7 2v16h-8V70H34v12z", "#8a8d90"),
  palm: p("M42 86q4-24 2-40h5q2 20-1 40z", "#6a4a2a") + p("M46 46Q30 30 14 44q18-4 32 2Q50 26 74 34 56 36 46 46q18-2 26 14Q60 48 46 46z", "#3a7a3a"),
  sword: p("M20 82L66 34l4 4-46 48z", "#d8dce0") + r(24, 70, 14, 4, "#8a2a20", "transform=\"rotate(-46 31 72)\"") + c(60, 70, 10, "#c42a1f"),
  castle: r(20, 52, 50, 32, "#a89a80") + r(16, 40, 14, 44, "#98896e") + r(60, 40, 14, 44, "#98896e") + p("M14 40l9-14 9 14zM58 40l9-14 9 14z", "#8a3a2a") + r(40, 66, 10, 18, "#4a3622"),
};
const COV = ["#c8452e", "#2f6a8a", "#5a7a3a", "#b8862a", "#6a4a7a"];
export function coverArt(emb, n) {
  return svg(90, 120, r(0, 0, 90, 120, COV[n % COV.length]) + r(0, 24, 90, 76, "#e8dcb8") + (EMB[emb] || EMB.star) + r(0, 0, 90, 24, "#00000022") + `<text x="45" y="16" text-anchor="middle" font-size="8.5" font-weight="700" fill="#fff8e6" font-family="Georgia,serif" letter-spacing=".6">PICTURE PAPER</text><text x="82" y="113" text-anchor="end" font-size="10" fill="#fff8e6" font-family="Georgia,serif">${n}</text>`);
}
const B = {
  naw: c(40, 40, 27, "#b8862a") + c(40, 40, 22, "#2f5a8a") + r(24, 40, 32, 10, "#c8452e") + r(28, 30, 10, 10, "#c8452e") + r(42, 30, 10, 10, "#c8452e"),
  flame: c(40, 40, 28, "#f2ead2") + c(40, 40, 25, "#2a5aa0") + p("M40 18q14 14 8 26 6-3 5-9 8 18-13 23-21-5-13-23-1 6 5 9-6-12 8-26z", "#e8a020"),
  seven: c(40, 40, 28, "#d8b23e") + c(40, 40, 24, "#f2ead2") + p("M26 24h28v7L40 58h-9l13-26H26z", "#c42a1f"),
  flags: p("M12 22h26v22H12z", "#c42a1f") + p("M42 22h26v7H42z", "#1a1a18") + p("M42 29h26v8H42z", "#c42a1f") + p("M42 37h26v7H42z", "#e0b030") + p("M14 46h52l-6 16H20z", "#d8b23e"),
  book: c(40, 40, 28, "#c4c8ca") + c(40, 40, 24, "#2a5aa0") + p("M20 32q10-5 20 1 10-6 20-1v20q-10-5-20 1-10-6-20-1z", "#f4f0e2"),
  star: p("M40 10l8 20h22L52 43l7 22-19-13-19 13 7-22L10 30h22z", "#c42a1f", "stroke=\"#d8b23e\" stroke-width=\"2.5\""),
  wheel: c(40, 40, 28, "#d8b23e") + c(40, 40, 22, "#c42a1f") + [0, 45, 90, 135].map(a => r(37, 14, 6, 52, "#d8b23e", `transform="rotate(${a} 40 40)"`)).join("") + c(40, 40, 11, "#f2ead2"),
  shield: p("M16 14h48v28q-4 18-24 26-20-8-24-26z", "#6a1a2a", "stroke=\"#f2ead2\" stroke-width=\"3\"") + `<text x="40" y="50" text-anchor="middle" font-size="30" font-weight="700" fill="#f2ead2" font-family="Georgia,serif">D</text>`,
  orbit: c(40, 40, 28, "#1c2a4a") + c(40, 44, 11, "#4a8ab8") + `<ellipse cx="40" cy="42" rx="24" ry="9" fill="none" stroke="#e8e0c0" stroke-width="2" transform="rotate(-24 40 42)"/>` + c(60, 30, 3.4, "#e8b030"),
  house: r(14, 18, 52, 44, "#d8b23e", "rx=\"4\"") + r(18, 22, 44, 36, "#f6e6a8", "rx=\"3\"") + `<text x="40" y="50" text-anchor="middle" font-size="26" font-weight="700" fill="#7a5a14" font-family="Georgia,serif">12</text>`,
  bearshield: p("M16 12h48v30q-4 18-24 26-20-8-24-26z", "#f4f0e2", "stroke=\"#c42a1f\" stroke-width=\"3\"") + `<text x="40" y="38" text-anchor="middle" font-size="19" font-weight="700" fill="#1a1a18" font-family="Georgia,serif">750</text>` + r(24, 44, 32, 3, "#c42a1f"),
  dome: c(40, 40, 28, "#1c2a4a") + p("M18 52a22 22 0 0 1 44 0z", "#c4c8ca") + r(16, 52, 48, 5, "#8a8d90") + c(28, 24, 1.5, "#fff") + c(46, 18, 1.5, "#fff") + c(56, 28, 1.2, "#fff"),
  patch: c(40, 40, 29, "#e8e2d0", "stroke=\"#6a6a68\" stroke-width=\"2\" stroke-dasharray=\"4 3\"") + c(40, 40, 22, "#3a4a7a") + p("M26 52l22-24 4 4-22 24z", "#e8e2d0") + p("M44 48q12-2 12 8H36z", "#e8e2d0"),
};
export const badgeArt = a => svg(80, 80, B[a] || B.star);
