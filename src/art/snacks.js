// What is eaten with the coffee, drawn large: every thing stands on 0,0 and is about 50 wide.
import { P, F, L, O, N, q } from './engraving-kit.js';
const seeds = (n, w, y, h, c = '#fbf1d8') =>
  N(
    n,
    (i) =>
      `<ellipse cx="${q(-w + (((i * 37) % 100) / 50) * w)}" cy="${q(y + (((i * 53) % 100) / 100) * h)}" rx="1.5" ry="1" fill="${c}"/>`,
  );
// a date: long, wrinkled lengthwise, with the pale cap and the stalk it hung from, so that nobody
// takes it for a coffee bean
const palm = (x, y, a, c = '#a5642c', k = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${L('M-17 0Q-22 -1 -25 -4', 1.7, 1, '#8a6a3a') + P('M-13 -4C-8 -6.4 0 -6 6 -5.2S16 -3 17.5 0C16 3.6 10 5 4 5.4S-8 6 -13 4Q-15 0 -13 -4Z', c, 1.5) + L('M-10 -2.6Q-2 -4 13 -1.6M-11 .4Q0 -1 15 .8M-9 3.2Q2 2 11 3', 1, 0.75, '#5f2f12') + L('M-8 -4.5Q0 -5.4 7 -4', 1.2, 0.85, '#e3ab6a') + P('M-12.5 -4.4L-17 -3.4Q-18.5 0 -17 3.4L-12.5 4.4Q-14.5 0 -12.5 -4.4Z', '#ecd9a8', 1.1)}</g>`;
const peanut = (x, y, a, c) =>
  `<g transform="translate(${x} ${y}) rotate(${a})">${P('M-8 0C-8 -5 -2 -5 0 -3S8 -5 8 0 2 5 0 3 -8 5 -8 0Z', c, 1.2) + L('M-5 -2V2M-2 -2V2M3 -2V2M5.5 -1.5V1.5M-6 0H6', 0.8, 0.45, '#8a5a2a')}</g>`;
export const BITE = {
  croissant: () =>
    P('M-30 0C-34 -14 -22 -24 -8 -26H8C22 -24 34 -14 30 0C24 -8 14 -9 0 -9S-24 -8 -30 0Z', '#d99a4a', 1.8) +
    L('M-18 -21Q-14 -12 -18 -7M-7 -26Q-4 -14 -7 -9M7 -26Q4 -14 7 -9M18 -21Q14 -12 18 -7', 1.5, 0.7),
  bread: () =>
    P('M-34 0V-14Q-38 -26 -22 -27H22Q38 -26 34 -14V0Z', '#c98a4a', 1.8) +
    L('M-20 -26Q-14 -18 -18 -12M-6 -27Q0 -18 -4 -12M8 -27Q14 -18 10 -12M22 -26Q27 -18 23 -12', 2.4, 0.55, '#fbe6bd'),
  slice: () =>
    P('M-22 0V-22Q-30 -36 -12 -37H12Q30 -36 22 -22V0Z', '#f1d9a4', 2.6) +
    F('M-17 -4V-20Q-22 -31 -10 -32H10Q22 -31 17 -20V-4Z', '#f8e8c2') +
    F('M-14 -28Q0 -34 14 -28L12 -18Q0 -14 -12 -20Z', '#e9a23a', 0.85),
  toast: () =>
    P('M-26 0L-20 -13H26L20 0Z', '#e2b062', 1.7) +
    P('M-26 -8L-20 -21H26L20 -8Z', '#edc27a', 1.7) +
    F('M-12 -16H14L11 -11H-14Z', '#f6e08a'),
  cake: () =>
    P('M-26 0V-20L18 -34Q30 -30 28 -20V0Z', '#f3dcae', 1.8) +
    P('M-26 -20L18 -34Q30 -30 28 -20Z', '#fff6e2', 1.7) +
    F('M-26 -13H28V-8H-26Z', '#b8463a', 0.9) +
    P('M5 -31Q4 -37 11 -37Q12 -42 17 -38Q21 -33 17 -30Q11 -28 5 -31Z', '#fffaf0', 1.2) +
    L('M9 -33Q14 -36 16 -33', 1.1, 0.6, '#c9a873'),
  choc: () =>
    P('M-26 0V-20L18 -32Q30 -28 28 -20V0Z', '#5a3220', 1.8) +
    P('M-26 -20L18 -32Q30 -28 28 -20Z', '#7a4630', 1.7) +
    F('M-26 -12H28V-8H-26Z', '#c98a5a') +
    O(8, -29, 4, '#fbf1d8', 1.1),
  tart: () =>
    P('M-30 -10H30L22 0H-22Z', '#c98a4a', 1.8) +
    P('M-30 -10Q0 -22 30 -10Q0 -2 -30 -10Z', '#8a2f3a', 1.5) +
    L('M-20 -13L6 -7M-6 -15L20 -9M-20 -8L6 -15M-4 -6L20 -13', 3, 0.95, '#e6b36a'),
  bun: () =>
    P('M-28 0Q-34 -22 0 -26Q34 -22 28 0Z', '#d0894a', 1.8) +
    L('M-16 -6Q-12 -20 4 -18T14 -8T0 -5T-4 -12', 2.6, 0.8, '#7a4522') +
    seeds(9, 18, -21, 14),
  ring: () =>
    O(0, -9, 28, '#d9a055', 1.8, 14) +
    O(0, -11, 10, '#e9d3a2', 1.5, 4.5) +
    L('M-20 -15Q0 -26 20 -15', 2, 0.5, '#fbe6bd'),
  donut: () =>
    O(0, -9, 26, '#d99a55', 1.8, 14) +
    P('M-24 -13Q0 -28 24 -13Q20 -6 12 -9T-2 -6T-14 -7T-24 -13Z', '#e9a6a0', 1.4) +
    O(0, -13, 8, '#e9d3a2', 1.4, 3.6) +
    seeds(8, 18, -20, 9, '#a5382b'),
  cookie: () =>
    N(3, (i) => O((i - 1) * 15, -5 - (i === 1 ? 7 : 0), 14, '#d9a055', 1.6, 6)) + seeds(7, 18, -13, 9, '#5a3220'),
  biscuit: () =>
    P('M-24 0L-20 -12H24L20 0Z', '#d8a35c', 1.7) +
    L('M-14 -8H16M-15 -4H14', 1.6, 0.5) +
    P('M-18 -10L-14 -21H26L22 -10Z', '#e3b26c', 1.7) +
    L('M-8 -17H18', 1.6, 0.5),
  lokum: () =>
    N(3, (i) =>
      P(
        `M${-26 + i * 18} 0V-14L${-20 + i * 18} -19H${-6 + i * 18}L${-10 + i * 18} -14V0Z`,
        ['#e6b7b4', '#f3e3c0', '#c9d3a4'][i],
        1.5,
      ),
    ) + seeds(12, 24, -18, 12, '#ffffff'),
  date: () =>
    palm(-13, -5, -8, '#b06d30') +
    palm(14, -5, 172, '#9a5826') +
    palm(-3, -14, 14, '#a5642c') +
    palm(9, -21, -160, '#b87434', 0.92),
  one: () => palm(0, 0, -14),
  kashata: () =>
    N(3, (i) => P(`M${-26 + i * 16} 0L${-20 + i * 16} -13H${-2 + i * 16}L${-8 + i * 16} 0Z`, '#c98a4a', 1.5)) +
    seeds(14, 24, -12, 10, '#f3dcae'),
  cheese: () =>
    P('M-26 0V-18L20 -26L28 -14V0Z', '#f3cf6a', 1.8) +
    O(-8, -8, 4.5, '#d9a940', 1.1, 3.4) +
    O(10, -12, 3.6, '#d9a940', 1.1, 2.8),
  humita: () =>
    P('M-32 -8Q-20 -24 0 -22T32 -8Q20 4 0 2T-32 -8Z', '#b9c07a', 1.8) +
    L('M-28 -8Q0 -16 28 -8M-20 -14Q0 -22 20 -15M-22 -3Q0 -8 22 -3', 1.4, 0.55) +
    L('M-8 -21Q-4 -8 -8 1M9 -21Q13 -8 9 1', 2.4, 0.9, '#8a5f30'),
  popcorn: () =>
    P('M-26 -14H26Q24 0 10 2H-10Q-24 0 -26 -14Z', '#a8683a', 1.8) +
    N(13, (i) =>
      O(-19 + (i % 7) * 6.4, -17 - Math.floor(i / 7) * 7 - (i % 2) * 2, 5, i % 3 ? '#fffaf0' : '#f6e3b0', 1.1),
    ),
  nuts: () =>
    P('M-26 -12H26Q24 0 10 2H-10Q-24 0 -26 -12Z', '#a8683a', 1.8) +
    N(9, (i) =>
      peanut(-17 + (i % 5) * 8.5 + (i > 4) * 5, -14 - (i > 4) * 6, ((i * 47) % 70) - 35, i % 2 ? '#dcb274' : '#e6c48c'),
    ),
  fritter: () =>
    N(3, (i) =>
      P(
        `M${-28 + i * 17} 0Q${-34 + i * 17} -18 ${-18 + i * 17} -19T${-4 + i * 17} 0Z`,
        i % 2 ? '#d99a4a' : '#c9853a',
        1.6,
      ),
    ) + seeds(8, 22, -12, 9, '#8a4a22'),
  samosa: () =>
    N(2, (i) => P(`M${-30 + i * 24} 0L${-12 + i * 24} -26L${8 + i * 24} 0Z`, i ? '#d99a4a' : '#e0a95a', 1.7)) +
    L('M-24 -4H2M0 -4H26', 1.2, 0.5),
  pancake: () =>
    N(4, (i) => O(0, -4 - i * 5, 27, ['#c98a4a', '#dba45e'][i % 2], 1.6, 8)) +
    P('M-7 -24L6 -26L8 -19L-5 -17Z', '#f6e08a', 1.2),
  egg: () => P('M-13 0Q-18 -24 0 -30Q18 -24 13 0Z', '#fbf1dc', 1.8) + P('M-14 0Q-12 8 0 8T14 0Z', '#41658a', 1.7),
  fruit: () =>
    P('M-31 -25Q-33 -29 -29 -30L-25 -27Q-20 -9 2 -7Q8 -7 10 -3Q-2 3 -16 -3Q-30 -10 -31 -25Z', '#f0c94a', 1.7) +
    L('M-27 -24Q-22 -7 4 -4', 1.2, 0.6, '#a5762a') +
    O(17, -13, 13, '#e58a2e', 1.7) +
    O(17, -13, 10, '#fbdca4', 0.8) +
    // a banana and half an orange
    N(8, (i) => `<path d="M17 -13m0 -2l-3 -6q3 -2 6 0z" fill="#f0a24a" transform="rotate(${i * 45} 17 -13)"/>`),
  sweet: () =>
    N(
      4,
      (i) =>
        P(
          `M${-30 + i * 14} ${-6 - (i % 2) * 6}l10 -7 10 7 -10 7z`,
          ['#e0a850', '#c98a3c', '#f3e3c0', '#d99a4a'][i],
          1.4,
        ) + F(`M${-23 + i * 14} ${-6 - (i % 2) * 6}l3 -2 3 2 -3 2z`, '#7f9a4a'),
    ),
};
const WORD = [
  // the words of the custom choose the bake; the first match wins
  ['popcorn', /popcorn/i],
  ['date', /\bdates?\b/i],
  ['lokum', /lokum|delight|loukoumi/i],
  ['kashata', /kashata|peanut|sesame|halva|brittle/i],
  ['humita', /humita|tamal|quimbolito|bollo/i],
  ['cheese', /cheese|queso/i],
  ['ring', /chipa|rosquilla|ring|pretzel|simit|kringle|bagel/i],
  ['donut', /do(ugh)?nut|churro|youtiao|puff/i],
  ['bun', /\bbun|pulla|cinnamon|concha|kanel|brioche|semla|kleina|pan dulce|sweet bread/i],
  ['tart', /tart|vlaai|pie\b|stroopwafel|strudel|galette/i],
  ['choc', /chocolate|sacher|torte|brownie/i],
  ['cake', /cake|kuchen|torta|kakku|sponge|kage/i],
  ['croissant', /croissant|medialuna|pastr|viennoiserie/i],
  ['toast', /toast|kaya|marraqueta|butter/i],
  ['samosa', /samosa|short ?eats|hedhikaa|empanada|saltfish|saltena/i],
  ['fritter', /fritter|beignet|bakes?\b|fried|mandazi|vetkoek|banana|plantain/i],
  ['pancake', /pancake|injera|lahoh|crêpe|roti/i],
  ['biscuit', /biscuit|speculoos|cracker|rusk/i],
  ['cookie', /cookie|biscotti|amaretti|konfekt/i],
  ['nuts', /nuts|kolo|barley/i],
  ['egg', /\begg/i],
  ['bread', /bread|baguette|loaf|tapalapa|\bpan\b|sandwich|roll/i],
  ['sweet', /sweet|snack|candy|jaggery/i],
];
export const bite = (k) => (BITE[k] || BITE.bun)();
