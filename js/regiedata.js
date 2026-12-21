// ===================== R1 · opstellingen, houdingen en rekwisieten voor de regie (regie.js) =====================
// WAYS: hoe iemand staat en beweegt (op castlid uit faces.js). stance = houding (STANCE), acts = gebaren uit ACTS, slow = zuinig met
// gebaren, shy = hoe vaak de blik wegglijdt, mood = wat er altijd in het gezicht zit.
export const WAYS = {
  you: { stance: "pocket", acts: ["open", "nod", "openL"], slow: 1.5, shy: 0.2 },
  thomas: { stance: "open", acts: ["both", "neck", "open", "brow", "both"], slow: 0.7, shy: 0.3, mood: { sad: 0.15 } },
  thomasBag: { stance: "strap", acts: ["openL", "neck", "openL", "lean"], slow: 0.9, shy: 0.35, mood: { sad: 0.2, up: 0.1 } },
  gerd: { stance: "pocket", acts: ["shrug", "openL", "nod"], slow: 1.6, shy: 0.18, tilt: 0.03 },
  kessler: { stance: "back", acts: ["nod", "chin", "lean"], slow: 2.1, shy: 0.03, mood: { frown: 0.22 } },
  fuchs: { stance: "fold", acts: ["chop", "open", "nod"], slow: 1.2, shy: 0.02, mood: { smile: 0.2 } },
  katrin: { stance: "cross", acts: ["open", "nod", "back"], slow: 1.3, shy: 0.14, mood: { frown: 0.08 } },
  pohl: { stance: "back", acts: ["point", "nod", "chin"], slow: 1.4, shy: 0.06, mood: { up: 0.25 } },
  jens: { stance: "open", acts: ["shrug", "no", "nod"], shy: 0.35 },
  luedke: { stance: "hip", acts: ["shrug", "both", "neck"], mood: { smile: 0.2 } },
  doerre: { stance: "back", acts: ["point", "chop"], mood: { frown: 0.3 } },
  matthes: { stance: "fold", acts: ["chop", "open", "point"] },
  kleist: { stance: "open", acts: ["nod", "neck", "open"], shy: 0.3, mood: { up: 0.15 } },
  wenzel: { stance: "pocket", acts: ["shrug", "open"], slow: 1.6, mood: { smile: 0.18 } },
  brauer: { stance: "back", acts: ["lean", "nod"], slow: 2, mood: { frown: 0.15 } },
  herta: { stance: "hip", acts: ["point", "shrug", "no"], mood: { frown: 0.15 } },
  riedel: { stance: "fold", acts: ["chest", "no", "nod"], slow: 1.5, mood: { sad: 0.3 } },
  grab: { stance: "fold", acts: ["point", "nod", "lean"] },
  mundt: { stance: "back", acts: ["shrug", "chin"], slow: 1.6 },
  krautz: { stance: "hip", acts: ["point", "both", "chop"], mood: { smile: 0.25 } },
  liebig: { stance: "cross", acts: ["nod", "back"], slow: 1.8 },
  hoa: { stance: "fold", acts: ["nod", "open"], slow: 1.6, shy: 0.25 },
  wendland: { stance: "fold", acts: ["both", "chest", "shrug"], slow: 0.8 },
  hanke: { stance: "pocket", acts: ["shrug", "nod"], shy: 0.3 },
  heider: { stance: "cross", acts: ["both", "chin", "shrug"], slow: 0.9, mood: { up: 0.2 } },
  gisela: { stance: "fold", acts: ["nod", "chest"], slow: 1.4, mood: { sad: 0.2 } },
};
// SETS: opstelling per soort ruimte (meters, kamer rond 0,0; voorkant = +z). cast = [x, z], you = [x, z], sit = zittend, side = kant van de camera
export const SETS = {
  room: { cast: [[0.2, -0.9], [-0.8, -0.8], [1.0, -0.7]], you: [0.05, 0.55], side: 1 },
  flat: { cast: [[0.62, -0.75], [-0.75, -0.72], [1.35, 0.1]], you: [0.95, 0.95], side: 1 },
  stairs: { cast: [[-0.35, -0.95], [-1.15, -1.2], [-1.4, -0.2]], you: [-0.55, 0.45], side: 1 },
  kw: { cast: [[-0.85, -0.2]], you: [0.85, -0.2], sit: true, side: 1 },
  cafe: { cast: [[0.1, -0.35], [-0.6, -0.6], [0.8, -0.5]], you: [0.35, 0.85], keep: true, side: 1 },
  kneipe: { cast: [[0.1, -0.35], [-0.6, -0.6], [0.8, -0.5]], you: [0.35, 0.85], keep: true, side: 1 },
  office: { cast: [[0.15, -1.3], [-0.6, -1.32], [0.85, -1.3]], you: [0.35, 0.05], side: 1 },
};
// SPOTS: vaste opstelling op een plek in de wijk (als er geen eigen STAGE-opstelling is): c = midden, you, at = plekken op volgorde
export const SPOTS = [
  { c: [-17.6, 4.0], you: [-19.15, 1.3], cast: [[-18.3, 1.0], [-18.05, 1.75], [-18.95, 0.3]], side: -1 },   // Kollwitzplatz (tussen kiosk en monument)
];
// STAGE: vaste opstelling per gesprek (sleutel in TALKS). start = wie er vanaf het begin staat, at = plek per castlid,
// xz/dir = plek en kijkrichting op straat
export const STAGE = {
  // --- Akte I · de eerste tien minuten ---
  // Bernauer Straße: jij en Thomas op straat tegenover de voordeur; de man in de lichte jas komt later naast je staan
  line61: { build: "line61", you: [-26.35, 23.75], at: { thomas: [-27.3, 23.6], coat: [-25.62, 23.32] }, side: -1, start: ["thomas"], order: ["thomas", "coat"], exitTo: { thomas: [-27.9, 21.72, 0.5, 1.5, "cross"] }, extraCast: { coat: { n: "Man in a light coat", fig: "fig_stasi", tint: "coat" } } },
  midnight61: { dark: 0.32, key: 1.05, props: { thomas: "rucksack" }, ways: { thomas: "thomasBag" }, start: ["thomas"], order: ["thomas", "pohl"] },
};
// rekwisieten aan een figuur
export const PROPS = {
  rucksack: (T, A) => { const b = A.f.getObjectByName("Chest"); if (!b) return; const m = c => new T.MeshLambertMaterial({ color: c, flatShading: true }), g = new T.Group();
    g.add(new T.Mesh(new T.BoxGeometry(0.34, 0.42, 0.19), m(0x5d5a3c)), new T.Mesh(new T.BoxGeometry(0.35, 0.13, 0.2), m(0x4a4830))); g.children[1].position.y = 0.17; const roll = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 0.36, 8), m(0x6a6458)); roll.rotation.z = Math.PI / 2; roll.position.set(0, 0.27, 0); g.add(roll);
    [-0.1, 0.1].forEach(x => { const s = new T.Mesh(new T.BoxGeometry(0.035, 0.4, 0.012), m(0x3a3020)); s.position.set(x, 0.05, 0.36); g.add(s); });
    A.f.updateMatrixWorld(true); const q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3(); b.matrixWorld.decompose(p, q, s); g.position.set(0, 0, 0); g.quaternion.copy(q).invert(); g.scale.setScalar(1 / s.x); const off = new T.Vector3(0, 0.02, -0.24).applyQuaternion(g.quaternion).multiplyScalar(1 / s.x); g.position.copy(off); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); b.add(g); },
};
