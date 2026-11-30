# Podklady

## Jak vznikl model bytu

1. **Ruční náčrt** půdorysu ([`podklady/nacrt/nacrt_rucni.jpg`](../podklady/nacrt/nacrt_rucni.jpg)) dal rozmístění místností.
   Proporce v něm nesedí, sloužil jako schéma. Vedle je jeho vyčištěná verze.
2. **Video průchodu bytem** ([`podklady/video/`](../podklady/video)) a **fotky** ([`podklady/fotky/`](../podklady/fotky)) daly proporce,
   okna, dveře, šachty, nábytek a barvy. U videa je přehled, ve kterém čase je která místnost, u fotek seznam, co je na které.
3. Z obojího vznikl **metrický model** ([`podklady/pudorys/model.py`](../podklady/pudorys/model.py)): místnosti jako
   mnohoúhelníky v metrech, dveře s panty, okna, balkony, šachty a seznam nábytku. Prošel kolem připomínek a byl odsouhlasen.
4. Z modelu se generuje **půdorys** a další výkresy (`gen_main.py`, `gen_bloky.py`, `gen_3d.py`) a pro hru
   **data scény** (`tools/export_scene.py` → `game/scene-data.js`).

Rozměry jsou odhad z videa, ne zaměření. Vybavení místností ve hře vychází z fotek, není to přesný soupis.

## Co je ve složce `podklady/`

| Cesta | Obsah |
|---|---|
| `nacrt/nacrt_rucni.jpg` | původní ruční náčrt |
| `nacrt/nacrt_vycisteny.png` | tentýž náčrt s vyrovnaným pozadím |
| `video/pruchod_bytem_1–3.mp4` | video průchodu bytem, rozdělené na tři díly bez překódování; [popis a časy místností](../podklady/video/README.md) |
| `fotky/` | 16 fotek pracovny, kuchyně, obýváku a předsíně; [seznam](../podklady/fotky/README.md) |
| `pudorys/model.py` | metrický model bytu, jediný zdroj rozměrů |
| `pudorys/gen_main.py` | generátor okótovaného půdorysu |
| `pudorys/blocks.py`, `gen_bloky.py`, `gen_3d.py` | převod do mřížky 1 blok = 0,5 m a výkresy pro verzi v Minecraftu |
| `pudorys/nahledy/` | náhledy výkresů: půdorys, bloky, dva 3D pohledy |
| `pudorys/canvas/` | tytéž výkresy jako artboardy návrhového plátna (`.dc.html`) |
| `znelka/Main.dc.html` | zdroj znělky Stump Labs (animace a zvuk), z něj vzniká `game/jingle.js` |

Generátory výkresů zapisují artboardy pro návrhové plátno; `preview.py` z nich dělá náhledy v bezhlavém Chromu.

![Půdorys](../podklady/pudorys/nahledy/pudorys.png)

## Co v repozitáři není

- **Herní záběry a videa o vzniku.**
- **Svět pro Minecraft** (`Nas_byt.mcworld`) – vznikl ze stejného modelu, ale je to jiný výstup než tahle hra.
- Stažené nástroje pro sestavení (`android/tools/`, `node_modules/`), viz [sestavení](sestaveni.md).
