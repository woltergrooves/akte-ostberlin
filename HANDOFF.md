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
- `js/data.js` (`CHAPTERS`, `TURNS` 41 beurten aug 1961 – 9 nov 1989 met `ch`/`end`, rangen, `BUILDINGS`, `STORY_PEOPLE` (10 vaste, geheimen geloot uit `core` + `pool`) + `generatePeople(seed)` (22 geloot) + `ROLES`/`assignRoles`, `TRAITS` met `sev`/`law`, `INCIDENTS`, `NEWS`, `HOLIDAYS`, `SLOGANS`, `makeRng`, `makeLinks`, `VITA`/`VITA_FIXED`/`vitaOf`), `js/events.js` (`STORY`, `CONDITIONAL`, `ROLE_TWIST`, `ROLE_SCENES`).
- `js/game.js`: regels, interface, coach/tutorial (`TUT`), `envFor()`, `evView()`, `boot()`.
- `js/world.js`: 3D-kantoor en -wijk (`createWorld`), `setSky`. Modules: `assets.js`, `anim.js`, `hands.js`, `interiors.js`, `border.js`, `west.js`, `street.js`, `walk.js`, `vehicles.js`, `wardrobe.js`, `book.js`, `audio.js` (ook `rainSound`), `minigames.js`, `daily.js`, `meta.js`, `lexicon.js`, `rpg.js`, `satire.js`, **`life.js` (R2)**, **`plan.js`, `spots.js`, `landmarks.js` (R3)**.
- `assets/models/`: 19 `.glb` (meshopt). `tools/build-models.mjs`, `tools/build-figures.mjs`. `cd tools && npm i` eerst.

## NPC-opbouw (na R1)
- Persoon: `id, fn, ln, sex, age, job, work, home, traits[]`, `dis`, `loyal`, `fear`, `honesty`, `doubleAgent`, `known{}`, `pages`, `status`, `log`, evt. `role` en `flightAt`; als IM ook `code, need, loyal, lastTreff, lies`. Verborgen draden via `makeLinks`. 32 lopers in 3D via `assignWalkers`.
- Verhaalpersonages: vaste naam/baan/karakter; geheimen per seed (`core` = identiteit, bijv. dominee → kerk; `pool` = mogelijke geheimen; `temper` = basis-dwarsheid). Thomas blijft vast (R6).
- Rollen (elk één keer per save, over alle bewoners): `watcher` (IM „Lerche“ op jou; Pohl of een andere oudere buur, `secretIM`), `mole` (IM van HA XX in de oppositie; `moleBlock()` bij harde acties, ontdekking ook via observeren of scène → `known.mol`), `flight` (`roleFlight()`: eigen beurt `flightAt`, hint één beurt eerder via tap/microfoon/IM in het huis, kan mislukken, bang = uitstel), `double` (wordt hij IM, dan dubbelagent), `writer` (60% dader in `newCase`).
- Scènes: `evView(e, q)` plakt de rol-twist (alinea + extra keuze) achter een verhaalscène als de hoofdpersoon een rol heeft; `ROLE_SCENES[eventId][rol]` vult/overschrijft. `variants: []` = tekst gekozen op seed. Placeholders `{W}`, `{Wn}`, `{Wdesc}`, `{Wh}`, `{Wo}` = de buurman-informant (`fillW`). `A.know` valt terug op een écht geheim als het verwachte er niet is.
- Restpunt R1 opgelost: `{sec:id}` in een scènetekst wordt een écht geheim van die persoon (`SECRET_LINE`, life.js; `secLine` in game.js).

## Levende NPC's (R2, `js/life.js`)
- `p.day` = {morning, day, dusk, night} → gebouw-id of `"street"` (`makeRoutine`); `whereNow(p, tod)` (bang ≥60 of zersetzt = thuis); `regular(p, bid)` voor microfoons; `outNow` bepaalt wie als voorbijganger in 3D loopt.
- `p.goal` = {k, tgt, prog, seen, frozen}; soorten in `GOALS` (flee, exit, love, child, rise, publish, protect, flat, quiet). Verhaaldoelen in `STORY_GOALS`. Zichtbaar in het dossier zodra `seen` (observeren ≥10 pp., tap, IM-rapport, microfoon bij vaste bezoekers).
- `lifeTick(S, LH)` in `startTurn` na `flights()`: statuswissels vs `S.life.st` → angst in kring (huis, werk, draden, beschermers); beschermers/geliefden reageren (scène `plea`, doel wisselt); angst in het trappenhuis; doelvoortgang en uitkomst (`reach`); verklikken (`denounce`, kennis `talk` met `by`); waarschuwen (`p.hide` = beurt tot wanneer bug/tap/IM niets oplevert); SPITZEL-krijt (`im.suspected`); verraad onder angst (`p.betrayed`). Straatpraat: eerste regel in de briefing (`S.life.buzz`), rest als inbox-soort `life` („District“).
- Scènes: `LIFE_EVENTS` (plea, denouncer, candle, eos, spitzel), queue-bron `src: "life"`, max. één per beurt; rest in `S.life.pend`. `{N}` = IM-code in ctx.
- `S.life` = {st, pg, plea, fired, taken, pend, buzz, issues}. `taken[pid]` = flat is opnieuw bewoond (geen zegel meer).
- 3D: `setDistrict({ gone })` → `winLit.seal()` zet per vertrokken bewoner 2 voorramen op verzegeld (papieren kruis, rood zegel, nooit verlicht).
- Simulatie zonder browser: `/tmp/akt/sim.mjs <seed>` (in een nieuwe sessie opnieuw maken: generatePeople + makeLinks + assignLife, mock-helpers, 31× lifeTick).

## Kaart en vrije tijd (R3)
- Raster: noord-zuidstraten op x = (i+0.5)·CELL, i = -5…4; oost-weststraten op z = (j+0.5)·CELL, j = -3…2; -z = noord; Muur op z = 3,4·CELL. Namen: `STREET_V`/`STREET_V_NORTH`/`STREET_H`/`vName(i, z)` (data.js); bordjes in `street.js`.
- `LANDMARKS` (data.js) bezetten een cel (geen vulblok); gebouwd in `landmarks.js` (`buildLandmark`, `buildHochbahn`, `buildSpots`). Tikken: `l:<id>` → `landmarkView`, `s:<id>` → `spotView`. Labels-klik splitst nu op de eerste dubbele punt.
- `drawPlan(g, W, H, v, D)` (plan.js) tekent zowel het stadsplan (`openPlan`, `#plan`) als de minikaart (`#mini`, `miniTick`, rot = `PL.yaw`) als de muurkaart in het kantoor. `hits` voor tikken.
- `SPOTS` (spots.js): positie in celmaten, `spotOpen` (planetarium vanaf `1987-okt`, BFC niet in 1986/begin 1987, ijs niet in de winter), `spotChoices` met helpers `SH` in game.js. Eén Feierabend per beurt (`S.used.act`), niet ’s ochtends. Ritmes (`makeRoutine`) kunnen `konnopke`, `kegel`, `kino`, `dynamo` zijn; `placeName` kent ze.
- **R3b (wens Sam, 4 dec)**: knop District = meteen de wijk van bovenaf (`goAerial`), met straatnamen op de straten, gele pinnen voor de vrijetijdsplekken (`SPOT_ICON`) en een filterbalk `#abar` (All, Free time, Who is where, Informers, Suspects, Bugs, Stadtplan) die de labels stuurt (`setDistrict({ spots, spotsDim })`, `planFilter`). Het stadsplan legt de kaartlaag over de 3D-wijk recht van boven (`world.topView({cx, cz, s})`, `drawPlan(..., { over: true })`); knop „Paper map“ wisselt naar papier. Kaartknop in de loopmodus en tik op de minikaart → van bovenaf. „Walk there“ bij gebouw/plek/herkenningspunt zet een baken (`world.beacon({x, z})`) en een pijl op de minikaart (`wayP`). Minikaart 150 px.
- Feiten gecontroleerd 4 dec (zie kop spots.js): DEFA-films per jaar, Jahn-Sportpark/BFC, planetarium 9-10-1987, U-Bhf Dimitroffstraße.

## Drie hoofdstukken (R4)
- `CHAPTERS` (data.js): I *The Wall* 1961–62 (beurt 0–5), II *The Songwriter* 1976–77 (6–11), III *The Fall* 1983–89 (12–40). `chapterOf(t)`, `chapterStart(n)`; `end: true` op de laatste beurt → `advance()` roept `interlude(n)` aan (game.js).
- `enterChapter(n, quiet)`: leeftijden (`p.age = jaar − p.by`), onder 16 → `S.kids` (niet in `S.people`; `linksOf` filtert), `eraPerson` (banen en kenmerken per tijd; `p.tr83`/`p.job83` = basis), tijdsprong (gevangen → vrij, of vrijgekocht als het een gegenereerde bewoner is; verhaalpersonages komen altijd terug; IM's van verhaalpersonages stoppen), bureau leeg (bugs, taps, zaak, later), rang-minimum, `assignLife(…, n)`. Geeft regels voor ‘what became of them’.
- Nieuw spel begint altijd in Akte I (wens Sam). `newGame(mods, ch)` en `pickCh` bestaan nog, maar het titelscherm gebruikt ze niet (handig voor tests: `newGame([], 3)`).
- Scènes: `STORY["1961-…"]`, `["1976-…"]` (events.js), kort (`short`/`rs`). `dyn` werkt nu ook bij verhaalscènes (`{X}` = naam), `more: S => tekst` = verwijzing naar een vorig hoofdstuk, `{R}` = jouw rang. CONDITIONAL alleen in Akte III tenzij `ch: [..]`.
- 3D: `setDistrict({ era })` wisselt Plattenbau/Altbau (`userData.eraNew/eraOld`, greif nieuw vanaf II, dimi vanaf III) en de grens (`SUR.setEra`: 1961 = blokkenmuur met prikkeldraad). `applyEra(n)` (data.js) zet namen (gasfabriek, Altbau-adressen); gebeurt in `refresh()`.
- Speler: geboren 1940; Jens nov. 1975; Thomas geb. 1937. Spots in 1961: Katrin/Jens → moeder/Thomas.
- **Wijzer (6 dec, wens Sam)**: `world.pointer(doel, label)` = gele 3D-pijl boven het doel van bovenaf + ronde pijl aan de schermrand als het doel buiten beeld is (tik = camera erheen). Gezet in `updateCoach()` (tutorial-`beacon` of een `b:<id>` in de coach-target) en door ‘Walk there’ (`wayP`). Lichtzuil (`beacon`) nu ook van bovenaf.
- **Per tijd kloppend (6 dec, R4b)**: geparkeerde auto's in 1961 dun en zonder Trabant 601 (`PARK.old`, botsingen met `eraMin`), rijdende Trabants weg, geen punks op straat vóór Akte III, West-muziek in 1961 als shuffle (`setWestEra`), affiche SC Dynamo vóór 1966, gasfabriek grijs op het stadsplan (`gas`), afdeling in de Kaderakte (Abt. V in 1961), Family-scherm per hoofdstuk (moeder/Thomas/Katrin; baby Jens), einde in Akte I zonder gezin, uitreis-kaars pas vanaf 1980, kroniek in het handboek voor alle 12 nieuwe beurten + noot over de oude wetboeken. Nog niet: tram (KT4D) en graffiti op de Muur in 1976, model van de W63-telefoon.
- **Eigen verhaal**: scène ‘A girl called Katrin’ (1961-oktb, `katrinHow`) en tussen de hoofdstukken ‘The years between’ (`YEARS_BETWEEN`, vlaggen `yrsStudy/yrsFamily/yrsNotebook/yrsKessler/yrsThomas/yrsAway`) met gevolgen in waarden, Kaderakte en epiloog.
- **Interactieve vrije tijd** (`js/leisure.js`): Kino speelt een korte film per jaar (`FILM_REELS`, canvas, ondertitels in eigen woorden, zwart-wit vóór 1976, knop ‘Look at the audience’), planetarium = sterrenshow, Kegelbahn = drie worpen (≥15 = ze praten), Konnopke en Dynamo-tribune = afluisteren (tik op de zin die ertoe doet). In `spotView` via `mini` + `runMini()`. Let op: id `#mini` is de minikaart, de minigame staat in `#lgame`.
- **Tekst (6 dec, wens Sam)**: kaartjes tonen geen aparte `short`-samenvatting meer (die week af van ‘Full text’). Rapporten (`via: dossier`), satire en teksten ≤ 320 tekens: hele tekst. Telefoon/thuis: begin van dezelfde tekst (`brief(text, 3)`, max. ±240 tekens) + ‘Full text’. Resultaat = `c.r` (de echte tekst), anders `c.rs`. `short`/`rs` in events.js worden dus nauwelijks nog gebruikt.
- **Flüsterwitze** (satire.js, `JOKES`/`pickJoke`): echte DDR-moppen uit de volksmond, in eigen woorden, gekozen bij de situatie (microfoons, arrestatie, rij, Trabant vanaf 1964, Ulbricht/Honecker, Muur, uitreis 1984, verkiezing 1989). Onder elk knipsel. Uitbreiden kan per soort.
- **Satire uitgebreid** (satire.js): 2–3 extra koppen per jaar (ook 1961–77) en extra koppen per soort daad.
- Fernsehturm (1969) staat niet meer in 1961: in de wijk (`tv.visible`) en in het kantoorraam (`cityOld`).
- Feedback (6 dec, vriend van Sam): **te veel tekst**. Akte I/II zijn kort gehouden; Akte III en de menu's nog inkorten.

## Bronnen
- Sam gaf (4 dec) een PDF-sample van Katja Hoyer, *Beyond the Wall: East Germany 1949–1990* (Penguin 2024): voorwoord + h. 1 (1918–1945). Alleen feiten in eigen woorden, nooit tekst overnemen. Gebruikt voor `VITA` en `VITA_FIXED.pohl`.

## Technische notities
- Netwerk: Kenney/Poly Pizza 403, Quaternius-Drive quota; `raw.githubusercontent.com`, jsDelivr en npm werken.
- Modelnodes: telefoon `Handset`, `Dial`; typemachine `Carriage`, `Paper`; stempel `Stamp`, `Pad`; tram `SectionA/B`, `Joint`, `Pantograph`, `Dest`; auto's `PlateF`/`PlateR`.
- Figuren: Quaternius-skelet; kijken bij rotatie 0 naar +Z; schaal wijk 0,78. Accessoires: `hang()` in `wardrobe.js`.
- Wereldmaten: `CELL` 9,5, `ROAD` 2,9, `GF` 1,4. Gebouwen: voorgevel = +Z.
- Save-key `akte-save-v9` (ophogen bij een nieuw NPC-model). Dagdeel/weer berekend (`envFor`).
- Kantoorobjecten: `tappable(obj, key, label, anchor)`; afhandeling in `onOffice` (game.js).

## Werkwijze
1. Repo clonen, branch `fase-N`.
2. Testen met Playwright (`/opt/npm-tools/node_modules/playwright`) en `/usr/bin/google-chrome` (`--use-gl=swiftshader --enable-unsafe-swiftshader`), 390×844 en 844×390. Scripts in `/tmp/akt` (weg in een nieuwe sessie, opnieuw maken): `sync.sh` kopieert de site naar `/tmp/akt/site` en plakt `window.__akg = { get S(){return S}, get world(){return world}, advance, refresh, envFor, sheet, personView, P, openEvent, flights, buildingView, startTurn, ev, openPlan, closePlan, spotView, openBuilding }` achter game.js; `shot.mjs <w> <h> steps.json` = eigen server op 8765, routeert `cdn.jsdelivr.net/npm/three@…` naar `tools/node_modules/three`, stappen {wait, js, shot}. Titelknop `#ng` via JS klikken, daarna intro-knoppen in `#modal.open` wegklikken. Volledige doorloop: per beurt `S.queue` afwerken (openEvent → willekeurige `button.ch` → `#nx`), dan `advance()`. Rollen los testen: `node` met `import { generatePeople } from js/data.js`.
3. Commit, `--ff-only` in `main`, push (`-c push.negotiate=true`). ROADMAP en dit bestand bijwerken en naar het project schrijven.
4. Vercel `READY` controleren, alleen de hoofdlink.
5. Kort antwoorden in het Nederlands, eindigen met de prompt voor de volgende chat.

## Quest-motor na Q2
- Stapvelden `at`, `fig`, `who`, `txt`, `ev` mogen functies van `S` zijn (`stAt`, `stEv`, `qVal`). Quest-def: `cond(S)` en `story: <STORY-id>` (start alleen als die scène deze beurt in de queue zit).
- Nieuwe stapsoorten: `shadow` (`SHADOW[find]`: drie keuzes per etappe, meter gezien/kwijt, uitkomst in `S.tunnel.shadow[find]`, stap gaat altijd door), `drop` (afgeven op een plek, dan kaartje `ev`). `listen` en `search` zijn generiek (`LISTEN[find]`, `SEARCH[find]` met `need`, `kicker`, `where`, `find` als functie, `clue: [id, keeper]`).
- `A.qEnd(id)` sluit een Vorgang voortijdig (keuze „nee“), status `short`. `sub()` kent `{Y}` naast `{N}`/`{X}`.
- Kaartjes met `dyn` mogen `text`, `N`, `X`, `Y`, `C` teruggeven; `C` gaat als ctx naar `fx(S, A, ctx)`.

## Akte II tunnellijn (Q2, klaar)
- Kind per pad/seed (`kidOf`): A0 Monika Wendt (typiste in de KD), A1/C0/C1 Peter Brenner Oost, B0 Sabine Lenz (Pionier, opstelwedstrijd), B1 Peter Brenner West (dagvisum). Opgeslagen in `S.tunnel.kid`.
- U1 (apr 76) loket → `tunnel.u1` lie/file/meet · U2 (jul) schaduwen naar Thomas (Herta gaf het adres), Kesslers la (rapport, sectie, lijst, sleutel), kopie/terug/vragen (`folderCopy`, `folderAsk`) · U3 (nov) de lijst: `thomasListed/Covered/Ask`, bij Thomas `thomasDeal/Truth` · U4 (dec) OPK „Turbine“: `thomasPlan/Soft/Recuse/Leave` · U5 (aug 77) de bank: `tunnel.told` truth/blame/none · U6 (okt) per kind `tunnel.kidEnd`, daarna de map naar Abteilung XII (`archived`, evt. `keptPage` / `report62Kept`); Fuchs leest het etiket.
- Tussenstuk 1977→1983 toont wat er van het kind en Thomas werd.
- Keeper-bevestigingen Akte II: Katrin `katrin3`, Kessler `kessler2`, Pohl `pohl3`, Gerd `gerd2` (zaadjes in alle saves, bevestiging alleen bij de echte schrijver).
- Zijlijnen: Akte I `canary`, `adenauer`, `vol1`; Akte II `tel`, `spandau` (niet bij `kesslerReported/Cold`), `vol2`, `brandt`, `vol3`. **The Volunteers** (Frau Grabowski, Herr Mundt, teckel Lotte / Lotte II) is een grappige doorlopende questketen: in Akte III doorzetten.

## Status (klaar)
- Fase 1 t/m 4, 5a–5d, 5 („De wijk leeft“), 5f, 5g-1, 5g-2. Zie ROADMAP.
- 1950-modus (5e) weggehaald; vervangen door het plan „Akte I–III“.
- **R1 (4 dec)**: NPC's per save anders: geloote geheimen, rollenpot, rol-twists in scènes, 3 varianten buurman-scène, rol-epiloog.
- **R2 (4 dec)**: levende NPC's (zie boven). Getest: volledige doorloop 31 beurten zonder fouten, 390×844 en 844×390.
- **R4 (6 dec)**: drie hoofdstukken (zie boven). Getest: drie volledige doorlopen Akte I → einde zonder fouten (390×844), start in Akte III, tussenstuk staand en liggend.
- **R3 (4 dec)**: nieuwe kaart, minikaart, herkenningspunten, vrije tijd (zie boven). Getest: doorloop 31 beurten, stadsplan staand en liggend.
- 5g-3 (Files/Family/resultSheet als kaartjes) staat nog open, lagere prioriteit dan het herontwerp.

## Volgende fase
1. **Q3**: Akte III van de tunnellijn: Fuchs vindt de grijze map in Abteilung XII (inhoud = `report62`, `keptPage`, `folderCopy`), het kind komt terug (`kidEnd`), bandopnames doorzoeken, derde ronde dossier-aanwijzingen. The Volunteers deel 4+ (1980s: punks, Westfernsehen, Gorbi). Zijlijnen Akte III.
2. Kleine nazorg (Q8): 5g-3 (Files/Family als kaartjes); Brandt is vaak de mol; Hochbahn zonder treinen; labels stadsplan; tram van bovenaf; Trabant-boodschap niet era-gebonden; de tunnelnacht is nog een kaart met klok, geen 3D-flat; schaduwen gebeurt in een kaart, nog niet met een lopende figuur in 3D.
