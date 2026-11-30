# Náš byt – hra

Hra z pohledu první osoby ve 3D modelu našeho bytu. Při načítání hraje znělka Stump Labs.
Běží v prohlížeči (three.js) a totéž sestavení je zabalené jako aplikace pro Android.

![Kuchyň s kávovarem](docs/obrazky/kuchyn.jpg)

## Co ve hře je

- **Celý byt** podle odsouhlaseného půdorysu: osm místností, čtyři balkony, nábytek a drobnosti, sídliště za oknem, den a večer.
- **Mise 1: Uvař si kafe.** Hrnek je špinavý a do špinavého to nejde: nejdřív ho umyj ve dřezu, pak vyndej páku, nandej do ní kafe u mlýnku, nasaď ji, postav hrnek pod kávovar a stiskni knoflík.
- **Volná procházka** bez mise.

| | |
|---|---|
| ![Znělka při načítání](docs/obrazky/znelka.jpg) | ![Špinavý hrnek kávovar odmítne](docs/obrazky/mise_spinavy_hrnek.jpg) |
| ![Předsíň se zrcadlem](docs/obrazky/predsin.jpg) | ![Mise splněna](docs/obrazky/mise_splnena.jpg) |

## Jak si zahrát

- **Android:** nainstaluj [`apk/Nas_byt_hra_1.0.apk`](apk/Nas_byt_hra_1.0.apk). Je podepsané ladicím klíčem, Android se proto zeptá na povolení instalace z neznámého zdroje. Aplikace nepotřebuje internet ani žádná oprávnění.
- **Počítač:** otevři [`dist/index.html`](dist/index.html) v prohlížeči. Je to jediný soubor, nic dalšího nenačítá.

### Ovládání

| | Počítač | Tablet / telefon |
|---|---|---|
| Chůze | W A S D nebo šipky, se Shiftem rychleji | kolečko vlevo dole |
| Rozhlížení | myš (klik do obrazu ji zamkne, Esc uvolní) | tah prstem |
| Vzít, položit, použít | klik nebo E | ťuknutí na věc, nebo tlačítko Použít |
| Plánek / večer | M / L, nebo tlačítka | tlačítka |

## Co je v repozitáři

| Složka | Obsah |
|---|---|
| [`game/`](game) | zdrojový kód hry (ES moduly, three.js ve složce `lib/`) |
| [`tools/`](tools) | sestavení do jednoho souboru, generátory dat, testovací skripty |
| [`android/`](android) | obal pro Android: manifest, ikona, aktivita, skript na sestavení APK |
| [`dist/`](dist), [`apk/`](apk) | hotová sestavení (stránka a APK) |
| [`podklady/`](podklady) | z čeho hra vznikla: ruční náčrt, video průchodu bytem, fotky, metrický model a půdorys, znělka |
| [`docs/`](docs) | dokumentace |

## Dokumentace

- [Architektura](docs/architektura.md) – moduly, stavebnice, vykreslování, výkon
- [Mise](docs/mise.md) – jak funguje mise s kávou a jak přidat další
- [Sestavení](docs/sestaveni.md) – vývoj, sestavení stránky a APK, testy
- [Podklady](docs/podklady.md) – jak z náčrtu a videa vznikl model bytu; [video průchodu](podklady/video/README.md) s časy místností

## Stav

- Verze 1.0 (23. 11. 2026): jedna mise, volná procházka.
- Hra **není v Unreal Enginu**. Vznikla ve webovém 3D enginu three.js, protože tam, kde se stavěla, Unreal nebyl k dispozici. Návrh mise i model bytu jdou do Unrealu přenést.
- V prohlížeči je mise ověřená automatickým průchodem (`tools/play.py`). **APK na zařízení ověřené není**; na tabletu má hra kvůli výkonu jednodušší světla a zrcadla bez odrazu.
- Byt je postavený z půdorysu a z fotek; rozměry jsou odhad z videa, ne zaměření.
