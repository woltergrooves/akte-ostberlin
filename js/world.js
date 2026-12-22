// ===================== 3D: kantoor + wijk (Three.js) =====================
import { crownGeo, crownMat } from "./boom.js";   // E5
import { LITE, fpsTick, onLite } from "./perf.js";
import { skyProbe, snapSun } from "./light.js";   // G1
import { lookFor } from "./look.js";   // G2
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { BUILDINGS, SLOGANS, LANDMARKS, STREET_H, vName } from "./data.js";
import { buildLandmark, buildHochbahn, buildSpots } from "./landmarks.js";
import { SPOTS, SPOT_ICON } from "./spots.js";
import { drawPlan } from "./plan.js";
import { instance } from "./assets.js";
import { buildInterior, radioModel } from "./interiors.js";
import { buildSurroundings } from "./border.js";
import { animate } from "./anim.js";
import { createHands } from "./hands.js";
import { sfx, westMusic, boom, rainSound, setWestEra, step } from "./audio.js";
import { buildWest } from "./west.js";
import { buildGrens } from "./grens.js";   // E7
import { dressStreets, wasteLot } from "./street.js";
import { createWalkInput } from "./walk.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { mergeStatic, mergeDeep } from "./merge.js";
import { createPlates, parkCars, tramSign } from "./vehicles.js";
import { dress } from "./wardrobe.js";
import { setHead, setNear, holderOf, anonFace, dressAs, paint, pioneer, castPaint, setFigEra, headOf, headDue, civvies } from "./figs.js";   // G4
import { faceFor } from "./faces.js";
import { buildFurniture, drawPosters } from "./furniture.js";
import { PHOTO, relief, tiled } from "./photo.js";   // E5
import { FS, facStage, husScaffold, tone, altWear, altSoot, crownGone, groundWear, drawFirewall, drawWBS, platte3D, dishes, scaffold } from "./facades.js";   // G5

const SHORT = { kollwitz: "Kollwitz 12", lychener: "Lychener 40", greif: "Greifswalder", dimi: "Dimitroff", kerk: "Zionskirche", fabriek: "Bergmann-Borsig", school: "EOS school", kliniek: "Poliklinik", cafe: "Café Mosaik", konsum: "Kaufhalle", mfs: "MfS" };
const CELL = 9.5;                         // celmaat: blok 4,4 + straat 5,1 (was 6,5: stegen)
const ROAD = 2.9, SIDE = ROAD / 2;         // rijbaan (twee stroken); stoeprand op ±SIDE
const KS = CELL / 6.5;                     // schaal t.o.v. de oude wereldmaten

function canvasTex(w, h, draw, k = 1) {
  const c = document.createElement("canvas"); c.width = Math.max(8, Math.round(w * k)); c.height = Math.max(8, Math.round(h * k));
  const g = c.getContext("2d"); g.imageSmoothingEnabled = true; g.scale(k, k); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8;
  t.userData = { canvas: c, ctx: g, draw, k };
  return t;
}
// PS2-stijl: Lambert (gouraud) shading, facetten
function lam(o = {}) { const { roughness, metalness, ...rest } = o; const m = new THREE.MeshLambertMaterial({ flatShading: true, ...rest }); if (rest.map && rest.map.userData && rest.map.userData.fac) relief(m, "plaster"); return m; }   // E5: gevels krijgen echt pleister
const mat = (color, o = {}) => lam({ color, ...o });
function box(w, h, d, m, x = 0, y = 0, z = 0, cast = true) {
  const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y, z);
  me.castShadow = cast; me.receiveShadow = true; return me;
}
function cyl(rt, rb, h, m, x = 0, y = 0, z = 0, seg = 8) {
  const me = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); me.position.set(x, y, z);
  me.castShadow = true; me.receiveShadow = true; return me;
}
const hex = n => "#" + n.toString(16).padStart(6, "0");
function shade(n, f) { const c = new THREE.Color(n); c.multiplyScalar(f); return "#" + c.getHexString(); }

// ---------- gevelteksturen ----------
function facadeAltbau(color, floors, cols, seed) {
  let s = seed;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = hex(color); g.fillRect(0, 0, w, h);
    // vlekken / roet
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(40,35,30,${rnd() * 0.12})`; g.fillRect(rnd() * w, rnd() * h, 10 + rnd() * 40, 6 + rnd() * 30); }
    const fh = h / floors;
    for (let f = 0; f < floors; f++) {
      g.fillStyle = shade(color, 0.8); g.fillRect(0, f * fh + fh - 5, w, 4); // lijst
      for (let c = 0; c < cols; c++) {
        const x = (c + 0.25) * (w / cols), y = f * fh + fh * 0.22, ww = w / cols * 0.5, hh = fh * 0.55;
        g.fillStyle = shade(color, 1.15); g.fillRect(x - 3, y - 4, ww + 6, hh + 8);
        const lit = rnd() < 0.25;
        g.fillStyle = lit ? "#e8c27a" : rnd() < 0.5 ? "#2c3136" : "#3d454c"; g.fillRect(x, y, ww, hh);
        g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(x + ww / 2 - 1, y, 2, hh); g.fillRect(x, y + hh * 0.4, ww, 2);
      }
    }
  });
}
function facadePlatte(color, floors, cols, seed) {
  let s = seed; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = hex(color); g.fillRect(0, 0, w, h);
    const fh = h / floors, cw = w / cols;
    g.strokeStyle = shade(color, 0.75); g.lineWidth = 2;
    for (let f = 0; f <= floors; f++) { g.beginPath(); g.moveTo(0, f * fh); g.lineTo(w, f * fh); g.stroke(); }
    for (let c = 0; c <= cols; c++) { g.beginPath(); g.moveTo(c * cw, 0); g.lineTo(c * cw, h); g.stroke(); }
    for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
      const lit = rnd() < 0.22;
      g.fillStyle = lit ? "#e9c57f" : "#353b40"; g.fillRect(c * cw + cw * 0.2, f * fh + fh * 0.25, cw * 0.6, fh * 0.45);
      if (c % 2 === 0 && rnd() < 0.6) { g.fillStyle = shade(color, 0.85); g.fillRect(c * cw + 2, f * fh + fh * 0.7, cw - 4, fh * 0.25); }
    }
  });
}

export function createWorld(container, H, M = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: !LITE, powerPreference: "high-performance" });   // Q8: het beeld gaat toch door de nabewerking (rt)
  renderer.setPixelRatio(0.5);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  
  // ---- PS2-nabewerking: lage resolutie, 15-bit kleur met ordered dither, lichte vignet ----
  const rt = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType, samples: LITE ? 0 : 4 });
  const HQ = !LITE && (!navigator.webdriver || /[?&]hq/.test(location.search));   // de tests draaien zonder videokaart: daar het lichtere beeld (aan met ?hq)
  if (HQ) { rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); }   // E5: diepte voor de contactschaduw
  const postScene = new THREE.Scene(); const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const postMat = new THREE.ShaderMaterial({
    uniforms: { tDiffuse: { value: rt.texture }, tDepth: { value: rt.depthTexture || null }, nf: { value: new THREE.Vector2(0.1, 400) }, aoR: { value: 0 }, aoP: { value: 1 }, exposure: { value: 1.1 }, fade: { value: 0 }, fadeCol: { value: new THREE.Color(0xd9d3c3) }, night: { value: 0 }, texel: { value: new THREE.Vector2(1 / 512, 1 / 512) }, glow: { value: 0.35 }, grade: { value: new THREE.Color(1.03, 1.0, 0.94) },
      sat: { value: 1.12 }, con: { value: 1.06 }, lift: { value: new THREE.Vector3() }, gain: { value: new THREE.Vector3(1, 1, 1) }, grain: { value: 0 }, vig: { value: 0.55 }, seed: { value: 0 }, mini: { value: 0 } },   // G2: filmlook per Akte (look.js)
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform vec2 nf; uniform float aoR; uniform float aoP; uniform vec2 texel;
      // omgekeerde diepte is lineair over een vlak: twee punten tegenover elkaar samen dichterbij dan het midden = een hoek of voeg
      float inv(vec2 u){ return (nf.y - texture2D(tDepth, u).x * (nf.y - nf.x)) / (nf.x * nf.y); }
      float ao(vec2 u, vec2 fc){ float w0 = inv(u), d0 = 1.0 / w0; if (d0 > nf.y * 0.5) return 1.0;
        float r = clamp(aoR * w0 * aoP, 0.004, 0.09), an = fract(52.9829189 * fract(dot(fc, vec2(0.06711056, 0.00583715)))) * 3.14159, oc = 0.0;
        for (int i = 0; i < 6; i++) { float a = an + float(i) * 0.5236, q = r * (0.35 + 0.65 * fract(float(i) * 0.618 + an)); vec2 o = vec2(cos(a) * texel.x / texel.y, sin(a)) * q;
          float e1 = (inv(u + o) * d0 - 1.0) * d0, e2 = (inv(u - o) * d0 - 1.0) * d0; if (max(e1, e2) < aoR * 2.2) oc += clamp((e1 + e2) / (aoR * 0.8) - 0.03, 0.0, 1.0); }
        return 1.0 - oc / 6.0 * 0.85 * smoothstep(60.0, 20.0, d0); } uniform float mini; uniform float exposure; uniform float fade; uniform vec3 fadeCol; uniform float night; uniform float glow; uniform vec3 grade; uniform float sat; uniform float con; uniform vec3 lift; uniform vec3 gain; uniform float grain; uniform float vig; uniform float seed; varying vec2 vUv;
      float bayer(vec2 p){ p = mod(floor(p), 4.0); float a = mod(p.x,2.0), b = mod(p.y,2.0), c = floor(p.x/2.0), d = floor(p.y/2.0);
        return (4.0*(a*2.0+b*3.0-4.0*a*b) + (c*2.0+d*3.0-4.0*c*d)) / 16.0; }
      void main(){
        vec3 c = texture2D(tDiffuse, vUv).rgb;
        // E7: van bovenaf als een maquette: onder- en bovenrand uit focus, de kleuren iets voller
        if (mini > 0.0) { float f = smoothstep(0.17, 0.52, abs(vUv.y - 0.47)) * mini; if (f > 0.02) { vec3 s = c; float w = 1.0, a0 = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.067, 0.00584)))) * 6.283; for (int i = 0; i < 14; i++) { float r = sqrt((float(i) + 0.5) / 14.0), a = a0 + float(i) * 2.4; vec2 q = vec2(cos(a), sin(a)) * r * texel * 5.6 * f; s += texture2D(tDiffuse, vUv + q).rgb; w += 1.0; } c = s / w; } }
        c *= exposure; if (aoR > 0.0) c *= ao(vUv, gl_FragCoord.xy);
        // zachte gloed rond heldere delen (zoals de 'trails' van San Andreas)
        vec3 b = vec3(0.0); vec2 o = texel * 3.0;
        b += texture2D(tDiffuse, vUv + vec2( o.x, 0.0)).rgb; b += texture2D(tDiffuse, vUv + vec2(-o.x, 0.0)).rgb;
        b += texture2D(tDiffuse, vUv + vec2(0.0,  o.y)).rgb; b += texture2D(tDiffuse, vUv + vec2(0.0, -o.y)).rgb;
        b += texture2D(tDiffuse, vUv + o * 2.0).rgb; b += texture2D(tDiffuse, vUv - o * 2.0).rgb;
        b += texture2D(tDiffuse, vUv + vec2(o.x, -o.y) * 2.0).rgb; b += texture2D(tDiffuse, vUv + vec2(-o.x, o.y) * 2.0).rgb;
        b *= exposure / 8.0; c += max(b - 0.62, 0.0) * glow * 1.6; c = mix(c, b, glow * 0.12);
        c *= grade;
        c = (c*(2.51*c+0.03))/(c*(2.43*c+0.59)+0.14);
        c = pow(clamp(c, 0.0, 1.0), vec3(1.0/2.2));
        float l = dot(c, vec3(0.299,0.587,0.114)); c = mix(vec3(l), c, sat + mini * 0.16); c = (c - 0.5) * (con + mini * 0.05) + 0.5 + mini * 0.012;
        c = c * gain + lift * (1.0 - c);   // G2: lift tilt het zwart op (met kleur), gain kleurt de hooglichten
        float gn = fract(sin(dot(gl_FragCoord.xy + vec2(seed, seed * 1.7), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        c = clamp(c + gn * grain * (1.0 - min(1.0, abs(l - 0.5) * 1.4)), 0.0, 1.0);   // korrel, vooral in de middentonen
        c = floor(c * 160.0 + bayer(gl_FragCoord.xy)) / 160.0;
        vec2 q = vUv - 0.5; c *= 1.0 - dot(q, q) * vig;
        c = mix(c, c * vec3(0.6, 0.68, 0.95) * (0.85 + 0.5 * smoothstep(0.5, 0.95, max(c.r, max(c.g, c.b)))), night);
        c = mix(c, fadeCol, fade);
        gl_FragColor = vec4(c, 1.0);
      }`,
    depthTest: false, depthWrite: false,
  });
  postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));
  let grainF = 0;
  globalThis.aktePerf = () => ({ ...lastInfo, geo: renderer.info.memory.geometries, tex: renderer.info.memory.textures });   // G6: in de console
  renderer.info.autoReset = false; let lastInfo = { calls: 0, triangles: 0 };   // G6: tellen per beeld (scène, zonder de nabewerking)
  function draw(scene, cam) { const U = postMat.uniforms; if (HQ) { U.nf.value.set(cam.near, cam.far); U.aoP.value = cam.isPerspectiveCamera ? 0.5 / Math.tan(THREE.MathUtils.degToRad(cam.getEffectiveFOV() / 2)) : 0; U.aoR.value = cam.isPerspectiveCamera ? (scene === O ? 0.09 : scene === D ? 0.45 : 0.28) : 0; } U.mini.value = scene === D && cam === dCam && !topV ? 1 : 0; postMat.uniforms.seed.value = (grainF = (grainF + 1) % 97) * 3.17; renderer.info.reset(); renderer.setRenderTarget(rt); renderer.render(scene, cam); lastInfo = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; renderer.setRenderTarget(null); renderer.render(postScene, postCam); }
  container.appendChild(renderer.domElement);
  const labelsEl = document.getElementById("labels");

  let mode = "office";
  let RG = null;   // R1: de regie van een gesprek (regie.js) neemt de camera over
  const talkLight = new THREE.PointLight(0xffe2b8, 0, 4, 1.6);   // R1: sleutellicht in het kantoor (staat er altijd, anders compileren de materialen opnieuw)
  const rgCam = (dt, t) => { const el = renderer.domElement; return RG.frame(dt, t, Math.max(1, el.clientWidth), Math.max(1, el.clientHeight)); };
  let IN = null, interiorBadges = {}, kasOpen = false, curYear = 0, curEra = 0, curWall = null; let furnKey = "";   // binnenruimte, geldkistje, spandoekjaar
  const clock = new THREE.Clock();

  // ======================= KANTOOR =======================
  const O = new THREE.Scene();
  O.background = new THREE.Color(0x1a1a17);
  O.fog = new THREE.Fog(0x1a1a17, 4, 9);
  const oCam = new THREE.PerspectiveCamera(55, 1, 0.05, 30);
  const oTarget = new THREE.Vector3(0, 0.98, -0.45);
  O.add(new THREE.HemisphereLight(0x9c927a, 0x4a4234, 0.66));   // G1: plafond licht, vloer donker (was vlak ambient)
  const globeLight = new THREE.PointLight(0xfff0d4, 0.6, 6.5, 1.4); globeLight.position.set(0.2, 2.62, -0.5); O.add(globeLight);   // G1: de opaalglazen bol geeft echt licht
  const winLight = new THREE.DirectionalLight(0xbcc6d4, 0.9); winLight.position.set(0.5, 2.6, -3); winLight.target.position.set(0, 0.7, 0);
  winLight.castShadow = true; winLight.shadow.mapSize.set(1024, 1024);
  Object.assign(winLight.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 0.5, far: 8 });
  O.add(winLight, winLight.target);
  const lampLight = new THREE.PointLight(0xffc77a, 7, 4.5, 1.4); lampLight.position.set(-0.82, 1.15, -0.28); lampLight.castShadow = true; lampLight.shadow.mapSize.set(512, 512);
  O.add(lampLight);

  const tappables = []; // {obj, key, label, anchor}
  function tappable(obj, key, label, anchor, cls = "") { obj.traverse(m => m.userData.tap = key); tappables.push({ obj, key, label, cls, anchor: anchor || obj.position.clone().add(new THREE.Vector3(0, 0.2, 0)) }); }

  // vloer & muren
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), mat(0x5a4c3a, { roughness: 0.95 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; O.add(floor);
  const floorTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#5e503d"; g.fillRect(0, 0, w, h); g.strokeStyle = "#4a3f30"; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(4, 4); floor.material.map = floorTex; floor.material.color.set(0xffffff);

  // muren: Raufaser (houtvezelbehang, overal in DDR-kantoren), lichtgeel gesausd, met wat vergeling en vlekken
  const wallTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#c9bd98"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = Math.random(); g.fillStyle = v < 0.5 ? `rgba(255,250,230,${0.10 + Math.random() * 0.18})` : `rgba(90,75,45,${0.06 + Math.random() * 0.12})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2.4, 1 + Math.random() * 2); }
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(80,60,30,.16)"); gr.addColorStop(0.35, "rgba(80,60,30,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping; wallTex.repeat.set(3, 1.3);
  const wallMat = lam({ map: wallTex });
  const back = box(8, 3.2, 0.1, wallMat, 0, 1.6, -1.65, false); O.add(back);
  const left = box(0.1, 3.2, 6, wallMat, -2.4, 1.6, 0, false); O.add(left);
  const right = box(0.1, 3.2, 6, wallMat, 2.4, 1.6, 0, false); O.add(right);
  // lambrisering: verticale planken (gefineerd), met een afdeklijst
  const panelTex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = "#6b5236"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { g.fillStyle = `rgb(${96 + Math.random() * 18},${72 + Math.random() * 12},${46 + Math.random() * 10})`; g.fillRect(x + 1, 0, 30, h); g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(x, 0, 1.5, h);
    for (let k = 0; k < 7; k++) { g.strokeStyle = `rgba(40,25,12,${0.12 + Math.random() * 0.15})`; g.beginPath(); const xx = x + 4 + Math.random() * 24; g.moveTo(xx, 0); g.bezierCurveTo(xx + 4, h * 0.3, xx - 4, h * 0.6, xx + 2, h); g.stroke(); } } });
  panelTex.wrapS = THREE.RepeatWrapping; panelTex.repeat.set(4, 1);
  const panelMat = lam({ map: panelTex });
  O.add(box(8, 0.95, 0.06, panelMat, 0, 0.475, -1.58, false));
  O.add(box(0.06, 0.95, 6, panelMat, -2.33, 0.475, 0, false));
  O.add(box(0.06, 0.95, 6, panelMat, 2.33, 0.475, 0, false));
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), mat(0x8e8670)); ceil.rotation.x = Math.PI / 2; ceil.position.y = 3.2; O.add(ceil);

  // raam met uitzicht
  const mkCity = tower => canvasTex(512, 320, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, "#5b6472"); grd.addColorStop(1, "#a7a296"); g.fillStyle = grd; g.fillRect(0, 0, w, h);
    // tv-toren (pas vanaf 1969; R4: in 1961 niet)
    g.fillStyle = "#3a3f46"; if (tower) { g.fillRect(w * 0.7, h * 0.08, 6, h); g.beginPath(); g.arc(w * 0.7 + 3, h * 0.3, 16, 0, Math.PI * 2); g.fill(); g.fillRect(w * 0.7 + 1, 0, 2, h * 0.1); }
    let x = 0; while (x < w) { const bw = 30 + Math.random() * 60, bh = 60 + Math.random() * 140; g.fillStyle = `rgb(${60 + Math.random() * 20},${62 + Math.random() * 20},${66 + Math.random() * 20})`; g.fillRect(x, h - bh, bw, bh); for (let yy = h - bh + 8; yy < h - 6; yy += 12) for (let xx = x + 5; xx < x + bw - 6; xx += 10) if (Math.random() < 0.25) { g.fillStyle = "#e2c07a"; g.fillRect(xx, yy, 4, 5); } x += bw + 2; }
  });
  const cityTex = mkCity(true), cityOld = mkCity(false);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.05), new THREE.MeshBasicMaterial({ map: cityTex }));
  win.position.set(0.55, 1.75, -1.595); O.add(win);
  // Echt uitzicht (wens Sam, 7 dec): de wijk zelf (gebouwen, .glb-modellen, weer, tijd, Akte) gerenderd vanuit het raam
  // van de Kreisdienststelle naar een textuur; om de 1,5 s bijgewerkt, alleen in het kantoor. Getekend plaatje = terugval.
  const winRT = new THREE.WebGLRenderTarget(640, 448, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType });
  const winCam = new THREE.PerspectiveCamera(52, 1.5 / 1.05, 0.3, 230); let winT = 99, winOn = false, winAim = null;
  const frameMat = mat(0xe5e0d2);
  [[0, 0.55, 1.6, 0.05], [0, -0.55, 1.6, 0.05], [-0.77, 0, 0.05, 1.15], [0.77, 0, 0.05, 1.15], [0, 0, 0.03, 1.1]].forEach(([x, y, w, h]) => O.add(box(w, h, 0.05, frameMat, 0.55 + x, 1.75 + y, -1.58, false)));
  for (let i = 0; i < 9; i++) O.add(box(1.5, 0.025, 0.02, mat(0xd8d0b8), 0.55, 2.25 - i * 0.055, -1.555, false)); // jaloezie, half open

  // kalender aan de muur
  let calText = ["", ""];
  const calTex = canvasTex(256, 320, (g, w, h) => { }, 1);
  function drawCal() {
    const g = calTex.userData.ctx; g.setTransform(1, 0, 0, 1, 0, 0); const w = 256, h = 320;
    g.fillStyle = "#efe9d8"; g.fillRect(0, 0, w, h); g.fillStyle = "#a3241c"; g.fillRect(0, 0, w, 70);
    g.fillStyle = "#fff"; g.font = "bold 30px Georgia"; g.textAlign = "center"; g.fillText(calText[1] || "", w / 2, 48);
    g.fillStyle = "#2a2620"; g.font = "bold 46px Georgia"; g.fillText(calText[0] || "", w / 2, 140);
    g.strokeStyle = "#999"; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) g.strokeRect(18 + c * 32, 170 + r * 28, 30, 26);
    calTex.needsUpdate = true;
  }
  const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.48), lam({ map: calTex, roughness: 0.9 }));
  cal.position.set(-0.45, 1.72, -1.59); O.add(cal);
  tappable(cal, "kalender", "Annual targets", new THREE.Vector3(-0.45, 1.42, -1.55));

  // kaart van de wijk aan de muur
  const mapTex = canvasTex(320, 256, (g, w, h) => {   // R3: hetzelfde stadsplan als op het scherm
    drawPlan(g, w, h, { cx: 0, cz: 0.1 * CELL, s: 2.7, rot: 0 }, {});
    g.fillStyle = "#2a2620"; g.font = "bold 16px Georgia"; g.fillText("PRENZLAUER BERG", 10, 20);
  });
  const mapG = new THREE.Group();
  const mapM = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.76), lam({ map: mapTex, roughness: 0.9 }));
  mapG.add(mapM); mapG.add(box(1.0, 0.81, 0.02, mat(0x3a2c1d), 0, 0, -0.012, false));
  mapG.position.set(-1.25, 2.5, -1.58); mapG.scale.setScalar(0.7); O.add(mapG);
  tappable(mapG, "wijk", "Map: to the district", new THREE.Vector3(-1.25, 2.82, -1.5), "sm");

  // klok
  const clockG = new THREE.Group();
  clockG.add(cyl(0.16, 0.16, 0.04, mat(0xf2efe6), 0, 0, 0, 32)); clockG.children[0].rotation.x = Math.PI / 2;
  const hand1 = box(0.012, 0.11, 0.01, mat(0x111111), 0, 0.05, 0.03, false); const hand2 = box(0.016, 0.075, 0.01, mat(0x111111), 0, 0.035, 0.035, false);
  const h1 = new THREE.Group(); h1.add(hand1); const h2 = new THREE.Group(); h2.add(hand2); clockG.add(h1, h2);
  clockG.position.set(-0.45, 2.3, -1.58); O.add(clockG);

  // bureau
  const DESK_Y = 0.76;
  const woodTex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = "#5a3d24"; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(30,18,8,${0.1 + Math.random() * 0.2})`; g.beginPath(); const y = Math.random() * h; g.moveTo(0, y); g.bezierCurveTo(w / 3, y + Math.random() * 10 - 5, w * 2 / 3, y + Math.random() * 10 - 5, w, y); g.stroke(); } });
  const deskMat = mat(0xffffff, { map: tiled("desk_c", 1, 1) || woodTex, roughness: 0.55 });
  const desk = new THREE.Group();
  desk.add(box(2.3, 0.06, 2.5, deskMat, 0, DESK_Y - 0.03, 0.4));
  // voorgrond: krant, notitieblok, stempel
  let newsLine = "";
  const newsTex = canvasTex(256, 320, (g, w, h) => { }, 1);
  function drawNews() {
    const g = newsTex.userData.ctx; g.setTransform(1, 0, 0, 1, 0, 0); const w = 256, h = 320;
    g.fillStyle = "#e6e0cf"; g.fillRect(0, 0, w, h); g.fillStyle = "#222"; g.font = "bold 25px Georgia"; g.textAlign = "left"; g.fillText("NEUES DEUTSCHLAND", 10, 34); g.fillRect(10, 44, w - 20, 3);
    g.font = "bold 17px Georgia"; const words = String(newsLine || "").split(" "); let line = "", y = 72, n = 0;
    for (const wd of words) { if (g.measureText(line + wd).width > w - 26) { g.fillText(line, 12, y); y += 20; line = ""; if (++n > 3) break; } line += wd + " "; } if (n <= 3) g.fillText(line, 12, y);
    g.fillStyle = "#555"; for (let yy = y + 18; yy < h - 10; yy += 9) g.fillRect(14 + ((yy / 9 | 0) % 3 === 0 ? 120 : 0), yy, (yy / 9 | 0) % 3 === 0 ? 100 : 228, 4); g.fillStyle = "#777"; g.fillRect(14, y + 22, 110, 70);
    newsTex.needsUpdate = true;
  }
  drawNews();
  const news = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.52), lam({ map: newsTex, roughness: 0.95 })); news.rotation.set(-Math.PI / 2, 0, 0.35); news.position.set(0.32, DESK_Y + 0.004, 0.85); news.receiveShadow = true; desk.add(news);
  tappable(news, "krant", "Newspaper", new THREE.Vector3(0.32, DESK_Y + 0.12, 0.9), "sm");
  // fase 5d: knipsel uit West-Berlijn (Der Mauerspecht), alleen als er een is
  let clipData = null;
  const clipTex = canvasTex(256, 200, () => { }, 1);
  function drawClip() {
    const g = clipTex.userData.ctx; g.setTransform(1, 0, 0, 1, 0, 0); const w = 256, h = 200;
    g.fillStyle = "#efe6c4"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#1f3a63"; g.fillRect(0, 0, w, 34); g.fillStyle = "#efe6c4"; g.font = "bold 22px Georgia"; g.textAlign = "center";
    g.fillText(clipData && clipData.src === "MB" ? "MAUERBLICK 88,8" : "DER MAUERSPECHT", w / 2, 25);
    g.textAlign = "left"; g.fillStyle = "#1a1a1a"; g.font = "bold 18px Georgia";
    const words = String(clipData ? clipData.head : "").split(" "); let line = "", y = 58, n = 0;
    for (const wd of words) { if (g.measureText(line + wd).width > w - 20) { g.fillText(line, 10, y); y += 20; line = ""; if (++n > 3) break; } line += wd + " "; } if (n <= 3) g.fillText(line, 10, y);
    g.fillStyle = "#666"; for (let yy = y + 16; yy < h - 8; yy += 8) g.fillRect(10, yy, (yy * 37) % 60 > 40 ? 140 : 236, 3);
    if (clipData && clipData.leak) { g.strokeStyle = "#b3261e"; g.lineWidth = 3; g.beginPath(); g.moveTo(10, 64); g.lineTo(w - 16, 62); g.stroke(); }
    clipTex.needsUpdate = true;
  }
  const clipM = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.2), lam({ map: clipTex, roughness: 0.95 }));
  clipM.rotation.set(-Math.PI / 2, 0, -0.25); clipM.position.set(-0.08, DESK_Y + 0.006, 0.9); clipM.receiveShadow = true; clipM.visible = false; clipM.layers.set(1); desk.add(clipM);
  tappable(clipM, "knipsel", "Clipping", new THREE.Vector3(-0.08, DESK_Y + 0.1, 0.9), "sm");
  const pad = box(0.24, 0.012, 0.32, mat(0xefe9d6), -0.42, DESK_Y + 0.006, 0.8); pad.rotation.y = -0.2; desk.add(pad);
  const pen = cyl(0.008, 0.008, 0.16, mat(0x1b2a4a, { roughness: 0.3 }), -0.38, DESK_Y + 0.02, 0.78, 8); pen.rotation.set(Math.PI / 2, 0, 0.9); desk.add(pen);
  const stamp = new THREE.Group(); stamp.add(cyl(0.035, 0.04, 0.03, mat(0x3a2a1c), 0, DESK_Y + 0.015, 0)); stamp.add(cyl(0.015, 0.015, 0.07, mat(0x5a3d24), 0, DESK_Y + 0.065, 0, 10)); const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), mat(0x2a1d12, { roughness: 0.3 })); knob.position.y = DESK_Y + 0.11; stamp.add(knob);
  stamp.position.set(0.72, 0, 0.5); desk.add(stamp);
  const padOld = cyl(0.05, 0.05, 0.012, mat(0x7a1b16), 0.62, DESK_Y + 0.006, 0.58, 16); desk.add(padOld);
  const stampM = instance(M, "stempel");
  if (stampM) { stamp.clear(); stampM.position.y = DESK_Y; stamp.add(stampM); padOld.visible = false; }
  desk.add(box(0.6, DESK_Y - 0.06, 0.95, deskMat, 0.75, (DESK_Y - 0.06) / 2, -0.25));
  desk.add(box(0.6, DESK_Y - 0.06, 0.95, deskMat, -0.75, (DESK_Y - 0.06) / 2, -0.25));
  for (let i = 0; i < 3; i++) { desk.add(box(0.5, 0.18, 0.01, mat(0x4a321e), 0.75, 0.15 + i * 0.22, 0.226)); desk.add(box(0.12, 0.02, 0.03, mat(0xb8a878, { metalness: 0.7, roughness: 0.3 }), 0.75, 0.2 + i * 0.22, 0.24)); }
  const blotter = box(0.9, 0.006, 0.55, mat(0x2f4a35), 0, DESK_Y + 0.003, -0.15); desk.add(blotter);
  O.add(desk);

  // lamp
  const lamp = new THREE.Group();
  const brass = mat(0xb39a5b, { metalness: 0.8, roughness: 0.35 });
  lamp.add(cyl(0.09, 0.11, 0.03, brass, 0, DESK_Y + 0.015, 0));
  lamp.add(cyl(0.012, 0.012, 0.36, brass, 0, DESK_Y + 0.2, 0));
  const shadeM = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 0.12, 24, 1, true), lam({ color: 0x1e5a34, side: THREE.DoubleSide, roughness: 0.4, emissive: 0x0a2a14 }));
  shadeM.position.set(0, DESK_Y + 0.4, 0); lamp.add(shadeM);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe2a8 })); bulb.position.set(0, DESK_Y + 0.37, 0); lamp.add(bulb);
  lamp.position.set(-0.82, 0, -0.55); O.add(lamp);
  lampLight.position.set(-0.82, DESK_Y + 0.33, -0.55);
  const lampM = instance(M, "bureaulamp");
  if (lampM) { lamp.clear(); lampM.position.y = DESK_Y; lamp.add(lampM); lampLight.position.y = DESK_Y + 0.35; }

  // telefoon (W63-achtig)
  const phone = new THREE.Group();
  const phMat = mat(0x6d1f1a, { roughness: 0.35 });
  const body = box(0.24, 0.09, 0.2, phMat, 0, DESK_Y + 0.045, 0); phone.add(body);
  const top = box(0.2, 0.04, 0.12, phMat, 0, DESK_Y + 0.1, -0.02); phone.add(top);
  const dial = cyl(0.065, 0.065, 0.012, mat(0xe8e2d0), 0, DESK_Y + 0.095, 0.06, 24); dial.rotation.x = -0.5; phone.add(dial);
  let handset = new THREE.Group();
  handset.add(box(0.26, 0.035, 0.05, phMat, 0, 0, 0)); handset.add(box(0.07, 0.05, 0.065, phMat, -0.11, -0.01, 0)); handset.add(box(0.07, 0.05, 0.065, phMat, 0.11, -0.01, 0));
  handset.position.set(0, DESK_Y + 0.14, -0.02); phone.add(handset);
  phone.position.set(-0.45, 0, -0.08); phone.rotation.y = 0.35; O.add(phone);
  let hsBaseY = DESK_Y + 0.14;
  const phoneM = instance(M, "telefoon");
  if (phoneM) { phone.clear(); phoneM.position.y = DESK_Y; phoneM.scale.setScalar(1.05); phone.add(phoneM); const hs = phoneM.getObjectByName("Handset"); if (hs) { handset = hs; hsBaseY = hs.position.y; } }
  tappable(phone, "telefoon", "Telephone", new THREE.Vector3(-0.45, DESK_Y + 0.32, -0.08));
  // R4b: in 1961 nog geen W63 (pas vanaf 1963) maar een zwarte bakelieten W48; rood wordt zwart
  const phBlack = mat(0x181614, { roughness: 0.3 });
  const inDial = o => { for (let x = o; x && x !== phone; x = x.parent) if (x.name === "Dial") return true; return false; };
  const phoneEra = era => phone.traverse(o => { if (!o.isMesh || inDial(o)) return; if (!o.userData.m0) o.userData.m0 = o.material; o.material = era < 2 ? phBlack : o.userData.m0; });

  // dossierstapel
  const folders = new THREE.Group(); folders.position.set(0.05, DESK_Y, 0.02); O.add(folders);
  const folderMat = mat(0xcbb98a, { roughness: 0.9 });
  const stripeMat = mat(0xa3241c);
  function setFolders(n) {
    while (folders.children.length) folders.remove(folders.children[0]);
    const k = Math.min(n, 12);
    for (let i = 0; i < Math.max(k, 1); i++) {
      const f = new THREE.Group();
      f.add(box(0.32, 0.018, 0.42, folderMat, 0, 0, 0)); f.add(box(0.33, 0.019, 0.04, stripeMat, 0, 0, -0.15));
      f.position.y = 0.012 + i * 0.021; f.rotation.y = (Math.sin(i * 7.1) * 0.12); f.visible = i < Math.max(k, 1);
      folders.add(f);
    }
    folders.traverse(m => m.userData.tap = "dossiers");
  }
  setFolders(0);
  tappables.push({ obj: folders, key: "dossiers", label: "Post", anchor: new THREE.Vector3(0.05, DESK_Y + 0.33, 0.02) });

  // rode onderzoeksmap
  const caseF = new THREE.Group(); caseF.add(box(0.3, 0.025, 0.4, mat(0x8e2a20), 0, 0, 0)); caseF.add(box(0.12, 0.002, 0.08, mat(0xefe7d2), 0, 0.014, 0.05));
  caseF.position.set(-0.08, DESK_Y + 0.015, 0.32); caseF.rotation.y = -0.25; O.add(caseF);
  tappable(caseF, "onderzoek", "Case!", new THREE.Vector3(-0.08, DESK_Y + 0.22, 0.32));
  caseF.visible = false;

  // typemachine
  const tw = new THREE.Group();
  const twMat = mat(0x2b2e2c, { roughness: 0.4, metalness: 0.3 });
  tw.add(box(0.42, 0.08, 0.3, twMat, 0, DESK_Y + 0.04, 0));
  const tilt = box(0.42, 0.06, 0.16, twMat, 0, DESK_Y + 0.09, -0.08); tw.add(tilt);
  tw.add(cyl(0.035, 0.035, 0.5, mat(0x111111), 0, DESK_Y + 0.15, -0.12)); tw.children[2].rotation.z = Math.PI / 2;
  const paper = box(0.26, 0.2, 0.004, mat(0xf5f1e6), 0, DESK_Y + 0.24, -0.135, false); paper.rotation.x = -0.25; tw.add(paper);
  const keyMat = mat(0xd9d2bd);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) { const k = cyl(0.011, 0.011, 0.01, keyMat, -0.15 + c * 0.033 + r * 0.008, DESK_Y + 0.085 + r * 0.012, 0.11 - r * 0.03, 8); tw.add(k); }
  tw.add(box(0.2, 0.012, 0.025, keyMat, 0, DESK_Y + 0.083, 0.135));
  tw.position.set(0.68, 0, -0.18); tw.rotation.y = -0.3; O.add(tw);
  const twM = instance(M, "typemachine");
  if (twM) { tw.clear(); twM.position.y = DESK_Y; twM.scale.setScalar(1.12); tw.add(twM); }
  tappable(tw, "typemachine", "Typewriter", new THREE.Vector3(0.68, DESK_Y + 0.42, -0.18));

  // fotolijst
  const photoTex = canvasTex(160, 200, (g, w, h) => {
    g.fillStyle = "#b7aa8f"; g.fillRect(0, 0, w, h);
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, "#8ea0a6"); grd.addColorStop(1, "#c9bfa5"); g.fillStyle = grd; g.fillRect(8, 8, w - 16, h - 16);
    const fig = (x, s, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, 110 - 40 * s, 14 * s, 0, 7); g.fill(); g.fillRect(x - 15 * s, 120 - 26 * s, 30 * s, 70 * s); };
    fig(50, 1.1, "#3b3a35"); fig(102, 1.0, "#6a4a45"); fig(78, 0.7, "#2f4f6a");
    g.fillStyle = "rgba(255,240,200,.15)"; g.fillRect(0, 0, w, h);
  });
  const photo = new THREE.Group();
  photo.add(box(0.15, 0.19, 0.012, mat(0x2a1d12), 0, 0, 0));
  const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.16), lam({ map: photoTex })); pm.position.z = 0.007; photo.add(pm);
  photo.position.set(-0.6, DESK_Y + 0.095, -0.6); photo.rotation.set(-0.18, 0.4, 0); O.add(photo);
  tappable(photo, "gezin", "Family", new THREE.Vector3(-0.6, DESK_Y + 0.3, -0.6));

  // asbak + koffie
  const ashM = instance(M, "asbak"), cupM = instance(M, "koffiekop");
  if (ashM) { ashM.position.set(0.32, DESK_Y, 0.28); ashM.rotation.y = 0.6; O.add(ashM); }
  else O.add(cyl(0.06, 0.05, 0.025, mat(0x6b7f86, { roughness: 0.2, metalness: 0.5 }), 0.32, DESK_Y + 0.013, 0.28, 16));
  if (cupM) { cupM.position.set(-0.95, DESK_Y, 0.1); cupM.rotation.y = 2.2; O.add(cupM); }
  else { O.add(cyl(0.04, 0.035, 0.085, mat(0xf1ede2, { roughness: 0.3 }), -0.95, DESK_Y + 0.043, 0.1, 16)); O.add(cyl(0.036, 0.036, 0.002, mat(0x2b1a0e), -0.95, DESK_Y + 0.08, 0.1, 16)); }
  // rook
  // E5: de rook van de sigaret: twee dunne slierten die opkringelen (was een rij bolletjes)
  const wispTex = canvasTex(64, 256, (g, w, h) => { g.clearRect(0, 0, w, h); for (let y = 0; y < h; y++) { const k = 1 - y / h, wd = 5 + k * 26, al = 0.75 * Math.pow(1 - k, 0.7) * Math.min(1, (1 - k) * 0 + k * 14); const gr = g.createLinearGradient(w / 2 - wd, 0, w / 2 + wd, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.35, `rgba(255,255,255,${al})`); gr.addColorStop(0.5, `rgba(255,255,255,${al * 0.45})`); gr.addColorStop(0.68, `rgba(255,255,255,${al * 0.9})`); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, y, w, 1); } });
  const smokeO = [0, 1].map(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.62, 1, 26), new THREE.MeshBasicMaterial({ color: 0xd6d1c6, map: wispTex, transparent: true, opacity: i ? 0.22 : 0.36, depthWrite: false, side: THREE.DoubleSide })); m.userData.live = true; m.position.set(0.32, DESK_Y + 0.33, 0.28); m.rotation.y = i * 1.1; O.add(m); return m; });
  function wisp(t) { smokeO.forEach((m, i) => { const P = m.geometry.attributes.position; for (let r = 0; r <= 26; r++) { const k = 1 - r / 26, dx = Math.sin(k * 7.5 - t * 1.5 + i * 2) * 0.034 * k + Math.sin(k * 15 - t * 2.3) * 0.012 * k * k, wd = 0.012 + k * 0.05; P.setX(r * 2, dx - wd); P.setX(r * 2 + 1, dx + wd); } P.needsUpdate = true; }); }

  // kartotheekkast
  const cab = new THREE.Group();
  const cabMat = mat(0x5f6a5e, { metalness: 0.4, roughness: 0.5 });
  cab.add(box(0.62, 1.3, 0.55, cabMat, 0, 0.65, 0));
  const drawer = new THREE.Group(); cab.add(drawer);
  for (let i = 0; i < 4; i++) { const tgt = i === 3 ? drawer : cab; tgt.add(box(0.56, 0.28, 0.02, mat(0x6d786b, { metalness: 0.4, roughness: 0.45 }), 0, 0.2 + i * 0.31, 0.28)); tgt.add(box(0.14, 0.03, 0.03, brass, 0, 0.27 + i * 0.31, 0.3)); tgt.add(box(0.1, 0.05, 0.005, mat(0xefe7d2), 0, 0.22 + i * 0.31, 0.292)); }
  drawer.add(box(0.54, 0.24, 0.5, mat(0x56604f), 0, 1.13, 0.02)); for (let k = 0; k < 9; k++) drawer.add(box(0.48, 0.16, 0.004, mat(k % 3 ? 0xe9e2cc : 0xd9cfa9), 0, 1.2, -0.18 + k * 0.045));
  let drawerOpen = 0, drawerT = 0;
  cab.position.set(1.3, 0, -1.25); cab.rotation.y = -0.35; O.add(cab);
  tappable(cab, "kartotheek", "Card index", new THREE.Vector3(1.3, 1.62, -1.25));
  // radio (RFT) op de kast: aan/uit, nieuws van de beurt
  const radio = radioModel(); radio.position.set(1.3, 1.3, -1.25); radio.rotation.y = -0.35; radio.scale.setScalar(1.15); O.add(radio);
  tappable(radio, "radio", "Radio", new THREE.Vector3(1.05, 1.48, -1.05), "sm");
  let radioOn = false;
  // G3 · kantoor per tijdvak (historicus, BRONNEN.md → Spoor C · G3): kartotheekkast in Akte I van hout, daarna grijs staal;
  // in de hoek een tweede, houten kast met klembord en blokken (Akte I–II) of een stalen kast (Akte III);
  // erop een bandrecorder met spoelen (I–II, geen merk) of een kleine cassetterecorder (III, het MfS gebruikte aangepaste Geracords)
  const woodCab = mat(0x6a4a2c);
  const cabEra = era => cab.traverse(o => { if (!o.isMesh) return; if (!o.userData.m0) o.userData.m0 = o.material; const c = o.userData.m0.color; const grey = c && c.r < 0.5 && Math.abs(c.r - c.g) < 0.08 && Math.abs(c.g - c.b) < 0.08; o.material = era < 2 && grey ? woodCab : o.userData.m0; });
  const g3 = new THREE.Group(); g3.position.set(-0.72, 0, -1.26); O.add(g3);
  const g3dr = instance(M, "ph_vintage_wooden_drawer_01"); if (g3dr) { g3dr.scale.setScalar(0.55); g3.add(g3dr); }
  const g3st = new THREE.Group(); const stM = mat(0x6d786b); g3st.add(box(0.95, 0.6, 0.48, mat(0x5f6a5e), 0, 0.3, 0)); for (let i = 0; i < 2; i++) { g3st.add(box(0.44, 0.28, 0.02, stM, -0.24, 0.16 + i * 0.28, 0.25)); g3st.add(box(0.44, 0.26, 0.02, stM, 0.24, 0.16 + i * 0.28, 0.25)); } g3.add(g3st);
  const TOPY = 0.6;
  const g3clip = instance(M, "ph_clipboard"); if (g3clip) { g3clip.position.set(0.3, TOPY, 0.05); g3clip.rotation.y = -0.3; g3.add(g3clip); }
  const g3pad = instance(M, "ph_office_notepads"); if (g3pad) { g3pad.scale.setScalar(0.22); g3pad.position.set(0.0, TOPY, 0.12); g3.add(g3pad); }
  const reel = new THREE.Group(); reel.add(box(0.42, 0.13, 0.3, mat(0x4a4e48), 0, 0.065, 0)); reel.add(box(0.4, 0.01, 0.28, mat(0x2a2a28), 0, 0.135, 0));
  [-0.1, 0.1].forEach(x => { reel.add(cyl(0.075, 0.075, 0.012, mat(0x8a7a5a), x, 0.15, -0.02, 14)); reel.add(cyl(0.02, 0.02, 0.016, mat(0x1a1a1a), x, 0.152, -0.02, 8)); });
  for (let i = 0; i < 4; i++) reel.add(box(0.035, 0.02, 0.03, mat(0xd8d0bc), -0.09 + i * 0.06, 0.14, 0.12));
  reel.position.set(-0.3, TOPY, -0.02); g3.add(reel);
  const cass = new THREE.Group(); cass.add(box(0.3, 0.08, 0.18, mat(0x7a7a74), 0, 0.04, 0)); cass.add(box(0.12, 0.05, 0.005, mat(0x1e2228), -0.06, 0.05, 0.092)); for (let i = 0; i < 5; i++) cass.add(box(0.025, 0.012, 0.03, mat(0x2a2a2a), 0.03 + i * 0.03, 0.085, 0.04));
  cass.position.set(-0.3, TOPY, 0); g3.add(cass);
  const officeEra = era => { cabEra(era); if (g3dr) g3dr.visible = era < 3; g3st.visible = era >= 3 || !g3dr; reel.visible = era < 3; cass.visible = era >= 3; };
  officeEra(1);
  // handboek op het bureau
  const book = new THREE.Group(); book.add(box(0.17, 0.035, 0.24, mat(0x7a1b16), 0, DESK_Y + 0.018, 0)); book.add(box(0.16, 0.03, 0.005, mat(0xe6dcc0), 0.004, DESK_Y + 0.018, 0.12));
  book.position.set(-0.8, 0, 0.55); book.rotation.y = 0.3; O.add(book);
  tappable(book, "boek", "Handbook", new THREE.Vector3(-0.8, DESK_Y + 0.16, 0.55), "sm");
  // geldkistje: inventaris, eigen aantekeningen, onderscheidingen
  const kas = new THREE.Group(); const kasM = mat(0x5f6a5e, { metalness: 0.4 });
  kas.add(box(0.26, 0.09, 0.17, kasM, 0, DESK_Y + 0.045, 0)); const lid = new THREE.Group(); lid.add(box(0.26, 0.02, 0.17, mat(0x6d786b), 0, 0, 0.085)); lid.position.set(0, DESK_Y + 0.1, -0.085); kas.add(lid);
  kas.add(box(0.05, 0.02, 0.01, brass, 0, DESK_Y + 0.07, 0.09)); kas.position.set(0.95, 0, 0.42); kas.rotation.y = -0.5; O.add(kas);
  tappable(kas, "kassette", "Strongbox", new THREE.Vector3(0.95, DESK_Y + 0.2, 0.42), "sm");
  let lidOpen = 0;
  // prikbord met draden
  const pinTex = canvasTex(256, 192, (g, w, h) => { }, 1);
  let pinData = { cards: 0, threads: 0 };
  function drawPins() {
    const g = pinTex.userData.ctx; g.setTransform(1, 0, 0, 1, 0, 0); const w = 256, h = 192;
    g.fillStyle = "#b08a5a"; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(60,40,20,${Math.random() * 0.25})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    const n = Math.min(12, pinData.cards), pos = [];
    for (let i = 0; i < n; i++) { const x = 22 + (i % 4) * 58 + ((i * 13) % 9), y = 20 + Math.floor(i / 4) * 56 + ((i * 7) % 8); pos.push([x + 18, y + 4]); g.fillStyle = "#efe9d8"; g.fillRect(x, y, 38, 44); g.fillStyle = "#8a8070"; g.fillRect(x + 8, y + 8, 22, 18); g.fillStyle = "#555"; g.fillRect(x + 5, y + 32, 28, 3); }
    g.strokeStyle = "#c42a1f"; g.lineWidth = 2; for (let k = 0; k < Math.min(pinData.threads, 14) && pos.length > 1; k++) { const a = pos[(k * 3) % pos.length], b = pos[(k * 5 + 1) % pos.length]; if (a === b) continue; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    pos.forEach(([x, y]) => { g.fillStyle = "#d42a1e"; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); });
    if (!n) { g.fillStyle = "rgba(40,25,10,.6)"; g.font = "bold 18px Arial"; g.textAlign = "center"; g.fillText("EMPTY", w / 2, h / 2 + 6); }
    pinTex.needsUpdate = true;
  }
  drawPins();
  const pinG = new THREE.Group(); pinG.add(new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.54), lam({ map: pinTex }))); pinG.add(box(0.77, 0.59, 0.02, mat(0x3a2c1d), 0, 0, -0.012, false));
  pinG.position.set(-1.15, 1.62, -1.58); pinG.scale.setScalar(1.25); O.add(pinG);
  tappable(pinG, "prikbord", "Pinboard", new THREE.Vector3(-1.05, 2.0, -1.5));

  // eerste-persoonshanden (fase 4)
  const hands = createHands(O, oCam, {
    handset, folders, desk: DESK_Y, tw,
    stamp: (stampM && stampM.getObjectByName("Stamp")) || stamp, pad: stampM && stampM.getObjectByName("Pad"),
    carriage: twM && twM.getObjectByName("Carriage"), paperNode: twM && twM.getObjectByName("Paper"),
    cup: cupM || null, ash: new THREE.Vector3(0.32, DESK_Y, 0.28),
  }, { click: () => sfx.click(), paper: () => sfx.paper(), stamp: () => sfx.stamp(), key: () => sfx.type(1), ding: () => sfx.bell() });
  const oBase = new THREE.Vector3(); const look = { yaw: 0, pitch: 0, hold: 0 }; let idleT = 0;

  // deur
  const door = new THREE.Group(); door.add(box(0.95, 2.1, 0.05, mat(0x6b5236, { roughness: 0.5 }), 0, 1.05, 0)); door.add(cyl(0.03, 0.03, 0.08, brass, 0.38, 1.05, 0.05)); door.children[1].rotation.x = Math.PI / 2;
  door.position.set(-2.33, 0, -0.6); door.rotation.y = Math.PI / 2; O.add(door);
  // ---- kantoor afgewerkt (wens Sam, 7 dec) ----
  {
    const trim = mat(0xe0d8c2), dark = mat(0x3e2e1e), iron = mat(0xd8d2c0);
    // Polstertür: gecapitonneerde deur met kunstleer en knopen (zo zaten MfS-kantoren dicht), in een houten kozijn
    const pad = canvasTex(128, 256, (g, w, h) => { g.fillStyle = "#5a3a26"; g.fillRect(0, 0, w, h); for (let y = 12; y < h; y += 28) for (let x = (y / 28 % 2) * 16 + 12; x < w; x += 32) { const r = g.createRadialGradient(x, y, 1, x, y, 16); r.addColorStop(0, "rgba(0,0,0,.45)"); r.addColorStop(0.3, "rgba(255,220,180,.10)"); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(x - 16, y - 16, 32, 32); g.fillStyle = "#c8a860"; g.fillRect(x - 1.5, y - 1.5, 3, 3); } });
    door.add(box(0.86, 1.98, 0.06, lam({ map: pad }), 0, 1.03, 0.04));
    door.add(box(1.12, 0.08, 0.1, dark, 0, 2.16, 0)); door.add(box(0.08, 2.2, 0.1, dark, -0.52, 1.1, 0)); door.add(box(0.08, 2.2, 0.1, dark, 0.52, 1.1, 0));
    // plinten, schilderijlijst en kroonlijst rondom
    O.add(box(8, 0.1, 0.03, dark, 0, 0.05, -1.545, false)); O.add(box(0.03, 0.1, 6, dark, -2.295, 0.05, 0, false)); O.add(box(0.03, 0.1, 6, dark, 2.295, 0.05, 0, false));
    O.add(box(8, 0.05, 0.05, dark, 0, 0.97, -1.54, false)); O.add(box(0.05, 0.05, 6, dark, -2.29, 0.97, 0, false)); O.add(box(0.05, 0.05, 6, dark, 2.29, 0.97, 0, false));
    O.add(box(8, 0.03, 0.025, trim, 0, 2.55, -1.59, false)); O.add(box(0.025, 0.03, 6, trim, -2.34, 2.55, 0, false));
    O.add(box(8, 0.14, 0.12, trim, 0, 3.13, -1.55, false)); O.add(box(0.12, 0.14, 6, trim, -2.3, 3.13, 0, false)); O.add(box(0.12, 0.14, 6, trim, 2.3, 3.13, 0, false));
    // raam: diepe dagkant, vensterbank (terrazzo), gordijnen
    const reveal = mat(0xd8d0b8);
    O.add(box(1.62, 0.04, 0.32, mat(0x9a948a), 0.55, 1.2, -1.47, false));
    O.add(box(0.06, 1.15, 0.3, reveal, -0.24, 1.75, -1.48, false)); O.add(box(0.06, 1.15, 0.3, reveal, 1.34, 1.75, -1.48, false)); O.add(box(1.62, 0.06, 0.3, reveal, 0.55, 2.33, -1.48, false));
    const curt = canvasTex(64, 128, (g, w, h) => { g.fillStyle = "#8a6a3a"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { const gr = g.createLinearGradient(x, 0, x + 8, 0); gr.addColorStop(0, "rgba(0,0,0,.25)"); gr.addColorStop(0.5, "rgba(255,230,170,.15)"); gr.addColorStop(1, "rgba(0,0,0,.25)"); g.fillStyle = gr; g.fillRect(x, 0, 8, h); } for (let y = 6; y < h; y += 14) { g.fillStyle = "rgba(60,40,20,.25)"; g.fillRect(0, y, w, 2); } });
    [-0.1, 1.2].forEach(x => { const c = box(0.2, 1.05, 0.03, lam({ map: curt }), x, 1.78, -1.38, false); O.add(c); });
    O.add(cyl(0.012, 0.012, 1.56, brass, 0.55, 2.3, -1.38, 6)); O.children[O.children.length - 1].rotation.z = Math.PI / 2;
    // gietijzeren radiator onder het raam (Rippenheizkörper), met een thermostaatkraan uit de jaren vijftig
    const rad = new THREE.Group(); for (let i = 0; i < 16; i++) rad.add(box(0.05, 0.6, 0.14, iron, -0.42 + i * 0.056, 0.62, 0, false));
    rad.add(cyl(0.018, 0.018, 0.92, iron, 0, 0.36, 0, 6)); rad.children[rad.children.length - 1].rotation.z = Math.PI / 2; rad.add(cyl(0.025, 0.025, 0.06, brass, 0.5, 0.36, 0, 8));
    rad.position.set(0.55, 0, -1.47); O.add(rad);
    // plafondlamp: opaalglazen bol aan een stang
    const lampG = new THREE.Group(); lampG.add(cyl(0.008, 0.008, 0.3, dark, 0, 3.05, 0, 4)); const bol = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), new THREE.MeshBasicMaterial({ color: 0xf2e6c8 })); bol.position.y = 2.8; lampG.add(bol); lampG.add(cyl(0.06, 0.08, 0.05, brass, 0, 2.94, 0, 10));
    lampG.position.set(0.2, 0, -0.5); O.add(lampG);
    // elektrische wandklok (Nebenuhr): cijferblad als textuur, wijzers echt
    const face = canvasTex(128, 128, (g, w, h) => { g.fillStyle = "#f0ead8"; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = "#222"; for (let i = 0; i < 12; i++) { g.save(); g.translate(64, 64); g.rotate(i * Math.PI / 6); g.fillRect(-2, -58, 4, i % 3 ? 8 : 14); g.restore(); } g.font = "bold 9px Arial"; g.textAlign = "center"; g.fillText("VEB", 64, 92); });
    const clk = new THREE.Group(); clk.add(cyl(0.2, 0.2, 0.05, dark, 0, 0, 0, 24)); clk.children[0].rotation.x = Math.PI / 2;
    const cf = new THREE.Mesh(new THREE.CircleGeometry(0.185, 24), lam({ map: face })); cf.position.z = 0.027; clk.add(cf);
    const hH = box(0.014, 0.1, 0.006, mat(0x111111), 0, 0.04, 0.035, false), hM = box(0.01, 0.15, 0.006, mat(0x111111), 0, 0.065, 0.04, false);
    const pH = new THREE.Group(), pM = new THREE.Group(); pH.add(hH); pM.add(hM); pH.position.z = pM.position.z = 0; clk.add(pH, pM);
    clk.position.set(-2.33, 2.45, 0.6); clk.rotation.y = Math.PI / 2; O.add(clk);
    O.userData.clockHands = { pH, pM };
    // wimpel aan de muur: ‘Kollektiv der sozialistischen Arbeit’ (eretitel voor arbeidsteams, sinds 1959)
    const pen = canvasTex(128, 192, (g, w, h) => { g.fillStyle = "#b5231a"; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h * 0.72); g.lineTo(w / 2, h); g.lineTo(0, h * 0.72); g.closePath(); g.fill(); g.strokeStyle = "#d8b23e"; g.lineWidth = 4; g.stroke();
      g.fillStyle = "#e6c35a"; g.textAlign = "center"; g.font = "bold 12px Arial"; ["KOLLEKTIV", "DER", "SOZIALISTISCHEN", "ARBEIT"].forEach((t, i) => g.fillText(t, w / 2, 44 + i * 18)); });
    const wim = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.42), lam({ map: pen, transparent: true, alphaTest: 0.5 }));
    wim.position.set(-2.335, 1.85, 1.2); wim.rotation.y = Math.PI / 2; O.add(wim); O.add(cyl(0.006, 0.006, 0.34, brass, -2.33, 2.07, 1.2, 4)); O.children[O.children.length - 1].rotation.x = Math.PI / 2;
    // kapstok met jas en hoed naast de deur
    const coat = new THREE.Group(); coat.add(box(0.5, 0.04, 0.04, dark, 0, 1.85, 0)); coat.add(box(0.36, 0.95, 0.14, mat(0x3a3a34), 0.08, 1.33, 0.06)); coat.add(cyl(0.14, 0.15, 0.09, mat(0x2e2a26), -0.15, 1.92, 0.08, 12)); coat.add(cyl(0.2, 0.2, 0.012, mat(0x2e2a26), -0.15, 1.875, 0.08, 14));
    coat.position.set(-2.3, 0, -1.4); coat.rotation.y = Math.PI / 2; O.add(coat);
  }

  // ======================= WIJK =======================
  const D = new THREE.Scene();
  const fogCol = new THREE.Color(0xa7a497), fogWinter = new THREE.Color(0xb9bcbd);
  D.background = fogCol.clone(); D.fog = new THREE.Fog(fogCol, 100, 185);
  // lucht: koepel met verloop, zon en wolken (alleen in de loopmodus zichtbaar)
  const skyMat = new THREE.ShaderMaterial({
    uniforms: { top: { value: new THREE.Color(0x6f8db0) }, hor: { value: fogCol.clone() }, sunDir: { value: new THREE.Vector3(-0.45, 0.62, 0.3).normalize() }, t: { value: 0 }, cloud: { value: 0.55 } },
    vertexShader: "varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }",
    fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform vec3 sunDir; uniform float t; uniform float cloud; varying vec3 vD;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * n(p); p *= 2.03; a *= 0.5; } return s; }
      void main(){ vec3 d = normalize(vD); float y = max(d.y, 0.0);
        vec3 c = mix(hor, top, pow(y, 0.4));
        float sd = max(dot(d, sunDir), 0.0); c += vec3(1.0, 0.86, 0.6) * (pow(sd, 400.0) * 1.6 + pow(sd, 14.0) * 0.22);
        vec2 uv = d.xz / (y + 0.12) * 1.6 + vec2(t * 0.01, t * 0.004);
        float cl = smoothstep(1.0 - cloud, 1.15 - cloud * 0.5, fbm(uv)); cl *= smoothstep(0.0, 0.25, y);
        c = mix(c, mix(vec3(0.93, 0.92, 0.9), vec3(0.62, 0.63, 0.66), fbm(uv * 1.7 + 3.0)), cl * 0.85);
        c = mix(c, hor, smoothstep(0.18, 0.0, y));
        gl_FragColor = vec4(c, 1.0); }`,
    side: THREE.BackSide, depthWrite: false, fog: false,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), skyMat); sky.frustumCulled = false; sky.renderOrder = -10; sky.visible = false; sky.userData.noCol = true; D.add(sky);
  const dCam = new THREE.OrthographicCamera(-20, 20, 20, -20, 0.1, 400);
  dCam.position.set(55, 60, 55); dCam.lookAt(0, 0, 0);
  const controls = new OrbitControls(dCam, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.12;
  controls.minPolarAngle = 0.55; controls.maxPolarAngle = 1.1;
  controls.minZoom = 0.7; controls.maxZoom = 3.2; controls.screenSpacePanning = false;
  controls.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
  controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };
  controls.enabled = false; controls.target.set(3, 0, -4); dCam.position.set(58, 60, 51); dCam.lookAt(controls.target);
  const hemi = new THREE.HemisphereLight(0xd8dbe0, 0x6b6250, 1.1); D.add(hemi);
  // G1: de lucht als lichtbron (light.js). hemi blijft de knop voor de helderheid, maar licht zelf niet meer; de probe doet het.
  const SKYL = skyProbe(renderer, skyMat, { lite: LITE }); D.add(SKYL.probe); hemi.visible = false;
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.6); sun.position.set(-30, 50, 20); sun.castShadow = true;
  sun.shadow.mapSize.set(LITE ? 1024 : 2048, LITE ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 160 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
  D.add(sun, sun.target);
  const SUN_OFF = new THREE.Vector3(-30, 50, 20);
  // fase 5: dagdeel en weer per beurt (setSky). envK = factoren voor de lampen, envNight = nachtfilter in de nabewerking
  let env = { tod: "day", weather: "clear" }, envK = { hemi: 1, sun: 1 }, envNight = 0, envCor = 0.3, envFog = null;

  // ---------- ondergrond: kinderkopjes, Berliner Gehweg ----------
  const cobble = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#3a3936"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = -8 + ((y / 16) % 2) * 8; x < w; x += 16) { const v = 66 + Math.floor(Math.random() * 34); g.fillStyle = `rgb(${v},${v - 2},${v - 7})`; g.beginPath(); g.ellipse(x + 8, y + 8, 7, 6.5, 0, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(x + 4, y + 4, 6, 2); } for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(20,18,15,${Math.random() * 0.25})`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 10 + Math.random() * 30, 6 + Math.random() * 16, Math.random() * 3, 0, 7); g.fill(); } });
  cobble.wrapS = cobble.wrapT = THREE.RepeatWrapping;
  const walkTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#77736a"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 6) for (let x = (y / 6) % 2 * 3; x < w; x += 6) { const v = 112 + Math.floor(Math.random() * 30); g.fillStyle = `rgb(${v},${v - 3},${v - 10})`; g.fillRect(x, y, 5, 5); } for (let y = 0; y < h; y += 64) { const v = 158 + Math.floor(Math.random() * 14); g.fillStyle = `rgb(${v},${v - 4},${v - 12})`; g.fillRect(80, y + 2, 96, 60); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(80, y + 61, 96, 3); g.fillRect(175, y + 2, 2, 60); g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(80, y + 2, 96, 2); } for (let i = 0; i < 20; i++) { g.fillStyle = `rgba(30,25,20,${Math.random() * 0.15})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 12, 0, 7); g.fill(); } });
  walkTex.wrapS = walkTex.wrapT = THREE.RepeatWrapping;
  const streetMat = mat(0xffffff, { map: cobble }); const walkMat = mat(0xffffff, { map: walkTex });
  streetMat.userData.ph = "street"; walkMat.userData.ph = "walk";
  function strip(w, l, m, x, z, rot, y, rep) { let mm = m; const ph = m.userData.ph, across = rot ? l : w, along = rot ? w : l; if (ph && PHOTO[ph + "_c"]) { const n = ph === "walk" ? Math.max(1, Math.round(across / 1.32)) : across / 1.45, k = ph === "walk" ? 1.32 : 1.45, a = rot ? Math.PI / 2 : 0; mm = mat(0xffffff, { map: tiled(ph + "_c", n, along / k, a), normalMap: tiled(ph + "_n", n, along / k, a), normalScale: new THREE.Vector2(0.9, 0.9) }); } else if (m.map) { const t = m.map.clone(); t.needsUpdate = true; t.repeat.set(rot ? l / 2 : w / 2, rot ? w / 2 : l / 2); mm = mat(0xffffff, { map: t }); } const s = new THREE.Mesh(new THREE.PlaneGeometry(w, l), mm); s.rotation.x = -Math.PI / 2; s.position.set(x, y, z); s.receiveShadow = true; D.add(s); return mm; }
  const winterMats = [];
  const VZ0 = -22 * KS, VZ1 = 3.4 * CELL - 3.3, VLEN = VZ1 - VZ0 + 4, VMID = (VZ0 + VZ1) / 2, HL = 35 * KS;
  for (let i = -5; i <= 4; i++) { const x = (i + 0.5) * CELL; winterMats.push(strip(CELL - 4.2, VLEN, walkMat, x, VMID, false, 0.01)); winterMats.push(strip(ROAD, VLEN, streetMat, x, VMID, false, 0.02)); }
  for (let j = -3; j <= 2; j++) { const z = (j + 0.5) * CELL; winterMats.push(strip(HL * 2, CELL - 4.2, walkMat, 0, z, true, 0.012)); winterMats.push(strip(HL * 2, ROAD, streetMat, 0, z, true, 0.022)); }

  {
    const kerbG = []; const VX = [], HZ = [];
    for (let i = -5; i <= 4; i++) VX.push((i + 0.5) * CELL);
    for (let j = -3; j <= 2; j++) HZ.push((j + 0.5) * CELL);
    const seg = (a, b, cross) => { const out = []; let s0 = a; cross.forEach(c => { if (c - SIDE - 0.5 > s0 && c - SIDE - 0.5 < b) out.push([s0, c - SIDE - 0.5]); s0 = Math.max(s0, c + SIDE + 0.5); }); if (b > s0) out.push([s0, b]); return out; };
    const kb = (w, d, x, z) => { const geo = new THREE.BoxGeometry(w, 0.11, d); geo.translate(x, 0.055, z); kerbG.push(geo); };
    VX.forEach(x => seg(VZ0, VZ1, HZ).forEach(([a, b]) => [-SIDE - 0.07, SIDE + 0.07].forEach(o => kb(0.14, b - a, x + o, (a + b) / 2))));
    HZ.forEach(z => seg(-HL, HL, VX).forEach(([a, b]) => [-SIDE - 0.07, SIDE + 0.07].forEach(o => kb(b - a, 0.14, (a + b) / 2, z + o))));
    const kt = canvasTex(64, 64, (g, w, h) => { g.fillStyle = "#9d988c"; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { const v = 130 + Math.random() * 50; g.fillStyle = `rgb(${v},${v - 3},${v - 9})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } g.fillStyle = "rgba(0,0,0,.35)"; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 1, h); });
    kt.wrapS = kt.wrapT = THREE.RepeatWrapping; kt.repeat.set(8, 1);
    const km = new THREE.Mesh(mergeGeometries(kerbG), mat(0xffffff, { map: kt })); km.receiveShadow = true; km.userData.noCol = true; D.add(km);
    // putdeksels en afvoerroosters
    const mh = canvasTex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#2b2a27"; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill(); g.strokeStyle = "#4b4943"; g.lineWidth = 2; for (let r = 8; r < 30; r += 7) { g.beginPath(); g.arc(32, 32, r, 0, 7); g.stroke(); } g.fillStyle = "#4b4943"; g.fillRect(4, 31, 56, 2); g.fillRect(31, 4, 2, 56); });
    const mhm = lam({ map: mh, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const mhG = [];
    VX.forEach((x, i) => HZ.forEach((z, j) => { if ((i + j) % 2) return; const geo = new THREE.PlaneGeometry(0.6, 0.6); geo.rotateX(-Math.PI / 2); geo.translate(x + 0.3, 0.03, z + CELL / 2); mhG.push(geo); }));
    const mhMesh = new THREE.Mesh(mergeGeometries(mhG), mhm); mhMesh.receiveShadow = true; D.add(mhMesh);
  }
  dressStreets(D, { canvasTex, mat, lam, CELL }, { ROAD, VZ0, VZ1, HL, VX: [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4].map(i => (i + 0.5) * CELL), HZ: [-3, -2, -1, 0, 1, 2].map(j => (j + 0.5) * CELL) });

  // ---------- gevels ----------
  const SHOPS = ["HO LEBENSMITTEL", "FLEISCHEREI", "FRISEUR", "OBST · GEMÜSE", "KOHLENHANDLUNG", "GASTSTÄTTE", "SCHUHE", "DROGERIE", "BACKWAREN", "BLUMEN"];
  // ---- Altbau: één verdieping als strook (5 ramen) en een begane grond (deur of winkel) ----
  // Kastenfenster met stucwerk-omlijsting, kroonstuk, vensterbank, gordijnen; roet en vocht.
  function drawAltFloor(g, x0, y0, w, fh, color, cols, rnd, top, R) {
    color = tone(color, R);   // G5: grauwer per tijdvak, of hersteld (Husemannstraße 1987)
    g.fillStyle = hex(color); g.fillRect(x0, y0, w, fh);
    for (let i = 0; i < 70; i++) { const v = rnd() < 0.5 ? 0.9 : 1.07; g.fillStyle = shade(color, v); g.globalAlpha = 0.35; g.fillRect(x0 + rnd() * w, y0 + rnd() * fh, 2 + rnd() * 5, 1 + rnd() * 3); }
    g.globalAlpha = 1;
    for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(25,22,18,${0.05 + rnd() * 0.09})`; g.fillRect(x0 + rnd() * w, y0, 4 + rnd() * 16, fh); }
    altWear(g, x0, y0, w, fh, color, rnd, R);   // G5: afgevallen pleister, kogelgaten van 1945, dichtgesmeerde gaten
    // lijst onder de ramen
    g.fillStyle = shade(color, 1.12); g.fillRect(x0, y0 + fh - 9, w, 5); g.fillStyle = shade(color, 0.6); g.fillRect(x0, y0 + fh - 4, w, 4);
    const cw = w / cols;
    for (let c = 0; c < cols; c++) {
      const ww = cw * 0.44, hh = fh * 0.6, x = x0 + c * cw + (cw - ww) / 2, y = y0 + fh * 0.16;
      // omlijsting en kroonstuk
      g.fillStyle = shade(color, 1.2); g.fillRect(x - 6, y - 5, ww + 12, hh + 10);
      g.fillStyle = shade(color, 0.85); g.fillRect(x - 6, y + hh + 3, ww + 12, 2);
      if (crownGone(g, x, y, ww, color, rnd, R)) { /* G5: stucwerk afgeslagen */ }
      else if (top % 2 === 0) { g.fillStyle = shade(color, 1.25); g.beginPath(); g.moveTo(x - 9, y - 6); g.lineTo(x + ww / 2, y - 16); g.lineTo(x + ww + 9, y - 6); g.closePath(); g.fill(); g.fillStyle = shade(color, 0.7); g.fillRect(x - 9, y - 6, ww + 18, 2); }
      else { g.fillStyle = shade(color, 1.25); g.fillRect(x - 9, y - 12, ww + 18, 6); g.fillStyle = shade(color, 0.65); g.fillRect(x - 9, y - 6, ww + 18, 2); }
      // nis (diepte): donkere rand boven/links
      g.fillStyle = "#1b1a17"; g.fillRect(x, y, ww, hh);
      const open = rnd() < 0.06, lit = rnd() < 0.07;
      const sky = g.createLinearGradient(0, y, 0, y + hh); sky.addColorStop(0, lit ? "#f1cf86" : "#6f7c86"); sky.addColorStop(0.55, lit ? "#d9a856" : "#3a434a"); sky.addColorStop(1, lit ? "#b07e3a" : "#262c31");
      g.fillStyle = sky; g.fillRect(x + 3, y + 3, ww - 3, hh - 3);
      if (open) { g.fillStyle = "#121110"; g.fillRect(x + 3, y + 3, ww / 2 - 2, hh - 3); }
      // gordijnen
      if (!open && rnd() < 0.7) { g.fillStyle = rnd() < 0.5 ? "rgba(235,230,215,.75)" : "rgba(214,196,160,.75)"; g.fillRect(x + 3, y + 3, ww * 0.22, hh - 3); g.fillRect(x + ww * 0.78, y + 3, ww * 0.22, hh - 3); if (rnd() < 0.5) { g.fillStyle = "rgba(240,236,225,.5)"; g.fillRect(x + 3, y + 3, ww - 3, hh * 0.28); } }
      // kozijn: middenstijl en kalf (wit geschilderd hout)
      g.fillStyle = "#d9d3c2"; g.fillRect(x + ww / 2 - 2, y + 2, 4, hh - 2); g.fillRect(x + 2, y + hh * 0.3, ww - 2, 3);
      g.fillStyle = "#e6e1d2"; g.fillRect(x, y, ww, 2); g.fillRect(x, y, 2, hh);
      g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(x + 5, y + hh * 0.35, 4, hh * 0.5);
      // bloembak
      if (rnd() < 0.15) { g.fillStyle = "#6a4a2c"; g.fillRect(x + 2, y + hh - 9, ww - 4, 9); g.fillStyle = rnd() < 0.5 ? "#b8402e" : "#5f7a3a"; for (let k = 0; k < 6; k++) g.fillRect(x + 4 + k * (ww - 8) / 6, y + hh - 14, 5, 6); }
      // vocht onder de vensterbank
      g.fillStyle = "rgba(25,22,18,.18)"; g.fillRect(x + 2, y + hh + 5, ww - 4, fh * 0.2);
    }
    altSoot(g, x0, y0, w, fh, rnd, R);   // G5: roet en regenstrepen
  }
  function drawAltGround(g, x0, y0, w, fh, color, rnd, shop, R) {
    color = tone(color, R);
    const plin = shade(color, 0.72);
    g.fillStyle = plin; g.fillRect(x0, y0, w, fh);
    // rustica-voegen
    g.fillStyle = shade(color, 0.55); for (let yy = y0 + 10; yy < y0 + fh; yy += 14) g.fillRect(x0, yy, w, 2);
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(20,18,15,${rnd() * 0.15})`; g.fillRect(x0 + rnd() * w, y0 + fh * 0.5 + rnd() * fh * 0.5, 6 + rnd() * 20, 4 + rnd() * 10); }
    g.fillStyle = shade(color, 1.1); g.fillRect(x0, y0, w, 7); g.fillStyle = shade(color, 0.5); g.fillRect(x0, y0 + 7, w, 2);
    groundWear(g, x0, y0, w, fh, color, rnd, R);   // G5: zoutuitslag, 1992 affiches en graffiti
    const door = (dx, dw) => {
      g.fillStyle = shade(color, 1.15); g.fillRect(dx - 6, y0 + fh * 0.12, dw + 12, fh * 0.88);
      g.fillStyle = "#1a1714"; g.fillRect(dx, y0 + fh * 0.16, dw, fh * 0.84);
      g.fillStyle = "#4a3222"; g.fillRect(dx + 3, y0 + fh * 0.36, dw / 2 - 4, fh * 0.64); g.fillRect(dx + dw / 2 + 1, y0 + fh * 0.36, dw / 2 - 4, fh * 0.64);
      g.fillStyle = "#2f2016"; for (let k = 0; k < 2; k++) { g.fillRect(dx + 7 + k * (dw / 2), y0 + fh * 0.42, dw / 2 - 14, fh * 0.22); g.fillRect(dx + 7 + k * (dw / 2), y0 + fh * 0.7, dw / 2 - 14, fh * 0.22); }
      g.fillStyle = "#5a6670"; g.fillRect(dx + 3, y0 + fh * 0.19, dw - 6, fh * 0.14); g.fillStyle = "#c9b47a"; g.fillRect(dx + dw / 2 - 1, y0 + fh * 0.6, 2, 6);
      g.fillStyle = "#e6dfcc"; g.fillRect(dx + dw / 2 - 9, y0 + fh * 0.04, 18, 9); g.fillStyle = "#222"; g.font = "bold 8px Arial"; g.textAlign = "center"; g.fillText(String(1 + Math.floor(rnd() * 60)), dx + dw / 2, y0 + fh * 0.04 + 8);
    };
    // fase 5c: hofpoort (Durchfahrt naar de binnenplaats) en portiek met pilasters
    if (shop === "GATE" || shop === "PORTAL") {
      const cw = w / 5;
      const win = c => { const ww = cw * 0.42, x = x0 + c * cw + (cw - ww) / 2, y = y0 + fh * 0.22, hh = fh * 0.5; g.fillStyle = shade(color, 1.05); g.fillRect(x - 5, y - 5, ww + 10, hh + 10); g.fillStyle = "#1b1a17"; g.fillRect(x, y, ww, hh); g.fillStyle = "#3d454a"; g.fillRect(x + 3, y + 3, ww - 3, hh - 3); g.fillStyle = "#cfc8b6"; g.fillRect(x + ww / 2 - 2, y, 4, hh); if (rnd() < 0.4) { g.fillStyle = "#3a3d38"; for (let k = 0; k < hh; k += 6) g.fillRect(x, y + k, ww, 3); } };
      if (shop === "GATE") {
        const gx = x0 + cw * 0.35, gw = cw * 1.5, top = y0 + fh * 0.14, r = gw / 2;
        g.fillStyle = shade(color, 1.18); g.fillRect(gx - 10, top + r - 10, gw + 20, y0 + fh - top - r + 10); g.beginPath(); g.arc(gx + r, top + r, r + 10, Math.PI, 0); g.fill();
        // tunnel: donker, achteraan het licht van de binnenplaats
        const tg = g.createLinearGradient(0, top, 0, y0 + fh); tg.addColorStop(0, "#0d0c0b"); tg.addColorStop(1, "#1c1a17");
        g.fillStyle = tg; g.beginPath(); g.moveTo(gx, y0 + fh); g.lineTo(gx, top + r); g.arc(gx + r, top + r, r, Math.PI, 0); g.lineTo(gx + gw, y0 + fh); g.fill();
        g.fillStyle = "#5a6048"; g.fillRect(gx + gw * 0.3, y0 + fh * 0.5, gw * 0.4, fh * 0.5); g.fillStyle = "#7a7a62"; g.fillRect(gx + gw * 0.36, y0 + fh * 0.62, gw * 0.1, fh * 0.38);
        g.fillStyle = "#3a2a1c"; g.fillRect(gx + gw * 0.3, y0 + fh * 0.9, gw * 0.4, fh * 0.1);
        // halfopen houten poortvleugel met rijen panelen
        g.fillStyle = "#4a3424"; g.fillRect(gx + 2, top + r * 0.6, gw * 0.2, y0 + fh - top - r * 0.6);
        g.fillStyle = "#2f2016"; for (let k = 0; k < 4; k++) g.fillRect(gx + 6, top + r * 0.7 + k * fh * 0.17, gw * 0.2 - 8, fh * 0.12);
        g.fillStyle = shade(color, 1.3); g.fillRect(gx + r - 8, top - 6, 16, 18);                   // sluitsteen
        g.fillStyle = "#e6dfcc"; g.fillRect(gx + gw + 14, y0 + fh * 0.3, 18, 10); g.fillStyle = "#222"; g.font = "bold 8px Arial"; g.textAlign = "center"; g.fillText(String(1 + Math.floor(rnd() * 60)), gx + gw + 23, y0 + fh * 0.3 + 8);
        win(3); win(4);
      } else {
        const dx = x0 + 2 * cw + cw / 2 - 40, dw = 80;
        g.fillStyle = shade(color, 1.25); g.fillRect(dx - 22, y0 + fh * 0.06, 14, fh * 0.94); g.fillRect(dx + dw + 8, y0 + fh * 0.06, 14, fh * 0.94);
        g.fillStyle = shade(color, 1.35); g.fillRect(dx - 28, y0 + fh * 0.02, dw + 56, 12);
        door(dx, dw); [0, 1, 3, 4].forEach(win);
        g.fillStyle = shade(color, 0.85); g.fillRect(dx - 14, y0 + fh - 8, dw + 28, 8);
      }
      return;
    }
    if (shop && shop.startsWith("2:")) {                               // tweede winkeltype: twee etalages, deur in het midden
      const name = shop.slice(2), sw = w - 36, sx = x0 + 18;
      g.fillStyle = "#2a2723"; g.fillRect(sx, y0 + fh * 0.12, sw, fh * 0.88);
      g.fillStyle = "#1f3a5a"; g.fillRect(sx + 6, y0 + fh * 0.15, sw - 12, fh * 0.2);
      g.fillStyle = "#ece4cc"; g.font = `bold ${Math.floor(fh * 0.14)}px Arial`; g.textAlign = "center"; g.fillText(name, sx + sw / 2, y0 + fh * 0.3);
      for (const k of [0, 1]) {
        const ex = sx + 10 + k * (sw / 2 + 34), ew = sw / 2 - 54;
        const win = g.createLinearGradient(0, y0 + fh * 0.4, 0, y0 + fh); win.addColorStop(0, "#a2acae"); win.addColorStop(0.5, "#56605f"); win.addColorStop(1, "#2c3030");
        g.fillStyle = win; g.fillRect(ex, y0 + fh * 0.42, ew, fh * 0.46);
        g.fillStyle = "#d8d2c0"; g.fillRect(ex, y0 + fh * 0.88, ew, 5);
        for (let q = 0; q < 4; q++) { g.fillStyle = ["#c8b48a", "#8a5a3a", "#e6dcc0", "#6a7a5a"][(q + k) % 4]; g.fillRect(ex + 8 + q * ew * 0.22, y0 + fh * 0.66 + (q % 2) * 6, ew * 0.16, fh * 0.2); }
        g.fillStyle = "rgba(255,255,255,.14)"; g.fillRect(ex + 6, y0 + fh * 0.44, 4, fh * 0.4);
      }
      door(sx + sw / 2 - 30, 60);
      return;
    }
    if (shop) {
      const sx = x0 + 18, sw = w - 140;
      g.fillStyle = "#2a2723"; g.fillRect(sx, y0 + fh * 0.12, sw, fh * 0.88);
      g.fillStyle = "#e2d9bc"; g.fillRect(sx + 6, y0 + fh * 0.16, sw - 12, fh * 0.2);
      g.fillStyle = "#1d1d1d"; g.font = `bold ${Math.floor(fh * 0.15)}px Arial`; g.textAlign = "center"; g.fillText(shop, sx + sw / 2, y0 + fh * 0.32);
      const win = g.createLinearGradient(0, y0 + fh * 0.4, 0, y0 + fh); win.addColorStop(0, "#9aa6aa"); win.addColorStop(0.4, "#55605f"); win.addColorStop(1, "#2c3030");
      g.fillStyle = win; g.fillRect(sx + 6, y0 + fh * 0.42, sw * 0.62, fh * 0.5);
      g.fillStyle = "rgba(240,210,140,.35)"; g.fillRect(sx + 10, y0 + fh * 0.72, sw * 0.55, fh * 0.18);
      for (let k = 0; k < 7; k++) { g.fillStyle = ["#b8402e", "#d8b23e", "#e6dcc0", "#5f7a3a", "#3a5a7a"][k % 5]; g.fillRect(sx + 16 + k * sw * 0.08, y0 + fh * 0.76, sw * 0.05, fh * 0.12); }
      g.fillStyle = "#3a2a1c"; g.fillRect(sx + sw * 0.7, y0 + fh * 0.4, sw * 0.24, fh * 0.6); g.fillStyle = "#6a7a82"; g.fillRect(sx + sw * 0.72, y0 + fh * 0.44, sw * 0.2, fh * 0.3);
      door(x0 + w - 96, 64);
    } else {
      const cw = w / 5;
      for (let c = 0; c < 5; c++) {
        if (c === 2) { door(x0 + c * cw + cw / 2 - 34, 68); continue; }
        const ww = cw * 0.42, x = x0 + c * cw + (cw - ww) / 2, y = y0 + fh * 0.22, hh = fh * 0.5;
        g.fillStyle = shade(color, 1.05); g.fillRect(x - 5, y - 5, ww + 10, hh + 10);
        g.fillStyle = "#1b1a17"; g.fillRect(x, y, ww, hh); g.fillStyle = "#3d454a"; g.fillRect(x + 3, y + 3, ww - 3, hh - 3);
        g.fillStyle = "#cfc8b6"; g.fillRect(x + ww / 2 - 2, y, 4, hh);
        if (rnd() < 0.5) { g.fillStyle = "#3a3d38"; for (let k = 0; k < hh; k += 6) g.fillRect(x, y + k, ww, 3); }   // rolluik / tralies
      }
    }
  }
  // G5: gevelteksturen worden per tijdvak opnieuw getekend (zelfde canvas, zelfde zaadje): FAC = alles wat meetekent
  const FAC = [];
  function facTex(w, h, draw, reg = true, R = false) { const t = canvasTex(w, h, draw, LITE ? 1 : 1.5); t.userData.R = R; t.userData.fac = 1; if (reg) FAC.push(t); return t; }
  function redrawFacades(onlyR) {
    FAC.forEach(t => { const u = t.userData; if (onlyR && !u.R) return; if (u.base) { t.needsUpdate = true; return; } const g = u.ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, u.canvas.width, u.canvas.height); g.scale(u.k, u.k); u.draw(g, u.canvas.width / u.k, u.canvas.height / u.k); t.needsUpdate = true; });
  }
  const seeded = s0 => { let s = s0; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
  // volledige gevel (voor de stad rondom in border.js); reg = false voor plekken die zelf per tijdvak bouwen
  function facadeOld(color, floors, cols, seed, shop, reg = true) {
    return facTex(512, 512, (g, w, h) => {
      const rnd = seeded(seed), fh = h / floors;
      for (let f = 0; f < floors - 1; f++) drawAltFloor(g, 0, f * fh, w, fh, color, cols, rnd, f);
      drawAltGround(g, 0, (floors - 1) * fh, w, fh, color, rnd, shop);
    }, reg);
  }
  // gedeelde stroken (herhaald per verdieping) voor de speelwijk: weinig geheugen, veel detail. R = Husemannstraße.
  const stripCache = new Map();
  function altStrip(color, variant, floors, R) {
    const key = color + "|" + variant + "|" + floors + "|" + (R ? 1 : 0);
    if (stripCache.has(key)) return stripCache.get(key);
    const baseKey = color + "|" + variant + "|" + (R ? 1 : 0);
    let base = stripCache.get(baseKey);
    if (!base) { const s0 = 7 + variant * 131 + (color % 997) + (R ? 5 : 0);
      base = facTex(512, 256, (g, w, h) => { const rnd = seeded(s0); drawAltFloor(g, 0, 0, w, h / 2, color, 5, rnd, variant, R); drawAltFloor(g, 0, h / 2, w, h / 2, color, 5, rnd, variant + 1, R); }, true, R);
      base.wrapS = base.wrapT = THREE.RepeatWrapping; stripCache.set(baseKey, base); }
    const t = base.clone(); t.repeat.set(1, (floors - 1) / 2); t.offset.set(0, ((floors - 1) % 2) * 0.5); t.userData = { base, R, fac: 1 }; t.needsUpdate = true; FAC.push(t);
    stripCache.set(key, t); return t;
  }
  function altGround(color, variant, shop, R) {
    const key = "g|" + color + "|" + variant + "|" + shop + "|" + (R ? 1 : 0);
    if (stripCache.has(key)) return stripCache.get(key);
    const s0 = 91 + variant * 57 + (color % 991) + (R ? 5 : 0);
    const t = facTex(512, 160, (g, w, h) => drawAltGround(g, 0, 0, w, h, color, seeded(s0), shop, R), true, R);
    stripCache.set(key, t); return t;
  }
  function firewall(color, seed) { return facTex(128, 128, (g, w, h) => drawFirewall(g, w, h, color, seeded(seed))); }
  // from = tijdvak waarin het blok er kwam (veroudert daarna); gable = kopgevel zonder ramen
  function facadeWBS(color, floors, cols, seed, accent, reg = true, from = 1, gable = false) {
    return facTex(512, 512, (g, w, h) => drawWBS(g, w, h, color, floors, cols, seeded(seed), accent, Math.max(0, FS.st - from), gable), reg);
  }
  const roofMat = mat(0x3c3833), tarMat = mat(0x34332f), chimMat = mat(0x5e534a);
  const allChimneys = [];
  // vensterbanken en kroonlijsten worden aan het eind samengevoegd tot één mesh (weinig draw calls)
  const detailGeos = { sill: [], ledge: [], dark: [], rail: [] };
  const _m4 = new THREE.Matrix4(), _o3 = new THREE.Object3D();
  function addDetail(kind, g, w, h, d, x, y, z) { _o3.position.set(x, y, z); _o3.rotation.set(0, 0, 0); _o3.scale.set(1, 1, 1); _o3.updateMatrix(); const geo = new THREE.BoxGeometry(w, h, d).applyMatrix4(_o3.matrix); geo.userData = { owner: g }; detailGeos[kind].push(geo); }
  const GF = 1.4;   // hoogte begane grond
  // markiezen: gestreept doek (fase 5c)
  const AWN = [["#7a2a22", "#d8cdb0"], ["#2e4a3a", "#cfc6a8"], ["#3a4a6a", "#d8d2c0"], ["#8a6a2a", "#e0d6b8"]].map(([a, b]) => { const t = canvasTex(64, 16, (gg, w, h) => { for (let i = 0; i < 8; i++) { gg.fillStyle = i % 2 ? b : a; gg.fillRect(i * 8, 0, 8, h); } gg.fillStyle = "rgba(0,0,0,.18)"; gg.fillRect(0, h - 3, w, 3); }); t.wrapS = THREE.RepeatWrapping; t.repeat.set(4, 1); return lam({ map: t, side: THREE.DoubleSide }); });
  function oldBlock(g, wdt, dep, floors, color, seed, shop, fire, R) {
    const U = (floors - 1) * 1.15, H = GF + U + 0.35;
    const v = seed % 3;
    const fU = mat(0xffffff, { map: altStrip(color, v, floors, R) }), fU2 = mat(0xffffff, { map: altStrip(color, (v + 1) % 3, floors, R) });
    const gF = mat(0xffffff, { map: altGround(color, v, shop || "", R) }), gB = mat(0xffffff, { map: altGround(color, (v + 1) % 3, "", R) });
    const fw = fire ? mat(0xffffff, { map: firewall(color, seed) }) : null;
    const sideU = fw || fU2, sideG = fw || gB;
    g.add(box(wdt, GF, dep, [sideG, sideG, roofMat, roofMat, gF, gB], 0, GF / 2, 0));
    g.add(box(wdt, U, dep, [sideU, sideU, roofMat, roofMat, fU, fU2], 0, GF + U / 2, 0));
    // attiek / dakrand
    g.add(box(wdt, 0.35, dep, mat(shade(color, 0.92)), 0, GF + U + 0.175, 0));
    addDetail("ledge", g, wdt + 0.22, 0.12, dep + 0.22, 0, GF + U + 0.36, 0);         // kroonlijst
    addDetail("ledge", g, wdt + 0.1, 0.08, dep + 0.1, 0, GF + 0.02, 0);               // lijst boven de begane grond
    for (let f = 1; f < floors - 1; f++) addDetail("ledge", g, wdt + 0.05, 0.05, dep + 0.05, 0, GF + f * 1.15 - 0.03, 0);
    // vensterbanken (voor- en achtergevel; zijgevels alleen zonder brandmuur)
    for (let f = 0; f < floors - 1; f++) for (let c = 0; c < 5; c++) {
      const y = GF + f * 1.15 + 1.15 * 0.2, x = -wdt / 2 + (c + 0.5) * wdt / 5;
      addDetail("sill", g, wdt / 5 * 0.55, 0.05, 0.12, x, y, dep / 2 + 0.05); addDetail("sill", g, wdt / 5 * 0.55, 0.05, 0.12, x, y, -dep / 2 - 0.05);
      if (!fire) { const zz = -dep / 2 + (c + 0.5) * dep / 5; addDetail("sill", g, 0.12, 0.05, dep / 5 * 0.55, wdt / 2 + 0.05, y, zz); addDetail("sill", g, 0.12, 0.05, dep / 5 * 0.55, -wdt / 2 - 0.05, y, zz); }
    }
    // dak: laag schilddak met dakpannen-kleur
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, Math.max(wdt, dep) * 0.66, 1.0, 4, 1), relief(mat(0x4a3e36), "roof")); r.rotation.y = Math.PI / 4; r.scale.set(wdt / Math.max(wdt, dep), 1, dep / Math.max(wdt, dep)); r.position.y = H + 0.5; g.add(r);
    for (let k = 0; k < 3; k++) { const cx = (k - 1) * wdt * 0.3, cz = (k % 2 ? 1 : -1) * dep * 0.2; g.add(box(0.35, 1.1, 0.35, chimMat, cx, H + 0.7, cz)); addDetail("dark", g, 0.42, 0.08, 0.42, cx, H + 1.27, cz); if (k === 1) g.userData.chim = [cx, H + 1.3, cz]; }
    // E7: dakkapellen en antennes: het dak is wat je op de wijkkaart ziet
    for (let k = 0; k < 4; k++) { const q = k < 2 ? -1 : 1, dx = (k % 2 ? 1 : -1) * wdt * 0.2; if ((seed + k) % 5 === 0) continue; addDetail("sill", g, 0.5, 0.42, 0.62, dx, H + 0.3, q * dep * 0.33); addDetail("dark", g, 0.3, 0.24, 0.04, dx, H + 0.32, q * (dep * 0.33 + 0.32)); addDetail("dark", g, 0.6, 0.06, 0.74, dx, H + 0.53, q * dep * 0.33); }
    if (seed % 3 !== 1) { const ax = wdt * 0.12, az = -dep * 0.05; addDetail("rail", g, 0.035, 1.3, 0.035, ax, H + 1.45, az); [0.95, 1.2, 1.45, 1.7].forEach((y, i) => addDetail("rail", g, 0.62 - i * 0.1, 0.025, 0.025, ax, H + 0.35 + y, az)); }
    // balkons met smeedijzeren hek
    for (let f = 1; f < floors; f++) if ((seed + f) % 3 === 0) { const bx = wdt * 0.1, by = GF + (f - 1) * 1.15 + 0.12, bz = dep / 2 + 0.24; g.add(box(0.9, 0.08, 0.46, mat(0x5a5650), bx, by, bz)); addDetail("rail", g, 0.9, 0.4, 0.012, bx, by + 0.24, bz + 0.22); addDetail("rail", g, 0.012, 0.4, 0.46, bx - 0.44, by + 0.24, bz); addDetail("rail", g, 0.012, 0.4, 0.46, bx + 0.44, by + 0.24, bz); }
    // stoep voor de voordeur
    if (!shop) addDetail("ledge", g, 0.9, 0.1, 0.25, 0, 0.05, dep / 2 + 0.12);
    // fase 5c: begane grond in 3D — poortomlijsting, portiek met treden en luifel, markies boven de etalage
    const fz = dep / 2, px = u => -wdt / 2 + u * wdt;                  // u = positie op de gevel (0..1)
    if (shop === "GATE") {
      const a = px(0.07 - 0.01), b = px(0.07 + 0.3 + 0.01), gwM = b - a;
      addDetail("ledge", g, 0.1, GF * 0.86, 0.08, a - 0.03, GF * 0.43, fz + 0.04); addDetail("ledge", g, 0.1, GF * 0.86, 0.08, b + 0.03, GF * 0.43, fz + 0.04);
      addDetail("ledge", g, gwM + 0.26, 0.1, 0.1, (a + b) / 2, GF * 0.92, fz + 0.05);
      addDetail("dark", g, 0.06, 0.06, 0.04, a + 0.02, 0.2, fz + 0.03); addDetail("dark", g, 0.06, 0.06, 0.04, b - 0.02, 0.2, fz + 0.03);   // radstootstenen
    } else if (shop === "PORTAL") {
      addDetail("ledge", g, 0.9, 0.06, 0.32, 0, 0.03, fz + 0.16); addDetail("ledge", g, 0.75, 0.06, 0.2, 0, 0.09, fz + 0.1);
      addDetail("ledge", g, 0.92, 0.05, 0.22, 0, GF * 0.97, fz + 0.11);
      for (const sx of [-0.43, 0.43]) addDetail("ledge", g, 0.08, GF * 0.92, 0.06, sx, GF * 0.46, fz + 0.03);
    } else if (shop && shop !== "GASTSTÄTTE") {
      const two = shop.startsWith("2:"), u0 = 0.035, u1 = two ? 0.965 : 0.762;
      const aw = px(u1) - px(u0), ax = (px(u0) + px(u1)) / 2;
      const col = AWN[(seed >> 2) % AWN.length];
      const m = new THREE.Mesh(new THREE.BoxGeometry(aw, 0.02, 0.36), col); m.position.set(ax, GF * 0.6, fz + 0.17); m.rotation.x = 0.42; m.castShadow = true; m.userData.noCol = true; g.add(m);
      const v = new THREE.Mesh(new THREE.PlaneGeometry(aw, 0.07), col); v.position.set(ax, GF * 0.6 - 0.1, fz + 0.335); m.userData.noCol = true; v.userData.noCol = true; g.add(v);
      addDetail("ledge", g, aw + 0.06, 0.06, 0.06, ax, GF * 0.88, fz + 0.03);
      addDetail("sill", g, aw, 0.05, 0.1, ax, GF * 0.12, fz + 0.04);
    }
    // fase 5: ramen voor de avond (licht aan/uit) — zelfde raster als de gevelstrook
    for (let f = 0; f < floors - 1; f++) for (let c = 0; c < 5; c++) {
      const y = GF + f * 1.15 + 1.15 * 0.54, x = -wdt / 2 + (c + 0.5) * wdt / 5, ww = wdt / 5 * 0.41, hh = 1.15 * 0.56;
      addWinSpot(g, x, y, dep / 2 + 0.012, 0, ww, hh); addWinSpot(g, -x, y, -dep / 2 - 0.012, Math.PI, ww, hh);
      if (f >= 1) dishSpots.push({ g, x: x + ww * 0.3, y: y - hh * 0.42, z: dep / 2 + 0.16, ry: 0 });   // G5: schotel aan het raam (1992)
      if (!fire) { const zz = -dep / 2 + (c + 0.5) * dep / 5, wd = dep / 5 * 0.41; addWinSpot(g, wdt / 2 + 0.012, y, -zz, Math.PI / 2, wd, hh); addWinSpot(g, -wdt / 2 - 0.012, y, zz, -Math.PI / 2, wd, hh); }
    }
    // fase 5: voordeur in 3D die opengaat als je ervoor staat (deurpositie = die op de gevelstrook)
    const DU = !shop ? [0.5, 68] : shop === "PORTAL" ? [0.5, 80] : shop && shop.startsWith("2:") ? [0.5, 60] : shop && shop !== "GATE" ? [(512 - 96 + 32) / 512, 64] : null;
    if (DU) addDoor(g, px(DU[0]), DU[1] / 512 * wdt, fz);
    return H;
  }
  // ---------- fase 5: ramen en deuren ----------
  const winSpots = [], doors = [], dishSpots = [], pSpots = [];
  function addWinSpot(g, x, y, z, ry, w, h, mfs) { winSpots.push({ g, x, y, z, ry, w, h, mfs }); }
  const doorTex = canvasTex(32, 64, (gg, w, h) => { gg.fillStyle = "#4a3222"; gg.fillRect(0, 0, w, h); gg.fillStyle = "#2f2016"; gg.fillRect(5, 6, w - 10, h * 0.36); gg.fillRect(5, h * 0.52, w - 10, h * 0.4); gg.fillStyle = "#5c4030"; gg.fillRect(0, 0, w, 2); gg.fillRect(0, 0, 2, h); gg.fillStyle = "#c9b47a"; gg.fillRect(w - 6, h * 0.46, 3, 5); });
  const doorMat = mat(0xffffff, { map: doorTex }), hallMat = new THREE.MeshBasicMaterial({ color: 0x15110d });
  function addDoor(g, cx, dw, fz) {
    const hgt = GF * 0.64, lw = dw / 2;
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(dw * 0.98, hgt), hallMat); hole.position.set(cx, hgt / 2, fz + 0.006); g.add(hole);
    const leaves = [-1, 1].map(sd => { const pv = new THREE.Group(); pv.position.set(cx + sd * lw, 0, fz + 0.022);
      const m = new THREE.Mesh(new THREE.BoxGeometry(lw - 0.01, hgt, 0.03), doorMat); m.position.set(-sd * lw / 2, hgt / 2, 0); pv.add(m); g.add(pv); pv.userData.sd = sd; return pv; });
    [hole, ...leaves].forEach(o => o.traverse(m => { m.userData.noCol = true; }));
    doors.push({ g, leaves, lx: cx, lz: fz + 0.3, a: 0, open: false, wx: 0, wz: 0 });
  }
  function windowFrames(g, wdt, hgt, dep, floors, cols, loggia, mfs) {
    const fh = hgt / floors, cw = wdt / cols;
    for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) { if (loggia(c)) continue;
      const x = -wdt / 2 + (c + 0.5) * cw, y = hgt - (f + 0.45) * fh;
      addWinSpot(g, x, y, dep / 2 + 0.012, 0, cw * 0.62, fh * 0.46, mfs); addWinSpot(g, -x, y, -dep / 2 - 0.012, Math.PI, cw * 0.62, fh * 0.46, mfs); }
  }
  function flushDetails() {
    const mats = { sill: mat(0xb9b2a0), ledge: mat(0xa59d8a), dark: mat(0x2a2a28), rail: lam({ map: canvasTex(256, 128, (g, w, h) => {   // E5: smeedijzeren balkonhek: stijlen met een krul
      g.clearRect(0, 0, w, h); g.strokeStyle = "#1c1c1a"; g.fillStyle = "#1c1c1a"; g.fillRect(0, 0, w, 9); g.fillRect(0, h - 9, w, 9); g.fillRect(0, 26, w, 4); g.lineWidth = 5;
      for (let x = 0; x <= w; x += 21.33) { g.fillRect(x - 2.5, 0, 5, h); g.lineWidth = 3; g.beginPath(); g.arc(x + 10.6, 72, 7, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x + 10.6, 30); g.lineTo(x + 10.6, 65); g.moveTo(x + 10.6, 79); g.lineTo(x + 10.6, h); g.stroke(); } }), alphaTest: 0.4, side: THREE.DoubleSide }) };
    Object.entries(detailGeos).forEach(([k, list]) => {
      if (!list.length) return;
      const geos = list.map(geo => { const o = geo.userData.owner; o.updateMatrixWorld(true); return geo.applyMatrix4(o.matrixWorld); });
      const m = new THREE.Mesh(mergeGeometries(geos), mats[k]); m.castShadow = k !== "sill"; m.receiveShadow = true; m.userData.noCol = true; D.add(m);
      list.length = 0;
    });
  }

  // stad rondom, de grens en het Westen (border.js)
  const SUR = buildSurroundings(D, { canvasTex, mat, lam, CELL, facadeOld, facadeWBS });
  const groundMat = SUR.groundMat;

  // DDR-vlag
  const flags = [], poleFlags = [];   // controleronde: de vlaggen aan de mast wisselen in 1990 (zonder staatswapen)
  const flagBRD = (() => { const t = canvasTex(96, 64, (g, w, h) => { g.fillStyle = "#141414"; g.fillRect(0, 0, w, h / 3); g.fillStyle = "#c42a1f"; g.fillRect(0, h / 3, w, h / 3); g.fillStyle = "#e0b62a"; g.fillRect(0, 2 * h / 3, w, h / 3); }, 1); return lam({ map: t, side: THREE.DoubleSide }); })();
  const flagMat = (() => { const t = canvasTex(96, 64, (g, w, h) => { g.fillStyle = "#141414"; g.fillRect(0, 0, w, h / 3); g.fillStyle = "#c42a1f"; g.fillRect(0, h / 3, w, h / 3); g.fillStyle = "#e0b62a"; g.fillRect(0, 2 * h / 3, w, h / 3); g.fillStyle = "#c42a1f"; g.beginPath(); g.arc(w / 2, h / 2, 13, 0, 7); g.fill(); g.strokeStyle = "#e0b62a"; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, h / 2, 10, 0, 7); g.stroke(); }, 1); return lam({ map: t, side: THREE.DoubleSide }); })();


  // spandoeken met leuzen die per jaar wisselen (SLOGANS in data.js)
  const banners = [];
  function drawBanners(lines) { banners.forEach(t => { const gg = t.userData.ctx; gg.setTransform(1, 0, 0, 1, 0, 0); const w = 64, h = 256; gg.fillStyle = "#b8231a"; gg.fillRect(0, 0, w, h); gg.fillStyle = "#f2e9d4"; gg.font = "bold 12px Arial"; gg.textAlign = "center"; const L = lines || ["FÜR", "FRIEDEN", "UND", "SOZIA-", "LISMUS"]; L.forEach((tx, i) => gg.fillText(tx, w / 2, 128 - (L.length - 1) * 17 + i * 34)); t.needsUpdate = true; }); }
  // gebouwen
  const bGroups = {};
  const dTappables = [];
  const used = new Set([...BUILDINGS, ...LANDMARKS].map(b => b.x + "," + b.z));
  BUILDINGS.forEach((b, idx) => {
    const g = new THREE.Group(); const x = b.x * CELL, z = b.z * CELL; g.position.set(x, 0, z);
    const base = b.color;
    if (b.kind === "altbau") {
      const gt = ["shop", "GATE", "shop2", "PORTAL", "shop", "GATE"][idx % 6], sn = SHOPS[(idx * 7 + 3) % SHOPS.length];
      oldBlock(g, 4.4, 4.4, 5, base, idx * 77 + 3, gt === "shop" ? sn : gt === "shop2" ? "2:" + sn : gt, true);
    } else if (b.kind === "platte") {
      // R4: in 1961 (en voor de Dimitroffstraße ook in 1976) stond hier nog een Altbau; beide versies, setDistrict({ era }) wisselt
      const og = new THREE.Group(); g.add(og); g.userData.eraOld = og; g.userData.newFrom = b.id === "greif" ? 2 : 3;
      { const fo = mat(0xffffff, { map: facadeOld(0x9a8f80, 5, 5, idx * 31 + 7, null) }), sd = mat(0x8d8474); og.add(box(5.4, 6.2, 3.6, [sd, sd, roofMat, roofMat, fo, fo], 0, 3.1, 0)); og.add(box(0.4, 1, 0.4, mat(0x6a5a4a), 1.6, 6.7, 0.5)); }
      const pg = new THREE.Group(); g.add(pg); g.userData.eraNew = pg;
      { const g = pg;
      const from = b.id === "greif" ? 2 : 3, acc = idx % 2 ? "#b8642e" : "#6f8a4a";   // G5: veroudert vanaf het jaar dat hij er kwam
      const t = facadeWBS(base, 11, 10, idx * 51 + 9, acc, true, from); const m = mat(0xffffff, { map: t }); const roof = tarMat;
      const tE = facadeWBS(base, 11, 4, idx * 51 + 19, acc, true, from, true); const mE = mat(0xffffff, { map: tE });
      g.add(box(5.6, 12.4, 3.0, [mE, mE, roof, roof, m, m], 0, 6.2, 0));
      windowFrames(g, 5.6, 12.4, 3.0, 11, 10, c => c === 2 || c === 7);
      platte3D(g, { w: 5.6, h: 12.4, d: 3.0, floors: 11, cols: 10, loggias: [2, 7], accent: acc }).forEach(sp => pSpots.push(sp));   // G5: loggia's in 3D
      g.add(box(1.3, 1, 1.3, mat(0x77736a), 1.8, 12.9, 0));
      if (b.id === "greif") {
        const sl = canvasTex(256, 32, (gg, w, h) => { gg.fillStyle = "rgba(0,0,0,0)"; gg.clearRect(0, 0, w, h); gg.fillStyle = "#d42a1e"; gg.font = "bold 22px Arial"; gg.textAlign = "center"; gg.fillText("BERLIN · HAUPTSTADT DER DDR", w / 2, 24); }, 1);
        const sm = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 0.7), new THREE.MeshBasicMaterial({ map: sl, transparent: true, side: THREE.DoubleSide })); sm.position.set(0, 13.4, 1.0); g.add(sm);
        for (let k = -2; k <= 2; k++) g.add(box(0.05, 0.9, 0.05, mat(0x333333), k * 1.2, 12.8, 1.0));
      } else {
        const bn = canvasTex(64, 256, (gg, w, h) => { }, 1); banners.push(bn);
        const bm = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 4.6), lam({ map: bn, side: THREE.DoubleSide })); bm.position.set(-2.82, 6.5, 0); bm.rotation.y = -Math.PI / 2; g.add(bm);
      }
      }
    } else if (b.kind === "kerk") {
      const brick = canvasTex(128, 128, (gg, w, h) => { gg.fillStyle = "#7d5442"; gg.fillRect(0, 0, w, h); gg.strokeStyle = "#5c3c2e"; for (let yy = 0; yy < h; yy += 8) { gg.beginPath(); gg.moveTo(0, yy); gg.lineTo(w, yy); gg.stroke(); for (let xx = (yy / 8) % 2 * 8; xx < w; xx += 16) { gg.beginPath(); gg.moveTo(xx, yy); gg.lineTo(xx, yy + 8); gg.stroke(); } } gg.fillStyle = "rgba(20,15,10,.25)"; gg.fillRect(0, 0, w, h * 0.3); });
      brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(2, 2);
      const m = mat(0xffffff, { map: brick });
      g.add(box(3.2, 4.6, 5.4, m, 0, 2.3, 0.4));
      const sh = new THREE.Shape(); sh.moveTo(-1.75, 0); sh.lineTo(1.75, 0); sh.lineTo(0, 2.3); sh.lineTo(-1.75, 0);
      const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 5.6, bevelEnabled: false }), mat(0x3e3b37)); roof.position.set(0, 4.6, -2.4); g.add(roof);
      g.add(box(1.9, 11, 1.9, m, 0, 5.5, -2.7));
      const sp = new THREE.Mesh(new THREE.ConeGeometry(1.4, 5.5, 4), mat(0x4f7a64)); sp.rotation.y = Math.PI / 4; sp.position.set(0, 13.75, -2.7); g.add(sp);
      g.add(box(0.05, 1, 0.05, mat(0xc9a64a), 0, 17, -2.7)); g.add(box(0.5, 0.05, 0.05, mat(0xc9a64a), 0, 17.2, -2.7));
      [[-1.61, 2.4], [1.61, 2.4]].forEach(([xx, yy]) => { for (let k = 0; k < 3; k++) g.add(box(0.05, 1.6, 0.5, lam({ color: 0xd9b46a, emissive: 0x3a2a10 }), xx, yy, -0.8 + k * 1.4, false)); });
    } else if (b.kind === "fabriek") {
      const brick = canvasTex(128, 128, (gg, w, h) => { gg.fillStyle = "#6e4b3c"; gg.fillRect(0, 0, w, h); gg.fillStyle = "#3a3330"; for (let x = 8; x < w; x += 24) gg.fillRect(x, 30, 14, 40); gg.fillStyle = "rgba(0,0,0,.3)"; gg.fillRect(0, 0, w, 14); });
      const m = mat(0xffffff, { map: brick });
      g.add(box(5.2, 3.6, 4.8, m, 0, 1.8, 0));
      for (let k = 0; k < 4; k++) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.9, 4.8, 3), mat(0x56504a)); st.rotation.set(Math.PI / 2, 0, Math.PI / 2); st.scale.set(1, 1, 0.9); st.position.set(-1.9 + k * 1.27, 4.0, 0); g.add(st); }
      g.add(cyl(0.35, 0.5, 11, mat(0x7a4a3a), 1.8, 5.5, 1.8)); g.add(cyl(0.3, 0.42, 8, mat(0x7a4a3a), 0.6, 4, 2.0));
      const sgn = canvasTex(256, 32, (gg, w, h) => { gg.fillStyle = "#e7dfc8"; gg.fillRect(0, 0, w, h); gg.fillStyle = "#1d1d1d"; gg.font = "bold 20px Arial"; gg.textAlign = "center"; gg.fillText("VEB BERGMANN-BORSIG", w / 2, 23); }, 1);
      const sm = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.55), lam({ map: sgn })); sm.position.set(0, 3.1, 2.41); g.add(sm);
      allChimneys.push(new THREE.Vector3(x + 1.8 * 0.86, 11.2, z + 1.8 * 0.86), new THREE.Vector3(x + 0.6 * 0.86, 8.2, z + 2.0 * 0.86));
    } else if (b.kind === "school") {
      const t = facadeWBS(0xcfc6a8, 4, 10, 999, "#c9a23a"); const m = mat(0xffffff, { map: t });
      g.add(box(5.4, 4.6, 2.4, [m, m, tarMat, tarMat, m, m], 0, 2.3, -1.2));
      g.add(box(2.2, 4.6, 3.4, [m, m, tarMat, tarMat, m, m], -1.6, 2.3, 1.3));
      const field = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), mat(0x8a6a4a)); field.rotation.x = -Math.PI / 2; field.position.set(1.3, 0.03, 1.4); g.add(field);
      g.userData.flag = [1.6, 0, 2.0];
    } else if (b.kind === "kliniek") {
      const t = facadeWBS(0xd8d4c6, 5, 8, 123, "#4a7aa0"); const m = mat(0xffffff, { map: t });
      g.add(box(4.8, 5.6, 3.6, [m, m, tarMat, tarMat, m, m], 0, 2.8, 0));
      const sgn = canvasTex(256, 32, (gg, w, h) => { gg.fillStyle = "#1f4f86"; gg.fillRect(0, 0, w, h); gg.fillStyle = "#fff"; gg.font = "bold 20px Arial"; gg.textAlign = "center"; gg.fillText("POLIKLINIK", w / 2, 23); }, 1);
      const sm = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.4), lam({ map: sgn, emissive: 0x102030 })); sm.position.set(0, 4.9, 1.82); g.add(sm);
    } else if (b.kind === "cafe") {
      oldBlock(g, 3.8, 3.6, 4, 0x6f645a, 444, "GASTSTÄTTE", false);
      g.add(box(2.6, 1, 0.08, lam({ color: 0xffc26a, emissive: 0x8a5a1a }), 0, 0.9, 1.84, false));
    } else if (b.kind === "konsum") {
      g.add(box(5.2, 2.8, 4, mat(0xa9b0a2), 0, 1.4, 0));
      g.add(box(5.4, 0.3, 4.2, mat(0x6f7570), 0, 2.95, 0));
      const sign = canvasTex(256, 48, (gg, w, h) => { gg.fillStyle = "#e7e2d2"; gg.fillRect(0, 0, w, h); gg.fillStyle = "#1f4f86"; gg.font = "bold 30px Arial"; gg.textAlign = "center"; gg.fillText("KAUFHALLE", w / 2, 35); }, 1);
      const sm = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.65), lam({ map: sign })); sm.position.set(0, 2.4, 2.01); g.add(sm);
      g.add(box(4, 1, 0.06, lam({ color: 0xcbd8d8, emissive: 0x333a3a }), 0, 0.9, 2.01, false));
    } else if (b.kind === "mfs") {
      const t = facadeWBS(0x5f625c, 6, 9, 31, "#555"); const m = mat(0xffffff, { map: t });
      g.add(box(5, 7, 3.6, [m, m, tarMat, tarMat, m, m], 0, 3.5, 0));
      windowFrames(g, 5, 7, 3.6, 6, 9, c => c === 2 || c === 6, true);
      g.add(cyl(0.05, 0.05, 3, mat(0x333333), 1.8, 8.5, 0.8)); g.add(cyl(0.05, 0.05, 2, mat(0x333333), 1.4, 8, -0.8));
      for (let k = -6; k <= 6; k++) g.add(box(0.06, 1.8, 0.06, mat(0x444444), k * 0.45, 0.9, 2.8));
      g.add(box(5.6, 0.05, 0.05, mat(0x444444), 0, 1.7, 2.8));
      g.userData.flag = [-2.2, 0, 2.6];
    }
    if (g.userData.chim) { const c = g.userData.chim; allChimneys.push(new THREE.Vector3(x + c[0] * 0.86, c[1], z + c[2] * 0.86)); }
    if (g.userData.flag) { const [fx, , fz] = g.userData.flag; g.add(cyl(0.05, 0.05, 5, mat(0xbbbbbb), fx, 2.5, fz, 6)); const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.9), flagMat); fl.position.set(fx + 0.76, 4.5, fz); g.add(fl); flags.push(fl); poleFlags.push(fl); }
    g.scale.set(0.86, 1, 0.86);
    g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } m.userData.bld = b.id; });
    const ring = new THREE.Mesh(new THREE.RingGeometry(3.6, 4.0, 4), new THREE.MeshBasicMaterial({ color: 0xd8b23e, transparent: true, opacity: 0.85 }));
    ring.rotation.set(-Math.PI / 2, 0, Math.PI / 4); ring.position.y = 0.06; ring.visible = false; g.add(ring); g.userData.ring = ring;
    const bug = new THREE.Mesh(new THREE.OctahedronGeometry(0.45), new THREE.MeshBasicMaterial({ color: 0xd1302a }));
    bug.visible = false; g.add(bug); g.userData.bug = bug;
    const imM = new THREE.Group(); g.add(imM); g.userData.ims = imM;
    const box3 = new THREE.Box3().setFromObject(g); g.userData.height = box3.max.y;
    bug.position.y = box3.max.y + 1.2; imM.position.y = box3.max.y + 0.6;
    D.add(g); bGroups[b.id] = g; dTappables.push(g);
  });

  drawBanners();
  // R3: herkenningspunten op het raster en de Hochbahn over de Schönhauser Allee
  const LMK = { canvasTex, mat, lam, box, cyl, CELL, SIDE }, lGroups = {};
  LANDMARKS.forEach(l => { const g = new THREE.Group(); g.position.set(l.x * CELL, 0, l.z * CELL); buildLandmark(g, l.kind, LMK); g.traverse(m => { if (!m.userData.bld) m.userData.bld = "l:" + l.id; }); D.add(g); lGroups[l.id] = g; dTappables.push(g); });
  const HBAHN = buildHochbahn(D, LMK, -4.5 * CELL, VZ0, VZ1, -1.5 * CELL); dTappables.push(HBAHN.g);
  const winterChims = [];
  // opvulling: gesloten Altbau-blokken zoals in Prenzlauer Berg
  const OLDCOLS = [0x8c8577, 0x7d776c, 0x9a9182, 0x857a68, 0x6f6a62, 0xa0957f, 0x7a7266];
  let fi = 0;
  // G5: steigers. De Husemannstraße (tussen Sredzki- en Wörther Straße: het blok bij x −4, z 0) 1984–86 in de steigers,
  // in 1992 de eerste particuliere sanering op twee andere blokken.
  const smallCasters = [];   // G6: zie schaduw-LOD
  const fillG = [];   // G6: vulblokken, na de botsing samengevoegd
  const SCAF = { hus: [], y92: [] }, HUS = "-4,0", Y92 = new Set(["-1,0", "0,-1"]);
  for (let bx = -5; bx <= 5; bx++) for (let bz = -2; bz <= 2; bz++) {
    if (used.has(bx + "," + bz)) continue;
    const g = new THREE.Group(); g.position.set(bx * CELL, 0, bz * CELL);
    const k = (bx * 7 + bz * 13 + 50) % 10;
    if (k === 0) { // braakliggend: kolenopslag en schuurtjes
      wasteLot(g, { canvasTex, mat, lam }, 300 + bx * 17 + bz * 5);
    } else {
      const floors = 4 + ((bx + bz + 9) % 3), id = bx + "," + bz, hus = id === HUS;
      const Hh = oldBlock(g, 4.4, 4.4, floors, OLDCOLS[fi % OLDCOLS.length], 1000 + fi * 37, [SHOPS[fi % SHOPS.length], "GATE", null, "2:" + SHOPS[(fi + 4) % SHOPS.length], "PORTAL", null][fi % 6], k < 4 && !hus, hus);
      if (hus) {   // steiger aan de kant van de Husemannstraße (wereld +x; het blok staat 180° gedraaid)
        const sc = scaffold(4.4, Hh - 0.3, { sign: { bg: "#b8231a", fg: "#f2e9d4", t1: "750 JAHRE BERLIN", t2: "Rekonstruktion Husemannstraße" } }); sc.rotation.y = -Math.PI / 2; sc.position.set(-2.2, 0, 0); g.add(sc); sc.visible = false; SCAF.hus.push(sc);
      }
      if (Y92.has(id)) { const sc = scaffold(4.4, Hh - 0.3, { netCol: 0xd8d8d0, sign: { bg: "#f2f0e8", fg: "#1d3f7a", t1: "SANIERUNG", t2: "Fassade · Dach · Fenster" } }); sc.position.set(0, 0, 2.2); g.add(sc); sc.visible = false; SCAF.y92.push(sc); }
      if (g.userData.chim) { const c = g.userData.chim; const sg = bz % 2 ? 1 : -1; const vv = new THREE.Vector3(bx * CELL + sg * c[0] * 0.86, c[1], bz * CELL + sg * c[2] * 0.86); (fi % 2 === 0 ? allChimneys : winterChims).push(vv); }
    }
    g.rotation.y = (bz % 2 ? 0 : Math.PI);
    g.scale.set(0.86, 1, 0.86);
    g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    D.add(g); fillG.push(g); fi++;
  }
  flushDetails();
  // G5: schotelantennes (1992) aan de ramen van de Altbauten en in de loggia's van de Plattenbauten
  D.updateMatrixWorld(true);
  const DISH = [dishes(D, dishSpots, 0.06), dishes(D, pSpots, 0.3)];
  const facSet = (era, year, key) => {
    const ch = facStage(era, year, key); if (ch) redrawFacades(ch === "hus");
    SCAF.hus.forEach(sc => sc.visible = husScaffold()); SCAF.y92.forEach(sc => sc.visible = FS.st >= 4); DISH.forEach(m => m.visible = FS.st >= 4);
  };

  // fase 5: verlichte ramen als één InstancedMesh; per raam aan/uit via de schaal
  const paneTex = canvasTex(32, 48, (gg, w, h) => { const gr = gg.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#fff0c4"); gr.addColorStop(1, "#e6a855"); gg.fillStyle = gr; gg.fillRect(0, 0, w, h);
    gg.fillStyle = "rgba(150,80,30,.55)"; gg.fillRect(0, 0, 7, h); gg.fillRect(w - 7, 0, 7, h); gg.fillStyle = "rgba(60,40,25,.85)"; gg.fillRect(w / 2 - 1.5, 0, 3, h); gg.fillRect(0, h * 0.28, w, 2); gg.fillStyle = "rgba(255,255,255,.25)"; gg.fillRect(10, h * 0.34, 3, h * 0.5); });
  const winLit = (() => {
    const geo = new THREE.PlaneGeometry(1, 1), n = winSpots.length;
    const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: paneTex, polygonOffset: true, polygonOffsetFactor: -2 }), n);
    m.userData.noCol = true; m.castShadow = false; m.receiveShadow = false; m.raycast = () => {}; m.frustumCulled = false;
    const mats = [], on = new Uint8Array(n), tv = new Uint8Array(n), base = [];
    const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _mm = new THREE.Matrix4(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
    const _c = new THREE.Color();
    winSpots.forEach((w, i) => { w.g.updateMatrixWorld(true);
      _mm.compose(_v.set(w.x, w.y, w.z), _q.setFromEuler(_e.set(0, w.ry, 0)), _s.set(w.w, w.h, 1)).premultiply(w.g.matrixWorld); mats.push(_mm.clone());
      tv[i] = !w.mfs && (i * 7919) % 11 === 0 ? 1 : 0;
      const k = 0.8 + ((i * 2654435761) >>> 0) % 100 / 400; base.push(_c.setRGB(k, k * (0.92 + ((i * 31) % 9) / 100), k * 0.85).clone()); m.setColorAt(i, base[i]); m.setMatrixAt(i, zero); });
    m.visible = false; D.add(m);
    let frac = 0, mfsFrac = 0, tick = 0;
    const set = (i, v) => { if (on[i] === v) return; on[i] = v; m.setMatrixAt(i, v ? mats[i] : zero); m.instanceMatrix.needsUpdate = true; };
    const sealed = new Uint8Array(n);
    const want = i => !sealed[i] && winSpots[i].g.visible !== false && Math.random() < (winSpots[i].mfs ? mfsFrac : frac) ? 1 : 0;
    // R2: verzegelde flats. Wie weg is (gearresteerd, gevlucht), diens ramen blijven donker, met een papieren zegel.
    const sealTex = canvasTex(32, 48, (gg, w, h) => { gg.fillStyle = "#15181b"; gg.fillRect(0, 0, w, h);
      gg.save(); gg.translate(w / 2, h / 2); gg.fillStyle = "#f2ecd8"; [-0.9, 0.9].forEach(a => { gg.save(); gg.rotate(a); gg.fillRect(-w, -5, w * 2, 10); gg.restore(); }); gg.fillStyle = "#c22a1f"; gg.beginPath(); gg.arc(0, 0, 6, 0, 7); gg.fill(); gg.restore(); });   // donker raam, papieren kruis, rood zegel
    const sm = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ map: sealTex, emissive: 0x2a2620, polygonOffset: true, polygonOffsetFactor: -2 }), 48);
    sm.userData.noCol = true; sm.raycast = () => {}; sm.frustumCulled = false; sm.count = 0; D.add(sm);
    const byB = {}; BUILDINGS.forEach(b => { const g = bGroups[b.id]; if (!b.res || !g) return; byB[b.id] = []; winSpots.forEach((w, i) => { if ((w.g === g || w.g.parent === g) && w.ry === 0 && !w.mfs) byB[b.id].push(i); }); const L = byB[b.id]; for (let k = L.length - 1; k > 0; k--) { const j = (k * 7919 + b.x * 31 + b.z * 17) % (k + 1); [L[k], L[j]] = [L[j], L[k]]; } });
    return {
      env(tod, weather) { const zon = tod === "morning" && !winter && weather === "clear"; frac = zon ? 0.03 : { morning: 0.22, dusk: 0.42, night: 0.2 }[tod] || (weather === "rain" || weather === "fog" ? 0.04 : 0); mfsFrac = tod === "day" ? 0 : zon ? 0.12 : 0.6;
        m.visible = frac > 0 || mfsFrac > 0; for (let i = 0; i < n; i++) set(i, want(i)); },
      update(dt, t, night) { if (!m.visible) return; tick += dt;
        // af en toe gaat er ergens een licht aan of uit
        while (tick > 0.35) { tick -= 0.35; const i = (Math.random() * n) | 0; set(i, want(i)); }
        // televisie: blauwig flakkeren achter een paar ramen ('s avonds en 's nachts)
        if (night) { for (let i = 0; i < n; i++) if (tv[i] && on[i]) { const f = 0.55 + 0.25 * Math.sin(t * 9 + i) * Math.sin(t * 3.7 + i * 2); m.setColorAt(i, _c.setRGB(f * 0.55, f * 0.7, f)); } m.instanceColor.needsUpdate = true; }
      },
      seal(gone) { sealed.fill(0); let c = 0; Object.entries(gone || {}).forEach(([bid, k]) => { (byB[bid] || []).filter(i => winSpots[i].g.visible !== false).slice(0, Math.min(12, k * 2)).forEach(i => { if (c >= 48) return; sealed[i] = 1; set(i, 0); sm.setMatrixAt(c++, mats[i]); }); }); sm.count = c; sm.instanceMatrix.needsUpdate = true; },
      resetTv() { for (let i = 0; i < n; i++) if (tv[i]) m.setColorAt(i, base[i]); if (m.instanceColor) m.instanceColor.needsUpdate = true; },
    };
  })();
  // deuren: wereldpositie voor de afstandscontrole
  doors.forEach(d => { d.g.updateMatrixWorld(true); const v = d.g.localToWorld(new THREE.Vector3(d.lx, 0, d.lz)); d.wx = v.x; d.wz = v.z; d.leaves.forEach(l => l.traverse(o => { o.castShadow = false; })); });

  // straatmeubilair: peitschenleuchten, litfaßsäulen, telefooncel
  const poleMat = mat(0x3f4a44), lampHead = lam({ color: 0xfff0c0, emissive: 0x6a5a30 });
  const coronaPos = [], coronas = [];
  const coronaMat = new THREE.SpriteMaterial({ map: canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,240,200,1)"); gr.addColorStop(0.18, "rgba(255,214,140,.55)"); gr.addColorStop(0.5, "rgba(255,190,110,.12)"); gr.addColorStop(1, "rgba(255,180,100,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,240,210,.25)"; g.fillRect(0, 31, w, 2); }), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.3, fog: false });
  const lampsG = new THREE.Group(); D.add(lampsG);   // G6: alle lantaarns in één groep, na de botsing samengevoegd
  for (let i = -5; i <= 4; i++) for (let j = -2; j <= 2; j++) {
    if ((i + j) % 2) continue;
    const x = (i + 0.5) * CELL + SIDE + 0.35, z = j * CELL;
    const l = new THREE.Group(); l.add(cyl(0.05, 0.07, 3.6, poleMat, 0, 1.8, 0, 6));
    const arm = box(0.06, 0.06, 1.0, poleMat, 0, 3.75, -0.42); arm.rotation.x = 0.35; l.add(arm);
    l.add(box(0.22, 0.12, 0.35, lampHead, 0, 3.85, -0.85)); l.position.set(x, 0, z); l.rotation.y = Math.PI / 2; lampsG.add(l);
    l.updateMatrixWorld(true); coronaPos.push(new THREE.Vector3(0, 3.76, -0.85).applyMatrix4(l.matrixWorld));
  }
  coronaPos.forEach(p => { const sp = new THREE.Sprite(coronaMat); sp.position.copy(p); sp.scale.setScalar(1.3); sp.renderOrder = 5; D.add(sp); coronas.push(sp); });
  const posterTex = canvasTex(128, 64, (g, w, h) => { const cols = ["#c42a1f", "#e6dcc0", "#2a4a7a", "#d8b23e", "#4a6a3a"]; for (let i = 0; i < 8; i++) { g.fillStyle = cols[i % 5]; g.fillRect(i * 16, 0, 16, h); g.fillStyle = "#1d1d1d"; g.fillRect(i * 16 + 3, 10, 10, 3); g.fillRect(i * 16 + 3, 40, 8, 2); } });
  posterTex.wrapS = THREE.RepeatWrapping;
  const setPosters = era => { drawPosters(posterTex.userData.ctx, 128, 64, era); posterTex.needsUpdate = true; };   // G3: affiches per tijdvak
  const SPECIAL = [];
  // R3: vrijetijdsplekken (Konnopke, Colosseum, Kegelbahn, Eisdiele, BFC, planetarium)
  SPECIAL.push({ id: "c:ubahn", get label() { return "U " + HBAHN.name; }, anchor: new THREE.Vector3(HBAHN.x, 8.1, HBAHN.stationZ) }); HBAHN.name = "Dimitroffstraße";   // X4a
  const spotLbl = buildSpots(D, { canvasTex, mat, lam, box, CELL }, dTappables); spotLbl.forEach(x => SPECIAL.push(x));
  LANDMARKS.forEach(l => SPECIAL.push({ id: "l:" + l.id, get label() { return l.name; }, anchor: lGroups[l.id].position.clone().add(new THREE.Vector3(0, l.kind === "stadium" ? 9 : l.kind === "tower" ? 12.5 : 4, 0)) }));
  [[-1, 0.5], [2, -0.5], [-3, 1.5], [0, -1.5], [3, 1.5]].forEach(([i, j], k) => { const c = new THREE.Group(); c.add(cyl(0.38, 0.38, 2.2, lam({ map: posterTex }), 0, 1.1, 0, 10)); c.add(cyl(0.46, 0.42, 0.25, mat(0x2f4a3a), 0, 2.3, 0, 10)); c.position.set((i + 0.5) * CELL - SIDE - 0.65, 0, j * CELL + 1.3); D.add(c);
    if (k === 0) { c.scale.setScalar(1.25); c.traverse(m => m.userData.bld = "litfass"); dTappables.push(c); SPECIAL.push({ id: "litfass", label: "Litfaßsäule", anchor: c.position.clone().add(new THREE.Vector3(0, 3.4, 0)) }); } });
  const booth = new THREE.Group(); booth.add(box(0.7, 2, 0.7, mat(0xdcb22a), 0, 1, 0)); booth.add(box(0.74, 0.25, 0.74, mat(0xc89a1e), 0, 2.1, 0));   // G3: DDR-telefooncel geel (historicus)
  const tkom = box(0.2, 0.12, 0.01, mat(0xd2007a), 0.18, 1.75, 0.355, false); tkom.visible = false; booth.add(tkom);   // 1992: Telekom-sticker op dezelfde cel booth.add(box(0.5, 1.2, 0.02, lam({ color: 0x2a3238 }), 0, 1.15, 0.36, false)); booth.position.set(0.5 * CELL + SIDE + 0.7, 0, 0.3 * CELL); booth.scale.setScalar(1.2); D.add(booth);
  booth.traverse(m => m.userData.bld = "booth"); dTappables.push(booth); SPECIAL.push({ id: "booth", label: "Phone box", anchor: booth.position.clone().add(new THREE.Vector3(0, 3.2, 0)) });
  // Intershop-paviljoen (alleen tegen Westgeld)
  const ishop = new THREE.Group(); ishop.add(box(2.2, 1.6, 1.4, mat(0xe8e2d0), 0, 0.8, 0)); ishop.add(box(2.3, 0.1, 1.5, mat(0x3a3a3a), 0, 1.65, 0));
  const isTex = canvasTex(128, 24, (gg, w, h) => { gg.fillStyle = "#1d1d1d"; gg.fillRect(0, 0, w, h); gg.fillStyle = "#ffd54f"; gg.font = "bold 16px Arial"; gg.textAlign = "center"; gg.fillText("INTERSHOP", w / 2, 18); }, 1);
  const isM = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.34), new THREE.MeshBasicMaterial({ map: isTex })); isM.position.set(0, 1.4, 0.71); ishop.add(isM); ishop.add(box(1.4, 0.8, 0.03, lam({ color: 0xcbd8d8, emissive: 0x2a3030 }), 0, 0.7, 0.71, false));
  ishop.position.set(2.0 * CELL - 1.2, 0, 1.5 * CELL + 1.0); ishop.rotation.y = 0; D.add(ishop); ishop.userData.eraMin = 2;

  // tram (Tatra) op de Dimitroffstraße-as
  const TRAM_Z = -1.5 * CELL;
  winterMats.push(strip(200, 0.06, mat(0x2a2a2a), 0, TRAM_Z - 0.32, true, 0.03)); winterMats.push(strip(200, 0.06, mat(0x2a2a2a), 0, TRAM_Z + 0.32, true, 0.03));
  const WIRE_Y = 2.36; // rijdraad op de hoogte van de stroomafnemer
  for (let x = -10 * CELL; x <= 9 * CELL; x += CELL) { lampsG.add(cyl(0.05, 0.05, WIRE_Y + 0.25, poleMat, x + CELL / 2 + 0.9, (WIRE_Y + 0.25) / 2, TRAM_Z + SIDE + 0.3, 6)); lampsG.add(box(0.05, 0.05, SIDE + 0.4, poleMat, x + CELL / 2 + 0.9, WIRE_Y + 0.15, TRAM_Z + (SIDE + 0.3) / 2)); }
  D.add(box(200, 0.02, 0.02, mat(0x222222), 0, WIRE_Y, TRAM_Z));
  const tram = new THREE.Group();
  const tramTex = canvasTex(128, 32, (g, w, h) => { g.fillStyle = "#e8d8a0"; g.fillRect(0, 0, w, h); g.fillStyle = "#d26a1e"; g.fillRect(0, h * 0.62, w, h * 0.38); g.fillStyle = "#2b3238"; for (let x = 4; x < w - 6; x += 15) g.fillRect(x, 5, 11, 11); }, 1);
  const tm = lam({ map: tramTex });
  [-1.75, 1.75].forEach(dx => { tram.add(box(3.4, 1.3, 0.95, [mat(0xe8d8a0), mat(0xe8d8a0), mat(0xbab6aa), mat(0xbab6aa), tm, tm], dx, 0.9, 0)); });
  tram.add(box(0.5, 0.5, 0.05, mat(0x222222), 0.5, 1.9, 0));
  tram.position.set(0, 0, TRAM_Z); D.add(tram);
  // R4b: tot en met Akte II rijdt hier een oude tweeassige Reko-tram (crème/oker); de Tatra KT4D pas in Akte III
  const oldTram = new THREE.Group(); tram.children.slice().forEach(c => oldTram.add(c)); tram.add(oldTram);
  const tramM = instance(M, "tatra_kt4d");
  if (tramM) { tramSign(tramM, "46", "PANKOW"); tramM.scale.setScalar(0.4); tram.add(tramM); oldTram.visible = false; }

  // bomen: linden met bladkaarten (alpha-test), zoals de bomen in San Andreas; in de winter kale takken
  const treeMat = mat(0x3f4e2e), trunkMat = mat(0x4a3a2a);
  function leafTex(bare) {
    return canvasTex(256, 256, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      const branch = (x, y, a, l, wd) => { if (l < 6) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; g.strokeStyle = "#3a2e24"; g.lineWidth = wd; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); branch(x2, y2, a - 0.4 - Math.random() * 0.3, l * 0.72, wd * 0.7); branch(x2, y2, a + 0.4 + Math.random() * 0.3, l * 0.72, wd * 0.7); };
      branch(w / 2, h, -Math.PI / 2, 70, 9);
      if (bare) return;
      for (let i = 0; i < 900; i++) { const r = Math.random(), a = Math.random() * 7, d = Math.sqrt(Math.random()) * 110; const x = w / 2 + Math.cos(a) * d, y = 112 + Math.sin(a) * d * 0.85; if (y > h - 30) continue; const v = 0.55 + (1 - y / h) * 0.6 + Math.random() * 0.25; g.fillStyle = `rgb(${Math.round(58 * v)},${Math.round(82 * v)},${Math.round(40 * v)})`; g.beginPath(); g.ellipse(x, y, 5 + r * 6, 4 + r * 4, a, 0, 7); g.fill(); }
    });
  }
  const leafWinter = leafTex(true);
  const cardMat = lam({ map: leafWinter, alphaTest: 0.5, side: THREE.DoubleSide, flatShading: false }); cardMat.visible = false;   // de kale takken alleen in de winter
  const treeG = new THREE.Group(); D.add(treeG);
  const treeSpots = [];
  for (let i = -5; i <= 4; i++) for (let j = -3; j <= 3; j++) { treeSpots.push([(i + 0.5) * CELL + SIDE + 0.75, j * CELL + 1.5]); treeSpots.push([(i + 0.5) * CELL - SIDE - 0.75, j * CELL - 2.4]); }
  const leaves = [];
  const cardGeo = (() => { const gs = []; for (let k = 0; k < 3; k++) { const p = new THREE.PlaneGeometry(2.6, 2.9); p.translate(0, 1.95, 0); p.rotateY(k * Math.PI / 3); gs.push(p); } const top = new THREE.PlaneGeometry(2.2, 2.2); top.rotateX(-Math.PI / 2); top.translate(0, 2.6, 0); gs.push(top); return mergeGeometries(gs); })();
  treeSpots.forEach(([x, z], k) => { if (z > VZ1 - 1.5 || z < VZ0) return; const t = new THREE.Group(); t.add(cyl(0.075, 0.12, 1.9, trunkMat, 0, 0.95, 0, 12));
    const core = new THREE.Mesh(crownGeo(), crownMat()); core.position.y = 2.3; core.scale.set(1.18, 1.02, 1.18); core.rotation.y = k * 1.7; core.castShadow = true; core.userData.noCol = true; t.add(core); leaves.push(core);
    const c = new THREE.Mesh(cardGeo, cardMat); c.castShadow = true; c.userData.noCol = true; c.rotation.y = k; t.add(c);
    t.position.set(x, 0, z); t.scale.setScalar(0.85 + ((k * 37) % 10) / 25); t.userData.top = [core, c]; treeG.add(t); });
  {   // G6: bomen als InstancedMesh (3 draw calls i.p.v. ±390). De groepen blijven als houder (positie, botsing via laag 31, verbergen);
      // top[0]/top[1] en leaves zijn nu stand-ins met een `visible` die de instantie op schaal 0 zet.
    const T = treeG.children, N = T.length, ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
    if (N) {
      const t0 = T[0], [tr0, co0, ca0] = t0.children, ims = [tr0, co0, ca0].map(m => { const im = new THREE.InstancedMesh(m.geometry, m.material, N); im.castShadow = m.castShadow; im.receiveShadow = m.receiveShadow; im.userData.noCol = true; im.raycast = () => {}; return im; });
      const mats = [[], [], []];
      T.forEach((t, i) => { t.updateMatrix(); t.children.forEach((m, k) => { m.updateMatrix(); const M4 = new THREE.Matrix4().multiplyMatrices(t.matrix, m.matrix); mats[k][i] = M4; ims[k].setMatrixAt(i, M4); }); });
      const prox = (k, i) => { let v = true; return { get visible() { return v; }, set visible(b) { b = !!b; if (b === v) return; v = b; ims[k].setMatrixAt(i, b ? mats[k][i] : ZERO); ims[k].instanceMatrix.needsUpdate = true; } }; };
      leaves.length = 0;
      T.forEach((t, i) => { const p1 = prox(1, i), p2 = prox(2, i); t.userData.top = [p1, p2]; leaves.push(p1); t.children.forEach(m => m.layers.set(31)); });   // laag 31: niet getekend, wel voor de botsing
      ims.forEach(im => { im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); D.add(im); });
    }
  }
  // boomspiegels (fase 5c): vierkant aarde met blad en een laag ijzeren hekje; samengevoegd
  {
    const soil = canvasTex(64, 64, (g, w, h) => { g.fillStyle = "#3a2f24"; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const v = 40 + Math.random() * 30; g.fillStyle = `rgb(${v + 10},${v},${v - 8})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } for (let i = 0; i < 14; i++) { g.fillStyle = ["#7a5a2a", "#8a6a2a", "#5a4a22", "#c8c0a8"][i % 4]; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 3, 2, Math.random() * 3, 0, 7); g.fill(); } g.strokeStyle = "#8a857a"; g.lineWidth = 4; g.strokeRect(0, 0, w, h); });
    const pitG = [], fenceG = [], S = 0.74, FH = 0.2;
    const fb = (w, h, d, x, y, z) => fenceG.push(new THREE.BoxGeometry(w, h, d).translate(x, y, z));
    treeG.children.forEach((t, k) => {
      const { x, z } = t.position; const p = new THREE.PlaneGeometry(S, S); p.rotateX(-Math.PI / 2); p.translate(x, 0.025, z); pitG.push(p);
      if (k % 3 === 2) return;                                     // niet elke boom heeft een hekje
      const h = S / 2 - 0.03;
      [[-h, -h], [h, -h], [h, h], [-h, h]].forEach(([dx, dz]) => fb(0.03, FH + 0.04, 0.03, x + dx, (FH + 0.04) / 2, z + dz));
      [-h, h].forEach(d => { fb(S - 0.06, 0.02, 0.02, x, FH, z + d); fb(0.02, 0.02, S - 0.06, x + d, FH, z); fb(S - 0.06, 0.015, 0.015, x, FH * 0.45, z + d); fb(0.015, 0.015, S - 0.06, x + d, FH * 0.45, z); });
    });
    const pm = new THREE.Mesh(mergeGeometries(pitG), lam({ map: soil, polygonOffset: true, polygonOffsetFactor: -1 })); pm.receiveShadow = true; pm.userData.noCol = true; D.add(pm);
    const fm = new THREE.Mesh(mergeGeometries(fenceG), mat(0x26302a)); fm.castShadow = true; fm.userData.noCol = true; D.add(fm);
  }

  // de Muur: zie border.js
  const WALL_Z = SUR.WALL_Z;
  const wallSegs = SUR.gapSegs;

  // tv-toren in de verte
  const tv = new THREE.Group(); const silver = mat(0xb8bcc0, { metalness: 0.6, roughness: 0.3 });
  tv.add(cyl(0.5, 1.6, 40, mat(0xd4d2cc), 0, 20, 0, 16)); const ball = new THREE.Mesh(new THREE.SphereGeometry(3.2, 24, 16), silver); ball.position.y = 34; tv.add(ball); tv.add(cyl(0.2, 0.25, 12, mat(0xcc3333), 0, 43, 0, 8));
  tv.position.set(-30 * KS, 0, -38 * KS); tv.scale.setScalar(1.35); tv.traverse(m => { if (m.isMesh) m.castShadow = false; }); D.add(tv);

  // auto's
  const carCols = [0xd9d3b8, 0x7f9aa8, 0x9aa87f, 0xc79a6a, 0x8b5a4a, 0xe4e1d6, 0x6a7f6a];
  const cars = [];
  const PLATES = createPlates();
  const CAR_MIX = ["trabant601", "trabant601", "wartburg353", "trabant601k", "barkas_b1000", "trabant601", "wartburg353", "trabant601k", "trabant601"];
  for (let i = 0; i < 9; i++) {
    const c = new THREE.Group(); const cm = mat(carCols[i % carCols.length], { roughness: 0.5 });
    const carM = PLATES.attach(instance(M, CAR_MIX[i % CAR_MIX.length]) || instance(M, "trabant601"), false);
    if (carM) { carM.scale.setScalar(0.5); carM.traverse(o => { if (o.isMesh && o.material.userData.paint) o.material.color.set(carCols[i % carCols.length]); }); c.add(carM);
      // E5: in Akte I (1961-62) bestonden de Trabant 601 (1964) en de Wartburg 353 (1966) nog niet: daar rijden alleen de Wartburg 311 en de Barkas, en minder
      const oud = PLATES.attach(instance(M, i % 4 === 3 ? "barkas_b1000" : "wartburg311"), false);
      if (oud) { oud.scale.setScalar(0.5); oud.traverse(o => { if (o.isMesh && o.material.userData.paint) o.material.color.set([0x9db3a8, 0xd9d3b8, 0x6f7f8c, 0x7a4a3c][i % 4]); }); oud.visible = false; c.add(oud); c.userData.era = [oud, carM]; } }
    else {
      c.add(box(1.5, 0.45, 0.75, cm, 0, 0.38, 0)); c.add(box(0.85, 0.35, 0.7, cm, -0.1, 0.78, 0)); c.add(box(0.86, 0.28, 0.72, lam({ color: 0x2a3238, roughness: 0.2 }), -0.1, 0.78, 0, false));
      [[-0.5, 0.36], [0.5, 0.36], [-0.5, -0.36], [0.5, -0.36]].forEach(([xx, zz]) => { const w = cyl(0.17, 0.17, 0.12, mat(0x1a1a1a), xx, 0.17, zz, 10); w.rotation.x = Math.PI / 2; c.add(w); });
    }
    const horiz = i % 2 === 0;
    const lane = horiz ? ((i % 6) / 2 - 1 + 0.5) * CELL : ((i % 8) - 4 + 0.5) * CELL;
    // rechts rijden; aan het eind van de straat (Hinterlandmauer of ver in de mist) keren ze in een boog
    c.userData = { era: c.userData.era, horiz, lane, dir: i % 4 < 2 ? 1 : -1, pos: horiz ? ((i * 13) % 80 - 40) * KS : ((i * 11) % 60 - 40) * KS, min: -60 * KS, max: horiz ? 60 * KS : VZ1 - 3.3, speed: 3 + (i % 3), turn: -1 };
    D.add(c); cars.push(c);
  }
  // geparkeerde auto's (fase 5c): alleen in straten zonder doorgaand verkeer; in oost-weststraten alleen aan de noordkant
  // (de Zugriff-Wartburg rijdt aan de zuidkant). Eén samengevoegde mesh; botsingsvakken gaan naar buildColliders().
  const PARK = (() => {
    const VX = [], HZ = []; for (let i = -5; i <= 4; i++) VX.push((i + 0.5) * CELL); for (let j = -3; j <= 2; j++) HZ.push((j + 0.5) * CELL);
    const busy = (v, horiz) => cars.some(c => c.userData.horiz === horiz && Math.abs(c.userData.lane - v) < 0.5);
    let s = 4711; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    const spots = [], off = SIDE - 0.42, gap = SIDE + 1.6;
    const run = (a, b, cross, put) => { let t = a; const ok = t2 => cross.every(c => Math.abs(t2 - c) > gap); while (t < b) { const L = 2.0 + rnd() * 0.5; if (ok(t) && ok(t + L * 0.5) && rnd() < 0.55) put(t + L / 2); t += L + 0.25; } };
    VX.forEach(x => { if (busy(x, false)) return; [1, -1].forEach(sd => run(VZ0 + 2, VZ1 - 3.5, HZ, z => spots.push({ x: x + sd * off, z, rot: sd > 0 ? Math.PI / 2 : -Math.PI / 2 }))); });
    HZ.forEach(z => { if (busy(z, true)) return; run(-HL + 3, HL - 3, VX, x => spots.push({ x, z: z + off, rot: Math.PI })); });
    const MIX = ["trabant601", "trabant601", "trabant601k", "wartburg353", "trabant601", "barkas_b1000", "trabant601k", "wartburg353"];
    const cols = [0xd9d3b8, 0x7f9aa8, 0x9aa87f, 0xc79a6a, 0x8b5a4a, 0xe4e1d6, 0x6a7f6a, 0x5a6a8a, 0xb8b0a0, 0x9a4a3a];
    const sp40 = spots.slice(0, 40);
    const P = parkCars(sp40, k => instance(M, MIX[k % MIX.length]) || instance(M, "trabant601"), PLATES, cols);
    // R4: in 1961 stonden er veel minder auto's (en nog geen Trabant 601): een dunne set met alleen Wartburg en Barkas
    const oldK = sp40.map((s2, k) => k).filter(k => k % 3 === 0 && !MIX[k % MIX.length].startsWith("trabant"));
    P.old = parkCars(oldK.map(k => sp40[k]), j => instance(M, MIX[oldK[j] % MIX.length].startsWith("barkas") ? "barkas_b1000" : "wartburg311"), PLATES, oldK.map(k => cols[k % cols.length]));
    P.old.group.visible = false; D.add(P.group, P.old.group); P.spare = spots.slice(40);   // G3: vrije plekken voor auto's onder een zeil
    P.boxes.forEach((b, k) => { if (!oldK.includes(k)) b.eraMin = 2; });
    return P;
  })();

  // voetgangers
  const walkers = [];
  const coatCols = [0x4a4a52, 0x5a4a3a, 0x3a4a5a, 0x6a5a4a, 0x4a5a4a, 0x7a6a5a, 0x2f2f33, 0x6a3a3a];
  const torsoGeo = new THREE.BoxGeometry(0.46, 0.55, 0.26); const headGeo = new THREE.IcosahedronGeometry(0.16, 0); const legGeo = new THREE.BoxGeometry(0.17, 0.5, 0.18); legGeo.translate(0, -0.25, 0); const armGeo = new THREE.BoxGeometry(0.12, 0.48, 0.14); armGeo.translate(0, -0.22, 0);
  const skin = mat(0xd8b89a), trouser = mat(0x2e2e34), hair = [mat(0x3a2a1c), mat(0x6a5a3a), mat(0x1c1c1c), mat(0x8a8a8a)];
  // Quaternius-figuren met skelet (fase 2). Zonder modellen: de oude blokjespoppetjes.
  const FIGS = ["fig_burger", "fig_burgeres", "fig_arbeider", "fig_vrouw", "fig_burger", "fig_dominee", "fig_punk", "fig_arbeider", "fig_burgeres", "fig_vopo", "fig_vrouw", "fig_stasi"];
  const AX = new THREE.Vector3(1, 0, 0), AZ = new THREE.Vector3(0, 0, 1);
  const SEASON = { summer: [], winter: [] }; let dressSeed = 1989;   // hoeden en tassen (wardrobe.js); bontmutsen alleen in de winter
  // G4: elke figuur krijgt een eigen hoofd (faces.js) met haardracht per tijdvak; ver weg het oude hoofd (LOD, faceTick)
  const FACED = [], SEXOF = { fig_punk: "m", fig_burger: "m", fig_arbeider: "m", fig_dominee: "m", fig_stasi: "m", fig_vopo: "m", fig_post: "m", fig_burgeres: "f", fig_vrouw: "f" };
  let faceSeed = 0;
  function autoFace(p) { const u = p.userData; if (u.faceFn) return u.faceFn(curEra || 1); return u.fsex ? anonFace(u.fseed, u.fsex, u.fage, curEra || 1, { hat: u.hat, kid: u.kid, punk: u.punk }) : null; }
  function figure(name, out) {
    const f = instance(M, out && out.fig || name); if (!f) return null;
    const rig = ["UpperLegL", "UpperLegR", "UpperArmL", "UpperArmR"].map(n => { const b = f.getObjectByName(n); return b && { b, q: b.quaternion.clone() }; });
    if (rig.some(r => !r)) return null;
    if (name !== "fig_stasi" && !out) { const o = dress(f, name, () => (dressSeed = (dressSeed * 9301 + 49297) % 233280) / 233280); SEASON.summer.push(...o.summer); SEASON.winter.push(...o.winter); }
    if (out) dressAs(f, out.fig || name, out); else { const cv = civvies(name, "w" + faceSeed, true); if (cv) paint(f, name, cv); }   // 22 dec: niet meer allemaal hetzelfde bruine T-shirt
    const hd = f.getObjectByName("Head"), hat = !!(hd && hd.children.some(c => c.isMesh)); holderOf(f);   // G4: houder vóór de schaal (T-houding)
    const p = new THREE.Group(); f.scale.setScalar(0.78); p.add(f); p.userData.rig = rig; p.userData.f = f; p.userData.hat = hat;
    const sx = SEXOF[name]; if (sx) { const k = ++faceSeed; Object.assign(p.userData, { fseed: "w" + k, fsex: sx, punk: name === "fig_punk", fage: name === "fig_vrouw" ? 55 + (k * 7) % 18 : 22 + (k * 13) % 36 }); FACED.push(p); setHead(f, autoFace(p)); }
    p.userData.A = animate(f, name); p.userData.A.play("idle", 0, 1, Math.random());   // fase 4: echte clips
    return p;
  }
  // sw = zwaai van benen/armen; up = false (armen omlaag) of een getal (armen omhoog, juichen)
  function posePerson(p, sw, up) {
    if (p.userData.A) { p.userData.A.play(up === false ? (sw ? "sweep" : "idle") : "cheer", 0.3); return; }
    const R = p.userData.rig;
    if (R) {
      for (let k = 0; k < 2; k++) { const r = R[k]; r.b.quaternion.copy(r.q); r.b.rotateOnAxis(AZ, sw * 0.8); }
      for (let k = 2; k < 4; k++) { const r = R[k]; r.b.quaternion.copy(r.q); r.b.rotateOnAxis(AX, up === false ? -1.3 : 0.75 + up); if (up === false) r.b.rotateOnAxis(AZ, -sw * 0.7); }
      return;
    }
    const L = p.userData.limbs; L[0].rotation.x = sw; L[1].rotation.x = -sw;
    if (up === false) { L[2].rotation.x = -sw * 0.8; L[3].rotation.x = sw * 0.8; } else L[2].rotation.x = L[3].rotation.x = -2.6 + up;
  }
  function person(col, idx = 0, fig, out) {
    const fp = figure(fig || FIGS[idx % FIGS.length], out); if (fp) return fp;
    const p = new THREE.Group(); const cm = mat(col);
    const torso = new THREE.Mesh(torsoGeo, cm); torso.position.y = 0.82; p.add(torso);
    const head = new THREE.Mesh(headGeo, skin); head.position.y = 1.27; p.add(head);
    const hr = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.3), hair[Math.floor(Math.random() * 4)]); hr.position.y = 1.4; p.add(hr);
    const l1 = new THREE.Mesh(legGeo, trouser), l2 = new THREE.Mesh(legGeo, trouser); l1.position.set(-0.11, 0.55, 0); l2.position.set(0.11, 0.55, 0); p.add(l1, l2);
    const a1 = new THREE.Mesh(armGeo, cm), a2 = new THREE.Mesh(armGeo, cm); a1.position.set(-0.3, 1.06, 0); a2.position.set(0.3, 1.06, 0); p.add(a1, a2);
    p.traverse(m => { if (m.isMesh) m.castShadow = true; });
    p.userData.limbs = [l1, l2, a1, a2];
    return p;
  }
  for (let i = 0; i < 32; i++) {
    const p = person(coatCols[i % coatCols.length], i, i === 31 ? "fig_post" : undefined);   // G4: de laatste is de Briefträger
    const horiz = i % 2 === 0;
    const lane = horiz ? ((i % 6) - 3 + 0.5) * CELL : ((i % 10) - 5 + 0.5) * CELL;
    // verticale straten lopen dood op de Hinterlandmauer (z ±18,8): daar keren
    Object.assign(p.userData, { horiz, lane: lane + (i % 4 < 2 ? SIDE + 0.6 : -SIDE - 0.6), dir: i % 3 === 0 ? -1 : 1, pos: horiz ? ((i * 7.3) % 70 - 35) * KS : ((i * 5.3) % 40 - 22) * KS, min: horiz ? -40 * KS : -26 * KS, max: horiz ? 40 * KS : VZ1 - 2.1, stop: 0, speed: 0.6 + (i % 5) * 0.12, ph: i, fig: i === 31 ? "fig_post" : FIGS[i % FIGS.length] });
    D.add(p); walkers.push(p);
  }
  // rij voor de Kaufhalle: langer als er Bückware is
  const kb = BUILDINGS.find(b => b.id === "konsum");
  const queue = []; const queueG = new THREE.Group(); D.add(queueG);
  for (let i = 0; i < 12; i++) { const p = person(coatCols[(i + 3) % coatCols.length], i, ["fig_vrouw", "fig_burgeres", "fig_burger", "fig_vrouw", "fig_arbeider", "fig_burgeres", "fig_vrouw"][i % 7]); p.position.set(kb.x * CELL - 2.2 + i * 0.6, 0, kb.z * CELL + 2.6 + (i > 6 ? 0.5 : 0)); if (i > 6) p.position.x = kb.x * CELL - 2.2 + (i - 7) * 0.6 + 4.2; p.rotation.y = -Math.PI / 2; queueG.add(p); queue.push(p); }
  // tint: kopie van het materiaal met een kleur (FDJ-blauwhemden, pioniers)
  function tint(p, col) { p.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.color = new THREE.Color(col); } }); return p; }
  const groups = { subbotnik: new THREE.Group(), fdj: new THREE.Group(), pioneers: new THREE.Group(), intershop: new THREE.Group() };
  Object.values(groups).forEach(g => { g.visible = false; D.add(g); });
  const lb = BUILDINGS.find(b => b.id === "lychener");
  for (let i = 0; i < 5; i++) { const p = person(coatCols[i], i, ["fig_arbeider", "fig_vrouw", "fig_burger", "fig_burgeres", "fig_arbeider"][i]); p.position.set(lb.x * CELL - 1.8 + i * 0.9, 0, lb.z * CELL + 2.9); p.rotation.y = i * 1.3; posePerson(p, 0.3, false); const br = cyl(0.025, 0.025, 1.3, mat(0x8a6a3a), 0.3, 0.6, 0.2, 5); br.rotation.z = 0.5; p.add(br); groups.subbotnik.add(p); }
  const sb = BUILDINGS.find(b => b.id === "school");
  for (let i = 0; i < 8; i++) { const fg = i % 2 ? "fig_burgeres" : "fig_burger", p = person(0x2f5aa8, i, fg, { fig: fg, paint: [["top", 0x3a6ab8]] }); p.userData.fage = 16 + i % 7; p.position.set(sb.x * CELL - 2 + (i % 4) * 0.8, 0, sb.z * CELL + 3.2 + Math.floor(i / 4) * 0.8); p.rotation.y = Math.PI / 2; groups.fdj.add(p); }   // G4: FDJ-Hemd, de rest blijft eigen kleding
  const fdjFlag = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), lam({ color: 0x2f5aa8, side: THREE.DoubleSide })); fdjFlag.position.set(sb.x * CELL + 1.3, 2.3, sb.z * CELL + 3.2); groups.fdj.add(fdjFlag); groups.fdj.add(cyl(0.03, 0.03, 2.6, mat(0x8a6a3a), sb.x * CELL + 0.85, 1.3, sb.z * CELL + 3.2, 5));
  // G4: Pioniere: wit hemd, donkerblauwe broek of rok, Halstuch blauw (Jungpioniere) of vanaf 1973 rood (Thälmannpioniere), soms de Schiffchen
  for (let i = 0; i < 10; i++) { const fg = i % 2 ? "fig_burgeres" : "fig_burger", pa = pioneer(1, i, fg), pb = pioneer(2, i, fg); const p = person(0xdddddd, i, fg, { fig: fg, paint: pa.paint, gear: [...pa.gear, ...(pb.red ? [pb.gear[0]] : [])] }); p.scale.setScalar(0.62);
    Object.assign(p.userData, { kid: true, fage: 8 + i % 5, hat: i % 3 === 0 }); setHead(p.userData.f, autoFace(p)); if (pb.red) { const ties = []; p.traverse(o => { if (o.userData.gear === "tie") ties.push(o); }); p.userData.ties = ties; ties[1].visible = false; } p.position.set(sb.x * CELL + 1.5 + (i % 5) * 0.55, 0, sb.z * CELL + 1.0 + Math.floor(i / 5) * 0.6); p.rotation.y = -Math.PI / 2; groups.pioneers.add(p); }
  for (let i = 0; i < 3; i++) { const p = person(coatCols[i + 4], i, ["fig_burger", "fig_burgeres", "fig_punk"][i]); p.position.set(2.0 * CELL - 2.2 + i * 0.7, 0, 1.5 * CELL + 2.2); p.rotation.y = Math.PI; groups.intershop.add(p); }
  // extra vlaggen op feestdagen
  const festFlags = new THREE.Group(); festFlags.visible = false; D.add(festFlags);
  BUILDINGS.filter(b => b.res || b.kind === "konsum").forEach((b, k) => { for (let j = 0; j < 3; j++) { const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55), j % 2 ? flagMat : lam({ color: 0xc42a1f, side: THREE.DoubleSide })); fl.position.set(b.x * CELL - 1.4 + j * 1.4, 3.6 + (k % 2) * 0.6, b.z * CELL + 2.05); festFlags.add(fl); flags.push(fl); } });

  const walkInfo = []; let walkSel = null; const AXW = new THREE.Vector3(1, 0, 0);
  // fabrieksrook
  // R1: rook als zachte vlakken naar de camera (waren hoekige bollen die van straatniveau op rotsblokken leken)
  const puffTex = canvasTex(64, 64, g => { g.clearRect(0, 0, 64, 64); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * 17, x = 32 + Math.cos(a) * r, y = 32 + Math.sin(a) * r, q = 9 + (i % 5) * 1.6, gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, "rgba(255,255,255,.3)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(x - q, y - q, q * 2, q * 2); } }, 1);
  const smokeD = []; const sMatD = lam({ color: 0xb7b2a6, map: puffTex, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide });
  const chim = allChimneys;
  // G6: rook als één InstancedMesh per soort (was ±140 losse meshes met elk een eigen materiaal); stand-ins houden de oude API
  const puff = (o, ud) => ({ position: new THREE.Vector3(), scale: new THREE.Vector3(1, 1, 1), material: { opacity: o }, visible: true, userData: ud });
  const smokeIM = (geo, m, n) => { const im = new THREE.InstancedMesh(geo, m, Math.max(1, n)); im.userData.noCol = true; im.raycast = () => {}; im.frustumCulled = false; im.count = n; D.add(im); return im; };
  const _sm = new THREE.Matrix4(), _sq = new THREE.Quaternion(), _sv = new THREE.Vector3();
  function smokeFlush(im, list, base) { _sq.copy((RG ? wCam : walking && !film ? wCam : dCam).quaternion); list.forEach((p, i) => { const f = p.visible ? Math.min(1, (p.material.opacity / base) * 3) : 0; _sv.copy(p.scale).multiplyScalar(f); _sm.compose(p.position, _sq, _sv); im.setMatrixAt(i, _sm); }); im.instanceMatrix.needsUpdate = true; }
  for (let i = 0; i < chim.length * 6; i++) smokeD.push(puff(0.3, { t: (i * 0.37) % 1, c: chim[i % chim.length], big: i % chim.length < 2 }));
  sMatD.opacity = 0.2; const smokeDIM = smokeIM(new THREE.PlaneGeometry(1.5, 1.5), sMatD, smokeD.length);

  const smokeW = []; const sMatW = lam({ color: 0x9a968c, map: puffTex, side: THREE.DoubleSide, transparent: true, opacity: 0.3, depthWrite: false });
  for (let i = 0; i < winterChims.length * 3; i++) { const p = puff(0.28, { t: (i * 0.31) % 1, c: winterChims[i % winterChims.length] }); p.visible = false; smokeW.push(p); }
  sMatW.opacity = 0.26; const smokeWIM = smokeIM(new THREE.PlaneGeometry(1.05, 1.05), sMatW, smokeW.length); smokeWIM.visible = false;
  // sneeuw
  const snowN = 1500; const snowGeo = new THREE.BufferGeometry(); const sp = new Float32Array(snowN * 3);
  for (let i = 0; i < snowN; i++) { sp[i * 3] = (Math.random() - 0.5) * 90; sp[i * 3 + 1] = Math.random() * 40; sp[i * 3 + 2] = (Math.random() - 0.5) * 90; }
  snowGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.25, transparent: true, opacity: 0.85 })); snow.visible = false; D.add(snow);
  // fase 5: regen als korte streepjes rond de camera
  const rainN = 2600, rainA = new Float32Array(rainN * 6), rainV = new Float32Array(rainN);
  for (let i = 0; i < rainN; i++) { const x = (Math.random() - 0.5) * 32, y = Math.random() * 20, z = (Math.random() - 0.5) * 32; rainA.set([x, y, z, x + 0.05, y + 0.9, z + 0.03], i * 6); rainV[i] = 16 + Math.random() * 6; }
  const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute("position", new THREE.BufferAttribute(rainA, 3));
  const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xdfe6ec, transparent: true, opacity: 0.6, depthWrite: false, fog: false })); rain.visible = false; rain.frustumCulled = false; rain.userData.noCol = true; D.add(rain);

  // finale: menigte & vuurwerk
  const crowd = new THREE.Group(); crowd.visible = false; D.add(crowd);
  // menigte op 9 november: op de strook en in het Westen; in de Muurlijn alleen door de opening
  for (let i = 0; i < 90; i++) { const p = person(coatCols[i % coatCols.length], i * 7); let x, z; do { x = -11 + Math.random() * 22; z = SUR.Z.fence + 0.8 + Math.random() * 13; } while (Math.abs(z - SUR.Z.wall) < 0.9 && Math.abs(x) > 3.6); p.position.set(x, 0, z); p.rotation.y = Math.PI + (Math.random() - 0.5); p.userData.ph = Math.random() * 6; p.userData.home = p.position.clone(); crowd.add(p); }
  crowd.traverse(o => { if (o.isMesh) o.castShadow = false; });
  const mixGroups = [queueG, ...Object.values(groups)];
  // Q0: figuren en plekken van het Dienstbuch (quest-stappen), tikbaar via label "q:<id>"
  const markG = new THREE.Group(); D.add(markG); mixGroups.push(markG);
  const marks = new Map();
  function setMarks(list) {
    const key = m => `${m.id}|${m.fig || ""}|${m.x}|${m.z}`, want = new Set(list.map(key));
    marks.forEach((m, k) => { if (want.has(k)) return; if (m.g) markG.remove(m.g); const el = labelMap.get("q:" + m.id); if (el) { el.remove(); labelMap.delete("q:" + m.id); } marks.delete(k); });
    list.forEach(m => { const k = key(m); if (marks.has(k)) { Object.assign(marks.get(k), { label: m.label, main: m.main }); return; }
      let g = null; if (m.fig) { g = person(0x4a4a52, 0, m.fig, m.out || undefined); if (m.faceId && g.userData.f) { g.userData.faceFn = ch => faceFor(m.faceId, ch); setHead(g.userData.f, autoFace(g)); } g.position.set(m.x, 0, m.z); g.rotation.y = m.face || 0; markG.add(g); }   // G4: wie er wacht, heeft zijn eigen hoofd
      marks.set(k, { ...m, g }); });
  }
  const fireworks = [];
  for (let i = 0; i < 5; i++) { const g = new THREE.BufferGeometry(); const n = 80; const arr = new Float32Array(n * 3); g.setAttribute("position", new THREE.BufferAttribute(arr, 3)); const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: [0xffd54f, 0xff4f8a, 0x4fd7ff, 0xffffff, 0x7dff6a][i], size: 0.5, transparent: true })); pts.userData = { t: Math.random() * 3, n, origin: new THREE.Vector3(-10 + i * 5, 14 + i % 3 * 3, WALL_Z + 5), dirs: Array.from({ length: n }, () => new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize()) }; pts.visible = false; D.add(pts); fireworks.push(pts); }


  // ======================= LOPEN (fase 5a) =======================
  // Derdepersoons: de speler (leren jas) loopt door de wijk; camera erachter zoals in San Andreas.
  const WI = createWalkInput(renderer.domElement);
  const wCam = new THREE.PerspectiveCamera(62, 1, 0.08, 420);
  let walking = true;

  const GRENS = buildGrens(D, { canvasTex, mat, lam, lampMat: SUR.lampMat }, SUR.Z); GRENS.posten(person); SUR.onEra.push(GRENS.setEra);   // E7: poorten en versperringen
  const WEST = buildWest(D, { canvasTex, mat, lam }, SUR, { person, tint, car: () => PLATES.attach(instance(M, "wartburg353"), true) });   // stadsleven aan de overkant
  const player = person(0x2f2f33, 0, "fig_stasi"); D.add(player);
  { const i = FACED.indexOf(player); if (i >= 0) FACED.splice(i, 1); player.userData.fsex = null; }   // G4: de speler heeft zijn eigen hoofd (faces.js „you“), ouder per Akte
  function playerEra(era) { const f = player.userData.f; if (!f) return; paint(f, "fig_stasi", castPaint("you", "fig_stasi", era)); setHead(f, faceFor("you", era)); }
  playerEra(1);
  player.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const mfsB = BUILDINGS.find(b => b.id === "mfs");
  const PL = { x: mfsB.x * CELL + CELL / 2, z: mfsB.z * CELL + CELL / 2 + 0.3, rot: -Math.PI / 2 - 0.5, speed: 0, yaw: Math.PI / 2 - 0.5, pitch: 0.3, dist: 4.3, lookT: 0, anim: "" };
  // botsing: AABB's van alles wat op lichaamshoogte staat, in een raster van 4 m
  const COLS = [], GRID = new Map(), GS = 4;
  const _bb = new THREE.Box3();
  function collide(root) {
    root.updateMatrixWorld(true);
    root.traverse(m => {
      if (!m.isMesh || m.userData.noCol || m.isSprite) return;
      let o = m, skip = false; while (o && o !== root) { if (o.userData.noCol || o.visible === false) { skip = true; break; } o = o.parent; } if (skip) return;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      _bb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
      if (_bb.min.y > 1.5 || _bb.max.y - _bb.min.y < 0.3 || _bb.max.x - _bb.min.x > 14 || _bb.max.z - _bb.min.z > 14) return;
      let bld = null; o = m; while (o) { if (o.userData.bld) { bld = o.userData.bld; break; } o = o.parent; }
      addBox(_bb.min.x, _bb.max.x, _bb.min.z, _bb.max.z, _bb.min.y, _bb.max.y, bld);
    });
  }
  function addBox(x0, x1, z0, z1, y0 = 0, y1 = 5, bld = null) {
    const c = { x0, x1, z0, z1, y0, y1, bld }; COLS.push(c);
    for (let gx = Math.floor(x0 / GS); gx <= Math.floor(x1 / GS); gx++) for (let gz = Math.floor(z0 / GS); gz <= Math.floor(z1 / GS); gz++) { const k = gx + "," + gz; if (!GRID.has(k)) GRID.set(k, []); GRID.get(k).push(c); }
    return c;
  }
  function near(x, z, r) { const out = new Set(); for (let gx = Math.floor((x - r) / GS); gx <= Math.floor((x + r) / GS); gx++) for (let gz = Math.floor((z - r) / GS); gz <= Math.floor((z + r) / GS); gz++) { const L = GRID.get(gx + "," + gz); if (L) L.forEach(c => out.add(c)); } return out; }
  // voetafdruk per gebouw (voor 'naar binnen')
  const FOOT = {};
  function buildColliders() {
    D.children.forEach(ch => { if (ch === player || ch === treeG || ch === crowd || ch === queueG || ch === tram || cars.includes(ch) || walkers.includes(ch) || Object.values(groups).includes(ch)) return; collide(ch); });
    treeG.children.forEach(t => collide(t));
    PARK.boxes.forEach(b => { const c = addBox(...b); if (b.eraMin) c.eraMin = b.eraMin; });
    COLS.forEach(c => { if (!c.bld) return; const f = FOOT[c.bld] || (FOOT[c.bld] = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }); f.x0 = Math.min(f.x0, c.x0); f.x1 = Math.max(f.x1, c.x1); f.z0 = Math.min(f.z0, c.z0); f.z1 = Math.max(f.z1, c.z1); });
    for (let z = VZ0 + 1; z < VZ1; z += 4.2) [-0.7, 0.7].forEach(o => addBox(-4.5 * CELL + o - 0.11, -4.5 * CELL + o + 0.11, z - 0.11, z + 0.11, 0, 0.4));   // W1b: pijlers van de Hochbahn
    // blokken van de stad rondom die aan de speelwijk grenzen
    for (let bz = -3; bz <= 2; bz++) [-6, 6].forEach(bx => addBox(bx * CELL - 1.9, bx * CELL + 1.9, bz * CELL - 1.9, bz * CELL + 1.9));
    for (let bx = -6; bx <= 6; bx++) addBox(bx * CELL - 1.9, bx * CELL + 1.9, -3 * CELL - 1.9, -3 * CELL + 1.9);
  }
  const PR = 0.26, XMAX = 45.2;   // W1b: loopgrens op de overkant van de Schönhauser Allee en de Storkower Straße (was 37)
  let PLACE = null;               // X4: een andere plek dan de wijk (perron, Alexanderplatz): { id, b: [x0, x1, z0, z1], y, camY, boxes, pts, env, tick }
  let dynBlocks = [];             // W1b: spullen van straatgebeurtenissen (streetlife.js)
  function pushOut(x, z) {
    for (let it = 0; it < 2; it++) [...near(x, z, 1), ...(PLACE ? [] : GRENS.boxes), ...dynBlocks, ...(PLACE && PLACE.boxes || [])].forEach(c => {
      if (c.eraMin && curEra && curEra < c.eraMin) return;   // R4: auto's die er in 1961 niet stonden
      if (c.on && !c.on()) return;   // G3: meubilair dat er deze maand niet staat
      const cx = Math.max(c.x0, Math.min(c.x1, x)), cz = Math.max(c.z0, Math.min(c.z1, z)); const dx = x - cx, dz = z - cz; const d2 = dx * dx + dz * dz;
      if (d2 >= PR * PR) return;
      if (d2 > 1e-8) { const d = Math.sqrt(d2); x = cx + dx / d * PR; z = cz + dz / d * PR; }
      else { const L = [x - c.x0, c.x1 - x, z - c.z0, c.z1 - z]; const m = Math.min(...L); if (m === L[0]) x = c.x0 - PR; else if (m === L[1]) x = c.x1 + PR; else if (m === L[2]) z = c.z0 - PR; else z = c.z1 + PR; }
    });
    return [x, z];
  }
  // stripOpen: alleen tijdens een missie-actie in de grensstrook (25 metres), met begeleiding
  function zMax() { return finale || curEra >= 4 ? SUR.Z.wall + 9 : stripOpen ? SUR.Z.wall - 0.45 : SUR.Z.hint - 0.4; }
  // straal van het hoofd naar de camera: korter als er een muur tussen zit
  function rayClip(o, d, maxT) {
    let best = maxT; const mx = o.x + d.x * maxT, mz = o.z + d.z * maxT;
    [...near((o.x + mx) / 2, (o.z + mz) / 2, maxT / 2 + 1), ...(PLACE && PLACE.boxes || [])].forEach(c => {
      let t0 = 0, t1 = best; const ax = [[o.x, d.x, c.x0, c.x1], [o.y, d.y, c.y0, c.y1], [o.z, d.z, c.z0, c.z1]];
      for (const [p, v, lo, hi] of ax) { if (Math.abs(v) < 1e-6) { if (p < lo || p > hi) return; continue; } let a = (lo - p) / v, b = (hi - p) / v; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return; }
      if (t0 > 0 && t0 < best) best = t0;
    });
    return best;
  }
  const head = new THREE.Vector3(), camDir = new THREE.Vector3(), camGoal = new THREE.Vector3();
  let interact = null, castPts = [];
  const actBtn = document.createElement("button"); actBtn.id = "act"; document.body.appendChild(actBtn);
  actBtn.addEventListener("click", e => { e.stopPropagation(); if (!interact) return; sfx.click(); if (interact.kind === "w") H.onWalker(interact.i); else H.onBuilding(interact.id); });
  const viewBtn = document.createElement("button"); viewBtn.id = "viewBtn"; document.body.appendChild(viewBtn);
  function syncInput() { WI.setOn((walking && mode === "district") || (mode === "interior" && !!(IN && IN.room))); }
  // binnen: eerste persoon. Zodra je de joystick of het scherm gebruikt, loop je zelf door de kamer.
  const FP = { yaw: 0, pitch: 0, cols: [] };
  function interiorSetup() {
    FP.cols = []; if (!IN || !IN.room) return;
    const { w, d } = IN.room; IN.scene.updateMatrixWorld(true);
    IN.scene.traverse(m => { if (!m.isMesh || (m.material && m.material.visible === false)) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const bb = new THREE.Box3().copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
      if (bb.min.y > 1.2 || bb.max.y - bb.min.y < 0.2 || bb.max.x - bb.min.x > w * 0.7 || bb.max.z - bb.min.z > d * 0.7) return; FP.cols.push(bb); });
  }
  function interiorTick(dt) {
    if (!IN || !IN.room) return;
    const blocked = uiBlocked(); const inp = blocked ? { x: 0, y: 0 } : WI.read(); const [dy, dp] = WI.takeLook();
    const moving = Math.hypot(inp.x, inp.y) > 0.08;
    if (!IN.free && !blocked && (moving || dy || dp)) {
      IN.free = true; const dir = new THREE.Vector3(); IN.cam.getWorldDirection(dir); FP.yaw = Math.atan2(-dir.x, -dir.z); FP.pitch = Math.asin(Math.max(-1, Math.min(1, dir.y)));
      IN.cam.position.y = 1.55;
    }
    if (!IN.free) return;
    FP.yaw += dy * 0.8; FP.pitch = Math.max(-0.9, Math.min(0.7, FP.pitch - dp * 0.8));
    const { w, d } = IN.room; const sp = 1.5 * dt;
    const fx = -Math.sin(FP.yaw), fz = -Math.cos(FP.yaw), rx = Math.cos(FP.yaw), rz = -Math.sin(FP.yaw);
    let x = IN.cam.position.x + (fx * -inp.y + rx * inp.x) * sp, z = IN.cam.position.z + (fz * -inp.y + rz * inp.x) * sp;
    FP.cols.forEach(bb => { const r = 0.25; const cx = Math.max(bb.min.x, Math.min(bb.max.x, x)), cz = Math.max(bb.min.z, Math.min(bb.max.z, z)); const ddx = x - cx, ddz = z - cz, d2 = ddx * ddx + ddz * ddz; if (d2 < r * r && d2 > 1e-8) { const q = Math.sqrt(d2); x = cx + ddx / q * r; z = cz + ddz / q * r; } });
    x = Math.max(-w / 2 + 0.3, Math.min(w / 2 - 0.3, x)); z = Math.max(-d / 2 + 0.3, Math.min(d / 2 + 0.9, z));
    FP.gone = (FP.gone || 0) + Math.min(0.2, Math.hypot(x - IN.cam.position.x, z - IN.cam.position.z)); if (FP.gone > 0.72) { FP.gone = 0; const r = document.body.dataset.room; step(!["cellar", "church", "lake", "garden", "authority", "stairs", "store"].includes(r), 0.8); }   // V5: ook binnen hoor je jezelf lopen
    IN.cam.position.x = x; IN.cam.position.z = z; IN.cam.position.y = 1.55 + (moving ? Math.sin(performance.now() / 160) * 0.012 : 0);
    const L = new THREE.Vector3(x + fx * Math.cos(FP.pitch), IN.cam.position.y + Math.sin(FP.pitch), z + fz * Math.cos(FP.pitch)); IN.cam.lookAt(L);
  }
  function setWalking(b) { if (!b && PLACE) setPlace(null); walking = b; if (!b) treeG.children.forEach(tr => { if (tr.userData.hid) { tr.userData.hid = false; tr.userData.top[1].visible = true; tr.userData.top[0].visible = !winter; } }); syncInput(); viewBtn.innerHTML = b ? "Map<small>overview</small>" : "Walk<small>street level</small>"; document.body.classList.toggle("walking", b && mode === "district"); controls.enabled = !b && mode === "district"; sky.visible = b; D.fog.near = b ? 38 : 100; D.fog.far = b ? 170 : 185; labelMap.forEach((el, id) => { if (id.startsWith("w:")) { el.remove(); labelMap.delete(id); } }); }
  viewBtn.addEventListener("click", e => { e.stopPropagation(); sfx.click(); if (walking && H.onMapBtn) { H.onMapBtn(); return; } setWalking(!walking); try { localStorage.setItem("akte-view", walking ? "walk" : "map"); } catch (er) {} if (!walking) camTo(PL.x, PL.z, Math.max(1.3, dCam.zoom), 0.5); });
  function uiBlocked() { return document.body.classList.contains("sheet-open") || document.body.classList.contains("kader-open") || !!document.querySelector("#modal.open") || !!document.querySelector("#title.open"); }
  const _v2 = new THREE.Vector3();
  // W1b/R1: een boomkruin waar de camera in of vlak achter zit, verdwijnt even (de stam blijft); (tx, tz) = waar de camera naar kijkt
  function hideCrowns(tx, tz) { const cx = wCam.position.x, cz = wCam.position.z, ex = tx - cx, ez = tz - cz, e2 = Math.max(0.01, ex * ex + ez * ez);
    treeG.children.forEach(tr => { const dx = tr.position.x - cx, dz = tr.position.z - cz, f = Math.max(0, Math.min(0.85, (dx * ex + dz * ez) / e2)), hide = Math.hypot(dx - ex * f, dz - ez * f) < 1.35 * tr.scale.x; const tp = tr.userData.top; if (tr.userData.hid !== hide) { tr.userData.hid = hide; tp[1].visible = !hide; tp[0].visible = !hide && !winter; } }); }
  function walkTick(dt, t) {
    const blocked = uiBlocked() || film || fly;
    const inp = blocked ? { x: 0, y: 0, run: false } : WI.read();
    const [dy, dp] = WI.takeLook(); if (!blocked && (dy || dp)) { PL.yaw += dy; PL.pitch = Math.max(PL.eye ? -0.85 : -0.12, Math.min(PL.eye ? 0.5 : 1.0, PL.pitch + dp)); PL.lookT = 1.6; }
    PL.lookT -= dt;
    const mag = Math.min(1, Math.hypot(inp.x, inp.y));
    const fx = -Math.sin(PL.yaw), fz = -Math.cos(PL.yaw), rx = Math.cos(PL.yaw), rz = -Math.sin(PL.yaw);
    let mx = fx * -inp.y + rx * inp.x, mz = fz * -inp.y + rz * inp.x;
    const run = inp.run || mag > 0.98 && WI.state.run, DR = PL.drive;   // spoor C: PL.drive = je eigen Trabant (trabant.js)
    const target = mag > 0.08 ? (DR ? (run ? 12 : 3 + 6 * mag) : run ? 3.6 : 1.1 + 1.0 * mag) : 0;
    PL.speed += (target - PL.speed) * Math.min(1, dt * (DR ? (target < PL.speed ? 3.2 : 1.6) : 8));
    if (mag > 0.08) { const L = Math.hypot(mx, mz); mx /= L; mz /= L; let d = Math.atan2(mx, mz) - PL.rot; d = Math.atan2(Math.sin(d), Math.cos(d)); PL.rot += d * Math.min(1, dt * (DR ? 1.2 + 0.25 * PL.speed : 10)); }
    if (PL.speed > 0.01) {
      let nx = PL.x + Math.sin(PL.rot) * PL.speed * dt, nz = PL.z + Math.cos(PL.rot) * PL.speed * dt;
      // voetgangers en auto's
      if (!PLACE || !PLACE.y) { walkers.forEach(p => { const dx = nx - p.position.x, dz = nz - p.position.z, d2 = dx * dx + dz * dz; if (d2 < 0.36 && d2 > 1e-6) { const d = Math.sqrt(d2); nx = p.position.x + dx / d * 0.6; nz = p.position.z + dz / d * 0.6; } });
      cars.forEach(c => { const dx = nx - c.position.x, dz = nz - c.position.z; if (dx * dx + dz * dz < 0.7) { const d = Math.hypot(dx, dz) || 1; nx = c.position.x + dx / d * 0.84; nz = c.position.z + dz / d * 0.84; } });
      [nx, nz] = pushOut(nx, nz); }
      if (PLACE) { const [x0, x1, z0, z1] = PLACE.b; nx = Math.max(x0, Math.min(x1, nx)); nz = Math.max(z0, Math.min(z1, nz)); }
      else { if (Math.abs(nx) > XMAX && Math.abs(PL.x) <= XMAX && H.onEdge) H.onEdge(); nx = Math.max(-XMAX, Math.min(XMAX, nx)); nz = Math.max(-17.4, Math.min(zMax(), nz)); }
      if (curEra >= 4 && Math.abs(nz - SUR.Z.wall) < 0.6 && nx > SUR.rest[0] && nx < SUR.rest[1]) nz = PL.z;   // 1992: de laatste segmenten
      if (finale && Math.abs(nz - SUR.Z.wall) < 0.45 && Math.abs(nx) > 4.1 && wallSegs[0] && wallSegs[0].visible) nz = PL.z;
      PL.x = nx; PL.z = nz;
      // GTA: camera draait langzaam mee achter de speler als je niet zelf kijkt
      if (PL.lookT < 0 && mag > 0.2) { let d = (PL.rot + Math.PI) - PL.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); PL.yaw += d * Math.min(1, dt * 0.9 * Math.abs(inp.y < 0 ? 1 : 0.35)); }
    }
    player.position.set(PL.x, PL.y || 0, PL.z); player.rotation.y = PL.rot;
    if (PL.drive) { player.visible = false; const c = PL.drive.mesh; c.position.set(PL.x, 0, PL.z); c.rotation.y = PL.rot + (PL.drive.rot || 0); if (PL.drive.tick) PL.drive.tick(dt, PL.speed); }
    const A = player.userData.A;
    // F5.2: PL.pose (bv. "sit") zet ops.js tijdelijk; PL.y tilt de speler op een bank
    if (!PL.drive && !PL.pose && PL.speed > 0.15) { const h = A && A.phase ? Math.floor(A.phase() * 2 + 0.9) % 2 : 0; if (h !== PL.stepT) { PL.stepT = h; step(false, PL.speed > 2.4 ? 1.1 : 0.7); } }   // Q6c: voetstappen
    if (A) { const an = PL.pose || (PL.speed > 2.4 ? "run" : PL.speed > 0.15 ? "walk" : "idle"); A.play(an, 0.2, an === "run" ? PL.speed / 3.6 : an === "walk" ? PL.speed / 0.95 : 1); A.update(dt); }
    else posePerson(player, PL.speed > 0.15 ? Math.sin(t * 8) * 0.6 : 0, false);
    // camera
    const py = PLACE ? PL.y || 0 : 0;
    head.set(PL.x, 1.35 + py, PL.z);
    camDir.set(Math.sin(PL.yaw) * Math.cos(PL.pitch), Math.sin(PL.pitch), Math.cos(PL.yaw) * Math.cos(PL.pitch));
    const want = PL.dist + PL.speed * 0.25 + (PL.drive ? 2.4 : 0); const tt = Math.max(0.5, rayClip(head, camDir, want) - 0.2);
    camGoal.copy(head).addScaledVector(camDir, tt); camGoal.y = Math.max(0.35 + py, PLACE && PLACE.camY ? Math.min(PLACE.camY, camGoal.y) : camGoal.y);
    wCam.position.lerp(camGoal, Math.min(1, dt * 12)); _v2.set(PL.x - camDir.x * 0.0, 1.45 + py + PL.pitch * 0.3, PL.z); wCam.lookAt(_v2);
    if (PL.eye) { player.visible = false; wCam.position.set(PL.x, 1.24 + py, PL.z); _v2.copy(wCam.position).sub(camDir); wCam.lookAt(_v2); wCam.updateMatrixWorld(); }   // V1: door de zoeker, uit je eigen ogen (opsmeasure.js, def.eye)
    sky.position.copy(wCam.position); skyMat.uniforms.t.value = t;
    // W1b: een boomkruin waar de camera in of vlak achter zit, verdwijnt even (de stam blijft)
    if (!RG) hideCrowns(PL.x, PL.z);

    // schaduwen volgen de speler (scherper dan over de hele wijk)
    snapSun(sun, SUN_OFF, PL.x, PL.z);   // G1: in stappen van één texel, geen trillende randen
    // wat is er dichtbij om mee te doen?
    interact = null; let bd = 1e9;
    if (PLACE) (typeof PLACE.pts === "function" ? PLACE.pts() : PLACE.pts || []).forEach(c => { const d = Math.hypot(c.x - PL.x, c.z - PL.z); if (d < c.r && d - (c.pri || 0) < bd) { bd = d - (c.pri || 0); interact = { kind: "c", id: "c:" + c.id, label: c.label }; } });
    else walkers.forEach((p, i) => { if (!walkInfo[i] || !p.visible) return; const d = Math.hypot(p.position.x - PL.x, p.position.z - PL.z); if (d < 1.7 && d < bd) { bd = d; interact = { kind: "w", i, label: "Talk" }; } });
    if (!interact && !PLACE) castPts.forEach(c => { const d = Math.hypot(c.x - PL.x, c.z - PL.z); if (d < c.r && d < bd) { bd = d; interact = { kind: "c", id: "c:" + c.id, label: c.label }; } });   // W1a: de bank, Pohl aan het raam
    if (!interact && !PLACE) {
      [...BUILDINGS.map(b => b.id), "booth", "litfass", ...SPOTS.map(s => "s:" + s.id)].forEach(id => { const f = FOOT[id]; if (!f) return; const cx = Math.max(f.x0, Math.min(f.x1, PL.x)), cz = Math.max(f.z0, Math.min(f.z1, PL.z)); const d = Math.hypot(PL.x - cx, PL.z - cz); if (d < 1.0 && d < bd) { bd = d; interact = { kind: "b", id, label: id.startsWith("s:") ? (SPOTS.find(s => "s:" + s.id === id) || {}).short : id === "booth" ? "Use phone box" : id === "litfass" ? "Read the posters" : id === "mfs" ? "MfS · Kreisdienststelle" : "Enter " + SHORT[id] }; } });
    }
    const show = !!interact && !blocked && mode === "district";
    actBtn.classList.toggle("on", show); if (show && actBtn._t !== interact.label) { actBtn.textContent = interact.label; actBtn._t = interact.label; }
  }
  buildColliders();
  {   // G6: gebouwen samenvoegen tot één mesh per materiaal per groep (na de botsing; vóór het straatmeubilair)
    const skip = new Set([...flags, ...poleFlags]); doors.forEach(d => { d.leaves.forEach(l => skip.add(l)); });
    Object.values(bGroups).forEach(g => { skip.add(g.userData.ring); skip.add(g.userData.bug); skip.add(g.userData.ims); mergeStatic(g, skip); });
    mergeDeep(HBAHN.g, skip); mergeDeep(WEST.group, skip); mergeDeep(lampsG, skip); fillG.forEach(g => mergeStatic(g, skip));
    // schaduw-LOD: van bovenaf werpen kleine dingen (< ±0,7 m) geen schaduw; te voet wel (syncShadowCam)
    D.updateMatrixWorld(true); const _s = new THREE.Vector3();
    D.traverse(m => { if (!m.isMesh || m.isInstancedMesh || !m.castShadow || m.isSkinnedMesh) return; for (let o = m; o; o = o.parent) if (o === player || walkers.includes(o) || o.userData.live) return;
      if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); m.getWorldScale(_s); if (m.geometry.boundingSphere.radius * Math.max(_s.x, _s.y, _s.z) < 0.7) smallCasters.push(m); });
    D.children.forEach(c => { if (c.userData.lamps) { c.userData.lamps.forEach(l => skip.add(l)); mergeStatic(c, skip); } else if (typeof c.userData.bld === "string" && /^[ls]:/.test(c.userData.bld)) mergeStatic(c, skip); });   // herkenningspunten en plekken
  }
  // G3: straatmeubilair per jaar en seizoen (furniture.js); botsvakjes alleen als het ding er staat (c.on)
  const FURN = buildFurniture({ M, D, doors, bGroups, spare: PARK.spare, addBox });
  const visUp = o => { for (let x = o; x && x !== D; x = x.parent) if (!x.visible) return false; return true; };
  // G6: schaduw-LOD (smallCasters) wisselt mee met lopen/van boven
  function syncShadowCam(walk) { if (smallCasters._w !== !!walk) { smallCasters._w = !!walk; smallCasters.forEach(m => { m.castShadow = !!walk; }); } const r = walk ? 24 : 45; Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r }); sun.shadow.camera.updateProjectionMatrix(); if (!walk) { sun.target.position.set(0, 0, 0); sun.position.copy(SUN_OFF); } }

  // ======================= LABELS =======================
  const labelMap = new Map();
  function labelEl(id, text, cls) {
    let el = labelMap.get(id);
    if (!el) { el = document.createElement("button"); el.className = "lbl3d " + (cls || ""); el.dataset.id = id; labelsEl.appendChild(el); labelMap.set(id, el); el.addEventListener("click", ev => { ev.stopPropagation(); const kind = id.slice(0, id.indexOf(":")), key = id.slice(id.indexOf(":") + 1); if (kind === "o") H.onOffice(key); else if (kind === "i") H.onInterior(key); else if (kind === "w") H.onWalker(+key); else if (kind === "q") { if (H.onQuest) H.onQuest(key); } else H.onBuilding(key); }); }
    if (el._t !== text) { el.innerHTML = text; el._t = text; }
    return el;
  }
  const v = new THREE.Vector3();
  let officeBadges = {}, spotInfo = {}, spotDim = {};
  let bInfo = {};
  // eenvoudige ontwarring: labels die elkaar raken schuiven omlaag
  function declutter(list) {
    list.sort((a, b) => a.y - b.y); const placed = [];
    list.forEach(L => { const wd = L.el.offsetWidth, ht = L.el.offsetHeight; let y = L.y;
      for (let k = 0; k < 6; k++) { const hit = placed.find(p => Math.abs(p.x - L.x) < (p.w + wd) / 2 + 4 && Math.abs(p.y - y) < ht + 3); if (!hit) break; y = hit.y + ht + 4; }
      placed.push({ x: L.x, y, w: wd }); L.el.style.transform = `translate(-50%,-100%) translate(${L.x}px,${y}px)`; });
  }
  function updatePointer(t) {
    if (!ptrM) return;
    const show = !!wayT && mode === "district" && !walking && !topV && !film;
    ptrM.visible = show; if (!show) { ptrEl.classList.remove("on"); return; }
    const sc = Math.max(0.8, Math.min(3, 1.4 / (dCam.zoom || 1)));
    ptrM.scale.setScalar(sc); ptrM.position.set(wayT.x, wayT.h + Math.abs(Math.sin(t * 3)) * 1.2 * sc, wayT.z);
    const v = new THREE.Vector3(wayT.x, wayT.h, wayT.z).project(dCam);
    const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight;
    const out = Math.abs(v.x) > 0.88 || Math.abs(v.y) > 0.82;
    ptrEl.classList.toggle("on", out);
    if (out) {
      const ang = Math.atan2(-v.y, v.x), k = Math.min(0.8 / Math.max(1e-3, Math.abs(Math.cos(ang))), 0.72 / Math.max(1e-3, Math.abs(Math.sin(ang))));
      const px = (Math.cos(ang) * k * 0.5 + 0.5) * w, py = (Math.sin(ang) * k * 0.5 + 0.5) * h;
      ptrEl.style.transform = `translate(${px}px, ${py}px)`; ptrEl.querySelector("i").style.transform = `rotate(${ang}rad)`;
    }
  }
  function updateLabels() {
    labelsEl.style.visibility = (mode === "office" && hands.busy()) || film ? "hidden" : "";
    const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight;
    labelMap.forEach(el => el.style.display = "none");
    const pend = [];
    if (mode === "office") {
      tappables.forEach(t => {
        if (!t.obj.visible) return;
        const badge = officeBadges[t.key];
        const el = labelEl("o:" + t.key, t.label + (badge ? ` <b>${badge}</b>` : ""), (t.key === "onderzoek" ? "red " : "") + (badge ? "hot " : "") + (t.cls || ""));
        v.copy(t.anchor).project(oCam);
        if (v.z > 1) return;
        el.style.display = "block"; const lw = el.offsetWidth / 2 + 6; pend.push({ el, x: Math.min(w - lw, Math.max(lw, (v.x + 1) / 2 * w)), y: (1 - v.y) / 2 * h });
      });
      declutter(pend);
    } else if (mode === "interior" && IN) {
      IN.spots.forEach(t => {
        const badge = interiorBadges[t.key];
        const el = labelEl("i:" + t.key, t.label + (badge ? ` <b>${badge}</b>` : ""), badge ? "hot" : "");
        v.copy(t.anchor).project(IN.cam); if (v.z > 1) return;
        el.style.display = "block"; const lw = el.offsetWidth / 2 + 6; pend.push({ el, x: Math.min(w - lw, Math.max(lw, (v.x + 1) / 2 * w)), y: Math.max(150, (1 - v.y) / 2 * h) });
      });
      declutter(pend);
    } else {
      const LC = walking && !film ? wCam : dCam, far = (x, z, r) => walking && !film && Math.hypot(x - PL.x, z - PL.z) > r;
      // R3b: van bovenaf de straatnamen op de straat, zoals op het stadsplan (niet aanklikbaar)
      if (!walking && !film) { const sl = [];
        for (let i = -5; i <= 4; i++) { const x = (i + 0.5) * CELL; [-2.45 * CELL, 0.95 * CELL].forEach(z => sl.push([`st:v${i}:${z}`, vName(i, z), x, z, x, z + 3, [0, 5, 8].includes(i + 5)])); }
        for (let j = -3; j <= 2; j++) { const z = (j + 0.5) * CELL; [-3 * CELL, 2 * CELL].forEach(x => sl.push([`st:h${j}:${x}`, STREET_H[j + 3], x, z, x + 3, z, j === -2])); }
        sl.forEach(([id, name, x, z, x2, z2, main]) => { v.set(x, 0.05, z).project(LC); if (v.z > 1) return; const ax = (v.x + 1) / 2 * w, ay = (1 - v.y) / 2 * h; if (ax < -40 || ax > w + 40 || ay < 60 || ay > h - 40) return; v.set(x2, 0.05, z2).project(LC); const bx = (v.x + 1) / 2 * w, by = (1 - v.y) / 2 * h; let ang = Math.atan2(by - ay, bx - ax); if (ang > Math.PI / 2) ang -= Math.PI; if (ang < -Math.PI / 2) ang += Math.PI;
          const el = labelEl(id, name, "street" + (main ? " main" : "")); el.style.display = "block"; el.style.transform = `translate(${ax}px,${ay}px) translate(-50%,-50%) rotate(${ang}rad)`; }); }
      SPECIAL.forEach(sp => { if (far(sp.anchor.x, sp.anchor.z, 14)) return; v.copy(sp.anchor).project(LC); const isSpot = sp.id.startsWith("s:"), isL = sp.id.startsWith("l:"); const extra = spotInfo[sp.id] || ""; const el = labelEl("b:" + sp.id, isSpot ? `<i class="pi">${SPOT_ICON[sp.id.slice(2)] || "•"}</i>${sp.label}${extra}` : sp.label, isSpot ? "pin" + (spotDim[sp.id] ? " dim" : "") : isL ? "sm lm" : "sm"); if (v.z > 1) return; el.style.display = "block"; el.style.transform = `translate(-50%,-100%) translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h}px)`; });
      marks.forEach(m => { if (far(m.x, m.z, 45)) return; v.set(m.x, m.g ? (walking && !film ? 1.9 : 2.4) : 1.2, m.z).project(LC); if (v.z > 1) return; const el = labelEl("q:" + m.id, m.label, "quest" + (m.main ? "" : " side")); el.style.display = "block"; el.style.transform = `translate(-50%,-100%) translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h}px)`; });
      // fase 5: bewoners met naam: wie in je kartotheek staat, krijgt in de loopmodus een naamkaartje als je dichtbij bent
      if (walking && !film) walkers.forEach((p, i) => { const wi = walkInfo[i]; if (!wi || !(wi.name || wi.tag) || !p.visible || (walkSel && walkSel.i === i)) return; const d = Math.hypot(p.position.x - PL.x, p.position.z - PL.z); if (d > (wi.name ? 7 : 4)) return; v.set(p.position.x, 1.75, p.position.z).project(LC); if (v.z > 1) return; const el = labelEl("w:" + i, wi.name || wi.tag, "sm nm" + (wi.name ? "" : " unk") + (wi.hot ? " red" : "") + (wi.cold ? " cold" : wi.warm ? " warm" : "")); /* 6c: onbekende bewoners krijgen dichtbij een merkje met hun huis */ el.style.display = "block"; el.style.transform = `translate(-50%,-100%) translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h}px)`; });
      if (walkSel) { const p = walkers[walkSel.i]; if (p) { v.set(p.position.x, walking ? 1.6 : 2.1, p.position.z).project(LC); const el = labelEl("w:" + walkSel.i, walkSel.label, "sel"); el.style.display = "block"; el.style.transform = `translate(-50%,-100%) translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h}px)`; } }
      BUILDINGS.forEach(b => {
        const g = bGroups[b.id]; if (far(g.position.x, g.position.z, 26)) return; v.set(g.position.x, g.userData.height + (walking && !film ? 0.6 : 2.3), g.position.z).project(LC); if (v.z > 1) return;
        const info = bInfo[b.id] || "";
        const el = labelEl("b:" + b.id, SHORT[b.id] + info, b.id === selected ? "sel" : "");
        el.style.display = "block"; el.style.transform = `translate(-50%,-100%) translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h}px)`;
      });
    }
  }

  // ======================= INPUT =======================
  const ray = new THREE.Raycaster(); const ptr = new THREE.Vector2();
  let down = null;
  renderer.domElement.addEventListener("pointerdown", e => { down = { x: e.clientX, y: e.clientY, t: performance.now(), lx: e.clientX, ly: e.clientY }; idleT = Math.min(idleT, 0); if (hands.busy()) hands.skip(); if (film) film.skip = true; });
  // kantoor: slepen = rondkijken (naar het raam, de deur, de kast); veert na een paar seconden terug
  renderer.domElement.addEventListener("pointermove", e => { if (!down || mode !== "office" || fly) return; const dx = e.clientX - down.lx, dy = e.clientY - down.ly; down.lx = e.clientX; down.ly = e.clientY; if (Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y) < 8) return; look.yaw = Math.max(-1.1, Math.min(1.1, look.yaw + dx * 0.005)); look.pitch = Math.max(-0.85, Math.min(0.45, look.pitch - dy * 0.004)); /* verder omlaag kijken: krant, knipsel (wens Sam 18 dec) */ look.hold = 8; });
  renderer.domElement.addEventListener("pointerup", e => {
    if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; const dt = performance.now() - down.t; down = null;
    if (dx * dx + dy * dy > 80 || dt > 500 || fly || film) return;
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    if (mode === "office") {
      ray.setFromCamera(ptr, oCam);
      const hit = ray.intersectObjects(tappables.map(t => t.obj).filter(o => o.visible), true)[0];
      if (hit && hit.object.userData.tap) H.onOffice(hit.object.userData.tap);
    } else if (mode === "interior" && IN) {
      ray.setFromCamera(ptr, IN.cam);
      const hit = ray.intersectObjects(IN.spots.map(s => s.obj), true)[0];
      if (hit && hit.object.userData.tap) H.onInterior(hit.object.userData.tap);
    } else {
      const TC = walking && !film ? wCam : dCam;
      ray.setFromCamera(ptr, TC);
      // eerst voorbijgangers (ruime trefzone), dan gebouwen
      let best = -1, bd = 1e9; const sp = new THREE.Vector3();
      walkers.forEach((p, i) => { if (!walkInfo[i] || !p.visible) return; if (walking && Math.hypot(p.position.x - PL.x, p.position.z - PL.z) > 9) return; sp.set(p.position.x, 0.9, p.position.z).project(TC); if (sp.z > 1) return; const dx = (sp.x - ptr.x) * r.width / 2, dy = (sp.y - ptr.y) * r.height / 2; const d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } });
      if (best >= 0 && bd < 26 * 26) { H.onWalker(best); return; }
      const hit = ray.intersectObjects(dTappables, true)[0];
      if (hit && hit.object.userData.bld) H.onBuilding(hit.object.userData.bld);
    }
  });

  // ======================= RESIZE =======================
  function resize() {   // Q8: LITE = minder pixels (520 i.p.v. 760 regels). Fix 19 dec: deze opmerking stond midden in de regel en zette het formaat uit (beeld 4×4, wazig)
    const w = container.clientWidth, h = container.clientHeight; const pr = Math.min(window.devicePixelRatio || 1, (LITE ? 640 : HQ ? 1180 : 760) / h); renderer.setPixelRatio(pr); renderer.setSize(w, h, false); rt.setSize(Math.round(w * pr), Math.round(h * pr)); postMat.uniforms.texel.value.set(1 / Math.round(w * pr), 1 / Math.round(h * pr));
    const aspect = w / h;
    oCam.aspect = aspect;
    const vfov = aspect < 1 ? 62 : 54; oCam.fov = vfov;
    const halfW = aspect < 1 ? 0.92 : 1.45; // hoeveel bureau in beeld
    const d = Math.max(1.5, halfW / (Math.tan(THREE.MathUtils.degToRad(vfov / 2)) * aspect));
    const dir = new THREE.Vector3(0, aspect < 1 ? 0.36 : 0.42, 1).normalize();
    oTarget.set(0, aspect < 1 ? 1.12 : 1.1, -0.45);
    oCam.position.copy(oTarget).addScaledVector(dir, d);
    oCam.lookAt(oTarget); oCam.updateProjectionMatrix(); oBase.copy(oCam.position);
    wCam.aspect = aspect; wCam.fov = aspect < 1 ? 72 : 60; wCam.updateProjectionMatrix();
    const hw = aspect < 1 ? 15 : 24; const hh = hw / aspect;
    Object.assign(dCam, { left: -hw, right: hw, top: hh, bottom: -hh }); dCam.updateProjectionMatrix();
    if (IN) IN.resize(aspect);
  }
  window.addEventListener("resize", resize); resize();

  // ======================= FILMPJES (fase 4) =======================
  // 'zugriff': een grijze Wartburg rijdt om vijf uur 's ochtends voor bij een arrestatie.
  // 'mauer': 9 november 1989, de segmenten vallen, de menigte rent door de opening.
  const filmEl = document.createElement("div"); filmEl.id = "film"; filmEl.innerHTML = '<i class="bar t"></i><i class="bar b"></i><div class="cap"></div><div class="skip">Tap to skip</div>'; document.body.appendChild(filmEl); filmEl.addEventListener("click", () => { if (film) film.skip = true; });
  const filmLight = new THREE.PointLight(0xffd27a, 0, 9, 1.5); D.add(filmLight);
  function filmStart(kind, data, cb) {
    const prev = { hemi: hemi.intensity, sun: sun.intensity, target: controls.target.clone(), pos: dCam.position.clone(), zoom: dCam.zoom, mode };
    fly = null; postMat.uniforms.fade.value = 0; labelsEl.style.opacity = ""; mode = "district"; labelsEl.dataset.mode = "district"; controls.enabled = false; IN = null; walkSel = null;
    film = { kind, t: 0, cb, prev, objs: [], skip: false, dur: kind === "mauer" ? 12 : 8.2 };
    filmEl.querySelector(".cap").innerHTML = data.caption || ""; filmEl.className = "on"; document.body.classList.add("film");
    hemi.intensity = 0.7; sun.intensity = 0.45; postMat.uniforms.night.value = 1;
    if (kind === "zugriff") {
      const b = bGroups[data.bid] || bGroups.kollwitz; const bx = b.position.x, bz = b.position.z, sz = bz + CELL / 2 - ROAD / 4;
      const car = new THREE.Group(); const cm = instance(M, curEra === 1 ? "wartburg311" : "wartburg353");
      if (cm) { cm.scale.setScalar(0.5); cm.traverse(o => { if (o.isMesh && o.material.userData.paint) o.material.color.set(0x8d8f89); }); car.add(cm); } else car.add(box(1.6, 0.8, 0.8, mat(0x8d8f89), 0, 0.5, 0));
      const beam = new THREE.SpotLight(0xfff0c0, 30, 14, 0.5, 0.6, 1.2); beam.position.set(0.9, 0.6, 0); beam.target.position.set(6, 0, 0); car.add(beam, beam.target); const glowL = new THREE.PointLight(0xfff0c8, 5, 7, 1.3); glowL.position.set(1.4, 1.2, 0); car.add(glowL); [-0.22, 0.22].forEach(z => car.add(box(0.05, 0.1, 0.12, new THREE.MeshBasicMaterial({ color: 0xfff6d0 }), 0.98, 0.42, z, false)));
      car.position.set(bx - 22, 0, sz); D.add(car); film.objs.push(car);
      const men = ["fig_stasi", "fig_stasi"].map((f, i) => { const p = person(0x333333, i, f); p.visible = false; D.add(p); film.objs.push(p); return p; });
      Object.assign(film, { car, men, bx, bz, sz });
      camTo(bx, sz - 0.5, 2.7, 0.01);
    } else {
      camTo(0, SUR.Z.wall + 0.5, 2.0, 0.01); filmLight.position.set(0, 6, SUR.Z.wall - 2); filmLight.distance = 22; filmLight.intensity = 14;
      crowd.visible = true; fireworks.forEach(f => f.visible = false);
      wallSegs.forEach(sg => { sg.visible = true; sg.rotation.set(0, 0, 0); sg.position.y = 0; });
      crowd.children.forEach((p, i) => { const u = p.userData; u.f0 = new THREE.Vector3(-9 + Math.random() * 18, 0, SUR.Z.fence + 1 + Math.random() * 3.5); u.f1 = new THREE.Vector3(Math.max(-3, Math.min(3, u.f0.x * 0.4)), 0, SUR.Z.wall - 0.3); u.f2 = new THREE.Vector3(-9 + Math.random() * 18, 0, SUR.Z.wall + 1.5 + Math.random() * 5.5); u.delay = 3.2 + Math.random() * 4.5; u.leg = 0; p.position.copy(u.f0); p.rotation.y = 0; if (u.A) u.A.play("idle", 0); });
    }
  }
  function filmTick(dt) {
    const F = film; F.t += dt * (F.skip ? 6 : 1); const t = F.t;
    if (F.kind === "zugriff") {
      const stopX = F.bx + 0.6; const k = Math.min(1, t / 3.2); F.car.position.x = F.bx - 22 + (stopX - (F.bx - 22)) * (1 - Math.pow(1 - k, 2.2));
      F.men.forEach((p, i) => { const A = p.userData.A; if (t < 3.6) return; p.visible = t < 6.6; const k2 = Math.min(1, (t - 3.6 - i * 0.3) / 2.2); if (k2 <= 0) { p.position.set(stopX + 0.4 - i * 0.9, 0, F.sz - 0.5); return; } p.position.set(stopX + 0.4 - i * 0.9 + (0.6 - (stopX + 0.4 - i * 0.9 - F.bx)) * k2 * 0.6, 0, F.sz - 0.5 - k2 * 2.6); p.rotation.y = Math.PI; if (A) { A.play(k2 < 1 ? "walk" : "idle", 0.2); A.update(dt); } });
      filmLight.position.set(F.bx, 4.5, F.bz + 2.4); filmLight.intensity = t > 5.6 ? (Math.sin(t * 40) > -0.3 ? 9 : 2) * Math.min(1, (t - 5.6) * 2) : 0;
      if (t > 1) { const off = new THREE.Vector3().subVectors(dCam.position, controls.target); controls.target.x += dt * 0.25; dCam.position.copy(controls.target).add(off); }
    } else {
      wallSegs.forEach((sg, i) => { const st = 1.2 + Math.abs(i - (wallSegs.length - 1) / 2) * 0.35; const k = Math.max(0, Math.min(1, (t - st) / 0.9)); sg.rotation.x = k * k * 1.42 * (i % 2 ? 1 : 0.92); sg.position.y = -k * 0.15; });
      fireworks.forEach(f => f.visible = t > 5);
      crowd.children.forEach(p => { const u = p.userData, A = u.A; const tt = t - u.delay; let tgt = null;
        if (tt > 0) { tgt = u.leg === 0 ? u.f1 : u.leg === 1 ? u.f2 : null; }
        if (tgt) { const d = new THREE.Vector3().subVectors(tgt, p.position); d.y = 0; const L = d.length(); const sp = 3.2 * dt * (F.skip ? 6 : 1); if (L < 0.15) u.leg++; else { p.position.addScaledVector(d.normalize(), Math.min(L, sp)); p.rotation.y = Math.atan2(d.x, d.z); } if (A) A.play("run", 0.2); }
        else if (u.leg >= 2) { p.position.y = Math.abs(Math.sin(t * 5 + u.ph)) * 0.25; if (A) A.play("cheer", 0.3); }
        if (A) A.update(dt); });
      if (t > 4) { const off = new THREE.Vector3().subVectors(dCam.position, controls.target); controls.target.z += dt * 0.25; dCam.position.copy(controls.target).add(off); }
    }
    if (F.t >= F.dur) filmEnd();
  }
  function filmEnd() {
    const F = film; if (!F) return; film = null; filmEl.className = ""; document.body.classList.remove("film");
    F.objs.forEach(o => D.remove(o)); filmLight.intensity = 0; filmLight.distance = 9;
    hemi.intensity = F.prev.hemi; sun.intensity = F.prev.sun; postMat.uniforms.night.value = envNight;
    controls.target.copy(F.prev.target); dCam.position.copy(F.prev.pos); dCam.zoom = F.prev.zoom; dCam.updateProjectionMatrix();
    if (F.kind === "mauer") { crowd.children.forEach(p => { if (p.userData.leg < 2) { p.position.copy(p.userData.f2); p.userData.leg = 2; } }); fireworks.forEach(f => f.visible = true); }
    controls.enabled = F.prev.mode === "district"; mode = F.prev.mode; labelsEl.dataset.mode = mode;
    if (F.cb) F.cb();
  }

  // ======================= LOOP =======================
  let beaconM = null, ptrM = null, ptrEl = null, wayT = null;
  let stripOpen = false, ringing = false, selected = null, finale = false, winter = false, film = null, camTw = null, fly = null, lastWalkView = null, tramX = -40;
  const TS = { x: null, wait: 9, hold: 0 };   // X4e: halte (tram.js zet x); de tram staat er `wait` seconden
  function carBlocked(c, u) { const fx = u.horiz ? u.dir : 0, fz = u.horiz ? 0 : u.dir; const dx = PL.x - c.position.x, dz = PL.z - c.position.z; const al = dx * fx + dz * fz, lat = Math.abs(dx * fz - dz * fx); return al > 0 && al < 2.4 && lat < 0.7; }
  function camTo(x, z, zoom, dur = 0.8, done) { camTw = { a: controls.target.clone(), b: new THREE.Vector3(x, 0, z), za: dCam.zoom, zb: zoom == null ? dCam.zoom : zoom, t: 0, dur, done }; }
  const basePhone = phone.position.clone();
  // F5: missie-acties (ops.js) haken hier in; ze draaien elke frame na de loopmodus
  // uitzicht uit het kantoorraam: camera op de tweede verdieping van de Kreisdienststelle, over de straat heen
  function winSetup() {
    const g = bGroups.mfs; if (!g) return false;
    const bb = new THREE.Box3().setFromObject(g), c = bb.getCenter(new THREE.Vector3());
    // naar de dichtstbijzijnde straat: kies de zijde van het gebouw waar het meeste open ruimte is (Prenzlauer Allee ligt op x 4,75)
    const sides = [[1, 0, bb.max.x], [-1, 0, bb.min.x], [0, 1, bb.max.z], [0, -1, bb.min.z]];
    let best = sides[0], bd = -1; sides.forEach(sd => { const [dx, dz, e] = sd, o = new THREE.Vector3(dx ? e + dx * 0.4 : c.x, 6, dz ? e + dz * 0.4 : c.z), d = rayClip(o, new THREE.Vector3(dx, 0, dz), 60); if (d > bd) { bd = d; best = sd; } });
    const [dx, dz, e] = best; winCam.position.set(dx ? e + dx * 0.35 : c.x + 1.2, 6.2, dz ? e + dz * 0.35 : c.z + 1.2);
    winAim = winCam.position.clone().add(new THREE.Vector3(dx * 20 + dz * 3, -3.2, dz * 20 + dx * 3)); winCam.lookAt(winAim); return true;
  }
  function winTick(dt) {
    winT += dt; if (winT < 1.5) return; winT = 0;
    if (!winAim && !winSetup()) return;
    try {
      const sv = sky.visible, pv = player.visible; sky.visible = true; player.visible = false;
      winCam.position.y = 6.2 + Math.sin(performance.now() / 4000) * 0.01;
      renderer.setRenderTarget(winRT); renderer.render(D, winCam); renderer.setRenderTarget(null);
      sky.visible = sv; player.visible = pv;
      if (!winOn) { winOn = true; win.material.map = winRT.texture; win.material.needsUpdate = true; }
    } catch (e) { winOn = false; }
  }
  const opsTicks = new Set();
  // W1a: bewoners lopen een echte tocht (residents.js): vertrek na `delay`, van deur naar deur, eventueel terug, en na `loop` opnieuw
  function tripPos(T, s) { let k = 1; while (k < T.cum.length - 1 && T.cum[k] < s) k++; const a = T.pts[k - 1], b = T.pts[k], L = Math.max(1e-6, T.cum[k] - T.cum[k - 1]), f = Math.min(1, Math.max(0, (s - T.cum[k - 1]) / L)); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, b[0] - a[0], b[1] - a[1]]; }
  const tripDoor = ([x, z]) => doors.forEach(d => { if (Math.abs(d.wx - x) < 1.9 && Math.abs(d.wz - z) < 1.1) d.hold = 1.4; });
  function tripShow(p, u, dt) {
    const T = u.trip; T.t += dt;
    if (T.st === "wait" && T.t >= T.delay) { T.st = "go"; T.dir = 1; T.s = 0; T.saw = 0; tripDoor(T.pts[0]); }
    if (T.st === "in" && T.t >= T.until) { if (T.back && T.dir > 0) { T.st = "go"; T.dir = -1; tripDoor(T.pts[T.pts.length - 1]); } else { T.st = "wait"; T.t = T.delay - Math.max(8, T.loop - T.run); T.run = 0; } }
    const on = (T.st === "go" || (T.st === "in" && T.stay && T.dir > 0)) && !T.off; p.visible = on;
    if (!on) p.position.set(999, 0, 999); else { T.run += dt; if (p.position.x > 900) { const q = tripPos(T, T.s); p.position.set(q[0], 0, q[1]); p.rotation.y = Math.atan2(q[2] * T.dir, q[3] * T.dir); } }
    return on;
  }
  function tripStep(p, u, dt, i) {
    const T = u.trip, A = u.A;
    // W1c: wie op het muurtje zit, zie je ook als je later aankomt (één keer per zit)
    if (T.st === "in" && T.stay && T.dir > 0 && !T.saw && walking && mode === "district" && !film && H.onDoor && Math.hypot(p.position.x - PL.x, p.position.z - PL.z) < 11) { T.saw = 1; H.onDoor(i); }
    if (T.st !== "go") { if (A) A.play("idle", 0.4); return u.face || 0; }
    T.s = Math.max(0, Math.min(T.len, T.s + T.dir * 0.95 * dt * (u.hurry ? 1.7 : 1))); const q = tripPos(T, T.s), inner = T.s > 1.5 && T.s < T.len - 1.5, w = inner ? pushOut(q[0], q[1]) : q; p.position.set(w[0], 0, w[1]); u.face = Math.atan2(q[2] * T.dir, q[3] * T.dir);
    if (A) A.play("walk", 0.3, u.hurry ? 1.6 : 1.1); else posePerson(p, Math.sin(clock.elapsedTime * 7 + u.ph) * 0.6, false);
    if (T.dir > 0 ? T.s >= T.len : T.s <= 0) {
      const end = T.dir > 0 ? T.pts[T.pts.length - 1] : T.pts[0]; T.st = "in"; T.until = T.t + (T.stay ? (T.stay > 1 ? T.stay : 40) : 22) + (u.ph % 7) * 3; if (!T.stay || T.dir < 0) tripDoor(end);
      if (T.dir > 0 && walking && mode === "district" && !film && H.onDoor && Math.hypot(end[0] - PL.x, end[1] - PL.z) < 13 && rayClear(PL.x, PL.z, end[0], end[1] + 0.5)) H.onDoor(i);
    }
    return u.face;
  }
  function rayClear(ax, az, bx, bz) { const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz); return L < 0.5 || rayClip(new THREE.Vector3(ax, 1.6, az), new THREE.Vector3(dx / L, 0, dz / L), L) >= L - 0.9; }
  // Q8: wordt het spel vanzelf licht, dan meteen minder pixels en een kleinere schaduwkaart
  onLite(on => { resize(); const m = on ? 1024 : 2048; sun.shadow.mapSize.set(m, m); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } });
  // G4: eigen hoofden tot 45 m van de camera (spaarstand 24 m; 22 dec, Sam zag de oude nog, ±60 figuren per beeld bekeken); van bovenaf het oude hoofd
  let faceI = 0; const _fw = new THREE.Vector3(); let camOv = null;
  function faceTick(walkView) {
    const n = FACED.length; if (!n) return; const cam = wCam.position, k = Math.min(n, 60), t0 = performance.now();
    for (let j = 0; j < k; j++) { const p = FACED[faceI = (faceI + 1) % n]; if (!p.parent) { if (p.userData.hadParent) { FACED.splice(faceI, 1); return; } continue; } p.userData.hadParent = true; if (!p.visible) continue; p.getWorldPosition(_fw); const nr = walkView && _fw.distanceToSquared(cam) < (LITE ? 576 : 2025);
      if (nr && headDue(p.userData.f) && performance.now() - t0 > 10) continue;   // hoofden bouwen over een paar beelden verdelen
      setNear(p.userData.f, nr); }
    setNear(player.userData.f, walkView);
  }
  function loop() {
    SKYL.follow(hemi.intensity);   // G1: de probe krijgt de helderheid die world.js aan hemi geeft
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    fpsTick(mode === "district" && !fly);
    // overgang kantoor -> wijk: camera vliegt door het raam, dan zakt de wijk-camera naar zijn plek
    let flyOffice = false;
    if (fly) {
      fly.t += dt; const T1 = 0.6, T2 = 1.45;
      if (fly.t < T1) { const k = fly.t / T1, e = k * k; flyOffice = true; postMat.uniforms.fade.value = Math.max(0, (k - 0.45) / 0.55);
        const p0 = fly.p0, wp = new THREE.Vector3(0.55, 1.72, -1.15); oCam.position.lerpVectors(p0, wp, e); oCam.lookAt(new THREE.Vector3(0.55, 1.6, -4)); }
      else if (fly.t < T2) { const k = (fly.t - T1) / (T2 - T1), e = 1 - Math.pow(1 - k, 3); postMat.uniforms.fade.value = 1 - Math.min(1, k * 1.6); dCam.zoom = fly.z1 + (fly.z0 - fly.z1) * e; dCam.updateProjectionMatrix(); }
      else { postMat.uniforms.fade.value = 0; dCam.zoom = fly.z0; dCam.updateProjectionMatrix(); fly = null; labelsEl.style.opacity = ""; }
    }
    if (flyOffice) { draw(O, oCam); requestAnimationFrame(loop); return; }
    if (mode !== "district") westMusic(0);
    if (mode === "office") {
      phone.position.x = basePhone.x + (ringing ? Math.sin(t * 60) * 0.006 * (Math.sin(t * 3) > 0 ? 1 : 0) : 0);
      handset.position.y = hsBaseY + (ringing && Math.sin(t * 3) > 0 ? Math.abs(Math.sin(t * 30)) * 0.01 : 0);
      const now = new Date(); h1.rotation.z = -(now.getMinutes() / 60) * Math.PI * 2; h2.rotation.z = -((now.getHours() % 12) / 12) * Math.PI * 2;
      wisp(t);
      if (caseF.visible) caseF.position.y = DESK_Y + 0.015 + Math.max(0, Math.sin(t * 4)) * 0.006;
      // lichte camerabeweging + rondkijken (slepen), dan de handen (die buigen de camera tijdens een handeling)
      if (look.hold > 0) look.hold -= dt; else { look.yaw *= 1 - Math.min(1, dt * 1.6); look.pitch *= 1 - Math.min(1, dt * 1.6); }
      const bp = oBase.clone(); bp.x += Math.sin(t * 0.3) * 0.015;
      const ld = new THREE.Vector3().subVectors(oTarget, oBase); ld.applyAxisAngle(new THREE.Vector3(0, 1, 0), look.yaw); const rax = new THREE.Vector3(-ld.z, 0, ld.x).normalize(); ld.applyAxisAngle(rax, look.pitch);
      hands.update(dt, { pos: bp, look: bp.clone().add(ld) });
      drawerOpen += ((drawerT > 0 ? 1 : 0) - drawerOpen) * Math.min(1, dt * 9); if (drawerT > 0) drawerT -= dt; drawer.position.z = drawerOpen * 0.32;
      idleT += dt; if (hands.busy() || (H.canIdle && !H.canIdle())) idleT = Math.min(idleT, 0); if (idleT > 16) { idleT = -12; hands.idle(Math.random() < 0.5 ? "coffee" : "smoke"); }
      if (radioOn && radio.userData.dial) radio.userData.dial.material.color.setHex(Math.sin(t * 3) > -0.6 ? 0xe9c86a : 0xb89a4a);
      lidOpen += ((kasOpen ? 1 : 0) - lidOpen) * 0.15; lid.rotation.x = -lidOpen * 1.4;
      postMat.uniforms.night.value = envNight * 0.35; rainSound(rain.visible ? 0.12 : 0);
      if (O.userData.clockHands) { const d = new Date(), m = d.getMinutes() + d.getSeconds() / 60, h = (d.getHours() % 12) + m / 60; O.userData.clockHands.pM.rotation.z = -m / 60 * Math.PI * 2; O.userData.clockHands.pH.rotation.z = -h / 12 * Math.PI * 2; }
      winTick(dt); draw(O, RG ? rgCam(dt, t) : oCam);
    } else if (mode === "interior" && IN) {
      interiorTick(dt); IN.update(t, dt); if (opsTicks.size) opsTicks.forEach(f => f(dt, t)); if (IN) draw(IN.scene, RG ? rgCam(dt, t) : IN.cam);
    } else {
      if (camTw) { camTw.t += dt / camTw.dur; const k = Math.min(1, camTw.t), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; const off = new THREE.Vector3().subVectors(dCam.position, controls.target); controls.target.lerpVectors(camTw.a, camTw.b, e); dCam.position.copy(controls.target).add(off); dCam.zoom = camTw.za + (camTw.zb - camTw.za) * e; dCam.updateProjectionMatrix(); if (k >= 1) { const d = camTw.done; camTw = null; if (d) d(); } }
      if (topV) { dCam.position.set(topV.cx, 90, topV.cz + 0.001); dCam.up.set(0, 0, -1); dCam.lookAt(topV.cx, 0, topV.cz); const z = topV.s * (dCam.top - dCam.bottom) / Math.max(1, renderer.domElement.clientHeight); if (Math.abs(dCam.zoom - z) > 1e-4) { dCam.zoom = z; dCam.updateProjectionMatrix(); } controls.target.set(topV.cx, 0, topV.cz); }
      else controls.update();
      if (!topV) { const tg = controls.target, cx = Math.max(-55, Math.min(55, tg.x)), cz = Math.max(-44, Math.min(WALL_Z + 12, tg.z)); if (cx !== tg.x || cz !== tg.z) { dCam.position.x += cx - tg.x; dCam.position.z += cz - tg.z; tg.x = cx; tg.z = cz; } }
      cars.forEach(c => { const u = c.userData; const off = d => (u.horiz ? d : -d) * ROAD / 4;
        let ax, ac;
        if (u.turn >= 0) { u.turn += dt * u.speed / 1.6; const k = Math.min(1, u.turn); const o0 = off(u.dir); ax = u.pos + Math.sin(k * Math.PI) * 0.9 * u.dir; ac = u.lane + o0 * Math.cos(k * Math.PI); if (k >= 1) { u.turn = -1; u.dir = -u.dir; } }
        else if (walking && mode === "district" && !film && carBlocked(c, u)) { ax = u.pos; ac = u.lane + off(u.dir); }
        else { u.pos += u.dir * u.speed * dt; if (u.pos > u.max || u.pos < u.min) { u.pos = Math.max(u.min, Math.min(u.max, u.pos)); u.turn = 0; } ax = u.pos; ac = u.lane + off(u.dir); }
        const px = c.position.x, pz = c.position.z;
        if (u.horiz) c.position.set(ax, 0, ac); else c.position.set(ac, 0, ax);
        const dx = c.position.x - px, dz = c.position.z - pz; if (dx * dx + dz * dz > 1e-6) c.rotation.y = Math.atan2(-dz, dx); });
      walkers.forEach((p, i) => { const u = p.userData, A = u.A; let face;
        if (u.trip && !tripShow(p, u, dt)) return;   // W1a: binnen of nog niet vertrokken
        u.hurry = !!(walkInfo[i] && walkInfo[i].cold && walking && mode === "district" && !film && Math.hypot(p.position.x - PL.x, p.position.z - PL.z) < 6);   // spoor A · Wijk (A5): wie jou mijdt, loopt door
        if (walkSel && walkSel.i === i) { face = walking ? Math.atan2(PL.x - p.position.x, PL.z - p.position.z) : Math.atan2(dCam.position.x - p.position.x, dCam.position.z - p.position.z); if (walking) PL.rot = Math.atan2(p.position.x - PL.x, p.position.z - PL.z); if (A) A.play("talk", 0.3); else posePerson(p, 0, false); }
        else if (!u.hurry && walking && mode === "district" && !film && Math.hypot(p.position.x - PL.x, p.position.z - PL.z) < 0.85) { u.stop = Math.max(u.stop, 0.8); face = u.face = Math.atan2(PL.x - p.position.x, PL.z - p.position.z); if (A) A.play("idle", 0.3); }
        else if (u.trip) face = tripStep(p, u, dt, i);
        else if (u.stop > 0) { u.stop -= dt; if (A) A.play("idle", 0.4); else posePerson(p, 0, false); face = u.face; }
        else {
          u.pos += u.dir * u.speed * dt * (u.hurry ? 1.7 : 1); if (u.pos > u.max) { u.pos = u.max; u.dir = -1; } if (u.pos < u.min) { u.pos = u.min; u.dir = 1; }
          if (Math.random() < dt * 0.025) u.stop = 2 + Math.random() * 5;   // even stilstaan, om zich heen kijken
          if (u.horiz) p.position.set(u.pos, 0, u.lane); else p.position.set(u.lane, 0, u.pos);
          face = u.face = u.horiz ? (u.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (u.dir > 0 ? 0 : Math.PI);
          if (A) A.play("walk", 0.3, u.speed / 0.85); else posePerson(p, Math.sin(t * 7 * u.speed + u.ph) * 0.6, false);
        }
        let d = face - p.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); p.rotation.y += d * Math.min(1, dt * 7);
        if (A) A.update(dt); });
      mixGroups.forEach(gr => { if (gr.visible) gr.children.forEach(p => p.userData.A && p.userData.A.update(dt)); });
      if (winter) smokeW.forEach(s => { const u = s.userData; u.t = (u.t + dt * 0.1) % 1; s.position.set(u.c.x + u.t * 3, u.c.y + u.t * 4.5, u.c.z - u.t * 1.2 + Math.sin(u.t * 9) * 0.3); s.scale.setScalar(0.5 + u.t * 2.4); s.material.opacity = 0.28 * (1 - u.t); });
      smokeD.forEach(s => { const u = s.userData; u.t = (u.t + dt * 0.08) % 1; const k = u.big ? 1 : 0.5; s.position.set(u.c.x + u.t * 6 * k, u.c.y + u.t * 7 * k, u.c.z - u.t * 2 * k + Math.sin(u.t * 10) * 0.4); s.scale.setScalar((0.6 + u.t * 3) * k); s.material.opacity = 0.3 * (1 - u.t); });
      smokeFlush(smokeDIM, smokeD, 0.3); if (winter) smokeFlush(smokeWIM, smokeW, 0.28);   // G6
      BUILDINGS.forEach(b => { const g = bGroups[b.id]; if (g.userData.bug.visible) { g.userData.bug.rotation.y += dt * 2; g.userData.bug.scale.setScalar(1 + Math.sin(t * 5) * 0.15); } if (g.userData.ring.visible) g.userData.ring.material.opacity = 0.55 + Math.sin(t * 4) * 0.3; });
      if (TS.hold > 0) TS.hold -= dt; else if (!(walking && Math.abs(PL.z - TRAM_Z) < 1.3 && PL.x - tramX > 0 && PL.x - tramX < 4.8)) { const nx = tramX + dt * 2.2; if (TS.x != null && tramX < TS.x && nx >= TS.x) { tramX = TS.x; TS.hold = TS.wait; } else tramX = nx; } if (tramX > 92) tramX = -92; tram.position.x = tramX; if (walking && !film && mode === "district" && !PLACE) { const dx = tramX - PL.x; if (TS.snd > 0) TS.snd -= dt; else if (dx > -17 && dx < -12) { TS.snd = 20; sfx.tramNear(Math.max(0, 1 - Math.abs(PL.z - TRAM_Z) / 16)); } } flags.forEach((f, i) => { f.rotation.y = Math.sin(t * 2 + i) * 0.25; });
      if (rain.visible) { const a = rainGeo.attributes.position.array; for (let i = 0; i < rainN; i++) { const k = i * 6, dy = rainV[i] * dt; a[k + 1] -= dy; a[k + 4] -= dy; if (a[k + 1] < 0) { a[k + 1] += 20; a[k + 4] += 20; } } rainGeo.attributes.position.needsUpdate = true; const c = walking ? PL : controls.target; rain.position.set(c.x, 0, c.z); const k = walking ? 1 : 2.6; rain.scale.set(k, walking ? 1 : 2, k); rain.material.opacity = walking ? 0.6 : 0.22; }
      if (snow.visible) { const a = snow.geometry.attributes.position; for (let i = 0; i < snowN; i++) { a.array[i * 3 + 1] -= dt * 3; a.array[i * 3] += Math.sin(t + i) * dt * 0.3; if (a.array[i * 3 + 1] < 0) a.array[i * 3 + 1] = 40; } a.needsUpdate = true; }
      if (finale) {
        if (!film) crowd.children.forEach(p => { p.position.y = Math.abs(Math.sin(t * 5 + p.userData.ph)) * 0.3; if (p.userData.A) { p.userData.A.play("cheer", 0.3, 0.8 + (p.userData.ph % 1) * 0.5); p.userData.A.update(dt); } else posePerson(p, 0, Math.sin(t * 6 + p.userData.ph) * 0.4); });
        fireworks.forEach(f => { const u = f.userData; u.t += dt; const k = u.t % 3; const a = f.geometry.attributes.position; for (let i = 0; i < u.n; i++) { const d = u.dirs[i]; a.array[i * 3] = u.origin.x + d.x * k * 4; a.array[i * 3 + 1] = u.origin.y + d.y * k * 4 - k * k * 0.6; a.array[i * 3 + 2] = u.origin.z + d.z * k * 4; } a.needsUpdate = true; f.material.opacity = Math.max(0, 1 - k / 2.2); });
      }
      GRENS.tick(dt); { const booms = WEST.update(dt, t); let lv = 0;
        if (!film) { const z = walking ? PL.z : controls.target.z; lv = Math.max(0, Math.min(1, (z - 2) / 18)); lv *= lv; if (!walking) lv *= 0.5; if (finale && z > SUR.Z.wall - 1) lv = 1; if (PLACE) lv = 0; }
        westMusic(lv * 0.6); rainSound(rain.visible && !(PLACE && PLACE.dry) ? (mode === "district" ? (walking ? 0.3 : 0.2) : 0.1) : 0); if (booms) boom(lv * 0.8); }
      winLit.update(dt, t, env.tod === "night" || env.tod === "dusk");
      { const wv = walking && !film && mode === "district";
        doors.forEach(d => { if (d.hold > 0) d.hold -= dt; const near = wv && Math.abs(PL.x - d.wx) < 1.5 && Math.abs(PL.z - d.wz) < 1.5 && Math.hypot(PL.x - d.wx, PL.z - d.wz) < 1.3, o = near || d.hold > 0;
          if (o !== d.open) { d.open = o; if (near) sfx.door(); }
          const a1 = d.open ? 1.35 : 0; if (Math.abs(d.a - a1) > 0.001) { d.a += (a1 - d.a) * Math.min(1, dt * (d.open ? 3.5 : 2.5)); d.leaves.forEach(l => { l.rotation.y = l.userData.sd * d.a; }); } }); }
      if (film) filmTick(dt);
      const walkView = walking && !film;
      if (walkView) walkTick(dt, t); else if (interact) { interact = null; actBtn.classList.remove("on"); }
      if (opsTicks.size) opsTicks.forEach(f => f(dt, t));
      if (PLACE && PLACE.tick) PLACE.tick(dt, t);
      snow.position.x = PLACE ? PL.x : 0;
      if (walkView !== lastWalkView) { lastWalkView = walkView; syncShadowCam(walkView); sky.visible = walkView; player.visible = walkView || !film; if (!film) { hemi.intensity = (walkView ? 1.6 : 1.1) * envK.hemi; sun.intensity = (walkView ? 1.9 : 1.6) * envK.sun; applyFog(walkView); hemi.groundColor.setHex(walkView ? 0x93897a : 0x6b6250); } }
      coronas.forEach(c => c.material.opacity = film ? 0.9 : Math.max(envCor, winter ? 0.55 : 0.3));
      if (!film) postMat.uniforms.night.value = envNight;
      if (camOv && walkView) { const o = camOv.obj || walkers[camOv.i]; if (o) { o.getWorldPosition(_fw); const ry = o.rotation.y + (camOv.a || 0); wCam.position.set(_fw.x + Math.sin(ry) * camOv.d, _fw.y + camOv.h, _fw.z + Math.cos(ry) * camOv.d); _fw.y += camOv.h - 0.25; wCam.lookAt(_fw); } }   // G4: testcamera
      let dc = walkView ? wCam : dCam; if (RG) { dc = rgCam(dt, t); wCam.position.copy(dc.position); wCam.quaternion.copy(dc.quaternion); sky.visible = true; sky.position.copy(dc.position); player.visible = false; const cd = dc.getWorldDirection(_v2); hideCrowns(dc.position.x + cd.x * 3.4, dc.position.z + cd.z * 3.4); }
      faceTick(walkView);   // G4: na de camera van dit beeld
      draw(D, dc);
    }
    updateLabels(); updatePointer(t);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  setWalking(true);

  // ======================= fase 5: dagdeel en weer =======================
  const TOD = {
    morning: { top: 0x7c9fcb, hor: 0xc9cdc9, sun: 0xffd9a0, sk: 1.0, hk: 1.02, dir: [-55, 20, 30], night: 0.06, cor: 0.25, win: 0xe8e4f0, lamp: 0x6a5a30 },
    day: { top: 0x5f8cc4, hor: 0xb2c2cd, sun: 0xffeccb, sk: 1.12, hk: 1.04, dir: [-30, 50, 20], night: 0, cor: 0.2, win: 0xffffff, lamp: 0x6a5a30 },
    dusk: { top: 0x3e4468, hor: 0xc98f62, sun: 0xffa868, sk: 0.6, hk: 0.72, dir: [50, 12, -25], night: 0.28, cor: 0.8, win: 0xb88a78, lamp: 0xffd890 },
    night: { top: 0x0b1020, hor: 0x222838, sun: 0x8ea4d8, sk: 0.32, hk: 0.5, dir: [20, 40, 30], night: 0.82, cor: 1, win: 0x3a4466, lamp: 0xfff0b0 },
  };
  const WX = { clear: { cl: 0.34, sk: 1.3, hk: 1.06, grey: 0 }, cloudy: { cl: 0.85, sk: 0.55, hk: 0.95, grey: 0.35 }, rain: { cl: 0.98, sk: 0.3, hk: 0.82, grey: 0.6 }, fog: { cl: 0.9, sk: 0.4, hk: 0.9, grey: 0.55 }, snow: { cl: 0.92, sk: 0.5, hk: 1, grey: 0.45 } };
  const _c1 = new THREE.Color(), _c2 = new THREE.Color();
  function applyFog(walk) {
    const w = env.weather, f = D.fog;
    if (w === "fog") { f.near = walk ? 4 : 78; f.far = walk ? 42 : 190; }
    else if (w === "rain" || w === "snow") { f.near = walk ? 18 : 100; f.far = walk ? 95 : 250; }
    else if (env.tod === "morning") { f.near = walk ? 35 : 108; f.far = walk ? 140 : 280; }
    else { f.near = walk ? 100 : 118; f.far = walk ? 185 : 300; }
  }
  function applyEnv() {
    const T = TOD[env.tod] || TOD.day, W = WX[env.weather] || WX.clear;
    const grey = _c2.setHex(env.tod === "night" ? 0x1e2228 : 0x8c8f92);
    const hor = _c1.setHex(T.hor).lerp(grey, W.grey); if (winter && env.tod !== "night") hor.lerp(fogWinter, 0.4);
    D.fog.color.copy(hor); D.background.copy(hor); skyMat.uniforms.hor.value.copy(hor);
    skyMat.uniforms.top.value.setHex(T.top).lerp(grey, W.grey * 0.8); skyMat.uniforms.cloud.value = W.cl;
    SUN_OFF.set(...T.dir); skyMat.uniforms.sunDir.value.set(...T.dir).normalize(); sun.color.setHex(T.sun);
    envK = { hemi: T.hk * W.hk, sun: T.sk * W.sk }; envNight = T.night + (env.weather === "rain" ? 0.08 : 0); envCor = T.cor;
    if (!film) { const wv = walking && mode === "district"; hemi.intensity = (wv ? 1.6 : 1.2) * envK.hemi; sun.intensity = (wv ? 1.9 : 2.15) * envK.sun; postMat.uniforms.night.value = envNight; applyFog(wv); if (!wv) { sun.target.position.set(0, 0, 0); sun.position.copy(SUN_OFF); } }
    SKYL.update({ sunCol: sun.color, sunK: T.sk * W.sk, skyK: T.hk * W.hk, sat: env.tod === "night" ? 0.35 : 0.6, boost: env.tod === "morning" ? 1.3 : env.tod === "dusk" ? 1.1 : 1 });   // G1: probe opnieuw uit de lucht
    lampHead.emissive.setHex(T.lamp); win.material.color.setHex(T.win);
    if (PLACE && PLACE.env) PLACE.env(env.tod, env.weather, winter);
    winLit.env(env.tod, env.weather); if (env.tod === "day" || env.tod === "morning") winLit.resetTv(); hallMat.color.setHex(env.tod === "night" || env.tod === "dusk" ? 0x6b5432 : 0x15110d);
    rain.visible = env.weather === "rain"; snow.visible = winter && env.weather === "snow";
    // bij regen en 's nachts zijn er minder mensen op straat
    const few = env.weather === "rain" || env.tod === "night";
    walkers.forEach((p, i) => { if (p.userData.trip) return; p.visible = !(few && i % 2 === 1) && !(p.userData.fig === "fig_punk" && curEra && curEra < 3) && !(p.userData.fig === "fig_post" && (env.tod === "dusk" || env.tod === "night")); });   // R4: geen punks vóór de jaren 80; G4: de post komt overdag
  }

  // X4: naar een andere plek in dezelfde scène, of terug (null) naar de voet van de trap bij station Dimitroffstraße
  // G2: filmlook per tijdvak (look.js); jaar 0 = titelscherm
  function setLook(year) { const L = lookFor(year), U = postMat.uniforms; U.sat.value = L.sat; U.con.value = L.con; U.lift.value.set(...L.lift); U.gain.value.set(...L.gain); U.grain.value = L.grain; U.vig.value = L.vig; }
  function setPlace(p, at) {
    const was = PLACE; if (was && was.leave) was.leave(); PLACE = p || null; PL.speed = 0; PL.pose = null; PL.y = p ? p.y || 0 : 0; interact = null; actBtn.classList.remove("on");
    const a = at || (p ? p.at : was ? [HBAHN.x, HBAHN.stationZ + 6.4, 0] : null); if (a) { PL.x = a[0]; PL.z = a[1]; PL.rot = a[2] || 0; PL.yaw = PL.rot + Math.PI; PL.pitch = p ? p.pitch ?? 0.16 : 0.25; PL.lookT = 2; wCam.position.set(PL.x - Math.sin(PL.rot) * 3.5, 2.2 + PL.y, PL.z - Math.cos(PL.rot) * 3.5); }
    document.body.classList.toggle("away", !!p); if (p) applyEnv();
  }
  let sealKey = "", topV = null, topPrev = null;
  // ======================= API =======================
  let actN = 0;
  let opsSaved = null;   // F5.3/F5.4: ruimte vóór een missie-actie binnen
  const out = {
    setMode(m, instant) { if (m !== "district" && PLACE) setPlace(null); if (mode === "office" && m === "district" && !instant && !film) { fly = { t: 0, p0: oCam.position.clone(), z0: dCam.zoom, z1: Math.min(3.2, dCam.zoom * 2.6) }; labelsEl.style.opacity = "0"; if (hands.holding()) hands.phoneDown(); } mode = m; controls.enabled = m === "district"; labelsEl.dataset.mode = m; if (m !== "interior") { IN = null; } if (m !== "district") walkSel = null; setWalking(walking); if (m !== "district") actBtn.classList.remove("on"); },
    enterInterior(kind, data) { if (PLACE) setPlace(null); IN = buildInterior(kind, data, M); interiorBadges = data.badges || {}; document.body.dataset.room = data.op && data.op.room || kind; IN.resize(container.clientWidth / Math.max(1, container.clientHeight)); mode = "interior"; interiorSetup(); syncInput(); actBtn.classList.remove("on"); document.body.classList.remove("walking"); controls.enabled = false; labelsEl.dataset.mode = "interior"; labelMap.forEach((el, id) => { if (id.startsWith("i:")) { el.remove(); labelMap.delete(id); } }); },
    setInteriorBadges(b) { interiorBadges = b || {}; },
    setNews(line) { if (line !== newsLine) { newsLine = line; drawNews(); } },
    setRadio(b) { radioOn = b; },
    setClip(c) { const k = c ? c.head + c.leak : ""; if (k === (clipData ? clipData.head + clipData.leak : "")) { clipM.visible = !!c; clipM.layers.set(c ? 0 : 1); return; } clipData = c; clipM.visible = !!c; clipM.layers.set(c ? 0 : 1); if (c) drawClip(); },
    setKassette(b) { kasOpen = b; },
    setPinboard(d) { if (d.cards !== pinData.cards || d.threads !== pinData.threads) { pinData = d; drawPins(); } },
    setMarks,
    setWalkers(list) {
      for (let i = 0; i < walkers.length; i++) { const u = walkers[i].userData, tr = list[i] && list[i].trip; walkInfo[i] = list[i] || null;
        if (tr) { const cum = [0]; tr.pts.forEach((q, k) => { if (k) cum.push(cum[k - 1] + Math.hypot(q[0] - tr.pts[k - 1][0], q[1] - tr.pts[k - 1][1])); }); u.trip = { ...tr, cum, len: cum[cum.length - 1], t: 0, s: 0, dir: 1, run: 0, st: "wait", until: 0, off: false }; u.stop = 0; walkers[i].position.set(999, 0, 999); walkers[i].visible = false; }
        else if (u.trip) { u.trip = null; }
        const fc = list[i] && list[i].face; setHead(walkers[i].userData.f, fc || autoFace(walkers[i])); }   // G4: bewoners met hun eigen gezicht
      applyEnv();   // wie geen tocht heeft, weer zichtbaar volgens het weer
    },
    walkerTrip: i => { const T = walkers[i] && walkers[i].userData.trip; return T && T.st === "go" && !T.off ? { pts: T.pts, s: T.dir > 0 ? T.s : T.len - T.s, dir: T.dir, len: T.len } : null; },
    walkerDone: i => { const T = walkers[i] && walkers[i].userData.trip; if (T) T.off = true; },   // te voet gevolgd: die is er vandaag geweest
    // spoor C: rijden. d = { mesh, rot, tick } of null; de speler verdwijnt in de auto en komt er weer uit
    setDrive(d) { if (PL.drive && PL.drive !== d) { player.visible = walking; } PL.drive = d || null; if (d) { if (d.mesh.parent !== D) D.add(d.mesh); PL.speed = 0; } },
    setPlace, place: () => PLACE ? PLACE.id : null, fade(v) { postMat.uniforms.fade.value = v; },
    setCast(list) { castPts = list || []; },
    setBlocks(list) { dynBlocks = list || []; },
    furniture(k) { return k ? FURN.where(k) : FURN.count(); },   // G3: test   // W1b: [{ x0, x1, z0, z1 }]
    addTappables(list) { list.forEach(o => dTappables.push(o)); },
    walkerFig: i => walkers[i] && walkers[i].userData.fig,
    walkerHat: i => !!(walkers[i] && walkers[i].userData.hat),   // G4
    figStats: () => ({ faced: FACED.length, near: FACED.filter(p => { const hd = p.userData.f && p.userData.f.userData.hd; return hd && hd.userData.holder.userData.on; }).length,   // G4: test
      walkers: walkers.map(p => ({ fig: p.userData.fig, head: headOf(p.userData.f), vis: p.visible, x: +p.position.x.toFixed(1), z: +p.position.z.toFixed(1), uni: p.userData.f && p.userData.f.userData.uni ? p.userData.f.userData.uni.ch : 0 })),
      player: headOf(player.userData.f), pio: groups.pioneers.children.map(p => p.userData.ties ? p.userData.ties.map(t => t.visible) : null), fdj: groups.fdj.children.filter(p => p.userData.f).map(p => headOf(p.userData.f)) }),
    selectWalker(i, label) { walkSel = i == null ? null : { i, label }; labelMap.forEach((el, id) => { if (id.startsWith("w:")) { el.remove(); labelMap.delete(id); } }); },
    getMode: () => mode,
    // handelingen met de handen (fase 4). Buiten het kantoor: meteen de callback.
    // controleronde: zolang een handanimatie nog iets moet openen (stempel → resultaat, hoorn → kaartje), telt het scherm als bezet (scene.engaged)
    acting: () => actN > 0,
    act(name, ...args) { const cb0 = typeof args[args.length - 1] === "function" ? args.pop() : null; let fired = false, rel = false; const free = () => { if (!rel) { rel = true; actN = Math.max(0, actN - 1); } }; const cb = cb0 ? () => { if (fired) return; fired = true; free(); cb0(); } : null; if (cb) { actN++; setTimeout(free, 6000); } if (mode !== "office" || fly) { if (cb) cb(); return; } idleT = 0; if (name === "drawer") { drawerT = 1.4; sfx.drawer(); if (cb) setTimeout(cb, 380); return; } if (!hands[name]) { if (cb) cb(); return; } hands[name](...args, cb); },
    holding: () => hands.holding(),
    cinematic(kind, data, cb) { if (film) filmEnd(); if (hands.holding()) hands.phoneDown(); filmStart(kind, data || {}, cb); },
    inFilm: () => !!film,
    setRinging(b) { ringing = b; },
    // fase 5: dagdeel (morning/day/dusk/night) en weer (clear/cloudy/rain/fog/snow)
    setSky(e) { if (e && (e.tod !== env.tod || e.weather !== env.weather)) { env = { tod: e.tod || "day", weather: e.weather || "clear" }; applyEnv(); } },
    setOffice({ folders: n, badges, caseOpen, date, month }) {
      setFolders(n); officeBadges = badges || {}; caseF.visible = !!caseOpen;
      if (calText[0] !== date || calText[1] !== month) { calText = [date, month]; drawCal(); }
    },
    setDistrict({ era, key: turnKey, bugs, ims, info, spots: spI, spotsDim, winter: wtr, finale: fin, gone, planet, year, festive, subbotnik, fdj, pioneers, queue: qn, intershop }) {
      if (era) facSet(era, year || curYear, turnKey);   // G5: gevels per tijdvak
      if (year && year !== curYear) { curYear = year; setLook(year); drawBanners(SLOGANS[year]); HBAHN.name = year >= 1992 ? "Eberswalder Straße" : "Dimitroffstraße"; HBAHN.setName(HBAHN.name); }   // X4a: omgedoopt op 3 oktober 1991
      if (era && SUR.setEra && turnKey !== curWall) { curWall = turnKey; SUR.setEra(era, turnKey); }   // de Muur hoort bij de maand, niet alleen bij de Akte
      if (era && era !== curEra) { curEra = era; setFigEra(era); playerEra(era); FACED.forEach(p => setHead(p.userData.f, autoFace(p))); groups.pioneers.children.forEach(p => { const t = p.userData.ties; if (t) { t[0].visible = era < 2; t[1].visible = era >= 2; } });   // G4: uniformen, gezichten en Halstücher per tijdvak
        BUILDINGS.forEach(b => { const u = bGroups[b.id].userData; if (u.eraNew) { const nw = era >= u.newFrom; u.eraNew.visible = nw; u.eraOld.visible = !nw; } }); phoneEra(era); officeEra(era); cars.forEach((c, i) => { const E = c.userData.era; if (!E) return; E[0].visible = era === 1 && i < 6; E[1].visible = era !== 1; c.userData.off = era === 1 && i >= 6; }); oldTram.visible = era < 3; if (tramM) tramM.visible = era >= 3; PARK.group.visible = era >= 2; PARK.old.group.visible = era < 2; cars.forEach((c, i) => c.visible = era >= 2 || !CAR_MIX[i % CAR_MIX.length].startsWith("trabant")); setWestEra(era); tv.visible = era >= 2; ishop.visible = era >= 2; if (!winOn) { win.material.map = era >= 2 ? cityTex : cityOld; win.material.needsUpdate = true; } walkers.forEach(p => { if (p.userData.fig === "fig_punk" && era < 3) p.visible = false; }); }
      { const fk = curEra + "|" + turnKey; if (fk !== furnKey) { furnKey = fk; setPosters(curEra); tkom.visible = curEra >= 4; FURN.set({ era: curEra, key: turnKey, vis: visUp }); } }   // G3
      poleFlags.forEach(f => { f.material = year >= 1990 ? flagBRD : flagMat; });
      festFlags.visible = !!festive; groups.subbotnik.visible = !!subbotnik; groups.fdj.visible = !!fdj; groups.pioneers.visible = !!pioneers; groups.intershop.visible = !!intershop;
      queue.forEach((p, i) => p.visible = i < (qn == null ? 7 : qn));
      if (lGroups.thaelmann) { const open = !!planet; lGroups.thaelmann.userData.dome.visible = open; lGroups.thaelmann.userData.site.visible = !open; }
      { const k = curEra + JSON.stringify(gone || {}); if (k !== sealKey) { sealKey = k; winLit.seal(gone); } }
      smokeW.forEach(s => s.visible = !!wtr); smokeWIM.visible = !!wtr;
      BUILDINGS.forEach(b => {
        const g = bGroups[b.id]; g.userData.bug.visible = !!(bugs && bugs[b.id]);
        const n = (ims && ims[b.id]) || 0; const im = g.userData.ims;
        while (im.children.length > n) im.remove(im.children[0]);
        while (im.children.length < n) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 6), new THREE.MeshBasicMaterial({ color: 0x3a6db0 })); c.rotation.x = Math.PI; im.add(c); }
        im.children.forEach((c, i) => c.position.set((i - (n - 1) / 2) * 0.55, 0, 0));
      });
      bInfo = info || {}; spotInfo = spI || {}; spotDim = spotsDim || {};
      if (wtr !== winter) { winter = wtr; groundMat.color.set(winter ? 0xd9d9d4 : 0x5f5a4c); treeMat.color.set(0x3f4e2e); cardMat.map = leafWinter; cardMat.visible = winter; cardMat.needsUpdate = true; leaves.forEach(l => l.visible = !winter); treeG.children.forEach(tr => { tr.userData.hid = null; }); SEASON.summer.forEach(m => m.visible = !winter); SEASON.winter.forEach(m => m.visible = winter); coronaMat.opacity = winter ? 0.55 : 0.3; D.fog.color.copy(winter ? fogWinter : fogCol); applyEnv(); }
      if (fin !== finale) { finale = fin; if (fin) { PL.x = 0; PL.z = SUR.Z.fence + 2; PL.rot = 0; PL.yaw = Math.PI; PL.pitch = 0.2; const off = new THREE.Vector3().subVectors(dCam.position, controls.target); controls.target.set(0, 0, WALL_Z + 3); dCam.position.copy(controls.target).add(off); } crowd.visible = fin; fireworks.forEach(f => f.visible = fin); if (!fin) wallSegs.forEach(s => { s.visible = true; s.rotation.set(0, 0, 0); s.position.y = 0; }); else if (!wallSegs[0].rotation.x) wallSegs.forEach(s => s.visible = false); }
    },
    // baken: lichtzuil boven een gebouw (tutorial in de loopmodus), null = uit
    // R3b: stadsplan met de wijk recht van boven op de achtergrond. v = { cx, cz, s (px per meter) } of null = terug
    topView(v) {
      if (v && !topV) { topPrev = { t: controls.target.clone(), p: dCam.position.clone(), z: dCam.zoom }; controls.enabled = false; labelsEl.style.display = "none"; }
      if (!v && topV) { dCam.up.set(0, 1, 0); controls.target.copy(topPrev.t); dCam.position.copy(topPrev.p); dCam.zoom = topPrev.z; dCam.updateProjectionMatrix(); dCam.lookAt(controls.target); controls.enabled = mode === "district" && !walking; labelsEl.style.display = ""; }
      topV = v ? { ...v } : null;
    },
    // R4b: wijzer voor het overzicht van bovenaf: grote gele pijl boven het doel, en een pijl aan de schermrand als het doel buiten beeld is
    pointer(t, label) {
      if (!ptrM) {
        ptrM = new THREE.Group(); const pm = new THREE.MeshBasicMaterial({ color: 0xffd54f, depthTest: false, fog: false, transparent: true });
        const head = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.4, 4), pm); head.rotation.x = Math.PI; head.position.y = 1.2;
        const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.6, 0.7), pm); shaft.position.y = 3.6;
        ptrM.add(head, shaft); ptrM.traverse(o => { o.renderOrder = 999; o.userData.noCol = true; }); ptrM.userData.noCol = true; D.add(ptrM);
        ptrEl = document.createElement("div"); ptrEl.id = "wayArrow"; ptrEl.innerHTML = '<i></i><span></span>'; labelsEl.parentNode.appendChild(ptrEl);
        ["pointerdown", "pointerup", "touchstart", "touchend", "mousedown", "mouseup"].forEach(k => ptrEl.addEventListener(k, ev => ev.stopPropagation()));
        ptrEl.addEventListener("click", ev => { ev.stopPropagation(); setTimeout(() => { if (wayT) camTo(wayT.x, wayT.z, dCam.zoom, 0.7); }, 0); });
      }
      const g = t && (typeof t === "object" ? { position: new THREE.Vector3(t.x, 0, t.z) } : bGroups[t]);
      wayT = g ? { x: g.position.x, z: g.position.z, h: typeof t === "string" ? 9 : 4 } : null;
      ptrEl.querySelector("span").textContent = label || "";
    },
    beacon(id) {
      if (!beaconM) { beaconM = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 40, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); beaconM.userData.noCol = true; D.add(beaconM); }
      const g = id && (typeof id === "object" ? { position: id } : bGroups[id]); beaconM.visible = !!g; if (g) beaconM.position.set(g.position.x, 20, g.position.z);
    },
    select(id) { if (selected && bGroups[selected]) bGroups[selected].userData.ring.visible = false; selected = id; if (id && bGroups[id]) bGroups[id].userData.ring.visible = true; },
    // inzoomen op een getikt gebouw (fase 4): vloeiend naar het gebouw, iets dichterbij
    focus(id, instant) { const b = bGroups[id]; if (!b || (walking && !film)) return; if (instant) { const off = new THREE.Vector3().subVectors(dCam.position, controls.target); controls.target.set(b.position.x, 0, b.position.z); dCam.position.copy(controls.target).add(off); return; } camTo(b.position.x, b.position.z + 1, Math.max(dCam.zoom, 1.55), 0.7); },
    look(x, z, zoom, dur = 0.01) { camTo(x, z, zoom, dur); },
    walking: () => walking && mode === "district",
    setWalking: b => setWalking(!!b),
    _pl: () => PL, _cam: () => ({ cam: dCam, ctl: controls }),
    _scenes: () => ({ O, D }),   // G6: test
    _info: () => ({ ...lastInfo, geo: renderer.info.memory.geometries, tex: renderer.info.memory.textures, prog: (renderer.info.programs || []).length }),   // G6: budget per scène
    facStats: () => ({ st: FS.st, hus: FS.hus, tex: FAC.length, scafHus: SCAF.hus.some(x => x.visible), scaf92: SCAF.y92.filter(x => x.visible).length, dishes: DISH.reduce((n, m) => n + (m.visible ? m.count : 0), 0) }),   // G5: test
    _camAt(o) { camOv = o ? { d: 2.2, h: 1.45, ...o, obj: o.group ? groups[o.group].children[o.k || 0] : o.obj } : null; },   // G4: test (o = { i: wandelaar } of { group, k })
    // F5: klein haakje voor ops.js (geen splitsing van world.js)
    opsCtx: () => ({ regieCtx: () => out.regieCtx(), HBAHN, canvasTex, mat, lam, box, cyl, facadeOld: (c, f, co, s, sh) => facadeOld(c, f, co, s, sh, false), facadeWBS: (c, f, co, s, a) => facadeWBS(c, f, co, s, a, false), clipOn: () => { renderer.localClippingEnabled = true; }, THREE, D, cam: wCam, M, PL, player, walkers, person, bGroups, BUILDINGS, CELL, pushOut,
      onTick: f => opsTicks.add(f), offTick: f => opsTicks.delete(f),
      strip: on => { stripOpen = !!on; }, borderZ: () => SUR.Z,
      // X4e: de tram en zijn halte (tram.js)
      tram: { Z: TRAM_Z, stop(x, wait = 9) { TS.x = x; TS.wait = wait; }, x: () => tramX, hold: () => TS.hold, call() { if (TS.x == null || (tramX > TS.x - 34 && tramX <= TS.x)) return; TS.hold = 0; tramX = TS.x - 30; }, keep(on) { if (on) TS.hold = Math.max(TS.hold, 1); } },
      live: () => walking && mode === "district" && !film && !fly && !uiBlocked(),
      // zichtlijn op ooghoogte (boven auto's uit): true als niets ertussen staat
      sight(ax, az, bx, bz) { const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz); if (L < 0.5) return true; const o = new THREE.Vector3(ax, 1.6, az), d = new THREE.Vector3(dx / L, 0, dz / L); return rayClip(o, d, L) >= L - 0.35; },
      // F5.3/F5.4: binnen (eerste persoon). enterRoom bewaart de vorige ruimte; leaveRoom geeft de vorige modus terug
      room: () => (mode === "interior" ? IN : null),
      roomLive: () => mode === "interior" && !!IN && !uiBlocked(),
      enterRoom(kind, data) { opsSaved = { mode, IN }; out.enterInterior(kind, data); },
      leaveRoom() { const sv = opsSaved; opsSaved = null; if (sv && sv.mode === "interior" && sv.IN) { IN = sv.IN; mode = "interior"; interiorSetup(); syncInput(); return "interior"; } return sv ? sv.mode : "district"; },
      roomStart(x, z, yaw, pitch = -0.1) { if (!IN) return; IN.free = true; FP.yaw = yaw; FP.pitch = pitch; IN.cam.position.set(x, 1.55, z); },
      roomCols: () => interiorSetup(),
      fp: () => FP,
      ground(cx, cy) { const r = renderer.domElement.getBoundingClientRect(); ptr.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, wCam); const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -1e-4) return null; const k = -o.y / d.y; return [o.x + d.x * k, o.z + d.z * k]; } }),
    resize,
    // films (raid.js): voordeur aan de straat van een gebouw, met de ramen in die gevel (x, y, z, breedte, hoogte) en de rijbaan ervoor
    // geparkeerde auto's uit beeld tijdens een film voor de deur
    parked(on) { cars.forEach(c => { const u = c.userData; if (!on) { if (u.vis0 === undefined) u.vis0 = c.visible; c.visible = false; } else if (u.vis0 !== undefined) { c.visible = u.vis0; delete u.vis0; } }); [PARK.group, PARK.old.group].forEach((g, i) => { g.visible = on && (i ? curEra === 1 : curEra !== 1); }); },
    front(bid) {
      const g = bGroups[bid] || bGroups.kollwitz; if (!g) return null; g.updateMatrixWorld(true); const own = o => { while (o) { if (o === g) return true; o = o.parent; } return false; }, G = g.position;
      const L = doors.filter(d => own(d.g)).map(d => { const v = d.g.localToWorld(new THREE.Vector3(d.lx, 0, d.lz)); return { x: v.x, z: v.z, d }; }).filter(q => q.z > G.z).sort((a, b) => Math.abs(a.x - G.x) - Math.abs(b.x - G.x))[0];
      const wins = winSpots.filter(w => w.ry === 0 && own(w.g)).map(w => { const v = w.g.localToWorld(new THREE.Vector3(w.x, w.y, w.z)); return { x: v.x, y: v.y, z: v.z, w: w.w, h: w.h }; });
      const z = L ? L.z : (wins.length ? Math.max(...wins.map(w => w.z)) + 0.3 : G.z + 2.5); return { x: L ? L.x : G.x, z, road: G.z + CELL / 2 - ROAD / 4, wins: wins.filter(w => Math.abs(w.z - z) < 1), open: s => { if (L) L.d.hold = s; } };
    },
    // R1: regie van gesprekken. regieCtx = waar we zijn en wat er al staat; regie(R) = R.frame(dt, t, w, h) geeft voortaan de camera
    regieCtx() {
      if (film) return null; if (fly) { postMat.uniforms.fade.value = 0; dCam.zoom = fly.z0; dCam.updateProjectionMatrix(); labelsEl.style.opacity = ""; fly = null; }
      if (mode === "interior" && IN && IN.scene) return { scene: IN.scene, kind: IN.kind === "op" ? "op:" + IN.op : IN.kind, room: IN.room, u: 1, M, figs: IN.scene.children.filter(o => o.userData.figName), far: 30, kl: 1.5 };
      if (mode === "office") { if (!talkLight.parent) O.add(talkLight); return { scene: O, kind: "office", room: { w: 4.6, d: 3.5, h: 2.7, open: 0.85 }, u: 1, M, light: talkLight, far: 30, kl: 1.6 }; }
      if (mode === "district") return { scene: D, kind: "street", u: 0.78, M, at: [PL.x, PL.z], y: PLACE ? PL.y || 0 : 0, player, light: filmLight, far: 420, kl: envNight > 0.3 ? 3.2 : 1.4,
        clear: (ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz); if (L < 0.05) return L; return rayClip(new THREE.Vector3(ax, 1.25 + (PLACE ? PL.y || 0 : 0), az), new THREE.Vector3(dx / L, 0, dz / L), L); },
        standable: (x, z) => { const p = pushOut(x, z); return !p || Math.hypot(p[0] - x, p[1] - z) < 0.05; } };
      return null;
    },
    regie(r) { RG = r || null; document.body.classList.toggle("regie", !!r); if (!r) { lastWalkView = null; player.visible = walking && !film; } },
    regieNow: () => RG,
  };
  return out;
}
