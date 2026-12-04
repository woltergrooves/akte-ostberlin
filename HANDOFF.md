# AKTE: overdracht voor de volgende chat

Lees dit bestand eerst. Het wordt na elke fase bijgewerkt.

## Project
- Stasi-simulator in de browser: three.js r160 via importmap, ES-modules, geen build-stap.
- Repo: `woltergrooves/akte-ostberlin`. `main` is altijd speelbaar. Roadmap: `ROADMAP.md` (ook in het project als `claude/akte-roadmap.md`).
- Speelbare versie: **Vercel, alleen de hoofdlink (productie)** https://akte-ostberlin.vercel.app. Project `akte-ostberlin` (id `prj_0t8lqbjU0Qoo5AbMBypBQmhW0OS1`, team `team_9sTfW7elg4plHXQQzq2Vij2Q`), gekoppeld aan de repo. Elke push naar `main` deployt naar productie; geen previews, geen artifacts. `.vercelignore` sluit `tools/` en `.md` uit.
- Na de push met de Vercel-tools (list_deployments / get_deployment) controleren dat productie `READY` is; alleen de hoofdlink geven.
- Doelapparaat: iPhone/iPad Safari.
- **Taal: de game is volledig Engels.** Alleen Duitse periodetermen (IM, Zersetzung, Genosse Major, Kreisdienststelle, Kaufhalle) blijven Duits. **Geen Duits dat als Nederlands leest** („TOP SECRET“, „PRIVATE“). Code-commentaar mag Nederlands. Met Sam communiceren in het Nederlands.
- Repo moet als bron aan de sessie gekoppeld zijn om te kunnen pushen (`add_repo` met push).
- Sam let op zijn gebruikslimiet: kort antwoorden, aan het eind een korte prompt voor de volgende chat.

## Bestanden
- `index.html` (importmap, laadscherm), `css/style.css` (huisstijl DDR × PS2; Oswald, VT323, Plex, EB Garamond). Geen emoji's.
- `js/data.js` (`TURNS` 32 beurten maart 1983 – 9 nov 1989, rangen, `BUILDINGS`, personages, `TRAITS` met `sev`/`law`, `INCIDENTS`, `NEWS`, `HOLIDAYS`, `SLOGANS`, `makeRng`), `js/events.js` (`STORY`, `CONDITIONAL`).
- `js/game.js`: regels, interface, coach/tutorial (`TUT`), `envFor()`, `boot()`.
- `js/world.js`: 3D-kantoor en -wijk (`createWorld`), `setSky`. Modules: `assets.js`, `anim.js`, `hands.js`, `interiors.js`, `border.js`, `west.js`, `street.js`, `walk.js`, `vehicles.js`, `wardrobe.js`, `book.js`, `audio.js` (ook `rainSound`), `minigames.js`, `daily.js`, `meta.js`, `lexicon.js`, `rpg.js`, `satire.js`.
- `assets/models/`: 19 `.glb` (meshopt). `tools/build-models.mjs`, `tools/build-figures.mjs`. `cd tools && npm i` eerst.

## Technische notities
- Netwerk: Kenney/Poly Pizza 403, Quaternius-Drive quota; `raw.githubusercontent.com`, jsDelivr en npm werken.
- Modelnodes: telefoon `Handset`, `Dial`; typemachine `Carriage`, `Paper`; stempel `Stamp`, `Pad`; tram `SectionA/B`, `Joint`, `Pantograph`, `Dest`; auto's `PlateF`/`PlateR`.
- Figuren: Quaternius-skelet; kijken bij rotatie 0 naar +Z; schaal wijk 0,78. Accessoires: `hang()` in `wardrobe.js`. Materiaal `paint` = lak, `glow` = onbelicht.
- Wereldmaten: `CELL` 9,5, `ROAD` 2,9, `GF` 1,4. Gebouwen: voorgevel = +Z.
- Save-key `akte-save-v6`. Dagdeel/weer worden niet opgeslagen maar berekend (`envFor`).
- Kantoorobjecten: `tappable(obj, key, label, anchor)`; afhandeling in `onOffice` (game.js). Raycaster filtert op `visible`.

## Werkwijze
1. Repo clonen, branch `fase-N`.
2. Testen met Playwright (`/opt/npm-tools/node_modules/playwright`) en `/usr/bin/google-chrome` (`--use-gl=swiftshader --enable-unsafe-swiftshader`), 390×844 en 844×390. Scripts in `/tmp/akt` (weg in een nieuwe sessie): `sync.sh` kopieert de site naar `/tmp/akt/site` en plakt `window.__akg = { get S(){return S}, get world(){return world}, advance, refresh, envFor }` achter game.js; `shot.mjs` = eigen server op 8765, routeert de three-CDN naar `tools/node_modules/three`, stappen uit JSON {wait, click, js, shot}. Titelknop `#ng` via JS klikken.
3. Commit, `--ff-only` in `main`, push. ROADMAP en dit bestand bijwerken en naar het project schrijven.
4. Vercel `READY` controleren, alleen de hoofdlink.
5. Kort antwoorden in het Nederlands, eindigen met de prompt voor de volgende chat.

## Status (klaar)
- Fase 1 t/m 4, 5a, 5b, 5c, 5c-2, 5d (zie ROADMAP).
- **1950-modus (5e) is weggehaald (4 dec, wens Sam).** Revert van `736a35a`, `ca4936a`, `7e1674b`; de code is als referentie nog in de git-geschiedenis. Niet opnieuw beginnen tenzij Sam erom vraagt.
- **Fase 5 „De wijk leeft“ (4 dec, live):**
  - `world.setSky({ tod, weather })` met `applyEnv()`/`applyFog()` in world.js: tod = morning/day/dusk/night (zonnestand `SUN_OFF`, lucht-uniforms, mistkleur, `postMat.uniforms.night`, lampkoppen, kantoorraam), weather = clear/cloudy/rain/fog/snow (regenstreepjes `rain`, `rainSound()` in audio.js, dichte mist in de loopmodus, sneeuw alleen bij weather snow). Bij regen/nacht de helft van de lopers onzichtbaar.
  - game.js: `envFor()` (vast per seed + beurt; 7 okt 1989 avond, 9 nov nacht), regel „Outside“ in de briefing, kortere Kaufhalle-rij bij regen/nacht, „n susp.“ in gebouwlabels, naamkaartjes (`walkMap[i].name/hot`, label-id `w:i`, klasse `nm`) binnen 7 m in de loopmodus.

- **Prikbord nuttig (4 dec, live):** game.js `pullThread(l)` (1 MP, `l.pulled`), `proveThread(l)` (kenmerken per draad via `THREAD_T`), `rollUp(p)` in beide arrestatiepaden, `kompromat(p)` in `recruitChance`. `pinboardView` = netwerken (verbonden componenten van gevonden draden) + losse dossiers; SVG-bord is weg.

- **Ramen en deuren (4 dec, live):** world.js `addWinSpot`/`windowFrames` verzamelen raamposities (Altbau-strook 5 kolommen, Platte 11×10 zonder loggia's, MfS 6×9); `winLit` = één InstancedMesh, aan/uit via schaal, `winLit.env(tod, weather)` in `applyEnv`, `winLit.update` in de loop (elke 0,35 s één raam omzetten, TV-ramen blauw flakkeren). `addDoor` in `oldBlock` (positie gelijk aan de deur op `drawAltGround`): twee vleugels draaien naar buiten als `PL` < 1,3 m, `sfx.door()`; `hallMat` warm 's avonds. Debug: `world._pl()` geeft de speler.
- **Start van een save (4 dec, live):** `showIntro` 4 pagina's (wie je bent, bureaurol), „Order bugs“ via Abteilung 26, Fuchs-teksten achter `S.flags.fuchsMet`.

## Volgende fase
**Fase 5g „Minder menu, meer spel“ (wens Sam, zie ROADMAP).** Sam vindt het nu vooral menu's en tekst, en de menu's voelen als een website. Eerst kort met Sam een richting kiezen (bijv. beginnen met de gebeurtenissen/telefoon en het personendossier als voorwerp op het bureau), dan per scherm ombouwen. Teksten flink inkorten. Daarna fase 6 of RPG-vrijheid.
