# AKTE: keuring (21 dec 2026)

Het hele spel bekeken als strenge criticus. Volgorde = hoeveel het een speler opvalt. ✔ = opgelost en in het spel, ◐ = deels, ☐ = open.

| # | Punt | Stand |
|---|---|---|
| 1 | De opening bestond uit vijf tekstkaartjes | ✔ film van 13 augustus, ook voor Akte II, III en 1992 (`prolog.js`) |
| 2 | Gesprekken waren een plaatje boven een tekstvak | ✔ camera, houding, gebaren, mimiek in de 3D-ruimte zelf (`regie.js`) |
| 3 | De interface leek op een website (wens Sam) | ✔ voorwerpen, papier, aankruisen, stempelen (`ui-ding.css`, `ding.js`) |
| 4 | Korrelig beeld en getekende muren en straten | ✔ 760 → 1180 beeldregels, fototexturen met reliëf, contactschaduw (`photo.js`) |
| 5 | Trabant 601 en Wartburg 353 reden al in 1961 | ✔ Wartburg 311 en Barkas in Akte I (`tools/build-w311.py`) |
| 6 | Bomen waren groene veelvlakken | ✔ bladerkronen (`boom.js`) |
| 7 | Stadsplan: vlakke vakjes; uitgever „VEB Tourist Verlag“ in 1961 | ✔ opnieuw getekend; tot 1976 VEB Landkartenverlag |
| 8 | Thuis stonden dozen als meubels en poppen zonder eigen gezicht | ✔ Poly Haven-meubels, daglicht, Katrin, Jens en moeder herkenbaar |
| 9 | „Jij“ was in portretten 27 in plaats van 21 | ✔ geboren 1940, zoals de canon |
| 10 | Kalender, schouderstuk en `?` namen geen tik aan; twee keuzes snel na elkaar gingen allebei door; film overslaan liet een beeld achter (alle drie nieuw, gevonden door test en review) | ✔ `tools/bot/ding.mjs` bewaakt ze |
| 11 | Mensen bij een straatgebeurtenis stonden van ver met de armen wijd | ✔ |
| 12 | Lettertypen kwamen van Google: geen spel zonder internet | ✔ in eigen beheer |
| 13 | Rook uit schoorsteen en asbak waren bolletjes | ✔ |
| 14 | Tests startten soms niet (wedloop met de eerste pagina) | ✔ 19 tests hersteld |
| 14b | Een nieuwe Akte haperde: alle ±200 hoofden in één keer gebouwd (nieuw, gevonden door de suite) | ✔ 1,9 → 0,1 s; hoofden komen pas als iemand dichtbij is (`figs.js`, `faceTick`) |
| 14c | Bij Thomas' bezoek om middernacht was het raam daglicht | ✔ donker raam met kozijn (`regie.js`, `interiors.js`) |
| 15 | Nooit op een echte iPhone of iPad getest | ☐ **belangrijkste open punt**: snelheid, leesbaarheid, geluid |
| 16 | De binnenruimtes behalve de woning (kroeg, Kaufhalle, trappenhuis, dienstkamers) hebben nog getekende meubels en muren | ✔ alle kamers opnieuw ingericht (22 dec): foto-vloeren en -muren, echte ramen, deuren, lampen, planken met waar (`kamer.js`, `interiors.js`) |
| 17 | De verre plekken (Alexanderplatz, Karl-Marx-Allee, Mitte, Kreuzberg) hebben nog getekende gevels en grond | ✔ fotogrond, gevels met lijstwerk, nieuwe Bornholmer overgang, Gedächtniskirche, auto's en kramen (`kit3d.js`) |
| 18 | West-Berlijn in 1961 oogt met zijn neon te modern | ✔ in Akte I geen neon, kermis of dakfeest; grauwe gevels en mensen op trappen die zwaaien (`border.js`, `west.js`) |
| 18b | De Muur had geen herkenbare poorten; de overgang Bornholmer Straße was kaal (wens Sam) | ✔ dienstpoorten met slagboom, viertalig bord, wachthuisje en post aan het eind van de straten (`grens.js`); overgang met twee slagbomen, dak, barakken, toren |
| 18c | Wijkkaart: 2D saai, 3D grijs en mistig (wens Sam) | ✔ stadsplan met getekende gebouwen, bomen, grensstrook, windroos (`planart.js`); 3D als maquette met scherptediepte, dakkapellen en antennes |
| 19 | Veel woorden los in beeld (labels thuis en op kantoor) | ✔ namen vervagen na een paar tellen en komen terug bij een aanraking (22 dec) |
| 19b | Oude poppen met tekenfilmhoofd in kamers, o.a. de Trefflocatie (wens Sam) | ✔ iedereen eigen hoofd, kleren en houding |
| 19c | Geen echte tutorial (wens Sam) | ✔ briefjes van je leermeester (`einweisung.js`) |
| 20 | Balans is alleen met de bot gemeten | ☐ na de speeltest |

## Open, in deze volgorde
1. **E6 · speeltest op de iPhone** (punt 15, daarna 20).
