// The pilot of the small red plane, who leads the guided tour (tour.js): a portrait in a brass
// porthole, the plane for the route line, and the badge of the first flight.
const K = '#2a170b',
  LEATHER = '#7b4526',
  DARK = '#5a2f18',
  LIGHT = '#9b5f37',
  FUR = '#f3e6c8',
  FUR2 = '#dcc698',
  SKIN = '#bd8157',
  SHADE = '#9c6540',
  SCARF = '#b5432f',
  SCARF2 = '#8d2f20',
  BRASS = '#d3a552',
  BRASS2 = '#8a5f2a',
  GLASS = '#a9cfcb';
const p = (d, f, s = 2.2, x = '') =>
  `<path d="${d}" fill="${f}"${s ? ` stroke="${K}" stroke-width="${s}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${x}/>`;
const l = (d, s = 1.7, c = K, x = '') =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${s}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;

let n = 0;
export function pilot() {
  const id = 'pl' + ++n;
  const lens = (x, y, r) =>
    `<g transform="translate(${x} ${y}) rotate(${x < 60 ? -5 : 5})"><ellipse rx="${r}" ry="${r * 0.82}" fill="${BRASS}" stroke="${K}" stroke-width="2.2"/><ellipse rx="${r - 3.4}" ry="${r * 0.82 - 3.2}" fill="${GLASS}" stroke="${BRASS2}" stroke-width="1.4"/><path d="M${-r * 0.45} ${r * 0.1}Q${-r * 0.4} ${-r * 0.38} ${r * 0.05} ${-r * 0.42}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".85"/><path d="M${r * 0.1} ${r * 0.36}Q${r * 0.42} ${r * 0.22} ${r * 0.44} ${-r * 0.06}" fill="none" stroke="#5e8f8c" stroke-width="1.6" stroke-linecap="round" opacity=".7"/></g>`;
  const eye = (x) =>
    `<g class="pl-eye"><ellipse cx="${x}" cy="62.5" rx="2.3" ry="2.9" fill="${K}"/><circle cx="${x + 0.8}" cy="61.5" r=".8" fill="#fff"/></g>`;
  // the woolly collar: a row of soft bumps
  const wool = (x0, y0, x1, y1, k, r) =>
    Array.from({ length: k }, (_, i) => {
      const t = i / (k - 1);
      return `<circle cx="${(x0 + (x1 - x0) * t).toFixed(1)}" cy="${(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 5).toFixed(1)}" r="${r}"/>`;
    }).join('');
  const collar = wool(25, 101, 52, 95, 5, 7.2) + wool(95, 101, 68, 95, 5, 7.2);
  return `<svg class="pilot" viewBox="0 0 120 120" aria-hidden="true"><defs><clipPath id="${id}"><circle cx="60" cy="60" r="53"/></clipPath><radialGradient id="${id}s" cx=".4" cy=".25" r=".95"><stop offset="0" stop-color="#dcebe4"/><stop offset=".6" stop-color="#b9d3cd"/><stop offset="1" stop-color="#8fb3b0"/></radialGradient><linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1d79a"/><stop offset=".45" stop-color="#b98a43"/><stop offset="1" stop-color="#7a5324"/></linearGradient><linearGradient id="${id}c" x1="0" y1="0" x2="1" y2=".9"><stop offset="0" stop-color="${LIGHT}"/><stop offset=".55" stop-color="${LEATHER}"/><stop offset="1" stop-color="${DARK}"/></linearGradient></defs>
  <circle cx="60" cy="60" r="55.5" fill="url(#${id}s)"/>
  <g clip-path="url(#${id})">
    <g fill="#fff" opacity=".8"><path d="M4 42q3-8 11-6 5-9 14-3 9-1 9 8z"/><path d="M86 28q3-6 9-4 5-6 11-1 7 0 7 6z"/></g>
    <g class="pl-scarf">${p('M78 92C92 86 99 95 110 88C116 85 121 89 124 84V101C118 104 113 100 106 104C96 109 88 101 78 106Z', SCARF)}${l('M88 95q8-1 15 2M107 95q7-4 13-3', 1.5, SCARF2)}</g>
    ${p('M14 126C15 106 27 97 45 94H75C93 97 105 106 106 126Z', `url(#${id}c)`)}
    ${l('M60 108V126M33 112q2 6 1 14M87 112q-2 6-1 14', 1.5, DARK)}
    <g fill="${FUR}" stroke="${K}" stroke-width="4.4">${collar}</g><g fill="${FUR}">${collar}</g><g fill="none" stroke="${FUR2}" stroke-width="1.5" stroke-linecap="round"><path d="M27 103q3 3 6 0M38 101q3 3 6 0M93 103q-3 3-6 0M82 101q-3 3-6 0"/></g>
    ${p('M43 86Q60 101 77 86L80 97Q60 112 40 97Z', SCARF)}${l('M46 94Q60 104 74 94', 1.6, SCARF2)}
    ${p('M50 76H70V88Q60 97 50 88Z', SHADE, 1.8)}
    ${p('M36 54C34 26 86 26 84 54C85 74 73 88 60 88C47 88 35 74 36 54Z', SKIN)}
    <path d="M71 86C81 80 85 68 84 54L79 52C80 66 78 78 66 87Z" fill="${SHADE}" opacity=".5"/>
    <g fill="#d2694f" opacity=".32"><ellipse cx="45" cy="70.5" rx="5" ry="3.2"/><ellipse cx="75" cy="70.5" rx="5" ry="3.2"/></g>
    ${eye(50)}${eye(70)}${l('M45 56.3q4.5-3 9-.6M66 55.7q4.5-2.4 9 .6', 2.2, '#2c1a10')}
    ${l('M60.5 63.5l2 6.5q-1.3 1.3-3.6.8', 1.6, SHADE)}
    <path d="M51 75.5Q60 84 69.5 75Q60 78.5 51 75.5Z" fill="#fff6e6" stroke="${K}" stroke-width="1.8" stroke-linejoin="round"/>
    ${p('M37 50C41 45 47 45.5 50 48C55 43 65 43 70 48C74 45 80 45.5 83 50C82 41 74 36 60 36C46 36 38 41 37 50Z', '#2c1a10', 0)}
    ${p('M32 60C24 20 45 10 60 10C75 10 96 20 88 60L90 80Q85 89 78 85C83 76 84 66 82 51C76 43 44 43 38 51C36 66 37 76 42 85Q35 89 30 80Z', `url(#${id}c)`)}
    ${l('M60 10.5V44M41 17Q36 28 37 48M79 17Q84 28 83 48', 1.5, DARK, 'stroke-dasharray="3.5 2.6"')}
    <path d="M44 16Q51 12.5 57 12.5" fill="none" stroke="#c98d5e" stroke-width="2.6" stroke-linecap="round" opacity=".75"/>
    ${p('M31.5 36Q60 25 88.5 36V43Q60 32.5 31.5 43Z', DARK, 1.9)}
    ${l('M53 37.5q7-3.5 14 0', 4, BRASS2)}${lens(44, 37.5, 12.5)}${lens(76, 37.5, 12.5)}
    ${p('M34 78l8 9-3.5 4-8.5-8z', LIGHT, 1.7)}${p('M86 78l-8 9 3.5 4 8.5-8z', LIGHT, 1.7)}<circle cx="37" cy="84" r="1.9" fill="${BRASS}" stroke="${K}" stroke-width="1"/><circle cx="83" cy="84" r="1.9" fill="${BRASS}" stroke="${K}" stroke-width="1"/>
  </g>
  <circle cx="60" cy="60" r="55" fill="none" stroke="${K}" stroke-width="8.6"/><circle cx="60" cy="60" r="55" fill="none" stroke="url(#${id}b)" stroke-width="6"/><circle cx="60" cy="60" r="51.6" fill="none" stroke="#5a3a1a" stroke-width="1" opacity=".7"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7]
    .map((i) => {
      const a = (i * Math.PI) / 4 + 0.39;
      return `<circle cx="${(60 + Math.cos(a) * 55).toFixed(1)}" cy="${(60 + Math.sin(a) * 55).toFixed(1)}" r="1.7" fill="#f4dfa6" stroke="#5a3a1a" stroke-width=".9"/>`;
    })
    .join('')}</svg>`;
}

// the red plane from the side, nose to the right
export const flyer = `<svg viewBox="0 0 64 40" aria-hidden="true">${p('M6 9L14 9L21 19H12Z', '#8d2f20', 2)}${p('M9 19Q30 13 47 15Q55 16 56 21Q55 27 44 28Q24 29 11 23Q8 21 9 19Z', SCARF, 2)}${p('M30 15.5Q32 9.5 38 10Q42 10.5 43 15.3Z', GLASS, 1.8)}${p('M20 22L39 22L31 33H23Z', '#c9553d', 2)}${l('M14 21.5Q30 17.5 47 18.5', 1.3, '#e58a6c')}<ellipse class="pl-prop" cx="58" cy="20.5" rx="2" ry="10" fill="#f3e6c8" stroke="${K}" stroke-width="1.5" opacity=".85"/><circle cx="57" cy="20.8" r="2.4" fill="${BRASS}" stroke="${K}" stroke-width="1.4"/>${l('M34 28L38 33M43 27L38 33', 1.7)}<circle cx="38" cy="34.5" r="3.4" fill="${K}"/><circle cx="38" cy="34.5" r="1.1" fill="${BRASS}"/></svg>`;

// the badge for the first flight: brass wings around a compass rose
export const wings = `<svg viewBox="0 0 200 92" aria-hidden="true"><defs><linearGradient id="wgb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e2ab"/><stop offset=".5" stop-color="#cf9f4c"/><stop offset="1" stop-color="#8a5c26"/></linearGradient></defs>${[1, -1].map((s) => `<g transform="translate(100 46) scale(${s} 1)">${p('M24 -13C46 -27 72 -26 95 -20C88 -14 82 -12 76 -11C84 -9 88 -9 92 -9C84 -2 78 0 70 0C76 2 80 2 84 2C74 9 66 10 60 10C64 12 68 12 72 13C56 20 38 18 25 11Z', 'url(#wgb)', 2.4)}${l('M30 -9Q52 -18 76 -15M30 -2Q50 -8 72 -5M30 5Q48 1 64 5M31 11Q42 9 54 12', 1.5, '#7a5324')}</g>`).join('')}<circle cx="100" cy="46" r="29" fill="url(#wgb)" stroke="${K}" stroke-width="2.6"/><circle cx="100" cy="46" r="22" fill="${SCARF2}" stroke="#7a5324" stroke-width="1.8"/><path d="M100 28L104.5 41.5L118 46L104.5 50.5L100 64L95.5 50.5L82 46L95.5 41.5Z" fill="#f6e2ab" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"/><path d="M100 28L104.5 41.5L100 46ZM118 46L104.5 50.5L100 46ZM100 64L95.5 50.5L100 46ZM82 46L95.5 41.5L100 46Z" fill="#b98a43"/><circle cx="100" cy="46" r="3" fill="${K}"/></svg>`;
