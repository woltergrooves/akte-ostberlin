# Roadmap

Opgeschoond op 6 dec 2026. Richting: `claude/akte-visie.md`. Schrijfregels: `claude/akte-schrijfbijbel.md`. Hoofdlijn Akte I: `claude/akte-tunnel-akte1.md`. Gecontroleerde feiten en bronnen: `BRONNEN.md`.

Werkwijze: elke fase een eigen branch, daarna `--ff-only` in `main`. `main` is altijd speelbaar. Elke push naar `main` gaat live op Vercel (alleen de hoofdlink).

---

## Klaar (kort)

| Fase | Wat |
|---|---|
| 1, 1b | Korter spel, drie meters, PS2-look, eigen huisstijl (staal, Dymo, telex), Prenzlauer Berg |
| 2 | 19 low-poly `.glb`-modellen (meshopt), Node-werkplaats `tools/`, laadscherm |
| 3 | Engels, echte gebeurtenissen 1983–89, nieuws/feestdagen/leuzen, handboek *Allowed or not?* + *Chronicle*, tikbare voorbijgangers, binnenruimtes, prikbord met draden, IM's met loyaliteit, minigames, Daily Akte, geluid, RPG (XP, vaardigheden, verhoor, inventaris, reputatie) |
| 3F, 4 | Kaderakte, eerste-persoonshanden, camera, animaties, nieuwe grens (`border.js`) |
| 5a–5f | Lopen in 3D, betere graphics, West-Berlijn leeft, echte straten, satire uit het Westen, dag/nacht en weer, ramen en deuren, nieuwe start |
| 5g-1, 5g-2 | Gebeurtenissen als kaartje, personendossier als map |
| R1–R3b | NPC's per save anders (rollen), levende NPC's (`life.js`), echt stratenplan, stadsplan, vrije tijd |
| R4–R4c | Drie Aktes (1961–62, 1976–77, 1983–89), alles per tijd, eigen keuzes tussen de Aktes, interactieve vrije tijd |
| R5 | Echte namen op afstand, mol-mysterie IM „Rimbaud“, kortere menu's |

Details van de oude fases staan in de git-geschiedenis van dit bestand (commit `c1f3017`).

---

## Fase F: het fundament voor missies (7 dec 2026)
Besluiten Sam: manpower/quota/jaarbeoordeling worden gereedschap binnen missies; de vrije bureaulaag blijft, gecombineerd als korte zijklussen in het Dienstbuch; beurten blijven per maand met tijdsprongen (briefing → vrij spelen → rapport).
- **F1 · Eén gids — KLAAR (branch `fase-F1`).** Oude 1983-tutorial (`TUT`) weg. De strook onderaan toont altijd het bovenste punt van het Dienstbuch (`guideTop()`): gevolgde Vorgang → open hoofdstap → zaken op je bureau → vrije tijd → einde maand. Dienstbuch-tab Auftrag toont dezelfde lijst (`guideSections()`); verhaalkaartjes die al een missiestap zijn, staan niet los op het bureau (`questScene()`).
- **F2 · Tutorial = T1 — KLAAR (branch `fase-F2`).** Stapveld `help` + standaardregel per mechaniek (`HELP`, `helpKey()`, `helpFor()` in game.js); getoond in de strook (`.chelp`), alleen tot die mechaniek één keer is afgerond (`S.helpSeen`). T1 = telefoon opnemen (telex voorgelezen door de centrale, `phone: true`) → lopen met wijzer (`go`) → op Thomas tikken (`tap: true`, geen automatische aankomst) → Pohl op de trap → rapport typen (`t1rep`, keuzes van de oude telex). ‘How to play’ ingekort.
- **F0 · Onderhoud vóór F3 — KLAAR (branch `fase-F0`).** (1) Testbot in de repo (`tools/bot/`: `sync.sh` + `run.mjs`). (2) Saves met versienummer (`SAVE_V`, `MIGRATE`, `migrate()`). (3) `game.js` (2450 regels) gesplitst in modules zonder gedragswijziging: `state.js` (S, helpers, opslaan; `S`/`world` zijn live exports, wijzigen via `setS()`/`setWorld()`), `turn.js`, `rules.js`, `ending.js`, `qengine.js`, `dienstbuch.js` (+ gids), `ui.js`, `kartei.js`, `wijk.js`, `interior.js`, `map.js`; `game.js` = alleen start. `world.js` (één `createWorld`-closure, sterk verweven) bewust niet gesplitst; nieuwe 3D-missiecode in F5 komt in een eigen module.
- Q3 (Akte III, WIP) staat sinds 7 dec op `main` (67240ad), getest t/m V7 + einde.
- **F0 · Fundament-techniek — LIVE (7 dec, `main` 8001ded).** Testbot `tools/bot/`, saves met versienummer (`SAVE_V`/`MIGRATE`), game.js gesplitst in modules.
- **F3 · Beurtmodel — LIVE (7 dec).** Maand = briefing → vrij spelen → maandrapport. Briefing toont *This month* en opent het Dienstbuch (`briefOrders()`). Zijmissies lopen door binnen dezelfde Akte, hoogstens 3 maanden (`SIDE_MONTHS`); veld `once` voor datumgebonden missies (canary, t5a, vol5, vol6). Maandrapport (`monthReport()`): per gesloten Vorgang *Report it* / *Leave it out*; Plan telt de hoofdmissies van het jaar mee (`mainsInPlan()`); *Round up the figures*. Manpower: `questTeam()` (Abteilung VIII, 1 MP, geen XP, schaduwen 30% kwijt). Alles in `qengine.js`. `SAVE_V` 2 (`MIGRATE[1]`: Plan + maandlog).
- **F4 · Dienstbuch als hub — KLAAR (branch `fase-F4`).** Tabs *Auftrag* · *Neben* (met ingeklapt *Erledigt*) · *Akten* (subtabs Card index, Case, IM-bord) · *Post* (inbox) · *Your file* (Who writes, Targets, Family, Kaderakte). Bestaande views (`cartotheek`, `caseView`, `molView`, `inboxView`, `calendarView`, `familyView`) renderen in de hub-body. `openDienstbuch(tab, sub)`; opent niet dubbel op de stapel (`sheetTop()`). Kantoor-hotspots openen het juiste tabblad (map → Post, kast → Akten, rode map → Case, kalender → Targets, foto → Family; map heeft een vangnet van 1,6 s als de handanimatie hangt). Nav: knop *Card index* weg (4 knoppen). Badge Dienstbuch telt ook ongelezen post.
- F5 missie-acties in 3D.

## Nu: van scènes naar questlines

### Q0 Fundament: Dienstbuch en quest-motor — KLAAR (7 dec 2026)
- [x] Quest-motor (`QUESTS`, stappen, voorwaarden `cond`/`story`, stapvelden als functie van de save).
- [x] Dienstbuch met Auftrag / Nebenvorgänge / Erledigt / Your file; volgen = wijzer + baken.
- [x] 3D-stappen: ga naar, praat, luister af (generiek `LISTEN`), zoek (generiek `SEARCH`), **volg/schaduw** (`SHADOW`, gezien/kwijt-meter), **geef af** (`drop`).
- [x] Eigen-dossierbord (`S.own`).
- [ ] 5g-3: Files/Family als kaartjes (naar Q8).

### Q1 Proefstuk: Akte I „Akte Tunnel“ — KLAAR (7 dec 2026)
- [x] T1–T6b, T5a; dode per save; vier dossierkandidaten. GI-terminologie, straf acht maanden.
- [x] Zijlijnen Akte I: *The canary* (serieus, ontruiming Bernauer Straße), *Sunday* (serieus/warm), *Muckefuck* en *Visitor: Adenauer, K.* (grappig), begin questketen **The Volunteers** (grappig).
- [x] Era-nazorg: geen Kaufhalle/Intershop/„Kreisdienststelle“ in Akte I, winkelschappen en prikbord per tijd, epiloog eigen dossier per keeper.
- [x] Speltest paden A/B/C door Akte I en II, 0 pageerrors.

### Q2 Akte II hoofdlijn en zijlijnen — KLAAR (7 dec 2026)
- [x] U1–U6: het kind van de dode (Monika Wendt / Peter Brenner Oost of West / Sabine Lenz), Kesslers grijze map, Thomas en de Biermann-lijst, OPK „Turbine“ (broer of staat), de bank, Republiktag, de map naar Abteilung XII (Fuchs leest het etiket).
- [x] Tweede ronde dossier-aanwijzingen: Katrin (de naam), Kessler (Dymo-sleutel), Pohl (telefoon), Gerd (de deurbel).
- [x] Mol „Rimbaud“ als zijlijn in het Dienstbuch (alle vijf scènes, Akte I–III).
- [x] Zijlijnen: *A parcel for Spandau* (Kessler en zijn zus), *Brandt's flat* (Schwarzwohnen), *The telephone*, **The Volunteers** deel 2–3 (*Operation Banana*, *Payment in kind*).
- [x] Historicus-pass (aparte agent), punten verwerkt (BRONNEN.md).

### Q3 Akte III hoofdlijn en zijlijnen
- [ ] Fuchs vindt het tunneldossier van 1962; wat erin staat, hangt af van wat jij toen schreef.
- [ ] **Bandopnames doorzoeken** (*Her Story*): transcripties op trefwoord, ook voor het eigen dossier en de mol.
- [ ] **Jouw rapport typen** aan het eind van een beurt: wat je weglaat, beschermt mensen en verhoogt de verdenking.
- [ ] Morele keuzes onder tijdsdruk (*Papers, Please*) bij 7 oktober en 9 november 1989.
- [ ] Zijlijnen Akte III.

### Q4 Finale en epiloog
- [ ] November 1989: welke dossiers vernietig je (bestaat, koppelen aan de hoofdlijn).
- [ ] **Epiloog in 3D**: leeszaal van het archief, 1992. Je leest wat er over je geschreven is, en door wie. Onthullingsscène per dossierkandidaat.
- [ ] Galerij van eindes en gevonden waarheden.

### Q5 Vrijheid buiten het boekje
- [ ] Zelf handelen zonder opdracht: West-radio, smokkelen, iemand beschermen, verraden, overlopen. De geschiedenis blijft vast als ankerpunten.

### Q6 Gezichten, stemmen, geluid
- [ ] Portretten in één stijl voor de hoofdpersonages, ouder per Akte.
- [ ] Een paar ingesproken zinnen of goede TTS (Kessler, Thomas, Katrin, Fuchs, Pohl eerst).
- [ ] Muziek per Akte (1961 kil koper, 1976 folk en jazz, 1989 synthesizer); geluid tram, regen, voetstappen.
- [ ] Thuis als eigen 3D-scène (Katrin, Thomas, later Jens).

### Q7 Koppeling Berlin Metro Life
- [ ] Archief Lichtenberg (U5 Magdalenenstraße) als poort, dezelfde mensen 35 jaar later via een save-code, spookstations op de U8.

### Q8 Techniek
- [ ] Prestaties op oudere iPhones, PWA met app-icoon.
- [ ] Modellen: kartotheekkast, bandrecorder, Kessler/Fuchs/Katrin/Jens als eigen figuren, Ikarus-bus.
- [ ] Nazorg: Brandt is vaak de mol (pool 28–35 jaar te klein), Hochbahn zonder treinen, labels stadsplan overlappen bij ver uitzoomen, tram van bovenaf controleren.

### Q9 Balans (als laatste)
- [ ] Moeilijkheid, kansen, meters, XP-tempo, aantal MP per beurt.
- [ ] Moeilijkheidsgraden en een vrije modus zonder verhaal.
- [ ] Pas na Q1–Q4: balanceren op een spel dat nog verandert, is dubbel werk.

---

## Geparkeerd
- 1950-modus (Aufbau 1950–1983): gebouwd en op 4 dec teruggedraaid, commits `736a35a`, `ca4936a`, `7e1674b`.
- Zelf microfoons plaatsen: past niet bij een bureau-officier; Abteilung 26 aansturen via de telefoon.
