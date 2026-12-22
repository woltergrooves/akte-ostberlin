# X5 · langere hoofdlijn · opzet (spoor B, 19 dec)

Projectkopie: `claude/akte-x5-opzet.md`. Writers' room: dramaturg op deze opzet, daarna dialoog + redacteur + historicus op de scripts.

## Besluiten Sam (19 dec)
- **Fuchs handelt zelf**: ja. Een rivaal met een eigen plan per maand dat doorloopt, ook als jij niets doet; jij ziet sporen.
- **Niet nu**: Kessler die in 1989 kiest (G3), een speelbare sprong tussen de Aktes (G2), een nawoord na 1992 (G4).
- Deze chat: opzet + **Akte I bouwen**. Akte II en III (met Fuchs) elk in een eigen chat.

## Doel
1. **Meer hoofdmomenten** per Akte: I +3, II +4, III +4 (nu 12 / 12 / 14 → 15 / 16 / 18). Spreiding: geen maand krijgt er meer dan drie.
2. **Eigen bogen** voor Kessler, Pohl, Gerd en Fuchs, elk met één moment per Akte dat alleen over hén gaat (nu zijn ze vooral getuigen bij Thomas' verhaal).
3. **Gevolgen over de sprong**: elk nieuw moment zet één vlag die in de volgende Akte terugkomt als regel of keuze, en in het tussenstuk één zin krijgt.

## Regels (eerlijk mysterie)
- Een nieuw moment geeft **alle vier de kandidaten** (Katrin, Kessler, Pohl, Gerd) hoogstens een **zaadje**, voor elke save gelijk. Geen nieuwe **bevestigingen**: de telling blijft Akte I 1, II 2, III 3 (zie `AKTE1-WR.md`, mysterietest `tools/mystery.mjs`).
- Een regel met `if: S => S.own.keeper === …` mag alleen kleur geven die bij de anderen een even plausibele tegenhanger heeft (zoals de Olympia-regels in `lunch61`).
- Nieuwe momenten raken de nacht van 1962 niet: die blijft het hart (Nr. 9).
- Elk moment: aankomen → gesprek (met een derde die meekijkt, D3) → een keuze die iets kost → gevolg.

## De bogen
| Figuur | Akte I (nu) | Akte II | Akte III | 1992 |
|---|---|---|---|---|
| **Kessler** | **Nieuw: `kes61` *The tanks*** (28 okt. 1961): hij neemt je mee naar de Friedrichstraße om ‘het zelf te zien’; hij kijkt lang naar het westen en zegt iets over iemand aan de overkant. Zaadje voor zijn zus (Frau Brandes, `spandau76`) | `spandau76` (bestaat) kent `kesAsked61`/`kesQuiet61`: ‘You never asked again, after the tanks.’ Nieuw: *The drawer* (1977), hij laat je zien dat hij bewaart | `debt87` (bestaat) + nieuw: Kessler vraagt in 1988 om één regel weg te laten uit een rapport over Gisela | `kessler92` (bestaat) |
| **Pohl** | **Nieuw: `pohl62` *Forty-six*** (zo 26 aug. 1962): zijn verjaardag op de binnenplaats, het hele huis; zijn toost over Moskou 1937 (‘whoever writes about others is not written about’) is voor iedereen hetzelfde zaadje | `pohl77` (bestaat) + nieuw: zijn spoorboekje met jouw diensttijden (bij iedereen: zijn eigen diensten; bij de schrijver: de jouwe) | nieuw: Pohl met pensioen, de schoenendoos (alleen als hij de schrijver is; anders een doos dienstregelingen) | — |
| **Gerd** | **Nieuw: `bell62` *The doorbell*** (za 20 jan. 1962): Gerd legt een elektrische bel aan in je flat, een huwelijkscadeau van hem en Thomas; de draad loopt lang achter de plint | `wiring76` (bestaat) kent `gerdBell62`/`bellChecked62`: hij herkent zijn eigen draad | `fuse88` (bestaat) | — |
| **Fuchs** | (te jong: geb. ±1959) | **Fuchs handelt zelf** begint (1976), zie hieronder | gaat door tot de shredder | `fuchs92` (bestaat) |

## Fuchs handelt zelf (bouw in Akte II/III)
- Nieuwe module `js/fuchs.js`: `S.fx = { plan, step, seen, done }`. Elke maand van Akte II en III zet Fuchs één **zet** in gang (uit `FPLAN[ch]`), in twee stappen: voorbereiden → uitvoeren. Het loopt ook als jij niets doet.
- Jij ziet **sporen**, nooit de zet zelf: een la die anders ligt (kantoor-hotspot), een vraag van Kessler in de briefing, een regel in de post, een IM die op de Treff ‘a young comrade’ noemt.
- Merk je een spoor op (tikken, of de regel lezen), dan komt er een dagplan-regel *Something is not right*: **ermee confronteren** (gesprek met Fuchs), **toedekken** (de zet loopt, maar zonder schade), **aangeven bij Kessler**, of **laten lopen**.
- Zetten (voorstel, historicus toetst): Akte II · je IM overnemen (‘your Treff record is irregular’) · je doorslag lezen · in het archief naar 1962 vragen · je Westgeld-bonnen natellen. Akte III · zijn scriptie (hfst. 4 = jij, bestaat in `thesis84`) · Jens aanspreken bij de FDJ · je Treff-tijden aan Abt. VIII doorgeven · de OPK van 1988 (bestaat).
- Gevolgen: de meter `S.fuchs` (bestaat), wie de OPK in 1988 opent en hoe dik die is, en Fuchs' regel in 1992.

## Akte I · drie nieuwe momenten (nu bouwen)
| # | Beurt, datum | Moment | Gesprek | Derde | Keuze die iets kost | Vlag → later |
|---|---|---|---|---|---|---|
| 5b | 1961-okt, **za 28 okt.** ochtend | **The tanks** · Kessler rijdt je naar de Friedrichstraße, de tanks staan er nog | `kes61` (Kessler) | de chauffeur, Unterfeldwebel van het Wachregiment? → **een Vopo aan de afzetting** die Kesslers pas wil zien | vragen wie hij bedoelt / het opschrijven waar hij bij is / zwijgen | `kesAsked61` · `kesNoted61` · `kesQuiet61` → `spandau76` |
| 7b | 1962-jan, **za 20 jan.** avond | **The doorbell** · Gerd legt een bel aan in de flat | `bell62` (Gerd, Thomas kijkt mee) | **Thomas** aan de keukentafel, met het bier | bedanken / vragen waarom de draad zo lang is / Abteilung 26 laten nakijken (Kessler hoort het) | `gerdBell62` · `bellAsked62` · `bellChecked62` → `wiring76` |
| 9b | 1962-aug, **zo 26 aug.** middag | **Forty-six** · Pohls verjaardag op de binnenplaats, negen dagen na Fechter | `pohl62b` (Pohl) | **Herta Schulz** met de taart; Frau Riedel | terugtoosten / naar Moskou vragen / vroeg weg om flat 3 te bekijken | `pohlToast62` · `pohlMoscow62` · `pohlLeft62` → `pohl77` |

- Elk moment is een hoofd-Vorgang in `quest.js` (`kind: "main"`, `on`, `part`) met een kaartje (`talk` + kop + `scene`) en een script in `js/talksX5.js` (`TALKSX5`, in `rules.js` bij `TALKS`).
- Tussenstuk 1962 → 1976: één regel per boog uit de vlaggen (`x5Lines`, `turn.js`).

## Akte II en III (later, eigen chat per Akte)
- II: Fuchs begint (1976-apr); *The drawer* (Kessler, 1977-aug); Pohls spoorboekje (1976-nov); Gerd en de bel (`wiring76` aanvullen).
- III: Fuchs' zetten (elke maand); Kessler en Gisela (1988-jan); Pohls doos (1989-sep); een slotmoment Fuchs ↔ jij vóór de shredder.

## Open voor de historicus
- Kon een officier van een MfS-dienststelle op 28 okt. 1961 bij de Friedrichstraße komen, en wanneer trokken de tanks terug?
- Bestond er in jan. 1962 een elektrische deurbel als iets wat je zelf aanlegt (trafo, beltrafo)?
- Fechter: 17 aug. 1962. Een verjaardagsfeest op de binnenplaats negen dagen later: hoe ging een huis daarmee om?

## Stand Akte I (19 dec, LIVE)
- Gebouwd: `js/talksX5.js` (`kes61`, `bell62`, `pohl62b`), Vorgänge `x5k` (za 28-10-1961 ochtend, kantoor → de Wartburg), `x5b` (za 20-1-1962 avond, thuis, `op` flat met Gerd, Thomas, Katrin), `x5p` (za 25-8-1962 avond, plek `hof12` = binnenplaats Kollwitzstraße 12; niet zondag 26-8, want dan is *Sunday* `t5a`). Kaartjes in `quest.js` (`talk` + kop + `scene`).
- Dramaturg verwerkt: zwijgen kost iets (Kessler neemt je nooit meer mee), aangeven gebeurt vóór Thomas, weggaan van het feest is duur; zaadjes voor alle vier (Kessler: „on that side“ + de fles „K.“; Katrin: twee keer getypt op het kantoor; Gerd: de draad en de lamp; Pohl: de stoel door de muur en Moskou). Geen bevestigingen; de technische dienst vindt niets wat iemand vrijspreekt („you are shown only the first line“).
- Tussenstuk 1962 → 1976: `x5Lines` in `quest.js` (via `tunnelLines`).
- Vlaggen voor Akte II: `kesAsked61`/`kesNoted61`/`kesQuiet61` (→ `spandau76`), `gerdBell62`/`bellAsked62`/`bellChecked62` (→ `wiring76`), `pohlToast62`/`pohlMoscow62`/`pohlLeft62` (→ `pohl77`). Notities `n61kessler`, `n62bell`, `n62moscow`.
- Volgende: **X5 Akte II** (Fuchs handelt zelf begint; *The drawer*; Pohls spoorboekje; de vlaggen hierboven in `spandau76`/`wiring76`/`pohl77`).

## Stand Akte III (22 dec, LIVE; Sam gaf spoor B vrij voor X5 en W3)
- Drie hoofdmomenten: `x5g` *The word in line seven* (za 9-1-1988 avond, Kessler en Gisela in het stationsrestaurant; handeling luisteren `hall88`), `x5h` *The gap in the row* (za 16-9-1989, Pohls dienstboeken; sjouwen `paper89`), `x5f` *Chapter five* (vr 29-9-1989 avond, Fuchs; zoeken `fdesk89`). Het slotmoment ligt vóór 7 oktober, omdat de late beurten één dag zijn.
- Eerlijk mysterie: Fuchs heeft vier namen en geen antwoord, voor elke save gelijk; het boek van 1962 is uitgeleend. Geen bevestigingen. Pohls doos met doorslagen (`door89`) wordt niet genoemd.
- Vijf zetten in `FPLAN[3]`: `frage` (85-mrt → 86-sep), `klasse` (87-jun → 87-sep), `zeiten` (87-sep → 87-nov), `leser` (89-feb → 89-mei), `mass` (89-mei → 89-sep). Daartussen staan de scriptie, voetnoot twaalf en de OPK.
- Komt terug in `sister88`, `shred89`, `fuchs92`, `kessler92` (vlaggen `gis*88`, `five*89`, `pohlFetch89`).
- Fuchs' levensloop: 1977 in dienst, 1980–84 Potsdam-Eiche, 1987 bij jou.
- Test: `CH=3 PATH_=0|1|2|9 node tools/bot/fuchs.mjs`; `v4.mjs 3 x5g,x5h,x5f`; `CH=3 IDS=x5g,x5h,x5f QID=x5g:x5g:1,x5h:x5h:1,x5f:x5f:1 node tools/bot/b1.mjs 0..3`.
