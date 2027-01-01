// The field sketchbook. Every country's animal lives in the game: on its relief map, between the
// rows of its farms and in its history book.
// It is a pencil sketch on paper until you spot it. Then it is inked, gets its page in the journal,
// and stays on the map in colour.
import { THREE, app, canvas, clamp, lerp, hash, rng, esc, the, calm, ease, $ } from '../engine/core.js';
import { store, save } from '../engine/store.js';
import * as S from '../art/emblems.js';
import * as R from './research.js';
import { spotted, painted } from './emblem-cards.js';
import * as Art from './paintings.js';
import { weave } from '../art/engraved-views.js';
import { sfx } from '../engine/audio.js';

export const pace = { k: 1 };
let H;
const TAU = 6.2832,
  SEA = new Set(['GR', 'KM', 'DK']),
  // these keep to the water; those are drawn sitting or rearing, but on the ground and not on a
  // branch
  FOOT = new Set(['SL', 'MG', 'AU', 'BF', 'KN', 'BB', 'CA']);
// over, ico, W, look, go, changed
export const setupWild = (h) => {
  H = h;
  app.after = tick;
};
export const has = (iso) => !!(S.title(iso, 'ani') && S.art(iso, 'ani'));
export const count = () => Object.keys(store.sketch || {}).length;
export const total = () => H.W.order.filter(has).length;
const big = (k) =>
  /^ele|giraffe|rhino|hippo|bison|buffalo|camel|coela|dolphin/.test(k)
    ? 1.25
    : /doctor|robin|goldcrest|finch|sunbird|wagtail|dipper|bulbul|swallow|palmchat|thrush|blackbird|yiguirro|kiskadee|troupial|hornero|kingfisher|magpie/.test(
          k,
        )
      ? 0.74
      : 1;

// ================= the paper animal =================
// legs, tails and wings are pinned groups in the drawing: pose turns them by hand, p runs from 0 to
// 1 through one step
const PIN = /<g class="((?:lg|tl|tr|er|wn|wf|fn)(?: [ab])?)" style="transform-origin:(-?[\d.]+)px (-?[\d.]+)px">/g;
const turn = (c, x, y, p) => {
  const s = Math.sin(p * TAU),
    o = 0.5 - 0.5 * Math.cos(p * TAU),
    k = c.slice(0, 2),
    z = (q) => `translate(${x} ${y}) scale(${q}) translate(${-x} ${-y})`;
  return k === 'wn' || k === 'wf'
    ? z(`1 ${(1 - 1.42 * o).toFixed(3)}`)
    : k === 'fn'
      ? z(`${(1 - 0.28 * o).toFixed(3)} 1`)
      : `rotate(${((k === 'lg' ? 11 : k === 'er' ? 0 : 5) * (c.endsWith('b') ? -s : s)).toFixed(2)} ${x} ${y})`;
};
export const pose = (svg, p) => svg.replace(PIN, (_, c, x, y) => `<g transform="${turn(c, +x, +y, p)}">`);
const PENCIL =
  '<filter id="pen" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope=".62" intercept=".30"/><feFuncG type="linear" slope=".62" intercept=".275"/><feFuncB type="linear" slope=".62" intercept=".23"/></feComponentTransfer></filter>';
const M = 14,
  // room around the drawing for a leg in mid step, and how many poses it needs
  moves = (svg) => (/class="(lg|wn|wf|fn)/.test(svg) ? 8 : 1);
async function print(iso, ink) {
  // all poses side by side on one sheet, each with a pale paper edge
  const a = S.art(iso, 'ani'),
    b = S.box(iso, 'ani'),
    w = b[2] + M * 2,
    h = b[3] + M * 2,
    n = moves(a[2]),
    k = Math.min(1.6, 4000 / (n * w)),
    W = Math.round(w * k * n),
    T = Math.round(h * k),
    im = new Image();
  im.src =
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${T}" viewBox="0 0 ${n * w} ${h}"><defs>${PENCIL}</defs>${Array.from({ length: n }, (_, i) => `<svg x="${i * w}" width="${w}" height="${h}" viewBox="${b[0] - M} ${b[1] - M} ${w} ${h}"><g ${ink ? '' : 'filter="url(#pen)"'}>${pose(a[2], n > 1 ? i / n : 0.25)}</g></svg>`).join('')}</svg>`,
    );
  await im.decode();
  const sheet = () => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = T;
      return c;
    },
    halo = (e, col) => {
      const c = sheet(),
        x = c.getContext('2d');
      for (let j = 0; j < 14; j++) x.drawImage(im, Math.cos((j / 14) * TAU) * e, Math.sin((j / 14) * TAU) * e, W, T);
      x.globalCompositeOperation = 'source-in';
      x.fillStyle = col;
      x.fillRect(0, 0, W, T);
      return c;
    },
    c = sheet(),
    x = c.getContext('2d');
  x.drawImage(halo(7.5 * k, '#4a2f1a'), 0, 0);
  x.drawImage(halo(4.5 * k, '#fbf3df'), 0, 0);
  x.drawImage(im, 0, 0, W, T);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.repeat.set(1 / n, 1);
  return { t, n, w, h };
}
class Beast {
  // a card hinged at its foot, standing in the scene and turned to the camera
  constructor(iso, p) {
    this.iso = iso;
    this.how = S.how(iso);
    this.p = p;
    this.g = new THREE.Group();
    this.f = new THREE.Group();
    const q = new THREE.PlaneGeometry(p.w / 220, p.h / 220);
    q.translate(0, (p.h / 2 - M) / 220, 0);
    this.m = new THREE.Mesh(
      q,
      new THREE.MeshStandardMaterial({
        map: p.t,
        alphaTest: 0.5,
        side: THREE.DoubleSide,
        roughness: 1,
        envMapIntensity: 0.3,
      }),
    );
    this.m.castShadow = true;
    this.m.receiveShadow = false;
    this.f.add(this.m);
    this.g.add(this.f);
    this.up = 0;
    this.dir = 1;
    this.step = 0;
    this.tall = (p.h - M * 2) / 220;
    this.wide = (p.w - M * 2) / 220;
  }
  frame(p) {
    this.p.t.offset.x = Math.floor((((p % 1) + 1) % 1) * this.p.n) / this.p.n;
  }
  face(cam, tilt = 0) {
    const g = this.g.position,
      k = this.up >= 1 ? 1 : ease.back(clamp(this.up));
    this.g.rotation.y = Math.atan2(cam.position.x - g.x, cam.position.z - g.z);
    this.f.rotation.x = -(1.5708 * (1 - k) + tilt * k);
    this.f.scale.x = this.dir;
    this.g.visible = this.up > 0.01;
  }
  async ink() {
    const p = await print(this.iso, true),
      old = this.p;
    this.p = p;
    this.m.material.map = p.t;
    this.m.material.needsUpdate = true;
    old.t.dispose();
  }
  drop() {
    this.g.removeFromParent();
    this.p.t.dispose();
    this.m.geometry.dispose();
    this.m.material.dispose();
  }
}

// ================= where it lives =================
let at = null,
  turnNo = 0; // the animal now in a scene
const layer = document.createElement('div');
layer.id = 'wild';
$('#labels').after(layer);
layer.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    canvas.dispatchEvent(new WheelEvent('wheel', e));
  },
  { passive: false },
);
// where it stands on the screen, so the names of towns can make way
export const box = () => {
  if (!at?.on) return null;
  const [x, y, X, Y] = at.box,
    b = at.btn.matches('.new,.call') ? 30 : 0;
  return [x, y - b, X, Y];
};
// during the guided tour it stays away: whoever sees it wants to run after it
let asleep = false;
export const rest = (on) => {
  asleep = on;
  if (at) Object.assign(at, { ph: 'wait', t: 0, seen: 0 });
};
export function leave() {
  turnNo++;
  at?.beast?.drop();
  at = null;
  layer.innerHTML = '';
}
async function enter(kind, view, iso, make) {
  leave();
  const my = turnNo;
  await S.load();
  if (my !== turnNo || !has(iso)) return;
  let beast = null;
  if (kind !== 'time') {
    try {
      const p = await print(iso, spotted(iso));
      if (my !== turnNo) {
        p.t.dispose();
        return;
      }
      beast = new Beast(iso, p);
    } catch {
      return;
    }
  }
  at = { kind, view, iso, beast, t: 0, n: 0, ph: 'wait', ...make(beast) };
  const b = (at.btn = document.createElement('button'));
  b.className = 'spotb';
  b.dataset.do = 'spot';
  b.hidden = true;
  b.innerHTML = '<i aria-hidden="true">?</i>';
  say();
  layer.append(b);
}
const say = () => {
  const b = at?.btn;
  if (!b) return;
  const got = spotted(at.iso);
  b.setAttribute(
    'aria-label',
    got ? `${S.title(at.iso, 'ani')}, in your sketchbook. Open its page.` : 'Something is moving here. Look closer.',
  );
  b.classList.toggle('got', got);
  b.classList.toggle('new', !got && count() < 3);
};

// ---- on the relief map: it stands up like a page of a pop-up book, strolls, lies down and shows itself somewhere else
const homes = (v, r, sea) => {
  const L = [],
    far = sea ? [] : v.towns;
  for (let i = 0; i < 1200 && L.length < 4; i++) {
    const x = (r() - 0.5) * 12.6,
      z = (r() - 0.5) * 11.6,
      d = v.sample(v.D, x, z);
    if (
      sea
        ? d > -0.26 || d < -0.95 || Math.abs(x) > 5.6 || Math.abs(z) > 4.8
        : d < (i < 500 ? 0.26 : i < 900 ? 0.12 : 0.04)
    )
      continue;
    if (
      far.some((t) => Math.hypot(t.x - x, t.z - z) < (i < 700 ? 0.8 : 0.35)) ||
      L.some((p) => Math.hypot(p[0] - x, p[1] - z) < 2.1)
    )
      continue;
    L.push([x, z]);
  }
  if (!L.length) {
    let b = [-9, 0, 0];
    for (let x = -6.5; x <= 6.5; x += 0.1)
      for (let z = -6; z <= 6; z += 0.1) {
        const d = v.sample(v.D, x, z);
        if (d > b[0]) b = [d, x, z];
      }
    L.push([b[1], b[2]]);
  }
  return L;
};
export const map = (v, d) =>
  enter('map', v, d.iso, (b) => {
    const sea = SEA.has(d.iso),
      r = rng(hash(d.iso + 'wild')),
      L = homes(v, r, sea),
      u = (innerWidth <= 860 ? 1.5 : 1.36) * big(S.kind(d.iso)),
      fly = b.how === 'fly',
      y = (x, z) => (sea ? 0.03 : v.ground(x, z));
    b.g.scale.setScalar(u);
    v.world.add(b.g);
    b.g.visible = false;
    const c = L.reduce((s, p) => [s[0] + p[0] / L.length, s[1] + p[1] / L.length], [0, 0]),
      rx = clamp(Math.max(...L.map((p) => Math.abs(p[0] - c[0]))) + 0.9, 1.3, 3.2),
      rz = clamp(Math.max(...L.map((p) => Math.abs(p[1] - c[1]))) + 0.4, 0.8, 2);
    return {
      L,
      i: 0,
      u,
      first: 1.6 * pace.k,
      goes: (k, dt, t) => {
        // k: how long it has been standing
        const g = b.g.position,
          cam = v.camera;
        if (fly) {
          const a = t * 0.32,
            x = c[0] + Math.cos(a) * rx,
            z = c[1] + Math.sin(a) * rz;
          b.dir = Math.sin(a) > 0 ? -1 : 1;
          g.set(x, y(x, z) + 0.95 + Math.sin(t * 0.9) * 0.1, z);
          b.frame(t % 4.4 < 2.6 ? t * 1.25 : 0);
        } else {
          const [X, Z] = at.L[at.i],
            w = b.how === 'walk' || sea,
            q = calm ? 0 : k % 9,
            s = w ? (q < 1.2 ? 0 : q < 4.1 ? (q - 1.2) / 2.9 : q < 5.7 ? 1 : q < 8.6 ? 1 - (q - 5.7) / 2.9 : 0) : 0,
            going = w && !calm && ((q > 1.2 && q < 4.1) || (q > 5.7 && q < 8.6));
          if (going) {
            b.dir = q < 5 ? at.way : -at.way;
            b.step += dt * 1.15;
          } else if (!w && Math.floor(k / 3.7) % 2) b.dir = -at.way;
          else if (!w) b.dir = at.way;
          const x = X + at.way * (s - 0.5) * 0.85,
            hop = w ? 0 : Math.max(0, Math.sin(((k % 3.7) - 3.2) * 6.3)) * 0.08;
          g.set(x, y(x, Z) + hop + (sea ? Math.sin(t * 1.7) * 0.03 : 0), Z);
          b.frame(going ? b.step : 0);
        }
        b.face(cam, clamp(1.5708 - v.orbit.ph, 0, 1.3) * 0.5);
      },
    };
  });
// ---- on the farm path: it comes out from behind one row, stops, looks at you and goes on behind the next
export const farm = (v, d) => {
  if (SEA.has(d.iso)) return leave();
  return enter('farm', v, d.iso, (b) => {
    const r = rng(hash(d.iso + 'farm')),
      wide = innerWidth > 860,
      B = big(S.kind(d.iso)),
      u = 1.42 * B * (wide && b.how === 'walk' ? clamp(0.5 / (b.tall * B), 1, 1.5) : 1),
      foot = b.how === 'walk' || FOOT.has(d.iso),
      z = (wide ? -0.98 : d.iso === 'VN' ? 0.34 : -0.36) - r() * 0.1,
      X = 0,
      out = wide ? 2.5 : 2;
    b.g.scale.setScalar(u);
    v.g.add(b.g);
    b.g.visible = false;
    return {
      u,
      first: 3.5 * pace.k,
      stay: 13,
      goes: (k, dt, t) => {
        const g = b.g.position,
          w = at.way;
        b.up = 1;
        if (b.how === 'fly') {
          const s = k / 13,
            x = w * lerp(-9.5, 9.5, s);
          b.g.scale.setScalar(u * 1.7);
          g.set(x, 2.9 + Math.sin(s * 5) * 0.5, -11);
          b.dir = w;
          b.frame(t % 4 < 2.5 ? t * 1.3 : 0);
        } else if (foot) {
          const s = calm ? 0.5 : k < 3.6 ? k / 7.2 : k < 9.2 ? 0.5 : 0.5 + (k - 9.2) / 7.6,
            x = X + w * lerp(-out, out, clamp(s)),
            going = !calm && (k < 3.6 || k > 9.2);
          if (going) b.step += dt * 1.2;
          b.dir = w;
          g.set(
            x,
            v.f(x, z) +
              (!wide && d.iso === 'VN' ? 0.34 : -0.02) +
              (going && b.how !== 'walk' ? Math.abs(Math.sin(k * 5)) * 0.13 : 0),
            z,
          );
          b.frame(going ? b.step : 0);
        } else {
          const s = calm ? 1 : k < 1.4 ? ease.out(k / 1.4) : k < 11.4 ? 1 : 1 - ease.in((k - 11.4) / 1.6),
            side = -w,
            x = side * lerp(out + 0.5, wide ? 1.05 : 0.3, clamp(s));
          b.dir = w;
          g.set(x, v.f(0, z) + (wide ? 1.05 : 0.95) + Math.sin(t * 1.3) * 0.012, z);
          b.frame(0);
        }
        b.face(v.camera, 0);
      },
    };
  });
};
// ---- in the history book: a pencil sketch left on some of the pages, until it is spotted
// never on pages about war, bans, storms or disease
const GLAD = /^(works|trade|cafe|grow|org|arrive|book|science|award|fest|machine|visit|today)$/;
// a strip of paper sea
const waves = (b, h, c) => {
  const x = b[0] - 8,
    y = b[1] + b[3] + 2,
    k = Math.round((b[2] + 16) / 24),
    d = (b[2] + 16) / k;
  return `<path d="M${x} ${y}V${y - h}${`q${d / 2} 13 ${d} 0`.repeat(k)}V${y}Z" fill="${c}" stroke="#2a2220" stroke-width="2" stroke-linejoin="round"/>`;
};
export function page(st, i, last) {
  const iso = st.d.iso;
  if (
    st.away ||
    (st.inside && i !== last) ||
    !S.ready() ||
    !has(iso) ||
    spotted(iso) ||
    !GLAD.test(st.k) ||
    st.quiet ||
    !(i === last || hash(iso + 'page' + i) % 5 < 2)
  )
    return;
  const a = S.art(iso, 'ani'),
    b = S.box(iso, 'ani'),
    how = S.how(iso),
    fly = how === 'fly',
    n = moves(a[2]),
    w = b[2] + M * 2,
    h = b[3] + 6,
    art = (ink) => [
      w * n,
      h,
      `${ink ? '' : PENCIL}${Array.from({ length: n }, (_, j) => `<g transform="translate(${j * w + M - b[0]} ${3 - b[1]})"><g ${ink ? '' : 'filter="url(#pen)"'}>${iso === 'KM' ? waves(b, b[3] - 6, '#8fbcc4') : ''}${pose(a[2], n > 1 ? j / n : 0.12)}${SEA.has(iso) ? waves(b, 24, '#5f93a5') : ''}</g></g>`).join('')}`,
    ];
  const side = hash(iso + i) % 2 ? 1 : -1,
    x = side * st.w * 0.6,
    y = fly ? 1.75 : 0,
    s = 0.66 * big(S.kind(iso)) * (st.w > 5 ? 1 : 0.84),
    q = st.put([w, h, ''], { x, y, z: fly ? 3.3 : 3.12, s, flip: side > 0, hop: false, at: 6 }),
    m = q.userData.m,
    uv = m.geometry.attributes.uv,
    e2 = m.geometry.parameters.width * 100 - w,
    k = Math.min(st.px * clamp(s, 0.3, 1.4), 4000 / (w * n));
  let shown = -1;
  const frame = (p) => {
    const f = Math.floor((((p % 1) + 1) % 1) * n),
      u0 = (f * w) / (w * n + e2),
      u1 = (f * w + w + e2) / (w * n + e2);
    if (shown === f) return;
    shown = f;
    for (const v of [0, 2]) uv.setX(v, u0);
    for (const v of [1, 3]) uv.setX(v, u1);
    uv.needsUpdate = true;
  };
  m.material = st.mat(art(0), k);
  q.userData.ink = () => {
    m.material = st.mat(art(1), k);
  };
  frame(0);
  st.wild = q;
  let step = 0;
  st.tick((t, dt, u) => {
    if (calm) return;
    const c = u % 9;
    if (fly) {
      q.position.x = x + Math.sin(t * 0.5) * 0.45;
      q.position.y = y + Math.sin(t * 1.1) * 0.12;
      frame(t % 4.4 < 2.6 ? t * 1.2 : 0);
    } else if (how === 'walk') {
      const go = (c > 3 && c < 5) || (c > 7 && c < 9),
        f = c < 3 ? 0 : c < 5 ? (c - 3) / 2 : c < 7 ? 1 : 1 - (c - 7) / 2,
        r = c > 7 ? -1 : 1;
      if (go) step += dt * 1.15;
      q.position.x = x - side * f * 0.7;
      q.scale.x = (side > 0 ? -s : s) * r;
      frame(go ? step : 0);
    } else q.position.y = Math.max(0, Math.sin(((c % 4.5) - 3.5) * 3)) * 0.16;
  });
}
export const history = (v, d) => (spotted(d.iso) ? leave() : enter('time', v, d.iso, () => ({})));

// ---- every frame: stand up, stroll, lie down, and keep the button over it
const V = new THREE.Vector3(),
  px = (p, cam) => {
    V.copy(p).project(cam);
    return [((V.x + 1) / 2) * innerWidth, ((1 - V.y) / 2) * innerHeight, V.z];
  };
const free = (x, y) => {
  if (x < 24 || y < 50 || x > innerWidth - 24 || y > innerHeight - 24) return false;
  const e = document.elementFromPoint(x, y);
  return e === canvas || layer.contains(e) || !!e?.closest?.('#labels');
};
function tick(dt, t) {
  const a = at;
  if (!a) return;
  const b = a.beast,
    B = a.btn,
    here = app.view === a.view && !H.over.firstChild;
  let on = false,
    top,
    foot,
    w = 0;
  if (a.kind === 'time') {
    const s = a.view.stage,
      q = s?.wild;
    if (q && s.rise > 1.5 && !s.shut) {
      const u = q.userData,
        p = q.position;
      top = px(V.set(p.x, p.y + u.H * u.s, p.z), a.view.camera);
      foot = px(V.set(p.x, p.y, p.z), a.view.camera);
      w = u.W / u.H;
      on = true;
    }
  } else {
    a.t += dt;
    const got = spotted(a.iso),
      hold = B.matches(':hover,:focus-visible') || a.call > 0,
      map = a.kind === 'map';
    if (a.call > 0) a.call -= dt;
    if (a.kind === 'farm' && a.view.mode !== 'rows') {
      b.g.visible = false;
      B.hidden = true;
      a.on = false;
      return;
    }
    if (a.ph === 'wait') {
      b.up = 0;
      b.g.visible = false;
      if (!asleep && a.t > (a.seen ? (map ? 2.4 : 5) : a.first) && !(map && a.view.town)) {
        a.ph = 'up';
        a.t = 0;
        a.k = 0;
        a.seen = 1;
        a.way = Math.random() < 0.5 ? 1 : -1;
        if (map) a.i = (a.i + 1) % a.L.length;
        a.tries = 0;
      }
    } else {
      if (!hold || b.how === 'fly') a.k += dt;
      if (map) b.up = a.ph === 'down' ? Math.max(0, b.up - dt * 2.6) : Math.min(1, b.up + dt * (calm ? 9 : 1.9));
      a.goes(a.k, hold && b.how !== 'fly' ? 0 : dt, t);
      if (a.hop > 0) {
        a.hop -= dt * 1.7;
        b.g.position.y += Math.sin(clamp(a.hop) * 3.14) * 0.45 * a.u;
      }
      const p = b.g.position,
        s = b.g.scale.y;
      top = px(V.set(p.x, p.y + b.tall * s * (map ? 0.85 : 1), p.z), a.view.camera);
      foot = px(V.set(p.x, p.y, p.z), a.view.camera);
      w = b.wide / b.tall;
      on = b.up > 0.6 && foot[2] < 1;
      if (a.kind === 'farm') on &&= (!got || a.busy) && ((b.how !== 'walk' && !FOOT.has(a.iso)) || Math.abs(p.x) < 1.1);
      if (map) {
        if (a.ph === 'down') {
          if (!b.up) {
            a.ph = 'wait';
            a.t = 0;
          }
        } else if (b.up >= 1 && !a.look) {
          a.look = 1;
          if (!free(foot[0], (foot[1] + top[1]) / 2) && a.tries++ < 6 && a.L.length > 1 && b.how !== 'fly') {
            a.i = (a.i + 1) % a.L.length;
            b.up = 0;
            a.look = 0;
          }
        } else if (!got && !calm && !hold && a.k > 14 && b.how !== 'fly') {
          a.ph = 'down';
          a.look = 0;
        }
      } else if (a.k > a.stay && !calm) {
        a.ph = 'wait';
        a.t = 0;
      }
    }
  }
  a.on = on && here;
  if (!a.on) {
    B.hidden = true;
    a.n = 0;
    return;
  }
  const h = Math.max(44, foot[1] - top[1] + 8),
    W = clamp((foot[1] - top[1]) * w, 44, 240),
    x = foot[0] - W / 2,
    y = foot[1] - h + 4;
  a.box = [x, y, x + W, y + h];
  if (a.n++ % 12 === 0) {
    a.clear = free(foot[0], y + h / 2);
    B.hidden = !a.clear;
  }
  if (!a.clear) {
    a.on = false;
    return;
  }
  B.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  B.style.width = W.toFixed(0) + 'px';
  B.style.height = h.toFixed(0) + 'px';
}
export function call() {
  // "show me where": it stands up at once, and waits
  H.over.innerHTML = '';
  const a = at;
  if (!a?.beast || a.kind !== 'map') return false;
  if (a.ph !== 'up') {
    a.ph = 'up';
    a.t = 0;
    a.k = 0;
    a.seen = 1;
    a.way ||= 1;
    a.look = 0;
    a.tries = 0;
  }
  a.call = 14;
  a.btn.classList.add('call');
  setTimeout(() => {
    a.btn.classList.remove('call');
  }, 14000);
  setTimeout(() => a.btn.isConnected && !a.btn.hidden && a.btn.focus({ preventScroll: true }), 900);
  sfx.tap();
  return true;
}

// ================= spotted =================
const WHERE = {
  map: (n) => `on the map of ${n}`,
  farm: (n) => `at a farm in ${n}`,
  time: (n) => `in the history book of ${n}`,
};
export async function spot() {
  const a = at;
  if (!a) return;
  const iso = a.iso;
  if (spotted(iso)) {
    sfx.tap();
    return open(iso);
  }
  if (a.busy) return;
  a.busy = 1;
  (store.sketch ||= {})[iso] = Date.now();
  (store.sketchAt ||= {})[iso] = a.kind;
  store.xp = (store.xp || 0) + 12;
  sfx.good();
  a.btn.classList.add('ink');
  a.hop = 1;
  try {
    if (a.kind === 'time') a.view.stage?.wild?.userData.ink();
    else await a.beast.ink();
  } catch {
    // it stays in pencil in the scene
  }
  save();
  H.changed(iso);
  say();
  setTimeout(
    () => {
      if (at !== a) return;
      a.btn.classList.remove('ink');
      a.busy = 0;
      open(iso, true);
    },
    calm ? 200 : 1150,
  );
}
// ---- its page: a pencil drawing that is painted in, the national plant pressed beside it, a strip of the country's own pattern
const day = (t) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const GUIDE =
  '<g fill="none" stroke="#8a6f52" stroke-width="1" opacity=".5"><ellipse cx="146" cy="118" rx="72" ry="42"/><ellipse cx="222" cy="84" rx="28" ry="26"/><path d="M20 206H282M146 60V206M84 118H252" stroke-dasharray="5 5"/></g>';
let uid = 0;
export function sketch(iso, wet) {
  // wet: watch it being painted
  const got = spotted(iso),
    a = S.art(iso, 'ani'),
    id = 'sk' + ++uid,
    name = esc(S.title(iso, 'ani'));
  if (!got)
    return `<svg class="skd hid" viewBox="0 0 300 220" role="img" aria-label="An animal you have not spotted yet"><g>${a[2]}</g></svg>`;
  const u = Art.url(iso, 'creature');
  if (u)
    // the painting appears under the same brush
    a[2] = `<image href="${esc(u)}" x="-6" y="-7" width="312" height="234" preserveAspectRatio="xMidYMid slice"/>`;
  return `<div class="skd ${wet && !calm ? 'wet' : ''} ${u ? 'ptd' : ''}"><svg viewBox="0 0 300 220" class="pcl" aria-hidden="true">${GUIDE}<g class="pencil">${wet && !u ? a[2] : ''}</g></svg><svg viewBox="0 0 300 220" class="${wet ? '' : 'go'}" role="img" aria-label="${name}">${wet && !calm ? `<mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="340" height="260"><path class="brush" pathLength="1" d="M-20 6L320 22L-20 58L320 84L-20 116L320 142L-20 176L320 200L-20 226" fill="none" stroke="#fff" stroke-width="46" stroke-linejoin="round"/></mask><g mask="url(#${id})">${a[2]}</g>` : a[2]}</svg></div>`;
}
export const leaf = (iso, wet) => {
  // the same page in the journal and on the card
  const c = H.W.c[iso],
    got = spotted(iso),
    n = c.n,
    flo = painted(iso, 'flo') || (S.art(iso, 'flo') ? S.picture(iso, 'flo', '', 1) : '');
  return `<div class="skp ${got ? '' : 'no'}">${sketch(iso, wet)}${got && flo ? `<figure class="press">${flo}<i></i><figcaption>${esc(S.title(iso, 'flo') || '')}</figcaption></figure>` : ''}${got && Art.has(iso, 'creature') ? Art.tag(iso, 'creature') : ''}<div class="skn"><b>${got ? esc(S.title(iso, 'ani')) : 'Not spotted yet'}</b><span>${got ? `Spotted ${WHERE[store.sketchAt?.[iso]]?.(esc(the({ iso, n }))) || `in ${esc(the({ iso, n }))}`}, ${day(store.sketch[iso])}` : `It lives in ${esc(the({ iso, n }))}. Look for it on the map${/yes|small/.test(c.g) && !SEA.has(iso) ? ', at a farm' : ''} or in the history book.`}</span></div>${S.hasBorder(iso) ? weave(iso, { iso, name: n }, 560, 24) : ''}</div>`;
};
export async function open(iso, wet) {
  let d;
  try {
    d = await H.get(iso);
  } catch {
    d = null;
  }
  const n = count(),
    N = total(),
    look = R.text(d?.r?.nation?.creature_look),
    from = d
      ? [...new Set([...R.from(d, d.r?.nation?.creature), ...R.from(d, d.r?.nation?.creature_look)])]
          .slice(0, 2)
          .map((u) => H.src(u))
          .join(' ')
      : '',
    name = S.title(iso, 'ani'),
    pic = d?.ph?.find((p) => p.k === 'creature') || d?.ph?.find((p) => p.k === 'book');
  H.over.innerHTML = `<section class="modal skb" role="dialog" aria-modal="true" aria-label="Field sketchbook: ${esc(name)}"><button class="x" data-do="close" aria-label="Close">${H.ico('x')}</button>${leaf(iso, wet)}<div class="skt"><small class="kick">Field sketch ${n} of ${N}</small><h1>${esc(name)}</h1>${wet ? '<p class="full">12 points for sharp eyes.</p>' : ''}${look ? `<p>${esc(look)}</p>` : ''}${pic ? `<figure class="skph">${R.framed(d, pic)}<figcaption>${esc(pic.t)}</figcaption></figure>` : ''}${from ? `<p class="srcs">${from}</p>` : ''}<div class="row"><button class="btn go" data-do="close">Keep exploring</button><button class="btn line" data-go="/journal/sketches/${iso}">Open the sketchbook</button></div></div></section>`;
  H.over.querySelector('.skt .go').focus({ preventScroll: true });
  if (wet) sfx.page?.();
}
