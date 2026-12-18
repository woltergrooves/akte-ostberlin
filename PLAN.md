# AKTE · het volledige plan (18 dec 2026)

Wat er nog moet gebeuren tot het spel af is, in de volgorde van de roadmap (besluit Sam 8 dec): eerst afmaken wat half af is, dan structuur, dan inhoud, dan uiterlijk, en balans als laatste. Elke fase: opzet → besluiten Sam → bouwen op een eigen branch → test (bot + losse test) → writers' room / historicus → akkoord Sam → live. Schatting in chats van ±1 fase per chat.

## Waar we staan (18 dec)
- Speelbaar van 1961 tot 1992: drie Aktes en de epiloog, alle hoofdmomenten als gesprekken, zijmissies, IM-netwerk, dagen in de maand, een levende wijk, de U-Bahn naar de Alexanderplatz, de Karl-Marx-Allee en de Bornholmer Straße.
- Geschatte speeltijd nu: ±10–12 uur. Doel: 20–30 uur zonder opvulling.

## Parallel werken (Claude Max, 18 dec)
Sam heeft Claude Max: meerdere chats tegelijk, elk op een eigen **spoor**. Een spoor = een reeks fases die vooral **eigen bestanden** raakt, zodat de sporen elkaar niet in de weg zitten. **Hoogstens drie sporen tegelijk.** De volgorde binnen een spoor blijft zoals hieronder.

| Spoor | Wat (in volgorde) | Raakt vooral | Prompt |
|---|---|---|---|
| **A · Fundament** | 6c controlechat (mysterietest per schrijver, speeltijdteller, oude saves/overgangen, bruiloftsjaar, fotolab met eigen missiefoto's + foto's 1962, Skatspelers in de wijk, voorbijgangers aanspreekbaar + merkje) → kleine nazorg → Q8 techniek (PWA, oudere iPhones) | `clock.js`, `qengine.js`, `state.js`, `turn.js`, `ui.js`, `wijk.js`, `tools/bot/` | „Lees claude/akte-handoff.md. Spoor A: ga verder met de volgende fase van spoor A.“ |
| **B · Verhaal** | 6c redactie (D2a–d, epiloog eerst) → D3 ronde 2 (`report62`, `turbine76`, `door89`) → X5 opzet + per Akte → W3 tien echte gevallen | `js/talks*.js`, gesprekstekst in `quest.js`/`events.js`, `*-WR.md`, `BRONNEN.md` | „Lees claude/akte-handoff.md. Spoor B: ga verder met de volgende fase van spoor B.“ |
| **C · Stad** | 6b X4e (tram, S-Bahn, Pankow, Weißensee) → eigen Trabant → W5 West-Berlijn | nieuwe 3D-modules (`kit3d.js`, `ubahn.js`, `triplife.js`, nieuwe plekken), `map.js` | „Lees claude/akte-handoff.md. Spoor C: ga verder met de volgende fase van spoor C.“ |
| **D · Media** (zodra A of B rust) | W6 tv, radio, krant, Kino | nieuwe modules (`media*.js`), kantoor/thuis-hotspots | „… Spoor D …“ |
| **later, niet parallel** | G graphics (raakt `world.js` en alle 3D: pas als C stilligt), W4/L, Q9 balans als allerlaatste | alles | |

**Regels voor elke chat (ook in `HANDOFF.md`):**
0. Een hele fase in één chat, niet in delen (wens Sam 19 dec). Is er daarna ruimte, ga door met de volgende fase van hetzelfde spoor.
1. Werk op een eigen branch `<spoor>-<fase>` (bijv. `A-6c`), vanaf de nieuwste `main`.
2. Status van een spoor staat in **`SPOREN.md`** (één blok per spoor; schrijf alleen in je eigen blok). `HANDOFF.md` krijgt pas bij live-gaan één korte regel + verwijzing.
3. Gedeelde bestanden (`rules.js` TALKS-lijst, `dienstbuch.js` dagplan, `sync.sh`, `css/style.css`, `BRONNEN.md`, `ROADMAP.md`): alleen toevoegen aan het eind van een blok, niets herschikken. Conflicten bij het samenvoegen: beide blokken houden.
4. Live zetten: eerst `git fetch`, rebase op `origin/main`, tests opnieuw, dan `--ff-only` naar `main` — na akkoord Sam. Eén spoor tegelijk live zetten; Vercel READY controleren.
5. `world.js` is van niemand: kleine haakjes mogen, grote wijzigingen alleen in spoor C (en later G).

## Fase 6 · W2 + X3 · je eigen leven en vakmanschap (volgende)
Doel: het leven naast het werk, en het werk zelf als iets wat je met je handen doet.
- **W2a · Thuis als 3D-scène** ✓ (18 dec): de flat in de Kollwitzstraße per Akte (moeder → Katrin → Katrin en Jens); eten aan tafel als kort gesprek; wat er op tafel staat zegt iets over de maand.
- **W2b · Tekorten als spel** ✓ (18 dec): de rij, *Bückware*, ruilen met buren, de Trabant-wachtlijst (jaren) en de telefoonaanvraag als dingen die lopen over de Aktes heen.
- **W2c · Kneipe, datsja, volkstuin** ✓ (18 dec): Skat met vaste spelers (die ook in je kartotheek staan), een dag buiten.
- **W2d · Werk en thuis botsen** ✓ (18 dec): Gezin en Geweten krijgen gevolgen (ruzie, een kind dat iets doorvertelt, Katrin die vragen stelt, Katrin die vertrekt).
- **X3a · Post openstomen** ✓ (18 dec, Stelle 12): stoom, lijm, tijd, en wat je overschrijft.
- **X3b · Banden uitwerken** ✓ (18 dec): luisteren, typen, wat je weglaat.
- **X3c · Fotolab en vermomming** ✓ (18 dec): ontwikkelen in de donkere kamer; de cursus met pruik en snor.
- Besloten (Sam, 18 dec): thuis eerst; een vakmanschap-klus kost een half dagdeel. Opzet: `W2-X3-OPZET.md`. **W2 + X3 klaar (18 dec).**

## Fase 6c · controle en redactie (uit de GPT-analyse, 18 dec; vóór fase 6b)
- **Controlechat**: per mogelijke schrijver (Katrin, Kessler, Pohl, Gerd) een test van het mysterie (welke aanwijzingen altijd komen, welke je kunt missen, of je de schrijver dan nog kunt raden); een onzichtbare speeltijdteller per Akte en per soort activiteit; oude saves en de overgang tussen de Aktes; het bruiloftsjaar (tussenstuk zegt 1966, bruiloft is 1962). Plus de open punten van X3c/W2c: het fotolab ook voor je eigen foto's uit missies (en de foto's van 1962 met een aanwijzing over de schrijver), de Skatspelers zichtbaar terug in de wijk. *(1 chat)*
- **Redactiechat**: redacteur en historicus over de dialogen van D2a–d, de epiloog eerst. *(1 chat)*
- Daarna fase 6b.

## Fase 6b · X4e · de rest van de stad
- **Tram en S-Bahn** als rit (zoals de U-Bahn), Pankow (Majakowskiring, Schloss Schönhausen, van buiten), Weißensee. *(1 chat)*
- **De eigen Trabant**: pas als de wachtlijst uit W2b je er een geeft (in Akte III), dan rijden in de wijk en naar de plekken. *(1–2 chats)*

## Fase 7 · X5 + W3 · inhoud (later, besluit Sam 18 dec: nog niet)
- **X5**: meer hoofdmomenten per Akte, gevolgen die doorlopen tussen de Aktes, eigen bogen voor Kessler, Fuchs, Pohl, Gerd. Eerst een opzet met de writers' room. *(opzet 1 chat, daarna ±1 chat per Akte)*
- **W3**: tien nieuwe echte gevallen als zijmissies (bronnenonderzoek, historicus). *(2–3 chats)*
- **D3 ronde 2**: spanning in `report62`, `turbine76`, `door89`. *(1 chat)*

## Fase 8 · W6 · media
- Televisie (DFF en Westfernsehen, gegenereerde satire in echte formats), radio (DT64, RIAS, zonder songteksten), krant (*Neues Deutschland*, je eigen operatie op pagina 6), Kino (een film van die tijd). *(3 chats)*

## Fase 9 · G · graphics (over de dan grote stad)
- **G1 + G2** licht en nabewerking per Akte (ORWO-kleur) · **G3** straatmeubilair (historicus per jaar) · **G4** eigen figuren voor de cast · **G5** gevels (Altbau met kogelgaten, WBS 70) · **G6** prestaties en *Graphics: low* voor oudere iPhones. *(4–5 chats)*

## Fase 10 · W4 + W5 + L · rollen, het Westen, lange adem
- **W4** tweede loopbaan (Abteilung M, Passkontrolle, zelf IM) en meer eindes. *(2 chats)*
- **W5** dienstreizen naar West-Berlijn als missie. *(1–2 chats)*
- **L** elke run een ander leven, het archief over runs heen, relikwieën, heat-niveaus, uitdagingen. Harde regel: de geschiedenis blijft vast. *(3–4 chats)*

## Fase 11 · Q5–Q9 · afronding
- Q5 vrijheid buiten het boekje · Q6 portretten, stemmen, muziek · Q7 koppeling Berlin Metro Life · Q8 techniek (PWA, oudere iPhones, modellen) · **Q9 balans als allerlaatste**. *(4–5 chats)*

## Kleine nazorg (tussendoor, als er ruimte is)
- Routes `kid`/`fuchs` in 3D (de loopgrens ligt nu voorbij de Hochbahn).
- Brandt is vaak de mol (pool te klein).
- Labels op het stadsplan overlappen bij ver uitzoomen; tram van bovenaf; Trabant-boodschap per tijdvak.
- Handanimatie `openFile` kan blijven hangen.
- Test op een echte iPhone: snelheid van de Alex (900 figuren) en de nieuwe plekken.

## Totaal
Met drie sporen tegelijk ±15–20 rondes in plaats van ±40 chats achter elkaar.
±40–45 chats tot een afgerond spel van 20–30 uur. Na fase 6 en 6b (±9 chats) is het „levensdeel“ af; na fase 7 de inhoud; daarna uiterlijk, breedte en balans.
