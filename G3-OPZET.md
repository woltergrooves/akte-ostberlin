# G3 · straatmeubilair en voorwerpen per jaar (opzet, 20 dec)

Spoor C. Besluiten Sam (20 dec): bron **Poly Haven** (CC0), alle vier groepen (straat, voertuigen, binnen, kleine details), plek **wijk + kantoor + thuis**, meteen live als de tests slagen, plus de **vaste figuur voor Mitte**.

Werkelijkheid van de bron: Poly Haven heeft geen DDR-specifieke dingen (Litfaßsäule, telefooncel, Trabant, RFT). Dus: Poly Haven waar een voorwerp tijdloos genoeg is en geen Engelse of Westerse tekst draagt; de rest in eigen low-poly code (zoals de gezichten). Poly Haven-modellen worden omgezet naar PS2-stijl (`tools/build-ph.mjs`: vereenvoudigd, kleine textuur, meshopt).

Tijdvakken: I = 1961–62 · II = 1976–77 · III = 1983–89 · 1992. Plek: Kollwitzstraße / Kollwitzplatz, Prenzlauer Berg.

## Inventaris (te toetsen door de historicus)

### Straat en binnenplaats
| # | Voorwerp | Bron | Voorstel tijdvak |
|---|---|---|---|
| s1 | Gegalvaniseerde Mülltonnen (rond, met deksel) in rijen bij de huisingangen en op de binnenplaats | PH `metal_trash_can` | I–1992 |
| s2 | Kolenhopen (briketten) op de stoep voor het kelderluik, okt–mrt | code | I–1992 |
| s3 | Teppichstange op de binnenplaats | code | I–1992 |
| s4 | Fietsen tegen de gevel | code | I–1992 |
| s5 | Brievenbus Deutsche Post (geel) aan de gevel | code | I–1992 (1992 Bundespost) |
| s6 | Waslijn op de binnenplaats | code | I–1992 |
| s7 | Houten kisten en een oude band bij de achteringang | PH `wooden_crate_01`, `old_tyre` | I–1992 |
| s8 | Houten ladder tegen een gevel (klus) | PH `wooden_ladder` | I–1992 |
| s9 | Bezem en emmer bij een huisdeur (Hausordnung, stoep vegen) | PH `wooden_broom`, code | I–1992 |
| s10 | Affiches op de Litfaßsäule: kleur en soort per tijdvak (film/DEFA, Konsum, Volkswagen?) | code | per tijdvak |
| s11 | Telefooncel: kleur en vorm per tijdvak | code (bestaat) | per tijdvak |
| s12 | Vuilniszakken op de stoep | PH `trashbag` | alleen 1992 |

### Voertuigen
| # | Voorwerp | Bron | Voorstel |
|---|---|---|---|
| v1 | Auto onder een dekzeil | PH `covered_car` | II, III, 1992 |
| v2 | Bromfiets Simson Schwalbe (KR 51) | code | II, III, 1992 |
| v3 | Wartburg/Trabant bestaan al; 1992: meer West-auto's? | — | vraag |

### Binnen
| # | Voorwerp | Bron | Voorstel |
|---|---|---|---|
| b1 | Kantoor: houten kartotheekkast met laatjes | PH `vintage_wooden_drawer_01` | I–III (later grijs gelakt staal?) |
| b2 | Kantoor: notitieblokken, klembord op het bureau | PH `office_notepads`, `clipboard` | I–III |
| b3 | Kantoor: bandrecorder (spoelen) op een bijzettafel | code | welk tijdvak, welk merk? |
| b4 | Thuis: televisie per tijdvak (1961 bij de moeder: wel/niet? 1976 zwart-wit RFT, 1983 kleur?, 1992 West) | code (bestaat vanaf III) | per tijdvak |
| b5 | Thuis: geëmailleerde pan, melkkan op de keukentafel | PH `pot_enamel_01`, `jug_01` | I–1992 |
| b6 | Thuis: gieter op het balkon/de vensterbank | PH `watering_can_metal_01` | I–1992 |
| b7 | Thuis: cassetterecorder in Jens' kamer | PH `cassette_player` | III, 1992 |

## Mitte · vaste figuur
Op Unter den Linden, per tijdvak een eigen tekst, twee keuzes (vriendelijk / noteren), onthoudt de vorige keer (`S.regs.mitte`). Voorstel: een **Fremdenführerin** of een **suppoost van de Staatsoper**: zie *Stand*.

## Stand G3 (20 dec, LIVE)
- Historicus-pass vooraf verwerkt (BRONNEN.md → *Spoor C · G3*): geen Schwalbe in Akte I; telefooncel en brievenbus geel in alle tijdvakken (1992 Telekom-sticker); geen tv bij je moeder in 1961–62; eigen cassetterecorder in plaats van het Poly Haven-model (merktekst); kantoorkast hout in Akte I, grijs staal daarna. Geschrapt: Teppichstange en waslijn (geen binnenplaats in de wijk), bezem (model viel weg), West-auto's in 1992 (aandeel niet bevestigd; open).
- **Pijplijn** `tools/build-ph.mjs` (+ `ph-tex.py`): Poly Haven 1k-glTF → `assets/models/ph_<id>.glb`, ±200 kB samen. `assets.js` `PHM` + `phMat` (Lambert, kleine textuur zonder filtering).
- **Wijk** `js/furniture.js` (`buildFurniture`, `drawPosters`): per voordeur (niet MfS, kerk, fabriek, school, kliniek, Kaufhalle) tonnen, kolen in okt–apr, fietsen (meer in 1992), emmer, kisten en band, twee ladders, drie brievenbussen, Schwalben vanaf Akte II (kleuren per tijdvak), vuilniszakken in 1992, auto's onder een zeil op vrije parkeerplekken vanaf Akte II. Eén InstancedMesh per soort; `set({ era, key, vis })` bij een nieuwe maand (alleen wat bij een zichtbare gevelversie hoort). Botsvakjes met `c.on` (`pushOut` in `world.js`). Affiches op de Litfaßsäule per tijdvak.
- **Kantoor** (`world.js` `officeEra`): kartotheekkast hout in Akte I; links bij het raam een houten kast (I–II) of stalen kast (III) met klembord, blokken en een spoelenrecorder (I–II) of cassetterecorder (III).
- **Thuis** (`interiors.js` flat): tv per tijdvak (1976 en 1985 zwart-wit in houten kast op pootjes, 1992 zwart), vensterbank met melkkan, gieter, kolenkasten bij de kachel, cassetterecorder van Jens (1983–89 eigen model, 1992 radiorecorder).
- **Mitte**: vaste figuur Frau Kühnel (garderobe van de Staatsoper, `regulars.js` `mitte`), redacteur + historicus verwerkt; bord 1992 „STAATSOPER“.
- Test: `node tools/bot/g3.mjs [beurten]` (G3 OK; regels historicus + schermafdrukken; in `all.sh`), `tools/bot/g3show.html` (alle voorwerpen naast elkaar).
- Open: West-auto's in 1992; de tv staat thuis buiten het standaardbeeld; gezichten op voorbijgangers (G4).
