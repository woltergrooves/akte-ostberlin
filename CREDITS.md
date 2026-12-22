# Credits en licenties

Alle 3D-modellen staan in `assets/models/` als `.glb`. Ze zijn gecomprimeerd met meshopt (`EXT_meshopt_compression`) en gequantiseerd (`KHR_mesh_quantization`). Samen zijn ze ±375 kB.

## Eigen modellen (Akte)

Deze modellen zijn voor dit project gemaakt met `tools/build-models.mjs` (three.js en gltf-transform). Er bestaan geen CC0-versies van deze DDR-voorwerpen, dus ze zijn zelf gebouwd. Ze vallen onder dezelfde licentie als de rest van dit project.

| Bestand | Wat | Driehoeken | Losse onderdelen (nodes) |
|---|---|---|---|
| `telefoon.glb` | Bakelieten telefoon in W63-stijl, met krulsnoer | 932 | `Body`, `Dial` (kiesschijf), `Handset` (hoorn) |
| `typemachine.glb` | Draagbare typemachine (Erika-achtig) | 996 | `Body`, `Carriage` (wagen), `Paper` |
| `bureaulamp.glb` | Bureaulamp met groene kap | 456 | `Lamp` (lampje als onbelicht materiaal) |
| `stempel.glb` | Stempel en stempelkussen | 180 | `Stamp`, `Pad` |
| `asbak.glb` | Asbak met sigaret | 216 | `Ashtray` |
| `koffiekop.glb` | Kop en schotel | 280 | `Cup` |
| `trabant601.glb` | Trabant 601 | 804 | `Body` (lak wordt per auto gekleurd) |
| `wartburg353.glb` | Wartburg 353 | 820 | `Body` (lak wordt per auto gekleurd) |
| `tatra_kt4d.glb` | Tatra KT4D-tram met geleding | 1.596 | `SectionA`, `SectionB`, `Joint`, `Pantograph` |

## Voetgangers: Quaternius (CC0)

- **Bron:** [Quaternius](https://quaternius.com), packs *Ultimate Modular Men* en *Ultimate Modular Women*. Opgehaald via de GitHub-mirror [trebeljahr/quaternius-showcase](https://github.com/trebeljahr/quaternius-showcase).
- **Licentie:** [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) (publiek domein). Naamsvermelding is niet verplicht, maar wel netjes.
- **Bewerkingen** (`tools/build-figures.mjs`): de deelmeshes zijn samengevoegd tot één skinned mesh, kleuren zijn omgezet naar DDR-tinten en ingebakken als vertexkleuren, en elk model is gedecimeerd van ±5.200–6.600 naar ±2.400 driehoeken. Het skelet is behouden voor de animaties in fase 3.

| Bestand | Origineel | Rol in het spel |
|---|---|---|
| `fig_arbeider.glb` | Modular Men · Worker | Arbeider in blauwe werkjas |
| `fig_vrouw.glb` | Modular Women · Suit | Oudere vrouw in grijze mantel |
| `fig_punk.glb` | Modular Men · Punk | Punk |
| `fig_dominee.glb` | Modular Men · Suit | Dominee in zwart pak |
| `fig_vopo.glb` | Modular Men · Swat | Volkspolizist (Bereitschaft) in groengrijs |
| `fig_stasi.glb` | Modular Men · Suit | Stasi-man in leren jas |
| `fig_burger.glb` | Modular Men · Casual2 | Burger in jack |
| `fig_burgeres.glb` | Modular Women · Casual | Burgeres in jas |

## Software

- [three.js](https://threejs.org) r160 (MIT): rendering, `GLTFLoader`, `SkeletonUtils`, meshopt-decoder
- [glTF Transform](https://gltf-transform.dev) (MIT) en [meshoptimizer](https://github.com/zeux/meshoptimizer) (MIT): de modelpijplijn in `tools/`

## Modellen opnieuw bouwen

```sh
cd tools
npm install
./fetch-sources.sh      # alleen nodig voor de voetgangers
node build-models.mjs   # eigen modellen
node build-figures.mjs  # voetgangers
```

## Poly Haven (CC0) · G3
- **Bron:** [Poly Haven](https://polyhaven.com/models), licentie [CC0](https://polyhaven.com/license). Opgehaald en omgezet met `tools/build-ph.mjs` (1k-glTF → alleen de kleurtextuur, verkleind tot 64–128 px; vereenvoudigd; quantize + meshopt). Samen ±200 kB.
- Modellen (`ph_<id>.glb`): `metal_trash_can`, `covered_car`, `old_tyre`, `wooden_crate_01`, `wooden_ladder`, `trashbag`, `vintage_wooden_drawer_01`, `office_notepads`, `clipboard`, `jug_01`, `watering_can_metal_01`.
- Bewust niet gebruikt (Engelse of Westerse tekst, of niet van die tijd): straatlantaarns, putdeksel „WATER“, verdeelkasten, cassettespeler, sigarettendoos, plastic kratten, bezem (viel weg bij het vereenvoudigen).
- Eigen low-poly in `js/furniture.js`: fiets, Simson Schwalbe, kolenhoop, brievenbus, emmer; in `world.js`/`interiors.js`: bandrecorders, tv's per tijdvak, kolenkasten.

## Lettertypen (in eigen beheer, `assets/fonts/`)
Alle onder de SIL Open Font License 1.1, via Fontsource: EB Garamond, IBM Plex Mono / Sans / Sans Condensed, Oswald, Roboto Slab, Courier Prime, Kalam.

## Interface-voorwerpen (`assets/ui/ding/`)
Zelf gemaakt in Blender (`tools/ui/`), met materialen van [ambientCG](https://ambientcg.com) (CC0: Leather030, Fabric030, Paper001) en licht van Poly Haven (CC0: brown_photostudio_02). Klembord en klem: Poly Haven *clipboard* (CC0), merknaam weggehaald.

## Texturen (`assets/tex/`), Poly Haven (CC0)
cobblestone_floor_08, patterned_cobblestone, granular_concrete (straat en stoep) · grey_plaster_02, plastered_wall (gevels) · clay_roof_tiles_03 (daken) · walnut_veneer_02 (bureau en hout) · wood_floor_worn. E7: old_linoleum_flooring_01, linoleum_brown, terrazzo_tiles, floor_tiles_06, rectangular_parquet, concrete_floor_worn_001 (vloeren) · red_bricks_04, wooden_panels, long_white_tiles (muren) · sparse_grass, gravel_floor_02, concrete_pavement_02, asphalt_02 (grond).

## Meubels (`assets/models/ph_*.glb`), Poly Haven (CC0)
sofa_03, dining_table, painted_wooden_chair_01, WoodenTable_03, GothicCabinet_01, vintage_suitcase, mantel_clock_01, potted_plant_02. E7: CashRegister_01, round_wooden_table_01, wooden_table_02, worn_metal_rack, old_bed_frame, hanging_industrial_lamp, modern_ceiling_lamp_01, plastic_crate_02, cardboard_box_01, wooden_bookshelf_worn, metal_stool_02, wicker_basket_01, vintage_cabinet_01, painted_wooden_bench, wine_bottles_01, russian_food_cans_01, outdoor_table_chair_set_01, metal_office_desk.

## Wartburg 311
Zelf gemaakt met `tools/build-w311.py` naar de fabrieksmaten (4300 × 1570 × 1450 mm, wielbasis 2450 mm).

## Bewegingen (`assets/anim/mocap.json`)
Lopen, slenteren, rennen, wachten, praten, vegen, dansen en zwaaien: opnames uit de CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu; „The database was created with funding from NSF EIA-0196217“), vrij te gebruiken, ook commercieel. BVH-omzetting: Bruce Hahne (cgspeed.com). Opnames 07_01, 08_01, 07_04, 09_01, 40_10, 41_10, 18_08, 19_08; bewerkt met `tools/build-mocap.py`.
