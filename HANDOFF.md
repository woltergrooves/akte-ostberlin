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

## Status
- Klaar: fase 1, 1b, 2, 3 A+B, 3 C+D plus alle ideeën (17 nov) **3E RPG**, **3F Kaderakte** en **4 Animaties + nieuw wijkscherm** (18 nov). Speelbaar op https://akte-ostberlin.vercel.app (alleen deze link).
- Save-key nu `akte-save-v6` (nieuwe velden: `xp`, `spent`, `sk`, `rep {buurt, kerk}`, `errands`, `promo`; per persoon `owes`, `held`). Oude saves worden genegeerd.
- Modules: `js/audio.js`, `js/interiors.js`, `js/minigames.js` (letter/tape/darkroom/**verhoor**), `js/daily.js`, `js/meta.js` (nu ook medaille `helfer`), `js/lexicon.js`, **`js/rpg.js`** (SKILLS, XP-tabel, REP, ERRANDS, `buildStory` voor het verhoor).
- Fase 3E in `game.js`:
  - XP via `gainXP(n)` of `e.xp` in `applyE` (chip "XP +n"). Rang hangt af van `RANKS[i].xp` (0/80/220/420/650; vijfde rang Oberstleutnant). Bevordering zet `S.promo`; `showPromo()` verschijnt na `after()`, na een gebeurtenis, na de jaarbeoordeling of bij de briefing. Jaarbeoordeling geeft nu +25 XP en geen automatische bevordering meer.
  - Vaardigheden `S.sk` (obs, verh, ueb, tech, geh; max 5), één punt per 40 XP (`points()`). Effecten: observeren, roddel, waarschuwen, werfkans, ontdekkingskans microfoons, postcontrole, verdenking (`applyE` schaalt `d`), telefooncel, Fuchs. Tech 3 = +1 afluisterset (`bugCap()`).
  - Kaderakte: zie fase 3F hieronder.
  - Straat: `walkerCard` → `talkMenu` met keuzes en kansen (`talkChance`): small talk, vragen naar buren (Overtuigen), papieren vragen (Verhoor), koffie, omkopen met DM. Soms vraagt iemand een gunst.
  - Gunsten: `S.errands` (max 3, 3 beurten), uitvoeren in het dossier (`doErrand`): persoon `owes` (+15% werven), buurt +5. Verlopen: buurt −4.
  - Verhoor: knop "Interrogate" (2 MP, dossier ≥ 10 p.) → `interrogate(p)` → minigame `verhoor`. Cassette = extra leven (wordt verbruikt als je hem nodig had). Bekentenis van de dader markeert de zaak.
  - Treff: extra keuzes Probe (Verhoor), Win over (Overtuigen), Record (cassette → `im.held`: trager loyaliteitsverlies, nooit dubbelagent).
  - Geldkistje: Requisitie bij Abteilung 26 (1× per beurt, kost gunst): cassette, afluisterset (Techniek ≥ 1, max 3), Minox (vanaf Oberleutnant; observeren geeft minstens 2 dingen).
  - Reputatie: MfS = Favour, gezin = Family, nieuw `S.rep.buurt` en `S.rep.kerk` (zakken bij arrestaties, Zersetzung, waarschuwingen; stijgen met gunsten; trekken elke beurt 1 punt terug naar 45/40). Effect op gesprekskansen, roddel, werven van kerkmensen, epiloog.
- Fase 3F: Kaderakte is een eigen schermlaag `#kader` (niet de sheet): `openKader(tab)`, `renderKader()`, `closeKader()`. Tabs overview/skills/record/kit, knop „Back to duty“. Staat van dienst in `S.service` via `svc(k, txt)` (start, promo, im, arrest, zers, case, wrong, review, medal, favour). Oude saves krijgen een lege lijst (save-key ongewijzigd).
- Fase 4:
  - `js/anim.js`: clips met keyframes op het Quaternius-skelet (walk, run, idle, talk, cheer, sweep), `animate(root, kind)` → mixer met `play(name, fade, timeScale)`. Gekalibreerde assen: been L voor +Z / R voor −Z; arm L voor −Z / R voor +Z; knie +X; elleboog L −Z / R +Z; romp voorover Abdomen +X; draaien = Y. Figuren kijken bij rotatie 0 naar +Z.
  - `js/hands.js`: eigen low-poly handen, IK-armen vanaf een „schouder“ net onder de beeldrand. `phoneUp/phoneDown`, `openFile`, `stamp(word)`, `type`, `idle(coffee|smoke)`. Camera leunt half naar het voorwerp (`leanAt`). Via `world.act(name, ...args, cb)`; buiten het kantoor meteen de callback. Tik = versnellen.
  - `world.js`: rondkijken door te slepen in het kantoor; vlucht door het raam bij kantoor → wijk (`fly`, post-shader `fade`); `focus(id)` zoomt vloeiend in; `look(x, z, zoom)`; filmpjes `cinematic("zugriff"|"mauer", {bid, caption}, cb)` met zwarte balken (`#film`, tik = sneller), nachtfilter (`night`-uniform).
  - `game.js`: telefoon → `phoneUp` (ophangen in `closeModal`), Files → `openFile`, Card index → lade, dossier-beslissing in het kantoor → stempel, Afsluiten → typen. Arrestatie zet `S.flags._arrestBld`; bij `advance()` eerst het Zugriff-filmpje. Event `muur` → Mauer-filmpje vóór het einde (`S.flags._mauerFilm`).
  - `js/border.js`: stad rondom (samengevoegde meshes), straatraster als grondtextuur, grens (Hinterlandmauer z≈18,8, hek, lichttrasse, Kolonnenweg, zand, Tschechenigel, BT-11, Grenzmauer 75 z≈28 met graffiti west), West-Berlijn vanaf z≈37. Opening ±4,3 m = `SUR.gapSegs`.
  - Lopers keren aan het eind van hun straat (verticaal z −26…16,6), auto's keren in een boog (z tot 15,4), camera-doel begrensd.
- Test 18 nov: volledige ronde met bot (mobiel 390×844) incl. Zugriff- en Mauer-filmpje en alle handanimaties, geen consolefouten. Testscripts in `/tmp/akt` (`sync.sh`, `play.mjs`, `office.mjs`, `posetest.html` voor poses).

## Fase 5a (21 nov): lopen + graphics
- `js/walk.js`: invoer (joystick, slepen, toetsen). `createWalkInput(dom)` → `read()`, `takeLook()`, `setOn()`, `stickMoved()`.
- `world.js`, sectie LOPEN: speler `player` (fig_stasi), toestand `PL {x,z,rot,speed,yaw,pitch,dist}`, camera `wCam` (perspectief). `walking` (standaard true) wisselt met knop `#viewBtn` („Map“/„Walk“); `world.walking()`, `world.setWalking(b)`. Nav-knop District opent `viewChooser()` in `game.js` (Map of 3D · Walk), voorkeur in localStorage `akte-view`.
  - Botsing: `buildColliders()` verzamelt AABB's van alle meshes op lichaamshoogte (min.y < 1,5, hoogte > 0,3, kleiner dan 14 m) in een raster van 4 m; `userData.noCol` sluit iets uit. `FOOT[id]` = voetafdruk per gebouw voor de actieknop `#act`.
  - Grens: z ≤ Hinterlandmauer − 0,4; bij de finale tot achter de Grenzmauer (alleen door de opening als de segmenten staan).
  - Auto's (`carBlocked`), tram (`tramX`) en voetgangers stoppen voor de speler. Geselecteerde voetganger kijkt naar de speler.
  - Labels in de loopmodus alleen dichtbij (gebouwen < 26 m). `focus()` doet niets tijdens het lopen.
  - Binnen: `interiorSetup()` / `interiorTick()`, eerste persoon zodra je beweegt (`IN.free`). `interiors.js` geeft `room {w,d,h}` terug.
- Graphics: `canvasTex` nu standaard k = 1, lineair + mipmaps. Altbau: `drawAltFloor`/`drawAltGround`, gedeelde stroken `altStrip`/`altGround` (herhaald per verdieping), details via `addDetail()` + `flushDetails()` (één mesh per soort). Lucht `sky` (shader), `coronas` bij lantaarns, kerbs/putdeksels samengevoegd. Post-shader: `glow`, `grade`, `texel`.
- `assets.js`: figuren `MATS.smooth`, normalen berekend als ze ontbreken (anders zwart).
- Test 21 nov: lopen (toetsen + touch-joystick), binnen lopen, filmpjes, 9 november, geen consolefouten.

## Fase 5b (3 dec): West-Berlijn leeft + straten
- `js/west.js` → `buildWest(D, K, SUR, {person, tint})`; `update(dt, t)` geeft het aantal vuurwerkknallen terug. Dakfeest op pand bx=-1 van de eerste rij (vast 5 verdiepingen): vlonder, reling, lampjesslingers, dj met ledjes, dansers (nieuwe clip `dance` in `anim.js`). Neonborden op daken (`SUR.front`), sommige flikkeren. Kermis op de vrijgehouden cellen bx 3–4, bz 7–8 (`SUR.fair`): reuzenrad (rad in XY-vlak, gondels blijven recht, looplicht), draaimolen, kraampjes. Biergarten (x 13–25) en Kneipe (x −31…−22) aan de westkant van de Muur. Lichtbundels (additief), luchtschip „BERLIN TAG UND NACHT“, vuurwerk.
- `border.js`: meer verlichte ramen in het Westen; `out.front` (daken eerste rij) en `out.fair`.
- `audio.js`: `westMusic(level)` = gedempte Italo-disco (122 bpm, lowpass), volume naar afstand tot de Muur (berekend in de loop van `world.js`), alleen als de AudioContext al loopt. `boom(level)` bij vuurwerk.
- `js/street.js`: `dressStreets()` (goot, zebrapaden, plassen, olievlekken, bladeren, groene Plumpen, straatnaambordjes met Prenzlauer-Berg-namen, verkeersborden, oranje prullenbakken aan lantaarns, paaltjes; samengevoegd, `noCol`) en `wasteLot()` voor braakliggende kavels (brandmuur met verbleekte reclame, schuur, kolenhoop, onkruid, hek).
- Testen: `/tmp/akt/shot.mjs` start zelf een Node-server (geen achtergrondproces, dat wordt geweigerd) en maakt screenshots uit een JSON-lijst; testkopie zet `window.__akw = { PL, controls, dCam, setWalking, setMode }`. `viewer.html` in de testkopie toont losse modellen.

## Fase 5c-1 (3 dec): brede straten + handboek als boek
- `world.js`: `CELL` 6,5 → 9,5 (blok 4,4 + straat 5,1), `ROAD = 2,9` (rijbaan, twee stroken met middenstreep), `SIDE = ROAD/2`, `KS = CELL/6,5` schaalt oude vaste maten. Afgeleid: `VZ0/VZ1` (noord-/zuideinde van de noord-zuidstraten, VZ1 = Hinterlandmauer), `HL` (halve lengte oost-weststraten). Lantaarns, litfaßzuilen, telefooncel, bomen, lopers (`SIDE + 0,6`), auto's (`ROAD/4`), tramleiding, camera-grens, Zugriff-auto gebruiken die maten.
- `street.js` krijgt `{ ROAD, VZ0, VZ1, HL }`; nieuwe gestippelde middenstreep.
- `border.js`: eerste rij West op het grondraster (`WZ0 = ceil((WALL_Z + 12) / CELL) * CELL`), kermis mee; `west.js` gebruikt `F0` (z eerste rij) voor bundels, luchtschip, vuurwerk.
- `js/book.js` → `openBook({...})`: handboek als eigen laag `#book` (z 55, boven titel en modals). Omslag (rood linnen, goud, „Open“), inhoudsopgave met stippellijnen, Deel I regels (hoofdstuk per categorie, stempels, initiaal), Deel II kroniek per jaar (alleen tot de huidige beurt, „you are here“, krantenknipsels). Bladeren met knoppen, vegen of pijltjestoetsen; omslaande pagina (CSS 3D), leeslint = inhoud. `handbook(tab)` in `game.js` roept dit aan (`kroniek` opent bij de huidige beurt, anders de omslag). Font EB Garamond toegevoegd. CSS onderaan `style.css`.
- New game is echt nieuw: `start()` in `showTitle()` wist de save; als er deze sessie al gespeeld is (`S` gezet) zet het `sessionStorage["akte-fresh"]` (mods) en herlaadt de pagina; `boot()` ziet de vlag en start direct een nieuw spel (geen titelscherm). Bestaat er een lopend spel, dan eerst de vraag „Start over?“.
- Tutorial (`TUT` in `game.js`): `t` en `target` mogen functies zijn; `walkTut()` = 3D-loopmodus (of voorkeur walk buiten de wijk). Stap 3 in 3D: naar Kollwitz 12 lopen met lichtbaken (`world.beacon(id)`, via `beacon` in de stap), actieknop `#act`. Bij wisselen kaart/3D wordt de coach meteen bijgewerkt.
- Handen (`hands.js`): duim en vingervolgorde waren gespiegeld (nu duim op lokale +x·side); telefoon (links op het bureau) met de linkerhand `Lh` naar het linkeroor.
- West-Berlijn minder kermis, meer stad (wens Sam: „te mockery“, feest stond alleen tegen de Muur): lichtbundels, luchtschip en los vuurwerk weg; kermis naar bz 10–11; biergarten tegen de Muur weg (Kneipe blijft); nieuw verspreid over alle West-blokken (`SUR.west`, `SUR.westZ0`, `SUR.cellW`): lichtreclame boven winkels, terrasjes, 18 wandelaars, 10 kleurige auto's (`P.car`). Muziek zachter (×0,6).

## Volgende fase: FASE 5c (modellen en wereld topperdetop)
Wens van Sam: straten en modellen nog veel mooier. Te doen: auto's en tram in `tools/build-models.mjs` meer detail (wieldoppen, meer segmenten, chroomlijsten, kentekens met tekst); figuren meer variatie (kapsels, hoeden, tassen); gevels met meer variatie in de begane grond (winkels, portieken, hofpoorten); bomen met boomspiegel en hekje; geparkeerde auto's waar ruimte is. Daarna FASE 5 (dag/nacht: het West-neon en het dakfeest komen 's nachts pas echt tot hun recht), zie `ROADMAP.md`.

## Daarna: FASE 5 (de wijk leeft)
Zie `ROADMAP.md`. Bouwt nu voort op de loopmodus: dag/nacht (lantaarngloed en `night`-uniform zijn er al), weer, bewoners als personages met hun naam boven het hoofd als je dichtbij bent. Nog open uit fase 4: ramen/deuren die opengaan en lichten 's avonds (past goed bij dag/nacht in fase 5), eventueel echte `.glb`-clips. Kleine RPG-wensen: balans van XP, meer soorten gunsten, gesprekskeuzes in de Kneipe en de Kaufhalle.
