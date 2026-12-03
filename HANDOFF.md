# AKTE: overdracht voor de volgende chat

Lees dit bestand eerst. Het wordt na elke fase bijgewerkt.

## Project
- Stasi-simulator in de browser: three.js r160 via importmap, ES-modules, geen build-stap.
- Repo: `woltergrooves/akte-ostberlin`. `main` is altijd speelbaar. Roadmap: `ROADMAP.md` (ook in het project als `claude/akte-roadmap.md`).
- Speelbare versie: **Vercel, alleen de hoofdlink (productie)** https://akte-ostberlin.vercel.app. Project `akte-ostberlin` (id `prj_0t8lqbjU0Qoo5AbMBypBQmhW0OS1`, team `team_9sTfW7elg4plHXQQzq2Vij2Q`), gekoppeld aan de repo. Elke push naar `main` deployt naar productie; preview-deployments staan uit. Geen artifacts. `.vercelignore` sluit `tools/` en `.md` uit.
- Controleer na de push met de Vercel-tools (list_deployments / get_deployment) dat de productie-deployment `READY` is, en geef de gebruiker die ene hoofdlink.
- Doelapparaat: iPhone/iPad Safari.
- **Taal: de game is volledig Engels.** Alleen Duitse periodetermen (IM, Zersetzung, Genosse Major, Kreisdienststelle, Kaufhalle, Planstelle) blijven Duits. **Geen Duits dat als Nederlands leest.** Code-commentaar mag Nederlands. Met Sam communiceren in het Nederlands.
- Repo moet als bron aan de sessie gekoppeld zijn om te kunnen pushen (`add_repo` met push, anders 403).
- Sam let op zijn gebruikslimiet: kort antwoorden, aan het eind een korte prompt voor de volgende chat.

## Bestanden
- `index.html` (importmap, laadscherm), `css/style.css` (huisstijl DDR × PS2: staal, LED's, Dymo, telex, dossierpapier; Oswald, VT323, Plex, EB Garamond). Geen emoji's (ook geen ▶: iOS maakt er een emoji van).
- `js/data.js` (tijdlijn `TURNS` 32 beurten maart 1983 – 9 nov 1989, rangen, `BUILDINGS`, personages, `TRAITS` met `sev`/`law`, `INCIDENTS`, `NEWS`, `HOLIDAYS`, `SLOGANS`), `js/events.js` (`STORY`, `CONDITIONAL`).
- `js/game.js`: regels, interface, coach/tutorial (`TUT`), `begin1983()`, `boot()`.
- **`js/aufbau.js` (nieuw, 5e)**: proloog 1950–1983 met doorlopende kalender. `createAufbau(ctx)`; data `PRANK`, `BUILD`, `OPS`, `KIND`, `EVENTS`, `TELEX`, `SLOGAN_PRO` (als `SLOGANS["p1950"]` enz.), `PRIV`.
- `js/world.js`: 3D-kantoor en -wijk (`createWorld`). Nieuw in 5e: `setBuild(o|null)`, `setBorder(bool)`. Modules: `assets.js`, `anim.js`, `hands.js`, `interiors.js`, `border.js`, `west.js`, `street.js`, `walk.js`, `vehicles.js`, `wardrobe.js`, `book.js`, `audio.js`, `minigames.js`, `daily.js`, `meta.js` (9 eindes/archiefdocumenten), `lexicon.js`, `rpg.js`, `satire.js`.
- `assets/models/`: 19 `.glb` (meshopt). `tools/build-models.mjs`, `tools/build-figures.mjs`. `cd tools && npm i` eerst.

## Technische notities
- Netwerk: Kenney/Poly Pizza 403, Quaternius-Drive quota; `raw.githubusercontent.com`, jsDelivr en npm werken.
- Modelnodes: telefoon `Handset`, `Dial`; typemachine `Carriage`, `Paper`; stempel `Stamp`, `Pad`; tram `SectionA/B`, `Joint`, `Pantograph`, `Dest`; auto's `PlateF`/`PlateR`.
- Figuren: Quaternius-skelet; kijken bij rotatie 0 naar +Z; schaal wijk 0,78. Accessoires: `hang()` in `wardrobe.js`.
- Wereldmaten: `CELL` 9,5, `ROAD` 2,9, `GF` 1,4. Gebouwen: voorgevel = +Z. Grens: `SUR.group` (border.js).
- Saves: hoofdspel `akte-save-v6` (5e additief: `S.bonus {mk,bugs}`, `S.flags.pro`), proloog `akte-aufbau-v1` (P: day sinds 8-2-1950, speed, mark, cards, ims, g/c/d, xp, rank, built, ops, fired, cool, f).
- Kantoorobjecten: `tappable(obj, key, label, anchor)`; afhandeling in `onOffice` (game.js); tijdens de proloog gaat alles naar `AB.onOffice`. Raycaster filtert op `visible`.
- Proloogklok: `setInterval` 100 ms, `SPEED` [0,1,4,14] dagen/s, start (en hervat) op pauze, pauzeert bij open modal/titel/verborgen tab. `dayTick()` true = klok stopt.
- `.modal` z-index 55 (boven het titelscherm).

## Werkwijze
1. Repo clonen, branch `fase-N`.
2. Testen met Playwright (`/opt/npm-tools/node_modules/playwright`) en `/usr/bin/google-chrome` (`--use-gl=swiftshader --enable-unsafe-swiftshader`), mobiel 390×844 en liggend 844×390. Scripts in `/tmp/akt` (weg in een nieuwe sessie: opnieuw schrijven): `sync.sh` kopieert de site naar `/tmp/akt/site` en plakt `window.__akg = { get S(){return S}, AB: () => AB, advance, refresh, begin1983 }` achter game.js; `shot.mjs` = eigen server op 8765, routeert de three-CDN naar `tools/node_modules/three`, stappen uit JSON {wait, click, js, shot}. Proloog-haakjes: `AB._P()`, `AB._day(n)`, `AB._spawn()`. Lange lussen in klein venster (200×400) draaien, anders te traag.
3. Commit, `--ff-only` in `main`, push. ROADMAP en dit bestand bijwerken en naar het project schrijven.
4. Vercel `READY` controleren, alleen de hoofdlink.
5. Kort antwoorden in het Nederlands, eindigen met de prompt voor de volgende chat.

## Status (klaar)
- Fase 1 t/m 4, 5a, 5b, 5c, 5c-2, 5d (zie ROADMAP).
- **5e-uiterlijk (3 dec, live):** `world.setEra(y)` (9999 = hoofdspel) via `applyEra()` in world.js: tv-toren, oude tram (`oldTram`), oude auto's (`oldCar` in vehicles.js, `PARK_OLD`/`PARK_MID`), puin/kavel bij `platte`-gebouwen (`ruinLot`), WBS-blokken (`SUR.wbs`), winkelbord, punks, hoeden (`out.era` in wardrobe), telefoonkleur, Westmuziek. Let op: verborgen auto's/gebouwen botsen nog (onzichtbare botsingsvakken).
- **5e (3 dec, live):** nieuw spel → keuze 1950 (Aufbau) of 1983. Proloog met doorlopende kalender (wens Sam: „meer realtime ipv time jumps, maar wel leuk genoeg“), Vorgänge in echte tijd, opbouwen met budget, 22 historische gebeurtenissen met keuzes + telex, *Private* (buiten het boekje, incl. overlopen), eindes in de proloog, overgang naar maart 1983 met wat je opbouwde. Balans is ruw getest (XP-drempels 250/700/1400/2300/3400, dekking = kaarten/30).

## Volgende fase
1. **5e-2:** *Private* ook in het hoofdspel 1983–1989 (RIAS, smokkelen, eigen netwerk, verraden, overlopen) en de proloogvlaggen (`S.flags.pro`: west, net, warned, rias) laten meetellen in verhaal en eindes. Balans van de proloog naspelen (te makkelijk/moeilijk?).
2. Daarna fase 5 (dag/nacht, weer, bewoners met naam), zie ROADMAP.
