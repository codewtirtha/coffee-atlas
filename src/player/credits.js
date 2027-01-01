// Credits: whose maps, pictures and tools this atlas stands on, and under which licence. Several of
// these licences ask for it.
// Photographs, coats of arms and old flags name their makers right where they are shown.
import { esc } from '../engine/core.js';

const ICON = {
  pin: '<path d="M12 21s7-6.5 7-12a7 7 0 10-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.6"/>',
  town: '<path d="M3 20V11l5-4 5 4v9zM13 20v-6h8v6zM6 20v-4h4v4M16 17h2"/>',
  coast: '<path d="M3 15c3-8 7-3 9-7s5-5 9-3M3 19c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0"/>',
  peak: '<path d="M2.5 19L9 7l4 7 2.5-4 6 9zM7 11l2 1.5 2-1.5"/>',
  data: '<path d="M4 6v12M8 6v12M12 6v12M15.5 6v12M20 6v12"/>',
  tree: '<path d="M12 21v-7M12 3l5 6h-3l4 5H6l4-5H7z"/>',
  soil: '<path d="M3 8h18M3 13c3-1.6 6 1.6 9 0s6 1.6 9 0M3 18c3-1.6 6 1.6 9 0s6 1.6 9 0M9 8c0-3 1.5-4 3-5 1.5 1 3 2 3 5"/>',
  rain: '<path d="M7 15a4 4 0 01.5-8 5.5 5.5 0 0110.4 1.6A3.3 3.3 0 0117.5 15zM8 18l-1 3M12.5 18l-1 3M17 18l-1 3"/>',
  photo: '<path d="M4 7h4l1.5-2.5h5L16 7h4v12H4z"/><circle cx="12" cy="13" r="3.6"/>',
  flag: '<path d="M5 21V4M5 5c4-2.5 7 2 14-.5v9c-7 2.5-10-2-14 .5"/>',
  brush:
    '<path d="M20 3c-6 3-9 7-10.5 10.5l2 2C15 14 18.5 10 20 3zM9 14c-3 0-3.5 2.5-3.5 4.5-.5 1-1.5 1.5-2.5 1.5 3 1.5 8 1 8-3.5z"/>',
  cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
  type: '<path d="M4 19L10 5l6 14M6.2 14h7.6M18 19v-6M16 15h4"/>',
};
// icon, name, what it gives to the game, licence as its makers want it named, link
const LIST = [
  [
    'Maps and places',
    [
      [
        'pin',
        'OpenStreetMap',
        'Where cafés stand, and the nearest stops',
        '© OpenStreetMap contributors, ODbL',
        'https://www.openstreetmap.org/copyright',
      ],
      ['town', 'GeoNames', 'Where towns and regions lie', 'CC BY 4.0', 'https://www.geonames.org/'],
      ['data', 'Wikidata', 'More positions', 'CC0', 'https://www.wikidata.org/'],
      ['coast', 'Natural Earth', 'Coasts and borders', 'Public domain', 'https://www.naturalearthdata.com/'],
      [
        'peak',
        'Terrain Tiles',
        'Mountains and valleys',
        'Mapzen and the offices named below',
        'https://registry.opendata.aws/terrain-tiles/',
      ],
    ],
  ],
  [
    'Farms',
    [
      [
        'tree',
        'ESA WorldCover',
        'Forests and fields around the farms',
        '© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium, CC BY 4.0',
        'https://esa-worldcover.org/',
      ],
      ['soil', 'SoilGrids', 'The likely soil', '© ISRIC – World Soil Information, CC BY 4.0', 'https://soilgrids.org/'],
      [
        'rain',
        'NASA POWER',
        'Rain and warmth, month by month',
        'NASA Langley Research Center, POWER project',
        'https://power.larc.nasa.gov/',
      ],
    ],
  ],
  [
    'Pictures',
    [
      [
        'photo',
        'Wikimedia Commons',
        '976 photographs, 667 old flags and 191 coats of arms',
        'Open licences. Every maker is in the list of pictures below',
        'https://commons.wikimedia.org/',
      ],
      ['flag', 'country-flags', 'The flags of today', 'Public domain', 'https://github.com/hampusborgos/country-flags'],
      ['brush', 'Paintings', '1,196 painted by the game itself, 659 by an AI model', 'CC BY-SA 4.0'],
    ],
  ],
  [
    'Made with',
    [
      ['cube', 'three.js', 'The scenes in 3D', 'MIT licence', 'https://threejs.org/'],
      [
        'type',
        'Vollkorn, Asap Condensed',
        'The letters, by Friedrich Althausen and Omnibus-Type',
        'SIL Open Font License',
        'https://openfontlicense.org/',
      ],
    ],
  ],
];
// the words the makers of the terrain data ask for
const HEIGHTS = [
  'ArcticDEM terrain data: DEM(s) were created from DigitalGlobe, Inc., imagery and funded under National Science Foundation awards 1043681, 1559691, and 1542736',
  'Australia terrain data © Commonwealth of Australia (Geoscience Australia) 2017',
  'Austria terrain data © offene Daten Österreichs – Digitales Geländemodell (DGM) Österreich',
  'Canada terrain data contains information licensed under the Open Government Licence – Canada',
  'Europe terrain data produced using Copernicus data and information funded by the European Union – EU-DEM layers',
  'Global ETOPO1 terrain data: U.S. National Oceanic and Atmospheric Administration',
  'Mexico terrain data source: INEGI, Continental relief, 2016',
  'New Zealand terrain data Copyright 2011 Crown copyright (c) Land Information New Zealand and the New Zealand Government (All rights reserved)',
  'Norway terrain data © Kartverket',
  'United Kingdom terrain data © Environment Agency copyright and/or database right 2015. All rights reserved',
  'United States 3DEP (formerly NED) and global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey',
];
const out = (u, t) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`;
const svg = (k) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

export const page = (
  x,
) => `<section class="modal crd" role="dialog" aria-modal="true" aria-label="Credits"><button class="x" data-do="close" aria-label="Close">${x}</button><h1>Credits</h1><p class="crd-in">Many people made what this atlas is built from. Every recipe, café and fact names its own source where it stands.</p>
${LIST.map(([h, L]) => `<h2>${h}</h2><ul>${L.map(([i, n, w, l, u]) => `<li><i>${svg(i)}</i><b>${u ? `<a href="${u}" target="_blank" rel="noopener noreferrer">${esc(n)}</a>` : esc(n)}</b><span>${esc(w)}</span><small>${esc(l)}</small></li>`).join('')}</ul>`).join('')}
<details class="more"><summary>Who measured the mountains</summary><div class="note">${HEIGHTS.map((t) => `<p>${esc(t)}.</p>`).join('')}</div></details><p class="note">All map data was simplified and redrawn for the game. Borrowed pictures were made smaller and, where needed, turned upright. <a href="guide/picture-credits/" target="_blank" rel="noopener">All pictures with maker and licence</a></p><h2>Use it yourself</h2><p class="crd-in">The code of this atlas is free under the ${out('https://github.com/codewtirtha/coffee-atlas/blob/main/LICENSE', 'MIT licence')}, its texts, drawings and paintings under ${out('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0')}. ${out('https://github.com/codewtirtha/coffee-atlas/blob/main/LICENSING.md', 'How to credit it')}</p><h2>Open source</h2><p class="crd-in">Anyone may read, copy and improve this atlas. Found a mistake, or a café that has closed? ${out('https://github.com/codewtirtha/coffee-atlas/issues/new/choose', 'Tell us on GitHub')}.</p></section>`;
