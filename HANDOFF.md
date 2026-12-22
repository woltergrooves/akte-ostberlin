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
- Spoor B (nieuw verhaal, nieuwe Vorgänge of gesprekken) staat stil tot Sam het vrijgeeft. Op 22 dec vrijgegeven voor X5 Akte III, W3, Verhaal 3.0 en de Verschlusssachen, daarna weer dicht. Redactie op bestaande tekst mag.
- Sluit elke chat af met de naam van de volgende fase en een korte prompt die naar dit bestand wijst.

## Nu live (spoor E, 21 dec)
- **E1 keuring**: `KEURING.md` (projectkopie `claude/akte-keuring.md`): de twintig grootste punten, wat opgelost is en wat open staat.
- **E2 regie**: gesprekken spelen in 3D met camera, houding, gebaren en mimiek; opening en elke Akte beginnen met een film.
- **E3 UI „Dinge“**: wat op het scherm staat is een voorwerp, papier of tekst op het beeld.
- **E4 uitrol**: alle vier de Aktes; woning met Poly Haven-meubels, daglicht en de familie met hun eigen gezicht.
- **E5 graphics**: fototexturen met reliëf, contactschaduw, 1180 beeldregels, Wartburg 311 in Akte I, bladerkronen, smeedijzeren balkons, stadsplan opnieuw getekend.

- **E7 kamers, plekken, grens, kaart (22 dec)**: alle binnenruimtes opnieuw ingericht; verre plekken met foto-grond en gevels met lijstwerk; dienstpoorten met slagboom, bord en post aan het eind van de straten; overgang Bornholmer Straße opnieuw gebouwd; West-Berlijn 1961 zonder neon en kermis; stadsplan met getekende gebouwen; wijkkaart van bovenaf als maquette; vegen, dansen en zwaaien als echte opname.

- **V1 Het eerste uur (22 dec)**: uit `claude/akte-deepdive.md` (punt 4 en 5). Sleuteldagen, systemen één voor één in Akte I, keuzes in woorden, en één foto op 13 augustus die terugkomt. Zie *V1: regels*.
- **V2 tot en met V5 (22 dec)**: Akte III telt 17 speelmaanden (was 29), keuzes en vijf zijsystemen komen terug in latere gesprekken en in 1992, de hoofdmissies kregen elk een handeling, en er zijn echte geluidsopnames. Regels per fase hieronder. Daarmee is `claude/akte-deepdive.md` af.

## V1: regels
- **Sleuteldagen** (`opening.js`, `DAY`): 13-8, 16-8, 28-10-1961, 3-2, 20-8, 14-9 en 16-9-1962. Daar staat alleen wat bij die dag past: geen Treff, straatklus, zijmissie, behang of „At any time“. Per dagdeel één kaartje met twee keuzes. Nieuwe sleuteldag = regel in `DAY` (alleen dagen die in de kalender van die maand staan).
- **Eén ding tegelijk** (`OPEN` in `opening.js`): vanaf welke datum een systeem in het dagplan mag, met een aanleiding (pop-up zodra de regel in de strook staat). Manpower 18-8, eerste IM 21-8 (`castLate` in `net.js`), straat 24-8, behang 26-8, weekmelding 7-9, ABV 9-9, volkstuin 17-9, vergaderingen 19-9, U-Bahn 1-10, Skat 20-10. Nieuwe regel in het dagplan van Akte I: `gated("naam", rowFn)`.
- **Keuzes in woorden** (`woorden.js`): schrijf in `d:` gewoon „Favour −4“; `modal()`, `sheet()` en de strook maken er woorden van. Het getal staat pas in het resultaat. Uit te zetten via Help → *Consequences*. Kansen in procenten en kosten (MP) staan er nog wel.
- **De foto** (`OPSDEF.crowd61`, stap 2 van `t1`): zoeker uit eigen ogen (`def.eye`), decor van het gesprek (`tableau()` in `regie.js`), jij kiest het onderwerp (`def.subjects`). Uitkomst `S.tunnel.pic61` = window, door, crowd of none; vlaggen `film61out` (camera geopend bij Thomas) en `pic61kept` (achtergehouden). Komt terug in `line61`, `t1rep` en `lunch61`; nog te gebruiken in V3.

## V2: regels (Akte III korter, 22 dec)
- Akte III speelt 17 maanden: 83 mrt · 84 mrt, jun · 85 mrt · 86 sep · 87 mrt, jun, sep, nov · 88 jan, jul · 89 feb, mei, sep, 7 okt, 4 nov, 9 nov.
- De vervallen maanden staan nog in `TURNS` met `skip: true`, zodat beurtnummers in oude saves kloppen. **Nooit `S.t + n`**: gebruik `nextT(t)`, `plusT(t, n)` en `liveGap(a, b)` (`data.js`).
- Een Plan loopt van `first` tot `review` (`reviewT`), in 1983–84 en 1985–86 over twee jaren. `QUOTA` hoort bij het jaar van `first`.
- Een verhuisde scène heeft `was: "oude maand"` (`events.js`, `mole.js`); `MIGRATE[5]` (`state.js`, `SAVE_V` 6) gebruikt dat voor oude saves. Vervallen: frauen, hva, tsjernobyl. Major vanaf 1150 XP, Oberstleutnant vanaf 1800.
- Snel nalopen: `node tools/bot/v2.mjs` (17 s).

## V3: regels (keuzes komen terug, 22 dec)
- 36 keuzes komen later terug als extra regel met `if` in een bestaand gesprek (`talks2.js`, `talks3.js`, `talks92.js`) of als `more` op een kaartje. Nieuwe terugkeer: regel met `if`, volzin, en laat de speler zelf het verband leggen.
- Twee deuren blijven dicht: „I had orders“ bij Thomas in 1992 als je hem zelf in Wenzels rapport liet staan, en „It's all there“ bij het kind als je het in 1977 liet tekenen.
- Vijf zijsystemen in 1992: Skat, Trabant, post openen (Stelle 12), losse eindjes, Kleist. `t` in een gesprek mag nu ook een functie van `S` zijn.
- Alle regels uitrekenen: `node tools/bot/v3.mjs`.

## V4: regels (elke hoofdmissie een handeling, 22 dec)
- Alle nieuwe gegevens staan in `acties.js`: `SEARCH4` + `ROOMS4` (zoeken), `LISTEN4` + `EARS4` (luisteren), `FORMS4` (formulier), `CHORES` (sjouwen, stapsoort `chore`), `OPSDEF4` (foto). Geen nieuwe motor; `quest.js` en `opsroom.js` voegen ze samen.
- De stap staat vóór het gesprek (bij `t2` erna, bij de lantaarn) en kost geen dagdeel (`time: 0`). De uitkomst komt terug als regel met `if` via `found`, `heard`, `filled`, `botched`, `done4`.
- `ROOMS4[..].seed` kiest het behang van het tijdvak: 1 = jaren 50/60, 2 = jaren 70, 0 = jaren 80.
- Een stap erbij in een bestaande Vorgang? Dan een nieuwe `MIGRATE` met de plaats van de stap (zie `MIGRATE[6]`, `SAVE_V` 7).
- Zonder extra handeling gebleven: `ep3` (alleen als de doos thuis staat).
- Nalopen met beeld: `node tools/bot/v4.mjs 1 t2,x5b` (beelden in `/tmp/v4`).

## V5: regels (geluid, 22 dec)
- Opnames (alle CC0, Freesound; tabel in `CREDITS.md`) staan in `assets/snd/`: `los.mp3` (alle losse geluiden achter elkaar) en drie lussen (`kneipe`, `kantoor`, `regen`). Samen ±1 MB; `los.mp3` laadt na de eerste tik, een lus pas als hij nodig is.
- `opname.js` speelt ze: `rec(c, uit, naam, { g, rate, at, lp, i, max })` en `loop(c, uit, naam, volume)`. In `audio.js` vraagt elk geluid eerst de opname (`R1`); is die er niet, dan klinkt het oude berekende geluid.
- Nieuw geluid = bron + regel in `tools/snd/knip.py` (maakt ook `opnamedata.js`), regel in `CREDITS.md`, **en `V` in `sw.js` ophogen als een bestaand mp3-bestand verandert** (de kopie op het toestel blijft anders oud).
- `sfx.house` = huisdeur, `sfx.door` = schuifdeur van trein en tram (berekend). Kroeggeluid per kamer: `PUB` in `music.js`. Binnen hoor je je eigen stappen (hout, of steen in kelder, kerk, trappenhuis en winkel).
- Buiten blijft het stil: alleen stappen, regen als het regent, en de tram als hij vlak langs je rijdt. De telefoon rinkelt één seconde per vier seconden.
- Nalopen: `node tools/bot/v5.mjs`.

## L2: regels (het archief als meta-spel, 22 dec)
- **Het bord** (`archive.js`, titelscherm › *The board*): `TRUTHS` + `END92` = briefjes, gevonden regels getikt, de rest zwartgelakt. `SUMS` = zeven draden die pas verschijnen als waarheden uit meer levens samenkomen; alle zeven = het slotbriefje. Nieuwe waarheid = blok in `TRUTHS` met `get(S)` (sleutel of lijst). Opslag `akte-truths-v1`, los van de save.
- **Vermoedens** (`hunch.js`): `startHunch()` zet bij een nieuw spel gevonden waarheden om in vermoedens (`S.hunch`). Dienstbuch › *Your file* › *Who writes* › *A feeling*: één proef per Akte, half dagdeel, antwoord de maand erna in de post (laatste maand: meteen). Geeft alleen kennis over dit leven. Akte I vanaf 7 september.
- **Slotbeoordeling** (`loopbaan.js`): `careerHTML()` bovenaan het eindscherm; `careers()` = lijst van alle loopbanen (`akte-career-v1`, hoogstens 60) met rang, Akte en einde. `bestRank()` en `bestCh()` lezen daaruit.
- Nalopen: `node tools/bot/l2.mjs` (beelden in `/tmp/l2`).

## L5: regels (gevolgen over jaren, 22 dec)
- `echo.js`: `echo(S, soort, van, tot)` zoekt in de notities van bewoners (`p.log`) wie jij liet oppakken (`jail`), met een waarschuwing liet gaan (`fright`) of stiekem waarschuwde (`saved`). Geen eigen staat, dus het werkt ook in oude saves. **De tekst van die notities daarom niet veranderen** („Arrested“, „Warning interview“, „Named as the culprit“, „Received an anonymous warning call“).
- `ECHO.<naam>()` levert een kant-en-klare gespreksregel; nu in `alex77`, `candles89`, `thomas92`, `own92` en `katrin92`. Nieuwe terugkeer = regel in `ECHO` + plek in een bestaand gesprek.
- 1992: vanaf mei zegt wie zijn kopieën las daar iets over op straat (`readLine`), en in het dagplan staat één sollicitatie (`jobRow`, `S.job92`): vraag negentien opnieuw, en wie het formulier leest, kent je naam.
- Nalopen: `node tools/bot/l5.mjs`.

## L3: regels (ontgrendelen, 22 dec)
- `startform.js`: het nieuwe spel is een formulier. Blad 1 = zwaarte en modus; na één afgerond leven blad 2 (*Fill it in yourself*): startpunt, herkomst, opleider, uitlening, ding van huis, voorwaarden. Wat leeg blijft, loot het spel zoals altijd. `open()` zegt wat er open is.
- **Wat opent wat**: ooit in Akte II of III geweest = daar beginnen (`akte-reach-v1`); hoogste rang ooit Oberleutnant = opleider kiezen, Hauptmann = herkomst kiezen, Major = twee dingen van huis; het aantal levens opent herkomsten (`lock` in `ORIGIN`), uitleningen en dingen. Dit herroept de regel „altijd beginnen in Akte I“ alleen voor wie er al geweest is.
- **Start in Akte II of III** neemt de tunnelnacht, vlaggen en Nr. 9 over uit je laatste leven (`akte-carry-v1`, bewaard in `enterChapter`); `applyCarry()` maakt anders een gewone versie.
- **Dingen van huis** (`relics.js`, `S.relic`): partijboek, stopwatch, Dymo-tang, nummer bij RIAS, spoorwegpas. Eén keer per Akte, knop op de personenkaart onder *From home*, elk met een nadeel. Nieuw ding = blok in `RELICS` + `DO`.
- Twee nieuwe herkomsten (`pow`, `breslau`) in `levendata.js`. Uitlening vanaf de start: `w4Start()` in `posten.js`. Kaderaktes van alle levens: titelscherm › Archive.
- Nalopen: `node tools/bot/l3.mjs`.

## L4: regels (stijlen, gewoontes, IM's, 22 dec)
- `stijl.js` (motor) + `stijldata.js` (teksten). `habit("soort", persoon)` telt per Akte wat je doet; haken in `state.js` (`deed`), `frei.js`, `interior.js`, `qengine.js` en `relics.js`. Nieuwe daad = regel in `W` + één aanroep.
- **Stijl** (`styleOf()`): carrière, beschermer of overloper. Eén kaartje per Akte (`styleDraw`, gaat via de gewone stapel). Aannemen = één manier van werken (`S.stijl.perk`): een zaak sluiten in ruil voor een naam, iemand op papier als IM inschrijven (`p.paper`, telt voor het Plan via `imPlan()`), of de koffer voorbereiden (`S.frei.prep`, +7 per stap).
- **Gewoontes** (`HABITS`): zes patronen die Kessler, Dörre of Fuchs opvallen. Verschijnt als kaartje zodra het scherm vrij is (`habitDue`). Beterschap beloofd en toch weer = Verdenking +8.
- **IM's** (`GIFTS` + `GO`): elk IM brengt iets mee en kost iets, vast per persoon, hoogstens twee keer per maand een bericht. Staat op de informantenkaart achter *Brings*.
- Nalopen: `node tools/bot/l4.mjs`.

## L6: regels (rood potlood, uitdagingen, Daily, 22 dec)
- **Zwaarte** = som van `h` in `MODS` (`meta.js`): negen voorwaarden, samen 12 rode strepen. `heat.js`: wat ze doen (`heatStart`, `heatMonth`, `heatReport`), de zes verzegelde archiefstukken (`SEALED`, echte geschiedenis) en de strepen zelf (`strokes(n)`). Een stuk gaat open als je een leven uitdient (Akte III of verder, niet opgepakt of overgeplaatst) met minstens zoveel strepen.
- **Uitdagingen** (`CHALS`, `S.chal`): niemand arresteren, elk Plan met minstens één verzonnen resultaat, Gezin nooit onder 45. Alleen bij een start in Akte I met verhaal. Gehaald = onderscheiding. Mislukt = bericht in de post, het spel gaat gewoon door.
- **Daily Akte**: na de puzzel een tweede blad met één echt geval (`dailyreal.js`, 26 stuks, elk één keer per 26 dagen). Nieuw geval = regel achteraan, met bron in `BRONNEN.md`. Uitslag en reeks staan in de deeltekst.
- Nalopen: `node tools/bot/l6.mjs`.

## X5 Akte III: regels (22 dec)
- Drie hoofdmomenten (`x5g`, `x5h`, `x5f`) en vijf zetten van Fuchs (`FPLAN[3]` in `fuchsplan.js`, motor `fuchs.js`). Alles in `X5-OPZET.md` → *Stand Akte III*. Alleen zaadjes: geen bevestiging van wie over je schreef.

## W3: regels (22 dec)
- Tien echte gevallen in `js/echt.js` (gegevens): kaartje → handeling → besluit. Nieuw geval = `q()` + twee `c()` + `FORMS_E`/`SEARCH_E`/`LISTEN_E`, een groep in `PILE` (`leven.js`) en het echte jaar in de kroniek (`lexicon.js`). Per leven blijven er 3, 3 en 6 groepen in de la. Test: `tools/bot/w3.mjs`.

## Verhaal 3.0: regels (22 dec)
- **Het hele verhaal is herschreven** met het schrijversteam (Opus 5.6). `VERHAAL-3.md` is de bindende bijbel: kern, draden, canon van de nacht, eerlijke raadsels, schrijfregels. Lees die vóór je een zin verandert; bij tegenspraak wint hij van `WRITERS-ROOM.md` en `HOOFDLIJN-2.md`.
- **De kern**: iedereen vraagt wie er naar jóu keek. De echte vraag is of iemand naar beneden ging. Niemand ging, ongeveer vier minuten lang. Veld acht (de naam van de dode) en veld negen (het uur) op je rapport blijven open tot 1992.
- **Canon van de nacht**: vrijdag 14 op zaterdag 15 september 1962. 23.10 Katrin · 23.20 jij trekt het gordijn dicht tot een handbreed · 23.50 Pohl · 00.20 traplicht, elf seconden (Gerd) · 00.40 Kessler · 01.10 schoten. Rapport getypt op zondag 16 september.
- **De dode krijgt een gezicht vooraf**, in elke save: Wendt (kanarie, `moving61`), Lenz (drie lucifers, `line61`), Ilse Brenner (de tram, `lunch61`/`pool61`), Kalinke (het fluiten, `times62`).
- Nieuw: `js/talksT.js` (scènes tussen de Aktes, `gap62`, `gap77`, `gap89`, gespeeld door `turn.js`), vlaggen `diedOnce62`, `diedMin62`, `diedOpen62`, `nameSaid92`, nr9-sleutels `eight`, `nine`, `field8`, waarheid `name` op het bord (`archive.js`). Bestaande vlaggen en sleutels zijn gebleven; oude saves lopen door.
- `js/abt26.js`: Abteilung 26 aan de telefoon (`can26`, `call26`, `pick26`), aangeroepen vanuit `kartei.js` en `turn.js`.
- **Niets van Verhaal 3.0 en Abt. 26 is gespeeld of getest** (wens Sam: geen tests); alleen syntaxis, knopen en eindes zijn met een script nagelopen.

## Verschlusssachen: regels (22 dec)
- Zeven zijmissies op echte, kurieuze gevallen plus een vitrine in 1992. Gegevens en gesprekken: `js/kuriosa.js` (laadt niets; de spelstand komt via `kurBind` uit `qengine.js`). Spelvormen: `js/kurspel.js`. Stapsoort `k: "play"` met `play: "<naam>"` → `questPlay` in `qengine.js`; uitkomst in `S.kur[naam]`, keuze in `S.kx[missie]`.
- Elke missie: gesprek → één eigen handeling (volume, dansen, kiesschijf, Skat, niet krabben, computerspel, verkleden) → gesprek met een keuze die iets kost. **Geen handeling twee keer gebruiken.**
- Ze zitten in elk leven (niet in `PILE`); daarom blijven er 3, 3 en 6 andere groepen in de la (was 2, 2, 4).
- `kvit` (18-12-1992, na `ep8`) komt alleen als er minstens één geval gedaan is. Kaartjes: `CARD` in `kuriosa.js`; elke uitkomst heeft zijn eigen kaartje. Vlag `nameCase92` = de naam van de dode staat in de vitrine. Regel op het eindscherm: `kurLines()`.
- Stijl: blok 20 in `ui-ding.css` (`.modal.k-kur`). Gesprekken en eindes met een script nagelopen, alle spelvormen op één stilstaand beeld bekeken; **niet uitgespeeld** (wens Sam: geen tests).

## Op de goede dag, en de nieuwe films (22 dec, melding Sam)
- **Niets komt meer standaard op de eerste van de maand.** Verhaalkaartjes met een echte datum: `STORY_ON` in `js/dagen.js` (nieuw kaartje met een datum in de tekst = regel erbij). Losse kaartjes (`q.on`), bijopdrachten (`S.sideD`) en post (`i.on`) spreidt `dateDesk()` in `clock.js` over de werkdagen. Lezen altijd via `mail()` (state.js), `notDue()` (clock.js) en `notYet()` (qengine.js), nooit rechtstreeks uit `S.inbox` of `S.queue`.
- De weekmelding komt aan het eind van de week, vóór het nieuwe kalenderblad, met de datum van die vrijdag of zaterdag.
- **Arrestatie** (`js/raid.js`): bevel vandaag, film en bericht de ochtend erna (`S.raids`). Ook bij een opgeloste zaak en bij overdracht aan HA II. Laatste dag van de maand: vóór de nieuwe maand.
- **9 november** (`js/film89.js`): op de echte plek Bornholmer Straße; het oude filmpje waarin de Muur omviel wordt niet meer gebruikt. Films lopen via `film()` in `prolog.js`; op een verre plek eerst `filmPlace()` (`ubahn.js`). `world.front(gebouw)` geeft voordeur, rijbaan en ramen.
- Bekeken op een paar stilstaande beelden en de kalender van vier maanden uitgelezen; niet uitgespeeld.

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

- **Knoppen klinken zacht (wens Sam, 22 dec)**: `sfx.press` (vinger op papier) voor *Continue* en dergelijke; het echte stempel (`sfx.stamp`) klinkt alleen nog bij een besluit, en zacht. Geen harde klap op iets wat je vaak aantikt.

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

## Teststand fase L (22 dec)
Per fase één korte test, alle ok: `l2`, `l3`, `l4`, `l5`, `l6`. Daarna nog `leven` (ok, aantal kaartjes nu 57), `v2`, `v3`, `arc` en een bot-run over alleen de eerste dagen van Akte I (geen fouten; een run van vier maanden haalde de tijdslimiet niet). Niet gedaan: hele Aktes en de overgang tussen Aktes uitspelen met de nieuwe systemen, balans, echt toestel.

## Teststand (22 dec, versie E7)
Gedraaid en ok: `ding`, `g3`, `g4`, `g5`, `g12`, `alex`, `wall`, `frei`, `leven`, `kino`, `nr9`, `net`, `vl`, `ctl`, `cast`, `list`, `shred`, `arc`. `g6`: alles binnen het budget behalve de dienstkamer (113 tekenopdrachten, was 31); die kamers zijn nu ingericht, budget verhoogd naar 170 en daarna niet opnieuw gedraaid. Op wens van Sam gestopt; **niet gedraaid op deze versie**: `street`, `loose`, `home`, `short`, `life2`, `onderzoek`, `apparat`, `wijk`, `fuchs`, `form`, `trip`, `tram`, `mitte`, `plekken`, `trabi`, `west76`, `west87`, `w92`, `uiwalk`, `flow`, `mp`, `q9`, `w4`, `media`, `paper`. Meldt Sam een fout, draai die dan eerst. Verre plekken, kamers en grens zijn wel per plek op beeld bekeken (nagebootste browser, geen echt toestel).

**V1**: `v1.mjs` ok (raam volledig; menigte en deur alleen het foto- en gespreksdeel), `flow` en `uiwalk 1` ok. Verder op wens van Sam niet getest.

**V2–V5 (22 dec)**: `v2`, `v3`, `v4` en `v5` ok. Niet gedaan: de grote oude testronde, balans van de kortere Akte III, de nieuwe formulierstappen één voor één, en luisteren op een echt toestel (volumes zijn op cijfers en beeld gekozen, niet op het oor).

## Volgende fase
**Verhaal 3.0 staat live** (22 dec). Volgende: **M1 · Naloop**, met als eerste punt het nieuwe verhaal en de zeven Verschlusssachen één keer uitspelen.
**Fase L is klaar** (L1 tot en met L6, 22 dec). Er staat geen nieuwe bouwfase vast.
Voorstel voor de volgende stap: **M1 · Naloop van fase L**. Eerst wat Sam op zijn iPhone en iPad tegenkomt, dan:
1. Balans meten met `tools/bot/balans.mjs`: elke voorwaarde, de zwaarste stand (12 strepen) en de start in Akte II en III.
2. Hoe vaak de gewoontes en de berichten van IM's komen (`stijl.js`): niet te veel post per maand.
3. De oude testronde die sinds E7 openstaat (`sh tools/bot/all.sh`), als Sam dat wil.
4. Een tweede lezer over de nieuwe teksten van L2 tot en met L6 en de 31 echte gevallen.
Blijft gelden: nieuwe Vorgänge, gesprekken en plekken pas als Sam ze vrijgeeft.
**E6 (speeltest) vervalt**: Sam test zelf al doorlopend op zijn iPhone en iPad; niet als fase voorstellen. Wat hij van zijn toestel meldt, gaat voor.
**Namen (wens Sam, 22 dec)**: in het spel heten de tabbladen *Orders* en *Side jobs*, niet Auftrag en Neben. De sleutels in de code (`auftrag`, `neben`) zijn gebleven.
Openstaand: `cast.mjs` liep vast op een time-out; vermoedelijk verwacht die test het eerste IM nog op dag één (nu 21 augustus 1961), niet uitgezocht.
