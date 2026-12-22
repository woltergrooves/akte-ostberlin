// ===================== Spoor C · W5b: KREUZBERG, DE MUUR VAN DE ANDERE KANT =====================
// Schematisch: een straat in de trant van de Oranienstraße (Altbau met winkels: groenteman, Kneipe, later een Imbiss),
// en aan de zuidkant de Muur langs de Bethaniendamm, van de westkant gezien: beschilderd (vanaf de jaren tachtig),
// een houten uitkijkplatform, en erachter de strook met lantaarns en een toren. Naar het westen de U-Bahn (Kottbusser Tor).
// v 2 = 1976 · 3 = 1987 · 5 = 1992 (de Muur is weg: een kale strook, drie losse platen, een vlooienmarkt).
// Ligt in de wijk-scène op x = KX. Feiten en spelvrijheid: BRONNEN.md → *Spoor C · W5b*.
import { kit } from "./kit3d.js";
import { crown } from "./boom.js";
export const KX = 2400;

export function buildKreuzberg(ctx, o) {
  const { THREE, mat, lam, box, cyl } = ctx, v = o.v, K = kit(ctx, KX, 1601 + v), { add, solid, flat, facade, block, sign, spot } = K, R = K.R, g = K.g;

  // ---------- grond ----------
  flat(mat(0x3e3d3a), 110, 6, 0, 0, 0.012);                                   // de straat
  flat(mat(0xaaa496), 110, 3.4, 0, -4.7, 0.02); flat(mat(0xaaa496), 110, 3.2, 0, 4.6, 0.02);   // stoepen
  for (let x = -52; x <= 52; x += 5) flat(mat(0xd8d4c8), 1.6, 0.1, x, 0, 0.03);

  // ---------- noordkant: Altbau met winkels ----------
  const walls = ["#8a7c66", "#9a8a70", "#7a705e", "#a0927a", "#857a68"];
  let x = -52; let i = 0;
  while (x < 50) { const w = 9 + R() * 5, h = 15 + R() * 4, m = facade(4, 5, { wall: walls[i % walls.length], frame: "#2e2a24", lit: 0.35, band: "rgba(0,0,0,.18)" }); block(w, h, 6, m, x + w / 2, -9.5); x += w + 0.05; i++; }
  // de groenteman
  sign(v === 2 ? "OBST · GEMÜSE" : "OBST GEMÜSE · MEYVE SEBZE", 6, 0.8, -14, 3.4, -6.45, 0, "#2a5a2a", "#f2ead2", "bold 46px Arial", 0.6);
  K.kraam(-14, -5.7, 5.4, 0.9, "fruit", 0x3a5a3a, 0x2f6a3a); spot.grocer = [-14, -3.6];
  // de Kneipe
  sign("ZUM GOLDENEN HAHN", 6, 0.7, 8, 3.4, -6.45, 0, "#3a1e14", "#e8c878", "bold 50px Arial", 0.9); spot.pub = [8, -3.6];
  // een kraakpand-spandoek in 1987
  if (v === 3) sign(["DIESES HAUS IST", "BESETZT"], 5, 1.6, -32, 7.5, -6.42, 0, "#e8e4d8", "#1c1c1c", "bold 64px Arial", 0.2);
  // de Imbiss (vanaf de jaren tachtig)
  if (v >= 3) { add(box(3, 2.6, 2.2, mat(0xd8d0bc), 30, 1.3, -5.2)); sign("IMBISS · DÖNER", 3.2, 0.5, 30, 2.9, -4.05, 0, "#b8261c", "#f2ead2", "bold 56px Arial", 0.9); solid(28.4, 31.6, -6.3, -4.1, 2.6); spot.kiosk = [30, -3.2]; }
  // U-Bahn Kottbusser Tor (west)
  spot.ubahn = K.ubahn(-46, -4.2, 0);
  K.lamp(-30, 6.1); K.lamp(-6, 6.1); K.lamp(18, 6.1); K.lamp(40, 6.1);
  K.tree(-22, 5.6); K.tree(2, 5.6); K.tree(34, 5.6);

  // ---------- zuidkant: de Muur, van de westkant gezien ----------
  if (v < 5) {
    const paint = K.tex(1024, 128, (c, W, H) => {
      c.fillStyle = "#c9c6bc"; c.fillRect(0, 0, W, H);
      for (let k = 0; k < 900; k++) { c.fillStyle = `rgba(0,0,0,${R() * 0.05})`; c.fillRect(R() * W, R() * H, 2 + R() * 6, 1 + R() * 3); }
      for (let px = 0; px < W; px += 1024 / 26) { c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(px, 0, 1.5, H); }   // de naden tussen de platen
      if (v === 2) {   // 1976: grauw, een paar losse woorden
        c.fillStyle = "#3a3a3a"; c.font = "bold 22px Arial"; [["WARUM?", 120, 80], ["K. + M.", 540, 96], ["1961", 820, 70]].forEach(([t, a, b]) => c.fillText(t, a, b));
      } else {         // 1987: van boven tot onder beschilderd, het meeste zonder betekenis
        const cols = ["#d8342a", "#2a6ad8", "#e8c82a", "#2aa858", "#e86ab8", "#1c1c1c", "#f2f2f2", "#e8882a"];
        for (let k = 0; k < 70; k++) { c.fillStyle = cols[k % cols.length]; c.globalAlpha = 0.55 + R() * 0.4; c.beginPath(); c.ellipse(R() * W, R() * H, 10 + R() * 50, 6 + R() * 26, R() * 3, 0, Math.PI * 2); c.fill(); }
        c.globalAlpha = 1; c.font = "bold 30px Arial";
        [["ICH BIN EIN BERLINER?", 40, 50], ["MAUER WEG", 380, 100], ["HALLO DRÜBEN", 610, 46], ["→ BETHANIEN", 860, 104]].forEach(([t, a, b], k) => { c.fillStyle = cols[(k * 3 + 1) % cols.length]; c.fillText(t, a, b); });
      }
    });
    paint.wrapS = THREE.RepeatWrapping; paint.repeat.set(4, 1);
    const wm = lam({ map: paint }), grey = mat(0xb4b0a6);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(108, 3.6, 0.3), [grey, grey, grey, grey, grey, wm]); wall.position.set(0, 1.8, 7.6); wall.castShadow = true; g.add(wall);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 108, 10), grey); pipe.rotation.z = Math.PI / 2; pipe.position.set(0, 3.7, 7.6); g.add(pipe);
    solid(-54, 54, 7.4, 7.9, 3.9);
    // het uitkijkplatform: hout, een trap, een reling (alleen 1987; spelvrijheid, zie BRONNEN)
    const wood = mat(0x7a5a3a);
    if (v === 3) {
    add(box(3, 0.2, 2.2, wood, 20, 3.3, 6.3)); [[18.6, 5.3], [21.4, 5.3], [18.6, 7.3], [21.4, 7.3]].forEach(([a, b]) => add(cyl(0.08, 0.08, 3.3, wood, a, 1.65, b, 6)));
    for (let s = 0; s < 8; s++) add(box(1.2, 0.08, 0.35, wood, 23.2, 0.4 + s * 0.4, 4.9 + s * 0.2, false));
    add(box(3, 0.9, 0.06, wood, 20, 3.85, 7.35, false));
    }
    sign(["ACHTUNG!", "SIE VERLASSEN JETZT", "DEN AMERIKANISCHEN SEKTOR"], 3.4, 1.3, -8, 2.1, 5.8, 0, "#f2ead2", "#1c1c1c", "bold 34px Arial", 0.1);
    spot.wall = [-2, 5.4]; if (v === 3) spot.platform = [22.6, 4.6];
    // erachter: de strook, lantaarns, een toren (alleen te zien, niet te betreden)
    flat(mat(0xc8b890), 108, 26, 0, 22, 0.01);
    for (let lx = -48; lx <= 48; lx += 12) { add(cyl(0.08, 0.1, 6, mat(0x6a6a62), lx, 3, 16, 6)); const lm = lam({ color: 0xfff0c0, emissive: 0xffe0a0, emissiveIntensity: 0 }); K.lit.push([lm, 1.2]); add(box(0.6, 0.25, 0.4, lm, lx, 6, 16)); }
    const tw = new THREE.Group(); tw.position.set(12, 0, 26); g.add(tw);
    tw.add(cyl(0.9, 0.9, 7, mat(0xa8a49a), 0, 3.5, 0, 10)); tw.add(cyl(1.5, 1.5, 1.8, mat(0x6a7078), 0, 7.9, 0, 10)); tw.add(cyl(1.6, 1.6, 0.2, mat(0x8a8a84), 0, 8.9, 0, 10));
    const back = new THREE.Mesh(new THREE.BoxGeometry(108, 3, 0.3), mat(0xe8e4da)); back.position.set(0, 1.5, 34); g.add(back);   // de hinterlandmuur, wit
  } else {
    // 1992: geen Muur meer, alleen een kale strook, drie losse platen en een vlooienmarkt
    flat(mat(0xb8a880), 108, 24, 0, 19, 0.012);
    const seg = mat(0xb8b4aa); [[-30, 9, 0.2], [-27.2, 9.3, -0.1], [36, 12, 0.6]].forEach(([a, b, r]) => { const s = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3.6, 0.3), seg); s.position.set(a, 1.8, b); s.rotation.y = r; g.add(s); solid(a - 0.7, a + 0.7, b - 0.4, b + 0.4, 3.6); });
    const cloth = [0x8a3a3a, 0x3a5a8a, 0x6a7a3a, 0x9a7a3a];
    for (let k = 0; k < 6; k++) K.kraam(-10 + k * 4, 11, 2.2, 0.95, "van alles", cloth[k % 4], k % 3 === 1 ? 0xc8c0a8 : null);
    for (let k = 0; k < 46; k++) { const a = -50 + R() * 100, b = 8.5 + R() * 22; if (b < 13 && a > -13 && a < 13) continue; const c = crown(0.16 + R() * 0.2, k); c.scale.y *= 0.8; c.position.set(a, 0.08, b); g.add(c); }   // onkruid op de strook
    [[-20, 24], [22, 26], [44, 20], [-44, 22]].forEach(([a, b]) => K.tree(a, b)); for (let k = 0; k < 9; k++) block(11.4, 13 + (k * 5 % 4), 6, facade(5, 4, { wall: walls[k % 5], frame: "#2e2a24", lit: 0.35 }), -46 + k * 11.5, 36);
    spot.wall = [-28.6, 7.6]; spot.market = [0, 9.2];
  }

  K.walkers([[-40, 4.6], [-20, 4.6], [0, 4.4], [20, -4.4], [36, -4.6], [-10, -4.6], ...(v === 5 ? [[-4, 13], [10, 14]] : [])], v === 2 ? 9 : 13);
  if (v === 3) K.fig(3, -28, -4.2, 0.6, ["fig_punk"]);
  return K.done({ v, key: JSON.stringify(o) });
}
