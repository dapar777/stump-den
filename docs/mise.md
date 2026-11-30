# Mise

## Mise 1: Uvař si kafe

Hráč začíná v předsíni u vchodových dveří. V kuchyni na lince u dřezu stojí na podšálku špinavý hrnek,
v rohu linky je pákový kávovar a mlýnek.

### Úkoly

1. Dojdi do kuchyně
2. Umyj špinavý hrnek ve dřezu
3. Nandej kafe do páky
4. Nasaď páku do kávovaru
5. Postav hrnek pod kávovar
6. Stiskni knoflík
7. Vezmi si hotové kafe

Úkoly 2–5 jdou plnit v libovolném pořadí; seznam vlevo nahoře odškrtává, co už platí, a zvýrazní první nesplněný.
Oranžový ukazatel nad věcí vede k dalšímu kroku.

### Pravidla

Hráč unese jednu věc: hrnek, nebo páku.

| Akce | Kdy projde | Jinak |
|---|---|---|
| Vzít hrnek | prázdné ruce | „Máš plné ruce.“ |
| Umýt hrnek ve dřezu | hrnek v ruce | bez hrnku nic; čistý hrnek se znovu nemyje |
| Postavit hrnek pod kávovar | hrnek je čistý | **„Do špinavého hrnku to nejde! Nejdřív ho umyj ve dřezu.“** |
| Vyndat páku | prázdné ruce, kávovar zrovna nevaří | „Máš plné ruce. Nejdřív odlož hrnek.“ |
| Nandat kafe u mlýnku | páka v ruce a prázdná | „Nejdřív vyndej páku z kávovaru.“ |
| Nasadit páku | páka v ruce | prázdná páka jde nasadit, ale kávovar pak neuvaří |
| Stisknout knoflík | páka nasazená, je v ní kafe, pod ní stojí hrnek | „V kávovaru chybí páka.“ / „V páce není kafe.“ / „Pod kávovarem není hrnek.“ |
| Vzít plný hrnek | po dovaření | – mise splněna, ukáže se čas |

Hrnek jde kdykoli odložit zpátky na podšálek. Po splnění lze hrát znovu, nebo přejít do volné procházky.

## Jak je to udělané (`game/game.js`)

- **Stav** je jeden objekt: `held` (co hráč drží), `mug { at, clean, full }`, `pf { at, coffee }` a příznaky `busy`, `finished`.
- **Věci k použití** jsou neviditelné zásahové kvádry (`proxy`) s identifikátorem: `mug`, `home`, `sink`, `tray`, `pf`, `head`, `grinder`, `button`.
  Paprsek ze středu obrazu (na počítači) nebo z místa ťuknutí (na tabletu) vybere nejbližší povolený kvádr do 1,9 m.
- **`label(id)`** vrací nápovědu u zaměřovače podle stavu, **`enabled(id)`** říká, jestli věc zrovna jde použít,
  **`use(id)`** provede akci: zkontroluje pravidla, pustí animaci a zvuk, změní stav.
- **Animace** jsou krátké přesuny (`move`, `toHand`, `toWorld`); držená věc je připnutá ke kameře.
  Mytí, mletí a vaření mají vlastní proud vody, kávy a stoupající hladinu v hrnku.
- **Zvuky** (voda, mlýnek, čerpadlo, cvaknutí, chyba, fanfára) vznikají syntézou ve WebAudio, žádné nahrávky.
- Předměty mise (dřez, baterie, kávovar s pákou a knoflíkem, mlýnek, hrnek) staví `game/coffee.js` a předává je hře
  jako objekt s polohami a díly, kterými se hýbe.

## Další mise

Mise je zatím jedna a je napsaná přímo v `game.js`: stav, pravidla i seznam úkolů patří kávě.
Pro druhou misi bude potřeba tyhle části oddělit, tedy udělat z mise objekt se čtyřmi věcmi:

1. **předměty** – co se má ve světě postavit a co z toho je pohyblivé (obdoba `coffee.js`),
2. **stav a pravidla** – obdoba `label`, `enabled`, `use`,
3. **úkoly** – seznam `[id, text, podmínka splnění]`,
4. **další cíl** – kam má mířit ukazatel (`nextTarget`).

Společné zůstane zaměřování, držení věcí, animace, hlášky, zvuky a obrazovka splnění.
