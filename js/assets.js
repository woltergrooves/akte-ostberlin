// ===================== 3D-modellen laden (GLTFLoader + meshopt) =====================
// Alle modellen staan in assets/models/ (zie CREDITS.md). Mislukt een model, dan valt world.js terug op de blokjes.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";
import { uniformFig } from "./figs.js";
import { loadPhotos, PHOTO_N } from "./photo.js";
import { loadMotion } from "./anim.js";

export const PROPS = ["telefoon", "typemachine", "bureaulamp", "stempel", "asbak", "koffiekop", "trabant601", "trabant601k", "wartburg311", "wartburg353", "barkas_b1000", "tatra_kt4d"];
// G3: Poly Haven-modellen (CC0, tools/build-ph.mjs), getekend met een kleine textuur zonder filtering
export const PHM = ["metal_trash_can", "covered_car", "old_tyre", "wooden_crate_01", "wooden_ladder", "trashbag", "vintage_wooden_drawer_01", "office_notepads", "clipboard", "jug_01", "watering_can_metal_01",
  "sofa_03", "dining_table", "painted_wooden_chair_01", "WoodenTable_03", "GothicCabinet_01", "vintage_suitcase", "mantel_clock_01", "potted_plant_02"].map(n => "ph_" + n);
export const FIGURES = ["fig_arbeider", "fig_vrouw", "fig_punk", "fig_dominee", "fig_vopo", "fig_stasi", "fig_burger", "fig_burgeres"];

// PS2-materialen: Lambert met facetten en vertexkleuren. "paint" krijgt per exemplaar een eigen kleur, "glow" is onbelicht.
const MATS = {
  lam: new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
  smooth: new THREE.MeshLambertMaterial({ vertexColors: true }),   // figuren: gladde belichting (San Andreas-niveau)
  glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
};
const PHMAT = new Map();
function phMat(scene) {
  scene.traverse(o => {
    if (!o.isMesh) return; const src = o.material, map = src.map || null;
    let m = PHMAT.get(src); if (!m) { if (map) { map.magFilter = THREE.NearestFilter; map.colorSpace = THREE.SRGBColorSpace; } m = new THREE.MeshLambertMaterial({ map, color: map ? 0xffffff : (src.color ? src.color.getHex() : 0xcccccc) }); PHMAT.set(src, m); }
    o.material = m; o.castShadow = true; o.receiveShadow = true;
  });
  return scene;
}
function ps2(scene, skinned) {
  scene.traverse(o => {
    if (!o.isMesh) return;
    const n = o.material && o.material.name;
    if (n === "glow") o.material = MATS.glow;
    else if (n === "paint") { o.material = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, color: 0xcccccc }); o.material.userData.paint = true; }
    else o.material = skinned ? MATS.smooth : MATS.lam;
    if (skinned && o.material === MATS.smooth) { const g = o.geometry; if (!g.attributes.normal || !g.attributes.normal.count) g.computeVertexNormals(); else { const a = g.attributes.normal.array; let ok = false; for (let i = 0; i < Math.min(a.length, 300); i++) if (a[i] !== 0) { ok = true; break; } if (!ok) g.computeVertexNormals(); } }
    o.castShadow = n !== "glow"; o.receiveShadow = !skinned;
    if (skinned) o.frustumCulled = false;
  });
  return scene;
}

export function loadModels(onProgress = () => {}) {
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const names = [...PROPS, ...FIGURES, ...PHM]; const out = {}; let done = 0;
  const step = () => onProgress(++done / (names.length + PHOTO_N));
  // In de artifact-versie (claude.ai serveert geen .glb) zitten de modellen als base64 in assets/models/bundle.js.
  const B = window.AKTE_MODELS;
  const get = n => B && B[n]
    ? loader.parseAsync(Uint8Array.from(atob(B[n]), c => c.charCodeAt(0)).buffer, "")
    : loader.loadAsync(`assets/models/${n}.glb`);
  const photos = Promise.all([loadPhotos(step), loadMotion()]);
  return Promise.all(names.map(n => get(n)
    .then(g => { out[n] = n.startsWith("ph_") ? phMat(g.scene) : ps2(g.scene, n.startsWith("fig_")); })
    .catch(e => { console.warn("Model niet geladen:", n, e && e.message); out[n] = null; })
    .finally(step)))
    .then(() => photos).then(() => out);
}

// Kopie van een model. Figuren hebben een skelet en worden met SkeletonUtils gekloond.
// G4: uniformen in plaats van het SWAT-model en de arbeider: „fig_vopo“ = Volkspolizist (1992 Polizei Berlin), „fig_post“ = Briefträger,
// beide op het lichaam van de man in de lange jas, met pet en (post) tas; ze wisselen mee met het tijdvak (figs.setFigEra)
const UNI = { fig_vopo: "vopo", fig_post: "post" };
export function instance(M, name) {
  if (UNI[name]) { const b = M && M.fig_stasi; if (!b) return null; const c = cloneSkinned(b); c.userData.figName = name; return uniformFig(c, "fig_stasi", UNI[name]); }
  const src = M && M[name]; if (!src) return null;
  if (name.startsWith("fig_")) return cloneSkinned(src);
  const c = src.clone(true);
  c.traverse(o => { if (o.isMesh && o.material.userData.paint) { o.material = o.material.clone(); o.material.userData.paint = true; } });
  return c;
}

// E4: een Poly Haven-meubel neerzetten. o: p plek, r draaiing, s schaal (getal of [x,y,z]), tint kleur eroverheen, only = alleen dit onderdeel
export function furn(M, name, o = {}) {
  const c = instance(M, "ph_" + name); if (!c) return null;
  if (o.only != null) { const ch = []; c.traverse(x => { if (x.isMesh) ch.push(x); }); ch.forEach((x, i) => { if (i !== o.only) x.removeFromParent(); else x.position.set(0, 0, 0); }); }
  if (o.tint) c.traverse(x => { if (x.isMesh) { const k = "furn" + o.tint; x.material = x.material.userData[k] || (x.material.userData[k] = Object.assign(x.material.clone(), { color: new THREE.Color(o.tint) })); } });
  const g = new THREE.Group(); g.add(c); const s = o.s || 1; Array.isArray(s) ? g.scale.set(...s) : g.scale.setScalar(s);
  if (o.p) g.position.set(...o.p); g.rotation.y = o.r || 0; return g;
}
