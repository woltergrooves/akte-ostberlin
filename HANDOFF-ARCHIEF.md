# AKTE: archief van de overdracht (fases tot en met 21 dec 2026)

Alleen opzoeken als je aan een oude fase werkt. De actuele overdracht staat in `HANDOFF.md`.

## Project
- Stasi-simulator in de browser: three.js r160 via importmap, ES-modules, geen build-stap.
- Repo: `woltergrooves/akte-ostberlin`. `main` is altijd speelbaar. Roadmap: `ROADMAP.md` en `BRONNEN.md` in de repo (projectkopieën `claude/akte-roadmap.md`, `claude/akte-bronnen.md`).
- Writers' room: `WRITERS-ROOM.md`, Akte I `AKTE1-WR.md`, Akte II `AKTE2-WR.md`, Akte III `AKTE3-WR.md`, **epiloog `EPILOOG-WR.md`** (projectkopieën `claude/akte-wr-akte1.md`, `-akte2.md`, `-akte3.md`, `-epiloog.md`).
- Richting en regels: `claude/akte-visie.md`, `claude/akte-schrijfbijbel.md`, hoofdlijn Akte I `claude/akte-tunnel-akte1.md`, bronnen `claude/akte-bronnen.md`. Wensen Sam: `claude/akte-hoofdlijn.md`. **Fundament-plan met besluiten Sam: `claude/akte-fundament.md`.** Oud verhaaloverzicht: `claude/akte-verhaal.md`.
- Speelbare versie: **Vercel, alleen de hoofdlink (productie)** https://akte-ostberlin.vercel.app. Project `akte-ostberlin` (id `prj_0t8lqbjU0Qoo5AbMBypBQmhW0OS1`, team `team_9sTfW7elg4plHXQQzq2Vij2Q`), gekoppeld aan de repo. Elke push naar `main` deployt naar productie; geen previews, geen artifacts. `.vercelignore` sluit `tools/` en `.md` uit.
- Na de push met de Vercel-tools (list_deployments) controleren dat productie `READY` is; alleen de hoofdlink geven.
- Doelapparaat: iPhone/iPad Safari.
- **Taal: de game is volledig Engels** (Britse spelling). Alleen Duitse periodetermen en echte citaten blijven Duits. **Geen Duits dat als Nederlands leest.** Code-commentaar mag Nederlands. Met Sam communiceren in het Nederlands.
- Repo moet als bron aan de sessie gekoppeld zijn om te kunnen pushen (`add_repo` met push; clone met `--depth 50 --no-single-branch` om de branches te zien). Geen force-push (wordt geweigerd); alleen fast-forward. Branches (niet `main`) mogen zonder akkoord gepusht worden om werk te bewaren.
- Sam let op zijn gebruikslimiet: kort antwoorden, aan het eind een korte prompt voor de volgende chat. **Noem altijd expliciet wat de volgende fase is** (wens Sam 8 dec).
- **Wens Sam (7 dec)**: zijmissies = echte missies met vaste cast en spel in 3D. **Alles moet historisch kloppen.** Eerst het fundament (fase F, `claude/akte-fundament.md`), daarna Q3 afmaken.

## Parallel werken (vanaf 18 dec, Claude Max)
- Er lopen **sporen** naast elkaar (A Fundament · B Verhaal · C Stad · D Media), hoogstens drie tegelijk. Welke fase per spoor de volgende is: **`SPOREN.md`** (projectkopie `claude/akte-sporen.md`). Regels: `PLAN.md` → *Parallel werken*.
- Kort: eigen branch `<spoor>-<fase>` vanaf de nieuwste `main`; status alleen in je eigen blok van `SPOREN.md`; gedeelde bestanden alleen aanvullen; vóór live `git fetch` + rebase op `origin/main` + tests, dan `--ff-only` na akkoord Sam, één spoor tegelijk live.
- Zegt de prompt geen spoor, vraag dan welk spoor.
- **Wens Sam (21 dec): altijd meteen live.** Een spoorchat zet zijn fase na de tests zelf op `main` (fetch, rebase op `origin/main`, tests, `--ff-only`, push, Vercel READY); niet meer eerst om akkoord vragen.
- **21 dec LIVE · L1 elke run een ander leven** (spoor C): `js/leven.js` + `js/levendata.js`; vragenlijst bij de start (herkomst, opleider, vraag 19), stapel zijmissies en kaartjes per leven, buren die voor een ander berichten, niets terug te draaien. Regels hieronder → *L1*; opzet `L1-OPZET.md` (projectkopie `claude/akte-l1-opzet.md`). **Volgende: C L2 het archief als meta-spel · A en D klaar · B staat stil.**
- **21 dec LIVE · W4 tweede loopbaan** (spoor C): `js/posten.js` + `js/talksW4.js`; Abteilung M of Passkontrolle als maandelijkse dienst, Major Vollmer bij Gunst 0, 9 november aan de slagboom, 1992 en zes eindes. Regels hieronder → *W4*; opzet `W4-OPZET.md`. **Volgende C: L lange adem (of nazorg).**
- **21 dec LIVE · W6c Kino** (spoor D): `js/kino.js` + `js/kinodata.js`; Colosseum (wijk) en Kino International (KMA, vanaf Akte II, paviljoen in `fhain.js`); echte films per maand, gezelschap, film, foyer met geruchten (*Spur der Steine*), 1992 de film zelf; *In the cinemas* in de krant. Regels: nieuwe film = blok in `FILMS` met bestaande beurtsleutels. Details: `W6-OPZET.md` → *Stand W6c*. 
- **21 dec LIVE · W6b de krant** (spoor D): `js/paper.js` + `js/paperdata.js`; ND/BZ op kantoor, BZ/BZ am Abend thuis (krant op de bank), pagina 6 met je eigen werk, *Not in the paper*, knipsels en in 1992 de koektrommel naast Bild/Kurier/BZ. Details: `W6-OPZET.md` → *Stand W6b*. **Volgende D: W6c Kino.**
- **21 dec LIVE · W6d satire en verzamelen** (spoor D): verzonnen tv-programma's, tv in het Café Mosaik met moppen, kioskje op Kollwitzplatz, de la thuis. Details en regels: `W6-OPZET.md` → *Stand W6d*. **Spoor A en D zijn klaar. Volgende: C L lange adem (elke run een ander leven) · B X5 Akte III (staat stil tot Sam het vrijgeeft).**
- **21 dec LIVE · Q9 balans** (spoor A): `js/balance.js` (taaie meters, maand bezinkt, drie moeilijkheden, Kessler dekt je één keer), nieuwe XP-schaal (`SAVE_V` 5), vrije modus *Free service*, balansmeter `tools/bot/balans.mjs`, test `q9.mjs`, vier fouten hersteld. Regels hieronder → *Q9*; details `SPOREN.md`. **Spoor A is klaar.**
- **21 dec LIVE · G6 prestaties** (spoor C): `js/merge.js` + bomen/rook als InstancedMesh + schaduw-LOD; draw calls wijk van boven 3113 → ±1550, te voet 2153 → ±1150; *Graphics: high / low / auto*; test `g6.mjs` met budget. Regels hieronder → *G6*. **G-fase klaar; volgende C: W4 (wacht op Sam, raakt het verhaal).** Volgende A: Q9 · B staat stil.
- **21 dec LIVE · W6a tv en radio thuis** (spoor D, akkoord Sam, samen met G5; `all.sh` 54 tests ok): `js/media.js` + `js/mediadata.js`, gids per tijdvak/weekdag/dagdeel met echte formats, West via `frei.westTune`. Details: `W6-OPZET.md` (projectkopie `claude/akte-w6-opzet.md`) en `SPOREN.md`. **Volgende: A Q9 · C G6 prestaties · D W6b krant · B staat stil.**
- **21 dec LIVE · G5 gevels** (spoor C, akkoord Sam, samen met W6a): `js/facades.js`: Altbau per Akte grauwer met kogelgaten van 1945, afgevallen pleister, afgeslagen stucwerk en roet; Husemannstraße 1984–86 in de steigers en vanaf juni 1987 hersteld; WBS 70 met voegen en loggia's in 3D die verouderen; 1992 graffiti, schotels en steigers. Details hieronder → *G5* en `SPOREN.md`. **Volgende: A Q9 · C G6 prestaties · B staat stil.**
- **20 dec LIVE · G4 eigen figuren** (spoor C, `main` afcab8a, akkoord Sam): `js/figs.js`: Volkspolizist in groen met pet (was een SWAT-model), Polizei Berlin 1992, Briefträger (loopt overdag mee, ook in de schaduwmissie), Pioniere met het juiste Halstuch per tijdvak, FDJ-hemd, eigen hoofden op alle voetgangers en de speler (bewoners vast, haardracht per tijdvak, LOD 24 m), cast in eigen kleding per Akte in scènes en portretten, Pohl en de Volunteers in de straat met hun eigen hoofd. Details hieronder → *G4* en `SPOREN.md`. **Volgende: A Q9 · C G5 gevels · B staat stil.**
- **20 dec LIVE · G3 straatmeubilair en voorwerpen + Frau Kühnel (Mitte)** (spoor C, `main` df4c531, Vercel READY, akkoord Sam vooraf): Poly Haven-modellen (`tools/build-ph.mjs`, `assets/models/ph_*.glb`) + eigen low-poly in `js/furniture.js`; wijk, kantoor en thuis per tijdvak en seizoen. Details hieronder → *G3* en `G3-OPZET.md` (projectkopie `claude/akte-g3-opzet.md`). **Volgende: A Q9 · C G4 · B staat stil.**
- **20 dec LIVE · Q7 koppeling Berlin Metro Life** (spoor A, akkoord Sam vooraf; alleen kant Akte): eindscherm *Berlin, 2026* + save-code (`js/b26.js`, formaat `KOPPELING.md`). Details: `SPOREN.md`. **Volgende: A Q9 balans · C G3 · B staat stil.**
- **20 dec LIVE · G1 + G2 licht en nabewerking** (spoor C, `main` df36447, Vercel READY, akkoord Sam vooraf): de lucht als lichtbron (`light.js`), TL-buis in de dienstkamers en gloeilamp thuis, filmlook per Akte (`look.js`: 1961 koel en hard, 1976 warm en verbleekt, 1983–89 grauw, 1992 helder). Details hieronder → *G1 + G2* en `SPOREN.md`. **Volgende: A Q7 · C G3 · B staat stil.**
- **20 dec LIVE · redactie Q5 + Q6** (spoor A, akkoord Sam vooraf): redacteur + historicus op `frei.js` verwerkt; **eigen hoofden** voor de cast, ouder per Akte (`faces.js`); **stemmen** (gebrabbel per figuur, browserstem voor de vijf hoofdfiguren); **muziek per Akte, omgevingsgeluid, voetstappen, menugeluiden** (`music.js`). Details hieronder → *Q6* en `SPOREN.md`. **Volgende: A Q7 · C G1+G2 (inmiddels live) · B staat stil.**
- **19 dec ochtend LIVE** (alle drie sporen in één chat, akkoord Sam vooraf): A fase Onderzoek (`onderzoek.js`, *Zwei Wahrheiten*), B D3 ronde 2, C plekken met een eigen karakter (`regulars.js`). Details in `SPOREN.md`. Volgende: A Apparaat, B X5-opzet, C W5b.
- **19 dec nacht LIVE** (alle drie sporen na elkaar in één chat, akkoord Sam): A nazorg + Q8 (PWA, lichte stand), B 6c redactie deel 2 (Akte I–III, netwerk, X4e), C eigen Trabant + W5 West-Berlijn (w76, w87, einde *Bahnhof Zoo*). Details per spoor in `SPOREN.md`. Volgende: A ter keuze (voorstel Q5), B D3 ronde 2, C W5b.
- **19 dec avond LIVE · de controleronde** (spoor A, akkoord Sam vooraf; alles mocht, ook ontwerp) **+ het UI-redesign** (CSS-pakket van Sam). Kort: vastloper Treff opgelost (`scene.engaged`), kaartjes van latere afspraken gaan niet meer te vroeg open, kaartjes spelen op hun plek, een tik naast een kaartje breekt niets meer af, gesprekskeuzes schuiven, 1992 is nu echt een burgerjaar (Notebook, geen dienst-UI, geen DDR-mechaniek op straat en binnen), teksten en menu's gelijkgetrokken (maand/dag, *Post*, hulp), redesign onderaan `css/style.css`. Details: `SPOREN.md` → spoor A → *Controleronde*, en hieronder → *Controleronde*. **Volgende: A Q5 · B X5 Akte III · C G1+G2.**
- **19 dec namiddag LIVE** (drie sporen na elkaar in één chat, akkoord Sam vooraf): **A fase Wijk** (`geheugen.js` + `talksG.js`: geheugen per bewoner, de wijk onthoudt, Eingaben over buren, het maandrapport komt terug), **B X5 Akte II** (`fuchs.js`/`fuchsplan.js`: Fuchs handelt zelf als „R. F.“; *The timetable*, *What Kessler keeps*, payoffs Akte I), **C X4f Mitte** (`mitte.js`: Unter den Linden, Palast der Republik). Details in `SPOREN.md`. **Volgende: de controleronde** (wens Sam: alle logica, systemen, states, menu's en UI op samenhang en flow, vóór nieuw werk; open: de bot bleef in Akte II twee keer hangen, zie SPOREN A). Daarna A Q5 · B X5 Akte III · C G1+G2.
- **19 dec middag LIVE**: C W5b (`kreuzberg.js`: de Muur van de westkant; Kreuzberg tijdens de dienstreizen; 1992 vrij naar Zoo en Kreuzberg). Details in `SPOREN.md`. **Volgende: A Wijk (of Q5) · B X5 Akte II · C X4f Mitte (of G1+G2).**
- **19 dec middag LIVE**: B X5 opzet + Akte I (`talksX5.js`: The tanks, The doorbell, Forty-six). Details in `SPOREN.md`, opzet `X5-OPZET.md`.
- **19 dec middag LIVE**: A fase Apparaat (`apparat.js`, collega's, Dienstbesprechung, partij, Der Bericht, Beurteilungen). Details in `SPOREN.md`.
- **19 dec LIVE** (`main` b8d2dce, regie samengevoegd): A-6c (controlechat), B-6c (redactie epiloog), C-6b (X4e tram/S-Bahn, Pankow, Weißensee). Conflicten alleen in `BRONNEN.md` en `css/style.css` (beide blokken gehouden). Details per spoor in `SPOREN.md`.

## Branches (7 dec)
- `main` = F0 + F3 + F4 + F5.1–F5.5 + maandrapport + minikaart + kantoor + zijmissies stapelen, alles live. Vercel READY.
- `fase-F5` = `main` (alles live).
- `fase-side` = `main` (live).
- `fase-traces` en `fase-F56` = in `main` (8 dec, live).
- `fase-25m` = in `main` (8 dec, live, `main` 7105fa8, Vercel READY).
- `fase-D1` = in `main` (9 dec, live, `main` 6b5b319, Vercel READY).
- `fase-WR1` = helemaal in `main` (9 dec avond, `main` 8ed3765, Vercel READY; Akte II, III, epiloog erbij, nog niet geïmporteerd).
- `fase-N9` = in `main` (10 dec, LIVE, `main` a4cd4e9).
- `fase-B1` = in `main` (10 dec, LIVE, `main` 64956ee, Vercel READY): B1a/b/c + dagplan + B2 (Akte II).
- `fase-B3` = in `main` (10 dec, LIVE, `main` 6372056): B3 (Akte III als gesprekken).
- `fase-B3b` = in `main` (10 dec, LIVE): B3b (open punten Akte III).
- `fase-B4` = in `main` (10 dec, LIVE, `main` 0875876, Vercel READY): epiloog 1992.
- `fase-B5` = in `main` (10 dec, LIVE, `main` 3ac666e, Vercel READY): B5a.
- `fase-B5b` = in `main` (10 dec, LIVE, `main` 07306f3, Vercel READY).
- `fase-B5c` = in `main` (10 dec, LIVE, `main` fd9c498, Vercel READY): B5c + B5d.
- `fase-X2` = helemaal in `main` (13 dec, LIVE, `main` 20be32e, Vercel READY): X2a–d.
- `fase-Q34` = in `main` (14 dec, LIVE, `main` 56d3284): Q3a.
- `fase-Q4` = in `main` (15 dec, LIVE, `main` b6a0b33, Vercel READY): Q4a + Q4b.
- `fase-W1` = in `main` (15 dec, LIVE, `main` a323350, Vercel READY): W1a.
- `fase-W1b` = in `main` (15 dec, LIVE, `main` e27e757, Vercel READY): W1b.
- `fase-W1c` = in `main` (16 dec, LIVE, `main` e333cd8, Vercel READY): W1c.
- `fase-D2`: D2a (Akte I) **LIVE** (16 dec, `main` 74ed622, Vercel READY). **D2b + D2c + U1** (hieronder) **LIVE** (16 dec avond, akkoord Sam).
- `fase-X4` = in `main` (16 dec, LIVE, `main` 99840cf): X4a + X4b. Bevat U2 (`fase-D2`) niet.
- `fase-D3` (= `fase-D2` + D3 + fix `v2a`) = in `main` (18 dec, LIVE, `main` 2b1df68, Vercel READY).
- `fase-X4cd` = in `main` (18 dec, LIVE, akkoord Sam): X4c + X4d + documenten.
- `fase-W2a` = in `main` (18 dec, LIVE, `main` b5acd46, Vercel READY): W2a + X3a.
- `fase-W2b` = in `main` (18 dec, LIVE, akkoord Sam): W2b + X3b.
- `fase-X1` = in `main` (9 dec, LIVE, `main` 0e83995, Vercel READY): X1a/b/c (klok, kalender, tijd).
- (eerder) `fase-WR1` deel Akte I in `main` (9 dec, `main` 9ef14bc): writers' room Akte I, **alle twaalf momenten** (opzet `AKTE1-WR.md`, scripts `js/talks1.js` 1961 + 1962, nog niet geïmporteerd, dus niets zichtbaar in het spel). Verder werken op `fase-WR1`.

## Bestanden (na de split)
- `index.html` laadt `js/game.js`. `css/style.css` (huisstijl DDR × PS2). Geen emoji's.
- Gegevens: `js/data.js`, `js/events.js`, `js/lexicon.js`, `js/quest.js` (QUESTS, QEV, PLACES, LISTEN, SHADOW, NIGHT, TAPES, …), `js/mole.js`, `js/rpg.js`, `js/life.js`, `js/spots.js`.
- Spel (was één game.js van 2450 regels):
  - `state.js`: `S`, `world`, constanten (SAVE, QUOTA, CODES, ENDINGS), helpers (`$`, `esc`, `P`, `rand`, `clamp`, …), RPG-helpers, prikbord-logica, eigen dossier, `A` (helpers voor life/spots), `SAVE_V`/`MIGRATE`/`save()`/`load()`.
  - `turn.js`: `enterChapter`, `interlude`, `newGame`, `startTurn`, satire, `envFor`, `briefing`, maandtikken (IM, bugs, taps, vluchten).
  - `rules.js`: onderzoeken, gebeurtenissen (`applyE`, `openEvent`, `chooseEvent`), shredder 1989, `ACT` (acties), `accuse`, `endTurn`, `teaser`, `advance`, `review`.
  - `ending.js`: `finish`. `qengine.js`: quest-motor + stap-spellen (listen/search/tapes/drop/shadow/night) + F3 (beurtmodel, maandrapport, teams). `dienstbuch.js`: Dienstbuch + F1/F2-gids (`guideTop`, `HELP`, `updateCoach`, `coachStep`, intro).
  - `ui.js`: `refresh`, sheet/modal/toast, persoon/gebouw, `setMode`, `showTitle`, view-keuze, `confirmEnd`. `kartei.js`: kartotheek, inbox, zaak, gezin, kalender, telefoon, Kaderakte. `wijk.js`: wandelaars, praten, verhoor. `interior.js`: binnenruimtes, Treff, kantoor (prikbord, kistje, radio, krant), handboek. `map.js`: spots, stadsplan, minikaart, route.
  - `game.js`: alleen imports, mol-scènes in STORY, `boot()`.
- **Regel voor gedeelde staat**: `let`-variabelen zijn live exports; lezen mag overal, **toewijzen alleen via de setter** in de eigen module: `setS`, `setWorld`, `setEvCtx` (state), `setWalkTurn` (ui), `setIX` (interior), `setWayP` (map). Nieuwe functie: in de juiste module zetten, exporteren, en importeren waar nodig (cirkelimports zijn ok, zolang er geen bovenste-niveau-code is die bij het laden functies uit andere modules aanroept).
- `js/world.js` (1727, één `createWorld`-closure met ±100 gedeelde variabelen) is **bewust niet gesplitst**. Nieuwe 3D-missiecode in F5 in een eigen module (zoals `hands.js`, `anim.js`) met een klein ctx-object.
- `js/walk.js`, overige 3D-modules. `assets/models/`: 19 `.glb`. `cd tools && npm i` eerst.

## Quest-motor (Q0, uitgebreid in Q2/F2/F3)
- Vorgang: `id, kind main|side, line, from, title, dienst, tease, start, cond(S), story, steps[]`, `once` (F3: datumgebonden, loopt niet door).
- Stapsoorten: `story`, `go`, `talk`, `card` (`office`), `listen`, `search`, `night`, `shadow`, `drop`, `tapes`. `opt`, `auto`, `help`, `phone`, `tap`, `hk`. `A.qEnd(id)` sluit een Vorgang na een „nee“.
- State: `S.quests[id] = {s, t, done, lapsed, short}`, `S.track`, `S.qAuto`, `S.tunnel`, `S.own`, `S.helpSeen`, `S.v` (saveversie), `S.mlog` (gesloten deze maand), `S.lapsedNow`.

## F3 (live)
- Alle F3-functies in `qengine.js`: `SIDE_MONTHS`, `TEAM_K`, `mainsInPlan`, `briefOrders`, `questTeam`, `monthReport`. `repDone` in `rules.js` (`endTurn`). `SAVE_V` 2, `MIGRATE[1]` = maandlog + Plan ophogen met de hoofdmissies van de rest van het jaar.
- Maand = briefing → vrij spelen → maandrapport. Briefing toont *This month* en opent het Dienstbuch.
- Zijmissies lopen door binnen dezelfde Akte, hoogstens 3 maanden; `once` op canary, t5a, vol5, vol6. Sluiten zichtbaar (briefing, Dienstbuch „closed without result“, Service record).
- Maandrapport: per gesloten Vorgang *Report it* / *Leave it out*; Plan = basis + hoofdmissies van het jaar; *Round up the figures*.
- Manpower: *Send a team · 1 MP* bij luister- en schaduwstappen (Abteilung VIII, geen XP, schaduwen 30% kwijt). Bot-optie `TEAM=1` werkt.

## F4 (live)
- Dienstbuch = hub, alles in `dienstbuch.js`: tabs `auftrag` · `neben` (+ ingeklapt *Erledigt*) · `akten` (sub `people`/`case`/`mol`) · `post` · `akte` (sub `own`/`targets`/`family`; *Kaderakte* opent de overlay). `openDienstbuch(tab, sub)`; `sheetTop()` in `ui.js` voorkomt dubbele stapel.
- Views uit `kartei.js` renderen in `.dbbody`; tab-handlers zitten op `.dbhead` (geen botsing met de data-attributen van de views).
- Kantoor-hotspots in `game.js` (`onOffice`) openen het juiste tabblad. Nav heeft 4 knoppen (Card index weg). Hulptekst (`showHelp`) noemt de hub.
- Test: bot Akte I (30), II, III tot het einde zonder fouten; plus `/tmp/f4t/hub.mjs`-achtige rooktest (alle tabs/subtabs + hotspots op 390×844).

## Werkwijze
1. Repo clonen (`add_repo` push), juiste branch.
2. Testen: `sh tools/bot/sync.sh`, dan `cd /tmp/akt/site && python3 -m http.server 8765 &`, dan `cd tools && node bot/run.mjs <beurten> [akte]` met env `KEEP=1`, `TEAM=1`, `SKIPSIDE=1`. Akte I/II/III parallel op de achtergrond naar bestanden (±15 min). De bot meldt `STUCK`/`MODAL STUCK`.
3. Commit, `--ff-only` in `main`, push (`-c push.negotiate=true`) — **eerst Sam om akkoord vragen**. ROADMAP en dit bestand bijwerken (repo `HANDOFF.md` en projectdoc gelijk houden).
4. Vercel `READY` controleren, alleen de hoofdlink.
5. Schrijven volgens de schrijfbijbel: opzet → tekst → redactie → historicus-pass (aparte agent) → bouwen.

## Writers' room-team (wens Sam 9 dec)
- Zeven agents in `.claude/agents/` (model sonnet, alleen Read; historicus ook WebSearch/WebFetch): `ak-dramaturg` (structuur, spanning, sporen, bogen), `ak-dialoog` (subtekst, stemmen), `ak-satire` (systeem-absurdisme), `ak-humor` (karakterhumor, timing), `ak-historicus` (feiten, bronnen), `ak-gamewriter` (keuzes met invloed, mobiel, scriptformaat), `ak-redacteur` (cold read, Brits Engels, lengte, schrappen).
- **Voorkennis**: elke agent leest alleen `WRITERS-ROOM.md` (canon, cast, stemmen, regels, scriptformaat) en de scène die hij krijgt; geen eigen zoektocht door de repo. Noten ≤ ±250 woorden met concrete vervangregels. Zo blijft het goedkoop. Canon gewijzigd → `WRITERS-ROOM.md` bijwerken.
- Rondes: showrunner (hoofd-Claude) schrijft opzet + script → ronde 1 parallel: dramaturg, dialoog, satire, humor, gamewriter → showrunner verwerkt → ronde 2: redacteur, dan historicus → bouwen. Voor een kleine scène alleen dialoog + redacteur + historicus.
- Staan de agent-types niet in de lijst van de sessie (repo niet geladen): `general-purpose` starten met de tekst van het agent-bestand als opdracht.

## Status (klaar)
- Fase 1 t/m 5g-2, R1–R5, visie-fase. Q0–Q2. F1. Q3-WIP (live). F2 + F2b (live).
- **F0 live** (7 dec, `main` 8001ded, Vercel READY).
- **F3 live** (7 dec, `main` 8b9bc57, Vercel READY).
- **F4 live** (7 dec, `main` c4a784b, Vercel READY).

## F5.1 (LIVE 7 dec, `main` 4f0145e)
- Aannames (vragen kwamen leeg terug): **eerste poging telt** (*Give up* = lost), ***Simple missions* blijft** (knop in het hulpscherm).
- `world.opsCtx()` + `opsTicks` in `world.js`; `js/ops.js` (`ops3D`, `hasOp`, `createOps` → `run/active/cheat/state`, `ROUTES`); `wardrobe.wear()`; `qengine.opsFor/opsNow`; HUD `#ops` in `style.css` (verbergt `#hud`, `#nav`, `#coach`, `#act`, `#viewBtn`, `#mini` via `body.ops`).
- Schaduwen: alleen `postman` heeft een route; `kid`/`fuchs`/`vols` vallen terug op het kaartje.
- Getest: bot I/II/III tot het einde zonder fouten; `node tools/bot/ops.mjs` (390×844, piloot) → *Unseen*, *Give up* → *Lost*, geen fouten; terugvalkaartje zonder force-vlag.

## F5.2 (LIVE 7 dec, `main` 8c29907)
- Afgeven in 3D voor `spandau` en `vol3b` (Kollwitzplatz); `vol4b` blijft kaartje. Hond los (Lotte II haalt de koffie) en aan de lijn (`lead`, voor *Cocci*, nog geen missie). Details: `F5-OPZET.md` → *Stand F5.2*.
- Wereld: `PL.pose`/`PL.y` in `world.js`, `sit`-clip, plein met poortjes + banken + prullenbakken (`landmarks.js`), `wardrobe.js` `HELD` (parcel/packet/jar/paper).
- Getest: bot I/II/III (40 beurten, KEEP+TEAM) tot het einde zonder fouten; `ops.mjs` postman → *Unseen*, spandau en vol3b → kaartje, lead → win; *Give up* netjes.

## F5.3–F5.5 + maandrapport (LIVE 7 dec, `main` 4f0ad63)
- **Afluisteren** (alle vier LISTEN) en **zoeken** (alle negen SEARCH) binnen in eerste persoon: `js/opsroom.js` (`EARS`, `ROOMS`, `listen`, `search`). Geheime huiszoeking: foto eerst, alles terugleggen, sporen → `S.tunnel.traces[find]` (+ toast; echt gevolg in missies nog schrijven).
- **Opmeten/foto**: `js/opsmeasure.js` (`measure`, `photo`), nog geen missie.
- Wereld: `world.opsCtx()` + `M`, `room`, `roomLive`, `enterRoom`, `leaveRoom`, `roomStart`, `roomCols`, `fp`, `ground`; ops-ticks ook binnen. `interiors.js`: kind `op` (`OPROOM`, `PROP`), `figure` geëxporteerd. Details: `F5-OPZET.md` → *Stand F5.3–F5.5*.
- **Maandrapport** (wens Sam): keuze per Vorgang was wel los, maar niet zichtbaar; nu ■/□ + donkere knop, in-place (scrollstand blijft), teller „n of m to be reported“, en per Vorgang een samenvatting: opdracht (`dienst`) + wat je deed (`S.quests[id].log`, via `qNote`: keuzes in kaartjes, afluisteren, zoeken, schaduwen).
- Getest: bot I/II/III (40 beurten, KEEP+TEAM) zonder fouten; `ops.mjs` alle listen:/search:-finds + measure + photo → klaar, *Give up* netjes, geen fouten; maandrapport-test met 3 Vorgänge (alle drie los te kiezen).

## Kantoor afgewerkt (LIVE 7 dec, akkoord Sam)
- **Raam = echt uitzicht**: `winTick` in `world.js` rendert de wijk (`D`) vanaf de Kreisdienststelle (`bGroups.mfs`, kant met de meeste open ruimte, 6,2 m hoog) om de 1,5 s naar `winRT`; alleen in het kantoor. Getekende stad (`cityTex/cityOld`) blijft als terugval.
- Muren Raufaser (lichtgeel, vergeeld), lambrisering met planken + afdeklijst, plinten, schilderijlijst, kroonlijst; dagkanten + terrazzo-vensterbank + stores; gietijzeren radiator; opaalglazen plafondlamp; elektrische wandklok (echte tijd); Polstertür (kunstleer met knopen) met kozijn; wimpel *Kollektiv der sozialistischen Arbeit*; kapstok met jas en hoed.
- Getest: schermafdrukken 1961/1983, bot Akte I 12 beurten zonder fouten.

## Minikaart herzien (LIVE 7 dec, wens Sam)
- `map.js` `miniTick`: afgeronde vierkante kaart (136 px) net onder de HUD (positie gemeten), kijkrichting boven (zacht gevolgd), jij als rode pijl in het midden, noorden als bolletje op de rand. Doel = route (*Walk there*) of anders `trackedPlace()` (gevolgde Vorgang), met randpijl en strook „naam · afstand m“. Strook met de straat waar je loopt (`streetAt`). Knop +/− (3 zoomstanden), tik = stadsplan (`openPlan`). Verborgen tijdens 3D-acties.

## Zijmissies stapelen (LIVE 7 dec, akkoord Sam)
- Wens: tijdsprongen te groot voor het aantal missies; je was alleen nog bezig met missies omdat ze verliepen. Nu zoals in andere games: zijmissies stapelen op.
- `questsStart` (`qengine.js`): zijmissies zonder `once` blijven open tot het eind van hun Akte (geen 3-maandengrens meer); bij een nieuwe Akte gaan ze „to the archive unfinished“, tenzij `carry: true` (voor een zijmissie die ook in de volgende Akte past; nog geen enkele). `once` (canary, t5a, vol5, vol6) en hoofdmissies sluiten na hun maand zoals voorheen.
- Hoogstens `SIDE_NEW` = 2 nieuwe flexibele zijmissies per maand; de rest wacht in `S.sideWait` (briefing: „… on Kessler's desk, comes to you next month“). Een vervolg waarvan de `cond` nog niet klopt (eerste deel nog open), wacht ook, binnen de Akte. In de laatste maand van een Akte komt alles wat wacht erbij.
- Getest: bot I/II/III 40 beurten zonder fouten; alleen de datumgebonden `vol5`/`vol6` (en in Akte I twee `once`) sloten zonder resultaat.
- `carry` bewust nergens aan (besluit 7 dec): alle bestaande zijmissies hangen aan hun jaar (brief van 1962, bananen 1976, flat leeg sinds 1975, verhaalscènes van HA XX). Tussen de Aktes zitten 14 en 6 jaar; doorlopen breekt de geschiedenis. Alternatief: bij de Akte-overgang per onafgemaakte zijmissie één regel „what became of it“ in het tussenstuk (schrijven + historicus-pass).
- Briefing: open zijmissies als „Waiting“ (max. 3, daarna „…and n more, none of them has a deadline“). Maandrapport: fate-tekst „No deadline“ / „Last month of this Akte“.

## Sporen bij huiszoeking (LIVE 8 dec, `main` ab7d7e8, akkoord Sam)
- Kaartveld `trace: { find, e, more }` in `QEV` (quest.js); `evView` (rules.js) voegt bij `S.tunnel.traces[find]` de regel toe en telt `e` op bij elke keuze (chips tonen het).
- Zes kaartjes: t5 (Thomas, fam −3), u2 (Kessler, g −2 d +2), vol2c (Kaufhalle, bu −2), brandt (d +2), v2 (archivaris, fu +5 d +2), v4 (Katrin, fam −3). Historicus-pass: alles ok.
- Getest: evView met/zonder sporen, geen fouten; bot I/II/III 40 beurten.

## F5.6 formulier + *Cocci* (LIVE 8 dec, `main` ae88352, akkoord Sam)
- `js/opsform.js` (`form(def, done)`): protocol als modal, klok plakt bovenaan, velden als chips, droge terechtwijzing per fout veld; *In order / Corrections required / Returned / Late*. `FORMS` in `quest.js`, stap `k: "form"` → `qengine.questForm` (Gunst/XP, `S.tunnel.forms`, regel in het maandrapport). Hulpregel `form` in `dienstbuch.js`.
- *A dog named Cocci* (III · 1985-mrt, `once`, lijn *State border*): kopie PKE Bornholmer Straße → Reinschrift (8 velden, 14.30–15.00) → Kessler en de foto-opmerking (3 keuzes). Bron: BArch, MfS, HA VI, Nr. 1594; historicus-pass gedaan en verwerkt (Stv. Operativ PKE, protocollen bij 13.29, geen claims over wat op de foto's staat). Geen `lead`/`photo`: speler was er niet bij, Bornholmer ligt buiten de wijk.
- Getest: `tools/bot/form.mjs` (right/wrong/late, 390×844, geen fouten); bot I/II/III 40 beurten zonder fouten; `TRACK=cocci` Akte III: cocci klaar.

## Hoofdlijn 2.0 (8 dec, wens Sam)
- Sam: de hoofdmissie heeft te weinig diepgang; er moet een echte rode draad en een doel komen, op het niveau van een DDR-meesterwerk. Missies moeten **echte gesprekken** hebben, visueel zoals *Hotline Miami* maar in DDR-stijl, in plaats van lopen en op één knop tikken.
- Voorstel in `HOOFDLIJN-2.md` (projectkopie `claude/akte-hoofdlijn-2.md`): één nacht, één doos (1977/0412), één vraag (wie keek er naar jou?). Doel van de speler: houd het verhaal van nr. 9 in je eigen handen. Dienstbuch-tab „Nr. 9“ met vijf versies. Bogen voor Thomas, Katrin, Kessler, Fuchs, Gerd, het kind en Pohl. Elke Akte heeft één vraag, een midden en een climax; epiloog 1992 in de leeszaal. Elk hoofdmoment: aankomen → gesprek → handeling → gevolg. Gespreksmotor met portretten, bewegende tekst in kleuren per figuur, keuzes, een klok en *Notieren*.
- **Besluiten Sam (8 dec)**: volgorde zoals hieronder; gesprekskeuzes moeten echte invloed hebben (zie *Keuzes met invloed*); portretten PS2-low-poly 3D. Kern uitgelegd. **Bevestigd**: Thomas' uitreis 1984, Gethsemanekirche 1989, speelbare epiloog 1992, tab „Nr. 9“.

## D1 · gespreksmotor (LIVE 9 dec, `main` 6b5b319, akkoord Sam)
- `js/talk.js`: `talk(script, { ctx, done(key, eSum, said) })`, getoond in `#modal` met kind `talk` (alles wat op een open modal wacht, wacht ook hierop; de bot klikt `#nx` en `.ch`). Portretten: eigen kleine WebGLRenderer (120×150, pixelated), figuur uit `interiors.figure`, gecachet als dataURL, daarna weggegooid. Stijl per figuur in `STYLE` (kleur, beweging restless/sway/wave, tik-Hz, tempo; Pohl typemachineletter, Katrin klein). Tonen `calm/shake/whisper/cut` (cut = schok + stempel). Pauzes na leestekens. Klok → `silent`-knoop (zwijgen telt). Werkwoorden `VERB` (Notieren, Nachfragen, Schweigen, Drohen, Lügen, Melden). Regel met `note` → knop *Notieren* → `S.notes`; optie `bond` → `S.bond`; optie `e` telt op bij de eindkeuze.
- Scripts in `js/talks.js` (`TALKS`): knopen met `lines`, `opts`, `clock`, `silent`, `go`, `end`; `if: S => …` op regels en opties. `end` = `key` van een keuze in het kaartje; het kaartje (`talk: "<id>"` in events.js/quest.js) draagt de gevolgen en het resultaatkaartje. Hook in `rules.js` `openEvent`.
- Proefscènes: `midnight61` (thomas61: stay/rep/tried) en `lamp61` (t2gerd: take/no). Notebook in Dienstbuch *Your file › Notebook* (verschijnt zodra er iets genoteerd is). `tick()` in `audio.js`.
- Historicus-pass: verwerkt (diploma-regel, leugen „Christmas passes, both ways“). „Eight months“ bleef (mild maar mogelijk; Thomas moet vóór de tunnel vrij zijn); `hongarije` zei „eighteen“ en is gelijkgetrokken. Bron in `BRONNEN.md`.
- Test: `tools/bot/talk.mjs [pad]` (390×844, schermafdrukken in /tmp/d1, alle drie paden, geen fouten); `sync.sh` exporteert nu ook `openEvent`. Bot I/II/III 30/40 beurten.
- Nog niet: rolwendingen (`ROLE_TWIST`) voegen bij een gesprek geen keuzes toe; geen eigen 3D-achtergrond per scène (het gesprek ligt over wat er net te zien is).

## Writers' room Akte I, deel 1 (9 dec, branch `fase-WR1`)
- `AKTE1-WR.md` (projectkopie `claude/akte-wr-akte1.md`): vraag/doel/climax, **twaalf momenten** (2 per maand, vraagt X1), de nacht met alle vier de kandidaten als getuigen (Katrin 23.10, Pohl 23.50, Gerd 00.20, Kessler 00.40, evt. Frau Riedel), sporen per kandidaat incl. typemachineproeven (scheve „e“ alleen bij de echte schrijver; Gerd typt niet), ontwerp tab **„Nr. 9“** (`S.nr9`, veld `nr9:{p,k,t}`), nieuwe scriptvelden (`ends`, `nr9`).
- `js/talks1.js` (`TALKS1`): `line61`, `lunch61`, `moving61`, `hufeisen61`, `pool61` (momenten 1, 2, 4, 5, 6). Ronde 1 (5 agents), redacteur en historicus verwerkt; bronnen in `BRONNEN.md`. Moment 3 = bestaande `midnight61`/`lamp61`.
- Agents draaien als `general-purpose` (sonnet) met „lees `.claude/agents/ak-*.md` en volg dat“; kost ±80k tokens per agent.

## Writers' room Akte I, deel 2 (9 dec, branch `fase-WR1`)
- `js/talks1.js` 1962: `gerd62`, `wedding62` (za 3 feb), `padlock62`, `times62`, `night62k`/`night62p`/`night62x`, `stairs62`, `report62`. Ronde 1 (5 agents), redacteur en historicus verwerkt; bronnen in `BRONNEN.md`. Samenvatting en open bouwpunten: `AKTE1-WR.md` → *Status*.
- Nieuw veld `wit` (getuige van de nacht) in `ends`; Gerd komt via het licht om 00.20 op de lijst. Rapportversie via vlaggen `rep62t`/`rep62f`.
- Agent-types `ak-*` staan in de sessielijst zodra de repo met `register_repo_root` is geregistreerd; anders `general-purpose` met het agent-bestand. Kosten: ±70–85k tokens per agent in ronde 1, redacteur ±30k, historicus ±50k.

## Writers' room Akte II (9 dec, branch `fase-WR1`)
- `AKTE2-WR.md` (projectkopie `claude/akte-wr-akte2.md`): vraag „What have you done?“, doel, midden *Turbine*, climax Alexanderplatz 7-10-1977, haak doos 1977/0412 + Fuchs; **twaalf momenten** (2 per maand, X1); **de foto's** (envelop 17.9.62 in Kessler's la: jij aan het raam van flat 3, van de straat genomen; scheve „e“ op de envelop tenzij Gerd); sporen per kandidaat in Akte II; Nr. 9 in Akte II.
- `js/talks2.js` (`TALKS2`), 1976: `counter76`, `iron76`, `drawer76`, `spandau76`, `list76`, `tenth76` (momenten 1–6). **Deel 2 (9 dec)**: `turbine76`, `wiring76`, `bench77`, `pohl77`, `alex77`, `box77` (7–12). **Akte II compleet.** Ronde 1 (5 agents), redacteur en historicus verwerkt; bronnen in `BRONNEN.md`. Details: `AKTE2-WR.md` → *Status*.
- Agent-types `ak-*` werken na `register_repo_root` direct (redacteur ±40k, historicus ±50k, ronde 1 ±70–80k per agent).

## Writers' room Akte III (9 dec, branch `fase-WR1`)
- `AKTE3-WR.md` (projectkopie `claude/akte-wr-akte3.md`): vraag „Who is watching you?“, doel (Fuchs overleven, de schrijver vinden), **veertien momenten** in acht maanden (twee climaxen), **IM „Fenster“**: de derde doorslag van 16.9.62 op het opdrachtblad van OPK „Assel“ (moment 9); proeven naast elkaar: Erika (2), Optima (6), Olympia (7), alle drie schoon = Gerd. Jens' detail in moment 2 hoort bij de getuige-schrijver.
- `js/talks3.js` (`TALKS3`), deel 1: `return83`, `drawing83`, `exit84`, `thesis84`, `chair87`, `debt87`, `socket88` (momenten 1–7). **Deel 2 (9 dec)**: `fuse88`, `liebig88` (midden, de doorslag), `sister88`, `tally89`, `candles89` (climax 1), `shred89`, `door89` (climax 2, vier varianten, optie *Say the name.* met `S.own.guess`). **Akte III compleet.** Ronde 1, redacteur en historicus verwerkt; bronnen in `BRONNEN.md`. Details: `AKTE3-WR.md` → *Status*.

## Writers' room epiloog 1992 (9 dec, branch `fase-WR1`)
- `EPILOOG-WR.md` (projectkopie `claude/akte-wr-epiloog.md`): vraag „What do you tell them?“, **acht momenten** in vijf maanden van 1992; eindes per figuur in `S.tunnel.e92` = `{thomas, kid, katrin, kessler}` → `forgave`/`not`/`never`, plus `writer` (`kind`/`ask`/`quiet`) en `told92` (`all`/`yours`/`read`/`later`, Jens).
- `js/talks92.js` (`TALKS92`): `form92` (aanvraag, `own92`), `thomas92` (midden), `kid92`, `katrin92`, `fuchs92`, `own92` (de leeszaal, het briefje „Fenster“), `kessler92`, `writer92` (climax + Jens). Ronde 1, redacteur en historicus verwerkt; bronnen in `BRONNEN.md`. **Writers' room compleet (I, II, III, epiloog).**
- Formaatregel (nu in `WRITERS-ROOM.md`): `fx` alleen op `ends`; keuzes onderweg = `flag` op de optie.
- Open voor de bouw: eindscherm uit `e92`/`told92` (vervangt `fam`/`own` in `ending.js`), geen „Normannenstraße“ en geen „puzzlers“ in 1992, decknaam overal „Fenster“, `FORMS.antrag92`, figuur Jens.
- Agent-types `ak-*` stonden deze keer niet in de lijst (ook niet na `register_repo_root`); `general-purpose` + sonnet + „lees `.claude/agents/ak-*.md`“ werkt. Kosten: ronde 1 ±80k per agent, redacteur ±90k, historicus ±120k.

## X1 · opzet (9 dec, branch `fase-X1`)
- `X1-OPZET.md` (projectkopie `claude/akte-x1-opzet.md`): maand = briefing → 6–8 dagen die ertoe doen → maandrapport. Kalender met echte datum + dagdeel (`morning/day/evening/night`), springen van dag naar dag. **MP blijft** (anderen), **tijd** is nieuw (jijzelf). Nacht kost de volgende ochtend. Weekend per tijdvak (1961–62 zaterdag werkdag; vijfdaagse week vanaf 1967; historicus controleert). `envFor()` volgt de klok. Vrije avond thuis = keuze (3D thuis bij W).
- Code-plan: nieuwe module `js/clock.js` (`monthDays`, `spendTime`, `nextPart`, `nextDay`), `S.day`/`S.days`, quest-velden `on`/`part`, stap-veld `time`, knop *End the day*, `SAVE_V` 3 + `MIGRATE[2]`, bot `TIME=0`.
- Bouwvolgorde: **X1a** klok + kalender (HUD, agenda-strook in de briefing, *End the day*, migratie) → **X1b** wereld volgt de klok (weer per dag, nacht, weekend, historicus) → **X1c** afspraken op data (`on`/`part`, stappen kosten tijd, „Days left unused“).

## X1a–c · dagen in de maand (LIVE 9 dec, `main` 0e83995, akkoord Sam)
- `js/clock.js` (zie `X1-OPZET.md` → *Stand X1a–c*): `S.days` (6–8 dagen die ertoe doen: vaste momenten, feestdagen, `HOL_T`, aangevuld), `S.day = { i, part, act, duty, tired, over }`. Gebouwd in `startTurn()` na `questsStart()`. `SAVE_V` 3, `MIGRATE[2]`.
- HUD-datum = `clockLabel()`; nav-knop `#navEnd` = `endDay` (*End the day*, keuze avond thuis Gezin +2 / laat op kantoor Gunst +1 Gezin −1; laatste dag = *End the month* via `confirmEnd`). Briefing: `agendaHTML()`. `envFor()`: dagdeel uit de klok, weer per dag. Voorbijgangers per dag/dagdeel (`wKey` in `ui.js`).
- Tijd: `qAdvance(id, quiet, opt)` → `stepTime` (story/go 0, nacht = `spendNight`, team 0, anders `st.time ?? 1`); `questDo` → `questJump` (Vorgang met `on`/`part`: de dag springt erheen). Vrije dag + dienst = `dutyCheck` (Gunst +1, Gezin −2). Feierabend-plek: één per dag, op werkdagen pas 's avonds, kost een dagdeel.
- Na het laatste dagdeel van de laatste dag: `S.day.over`; niets blokkeert (hoofdmissies kun je nog afmaken).
- t6 (Kellerassel) is nu vrijdagnacht (14-9-62, Tunnel 29); tekst aangepast.
- Test: `/tmp/x1t.mjs`-achtig (spendTime, nacht, sprong, End the day, migratie v2→v3, geen fouten); bot I/II/III 40 beurten met `DAYS=1 KEEP=1 TEAM=1 SKIPSIDE=1`; `TIME=0` Akte I.

## N9 · tabblad „Nr. 9“ + scriptvelden (9 dec, branch `fase-N9`)
- `talk.js`: `NR9_P`, `nr9()` (lui: `S.nr9 = { you, thomas, child, kessler, fuchs, fifth, wit }`, geen saveversie nodig), `nr9Add({p,k,t}, ctx)` (jaartal uit de tekst; zelfde `k` + jaartal = vervangen; `{N}` via ctx), `witness(w, asked)`. Velden: `nr9` op regel (bij tonen), optie (bij kiezen) of end; `ask` idem; `ends[key]` past de motor zelf toe bij `end` (`e` in de som, `flag`, `bond`, `fx`, `wit`, `nr9`, `ask`) en geeft `en` als 4e argument aan `done`.
- `rules.js` `openEvent`: geen kaartkeuze met die key → keuze uit `ends` (`t` of de kaarttitel, `r`). Kaartjes voor nieuwe scènes hebben dus alleen `talk` + titel. Gevolgen óf in `ends`, óf in het kaartje.
- `dienstbuch.js`: tab **„Nr. 9“** (verschijnt zodra er een getuige is, of vanaf Akte II zodra er een regel is); subtabs You · Thomas · The child · Kessler · Fuchs · —, regels met jaartal, lege pagina's met een droge regel („Name: ____“), onderaan *Witnesses · night of 15 September 1962* met ☐/☒ *asked*. CSS `.nr9*`.
- Nog niet: Gerd (00.20) heeft geen gesprek → `witness("gerd")` moet uit de nacht-stap komen (fase 3). Nachtscènes zonder `r` tonen via `openEvent` een leeg resultaatkaartje; in de bouw draaien ze in de nacht-stap, niet als kaartje.
- Test: `node tools/bot/nr9.mjs [pad]` (line61, night62k/p/x, report62 via `openEvent` met `ends`; schermafdrukken in /tmp/n9; `NR9 OK`, geen fouten, pad 0 en 1). Bot I/II/III 30 beurten.

## B1a · Akte I 1961 gebouwd (10 dec, branch `fase-B1`, NIET in `main`)
- `rules.js`: `TALKS` = `talks.js` + `talks1.js`. `openEvent`: kaartkeuze met dezelfde `key` én `ends` → gevolgen/tekst uit `ends`, van het kaartje alleen `fx` en kop (oude kaart-fx zoals `A.pages`, `tw(S).keller` blijven zo werken).
- Momenten 1–6 op de kalender: `t1` (kaartje krijgt `talk: "line61"`, keys rep/home/stand), **nieuw `t1b`** *Before lunch* (16-8 ochtend, kantoor, `lunch61`), `t2` (bestond), **nieuw `t2b`** *Moving day* (24-9, Bernauer Straße, Frau Riedel, `moving61`), `t3` (`talk: "hufeisen61"`, keys file/club/warn), **nieuw `t3b`** *The typing pool* (27-10 avond, `at: "konsum"`, `pool61`). Kaartjes `t1b/t2b/t3b` hebben alleen `talk` + kop.
- `fig_officier`/`fig_oma` bestonden niet (grijze blokken): overal → `fig_stasi`/`fig_vrouw` (alle talks-bestanden).
- `canary` (24-9, zijmissie) staat nog naast *Moving day*; later samenvoegen of schrappen.
- Test: `node tools/bot/b1.mjs [pad]` (IDS=t1,t1b,… ; alle drie paden, geen fouten); bot Akte I 9 beurten `DAYS=1 KEEP=1 TEAM=1 SKIPSIDE=1`: alle hoofdmissies klaar, geen fouten.
- B1b gedaan, zie hieronder.

## B1b · Akte I 1962 gebouwd (10 dec, branch `fase-B1`, NIET in `main`)
- `t4` → `gerd62` (keys sign/law/gi; staptekst: Gerd zelf als `thomasRep61`). **Nieuw `t4b`** *The witness* (za 3-2-62, `wedding62`, kaart zonder `at`, knop *Go to the Standesamt*). Januari 1962 loopt door tot 3 feb.: `SPILL_D` in `clock.js` (alleen vaste momenten uit de volgende maand).
- `t5` heet nu *The padlock* (20-8-62): fechter → **talk Herta** (`t5pad`, `padlock62`) → kelder doorzoeken. **Nieuw `t5b`** *The patrol times* (23-8 avond, thuis, kaart `t5` met `times62`, keys true/none/false). `openEvent`: `trace.e` blijft gelden bij `ends`.
- Nacht (`questNight`, `qengine.js`): `NIGHT_VIS` 23.10 `night62k`, 23.50 `night62p`, 00.20 licht = `witness("gerd")`, 00.40 `night62x`; de klok stopt op de bezoeker, gesprek, dan verder. `riedelFlat3` → getuige `riedel`. Eindigt de nacht eerder: gemiste bezoekers toch getuige + regel in het eindkaartje (`NIGHT_MISSED`). `S.tunnel.nightTalk`. Kop „Friday night“. `NIGHT.arrivals`: 00.20 = het licht (elf tellen).
- `t6stairs` → `stairs62` (passed/held, `bond.gerd` ±1), `t6b` → `report62` (true/edited/false). `t6morning`, `t6case` blijven kaartjes.
- Test: `node tools/bot/b1.mjs [0|1|2]` met `IDS=t4,t4b,t5pad,t5,t6stairs,t6b` (geen fouten); `node tools/bot/night.mjs wait|phone|fixed` (alle vijf getuigen, geen fouten).
- **Wens Sam (10 dec)**: gesprekken/missies moeten óp hun plek spelen (niet thuis-gesprek met het kantoor erachter). → fase **B1c**.
- B1c gedaan, zie hieronder.

## Dagplan (10 dec, wens Sam, branch `fase-B1`)
- Sam: op dagen zonder iets tikte je alleen *End the day*; en als er wel iets was, gebeurde alles in de ochtend.
- `dienstbuch.js`: `dayPlan()` bouwt per dag (`S.day.plan`, opnieuw zodra de datum wisselt) een plan per dagdeel: vaste momenten van vandaag op hun dagdeel, hoofdmissies die al liepen in de ochtend, **één zijmissie zonder datum** (om de beurt; thuis → avond), en routine voor de lege dagdelen: ochtend `desk` (bureau: eerste `freeItems` of *Post and telex*), dag `beat` (de wijk in, MP) of `free` (vrije dag), avond `eve` (Feierabend-plek van die dag, anders *An evening at home* = `endDay`). Routine kost een dagdeel bij het tikken (`mark`).
- `guideTop` met klok: wachtende kaartjes → zelf gevolgde Vorgang die nu kan → volgende plan-item (`nextPlan`, gemiste dagdelen vallen weg) → *Today is done · Next: …* (tik = `endDay`). Vorgänge van een latere dag tonen niet en starten niet bij aankomst (`qengine` aankomst-interval). Een moment later vandaag toont „Evening · Auftrag …“. Dienstbuch *Auftrag*: blok **Today**.
- Bot: `PLAN=1` speelt de routine; `SKIPSIDE=1` slaat met klok alleen het plan-item over (geen `endTurn` meer). `DEBUG=1` logt de strook. Test `node tools/bot/plan.mjs [beurten]` (plan per dag).

## B1c · gesprekken op hun plek (10 dec, branch `fase-B1`)
- `js/scene.js`: `sceneFor(e, q)` (kaartveld `scene`, anders uit de Vorgang-stap: `office` → kantoor, `at: home` → flat Kollwitzstraße, andere `at` → die plek in de wijk op straatniveau, kaart `via: gezin` → thuis) en `stage(sc, fn)` (wereld klaarzetten, 450 ms, `staging()` blokkeert dubbele aanroep). Hook in `openEvent` (talk) en in `questNight` (flat 3 = vreemde flat, interieur `flat` zonder bid; verlaten → straat).
- Eigen kamers via het `op`-interieur met figuren: `t4b` Standesamt (`office` + Katrin/Pohl/Kessler), `t5pad` kelder (`cellar` + Herta), `t6stairs` trappenhuis (`stairs`). `enterInterior(kind, bid, extra)`.
- Test: `IDS=… QID=kaart:vorgang:stap,… node tools/bot/b1.mjs` maakt `<id>-talk.png` (achtergrond) en logt de modus.


## B2 · Akte II als gesprekken (10 dec, branch `fase-B1`)
- `rules.js`: `TALKS` + `talks2.js`; vanaf Akte II krijgt elk gesprek standaard-ctx `{N}` (kind), `{D}` (de dode), `{R}` (rang). `talk.js`: cast-`fig` mag een functie van S zijn, cast-`n` krijgt ctx (`{N}`).
- Kaartjes met `talk` + keys: `u1` counter76 (lie/file/meet), `u1home` iron76 (told/work; lied/asked uit `ends`), `u2` drawer76 (copy/back/ask; photo/caught uit `ends`), `spandau` spandau76 (leave/look/report), `u3list` list76, `u3thomas` tenth76 (off/deal/truth), `u4` turbine76 (plan/soft/recuse/leave), `u4gerd` wiring76 (in/out), `u5` bench77, `u6monika/sabine/peterE/peterW` alex77 (elk eind zet `tunnel.kidEnd`; nieuw eind `signed` met regel in `turn.js`), `u6box` box77. **Nieuw `u5b`** *Eingaben* (za 20-8-77 avond, Pohls flat, pohl77). `tel` (1976) bleef als zijmissie staan.
- Test: `CH=2 IDS=… QID=… PRE='js' node tools/bot/b1.mjs [pad]` (alle drie paden + alle vier kinderen, geen fouten). Let op: QID zet per kaart de Vorgang-stap; één Vorgang niet twee keer noemen.
- Bot: draai er één tegelijk (twee parallel = te traag, timeout). Akte I ±25 min met `PLAN=1`.
- **B1d getest (10 dec)**: bot `PLAN=1 DAYS=1 KEEP=1 TEAM=1 SKIPSIDE=1` Akte I (6 beurten, ±25 min) en Akte II (6 beurten, ±17 min) helemaal door: alle hoofdmissies klaar, geen fouten. Bot-fix: de PLAN-tak roept `guideTop().go()` aan (niet de oude `coachStep`).
- **LIVE** (10 dec, akkoord Sam, `main` 64956ee, Vercel READY).

## B3 · Akte III als gesprekken (LIVE 10 dec, `main` 6372056, akkoord Sam)
- `rules.js`: `TALKS` + `talks3.js`. De oude Akte III-kaartjes (`v1`–`v7`, `v7home`) zijn nu alleen `talk` + kop (+ `trace` waar die er was); alle gevolgen staan in de `ends` van `talks3.js` (zelfde `tunnel`-velden: `kid3`, `v2`…`v6`, `jens89`, `folder89`, `reveal89`).
- Veertien momenten op de kalender: `v1` return83 (15-3-83) · **nieuw `v1b`** *Mein Vati* (22-3-83 avond, thuis, drawing83) · **nieuw `v2a`** *The application* (za 10-3-84, Lychener 40, exit84) · `v2` thesis84 (**verschoven naar 20-3-84**, zoals AKTE3-WR) · `v3` chair87 (17-3-87, kantoor) · **nieuw `v3b`** *One for me* (24-3-87, Kessler, debt87) · `v4` socket88 · **nieuw `v4b`** *Same fuse as ever* (26-1-88 avond, trappenhuis, fuse88) · `v5` liebig88 · **nieuw `v5b`** *Gisela* (zo 17-7-88, Weißer See, sister88) · `v6` tally89 · **nieuw `v8`** *Candles* (za 7-10-89 avond, thuis, candles89) · `v7` shred89 · `v7home` door89.
- Scènes (`scene` op het kaartje): archief (v2: Fuchs + Frau Mehnert), kantoor (v3, v7), `op`-kantoor (v3b Kessler, v5 Frau Liebig), flat (v2a Thomas), gymzaal (v6), trappenhuis (v4b, v7home), thuis (v1b, v4, v8). v5b (Weißer See) heeft geen eigen plek: gesprek ligt over wat er te zien is.
- Test: `CH=3 OUT=/tmp/b3 IDS=v1,…,v7home QID=… node tools/bot/b1.mjs [0|1|2]`: alle drie paden, geen fouten. Bot `PLAN=1 DAYS=1 KEEP=1 TEAM=1 SKIPSIDE=1 node bot/run.mjs 30 3` (±45 min): Akte III helemaal door, alle veertien hoofdmomenten klaar, geen fouten.
- Open punten: opgelost in B3b (hieronder).

## B3b · open punten Akte III (LIVE 10 dec, wens Sam „zet B3 live en fix alles“)
- **Gymzaal** (v6): `op` krijgt optioneel `cam: { pos, look, fitW }` (`interiors.js`); de oude camera stond buiten de zaal in de mist. Figuren bij de teltafel + twee kerkelijke waarnemers langs de wand.
- **Jens als kind**: `figure(M, name, x, z, ry, h, { kid })` → 1,42 m en hoofd ×1,22; cast-veld `kid: true` (talks3, Jens) geeft een eigen portret (`pk()` in `talk.js`); `op`-figuren en het nieuwe prop `person` kennen `kid` ook. In 1992 (talks92) is Jens 16: geen `kid`.
- **Buitenplekken** zonder muren (`OUT` in `interiors.js`, `OPROOM.church`/`lake` met `out`): Gethsemanekirche (baksteen, spitsboogdeur, treden, hek met kaarsen, nacht) en Weißer See (bank, water, bomen, eend). v5b speelt aan het meer.
- **Candles** (v8) in drie stappen: thuis (`candles89home`, Katrin, eind `go`) → **zoeken in de menigte** (`search` `crowd`: `ROOMS.crowd` in `opsroom.js` met prop `person` + kaarsen, `SEARCH.crowd` in `quest.js`, `need: 1`, `noNote`) → kaartje `v8b` (candles89 vanaf `street`, scène kerk met Jens en menigte). Nieuw veld `noNote` op een SEARCH (geen „Noted in …“).
- **Side by side** (tab „Nr. 9“, pagina —): verschijnt na Liebig (`tunnel.v5`) of de notitie `s62fenster`. De doorslag („Fenster“) naast de proeven uit het notitieboek (`s83erika`, `s87optima`, `s88olympia`); de „e“ staat zichtbaar hoger bij „a hair above“. Tegels zetten `S.own.guess` (vierde tegel *None of these machines* = Gerd), telt in door89. CSS `.sbs`/`.sbw`.
- Test: `ops.mjs search:crowd` (K=1: Jens gevonden, *Give up* netjes, geen fouten); `b1.mjs` v5b/v6/v8/v8b/v1b (schermafdrukken /tmp/b3b, geen fouten); `tools/bot/sbs.mjs` (tab Nr. 9, tegel tikken → guess, geen fouten). Bot Akte III `PLAN=1 DAYS=1 KEEP=1 TEAM=1 SKIPSIDE=1` (±45 min): alle hoofdmomenten klaar, geen fouten.

## B4 · epiloog 1992 (LIVE 10 dec, `main` 0875876, akkoord Sam)
- Volledig in `EPILOOG-WR.md` → *Stand B4*. Kort: hoofdstuk 4 (`CHAPTERS[3]`, `civ: true`, beurten `1992-jan/mei/aug/nov/dec`); `1989-nov` is nu `end`; de Muur-kaart → `endTurn()` (alleen „fled“ eindigt meteen) → tussenstuk 1989–91 (`fallLines`) → 1992.
- **Civ-modus** `S.civ`: geen Plan/MP/maandrapport/kantoor/operatieve knoppen, HUD Conscience + Family, `civBriefing`, start in de wijk, feestdagen Bondsrepubliek vanaf 1990.
- Vorgänge `ep1`–`ep8` + kaartjes (alleen `talk` + kop + `scene`, `scene` mag een functie zijn), stapveld `if` (wordt overgeslagen in `qStepOf`), `FORMS.antrag92` (`civ`), `SEARCH`/`ROOMS` `box92` en `reading`, kamers `reading`/`cafe` en buitenplek `authority` (`interiors.js`), Jens `teen: true`.
- Eindscherm (`ending.js`, `S.ch === 4`): `epiLines` uit `e92`/`told92`/`own92r`; decknaam overal „Fenster“; geen „puzzlers“.
- Test: `CH=4 OUT=/tmp/b4 IDS=ep1,…,ep8 QID=ep1:ep1:0,ep2:ep2:0,ep3:ep3:1,ep4:ep4:0,ep5:ep5:0,ep6:ep6:1,ep7:ep7:0,ep8:ep8:0 PRE='…tunnel/keeper…' node tools/bot/b1.mjs [0|1|2]` (alle paden, geen fouten); `ops.mjs search:box92|search:reading`; `MODE=right|wrong form.mjs antrag92`; overgang Akte III → 1992 (alle kaarten tot de briefing, geen fouten); bot `PLAN=1 DAYS=1 KEEP=1 TEAM=1 SKIPSIDE=1 node bot/run.mjs 8 4` (±10 min): alle acht momenten klaar, eindscherm, geen fouten. Historicus-pass gedaan en verwerkt (Lichterkette „by the organisers’ count“, 15-1-90 zonder zakken-claim, geen werkgeversveld op het formulier: nu „Remarks“, geen potlood-regel).

## B5a · zijmissies Akte I als gesprekken (LIVE 10 dec, `main` 3ac666e, akkoord Sam)
- B5 is opgesplitst: **B5a** Akte I · **B5b** Akte II (`tel`, `spandau`, `vol2`, `brandt`, `vol3`, `m25`) · **B5c** Akte III (`hn1`, `cocci`, `vol4`, `hn2`, `vol5`, `hv1`, `hv2`, `vol6`) · **B5d** *The cast* (nieuw, camera in gipsarm 1982, ideeënbus).
- `js/talksS1.js` (`TALKSS1`, in `rules.js` bij `TALKS`): `pohl62` (Muckefuck, Pohls flat via `op`, notitie `n62pohlcarbon`: Pohl bewaart doorslagen), `sunday62` (Müggelsee, buitenplek `lake` met Katrin + moeder; vlag `sundayLie`), `hausbuch61` (Adenauer, trappenhuis), `bench62` (Volunteers op Kollwitzplatz; `vol1b` blijft een kaartje: het is hun rapport).
- Kaartjes `pohlKitchen`, `t5a`, `adenauer`, `vol1` houden hun `fx` (clue, `tw().vol`, `A.qEnd`) en kregen `key` + `talk` + `scene`; `e`/`r` uit `ends` (zonder `r` geldt die van het kaartje, met `dyn`).
- **`canary` samengevoegd met *Moving day***: zijmissie + kaartje weg; Frau Ziegler (nu naar Treptow) is knoop `ziegler`/`z1–z3` in `moving61` (talks1.js), opties tellen op bij het eind (`flag zieglerNoted`).
- `openEvent`: kaartje met `dyn` en zonder `q.ctx` rekent `dyn` zelf uit. `tools/bot/b1.mjs` geeft in Akte I geen ctx meer mee (anders sloeg `dyn` over).
- Writers' room: dialoog + redacteur + historicus (parallel, `general-purpose` sonnet), verwerkt. Historicus: Hausbuch „more than three days“, Ziegler → Treptow (Riedel houdt Weißensee, canon B1), Perlon-kousen, HO-café; bronnen in `BRONNEN.md`.
- Test: `CH=1 IDS=pohlKitchen,t5a,adenauer,vol1,t2b QID=pohlKitchen:pohl:0,t5a:t5a:0,adenauer:adenauer:0,vol1:vol1:0,t2b:t2b:0 node tools/bot/b1.mjs [0|1|2]` (alle paden, geen fouten).
- Bot `PLAN=1 DAYS=1 KEEP=1 TEAM=1 node bot/run.mjs 9 1` (zonder SKIPSIDE, ±25 min): Akte I helemaal door, alle hoofdmomenten én de zijmissies `adenauer`, `pohl`, `vol1`, `t5a` klaar, geen fouten.

## B5b · zijmissies Akte II als gesprekken (LIVE 10 dec, `main` 07306f3, akkoord Sam)
- `js/talksS2.js` (`TALKSS2`, in `rules.js` bij `TALKS`): `phone76` (tel, Pohls flat via `op`; als Pohl de schrijver is: telefoon binnen een week, nummer niet in het boek), `banana76` (vol2, bank Kollwitzplatz), `store76` (vol2c, magazijn Kaufhalle via `op` `store` met kratten + bedrijfsleider; vlaggen `bananaClosed`/`bananaWeather` in `ends`), `brandt77` (brandt, flat 4 via `op` `flat` met Brandt + emmer; vlag `brandtFlat`), `coffee77` (vol3, bank), `telex77` (m25a, kantoor; notitie `n77ball`), `ball77` (m25b, kantoor; ctx `{Y}` afstand, `{P}` foto's uit `m25b.dyn`).
- `spandau` was al een gesprek (spandau76, B2). `vol2b` (de rij) en `vol3b` (onder de bank) blijven kaartjes: uitkomst van luisteren/afgeven.
- Let op: bij `ends` vallen kaart-`flag`s weg (`openEvent`), dus vlaggen staan in `ends`. Kaart-`fx` (clue, `tw().volPaid`, `A.qEnd`, `m25.wrote`) blijft.
- Writers' room: dialoog + redacteur + historicus (parallel, `general-purpose` sonnet), verwerkt. Historicus: Kaffee-Mix vanaf 1-8-77 (51% koffie), Abteilung M bij de Bezirksverwaltung, grenslijn ten westen van de muur (geen afstand), KWV/Rat des Stadtbezirks; bronnen in `BRONNEN.md`.
- Test: `CH=2 IDS=tel,vol2,brandt,vol3,m25a QID=tel:tel:0,vol2:vol2:0,brandt:brandt:1,vol3:vol3:0,m25a:m25:0 node tools/bot/b1.mjs [0|1|2]` en apart `IDS=vol2c,m25b QID=vol2c:vol2:3,m25b:m25:4` (één Vorgang per run!), `PRE` zet `tunnel.m25`. Alle paden, geen fouten. `b1.mjs` geeft geen ctx meer mee: ctx komt uit `dyn` zoals in het spel.
- Bot `PLAN=1 DAYS=1 KEEP=1 TEAM=1 node bot/run.mjs 6 2` (zonder SKIPSIDE, ±17 min): Akte II helemaal door, alle hoofdmomenten én de zijmissies `tel`, `spandau`, `vol2`, `brandt`, `vol3`, `m25` klaar, geen fouten.

## B5c + B5d · zijmissies Akte III + *The cast* (LIVE 10 dec, `main` fd9c498, akkoord Sam)
- `js/talksS3.js` (`TALKSS3`, in `rules.js` bij `TALKS`): `krautz84` (hn1, trappenhuis), `twotone84` (hn1b), `jury86` (hn2, Rat des Stadtbezirks + Nationale Front), `copy85`/`dog85` (cocci1/cocci2, kantoor; Cocci gaat **dezelfde dag** om 13.29 terug), `jar85` (vol4, bank), `linden87` (vol5, Volkspolizei-Revier via `op` office met Vopo + punks + Volunteers; **verschoven naar 7-6-87**, Pinksteren, notitie `n87heroes`), `hoa87`/`hoa88` (hv1/hv2, kamer 412 via `op` dorm; `if` op `tunnel.hoa` uit het kaartje), `west89` (vol6, bank; uitnodiging van Mundts neef in Spandau).
- `vol4b` (de potten) en `vol6b` (hun laatste rapport) blijven kaartjes. Kaart-`fx` (`tw().house/hoa/hoa2`, `A.qEnd`) blijft; e/r uit `ends`.
- **B5d *The cast*** (nieuwe zijmissie `cast`, III · 1983-sep, lijn *Neuererwesen*): `cast1` → `ideas83` (Kessler, Neuerervorschlag; kies gipsarm / boodschappennet / gieter → `tunnel.cast.hide`) → stap `photo` `castpic` (Kollwitzplatz, oost-bank, Frau Grabowski als onderwerp; intro per verstopplek) → `cast2` → `review83` (Hauptmann Wenzel, OTS, + het rapport van „two pensioners“; notitie `n83cast`; prijs 300 Mark, vlag `castPrize`).
- `qengine.questMeasure`: `OPSDEF.intro` mag een functie van S zijn. `tools/bot/ops.mjs photo:<def>` speelt een OPSDEF-foto.
- Writers' room: dialoog + redacteur + historicus (parallel, `general-purpose` sonnet), verwerkt; bronnen in `BRONNEN.md`.
- Test: `CH=3 OUT=/tmp/b5c IDS=hn1,cocci1,vol4,vol5,hv1,hv2,vol6,cast1 QID=hn1:hn1:0,cocci1:cocci:0,vol4:vol4:0,vol5:vol5:0,hv1:hv1:1,hv2:hv2:0,vol6:vol6:0,cast1:cast:0 node tools/bot/b1.mjs [0|1|2]` en `IDS=hn1b,cocci2,hn2,cast2 QID=hn1b:hn1:2,cocci2:cocci:2,hn2:hn2:0,cast2:cast:2 PRE='__akg.S.tunnel.cast={hide:"bag",pics:1}'`: alle paden, geen fouten. `node tools/bot/ops.mjs photo:castpic`: scherp, *Give up* netjes, geen fouten.
- Bot `PLAN=1 DAYS=1 KEEP=1 TEAM=1 node bot/run.mjs 30 3` (zonder SKIPSIDE, ±55 min): Akte III helemaal door tot in 1992, alle hoofdmomenten én de zijmissies `cast`, `hn1`, `cocci`, `vol4`, `hn2`, `vol5`, `hv1`, `hv2`, `vol6` klaar, geen fouten.

## X2 · opzet (10 dec, branch `fase-X2`)
- `X2-OPZET.md`: netwerk = eigen cast; lus = briefing → Treff op de kalender (dag, dagdeel, plek; ritme 2–4 weken) → gesprek (`talk.js`, oude Treff-acties als keuzes) → Treffbericht (`opsform.js`) → maandrapport. Werven als Vorgang (Vorlauf: kandidaat → Aufklärung → Kontaktgespräch → Werbung). Verborgen betrouwbaarheid + Dekonspiration-risico. Categorie per tijdvak (GI → IM 1/68 → IMS/IMB 1/79; historicus).
- **Besluiten Sam**: max 5 IM's · Treff = gesprek + kort verslag · één vast IM met boog per Akte · opbranden = echt verlies.
- Bestaande basis: `makeIM`/`imReports` (`state.js`/`turn.js`), `treffView` (`interior.js`, vervalt), `ACT.recruit` + `recruitChance` (`rules.js`), `NEEDS` (`data.js`).

## X2a · Treffs op de kalender (LIVE 13 dec, `main` e7d2467)
- Volledig in `X2-OPZET.md` → *Stand X2a*. Kort: `js/net.js` (planning `netMonth`/`planTreffs`/`netJoin`, gemist `netSweep`, Treff `treffGo` → scène → gesprek → Treffbericht, tab `netView`), `S.net`, IM-velden `cat/place/every/risk/rel/hist/since`. Dagplan-item `k: "treff"` (`planItems`, `planRowTreff`); Treff gaat voor op zijn dagdeel. Met de klok komen IM-berichten alleen op de Treff (`imReportOne` in `turn.js`). `imCap()` = min(rang, 5). `SAVE_V` 4. `treffView` weg (KW-tafel toont het netwerk).
- Test: `CH=2 node tools/bot/net.mjs [pad] [as|more|out]` (alles OK, geen fouten). Bot `PLAN=1 DAYS=1 KEEP=1 TEAM=1 SKIPSIDE=1`: Akte II (6 beurten) helemaal door, geen fouten; Akte I met `IMS=3` (nieuw: maakt 3 IM's bij de start) helemaal door, Treffs gehouden in elke maand, geen fouten.
- Historicus-pass gedaan en verwerkt (motief Westgeld → Intershop, woningafdeling Rat des Stadtbezirks, opnemen = Kessler's gewoonte, bank/café riskanter); bron in `BRONNEN.md`. Nog geen dialoog/redacteur-ronde op de Treff-teksten (doen in X2b/X2d).

## X2b · werven als Vorgang (LIVE 13 dec, `main` 52a2169, akkoord Sam)
- Volledig in `X2-OPZET.md` → *Stand X2b*. Kort: `js/vorlauf.js`; persoonskaart *Open a Vorlauf* (GI-Vorlauf in Akte I, IM-Vorlauf daarna; max 2) → Aufklärung (2 van 4: Abteilung XII, ABV, Kaderakte, observatie) → Kontaktgespräch (legende Rat des Stadtbezirks / Volkspolizei / open) → Werbung in KW „Linde“ (hefboom, decknaam, schriftelijk of handdruk). Afspraken als dagplan-item `k: "vl"` naast de Treffs. Geen saveversie nodig (`S.net.vl` lui).
- Test: `CH=1|2|3 node tools/bot/vl.mjs [0|1|2] [housing|police|open]` (geen fouten); `net.mjs`; bot Akte I en II `PLAN=1 DAYS=1 KEEP=1 TEAM=1 SKIPSIDE=1 IMS=2` zonder fouten. `sync.sh` exporteert nu ook `vl`.
- Writers' room (dialoog, redacteur) + historicus verwerkt; bronnen in `BRONNEN.md`. `net.js` `needL()`: geen Intershop in 1961.
- Let op: een gesprek dat niet zelf een nieuw modal opent, moet in `done` `closeModal()` doen (anders klikt `#nx` het einde nog eens en loopt `done` dubbel).

## X2c · risico, controle, ontmaskering, afschakelen (LIVE 13 dec, `main` cde9658, akkoord Sam)
- Volledig in `X2-OPZET.md` → *Stand X2c*. Kort: `js/netctl.js`; gezien worden op de Treff, maandtik (`riskTick` in `netMonth`), kaartje *Seen* (`LIFE_EVENTS.dekon`) bij risico ≥ 60, opgebrand bij ≥ 85 (`burnIM`: echt verlies, huis gewaarschuwd). Überprüfung (tweede IM of BV Abt. VIII, 1 MP) raakt ook je eigen „reliable“/aangedikte berichten; Auswertung/AKG leest aangedikte berichten na. Afschakelen met Abschlussbericht (Network of op de Treff). Dubbelspel: confrontatie op de Treff (omdraaien / afschakelen / HA II). IMB in Akte III. `A.burnIM`/`A.switchOff` in `state.js`.
- Test: `CH=1|2|3 node tools/bot/ctl.mjs` (geen fouten); bot I/II `PLAN=1 DAYS=1 KEEP=1 TEAM=1 SKIPSIDE=1 IMS=3` zonder fouten. `sync.sh` exporteert nu `ctl` en `chooseEvent`.
- Dialoog + historicus verwerkt (KD zonder eigen Abt. VIII en AKG; GI in Akte I; Freikauf vanaf 1963); bronnen in `BRONNEN.md`.

## X2d · vaste IM's, doorlopen over de Aktes, 1992 (LIVE 13 dec, `main` 20be32e)
- Volledig in `X2-OPZET.md` → *Stand X2d*. Kort: `js/netcast.js` + `js/talksX2.js`. Drie vaste IM's, door Kessler overgedragen in de eerste maand van hun Akte: **GI „Schere“** (Gertrud Wendland, kapster, 1961–62), **IMS „Korken“** (Uwe Hanke, barman Café Mosaik, 1976–77), **IMB „Lenz“** (Ralf Heider, dichter/stoker, 1983–89, uitgeleend door BV Abt. XX). Elk drie beats (eigen Treff-gesprek, dan Treffbericht); keuzes = vlaggen die terugkomen in de volgende beat, de sprong en 1992. (Naam „Brenner“ vermeden: dat is Peter Brenner, het kind.)
- Doorlopen bij een sprong (`imCarry`): de geschiedenis beslist (loyaliteit, risico, waarschuwing, leeftijd); herregistratie 1968 (GI → IMS) en 1980 (IMV → IMB); `catH`. IMV in Akte II. Naar 1992: iedereen afgeschakeld. Tab **Informers** in 1992 (`files92HTML`).
- Test: `node tools/bot/cast.mjs [0|1|2]` (geen fouten, alle paden); bot Akte I en II `PLAN=1 DAYS=1 KEEP=1 TEAM=1 SKIPSIDE=1 IMS=2` zonder fouten. `sync.sh` exporteert nu `cast`, `enterChapter`, `startTurn`.
- Dialoog + redacteur + historicus verwerkt; bronnen in `BRONNEN.md`. Open check: `WRITERS-ROOM.md` zegt Bereitschaftspolizei aan de grens tot aug. 1962; historicus vond NVA-Grenzbrigaden al in 1962.
- Saves midden in Akte II/III krijgen hun vaste IM pas bij de volgende Akte.

## Q3a · de lijst van 7 oktober (LIVE 14 dec, `main` 56d3284, akkoord Sam)
- Volledig in `Q34-OPZET.md` → *Stand Q3a*. Kort: `js/list89.js`, kaart `zeven` → *Work the cards* (kaartjesstapel, 75 s echte klok, Zuführen/Beobachten/Streichen) / *Pocket the cards* / *Refuse* (Fuchs doet de lijst). `S.tunnel.list89`; regels in `candles89` (ctx `{L}`). Test `node tools/bot/list.mjs desk|home|refuse [take|watch|strike|mix]` (`CLOCK=1` = echte klok).
- Let op: `sync.sh` niet draaien terwijl de bot loopt (wist de site; de bot overleefde het, maar riskant).

## Q4a + Q4b · shredder en archief (LIVE 15 dec, `main` b6a0b33, akkoord Sam)
- Volledig in `Q34-OPZET.md` → *Stand Q4a* en *Stand Q4b*. Kort: `js/shredder.js` (werktafel 90 s, hittebalk, foto's lopen vast, met de hand scheuren; mappen = Kessler's map over jou, netwerk met „Lenz“ voorop, de lijst, doos 1977/0412, doelwitten; collega's bij *To Bornholmer Straße*), gevolgen in 1992 (`netcast.shredLines`, eindscherm, `own92`). `js/archive.js` (eindes 1992 per figuur + waarheden, `localStorage` `akte-truths-v1`, archief op het titelscherm, teller op het eindscherm 1992).
- Historicus + redacteur verwerkt (shredders sinds begin november; Kaderakte bij de BV; alleen gescheurd papier reconstrueerbaar; geen spoilers in archiefkoppen).
- Test: `node tools/bot/shred.mjs shred|walk` (`CLOCK=1` versneld), `node tools/bot/arc.mjs` (`PORT=` voor een tweede kopie: `AKT=/tmp/akt2 sh tools/bot/sync.sh`, server op 8766, zo stoort het de lopende bot niet).

## W1a · bewoners met een dagritme (LIVE 15 dec, `main` a323350, akkoord Sam)
- Opzet W1 + X4: `X4-W1-OPZET.md` (projectkopie `claude/akte-x4-w1-opzet.md`). Volgorde: W1a → W1b → W1c → X4a (U-Bahn) → X4b (Alexanderplatz).
- `js/residents.js`: `route` (deur → stoep → straat → deur), `tripOf`/`walkersNow` (tocht per dagdeel uit `p.day`; vertrek vast per persoon; pauze-boodschap; vrije dag = niet naar het werk), `onDoor` (opmerken → `S.watch[pid][dagdeel]`, tweede dag = gewoonte), `followOnFoot` (dagdeel, 0 MP, één keer per dag: `S.fol`; gebruikt `ops.run("shadow", { path })`; terugval = kans), `syncCast`/`castCard` (Volunteers op de oostbank met Lotte per Akte, tip één keer per dag `S.volTip`; Pohl als buste in het raam). Geen saveversie nodig (velden zijn lui; `enterChapter` maakt ze leeg).
- `world.js`: `setWalkers([{ trip }])` → `tripShow`/`tripStep` (wachten, lopen, binnen, terug, herhaling na 230 s), `walkerTrip`, `walkerDone`, `setCast`, `addTappables`; deuren openen voor bewoners (`d.hold`). Tikken op cast = `onBuilding("c:…")`.
- Straatkaart: *Follow on foot* (nieuw) en *Have them observed* (1 MP, was „Follow“). Dossier: rij *Seen by you*.
- Test: `node tools/bot/res.mjs` (`CH=1,2,3`; RES OK, geen fouten). Bot `PLAN=1 DAYS=1 KEEP=1 TEAM=1`: Akte II 3 beurten en Akte I 2 beurten (`SKIPSIDE=1`), geen fouten; Akte III niet met de bot gespeeld (wel `res.mjs`). `run.mjs` wacht nu 800 ms na `questDo` (race met `stage()`), en kent `PORT=`.
- Historische controle zelf gedaan (geen aparte agent); bronnen in `BRONNEN.md`. Teksten zijn kort en nog niet door dialoog/redacteur.

## W1b · de straat leeft (LIVE 15 dec, `main` e27e757, akkoord Sam)
- `js/streetlife.js`: per maand een paar dagen met een gebeurtenis op straat (Akte I/II drie, Akte III één of twee), zonder opdracht: `delivery`, `moving`, `car`, `subbotnik`, `coal`, `pioneers`, `flags`, `jury`. Rooster `build()` (per maand vast, zo min mogelijk herhaling: `S.strN`), `S.str` = `{ t, list, done, skip }`; `streetNow()` (ochtend + middag), `streetCard()`, `syncStreet()` (3D, via `syncCast`), `streetRow()` (dagplan: vervangt een `beat`/`free`-regel). Geen saveversie nodig; `enterChapter` maakt ze leeg.
- Meedoen kost een dagdeel, geen MP. **Vier klusjes in 3D** (`js/opschore.js`, `ops.run("chore", def)`, vormen `sweep`/`carry`/`push`): vegen, kolen sjouwen, verhuisdozen, auto duwen. Geen klok, geen straf; *Give up* kan. Bij *Simple missions*/bot alleen het kaartje.
- **Huis Kollwitzstraße 12**: `S.house = { pts, won }`. Meehelpen geeft punten; de keuring (`jury`, 1962-aug, 1977-aug, 1986-sep; nodig: 3) geeft een oorkonde (I: NAW, II: *Mach mit!*) of het gouden huisnummer (III), zichtbaar boven de deur.
- Subbotnik heeft een vaste zaterdag in de kalender (`clock.subbotDay`, maart/april, niet in het paasweekend); in Akte I een Aufbausonntag in september. De vegende groep staat er nu alleen op die dag (was: heel maart en april).
- **Loopgrens** x ±45,2 (was ±37; `XMAX` in `world.js`, `EDGE` in `residents.js`): hele Schönhauser Allee te voet, Konnopke, Colosseum en BFC bereikbaar, pijlers van de Hochbahn botsen, trap naar station Dimitroffstraße (nog niet te beklimmen: X4a). Bewoners lopen nu echt naar die deuren. Aan de rand één droge regel (`onEdge`).
- `world.setBlocks` (tijdelijke botsvakken); boomkruinen tussen camera en speler verdwijnen even (`walkTick`).
- Test: `CH=1,2,3 IDS=… node tools/bot/street.mjs` (per Akte ±6 min: I en III alle acht soorten, II drie soorten; geen fouten), `res.mjs` CH=2, bot Akte I (1 beurt), II (2), III (3) met `PLAN=1`, geen fouten. Tip: `eslint` met alleen `no-undef` vindt ontbrekende imports in seconden.
- Feiten zelf gecontroleerd (bronnen in `BRONNEN.md`); de agent-ronde op W1a en W1b is in W1c gedaan. Akte III herhaalt soorten (±6 keer per soort, drie teksten): meer varianten schrijven in W3.

## U1 · balken, strook, pop-ups, Muur, Thomas (LIVE 16 dec, wens en akkoord Sam)
- **Bovenbalk** (`renderHud` in `ui.js`): datum op één regel + dagdeel, drie meters, drie tegels *Manpower / Results / Informers* (groen = jaardoel gehaald), „+5“ stijgt op bij een verandering. `--hudH` (CSS) = gemeten hoogte; MAP-knop, toast, strook en pop-up hangen daaraan. `stateSig` vergelijkt elke 0,5 s de stand en tekent balk + strook + kaartmerken opnieuw als er iets veranderd is.
- **Strook** (`guideTop`, `strip`, `questStep`, `deskStep`): kop + doel. Eén regel voor alles: `notYet(d)` (`qengine.js`) = latere dag of later dagdeel → nergens een titel, merk, baken of aankomst. Strook *Tonight · An appointment* (kind `wait`, tik = de klok gaat door, `goLater`). `trackedPlace()` volgt `coachStep`, dus baken, pijl en minikaart = strook. `whyOf(dy)` (clock.js) voor agenda, *End the day* en dagtoast. Geen „1/5“ meer. Twintig stapteksten in `quest.js` verklappen niet meer wie er wacht. Nieuwe stapteksten: zeg waarheen, niet wat er gebeurt. `famL()`: moeder → Katrin (na de bruiloft) → Katrin en Jens.
- **U2 (LIVE 18 dec, `main` 0c3b55e, Vercel READY)**: de strook noemt nooit meer iets van een volgende dag (*Today is done · Nothing left to do today*). **Dagovergang** `js/daycard.js`: scheurkalender (±2,3 s, tikken = door) bij elke dagwissel, ook „3 days later“ bij een sprong; wacht op een open kaartje (`showDay` in `clock.js`, vervangt de toast). Dagdeel in de bovenbalk licht op als het verandert. Test: `daycard.mjs`, `guide.mjs`.
- **Pop-ups** (`js/popup.js`, `popup({ k, kicker, title, sub, stamp, go })`, k = im/lost/quest/done/clue/skill/medal): rij, wacht op gesprekken, kaartjes, 3D-acties en film. Nu bij: nieuw/overgenomen IM, bron ontmaskerd, nieuwe en gesloten Vorgang, spoor (losse eindjes), vaardigheidspunt, onderscheiding. `S.popQ` = wat al gemeld is (lui).
- **De Muur per beurt** (`border.js`, `setEra(ch, key)`; `setDistrict({ key })`): aug. 1961 prikkeldraad + Spaanse ruiters · vanaf sep. 1961 gemetselde muur met Y-ijzers, tweede afrastering en schuttingen aan de Oostkant, omgewoelde grond · 1962 torens, schijnwerpers, geharkte strook · Akte II platen met buisrand (ca. 1968), ronde BT-11, Panzersperren · Akte III Grenzmauer 75, BT-9 · hinterlandmuur 3 m (Oostkant grijs, strookkant wit) · 1992 lege strook met vijf segmenten, je kunt erover lopen. Schematisch: de huizenrij op de grens is er niet. Bronnen in `BRONNEN.md`.
- **`line61` herschreven**: Thomas wil de deur dichthouden, een man in een lichte jas vraagt wie hij is; vlag `helped61` (agent afleiden) wordt nog nergens gebruikt. De tekst klopt nu met 13 aug. (was „a week since“).
- Test: `guide.mjs [stappen] [akte]` (strook = baken = kaart, niets verklapt; Akte I–III *GIDS OK*), `wall.mjs <beurt…>` (schermafdrukken per periode), `b1.mjs` t1 drie paden. Tests kennen nu `PORT=` en `AKT=`.
- **Sam vindt gesprekken (Thomas) saai** → na D2d een spanningsronde **D3**: per hoofdgesprek een inzet, een derde die meekijkt, en een keuze die pijn doet (voorbeeld: `line61`). Eerst `midnight61`, `gerd62`, `times62`, `tenth76`, `exit84`.

## W1c · losse eindjes (LIVE 16 dec, `main` e333cd8, akkoord Sam)
- `js/loose.js` (motor + `LOOSE`) en `js/talksL.js` (gesprekken): zeven gewoontes die niet kloppen. Akte I `lamp61` (sep 61–jan 62), `cross62` (aug–sep 62); II `choir76` (apr–nov 76), `bath77` (dec 76–okt 77); III `flat83` (83–sep 84), `work85` (85–jun 87), `watch88` (jan 88–sep 89). Niemand geeft er opdracht voor; mis je ze, dan mis je ze.
- Verloop: `S.loose[id] = { who, s: 0 ongezien | 1 opgevallen | 2 klopt niet | 3 klaar, days, end, t }`. Eén keer gezien = toast; een andere dag, of te voet gevolgd = kaartje + Dienstbuch *Auftrag › Loose ends* + regel in een leeg dagdeel (`looseRow`). Gaan kijken kost dat dagdeel, geen MP. Gesprek met drie uitkomsten → een regel de maand erna (`after`) → soms een regel bij de sprong (`looseLines`). Bij sommige uitkomsten gaat de gewoonte gewoon door (`on`).
- Wie: gewone bewoners (`p<nummer>`), per save geloot (`castLoose`). `residents.placeAt/tripOf` vragen eerst `looseAt`; die bewoners vertrekken als eersten. Hints: Pohl (`loosePohl`) en de bank (`volTip`). `world.js`: wie op het muurtje zit, valt ook op als je later aankomt (`T.saw`); `stay` mag een aantal seconden zijn. Tikken op de bewoner zelf opent het eindje (`looseWho`).
- Geen saveversie nodig (lui). Een nieuw eindje = één blok in `LOOSE` + één in `TALKSL` (`rep` = gemeld).
- Writers' room op W1a, W1b en W1c: dialoog/redacteur en historicus (sonnet) verwerkt; bronnen en wat **niet** bevestigd is in `BRONNEN.md`.
- Ook: fout in `west.js` hersteld (vuurwerk gebruikte een variabele die niet bestond), `toast(html, ms)`, `sync.sh` stil.
- Test: `CH=1,2,3 node tools/bot/loose.mjs` (alle zeven, alle drie uitkomsten, ±5 min) en `CH=1 ID=lamp61 AT=-25.5,4.5 node tools/bot/loosewalk.mjs` (de bewoner loopt er zelf heen; ±3 min per stuk). Bot (2 beurten, `PLAN=1 DAYS=1 KEEP=1 TEAM=1 SKIPSIDE=1`) Akte I en III en `res.mjs` CH=2: geen fouten. Na de laatste tekstwijzigingen alleen syntaxcontrole. Laat geen chrome-processen achter: dan loopt alles vast (`pkill -f swiftshader`).

## D2 · gesprekken in hele zinnen (16 dec, D2a–c LIVE)
- Sam (16 dec): de dialogen zijn niet te volgen, omdat het zinnen van twee woorden zijn. Gemeten: gemiddeld 5 woorden per zin, een derde had er 3 of minder. Oorzaak: onze eigen regel (≤ 90 tekens, alle uitleg schrappen). **Nieuwe regel in `WRITERS-ROOM.md` → *Regels voor tekst***: hele, gewone zinnen (7–18 woorden), zeg wie en waar, een grap of hint mag nooit het enige zijn waar de betekenis in zit, regels 60–140 tekens (max ±170). Agents aangepast.
- **D2a gedaan (heel Akte I)**: `talks.js`, `talks1.js`, `talksS1.js`, `schere0–2` in `talksX2.js`, `lamp61` + `cross62` in `talksL.js`. Gemiddeld nu ±9 woorden per zin, 6% heeft er 3 of minder. Alleen tekst; knopen, vlaggen en gevolgen zijn gelijk.
- **D2b + D2c gedaan (16 dec)**: heel Akte II en III (`talks2`, `talks3`, `talksS2`, `talksS3`, `korken*`, `lenz*`, de vijf losse eindjes van II en III). Nu ±9 woorden per zin, ±6% heeft er 3 of minder. Alleen tekst; structuur vergeleken met `main` en gelijk. De scheve „e“ staat nu overal „a hair above the line“ (was in 1961 en 1976 „below“, dus de aanwijzing klopte niet met Akte III). `shred89` speelt op 4 nov. 1989 (demonstratie Alexanderplatz, Muur nog dicht).
- **D2d gedaan (18 dec, `fase-D2`, NIET in `main`, wacht op akkoord Sam)**: `talks92.js` (van 5,3 naar 7,5 woorden per zin; structuur identiek met `main`), vaste Treff-teksten in `net.js` (plekken, GREET, BYE, uitkomsten), `vorlauf.js` (Aufklärung, Kontaktgespräch, Werbung), `netctl.js` (zorgen, ontmaskering, afschakelen). `list89.js` had geen dialoog. Jens' leeftijd uit `writer92` gehaald (was ‘seventeen’, canon zegt 16). Test: `b1.mjs` CH=4 alle drie paden, `net.mjs`, `vl.mjs`, `ctl.mjs`: geen fouten. Nog geen redacteur- of historicus-agent op D2a–d.
- Werkwijze: `node tools/lines.mjs out js/talks2.js` geeft regelnummer + spreker + tekst; schrijf `<nr> <t|say|r> <nieuwe tekst>` in een bestand; `node tools/lines.mjs in js/talks2.js nieuw.txt`. Let op: opties waarvan `out` een nr9-tekst („1976. …“) toont, niet met `t` vervangen.
- Motor (`talk.js`, alle Aktes): de vorige regel blijft klein en grijs boven de naam staan; lange regels krijgen een kleinere letter (`long` > 80, `xlong` > 130 tekens); kortere pauze na een punt.
- Test: `b1.mjs` alle drie paden Akte I (hoofd- en zijmissies), `night.mjs wait` (test hersteld, was stuk), `loose.mjs` CH=1, `look.mjs script:knoop:tikken` (schermafdruk + maten); geen fouten. Nog geen redacteur- of historicus-agent op de nieuwe teksten.

## X4a + X4b · de U-Bahn en de Alexanderplatz (LIVE 16 dec, `main` 99840cf, akkoord Sam)
- Staat op `main` (met D2b, D2c, U1). U2 (`fase-D2`) zit er niet in: eerst `main` in `fase-D2` mergen (conflict in `css/style.css`: beide blokken aan het eind houden).
- **`js/ubahn.js`** (X4a): twee treinen op de Hochbahn met vaste dienstregeling (`U.trains`, `tick`), vooroorlogse gele wagens tot 1978, daarna GI met nog een oude ertussen. Tik op de trap (`c:ubahn`) → kaart → *Go up to the platform* (gratis) of *Take the train* → op het perron (`platform`) wachten, *Get on* als de trein staat → `ride` (lijnbalk) → `arrive`. Stationsnamen per jaar (`stops`, `terminus`; 1992 Eberswalder Straße). 's Nachts en na de laatste dag geen rit.
- **Kosten**: één dagdeel, afgerekend bij terugkomst (`S.trip = { k, act }`, `syncUbahn` via `syncCast` bij elke `refresh`), hoe je ook weggaat (trein, Office, District, End the day, een missie, herladen). Eén activiteit per uitstap. `S.alexN` telt per Akte. Geen saveversie nodig.
- **`js/alex.js`** (3D): `buildAlex(ctx, { v, late62 })`, v 1 = 1961–62, 2, 3, 4 = 4-11-1989 (menigte van ±900 instanties, lorry, borden), 5 = 1992. Staat in dezelfde scène op x = 600. `facade()` heeft een eigen lichtkaart voor 's avonds.
- **`js/alexlife.js`**: `SIGHTS[v]` (20 plekken, elk twee keuzes), `alexFolk` (bewoners die er werken, studeren of vrij zijn: iedereen met `placeAt` = `ubahn`), kaart *Watch* / *Say hello*. Nieuwe plek = `spot` in `alex.js` + blok in `SIGHTS`.
- **`world.setPlace(p, at)`** (`world.js`): tweede plek in dezelfde scène: `{ id, b, y, camY, boxes, pts, tick, env, leave }`; `world.place()`. X4c/d kunnen dit hergebruiken. `opsFor`, `stage`, `walkThere`, `setMode`, `setWalking(false)` sluiten de plek zelf.
- Nieuwe werkplek `alex` (warenhuis) in `data.js`: alleen in **nieuwe** saves. Op vrije dagen gaan bewoners soms naar de Alex; het dagplan stelt het ook voor (`tripRow`).
- **Fout hersteld (hele spel)**: `fig_vrouw` en `fig_burgeres` zwaaiden hun benen opzij; `legAxes` in `anim.js` bepaalt nu de juiste as (lopen, rennen, zitten).
- Redacteur + historicus verwerkt, bronnen in `BRONNEN.md` (repo).
- Test: `ALL=1 node tools/bot/alex.mjs 1961-sep 1976-jul 1986-sep 1989-nov4 1992-mei` (*ALEX OK*, elke keuze). Ook `res.mjs` CH=2, `guide.mjs 8 1`, bot Akte I (2 beurten) en III (1 beurt): geen fouten. Niet getest: snelheid op een echte iPhone; bot Akte II.

## D3 · spanningsronde gesprekken (LIVE 18 dec, `main` 2b1df68, samen met D2d, akkoord Sam)
- Vijf hoofdgesprekken kregen een derde die meekijkt en eindkeuzes die iets kosten (structuur, eindes en vlaggen gelijk; alleen nieuwe knopen ervóór):
  - `midnight61`: Pohl doet beneden zijn deur open en vraagt wie de man met de rugzak is; Thomas wacht op de trap op je antwoord. Nieuwe knopen `named` (vlag `pohlSaw61`, nr9 `pohl61`), `denied` (`pohlLie61`), `phone` (Pohl hoort je draaien → `rep`), `pohlSilent`. Notitie `n61pohlstairs`. `stay` kost nu iets („I'll tell her that you kept me“). Pohl noteert in zijn eigen boekje, niet in het Hausbuch (historicus).
  - `gerd62`: Katrin typt de gastenlijst aan dezelfde tafel: „favour or a trade?“; reactieknopen `signK`/`lawK`/`giK`. Box negen = „the person who confirms the hardship“ (geen borg in de wet).
  - `times62`: Thomas wil de tijden in jouw handschrift op een vloeitje; Katrin staat in de slaapkamerdeur („it was written at my kitchen table“). Valse tijden geven geen band +1 meer.
  - `tenth76`: het kind komt terug voor de handschoenen en luistert in de gang (`back`, `offK`, `dealK`, `truthK`); openingsregel zegt wat het kind wil ({D}).
  - `exit84`: Jens (8) zit op de dozen en vraagt wat „leave the country“ betekent; `Herr {R}` i.p.v. „Herr Leutnant“; „Some weeks later“ i.p.v. elf dagen.
- Dramaturg + redacteur + historicus (sonnet) verwerkt. Bronnen: Wehrpflichtgesetz 24-1-1962 (chronik-der-mauer.de), DDR Museum over het Hausbuch, bpb over gevolgen Ausreiseantrag.
- `tools/bot/b1.mjs` kent nu story-kaartjes: `IDS=1961-sepb@0` (beurtsleutel@index).
- Test: `CH=1 IDS=1961-sepb@0,t4,t5 QID=t4:t4:0,t5:t5:3`, `CH=2 IDS=u3thomas QID=u3thomas:u3:2 PRE='__akg.S.flags.folderCopy=1'`, `CH=3 IDS=v2a QID=v2a:v2a:0`, elk pad 0/1/2: geen fouten.
- Opgelost (18 dec, 2b1df68): Jens stond niet in `scene.op.figs` van `v2a`; nu kind-figuur + prop `crates`. Volgende D3-ronde kan `report62`, `turbine76`, `door89` doen.

## X4c + X4d · Karl-Marx-Allee en Bornholmer Straße (LIVE 18 dec, akkoord Sam)
- Volledig in `X4-W1-OPZET.md` → *Stand X4c + X4d*. Kort: `js/kit3d.js` (gedeelde 3D-bouwstenen), `js/fhain.js` (x = 900), `js/bornholm.js` (x = 1200), `js/triplife.js` (`SIGHTS[dest][v]`, `tripTap`, `tripPts`). `ubahn.js`: drie bestemmingen op de station-kaart, `DEST`/`FAR`/`rideFar`/`arriveFar`/`homeFar`, `AWAY` = plekken buiten de wijk (afrekenen, minikaart uit). Tik-id's `c:trip:<dest>:<k>` en `c:trip-home` (game.js).
- Historicus vóór de bouw (bronnen en wat **niet** bevestigd is in `BRONNEN.md` → X4c/X4d), redacteur na de bouw (verwerkt; aparte rittekst voor 1992).
- Test: `node tools/bot/trip.mjs 1961-sep 1976-jul 1989-okt 1992-mei` met `ALL=1`: *TRIP OK*, geen fouten. Schermafdrukken in /tmp/x4cd.
- Nieuwe plek = bouwfunctie met `kit()` + blok in `FAR` (ubahn.js) + `SIGHTS[dest]` (triplife.js) + id in `AWAY` en in de minikaart-check (`map.js`).
- README herschreven (18 dec, wens Sam: alle documenten up-to-date).

## W2a + X3a · thuis en Stelle 12 (LIVE 18 dec, `main` b5acd46, Vercel READY, akkoord Sam)
- Opzet + besluiten: `W2-X3-OPZET.md` (projectkopie `claude/akte-w2-x3-opzet.md`). Besluiten Sam: thuis eerst; **een vakmanschap-klus kost een half dagdeel** (`clock.spendHalf`, `S.day.half`, label „Morning (later)“; elke `spendTime` en `nextDay` zet het terug).
- **W2a** `js/home.js`: `homeEra()` (m61 moeder · k62 Katrin · k76 Katrin + baby · k83 Katrin + Jens · k92), `tableFor()` (tafel per maand/feestdag, Gezin < 30 = één bord), `homeInfo(key)`, `TOPICS` (19 avondeten-gesprekken, `if` per periode/Gezin), `supper(done)`, `homeEvening()`. *An evening at home* (End the day + dagplan `eve`) gaat nu naar de flat en opent het gesprek; Gezin +2 blijft, plus de keuze. Tafel thuis 's avonds tikken = avondeten. `S.home.used` (lui). `interiors.js`: flat per tijdvak alleen bij de eigen flat (`data.era`, `tableTop`): telefoon vanaf Akte II, wieg in Akte II, tv + Jens' deur vanaf Akte III, foto van je vader in Akte I; flat 3 heeft geen gezin meer.
- **X3a** `js/opspost.js`: bureau-item *Stelle 12* (één keer per maand, werkdag, vanaf dag 2, als er iemand met een post-eigenschap in je kartotheek staat): drie brieven, 60 s klok, stomen (vasthouden) → lezen (max. 2 regels Abschrift, onthult eigenschap + inbox) → (Akte III Westgeld: Abt. M / laten zitten) → dichtplakken. Schade = Gunst −1 en die persoon schrijft niet meer (`p.wary`). Zonder klok: keuzelijst. `S.post12`.
- Historicus + redacteur (één sonnet-agent) verwerkt; bronnen en spelvrijheid in `BRONNEN.md`.
- Test: `CH=1|2|3 [WED=1] node tools/bot/home.mjs` (twee avonden, schermafdrukken /tmp/w2a), `POST=1 [CLOCK=1]` voor Stelle 12; bot `PLAN=1 DAYS=1 KEEP=1 TEAM=1 SKIPSIDE=1` Akte I (2 beurten) en III (1): geen fouten.
- W2b + X3b: zie hieronder.

## W2b + X3b · tekorten en banden (LIVE 18 dec, akkoord Sam)
- Opzet: `W2-X3-OPZET.md` → *W2b* en *X3b*.
- **W2b** `js/short.js`: `S.short` (lui, blijft over de Aktes). **De rij** `queueGame(goods, done)` (12e plek, vier momenten, altijd *Show your card*): bij de levering op straat (`streetlife.choose`, keuze `queue`) en de Kaufhalle-rij als er Bückware is (`kaufQueue`, één keer per maand, kost een dagdeel). **Stammkunde** `vk` 0–3 → vanaf 2 elke maand iets onder de toonbank (`counterGift`). **Ruilen** `WISH[ch]` (I behang, II tegels, III fiets voor Jens): keten van drie buren, elk bezoek een half dagdeel, laatste stap betaal je uit het kistje (koffie/Bückware/Westgeld) of overal *Remind them who you are*; dagplan-regel `shortItem` op vrije dagen en 's avonds. **Trabant** `carSign` (`WAIT`: 5/9/13 jaar), `carCheck` (briefkaart, `carGot`), `shortLines` in het tussenstuk (ook 1992). **Telefoon** `telApply` (Akte I): lijst of Kessler (telefoon in de flat, `data.tel`; soms nachtelijk telefoontje, Gezin −1). Blok *Household* in *Your file › Family* (`shortHTML`/`bindShort`).
- **X3b** `js/opstape.js`: bureau-item *The tapes* na Stelle 12 (`tapeRow`), ook de bandrecorder in KW „Linde“ (vervangt het oude woordspel). 75 s klok, zes fragmenten met ruis: *Rewind* / *Type it* / *Leave it out* / *Make it clearer*. Eigenschap getypt zonder ruis = bevestigd, met ruis = vermoed; privé typen Geweten −1; aandikken of jezelf weglaten → `S.tapePad` → `tapeMonth` (45%: Gunst −3, Verdenking +3). Zonder klok: keuzelijst.
- **Fout hersteld (W2a)**: `S.home` was zowel de vlag van *Go home early* als de staat van het avondeten (crash na *Go home early*, onderwerpen herhaalden). Avondeten gebruikt nu `S.homeL`.
- Test: `CH=1|2|3 PART=queue|wish|car|tel|tape [CLOCK=1] [ALLTYPE=1] node tools/bot/short.mjs` (schermafdrukken /tmp/w2b, geen fouten); bot `PLAN=1 DAYS=1 KEEP=1 TEAM=1` Akte I (2 beurten) en III (1, SKIPSIDE): geen fouten.
- Historicus (×2) + redacteur verwerkt; bronnen en modelwaarden in `BRONNEN.md` → W2b/X3b.
- Nog open: interlude zegt „Married Katrin in 1966“, maar de bruiloft is 3-2-1962 en W2a noemt de huwelijksreis 1962 (interior.js zegt 1974). Gelijktrekken in nazorg.

## X3c + W2c + W2d · fotolab, vermomming, Skat, buiten, thuis botsen (LIVE 18 dec, `main` aea99e7, Vercel READY, akkoord Sam)
- Volledig in `W2-X3-OPZET.md` → *Stand X3c + W2c + W2d*. Kort: `js/opsphoto.js` (donkere kamer als bureau-item, `S.lab12`; cursus Abt. VIII in Akte II/III, `S.disg`, effect in schaduwen via `disgK` in `ops.js`), `js/weekend.js` (Skat in de „Gut Holz“, `S.skat`; dag buiten mei–sep, `S.outW`; nieuwe buitenplek `garden` in `interiors.js`; **`leisure.js` is de oude Kino/Kegel-module, niet overschrijven**), `js/clash.js` (avondregel thuis: broken/away/quarrel/ask/school/sleep, `S.clash`, `clashLate` uit Skat en *Stay late*, `awayNow` in `home.js`).
- Ook (wens Sam 18 dec): kantoorcamera op iPad (krant/knipsel weer in beeld, `resize` in `world.js` met `halfH`); pop-up „New Auftrag“ herhaalde in de eerste maand (`S.popQ` met `in`), pop-up komt na een gesprek alleen terug als je hem nauwelijks zag.
- Historicus + redacteur (één sonnet-agent) verwerkt; bronnen en spelvrijheid in `BRONNEN.md` → *X3c + W2c + W2d*.
- **Nazorg 18 dec avond (LIVE, `main` 8f7d538)**: kantoorcamera en bureau **terug zoals vóór 18 dec** (wens Sam: die waren goed); alleen verder omlaag kijken door te slepen (`look.pitch` tot −0,85, blik blijft 8 s staan, `main` 3f2c5d9); **dagen**: een avond die opgaat wordt nacht (`spendTime`), de dag eindigt pas met *End the day*, dus een rapport van die avond handel je dezelfde dag af; avondeten en W2d-botsing wachten op open kaartjes; kalender per maand is in elk spel gelijk (`monthDays` zonder `s.seed`). Bot-optie `DAYLOG=1` meldt datums die teruggaan. **Tijd per stap (`stepTime`)**: een Vorgang kost hoogstens één dagdeel per dag voor praten/kaartjes/typen/bellen (`S.day.paid`), veldwerk (`FIELD`: listen, search, shadow, drop, measure, photo, tapes, follow) een dagdeel per stap, `time` precies; `spendTime` stopt bij de nacht (alleen *End the day* of een nachtstap gaat naar de volgende dag). **Manpower (MP)** = wat anderen voor je doen (observatie Abt. VIII, Abt. 26, Abt. M, Zuführung, verhoor, kartotheek Abt. XII), per maand `rank().mk`; kaartkeuzes met `mk` gaan meteen van deze maand af (wat er niet meer is van volgende maand, `applyE`); *Go home early* kost geen MP meer maar de rest van de werkdag (één keer per dag, `S.home` en `S.talked` per dag via `nextDay`); teksten „this turn/next turn“ → maand/dag. Branch `fase-W2c` is achterhaald: werk verder vanaf `main`.
- Test: `CH=1|2|3 [CLOCK=1] node tools/bot/life2.mjs` (*LIFE2 OK*); bot `PLAN=1 DAYS=1 KEEP=1 TEAM=1 SKIPSIDE=1` Akte I (2), II (2), III (1): geen fouten.

## Controleronde (LIVE 19 dec avond)
- **Regel voor nieuwe code**: wat de speler start (strook, dagplan, knop) begint niet terwijl het scherm bezet is: vraag `engaged()` (`scene.js`). Een overgang naar een plek gaat via `stage()` of `holdFor()`, nooit met een losse `setTimeout`. Zet staat (gebruikt, gedaan, kosten) pas ná het gesprek, of zorg dat de start niet kan mislukken.
- **Kaartjes** (`modal`): een flow met meer stappen krijgt `lock: true`, of knoppen waarvan er één niets beslist. Een tik naast een kaartje drukt op de enige knop of op „Not yet“/„Walk on“/„OK“; anders gebeurt er niets (`game.js`).
- **De dag** wordt alleen tegengehouden door wat op je bureau ligt (`deskItems()`); verhaalkaartjes van een Vorgang wachten op hun eigen dag. Het einde van de maand (`endTurn`) vraagt wel alles.
- **1992** (`S.civ`): geen XP/punten/bevordering (`gainXP`), Notebook-tabs, `civWalker` (straat), `civInside` (binnen), geen `S.buck`. Nieuwe 1992-inhoud: daar aanhaken, niet in de DDR-takken.
- **Per tijdvak**: verzonnen of geroddelde eigenschappen via `fakeable(S.ch)` (`data.js`).
- **Tests**: `sh tools/bot/all.sh [filter]` draait alle losse tests (één regel per test, uitvoer in `/tmp/akt-all`); `uiwalk.mjs` (elk scherm per Akte, `VW=820 VH=1180` voor iPad), `flow.mjs`; de bot met `INV=1` bewaakt de spelstaat (meters, dagen, kaartjes, Vorgänge, Treffs, „undefined“ op het scherm). Onder zware belasting (twee testreeksen tegelijk) vallen `ctl` en `vl` soms uit op tijd of op een toevallige kandidaat; los gedraaid slagen ze. `ctl.mjs` stap 7 faalde al op `main` vóór deze ronde (keuzes buiten beeld) en slaagt nu.
- **Redesign**: het pakket staat als laatste blok in `css/style.css`. Nieuwe stijlregels voor koppen op een donker scherm niet als kale `h1`/`.kicker` schrijven maar binnen `#sheet`/`#modalCard`.
- Open, klein: het stadsplan opent met een lege strook onderaan; de ochtend in de wijk oogt donker (gevels in de schaduw); twee dagdelen kunnen dezelfde ruil-regel tonen (*tiles for the bathroom*).

## Manpower per dag (LIVE 20 dec, akkoord Sam)
- Wens Sam: manpower moet terugkomen, drie per maand was te weinig; het maandrapport moet mee veranderen. Gekozen: **elke speeldag vol**, **MP-inzet in het maandrapport**, **Plan hoger**, **weekmelding erbij**.
- `state.js`: `dayMk()` (per rang: 2 · 3 · 3 · 4 · 5; „Kurze Leine“ −1), `mkRefill()` (aan het begin van elke speeldag en van de maand), `mpState()`/`mpNote()` (beschikbaar en ingezet, per week en per maand), `deed()` telt nu ook per week en maand. `spend()` en `applyE` melden de inzet.
- `js/weekrep.js` (nieuw): `weekTurn(was, dy)` vanuit `nextDay`/`jumpTo` (nieuwe kalenderweek → `S.weekDue`), `weekReport()` (kaartje, opent als het scherm vrij is; ongeveer twee per maand), `mpRepHTML()`/`mpRepE()` voor het maandrapport.
- Plan: `planRes(n) = ceil(n × 1,5)` op het eigen deel van `QUOTA` (de hoofdmissies tellen er als voorheen bij).
- Teksten: HUD `x/dag`, briefing, hulp, Kaderakte („manpower a day“), bevordering, overuren („today“), End the day („unused today“).
- Nog niet gewogen op een echt speelverloop: kosten van acties (observatie 1, verhoor 2) zijn gelijk gebleven. Voelt het nu te ruim, dan eerst `dayMk` omlaag of het Plan omhoog, niet de kosten.
- Test: `tools/bot/mp.mjs` (ook in `all.sh`); bot `INV=1` Akte I (3), II (3), III (4) en 1992 tot het eindscherm: geen fouten.

## Q5 · vrijheid buiten het boekje (LIVE 20 dec, akkoord Sam vooraf; besluiten: alle vier, echt vroeg einde mag, zelf ontdekken)
- Alles in `js/frei.js`, lui in `S.frei`, geen saveversie. Niets ervan staat in het dagplan of de strook.
- **Thuis** (`homeFrei(key)` vanuit `interior.js`, alleen de eigen flat): radio en televisie → de West-zender (één keer per dag; nieuws uit `turn().news`, regel van wie thuis is, Geweten +1 per maand, kans dat het gehoord wordt; sept. 1961 „Blitz kontra NATO-Sender“; Jens en het deuntje → vraag op school). Kachel → **de losse tegel** als er iets ligt (geven aan thuis, bij een buur op de mat, verbranden). Nieuw in de flat: kleerkast met **de koffer** (`s_case`).
- **Kantoor**: in het kistje een vak **Asservate** (één in beslag genomen ding per maand, per tijdvak; `asservHTML`/`bindAsserv`); de lijst wordt soms nageteld. Dienstreis West: *A paperback for the coat pocket* bij de kiosk, controle op Friedrichstraße (`westBook`/`westControl`).
- **Persoonskaart**, onderaan uitklapbaar **Off the record** (`offRecordHTML`/`bindOffRecord`), elk één keer per persoon: *A word on the stairs* (waarschuwen; een IM of de mol meldt je), *Mislay a page* (zwaarste bevinding uit de kaart; Abteilung XII kan hem terugzetten), *Report on your own account* (Vermerk zonder bron: bevinding „zeker“ op de kaart, gevolg de maand erna in de post).
- **Gevolgen** via Verdenking: `freiMonth()` in `startTurn` (natellen, kaart en map kloppen niet, de tegel leeg, buur praat, wat er van je Vermerk kwam). **Twee waarschuwingen** (`warnCheck` → `S.freiDue` → `freiCard`, opent als het scherm vrij is): Dörre bij 45, Kessler bij 75; bij 100 het bestaande einde (`rules.checkOver`).
- **Vlucht** (de koffer): alleen als de maand een weg heeft (`ROUTE`: 1961-aug draad, -sep venster Bernauer Straße, -okt laatste vensters, 1962-jan geleend paspoort (kost Westgeld), 1989-aug Balaton, -sep Hongaarse grens, -okt dicht, -nov4 via de ČSSR); anders alleen terugleggen, met een hint naar de dienstreis. Kans = route − Verdenking/afluisteren thuis/Fuchs/Gunst; alleen of met het gezin (Gezin ≥ 50). Dubbele bevestiging; **een poging eindigt het spel altijd** (`S.frei.end` → `ending.finish`, eigen slottekst, geen gezins- en wijkalinea's).
- Eindscherm: regels *Off the record* (`freiLines`). Hulp: sectie *Off the record* (verklapt niet wat).
- Test: `node tools/bot/frei.mjs` (FREI OK; ook in `all.sh`). Bronnen: `BRONNEN.md` → *Spoor A · Q5*. Geen agent-ronde op de teksten.
- Niet gedaan / later: collega's aangeven (zit al in de Parteiverfahren van fase Apparaat); de vluchtroute zelf in 3D; smokkel voor anderen (brieven); balans van de kansen (Q9).

## Q6 · gezichten, stemmen, geluid (LIVE 20 dec, akkoord Sam vooraf; besluiten: beide stemvormen, alle drie soorten geluid, eigen hoofden voor de cast)
- **Hoofden** `js/faces.js`: `FACES` (±35 castleden, geboortejaar + stijl, per Akte overschrijfbaar in `e`), `faceId(naam)` (op de naam in het script, ook „Major Kessler“, „{N}“ na invullen), `faceFor(id, ch)` (leeftijd = `ERA_Y[ch]` − geboren), `buildHead(f)`, `faceOn(fig, root, f)` (Head-bot klein, eigen hoofd op die plek; alleen statische figuren), `withFaces(sc, script, ctx, S)` (geeft `op`-figuren het eerste castlid met hetzelfde lichaam). `figure(M, naam, x, z, ry, h, { face })` in `interiors.js`. Portretten in `talk.js`: sleutel bevat `id@Akte`; jij (`YOU`) ook; zachte vullamp. Nieuw castlid = één regel in `FACES` + (als de naam niet vanzelf matcht) één in `NAMES`.
- **Stemmen** (`audio.js`): `murmur(vo, letter)` (zaagtand door een formant per klinker), `speak(tekst, sp)` / `speakStop()` (speechSynthesis, en-GB als die er is), `voiceSetting()`/`setVoice()` (`akte-voice`: murmur | spoken | off). In `talk.js`: `VO` (toonhoogte per hoofdfiguur), `SP` (browserstem alleen Kessler, Thomas, Katrin, Fuchs, Pohl), `voiceOf()` leidt bijfiguren af van hun gezicht.
- **Muziek en omgeving** `js/music.js`: `startDirector()` (in `game.js` boot) kijkt elke 0,5 s naar `#title.open`, `body.ops`, `#modal.k-talk`, `body.dataset.mode` en `IX`; stukken `PIECES` (brass · folk · synth · bells · tense · title) met een eigen sequencer en galm; omgevingsbed per plek + losse geluiden (tram, auto, kerkklok, deur; wandklok en schrijfmachine op kantoor). `setMusic()` (`akte-music`). Het hoofdgeluid (`setSound`) zet alles stil (`onHush`). Voetstappen in `world.js` (`step()` bij lopen), menugeluiden in `ui.js` (`sfx.card`, `sfx.folder`, `sfx.toast`).
- Help: knoppen *Music* en *Voices* onder *Sound*.
- Test: `node tools/bot/q6.mjs` (in `all.sh`). Raster van portretten: `OUT=/tmp/q6` → `q6-faces.png`.
- Niet gedaan: gezichten op de geanimeerde wandelaars in de wijk; echte iPhone (browserstem en volume per toestel).

## G1 + G2 · licht en nabewerking (LIVE 20 dec, spoor C, akkoord Sam vooraf)
- `js/light.js` (lucht als LightProbe, schaduw in texelstappen, `roomLight` TL/gloeilamp) en `js/look.js` (filmlook per tijdvak in `postMat`). Regels voor nieuwe code: **nieuwe binnenruimte** via `room()` met `tl: true` voor dienstkamers; **helderheid buiten** blijft `hemi.intensity` (verborgen, de probe volgt); geen nieuwe AmbientLight in de wijk. Test `tools/bot/g12.mjs`. Details: `SPOREN.md` → spoor C.

## G3 · straatmeubilair en voorwerpen (LIVE 20 dec, spoor C)
- Regels voor nieuwe code: **nieuw straatding** = één `kind(...)` + plaatsing in `buildFurniture` (`js/furniture.js`) met een `ON`-regel (tijdvak/seizoen); het verschijnt pas bij een zichtbare gevelversie (`vis`). **Nieuw Poly Haven-model** = regel in `PH` (`tools/build-ph.mjs`) + naam in `PHM` (`assets.js`); eerst de thumbnail controleren op tekst en Westers uiterlijk. Auto's in de wijk zijn op halve schaal (0,5), dus Poly Haven-auto's ±0,42. Test `tools/bot/g3.mjs`, overzicht `tools/bot/g3show.html`.

## G4 · eigen figuren (LIVE 20 dec, spoor C, `main` afcab8a)
- Regels voor nieuwe code: **nieuw uniform** = blok in `OUTFIT` (`figs.js`) + naam in `UNI` (`assets.js`), wisselt mee via `setFigEra`; **cast-kleding** = regel in `CAST` (kleurregels `[deel, kleur, yMin?, yMax?]`, delen in `PART`); **eigen hoofd** op een geanimeerde figuur: `setHead(p.userData.f, face)`, vast over de Aktes met `p.userData.faceFn`; iets aan het hoofd hangen gaat via de houder (`wardrobe.wear` doet dat zelf). `fig_vopo` en `fig_post` zijn geen .glb maar uniformen op `fig_stasi`. Test `tools/bot/g4.mjs`; testcamera `world._camAt({ i | obj | group })`.

## G5 · gevels (LIVE 21 dec, spoor C)
- Regels voor nieuwe code: **nieuwe gevel in de wijk** via `facadeOld`/`facadeWBS`/`altStrip` in `world.js` (registreren in `FAC`, tekenen per tijdvak opnieuw); tekenfuncties lezen `FS` uit `facades.js` en maken hun `rnd` binnen de tekenfunctie (`seeded`). Plekken die zelf per tijdvak bouwen gebruiken de functies uit `opsCtx` (registreren niet). Loggia's: `platte3D`. Steiger: `scaffold(w, h, { sign })`. Test `tools/bot/g5.mjs`; `world.facStats()`.

## G6 · prestaties (LIVE 21 dec, spoor C)
- Regels voor nieuwe code: alles in de wijk wordt ná `buildColliders()` samengevoegd (`js/merge.js`). Iets dat zelf beweegt, knippert of per object van materiaal/zichtbaarheid wisselt: `userData.live = true`, of in de `skip`-set van het G6-blok in `world.js`. Veel dezelfde kleine dingen: InstancedMesh of `mergeGeometries` met één gedeeld materiaal (geen `mat()` per stuk). Na een wijziging: `node tools/bot/g6.mjs` (budget per scène). Console: `aktePerf()`.

## Q9 · balans (LIVE 21 dec, spoor A)
- Regels voor nieuwe code: **meters nooit rechtstreeks** (`S.gunst += …`), altijd via `applyE({ g, c, d, fam, bu, ki })` of `rep()`; dan gelden moeilijkheid en taaiheid vanzelf. Chips tonen ná `applyE(e)` op **hetzelfde object** `e`, anders tonen ze de kale waarde. Kansen: tel `lvOf(S).ch` mee (procentpunten). Zwaarte bijstellen doe je alleen in `js/balance.js`, met vóór en na `node tools/bot/balans.mjs gewoon` (en `ijver`, `mens`, `lui`).
- **Vrije modus** `S.free`: nieuwe hoofdlijnscène in `STORY` → id in `MAIN_SCENES` (`rules.js`); `kind: "main"` wordt vanzelf overgeslagen; `S.own.keeper` is dan `null`.
- `S.begun` = de maand die echt begonnen is; `resumeTurn()` maakt een onderbroken overgang af bij *Continue*.
- **Nooit code achter een `//` op dezelfde regel** (nu de derde keer).

## W4 · tweede loopbaan (LIVE 21 dec, spoor C, akkoord Sam)
- Staat lui in `S.w4` (`post`, `off`, `k`, `ch`, `last`, `did`, `im`, `disz`); `w4Row()` geeft de regel in de dagplanning (ochtend, ook in 1992), `shift()` kiest verhaal of loket.
- **Gunst 0 is niet meer altijd Bitterfeld**: `checkOver` vraagt eerst `diszHold(S)` (Akte II/III, één keer, niet in de late beurten); `ui.js` opent `diszCard()` als het scherm vrij is. Daarna geldt weer het gewone einde.
- `desk({...})` in `posten.js` is de gedeelde balie voor „één ding tegelijk“, met klok (`hard`) of zonder. Nieuwe fout bij het loket = regel in `mkTravellers`, `WANT` en `SAYS`; nieuw kenmerk = regel in `FEAT` + `mkLetters`. Elke reiziger heeft hoogstens één fout; `w4.mjs` controleert dat.
- Kaartje met een andere tekst per situatie: `alt: { if, text }` in `events.js` (`evView`). Rij portretten in één renderer: `portraitAll()` (`talk.js`), `lit: 1` = licht van voren.
- **Nieuw einde**: `ENDINGS` (state.js), `W4T`/`w4End` of `finish`, én achteraan in `FIELDS.end` (`b26.js`) met `V` omhoog en de oude lengte per versie in `readCode`.

## L1 · elke run een ander leven (LIVE 21 dec, spoor C)
- `S.leven` (alleen nieuwe spellen; altijd op `S.leven` testen). Wanneer een zijmissie begint: **`dueFrom(d)`**, nooit `d.from` (null = dit leven niet). Nieuwe zijmissie zonder datum in de tekst: opnemen in `PILE`.
- Los kaartje: `DECK[1|2]` in `levendata.js` (≤ 320 tekens, `at` = maanden); Akte III blijft `CONDITIONAL` in `events.js`.
- Gesprekskansen: `originTalk(p)` zit al in `talkChance`. Buur van een ander: `nbOf(p)`.
- `akte-lives-v1` onthoudt de laatste zes levens (voor L2). `spend()` bewaart meteen; wat één keer per maand mag gebeuren krijgt een `S.…T === S.t`-merk vóór het opslaan.

## Volgende fase (volgorde, besluit Sam 8 dec)
0. *25 metres*, D1, writers' room (I, II, III, epiloog) **allemaal in `main`, LIVE**. X1-opzet klaar en besloten.
1. X1a–c **LIVE** (9 dec). Fase X loopt door: X2 (IM-netwerk), X3, X4, X5 staan in ROADMAP, maar eerst punt 2 en 3 hieronder (hoofdlijn bouwen op de kalender).
2. Tabblad „Nr. 9“ en de scriptvelden: **N9 LIVE** (10 dec, `main` a4cd4e9).
3. B1 + B2 + B3 + B3b + B4 **LIVE** (10 dec): de hoofdlijn is van 1961 tot 1992 speelbaar. B5 · zijmissies als gesprekken: **B5a + B5b LIVE**, **B5c + B5d LIVE**. B5 klaar.
4. **X2 · IM-netwerk**: opzet + besluiten klaar (`X2-OPZET.md`, projectkopie `claude/akte-x2-opzet.md`). **X2a–c LIVE** (13 dec). **X2d LIVE** (13 dec, `main` 20be32e). X2 klaar.
5. **Q3/Q4 afronden** (fase Q34, opzet `Q34-OPZET.md`, projectkopie `claude/akte-q34-opzet.md`): **Q3a LIVE** (14 dec). **Q4a + Q4b LIVE** (15 dec). Q3/Q4 klaar.
5b. **W1 + X4** (opzet `X4-W1-OPZET.md`): **W1a–c LIVE**. **X4a + X4b LIVE** (16 dec). D2a–d + D3 + U1 + U2 **LIVE** (18 dec). **X4c + X4d LIVE** (18 dec).
5c. **X5 (langere hoofdlijn): nog niet** (besluit Sam 18 dec).
5d. Volledig plan tot het einde: `PLAN.md` (projectkopie `claude/akte-plan.md`). **W2 + X3**: W2a + X3a LIVE; W2b + X3b LIVE; X3c + W2c + W2d LIVE (18 dec, `main` aea99e7). **VOLGENDE: zie `SPOREN.md`** (A: klaar · C: L2 het archief als meta-spel · D: klaar). **Spoor B (uitbreiding van het verhaal) staat stil tot Sam het vrijgeeft (besluit 20 dec)**: geen nieuwe momenten, Vorgänge of gesprekken; redactie op bestaande tekst mag.
6. Kleine nazorg tussendoor: routes `kid`/`fuchs` (kan nu: de loopgrens ligt sinds W1b voorbij de Hochbahn); Brandt vaak de mol; labels stadsplan; tram van bovenaf; Trabant-boodschap niet era-gebonden.

## W6a · televisie en radio thuis (LIVE 21 dec, spoor D)
- Regels voor nieuwe code: **nieuw programma** = regel in `TV_EVE`/`RADIO` (`mediadata.js`) + een `case` in `body()` (`media.js`); **nieuwe zender** = regel in `TV_CH`/`RADIO_CH` (+ `WEST_CH`). West via `frei.westTune`. Test `tools/bot/media.mjs`.
