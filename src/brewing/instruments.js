// Local instruments: the shapes that countries actually use, added to the general set in models.js.
// Forms follow museum and street photographs. A model with "as" can stand in for that general tool
// while brewing.
import { THREE, rng } from '../engine/core.js';
import {
  MODELS,
  wear,
  P,
  mesh,
  G,
  ring,
  cyl,
  box,
  tube,
  lathe,
  ball,
  pot,
  V,
  mat,
  disc,
  flame,
  taper,
  handle,
  cupBody,
  saucer,
  main,
  flutes,
} from '../art/models.js';

const E = {},
  em = {},
  enamel = (c) =>
    (em[c] ||= Object.assign(P({ color: c, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.08 }), {
      userData: { shared: true },
    })),
  crema = () => (em.cr ||= Object.assign(P({ color: '#7c4a1e', roughness: 0.7 }), { userData: { shared: true } })),
  pewter = () =>
    (em.pw ||= Object.assign(P({ color: '#a9adb0', metalness: 0.55, roughness: 0.36 }), {
      userData: { shared: true },
    })),
  tin = () =>
    (em.tin ||= Object.assign(P({ color: '#c3ccd1', metalness: 0.62, roughness: 0.28 }), {
      userData: { shared: true },
    }));
const fill = (...a) => {
  a.forEach((m) => (m.userData.fill = 1));
  return a;
};
const put = (o, x = 0, y = 0, z = 0, s = 1, ry = 0) => {
    o.position.set(x, y, z);
    o.scale.setScalar(s);
    o.rotation.y = ry;
    return o;
  },
  bamboo = () => (em.bb ||= Object.assign(P({ color: '#cfae6a', roughness: 0.5 }), { userData: { shared: true } }));
const pestle = (h, r, m = 'wood') =>
  lathe(
    [
      [0, 0],
      [r * 1.1, 0.05],
      [r * 1.25, h * 0.12],
      [r * 0.62, h * 0.34],
      [r * 0.55, h * 0.8],
      [r * 0.8, h * 0.94],
      [0, h],
    ],
    m,
  );
const weave = (r0, r1, n, y0, dy, A, B) =>
  Array.from({ length: n }, (_, i) => ring(r0 + ((r1 - r0) * i) / (n - 1), 0.075, i % 2 ? A : B, y0 + i * dy));

// ---- pots for the fire
const cez =
  (m, h, k = 1) =>
  () => {
    const b = pot(
      [
        [0.62 * k, 0],
        [0.74 * k, 0.08],
        [0.8 * k, 0.4],
        [0.62 * k, 0.95],
        [0.5 * k, 1.18],
        [0.58 * k, 1.38],
        [0.7 * k, 1.5],
      ],
      m,
      0.04,
    );
    return main(
      G(
        b,
        tube(
          [
            [0.5 * k, 1.24, 0],
            [1.0, 1.36, 0],
            [1.7, 1.56, 0],
            [2.4, 1.78, 0],
          ],
          0.06,
          h,
        ),
      ),
      b,
      { as: 'cezve' },
    );
  };
E.briki = cez(tin(), 'plastic');
E.kanaka = cez('brass', 'dark');
E.kazan = () => {
  const b = pot(
    [
      [0.5, 0],
      [0.95, 0.16],
      [1.2, 0.62],
      [1.28, 1.05],
    ],
    'iron',
    0.06,
  );
  return main(
    G(
      b,
      ring(1.3, 0.05, 'iron', 1.05),
      handle(1.24, 0.7, 1.05, 0.32, 0.06, 'iron'),
      handle(1.24, 0.7, 1.05, 0.32, 0.06, 'iron').rotateY(Math.PI),
    ),
    b,
    { as: 'pan' },
  );
};
E.rakwe = () => {
  const b = pot(
    [
      [0.6, 0],
      [0.68, 0.06],
      [0.7, 0.5],
      [0.56, 1.15],
      [0.52, 1.35],
      [0.64, 1.62],
    ],
    tin(),
    0.035,
  );
  return main(
    G(
      b,
      taper(
        [
          [0.55, 1.45, 0],
          [0.78, 1.62, 0],
          [0.86, 1.74, 0],
        ],
        0.14,
        0.07,
        tin(),
      ),
      tube(
        [
          [-0.52, 1.4, 0],
          [-1.1, 1.62, 0],
          [-1.9, 2.0, 0],
        ],
        0.06,
        'plastic',
      ),
    ),
    b,
    { as: 'cezve' },
  );
};
// Sudan: a small round clay flask with a straight neck, a stub of a spout and a ring to stand on
E.jabana = () => {
  const b = lathe(
      [
        [0, 0],
        [0.42, 0.02],
        [0.82, 0.28],
        [0.95, 0.72],
        [0.72, 1.12],
        [0.34, 1.34],
        [0.24, 1.6],
        [0.24, 1.95],
        [0.32, 2.05],
        [0.25, 2.05],
        [0.16, 1.8],
      ],
      'clay',
    ),
    st = weave(0.72, 0.58, 3, -0.02, 0.12, 'red', 'cloth');
  b.position.y = 0.26;
  return main(
    G(
      b,
      taper(
        [
          [0.74, 1.16, 0],
          [1.05, 1.42, 0],
          [1.24, 1.74, 0],
        ],
        0.17,
        0.085,
        'clay',
      ),
      tube(
        [
          [-0.2, 2.12, 0],
          [-0.66, 2.0, 0],
          [-0.92, 1.5, 0],
          [-0.82, 1.12, 0],
        ],
        0.075,
        'clay',
      ),
      st,
      mesh(new THREE.ConeGeometry(0.15, 0.34, 9), 'cloth', 1.27, 1.86).rotateZ(-0.6),
    ),
    b,
    { as: 'jebena', spout: V(1.26, 1.78), top: 2.3 },
  );
};
// Eritrea and northern Ethiopia: poured from the long neck, no side spout
E.jebenaneck = () => {
  const b = lathe(
    [
      [0, 0],
      [0.5, 0.02],
      [0.88, 0.3],
      [1.0, 0.75],
      [0.78, 1.22],
      [0.4, 1.55],
      [0.22, 1.95],
      [0.2, 2.5],
      [0.3, 2.72],
      [0.22, 2.72],
      [0.14, 2.4],
    ],
    'black',
  );
  return main(
    G(
      b,
      tube(
        [
          [-0.2, 2.45, 0],
          [-0.78, 2.35, 0],
          [-1.02, 1.75, 0],
          [-0.88, 1.2, 0],
        ],
        0.085,
        'black',
      ),
      mesh(new THREE.ConeGeometry(0.17, 0.42, 10), 'cloth', 0, 2.86),
      [0.7, 0.8].map((y) => ring(1.0, 0.016, 'clay', y)),
    ),
    b,
    { as: 'jebena', spout: V(0.3, 2.7), top: 2.9 },
  );
};
E.gumgum = () => {
  const b = lathe(
    [
      [0, 0],
      [0.8, 0],
      [0.96, 0.1],
      [1.08, 0.55],
      [0.86, 1.05],
      [0.5, 1.45],
      [0.46, 1.75],
      [0.6, 1.95],
      [0, 1.98],
    ],
    'copper',
  );
  return main(
    G(
      b,
      lathe(
        [
          [0.58, 1.97],
          [0.44, 2.16],
          [0.12, 2.34],
          [0.1, 2.44],
          [0, 2.52],
        ],
        'copper',
      ),
      taper(
        [
          [0.9, 0.8, 0],
          [1.35, 1.1, 0],
          [1.55, 1.75, 0],
        ],
        0.2,
        0.07,
        'copper',
      ),
      handle(-0.5, 0.7, 1.8, -0.72, 0.07, 'copper'),
      ring(1.07, 0.02, 'brass', 0.56),
    ),
    null,
    { spout: V(1.57, 1.76) },
  );
};
// a tall enamel coffee pot, low in the country kitchens of three continents
const enPot = (c, rim = 'plastic', H = 1.75) => {
  const e = enamel(c),
    b = lathe(
      [
        [0, 0],
        [0.78, 0],
        [0.8, 0.05],
        [0.5, H],
        [0.52, H + 0.03],
        [0, H + 0.03],
      ],
      e,
      { soft: false },
    );
  return G(
    b,
    ring(0.79, 0.02, rim, 0.05),
    lathe(
      [
        [0.51, H + 0.02],
        [0.4, H + 0.16],
        [0.08, H + 0.24],
        [0.1, H + 0.32],
        [0, H + 0.4],
      ],
      e,
    ),
    taper(
      [
        [0.72, 0.32, 0],
        [1.08, 0.52, 0],
        [1.12, 1.05, 0],
        [1.4, 1.62, 0],
      ],
      0.17,
      0.065,
      e,
    ),
    handle(-0.62, 0.4, 1.5, -0.55, 0.055, e),
  );
};
E.coffeepot = () => main(enPot('#e9ece6', 'blue'), null, { spout: V(1.42, 1.62) });
E.enamelpot = () => main(enPot('#b8332f'), null, { spout: V(1.42, 1.62) });
E.copperpot = () => {
  const b = lathe(
    [
      [0, 0],
      [0.95, 0],
      [1.02, 0.08],
      [0.94, 0.62],
      [0.62, 1.02],
      [0.5, 1.12],
      [0, 1.14],
    ],
    'copper',
  );
  return main(
    G(
      b,
      lathe(
        [
          [0.5, 1.13],
          [0.3, 1.26],
          [0.07, 1.3],
          [0.1, 1.42],
          [0, 1.48],
        ],
        'copper',
      ),
      taper(
        [
          [0.85, 0.5, 0],
          [1.25, 0.85, 0],
          [1.4, 1.1, 0],
        ],
        0.22,
        0.08,
        'copper',
      ),
      tube(
        [
          [-0.72, 0.92, 0],
          [-0.72, 1.75, 0],
          [0, 2.02, 0],
          [0.62, 1.7, 0],
          [0.58, 1.02, 0],
        ],
        0.055,
        'copper',
      ),
    ),
    null,
    { spout: V(1.42, 1.12) },
  );
};
// Denmark's Madam Blå: a steep blue cone, a swan neck and a cloth bag hanging in the collar
E.madambla = () => {
  const e = enamel('#4f8fbf'),
    H = 1.95,
    b = lathe(
      [
        [0, 0],
        [0.82, 0],
        [0.84, 0.05],
        [0.5, H],
        [0.5, H + 0.02],
      ],
      e,
      { soft: false },
    ),
    k = G(
      cyl(0.55, 0.52, 0.34, e, 0, H),
      ring(0.55, 0.025, 'plastic', H + 0.34),
      pot(
        [
          [0.05, H - 0.7],
          [0.3, H - 0.45],
          [0.46, H + 0.3],
        ],
        'cloth',
        0.015,
      ),
      handle(-0.54, H + 0.02, H + 0.3, -0.2, 0.03, e),
    );
  return main(
    G(
      b,
      k,
      ring(0.83, 0.02, 'plastic', 0.05),
      taper(
        [
          [0.76, 0.3, 0],
          [1.12, 0.46, 0],
          [1.14, 1.05, 0],
          [1.42, 1.72, 0],
          [1.58, 1.74, 0],
        ],
        0.17,
        0.06,
        e,
      ),
      handle(-0.56, 0.42, 1.72, -0.6, 0.06, e),
    ),
    null,
    { spout: V(1.6, 1.74) },
  );
};
E.olleta = () => {
  const b = pot(
    [
      [0.62, 0],
      [0.68, 0.08],
      [0.66, 0.6],
      [0.46, 1.4],
      [0.5, 1.85],
      [0.6, 2.1],
    ],
    tin(),
    0.04,
  );
  return main(
    G(
      b,
      taper(
        [
          [0.5, 1.9, 0],
          [0.75, 2.12, 0],
          [0.84, 2.2, 0],
        ],
        0.16,
        0.07,
        tin(),
      ),
      handle(-0.54, 0.7, 1.9, -0.5, 0.055, tin()),
      ring(0.5, 0.02, tin(), 1.42),
    ),
    b,
  );
};
E.saucepan = () => {
  const b = pot(
    [
      [0.9, 0],
      [0.98, 0.05],
      [1.0, 0.1],
      [1.0, 0.92],
      [1.05, 0.96],
    ],
    tin(),
    0.035,
    { soft: false },
  );
  return main(
    G(
      b,
      tube(
        [
          [1.0, 0.8, 0],
          [1.5, 0.86, 0],
          [2.5, 1.0, 0],
        ],
        0.07,
        'plastic',
      ),
    ),
    b,
    { as: 'olla' },
  );
};
E.tincan = () => {
  const b = pot(
    [
      [0.5, 0],
      [0.52, 0.04],
      [0.52, 1.35],
    ],
    tin(),
    0.025,
    { soft: false },
  );
  return main(
    G(
      b,
      [0.3, 0.7, 1.1].map((y) => ring(0.525, 0.018, tin(), y)),
      tube(
        [
          [0.5, 1.2, 0],
          [1.1, 1.36, 0],
          [2.0, 1.62, 0],
        ],
        0.035,
        'iron',
      ),
    ),
    b,
    { as: 'olla' },
  );
};
E.matka = () => {
  const b = pot(
    [
      [0.4, 0],
      [0.86, 0.24],
      [1.05, 0.72],
      [0.85, 1.18],
      [0.55, 1.36],
      [0.72, 1.56],
    ],
    'clay',
    0.06,
  );
  return main(G(b, ring(1.05, 0.02, 'dark', 0.74), ring(0.98, 0.016, 'porcelain', 0.92)), b, { as: 'olla' });
};
E.sieu = () => {
  const b = lathe(
      [
        [0, 0],
        [0.6, 0.02],
        [1.0, 0.34],
        [1.05, 0.72],
        [0.72, 1.1],
        [0.55, 1.18],
        [0, 1.2],
      ],
      'clay',
    ),
    h = cyl(0.13, 0.17, 0.72, 'clay', 0, 0);
  h.position.set(0.1, 0.92, 1.15);
  h.rotation.x = 1.15;
  return main(
    G(
      b,
      lathe(
        [
          [0.54, 1.19],
          [0.34, 1.32],
          [0.1, 1.36],
          [0.12, 1.48],
          [0, 1.52],
        ],
        'clay',
      ),
      taper(
        [
          [0.9, 0.62, 0],
          [1.25, 0.92, 0],
          [1.38, 1.2, 0],
        ],
        0.2,
        0.1,
        'clay',
      ),
      h,
    ),
    null,
    { spout: V(1.4, 1.22) },
  );
};
E.buli = () => {
  const b = lathe(
    [
      [0, 0],
      [0.5, 0],
      [0.56, 0.06],
      [0.98, 0.5],
      [0.92, 0.95],
      [0.5, 1.35],
      [0.42, 1.6],
      [0.55, 1.78],
      [0, 1.8],
    ],
    'brass',
  );
  return main(
    G(
      b,
      lathe(
        [
          [0.53, 1.79],
          [0.4, 1.98],
          [0.1, 2.12],
          [0.12, 2.24],
          [0, 2.32],
        ],
        'brass',
      ),
      taper(
        [
          [0.85, 0.7, 0],
          [1.35, 1.0, 0],
          [1.5, 1.6, 0],
          [1.95, 2.1, 0],
        ],
        0.19,
        0.05,
        'brass',
      ),
      handle(-0.46, 0.75, 1.65, -0.66, 0.06, 'brass'),
      ring(0.98, 0.02, 'copper', 0.55),
    ),
    null,
    { spout: V(1.97, 2.1) },
  );
};
E.ekettle = () => {
  const b = lathe(
    [
      [0, 0.14],
      [0.8, 0.14],
      [0.84, 0.2],
      [0.68, 1.5],
      [0, 1.52],
    ],
    tin(),
    { soft: false },
  );
  return main(
    G(
      cyl(0.88, 0.92, 0.13, 'plastic'),
      b,
      cyl(0.6, 0.68, 0.14, 'plastic', 0, 1.5),
      taper(
        [
          [0.66, 1.15, 0],
          [0.95, 1.42, 0],
        ],
        0.2,
        0.09,
        tin(),
      ),
      handle(-0.7, 0.45, 1.5, -0.55, 0.09, 'plastic'),
      box(0.16, 0.1, 0.2, 'red', -0.95, 0.2),
    ),
    null,
    { spout: V(0.97, 1.42) },
  );
};
E.teapot = () => {
  const o = MODELS.porcelainpot();
  o.add(ring(0.93, 0.06, 'blue', 0.64), ring(0.84, 0.03, 'brass', 0.98));
  return o;
};

// ---- German and Dutch table pots
E.dropelmina = () => {
  const w = pewter(),
    b = lathe(
      [
        [0, 0.62],
        [0.34, 0.64],
        [0.72, 0.95],
        [0.82, 1.35],
        [0.56, 1.95],
        [0.36, 2.3],
        [0.42, 2.5],
        [0, 2.52],
      ],
      w,
    ),
    leg = (a) => {
      const t = tube(
        [
          [0.5, 0.85, 0],
          [0.86, 0.72, 0],
          [0.78, 0.3, 0],
          [0.98, 0.06, 0],
        ],
        0.06,
        w,
      );
      t.rotation.y = a;
      return t;
    };
  return main(
    G(
      b,
      lathe(
        [
          [0.43, 2.5],
          [0.36, 2.72],
          [0.12, 2.95],
          [0.14, 3.06],
          [0.04, 3.2],
          [0, 3.24],
        ],
        w,
      ),
      [0, 1, 2].map((i) => leg(0.52 + i * 2.094)),
      [1, -1].map((s) => {
        const h = tube(
          [
            [0.62, 1.8, 0],
            [1.02, 2.0, 0],
            [1.08, 1.6, 0],
            [0.78, 1.35, 0],
          ],
          0.05,
          w,
        );
        h.rotation.y = s > 0 ? 0 : Math.PI;
        return h;
      }),
      tube(
        [
          [0, 0.98, 0.7],
          [0, 0.96, 1.05],
          [0, 0.82, 1.1],
        ],
        0.055,
        'brass',
      ),
      tube(
        [
          [0, 1.0, 0.95],
          [0, 1.2, 0.95],
        ],
        0.03,
        'brass',
      ),
      box(0.26, 0.05, 0.05, 'brass', 0, 1.18, 0.95),
    ),
    null,
    {},
  );
};
E.karlsbad = () => {
  const p = 'porcelain',
    lo = lathe(
      [
        [0, 0],
        [0.55, 0],
        [0.6, 0.06],
        [0.86, 0.5],
        [0.76, 0.98],
        [0.5, 1.2],
        [0.5, 1.28],
        [0, 1.28],
      ],
      p,
    );
  return main(
    G(
      lo,
      taper(
        [
          [0.76, 0.5, 0],
          [1.12, 0.7, 0],
          [1.3, 1.2, 0],
        ],
        0.17,
        0.06,
        p,
      ),
      handle(-0.76, 0.38, 1.04, -0.42, 0.05, p),
      cyl(0.5, 0.46, 0.5, p, 0, 1.28),
      handle(-0.48, 1.36, 1.7, -0.24, 0.035, p),
      ring(0.51, 0.02, 'brass', 1.8),
      cyl(0.52, 0.5, 0.3, p, 0, 1.8),
      lathe(
        [
          [0.53, 2.1],
          [0.4, 2.22],
          [0.08, 2.28],
          [0.12, 2.4],
          [0, 2.46],
        ],
        p,
      ),
      ring(0.87, 0.014, 'brass', 0.52),
      ring(0.62, 0.014, 'brass', 1.1),
    ),
    null,
    { spout: V(1.32, 1.2) },
  );
};
E.lagreg = () => {
  const m = tin();
  return main(
    G(
      lathe(
        [
          [0, 0],
          [0.6, 0],
          [0.62, 0.05],
          [0.54, 1.15],
          [0.56, 1.2],
          [0, 1.2],
        ],
        m,
        { soft: false },
      ),
      taper(
        [
          [0.56, 0.25, 0],
          [0.9, 0.42, 0],
          [1.02, 1.12, 0],
        ],
        0.12,
        0.05,
        m,
      ),
      handle(-0.57, 0.3, 1.0, -0.42, 0.045, m),
      lathe(
        [
          [0.42, 1.2],
          [0.44, 1.24],
          [0.5, 2.05],
          [0.53, 2.08],
          [0, 2.08],
        ],
        m,
        { soft: false },
      ),
      lathe(
        [
          [0.52, 2.08],
          [0.4, 2.2],
          [0.06, 2.24],
          [0.09, 2.36],
          [0, 2.4],
        ],
        m,
      ),
      ring(0.56, 0.02, m, 1.2),
    ),
    null,
    { spout: V(1.03, 1.12) },
  );
};

// ---- cloth filters
const bag = (r, y0, y1, m = 'cloth') =>
  pot(
    [
      [0.04, y0],
      [r * 0.42, y0 + (y1 - y0) * 0.18],
      [r * 0.86, y0 + (y1 - y0) * 0.62],
      [r, y1],
    ],
    m,
    0.02,
  );
E.kopisock = () => {
  const jug = pot(
      [
        [0.6, 0],
        [0.64, 0.05],
        [0.6, 1.2],
        [0.52, 1.55],
        [0.56, 1.66],
      ],
      tin(),
      0.03,
    ),
    y = 3.2;
  const lift = G(
    jug,
    taper(
      [
        [0.56, 0.55, 0],
        [0.92, 0.9, 0],
        [1.16, 1.52, 0],
      ],
      0.14,
      0.05,
      tin(),
    ),
    handle(-0.58, 0.35, 1.4, -0.48, 0.055, tin()),
  );
  return main(
    G(
      lift,
      bag(0.46, 0.95, y, 'stained'),
      bag(0.47, 2.25, y),
      ring(0.47, 0.03, tin(), y),
      tube(
        [
          [-0.46, y, 0],
          [-0.85, y + 0.03, 0],
        ],
        0.03,
        tin(),
      ),
      tube(
        [
          [-0.8, y + 0.03, 0],
          [-1.75, y + 0.1, 0],
        ],
        0.075,
        'wood',
      ),
    ),
    jug,
    { as: 'sock', jug: lift, lip: [1.16, 1.54], drop: -6, bed: [0.34, 2.35], drip: 1.0, pourY: y },
  );
};
E.colador = () => {
  const jug = pot(
      [
        [0.5, 0],
        [0.56, 0.05],
        [0.58, 0.6],
        [0.56, 1.0],
        [0.6, 1.06],
      ],
      enamel('#eef0ea'),
      0.035,
    ),
    y = 2.35;
  const lift = G(jug, ring(0.61, 0.025, 'blue', 1.08), handle(-0.57, 0.25, 0.9, -0.36, 0.05, enamel('#eef0ea')));
  return main(
    G(
      lift,
      bag(0.52, 1.12, y),
      ring(0.53, 0.03, 'iron', y),
      tube(
        [
          [0.52, y, 0],
          [0.85, y + 0.02, 0],
        ],
        0.03,
        'iron',
      ),
      tube(
        [
          [0.8, y + 0.02, 0],
          [1.7, y + 0.08, 0],
        ],
        0.075,
        'wood',
      ),
    ),
    jug,
    { as: 'sock', jug: lift, drop: -6, bed: [0.38, 1.75], drip: 1.12, pourY: y },
  );
};
E.guayoyera = () => {
  const jug = pot(
      [
        [0.5, 0.12],
        [0.58, 0.2],
        [0.6, 0.7],
        [0.5, 1.0],
        [0.54, 1.1],
      ],
      enamel('#eef0ea'),
      0.035,
    ),
    y = 2.75,
    leg = (i) => {
      const a = i * 1.5708 + 0.785,
        t = tube(
          [
            [Math.cos(a) * 0.86, 0, Math.sin(a) * 0.86],
            [Math.cos(a) * 0.42, 1.45, Math.sin(a) * 0.42],
            [Math.cos(a) * 0.62, y, Math.sin(a) * 0.62],
          ],
          0.035,
          'iron',
        );
      return t;
    },
    lift = G(jug);
  return main(
    G(
      [0, 1, 2, 3].map(leg),
      ring(0.44, 0.03, 'iron', 1.45),
      ring(0.62, 0.035, 'iron', y),
      ring(0.84, 0.03, 'iron', 0.04),
      lift,
      bag(0.58, 1.35, y),
    ),
    jug,
    { as: 'sock', jug: lift, bed: [0.42, 2.1], drip: 1.35, pourY: y },
  );
};
E.palmfilter = () =>
  G(
    Array.from({ length: 34 }, (_, i) => {
      const a = i * 2.4,
        r = 0.05 + (i % 7) * 0.035;
      return tube(
        [
          [Math.cos(a) * r, 0, Math.sin(a) * r],
          [Math.cos(a) * r * 1.3, 0.7, Math.sin(a) * r * 1.3],
          [Math.cos(a + 0.6) * r * 2.6, 1.5, Math.sin(a + 0.6) * r * 2.6],
        ],
        0.016,
        i % 3 ? 'cloth' : 'wood',
        12,
      );
    }),
    ring(0.24, 0.035, 'wood', 0.55),
    ring(0.22, 0.03, 'wood', 0.35),
  );
E.sieve = () => {
  const m = tin(),
    g = G(
      ring(0.75, 0.05, m, 1.0),
      tube(
        [
          [0.75, 1.0, 0],
          [1.5, 1.08, 0],
          [2.3, 1.12, 0],
        ],
        0.055,
        m,
      ),
    );
  for (let i = -6; i <= 6; i++) {
    const x = i * 0.112,
      r = Math.sqrt(Math.max(0, 0.73 ** 2 - x * x)),
      pt = (q) =>
        Array.from({ length: 9 }, (_, j) => {
          const t = ((j / 8) * 2 - 1) * r,
            d = Math.hypot(x, t) / 0.75,
            y = 1.0 - 0.62 * Math.sqrt(Math.max(0, 1 - d * d));
          return q ? [x, y, t] : [t, y, x];
        });
    g.add(tube(pt(0), 0.011, m, 16), tube(pt(1), 0.011, m, 16));
  }
  return g;
};

// ---- pounding and roasting
E.mihbaj = () => {
  const b = pot(
      [
        [0.62, 0],
        [0.7, 0.06],
        [0.66, 0.3],
        [0.44, 0.55],
        [0.5, 0.8],
        [0.7, 1.2],
        [0.62, 1.75],
        [0.5, 2.1],
        [0.6, 2.3],
      ],
      'dark',
      0.14,
    ),
    p = pestle(3.1, 0.16, 'dark');
  p.position.set(0.06, 0.9, 0);
  p.rotation.z = -0.09;
  const st = [0.3, 1.2, 1.75].map((y) => ring([0.68, 0.71, 0.64][[0.3, 1.2, 1.75].indexOf(y)], 0.025, 'brass', y)),
    dots = Array.from({ length: 14 }, (_, i) =>
      ball(0.035, 'brass', Math.cos(i * 0.4488) * 0.7, 1.46, Math.sin(i * 0.4488) * 0.7),
    );
  return main(G(b, st, dots, p), b, { as: 'mortar', pestle: p, bed: [0.4, 1.55] });
};
E.pilon = () => {
  const b = pot(
      [
        [0.72, 0],
        [0.78, 0.06],
        [0.6, 0.4],
        [0.62, 0.7],
        [0.86, 1.2],
        [0.94, 2.0],
      ],
      'wood',
      0.16,
    ),
    p = pestle(3.6, 0.15);
  p.position.set(0.12, 1.0, 0);
  p.rotation.z = -0.12;
  return main(G(b, ring(0.64, 0.04, 'dark', 0.55), ring(0.93, 0.025, 'dark', 1.72), p), b, {
    as: 'mortar',
    pestle: p,
    bed: [0.68, 1.45],
  });
};
E.hawan = () => {
  const b = pot(
      [
        [0.6, 0],
        [0.64, 0.08],
        [0.44, 0.3],
        [0.5, 0.5],
        [0.7, 1.0],
        [0.86, 1.5],
      ],
      'brass',
      0.08,
    ),
    p = lathe(
      [
        [0, 0],
        [0.17, 0.04],
        [0.19, 0.22],
        [0.09, 0.4],
        [0.08, 1.3],
        [0.13, 1.42],
        [0.09, 1.52],
        [0.15, 1.66],
        [0, 1.72],
      ],
      'brass',
    );
  p.position.set(0.14, 0.72, 0);
  p.rotation.z = -0.22;
  return main(G(b, ring(0.56, 0.025, 'copper', 0.62), ring(0.8, 0.02, 'copper', 1.3), p), b, {
    as: 'mortar',
    pestle: p,
    bed: [0.58, 1.0],
  });
};
E.stonemortar = () => {
  const b = pot(
      [
        [0.66, 0],
        [0.84, 0.1],
        [1.0, 0.55],
        [1.02, 0.95],
      ],
      'stone',
      0.2,
    ),
    p = lathe(
      [
        [0, 0],
        [0.24, 0.06],
        [0.26, 0.3],
        [0.15, 0.75],
        [0.17, 1.2],
        [0, 1.28],
      ],
      'stone',
    );
  p.position.set(0.2, 0.5, 0);
  p.rotation.z = -0.42;
  return main(G(b, p), b, { as: 'mortar', pestle: p, bed: [0.7, 0.62] });
};
E.mihmas = () => {
  const b = pot(
      [
        [0.5, 0.1],
        [0.86, 0.16],
        [1.0, 0.34],
      ],
      'iron',
      0.05,
    ),
    leg = [0, 1, 2].map((i) => cyl(0.04, 0.04, 0.14, 'iron', Math.cos(i * 2.09) * 0.5, 0, Math.sin(i * 2.09) * 0.5)),
    rod = tube(
      [
        [0.2, 0.34, 0.3],
        [1.6, 0.72, 0.5],
        [3.1, 1.0, 0.62],
      ],
      0.03,
      'iron',
    );
  return main(
    G(
      b,
      leg,
      tube(
        [
          [0.96, 0.32, 0],
          [1.8, 0.56, 0],
          [3.3, 0.84, 0],
        ],
        0.05,
        'iron',
      ),
      ring(0.1, 0.03, 'iron', 0.86, 3.4, 0),
      rod,
      lathe(
        [
          [0, 0],
          [0.16, 0.02],
          [0.2, 0.06],
        ],
        'iron',
      )
        .translateX(0.1)
        .translateY(0.26)
        .translateZ(0.29),
    ),
    b,
    { as: 'pan', bed: [0.8, 0.2] },
  );
};
E.menkeshkesh = () => {
  const b = pot(
    [
      [0.95, 0],
      [1.2, 0.03],
      [1.32, 0.16],
    ],
    'iron',
    0.04,
  );
  return main(
    G(
      b,
      tube(
        [
          [1.3, 0.14, 0],
          [2.0, 0.3, 0],
          [3.4, 0.5, 0],
        ],
        0.045,
        'iron',
      ),
    ),
    b,
    { as: 'pan', bed: [1.1, 0.1] },
  );
};
E.comal = () =>
  G(
    lathe(
      [
        [0, 0.1],
        [1.3, 0.1],
        [1.55, 0.2],
        [1.6, 0.26],
        [1.52, 0.28],
        [1.2, 0.17],
        [0, 0.16],
      ],
      'clay',
    ),
    [0, 1, 2].map((i) =>
      mesh(
        new THREE.DodecahedronGeometry(0.2),
        'stone',
        Math.cos(i * 2.09 + 0.5) * 1.05,
        -0.02,
        Math.sin(i * 2.09 + 0.5) * 1.05,
      ),
    ),
  );
E.claypan = () => {
  const b = pot(
    [
      [0.5, 0],
      [0.92, 0.14],
      [1.08, 0.42],
    ],
    'clay',
    0.07,
  );
  return main(
    G(
      b,
      taper(
        [
          [1.0, 0.34, 0],
          [1.6, 0.5, 0],
          [2.5, 0.66, 0],
        ],
        0.11,
        0.08,
        'clay',
      ),
    ),
    b,
    { as: 'pan', bed: [0.8, 0.2] },
  );
};
E.fire = () => {
  const f = flame(1.1),
    r = rng(4);
  f.position.y = 0.22;
  return main(
    G(
      [0, 1, 2, 3, 4, 5, 6].map((i) => {
        const o = mesh(
          new THREE.DodecahedronGeometry(0.24 + r() * 0.08, 1),
          'stone',
          Math.cos(i * 0.8976) * 1.1,
          0.14,
          Math.sin(i * 0.8976) * 1.1,
        );
        o.rotation.set(r() * 3, r() * 3, 0);
        return o;
      }),
      [0, 1, 2, 3].map((i) => {
        const l = cyl(0.1, 0.13, 1.5, 'dark');
        l.position.set(Math.cos(i * 1.57) * 0.36, 0.22, Math.sin(i * 1.57) * 0.36);
        l.rotation.set(Math.sin(i * 1.57) * -1.1, 0, Math.cos(i * 1.57) * 1.1);
        return l;
      }),
      f,
    ),
    null,
    { fl: f, as: 'brazier' },
  );
};
E.lamp = () => {
  const f = flame(0.55);
  f.position.y = 1.12;
  return main(
    G(
      lathe(
        [
          [0, 0],
          [0.6, 0],
          [0.72, 0.12],
          [0.74, 0.4],
          [0.5, 0.74],
          [0.2, 0.84],
          [0.2, 0.92],
        ],
        'glass',
      ),
      lathe(
        [
          [0, 0.05],
          [0.6, 0.05],
          [0.66, 0.3],
          [0, 0.3],
        ],
        P({ color: '#5a86b8', transparent: true, opacity: 0.55, roughness: 0.1 }),
      ),
      cyl(0.2, 0.24, 0.16, 'brass', 0, 0.86),
      cyl(0.06, 0.06, 0.16, 'cloth', 0, 1.0),
      f,
    ),
    null,
    { fl: f },
  );
};
E.popper = () => {
  const b = mesh(new THREE.SphereGeometry(0.78, 48, 32), 'iron', 0, 1.35);
  b.scale.set(1.35, 1, 1);
  const c = tube(
    [
      [-1.0, 1.35, 0],
      [-1.6, 1.35, 0],
      [-1.62, 0.92, 0],
      [-1.95, 0.9, 0],
    ],
    0.045,
    'iron',
  );
  const f = flame(0.6);
  f.position.y = 0.22;
  return G(
    b,
    (() => {
      const l = mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.3, 32), 'iron', 1.12, 1.35);
      l.rotation.z = -Math.PI / 2;
      return l;
    })(),
    mesh(new THREE.TorusGeometry(0.2, 0.035, 10, 28), 'brass', 1.3, 1.35).rotateY(Math.PI / 2),
    [-1.25, 1.25].map((x) =>
      G(
        tube(
          [
            [x, 1.3, 0],
            [x - 0.02, 0.6, 0.4],
            [x, 0, 0.62],
          ],
          0.05,
          'iron',
        ),
        tube(
          [
            [x, 1.3, 0],
            [x - 0.02, 0.6, -0.4],
            [x, 0, -0.62],
          ],
          0.05,
          'iron',
        ),
      ),
    ),
    c,
    cyl(0.5, 0.56, 0.16, 'clay'),
    f,
  );
};
E.boxmill = () => {
  const k = G(
    tube(
      [
        [0, 0, 0],
        [0, 0.14, 0],
        [0.4, 0.2, 0],
        [1.0, 0.2, 0],
      ],
      0.045,
      'iron',
    ),
    cyl(0.04, 0.04, 0.22, 'iron', 1.0, 0.2),
    ball(0.12, 'dark', 1.0, 0.5),
  );
  k.position.y = 2.0;
  k.rotation.y = -0.5;
  return main(
    G(
      box(1.7, 0.12, 1.7, 'dark'),
      box(1.35, 1.1, 1.35, 'wood', 0, 0.12),
      box(1.6, 0.1, 1.6, 'dark', 0, 1.22),
      box(0.85, 0.42, 0.08, 'dark', 0, 0.32, 0.69),
      ball(0.08, 'brass', 0, 0.53, 0.78),
      pot(
        [
          [0.2, 1.32],
          [0.36, 1.42],
          [0.62, 1.9],
        ],
        'brass',
        0.03,
      ),
      tube(
        [
          [-0.6, 1.86, 0],
          [0, 2.04, 0],
          [0.6, 1.86, 0],
        ],
        0.05,
        'brass',
      ),
      k,
    ),
    null,
    { as: 'handmill', crank: k },
  );
};
E.pulper = () => {
  const d = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.9, 40), 'brass', 0, 1.35),
    w = mesh(new THREE.TorusGeometry(0.72, 0.06, 12, 48), 'iron', 0.72, 1.35);
  d.rotation.z = Math.PI / 2;
  w.rotation.y = Math.PI / 2;
  return G(
    [
      [-0.55, 0.5],
      [0.45, 0.5],
      [-0.55, -0.5],
      [0.45, -0.5],
    ].map(([x, z]) => box(0.12, 1.3, 0.12, 'wood', x, 0, z)),
    box(1.2, 0.1, 1.2, 'wood', -0.05, 0.62),
    box(1.1, 0.75, 0.12, 'iron', 0, 1.0, -0.5),
    d,
    w,
    [0, 1, 2].map((i) => {
      const s = cyl(0.03, 0.03, 1.4, 'iron', 0.72, 0);
      s.position.y = 1.35;
      s.rotation.x = i * 1.047;
      return s;
    }),
    cyl(0.05, 0.05, 0.3, 'wood', 0.9, 1.85),
    flutes(0.72, 0.3, 0.7, 4, 'red').translateY(2.2).rotateY(0.785),
  );
};
E.grater = () => {
  const b = box(0.95, 1.7, 0.08, tin(), 0, 0.25),
    r = rng(2);
  b.rotation.x = -0.22;
  return G(
    b,
    Array.from({ length: 40 }, (_, i) =>
      ball(
        0.035,
        'iron',
        -0.34 + (i % 8) * 0.097,
        0.5 + Math.floor(i / 8) * 0.24,
        0.12 - (0.5 + Math.floor(i / 8) * 0.24) * 0.1 + 0.02,
      ),
    ),
    tube(
      [
        [-0.42, 1.9, -0.2],
        [-0.3, 2.35, -0.3],
        [0.3, 2.35, -0.3],
        [0.42, 1.9, -0.2],
      ],
      0.04,
      'iron',
    ),
  );
};

// ---- stirring and drinking tools
E.ladle = () => {
  const b = pot(
    [
      [0.12, 0],
      [0.36, 0.1],
      [0.46, 0.36],
    ],
    'brass',
    0.03,
  );
  return main(
    G(
      b,
      tube(
        [
          [0.44, 0.34, 0],
          [0.62, 0.9, 0],
          [0.8, 2.2, 0],
          [1.02, 2.55, 0],
          [1.18, 2.4, 0],
        ],
        0.045,
        'brass',
      ),
    ),
    b,
  );
};
E.woodspoon = () => {
  const b = mesh(
    new THREE.SphereGeometry(0.4, 32, 16, 0, 6.29, Math.PI / 2, Math.PI / 2),
    mat('wood').clone(),
    -1.0,
    0.34,
  );
  b.material.side = 2;
  b.scale.set(1.25, 0.6, 1);
  return G(
    b,
    tube(
      [
        [-0.52, 0.32, 0],
        [0.2, 0.38, 0],
        [1.9, 0.34, 0],
      ],
      0.075,
      'wood',
    ),
  );
};
E.bombilla = () =>
  G(
    tube(
      [
        [-1.4, 0.35, 0],
        [0.6, 0.5, 0],
        [1.5, 0.72, 0],
        [1.9, 0.8, 0],
      ],
      0.055,
      tin(),
    ),
    (() => {
      const b = mesh(new THREE.SphereGeometry(0.24, 32, 20), tin(), -1.55, 0.33);
      b.scale.set(1.5, 0.55, 1);
      return b;
    })(),
    Array.from({ length: 9 }, (_, i) =>
      ball(0.028, 'plastic', -1.76 + (i % 3) * 0.2, 0.45, -0.09 + Math.floor(i / 3) * 0.09),
    ),
    [0.2, 0.34].map((x) => {
      const o = mesh(new THREE.TorusGeometry(0.065, 0.025, 10, 24), 'brass', x, x < 0.3 ? 0.455 : 0.468);
      o.rotation.y = Math.PI / 2;
      return o;
    }),
  );
E.molinillo = () => {
  const s = lathe(
      [
        [0, 0],
        [0.3, 0.04],
        [0.42, 0.3],
        [0.36, 0.58],
        [0.16, 0.72],
        [0.1, 0.9],
        [0.09, 2.6],
        [0.13, 2.72],
        [0, 2.78],
      ],
      'wood',
    ),
    n = Array.from({ length: 10 }, (_, i) => {
      const o = box(0.05, 0.44, 0.1, 'dark', Math.cos(i * 0.628) * 0.39, 0.1, Math.sin(i * 0.628) * 0.39);
      o.rotation.y = -i * 0.628;
      return o;
    }),
    r = [0.98, 1.16].map((y) => {
      const t = mesh(new THREE.TorusGeometry(0.17, 0.05, 12, 40), 'dark', 0.02, y);
      t.rotation.x = Math.PI / 2;
      return t;
    });
  return G(s, n, r, ring(0.1, 0.02, 'dark', 1.9));
};
E.stick = () => {
  const b = box(0.2, 2.9, 0.05, bamboo());
  b.rotation.z = 0.3;
  const p = box(0.34, 0.8, 0.06, bamboo(), -0.4, 1.9);
  p.rotation.z = 0.3;
  return G(b, p);
};
E.frother = () => {
  const b = lathe(
      [
        [0, 1.15],
        [0.14, 1.17],
        [0.2, 1.4],
        [0.2, 2.7],
        [0.13, 2.86],
        [0, 2.88],
      ],
      'plastic',
    ),
    g = G(b, cyl(0.03, 0.03, 1.1, tin(), 0, 0.1), box(0.1, 0.22, 0.05, 'red', 0, 2.2, 0.2));
  for (let i = 0; i < 3; i++) g.add(ring(0.22, 0.022, tin(), 0.08 + i * 0.035));
  return g;
};
E.handmixer = () => {
  const b = box(1.7, 0.62, 0.62, enamel('#eef0ea'), 0.1, 1.6);
  return G(
    b,
    tube(
      [
        [-0.55, 2.2, 0],
        [-0.4, 2.62, 0],
        [0.6, 2.62, 0],
        [0.8, 2.2, 0],
      ],
      0.1,
      'plastic',
    ),
    [-0.17, 0.17].map((z) => {
      const w = MODELS.whisk();
      w.scale.set(0.6, 0.75, 0.6);
      w.position.set(-0.35, 0, z);
      return w;
    }),
    ball(0.1, 'red', 0.95, 1.92, 0.2),
  );
};

// ---- cups, glasses and bowls
const trio = (f) =>
  G([0, 1, 2].map((i) => put(f(i), Math.sin(i * 2.1 + 0.6) * 0.78, 0, Math.cos(i * 2.1 + 0.6) * 0.62, 0.85, i)));
E.smallcups = () =>
  trio((i) =>
    G(
      cupBody(0.42, 0.56, ['porcelain', enamel('#dfe9ea'), 'porcelain'][i]),
      handle(0.38, 0.16, 0.42, 0.2, 0.03, 'porcelain'),
      ring(0.42, 0.014, ['red', 'blue', 'brass'][i], 0.54),
    ),
  );
E.widecup = () => {
  const b = cupBody(0.72, 0.66);
  b.position.y = 0.08;
  return main(G(b, saucer(1.18), handle(0.66, 0.25, 0.58, 0.32, 0.045, 'porcelain')), b);
};
E.greencup = () => {
  const e = enamel('#2f6f5a'),
    b = cupBody(0.6, 0.66, e);
  b.position.y = 0.08;
  return main(G(b, saucer(1.05, e), handle(0.55, 0.25, 0.58, 0.3, 0.045, e)), b);
};
E.bowl = () => {
  const b = pot(
    [
      [0.4, 0],
      [0.42, 0.1],
      [0.78, 0.36],
      [0.98, 0.85],
    ],
    'porcelain',
    0.05,
  );
  return main(G(b, ring(0.985, 0.02, 'blue', 0.84), ring(0.84, 0.015, 'blue', 0.5)), b, { as: 'finjan' });
};
E.piala = () => {
  const b = pot(
      [
        [0.26, 0],
        [0.28, 0.08],
        [0.56, 0.28],
        [0.7, 0.66],
      ],
      'porcelain',
      0.035,
    ),
    n = Array.from({ length: 12 }, (_, i) => {
      const o = mesh(
        new THREE.SphereGeometry(0.09, 12, 8),
        'blue',
        Math.cos(i * 0.5236) * 0.6,
        0.42,
        Math.sin(i * 0.5236) * 0.6,
      );
      o.scale.setScalar(0.72);
      return o;
    });
  return main(G(b, n, ring(0.7, 0.022, 'brass', 0.65), ring(0.5, 0.016, 'blue', 0.24)), b, { as: 'finjan' });
};
E.kuksa = () => {
  const b = pot(
      [
        [0.4, 0],
        [0.72, 0.12],
        [0.84, 0.45],
        [0.78, 0.72],
      ],
      'wood',
      0.09,
    ),
    h = mesh(new THREE.TorusGeometry(0.2, 0.085, 14, 32), 'wood', 1.05, 0.6);
  h.rotation.x = Math.PI / 2;
  h.scale.set(1.25, 1, 1);
  return main(
    G(
      b,
      h,
      tube(
        [
          [1.22, 0.6, 0.05],
          [1.4, 0.35, 0.2],
          [1.35, 0.02, 0.28],
        ],
        0.03,
        'stained',
      ),
    ),
    b,
  );
};
E.woodmug = () => {
  const b = pot(
    [
      [0.5, 0],
      [0.56, 0.05],
      [0.62, 1.0],
    ],
    'wood',
    0.09,
  );
  return main(
    G(
      b,
      handle(0.6, 0.25, 0.8, 0.34, 0.07, 'dark'),
      [0.2, 0.85].map((y) => ring(0.6, 0.03, 'dark', y)),
    ),
    b,
  );
};
E.tinmug = () => {
  const e = enamel('#eef0ea'),
    b = pot(
      [
        [0.56, 0],
        [0.6, 0.04],
        [0.6, 1.0],
        [0.63, 1.04],
      ],
      e,
      0.03,
      { soft: false },
    );
  return main(G(b, handle(0.6, 0.25, 0.85, 0.36, 0.045, e), ring(0.63, 0.03, 'blue', 1.05)), b);
};
E.metalcup = () => {
  const b = pot(
    [
      [0.5, 0],
      [0.54, 0.04],
      [0.6, 1.0],
      [0.64, 1.04],
    ],
    tin(),
    0.025,
    { soft: false },
  );
  return main(G(b, handle(0.58, 0.25, 0.85, 0.34, 0.035, tin()), ring(0.57, 0.018, tin(), 0.5)), b);
};
E.milkcan = () => {
  const b = pot(
    [
      [0.56, 0],
      [0.58, 0.04],
      [0.58, 1.15],
    ],
    tin(),
    0.02,
    { soft: false },
  );
  return main(
    G(
      b,
      cyl(0.585, 0.585, 0.78, enamel('#f3dcae'), 0, 0.18, 0, 48, true),
      cyl(0.59, 0.59, 0.2, 'red', 0, 0.46, 0, 48, true),
      tube(
        [
          [-0.5, 1.12, 0],
          [-0.3, 1.75, 0],
          [0, 1.95, 0],
          [0.3, 1.75, 0],
          [0.5, 1.12, 0],
        ],
        0.02,
        'red',
      ),
    ),
    b,
  );
};
E.foamcup = () => {
  const w = P({ color: '#fbfbf7', roughness: 0.9 }),
    b = pot(
      [
        [0.52, 0],
        [0.55, 0.04],
        [0.7, 1.35],
        [0.74, 1.4],
      ],
      w,
      0.05,
      { soft: false },
    );
  return main(
    G(
      b,
      [0, 1, 2, 3].map((i) =>
        put(
          pot(
            [
              [0.14, 0],
              [0.2, 0.32],
            ],
            w,
            0.015,
            { soft: false },
          ),
          1.15 + (i % 2) * 0.5,
          0,
          -0.35 + Math.floor(i / 2) * 0.6,
        ),
      ),
    ),
    b,
  );
};
E.bottle = () => {
  const w = P({ color: '#cfe6ea', transparent: true, opacity: 0.45, roughness: 0.08 });
  return G(
    lathe(
      [
        [0, 0],
        [0.5, 0],
        [0.54, 0.08],
        [0.54, 1.5],
        [0.22, 2.0],
        [0.2, 2.25],
      ],
      w,
    ),
    cyl(0.5, 0.5, 1.25, P({ color: '#7a4a28', transparent: true, opacity: 0.85, roughness: 0.2 }), 0, 0.06),
    cyl(0.24, 0.24, 0.2, 'blue', 0, 2.22),
    cyl(0.55, 0.55, 0.5, enamel('#d7a548'), 0, 0.6, 0, 48, true),
  );
};
E.waterglass = () => {
  const b = pot(
    [
      [0.4, 0],
      [0.42, 0.05],
      [0.46, 1.1],
    ],
    'glass',
    0.03,
  );
  return main(
    G(b, cyl(0.4, 0.37, 0.82, P({ color: '#bfe0e6', transparent: true, opacity: 0.55, roughness: 0.02 }), 0, 0.06)),
    b,
  );
};
E.istikan = () => {
  const b = pot(
    [
      [0.3, 0.1],
      [0.4, 0.2],
      [0.42, 0.45],
      [0.3, 0.75],
      [0.42, 1.12],
    ],
    'glass',
    0.025,
  );
  return main(
    G(b, saucer(0.8, 'porcelain'), ring(0.42, 0.014, 'brass', 1.12), ...fill(cyl(0.34, 0.34, 0.3, 'coffee', 0, 0.16))),
    b,
    { as: 'glass' },
  );
};
E.irish = () => {
  const b = pot(
    [
      [0.12, 0.72],
      [0.5, 0.86],
      [0.56, 1.3],
      [0.5, 1.9],
    ],
    'glass',
    0.03,
  );
  return main(
    G(
      b,
      cyl(0.52, 0.55, 0.06, 'glass'),
      cyl(0.09, 0.12, 0.68, 'glass', 0, 0.06),
      handle(0.52, 1.0, 1.6, 0.32, 0.045, 'glass'),
      ...fill(cyl(0.48, 0.46, 0.62, 'coffee', 0, 0.92)),
      ...fill(cyl(0.47, 0.49, 0.2, 'milk', 0, 1.55)),
    ),
    b,
    { as: 'glass' },
  );
};
E.coupe = () => {
  const b = pot(
    [
      [0.08, 1.2],
      [0.5, 1.36],
      [0.8, 1.8],
    ],
    'glass',
    0.025,
  );
  return main(G(b, cyl(0.5, 0.54, 0.05, 'glass'), cyl(0.05, 0.07, 1.16, 'glass', 0, 0.05)), b, { as: 'glass' });
};
E.bicerin = () => {
  const b = pot(
    [
      [0.3, 0.3],
      [0.44, 0.42],
      [0.48, 1.15],
    ],
    'glass',
    0.03,
  );
  return main(
    G(
      b,
      cyl(0.44, 0.46, 0.07, 'glass'),
      cyl(0.12, 0.16, 0.24, 'glass', 0, 0.07),
      ...fill(cyl(0.4, 0.38, 0.22, P({ color: '#3a1a0d', roughness: 0.3 }), 0, 0.4)),
      ...fill(cyl(0.42, 0.4, 0.16, 'coffee', 0, 0.63)),
      ...fill(cyl(0.44, 0.42, 0.2, 'milk', 0, 0.8)),
      handle(0.46, 0.5, 1.0, 0.26, 0.035, tin()),
    ),
    b,
    { as: 'glass' },
  );
};
E.holderglass = () => {
  const b = pot(
    [
      [0.44, 0.06],
      [0.46, 0.1],
      [0.5, 1.5],
    ],
    'glass',
    0.03,
  );
  return main(
    G(
      b,
      cyl(0.5, 0.52, 0.06, 'brass'),
      cyl(0.51, 0.5, 0.62, 'brass', 0, 0.06, 0, 48, true),
      handle(0.5, 0.12, 0.62, 0.4, 0.05, 'brass'),
      [0.18, 0.5].map((y) => ring(0.515, 0.02, 'brass', y)),
      ...fill(cyl(0.45, 0.44, 0.95, 'coffee', 0, 0.12)),
    ),
    b,
    { as: 'glass' },
  );
};
E.handleglass = () => {
  const b = pot(
    [
      [0.42, 0],
      [0.45, 0.06],
      [0.5, 1.25],
    ],
    'glass',
    0.035,
  );
  return main(
    G(
      b,
      handle(0.48, 0.3, 1.0, 0.32, 0.05, 'glass'),
      ...fill(cyl(0.41, 0.385, 0.7, 'coffee', 0, 0.06)),
      ...fill(
        lathe(
          [
            [0, 1.45],
            [0.2, 1.32],
            [0.42, 1.1],
            [0.45, 0.76],
            [0, 0.76],
          ],
          'milk',
        ),
      ),
    ),
    b,
    { as: 'glass' },
  );
};
// Argentina's jarrito: the same handled glass, filled almost to the rim with coffee and a thin
// crema, no cream
E.jarrito = () => {
  const b = pot(
    [
      [0.42, 0],
      [0.45, 0.06],
      [0.5, 1.25],
    ],
    'glass',
    0.035,
  );
  return main(
    G(
      b,
      handle(0.48, 0.3, 1.0, 0.32, 0.05, 'glass'),
      ...fill(cyl(0.445, 0.385, 0.96, 'coffee', 0, 0.06)),
      ...fill(cyl(0.448, 0.445, 0.045, crema(), 0, 1.02)),
    ),
    b,
    { as: 'glass' },
  );
};
E.spoonglass = () => {
  const b = pot(
    [
      [0.42, 0],
      [0.45, 0.06],
      [0.5, 1.2],
    ],
    'glass',
    0.035,
  );
  return main(
    G(
      b,
      ...fill(cyl(0.41, 0.385, 0.8, 'coffee', 0, 0.06)),
      ...fill(
        tube(
          [
            [-0.2, 0.2, 0],
            [0.3, 1.4, 0],
            [0.5, 1.95, 0],
          ],
          0.03,
          tin(),
        ),
      ),
    ),
    b,
    { as: 'glass' },
  );
};
E.cupping = () =>
  G(
    [0, 1, 2, 3].map((i) =>
      put(
        pot(
          [
            [0.34, 0],
            [0.38, 0.05],
            [0.5, 0.55],
          ],
          'porcelain',
          0.035,
        ),
        -1.35 + i * 0.9,
        0,
        (i % 2) * 0.3,
      ),
    ),
    [0, 1, 2, 3].map((i) => {
      const d = disc(0.44, 'grounds');
      d.position.set(-1.35 + i * 0.9, 0.46, (i % 2) * 0.3);
      return d;
    }),
    put(MODELS.spoon(), 0.2, 0.02, 1.05, 0.6, 0.3),
  );
E.gourdcup = () => {
  const b = pot(
    [
      [0.2, 0],
      [0.62, 0.22],
      [0.74, 0.62],
      [0.62, 0.98],
    ],
    'gourd',
    0.05,
  );
  return main(
    G(
      b,
      Array.from({ length: 12 }, (_, i) =>
        ball(0.04, 'dark', Math.cos(i * 0.5236) * 0.735, 0.62, Math.sin(i * 0.5236) * 0.735),
      ),
      ring(0.66, 0.02, 'dark', 0.9),
    ),
    b,
  );
};
// ---- the picker's field kit and the cupping table
const wax = (k, o) => () => (em[k] ||= Object.assign(P(o), { userData: { shared: true } })),
  redGrip = wax('grip', { color: '#a8261c', roughness: 0.42, clearcoat: 0.5 }),
  steelBlade = wax('blade', { color: '#c9ced0', metalness: 0.85, roughness: 0.24, side: 2 }),
  rubber = wax('rub', { color: '#27395f', roughness: 0.55, clearcoat: 0.2 }),
  hide = wax('hide', { color: '#6d4226', roughness: 0.62 }),
  leaf0 = wax('page', { color: '#eee0bd', roughness: 0.9 });
const slab = (pts, d, m) => {
  const s = new THREE.Shape(pts.map((a) => new THREE.Vector2(...a))),
    g = new THREE.ExtrudeGeometry(s, {
      depth: d,
      bevelEnabled: true,
      bevelSize: 0.02,
      bevelThickness: 0.02,
      bevelSegments: 2,
      curveSegments: 10,
    });
  g.translate(0, 0, -d / 2);
  return mesh(g, m);
};
E.shears = () => {
  const half = (q) => {
    const g = G(
      tube(
        [
          [0, 0, 0],
          [0.16 * q, -0.35, 0],
          [0.34 * q, -0.95, 0],
          [0.3 * q, -1.7, 0],
          [0.16 * q, -2.15, 0],
        ],
        0.1,
        redGrip(),
      ),
      slab(
        q > 0
          ? [
              [-0.1, -0.05],
              [0.14, 0.1],
              [0.24, 0.55],
              [0.16, 1.05],
              [-0.06, 1.42],
              [-0.1, 0.8],
            ]
          : [
              [0.06, -0.05],
              [-0.16, 0.12],
              [-0.24, 0.5],
              [-0.16, 0.92],
              [-0.02, 1.15],
              [0.02, 0.7],
            ],
        0.05,
        steelBlade(),
      ),
    );
    g.position.z = q * 0.035;
    g.rotation.z = -0.2 * q;
    return g;
  };
  const k = G(
    half(1),
    half(-1),
    mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 24).rotateX(Math.PI / 2), 'steel'),
    tube(
      [
        [-0.12, -0.55, 0],
        [0, -0.42, 0],
        [0.12, -0.55, 0],
      ],
      0.028,
      'steel',
    ),
  );
  k.rotation.z = -0.62;
  k.position.y = 1.7;
  return G(k);
};
E.refractometer = () => {
  const k = G(
    mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.5, 40), rubber()),
    [0.55, 0.4, 0.25, 0.1, -0.05, -0.2].map((y) =>
      mesh(new THREE.TorusGeometry(0.245, 0.018, 8, 40).rotateX(Math.PI / 2), rubber(), 0, y),
    ),
    mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.5, 36), 'steel', 0, 0.95),
    mesh(new THREE.CylinderGeometry(0.33, 0.25, 0.42, 40), 'black', 0, -0.92),
    mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 36), 'glass', 0, -1.13),
    slab(
      [
        [-0.19, 1.15],
        [0.19, 1.15],
        [0.19, 1.32],
        [-0.19, 1.95],
      ],
      0.3,
      'steel',
    ),
    (() => {
      const o = mesh(
        new THREE.BoxGeometry(0.4, 0.74, 0.05),
        P({ color: '#cfe6ea', transparent: true, opacity: 0.75, roughness: 0.1 }),
        0.06,
        1.66,
        0,
      );
      o.rotation.set(0, Math.PI / 2, 0);
      o.rotation.z = 0.54;
      return o;
    })(),
  );
  k.rotation.z = -0.95;
  k.position.y = 1.35;
  return G(k);
};
E.notebook = () => {
  const k = G(
    box(1.75, 0.09, 2.3, hide()),
    box(1.62, 0.26, 2.16, leaf0(), 0.05, 0.09),
    box(1.75, 0.09, 2.3, hide(), 0, 0.34),
    mesh(new THREE.CylinderGeometry(0.21, 0.21, 2.3, 24, 1, false, Math.PI, Math.PI), hide(), -0.86, 0.215),
    [0.4, 1.1, 1.8].map((z) => ring(0.17, 0.024, 'brass', 0.22, -0.92, z - 1.15)),
    box(0.12, 0.47, 2.34, 'dark', 0.55, -0.01),
    tube(
      [
        [1.02, 0.16, -0.8],
        [1.02, 0.16, 0.7],
      ],
      0.055,
      'brass',
    ),
    box(0.7, 0.02, 0.5, 'paper', -0.18, 0.43, -0.35),
  );
  k.children
    .filter((o) => o.geometry.type === 'TorusGeometry')
    .forEach((o) => {
      o.rotation.set(0, 0, 0);
    });
  k.rotation.set(0.55, -0.5, 0.12);
  k.position.y = 0.7;
  return G(k);
};
E.fieldbasket = () => {
  const K = ['#c79a5b', '#a8783f', '#d9b274'].map((c) => P({ color: c, roughness: 0.7 })),
    rs = Array.from({ length: 11 }, (_, i) =>
      ring(0.78 + Math.sin((i / 10) * 1.5) * 0.42, 0.085, K[i % 3], 0.08 + i * 0.125),
    ),
    st = Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * 6.283;
      return tube(
        [0, 0.35, 0.7, 1].map((t) => {
          const q = 0.8 + Math.sin(t * 1.5) * 0.42 + (i % 2 ? 0.05 : -0.03);
          return [Math.cos(a) * q, 0.05 + t * 1.3, Math.sin(a) * q];
        }),
        0.04,
        K[1],
        10,
      );
    }),
    red = P({ color: '#9c1220', roughness: 0.28, clearcoat: 1 }),
    top = Array.from({ length: 34 }, (_, i) => {
      const a = i * 2.4,
        q = Math.sqrt(i / 34) * 0.98;
      return mesh(
        new THREE.SphereGeometry(0.165, 18, 12),
        red,
        Math.cos(a) * q,
        1.32 + (1 - q) * 0.22 + (i % 3) * 0.03,
        Math.sin(a) * q,
      );
    });
  return G(
    rs,
    st,
    top,
    mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.08, 40), K[1], 0, 0.05),
    tube(
      [
        [-1.18, 1.3, 0],
        [-0.95, 2.1, 0],
        [0, 2.55, 0],
        [0.95, 2.1, 0],
        [1.18, 1.3, 0],
      ],
      0.07,
      K[0],
    ),
  );
};
Object.assign(MODELS, E);
export const LOCAL = Object.keys(E);

// ---- the same shape in another material: "copper", "enamel.b3322b", "clay.2b2624"
const tint = (n, c) => {
    const o = mat(n);
    if (!c) return o;
    const m = o.clone();
    m.onBeforeCompile = o.onBeforeCompile;
    m.customProgramCacheKey = o.customProgramCacheKey;
    m.userData = { ...o.userData };
    m.color.set(c);
    return m;
  },
  skins = {},
  // the studio light lifts every colour, so a painted one starts deeper
  deep = (c) => c && '#' + new THREE.Color(c).multiplyScalar(0.62).getHexString();
const SKIN = {
  copper: () => mat('copper'),
  brass: () => mat('brass'),
  iron: () => mat('iron'),
  stone: () => mat('stone'),
  gourd: () => mat('gourd'),
  pewter,
  steel: (c) => (c ? P({ color: c, metalness: 0.7, roughness: 0.36 }) : tin()),
  alu: (c) => P({ color: c || '#c3c5c4', metalness: 0.62, roughness: 0.42 }),
  silver: (c) => P({ color: c || '#d8d6cf', metalness: 0.92, roughness: 0.18 }),
  enamel: (c) => enamel(deep(c) || '#eef0ea'),
  porcelain: (c) =>
    c ? P({ color: deep(c), roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.04 }) : mat('porcelain'),
  stoneware: (c) => P({ color: deep(c) || '#e2d3b4', roughness: 0.44, clearcoat: 0.55, clearcoatRoughness: 0.38 }),
  clay: (c) => tint('clay', deep(c)),
  wood: (c) => tint('wood', deep(c)),
  glass: (c) =>
    c ? P({ color: c, transparent: true, opacity: 0.62, roughness: 0.08, side: 2, depthWrite: false }) : mat('glass'),
  plastic: (c) => P({ color: c || '#f1efe7', roughness: 0.42, clearcoat: 0.3 }),
};
wear.on = (g, look) => {
  const [n, c] = look.split('.'),
    M = (skins[look] ||= SKIN[n]?.(c && '#' + c));
  if (!M) return;
  M.userData.shared = true;
  const plain = !/porcelain|stoneware|enamel/.test(n),
    deco = [mat('blue'), mat('red')];
  const id = (m) => m.userData.of || m.uuid,
    own = { brazier: ['clay'], boxmill: ['wood', 'dark'] }[g.userData.kind]?.map((n) => mat(n).uuid);
  let from = own;
  if (!from) {
    let most = 0;
    const b = new THREE.Box3(),
      z = new THREE.Vector3(),
      sum = new Map();
    g.updateMatrixWorld(true);
    g.traverse((o) => {
      if (!o.isMesh || o.userData.fill) return;
      b.setFromObject(o).getSize(z);
      const v = z.x * z.y + z.y * z.z + z.x * z.z,
        m = id(o.material),
        q = (sum.get(m) || 0) + v;
      sum.set(m, q);
      if (q > most) {
        most = q;
        from = [m];
      }
    });
  }
  // painted dots and lines belong on glaze only
  g.traverse((o) => {
    if (!o.isMesh || o.userData.fill) return;
    if (from.includes(id(o.material))) o.material = M;
    else if (plain && deco.includes(o.material)) o.visible = false;
  });
};
