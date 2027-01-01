# Licensing

Coffee Atlas is free to use, to change and to share. This page says what you have to do in return. It is an explanation,
not a licence: the licences themselves decide.

- [In short](#in-short)
- [How to credit Coffee Atlas](#how-to-credit-coffee-atlas)
- [Which file has which licence](#which-file-has-which-licence)
- [Pictures by others](#pictures-by-others)
- [Limits](#limits)
- [Your contributions](#your-contributions)
- [Is something wrong here?](#is-something-wrong-here)

## In short

| You want to use…                                          | Licence                             | What it asks of you                                               |
| --------------------------------------------------------- | ----------------------------------- | ----------------------------------------------------------------- |
| the code                                                  | [MIT](LICENSE)                      | keep the copyright line and the licence text                      |
| texts, data, drawings and paintings made for Coffee Atlas | [CC BY-SA 4.0](LICENSE-CONTENT)     | name the source, say what you changed, share under the same terms |
| a photograph, an old flag or a coat of arms               | its own                             | credit its maker, as shown in the [list of pictures][pictures]    |
| positions of cafés and stops from OpenStreetMap           | [ODbL 1.0](LICENSES/ODbL-1.0.txt)   | name OpenStreetMap, share a changed database under the same terms |
| other map, soil and weather data                          | the licence of the data set         | the words in [CREDITS.md](CREDITS.md#maps-and-places)             |
| the fonts                                                 | [SIL OFL 1.1](LICENSES/OFL-1.1.txt) | keep the licence text with the font                               |
| three.js                                                  | [MIT](vendor/three/LICENSE)         | keep the copyright line and the licence text                      |

Commercial use is allowed in all of these cases.

## How to credit Coffee Atlas

Copy the line that fits.

**In a text, a video or a talk**

```text
Coffee Atlas: World Origin, https://codewtirtha.github.io/coffee-atlas/, CC BY-SA 4.0
```

**On a web page**

```html
<a href="https://codewtirtha.github.io/coffee-atlas/">Coffee Atlas: World Origin</a>,
<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
```

**If you changed something**

```text
Based on Coffee Atlas: World Origin, https://codewtirtha.github.io/coffee-atlas/, CC BY-SA 4.0. Changed: shortened and translated.
```

For a paper or a thesis, _Cite this repository_ on GitHub gives you the reference. It comes from
[CITATION.cff](CITATION.cff).

## Which file has which licence

| Files                                                                                                      | Licence                                        |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `src/`, `styles/`, `tools/`, `index.html`, `serve.py`, settings                                            | MIT                                            |
| `data/`, `guide/`, `docs/`, the Markdown files                                                             | CC BY-SA 4.0                                   |
| `assets/paintings/`, `assets/hands/`, `assets/backgrounds/`                                                | CC BY-SA 4.0                                   |
| `assets/photos/`, `assets/flags/past/`, `assets/coats-of-arms/`                                            | each picture its own                           |
| `assets/flags/`                                                                                            | public domain                                  |
| `assets/fonts/`                                                                                            | SIL Open Font License 1.1                      |
| `vendor/three/`                                                                                            | MIT                                            |
| parts of `data/countries/`, `data/relief/`, `data/farms/`, `data/globe/` that come from open map data sets | the licences named in [CREDITS.md](CREDITS.md) |

The repository follows the [REUSE](https://reuse.software/) standard. [LICENSES/](LICENSES) holds the full text of every
licence in use, and the files named `REUSE.toml` give the copyright holder and the licence of every single file, in a
form that programs can read.

## Pictures by others

976 photographs, 667 old flags and 191 coats of arms come from [Wikimedia Commons](https://commons.wikimedia.org/). Each
of them keeps its maker, its licence and a link to the original:

- in the game, right where the picture is shown,
- for reading, in the [list of pictures][pictures],
- for programs, in `photos.json` of each country, in `data/flags.json` and in the `REUSE.toml` beside the pictures.

**What was changed:** the photographs were made smaller and saved as WebP, and turned upright where necessary. They were
not cropped. Flags and coats of arms were saved as small WebP pictures. Nothing in them was redrawn.

If you reuse one of them, credit its maker, not Coffee Atlas.

## Limits

- **Facts and sources.** Facts are free. The short texts in `data/` were written for this atlas, and each entry links to
  its source. The linked pages, their wording and their pictures belong to their owners.
- **Flags and coats of arms.** Laws outside copyright can limit their use, for example in advertising or in a way that
  looks official. The atlas shows them only to explain them. Where a country keeps its arms for official use, or where
  their licence is in dispute, they are left out.
- **Names and brands** of cafés, roasters and machines belong to their owners. They are used here to say what is meant.
- **Paintings.** Some paintings were made with an image model. They need no credit of their own. Where the law gives such
  pictures no copyright, this licence claims none.
- **No warranty.** Everything is offered as it is. Opening hours, prices and addresses change: check them before you
  travel.

## Your contributions

You keep the copyright of what you contribute. By sending it, you agree that it is published under the same licence as
the files around it: code under MIT, texts and data under CC BY-SA 4.0. Pictures may keep another free licence if you
name it. There is nothing to sign.

## Is something wrong here?

If your work is in this atlas and you want it credited differently or taken out, please open an
[issue](https://github.com/codewtirtha/coffee-atlas/issues/new/choose). It will be corrected.

[pictures]: https://codewtirtha.github.io/coffee-atlas/guide/picture-credits/
