# The code of Coffee Atlas

81 JavaScript modules, loaded by the browser as they are. `main.js` is the entry point. It imports most of the game at
once and fetches the rest when it is needed: the drawings of landmarks, animals, plants and borders, the customs and
festival scenes, "Be the guest", the guided tour and the credits.

- [How a screen comes about](#how-a-screen-comes-about)
- [Modules](#modules)
- [The engine](#the-engine)
- [Drawings and models](#drawings-and-models)
- [The saved game](#the-saved-game)

## How a screen comes about

1. **The address changes.** Every link sets `location.hash`. `route()` in `main.js` reads it and calls the function of
   that screen, for example `country('ET', 'beans')`.
2. **The data is fetched.** `get('ET')` loads `data/countries/ET.json`, `data/research/ET.json` and the list of its
   photographs, and `join()` in `country/research.js` makes one object of them, called `d`. It is kept in `cache`.
3. **The 3D view is made.** The view builds its scene. `admit()` in the engine prepares its materials a few at a time,
   so that the page never stands still, and `settle()` tells when everything has been drawn. Until then clouds
   (`#veil`) cover the flight.
4. **The page is written.** `show('country', html)` sets `body[data-screen]`, which the style sheets use, and puts the
   HTML into `#ui`.
5. **The player acts.** One listener in `main.js` handles clicks: `data-go` leads to an address, `data-do` calls a
   function of the table `DO`.

If the player has moved on in the meantime, the counter `token` has changed and the function stops.

## Modules

### `engine/`: the ground everything stands on

| File              | What it does                                                                                        |
| ----------------- | --------------------------------------------------------------------------------------------------- |
| `core.js`         | Renderer, main loop, views, tweens, pointer and pinch input, camera (`Orbit`), steam, small helpers |
| `skin.js`         | Wood, parchment, leather and brass, painted by the graphics chip when the page starts               |
| `audio.js`        | All sounds of the interface, made from tones and noise. Speech through the device's own voices      |
| `store.js`        | The saved game: seals, stamps, points, ranks                                                        |
| `image-worker.js` | Packs small rendered pictures into files, beside the page                                           |

### `art/`: drawings and models used by several screens

| File                | What it does                                                                         |
| ------------------- | ------------------------------------------------------------------------------------ |
| `engraving-kit.js`  | The engraver's kit: walls, domes, towers, trees, boats, hatching                     |
| `landmarks.js`      | One landmark for every country, built with the kit                                   |
| `animals.js`        | The national animals, from about 25 body shapes                                      |
| `flora.js`          | The national flowers and trees                                                       |
| `borders.js`        | A craft border for every country: weave, tile, print or basket                       |
| `emblems.js`        | Loads the four above once and hands out landmark, animal, plant, border and flag     |
| `stamp.js`          | The passport stamp                                                                   |
| `scenery.js`        | A country's skyline from real elevation, its climate, plants and colours             |
| `engraved-views.js` | Engraved views for banners, tickets and cards                                        |
| `card-pictures.js`  | Small 3D pictures, drinks cut in half, dials and calendars for the cards             |
| `coffee-heaps.js`   | Coffee in flat drawings: blossom, heaps, a covered basket                            |
| `snacks.js`         | What is eaten with the coffee                                                        |
| `folk.js`           | People of today, seen from near: faces, hair, clothes, arms that move at every joint |
| `hands.js`          | Hands and cups, large enough to see what they do                                     |
| `hand-shapes.js`    | The outlines of those hands. Generated, do not edit                                  |
| `small-hands.js`    | Small hands for the figures                                                          |
| `models.js`         | Pots, mills and cups in 3D. One unit is about 6 cm                                   |

### `world/`: the map

| File                  | What it does                                                                                |
| --------------------- | ------------------------------------------------------------------------------------------- |
| `globe.js`            | The engraved world map, flat or rolled up as a globe, with the plane, ships and routes      |
| `hub.js`              | What lies around the map: pins, names, the card on soil and climate, the current expedition |
| `postcard-mystery.js` | A game: which country is this postcard from?                                                |

### `country/`: one country

| File               | What it does                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------- |
| `relief-map.js`    | The country as a relief model, its towns, and the houses of an opened town                  |
| `tabs.js`          | The seven tabs and their cards                                                              |
| `research.js`      | Loads and joins the data. Helpers for texts, sources and photographs                        |
| `paintings.js`     | Which painting stands where, how it was made, and swapping it for the drawing               |
| `day.js`           | "A day with coffee": the real sky over the capital and what people do at that hour          |
| `coffee-labels.js` | The coffees of a country as printed labels                                                  |
| `cafe-views.js`    | A small engraved view for each place, in the building style of the country                  |
| `emblem-cards.js`  | Cards on landmark, animal, plant, border, flag and coat of arms, and the framed photographs |
| `facts.js`         | Packs of fact cards                                                                         |
| `look-around.js`   | A kitchen at home and somebody at work                                                      |
| `origins.js`       | Where a country without coffee farms gets its beans                                         |
| `landing.js`       | The plane passes the landmark before the page opens                                         |
| `hidden-animal.js` | The field sketchbook: the animal that hides on the map, the farm and in the book            |

### `farm/`: growing coffee

| File                  | What it does                                                             |
| --------------------- | ------------------------------------------------------------------------ |
| `farm.js`             | A growing region: from the air, between the rows, into the soil          |
| `plants.js`           | Coffee plants, shade trees and soils, after photographs and measurements |
| `neighbour-plants.js` | What grows beside the coffee: enset, banana, maize, pines                |
| `weather.js`          | Clouds, light, mist and rain from twelve months of real weather          |
| `almanac.js`          | A year in the region, its land, and the guide in local work clothes      |
| `harvest.js`          | The harvest challenge                                                    |
| `baskets.js`          | What the cherries are picked into                                        |
| `ripeness-tags.js`    | The paper tags that show how ripe a branch is                            |
| `drying-yard.js`      | Drying the coffee: beds, patios, mats, the rake and the rain             |

### `lab/` and `brewing/`

| File                     | What it does                                                            |
| ------------------------ | ----------------------------------------------------------------------- |
| `lab/cupping.js`         | Five bowls, the flavour wheel and the grade                             |
| `lab/palate.js`          | What the sources say about the taste of a coffee                        |
| `brewing/bench.js`       | The bench (`Stage`) and the brewing game (`Brew`)                       |
| `brewing/steps.js`       | Every way to make a drink, as steps for the player                      |
| `brewing/drinks.js`      | From a recipe to a drink: which cup, which layers, which way of brewing |
| `brewing/cups.js`        | The finished drink in 3D                                                |
| `brewing/serving.js`     | Tray, board and what stands beside the cup                              |
| `brewing/instruments.js` | Local tools with a shape of their own                                   |
| `brewing/tool-notes.js`  | What each tool is and how it works                                      |

### `customs/`: people and habits

| File                 | What it does                                                                                  |
| -------------------- | --------------------------------------------------------------------------------------------- |
| `custom-scenes.js`   | The stage: the painted room or view, the people, the pot, the cup and the border of a country |
| `home-rooms.js`      | The room behind a scene at home: a kitchen or a simple house; and the front of a closed café  |
| `gestures.js`        | About eighty gestures, each a drawing and its movement                                        |
| `festival-scenes.js` | Fairs, competitions, music, parades                                                           |
| `scene-cards.js`     | The small moving scenes on the cards, drawn when they come into view                          |
| `guest.js`           | "Be the guest": the same scenes, moved by the player's hand                                   |

### `history/`: the pop-up book

| File                                 | What it does                                                                 |
| ------------------------------------ | ---------------------------------------------------------------------------- |
| `book.js`                            | The book on the desk, its pages, the time line below (`TimeView`)            |
| `scenes.js`                          | Every kind of event as a paper theatre                                       |
| `pages.js`                           | Pages with research of their own: who stood where, held what, in which light |
| `cutouts.js`, `props.js`             | Paper pieces: ships, carts, machines, trees; ledgers, presses, scales        |
| `people.js`, `houses.js`, `rooms.js` | Clothes, houses, café fronts and interiors by country and century            |
| `transport.js`                       | Mules, camels, carts, trains, boats                                          |
| `sounds.js`                          | What a page sounds like                                                      |
| `look-closer.js`                     | Cards that say how sure a piece is and where it comes from                   |
| `world-timeline.js`                  | Twelve centuries of coffee on the world map                                  |

### `player/`: what belongs to the player

| File           | What it does                                                       |
| -------------- | ------------------------------------------------------------------ |
| `bag.js`       | The coffee bag: everything found so far, with a kind word          |
| `journal.js`   | The leather book with twelve chapters, the team, the trade routes  |
| `ledger.js`    | Money, lots, skills and people of the expedition                   |
| `tour.js`      | The guided tour: its stops, the pilot's card and the pointing hand |
| `tour-lock.js` | Locks everything that does not belong to the current stop          |
| `pilot.js`     | Its pilot, plane and badge                                         |
| `credits.js`   | The credits page                                                   |

## The engine

**Views.** A view is an object with `scene`, `camera` and `update(dt, t)`. It may also have `enter()` and `leave()`,
`resize(w, h)`, and for the pointer `hover(e)`, `out()`, `down(e)`, `drag(dx, dy, e)`, `up(e)`, `click(e)`,
`zoom(factor, x, y)` and `pan(dx, dy)`. Register it once with `addView()`, show it with `setView()`.

**Movement.** `tween(seconds, k => …, ease.out)` returns a promise. Tweens run on the same clock as the views, so they
stop when the page is in the background. `wait(seconds)` is a plain timer.

**Sharpness.** The engine measures 75 frames at a time. A view that runs below about 52 a second is drawn a little
smaller, and each view remembers its own size.

**Programs of the graphics chip.** The first use of a material costs time, on a first visit up to a few seconds in all.
`admit(scene, camera)` therefore looks through a scene before it is drawn, asks for the missing programs, and leaves
objects out of the picture until theirs are ready.

**Small pictures.** `card-pictures.js` renders pots and cups with the same renderer, a few per frame, and keeps the
result as an image.

## Drawings and models

- **Flat drawings are SVG strings.** The kits return pieces of SVG, a recipe joins them, and the result goes into the
  page or, as a texture, into a scene.
- **Landmarks, animals and plants** point up: y grows from the ground line. `plate()` turns them round at the end.
- **3D models are code.** Most pots are a turned outline (`LatheGeometry`), a handle and a lid. Their proportions follow
  photographs of real ones.
- **Figures** carry their clothes in a short instruction, for example `{ "g": "wrap", "c": "#dbb79c", "f": "bare" }`:
  garment, colour, feet. The words for it are at the top of `history/people.js` and `customs/custom-scenes.js`.
- **People come in two sizes.** The history book cuts small figures out of paper (`history/people.js`). Customs,
  festivals, work scenes and the farm guide show people from near (`art/folk.js`). `person(o)` draws one, and
  `pose(e, angle)` moves the arm: upper arm, forearm and hand each find their own angle, so that an arm bends at the
  elbow and a hand never leaves its sleeve. Something held (`hold`, `grip`, `take`) is drawn between palm and fingers.
- **A scene stands in a real place.** `painted()` in `customs/custom-scenes.js` puts the painting of that country's café,
  town or farm behind the people, soft and pale. Kitchens at home, and countries without a painting, get a room from
  `customs/home-rooms.js`. Countries whose painting shows a tomb or a memorial are listed in `QUIET`: a coffee cart does
  not belong there.

## The saved game

`store` in `engine/store.js` is one object in `localStorage` under `coffee-atlas-1`. A save from before January 2027,
when the key had another name, moves there once. The main fields:

| Field                                        | Content                                                      |
| -------------------------------------------- | ------------------------------------------------------------ |
| `at`, `km`, `visited`                        | where the plane stands, how far it has flown, countries seen |
| `seals`, `stamps`                            | seals by country, day of each stamp                          |
| `beans`, `tools`, `brews`                    | what was followed, held and brewed, with the best result     |
| `trip`                                       | places the player has added to a real journey                |
| `xp`                                         | points                                                       |
| `grams`, `funds`, `lots`, `cuppings`, `team` | the expedition's accounts                                    |
| `sketch`, `cards`, `days`                    | animals found, cards read, stops of a day seen               |
| `tour`                                       | where the guided tour was left                               |

Change it, then call `save()`. Everything that shows progress listens with `onChange()`.
