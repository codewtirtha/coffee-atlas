// Every way to make a drink, as the steps the player goes through: brew it, prepare the glass,
// pour, finish it, and serve it the way it is done there. What goes into a drink comes from its
// researched instruction (field o in data/research).
import { VNAME } from './cups.js';

const scoop = (g, say) => [
    'scoop',
    { target: g, title: 'Measure the coffee', say: say || `Hold to spoon in about ${g} g. Let go in the marked zone.` },
  ],
  pour = (ml, o = {}) => [
    'pour',
    { target: ml, title: 'Pour the water', say: `Hold to pour about ${ml} ml. Let go in the marked zone.`, ...o },
  ];
const serve = (o = {}) => ['serve', { n: 1, title: 'Serve', say: 'Hold to pour. Let go in the marked zone.', ...o }];
export const RITES = {
  jebena: {
    v: 'jebena',
    cup: 'finjan',
    steps: [
      ['roast', { lo: 0.6, hi: 0.78, title: 'Roast the green beans' }],
      ['pound', { title: 'Pound the beans' }],
      [
        'foam',
        {
          times: 1,
          show: 'jebena',
          title: 'Boil it in the jebena',
          say: 'Hold to keep the pot on the coals. Lift it off when the coffee climbs the neck.',
        },
      ],
      serve({
        n: 3,
        high: true,
        title: 'Pour three rounds',
        say: 'Hold to pour each small cup, and let go in the marked zone. Pour from high, so the grounds stay in the pot.',
      }),
    ],
  },
  cezve: {
    v: 'cezve',
    cup: 'finjan',
    steps: [
      pour(70),
      scoop(7),
      [
        'stir',
        { turns: 5, title: 'Stir it once', say: 'Drag in circles to stir the coffee in. After this it is left alone.' },
      ],
      [
        'foam',
        {
          times: 2,
          title: 'Raise the foam',
          say: 'Hold to heat. Lift off when the foam nears the rim, then do it again.',
        },
      ],
      serve({
        title: 'Pour with the foam',
        say: 'Hold to pour slowly, so the foam comes along. Let go in the marked zone.',
      }),
    ],
  },
  dallah: {
    v: 'dallah',
    cup: 'finjan',
    steps: [
      ['roast', { lo: 0.3, hi: 0.46, title: 'Roast it light' }],
      ['pound', { title: 'Pound beans and spice' }],
      [
        'foam',
        { times: 1, show: 'dallah', title: 'Boil and rest', say: 'Hold to simmer. Lift the pot before it boils over.' },
      ],
      serve({ n: 3, title: 'Pour for the guests', say: 'Hold to pour each small cup. Let go in the marked zone.' }),
    ],
  },
  phin: {
    v: 'phin',
    cup: 'glass',
    steps: [
      scoop(20),
      ['press', { tamp: true, title: 'Press the grounds', say: 'Drag down gently to seat the metal press.' }],
      pour(90, { bed: true }),
      [
        'wait',
        {
          look: 'drip',
          lo: 0.62,
          hi: 0.8,
          secs: 390,
          title: 'Wait for the drip',
          say: 'Slow drops are good. Tap when 4 to 5 minutes have passed.',
        },
      ],
    ],
  },
  moka: {
    v: 'moka',
    cup: 'demitasse',
    steps: [
      pour(150, { title: 'Fill the base', say: 'Hold to fill the base up to the valve, no higher.' }),
      scoop(16, 'Hold to fill the basket. Level it, and do not press it down.'),
      [
        'wait',
        {
          look: 'moka',
          lo: 0.66,
          hi: 0.82,
          secs: 260,
          title: 'Listen for the gurgle',
          say: 'Tap to take it off the heat just as it starts to sputter.',
        },
      ],
      serve(),
    ],
  },
  espresso: {
    v: 'espresso',
    cup: null,
    steps: [
      scoop(18),
      ['press', { tamp: true, title: 'Tamp', say: 'Drag down, level and steady.' }],
      [
        'wait',
        {
          look: 'shot',
          lo: 0.6,
          hi: 0.76,
          secs: 42,
          title: 'Pull the shot',
          say: 'Tap to stop between 25 and 32 seconds, while it runs like honey.',
        },
      ],
    ],
  },
  sock: {
    v: 'sock',
    cup: 'mug',
    steps: [
      scoop(22),
      pour(280, {
        bed: true,
        circle: true,
        title: 'Pour through the cloth',
        say: 'Hold, and move in slow circles to wet all the coffee.',
      }),
      [
        'wait',
        {
          look: 'drip',
          lo: 0.66,
          hi: 0.84,
          secs: 240,
          title: 'Let it run through',
          say: 'Tap when the cloth has nearly drained.',
        },
      ],
      serve(),
    ],
  },
  pull: {
    v: 'sock',
    cup: 'mug',
    steps: [
      scoop(24),
      pour(260, {
        bed: true,
        circle: true,
        title: 'Pour through the sock',
        say: 'Hold, and move in slow circles to wet all the coffee.',
      }),
      [
        'pull',
        {
          title: 'Pull it',
          say: 'Hold to raise the jug and keep the stream over the moving cup. Higher makes more froth.',
        },
      ],
      serve(),
    ],
  },
  kaapi: {
    v: 'kaapi',
    cup: null,
    steps: [
      scoop(20),
      pour(120, { bed: true }),
      [
        'wait',
        {
          look: 'drip',
          lo: 0.68,
          hi: 0.86,
          secs: 1200,
          title: 'Wait for the decoction',
          say: 'Tap once 15 minutes have passed.',
        },
      ],
      [
        'pull',
        {
          cup: 'davara',
          title: 'Cool it by the yard',
          say: 'Hold to raise the tumbler and keep the stream over the moving davara.',
        },
      ],
    ],
  },
  pour: {
    v: 'v60',
    cup: 'mug',
    steps: [
      ['grind', { title: 'Grind', say: 'Drag in steady circles to turn the crank.' }],
      scoop(18),
      pour(40, {
        bed: true,
        circle: true,
        title: 'Let it bloom',
        say: 'Hold for a small first pour. The coffee swells as gas escapes.',
      }),
      pour(270, {
        bed: true,
        circle: true,
        title: 'Pour in circles',
        say: 'Hold, and move in slow circles from the centre outwards.',
      }),
      serve(),
    ],
  },
  press: {
    v: 'press',
    cup: 'mug',
    steps: [
      scoop(30),
      pour(480, { title: 'Fill the press' }),
      [
        'wait',
        {
          look: 'steep',
          lo: 0.62,
          hi: 0.78,
          secs: 330,
          title: 'Let it steep',
          say: 'Tap when about four minutes are up.',
        },
      ],
      ['press', { title: 'Press the plunger', say: 'Drag down slowly. Rushing it stirs up the grit.' }],
      serve(),
    ],
  },
  pot: {
    v: 'olla',
    cup: 'claycup',
    steps: [
      pour(420, { title: 'Fill the pot' }),
      scoop(32),
      [
        'foam',
        {
          times: 2,
          title: 'Bring it up',
          say: 'Hold to heat. Lift the pot before it boils over, then do it once more.',
        },
      ],
      [
        'wait',
        {
          look: 'settle',
          lo: 0.6,
          hi: 0.8,
          secs: 300,
          title: 'Let the grounds settle',
          say: 'Tap when the coffee on top has cleared.',
        },
      ],
      serve(),
    ],
  },
  siphon: {
    v: 'siphon',
    cup: 'demitasse',
    steps: [
      ['grind', { title: 'Grind', say: 'Drag in steady circles to turn the crank.' }],
      [
        'wait',
        {
          look: 'rise',
          lo: 0.7,
          hi: 0.88,
          secs: 150,
          title: 'Watch the water climb',
          say: 'Tap when nearly all of it has risen to the top.',
        },
      ],
      ['stir', { turns: 4, title: 'Stir with the paddle', say: 'Drag in circles. A few turns are enough.' }],
      [
        'wait',
        {
          look: 'fall',
          lo: 0.58,
          hi: 0.76,
          secs: 95,
          title: 'Kill the flame',
          say: 'Tap after about a minute, and the coffee is drawn back down.',
        },
      ],
      serve(),
    ],
  },
  touba: {
    v: 'sock',
    cup: 'finjan',
    steps: [
      ['roast', { lo: 0.72, hi: 0.88, title: 'Roast beans and pepper' }],
      ['pound', { title: 'Pound them together' }],
      pour(260, {
        bed: true,
        circle: true,
        title: 'Pour through the cloth',
        say: 'Hold, and move in slow circles to wet all the coffee.',
      }),
      [
        'pull',
        { title: 'Pour it back and forth', say: 'Hold to raise the jug and keep the stream over the moving cup.' },
      ],
      serve({ n: 2 }),
    ],
  },
  shake: {
    v: 'mug',
    cup: null,
    steps: [
      scoop(4),
      pour(25, { title: 'Just a splash of water', say: 'Hold for a very small pour, about 25 ml.' }),
      [
        'stir',
        {
          turns: 14,
          fast: true,
          whisk: true,
          title: 'Beat it',
          say: 'Drag in quick circles until it turns pale and thick.',
        },
      ],
      pour(200, { title: 'Top it up' }),
    ],
  },
  glass: {
    v: 'glass',
    cup: null,
    steps: [
      scoop(10),
      pour(180),
      ['stir', { turns: 4, title: 'Stir', say: 'Drag in circles to sink the crust.' }],
      [
        'wait',
        {
          look: 'settle',
          lo: 0.64,
          hi: 0.82,
          secs: 300,
          title: 'Let the grounds sink',
          say: 'Tap when the coffee has cleared. Do not drink the last mouthful.',
        },
      ],
    ],
  },
  drip: {
    v: 'colddrip',
    cup: 'glass',
    steps: [
      ['grind', { title: 'Grind', say: 'Drag in steady circles to turn the crank.' }],
      scoop(60),
      pour(500, {
        bed: true,
        title: 'Fill the bowl with iced water',
        say: 'Hold to pour about 500 ml of iced water into the top bowl.',
      }),
      [
        'wait',
        {
          look: 'drip',
          lo: 0.6,
          hi: 0.8,
          secs: 28800,
          title: 'One drop at a time',
          say: 'Tap when five to six hours have passed.',
        },
      ],
      serve({ title: 'Serve it cold' }),
    ],
  },
  cold: {
    v: 'server',
    cup: 'glass',
    steps: [
      ['grind', { title: 'Grind it coarse', say: 'Drag in steady circles to turn the crank.' }],
      scoop(70),
      pour(700, { title: 'Pour in cold water', say: 'Hold to pour about 700 ml. No heat is needed.' }),
      ['stir', { turns: 4, title: 'Wet all the grounds', say: 'Drag in slow circles until nothing is dry.' }],
      [
        'wait',
        {
          look: 'steep',
          lo: 0.56,
          hi: 0.82,
          secs: 79200,
          title: 'Leave it in the cold',
          say: 'Tap when 12 to 18 hours have passed.',
        },
      ],
      serve({ title: 'Strain and serve', say: 'Hold to pour it through a filter. Let go in the marked zone.' }),
    ],
  },
  // drinks without coffee, and coffee beans that are eaten
  simmer: {
    v: 'olla',
    cup: 'claycup',
    steps: [
      pour(420, { title: 'Fill the pot' }),
      scoop(30),
      [
        'foam',
        { times: 1, title: 'Bring it to a simmer', say: 'Hold to heat. Lift the pot just before it boils over.' },
      ],
      serve(),
    ],
  },
  mix: {
    v: 'server',
    cup: 'glass',
    steps: [
      scoop(20),
      pour(200),
      ['stir', { turns: 6, title: 'Stir it smooth', say: 'Drag in circles until it is all one colour.' }],
      serve(),
    ],
  },
  build: { v: 'server', cup: 'glass', steps: [] },
  fry: { v: 'pan', cup: null, steps: [['roast', { lo: 0.6, hi: 0.78, title: 'Fry the beans in butter', fry: 1 }]] },
  flip: {
    v: 'cuccumella',
    cup: 'demitasse',
    steps: [
      pour(200, { title: 'Fill the base' }),
      scoop(20),
      [
        'wait',
        {
          look: 'steam',
          lo: 0.72,
          hi: 0.9,
          secs: 420,
          title: 'Watch the small hole',
          say: 'Tap when steam comes out of the hole in the side.',
        },
      ],
      ['flip', { title: 'Flip it', say: 'Drag sideways in one move to turn the pot over.' }],
      [
        'wait',
        {
          look: 'fall',
          lo: 0.62,
          hi: 0.82,
          secs: 480,
          title: 'Let it filter',
          say: 'Tap when it has dripped through.',
        },
      ],
      serve(),
    ],
  },
};
// the instruments: plain name and what each one is for, used when the country's own list has no
// name for it
export const KIT = {
  pan: ['Roasting pan', 'Roasts the green beans over the fire.'],
  mortar: ['Mortar and pestle', 'Pounds the roasted beans.'],
  handmill: ['Hand mill', 'Grinds the beans just before brewing.'],
  spoon: ['Spoon', 'Measures and stirs.'],
  kettle: ['Kettle', 'Heats and pours the water.'],
  gooseneck: ['Pouring kettle', 'Its thin spout pours a slow, steady stream.'],
  whisk: ['Whisk', 'Beats coffee and sugar into foam.'],
  pitcher: ['Jug', 'Throws the coffee through the air to cool it and raise a froth.'],
  davara: ['Davara and tumbler', 'A bowl and a cup for cooling the coffee by pouring.'],
  jebena: ['Jebena', 'A clay pot with a round belly and a long neck.'],
  cezve: ['Long-handled pot', 'Boils very fine coffee slowly, until foam rises.'],
  dallah: ['Dallah', 'A tall pot with a beak-shaped spout.'],
  finjan: ['Small cups', 'No handles, and only part filled.'],
  demitasse: ['Small cup', 'Holds one short, strong coffee.'],
  mug: ['Cup', 'For the finished coffee.'],
  claycup: ['Clay cup', 'Keeps the coffee hot and adds an earthy smell.'],
  glass: ['Glass', 'Shows the layers and lets the grounds sink.'],
  phin: ['Phin', 'A small metal filter that sits on the glass.'],
  moka: ['Moka pot', 'Steam pushes the water up through the coffee.'],
  espresso: ['Espresso machine', 'Forces hot water through a packed bed of coffee.'],
  portafilter: ['Portafilter', 'Holds the packed coffee in the machine.'],
  sock: ['Cloth filter', 'A cotton bag that strains the coffee.'],
  kaapi: ['Steel filter', 'Two stacked cups that drip a strong decoction.'],
  v60: ['Paper filter cone', 'Drips clear coffee into the jug.'],
  press: ['French press', 'Steeps the coffee, then a mesh pushes the grounds down.'],
  olla: ['Cooking pot', 'Boils water and grounds together.'],
  siphon: ['Siphon', 'Vapour lifts the water, and cooling pulls the coffee back down.'],
  cuccumella: ['Flip pot', 'Boils at the bottom, then turns over to filter.'],
  colddrip: ['Cold drip tower', 'Iced water falls through the coffee one drop at a time.'],
  server: ['Glass jug', 'Steeps the coffee in cold water overnight.'],
};
const USE = { roast: 'pan', pound: 'mortar', grind: 'handmill', scoop: 'spoon' };
const small = (s) => (s ? s[0].toLowerCase() + s.slice(1) : s),
  SOLID = (o) => !!o && (o.v === 'none' || !!o.b),
  TINTS = {
    milk: '#fbf1dd',
    'coconut milk': '#fbf8ee',
    'young coconut juice': '#f4f1e4',
    'ginger ale': '#ecc987',
    'sparkling water': '#dcebee',
  };
const plain = (o) => /glass|mug|bowl|bottle|carafe/.exec(small(VNAME[o.v] || 'cup'))?.[0] || 'cup';
// how the pouring step reads for this drink: its own vessel, how many, how full
function serving(q, o, rite) {
  const n = o.n || q.n,
    few = o.f && o.f <= 0.45,
    part = few ? (o.f <= 0.28 ? 'a quarter' : o.f <= 0.38 ? 'a third' : 'less than half') : '';
  return [
    'serve',
    {
      ...q,
      n,
      title:
        q.title !== 'Serve' && !(few && rite === 'dallah')
          ? q.title
          : few
            ? `Pour ${part} of a cup`
            : n > 1
              ? 'Fill the cups'
              : `Fill the ${plain(o)}`,
      say: few
        ? `Fill ${n > 1 ? 'each cup' : 'it'} only ${part}${rite === 'dallah' ? '. A full cup would tell a guest to leave' : ''}. Let go in the marked zone.`
        : q.say,
    },
  ];
}
export function stepsOf(rite, o) {
  const R = RITES[rite] || RITES.pot;
  if (!o) return R.steps;
  const nc = o.nc;
  return R.steps
    .filter((x, i, A) => !(rite === 'shake' && o.t?.[0] === 'whip' && i === A.length - 1))
    .map(([k, q]) => {
      if (k === 'serve') return SOLID(o) ? null : serving(q, o, rite);
      if (!nc) return [k, q];
      const [what, into] = nc;
      if (k === 'scoop')
        return what
          ? [
              k,
              {
                ...q,
                title: `Add the ${what}`,
                say: `Hold to spoon in the ${what}. Let go in the marked zone.`,
                c: o.L?.[0]?.[0],
              },
            ]
          : null;
      if (k === 'pour')
        return [
          k,
          {
            ...q,
            title: `Pour in the ${into}`,
            say: `Hold to pour in about ${q.target} ml. Let go in the marked zone.`,
            c: TINTS[into],
          },
        ];
      return [k, { ...q, c: o.L?.[0]?.[0] }];
    })
    .filter(Boolean);
}
// each layer is the brew itself, something added to it, or both stirred together
const ADD =
  /^(?:(?:hot |cold |steamed )?milk(?: and butter| foam)?|(?:condensed|evaporated|coconut|almond|oat|rice) milk|tonic water|sparkling .+|spirit|amber liqueur|flamed rum|egg liqueur|orange juice|syrup|honey|apple pur.+|strawberry.*|dulce.*|yogurt|young coconut|chocolate|milo|cocoa)$/i;
const SHADE = [
  [/condensed/, '#f3dcae'],
  [/evaporated/, '#f1dcb4'],
  [/coconut/, '#fbf8ee'],
  [/almond/, '#efe2c8'],
  [/oat/, '#ecdcc0'],
  [/rice/, '#f7f2e4'],
  [/turmeric/, '#e0a02c'],
  [/chocolate/, '#3a1a0e'],
  [/rum/, '#b5651d'],
  [/./, '#fbf1dd'],
];
export function roles(o) {
  const nc = o.nc;
  return (o.L || []).map(([c, w, n = 'Coffee']) => {
    const mix = (add) => ({
      k: 'mix',
      n: add[0].toUpperCase() + add.slice(1),
      c: SHADE.find((x) => x[0].test(add.toLowerCase()))[1],
      to: c,
    });
    let m = nc ? /^(?:.+) and (milk|rum)$/i.exec(n) : /^coffee with (?:a spoonful of )?(.+)$/i.exec(n);
    if (m && !(nc && nc[1] === 'milk' && /milk/i.test(m[1]))) return mix(m[1]);
    if (nc && /^milk tea$/i.test(n)) return mix('milk');
    m = /^(chocolate) and coffee$/i.exec(n);
    if (m) return mix(m[1]);
    return ADD.test(n) && !(nc && o.L.length === 1) ? { k: 'add', n, c } : { k: 'brew', n, c };
  });
}
// sugar, spices and spirits named in the recipe: they go into the pot where there is one on the
// fire, else into the cup
const DRY = [
  ['piloncillo', /piloncillo/i, '#7a4420'],
  ['panela', /panela|rapadura|papel[oó]n|raspadura|chancaca/i, '#9a5a28'],
  ['palm sugar', /palm sugar|gula (?:melaka|jawa|aren)/i, '#8a5a2c'],
  ['jaggery', /jaggery/i, '#a5662c'],
  ['brown sugar', /brown sugar|muscovado|demerara/i, '#a5703a'],
  ['sugar', /\bsugar/i, '#fffdf6'],
  ['chocolate', /cocoa|cacao|chocolate|milo\b/i, '#3a1a0e'],
  ['cardamom', /cardamom|\bhel\b/i, '#8fa653'],
  ['cinnamon', /cinnamon|canela/i, '#a3542a'],
  ['cloves', /\bcloves?\b/i, '#4a2a1a'],
  ['ginger', /ginger(?! ale)/i, '#d9b777'],
  ['saffron', /saffron/i, '#e2651a'],
  ['nutmeg', /nutmeg/i, '#8a5a34'],
  ['black pepper', /black pepper|peppercorn/i, '#2b2522'],
  ['star anise', /star anise/i, '#7a4a2a'],
  ['aniseed', /(?<!star )\banise(?:ed)?\b/i, '#9a8a5a'],
  ['turmeric', /turmeric/i, '#e0a02c'],
  ['allspice', /allspice/i, '#6b4226'],
  ['black cumin', /black cumin|nigella/i, '#1d1a16'],
  ['mastic', /mastic/i, '#f0ead2'],
  ['chicory', /chicory/i, '#5a3018'],
  ['licorice', /liquorice|licorice/i, '#3a2a1c'],
  ['orange peel', /orange (?:peel|zest|rind)/i, '#ea8a24'],
  ['lemon peel', /lemon (?:peel|zest|rind)/i, '#efc93a'],
  ['salt', /\bsalt\b/i, '#ffffff'],
];
const WET = [
  ['honey', /honey/i, '#e0982a'],
  ['molasses', /molasses/i, '#2a150c'],
  ['rose water', /rose ?water/i, '#f6dfe2'],
  ['orange-blossom water', /(?:orange[- ]?blossom|orange[- ]flower|mazaher)/i, '#f6efdc'],
  ['vanilla', /vanilla(?!\W+(?:ice|gelato|cream|scoop|pod))/i, '#4a2c18'],
  ['caramel', /caramel/i, '#b8651f'],
  ['maple syrup', /maple/i, '#a3541c'],
  ['syrup', /\bsyrup/i, '#c98a3a'],
];
const SPIRIT = [
  ['Irish whiskey', /irish whiske?y/i, '#c07a2a'],
  ['whisky', /whiske?y|bourbon|scotch/i, '#c07a2a'],
  ['rum', /\brum\b/i, '#a3591c'],
  ['brandy', /brandy|cognac|armagnac/i, '#a8541c'],
  ['grappa', /grappa/i, '#eef3f0'],
  ['raki', /\brak[iı]\b|rakija|rakia/i, '#eef3f0'],
  ['ouzo', /ouzo|\banis\b liqueur|anisette|sambuca|mistr[aà]/i, '#eef3f0'],
  ['kirsch', /kirsch|schnapps|slivovitz|mirabelle|pálinka/i, '#eef3f0'],
  ['aguardiente', /aguardiente|bagaço|cacha[cç]a|grogue|orujo/i, '#f3ead0'],
  ['tequila', /tequila|mezcal/i, '#ecd9a0'],
  ['coffee liqueur', /kahl[uú]a|coffee liqueur|t[ií]a maria/i, '#3a1a0e'],
  ['orange liqueur', /cointreau|triple sec|orange liqueur|grand marnier|curaçao/i, '#eda94a'],
  ['amaretto', /amaretto/i, '#a8541c'],
  ['licor 43', /licor 43|cuarenta y tres/i, '#e0a63a'],
  ['liqueur', /liqueur|\blicor\b|\bliquor\b/i, '#b5651d'],
  ['vodka', /vodka|\bgin\b/i, '#f2f6f6'],
  ['aquavit', /a[kq]u?avit|akvavit|brenniv[ií]n/i, '#f3ead0'],
  ['arrack', /arrack|arak\b/i, '#eef3f0'],
];
export function season(o, r) {
  if (!r?.ing || o.v === 'none') return [];
  const had = [
      ...(o.L || []).map((l) => l[2]),
      ...(o.d || []).map((d) => d[2]),
      ...(o.x || []).map((x) => x[1]),
      ...(o.w || []).map((w) => w.join(' ')),
      o.tn,
      o.nc?.[0],
      o.nc?.[1],
    ]
      .join(' ')
      .toLowerCase(),
    out = [];
  for (const part of r.ing.split(/[;.](?!\d)/)) {
    const C = part.split(/,(?!\d)/);
    let skip = -1; // "optional sugar, honey or cognac": the word counts for the whole list
    C.forEach((b, i) => {
      if (/option|sometimes|if (?:desired|liked)/i.test(b)) {
        const e = C.findIndex((c, q) => q >= i && /\b(?:or|and)\b/.test(c));
        skip = Math.max(skip, e < 0 ? i : e);
      }
      if (
        i <= skip ||
        /on the side|beside|to serve|\bno\b|without|unsweetened|sugar[- ]free|garnish|topping|to dust|dusting|sprinkl|barrel|aged in|\boften\b|blend|%/i.test(
          b,
        )
      )
        return;
      for (const w of b.split(/\band\b|\+|\bplus\b|\bwith\b/i)) {
        if (/ice cream|gelato|condensed|creamer|whipp/i.test(w)) continue;
        const hit = (L, k) => {
          const f = L.find((x) => x[1].test(w));
          if (!f) return false;
          let n = f[0];
          if (n === 'syrup') {
            const q = /([\p{L}’'-]{3,})\)? syrup/iu.exec(w)?.[1]?.toLowerCase();
            if (q && !/made|own|sugar|simple|dark|light|thick/.test(q)) n = `${q} syrup`;
          }
          if (
            out.some((x) => x[0] === n || (k === 'spirit' && x[2] === k && /\bor\b|\//.test(part))) ||
            had.includes(f[0].split(' ').at(-1)) ||
            (k === 'spirit' && /spirit|liqueur|rum|brandy|pisco/.test(had))
          )
            return true;
          out.push([n, f[2], k]);
          return true;
        };
        hit(SPIRIT, 'spirit') || hit(WET, 'wet') || hit(DRY, 'dry');
      }
    });
  }
  return out.slice(0, 5);
}
const TOP = {
  scoop: 'Ice cream',
  egg: 'Egg cream',
  whip: 'Whipped coffee',
  cream: 'Whipped cream',
  butter: 'Butter',
  float: 'Cream',
  milk: 'Milk foam',
};
const FIRE = new Set(['jebena', 'cezve', 'dallah', 'pot', 'simmer']); // a pot that sugar and spice are boiled in
// what the player adds by hand, split into before and after the brew is poured
export function tasks(o, rite, r) {
  const R = roles(o),
    hot = FIRE.has(rite),
    Z = season(o, r).filter((z) => z[2] === 'spirit' || (!hot && !SOLID(o))),
    pre = [],
    post = [],
    b = R.findIndex((r) => r.k !== 'add'),
    poured = stepsOf(rite, o).some((s) => s[0] === 'serve');
  R.forEach((r, i) => {
    if (r.k === 'add') (b >= 0 && i < b ? pre : post).push({ k: 'pour', i, n: r.n, c: r.c });
    else if (r.k === 'mix') post.push({ k: 'pour', i, n: r.n, c: r.c, mix: 1 });
  });
  if (b >= 0)
    post.unshift(
      ...Z.filter((z) => z[2] !== 'spirit').map(([n, c, w]) => ({ k: 'mixin', n, c, w })),
      ...Z.filter((z) => z[2] === 'spirit')
        .slice(0, 2)
        .map(([n, c]) => ({ k: 'pour', i: b, n, c, spirit: 1 })),
    );
  if (o.i && o.i !== 'slush') pre.push({ k: 'ice', n: o.i === 'cubes' ? 'Ice' : 'Crushed ice' });
  if (o.a) post.push({ k: 'top', n: 'Milk foam', art: 1 });
  else if (TOP[o.t?.[0]]) post.push({ k: 'top', n: o.tn || TOP[o.t[0]], t: o.t[0] });
  if (o.d?.length)
    post.push({
      k: 'dust',
      n:
        o.d
          .map((x) => x[2])
          .filter(Boolean)
          .join(' and ') || 'Spice',
      c: o.d[0][1],
    });
  (o.x || []).forEach(([kind, n], j) => post.push({ k: 'put', j, n: n || kind }));
  if (!poured) return { pre: [], post: SOLID(o) ? post.filter((t) => t.k !== 'pour') : [...pre, ...post], poured };
  return { pre, post, poured };
}
// the whole way from the first bean to the table: [{ a: action, q: its settings, title, k: tool,
// pic: picture }]
export function brewPlan(rite, o, pics = {}, r = null) {
  const R = RITES[rite] || RITES.pot,
    P = stepsOf(rite, o).map(([a, q]) => ({
      a,
      q,
      title: q.title,
      k:
        USE[a] ||
        (a === 'pour'
          ? q.circle
            ? 'gooseneck'
            : 'kettle'
          : a === 'stir'
            ? q.whisk
              ? 'whisk'
              : 'spoon'
            : a === 'pull'
              ? q.cup || 'pitcher'
              : a === 'serve'
                ? o
                  ? 'vessel'
                  : R.cup || 'mug'
                : a === 'press' && q.tamp && R.v === 'espresso'
                  ? 'portafilter'
                  : q.show || R.v),
      ...(a === 'serve' && o ? { pic: pics.cup } : {}),
    }));
  if (!o) return P;
  const T = tasks(o, rite, r),
    Z = FIRE.has(rite) ? season(o, r).filter((z) => z[2] !== 'spirit') : [];
  if (Z.length) {
    const at = P.findIndex((p) => p.a === 'stir' || p.a === 'foam'),
      sw = Z.some((z) => /sugar|panela|piloncillo|jaggery|honey|syrup|molasses/.test(z[0])),
      sp = Z.some((z) => !/sugar|panela|piloncillo|jaggery|honey|syrup|molasses/.test(z[0]));
    P.splice(at, 0, {
      a: 'season',
      q: { T: Z },
      title:
        Z.length === 1 ? `Add the ${Z[0][0]}` : sw && sp ? 'Add sugar and spice' : sw ? 'Sweeten it' : 'Add the spices',
      k: 'spoon',
    });
  }
  if (T.pre.length)
    P.splice(
      P.findIndex((p) => p.a === 'serve'),
      0,
      { a: 'ready', q: { T: T.pre }, title: `Prepare the ${plain(o)}`, k: 'vessel', pic: pics.cup },
    );
  if (T.post.length) P.push({ a: 'finish', q: { T: T.post }, title: 'Finish the drink', k: 'vessel', pic: pics.cup });
  P.push({ a: 'present', q: {}, title: 'Serve it the local way', k: 'vessel', pic: pics.all });
  return P;
}
export const kit = (rite, o, r) => {
  const R = RITES[rite] || RITES.pot,
    L = [...new Set(brewPlan(rite, o, {}, r).map((p) => p.k))];
  if (!L.includes(R.v) && !(o && rite === 'build')) L.splice(1, 0, R.v);
  return L;
};
