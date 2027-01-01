# The data of Coffee Atlas

Everything the game knows. Plain JSON, one file per country where it grows large. The files are edited by hand: there is
no database behind them, and the game reads them as they are.

The [reading pages](../tools/README.md#the-reading-pages) in `guide/` are written from the same files. After a change, run
`python3 tools/refresh.py` to renew them and `python3 tools/check.py` to look for mistakes.

- [Layout](#layout)
- [Three rules](#three-rules)
- [`countries/`: the base](#countries-the-base)
- [`research/`: the second layer](#research-the-second-layer)
- [`ages/` and `history/`: the history book](#ages-and-history-the-history-book)
- [`relief/`, `farms/`, `globe/`: the maps](#relief-farms-globe-the-maps)
- [Single files](#single-files)
- [Format](#format)

## Layout

| Path                    | Content                                                                            | Used by                      |
| ----------------------- | ---------------------------------------------------------------------------------- | ---------------------------- |
| `world.json`            | short entry of every country for the world map, search and games                   | loaded at the start          |
| `countries/<ISO>.json`  | beans, recipes, tools, places, customs, words, festivals, prices, history          | all tabs                     |
| `research/<ISO>.json`   | story, landmark, look of drinks and tools, regions, corrections, all with sources  | all tabs, farm, lab, guest   |
| `ages/<ISO>.json`       | how each page of the history book looks                                            | history book                 |
| `history/`              | `scenes.json`: kind and place of every event. `timeline.json`: all events in order | history book, world timeline |
| `relief/<ISO>.png/json` | elevation and outline of the country                                               | relief map, skylines         |
| `farms/<ISO>.png/json`  | terrain and land cover of each growing region                                      | farm                         |
| `globe/`                | three maps of the world as pictures                                                | world map                    |
| the other files         | see [Single files](#single-files)                                                  |                              |

`<ISO>` is the two-letter ISO 3166 code in capitals. Kosovo uses `XK`.

## Three rules

1. **Every fact has a source.** `src` holds the link, or, in the research files, numbers that point into a list of links.
2. **An `id` never changes.** Saved games and other files refer to it.
3. **Unknown means absent.** Leave a field out. Do not write "unknown", and never guess.

## `countries/`: the base

```json
{
  "iso": "NP",
  "name": "Nepal",
  "region": "Asia",
  "sub": "Southern Asia",
  "grows": "yes",
  "capital": "Kathmandu",
  "lang": "ne-NP",
  "top": 6137
}
```

| Field                     | Meaning                                                                              |
| ------------------------- | ------------------------------------------------------------------------------------ |
| `grows`                   | does coffee grow here: `yes`, `small`, `trial`, `no`                                 |
| `culture`, `growing`      | two short texts, with `cultureSrc` and `growingSrc`                                  |
| `lang`                    | language of the words, for the voice                                                 |
| `top`                     | highest point of the relief map in metres                                            |
| `tonnes`, `num`, `numSrc` | harvest of a year, further numbers and their source                                  |
| `intro`                   | how the plant came: `year`, `frm` (from), `by` (whom)                                |
| `ritual`                  | `k`: way of brewing that stands for the country, `recipe`: id of the suggested drink |

The lists, with the fields of an entry (`n` is always the name, `d` a description, `src` the source):

| List       | Fields of an entry                                                                                                                                                                                                                              |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `beans`    | `n`, `sp` species, `where`, `note`, `shape` (which plant is drawn), `par` parents, `src`                                                                                                                                                        |
| `regions`  | `id`, `n`, `area`, `alt` as text, `lo` and `hi` in metres, `proc` processing, `harvest`, `months`, `cup` taste, `vars` varieties, `near` nearest town, `visit`, `lat`, `lon`, `x`, `y`, `rough`: `1` if the position is only approximate, `src` |
| `recipes`  | `id`, `n`, `ing` ingredients, `how`, `src`                                                                                                                                                                                                      |
| `tools`    | `n`, `std` the name used elsewhere, `use`, `m` model in `src/art/models.js`, `l` local shape in `src/brewing/instruments.js`, `src`                                                                                                             |
| `places`   | see below                                                                                                                                                                                                                                       |
| `towns`    | `[name, x, y, population]`                                                                                                                                                                                                                      |
| `customs`  | `n`, `d`, `src`                                                                                                                                                                                                                                 |
| `words`    | `n` the word, `d` what it means, `use` when to say it, `src`                                                                                                                                                                                    |
| `fests`    | `n`, `d`, `when` as text, `m` months, `city`, `x`, `y`, `src`                                                                                                                                                                                   |
| `prices`   | `n`, `p` price, `y` year, `city`, `src`                                                                                                                                                                                                         |
| `roasters` | `n`, `city`, `d`, `web`, `src`                                                                                                                                                                                                                  |
| `history`  | `n`, `y` year as text, `s` year for sorting, `d`, `src`                                                                                                                                                                                         |

A place:

| Field                   | Meaning                                                                             |
| ----------------------- | ----------------------------------------------------------------------------------- |
| `id`, `n`, `kind`       | id, name, short description of the kind                                             |
| `t`                     | group: `cafe`, `heritage`, `roastery`, `farm`, `museum`, `street`                   |
| `city`, `addr`, `local` | town and address, the address in the script of the country                          |
| `lat`, `lon`, `prec`    | position and how exact it is: `venue`, `address`, `street`, `neighbourhood`, `city` |
| `x`, `y`                | position on the relief map                                                          |
| `why`, `order`          | why go there, what to order                                                         |
| `hours`, `web`, `since` | opening hours, website, year of opening                                             |
| `said`, `saidSrc`       | what visitors say, in our words, and where                                          |
| `bus`, `rail`, `reach`  | nearest stops and how to get there                                                  |
| `caution`, `closed`     | a warning for travellers; `true` if it has closed for good                          |
| `map`                   | the position as a link to a map                                                     |
| `g`                     | how well the place is proven, from `A` (best) to `C`. The game does not show it     |

## `research/`: the second layer

`join()` in `src/country/research.js` puts this on top of the base. An answer is a text with the numbers of its sources:

```json
"flower": ["Adey Abeba, the Meskel daisy (Bidens macroptera)", [8, 9]]
```

`8` and `9` are positions in the list `src` of the same file, counted from 0. **Append new sources at the end and never
sort that list.**

| Field              | Content                                                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `story`            | headline, story, three new facts, one text for each tab                                                                              |
| `nation`           | landmark, animal, flower, tree and craft pattern, with their look. `care`: what to respect when drawing                              |
| `look`             | how the landscape, a café, the drink and the tool look                                                                               |
| `pages`            | what research found for each page of the history book. `p_<year>_<name>`, `i` is the position of the event                           |
| `ages`             | houses, clothes and transport by century                                                                                             |
| `arrival`          | how coffee came                                                                                                                      |
| `drinks`           | by recipe id: `look`, `taste` and `o`, the drink as an instruction (below)                                                           |
| `tools`            | by tool name: how it looks, with shape and material                                                                                  |
| `customs`, `fests` | by name: what one sees there                                                                                                         |
| `acts`, `fk`       | by name: which small scene belongs to the custom or festival, and its details: `["shut", {"h": 21}]` closes a door at nine           |
| `home`, `dress`    | a kitchen at home, clothes for work                                                                                                  |
| `land`, `farm`     | the land, the harvest, how coffee is dried                                                                                           |
| `regions`          | by region id: `look`, `pl` neighbouring plants, `sh` shade, `t` and `mm` twelve temperatures and rain sums, `taste`, `ground` height |
| `beans`            | by variety: taste                                                                                                                    |
| `from`             | for countries without farms: where the beans come from                                                                               |
| `say`              | phrases for "Be the guest": `hi`, `thanks`, `order`, `bill` …                                                                        |
| `new`              | entries that are added to the lists of the base                                                                                      |
| `fix`              | corrections of the base: `drop`, `rename`, `add`, `same` (two entries for one café), `capital`, `ritual`, with `why`                 |
| `src`              | the list of links                                                                                                                    |

### A drink as an instruction (`o`)

```json
{
  "v": "finjan",
  "L": [["#2a1209", 56, "Coffee"]],
  "n": 3,
  "w": [
    ["popcorn", "Popcorn"],
    ["sugar", "Sugar"]
  ]
}
```

| Key       | Meaning                                                    |
| --------- | ---------------------------------------------------------- |
| `v`       | the vessel, a name from `VESSELS` in `src/brewing/cups.js` |
| `L`       | layers from bottom to top: colour, share, name             |
| `t`, `tn` | topping: kind, colour, how much; its name                  |
| `d`, `x`  | dusting; things put on or into the drink                   |
| `w`       | what stands beside it                                      |
| `n`       | number of cups                                             |
| `i`       | ice: `cubes`, `crushed`, `slush`                           |
| `f`       | how full the cup is, if not full                           |
| `c`, `s`  | colour and size of the vessel                              |
| `nc`      | no coffee inside: what is brewed instead, and with what    |

## `ages/` and `history/`: the history book

Events come from `history` in the country file. `history/scenes.json` says for each page which events it shows (`i`,
positions in that list), the year (`s`), the kind of scene (`k`) and the place (`p`). `ages/<ISO>.json` adds what a page
looks like:

| Field   | Content                                                                                                                            |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `ages`  | from this year on: woman `w`, man `m`, house `h`, street `s`, tableware `t`, transport by land `l` and water `b`                   |
| `pages` | by page: `out` or `in` (outdoors, which room), `b` building, `who`, `th` things, `sky`, `snd` sounds, `nm` place name, `say` texts |
| `f`     | flags by years                                                                                                                     |

The texts in `say` carry a letter for how sure they are: `A` documented for this event, `B` typical of the place, `C`
typical of the time.

`history/timeline.json` lists all events of the world: `[year, ISO, index in history, name, kind, place, from]`.

## `relief/`, `farms/`, `globe/`: the maps

These pictures hold **numbers, not colours**. Never open and save them with a photo program.

| File                       | Content                                                                                                 |
| -------------------------- | ------------------------------------------------------------------------------------------------------- |
| `relief/<ISO>.png`         | left half: height from 0 to 255 (255 is `top`). Right half: the outline                                 |
| `relief/<ISO>.json`        | `top` in metres and `c`: the parts of the country with centre, scale and border lines                   |
| `farms/<ISO>.png`          | terrain and land cover, one tile for each region                                                        |
| `farms/<ISO>.json`         | by region id: number of the tile, lowest and highest point, share of trees, fields, grass, towns, water |
| `globe/height.png`         | height of the land, 2048 × 1024                                                                         |
| `globe/country-ids.png`    | which country: 1 is the first one in `order` of `world.json`, 0 is none. 4096 × 2048                    |
| `globe/coast-distance.png` | distance to the coast and to the nearest border                                                         |

## Single files

`world.json` holds under `c` a short entry for every country: `n` its name, `page` the address of its reading page
(`guide/<page>/`), `r` the continent, `g` whether coffee grows there, `lat`, `lon` and `km` its place and size, `lead` one
sentence, `rit` and `dish` the local way, `clues` for the games, `k` how much there is of each kind, `pts` its regions.
`order` is the order of the countries. **A `page` never changes,** because other websites link to it.

| File                 | Content                                                                                                                           |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `emblems.json`       | names of landmark, animal, plant and craft border                                                                                 |
| `emblem-frames.json` | where the ink of these drawings lies on its plate, and how the animal moves                                                       |
| `flags.json`         | `then`: old flags with years, file, maker, licence, link. `arms`: coats of arms. `noarms`: why there is none. `money`: currencies |
| `paintings.json`     | by country and slot: file, description, width, height. A fifth value 2 means painted by code, without it by an AI model           |
| `days.json`          | "A day with coffee": time zone, position, stops of the day, how many places are open at each half hour                            |
| `look-around.json`   | corrected wording and the objects for the scenes "Look around"                                                                    |
| `cafe-fronts.json`   | building style of cafés and houses by age                                                                                         |
| `festivals.json`     | festivals by month                                                                                                                |
| `journal.json`       | varieties, processing, trade and flavours for the journal                                                                         |
| `soil.json`          | soil groups and which one a region has                                                                                            |
| `tools.json`         | which countries use a tool                                                                                                        |
| `subregions.json`    | continent and subregion                                                                                                           |

If you add a tool, festival or event, add it to the matching index as well (`tools.json`, `festivals.json`,
`history/scenes.json`, `history/timeline.json`).

## Format

Two spaces per level, and a list or object stays on one line if it fits into 120 columns. UTF-8 with real characters, no
`\u` codes. `relief/` and `farms/` are written without spaces, because nobody edits them by hand.

Check for mistakes, from the root of the repository:

```bash
python3 tools/check.py
```
