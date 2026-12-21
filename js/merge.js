// G6 · prestaties: statische meshes samenvoegen tot één mesh per materiaal (minder draw calls, ook in de schaduwpass).
// Alleen broertjes onder dezelfde ouder, zodat groepen die per tijdvak aan/uit gaan (eraOld/eraNew, steigers) blijven werken.
// Overgeslagen: alles in `skip` (en hun kinderen), meshes met kinderen, meerdere materialen, eigen raycast, skinned/instanced,
// en materialen die per object veranderen (die staan dan in `skip`). Botsing (buildColliders) moet vóór het samenvoegen lopen.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const col = c => c ? c.getHexString() : "-";
function matKey(m) {
  return [m.type, col(m.color), col(m.emissive), m.map ? m.map.uuid : "-", m.transparent ? 1 : 0, m.opacity, m.side, m.flatShading ? 1 : 0,
    m.vertexColors ? 1 : 0, m.visible ? 1 : 0, m.alphaTest, m.depthWrite ? 1 : 0, m.depthTest ? 1 : 0, m.fog ? 1 : 0, m.wireframe ? 1 : 0, m.polygonOffset ? 1 : 0, m.toneMapped ? 1 : 0, m.userData.photo || "-", m.normalMap ? m.normalMap.uuid : "-"].join("|");
}
const ok = o => o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !Array.isArray(o.material) && !o.children.length
  && o.raycast === THREE.Mesh.prototype.raycast && o.geometry && o.geometry.attributes.position && !o.morphTargetInfluences;
const attrKey = g => Object.keys(g.attributes).sort().join(",") + (g.index ? "|i" : "|n");

export const MERGE = { before: 0, after: 0 };
const blocked = (o, root, skip) => { for (let s = o; s && s !== root; s = s.parent) if (skip.has(s) || s.userData.live || s.userData.A || s.isBone || s.isSkinnedMesh || s.visible === false) return true; return false; };
// deep: alles onder root (ook in subgroepen) samen naar root; alleen voor groepen waar niets binnenin per tijdvak wisselt
export function mergeDeep(root, skip = new Set()) {
  root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), buckets = new Map();
  root.traverse(m => { if (m === root || !ok(m) || m.material.userData.live || blocked(m, root, skip)) return;
    const k = matKey(m.material) + "#" + attrKey(m.geometry) + "#" + (m.castShadow ? 1 : 0) + (m.receiveShadow ? 1 : 0) + "#" + m.renderOrder + "#" + (m.frustumCulled ? 1 : 0);
    if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(m); });
  for (const L of buckets.values()) {
    if (L.length < 2) continue;
    const geos = L.map(m => { const g = m.geometry.clone(); g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld)); for (const n of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(n)) g.deleteAttribute(n); g.morphAttributes = {}; return g; });
    if (new Set(geos.map(attrKey)).size > 1) { geos.forEach(g => g.dispose()); continue; }
    let merged = null; try { merged = mergeGeometries(geos, false); } catch (e) { merged = null; } geos.forEach(g => g.dispose()); if (!merged) continue;
    merged.computeBoundingBox(); merged.computeBoundingSphere();
    const a = L[0], mm = new THREE.Mesh(merged, a.material); Object.assign(mm, { castShadow: a.castShadow, receiveShadow: a.receiveShadow, renderOrder: a.renderOrder, frustumCulled: a.frustumCulled, name: "merged" });
    mm.userData = { ...a.userData, merged: L.length }; root.add(mm); L.forEach(m => m.parent.remove(m)); MERGE.before += L.length; MERGE.after++;
  }
  return MERGE;
}
export function mergeStatic(root, skip = new Set()) {
  const parents = [];
  root.traverse(o => { if (skip.has(o)) return; if (o.children.length && !o.children.some(c => c.isBone || c.isSkinnedMesh)) parents.push(o); });
  for (const p of parents) {
    let s = p, out = false; while (s) { if (skip.has(s) || s.userData.live || s.userData.A || s.isBone || s.isSkinnedMesh) { out = true; break; } s = s.parent; } if (out) continue;   // userData.live = beweegt of wisselt zelf: niet samenvoegen
    const buckets = new Map();
    for (const m of p.children) {
      if (skip.has(m) || m.userData.live || !ok(m) || m.material.userData.live) continue;
      const k = matKey(m.material) + "#" + attrKey(m.geometry) + "#" + (m.castShadow ? 1 : 0) + (m.receiveShadow ? 1 : 0) + (m.visible ? 1 : 0) + "#" + m.renderOrder + "#" + (m.frustumCulled ? 1 : 0);
      if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(m);
    }
    for (const L of buckets.values()) {
      if (L.length < 2) continue;
      const geos = L.map(m => { m.updateMatrix(); const g = m.geometry.clone(); g.applyMatrix4(m.matrix); for (const n of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(n)) g.deleteAttribute(n); g.morphAttributes = {}; return g; });
      if (new Set(geos.map(attrKey)).size > 1) continue;
      let merged = null; try { merged = mergeGeometries(geos, false); } catch (e) { merged = null; }
      geos.forEach(g => g.dispose());
      if (!merged) continue;
      merged.computeBoundingBox(); merged.computeBoundingSphere();
      const a = L[0], mm = new THREE.Mesh(merged, a.material);
      mm.castShadow = a.castShadow; mm.receiveShadow = a.receiveShadow; mm.renderOrder = a.renderOrder; mm.frustumCulled = a.frustumCulled;
      mm.userData = { ...a.userData, merged: L.length }; mm.name = "merged";
      p.add(mm); L.forEach(m => p.remove(m));
      MERGE.before += L.length; MERGE.after++;
    }
  }
  return MERGE;
}
