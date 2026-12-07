# AKTE: overdracht voor de volgende chat

Lees dit bestand eerst. Het wordt na elke fase bijgewerkt.

## Project
- Stasi-simulator in de browser: three.js r160 via importmap, ES-modules, geen build-stap.
- Repo: `woltergrooves/akte-ostberlin`. `main` is altijd speelbaar. Roadmap: `ROADMAP.md` en `BRONNEN.md` in de repo (projectkopieën `claude/akte-roadmap.md`, `claude/akte-bronnen.md`).
- Richting en regels: `claude/akte-visie.md`, `claude/akte-schrijfbijbel.md`, hoofdlijn Akte I `claude/akte-tunnel-akte1.md`, bronnen `claude/akte-bronnen.md`. Wensen Sam: `claude/akte-hoofdlijn.md`. **Fundament-plan met besluiten Sam: `claude/akte-fundament.md`.** Oud verhaaloverzicht: `claude/akte-verhaal.md`.
- Speelbare versie: **Vercel, alleen de hoofdlink (productie)** https://akte-ostberlin.vercel.app. Project `akte-ostberlin` (id `prj_0t8lqbjU0Qoo5AbMBypBQmhW0OS1`, team `team_9sTfW7elg4plHXQQzq2Vij2Q`), gekoppeld aan de repo. Elke push naar `main` deployt naar productie; geen previews, geen artifacts. `.vercelignore` sluit `tools/` en `.md` uit.
- Na de push met de Vercel-tools (list_deployments) controleren dat productie `READY` is; alleen de hoofdlink geven.
- Doelapparaat: iPhone/iPad Safari.
- **Taal: de game is volledig Engels** (Britse spelling). Alleen Duitse periodetermen en echte citaten blijven Duits. **Geen Duits dat als Nederlands leest.** Code-commentaar mag Nederlands. Met Sam communiceren in het Nederlands.
- Repo moet als bron aan de sessie gekoppeld zijn om te kunnen pushen (`add_repo` met push). Geen force-push (wordt geweigerd); alleen fast-forward.
- Sam let op zijn gebruikslimiet: kort antwoorden, aan het eind een korte prompt voor de volgende chat.
- **Wens Sam (7 dec)**: zijmissies moeten echte missies zijn: grappige taken en doorlopende questketens met een vaste cast, met spel in 3D (volgen, afluisteren, zoeken, afgeven), niet alleen losse kaartjes. **Alles moet historisch kloppen.**
- **Wens Sam (7 dec, later)**: eerst het fundament herbouwen (fase F, `claude/akte-fundament.md`), daarna Q3 afmaken. Besluiten: manpower/quota als gereedschap in missies; bureaulaag gecombineerd als zijklussen (*Free time*); beurt = maand met tijdsprongen.

## Bestanden
- `index.html` (importmap, laadscherm, nav met **Dienstbuch**), `css/style.css` (huisstijl DDR × PS2). Geen emoji's.
- `js/data.js` (`CHAPTERS`, `TURNS` 41 beurten, rangen, `BUILDINGS` + `ERA_B` per Akte, `STORY_PEOPLE`, `generatePeople`, `ROLES`, `TRAITS`, `NEWS`, …), `js/events.js` (`STORY`, `CONDITIONAL`, `ROLE_TWIST`, `ROLE_SCENES`), `js/lexicon.js`.
- `js/quest.js` (Q0–Q3): `QUESTS`, `QEV`, `PLACES`, `SEARCH`, `LISTEN`, `SHADOW`, `NIGHT`, `DEAD`, `KID`/`kidOf`, `KEEPERS`, `chooseKeeper`, `clue`, `tunnelLines`, `TAPES`, `akte3Lines`.
- `js/game.js`: regels, interface, `envFor()`, `evView()`, `briefing()`, `finish()`, blok „Q0: QUEST-MOTOR + DIENSTBUCH“ (r. ±940, `questTapes()`), blok „F1: ÉÉN GIDS“ (`questScene()`, `deskItems()`, `freeItems()`, **F2: `HELP`, `helpKey()`, `helpFor()`**, `guideTop()`, `guideSections()`, `updateCoach()`), `boot()`.
- `js/mole.js` (R5): mol IM „Rimbaud“, zijlijn `m_<scène-id>` in het Dienstbuch.
- `js/world.js` + modules (zie repo), `js/walk.js` (joystick linkerhelft, slepen rechts). Kantoor-tappables: `telefoon`, `typemachine`, `dossiers`, `kalender`, `krant`, `onderzoek`, `gezin`, `kartotheek` (label-id `o:<key>`). `assets/models/`: 19 `.glb`. `cd tools && npm i` eerst.

## Quest-motor (Q0, uitgebreid in Q2/F2)
- Vorgang: `id, kind main|side, line, from, title, dienst, tease, start, cond(S), story, steps[]`. `story: <id>` = alleen starten als die scène deze beurt komt.
- Stapsoorten: `story`, `go`, `talk`, `card` (`office` = typemachine), `listen`, `search`, `night`, `shadow`, `drop`, `tapes`. `opt`, `auto`. Stapvelden mogen functies van `S` zijn. `A.qEnd(id)` sluit een Vorgang na een „nee“.
- **F2-stapvelden**: `help` (eigen uitlegregel), `phone: true` (telefoonstap; strook wijst het telefoon-label aan, opnemen opent de scène), `tap: true` (geen automatische aankomst; speler tikt het naamlabel), `hk` (eigen help-sleutel).
- State: `S.quests[id] = {s, t, done, lapsed, short}`, `S.track`, `S.qAuto`, `S.tunnel`, `S.own = {keeper, clues[], guess}`, `S.helpSeen`.

## De gids (F1 + F2)
- De strook onderaan = bovenste punt van het Dienstbuch (`guideTop()`): gevolgde Vorgang → open hoofdstap → *On your desk* → *Free time* → *Month done*. CSS-klasse op `#coach` = soort (`quest|desk|free|end`).
- Onder een queststap staat een uitlegregel (`.chelp`) zolang die mechaniek nog nooit is afgerond (`S.helpSeen[helpKey]`, gezet in `qAdvance`).
- T1 (5 stappen): telefoon → centrale leest de telex voor (`telex61`, via telefoon) → `go` Bernauer Straße → op Thomas tikken (`t1`) → Pohl op de trap (`t1pohl`) → rapport typen (`t1rep`, oude telex-keuzes, flag `moodLie61`). ‘How to play’ (Einweisung p.2) ingekort.

## Q3 (Akte III) — WIP, staat op `main`
- 7 dec op F1 gerebased en gepusht (`67240ad`, Vercel READY). Getest: Akte III V1–V7 + einde, geen fouten. (Branch `fase-q3` op GitHub is nog de versie vóór de rebase.)
- Inhoud: hoofdlijn V1–V7, zijlijnen The Volunteers 4–6, The golden house number, Contract workers, stapsoort `tapes`, epiloog `akte3Lines`. Historicus-pass verwerkt. Nog te doen: aanpassen aan het nieuwe beurtmodel (F3).

## Werkwijze
1. Repo clonen, branch per fase.
2. Testen: `/tmp/akt/sync.sh` (kopie site naar `/tmp/akt/site` + `window.__akg = {S, newGame, save, setMode, endTurn, closeModal, closeSheet, coach, guideTop, updateCoach, questDo, qStepOf}` aan einde game.js; serveren met `python3 -m http.server 8765` in die map) en `node /tmp/akt/run.mjs <beurten> [hoofdstuk]` (Playwright `/opt/npm-tools/node_modules/playwright/index.mjs`, `/usr/bin/google-chrome --use-gl=swiftshader --enable-unsafe-swiftshader --no-sandbox`, three via `ctx.route` naar `npm pack three@0.160.0` uitgepakt in `/tmp/akt/package`; start via sessionStorage `akte-fresh` = `{mods:[],ch}`). De bot volgt de strook (`coach.go()`); blijft een queststap twee keer gelijk, dan `questDo` (simuleert aankomst/tikken). Modals: sla knoppen met `.on` over; bij `tapes` woordknoppen aftikken, dan `#nx`. Free time → *End turn*. `KEEP=1` houdt de bot in dienst (gunst/resultaten). Scripts opnieuw maken in een nieuwe sessie.
3. Commit, `--ff-only` in `main`, push (`-c push.negotiate=true`) — **eerst Sam om akkoord vragen**. ROADMAP en dit bestand bijwerken.
4. Vercel `READY` controleren, alleen de hoofdlink.
5. Schrijven volgens de schrijfbijbel: opzet → tekst → redactie → historicus-pass (aparte agent) → bouwen.

## Status (klaar)
- Fase 1 t/m 5g-2, R1–R5, visie-fase. Q0 + Q1 (79a2afe). Q1-nazorg + Q2 (7e0a471). F1 · één gids (10ad516). Q3-WIP (67240ad, live).
- F2 · tutorial = T1 (b43ede0) + F2b · paneel altijd onder infobalk en strook (`fitSheet()` meet onderkant `#hud`/`#coach` → CSS-var `--sheetTop`; `.chelp` verborgen bij open paneel) — beide live (4eb11f8).

## Volgende fase
1. **F3 · beurtmodel** (beurt = maand met tijdsprongen), daarna F4 (Dienstbuch als hub) en F5 (missie-acties in 3D) volgens `claude/akte-fundament.md`. Q3 meenemen in F3.
2. Nazorg (Q8): Brandt is vaak de mol; Hochbahn zonder treinen; labels stadsplan; tram van bovenaf; Trabant-boodschap niet era-gebonden.
