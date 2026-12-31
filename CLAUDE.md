# CLAUDE.md

Working guide for Coffee Atlas: World Origin, for coding assistants and for people who want the rules in one place.

**What it is:** a browser game about the coffee of 197 countries. Plain JavaScript modules, three.js, JSON data, no build
step. The repository _is_ the website: GitHub Pages serves the branch `main` from its root at
<https://codewtirtha.github.io/coffee-atlas/>. Whatever lands on `main` is live a few minutes later.

**Read next, when you need it:** [src/README.md](src/README.md) (code, module by module),
[data/README.md](data/README.md) (every data file and field), [assets/README.md](assets/README.md) (pictures),
[CONTRIBUTING.md](CONTRIBUTING.md) (for pull requests).

## Commands

```bash
python3 serve.py                     # play at http://localhost:8197/, opens the browser
python3 serve.py 9000 --no-open      # another port, no browser
npx prettier --check .               # is everything formatted?
npx prettier --write src styles index.html
```

There is nothing to install or compile, and there is no test runner. Testing means playing: see [Testing](#testing).

## Rules that must not be broken

1. **No build step, no package manager, no new dependencies.** The browser runs `src/` as it is. three.js is the only
   library and lives in `vendor/three/`.
2. **Relative paths only, with exact upper and lower case.** The site runs under `/coffee-atlas/`, so a path that starts
   with `/` breaks it. GitHub Pages distinguishes `ET.json` from `et.json`, a Mac does not.
3. **Paths in `fetch`, `<img>` and SVG are relative to `index.html`**, not to the module: `data/world.json`,
   `assets/photos/…`. Only `import` is relative to the file.
4. **Never invent facts.** Every fact has a source link. What is not known is left out, and the code has to cope with a
   missing field.
5. **Never rename the saved game** (`coffee-alchemy-1` in `localStorage`) or the meaning of its fields. Players would
   lose their progress. New fields go into `blank()` in `src/engine/store.js` with a default.
6. **Never change an `id` in the data.** Recipes, places and regions are linked by id from the saved game, from
   `data/research/`, `data/days.json` and `data/farms/`.
7. **Keep the credits.** A photograph needs its maker, licence and link. A painting by an AI model stays marked as one.
8. **No outside requests while playing.** No analytics, no web fonts, no CDN. Links to sources open in a new tab.
9. **Respect the [depiction rules](#depiction-rules).**
10. **Commit messages:** one line in the imperative, a reason below it if needed. No `Co-Authored-By` lines and no
    "generated with" lines for tools or assistants, neither in commits nor in pull requests.

## Architecture in brief

```text
index.html ──▶ src/main.js ──▶ route()  reads location.hash
                   │
                   ├─ get(iso)   country file + research + photos ──▶ d, one joined country object
                   ├─ show(name, html)   writes the screen into #ui, sets body[data-screen]
                   └─ setView(view)      chooses what the one WebGL canvas draws
```

- **One page, one canvas.** `index.html` has the containers: `#gl` (canvas), `#labels` (names over the 3D view), `#ui`
  (the screen), `#over` (dialogs), `#tip`, `#learn` (tool card), `#cheer`, `#toast`, `#veil` (clouds during a flight),
  `#turn` (message on phones held sideways), `#load`.
- **Screens are HTML strings.** Modules return template strings, `show()` puts them in place. There is no framework and
  no virtual DOM. Text from data goes through `esc()`, links through `src()` or `safe()`.
- **Clicks are data attributes.** `data-go="/ET/beans"` navigates. `data-do="passport"` calls `DO.passport(button)` in
  `main.js`, and `data-v` carries a value.
- **Views** are objects with `scene`, `camera` and `update(dt, t)`, registered with `addView()`: `Globe`, `CupView` (the
  relief map of a country), `Farm`, `Stage` (the brewing bench), `CupTable` (the lab) and `TimeView` (the history book).
  Only the current view is updated and drawn.
- **Async work checks a token.** `token` counts up with every route. A function that awaits something remembers the
  number and stops if it has changed, so that a slow country never appears over a newer screen.
- **Modules receive what they need.** `main.js` hands a small object with its helpers to `setup…()` functions (`h`, `hx()`).
  Modules do not import `main.js`.

### Routes

| Address (after `#`)                                                     | Screen (`body[data-screen]`)                      |
| ----------------------------------------------------------------------- | ------------------------------------------------- |
| `/`                                                                     | title page                                        |
| `/world`, `/world/ET`                                                   | world map, with a country selected                |
| `/world/time`, `/world/time/1650`                                       | twelve centuries of coffee on the map             |
| `/tour`, `/credits`                                                     | starts the guided tour, opens the credits         |
| `/lab`, `/lab/<lot>`                                                    | cupping lab                                       |
| `/journal/<chapter>`, `/team`, `/routes`                                | journal, expedition team, trade routes and games  |
| `/ET`, `/ET/about` `beans` `recipes` `places` `tools` `customs` `visit` | a country and its seven tabs                      |
| `/ET/lab/<n>`                                                           | the label of its n-th coffee                      |
| `/ET/tool/<n>`                                                          | its n-th tool in your hands                       |
| `/ET/brew`, `/ET/brew/<recipe id>`, `/ET/brew/local`                    | drinks menu, brewing, brewing the suggested drink |
| `/ET/farm`, `/ET/farm/<n>`                                              | a growing region                                  |
| `/ET/time`, `/ET/time/<n>`                                              | the history book                                  |
| `/ET/guest`                                                             | "Be the guest"                                    |

`ET` stands for any two-letter ISO code (Kosovo is `XK`). `<n>` counts from 0.

### The rules of the game

- Five seals per country: **bean** (all five stages from branch to roast), **place** (open three places), **tool** (pick
  one up), **word** ("Be the guest" or the word game), **brew** (40 points or more). `earn()` in `main.js` and `award()`
  in `store.js` handle them.
- The third seal makes the passport stamp. Points: 10 per seal, 20 for brew, 25 for the stamp, 25 for all five seals.
- Points decide the rank (`RANKS`). Farm, lab and money are a second circle: pick a lot, cup it, sell it, hire people.
- The guided tour (`src/player/tour.js`) stages nothing. Each stop waits for a real action in the real game.

## Where things are

| I want to change…                                | Go to                                                                        |
| ------------------------------------------------ | ---------------------------------------------------------------------------- |
| a fact, a café, a recipe                         | `data/countries/<ISO>.json`                                                  |
| how a drink looks, its taste, what comes with it | `data/research/<ISO>.json`, field `drinks`                                   |
| a brewing step, its words or its difficulty      | `src/brewing/steps.js` (which steps), `src/brewing/bench.js` (how they play) |
| a pot, a mill, a cup                             | `src/art/models.js`, `src/brewing/instruments.js`, `src/brewing/cups.js`     |
| a tab of a country                               | `src/country/tabs.js`                                                        |
| the relief map, its towns and houses             | `src/country/relief-map.js`                                                  |
| the world map                                    | `src/world/globe.js`, what lies around it in `src/world/hub.js`              |
| a custom or a gesture                            | `src/customs/gestures.js`; who does what: field `acts` in `data/research/`   |
| a face, an arm, today's clothes                  | `src/art/folk.js`; hands in `src/art/hands.js`                               |
| the room behind the people                       | `painted()` in `src/customs/custom-scenes.js`; `src/customs/home-rooms.js`   |
| a page of the history book                       | `data/ages/<ISO>.json`; drawing in `src/history/`                            |
| a landmark, animal, plant or border              | `src/art/landmarks.js`, `animals.js`, `flora.js`, `borders.js`               |
| the look of buttons, cards, wood and paper       | `styles/base.css`, `styles/atlas.css`, `src/engine/skin.js`                  |
| a stop of the guided tour                        | `STOPS` in `src/player/tour.js`                                              |
| sounds                                           | `src/engine/audio.js`, `src/history/sounds.js`                               |

## Conventions

**Short names.** The code uses the same short names everywhere:

| Name            | Meaning                                                                         |
| --------------- | ------------------------------------------------------------------------------- |
| `d`             | the joined country object, `cur` the one on screen                              |
| `iso`           | two-letter country code                                                         |
| `W`             | `data/world.json`: `W.c[iso]` is the short entry of a country                   |
| `H`, `h`, `X`   | the helpers that `main.js` lends to a module                                    |
| `d.r`, `d.ph`   | the researched layer and the photographs of a country                           |
| `n`, `d`, `src` | in data entries: name, description, source                                      |
| `$`, `$$`       | `querySelector`, `querySelectorAll` as an array                                 |
| `P F L O`       | in drawings: inked shape, flat shape, line, circle (`src/art/engraving-kit.js`) |
| `calm`          | the player asked for reduced motion                                             |

**Style.** Prettier with 120 columns, single quotes in JavaScript, double quotes in CSS and HTML. Comments are full
sentences that say why. Each module opens with what it is for. Many modules are dense tables of drawings: match the way
their neighbours are written instead of reformatting them.

**Drawings.** The kits in `src/art/` draw with y pointing **up** from the ground line. Borders and most cards use normal
SVG coordinates. Read the first comment of the file.

**Words in the game.** Simple English, short sentences, no jargon without an explanation. Sizes in metric units.

## How to…

**Add or correct a place.** Edit `places` in `data/countries/<ISO>.json`. Give it a new, unique `id`, `n`, `city`, `kind`,
`t` (cafe, heritage, roastery, farm, museum or street), `addr`, `why`, `lat`, `lon`, `prec` and `src`. `x` and `y` are its
position on the relief map: take the city's values if the place is in the same town. Then open `#/<ISO>/places`.

**Add a recipe.** Add it to `recipes` (`id`, `n`, `ing`, `how`, `src`), and its look to `drinks` in
`data/research/<ISO>.json` under the same id. The brewing steps follow from the words in `ing` and `how` and from the
field `o`. Play it once with `#/<ISO>/brew/<id>`, all the way to the served cup.

**Add a tool.** Add it to `tools` with `n`, `use`, `src` and `m`, the name of a model in `src/art/models.js`. A shape of its
own goes into `LOCAL` in `src/brewing/instruments.js` and is named in `l`.

**Add a photograph.** Put a WebP file (longest side 720 pixels) into `assets/photos/<ISO>/`, add an entry to its
`photos.json`, and the country to `assets/photos/index.json` if it had none.

**Add a stop to the tour.** Add an object to `STOPS`. The comment above it explains each field. Play the whole tour
afterwards, with a mouse and at phone size.

**Release.** Push to `main`. After a few minutes, open the live site and check the screen you changed. Browsers may keep
an old module for up to ten minutes.

## Look and feel

- **Antique atlas:** parchment, dark wood, brass, engraved lines. Vollkorn for names and headlines, Asap Condensed for
  the rest. Muted earth colours, one warm red for the next step.
- **Graphics before text.** Show a picture, a dial or a card first. Longer text opens on a click.
- **One main action per screen**, in the warm red.
- **Motion with a reason:** pages turn, paper stands up, steam rises. Nothing blinks. `calm` switches it off.
- **Encourage, never scold.** A bad cup is "One for the plants", not a failure.

## Depiction rules

This atlas shows real countries to the people who live there.

- **No coffee beans or coffee fruit as 3D shapes**, on no screen. Coffee appears as a branch with leaves and blossom, a
  paper tag, a heap, a sack or a drink.
- **Hands look like hands.** Use the painted shapes in `src/art/hand-shapes.js`. Do not draw new ones by eye.
- **People look like people.** Use `person()` in `src/art/folk.js`. Skin, hair and clothes come from the country's data,
  every arm has an elbow and a wrist, and nothing floats beside a hand. A scarf goes with long sleeves.
- **The picture says what the text says.** Coffee over a charcoal fire in a simple house does not stand in a café.
- **Holy buildings are buildings.** No scenes of worship and no portraits of leaders, living or dead.
- **Sacred patterns and signs of rank** never become decoration. Borders use everyday weaves, tiles and baskets.
- **War, slavery and colonial rule** are told soberly. Plantation scenes of that time show no workers.
- **Flags** show the flag of that year. Flags of Nazi and terror organisations stay out, and the pole stays empty.
- **Coats of arms** appear only on the card that explains them.
- **Say how sure it is.** The history book marks each piece as documented, typical of the place or typical of the
  century. Keep those marks when you change a page.

## Speed

- The goal is 60 pictures a second on a current laptop and a first page of about 4 MB. `src/engine/core.js` lowers the
  sharpness by itself when a view runs below about 52.
- **Geometry is merged and instanced.** A farm has thousands of leaves but only a few draw calls. Do not add single
  meshes in a loop.
- **New materials are made beside the page.** `admit()` in `core.js` compiles the programs of the graphics chip before a
  scene is shown, a few per frame. Reuse materials where you can.
- **Call `dispose()`** on what a view no longer needs. Shared materials carry `userData.shared`.
- **Small 3D pictures** on cards are rendered once by `card-pictures.js`, packed by `image-worker.js` and then kept.
- **Load late.** Large modules, countries, photographs and paintings are fetched when a screen needs them.

## Testing

Open `http://localhost:8197/?test`. With `?test` the game keeps a separate saved game and offers `window.__game`:

```js
__game.quick(true); //           skip the landing scene
__game.wild.pace.k = 99; //      keep the hidden animal away
__game.go('/JP/tools'); //       go to a screen
await __game.get('JP'); //       the joined data of a country
__game.store; //                 the saved game of the test
localStorage.removeItem('coffee-alchemy-1-test'); // then reload: play as a new player
```

Check what you touched, at least in these sizes: **1440 × 810** (desktop), **820 × 1180** (tablet), **390 × 844** and
**360 × 640** (phone). The narrow layout begins at 860 pixels.

| After a change to… | Try…                                                                                                                                                |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| any data file      | the country on all seven tabs. A typo in a JSON file shows as "missing" in the console                                                              |
| tabs or cards      | a large country (IT, US, JP), a tiny one (NR, VA, LI) and one that grows coffee (ET, BR, ID)                                                        |
| the relief map     | an island state (KI, FM), a very wide and a very long one (RU, CL), towns close together (IT), a town with one place and one with thirty (Istanbul) |
| brewing            | ET (jebena), TR (cezve), VN (phin), IT (espresso), IN (davara), MY (pulled), a cold drink, a drink with a topping                                   |
| the farm           | ET, BR, VN and a small grower. All five views: from the air, in the field, into the soil, a year here, drying yard. One full harvest                |
| the history book   | turn every page of one old (YE, TR) and one young coffee country, forward and back                                                                  |
| people or hands    | `/JP/guest`, `/SA/guest`, `/ET/customs`, the festivals of BR and the guide on `/VN/farm/0`: does every hand hold what it moves?                     |
| "Be the guest"     | one country to the end, with the mouse and by touch                                                                                                 |
| the title or map   | the guided tour from the first card to the last, as a new player                                                                                    |
| styles             | the longest names (Saint Vincent and the Grenadines, Democratic Republic of the Congo) and the smallest phone                                       |

Always: no errors in the console, Back and Forward work, Escape closes the top layer, everything can be reached with the
keyboard, and nothing important is lost with reduced motion. Test in Safari as well as in Chrome: fonts, SVG filters and
WebGL differ.

## Good to know

- **A screen that stays blank** usually means that an import failed. Look for a wrong file name or its upper and lower
  case. The page reloads itself twice in that case, then shows a message (`lost()` in `index.html`).
- **An old version keeps running?** Modules are cached. `serve.py` asks the browser to check every file, GitHub Pages
  allows ten minutes.
- **The data has two layers.** `data/countries/` is the base, `data/research/` adds to it and corrects it. The function
  `join()` in `src/country/research.js` merges them, and `fix` in a research file removes, renames or adds entries. If a
  change in the base does not appear, look there.
- **Sources are numbers in the research files.** An answer is `[text, [3, 7]]`, and the numbers point into the list `src`
  of the same file. Append new sources at the end. Never sort that list.
- **History pages belong to events by position.** `data/history/scenes.json` and `data/ages/` refer to the events in
  `history` by their index. Add new events at the end and keep the order.
- **`data/globe/country-ids.png` stores numbers, not colours.** Grey value 1 is the first country in `W.order`. Never
  edit or recompress the images in `data/` with a photo program.
- **Speech** uses the voices of the player's device. A language without a voice gets no button.
- **The paintings, relief maps and farm maps** were produced by tools outside this repository. Treat them as finished
  files.
