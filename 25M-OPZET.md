# *25 metres*: opzet (8 dec 2026)

Zijmissie op een echt geval, F5 afmaken. Werkwijze schrijfbijbel: opzet → tekst → redactie → historicus-pass → bouwen.

## Het echte geval (wat vaststaat)
- Mei 1978: drie West-Berlijnse kinderen (twee meisjes, een jongen) trappen een voetbal over de Muur.
- De Stasi legt vast dat de bal „ca. 25 meter van de grensmarkering“ ligt en fotografeert de teruggave; de kinderen krijgen hun bal terug.
- Bron: Philipp Springer, *Der Blick der Staatssicherheit* (Sandstein, 2020); Guardian (Oltermann, 2019/2020).
- **Niet bekend** (dus niet beweren): de precieze plek, wie de bal terugbracht en hoe, het aantal foto's, de naam van de kinderen, welke dienst het rapport schreef.

## Wat het spel ervan maakt
- **Plek**: onze eigen grensstrook (`border.js`, Prenzlauer Berg / Wedding). Verzonnen plek, echte gebeurtenis; bronjaar in het handboek („Based on a Stasi file, May 1978“).
- **Satire**: een bal is een *Grenzvorkommnis*. Het rapport wil 25,00 m, niet „about 25“. Drie kinderen staan aan de overkant te wachten terwijl jij meet.
- **Vaste cast**: Frau Grabowski en Herr Mundt (*The Volunteers*) zagen de bal vanaf hun bank en melden het, met tijdstip.

## Verloop (4 stappen, ±5 min)
1. **Kaartje** (Kessler of de Volunteers): melding „a foreign object in the border strip“, 10.40 uur.
2. **`measure`**: van de grensmarkering tot de bal, in de strook (met begeleider van de Grenztruppen). Doel 25,00 m, marge 2 cm.
3. **`photo`**: de bal *in situ* (Lichtbild 1), daarna de teruggave van een afstand (Lichtbild 2).
4. **Kaartje, afronding** (3 keuzes, droog): wat gaat in het rapport?
   - *Measurements only* (Gunst +1): „25,00 m. Ball, leather, brown. Returned.“
   - *Note the children* (d +2): namen kun je niet weten; je beschrijft jassen en een sjaal. Kessler: „Very thorough. For a ball.“
   - *Suggest „negative enemy forces“* (g +2, c −2): het rapport krijgt een zin die niemand gelooft en iedereen tekent. (Alleen als de historicus-pass bevestigt dat die formulering bij dít geval hoort; anders vervalt deze keuze.)
- Maandrapport: één regel („Ball returned. 25,00 m.“).

## Regels
- Kinderen zijn West-Berlijners: geen gevaar, geen schoten, geen dreiging. De grap is de ernst van de staat, niet de kinderen.
- Fictieve namen voor alle gewone mensen; geen claims over wat op de echte foto's staat.
- Teruggave: alleen wat de bron zegt (de bal ging terug en werd gefotografeerd); hoe precies, laten we vaag (de Grenztruppen „arrange it“).

## Besluiten Sam (8 dec)
1. **Akte II · 1977-aug** (`once` niet nodig: zijmissie zonder datum, open tot eind Akte II). Bronjaar 1978 vermelden.
2. **Teruggeven: speler kijkt en fotografeert** (Lichtbild 2 van een afstand); hij gooit niet zelf.

## Historicus-pass (te controleren)
- Wie documenteerde zoiets in 1978: Grenztruppen + MfS HA I (Abwehr in de Grenztruppen), of de Kreisdienststelle? Mag de speler (KD Prenzlauer Berg) erbij zijn?
- Mocht een MfS-officier de strook in, met begeleiding?
- Hoe werden voorwerpen teruggegeven aan West-Berlijn (via de West-Berlijnse politie, over de Muur, aan een GÜSt)?
- Is „negative enemy forces“ in de bron aan de bal gekoppeld of aan de gloeilamp (1987)?

## Stand (8 dec, branch `fase-25m`)
- Gebouwd: Vorgang `m25` (Akte II · 1977-aug, lijn *State border*, geen `once`): telex via HA I → `measure` in de strook (wereld ×5,1 = meters op het lint, `free`: elke aflezing telt) → Lichtbild 1 (bal) → Lichtbild 2 (Unteroffizier met de bal) → rapport met 3 keuzes (wat het lint zei / „25,00 m“ / „approx. 25 m“). Uitkomst in `S.tunnel.m25` (`d`, `pics`, `wrote`).
- Code: `OPSDEF` in `quest.js`; `questMeasure` in `qengine.js` (stapsoorten `measure`/`photo`, terugval-kaartje zonder 3D, dubbele start geblokkeerd); `opsmeasure.js`: `start`, `scale`, `free`, `read`, `ball`, `guard` (laag-poly Unteroffizier), `strip`; `world.js`: `opsCtx().strip(on)` laat je tijdens de actie de strook in.
- Historicus-pass (aparte agent): kern klopt; gewijzigd: melding „relayed by the HA I liaison at the Grenzregiment“, pas van HA I, „The file has a photograph of that, and nothing else.“ Bron in `BRONNEN.md`.
- Getest: `tools/bot/m25.mjs` (390×844, piloot): hele Vorgang, 25,07 m, twee scherpe foto's, geen fouten.
