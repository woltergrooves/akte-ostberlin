# AKTE: overdracht voor de volgende chat

Lees dit bestand eerst. Het wordt na elke fase bijgewerkt.

## Project
- Stasi-simulator in de browser: three.js r160 via importmap, ES-modules, geen build-stap.
- Repo: `woltergrooves/akte-ostberlin`. `main` is altijd speelbaar. Roadmap: `ROADMAP.md` (ook in het project als `claude/akte-roadmap.md`).
- Speelbare versie: **Vercel, alleen de hoofdlink (productie)**. Project `akte-ostberlin` (id `prj_0t8lqbjU0Qoo5AbMBypBQmhW0OS1`, team `team_9sTfW7elg4plHXQQzq2Vij2Q`), gekoppeld aan de repo. Elke push naar `main` deployt naar productie; preview-deployments staan uit. Geen artifacts meer gebruiken. `.vercelignore` sluit `tools/` en `.md` uit; geen buildstap (statische site, `.glb` gewoon via fetch).
- Controleer na de push met de Vercel-tools (list_deployments / get_deployment) dat de productie-deployment `READY` is, en geef de gebruiker die ene hoofdlink.
- Doelapparaat: iPhone/iPad Safari.
- **Taal: de game is volledig Engels** (sinds 17 nov). Alle nieuwe teksten in het spel in het Engels schrijven; alleen Duitse periodetermen (IM, Zersetzung, Genosse Major, Kreisdienststelle, Kaufhalle, stempels als STRENG GEHEIM) blijven Duits. Interne sleutels en code-commentaar mogen Nederlands blijven (`vrij`, `gevangen`, `kerk`...; weergave via `STATUS_L`). Met de gebruiker communiceren in het Nederlands.

## Bestanden
- `index.html`: pagina en importmap, laadscherm `#loader`
- `css/style.css`: huisstijl DDR × PS2 (stalen HUD met LED-meters, Dymo-labels, telexstrook, dossierpapier; fonts Oswald, VT323, IBM Plex Sans Condensed). Geen emoji's, geen generieke app-look.
- `js/data.js`: tijdlijn `TURNS` (32 beurten, maart 1983 – 9 nov. 1989, sleutels als `1987-okt`; `turnIndex(key)`), rangen, gebouwen, kenmerken, personages, `INCIDENTS` (met `from`-jaar)
- `js/events.js`: `STORY` per beurtsleutel (plus `<sleutel>b` voor een tweede scène), `CONDITIONAL` (voorwaarden op jaartal/vlag, niet op beurtnummer)
- `js/assets.js`: laadt alle `.glb` (GLTFLoader + MeshoptDecoder), zet materialen om naar PS2-Lambert (vertexkleuren, flatShading). `instance(M, naam)` geeft een kopie (figuren via SkeletonUtils).
- `js/world.js`: 3D-kantoor en -wijk. `createWorld(container, H, models)`. Elk model heeft een fallback naar de oude blokjes als het niet laadt. PS2-nabewerking: render op ±460p, 15-bit dither.
- `js/game.js`: regels, interface, uitleg, coach. `boot()` is async: eerst modellen laden, dan de wereld.
- `assets/models/`: 17 `.glb` (±375 kB, meshopt). Bron en licentie: `CREDITS.md`.
- `tools/`: `build-models.mjs` (eigen modellen), `build-figures.mjs` (Quaternius-figuren), `fetch-sources.sh`, `make-artifact.mjs` (oud, alleen voor claude.ai-artifacts). `cd tools && npm i` eerst.

## Technische notities (fase 2)
- Netwerk in de werkomgeving: Kenney en Poly Pizza geven 403, de Google Drive van Quaternius geeft "quota exceeded". `raw.githubusercontent.com` werkt wel (mirror `trebeljahr/quaternius-showcase`). jsDelivr en npm werken.
- Modelnodes voor animatie: telefoon `Handset`, `Dial`; typemachine `Carriage`, `Paper`; stempel `Stamp`, `Pad`; tram `SectionA`, `SectionB`, `Joint`, `Pantograph`.
- Figuren: één skinned mesh, skelet van Quaternius, **geen animatieclips**. three.js haalt de punt uit botnamen: `UpperArmL`, `UpperLegR`, enz. Vanuit de T-pose: armen omlaag = lokale X −1,3; zwaaien = lokale Z. Been links naar voren = +Z, rechts naar voren = −Z. Zie `posePerson()` in `world.js`. Schaal in de wijk 0,78.
- Materiaal `paint` = lakkleur per exemplaar (auto's), `glow` = onbelicht (lampjes).
- Testen: Playwright staat in `/opt/npm-tools/node_modules/playwright`. Mobiel 390×844, `--use-gl=swiftshader --enable-unsafe-swiftshader`.

## Werkwijze
1. Clone de repo en maak branch `fase-N`.
2. Testen met Playwright en Chrome op `/usr/bin/google-chrome` (`--use-gl=swiftshader`), mobiel formaat 390×844: geen consolefouten en een volledige speelronde. Zet voor tests tijdelijk `window.__akte` in een testkopie, niet in de repo.
3. Commit, merge met `--ff-only` in `main` en push.
4. Werk de vinkjes in `ROADMAP.md` bij, en ook dit bestand (sectie "Volgende fase"). Schrijf beide naar het project (`claude/akte-roadmap.md`, `claude/akte-handoff.md`).
5. Push naar `main` (Vercel deployt productie). Controleer dat de deployment `READY` is. Werk alleen op de hoofdlink, geen preview-links.
6. Antwoord kort en in het Nederlands. Eindig met de korte prompt voor de volgende chat.

## Status (klaar)
- Fase 1 t/m 4, 5a, 5b, 5c, 5c-2, 5d (zie ROADMAP).
- **1950-modus (5e) is weggehaald (4 dec, wens Sam).** Revert van `736a35a`, `ca4936a`, `7e1674b`; de code is als referentie nog in de git-geschiedenis. Niet opnieuw beginnen tenzij Sam erom vraagt.
- **Fase 5 „De wijk leeft“ (4 dec, live):**
  - `world.setSky({ tod, weather })` met `applyEnv()`/`applyFog()` in world.js: tod = morning/day/dusk/night (zonnestand `SUN_OFF`, lucht-uniforms, mistkleur, `postMat.uniforms.night`, lampkoppen, kantoorraam), weather = clear/cloudy/rain/fog/snow (regenstreepjes `rain`, `rainSound()` in audio.js, dichte mist in de loopmodus, sneeuw alleen bij weather snow). Bij regen/nacht de helft van de lopers onzichtbaar.
  - game.js: `envFor()` (vast per seed + beurt; 7 okt 1989 avond, 9 nov nacht), regel „Outside“ in de briefing, kortere Kaufhalle-rij bij regen/nacht, „n susp.“ in gebouwlabels, naamkaartjes (`walkMap[i].name/hot`, label-id `w:i`, klasse `nm`) binnen 7 m in de loopmodus.

## Volgende fase
1. Rest van fase 5: ramen die 's avonds aan/uit gaan, deuren die opengaan.
2. Daarna fase 6 (nieuwe spelonderdelen) of de open wens RPG-vrijheid (buiten het boekje gaan), zie ROADMAP. Kort aan Sam vragen welke eerst.
