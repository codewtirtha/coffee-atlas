// The weather of a growing region, month by month. Twelve mean temperatures and rain sums (NASA
// POWER) decide the clouds, the light, the mist, the rain and how dry the grass is.
import { THREE, clamp, lerp, calm } from '../engine/core.js';
import { season } from './plants.js';
import { level } from '../engine/audio.js';

export function month(R, m) {
  // everything between 0 and 1
  if (!R?.t || !R?.mm) return { T: null, mm: null, cloud: 0.3, rain: 0, dry: 0, warm: 0.6, mist: 0.5 };
  const r = R.mm[m],
    p = R.mm[(m + 11) % 12],
    T = R.t[m];
  return {
    T,
    mm: r,
    cloud: clamp(0.1 + r / 240),
    rain: clamp((r - 38) / 320),
    dry: clamp(1 - (r * 0.6 + p * 0.4) / 82),
    warm: clamp((T - 12) / 16),
    mist: clamp((r + 30) / 230) * (1 - clamp((T - 18) / 12) * 0.55),
  };
}
export const wet = (r) =>
  r == null
    ? ''
    : r < 15
      ? 'almost no rain'
      : r < 50
        ? 'little rain'
        : r < 110
          ? 'some rain'
          : r < 200
            ? 'a lot of rain'
            : r < 320
              ? 'heavy rain'
              : 'very heavy rain';

export class Weather {
  constructor(farm) {
    this.f = farm;
    this.now = null;
    this.to = null;
    this.show = 0;
    this.want = 0;
  }
  streaks() {
    // rain as short falling lines around the path
    const n = 1500,
      p = new Float32Array(n * 6),
      a = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const x = (Math.random() - 0.5) * 22,
        z = 4.6 - Math.random() ** 1.4 * 22,
        y = Math.random(),
        k = i / n;
      p.set([x, 0, z, x, 1, z], i * 6);
      a.set([y, k, y, k], i * 4);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('aS', new THREE.BufferAttribute(a, 2));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 99);
    const u = (this.u = { t: { value: 0 }, k: { value: 0 }, b: { value: 0 } });
    const m = new THREE.LineSegments(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: u,
        vertexShader:
          'attribute vec2 aS;uniform float t,k,b;varying float o;void main(){vec3 p=position;float y=mod(aS.x*11.-t*(10.+aS.y*3.),11.)-1.2+b,e=p.y;p.y=y+e*.55;p.x+=e*.07;o=step(aS.y,k)*(.55+.45*e);if(aS.y>k)p.y=-90.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
        fragmentShader: 'varying float o;void main(){gl_FragColor=vec4(.90,.94,.97,o*.42);}',
      }),
    );
    m.frustumCulled = false;
    m.renderOrder = 6;
    return m;
  }
  attach(sky, base, hills, mist) {
    this.sky = sky;
    this.base = base;
    this.hills = hills;
    this.mist = mist.map((m) => [m, m.material.opacity]);
    this.rain = this.streaks();
    this.f.g.add(this.rain);
    this.now = null;
  }
  set(m, show, hard) {
    this.to = month(this.f.clim, m);
    this.want = show ? 1 : 0;
    if (hard || !this.now) {
      this.now = { ...this.to };
      this.show = this.want;
    }
    this.put();
  }
  update(dt, t) {
    if (!this.to || !this.sky) return;
    const k = 1 - Math.exp(-dt * 2.6);
    for (const q in this.to)
      if (typeof this.to[q] === 'number') this.now[q] = lerp(this.now[q] ?? this.to[q], this.to[q], k);
    this.show = lerp(this.show, this.want, k);
    this.put();
    if (this.u) {
      this.u.t.value = calm ? 0 : t;
      this.u.b.value = this.f.f?.(0, 6.4) || 0;
    }
    const v = this.now.rain * this.show;
    level('rain', v > 0.03 ? 0.02 + v * 0.1 : 0, 1500 + v * 1500, 0.5);
  }
  put() {
    // while picking the sky never gets so dark that the cherries are hard to see
    const f = this.f,
      w = this.now,
      S = this.show,
      cl = lerp(Math.min(w.cloud, 0.5), w.cloud, S),
      gr = clamp((cl - 0.42) * 1.75),
      C = THREE.Color;
    if (!this.sky) return;
    this.sky.cl.value = cl;
    this.sky.gr.value = gr;
    const hz = new C(this.base).lerp(new C('#b3bdc0'), gr * 0.85);
    this.sky.b.value.copy(hz).convertLinearToSRGB();
    f.scene.fog?.color.copy(hz);
    if (f.scene.fog) f.scene.fog.far = lerp(232, 118, clamp(w.rain * S * 0.8 + w.mist * 0.25 * S));
    const warm = new C('#dfe8ff')
      .lerp(new C('#ffeccc'), clamp(w.warm * 2))
      .lerp(new C('#ffdca4'), clamp(w.warm * 2 - 1));
    f.sun.color.copy(warm);
    f.sun.intensity = lerp(3.3, 1.25, gr);
    f.fill.intensity = lerp(1, 1.45, gr);
    season.dry.value = w.dry;
    season.wet.value = w.rain * lerp(0.35, 1, S);
    for (const [m, o] of this.mist) m.material.opacity = o * lerp(0.8, lerp(0.35, 1.35, w.mist), S);
    for (const h of this.hills) h.material.color.set('#fff').lerp(new C('#ffdf9c'), w.dry * 0.6);
    if (this.u) this.u.k.value = w.rain * S * (w.mm < 60 ? 0.3 : 0.85);
    if (this.rain) this.rain.visible = w.rain * S > 0.02;
  }
  off() {
    season.dry.value = season.wet.value = 0;
    season.tint.value.set(1, 1, 1);
    this.f.sun.color.set('#ffeccc');
    this.f.sun.intensity = 3.3;
    this.f.fill.intensity = 1;
    this.sky = this.u = this.rain = null;
    this.to = null;
    level('rain', 0);
  }
}
