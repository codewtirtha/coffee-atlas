// What each country looks like on its cards: its own skyline (from real elevation), climate,
// plants, colours and pots.
import { loadGray, hash, rng, clamp, lerp, C, REGION } from '../engine/core.js';
import { bloss } from './coffee-heaps.js';

const INK = {
  r: '#a5382b',
  R: '#742a35',
  b: '#41658a',
  B: '#2d3f5c',
  s: '#8aabb5',
  g: '#567f4d',
  G: '#2f5b3e',
  y: '#d7a548',
  o: '#c4703a',
  w: '#f7efdb',
  k: '#2a2220',
  Y: '#d7a548',
};
const HUE =
  'AF:krg AL:rk DZ:gwr AD:byr AO:rky AG:rkb AR:swy AM:rbo AU:Brw AT:rw AZ:srg BS:syk BH:rw BD:Gr BB:byk BY:rg BE:kyr BZ:brw BJ:gyr BT:yo BO:ryg BA:byw BW:skw BR:gyb BN:ywk BG:wgr BF:rgy BI:rgw KH:brw CM:gry CA:rw CV:bwr CF:bwgyr TD:byr CL:brw CN:ry CO:ybr KM:gybr CG:gyr CD:syr CR:brw CI:ogw HR:rwb CU:brw CY:oGw CZ:brw DK:rw DJ:sgr DM:Gykr DO:brw EC:ybr EG:rwky SV:bw GQ:gwrb ER:grsy EE:bkw SZ:byr ET:gyr FJ:srb FI:wb FR:bwr GA:gyb GM:rbg GE:wr DE:kry GH:rygk GR:bw GD:ryg GT:sw GN:ryg GW:ryg GY:gyr HT:br HN:sw HU:rwg IS:brw IN:ogwb ID:rw IR:gwr IQ:rwkg IE:gwo IL:bw IT:gwr JM:gyk JP:wr JO:kwgr KZ:sy KE:krg KI:rby KP:brw KR:wrbk KW:gwrk KG:ry LA:rb LV:Rw LB:rwg LS:bwg LR:rwb LY:rkg LI:bry LT:ygr LU:rws MG:wrg MW:krg MY:brwy MV:rg ML:gyr MT:wr MH:bow MR:gyr MU:rbyg MX:gwr FM:sw MD:byr MC:rw MN:rby ME:ry MA:rg MZ:gkyr MM:ygr NA:brgy NR:by NP:rb NL:rwbo NZ:Brw NI:bw NE:ogw NG:gw MK:ry NO:rbw OM:rgw PK:Gw PW:sy PS:kwgr PA:brw PG:rky PY:rwb PE:rw PH:bryw PL:wr PT:gry QA:Rw RO:byr RU:wbr RW:syg KN:grky LC:syk VC:byg WS:rb SM:sw ST:gyrk SA:Gw SN:gyr RS:rbw SC:byrg SL:gwb SG:rw SK:wbr SI:wbr SB:bgy SO:sw ZA:grbyk SS:krgb ES:ry LK:Ryog SD:rwkg SR:grwy SE:by CH:rw SY:grwk TW:rb TJ:rwg TZ:gsky TH:rwb TL:rky TG:gyr TO:rw TT:rwk TN:rw TR:rw TM:gr TV:sy UG:kyr UA:by AE:rgwk GB:brw US:brw UY:wby UZ:sgw VU:rgky VA:yw VE:ybr VN:ry YE:rwk ZM:grko ZW:gyrk XK:by';
const HUES = Object.fromEntries(HUE.split(' ').map((p) => p.split(':')));
export const colours = (iso) => [...(HUES[iso] || 'rg')].map((k) => INK[k]);

// plants: [shape, petals, colour, centre]. Decoration only, so nothing in the game calls them
// national emblems.
const PL = {};
const P = (v, l) => l.split(' ').forEach((i) => (PL[i] = v));
P(['lotus', 0, '#c98a8c', '#d7a548'], 'VN IN');
P(['lotus', 0, '#93a9bd', '#d7a548'], 'LK EG');
P(['lotus', 0, '#f7efdb', '#d7a548'], 'BD GY');
P(['fl', 5, '#fff3d4', '#d7a548'], 'LA NI KH');
P(['fl', 5, '#e2334a', '#d7a548', 1], 'MY HT KR FJ');
P(['fl', 6, '#f7efdb', '#e6d58a'], 'ID PH PK TN SY CU KP');
P(['fl', 5, '#e6c3ba', '#a14a4d', 2], 'JP CN TW');
P(['orchid', 0, '#8d6488', '#d7a548'], 'CO SG CR VE HN KE SC PG');
P(['orchid', 0, '#f7efdb', '#a5382b'], 'GT PA BZ');
P(['rosa', 0, '#cf2740'], 'GB US BG EC MA IR SA');
P(['rosa', 0, '#ee92a8'], 'MV DO LU');
P(['tulip', 0, '#e2334a'], 'NL TR AF KG KZ HU');
P(['fl', 16, '#d7a548', '#5a2f1c'], 'UA');
P(['fl', 13, '#f7efdb', '#d7a548'], 'DK LV RU MD');
P(['fl', 8, '#f7efdb', '#d7a548'], 'IS CH AT LI');
P(['fl', 9, '#4a72cc', '#2d3f5c', 2], 'DE EE BY');
P(['bells', 0, '#f7efdb'], 'FI SE');
P(['bells', 0, '#a5382b'], 'CL PE BO');
P(['fl', 4, '#dd3a2e', '#2a2220'], 'PL BE AL MK PS IL');
P(['clover', 0, '#567f4d'], 'IE');
P(['iris', 0, '#6a6592'], 'FR JO HR');
P(['cedar', 0, '#35603f'], 'LB');
P(['maple', 0, '#a5382b'], 'CA');
P(['palm', 0, '#567f4d'], 'OM AE BH QA KW IQ LY MR DJ');
P(['cactus', 0, '#3b8a5a', '#ee5a85'], 'MX');
P(['fern', 0, '#dfe6dc'], 'NZ');
P(['wattle', 0, '#d7a548'], 'AU');
P(['protea', 0, '#ee8398', '#fbe3da'], 'ZA');
P(['lily', 0, '#dd3a2e', '#d7a548'], 'ZW');
P(['lily', 0, '#f7efdb', '#d7a548'], 'ET BA IT');
P(['olive', 0, '#6d8b4a'], 'GR CY ES PT MT');
P(['fl', 5, '#d7a548', '#c4703a'], 'BR TH MM BS');
P(['bells', 0, '#dd3a2e'], 'AR UY MG');
P(['fl', 5, '#6f86d6', '#d7a548'], 'JM');
P(['fl', 5, '#dd3a2e', '#d7a548', 1], 'TT BB WS LY');
P(['fl', 5, '#5aa6e0', '#d7a548'], 'BT');
P(['bells', 0, '#dd4a6a'], 'NP');
P(['baobab', 0, '#8a5a34'], 'SN MW BF ML');
// a coffee bush in profile: pointed leaves in opposite pairs, white blossom tucked against the
// branch
const leafAt = (x, y, a, l) => {
  const c = Math.cos(a),
    s = Math.sin(a),
    q = (u, v) => `${(x + (c * u - s * v) * l).toFixed(1)} ${(y + (s * u + c * v) * l).toFixed(1)}`;
  return `M${q(0, 0)}Q${q(0.35, -0.3)} ${q(1, 0)}Q${q(0.35, 0.3)} ${q(0, 0)}`;
};
const BUSH = (() => {
  let a = '',
    b = '';
  const c = [];
  for (let i = 0; i < 6; i++) {
    const y = -2 - i * 3,
      w = [5.5, 6.5, 6, 4.8, 3.2, 1][i];
    for (const s of [-1, 1]) {
      a += leafAt(s * w * 0.45, y, s > 0 ? 0.75 - i * 0.22 : Math.PI - 0.75 + i * 0.22, 8.5 - i * 0.6);
      b += leafAt(s * w * 0.2, y - 1.5, s > 0 ? 0.15 - i * 0.2 : Math.PI - 0.15 + i * 0.2, 7.5 - i * 0.6);
      if (i < 5 && (i + (s > 0)) % 2) c.push([s * w * 0.62, y], [s * w * 0.62 + 2.6 * s, y + 1.2]);
    }
  }
  return `<path d="M0 1V-18" stroke="#6b4a2a" stroke-width="1.3"/><path d="${a}" fill="#1f5a35"/><path d="${b}" fill="#3f8a45"/>${bloss(c, 2.1, 0.5)}`;
})();
const bushes = (id, L) =>
  `<defs><g id="${id}">${BUSH}</g></defs>${L.map(([x, y, k]) => `<use href="#${id}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})"/>`).join('')}`;
let bn = 0;
export const plant = (iso, grows) =>
  PL[iso] || (grows && grows !== 'no' ? ['cherry', 0, C.cherry] : ['fl', 7, '#f7efdb', '#d7a548']);

const petal = (l, w, f, r, x = '') =>
  `<path d="M0 0C${-w} ${-l * 0.35} ${-w * 0.9} ${-l} 0 ${-l}C${w * 0.9} ${-l} ${w} ${-l * 0.35} 0 0Z" fill="${f}" transform="rotate(${r.toFixed(1)})" ${x}/>`;
const fan = (n, a, b, f) => Array.from({ length: n }, (_, i) => f(lerp(a, b, n > 1 ? i / (n - 1) : 0.5), i)).join('');
export function bloom([k, n, c, d = '#d7a548', x], stem = 1) {
  // about 60 units wide, centred on 0,0
  const dk = 'stroke="#24130c" stroke-opacity=".22" stroke-width="1"',
    G = '#2f7a4c',
    st = stem
      ? `<path d="M0 0C3 20 -4 34 0 56" fill="none" stroke="${G}" stroke-width="3.5" stroke-linecap="round"/><path d="M0 40C10 24 24 26 26 22C26 38 12 44 0 44Z" fill="${G}"/>`
      : '';
  switch (k) {
    case 'fl':
      return (
        st +
        fan(n, 0, 360 - 360 / n, (a) => petal(25, n > 11 ? 5 : n > 7 ? 8 : n < 5 ? 17 : 13, c, a, dk)) +
        (x === 1 ? `<path d="M0 0L12 -20" stroke="${d}" stroke-width="3.5" stroke-linecap="round"/>` : '') +
        `<circle r="${n > 11 ? 9 : x === 2 ? 4 : 6}" fill="${d}"/>` +
        (x === 2
          ? fan(
              n,
              0,
              360 - 360 / n,
              (a) =>
                `<circle cx="${(Math.sin(a / 57.3) * 9).toFixed(1)}" cy="${(-Math.cos(a / 57.3) * 9).toFixed(1)}" r="1.5" fill="${d}"/>`,
            )
          : '')
      );
    case 'lotus':
      return `${stem ? `<ellipse cx="0" cy="20" rx="36" ry="7" fill="${G}"/>` : ''}<g transform="translate(0 16)">${fan(7, -78, 78, (a) => petal(30, 9, c, a, dk))}${fan(5, -44, 44, (a) => petal(34, 10, c, a, dk + ' style="filter:brightness(1.08)"'))}${petal(32, 10, c, 0, dk)}<circle cy="-3" r="4" fill="${d}"/></g>`;
    case 'orchid':
      return (
        st +
        [0, 125, 235].map((a) => petal(27, 8, c, a, dk)).join('') +
        [68, 292].map((a) => petal(28, 17, c, a, dk)).join('') +
        `<path d="M0 -3C-11 4 -9 19 0 20C9 19 11 4 0 -3Z" fill="${d}" ${dk}/><circle r="4" fill="#f7efdb"/>`
      );
    case 'rosa':
      return (
        st +
        `<g ${dk}><circle r="22" fill="${c}"/><path d="M-21 -4A21 21 0 0121 -4A14 14 0 01-3 8A12 12 0 01-21 -4Z" fill="${c}" style="filter:brightness(1.140)"/><circle r="12" fill="${c}" style="filter:brightness(.9)"/><path d="M-9 -2A9 9 0 019 -2A6 6 0 01-1 4A6 6 0 01-9 -2Z" fill="${c}" style="filter:brightness(1.2)"/></g>`
      );
    case 'tulip':
      return (
        st +
        `<g ${dk} transform="translate(0 10)">${petal(34, 13, c, -16)}${petal(34, 13, c, 16)}${petal(38, 11, c, 0, 'style="filter:brightness(1.120)"')}</g>`
      );
    case 'bells':
      return `${stem ? `<path d="M-16 -22C6 -26 14 0 6 56" fill="none" stroke="${G}" stroke-width="3" stroke-linecap="round"/>` : ''}${[
        [-16, -20],
        [-3, -22],
        [8, -11],
        [12, 4],
      ]
        .map(
          ([a, b]) =>
            `<path d="M${a} ${b}c-7 3 -8 12 -9 17l4 -2 5 3 5 -3 4 2c-1 -5 -2 -14 -9 -17z" fill="${c}" ${dk}/>`,
        )
        .join('')}`;
    case 'clover':
      return (
        st +
        [0, 120, 240]
          .map(
            (a) =>
              `<path d="M0 0C-20 -8 -17 -28 -6 -26C-3 -26 0 -22 0 -20C0 -22 3 -26 6 -26C17 -28 20 -8 0 0Z" fill="${c}" ${dk} transform="rotate(${a})"/>`,
          )
          .join('')
      );
    case 'iris':
      return (
        st +
        `<g ${dk}>${petal(30, 11, c, -22)}${petal(30, 11, c, 22)}${petal(26, 12, c, 112, 'style="filter:brightness(.85)"')}${petal(26, 12, c, 248, 'style="filter:brightness(.85)"')}${petal(24, 11, c, 180, 'style="filter:brightness(.92)"')}<path d="M0 2V15" stroke="#d7a548" stroke-width="4" stroke-linecap="round"/></g>`
      );
    case 'cedar':
      return `<path d="M-4 50h8l-2 -90h-4z" fill="#6b4226"/>${[
        [-34, 9],
        [-20, 18],
        [-6, 26],
        [9, 34],
        [24, 40],
      ]
        .map(
          ([y, w]) =>
            `<path d="M${-w} ${y + 9}Q${-w * 0.5} ${y - 6} 0 ${y - 8}Q${w * 0.5} ${y - 6} ${w} ${y + 9}Q0 ${y + 2} ${-w} ${y + 9}Z" fill="${c}"/>`,
        )
        .join('')}`;
    case 'maple':
      return `<path d="M0 -30L6 -17 13 -21 11 -5 21 -13 24 -7 32 -8 28 3 32 6 14 19 16 25 2 22 2 40H-2L-2 22 -16 25 -14 19 -32 6 -28 3 -32 -8 -24 -7 -21 -13 -11 -5 -13 -21 -6 -17Z" fill="${c}" ${dk}/>`;
    case 'palm':
      return `<path d="M-3 56C-1 30 4 10 0 -14L6 -14C9 12 5 32 5 56Z" fill="#9a6b3e"/>${[-150, -120, -88, -56, -26, 8].map((a) => `<path d="M0 0Q16 -11 34 5Q16 -2 0 4Z" fill="${c}" transform="translate(3 -14) rotate(${a + 60}) scale(1.050)"/>`).join('')}<circle cx="0" cy="-8" r="3.5" fill="#d9822b"/><circle cx="7" cy="-8" r="3.5" fill="#d9822b"/>`;
    case 'cactus':
      return `<g fill="none" stroke="${c}" stroke-linecap="round"><path d="M0 54V-22" stroke-width="17"/><path d="M0 26H-21V4" stroke-width="11"/><path d="M0 16H21V-8" stroke-width="11"/></g><path d="M-3 50V-20M3 50V-20" stroke="#fff" stroke-opacity=".3"/><g transform="translate(0 -32) scale(.42)">${fan(6, 0, 300, (a) => petal(25, 10, d, a))}<circle r="6" fill="#d7a548"/></g>`;
    case 'fern':
      return `<path d="M-20 52C-12 20 0 -8 22 -28" fill="none" stroke="${c}" stroke-width="3"/>${fan(
        11,
        0,
        1,
        (t, i) => {
          const x = lerp(-18, 20, t),
            y = lerp(42, -26, t),
            l = 26 * Math.sin((1 - t) * 1.7 + 0.5);
          return `<path d="M0 0Q${l * 0.5} -5 ${l} 2Q${l * 0.5} 5 0 0Z" fill="${c}" transform="translate(${x} ${y}) rotate(-6)"/><path d="M0 0Q${l * 0.5} -5 ${l} 2Q${l * 0.5} 5 0 0Z" fill="${c}" transform="translate(${x} ${y}) rotate(-116)"/>`;
        },
      )}`;
    case 'wattle':
      return `<path d="M-8 54C-4 24 4 0 20 -26" fill="none" stroke="${G}" stroke-width="3"/>${[
        [-2, 34, -60],
        [2, 16, 58],
        [8, 2, -50],
      ]
        .map(
          ([a, b, r]) =>
            `<path d="M0 0C-7 -12 -4 -26 0 -32C4 -26 7 -12 0 0Z" fill="${G}" transform="translate(${a} ${b}) rotate(${r})"/>`,
        )
        .join('')}${[
        [20, -26],
        [9, -20],
        [24, -14],
        [12, -7],
        [0, -10],
        [20, 0],
        [4, 5],
      ]
        .map(([a, b]) => `<circle cx="${a}" cy="${b}" r="7" fill="${c}" stroke="#d99a1c" stroke-dasharray="1.5 2"/>`)
        .join('')}`;
    case 'protea':
      return (
        st +
        `<g transform="translate(0 16)">${fan(9, -72, 72, (a) => petal(38, 7, c, a, dk))}${fan(7, -42, 42, (a) => petal(31, 6, d, a))}<ellipse cy="-9" rx="10" ry="12" fill="#a3344e"/></g>`
      );
    case 'lily':
      return (
        st +
        fan(6, 0, 300, (a) => petal(30, 9, c, a, dk)) +
        fan(
          5,
          -40,
          40,
          (a) =>
            `<path d="M0 0V-17" stroke="${d}" stroke-width="2" transform="rotate(${a})"/><circle cy="-18" r="2.5" fill="#8a4a24" transform="rotate(${a})"/>`,
        )
      );
    case 'olive':
      return `<path d="M-22 48C-8 22 4 0 24 -28" fill="none" stroke="#7a6038" stroke-width="3"/>${fan(6, 0, 1, (t) => `<g transform="translate(${lerp(-15, 20, t)} ${lerp(36, -22, t)})">${petal(24, 5, c, -80)}${petal(24, 5, c, 28)}</g>`)}<ellipse cx="4" cy="16" rx="5.5" ry="7.5" fill="#4a4a2a"/><ellipse cx="16" cy="2" rx="5" ry="7" fill="#5f7a35"/>`;
    case 'baobab':
      return `<path d="M-15 54C-10 30 -14 14 -12 -4L-30 -20 -10 -12 -12 -32 -2 -12 8 -34 9 -12 30 -22 12 -2C14 16 10 32 16 54Z" fill="${c}"/>${[
        [-30, -22],
        [-12, -34],
        [8, -36],
        [30, -24],
      ]
        .map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="11" ry="6.5" fill="#5c8f45"/>`)
        .join('')}`;
    default:
      return `<path d="M-26 50C-14 20 0 -4 24 -26" fill="none" stroke="#7a4b2a" stroke-width="3.5" stroke-linecap="round"/>${[
        [-14, 24, -74],
        [-6, 12, 74],
        [6, -4, -66],
        [14, -14, 70],
        [24, -26, 34],
      ]
        .map(
          ([a, b, r]) =>
            `<g transform="translate(${a} ${b}) rotate(${r})"><path d="M0 0C-13 -9 -10 -27 0 -36C10 -27 13 -9 0 0Z" fill="${G}"/><path d="M0 -3V-31" stroke="#8fc08a" stroke-width="1.2"/></g>`,
        )
        .join('')}${bloss(
        [
          [-13, 21],
          [-3, 25],
          [1, 11],
          [12, 5],
          [3, -2],
          [18, -11],
        ],
        10,
        1.6,
      )}`;
  }
}

// ---- climate
const set = (s) => new Set(s.split(' ')),
  DRY = set('SA AE OM QA KW BH EG LY DZ MR NE TD SD ML IQ IR JO TM DJ SO YE ER'),
  SAV = set('KE TZ ZM ZW BW NA SN GM BF GH BJ TG NG SS UG MW MZ AO ZA LS SZ CF ET CI GW AU'),
  MED = set('ES PT IT GR MT CY TR LB SY IL PS TN MA HR AL ME SM VA MC AD MK XK'),
  STEP = set('MN KZ KG UZ TJ AF AM AZ GE'),
  NOR = set('FI SE NO IS EE LV LT RU CA BY');
export const biome = (iso, lat) =>
  DRY.has(iso)
    ? 'dry'
    : SAV.has(iso)
      ? 'sav'
      : MED.has(iso)
        ? 'med'
        : STEP.has(iso)
          ? 'step'
          : NOR.has(iso)
            ? 'nor'
            : Math.abs(lat) < 26
              ? 'trop'
              : 'temp';
const GR = {
  dry: ['#efcf93', '#e2b169', '#c98d48'],
  sav: ['#e9cd7e', '#cfae52', '#8f8a3c'],
  med: ['#cfcf90', '#a7b063', '#75894a'],
  step: ['#d9d3a0', '#b9b877', '#8d9a58'],
  nor: ['#b9d2c4', '#7fa991', '#3f7560'],
  trop: ['#a8d3a0', '#55a468', '#35603f'],
  temp: ['#c3dba4', '#86b566', '#4a8350'],
};
const tree = (b, x, y, s, r) => {
  const g = (h) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})">${h}</g>`;
  switch (b) {
    case 'dry':
      return g(
        `<path d="M-1.5 0C0 -14 3 -22 1 -32L4 -32C6 -20 3 -10 3 0Z" fill="#8f6238"/>${[-160, -125, -90, -55, -20].map((a) => `<path d="M0 0Q9 -7 20 3Q9 -1 0 2.5Z" fill="#3f8a4c" transform="translate(2.5 -32) rotate(${a + 60})"/>`).join('')}`,
      );
    case 'trop':
      return r() < 0.55
        ? g(
            `<path d="M-1.5 0C-3 -14 1 -28 6 -38L8 -37C5 -26 2 -12 2.5 0Z" fill="#7a5232"/>${[-175, -140, -100, -60, -25].map((a) => `<path d="M0 0Q10 -8 23 4Q10 -1 0 3Z" fill="#1f7a48" transform="translate(7 -38) rotate(${a + 60})"/>`).join('')}`,
          )
        : g(
            `<path d="M-1.5 0h3v-14h-3z" fill="#6b4226"/><circle cy="-20" r="11" fill="#2b8a54"/><circle cx="7" cy="-15" r="7" fill="#1f7a48"/><circle cx="-6" cy="-15" r="7" fill="#38985f"/>`,
          );
    case 'sav':
      return g(
        `<path d="M-1.5 0C0 -10 -1 -15 -8 -22L-6 -23C0 -17 1 -17 7 -24L9 -23C3 -15 2 -10 2 0Z" fill="#6b4226"/><ellipse cy="-25" rx="19" ry="5" fill="#5f8a3a"/><ellipse cx="4" cy="-29" rx="12" ry="4" fill="#78a048"/>`,
      );
    case 'med':
      return r() < 0.6
        ? g(`<path d="M0 0C-7 -10 -5 -32 0 -42C5 -32 7 -10 0 0Z" fill="#2f6b48"/>`)
        : g(`<path d="M-1.5 0h3v-12h-3z" fill="#6b4226"/><ellipse cy="-17" rx="12" ry="8" fill="#7f9a58"/>`);
    case 'step':
      return g(`<path d="M0 0C-5 -8 -4 -26 0 -34C4 -26 5 -8 0 0Z" fill="#7d9a4a"/>`);
    case 'nor':
      return g(
        `<path d="M-1.5 0h3v-7h-3z" fill="#5a3a26"/><path d="M0 -40L10 -22H5L13 -6H-13L-5 -22H-10Z" fill="#2c6652"/>`,
      );
    default:
      return g(
        `<path d="M-1.5 0h3v-13h-3z" fill="#6b4226"/><circle cy="-20" r="11" fill="#5f9a4c"/><circle cx="6" cy="-15" r="7" fill="#4a8350"/>`,
      );
  }
};
const WALL = ['#fbf1dc', '#f6d9b0', '#f2b9a0', '#cfe3dc', '#f4e08e', '#e9c4c9', '#d7dfee'];
const house = (x, y, w, h, roof, wall, top, lit) => {
  const X = x + w / 2,
    R = {
      flat: `<path d="M${x - 1} ${y - h - 4}h${w + 2}v5h${-w - 2}z" fill="${top}"/>`,
      gable: `<path d="M${x - 3} ${y - h}L${X} ${y - h - w * 0.55}L${x + w + 3} ${y - h}Z" fill="${top}"/>`,
      hip: `<path d="M${x - 5} ${y - h + 1}Q${x + w * 0.2} ${y - h - 4} ${x + w * 0.26} ${y - h - w * 0.38}H${x + w * 0.74}Q${x + w * 0.8} ${y - h - 4} ${x + w + 5} ${y - h + 1}Z" fill="${top}"/>`,
      dome: `<path d="M${X - w * 0.36} ${y - h}A${w * 0.36} ${w * 0.4} 0 0 1 ${X + w * 0.36} ${y - h}Z" fill="${top}"/>`,
      step: `<path d="M${x} ${y - h}v-5h${w * 0.2}v-6h${w * 0.2}v-6h${w * 0.2}v6h${w * 0.2}v6h${w * 0.2}v5z" fill="${top}"/>`,
    }[roof];
  let win = '';
  for (let j = 0; j < Math.floor(h / 13); j++)
    for (let i = 0; i < Math.max(1, Math.floor(w / 9)); i++)
      if (j || i)
        win += `<rect x="${(x + 3.5 + i * 8.6).toFixed(1)}" y="${(y - 11 - j * 12).toFixed(1)}" width="4.5" height="6.5" rx="${roof === 'dome' || roof === 'flat' ? 2.2 : 0.5}" fill="${lit && (i + j) % 2 ? '#d7a548' : '#3a2419'}"/>`;
  return `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${wall}"/>${R}${win}<path d="M${x + 3} ${y}v-9h5v9z" fill="#5a2f1c"/>`;
};
const ROOF = (s) =>
  /Western Asia|Northern Africa/.test(s)
    ? ['flat', 'flat', 'dome']
    : /South-Eastern|Eastern Asia/.test(s)
      ? ['hip', 'hip', 'flat']
      : /Western Europe|Northern Europe/.test(s)
        ? ['gable', 'step', 'gable']
        : /Europe|Zealand/.test(s)
          ? ['gable', 'hip', 'gable']
          : /Northern America/.test(s)
            ? ['flat', 'gable', 'flat']
            : ['gable', 'flat', 'gable'];

// ---- skyline: highest ground along each west-east strip of the real relief
// countries with glaciers or lasting snow today; everywhere else a high top stays bare rock
export const SNOW = set(
  'AF AM AR AT AZ BO BT CA CD CH CL CN CO EC FR GE IN IR IS IT KE KG KZ MN MX NO NP NZ PE PK RU SE TJ TR TZ UG US UZ',
);
const PEAK = set('CD KE TZ UG'),
  HIGH = set('CO EC IN MX'),
  ATOLL = set('KI MH MV NR TV'); // snow on one summit only, on a few; islands hardly above the sea
// a crest without gaps and needles: columns without land take their neighbours' height, and no side
// is steeper than a mountain's
const crest = (a) => {
  const n = a.length,
    v = a.map((h, i) => {
      if (h) return h;
      let l = i,
        r = i;
      while (l >= 0 && !a[l]) l--;
      while (r < n && !a[r]) r++;
      return l < 0 ? (a[r] || 0) * 0.7 : r >= n ? a[l] * 0.7 : a[l] + ((a[r] - a[l]) * (i - l)) / (r - l);
    });
  for (let i = 1; i < n; i++) v[i] = Math.max(v[i], v[i - 1] - 0.085);
  for (let i = n - 2; i >= 0; i--) v[i] = Math.max(v[i], v[i + 1] - 0.085);
  return v.map((h, i) => ((v[i - 1] ?? h) + h * 2 + (v[i + 1] ?? h)) / 4);
};
export function caps(p, k = 1, part = 0.5) {
  // snow on the higher part of a crest, with a ragged lower edge
  const Y = p.map((q) => q[1]),
    lo = Math.min(...Y),
    lim = lo + (Math.max(...Y) - lo) * part;
  let d = '',
    run = [];
  const end = () => {
    if (run.length > 1)
      d +=
        'M' +
        run.map((q) => `${q[0].toFixed(1)} ${(q[1] - 3).toFixed(1)}`).join('L') +
        run
          .slice(1, -1)
          .reverse()
          .map(([x, y], i) => `L${x.toFixed(1)} ${(y + (lim - y) * 0.55 + [10, 3, 14, 5][i % 4] * k).toFixed(1)}`)
          .join('') +
        'Z';
    run = [];
  };
  p.forEach((q, i) => {
    if (q[1] < lim) {
      if (!run.length && i) run.push(p[i - 1]);
      run.push(q);
    } else if (run.length) {
      run.push(q);
      end();
    }
  });
  end();
  return d;
}
const SK = {},
  IM = {},
  relief = (iso) =>
    (IM[iso] ||= Promise.all([
      loadGray(`data/relief/${iso}.png`),
      fetch(`data/relief/${iso}.json`).then((r) => r.json()),
    ]).catch((e) => {
      delete IM[iso];
      throw e;
    }));
// the real ground around one spot of the map: what stands behind that town, north of it at the back
const lam = (c, la, lo) => {
  const q = Math.PI / 180,
    a = c.lat * q,
    p = la * q,
    l = (lo - c.lon) * q,
    k =
      Math.sqrt(2 / Math.max(1e-9, 1 + Math.sin(a) * Math.sin(p) + Math.cos(a) * Math.cos(p) * Math.cos(l))) *
      6371 *
      c.s;
  return [k * Math.cos(p) * Math.sin(l), k * (Math.cos(a) * Math.sin(p) - Math.sin(a) * Math.cos(p) * Math.cos(l))];
};
export async function where(iso, at) {
  // a position on the country's own map: the part of the country (mainland or an island beside it)
  // that holds it
  const [, g] = await relief(iso);
  let best;
  for (const c of g.c || []) {
    const [x, y] = lam(c, at[0], at[1]),
      m = Math.hypot(x, y) / c.r;
    if (!best || m < best[0]) best = [m, x + (c.ox || 0), y + (c.oy || 0), c.s];
  }
  return best && best[0] < 1.12 ? best.slice(1) : null;
}
export async function nearby(iso, x, y, lat, s = 0.01) {
  const [im, g] = await relief(iso),
    N = 384,
    n = 56,
    cx = ((x + 7) / 14) * N,
    cy = ((7 - y) / 14) * N,
    R = clamp(60 * s * 27.4, 14, 60),
    H = (u, v) => {
      const a = clamp(Math.floor(u), 0, N - 2),
        b = clamp(Math.floor(v), 0, N - 2),
        p = clamp(u - a),
        q = clamp(v - b),
        h = (i, j) => (im.d[j * im.w + i + N] > 128 ? im.d[j * im.w + i] : 0);
      return (h(a, b) * (1 - p) + h(a + 1, b) * p) * (1 - q) + (h(a, b + 1) * (1 - p) + h(a + 1, b + 1) * p) * q;
    };
  const L = [0, 1, 2].map((j) =>
      Array.from({ length: n }, (_, i) => {
        let m = 0;
        for (let k = 0; k <= 8; k++)
          m = Math.max(m, H(cx - R + (i / (n - 1)) * 2 * R, cy - R + ((j + k / 8) * R * 2) / 3));
        return m / 255;
      }),
    ),
    hi = Math.max(...L.flat());
  if (!hi) return null;
  const top = hi * (g.top || 100),
    line = 4900 - Math.max(0, Math.abs(lat) - 30) * 120;
  return {
    L: L.map((a) => crest(a.map((h) => h / hi))),
    top: ATOLL.has(iso) ? 5 : top,
    coast: 0,
    snow: SNOW.has(iso) && top > line ? clamp((top - line) / top + 0.12, 0.15, 0.5) : 0,
  };
}
export async function survey(iso) {
  if (SK[iso]) return SK[iso];
  let im, g;
  try {
    [im, g] = await relief(iso);
  } catch {
    return (SK[iso] = { L: [[], [], []], top: 100, coast: 0, snow: 0 });
  }
  const N = 384,
    n = 56,
    L = [0, 1, 2].map(() => new Float32Array(n));
  let x0 = N,
    x1 = 0,
    y0 = N,
    y1 = 0,
    sea = 0,
    all = 0;
  const land = (x, y) => im.d[y * im.w + x + N] > 128;
  for (let y = 0; y < N; y += 3)
    for (let x = 0; x < N; x += 3) {
      if (land(x, y)) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
    }
  for (let y = y0; y <= y1; y += 2)
    for (let x = x0; x <= x1; x += 2) {
      all++;
      if (!land(x, y)) {
        sea++;
        continue;
      }
      const b = Math.min(2, Math.floor(((y - y0) / (y1 - y0 + 1)) * 3)),
        i = Math.min(n - 1, Math.floor(((x - x0) / (x1 - x0 + 1)) * n)),
        h = im.d[y * im.w + x] / 255;
      if (h > L[b][i]) L[b][i] = h;
    }
  return (SK[iso] = {
    L: L.map((a) => crest(Array.from(a))),
    top: ATOLL.has(iso) ? 5 : g.top || 100,
    coast: sea / Math.max(1, all),
    snow: SNOW.has(iso) ? (PEAK.has(iso) ? 0.15 : HIGH.has(iso) ? 0.3 : 0.5) : 0,
  });
}
const LAND = set(
  'AF AD AM AT AZ BY BT BO BW BF BI CF TD CZ ET HU KZ XK KG LA LS LI LU MW ML MD MN NP NE MK PY RW SM RS SK SS SZ CH TJ TM UG UZ VA ZM ZW',
);
const ridge = (a, y, amp, W, k = 0) => {
  const n = a.length || 1,
    p = a.map((h, i) => [(i / (n - 1)) * W, y - (h * amp + Math.sin(i * 0.7 + k) * 1.6)]);
  let d = `M0 ${y + 80}L0 ${p[0]?.[1] ?? y}`;
  for (let i = 1; i < p.length; i++) {
    const m = [(p[i - 1][0] + p[i][0]) / 2, (p[i - 1][1] + p[i][1]) / 2];
    d += `Q${p[i - 1][0].toFixed(1)} ${p[i - 1][1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  }
  return d + `L${W} ${p.at(-1)?.[1] ?? y}L${W} ${y + 80}Z`;
};
let uid = 0;
export function postcard(iso, d, s, o = {}) {
  // the country as a scene
  const W = 480,
    H = o.h || 240,
    id = 'p' + ++uid,
    r = rng(hash(iso + (o.k || ''))),
    R = REGION[d.region] || REGION.World,
    lat = o.lat ?? 0,
    b = biome(iso, lat),
    g = GR[b],
    F = colours(iso),
    acc = F.filter((c) => c !== '#f7efdb'),
    a1 = acc[0] || C.cherry,
    a2 = acc[1] || F[1] || '#f7efdb',
    amp = 26 + 78 * clamp(Math.sqrt(s.top / 4200)),
    y = H * 0.58,
    sea = !LAND.has(iso),
    roofs = ROOF(d.sub || ''),
    sun = [90 + r() * 250, 40 + r() * 26];
  const base = H * 0.8,
    snow = s.top > 3300,
    hs = [];
  let x = W * (o.town ?? 0.3 + r() * 0.08);
  const nh = o.nh ?? 7;
  for (let i = 0; i < nh; i++) {
    const w = 17 + r() * 15,
      h = 17 + r() * 27;
    hs.push(
      house(
        x,
        base,
        w,
        h,
        roofs[Math.floor(r() * 3)],
        WALL[Math.floor(r() * WALL.length)],
        i % 3 === 1 ? a1 : i % 3 === 2 && a2 !== '#f7efdb' ? a2 : ['#b8553a', '#8a4a24', '#5a6f6a'][i % 2],
        r() < 0.5,
      ),
    );
    x += w + 1 + r() * 4;
  }
  const tr = [];
  for (let i = 0; i < 13; i++) {
    const X = r() * W;
    if (X > W * 0.28 && X < x + 4 && nh) continue;
    tr.push([X, base - 2 + r() * 5]);
  }
  const flag = Array.from({ length: 15 }, (_, i) => {
    const t = i / 14,
      X = t * W,
      Y = 7 + 20 * (1 - (2 * ((t * 2) % 1) - 1) ** 2);
    return `<path d="M${(X - 9).toFixed(1)} ${Y.toFixed(1)}h18l-9 15z" fill="${F[i % F.length]}"/>`;
  }).join('');
  const rows =
    d.grows && d.grows !== 'no'
      ? bushes(
          'cb' + ++bn,
          Array.from({ length: 38 }, (_, i) => [
            ((i % 19) / 18) * W + (i > 18 ? 13 : 0),
            base + 22 + (i > 18 ? 16 : 0) + Math.sin((((i % 19) / 18) * W) / 60) * 3,
            i > 18 ? 1.12 : 0.9,
          ]),
        )
      : '';
  const water =
    sea && !rows
      ? `<path d="M0 ${base + 6}Q${W * 0.25} ${base - 1} ${W * 0.5} ${base + 6}T${W} ${base + 6}V${H}H0Z" fill="#3a1a0d"/><path d="M0 ${base + 6}Q${W * 0.25} ${base - 1} ${W * 0.5} ${base + 6}T${W} ${base + 6}" fill="none" stroke="${C.crema}" stroke-width="4"/>${[18, 30].map((q, i) => `<path d="M${40 + i * 60} ${base + q}q14 -5 28 0t28 0M${260 + i * 40} ${base + q + 3}q14 -5 28 0t28 0" fill="none" stroke="${C.crema}" stroke-width="2" stroke-linecap="round" opacity=".7"/>`).join('')}`
      : '';
  return `<svg class="scene" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${R.b}"/><stop offset=".75" stop-color="${R.a}"/></linearGradient><clipPath id="${id}c"><path d="${ridge(s.L[0], y, amp, W)}"/></clipPath></defs><rect width="${W}" height="${H}" fill="url(#${id})"/><circle cx="${sun[0]}" cy="${sun[1]}" r="25" fill="#fff6da"/><circle cx="${sun[0]}" cy="${sun[1]}" r="38" fill="#fff6da" opacity=".28"/>
  ${[0, 1, 2]
    .map((i) => {
      const X = r() * W,
        Y = 24 + r() * 46,
        k = 0.7 + r() * 0.6;
      return `<path d="M${X} ${Y}h${46 * k}a8 8 0 000 -13a13 13 0 00-24 -4a10 10 0 00-18 4a7 7 0 00-4 13z" fill="#fff" opacity=".75"/>`;
    })
    .join('')}
  <path d="${ridge(s.L[0], y, amp, W)}" fill="${g[0]}"/><g clip-path="url(#${id}c)">${snow ? `<rect width="${W}" height="${y - amp * 0.78}" fill="#fff" opacity=".85"/>` : ''}</g><path d="${ridge(s.L[1], y + 16, amp * 0.86, W, 2)}" fill="${g[1]}"/><path d="${ridge(s.L[2], y + 32, amp * 0.62, W, 4)}" fill="${g[2]}"/><rect y="${base - 8}" width="${W}" height="${H}" fill="${g[2]}"/>${tr.map(([X, Y]) => tree(b, X, Y, 0.7 + r() * 0.5, r)).join('')}${hs.join('')}${rows}${water}${o.bunting === 0 ? '' : `<path d="M0 7Q${W * 0.25} 47 ${W * 0.5} 7T${W} 7" fill="none" stroke="#24130c" stroke-width="1.5" style="display:none"/>${flag}`}${o.plant === 0 ? '' : `<g transform="translate(46 ${H - 50}) scale(1.2)">${bloom(plant(iso, d.grows))}</g>`}</svg>`;
}
export function weave(iso, d, w = 480, h = 26) {
  // a border in the country's colours, with its plant
  const F = colours(iso),
    c = F.filter((x) => x !== '#f7efdb'),
    a = c[0] || C.cherry,
    b = c[1] || F.find((x) => x !== a) || '#d7a548',
    k = hash(iso) % 4,
    n = Math.round(w / 40),
    id = 'w' + ++uid;
  const cell = {
    0: `<path d="M20 2L36 13 20 24 4 13Z" fill="${b}"/>`,
    1: `<path d="M0 26L10 6 20 26 30 6 40 26" fill="none" stroke="${b}" stroke-width="5"/>`,
    2: `<circle cx="20" cy="13" r="10" fill="${b}"/><circle cx="0" cy="13" r="4" fill="${b}"/><circle cx="40" cy="13" r="4" fill="${b}"/>`,
    3: `<path d="M0 0L20 13 0 26ZM40 0L20 13 40 26Z" fill="${b}"/>`,
  }[k];
  return `<svg class="weave" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><pattern id="${id}" width="40" height="26" patternUnits="userSpaceOnUse"><rect width="40" height="26" fill="${a}"/>${cell}</pattern></defs><rect width="${w}" height="${h}" fill="url(#${id})"/>${Array.from({ length: n }, (_, i) => (i % 2 ? '' : `<g transform="translate(${i * 40 + 20} 13) scale(.3)">${bloom(plant(iso, d.grows), 0)}</g>`)).join('')}</svg>`;
}

// ---- cafés and farms
export function shop(iso, p, lat, sub) {
  const r = rng(hash(p.id || p.n)),
    F = colours(iso),
    c = F.filter((x) => x !== '#f7efdb'),
    a = c[Math.floor(r() * c.length)] || C.cherry,
    w = F.includes('#f7efdb') ? '#f7efdb' : c[(c.indexOf(a) + 1) % c.length] || '#f7efdb',
    wall = WALL[Math.floor(r() * WALL.length)],
    b = biome(iso, lat),
    g = GR[b],
    sky = ['#cfe6ee', '#f7e3bd', '#d9e6cf', '#f3d3c5', '#cdd6ea'][Math.floor(r() * 5)],
    B = `<rect width="200" height="130" fill="${sky}"/><circle cx="${30 + r() * 140}" cy="26" r="11" fill="#fff6da"/><path d="M0 104Q50 ${74 + r() * 14} 100 98T200 90V130H0Z" fill="${g[1]}"/>`,
    G = `<rect y="112" width="200" height="18" fill="${g[2]}"/>`,
    cup = (x, y, k = 1) =>
      `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-6 -8H6L4 0H-4Z" fill="#fff"/><path d="M6 -7h2.5a2 2 0 010 4H5" fill="none" stroke="#fff" stroke-width="1.5"/><path d="M-5.5 -8h11" stroke="#3a1a0d" stroke-width="2"/></g>`;
  const awn = (x, y, W, h = 13, n = 8) =>
      Array.from({ length: n }, (_, i) => {
        const s = W / n,
          X = x + i * s;
        return `<path d="M${X} ${y}h${s}v${h}a${s / 2} ${s / 2} 0 0 1 ${-s} 0z" fill="${i % 2 ? w : a}"/>`;
      }).join('') + `<rect x="${x - 2}" y="${y - 3}" width="${W + 4}" height="4" fill="#24130c"/>`,
    T = [0, 1].map((i) => tree(b, i ? 184 : 15, 114, 0.9 + r() * 0.4, r)).join(''),
    table = (x) =>
      `<path d="M${x - 9} 104h18M${x} 104v15M${x - 5} 119h10" stroke="#24130c" stroke-width="2.5" stroke-linecap="round"/>${cup(x, 103, 0.6)}`;
  let S;
  if (p.t === 'farm')
    S = `<path d="M0 82Q60 40 120 76T200 56V130H0Z" fill="${g[1]}"/><path d="M0 100Q70 66 200 92V130H0Z" fill="#2b8a54"/>${bushes(
      'cb' + ++bn,
      Array.from({ length: 27 }, (_, i) => {
        const j = Math.floor(i / 9);
        return [(i % 9) * 25 + (j % 2) * 12, 97 + j * 15, 1 + j * 0.16];
      }),
    )}${house(120 + r() * 30, 80, 30, 18, 'gable', wall, a, 1)}${tree(b, 40, 84, 1, r)}`;
  else if (p.t === 'museum')
    S = `${G}${T}<path d="M46 58L100 30L154 58Z" fill="${a}"/><rect x="50" y="58" width="100" height="6" fill="#fbf1dc"/><rect x="54" y="64" width="92" height="44" fill="${wall}"/>${[58, 78, 114, 134].map((x) => `<rect x="${x}" y="64" width="8" height="44" fill="#fffaf0"/>`).join('')}<rect x="91" y="78" width="18" height="30" rx="9" fill="#5a2f1c"/><rect x="44" y="108" width="112" height="6" fill="#e6dcc2"/>${cup(100, 52, 1)}`;
  else if (p.t === 'street')
    S = `${G}${T}<path d="M58 46H142L150 60H50Z" fill="${a}"/>${awn(50, 58, 100, 9, 10)}<path d="M57 66V92M143 66V92" stroke="#24130c" stroke-width="3"/><rect x="48" y="90" width="104" height="18" rx="3" fill="${wall}"/><rect x="48" y="90" width="104" height="5" fill="#8a4a24"/><circle cx="70" cy="112" r="9" fill="none" stroke="#24130c" stroke-width="3"/><circle cx="130" cy="112" r="9" fill="none" stroke="#24130c" stroke-width="3"/>${cup(78, 89)}${cup(98, 89)}<path d="M116 89v-14q0 -4 5 -4h4q5 0 5 4v14z" fill="#c96f3b"/><path d="M121 68c0 -5 4 -5 4 -10" stroke="#fff" stroke-width="2" fill="none"/>`;
  else {
    const H = p.t === 'heritage' ? 74 : 60,
      y = 114 - H,
      rf = ROOF(sub || '')[Math.floor(r() * 3)],
      X = 40,
      Wd = 120,
      top = p.t === 'roastery' ? '#6b3a1c' : ['#b8553a', '#5a6f6a', '#8a4a24'][Math.floor(r() * 3)];
    const roof = {
      flat: `<rect x="${X - 3}" y="${y - 6}" width="${Wd + 6}" height="8" fill="${top}"/>`,
      gable: `<path d="M${X - 6} ${y}L100 ${y - 26}L${X + Wd + 6} ${y}Z" fill="${top}"/>`,
      step: `<path d="M${X} ${y}v-7h20v-7h20v-7h40v7h20v7h20v7z" fill="${top}"/>`,
      hip: `<path d="M${X - 10} ${y + 2}Q${X + 12} ${y - 4} ${X + 20} ${y - 18}H${X + Wd - 20}Q${X + Wd - 12} ${y - 4} ${X + Wd + 10} ${y + 2}Z" fill="${top}"/>`,
      dome: `<rect x="${X - 3}" y="${y - 4}" width="${Wd + 6}" height="6" fill="${top}"/><path d="M82 ${y - 3}a18 18 0 0136 0z" fill="${a}"/>`,
    }[rf];
    const flip = r() < 0.5,
      dx = flip ? 50 : 126,
      wx = flip ? 78 : 50,
      wd = p.t === 'roastery' ? '#b8674a' : wall,
      bricks =
        p.t === 'roastery'
          ? Array.from(
              { length: 6 },
              (_, i) => `<path d="M${X} ${y + 8 + i * 10}h${Wd}" stroke="#9a4f36" stroke-width="1"/>`,
            ).join('')
          : '';
    const win =
      p.t === 'roastery'
        ? `<rect x="${wx}" y="80" width="70" height="28" rx="3" fill="#2b1a12"/><circle cx="${wx + 24}" cy="94" r="10" fill="${C.cherry}"/><circle cx="${wx + 24}" cy="94" r="4" fill="#d7a548"/><rect x="${wx + 38}" y="98" width="24" height="5" rx="2" fill="#cfd4d6"/><path d="M${wx + 39} 98.5Q${wx + 50} 92 ${wx + 61} 98.5Z" fill="#6b3a1c"/>`
        : p.t === 'heritage'
          ? [0, 1]
              .map(
                (i) =>
                  `<path d="M${wx + i * 37} 108V88a15 15 0 0130 0v20z" fill="#3a2419"/><path d="M${wx + 15 + i * 37} 74v34M${wx + i * 37} 92h30" stroke="${wall}" stroke-width="2"/>${cup(wx + 15 + i * 37, 107, 0.8)}`,
              )
              .join('')
          : `<rect x="${wx}" y="80" width="70" height="28" rx="3" fill="#fbe9b8"/><path d="M${wx} 94h70" stroke="#c98d48" stroke-width="2"/>${[12, 28, 44, 60].map((q) => cup(wx + q, 93, 0.72)).join('')}${[18, 40].map((q) => `<circle cx="${wx + q}" cy="103" r="4" fill="#8a4a24"/><path d="M${wx + q - 6} 109a6 5 0 0112 0z" fill="${a}"/>`).join('')}`;
    const chim =
      p.t === 'roastery'
        ? `<rect x="142" y="${y - 24}" width="10" height="26" fill="#6b3a1c"/><path d="M147 ${y - 28}c-7 -6 6 -9 0 -17c-4 -6 5 -8 3 -13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`
        : '';
    S = `${G}${T}${chim}<rect x="${X}" y="${y}" width="${Wd}" height="${H}" fill="${wd}"/>${bricks}${roof}${win}<path d="M${dx} 114V${p.t === 'heritage' ? 92 : 84}${p.t === 'heritage' ? 'a12 12 0 0 1 24 0' : 'h24'}V114z" fill="${a}"/><circle cx="${dx + 19}" cy="100" r="1.8" fill="#d7a548"/>${p.t === 'heritage' ? `<rect x="66" y="${y + 6}" width="68" height="15" rx="7.5" fill="#24130c"/><text x="100" y="${y + 17}" font-size="10" font-family="Asap,sans-serif" font-weight="600" fill="#d7a548" text-anchor="middle">${p.since ? 'since ' + p.since : 'old café'}</text>` : `${awn(X, 66, Wd)}`}${p.t === 'heritage' ? '' : `<circle cx="100" cy="${y + 2 > 58 ? 56 : y - 2}" r="0"/>`}<rect y="114" width="200" height="4" fill="#e6dcc2"/>${p.t === 'cafe' ? table(22) + table(178) : ''}`;
  }
  return `<svg class="shop" viewBox="0 0 200 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${B}${S}</svg>`;
}
