# Koppeling Akte → Berlin Metro Life (Q7)

Besluit Sam (20 dec): alleen aan de kant van Akte. Berlin Metro Life (`woltergrooves/berlin-metro-one`) is nog niet aangepast; dit bestand beschrijft wat het later kan inlezen.

## Wat de speler ziet
- Op elk eindscherm een blok **Berlin, 2026**: iemand leest jouw naam in de leeszaal van het Stasi-Unterlagen-Archiv in Lichtenberg (U5 Magdalenenstraße, langs de oude centrale, leeszaal Frankfurter Allee 204), op de terugweg rijdt de U8 onder de Alexanderplatz door (spookstation tot 1990). Wie er leest: eerst wie je ten onrechte liet oppakken, dan wie je het zwaarst trof (gevangen of zersetzt), dan het kind van nummer 9, dan Jens (`reader()` in `js/b26.js`).
- Daaronder de code (`AKTE-XXXX-XXXX-XXXX-XXXX`) met *Copy code*.
- De laatste vijf codes staan op het titelscherm onder *Archive* (`localStorage` `akte-codes-v1`).

## Formaat
- `AKTE` + 14 tekens body + 2 tekens controle, Crockford base32 (`0-9A-Z` zonder I, L, O, U), streepjes per 4. Lezen: hoofdletters, streepjes/spaties weg, `O`→`0`, `I`/`L`→`1`.
- Body = één getal (mixed radix): eerst `v` (versie, mod 8), daarna de velden in de volgorde van `FIELDS` (elk mod het aantal waarden). Index 0 = onbekend.
- Controle: `sum(body)` (zie `js/b26.js`), 10 bits → 2 tekens.
- Referentie-implementatie: `codeOf(S)`, `readCode(code)`, `FIELDS`, `V` in `js/b26.js`. Kopieer `readCode` + `FIELDS` letterlijk naar Berlin Metro Life.

## Velden (versie 2; versie 1 = dezelfde velden, `end` met de eerste 11 waarden, zie `readCode`)
| veld | waarden |
|---|---|
| end | overgelopen, gearresteerd, overgeplaatst, nee, major, kantoor, werk, naam, westen, flight (Q5-vlucht); **vanaf versie 2**: bron, slagboom, brieven, tafel, paginas, alleen |
| ch | Akte waarin het spel eindigde: 1, 2, 3, 4 (= 1992) |
| rank | 0 Leutnant … 4 Oberstleutnant |
| keeper / guess | wie IM „Fenster“ was / wie de speler dacht: pohl, gerd, kessler, katrin |
| kid | het kind van nummer 9: monika, peterE, peterW, sabine |
| dead | de dode van 15-9-1962: Horst Wendt, Ilse Brenner, Achim Lenz, Bernd Kalinke |
| report62 | true, edited, false |
| thomas / kidEnd / katrin / kessler | 1992: forgave, not, never |
| writer | kind, ask, quiet |
| jens | all, yours, read, later |
| box | doos 1977/0412: shred, home, fuchs, kid, archive |
| list | 7 oktober 1989: you, late, fuchs, none |
| nov9 | you, colleagues, keep |
| conscience / family / district | low (< 30), mid (< 60), high |
| harmed | 0, 1 (1–2 mensen), 2 (3–5), 3 (6+) gevangen of zersetzt + ten onrechte genoemd |

Nieuw veld: alleen **achteraan** toevoegen en `V` ophogen; oude codes blijven leesbaar zolang de lezer per versie de velden kent.

## Idee voor Berlin Metro Life (niet gebouwd)
- Archief Lichtenberg (U5 Magdalenenstraße) als poort: code invoeren → dezelfde mensen in 2026 (Jens 50, het kind van nr. 9 in de zestig/zeventig, Katrin als `katrin` = forgave).
- Spookstations op de U8 (Rosenthaler Platz, Bernauer Straße, Weinmeisterstraße, Alexanderplatz, Jannowitzbrücke, Heinrich-Heine-Straße) als ontdekking per station.
