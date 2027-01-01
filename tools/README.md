# The tools

Small Python programs for the people who change the atlas. Players do not need them, and the game does not either: it has
no build step and reads `data/` directly. Python 3.9 or newer is enough, nothing has to be installed. The files are
formatted with [Ruff](https://docs.astral.sh/ruff/), its settings are in `ruff.toml`.

| Command                           | What it does                                                           | When                       |
| --------------------------------- | ---------------------------------------------------------------------- | -------------------------- |
| `python3 tools/check.py`          | looks for mistakes: data, credits, file names, links                   | before every pull request  |
| `python3 tools/refresh.py`        | renews everything that is written from the data, by calling both below | after a change in the data |
| `python3 tools/build_guide.py`    | writes `guide/`, `sitemap.xml` and `llms.txt`                          | called by `refresh.py`     |
| `python3 tools/build_licences.py` | writes the three lists `REUSE.toml` beside the borrowed pictures       | called by `refresh.py`     |

## What the checks find

`check.py` takes a few seconds. It ends with _No mistakes found_ or with a list: the file, the entry and what is wrong.

- **Data:** broken JSON with its line, the same key twice, missing and misspelled fields, links that are not complete,
  positions outside the world, an `id` that is used twice or has disappeared, source numbers that lead nowhere
- **Pictures:** files that are missing or not named anywhere, photographs, flags and arms without maker, licence or link
- **Code:** modules and files that do not exist under exactly this name, paths that start with `/`, requests to other
  websites, folders of your own computer, secret keys
- **Guide and documents:** every link inside leads to a page and a heading that exist

A _note_ is no mistake. The most common one says that the reading pages are older than the data: run `refresh.py`.

The same checks run on GitHub for every pull request, together with the formatting and the licence of every file
([checks.yml](../.github/workflows/checks.yml)).

## The reading pages

A search engine cannot play the game, and not every reader wants to. So [the guide](https://codewtirtha.github.io/coffee-atlas/guide/)
shows the same facts as plain pages: one for each country, and one for each topic, such as recipes, varieties, regions,
cafés, tools, customs, words, festivals, prices and history. They need no JavaScript and no 3D.

**Never edit a file in `guide/` by hand.** The next run of `refresh.py` overwrites it. Correct the data, or the program
that writes the page:

| File                     | Writes                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------- |
| `atlas.py`               | nothing. It reads the data and joins the two layers as the game does                  |
| `guidebook/page.py`      | the frame of every page: head, top bar, banner, sources, footer, structured data      |
| `guidebook/home.py`      | the first page                                                                        |
| `guidebook/countries.py` | the page of a country                                                                 |
| `guidebook/recipes.py`   | the recipes by kind                                                                   |
| `guidebook/topics.py`    | varieties, regions, tools, cafés, customs, words, festivals, prices, history, numbers |
| `guidebook/answers.py`   | short answers to common questions, each standing on entries of the data               |
| `guidebook/credits.py`   | the credits of all borrowed pictures                                                  |
| `guidebook/cups.py`      | the small drawing of a cup beside each recipe                                         |
| `guidebook/names.py`     | the names of countries inside a sentence                                              |

Their look is in `styles/guide.css`. A page keeps the date of its last change until something on it changes.

`join()` in `src/country/research.js` and `country()` in `atlas.py` do the same work in two languages. Whoever changes one
changes the other.

## Rules for the guide

- **Written for readers.** Every page answers something a person would ask. No pages that exist only for a search
  engine, no hidden words, no lists of keywords.
- **The same facts as in the game,** with the same sources. Nothing is added here that is not in `data/`.
- **Addresses stay.** The address of a country is the field `page` in `data/world.json`. Links from other websites depend
  on it.
- **Borrowed pictures carry their credit** right below them.
