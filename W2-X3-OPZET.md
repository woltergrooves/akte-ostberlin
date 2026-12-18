# W2 + X3 · je eigen leven en vakmanschap (opzet, 18 dec)

Doel: het leven naast het werk, en het werk zelf als iets wat je met je handen doet. Projectkopie `claude/akte-w2-x3-opzet.md`.

## Besluiten Sam (18 dec)
- **Thuis eerst** (W2a), daarna tekorten (W2b), Kneipe/datsja (W2c), botsen (W2d).
- **Een vakmanschap-klus kost een half dagdeel** (twee klussen per dagdeel). Nieuw in de klok: `S.day.half`.
- Deze chat: opzet + **W2a** + **X3a**.

## Volgorde
| Fase | Wat | Status |
|---|---|---|
| W2a | Thuis als 3D-scène per Akte, avondeten als kort gesprek, de tafel zegt iets over de maand | deze chat |
| X3a | Post openstomen (Stelle 12) | deze chat |
| W2b | Tekorten als spel: rij, Bückware, ruilen, Trabant-wachtlijst, telefoonaanvraag (lopen over de Aktes) | volgende |
| X3b | Banden uitwerken: luisteren, typen, wat je weglaat | |
| X3c | Fotolab en vermomming | |
| W2c | Kneipe, datsja, volkstuin; Skat met vaste spelers | |
| W2d | Werk en thuis botsen: Gezin en Geweten krijgen gevolgen | |

## W2a · thuis (`js/home.js`)
- **Wie aan tafel**: 1961 tot de bruiloft je moeder · daarna Katrin · Akte II Katrin en Jens als baby (geb. nov. 1975) in de wieg · Akte III Katrin en Jens (kind) · 1992 Katrin en Jens (16). `famL()` blijft de bron voor de naam.
- **De flat per tijdvak**: alleen bij de eigen flat (`data.home`), niet bij flat 3. 1961–62 zonder telefoon en tv, kanten kleedje, foto van je vader; Akte II wieg bij het raam, telefoon; Akte III tv, de deur van Jens' kamer, foto Ahlbeck 1974; 1992 dezelfde kamer met een westerse tv-gids.
- **De tafel**: `tableFor()` per maand en tijdvak (feestdagen, Kaffee-Mix vanaf aug. 1977, bananen met Kerstmis, Westpaket). Zichtbaar als borden/schaal/fles in 3D en als eerste regel van het gesprek. Gezin laag = koud eten, één bord.
- **Avondeten**: *An evening at home* (End the day, dagplan `eve`) gaat nu naar de flat en opent een kort gesprek (`supper()`): één onderwerp per avond uit een pool per tijdvak, 2–3 keuzes, gevolgen klein (Gezin, Geweten, soms Verdenking). Basis Gezin +2 blijft. Onderwerpen worden niet herhaald (`S.home.used`). Tikken op de tafel thuis 's avonds = ook avondeten.
- Geen saveversie nodig (`S.home` lui).

## X3a · post openstomen (`js/opspost.js`)
- **Historisch kader** (bronnen in `BRONNEN.md` → X3a): Abteilung M had eigen kamers („Stelle 12“) in de Briefverteilämter; daar werd gesorteerd op Fahndungslisten; een koerier bracht de selectie naar MfS-gebouwen, waar brieven met hete stoom werden geopend (koude stoom voor inlagen). Westgeld werd eruit gehaald. De auftraggebende Diensteinheit kreeg sendungen of kopieën. **Spelvrijheid**: jij gaat zelf naar Stelle 12 om de brieven op jouw Fahndungsauftrag te bekijken, en de Abt. M-man laat je ze zelf openen. Dat openen in Stelle 12 gebeurde, en door een KD-officier, is niet bevestigd; zo staat het ook in `BRONNEN.md`.
- **Wanneer**: één keer per maand, vanaf de tweede dag, als bureau-item in de ochtend (*Stelle 12*), zolang er iemand in je kartotheek staat met iets wat per post gaat. Kost een half dagdeel.
- **Spel** (60 s echte klok, „the post leaves at noon“), drie brieven: (1) **stomen**: knop vasthouden, de klep komt los, het papier wordt nat; te vroeg trekken = scheur, te lang = de inkt loopt; (2) **lezen**: tik hoogstens twee regels voor de Abschrift; een regel met een eigenschap onthult die (zoals een band); (3) **dichtplakken**. Schade = de ontvanger merkt het (Gunst −1, de persoon wordt voorzichtig). Akte III: Westgeld in de brief → *For Abteilung M* of *Leave it in*.
- Zonder klok (*Simple missions*, bot): keuzelijst per brief.

## Later in W2/X3
- W2b–d en X3b–c: eigen opzet-paragraaf bij de start van die fase.
