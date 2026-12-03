// ===================== Voertuigen: kentekens, geparkeerde auto's, lijnbord (fase 5c) =====================
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Eén atlas met 64 kentekens (2 × 32). DDR-Berlijn: „IA 12-34“; West-Berlijn: „B-AB 123“.
export function createPlates() {
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 1024; const g = cv.getContext("2d");
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mat = new THREE.MeshLambertMaterial({ map: tex });
  const L = "ABCEHKLMNOPRSTUVZ"; let n = 0;
  const pick = s => s[Math.floor(Math.random() * s.length)], dd = () => String(10 + Math.floor(Math.random() * 90));
  function slot(west) {
    const i = n++ % 64, x = (i % 2) * 128, y = Math.floor(i / 2) * 32;
    g.fillStyle = "#f1eee2"; g.fillRect(x, y, 128, 32);
    g.strokeStyle = "#151515"; g.lineWidth = 2; g.strokeRect(x + 2, y + 2, 124, 28);
    g.fillStyle = "#151515"; g.font = "bold 20px Arial"; g.textAlign = "center"; g.textBaseline = "middle";
    if (west) { g.fillText("B-" + pick(L) + pick(L) + " " + (100 + Math.floor(Math.random() * 900)), x + 68, y + 17); g.fillStyle = "#3a6a3a"; g.beginPath(); g.arc(x + 14, y + 16, 6, 0, 7); g.fill(); }
    else g.fillText("I" + pick(L) + " " + dd() + "-" + dd(), x + 64, y + 17);
    tex.needsUpdate = true;
    return [x / 256, 1 - (y + 32) / 1024, 0.5, 32 / 1024];
  }
  // plaatgeometrie in de assen van model m (aanroepen vóór schalen/plaatsen)
  function geos(m, west) {
    m.updateMatrixWorld(true); const out = [];
    ["PlateF", "PlateR"].forEach(nm => {
      const p = m.getObjectByName(nm); if (!p) return;
      const bb = new THREE.Box3().setFromObject(p); const s = (bb.min.x + bb.max.x) > 0 ? 1 : -1;
      const [u, v, du, dv] = slot(west); const w = bb.max.z - bb.min.z - 0.03;
      const geo = new THREE.PlaneGeometry(w, 0.1); const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, u + uv.getX(i) * du, v + uv.getY(i) * dv);
      geo.rotateY(s * Math.PI / 2); geo.translate(s > 0 ? bb.max.x + 0.004 : bb.min.x - 0.004, (bb.min.y + bb.max.y) / 2, (bb.min.z + bb.max.z) / 2);
      out.push(geo);
    });
    return out;
  }
  function attach(m, west) { if (!m) return m; const gs = geos(m, west); if (gs.length) { const pm = new THREE.Mesh(mergeGeometries(gs), mat); pm.userData.noCol = true; m.add(pm); } return m; }
  return { geos, attach, mat };
}

// Geometrie van een model met de lakkleur ingebakken als vertexkleur (voor samenvoegen tot één mesh).
const _c = new THREE.Color();
export function bakeModel(m, paint) {
  m.updateMatrixWorld(true); const out = []; const pc = new THREE.Color(paint);
  m.traverse(o => {
    if (!o.isMesh || !o.geometry.attributes.color) return;
    let src = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
    const n = src.attributes.position.count, P = new Float32Array(n * 3), C = new Float32Array(n * 3);
    const pa = src.attributes.position, ca = src.attributes.color, isPaint = !!o.material.userData.paint;
    for (let i = 0; i < n; i++) {
      P[i * 3] = pa.getX(i); P[i * 3 + 1] = pa.getY(i); P[i * 3 + 2] = pa.getZ(i);
      _c.setRGB(ca.getX(i), ca.getY(i), ca.getZ(i)); if (isPaint) _c.multiply(pc);
      C[i * 3] = _c.r; C[i * 3 + 1] = _c.g; C[i * 3 + 2] = _c.b;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("color", new THREE.BufferAttribute(C, 3));
    g.applyMatrix4(o.matrixWorld); g.computeVertexNormals(); out.push(g);
  });
  return out;
}

// Geparkeerde auto's langs de stoeprand: alles samen één mesh (lak ingebakken) + één mesh voor de kentekens.
// spots: [{x, z, rot}] ; geeft { group, boxes } terug (boxes = botsingsvakken voor de loopmodus)
export function parkCars(spots, make, plates, cols) {
  const bodies = [], pgs = [], boxes = [];
  spots.forEach((s, k) => {
    const m = make(k); if (!m) return;
    const pl = plates.geos(m, false);
    m.scale.setScalar(0.5); m.rotation.y = s.rot; m.position.set(s.x, 0, s.z); m.updateMatrixWorld(true);
    const M4 = m.matrixWorld; bodies.push(...bakeModel(m, cols[k % cols.length])); pl.forEach(g => pgs.push(g.applyMatrix4(M4)));
    const bb = new THREE.Box3().setFromObject(m); boxes.push([bb.min.x + 0.03, bb.max.x - 0.03, bb.min.z + 0.03, bb.max.z - 0.03, 0, bb.max.y]);
  });
  const group = new THREE.Group(); group.userData.noCol = true;
  if (bodies.length) { const bm = new THREE.Mesh(mergeGeometries(bodies), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); bm.castShadow = bm.receiveShadow = true; group.add(bm); }
  if (pgs.length) group.add(new THREE.Mesh(mergeGeometries(pgs), plates.mat));
  return { group, boxes };
}

// Lijnbord op de tram (node "Dest"): lijnnummer en eindpunt
export function tramSign(m, line, dest) {
  const d = m && m.getObjectByName("Dest"); if (!d) return;
  m.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(d);
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 56; const g = cv.getContext("2d");
  g.fillStyle = "#14130f"; g.fillRect(0, 0, 256, 56); g.fillStyle = "#f2d27a"; g.font = "bold 40px Arial"; g.textBaseline = "middle"; g.fillText(line, 12, 30);
  g.font = "bold 28px Arial"; g.fillText(dest, 80, 30);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(bb.max.z - bb.min.z - 0.04, bb.max.y - bb.min.y - 0.03); geo.rotateY(Math.PI / 2); geo.translate(bb.max.x + 0.01, (bb.min.y + bb.max.y) / 2, (bb.min.z + bb.max.z) / 2);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex })); m.add(mesh);
}
