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
// kopie met eigen herhaling en draaiing (deelt het beeld)
export function tiled(n, rx, ry, rot = 0, col = true) {
  const src = PHOTO[n]; if (!src) return null;
  const t = src.clone(); t.repeat.set(rx, ry); t.rotation = rot; t.needsUpdate = true; return t;
}
const KIND = {
  // schaal = meters (wereldmaat) per herhaling; mix = hoe sterk de vlekken; bump = reliëf
  // de muur is warm grijs; glas, kozijnen en deuren zijn blauw of donker en blijven glad („wand“)
  plaster: { map: "plaster_d", s: 2.6, mix: 0.55, bump: 0.05 },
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
          ${K.slope ? "diffuseColor.rgb = p * 1.05;" : `float wand = smoothstep(0.004, 0.02, diffuseColor.r - diffuseColor.b) * smoothstep(0.03, 0.08, dot(diffuseColor.rgb, vec3(0.333))); diffuseColor.rgb *= mix(vec3(1.0), p * 2.0, ${K.mix.toFixed(2)} * wand); phH *= wand;`} }`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float de = dot(sx, r1);
          float fade = clamp(1.0 - length(vViewPosition) / 26.0, 0.0, 1.0);
          normal = normalize(abs(de) * normal - sign(de) * (dFdx(phH) * r1 + dFdy(phH) * r2) * ${K.bump.toFixed(3)} * fade); }`);
  };
  m.customProgramCacheKey = () => "photo-" + kind;
  return m;
}
