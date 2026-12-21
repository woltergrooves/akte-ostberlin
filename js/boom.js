// E5 · boomkronen van bladerkaarten in plaats van veelvlakken. Eén vorm (straal 1) en één materiaal voor alle bomen in het spel.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

let geo = null, mat = null;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function leafMap() {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"), R = rng(77);
  g.strokeStyle = "#3b3024"; g.lineCap = "round";
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + R() * 0.5, l = 55 + R() * 45; g.lineWidth = 2.6; g.beginPath(); g.moveTo(128, 128); g.quadraticCurveTo(128 + Math.cos(a + 0.3) * l * 0.5, 128 + Math.sin(a + 0.3) * l * 0.5, 128 + Math.cos(a) * l, 128 + Math.sin(a) * l); g.stroke(); }
  for (let i = 0; i < 520; i++) {
    const a = R() * 6.28, d = Math.pow(R(), 0.62) * (92 + Math.sin(a * 5) * 14 + R() * 12), x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, v = 0.52 + (i / 520) * 0.5 + R() * 0.22, s = 6.5 + R() * 6.5;
    g.save(); g.translate(x, y); g.rotate(R() * 6.28); const col = k => `rgb(${Math.round((74 + R() * 16) * k)},${Math.round((98 + R() * 12) * k)},${Math.round(46 * k)})`;
    g.fillStyle = col(v); g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(s * 0.9, -s * 0.7, s * 0.8, s * 0.5, 0, s); g.bezierCurveTo(-s * 0.8, s * 0.5, -s * 0.9, -s * 0.7, 0, -s); g.fill();
    g.fillStyle = col(v * 1.2); g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(s * 0.9, -s * 0.7, s * 0.8, s * 0.5, 0, s); g.fill(); g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function crownGeo() {
  if (geo) return geo;
  const R = rng(4242), N = 22, parts = [], up = new THREE.Vector3(0, 0, 1), q = new THREE.Quaternion();
  for (let i = 0; i < N; i++) {
    // gelijkmatig over de bol (Fibonacci), elk kaartje schuin naar buiten
    const y = 1 - (i + 0.5) / N * 1.75, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996 + R() * 0.4, dir = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    const s = 1.05 + R() * 0.4, p = new THREE.PlaneGeometry(s, s); p.rotateZ(R() * 6.28);
    const tilt = dir.clone().add(new THREE.Vector3(R() - 0.5, R() - 0.2, R() - 0.5).multiplyScalar(0.9)).normalize(); q.setFromUnitVectors(up, tilt); p.applyQuaternion(q);
    p.translate(dir.x * 0.56, dir.y * 0.5, dir.z * 0.56); parts.push(p);
  }
  geo = mergeGeometries(parts); const P = geo.attributes.position, Nn = geo.attributes.normal, C = new Float32Array(P.count * 3), v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const d = v.length(); v.y += 0.15; v.normalize(); Nn.setXYZ(i, v.x, v.y, v.z); const k = Math.min(1.15, 0.42 + d * 0.42 + Math.max(-0.12, P.getY(i) * 0.3)); C[i * 3] = k * 1.02; C[i * 3 + 1] = k; C[i * 3 + 2] = k * 0.92; }
  geo.setAttribute("color", new THREE.BufferAttribute(C, 3)); return geo;
}
export function crownMat() {
  if (mat) return mat;
  mat = new THREE.MeshLambertMaterial({ map: leafMap(), vertexColors: true, alphaTest: 0.45, side: THREE.DoubleSide });
  // de normaal wijst altijd van de stam af, ook op de achterkant van een kaartje: zo leest de kroon als één volume
  mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\nnormal = normalize(vNormal);"); };
  mat.customProgramCacheKey = () => "crown"; return mat;
}
// losse boomkroon met straal r
export function crown(r, ry = 0) { const m = new THREE.Mesh(crownGeo(), crownMat()); m.scale.set(r * 1.12, r, r * 1.12); m.rotation.y = ry; m.castShadow = true; m.userData.noCol = m.userData.live = true; return m; }
