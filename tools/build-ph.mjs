// G3 · Poly Haven-modellen (CC0) → lichte .glb in PS2-stijl in assets/models/ph_<id>.glb.
// Gebruik: cd tools && npm i && node build-ph.mjs [id ...]
// Per model: 1k-glTF ophalen (api.polyhaven.com), alleen de kleurtextuur houden en verkleinen (Python/PIL, ph-tex.py),
// normaal-/ruwheidskaarten weg, vereenvoudigen tot een driehoeken-budget, quantize + meshopt.
// Het spel tekent ze met Lambert en een kleine textuur zonder filtering (assets.js → phMat).
import { NodeIO } from "@gltf-transform/core";
import { EXTMeshoptCompression, KHRMeshQuantization, ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { weld, simplify, quantize, meshopt, prune, dedup, join, flatten } from "@gltf-transform/functions";
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from "meshoptimizer";
import { execFileSync } from "child_process";
import { fileURLToPath } from "url";
import fs from "fs";
import path from "path";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const CACHE = path.join(DIR, ".ph-cache"), OUT = path.join(DIR, "..", "assets", "models");
// id → [driehoeken, textuurgrootte]
export const PH = {
  metal_trash_can: [700, 128],
  covered_car: [900, 128],
  old_tyre: [300, 64],
  wooden_crate_01: [300, 128],
  wooden_ladder: [300, 64],
  trashbag: [300, 64],
  vintage_wooden_drawer_01: [700, 128],
  office_notepads: [160, 64],
  clipboard: [160, 64],
  jug_01: [360, 64],
  watering_can_metal_01: [420, 64],
  // E4 (21 dec): meubels voor de woning en de kroeg
  sofa_03: [1500, 256],
  dining_table: [900, 256],
  painted_wooden_chair_01: [700, 128],
  WoodenTable_03: [900, 256],
  GothicCabinet_01: [1300, 256],
  vintage_suitcase: [700, 128],
  mantel_clock_01: [600, 128],
  potted_plant_02: [900, 128],
  // E7 (22 dec): kroeg, Kaufhalle, dienstkamers, volkstuin
  CashRegister_01: [900, 256],
  round_wooden_table_01: [500, 128],
  wooden_table_02: [200, 128],
  worn_metal_rack: [400, 128],
  old_bed_frame: [900, 128],
  hanging_industrial_lamp: [500, 128],
  modern_ceiling_lamp_01: [400, 64],
  plastic_crate_02: [600, 128],
  cardboard_box_01: [300, 128],
  wooden_bookshelf_worn: [300, 128],
  metal_stool_02: [400, 64],
  wicker_basket_01: [500, 128],
  vintage_cabinet_01: [1300, 256],
  painted_wooden_bench: [300, 128],
  wine_bottles_01: [700, 128],
  russian_food_cans_01: [500, 128],
  outdoor_table_chair_set_01: [900, 128],
  metal_office_desk: [700, 128],
  ArmChair_01: [1100, 256],
  steel_frame_shelves_03: [500, 128],
};

async function get(url, file) {
  if (fs.existsSync(file) && fs.statSync(file).size > 0) return;
  const r = await fetch(url); if (!r.ok) throw new Error(`${r.status} ${url}`);
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
}

async function one(id) {
  const [TRI, TEX] = PH[id];
  const meta = await (await fetch(`https://api.polyhaven.com/files/${id}`)).json();
  const g = meta.gltf["1k"].gltf, dir = path.join(CACHE, id), gl = path.join(dir, path.basename(g.url));
  await get(g.url, gl);
  for (const [rel, f] of Object.entries(g.include)) {
    const out = path.join(dir, rel);
    if (/_diff_/.test(rel)) await get(f.url, out);
    else if (/\.bin$/.test(rel)) await get(f.url, out);
    else if (!fs.existsSync(out)) { fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, Buffer.alloc(0)); }   // niet nodig, leeg bestand
  }
  // kleurtextuur verkleinen (JPEG, kwadraat TEX)
  Object.keys(g.include).filter(r => /_diff_/.test(r)).forEach(r => execFileSync("python3", [path.join(DIR, "ph-tex.py"), path.join(dir, r), String(TEX)]));

  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });
  // lege textuurbestanden mogen niet gelezen worden: eerst de JSON aanpassen
  const json = JSON.parse(fs.readFileSync(gl, "utf8"));
  const keep = new Set(); (json.materials || []).forEach(m => { const t = m.pbrMetallicRoughness && m.pbrMetallicRoughness.baseColorTexture; if (t) keep.add(t.index); delete m.normalTexture; delete m.occlusionTexture; delete m.emissiveTexture; if (m.pbrMetallicRoughness) delete m.pbrMetallicRoughness.metallicRoughnessTexture; m.extensions = {}; });
  delete json.extensionsUsed; delete json.extensionsRequired;
  const tmp = path.join(dir, "_lean.gltf"); fs.writeFileSync(tmp, JSON.stringify(json));
  // textures die niet meer gebruikt worden, verwijzen naar een leeg bestand: vervang door de eerste kleurtextuur
  const firstImg = [...keep].map(i => json.textures[i].source)[0];
  json.textures = (json.textures || []).map(t => keep.has(json.textures.indexOf(t)) ? t : { ...t, source: firstImg ?? t.source });
  fs.writeFileSync(tmp, JSON.stringify(json));
  const doc = await io.read(tmp);
  const before = doc.getRoot().listMeshes().reduce((n, m) => n + m.listPrimitives().reduce((k, p) => k + (p.getIndices() ? p.getIndices().getCount() / 3 : p.getAttribute("POSITION").getCount() / 3), 0), 0);
  await doc.transform(prune(), flatten(), join(), weld(), simplify({ simplifier: MeshoptSimplifier, ratio: Math.min(1, TRI / before), error: 0.06, lockBorder: false }), dedup(), prune());
  // geen tangenten/normaalkaarten nodig
  doc.getRoot().listMeshes().forEach(m => m.listPrimitives().forEach(p => { if (p.getAttribute("TANGENT")) p.setAttribute("TANGENT", null); }));
  await doc.transform(prune(), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12 }), meshopt({ encoder: MeshoptEncoder, level: "medium" }));
  const outIO = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });
  const file = path.join(OUT, `ph_${id}.glb`); await outIO.write(file, doc);
  const after = doc.getRoot().listMeshes().reduce((n, m) => n + m.listPrimitives().reduce((k, p) => k + (p.getIndices() ? p.getIndices().getCount() / 3 : 0), 0), 0);
  return [id, Math.round(before), Math.round(after), (fs.statSync(file).size / 1024).toFixed(1) + " kB"];
}

await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(PH);
for (const id of ids) { try { console.log((await one(id)).join("\t")); } catch (e) { console.log(id, "FOUT", e.message); } }
