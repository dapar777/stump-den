# Architektura

Hra je jedna webová stránka. Svět se nestahuje jako hotový model: při startu se celý postaví kódem z dat půdorysu
a z knihovny předmětů. Textury se kreslí do canvasu, zvuky se syntetizují, takže hra nepotřebuje žádné soubory navíc.

## Jednotky a souřadnice

Metry. Osa X míří na východ, Z na jih, Y nahoru. Počátek je ve vnitřním severozápadním rohu předsíně.
Půdorys používá `x, y`; ve 3D je to `X = x`, `Z = y`.

## Moduly (`game/`)

| Soubor | Co dělá |
|---|---|
| `index.html` | rozhraní: načítací obrazovka, karta mise, seznam úkolů, plánek, tlačítka, dotykové ovládání |
| `main.js` | vstupní bod: znělka, postupné sestavení světa, renderer, světla, hráč a kolize, ovládání, smyčka |
| `jingle.js` | znělka Stump Labs (animace SVG a zvuk přes WebAudio). **Generovaný soubor**, viz `tools/build_jingle.py` |
| `scene-data.js` | data bytu: místnosti, stěny, dveře, okna, balkony. **Generovaný soubor**, viz `tools/export_scene.py` |
| `kit.js` | stavebnice: konstanty, procedurální textury, materiály, základní tvary, seznamy kolizí, lamp a zrcadel |
| `shell.js` | hrubá stavba: stěny, podlahy, stropy, lišty, dveře se zárubněmi, okna, závěsy, radiátory, balkony |
| `props.js` | knihovna předmětů (skoro 90 funkcí): rostliny, lampy, kuchyňské náčiní, židle, monitory, hračky, koupelna… |
| `rooms.js` | zařízení jednotlivých místností a balkonů |
| `coffee.js` | kávový koutek pro misi: dřez s baterií, pákový kávovar, mlýnek, hrnek |
| `game.js` | interakce, mise, hlášky, zvuky akcí |
| `outside.js` | obloha, sídliště, stromy, kopce, mraky |
| `lib/` | three.js r187 a tři doplňky (RoomEnvironment, RoundedBoxGeometry, Reflector) |

### Start

1. `main.js` hned ukáže první snímek znělky. Zvuk smí prohlížeč pustit až po kliknutí, proto je na webu tlačítko
   „Spustit hru“; v aplikaci pro Android se znělka spustí sama.
2. Zatímco znělka hraje, načtou se dynamickým importem ostatní moduly a svět se postaví po krocích
   (`kit` → `shell` → `rooms` → `coffee` → `outside`), aby animace neztuhla na dlouho.
3. Statická geometrie se sloučí, vytvoří se zrcadla a světla, nastaví se mise.
4. Po znělce (nebo po „Přeskočit“) se ukáže karta mise s tlačítky Hrát a Jen procházka.

## Stavebnice (`kit.js`)

Předměty se skládají z několika krátkých funkcí. První parametr je skupina (`null` = přímo do světa):

| Funkce | Tvar |
|---|---|
| `G(x, y, z, rotY, parent)` | skupina; vše v ní má místní souřadnice |
| `B(g, w, h, d, x, y, z, mat)` | kvádr stojící na bodě `x, y, z`; `{ r }` zaoblí hrany |
| `C(g, r, h, x, y, z, mat)` | válec nebo kužel (`{ rt }` = horní poloměr) |
| `S`, `L`, `R`, `TB` | koule, rotační tvar z profilu, tyč mezi dvěma body, trubka po křivce |
| `DK`, `PL`, `TR` | kruh, plocha, prstenec |
| `box(x0, y0, z0, x1, y1, z1, mat)` | kvádr zadaný rohy ve světových souřadnicích |
| `solid(x0, z0, x1, z1, h, mat)` | kvádr od podlahy, rovnou s kolizí a měkkým stínem |
| `quad(pts, uvs, mat)` | čtyřúhelník ze čtyř bodů (obrazy, obrazovky, koberce) |
| `FACE` | natočení pro věci na stěně podle toho, kam se dívají (`s`, `n`, `e`, `w`) |

Další služby: `collide(x0, z0, x1, z1)` přidá překážku, `ceilingLamp` a `lampLight` přidají lampu,
`glowMat` vytvoří materiál, který svítí jen večer, `mirrors` sbírá zrcadla, `contact` kreslí měkký stín pod nábytkem.
Náhodná čísla jsou z generátoru s pevným semínkem, takže svět vyjde pokaždé stejně.

## Data bytu (`scene-data.js`)

Vzniká z metrického modelu v `podklady/pudorys/model.py`:

- `rooms` – osm místností jako mnohoúhelníky, s názvem a druhem podlahy,
- `cells` – stěny rozřezané na osově zarovnané kvádry; druh `wall`, `door` (jen nadpraží), `window` (parapet a nadpraží), `bdoor` (balkonové dveře),
- `doors` – průchody s pantem a polohou otevřeného křídla,
- `openings` – okna a balkonové dveře, `balconies` – čtyři balkony,
- `H`, `DOOR_H`, `SILL`, `HEAD` – výšky stropu, dveří, parapetu a nadpraží.

## Vykreslování a výkon

- **Sloučení geometrie.** Svět má asi 2 760 dílů; po sestavení se sloučí podle materiálu do zhruba 300 sítí
  (asi 220 tisíc trojúhelníků, kolem 110–140 vykreslovacích volání). Věci, kterými hráč hýbe, mají `userData.dynamic`
  a zůstávají samostatné.
- **Předprůchod hloubky.** Neprůhledné věci nejdřív zapíšou hloubku, drahé osvětlení se pak počítá jen jednou na pixel.
  Vrstvy: 0 neprůhledné, 2 neprůhledné oboustranné, 1 průhledné a zrcadla, 3 neviditelní pomocníci (zásahové kvádry).
- **Světla.** Slunce se statickou stínovou mapou (počítá se jednou), světlo oblohy, odrazy z jednoduchého prostředí.
  Lamp je v bytě 13 a u oken 7 „denních“ světel; protože každé další světlo zdražuje každý pixel, obsluhuje je
  pevná zásoba bodových světel, která se čtyřikrát za sekundu přiřadí nejbližším zdrojům.
- **Zrcadla.** Na počítači skutečný odraz (`Reflector`, každé zrcadlo kreslí byt ještě jednou), na tabletu lesklá plocha.
- **Rozlišení.** Když snímky trvají dlouho, hra sama sníží vykreslované rozlišení.

| | Počítač | Tablet / telefon |
|---|---|---|
| Bodová světla najednou | 10 | 4 |
| Světla u oken | ano | ne (silnější světlo oblohy) |
| Stínová mapa | 4096 | 2048 |
| Zrcadla | skutečný odraz | lesklá plocha |
| Poměr pixelů | nejvýš 1,5 | nejvýš 1,25, při pomalých snímcích až 0,7 |

## Hráč a kolize

Hráč je kruh o poloměru 0,2 m s očima ve výšce 1,62 m. Překážky jsou osově zarovnané obdélníky
(stěny, parapety, nábytek, otevřená křídla dveří, zábradlí; celkem asi 140). Pohyb se zkouší zvlášť v ose X a Z,
takže hráč po stěně klouže. Svisle se nepohybuje.

## Háčky pro testy

- adresa s `?auto` spustí načítání bez kliknutí, `?lite` zapne režim tabletu,
- `window.__view(x, z, yawDeg, pitchDeg)` postaví hráče, `__evening(true)` přepne večer,
- `__game()` vrátí hru (`use(id)`, `state`), `__warp = 8` zrychlí čas, `__stats()` vrátí počty sítí a volání,
- `__built` a `__ready` oznamují postavený svět a běžící smyčku.
