// "Be the guest": the player visits a home or a café of the country and does what a good guest does
// there, one custom after another.
// The scenes are the ones on the customs cards (gestures.js). There, time moves them. Here, the
// player's own hand does.
import { $, $$, esc, clamp, lerp, calm, hash, rng } from '../engine/core.js';
import { store, save } from '../engine/store.js';
import * as A from './custom-scenes.js';
import './festival-scenes.js';
import { hand } from '../art/hands.js';
import { bust } from '../art/folk.js';
import * as Signs from '../art/emblems.js';
import { sfx, level, tone, puff, say as speak, hush } from '../engine/audio.js';

// ================= the traveller =================
// eight people in the same clothes. The player picks one, and that is who sits at the table
// everywhere in the world
const LOOKS = [
  { lady: 1, skin: '#ecc7a4', hair: '#8a5a34', r: 'tail' },
  { lady: 0, skin: '#e3b691', hair: '#5a3a22', r: 'short' },
  { lady: 1, skin: '#d0a47c', hair: '#2c1c14', h: 'hijab', e: '#b9573f' },
  { lady: 0, skin: '#c08e68', hair: '#231712', r: 'short', b: 2 },
  { lady: 1, skin: '#e2b88f', hair: '#231712', r: 'bun' },
  { lady: 0, skin: '#e2b88f', hair: '#231712', r: 'crop' },
  { lady: 1, skin: '#7c4e31', hair: '#231712', r: 'afro' },
  { lady: 0, skin: '#6b4329', hair: '#231712', r: 'crop' },
];
const SUIT = {
  g: 'shirt',
  c: '#f3e8cf',
  l: 'trouser',
  d: '#6b533c',
  f: 'boot',
  s: 'l',
  x: [
    ['jacket', '#2f6f68'],
    ['pack', '#8a5a34'],
  ],
};
export const traveller = (i = store.me ?? 0) => {
  const L = LOOKS[i % LOOKS.length];
  return {
    spec: { ...SUIT, r: L.r, h: L.h, e: L.e, b: L.b },
    lady: L.lady,
    y: 2016,
    skin: L.skin,
    hair: L.hair,
    old: 0,
    hat: 1,
    zone: '',
    hold: 'none',
    seed: 7,
  };
};
const withMe = (c, m) => {
  const put = (L) => {
    const B = [...L];
    B[1] = m;
    return B;
  };
  return { ...c, P: put(c.P), folk: (w) => put(c.folk(w)) };
};

// ================= what the player does =================
// gesture: [moment of the visit, actions]. An action is [kind, from p, to p, what to do, options].
// Between two actions the scene plays by itself.
// Places are in the units of a scene, 480 by 300. A name instead of a place means that part of the
// drawing.
const word = (a, b) => (a && a[0] !== '*' ? a : a ? null : b && b[0] !== '*' ? b : null),
  S = (w, a, b, t) => ['say', a, b, t, { w }];
const drag = (a, b, t, from, to, o) => ['drag', a, b, t, { from, to, ...o }],
  hold = (a, b, t, at, s, o) => ['hold', a, b, t, { at, s, ...o }],
  shake = (a, b, t, at, o) => ['shake', a, b, t, { at, ...o }],
  turn = (a, b, t, at, n, o) => ['turn', a, b, t, { at, n, ...o }],
  tap = (a, b, t, at, n, o) => ['tap', a, b, t, { at, n, ...o }],
  seq = (a, b, t, at, o) => ['seq', a, b, t, { at, ...o }],
  wait = (a, b, t, s, o) => ['wait', a, b, t, { s, ...o }];
const BITE = { date: 'Take a date', lokum: 'Take a piece of lokum', kashata: 'Take a piece of kashata' },
  MANY = ['', 'One spoonful', 'Two spoonfuls', 'Three spoonfuls', 'Four spoonfuls'],
  SWEET = ['no sugar', 'one', 'two', 'three'];
const ringOn = (v, i, X, k0, dy, dim, on) =>
  (v.over = (g) => {
    g('ring', { x: X[i], s: 1 + k0 * i });
    X.forEach((_, k) => g('c' + k, { y: k === i ? dy : 0, s: k === i ? on : 1, o: k === i ? 1 : dim }));
  });
export const PLAY = {
  // on the way there
  shut: [
    2,
    (c, o) =>
      o.day
        ? [tap(0.03, 0.6, 'Tear off the pages until it is Sunday', [418, 94], 2, { py: -73 })]
        : [turn(0, 0.6, 'Turn the clock and see when the door closes', 'kh', 2)],
  ],
  region: [3, () => [seq(0.03, 0.8, 'Touch the places on the map', ['p0', 'p1'], { seen: 1, dy: -18 })]],
  day: [4, () => [['drag', 0, 0.95, 'Push the sun across the sky', { arc: [40, 214, 240, -60, 440, 214] }]]],
  farm: [6, () => [tap(0, 0.94, 'Red tags are ripe. Pick all three', [294, 169], 3)]],
  dress: [8, () => [drag(0.1, 0.62, 'Wrap the sarong around you', [350, 168], [250, 168])]],
  // at the door
  greet: [
    10,
    (c, o) => {
      const w = word(o.w, c.say.hi);
      return [
        ...(w ? [S(w, 0.27, 0.42, 'Say hello')] : []),
        shake(w ? 0.42 : 0.27, 0.7, w ? 'And wave' : 'Wave hello', [284, 134]),
      ];
    },
  ],
  gift: [12, () => [drag(0.46, 0.8, 'Hand over your gift', [300, 176], [196, 190])]],
  queue: [
    14,
    () => [
      drag(0, 0.42, 'Go to the end of the line', [466, 206], [392, 206]),
      wait(0.44, 0.84, 'Now wait for your turn', 3, { no: 'No pushing. The line moves by itself.' }),
    ],
  ],
  wash: [16, () => [shake(0.1, 0.8, 'Rub your hands under the water', [238, 196])]],
  seat: [18, () => [drag(0.2, 0.68, 'Sit down where your host points', [452, 116], [236, 130])]],
  ask: [
    22,
    (c, o) =>
      o.cam === 0
        ? [
            hold(0.08, 0.4, 'Ask if you may join them', [250, 66], 1),
            wait(0.5, 0.92, 'Wait for the answer', 2.5, { no: 'Let them answer first.' }),
          ]
        : [
            hold(0.08, 0.4, 'Ask before you take a picture', [250, 66], 1),
            tap(0.7, 0.9, 'You may. Press the button', [226, 216], 1),
          ],
  ],
  // ordering
  order: [
    24,
    (c, o) => {
      if (o.palm) return [shake(0.08, 0.5, 'Palm down. Draw it toward you', [250, 160], { d: 420 })];
      const t = o.hw ? 0.28 : 0.04,
        w = word(o.w, c.say.order);
      return w
        ? o.w2
          ? [S(w, 0.04, 0.28, 'Speak to the house'), S(o.w2, 0.3, 0.54, 'And order')]
          : [S(w, t, 0.5, 'Order your coffee')]
        : [hold(t, 0.5, 'Ask for your coffee', [246, 66], 1.1)];
    },
  ],
  sizes: [
    25,
    () => [
      [
        'pick',
        0.66,
        0.68,
        'Choose your size',
        {
          at: [
            [86, 214],
            [230, 204],
            [380, 188],
          ],
          then: (v, i) => ringOn(v, i, [0, 132, 280], 0.42, -12, 0.55, 1),
        },
      ],
    ],
  ],
  sweet: [
    26,
    (c, o) => [
      [
        'pick',
        0.63,
        0.65,
        'How sweet would you like it?',
        {
          at: [
            [84, 210],
            [188, 210],
            [292, 210],
            [396, 210],
          ],
          names: SWEET,
          then: (v, i) => {
            ringOn(v, i, [0, 104, 208, 312], 0, -16, 0.45, 1.08);
            const f = v.over,
              n = o.n ?? 1;
            if (i !== n) {
              v.over = (g) => {
                f(g);
                g.o('gs', 0);
              };
              v.note(
                o.n === 0
                  ? 'Good. Most people here take it without.'
                  : `Good choice. ${n ? 'Here ' + SWEET[n] + ' is the middle way.' : ''}`,
              );
            }
          },
        },
      ],
    ],
  ],
  buzz: [
    27,
    () => [
      wait(0.03, 0.52, 'Take the buzzer and wait until it calls you', 3, { no: 'Wait for the buzzer.' }),
      drag(0.72, 0.96, 'Fetch your cup', [446, 200], [336, 200]),
    ],
  ],
  counter: [
    28,
    () => [
      drag(0.34, 0.54, 'Drink it standing at the bar', [297, 204], [384, 150]),
      tap(0.82, 0.96, 'Leave your coin on the bar', 'coin', 1),
    ],
  ],
  owncup: [
    29,
    () => [
      hold(0.14, 0.68, 'Hold your own cup under the pot', [268, 196], 2.4, { pour: 1 }),
      drag(0.68, 0.86, 'Screw the lid on', [330, 76], [268, 138]),
    ],
  ],
  street: [30, () => [drag(0.54, 0.82, 'Take your cup', [252, 196], [330, 222])]],
  togo: [
    31,
    (c, o) =>
      o.bag
        ? [drag(0.66, 1, 'Take it with you', [240, 180], [430, 140])]
        : [
            drag(0.06, 0.34, 'Press the lid on', [214, 60], [214, 132]),
            drag(0.68, 1, 'And take it with you', [220, 186], [430, 140]),
          ],
  ],
  buy: [32, () => [shake(0.14, 0.74, 'Shake the coffee into the bag', [300, 110])]],
  // while it is made
  clink: [33, () => [tap(0.05, 0.46, 'Tap your glass with the spoon', [284, 168], 4)]],
  roast: [
    34,
    (c, o) => [
      shake(
        0.04,
        0.95,
        o.butter ? 'Shake the pan until the butter coats all the coffee' : 'Shake the pan so that nothing burns',
        [226, 200],
        { d: 1000 },
      ),
    ],
  ],
  tea: [
    35,
    (c, o) =>
      o.kava
        ? [
            drag(0.04, 0.28, 'Take the shell', [440, 190], [250, 190]),
            drag(0.58, 0.92, 'Drink it in one go', [250, 200], [306, 96]),
          ]
        : [
            hold(
              0.05,
              0.78,
              o.mate ? 'Help to fill the gourd' : o.cocoa ? 'Help to pour the cocoa' : 'Help to pour the tea',
              [236, 100],
              2.6,
              { pour: 1 },
            ),
          ],
  ],
  instant: [
    36,
    () => [
      drag(0.02, 0.3, 'One spoonful into the cup', [130, 176], [310, 124]),
      hold(0.48, 0.92, 'Now the hot water', [290, 84], 2.2, { pour: 1 }),
    ],
  ],
  brew: [
    37,
    (c, o) => {
      const w = o.cone || o.glass,
        P = !w && !o.pot && c.kind === 'press';
      return [
        P
          ? drag(0.06, 0.54, 'Press the plunger down, slowly', [143, 112], [143, 164])
          : hold(0.06, 0.54, w ? 'Heat the water' : 'Keep the fire going', [140, 262], 2.2, { fire: 1 }),
        drag(
          0.55,
          0.72,
          w ? 'It is hot. Bring the kettle over' : 'It is ready. Bring the pot over',
          [140, 150],
          [310, 84],
        ),
        hold(
          0.72,
          0.92,
          o.cone ? 'Pour it into the filter' : o.glass ? 'Pour it over the grounds' : 'And pour',
          [330, 100],
          1.4,
          { pour: 1 },
        ),
      ];
    },
  ],
  smoke: [38, () => [shake(0.24, 0.84, 'Sweep the smoke toward your face', [256, 178])]],
  wait: [
    38.2,
    (c) => [
      c.rite === 'phin'
        ? wait(0.04, 0.92, 'Hands off. Let it drip', 4.5, { no: 'Let it drip. It is worth it.' })
        : wait(0.02, 0.42, 'Hands off. Good coffee takes its time', 3.5, { no: 'Not yet. Let it settle.' }),
    ],
  ],
  third: [
    38.6,
    (c, o) => [
      ['fill', 0.1, 0.26, 'Pour for your neighbour. Stop at the red line', { to: o.f || 0.33, at: [270, 96], s: 0.16 }],
    ],
  ],
  full: [38.6, () => [['fill', 0.1, 0.26, 'Pour it right up to the rim', { to: 0.97, at: [270, 96], s: 0.36 }]]],
  // being served
  elder: [
    39,
    () => [
      seq(
        0,
        0.96,
        'Help to serve: the eldest first, then by age',
        [
          [204, 96],
          [316, 96],
          [424, 104],
        ],
        { no: ['The eldest comes first.', 'Look who is older of the two.', ''] },
      ),
    ],
  ],
  taarof: [
    39.4,
    () => [
      shake(0.12, 0.3, 'Say no, politely', [284, 134], { d: 300 }),
      shake(0.4, 0.6, 'Say no once more', [284, 134], { d: 300 }),
      drag(0.72, 0.95, 'The third time, accept', [300, 232], [246, 200]),
    ],
  ],
  accept: [40, () => [drag(0.3, 0.64, 'Take the cup from your host', [440, 226], [270, 160])]],
  right: [
    40.5,
    () => [
      [
        'pick',
        0,
        0.02,
        'Which hand takes the cup?',
        {
          at: [
            [150, 214],
            [350, 214],
          ],
          hands: 1,
          then: (v, i) => {
            if (i === 1)
              v.over = (g) => {
                g.o('left', 0);
                g.o('no', 0);
              };
            else v.oops('That is the left. Here the right hand takes the cup.');
          },
        },
      ],
      drag(0.42, 0.68, 'Take it with your right hand', [440, 226], [280, 160]),
    ],
  ],
  both: [
    41,
    () => [
      seq(
        0.06,
        0.42,
        'One hand on each side',
        [
          [74, 240],
          [406, 240],
        ],
        { any: 1 },
      ),
      drag(0.44, 0.82, 'Lift it with both', [240, 250], [240, 160]),
    ],
  ],
  first: [
    42,
    (c, o, s) => {
      const e = /elder/i.test(s.n);
      return [
        wait(0.04, 0.5, e ? 'The eldest drinks first' : 'Your host drinks first', 3, {
          no: e ? 'Wait for the eldest.' : 'Your host goes first.',
        }),
        drag(0.54, 0.76, 'Now you', [380, 238], [362, 150]),
      ];
    },
  ],
  water: [
    43,
    (c, o) => {
      const s = o.after ? 0.4 : 0,
        W = drag(0.04 + s, 0.42 + s, o.after ? 'Then the water' : 'Drink the water first', [306, 212], [330, 100]);
      return o.after ? [drag(0.04, 0.3, 'The coffee first', [150, 236], [150, 160]), W] : [W];
    },
  ],
  bite: [
    44,
    (c, o) => [
      drag(0.04, 0.38, BITE[o.k || 'date'] || 'Take one', [440, 150], [168, 226]),
      drag(0.42, 0.8, 'And eat it', [168, 226], [300, 96]),
    ],
  ],
  cake: [
    45,
    () => [
      drag(0.3, 0.55, 'Take your piece', [440, 170], [184, 236]),
      drag(0.58, 0.92, 'And enjoy it', [184, 236], [250, 126]),
    ],
  ],
  dip: [
    46,
    (c, o) =>
      o.k === 'chocbar'
        ? [
            drag(0.2, 0.44, 'Drop the chocolate into the hot milk', [300, 84], [300, 170]),
            turn(0.48, 0.95, 'Stir until it melts', [290, 150], 2),
          ]
        : [
            drag(0.22, 0.42, 'Dip it in', [300, 84], [300, 170]),
            drag(0.52, 0.95, 'Lift it out before it breaks', [300, 170], [300, 84]),
          ],
  ],
  ice: [46.2, () => [tap(0.02, 0.38, 'Drop in the ice', [304, 104], 4)]],
  milk: [
    47,
    (c, o) => [hold(0.08, 0.74, o.water ? 'Pour the hot water' : 'Pour the milk', [196, 120], 2.4, { pour: 1 })],
  ],
  sugar: [
    48,
    (c, o) => {
      const n = Math.min(4, o.n || 2);
      return [
        tap(
          0,
          0.92,
          o.what && o.what !== 'sugar' ? `Add the ${o.what === 'machica' ? 'máchica' : o.what}` : MANY[n],
          [116, 240],
          n,
          { dots: 0 },
        ),
      ];
    },
  ],
  stir: [49, () => [turn(0.04, 0.96, 'Stir it round and round', [270, 156], 3)]],
  // drinking
  sip: [
    50,
    () => [
      drag(0.04, 0.22, 'Lift the cup and sip', [216, 262], [240, 148]),
      drag(0.44, 0.62, 'And once more', [216, 262], [240, 148]),
    ],
  ],
  chew: [
    50.4,
    () => [
      drag(0.04, 0.42, 'Take a little from the bowl', [440, 140], [160, 220]),
      drag(0.45, 0.84, 'Chew it', [160, 220], [290, 110]),
    ],
  ],
  noblow: [
    51,
    () => [
      wait(0.48, 0.95, 'Do not blow. Let it cool by itself', 4, {
        at: [430, 52],
        no: 'No blowing. It cools by itself.',
      }),
    ],
  ],
  saucer: [52, () => [drag(0.2, 0.66, 'Tip a little into the saucer', [330, 110], [206, 176])]],
  spirit: [
    53,
    (c, o) => [hold(0.1, 0.7, o.into ? 'A small shot into the cup' : 'Pour a small glass', [206, 96], 2, { pour: 1 })],
  ],
  quiet: [
    54,
    (c, o) =>
      o.bell
        ? [wait(0.02, 0.92, 'The bell rings. Sit still until it stops', 4, { no: 'Quiet, please.' })]
        : o.phone
          ? [tap(0.3, 0.6, 'Switch the bright phone off', [200, 252], 1)]
          : [drag(0.28, 0.64, 'Close the laptop', [196, 190], [196, 256])],
  ],
  talk: [
    55,
    () => [
      seq(
        0.02,
        0.98,
        'Join the talk. Touch whoever is speaking',
        [
          [96, 100],
          [372, 100],
          [236, 92],
          [96, 100],
        ],
        { seen: 1 },
      ),
    ],
  ],
  share: [
    56,
    (c, o) =>
      o.each
        ? [
            seq(
              0,
              0.97,
              'Everyone has a cup of their own. Touch each one',
              [
                [96, 100],
                [232, 96],
                [366, 100],
              ],
              { any: 1 },
            ),
          ]
        : [
            drag(0.28, 0.4, 'Pass the cup on', [156, 230], [292, 230]),
            drag(0.62, 0.73, 'And on to the next', [292, 230], [420, 230]),
          ],
  ],
  meal: [
    57,
    () => [
      tap(0.03, 0.46, 'Finish your plate first', [176, 250], 3),
      drag(0.54, 0.86, 'Then comes the coffee', [462, 226], [322, 226]),
    ],
  ],
  night: [58, () => [drag(0, 1, 'Let the evening pass. Push the moon along', [178, 104], [306, 66])]],
  mourn: [
    60,
    () => [
      drag(0.12, 0.52, 'Take a cup, quietly', [440, 200], [300, 226]),
      drag(0.58, 0.96, 'Drink in silence', [300, 226], [330, 160]),
    ],
    'still',
  ],
  wedding: [61, () => [shake(0.08, 0.5, 'Salt for the groom’s cup', [244, 140])]],
  grounds: [66, () => [tap(0.03, 0.7, 'Three small sips, then stop', [232, 176], 3)]],
  flip: [
    68,
    () => [
      ['drag', 0.05, 0.36, 'Turn the cup over', { arc: [246, 206, 157, 20, 68, 206] }],
      wait(0.36, 0.62, 'Let it cool', 2.2, { at: [430, 52], no: 'Too hot. Wait a little.' }),
      drag(0.62, 0.78, 'Lift it and read the signs', [150, 216], [124, 112]),
    ],
  ],
  // one more, or enough
  linger: [70, () => [turn(0.02, 0.96, 'Stay. Turn the clock and let the time go by', 'kh', 2)]],
  rounds: [
    72,
    (c, o) => [
      seq(
        0,
        0.96,
        o.foam
          ? 'Some foam for every cup. Touch the next one'
          : o.d
            ? 'One after the other. Touch the next one'
            : 'One cup is not enough. Touch the next one',
        [
          [218, 222],
          [316, 222],
          [414, 222],
        ],
        { seen: 1 },
      ),
    ],
  ],
  refill: [73, () => [hold(0.05, 0.78, 'Hold out your cup for more', [316, 206], 2.4, { pour: 1 })]],
  shake: [74, () => [shake(0.22, 0.68, 'Enough? Rock the empty cup', [302, 166])]],
  cover: [74, () => [drag(0.2, 0.44, 'Enough? Lay your hand over the cup', [440, 84], [322, 176])]],
  rinse: [75, () => [shake(0.18, 0.64, 'Rinse your cup', [190, 226])]],
  // paying and leaving
  cash: [80, () => [drag(0.02, 0.57, 'Pay in cash', [440, 150], [190, 196])]],
  card: [
    81,
    (c, o) => [
      drag(0.05, 0.4, o.qr ? 'Hold your phone to the code' : 'Hold your card to the reader', [440, 180], [210, 150]),
    ],
  ],
  bill: [
    82,
    (c, o) => {
      const w = word(o.w, c.say.bill);
      return w
        ? [S(w, 0.08, 0.44, 'Ask for the bill')]
        : [shake(0.06, 0.36, 'Catch an eye and write in the air', [262, 140])];
    },
  ],
  praise: [
    84,
    (c, o, s) => {
      const w = word(o.w, c.say.good || c.say.thanks);
      return [
        drag(0.04, 0.2, 'Finish your cup', [380, 238], [362, 150]),
        ...(w
          ? [S(w, 0.36, 0.66, /prais|vívi/i.test(s.n) || (!o.w && c.say.good) ? 'Praise the cup' : 'Say thank you')]
          : []),
      ];
    },
  ],
  treat: [
    85,
    (c, o, s) => [
      drag(
        0.28,
        0.54,
        /invit|on me|host pays/i.test(s.n)
          ? 'You invited today. Reach for the bill'
          : 'Be quick and reach for the bill',
        [440, 190],
        [270, 206],
      ),
      drag(0.6, 0.86, 'This one is yours', [270, 206], [360, 206]),
    ],
  ],
  round: [
    86,
    () => [
      drag(0.18, 0.36, 'Round the price up', [116, 132], [200, 124]),
      tap(0.4, 0.86, 'And lay it on the table', [340, 226], 2),
    ],
  ],
  stamp: [87, (c, o) => [tap(0, 0.84, o.lids ? 'Collect the little lids' : 'Collect your stamps', [262, 196], 2)]],
  tip: [88, () => [tap(0, 0.78, 'Leave a few coins by the cup', [316, 248], 3)]],
  notip: [
    88,
    (c, o, s) => [
      drag(0.03, 0.3, 'Offer a coin', [446, 170], [330, 170]),
      drag(
        0.6,
        0.88,
        /option|discret/i.test(s.n) ? 'Not expected here. Put it away again' : 'No tip here. Put it away again',
        [330, 170],
        [462, 196],
      ),
    ],
  ],
  farewell: [
    96,
    (c) => [
      ...(word(null, c.say.thanks) ? [S(c.say.thanks, 0.28, 0.5, 'Say thank you')] : []),
      shake(0.6, 0.97, 'Wave goodbye', [270, 110]),
    ],
  ],
  fair: [30, () => [wait(0.05, 0.95, 'Look around for a moment', 3, { no: 'Just look for now.' })]],
  other: [55, () => [wait(0.05, 0.95, 'Look and listen for a moment', 3.5, { no: 'Just look for now.' })]],
};
// gestures that pull a stream with the pot: up, down, and up again
PLAY.pull = [
  38.8,
  () => [
    drag(0.05, 0.2, 'Pull it up high', [210, 226], [200, 96]),
    drag(0.53, 0.68, 'And once more', [210, 226], [200, 96]),
  ],
];
const actions = (s, c) => (PLAY[s.k] || PLAY.other)[1](c, s.o, s);

// ================= the visit: which customs, in which order =================
// customs that nobody should act out
const NOT = (x) => /brib|children|childhood|under-?age|paysanat/i.test(x.n) || /brib|smuggl/i.test(x.d);
export function plan(d, c) {
  const L = (d.customs || [])
      .filter((x) => !NOT(x))
      .map((x) => ({ k: PLAY[x.act] ? x.act : 'other', act: x.act, o: x.a || {}, n: x.n, t: x.d })),
    has = (...K) => L.some((s) => K.includes(s.k)),
    add = (k, n, t, o = {}) => L.push({ k, act: k, o, n, t, own: 1 }),
    Q = c.say,
    dish = (c.rec?.n || 'the house coffee').replace(/\s*\(.*?\)/g, '');
  if (!has('greet')) add('greet', 'Say hello', `A good visit starts at the door: “${Q.hi}”.`);
  if (!has('praise', 'farewell'))
    add(L.length % 2 ? 'praise' : 'farewell', 'Say thank you', `The last word of a good guest: “${Q.thanks}”.`);
  if (L.length < 6 && !has('accept', 'right', 'both', 'counter', 'street'))
    add('accept', 'Take the cup', `Your host brings you ${dish}.`);
  if (L.length < 6 && Q.order && !has('order', 'counter', 'sweet', 'sizes'))
    add('order', 'Ask for a coffee', `In a café you can say: “${Q.order}”.`);
  if (L.length < 6 && !has('sip', 'first', 'saucer', 'grounds', 'noblow'))
    add('sip', 'Take a sip', 'Lift the cup, drink, and smile. A smile needs no dictionary.');
  return L.map((s, i) => [PLAY[s.k][0] + i * 0.001, s])
    .sort((a, b) => a[0] - b[0])
    .map((x) => x[1]);
}

// ================= the kinds of action =================
const PAPER = '#f9eccd',
  GOLDEN = '#e0a63e',
  DEEP = '#7a3d1c',
  q = (n) => +n.toFixed(1);
const FINGER = hand('point', PAPER, '#8a5a34 c', 38).join(''),
  PALM = hand('refuse', PAPER, '#8a5a34 c', 24).join(''); // the hand that shows the way ends in a short cuff
const tool = (s, k = 0.72) => `<g class="ghand" opacity="0"><g transform="scale(${k})">${s}</g></g>`;
const LINE = (d, x = '') =>
  `<path d="${d}" fill="none" stroke="#fff6dc" stroke-width="11" stroke-linecap="round" opacity=".85" ${x}/><path d="${d}" fill="none" stroke="${DEEP}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="1 9" ${x}/>`;
const head = (x, y, a) =>
  `<path d="M-13 -10L11 0L-13 10L-7 0Z" transform="translate(${q(x)} ${q(y)}) rotate(${q(a)})" fill="${DEEP}" stroke="#fff6dc" stroke-width="3" stroke-linejoin="round" paint-order="stroke"/>`;
const RING = (x, y, r, c = '') =>
  `<g class="gr ${c}" transform="translate(${q(x)} ${q(y)})"><circle r="${r}" fill="#fff6dc" fill-opacity=".22" stroke="#fff6dc" stroke-width="7"/><circle r="${r}" fill="none" stroke="${DEEP}" stroke-width="2.6"/><circle class="ga" r="${r}" fill="none" stroke="${GOLDEN}" stroke-width="7" stroke-linecap="round" transform="rotate(-90)" pathLength="100" stroke-dasharray="0 100"/></g>`;
const arcTo = (e, u) => e?.setAttribute('stroke-dasharray', `${(100 * clamp(u)).toFixed(1)} 100`);
const near = (P, x, y) => P.map(([a, b], i) => [Math.hypot(a - x, b - y), i]).sort((a, b) => a[0] - b[0])[0];

class Act {
  // u: how far the player is, 0 to 1. fast: how much quicker than life the scene may follow
  constructor(v, o) {
    this.v = v;
    this.o = o;
    this.u = 0;
    this.t = 0;
    this.idle = 0;
    this.fast = 1.6;
    const p = (x) => (typeof x === 'string' ? (([a, b]) => [a, b + (o.dy || 0)])(v.f.g.base(x)) : x);
    this.at =
      (Array.isArray(o.at) && Array.isArray(o.at[0])) || (Array.isArray(o.at) && typeof o.at[0] === 'string')
        ? o.at.map(p)
        : p(o.at);
  }
  draw() {
    return '';
  }
  put(g) {
    this.g = g;
    this.h = g.querySelector('.ghand');
    this.made?.();
  }
  hand(x, y, o = 1, k = 1) {
    this.h?.setAttribute('transform', `translate(${q(x)} ${q(y)}) scale(${k.toFixed(3)})`);
    this.h?.setAttribute('opacity', clamp(o).toFixed(2));
  }
  tick() {}
  show() {}
  down() {}
  move() {}
  up() {}
  key() {}
  done() {
    return this.u >= 1;
  }
  help(dt) {
    this.u = Math.min(1, this.u + dt / 1.5);
  }
}
const KIND = {
  drag: class extends Act {
    // along the arrow. The scene follows the finger, in both directions
    constructor(v, o) {
      super(v, o);
      this.fast = 5;
      const a = o.arc,
        [x0, y0] = a || o.from,
        [x1, y1] = a ? [a[4], a[5]] : o.to,
        mx = a ? a[2] : (x0 + x1) / 2 + (y1 - y0) * 0.12,
        my = a ? a[3] : (y0 + y1) / 2 - Math.abs(x1 - x0) * 0.12;
      this.d = `M${q(x0)} ${q(y0)}Q${q(mx)} ${q(my)} ${q(x1)} ${q(y1)}`;
      this.P = (u) => [
        (1 - u) ** 2 * x0 + 2 * u * (1 - u) * mx + u * u * x1,
        (1 - u) ** 2 * y0 + 2 * u * (1 - u) * my + u * u * y1,
      ];
      let L = 0;
      for (let i = 0, p = this.P(0); i < 24; i++) {
        const n = this.P((i + 1) / 24);
        L += Math.hypot(n[0] - p[0], n[1] - p[1]);
        p = n;
      }
      this.len = L;
    }
    draw() {
      const [x, y] = this.P(1),
        [a, b] = this.P(0.94),
        [s, t] = this.P(0);
      return (
        LINE(this.d) +
        `<path class="gt" d="${this.d}" fill="none" stroke="${GOLDEN}" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100"/>` +
        head(x, y, (Math.atan2(y - b, x - a) * 180) / Math.PI) +
        RING(s, t, 15, 'knob') +
        tool(FINGER)
      );
    }
    made() {
      this.trail = this.g.querySelector('.gt');
      this.knob = this.g.querySelector('.knob');
    }
    down(x, y) {
      this.last = [x, y];
      this.on = 1;
      this.far = 0;
    }
    up() {
      this.on = 0;
      if (this.u > 0.84) this.u = 1;
    }
    move(x, y) {
      if (!this.on) return;
      const e = 0.02,
        u = clamp(this.u, e, 1 - e),
        a = this.P(u - e),
        b = this.P(u + e),
        h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        m = ((x - this.last[0]) * (b[0] - a[0]) + (y - this.last[1]) * (b[1] - a[1])) / h;
      this.last = [x, y];
      this.u = clamp(this.u + (m / this.len) * 1.12);
      if (this.u <= 0 && m < 0 && (this.far -= m) > 70) {
        this.far = 0;
        this.v.note('The other way. Follow the arrow.');
      }
      if (this.u >= 0.995) this.u = 1;
    }
    key(dt) {
      this.u = Math.min(1, this.u + dt / 1.1);
    }
    show(dt) {
      this.t += dt;
      const [x, y] = this.P(this.u);
      this.knob.setAttribute('transform', `translate(${q(x)} ${q(y)})`);
      arcTo(this.trail, this.u);
      if (this.on || calm) return this.hand(...this.P(this.u), calm ? 1 : 0);
      const c = this.t % 2,
        u = lerp(this.u, 1, clamp((c - 0.25) / 1.1) ** 1.5),
        [a, b] = this.P(u);
      this.hand(a, b, Math.min(c / 0.2, (1.75 - c) / 0.25));
    }
  },
  hold: class extends Act {
    // press and keep pressing
    draw() {
      return RING(...this.at, 25) + tool(FINGER);
    }
    made() {
      this.arc = this.g.querySelector('.ga');
    }
    down() {
      this.on = 1;
    }
    up() {
      this.on = 0;
    }
    key() {
      this.on = 2;
    }
    tick(dt) {
      if (this.on) {
        this.u = Math.min(1, this.u + dt / (this.o.s || 2));
      }
      if (this.on === 2) this.on = 0;
    }
    show(dt) {
      this.t += dt;
      arcTo(this.arc, this.u);
      const s = this.on ? 1 : 0.5 + 0.5 * Math.sin(this.t * 4),
        [x, y] = this.at;
      this.hand(x + 5 * (1 - s), y + 7 * (1 - s), this.on ? 0.0 : 1);
      level(
        this.o.fire ? 'boil' : 'pour',
        this.on && (this.o.pour || this.o.fire) ? 0.07 : 0,
        this.o.fire ? 420 : 900 + 500 * this.u,
      );
    }
  },
  fill: class extends Act {
    // press to pour, let go at the line
    draw() {
      return RING(...this.at, 25) + tool(FINGER);
    }
    made() {
      this.lv = 0;
      this.k = 0;
      this.v.over = (g) => g.level('cup', this.lv);
      this.fast = 9;
    }
    down() {
      this.on = 1;
    }
    up() {
      if (this.on) {
        this.on = 0;
        this.judge();
      }
    }
    key() {
      this.on = 2;
    }
    judge() {
      const d = this.lv - this.o.to;
      if (this.lv < 0.04) return;
      if (d < -0.09) return this.v.note('A little more.');
      if (d > 0.1 && this.o.to < 0.9) this.v.oops('A little too much. A full cup means: drink up and go.');
      this.u = 1;
    }
    tick(dt) {
      this.k = clamp(this.k + (this.on ? dt : -dt) * 4);
      if (this.on && this.k > 0.85) {
        this.lv = Math.min(1, this.lv + dt * this.o.s);
        if (this.lv >= 1) {
          this.on = 0;
          this.judge();
        }
      }
      this.was = this.on === 2 ? (this.keep = 0.12) : this.keep > 0 ? (this.keep -= dt) : 0;
      if (this.on === 2) this.on = 0;
    }
    p() {
      return this.u >= 1 ? null : this.k;
    }
    help(dt) {
      this.on = this.lv < this.o.to - 0.01 ? 1 : 0;
      if (!this.on) this.u = 1;
    }
    show(dt) {
      this.t += dt;
      const [x, y] = this.at,
        s = 0.5 + 0.5 * Math.sin(this.t * 4);
      this.hand(x + 5 * s, y + 7 * s, this.on ? 0 : 1);
      level('pour', this.on && this.k > 0.85 ? 0.07 : 0, 900 + 700 * this.lv);
    }
  },
  shake: class extends Act {
    // from side to side, as wide as you like
    constructor(v, o) {
      super(v, o);
      this.fast = 2.2;
    }
    draw() {
      const [x, y] = this.at;
      return (
        LINE(`M${x - 58} ${y + 8}Q${x} ${y - 16} ${x + 58} ${y + 8}`) +
        `<path class="gt" d="M${x - 58} ${y + 8}Q${x} ${y - 16} ${x + 58} ${y + 8}" fill="none" stroke="${GOLDEN}" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100"/>` +
        head(x + 62, y + 10, 24) +
        head(x - 62, y + 10, 156) +
        tool(PALM, 0.56)
      );
    }
    made() {
      this.trail = this.g.querySelector('.gt');
      this.go = 0;
    }
    down(x, y) {
      this.last = [x, y];
      this.on = 1;
    }
    up() {
      this.on = 0;
    }
    move(x, y) {
      if (!this.on) return;
      const m = Math.min(60, Math.hypot(x - this.last[0], (y - this.last[1]) * 0.6));
      this.last = [x, y];
      this.go += m;
      this.u = clamp(this.go / (this.o.d || 620));
      if (this.go - (this.tk || 0) > 90) {
        this.tk = this.go;
        this.v.still || puff(1500, 0.05, 0.05);
      }
    }
    key(dt) {
      this.u = Math.min(1, this.u + dt / 1.5);
      this.go = this.u * (this.o.d || 620);
    }
    help(dt) {
      this.key(dt);
    }
    show(dt) {
      this.t += dt;
      arcTo(this.trail, this.u);
      const [x, y] = this.at,
        s = Math.sin(this.t * 6);
      this.hand(x + s * 48, y - 6 + 9 * s * s, this.on ? 0 : 1);
    }
  },
  turn: class extends Act {
    // round and round
    constructor(v, o) {
      super(v, o);
      this.fast = 2.4;
    }
    draw() {
      const [x, y] = this.at,
        r = 46,
        d = `M${x} ${y - r}A${r} ${r} 0 1 1 ${x - r * 0.87} ${y - r * 0.5}`;
      return (
        LINE(d) +
        `<path class="gt" d="${d}" fill="none" stroke="${GOLDEN}" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100"/>` +
        head(x - r * 0.87 + 5, y - r * 0.5 - 7, -54) +
        tool(FINGER)
      );
    }
    made() {
      this.trail = this.g.querySelector('.gt');
      this.go = 0;
    }
    down(x, y) {
      this.last = [x, y];
      this.on = 1;
    }
    up() {
      this.on = 0;
    }
    move(x, y) {
      if (!this.on) return;
      this.go += Math.min(60, Math.hypot(x - this.last[0], y - this.last[1]));
      this.last = [x, y];
      this.u = clamp(this.go / (this.o.n * 300));
      if (this.go - (this.tk || 0) > 80) {
        this.tk = this.go;
        tone(1300, 0, 0.04, 0.025);
      }
    }
    key(dt) {
      this.u = Math.min(1, this.u + dt / 2);
      this.go = this.u * this.o.n * 300;
    }
    help(dt) {
      this.key(dt);
    }
    show(dt) {
      this.t += dt;
      arcTo(this.trail, this.u);
      const a = this.t * 3.4 - 1.57,
        [x, y] = this.at;
      this.hand(x + Math.cos(a) * 46, y + Math.sin(a) * 46, this.on ? 0 : 1);
    }
  },
  tap: class extends Act {
    // n times on one spot. Dots count along, unless the scene does it (dots: 0)
    draw() {
      const [x, y] = this.at,
        n = this.o.n;
      return (
        RING(x, y, 24) +
        (n > 1 && this.o.dots !== 0
          ? `<g transform="translate(${x} ${Math.max(16, y + (this.o.py ?? -44))})">${A.N(n, (i) => `<circle class="gpip" cx="${(i - (n - 1) / 2) * 20}" r="6.5" fill="#fff6dc" stroke="${DEEP}" stroke-width="2.4"/>`)}</g>`
          : '') +
        tool(FINGER)
      );
    }
    made() {
      this.k = 0;
      this.arc = this.g.querySelector('.ga');
      this.pip = [...this.g.querySelectorAll('.gpip')];
    }
    down() {
      if (this.k >= this.o.n) return;
      this.k++;
      this.u = this.k / this.o.n;
      this.pip.forEach((e, i) => e.setAttribute('fill', i < this.k ? GOLDEN : '#fff6dc'));
      arcTo(this.arc, this.u);
      this.v.still || sfx.tap();
    }
    key(dt, first) {
      if (first) this.down();
    }
    help(dt) {
      this.t2 = (this.t2 || 0) + dt;
      if (this.t2 > 0.5) {
        this.t2 = 0;
        this.down();
      }
    }
    show(dt) {
      this.t += dt;
      const s = 0.5 + 0.5 * Math.sin(this.t * 6),
        [x, y] = this.at;
      this.hand(x + 6 * s, y + 8 * s, this.u < 1 ? 1 : 0);
    }
  },
  seq: class extends Act {
    // several spots, one after another. seen: the next one is pointed out. any: in any order
    draw() {
      return this.at.map(([x, y]) => RING(x, y, 27)).join('') + tool(FINGER);
    }
    made() {
      this.k = 0;
      this.r = [...this.g.querySelectorAll('.gr')];
      this.had = new Set();
      this.cur = 0;
    }
    ok(i) {
      const rest = this.at.map((_, j) => j).filter((j) => !this.had.has(j));
      if (this.o.any) return rest.includes(i);
      const [a, b] = this.at[this.k];
      return this.at[i][0] === a && this.at[i][1] === b;
    }
    hit(i) {
      if (this.k >= this.at.length) return;
      if (!this.ok(i)) {
        if (!this.o.any && !this.o.seen) {
          this.v.oops(this.o.no?.[this.k] || 'Not yet.');
          this.point = 1;
        }
        return;
      }
      const j = this.o.any ? i : this.k;
      this.had.add(j);
      this.k++;
      this.point = 0;
      this.u = this.k / this.at.length;
      arcTo(this.r[j].querySelector('.ga'), 1);
      this.r[j].classList.add('ok');
      this.v.still || sfx.cup();
    }
    down(x, y) {
      const [d, i] = near(this.at, x, y);
      if (d < 74) this.hit(i);
    }
    next() {
      return this.o.any ? this.at.findIndex((_, i) => !this.had.has(i)) : this.k;
    }
    key(dt, first, k) {
      if (!first) return;
      if (/Left|Up/.test(k)) this.cur = (this.cur + this.at.length - 1) % this.at.length;
      else if (/Right|Down/.test(k)) this.cur = (this.cur + 1) % this.at.length;
      else this.hit(this.cur);
      this.r.forEach((e, i) => e.classList.toggle('cur', i === this.cur));
    }
    help(dt) {
      this.t2 = (this.t2 || 0) + dt;
      if (this.t2 > 0.7) {
        this.t2 = 0;
        this.hit(this.next());
      }
    }
    show(dt) {
      this.t += dt;
      const n = this.next(),
        P = this.at[n];
      this.r.forEach((e, i) => {
        e.style.display = this.o.seen && i !== n ? 'none' : '';
      });
      if (!P || this.u >= 1 || !(this.o.seen || this.o.any || this.point)) return this.hand(0, 0, 0);
      const s = 0.5 + 0.5 * Math.sin(this.t * 5);
      this.hand(P[0] + 6 * s, P[1] + 8 * s);
    }
  },
  pick: class extends Act {
    // a choice
    draw() {
      const o = this.o;
      return (
        this.at
          .map(
            ([x, y], i) =>
              (o.hands
                ? `<g transform="translate(${x} ${y - 22}) scale(${i ? -1.15 : 1.15} 1.150)">${PALM}</g><g transform="translate(${x} ${y - 128})"><rect x="-34" y="-17" width="68" height="26" rx="6" fill="#fffaf0" stroke="${DEEP}" stroke-width="2"/><text y="2" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="17" fill="#3a2415">${i ? 'right' : 'left'}</text></g>`
                : '') + RING(x, y, o.hands ? 44 : 30),
          )
          .join('') + tool(FINGER)
      );
    }
    made() {
      this.r = [...this.g.querySelectorAll('.gr')];
      this.cur = 0;
      if (!this.o.hands)
        this.v.over = (g) => {
          g('ring', { x: 0, s: 1 });
          g.o('ring', 0);
          this.at.forEach((_, k) => g('c' + k, { o: 1 }));
        };
    }
    choose(i) {
      if (this.u) return;
      this.u = 1;
      this.v.over = null;
      const r = this.v.f.g.el('ring');
      r?.setAttribute('opacity', 1);
      this.o.then?.(this.v, i);
      sfx.cup();
    }
    down(x, y) {
      const [d, i] = near(this.at, x, y);
      if (d < 80) this.choose(i);
    }
    key(dt, first, k) {
      if (!first) return;
      const n = this.at.length;
      if (/Left|Up/.test(k)) this.cur = (this.cur + n - 1) % n;
      else if (/Right|Down/.test(k)) this.cur = (this.cur + 1) % n;
      else return this.choose(this.cur);
      this.r.forEach((e, i) => e.classList.toggle('cur', i === this.cur));
    }
    help() {
      this.choose(this.o.hands ? 1 : 0);
    }
    show(dt) {
      this.t += dt;
      const n = this.at.length,
        i = Math.floor(this.t / 0.8) % n,
        [x, y] = this.at[i],
        s = 0.5 + 0.5 * Math.sin(this.t * 7.85);
      this.hand(x + 6 * s, y + 8 * s);
    }
  },
  wait: class extends Act {
    // hands off
    draw() {
      const [x, y] = this.o.at || [430, 246];
      return `<g transform="translate(${x} ${y})"><circle r="36" fill="#fffaf0" stroke="${DEEP}" stroke-width="2.2"/><g transform="translate(-2 6) scale(.4)">${PALM}</g><circle class="ga" r="36" fill="none" stroke="${GOLDEN}" stroke-width="7" stroke-linecap="round" transform="rotate(-90)" pathLength="100" stroke-dasharray="0 100"/></g>`;
    }
    made() {
      this.arc = this.g.querySelector('.ga');
      this.fast = 20;
      this.stop = 0;
    }
    down() {
      this.stop = 0.7;
      this.v.oops(this.o.no || 'Not yet.');
    }
    tick(dt) {
      if ((this.stop -= dt) > 0) return;
      this.u = Math.min(1, this.u + dt / this.o.s);
      this.c = (this.c || 0) + dt;
      if (this.c > 0.75) {
        this.c = 0;
        tone((this.b = this.b === 1100 ? 900 : 1100), 0, 0.03, 0.03);
      }
    }
    show() {
      arcTo(this.arc, this.u);
    }
  },
  say: class extends Act {
    // put the parts of the phrase in order. The phrase is on the card
    constructor(v, o) {
      super(v, o);
      this.fast = 1;
      this.rest = calm ? 0.5 : 0.9;
      const w = o.w,
        parts = pieces(w);
      this.L = parts;
      this.k = 0;
      let R = parts.map((t, i) => i);
      const r = rng(hash(v.d.iso + w));
      if (R.length > 1)
        do
          R = R.map((x) => [r(), x])
            .sort((a, b) => a[0] - b[0])
            .map((x) => x[1]);
        while (R.every((x, i) => x === i));
      this.R = R;
    }
    made() {
      const e = $('#gt');
      e.innerHTML = `<p class="gph" lang="${esc(this.v.c.lang || '')}">${this.L.map((t) => `<span>${esc(t)}</span>`).join(this.L.gap)}</p><div class="gtiles">${this.R.map((i) => `<button data-i="${i}">${esc(this.L[i])}</button>`).join('')}</div>`;
      e.hidden = false;
      this.b = [...e.querySelectorAll('button')];
      this.s = [...e.querySelectorAll('.gph span')];
      e.onclick = (ev) => {
        const b = ev.target.closest('button');
        if (b && !b.disabled) this.hit(b);
      };
    }
    hit(b) {
      if (this.k >= this.L.length) return;
      const i = +b.dataset.i;
      if (this.L[i] !== this.L[this.k]) {
        b.classList.remove('no');
        void b.offsetWidth;
        b.classList.add('no');
        return this.v.oops('Almost. Follow the words above.');
      }
      b.disabled = true;
      this.s[this.k].className = 'on';
      tone([392, 440, 494, 523, 587, 659, 698, 784][this.k % 8], 0, 0.18, 0.08, 'triangle');
      if (++this.k === this.L.length) {
        this.u = 1;
        speak(this.o.w, this.v.c.lang || '');
      }
    }
    help(dt) {
      this.t2 = (this.t2 || 0) + dt;
      if (this.t2 > 0.4) {
        this.t2 = 0;
        const b = this.b.find((x) => !x.disabled && this.L[+x.dataset.i] === this.L[this.k]);
        if (b) this.hit(b);
      }
    }
  },
};
// the parts of a phrase: its words, or for a single word its beats
const VOW = 'aeiouyàáâãäåæèéêëìíîïòóôõöøùúûüýāēīōūăąęįųőűœɛɔəıěůạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ',
  BEAT = new RegExp(`[^${VOW}]*[${VOW}]+(?:[^${VOW}]+$|[^${VOW}](?=[^${VOW}]))?`, 'gi');
const PART = {
  こんにちは: 'こん|にち|は',
  ありがとうございます: 'ありがとう|ござい|ます',
  お会計お願いします: 'お会計|お願い|します',
  コーヒーをください: 'コーヒー|を|ください',
  レイコー: 'レイ|コー',
  你好: '你|好',
  谢谢: '谢|谢',
  謝謝: '謝|謝',
  一杯咖啡: '一杯|咖啡',
  买单: '买|单',
  買單: '買|單',
  감사합니다: '감사|합니다',
  안녕하세요: '안녕|하세요',
  안녕하십니까: '안녕|하십니까',
};
function pieces(w) {
  if (PART[w]) {
    const L = PART[w].split('|');
    L.gap = '';
    return L;
  }
  const W = w.trim().split(/\s+/);
  let L = W,
    gap = ' ';
  if (W.length === 1) {
    const B = /^[\p{Script=Latin}\p{M}'’ʼ:-]+[.?!]?$/u.test(w) ? w.match(BEAT) : null;
    if (B && B.length > 1 && B.length < 9 && B.join('') === w) {
      L = B;
      gap = '';
    }
  }
  while (L.length > 7) {
    const i = L.findIndex(
      (_, j) =>
        j < L.length - 1 &&
        L[j].length + L[j + 1].length === Math.min(...L.slice(0, -1).map((x, z) => x.length + L[z + 1].length)),
    );
    L = [...L.slice(0, i), L[i] + ' ' + L[i + 1], ...L.slice(i + 2)];
  }
  L.gap = gap;
  return L;
}

// ================= the screen =================
const S24 =
  'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
const ICON = {
  drag: '<circle cx="4.5" cy="12" r="2" fill="currentColor"/><path d="M9 12h11M15 7l5 5-5 5"/>',
  hold: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.6" fill="currentColor"/>',
  fill: '<path d="M5 6h14l-2 14H7zM6 13h12M12 1v3"/>',
  shake: '<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>',
  turn: '<path d="M19.5 9A8 8 0 1020 14M20 3.5V9h-5.5"/>',
  tap: '<path d="M9 21l-3.5-6c-.8-1.5 1-2.6 2-1.4L9 15V6a1.7 1.7 0 013.4 0v5l5 1c1.3.3 2 1.2 1.8 2.5L18 21zM5 6a6 6 0 0111.5-1"/>',
  seq: '<circle cx="5" cy="12" r="2.6" fill="currentColor"/><circle cx="12" cy="12" r="2.6"/><circle cx="19" cy="12" r="2.6"/>',
  pick: '<circle cx="6.5" cy="12" r="4"/><circle cx="17.5" cy="12" r="4"/><path d="M4.8 12l1.3 1.3 2.2-2.6"/>',
  wait: '<path d="M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9s8 4 8 9"/>',
  say: '<path d="M4 5h16v11h-8l-5 4v-4H4z"/>',
};
const HOW = {
  drag: 'Drag along the arrow',
  hold: 'Press and hold the ring',
  fill: 'Press and hold, let go at the line',
  shake: 'Swipe quickly from side to side',
  turn: 'Draw circles',
  tap: 'Tap the ring',
  seq: 'Tap the rings',
  pick: 'Tap your choice',
  wait: 'Do not touch the picture',
  say: 'Tap the parts in the right order',
};
const NICE = [
    'Just right.',
    'Your host smiles.',
    'That is how it is done here.',
    'Well done.',
    'You fit right in.',
    'Lovely manners.',
    'The house is pleased.',
    'Nicely done.',
  ],
  LEARNT = ['Now you know.', 'You learn fast.', 'Next time it will be easy.', 'Nobody minds. You are learning.'];
const CUP = '<path d="M3 6h15l-1.7 11a3.5 3.5 0 01-3.5 3H8.2a3.5 3.5 0 01-3.5-3z"/>';
const cupsHtml = (n) =>
  `<ol class="gsteps" aria-hidden="true">${A.N(n, (i) => `<li><svg viewBox="0 0 26 24"><defs><clipPath id="gc${i}">${CUP}</clipPath></defs><g fill="#fffaf0">${CUP}</g><g clip-path="url(#gc${i})"><rect class="gf" x="0" y="5" width="22" height="18" fill="#6b3a1c"/><rect class="gf" x="0" y="5" width="22" height="2.6" fill="#c98a4a"/></g><g fill="none" stroke="#3a2415" stroke-width="1.8" stroke-linejoin="round">${CUP}<path d="M18 9h2a3 3 0 010 6h-2.6"/></g></svg></li>`)}</ol>`;
export const screen = (d, bar) =>
  `${bar}<section class="gst fade"><div class="gwood"><div class="gview" id="gv" tabindex="0" role="application" aria-label="The scene. Hold the space bar or an arrow key to act."><div class="gpic"></div><svg class="gd" viewBox="0 0 480 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg><p class="gsay" id="gs" role="status"></p></div>${Signs.hasBorder(d.iso) ? `<svg class="gedge" viewBox="0 0 960 24" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${Signs.strip(d.iso, 960, 24)}</svg>` : ''}</div><section class="gcard" id="gcard"></section></section>`;

let V = null;
export const visit = () => V;
export const end = () => {
  V?.stop();
  V = null;
};
export async function open(X) {
  // X: d, toast, earn, go, narrow
  end();
  const c = await A.cast(X.d);
  store.me ??= Math.floor(Math.random() * LOOKS.length);
  V = new Visit(X, c);
  return () => V.invite();
}
class Visit {
  constructor(X, c) {
    this.X = X;
    this.d = X.d;
    this.c0 = c;
    this.c = withMe(c, traveller());
    this.L = plan(X.d, c);
    this.k = 1;
    this.p = 0;
    this.i = -1;
    this.keys = new Set();
  }
  stop() {
    this.dead = 1;
    cancelAnimationFrame(this.raf);
    removeEventListener('keydown', this.kd);
    removeEventListener('keyup', this.ku);
    hush();
  }
  start() {
    this.view = $('#gv');
    this.pic = $('.gpic');
    this.gd = $('.gd');
    const at = (e) => {
      const m = this.gd.getScreenCTM();
      return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d];
    };
    this.view.onpointerdown = (e) => {
      if (e.button) return;
      if (this.K) {
        try {
          this.view.setPointerCapture(e.pointerId);
        } catch {
          // a pointer made by a script
        }
        this.id = e.pointerId;
        this.hot = 1;
        this.K.idle = 0;
        this.K.down(...at(e));
      }
    };
    this.view.onpointermove = (e) => {
      if (e.pointerId === this.id && this.hot) {
        this.K?.move(...at(e));
        if (this.K) this.K.idle = 0;
      }
    };
    this.view.onpointerup = this.view.onpointercancel = (e) => {
      if (e.pointerId === this.id) {
        this.hot = 0;
        this.K?.up();
      }
    };
    this.kd = (e) => {
      if (!this.view.isConnected || e.target.closest?.('button,a,input') || !/^( |Enter|Arrow)/.test(e.key)) return;
      if (this.K) {
        e.preventDefault();
        this.K.idle = 0;
        if (e.repeat) return;
        this.keys.add(e.key);
        this.K.key(0, 1, e.key);
        if (this.K instanceof KIND.wait) this.K.down();
      }
    };
    this.ku = (e) => {
      this.keys.delete(e.key);
      if (this.K instanceof KIND.fill) this.K.up();
    };
    addEventListener('keydown', this.kd);
    addEventListener('keyup', this.ku);
    this.t = performance.now();
    const loop = (t) => {
      if (this.dead) return;
      if (!this.view.isConnected) return this.stop();
      const dt = Math.min(0.05, Math.max(0.001, (t - this.t) / 1000)) * this.k;
      this.t = t;
      if (this.keys.size && this.K && !(this.K instanceof KIND.wait)) this.K.key(dt, 0, [...this.keys][0]);
      this.now?.(dt);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }
  each(f) {
    return new Promise((res) => {
      this.now = (dt) => {
        if (f(dt)) {
          this.now = null;
          res();
        }
      };
    });
  }
  glide(to, s) {
    const a = this.p,
      D = Math.max(0.01, calm ? 0.2 : s);
    let u = 0;
    return this.each((dt) => {
      u = Math.min(1, u + dt / D);
      this.set(lerp(a, to, u));
      return u >= 1;
    });
  }
  set(p) {
    this.p = p;
    this.f(p);
    this.over?.(this.f.g);
  }
  mount(s, p = 0) {
    // sets the scene s
    const { u, ...o } = s.o,
      a = A.acts()[s.act] || A.acts().talk;
    if (u % 2 && !o.bg && (!a.bg || a.bg === 'cafe' || a.bg === 'home')) o.bg = a.bg === 'cafe' ? 'home' : 'cafe';
    const c = s.k === 'wedding' ? this.c0 : this.c;
    this.over = null;
    this.pic.innerHTML = A.scene(s.act, c, o);
    this.svg = this.pic.firstChild;
    this.f = A.bind(this.svg, c, o);
    this.T = a.t || 5;
    this.set(p);
    this.pic.classList.remove('in');
    void this.pic.offsetWidth;
    this.pic.classList.add('in');
  }
  // ---- the invitation
  invite() {
    this.start();
    this.mount({ k: 'greet', act: 'greet', o: {} }, 0.86);
    const old = store.guest?.[this.d.iso],
      card = $('#gcard');
    const draw = () => {
      card.innerHTML = `<div class="gin"><small class="gk">${old != null ? `Welcome back. Last time: ${old} of 100` : 'You are invited'}</small><h1>Coffee in ${esc(this.d.name)}</h1><p>${this.L.length} small customs, from the door to the last cup. A friend tells you what to do. Then it is your turn.</p><h2>Who are you?</h2><div class="gwho">${LOOKS.map((_, i) => `<button data-i="${i}" aria-pressed="${i === store.me}" aria-label="Traveller ${i + 1}">${bust(traveller(i))}</button>`).join('')}</div><button class="cta" id="ggo"><span>Knock on the door</span></button></div>`;
    };
    draw();
    card.onclick = (e) => {
      const b = e.target.closest('.gwho button');
      if (b) {
        store.me = +b.dataset.i;
        save();
        sfx.tap();
        this.c = withMe(this.c0, traveller());
        $$('.gwho button', card).forEach((x) => x.setAttribute('aria-pressed', x === b));
        this.mount({ k: 'greet', act: 'greet', o: {} }, 0.86);
        this.pic.classList.remove('in');
        return;
      }
      if (e.target.closest('#ggo')) {
        [0, 0.16, 0.32].forEach((t) => {
          puff(190, 0.07, 0.7, 1.4, t);
          tone(130, t, 0.08, 0.16);
        });
        this.play();
      }
    };
  }
  async play() {
    const card = $('#gcard'),
      L = this.L,
      friend = this.c0.folk()[3] || this.c0.P[0];
    card.onclick = null;
    this.marks = [];
    card.innerHTML = `<header class="ghd">${cupsHtml(L.length)}<b id="gn"></b></header><div class="gtell"><span class="gfr">${bust(friend)}</span><div><small class="gk">Your friend says</small><h2 id="gt1"></h2></div></div><p class="gtx" id="gt2"></p><div class="gdo" id="gdo"><span class="gic"></span><div><b></b><small></small></div></div><div id="gt" hidden></div><div class="gfoot"><div class="gend" id="ge"></div><button class="gshow" id="gsh">Show me</button></div>`;
    $('#gsh').onclick = () => {
      if (this.K) this.K.helped = 1;
    };
    for (let i = 0; i < L.length; i++) {
      this.i = i;
      await this.step(L[i], i);
      if (this.dead) return;
    }
    this.finish();
  }
  tell(kind, text) {
    const e = $('#gdo');
    if (!e) return;
    e.classList.toggle('off', !kind);
    if (!kind) return;
    $('.gic', e).innerHTML = `<svg ${S24}>${ICON[kind]}</svg>`;
    $('b', e).textContent = text;
    $('small', e).textContent = HOW[kind];
    e.classList.remove('new');
    void e.offsetWidth;
    e.classList.add('new');
  }
  line(t, c = '') {
    const e = $('#gs');
    if (!e) return;
    e.textContent = t;
    e.className = 'gsay on ' + c;
    clearTimeout(this.lt);
    this.lt = setTimeout(() => e.classList.remove('on'), 2600 / Math.max(1, this.k));
  }
  note(t) {
    this.line(t);
  }
  oops(t) {
    this.miss++;
    this.line(t, 'no');
    if (!this.still) {
      tone(300, 0, 0.16, 0.07, 'triangle');
      tone(247, 0.09, 0.2, 0.06, 'triangle');
    }
  }
  async step(s, i) {
    const X = actions(s, this.c),
      n = this.L.length;
    this.still = PLAY[s.k][2] === 'still';
    this.miss = 0;
    hush();
    $$('.gsteps li').forEach((e, j) => e.classList.toggle('on', j === i));
    $('#gn').textContent = `${i + 1} of ${n}`;
    $('#gt1').textContent = s.n;
    $('#gt2').textContent = s.t;
    $('#ge').innerHTML = '';
    $('#gt').hidden = true;
    $('#gt').innerHTML = '';
    $('#gcard').scrollTop = 0;
    $('#gs').classList.remove('on');
    this.tell(X[0][0], X[0][3]);
    this.mount(s);
    if (this.view.contains(document.activeElement) || document.activeElement === document.body)
      this.view.focus({ preventScroll: true });
    for (const [kind, p0, p1, text, o = {}] of X) {
      this.tell(kind, text);
      if (p0 > this.p + 0.002) await this.glide(p0, (p0 - this.p) * this.T * 0.8);
      await this.act(kind, p0, p1, o);
      if (this.dead) return;
    }
    this.tell(null);
    if (this.p < 1) await this.glide(1, (1 - this.p) * this.T * 0.8);
    this.marks[i] = this.miss ? 0 : 1;
    const li = $$('.gsteps li')[i];
    li?.classList.add('ok');
    hush();
    const last = i === n - 1;
    $('#ge').innerHTML =
      `<p>${this.still ? 'Nothing needs to be said.' : this.miss ? LEARNT[(i + hash(this.d.iso)) % LEARNT.length] : NICE[(i * 3 + hash(this.d.iso)) % NICE.length]}</p><button class="btn go" id="gnx">${last ? 'Say goodbye' : 'Next'}</button>`;
    if (!this.still) sfx.cup();
    await new Promise((res) => {
      const b = $('#gnx'),
        f = () => {
          removeEventListener('keydown', key);
          res();
        },
        key = (e) => {
          if (!b.isConnected) return removeEventListener('keydown', key);
          if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest?.('button,a')) {
            e.preventDefault();
            f();
          }
        };
      b.onclick = f;
      setTimeout(() => addEventListener('keydown', key), 250);
      if (this.auto) setTimeout(f, 40);
    });
  }
  act(kind, p0, p1, o) {
    const K = (this.K = new KIND[kind](this, o)),
      T = this.T,
      sh = $('#gsh');
    this.gd.innerHTML = K.draw();
    this.gd.classList.add('on');
    K.put(this.gd);
    this.kind = kind;
    let shown = 0,
      rest = K.rest || 0;
    this.view.classList.toggle('grab', kind === 'drag');
    this.id = null;
    this.hot = 0;
    sh.classList.remove('on');
    const cap = K.fast / Math.max(0.05, T * (p1 - p0));
    return this.each((dt) => {
      K.idle += dt;
      if (K.idle > 7) sh.classList.add('on');
      if (K.helped) K.help(dt);
      K.tick(dt);
      K.show(dt);
      const own = K.p?.();
      if (own != null) {
        this.set(lerp(p0, p1, own));
        return false;
      }
      const e = K.u - shown;
      shown = Math.abs(e) < 0.002 ? K.u : shown + clamp(e * Math.min(1, dt * 14), -cap * dt, cap * dt);
      if (!K.p) this.set(lerp(p0, p1, shown));
      if (K.u < 1 || (!K.p && shown < 0.995)) return false;
      if ((rest -= dt) > 0) return false;
      this.K = null;
      this.gd.innerHTML = '';
      this.gd.classList.remove('on');
      $('#gt').hidden = true;
      sh.classList.remove('on');
      level('pour', 0);
      level('boil', 0);
      return true;
    });
  }
  finish() {
    const n = this.L.length,
      ok = this.marks.filter(Boolean).length,
      v = Math.round(60 + (40 * ok) / n),
      G = (store.guest ||= {}),
      first = G[this.d.iso] == null,
      best = G[this.d.iso] || 0;
    G[this.d.iso] = Math.max(best, v);
    if (first) store.xp += 10;
    save();
    const [h, t] =
        ok === n
          ? ['The perfect guest', 'Not one slip. They will ask you to come again.']
          : ok >= n * 0.7
            ? ['A welcome guest', 'You felt at home, and so did they.']
            : ['A guest who learns', 'You asked, you tried, and nobody minded.'],
      card = $('#gcard');
    this.mount({ k: 'farewell', act: 'farewell', o: {} });
    let u = 0;
    this.each((dt) => {
      u = (u + dt / 6) % 1.15;
      this.set(Math.min(1, u));
      return false;
    });
    this.view.classList.remove('grab');
    card.innerHTML = `<div class="gres"><small class="gk">${esc(this.d.name)}</small><h1>${h}</h1><p>${t}</p><div class="gman"><b>${v}</b><span>manners, of 100${!first && v > best ? '. Your best here so far' : !first ? `. Your best here: ${Math.max(best, v)}` : ''}</span></div><ul>${this.L.map((s, i) => `<li class="${this.marks[i] ? 'ok' : ''}"><svg ${S24}>${this.marks[i] ? '<path d="M4 12.5l5 5L20 6.5"/>' : '<path d="M5 12h14"/>'}</svg><span>${esc(s.n)}</span></li>`).join('')}</ul><div class="row"><button class="btn go" data-go="/${this.d.iso}/brew">Brew the local cup</button><button class="btn" id="gre">Visit again</button><button class="btn line" data-go="/${this.d.iso}/customs">All customs</button></div></div>`;
    card.scrollTop = 0;
    card.onclick = (e) => {
      if (e.target.closest('#gre')) {
        this.X.again();
      }
    };
    this.over1 = 1;
    setTimeout(() => {
      if (!this.dead) this.X.earn('word');
    }, 500);
  }
}
// for trying out drawings: one gesture with the first moment of each of its actions
export function preview(s, c0) {
  const c = withMe(c0, traveller()),
    X = actions(s, c);
  return X.map(([kind, p0, p1, text, o = {}]) => {
    const e = document.createElement('div');
    e.className = 'gview';
    e.innerHTML = `<div class="gpic">${A.scene(s.act, s.k === 'wedding' ? c0 : c, s.o)}</div><svg class="gd on" viewBox="0 0 480 300" preserveAspectRatio="xMidYMid slice"></svg>`;
    const f = A.bind(e.querySelector('.act'), c, s.o),
      v = { f, d: { iso: c.iso }, c, still: 1, note() {}, oops() {}, set() {} };
    f(p0);
    if (kind !== 'say') {
      const K = new KIND[kind](v, o),
        g = e.querySelector('.gd');
      g.innerHTML = K.draw();
      K.put(g);
      K.t = kind === 'drag' ? 0.9 : 0.3;
      K.show?.(0);
      if (v.over) v.over(f.g);
    }
    return [e, `${kind}: ${text}${kind === 'say' ? ` [${pieces(o.w).join('|')}]` : ''}`];
  });
}
