// E5 · fototexturen (Poly Haven, CC0; assets/tex, gemaakt met tools/ui/tex-photo.py). Geladen vóór createWorld (assets.js).
// kaart + reliëf voor vlakken met een eigen uv (straat, stoep, bureau, vloer); `relief()` legt pleister of dakpannen over een materiaal
// zonder uv-werk: geprojecteerd langs de wereldassen, zodat een samengevoegde gevel (merge.js) er niets van merkt.
import * as THREE from "three";

export const PHOTO = {};
const FILES = { street_c: 1, street_n: 0, walk_c: 1, walk_n: 0, roof_c: 1, roof_n: 0, plaster_d: 0, plaster_n: 0, desk_c: 1, boards_c: 1, boards_n: 0 };
export const PHOTO_N = Object.keys(FILES).length;
export function loadPhotos(step = () => { }) {
  const L = new THREE.TextureLoader(), wacht = new Promise(r => setTimeout(r, 15000));   // komt er één niet binnen, dan begint het spel zonder (de getekende versie)
  return Promise.race([wacht, Promise.all(Object.entries(FILES).map(([n, col]) => L.loadAsync(`assets/tex/${n}.webp`).then(t => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (col) t.colorSpace = THREE.SRGBColorSpace; PHOTO[n] = t;
  }).catch(e => console.warn("Textuur niet geladen:", n, e && e.message)).finally(step)))]);
}
// E7: vloeren, muren en grond voor binnenruimtes en verre plekken; komen binnen terwijl het titelscherm al staat (game.js). Tot die tijd
// (en als er één ontbreekt) toont photoMat() de gemiddelde kleur.
const LATE = { hout_c: 0x8e6848, lino_c: 0x886846, linob_c: 0x74563c, terr_c: 0x8e8478, check_c: 0x706a62, parq_c: 0x967044, conc_c: 0x706c64, brick_c: 0x806052, brick_n: null, panel_c: 0x583a26, panel_n: null, wtile_c: 0xcecabc, grass_c: 0x5c6238, gravel_c: 0x968e7e, pave_c: 0x969288, pave_n: null, asph_c: 0x545452 };
const AVG = { street: 0x5c5a56, walk: 0x767368, boards: 0x80583a, desk: 0x623a22, roof: 0x68463a }, wacht2 = {};
export function loadLate() {
  const L = new THREE.TextureLoader();
  return Promise.all(Object.entries(LATE).map(([n, col]) => L.loadAsync(`assets/tex/${n}.webp`).then(t => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (col !== null) t.colorSpace = THREE.SRGBColorSpace; PHOTO[n] = t; (wacht2[n] || []).forEach(f => f()); delete wacht2[n];
  }).catch(e => console.warn("Textuur niet geladen:", n, e && e.message))));
}
// materiaal met een foto erop: naam zonder _c, herhaling, o = { tint, rot, n: reliëfsterkte, …materiaal }
export function photoMat(name, rx = 1, ry = 1, o = {}) {
  const { tint = 0xffffff, rot = 0, n = 0, ...rest } = o, c = name + "_c", avg = LATE[c] ?? AVG[name] ?? 0x888888;
  const m = new THREE.MeshLambertMaterial({ color: new THREE.Color(avg).multiply(new THREE.Color(tint)), ...rest }); m.userData.photo = [name, rx, ry, rot].join();
  const zet = () => { m.map = tiled(c, rx, ry, rot); m.color.set(tint); if (n && PHOTO[name + "_n"]) { m.normalMap = tiled(name + "_n", rx, ry, rot); m.normalScale.set(n, n); } m.needsUpdate = true; };
  if (PHOTO[c]) zet(); else (wacht2[c] = wacht2[c] || []).push(zet);
  if (n && !PHOTO[name + "_n"] && LATE[name + "_n"] !== undefined) (wacht2[name + "_n"] = wacht2[name + "_n"] || []).push(() => { if (m.map) zet(); });
  return m;
}
// kopie met eigen herhaling en draaiing (deelt het beeld)
export function tiled(n, rx, ry, rot = 0, col = true) {
  const src = PHOTO[n]; if (!src) return null;
  const t = src.clone(); t.repeat.set(rx, ry); t.rotation = rot; t.needsUpdate = true; return t;
}
const KIND = {
  // schaal = meters (wereldmaat) per herhaling; mix = hoe sterk de vlekken; bump = reliëf
  // de muur is warm grijs; glas, kozijnen en deuren zijn blauw of donker en blijven glad („wand“)
  plaster: { map: "plaster_d", s: 2.6, mix: 0.55, bump: 0.05 },
  // binnenmuur: de verf blijft de kleur, met lichte vlekken en zacht reliëf
  muur: { map: "plaster_d", s: 1.9, mix: 0.26, bump: 0.007, all: true },
  // beton van de Muur en de torens: vlekken en stortnaden
  beton: { map: "plaster_d", s: 3.4, mix: 0.45, bump: 0.05, all: true },
  gevel: { map: "plaster_d", s: 3.0, mix: 0.3, bump: 0.03, all: true },
  roof: { map: "roof_c", s: 1.15, mix: 1, bump: 0.12, slope: true },
};
export function relief(m, kind) {
  const K = KIND[kind], t = K && PHOTO[K.map]; if (!t || m.userData.photo) return m;
  m.userData.photo = kind;
  m.onBeforeCompile = sh => {
    sh.uniforms.phT = { value: t };
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 phP; varying vec3 phN;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        { mat4 phM = modelMatrix;
        #ifdef USE_INSTANCING
          phM = modelMatrix * instanceMatrix;
        #endif
        phP = (phM * vec4(transformed, 1.0)).xyz; phN = mat3(phM) * normal; }`);
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D phT; varying vec3 phP; varying vec3 phN; float phH;")
      .replace("#include <map_fragment>", `#include <map_fragment>
        { vec3 n = normalize(phN); vec2 q = abs(n.y) > 0.9 ? phP.xz : vec2(abs(n.x) > abs(n.z) ? phP.z : phP.x, ${K.slope ? "phP.y / max(0.25, sqrt(1.0 - n.y * n.y))" : "phP.y"});
          vec3 p = texture2D(phT, q / ${K.s.toFixed(2)}).rgb; phH = dot(p, vec3(0.333));
          ${K.slope ? "diffuseColor.rgb = p * 1.05;" : `float wand = ${K.all ? "1.0" : "smoothstep(0.004, 0.02, diffuseColor.r - diffuseColor.b) * smoothstep(0.03, 0.08, dot(diffuseColor.rgb, vec3(0.333)))"}; diffuseColor.rgb *= mix(vec3(1.0), p * 2.0, ${K.mix.toFixed(2)} * wand); phH *= wand;`} }`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float de = dot(sx, r1);
          float fade = clamp(1.0 - length(vViewPosition) / 26.0, 0.0, 1.0);
          normal = normalize(abs(de) * normal - sign(de) * (dFdx(phH) * r1 + dFdy(phH) * r2) * ${K.bump.toFixed(3)} * fade); }`);
  };
  m.customProgramCacheKey = () => "photo-" + kind;
  return m;
}

// E7: grond voor de verre plekken. m = naam („street“, „pave“ …) of een effen materiaal: dan kiest de kleur de foto en blijft de tint gelijk
const GR = { street: 2.6, walk: 2.3, pave: 3.4, grass: 3.2, gravel: 2.2, asph: 3.6 };
export function grond(m, w, d, tint) {
  let n = m; const c = new THREE.Color();
  if (typeof m !== "string") { if (!m.isMeshLambertMaterial || m.map || m.transparent || m.emissiveIntensity === 0 && m.emissive.getHex() || w * d < 6 || Math.min(w, d) < 0.9) return m; c.copy(m.color); const l = (c.r + c.g + c.b) / 3; n = c.g > c.r * 1.12 && c.g > c.b * 1.25 ? "grass" : l < 0.11 ? "asph" : c.r > c.b * 1.45 ? "gravel" : "pave"; tint = null; }
  const M = photoMat(n, w / GR[n], d / GR[n], { tint: tint || 0xffffff });
  if (typeof m !== "string") { const a = new THREE.Color(LATE[n + "_c"] ?? AVG[n]); M.userData.tint = c; c.setRGB(Math.min(1.7, c.r / a.r), Math.min(1.7, c.g / a.g), Math.min(1.7, c.b / a.b)); if (n === "grass" || n === "gravel") c.lerp(new THREE.Color(1, 1, 1), n === "grass" ? 0.62 : 0.5); zetTint(M, c, a); }
  return M;
}
function zetTint(M, c, a) { if (M.map) M.color.copy(c); else { M.color.copy(c).multiply(a); const o = M.color.clone(); M.onBeforeRender = () => { if (M.map && !M.userData.gezet) { M.userData.gezet = 1; M.color.copy(c); } else if (!M.map) M.color.copy(o); }; } }
