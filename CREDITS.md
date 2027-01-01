# Credits

Coffee Atlas is built on the open work of many people. The same list is in the game, under _Credits and licences_ on the
title page. [LICENSING.md](LICENSING.md) says what you may do with the atlas and how to credit it.

## Maps and places

| Source                                                        | Used for                                   | Licence                                                                                                                             |
| ------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| [OpenStreetMap](https://www.openstreetmap.org/copyright)      | Positions of cafés, nearest stops          | © OpenStreetMap contributors, ODbL 1.0                                                                                              |
| [GeoNames](https://www.geonames.org/)                         | Positions of towns and regions             | CC BY 4.0                                                                                                                           |
| [Wikidata](https://www.wikidata.org/)                         | More positions                             | CC0                                                                                                                                 |
| [Natural Earth](https://www.naturalearthdata.com/)            | Coasts and borders                         | Public domain                                                                                                                       |
| [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) | Mountains and valleys                      | Mapzen and the survey offices named below                                                                                           |
| [ESA WorldCover 2021](https://esa-worldcover.org/)            | Forests, fields and towns around the farms | © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium, CC BY 4.0 |
| [SoilGrids](https://soilgrids.org/)                           | The likely soil of a region                | © ISRIC – World Soil Information, CC BY 4.0                                                                                         |
| [NASA POWER](https://power.larc.nasa.gov/)                    | Monthly rain and temperature               | NASA Langley Research Center, POWER project, free to use                                                                            |

All map data was simplified and redrawn for the game.

Three of these projects ask to be cited like this:

- **ESA WorldCover:** Zanaga, D. and others, 2022. ESA WorldCover 10 m 2021 v200. <https://doi.org/10.5281/zenodo.7254221>
- **SoilGrids:** Poggio, L. and others, 2021. SoilGrids 2.0: producing soil information for the globe with quantified
  spatial uncertainty. SOIL, 7, 217–240. <https://doi.org/10.5194/soil-7-217-2021>
- **NASA POWER:** The data was obtained from National Aeronautics and Space Administration (NASA) Langley Research
  Center's Prediction Of Worldwide Energy Resources (POWER) project funded through the NASA Earth Science Division.

### Who measured the mountains

- ArcticDEM terrain data: DEM(s) were created from DigitalGlobe, Inc., imagery and funded under National Science
  Foundation awards 1043681, 1559691, and 1542736.
- Australia terrain data © Commonwealth of Australia (Geoscience Australia) 2017.
- Austria terrain data © offene Daten Österreichs – Digitales Geländemodell (DGM) Österreich.
- Canada terrain data contains information licensed under the Open Government Licence – Canada.
- Europe terrain data produced using Copernicus data and information funded by the European Union – EU-DEM layers.
- Global ETOPO1 terrain data: U.S. National Oceanic and Atmospheric Administration.
- Mexico terrain data source: INEGI, Continental relief, 2016.
- New Zealand terrain data Copyright 2011 Crown copyright (c) Land Information New Zealand and the New Zealand
  Government (All rights reserved).
- Norway terrain data © Kartverket.
- United Kingdom terrain data © Environment Agency copyright and/or database right 2015. All rights reserved.
- United States 3DEP (formerly NED) and global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey.

## Pictures

Every photograph, old flag and coat of arms names its maker, its licence and its original where it is shown. All of them
together are in the [list of pictures](https://codewtirtha.github.io/coffee-atlas/guide/picture-credits/).

| Pictures           | Source                                                         | Licences                                                      | Recorded in                           |
| ------------------ | -------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------- |
| 976 photographs    | [Wikimedia Commons](https://commons.wikimedia.org/)            | CC BY-SA, CC BY, CC0, public domain                           | `assets/photos/<country>/photos.json` |
| 667 old flags      | Wikimedia Commons                                              | 556 public domain or CC0, 109 CC BY-SA or CC BY, GFDL, OGL    | `data/flags.json`, field `then`       |
| 191 coats of arms  | Wikimedia Commons                                              | 141 public domain or CC0, 48 CC BY-SA or CC BY, 2 attribution | `data/flags.json`, field `arms`       |
| 197 flags of today | [country-flags](https://github.com/hampusborgos/country-flags) | Public domain                                                 |                                       |
| 1,855 paintings    | made for Coffee Atlas                                          | CC BY-SA 4.0                                                  | `data/paintings.json`                 |

The borrowed pictures were made smaller and saved as WebP. They were not cropped or redrawn. On 1 January 2027 all
licences and makers were compared with Wikimedia Commons.

Six countries have no coat of arms in the atlas: Afghanistan, whose emblem is in dispute, Singapore, which
[keeps its State Crest for official use](https://www.nhb.gov.sg/what-we-do/our-work/community-engagement/education/resources/national-symbols/national-coat-of-arms),
Togo and Oman, where no licence covers it for certain, and Türkiye and Kosovo.

## Software and fonts

| Work                                                                               | Licence                                               |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------- |
| [three.js](https://threejs.org/) r188                                              | [MIT](vendor/three/LICENSE)                           |
| [Vollkorn](https://fonts.google.com/specimen/Vollkorn) by Friedrich Althausen      | [SIL OFL 1.1](assets/fonts/Vollkorn-LICENSE.txt)      |
| [Asap Condensed](https://fonts.google.com/specimen/Asap+Condensed) by Omnibus-Type | [SIL OFL 1.1](assets/fonts/AsapCondensed-LICENSE.txt) |

## Facts

Every recipe, place, tool, custom and date links to the page it was taken from, in the game and in `data/`. If you find
your work here and want it credited differently or removed, please open an
[issue](https://github.com/codewtirtha/coffee-atlas/issues).
