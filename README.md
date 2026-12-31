# Coffee Atlas: World Origin

[![Play online](https://img.shields.io/badge/play-online-8a4a24)](https://codewtirtha.github.io/coffee-atlas/)
[![Code: MIT](https://img.shields.io/badge/code-MIT-46683b)](LICENSE)
[![Content: CC BY-SA 4.0](https://img.shields.io/badge/content-CC%20BY--SA%204.0-46683b)](LICENSE-CONTENT.md)
![No build step](https://img.shields.io/badge/build%20step-none-5a3c26)

An antique atlas you can play. Fly a small red plane to 197 countries, visit their cafés and coffee farms, handle their
pots, and brew the local coffee by hand. It runs in the browser: nothing to install, no account, no tracking.

### ▶ [Play the game](https://codewtirtha.github.io/coffee-atlas/)

[![The world map of Coffee Atlas](docs/images/world-map.jpg)](https://codewtirtha.github.io/coffee-atlas/)

## Contents

- [What you can do](#what-you-can-do)
- [What is inside](#what-is-inside)
- [How to play](#how-to-play)
- [Run it on your computer](#run-it-on-your-computer)
- [Project structure](#project-structure)
- [How it is built](#how-it-is-built)
- [Browsers, screens and speed](#browsers-screens-and-speed)
- [Contributing](#contributing)
- [Publishing your own copy](#publishing-your-own-copy)
- [Licences and credits](#licences-and-credits)

## What you can do

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/country.jpg" alt="Ethiopia as a relief map" /><br />
      <b>Visit a country.</b> Its relief model rises from the desk, with its flag, landmark and animal, and seven tabs: About, Beans, Recipes, Places, Tools, Customs, Visit.
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/town.jpg" alt="The cafés of Vienna" /><br />
      <b>Walk into a town.</b> Open real cafés, roasteries, farms and museums, each with its address, its source and a button that adds it to your own trip.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/brewing.jpg" alt="Pouring coffee from a jebena" /><br />
      <b>Brew the local way.</b> Roast, grind, stir, foam and pour with the tools of that country. All 1,212 recipes can be played, up to the way they are served.
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/farm.jpg" alt="A coffee farm in Colombia" /><br />
      <b>Pick a harvest.</b> Walk between the rows of a real growing region, look into its soil, follow a year of its weather and pick what is ripe.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/history.jpg" alt="London’s first coffeehouse in the history book" /><br />
      <b>Travel through time.</b> Every event in a country’s coffee history stands up from the page of a pop-up book.
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/lab.jpg" alt="The cupping lab" /><br />
      <b>Cup the coffee.</b> Break the crust of five bowls, name the flavours on the wheel and grade the lot.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/images/guest.jpg" alt="Being a guest in Japan" /><br />
      <b>Be the guest.</b> Do what a good guest does there, one custom after another, with your own hand.
    </td>
    <td width="50%" valign="top">
      <img src="docs/images/journal.jpg" alt="The atlas journal" /><br />
      <b>Fill your journal.</b> Collect stamps, sketches, varieties, flags, festivals and flavours in a leather book.
    </td>
  </tr>
</table>

There is more to find: a **guided tour** for the first flight, the **Postcard mystery**, **Blind Cup**, ten
voyages along old trade routes and shared traditions, a map that plays twelve centuries of coffee history, and a travel
planner that exports your own route for a map app.

## What is inside

| Content                                        | Amount |
| ---------------------------------------------- | -----: |
| Countries                                      |    197 |
| Recipes, each of which can be brewed           |  1,212 |
| Cafés, roasteries, farms, museums and markets  |  4,610 |
| Coffee tools                                   |    867 |
| Entries on varieties, country by country       |  1,658 |
| Growing regions with their own farm            |  1,189 |
| Customs                                        |  1,073 |
| Festivals                                      |    595 |
| Dated events                                   |  1,674 |
| Photographs, each with its maker and licence   |    976 |
| Paintings, each marked with how it was painted |  1,855 |

Facts carry a link to their source. Where the sources say nothing, the game says so or shows less. It never fills a gap
with an invention.

## How to play

**The goal.** Every country has five seals: _Bean_, _Place_, _Tool_, _Word_ and _Brew_. Any three of them put the
country's stamp into your passport. Points raise your rank from Green Bean to Coffee Alchemist.

**First flight.** Choose _Take the guided tour_ on the title page. In about five minutes it leads you through a real
round of the game, up to your first stamp.

![The title page with the ticket for the guided tour](docs/images/title.jpg)

| Action                | Mouse and keyboard                                 | Touch                    |
| --------------------- | -------------------------------------------------- | ------------------------ |
| Move the map          | Drag                                               | Drag with one finger     |
| Zoom                  | Scroll                                             | Pinch                    |
| Open a country        | Click it, then _Open the country_                  | Tap it                   |
| Search a country      | The magnifier on the map                           | The magnifier on the map |
| Brew                  | Hold, click or drag as the card says, or use Space | Hold, tap or drag        |
| Learn about a tool    | Point at it                                        | Tap it                   |
| Close a card, go back | Escape, or the browser's Back button               | ✕, or Back               |

Your progress is stored in your browser only (`localStorage`). Clearing the site data starts a new game.

## Run it on your computer

You need [Python 3](https://www.python.org/downloads/) and a current browser. Nothing else has to be installed.

```bash
git clone https://github.com/codewtirtha/coffee-atlas.git
```

```bash
cd coffee-atlas
```

```bash
python3 serve.py
```

The game opens at <http://localhost:8197/>. Another port: `python3 serve.py 9000`. Any other static web server works as
well. Opening `index.html` with a double-click does not, because browsers load JavaScript modules only from a web
server.

## Project structure

```text
coffee-atlas/
├── index.html          the only page; loads the styles and src/main.js
├── serve.py            small local web server for playing and developing
├── src/                the game: 81 JavaScript modules, no build step
│   ├── main.js         screens, routes and rules
│   ├── engine/         rendering loop, input, sound, saved game
│   ├── art/            drawings: landmarks, animals, plants, people, hands, 3D models
│   ├── world/          the world map and the Postcard mystery
│   ├── country/        the relief map, the seven tabs and their cards
│   ├── farm/           growing regions, plants, weather, harvest, drying yard
│   ├── lab/            cupping and flavours
│   ├── brewing/        the bench, tools, steps, cups and serving
│   ├── customs/        "Be the guest", customs and festivals
│   ├── history/        the pop-up book and the world timeline
│   └── player/         journal, bag, team, guided tour, credits
├── styles/             six style sheets
├── data/               all facts as JSON, relief maps and farm maps
├── assets/             paintings, photographs, flags, coats of arms, fonts
├── vendor/three/       three.js r188
└── docs/images/        the pictures in this file
```

Each large folder has its own guide:

- [src/README.md](src/README.md): how the code works, module by module
- [data/README.md](data/README.md): every data file and its fields
- [assets/README.md](assets/README.md): pictures, their formats and licences

[CLAUDE.md](CLAUDE.md) holds the working rules of the project in one place, for people and for coding assistants.

## How it is built

- **Plain JavaScript modules.** The files in `src/` are what the browser runs. No framework, no bundler, no package
  manager. Edit a file, reload, done.
- **One WebGL canvas.** [three.js](https://threejs.org/) draws the globe, the relief maps, the farms, the bench and the
  history book. Only one of these views runs at a time.
- **Drawn by code.** All 3D models, landmarks, animals, plants, borders, figures and sounds are made by the game itself.
  Wood, parchment and brass are painted by the graphics chip when the page starts.
- **Real geography.** The country models use real elevation. The farms use the real terrain, land cover, soil and
  monthly weather of their region.
- **Loaded when needed.** The first page needs about 4 MB. A country, a farm or a painting is fetched when you open it.
- **No services behind it.** No server code, no database, and no requests to other sites while you play.

## Browsers, screens and speed

- Current Chrome, Edge, Safari and Firefox with WebGL 2 are expected to work. Development and testing used Chrome and
  Safari's engine.
- The layout is tested at desktop (1440 × 810), iPad (820 × 1180) and phone (390 × 844 and 360 × 640) sizes.
- On an Apple M5 Pro the game runs at 60 pictures a second on all measured screens. If a computer is slower, the game
  lowers the sharpness of the 3D view by itself.
- It respects _reduced motion_, works with the keyboard, and has text for everything that can be reached in 3D.

## Contributing

Corrections are the most valuable help: a café that has closed, a recipe that is made differently at home, a wrong date.
Open an [issue](https://github.com/codewtirtha/coffee-atlas/issues) with a source, or send a pull request.
[CONTRIBUTING.md](CONTRIBUTING.md) explains how, and how to test a change.

## Publishing your own copy

The repository is the website. Fork it, open _Settings → Pages_, choose _Deploy from a branch_, `main` and `/ (root)`,
and wait a few minutes. All paths are relative, so any sub-path works. `.nojekyll` tells GitHub Pages to serve the files
as they are.

If you publish a changed version, adapt the address in the `<head>` of `index.html` and the link in
`src/player/credits.js`.

## Licences and credits

- **Code:** [MIT](LICENSE)
- **Texts, drawings and paintings made for this game:** [CC BY-SA 4.0](LICENSE-CONTENT.md)
- **Photographs, flags, coats of arms, map data, fonts and three.js:** each keeps its own licence, see
  [CREDITS.md](CREDITS.md)

The atlas stands on the work of OpenStreetMap contributors, GeoNames, Wikidata, Natural Earth, Terrain Tiles, ESA
WorldCover, ISRIC SoilGrids, NASA POWER and the photographers of Wikimedia Commons. Thank you.
