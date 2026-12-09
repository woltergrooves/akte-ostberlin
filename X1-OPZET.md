# X1 · Dagen in de maand (opzet, 9 dec)

Doel (ROADMAP X1): een beurt = een maand met werkdagen, avonden en een weekend; dag en nacht. Tijd is schaars: dienst, gezin of jezelf. Missies en afspraken op een dag en een dagdeel; briefing en maandrapport blijven. De writers' room rekent op **twee hoofdmomenten per maand** (Akte I/II 12, Akte III 14, epiloog 8) op echte data.

## Kern
- De beurt blijft een maand: **briefing → de dagen → maandrapport**. Niets in F3/F4 vervalt.
- Binnen de maand loopt een **kalender**: echte datum met weekdag van dat jaar (`new Date(y, m, d)`), plus een **dagdeel**: `morning` · `day` · `evening` · `night`.
- Je speelt niet alle dertig dagen. De maand toont **de dagen die ertoe doen** (voorstel: 6–8): vaste afspraken + vrije dagen. Je springt van dag naar dag (zoals de kalender in *Persona*, maar droog en grijs).
- **Twee budgetten, elk met een eigen betekenis**:
  - **Manpower (MP)** blijft: wat anderen voor je doen (team, Abteilung M, Abteilung 26, observatie door VIII). Per maand, zoals nu.
  - **Tijd** is nieuw: wat je **zelf** doet. Elke handeling in 3D, elk gesprek, elke avond thuis kost dagdelen. Dit is de schaarste: dienst, gezin of jezelf.

## De dag
| Dagdeel | Werkdag | Vrije dag |
|---|---|---|
| morning + day | **Dienst**: kantoor, wijk, missiestappen, verhoor | gezin, jezelf, of toch naar kantoor (Gunst +, Gezin −) |
| evening | vrij: gezin, Kneipe, Treff, zijmissie | idem |
| night | alleen met een reden (nachtmissie, *Kellerassel*, schaduwen) | idem |

- **Nacht kost de volgende ochtend** (moe: die ochtend vervalt, of Gezin −). Geen straf als je die dag vrij bent.
- **Weekend per tijdvak** (historicus controleert): Akte I (1961–62) zaterdag nog werkdag, alleen zondag vrij; Akte II/III vijfdaagse werkweek (DDR vanaf 1967). Voor een MfS-officier telt dat maar half: *Bereitschaft* kan elke vrije dag opeisen (een kaartje dat je zondag afpakt).
- De **wereld volgt de klok**: `envFor()` neemt het dagdeel van `S.day` in plaats van een willekeurig dagdeel per beurt; weer per dag (zaad + datum). Kantoorklok en raam kloppen dan vanzelf.

## Wat er op een dag staat
1. **Vaste momenten**: hoofdmomenten op hun echte datum en dagdeel (`line61` 13-8-1961 morning, `moving61` 24-9 day, `night62` 14/15-9-1962 night, `candles89` 7-10-1989 evening…). Moet je erbij zijn; de dag springt erheen.
2. **Afspraken**: Treffs, verjaardagen, Katrins wensen („Sunday at your mother's“), de krant. Mag je missen, met gevolg.
3. **Vrije dagen**: hier kies je. Elke vrije dag biedt 2–3 dagdelen; per dagdeel één handeling (een zijmissie-stap, de wijk in, gezin, eigen onderzoek naar nr. 9).
- Zijmissies houden hun model (stapelen binnen de Akte), maar **elke stap kost een dagdeel**; datumgebonden (`once`) krijgen een dag.
- Late beurten (7 okt, 4 nov, 9 nov 1989) zijn **één dag** met al hun dagdelen.

## Gegevens en code
- `S.day = { i, part }`: index in de dagenlijst van deze maand + dagdeel. `S.days` = de lijst, gemaakt in `startTurn()` (`monthDays(T)` in nieuwe module `js/clock.js`).
- `monthDays(T)`: vaste momenten (`on: "1961-08-13"`, `part`), afspraken, feestdagen (`HOL_T`, `HOLIDAYS`), aangevuld met vrije dagen tot het streefgetal; gesorteerd op datum.
- `spendTime(n)` / `nextPart()` / `nextDay()` in `clock.js`; HUD toont „Sun 13 Aug · Morning“ (vervangt `envLabel`). Knop **End the day** naast **End the month**.
- Quest-velden: `on` (datum) en `part` op hoofdmissies en `once`; stap-veld `time` (dagdelen, standaard 1). Talk-scripts krijgen `on`/`part` in het momentenoverzicht, niet in de tekst.
- `endTurn()`: maandrapport zodra de laatste dag om is, of eerder via *End the month* (resterende vrije dagen vervallen; geen straf, wel „Days left unused“ in het rapport).
- Save: `SAVE_V` 3, `MIGRATE[2]` zet `S.day` op de eerste dag van de lopende maand.
- Bot: kiest per dagdeel de eerste open handeling, daarna *End the day*; `TIME=0` slaat de kalender over (snelle runs).

## Bouwvolgorde
- **X1a · klok en kalender**: `clock.js`, `S.day`, HUD, briefing toont de maand als agenda-strook, *End the day*. Bestaande inhoud werkt op „elke dag“. Save-migratie. Bot I/II/III zonder fouten.
- **X1b · wereld volgt de klok**: `envFor()` uit `S.day`, weer per dag, nacht kost de ochtend, weekend per tijdvak (historicus-pass).
- **X1c · afspraken op data**: `on`/`part` voor bestaande hoofdmissies en `once`-zijmissies; stappen kosten tijd; maandrapport „Days left unused“.
- Daarna (handoff punt 2): tabblad **„Nr. 9“** en de scriptvelden `ends`, `nr9`, `wit` in `talk.js`; dan Akte I opnieuw bouwen met de twaalf momenten op hun data.

## Stand X1a–c (9 dec, branch `fase-X1`)
- `js/clock.js`: `monthDays(s, HOL_T)` (pure functie, ook voor de migratie), `clockStart`, `spendTime`, `spendNight`, `stepTime`, `nextDay`, `jumpTo`/`questJump`, `endDay`, `navEndHTML`, `agendaHTML`, `unusedDays`, feestdagen (`holiday`, `easter`) en `freeDay`. Late beurten = één dag (`LATE_PART`: 7 okt avond, 4 nov dag, 9 nov nacht); augustus 1961 begint op de 13e (`START_D`).
- Nav-knop: *End the day* (volgende dag), op de laatste dag *End the month*. Dienstbuch houdt *End the month* (vroeg stoppen).
- Data: t1 13-8-61 ochtend · t2 15-9-61 nacht · canary 24-9-61 · t3 do 12-10-61 avond · t4 29-1-62 · t5 21-8-62 · t5a zo 26-8-62 · **t6 vr 14-9-62 nacht** (tekst „Saturday“ → „Friday“, Tunnel 29) · u1 27-4-76 · u2 13-7-76 · u3 23-11-76 · u4 20-12-76 · u5 za 13-8-77 · u6 za 8-10-77 ochtend · v1 15-3-83 · v2 11-9-84 · cocci 5-3-85 · v3 17-3-87 avond · vol5 za 6-6-87 nacht (Bowie) · v4 21-1-88 avond · v5 12-7-88 · v6 zo 7-5-89 avond · vol6 19-9-89 · v7 4-11-89.
- Nog niet: andere handelingen (wijk, verhoor, Treff) kosten nog geen tijd; *Bereitschaft*-kaartje; 3D-avond thuis (fase W).
- Bot: `DAYS=1` speelt eerst de dagen uit met *End the day*; `TIME=0` zet de kalender uit.

## Besluiten Sam (9 dec)
1. **6–8 dagen die ertoe doen** per maand; je springt van dag naar dag.
2. **MP blijft naast tijd**: MP = wat anderen voor je doen, tijd = wat je zelf doet.
3. Vrije avond thuis: **eerst een keuze** (Gezin +); de 3D-scène thuis komt bij fase W.
