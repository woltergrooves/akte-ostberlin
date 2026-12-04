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
- `js/data.js` (`TURNS` 32 beurten maart 1983 – 9 nov 1989, rangen, `BUILDINGS`, `STORY_PEOPLE` (10 vaste, geheimen geloot uit `core` + `pool`) + `generatePeople(seed)` (22 geloot) + `ROLES`/`assignRoles`, `TRAITS` met `sev`/`law`, `INCIDENTS`, `NEWS`, `HOLIDAYS`, `SLOGANS`, `makeRng`, `makeLinks`, `VITA`/`VITA_FIXED`/`vitaOf`), `js/events.js` (`STORY`, `CONDITIONAL`, `ROLE_TWIST`, `ROLE_SCENES`).
- `js/game.js`: regels, interface, coach/tutorial (`TUT`), `envFor()`, `evView()`, `boot()`.
- `js/world.js`: 3D-kantoor en -wijk (`createWorld`), `setSky`. Modules: `assets.js`, `anim.js`, `hands.js`, `interiors.js`, `border.js`, `west.js`, `street.js`, `walk.js`, `vehicles.js`, `wardrobe.js`, `book.js`, `audio.js` (ook `rainSound`), `minigames.js`, `daily.js`, `meta.js`, `lexicon.js`, `rpg.js`, `satire.js`.
- `assets/models/`: 19 `.glb` (meshopt). `tools/build-models.mjs`, `tools/build-figures.mjs`. `cd tools && npm i` eerst.

## NPC-opbouw (na R1)
- Persoon: `id, fn, ln, sex, age, job, work, home, traits[]`, `dis`, `loyal`, `fear`, `honesty`, `doubleAgent`, `known{}`, `pages`, `status`, `log`, evt. `role` en `flightAt`; als IM ook `code, need, loyal, lastTreff, lies`. Verborgen draden via `makeLinks`. 32 lopers in 3D via `assignWalkers`.
- Verhaalpersonages: vaste naam/baan/karakter; geheimen per seed (`core` = identiteit, bijv. dominee → kerk; `pool` = mogelijke geheimen; `temper` = basis-dwarsheid). Thomas blijft vast (R6).
- Rollen (elk één keer per save, over alle bewoners): `watcher` (IM „Lerche“ op jou; Pohl of een andere oudere buur, `secretIM`), `mole` (IM van HA XX in de oppositie; `moleBlock()` bij harde acties, ontdekking ook via observeren of scène → `known.mol`), `flight` (`roleFlight()`: eigen beurt `flightAt`, hint één beurt eerder via tap/microfoon/IM in het huis, kan mislukken, bang = uitstel), `double` (wordt hij IM, dan dubbelagent), `writer` (60% dader in `newCase`).
- Scènes: `evView(e, q)` plakt de rol-twist (alinea + extra keuze) achter een verhaalscène als de hoofdpersoon een rol heeft; `ROLE_SCENES[eventId][rol]` vult/overschrijft. `variants: []` = tekst gekozen op seed. Placeholders `{W}`, `{Wn}`, `{Wdesc}`, `{Wh}`, `{Wo}` = de buurman-informant (`fillW`). `A.know` valt terug op een écht geheim als het verwachte er niet is.
- Restpunt: sommige vaste scèneteksten noemen nog een concreet geheim (bijv. Brandt „listens to RIAS“); leest als IM-rapport. Kan in R2 netter.

## Bronnen
- Sam gaf (4 dec) een PDF-sample van Katja Hoyer, *Beyond the Wall: East Germany 1949–1990* (Penguin 2024): voorwoord + h. 1 (1918–1945). Alleen feiten in eigen woorden, nooit tekst overnemen. Gebruikt voor `VITA` en `VITA_FIXED.pohl`.

## Technische notities
- Netwerk: Kenney/Poly Pizza 403, Quaternius-Drive quota; `raw.githubusercontent.com`, jsDelivr en npm werken.
- Modelnodes: telefoon `Handset`, `Dial`; typemachine `Carriage`, `Paper`; stempel `Stamp`, `Pad`; tram `SectionA/B`, `Joint`, `Pantograph`, `Dest`; auto's `PlateF`/`PlateR`.
- Figuren: Quaternius-skelet; kijken bij rotatie 0 naar +Z; schaal wijk 0,78. Accessoires: `hang()` in `wardrobe.js`.
- Wereldmaten: `CELL` 9,5, `ROAD` 2,9, `GF` 1,4. Gebouwen: voorgevel = +Z.
- Save-key `akte-save-v7` (ophogen bij een nieuw NPC-model). Dagdeel/weer berekend (`envFor`).
- Kantoorobjecten: `tappable(obj, key, label, anchor)`; afhandeling in `onOffice` (game.js).

## Werkwijze
1. Repo clonen, branch `fase-N`.
2. Testen met Playwright (`/opt/npm-tools/node_modules/playwright`) en `/usr/bin/google-chrome` (`--use-gl=swiftshader --enable-unsafe-swiftshader`), 390×844 en 844×390. Scripts in `/tmp/akt` (weg in een nieuwe sessie, opnieuw maken): `sync.sh` kopieert de site naar `/tmp/akt/site` en plakt `window.__akg = { get S(){return S}, get world(){return world}, advance, refresh, envFor, sheet, personView, P, openEvent, flights }` achter game.js; `shot.mjs <w> <h> steps.json` = eigen server op 8765, routeert `cdn.jsdelivr.net/npm/three@…` naar `tools/node_modules/three`, stappen {wait, js, shot}. Titelknop `#ng` via JS klikken, daarna intro-knoppen in `#modal.open` wegklikken. Volledige doorloop: per beurt `S.queue` afwerken (openEvent → willekeurige `button.ch` → `#nx`), dan `advance()`. Rollen los testen: `node` met `import { generatePeople } from js/data.js`.
3. Commit, `--ff-only` in `main`, push (`-c push.negotiate=true`). ROADMAP en dit bestand bijwerken en naar het project schrijven.
4. Vercel `READY` controleren, alleen de hoofdlink.
5. Kort antwoorden in het Nederlands, eindigen met de prompt voor de volgende chat.

## Status (klaar)
- Fase 1 t/m 4, 5a–5d, 5 („De wijk leeft“), 5f, 5g-1, 5g-2. Zie ROADMAP.
- 1950-modus (5e) weggehaald; vervangen door het plan „Akte I–III“.
- **R1 (4 dec)**: NPC's per save anders: geloote geheimen, rollenpot, rol-twists in scènes, 3 varianten buurman-scène, rol-epiloog.
- 5g-3 (Files/Family/resultSheet als kaartjes) staat nog open, lagere prioriteit dan het herontwerp.

## Volgende fase: herontwerp „Akte I–III“ (wens Sam, 4 dec)
Volgorde (details in ROADMAP, sectie „Herontwerp“):
1. ~~R1 NPC's per save anders~~ (klaar).
2. **R2 Levende NPC's** ← begin hier. Dagritme per dagdeel (thuis/werk/café/Kaufhalle/kerk), eigen doel per bewoner (vluchten, promotie, liefde, iemand beschermen) dat ze zelf najagen; reageren op elkaar (roddel, angst verspreidt zich, verraad). Bouw voort op `role`/`flightAt` (de vluchteling is al een eerste „eigen doel“).
3. R3 Nieuwe kaart: echt stratenplan Prenzlauer Berg, overzichtelijke 2D-kaart in DDR-stadsplattegrondstijl, 3D op hetzelfde raster.
4. R4 Drie hoofdstukken: Akte I 1961, Akte II 1976, Akte III tot 1989, tussenstukken.
5. R5 Echte namen op afstand (Mielke, Wolf, Honecker, Biermann, Bohley), geen verzonnen misdaden voor echte mensen.
6. R6 Bandopnames doorzoeken (*Her Story*), morele tijdsdruk, eigen verhaallijn (Fuchs, Thomas).
7. R7 Koppeling Berlin Metro Life (aparte repo's): archief Lichtenberg als poort, dezelfde personen 35 jaar later, save-code.
