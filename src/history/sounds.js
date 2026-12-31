// What a page of the history book sounds like: every sound is made here, softly, from tones and
// noise. No recordings.
import * as A from '../engine/audio.js';
let K = 1;
const tone = (f, t, d, v, ty) => A.tone(f, t, d, v * K, ty),
  puff = (f, d, v, q, t, up) => A.puff(f, d, v * K, q, t, up),
  sweep = (f, g, t, d, v, ty) => A.sweep(f, g, t, d, v * K, ty);

const R = (a, b) => a + Math.random() * (b - a),
  I = (a, b) => Math.floor(R(a, b + 1)),
  each = (n, f) => {
    for (let i = 0; i < n; i++) f(i);
  };
const mumble = (v = 1) => {
  const p = R(95, 210),
    n = I(4, 8);
  let t = 0;
  each(n, (i) => {
    const d = R(0.09, 0.19);
    puff(R(320, 760), d, 0.1 * v, 5, t);
    tone(p * R(0.94, 1.1), t, d, 0.012 * v, 'triangle');
    t += d + (Math.random() < 0.2 ? 0.14 : 0.02);
  });
};
// id: [seconds between two calls, what sounds, words for the card]
const S = {
  paper: [
    2.6,
    () => {
      puff(5200, 0.14, 0.09, 0.8);
      puff(3700, 0.22, 0.06, 0.7, 0.12);
    },
    'paper',
  ],
  voices: [2.1, () => mumble(), 'voices'],
  market: [1.1, () => mumble(0.8), 'a market crowd'],
  cups: [
    2.7,
    () =>
      each(I(1, 3), (i) => {
        const f = R(1700, 2300);
        tone(f, i * 0.16, 0.4, 0.028);
        tone(f * 1.5, i * 0.16 + 0.004, 0.28, 0.014);
      }),
    'cups',
  ],
  birds: [
    2.4,
    () => {
      const f = R(2300, 3900);
      each(I(2, 5), (i) => sweep(f, f * R(1.12, 1.42), i * 0.13, 0.08, 0.024));
    },
    'birds',
  ],
  gulls: [4, () => each(I(2, 3), (i) => sweep(1500, 880, i * 0.34, 0.26, 0.026, 'triangle')), 'gulls'],
  leaves: [2.8, () => puff(R(2800, 4600), 1.1, 0.035, 0.5, 0, 0.35), 'leaves'],
  insects: [
    1.5,
    () => {
      const f = R(4100, 4900);
      each(9, (i) => tone(f, i * 0.055, 0.03, 0.009));
    },
    'insects',
  ],
  goats: [
    4.6,
    () =>
      each(2, (i) => {
        const f = R(430, 560);
        each(7, (j) => tone(f * (1 - j * 0.02), i * 0.8 + j * 0.055, 0.05, 0.02, 'sawtooth'));
      }),
    'goats',
  ],
  steps: [2.6, () => each(4, (i) => puff(170 + (i % 2) * 50, 0.09, 0.22, 1, i * 0.46)), 'footsteps'],
  hooves: [1.4, () => each(4, (i) => puff(i % 2 ? 820 : 1080, 0.045, 0.2, 5, i * 0.3 + (i % 2) * 0.05)), 'hooves'],
  wheels: [1.5, () => each(5, (i) => puff(R(120, 250), 0.26, 0.11, 1, i * 0.28)), 'wheels'],
  street: [
    3.6,
    () => {
      puff(R(260, 460), 1.8, 0.07, 0.5, 0, 0.7);
      if (Math.random() < 0.3) {
        tone(392, 0.5, 0.22, 0.018, 'triangle');
        tone(494, 0.5, 0.22, 0.014, 'triangle');
      }
    },
    'the street',
  ],
  train: [1.0, () => each(4, (i) => puff(i % 4 ? 480 : 620, 0.14, i % 4 ? 0.09 : 0.14, 1, i * 0.25)), 'a train'],
  beans: [2.9, () => each(I(12, 20), () => puff(R(2100, 4200), 0.02, 0.1, 3, R(0, 0.8))), 'beans'],
  sack: [
    3.3,
    () => {
      puff(110, 0.22, 0.55, 0.8);
      puff(900, 0.16, 0.05, 0.6, 0.03);
    },
    'sacks',
  ],
  hoe: [
    1.9,
    () => {
      puff(420, 0.11, 0.24, 1, 0.1);
      puff(1700, 0.05, 0.07, 1, 0.1);
    },
    'a hoe in the soil',
  ],
  chairs: [4.2, () => each(6, (i) => puff(R(280, 360), 0.06, 0.09, 4, i * 0.045)), 'chairs'],
  hammer: [
    2.7,
    () =>
      each(3, (i) => {
        tone(1380, i * 0.36, 0.1, 0.035);
        puff(2500, 0.03, 0.14, 2, i * 0.36);
      }),
    'a hammer',
  ],
  mortar: [
    2.2,
    () =>
      each(4, (i) => {
        tone(205, i * 0.52, 0.09, 0.075);
        puff(520, 0.07, 0.17, 1.4, i * 0.52);
      }),
    'the mortar',
  ],
  pen: [2.3, () => each(I(4, 7), (i) => puff(R(4300, 5600), R(0.05, 0.15), 0.03, 2, i * 0.17)), 'a pen'],
  type: [
    2.4,
    () => {
      const n = I(5, 10);
      let t = 0;
      each(n, () => {
        puff(R(2600, 3400), 0.024, 0.14, 2, t);
        t += R(0.09, 0.2);
      });
      if (Math.random() < 0.35) tone(2090, t + 0.1, 0.6, 0.03);
    },
    'a typewriter',
  ],
  press: [
    2.4,
    () => {
      puff(150, 0.17, 0.3, 1);
      tone(88, 0, 0.12, 0.07);
      puff(900, 0.08, 0.08, 1, 0.42);
      puff(2400, 0.16, 0.03, 1, 0.9);
    },
    'the printing press',
  ],
  machine: [
    0.8,
    () =>
      each(2, (i) => {
        puff(180, 0.1, 0.13, 1.4, i * 0.4);
        tone(62, i * 0.4, 0.12, 0.03);
      }),
    'machines',
  ],
  grinder: [3.4, () => each(16, (i) => puff(R(560, 820), 0.09, 0.09, 1.4, i * 0.075)), 'grinding'],
  water: [
    2.7,
    () => {
      puff(R(700, 1100), 0.7, 0.045, 0.7, 0, 0.2);
      each(I(1, 3), (i) => sweep(780, 1350, 0.4 + i * 0.2, 0.06, 0.02));
    },
    'water',
  ],
  steam: [3.6, () => puff(6000, 1.3, 0.045, 0.5, 0, 0.2), 'steam'],
  fire: [
    1.1,
    () => {
      each(I(3, 7), () => puff(R(1100, 3400), 0.014, 0.13, 4, R(0, 1)));
      puff(300, 1.1, 0.03, 0.5, 0, 0.3);
    },
    'a fire',
  ],
  ship: [
    3.9,
    () => {
      each(6, (i) => tone(R(118, 170), i * 0.07, 0.09, 0.016, 'sawtooth'));
      puff(260, 0.8, 0.06, 0.6, 0.2, 0.3);
    },
    'a creaking ship',
  ],
  clap: [2.6, () => each(26, () => puff(R(1100, 1900), 0.028, 0.085, 1.2, R(0, 1.3))), 'applause'],
  bell: [
    4.8,
    () => {
      [
        [1, 0.045],
        [2.76, 0.018],
        [5.4, 0.008],
      ].forEach(([k, v]) => tone(520 * k, 0, 2.6 / k ** 0.4, v));
    },
    'a bell',
  ],
  music: [
    3.2,
    () => {
      const P = [0, 2, 4, 7, 9, 12];
      let t = 0;
      each(I(4, 7), () => {
        tone(294 * 2 ** (P[I(0, 5)] / 12), t, 0.7, 0.024, 'triangle');
        t += R(0.2, 0.4);
      });
    },
    'music',
  ],
  drums: [
    2.2,
    () =>
      each(5, (i) => {
        sweep(i % 2 ? 150 : 112, i % 2 ? 105 : 66, i * 0.28 + (i === 4 ? 0.08 : 0), 0.2, 0.085);
        puff(300, 0.05, 0.06, 1, i * 0.28);
      }),
    'drums',
  ],
  surf: [4.2, () => puff(R(420, 640), 3.8, 0.085, 0.4, 0, 1.5), 'the surf'],
  river: [2.0, () => puff(R(800, 1200), 2.4, 0.035, 0.5, 0, 0.7), 'the river'],
  wind: [3.4, () => puff(R(320, 640), 3.4, 0.075, 0.7, 0, 1.3), 'wind'],
  rain: [
    1.4,
    () => {
      puff(2600, 1.8, 0.03, 0.3, 0, 0.4);
      each(5, () => puff(R(2400, 5000), 0.014, 0.05, 4, R(0, 1.3)));
    },
    'rain',
  ],
};
// measured, so that every sound is about equally soft
const GAIN = {
  drums: 0.32,
  bell: 0.4,
  press: 0.62,
  mortar: 0.62,
  surf: 0.62,
  gulls: 0.6,
  voices: 2.8,
  market: 3,
  hooves: 3.2,
  wheels: 2.9,
  beans: 2.8,
  clap: 2.5,
  steps: 2.5,
  grinder: 2.3,
  train: 2.3,
  fire: 2.5,
  goats: 2.3,
  insects: 2.6,
  chairs: 4.5,
  pen: 1.8,
  type: 1.5,
  ship: 1.5,
  hoe: 1.4,
  water: 1.3,
  river: 1.2,
};
const play = (id) => {
  K = 2.6 * (GAIN[id] || 1);
  S[id][1]();
  K = 1;
};
let on = [],
  next = [];
const SAD = new Set(['music', 'clap', 'drums']);
export const amb = {
  set(ids, sober) {
    on = (ids || []).filter((k) => S[k] && !(sober && SAD.has(k))).slice(0, 4);
    next = on.map((_, i) => 1.2 + i * 0.7);
  },
  stop() {
    on = [];
  },
  tick(dt) {
    for (let i = 0; i < on.length; i++) {
      next[i] -= dt;
      if (next[i] <= 0) {
        const gap = S[on[i]][0];
        play(on[i]);
        next[i] = gap * R(0.85, 1.5);
      }
    }
  },
  now() {
    on.forEach((k, i) => setTimeout(() => play(k), i * 620));
  },
  words: (ids) => (ids || []).filter((k) => S[k]).map((k) => S[k][2]),
};
