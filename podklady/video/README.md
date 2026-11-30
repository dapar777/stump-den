# Video průchodu bytem

Hlavní podklad pro model bytu i pro další vylepšování hry: průchod všemi místnostmi natočený mobilem
(2 min 25 s, 1280 × 720, se zvukem).

Původní soubor má 112 MB, což je nad limit GitHubu pro jeden soubor. Je proto rozdělený na tři díly
**bez překódování**: po spojení je všech 4293 snímků (1440 + 1440 + 1413) i zvuk shodných s původním videem.

| Díl | Čas v původním videu | Velikost |
|---|---|---|
| `pruchod_bytem_1.mp4` | 0:00 – 0:49 | 38 MB |
| `pruchod_bytem_2.mp4` | 0:49 – 1:37 | 38 MB |
| `pruchod_bytem_3.mp4` | 1:37 – 2:25 | 37 MB |

Spojení zpátky do jednoho souboru:

```bash
cd podklady/video
ffmpeg -f concat -safe 0 -i seznam.txt -c copy pruchod_bytem.mp4
```

## Kde je co

Časy jsou přibližné (odečtené po pěti sekundách) a platí pro původní, spojené video.

| Čas | Místnost | Co je vidět |
|---|---|---|
| 0:00 – 0:14 | předsíň | váza, tmavá skříň s košilí, dveře, dvě tmavé židle |
| 0:15 – 0:19 | WC | umývátko, hnědý obklad |
| 0:20 – 0:29 | ložnice | tmavá komoda, postel |
| 0:30 – 0:34 | předsíň | dveře do pracovny |
| 0:35 – 0:54 | pracovna | křeslo, zelený závěs, knihovna, okno, pohled dveřmi zpět do předsíně |
| 0:55 – 1:09 | koupelna | skříňky, vana, umyvadlo, béžový obklad |
| 1:10 – 1:29 | kuchyň a jídelna | rostliny, jídelní stůl s obloukovou lampou, linka a lednice |
| 1:30 – 1:34 | předsíň | směrem k obýváku |
| 1:35 – 1:49 | obývák | sedačka, stěna s tapetou a televizí, závěs a balkonové dveře |
| 1:50 – 1:54 | předsíň | u vchodu |
| 1:55 – 2:19 | dětský pokoj | koberec se silnicemi, police a mapa, komoda, hračky, balkonové dveře |
| 2:20 – 2:25 | předsíň | konec záběru |

Díl 1 končí v pracovně, díl 2 v obýváku.

## Snímky z videa

```bash
# jeden snímek z daného času (tady 1:20, kuchyň)
ffmpeg -ss 80 -i pruchod_bytem.mp4 -frames:v 1 kuchyn.jpg
# přehled: snímek každých pět sekund
ffmpeg -i pruchod_bytem.mp4 -vf "fps=1/5,scale=320:-1,tile=6x5" -frames:v 1 prehled.jpg
```
