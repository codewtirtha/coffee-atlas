# The pictures of Coffee Atlas

| Folder            | Content                                           | Format                                | Licence                                    |
| ----------------- | ------------------------------------------------- | ------------------------------------- | ------------------------------------------ |
| `paintings/ai/`   | 659 paintings made with an AI image model         | WebP, longest side up to 1,584 pixels | CC BY-SA 4.0                               |
| `paintings/code/` | 1,196 paintings made by the game's own JavaScript | WebP, longest side up to 1,400 pixels | CC BY-SA 4.0                               |
| `photos/`         | 976 photographs from Wikimedia Commons            | WebP, longest side up to 720 pixels   | each its own, in `photos.json`             |
| `coats-of-arms/`  | 191 coats of arms                                 | WebP                                  | each its own, in `data/flags.json`         |
| `flags/`          | the flags of today                                | WebP, 640 pixels wide                 | public domain                              |
| `flags/past/`     | 667 old flags                                     | WebP, 260 pixels wide                 | each its own, in `data/flags.json`         |
| `hands/`          | hands and vessels for the scenes of customs       | WebP with transparency                | CC BY-SA 4.0                               |
| `backgrounds/`    | the workshop behind the bench, wide and tall      | JPEG                                  | CC BY-SA 4.0                               |
| `fonts/`          | Vollkorn and Asap Condensed                       | WOFF2                                 | SIL Open Font License, texts in the folder |

Everything is fetched only when a screen shows it.

## Paintings

`data/paintings.json` lists them by country and slot (`banner`, `cafe`, `drink`, `tool`, `farm`, `landmark`, `creature`,
`flower`, `moment` and others):

```json
"creature": ["creature.webp?88c5d0", "A single tan Pyrenean chamois with curved black horns …", 960, 717]
```

File, description for screen readers, width and height. A fifth value `2` means _painted by code_, without it the painting
was made with an AI model. The text after `?` changes with the picture, so that no browser shows an old one.

A country without a painting in some slot shows the game's own drawing there. The player can switch all paintings off and
on. Paintings by an AI model carry a small mark in the game: please keep that.

## Photographs

Each folder has a `photos.json`:

| Field              | Meaning                                                                  |
| ------------------ | ------------------------------------------------------------------------ |
| `f`                | file. `../IR/tool-1.webp` borrows the picture of another country         |
| `k`, `for`, `what` | what it shows and where it belongs: a tool, a venue, a region, an age, … |
| `t`, `o`           | title in the game, original title                                        |
| `by`               | who made it                                                              |
| `lic`, `lu`, `url` | licence, link to the licence, link to the original                       |
| `w`, `h`           | size                                                                     |

`photos/index.json` lists the countries that have photographs.

Free licences ask for the maker, the licence and a link, and the game shows them with every picture. Without all three a
photograph cannot be used here.

## Who made what

[LICENSING.md](../LICENSING.md) explains the licences. The files `photos/REUSE.toml`, `flags/past/REUSE.toml` and
`coats-of-arms/REUSE.toml` list maker, licence and original of every borrowed picture for programs. They are written by
`python3 tools/refresh.py` from `photos.json` and `data/flags.json`, so correct a credit there.
