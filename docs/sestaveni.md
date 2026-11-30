# Sestavení a vývoj

## Co je potřeba

- Python 3 (skripty v `tools/`), pro ikonu navíc Pillow,
- Node.js (jen kvůli esbuild a three při sestavení jednoho souboru),
- pro APK na Linuxu: `java`, `javac`, `zip`, `unzip`, `curl`,
- pro testy: Playwright pro Python a Chrome.

## Vývoj

```bash
python3 -m http.server 8080 --directory game
```

Otevři `http://localhost:8080/`. Moduly se načítají přímo, three.js je ve složce `game/lib/`.
Parametr `?lite` zapne režim tabletu, `?auto` přeskočí tlačítko „Spustit hru“ (znělka pak hraje bez zvuku).

## Generované soubory

Dva soubory v `game/` se nepíšou ručně:

```bash
python3 tools/export_scene.py     # podklady/pudorys/model.py  ->  game/scene-data.js
python3 tools/build_jingle.py     # podklady/znelka/Main.dc.html  ->  game/jingle.js
```

Když se změní půdorys nebo znělka, spusť příslušný skript a soubor commitni.

## Sestavení jednoho souboru

```bash
npm install
python3 tools/build.py            # -> dist/index.html
```

esbuild spojí `game/main.js` se všemi moduly a s three.js do jednoho skriptu a vloží ho do `index.html`.
Výsledek nic nenačítá ze sítě; jde otevřít dvojklikem a stejný soubor je uvnitř APK.

## APK

```bash
bash android/build_apk.sh 1.1 2   # název verze, kód verze  ->  apk/Nas_byt_hra_1.1.apk
```

Skript nepotřebuje Android Studio ani Android SDK:

1. stáhne apktool a uber-apk-signer z jejich vydání na GitHubu do `android/tools/` (v gitu nejsou),
2. zkompiluje zdroje (`android/app/res`, manifest) nástrojem aapt2 přibaleným v apktoolu a přidá `dist/index.html` jako asset,
3. přeloží aktivitu `MainActivity.smali` do `classes.dex` (`android/Asm.java` volá assembler z apktoolu),
4. zarovná a podepíše APK standardním ladicím klíčem Androidu.

Aplikace `cz.stumplabs.byt` je jediná aktivita: na celou obrazovku naležato ukáže stránku z assetů ve WebView,
povolí JavaScript a přehrávání zvuku bez dotyku (kvůli znělce). Nežádá žádná oprávnění. Minimální Android je 7.0.

Ladicí klíč je veřejně známý. Na hraní doma to stačí; kdyby se hra měla šířit dál, patří k ní vlastní podpisový klíč,
který do repozitáře nepatří (`android/keys/` je v `.gitignore`). Verze podepsaná jiným klíčem nejde nainstalovat
přes starou, tu je potřeba nejdřív odinstalovat.

Ikonu kreslí `python3 android/make_icon.py`.

## Testy

```bash
python3 tools/play.py /tmp/pruchod
python3 tools/shoot.py /tmp/snimky predsin:0.53,5.2,0 kuchyn:-1.2,-2.6,70,-14
```

- `play.py` spustí hru v bezhlavém Chromu, projde celou misi přes `use(id)` včetně chybných pokusů
  (špinavý hrnek pod kávovar, knoflík bez páky) a po každém kroku vypíše stav a uloží snímek.
- `shoot.py` udělá snímky ze zadaných stanovišť: `jméno:x,z,otočení,sklon[,e]` (`e` = večer).
- Proměnná `SITE` vybere složku (např. `SITE=dist` otestuje sestavený soubor), `CHROME` cestu k prohlížeči.

Bez grafické karty běží vykreslování softwarově a je pomalé; průchod misí trvá několik minut.
