// G1 · licht (spoor C, 20 dec). Drie dingen, los van world.js zodat die closure niet verder groeit:
// 1. skyProbe: de eigen luchtkoepel (skyMat, zelfde uniforms) wordt bij elke wissel van dagdeel/weer in een kleine kubus
//    gerenderd; daar komt een LightProbe uit (bolharmonischen). Die vervangt het vlakke HemisphereLight: gevels aan de
//    kant van een lage zon of een lichte horizon worden lichter, de kleur volgt de lucht (koel 's ochtends, warm bij
//    schemer, grijs bij bewolking). Geen download (geen HDRI): alles is al in de lucht-shader. Werkt met Lambert.
//    De helderheid blijft die van de oude hemi (envK in world.js); de probe levert alleen richting en kleur.
// 2. snapSun: de zonneschaduw volgt de speler, maar schuift in stappen van één schaduwtexel (geen trillende randen).
// 3. roomLight: licht voor binnenruimtes: gloeilamp (warm, thuis) of TL-buis (koel, kantoren van de dienst).
import * as THREE from "three";
import { LightProbeGenerator } from "three/addons/lights/LightProbeGenerator.js";

const lumOf = c => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;

export function skyProbe(renderer, skyMat, { lite = false } = {}) {
  const crt = new THREE.WebGLCubeRenderTarget(lite ? 16 : 32, { type: THREE.HalfFloatType });
  const cube = new THREE.CubeCamera(0.1, 20, crt);
  const S = new THREE.Scene();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(8, 24, 12), skyMat); dome.frustumCulled = false; S.add(dome);
  // de grond onder de horizon: kinderkopjes en stoep, licht door zon en lucht
  const groundMat = new THREE.MeshBasicMaterial({ color: 0x5c564c, fog: false, side: THREE.DoubleSide });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(12, 24), groundMat); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.6; ground.renderOrder = 1; S.add(ground);
  const probe = new THREE.LightProbe(); probe.intensity = 0;
  // oude hemi (0xd8dbe0 boven, 0x6b6250 onder): wat een verticale gevel per eenheid kreeg
  const hemiSide = 0.5 * (lumOf(new THREE.Color(0xd8dbe0)) + lumOf(new THREE.Color(0x6b6250)));
  const dirs = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -1)], tmp = new THREE.Color(), tv = new THREE.Vector3();
  let k = 1;
  // boost: lage zon = de lucht draagt meer van het licht (gevels in de schaduw 's ochtends niet meer zo donker)
  // sat: hoeveel van de luchtkleur blijft (de nachtfilter in de nabewerking kleurt al blauw); ground: zon + lucht op de straat
  function update({ sunCol, sunK = 1, skyK = 1, sat = 0.6, boost = 1 } = {}) {
    groundMat.color.setHex(0x5c564c).multiplyScalar(0.25 + 0.55 * sunK * skyK);
    if (sunCol) groundMat.color.lerp(tmp.copy(sunCol).multiplyScalar(groundMat.color.r * 1.2), 0.25);
    const rt = renderer.getRenderTarget(); cube.update(renderer, S); renderer.setRenderTarget(rt);
    const p = LightProbeGenerator.fromCubeRenderTarget(renderer, crt);
    const co = p.sh.coefficients; co.forEach(c => { const l = 0.2126 * c.x + 0.7152 * c.y + 0.0722 * c.z; c.set(l + (c.x - l) * sat, l + (c.y - l) * sat, l + (c.z - l) * sat); });
    probe.sh.copy(p.sh);
    let side = 0; dirs.forEach(d => { probe.sh.getIrradianceAt(d, tv); side += Math.max(0, 0.2126 * tv.x + 0.7152 * tv.y + 0.0722 * tv.z); }); side /= dirs.length;
    k = side > 1e-5 ? 1.2 * boost * hemiSide / side : 1;   // 1.2: de oude hemi had in het loopbeeld een lichtere grond
  }
  // per beeld: de probe neemt de helderheid over die world.js aan de (verborgen) hemi geeft
  const follow = hemiI => { probe.intensity = hemiI * k; };
  return { probe, update, follow };
}

// schaduwkader van de zon in stappen van één texel verschuiven (lichtruimte), dan trillen de randen niet als je loopt
const _f = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3(), _p = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
export function snapSun(sun, off, x, z) {
  const cam = sun.shadow.camera, ts = (cam.right - cam.left) / sun.shadow.mapSize.x;
  _f.copy(off).normalize().negate(); _r.crossVectors(_f, UP).normalize(); _u.crossVectors(_r, _f);
  _p.set(x, 0, z); const a = Math.round(_p.dot(_r) / ts) * ts, b = Math.round(_p.dot(_u) / ts) * ts, c = _p.dot(_f);
  _p.copy(_r).multiplyScalar(a).addScaledVector(_u, b).addScaledVector(_f, c);
  sun.target.position.copy(_p); sun.position.copy(_p).add(off);
}

// binnenruimtes: hemi in plaats van vlak ambient (plafond licht, vloer donker), en het soort lamp
// tl = Leuchtstofflampe (koel „hellweiß“, breder en vlakker licht, buis aan het plafond); anders een gloeilamp
export const BULB = 0xffcf8c, TUBE = 0xeef1e4;
export function roomLight(S, { w, d, h, amb, ambI, bulb, bulbI, tl }) {
  const sky = new THREE.Color(amb), floor = sky.clone().multiplyScalar(0.5);
  if (tl) sky.lerp(new THREE.Color(TUBE), 0.35);
  S.add(new THREE.HemisphereLight(sky, floor, ambI * 1.15));
  const L = new THREE.PointLight(bulb ?? (tl ? TUBE : BULB), tl ? bulbI * 0.9 : bulbI, tl ? 11 : 9, tl ? 1.1 : 1.3);
  L.position.set(0, h - (tl ? 0.15 : 0.35), -0.2); L.castShadow = true; L.shadow.mapSize.set(512, 512); L.shadow.radius = tl ? 4 : 2; S.add(L);
  return L;
}
