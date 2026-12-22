# AKTE: overdracht voor de volgende chat

Lees dit bestand eerst; het is kort. Oude fases staan in `HANDOFF-ARCHIEF.md` (repo). Zoek daar alleen op wat je nodig hebt (`grep`).

## Project
- Stasi-simulator in de browser (iPhone/iPad Safari): three.js r160 via importmap, ES-modules, geen build-stap.
- Repo `woltergrooves/akte-ostberlin`; `main` is altijd speelbaar en gaat bij elke push naar productie. Alleen deze link geven: https://akte-ostberlin.vercel.app (project `prj_0t8lqbjU0Qoo5AbMBypBQmhW0OS1`, team `team_9sTfW7elg4plHXQQzq2Vij2Q`; na de push controleren of productie `READY` is).
- **Taal**: alles in het spel is Brits Engels; alleen Duitse periodetermen en echte citaten blijven Duits. Codecommentaar mag Nederlands. Met Sam praat je Nederlands, kort.
- **Alles moet historisch kloppen**; bronnen in `BRONNEN.md` (label Documented, Disputed of Invented).
- **Wens Sam (21 dec): altijd meteen live** na de tests: `git fetch`, rebase op `origin/main`, tests, `--ff-only`, push (`-c push.negotiate=true`). Geen force-push.
- **Wens Sam (21 dec): alles in het spel.** Interface mag nooit op een website lijken: geen balken, kaarten, chips of ronde knoppen. Zie *UI*.
- **Wens Sam (21 dec): de beste modellen gebruiken, liefst open source.** Poly Haven, ambientCG en Hugging Face zijn vanuit de werkruimte bereikbaar; Blender werkt via `pip install bpy`.
- Spoor B (nieuw verhaal, nieuwe Vorgänge of gesprekken) staat stil tot Sam het vrijgeeft. Redactie op bestaande tekst mag.
- Sluit elke chat af met de naam van de volgende fase en een korte prompt die naar dit bestand wijst.

## Nu live (spoor E, 21 dec)
- **E1 keuring**: `KEURING.md` (projectkopie `claude/akte-keuring.md`): de twintig grootste punten, wat opgelost is en wat open staat.
- **E2 regie**: gesprekken spelen in 3D met camera, houding, gebaren en mimiek; opening en elke Akte beginnen met een film.
- **E3 UI „Dinge“**: wat op het scherm staat is een voorwerp, papier of tekst op het beeld.
- **E4 uitrol**: alle vier de Aktes; woning met Poly Haven-meubels, daglicht en de familie met hun eigen gezicht.
- **E5 graphics**: fototexturen met reliëf, contactschaduw, 1180 beeldregels, Wartburg 311 in Akte I, bladerkronen, smeedijzeren balkons, stadsplan opnieuw getekend.

- **E7 kamers, plekken, grens, kaart (22 dec)**: alle binnenruimtes opnieuw ingericht; verre plekken met foto-grond en gevels met lijstwerk; dienstpoorten met slagboom, bord en post aan het eind van de straten; overgang Bornholmer Straße opnieuw gebouwd; West-Berlijn 1961 zonder neon en kermis; stadsplan met getekende gebouwen; wijkkaart van bovenaf als maquette; vegen, dansen en zwaaien als echte opname.

## Bestanden in één blik
- `index.html` laadt `js/game.js` (boot). Staat: `state.js` (`S`, `save`, `SAVE_V`). Beurten: `turn.js`, `clock.js`, `rules.js`, `ending.js`. Missies: `quest.js` (gegevens), `qengine.js` (motor). Schermen: `ui.js`, `dienstbuch.js`, `kartei.js`, `map.js`, `popup.js`, `net.js`.
- Gesprekken: `talk.js` + `talks*.js`; regie: `regie.js` (motor), `regiedata.js` (houdingen, kamers, plekken), `regiescenes.js` (decor), `prolog.js` (films).
- 3D: `world.js` (één closure), `interiors.js`, `assets.js`, `faces.js`, `figs.js`, `light.js`, `look.js`, `facades.js`, `furniture.js`, `merge.js`. Kamers: `kamer.js` (bouwdelen) + `interiors.js` (indeling). Grens: `border.js` (strook), `grens.js` (poorten, borden, slagbomen), `grensplek.js` (waar ze staan). Verre plekken: `kit3d.js` + één bestand per plek. Kaart: `plan.js` + `planart.js` (tekeningen).
- Stijl, in laadvolgorde: `fonts.css` · `style.css` · `ui-v2.css` · `ui-v3.css` · **`ui-ding.css`** (wint altijd; hier aanpassen).

## UI: regels
- Kies per scherm één drager: **boek** (`.dbhead` aanwezig), **map** (`#sheet.folder`), **klembord** (elke andere sheet), **papier** (`#modalCard`), **telefoonblok** (`kind: "call"`), **ruitjesbriefje** (`kind: "note"`).
- Kiezen is aankruisen: `button.ch` / `button.act`. Afsluiten is stempelen: `button.next`; de andere weg is `.next.ghost` (onderstreept). `js/ding.js` houdt de tik 190 ms vast voor kruis of stempel; in tests staat dat uit (aan met `?tick`).
- Lettertypen: `--typed` (Courier Prime, alles wat getikt is), `--hand` (Kalam, alles wat jij schrijft), `--head` (Oswald, alleen stempel, kalender en bord). Getallen op meters zijn turfstreepjes.
- Bovenin: kalender (tik = strookje met de meters), schouderstuk (Kaderakte), `?`. De meters verschijnen vanzelf 5 s als er iets verandert (`hudSlip`).
- Onderin: sleutel of stadsplan, Dienstbuch, horloge (`body[data-part]` draait de wijzers).
- iPad (≥ 700 px breed): alles in blok 10 van `ui-ding.css`; nakijken op 820×1180, 1180×746 (liggend in Safari) en 1024×1300. Er zijn geen oude `min-width: 900px`-regels meer.
- De telefoonbel beslist op één plek: `bell()` in `ui.js` (niet tijdens film, kaartje of titelscherm). Test `bel.mjs`.
- Voorwerpen maken: `tools/ui/` (Blender, `render.py <naam>`, `pack.py`), uitvoer in `assets/ui/ding/`.

## Regie: regels
- Elk gesprek krijgt vanzelf camera en houding. Bijsturen kan per regel in het script met `cam`, `act`, `mood`, `look`, `on`, `enter`, `exit`, `ev`; de tekst blijft gelijk. Eigen decor: `STAGE` (`regiedata.js`) + `BUILD` (`regiescenes.js`). Uit: `?portraits`.
- Films: `FILMS[n]` in `prolog.js`; overgeslagen in tests (`navigator.webdriver`), aan met `?prolog`.
- Meubel neerzetten: `furn(M, naam, { p, r, s, tint, only })` (`assets.js`); nieuw model = regel in `tools/build-ph.mjs` + naam in `PHM`.

## Beweging en geluid: regels (22 dec)
- Lopen, rennen, wachten en praten zijn **echte opnames** (CMU, `tools/build-mocap.py` → `assets/anim/mocap.json`), per figuur omgezet in `anim.js`. Nieuwe opname = regel in `CLIPS` + naam in `VARIANT`. „Tempo 1“ hoort bij `REF` (snelheid in de wijk), dan schuiven de voeten niet. Alleen zitten is nog berekend (`POSES`), omdat de handen de krant moeten vasthouden.
- **Rustig bewegen (wens Sam, 22 dec)**: wachten is een kalme opname (18_08; 111_28 gaf gespreide handen en is niet in gebruik), armen worden naar hun gemiddelde houding gedempt (`demp` in `anim.js`), praten buiten een gesprek is één onderarmgebaar per vijf seconden (`gebaar` in `POSES`). Handen niet boven de borst en onder ±0,8 m/s. In gesprekken (`regie.js`): om de 4,5 tot 8 s een gebaar, romp voor de helft met de opname mee, handen volgen de schouder. Niet weer drukker maken; opname 19_08, 40_10 en 41_10 niet gebruiken (wilde armen).
- In gesprekken en films (`regie.js` `actor`) ligt zo'n opname onder benen en romp; armen, hoofd en gezicht stuurt de regie.
- Buiten geen constante ruis en geen hoge tonen die terugkomen (Sam vond ruis, trambel en trompet irritant).
- Het briefje (`#coach`) blijft klein; de uitleg staat er 6 s (`data-v`). Handschrift is Kalam; letters in gesprekken bewegen niet, behalve bij toon *shake*/*whisper*.

## Beeld: regels
- `photo.js`: `tiled(naam, rx, ry, draai)` voor vlakken met uv, `relief(mat, "plaster" | "roof")` voor muren en daken zonder uv. Nieuwe textuur: `tools/ui/get-tex.py` + `tools/ui/tex-photo.py` → `assets/tex/`, naam in `FILES`.
- Bomen altijd via `crown(r)` (`boom.js`). Contactschaduw en 1180 regels staan uit in tests (geen videokaart); aan met `?hq` of `HQ=1` bij `lib.mjs`.
- Voertuigen, uitgevers en merken: eerst het bouwjaar nakijken, dan per tijdvak wisselen (`c.userData.era`).

- **Kamers** (`kamer.js`): `room(S, { wall | wallTex | wallMat, low, floor, lamp, door … }, M)`, `raam()`, `deur()`, `aan(S, ding, "achter" | "links" | "rechts", plek)`, `stelling()`, `ordners()`, `tafel()`, `klaar(groep)` (samenvoegen per meubel, zo blijft de botsing kloppen). Plekken van figuren staan in `SETS` (`regiedata.js`) en `ROOMS`/`EARS` (`opsroom.js`): daar geen meubels zetten.
- **Foto's die later komen**: `photoMat(naam, rx, ry, { tint, n })` toont eerst een effen kleur en krijgt de foto zodra die er is (`LATE`, `loadLater` na de start). `K.flat(...)` op verre plekken kiest zelf een foto bij de kleur, of geef een naam („street“, „pave“, „grass“, „asph“, „gravel“).
- **Per Akte wisselen** in de omgeving van de Muur: `SUR.onEra.push(ch => …)`.
- **Wijkkaart 3D**: scherptediepte = uniform `mini` in de nabewerking, alleen bij `dCam`.
- Snel ergens kijken: `ubahn._go("bornholm")` zet je op een verre plek, `_ox(plek)` geeft het nulpunt.

## Opdrachten dienen zich aan (22 dec, wens Sam)
- **Nooit vooraf aankondigen**: geen „An appointment“, geen *Skip ahead*, geen rode dag in de agenda, geen rinkelende telefoon voor een gesprek van later. Wat nog moet komen: `notYet(d)`; wat nu echt wacht: `dueQueue()` (`qengine.js`), niet `S.queue`.
- Op het moment zelf: `announce()` (telefoon, kloppen of order), pijl en strook wijzen er meteen heen.
- De klok loopt er vanzelf heen: `timePasses()` als er vandaag verder niets is, `nextDay()` en `endDay()` (*End the day* stopt bij een moment later vandaag), `confirmEnd()` (*End the month* springt eerst naar het volgende vaste moment). Hulp in `clock.js`: `laterToday()`, `nextDated()`.

## Mensen en tutorial: regels (22 dec)
- **Nooit meer een oud hoofd**: figuren in kamers en op portretten gaan via `figure()` (`interiors.js`), in gesprekken via `actor()` (`regie.js`), op straat via `person()` (`world.js`). Alle drie nemen gezicht en kleren uit `castFace` / `dressFor` / `civvies` (`figs.js`): zelfde naam = zelfde gezicht. Een IM of kandidaat krijgt `face: faceP(p)` (`net.js`), dan is hij op straat, in de Treff en op het portret dezelfde. Eigen hoofden tot 45 m van de camera (spaarstand 24 m).
- **Tutorial** = `einweisung.js`: briefjes van je leermeester (`S.leven.tr`) met een rode potloodkring, elk op het moment dat iets voor het eerst voorkomt. Nieuwe les = regel in `LESSONS`. Staat in `S.tut`; start in een nieuw spel (Akte I) of via Help → *Tutorial again*. In tests uit, aan met `?tutorial`.
- **Namen in kamers** staan er 6 s na binnenkomst en 4,5 s na een aanraking (`body.hush`); wat iets van je wil, blijft staan.
- Licht: een heldere dag is echt zonnig (`TOD`, `WX` in `world.js`), beeldgrading in `look.js`, kamerlicht in `light.js`.

## Vaste valkuilen
- Nooit code achter een `//` op dezelfde regel; `node --check` op een `.mjs`-kopie vangt het.
- Meters alleen via `applyE()`; begin van een zijmissie via `dueFrom(d)`; wat de speler start vraagt eerst `engaged()`; `let`-exports alleen via hun setter.
- Wat in de wijk zelf beweegt: `userData.live = true` (anders wordt het samengevoegd). Na 3D-werk `g6.mjs` draaien (budget).
- 1992 (`S.civ`) is een burgerjaar: geen dienst, geen manpower, geen Kessler.

## Testen
1. `AKT=/tmp/akt sh tools/bot/sync.sh`, `cd /tmp/akt/site && python3 -m http.server 8765 &`
2. `sh tools/bot/all.sh [filter]` (alle losse tests, ±1,5 uur; één regel per test, uitvoer in `/tmp/akt-all`). Niets anders zwaars ernaast draaien, dan worden `vl` en `ctl` wankel.
3. Nieuwe test: gebruik `tools/bot/lib.mjs` (`open()`, `game(akte)`, `clear()`). Bot: `INV=1 PLAN=1 DAYS=1 KEEP=1 TEAM=1 node bot/run.mjs <beurten> <akte>`.

## Teststand (22 dec, versie E7)
Gedraaid en ok: `ding`, `g3`, `g4`, `g5`, `g12`, `alex`, `wall`, `frei`, `leven`, `kino`, `nr9`, `net`, `vl`, `ctl`, `cast`, `list`, `shred`, `arc`. `g6`: alles binnen het budget behalve de dienstkamer (113 tekenopdrachten, was 31); die kamers zijn nu ingericht, budget verhoogd naar 170 en daarna niet opnieuw gedraaid. Op wens van Sam gestopt; **niet gedraaid op deze versie**: `street`, `loose`, `home`, `short`, `life2`, `onderzoek`, `apparat`, `wijk`, `fuchs`, `form`, `trip`, `tram`, `mitte`, `plekken`, `trabi`, `west76`, `west87`, `w92`, `uiwalk`, `flow`, `mp`, `q9`, `w4`, `media`, `paper`. Meldt Sam een fout, draai die dan eerst. Verre plekken, kamers en grens zijn wel per plek op beeld bekeken (nagebootste browser, geen echt toestel).

## Volgende fase
**E6 · speeltest op de iPhone**: Sam speelt de eerste tien minuten op zijn eigen toestel (met de nieuwe tutorial: Help → Tutorial again, of een nieuw spel) en meldt wat hapert, te klein is of raar oogt; daarna snelheid, leesbaarheid en geluid bijstellen. Ook nakijken: gaan de kamers en de wijkkaart vloeiend. Daarna **X5 Akte III** (pas als Sam spoor B vrijgeeft) en **L2–L6**.
