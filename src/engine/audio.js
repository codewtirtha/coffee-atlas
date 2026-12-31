// All sound is synthesised: no recordings.
import { store } from './store.js';
let ac,
  out,
  noise,
  bus = {};
function init() {
  if (ac) return;
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return;
  ac = new A();
  out = ac.createGain();
  out.gain.value = store.sound ? 0.55 : 0;
  out.connect(ac.destination);
  const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  noise = b;
}
addEventListener('pointerdown', init, { once: true });
addEventListener('keydown', init, { once: true });
// phones put the sound to sleep after a call or behind a locked screen: the next tap wakes it
const wake = () => {
  if (ac && ac.state !== 'running' && ac.state !== 'closed') ac.resume().catch(() => {});
};
for (const e of ['pointerup', 'touchend', 'click', 'keydown'])
  addEventListener(e, wake, { capture: true, passive: true });
export const setSound = (on) => {
  store.sound = on;
  if (out) out.gain.linearRampToValueAtTime(on ? 0.55 : 0, ac.currentTime + 0.1);
};
export function tone(f, t = 0, d = 0.3, v = 0.2, type = 'sine') {
  if (!ac) return;
  const o = ac.createOscillator(),
    g = ac.createGain(),
    s = ac.currentTime + t;
  o.type = type;
  o.frequency.value = f;
  g.gain.setValueAtTime(0, s);
  g.gain.linearRampToValueAtTime(v, s + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, s + d);
  o.connect(g).connect(out);
  o.start(s);
  o.stop(s + d + 0.05);
}
export function sweep(f, f2, t = 0, d = 0.1, v = 0.03, type = 'sine') {
  if (!ac) return;
  const o = ac.createOscillator(),
    g = ac.createGain(),
    s = ac.currentTime + t;
  o.type = type;
  o.frequency.setValueAtTime(f, s);
  o.frequency.exponentialRampToValueAtTime(f2, s + d);
  g.gain.setValueAtTime(0, s);
  g.gain.linearRampToValueAtTime(v, s + d * 0.25);
  g.gain.linearRampToValueAtTime(0, s + d);
  o.connect(g).connect(out);
  o.start(s);
  o.stop(s + d + 0.03);
}
export function puff(f, d, v, q = 1, t = 0, up = 0) {
  if (!ac) return;
  const s = ac.createBufferSource(),
    b = ac.createBiquadFilter(),
    g = ac.createGain(),
    a = ac.currentTime + t;
  s.buffer = noise;
  s.loop = d > 1.6;
  b.type = 'bandpass';
  b.frequency.value = f;
  b.Q.value = q;
  if (up) {
    g.gain.setValueAtTime(0.0001, a);
    g.gain.linearRampToValueAtTime(v, a + up);
  } else g.gain.setValueAtTime(v, a);
  g.gain.exponentialRampToValueAtTime(0.0001, a + d);
  s.connect(b).connect(g).connect(out);
  s.start(a, Math.random());
  s.stop(a + d);
}
export const sfx = {
  tap: () => {
    tone(900, 0, 0.08, 0.08);
    puff(2600, 0.04, 0.1);
  },
  cup: () => {
    tone(1950, 0, 0.5, 0.07);
    tone(2930, 0.005, 0.35, 0.04);
    puff(4000, 0.03, 0.12);
  },
  crack: () => puff(1800 + Math.random() * 2200, 0.035, 0.5, 3),
  good: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.08, 0.5, 0.12, 'triangle')),
  bad: () => {
    tone(220, 0, 0.25, 0.12, 'triangle');
    tone(196, 0.1, 0.3, 0.1, 'triangle');
  },
  stamp: () => {
    puff(140, 0.22, 1.2, 0.8);
    tone(82, 0, 0.2, 0.35);
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22 + i * 0.09, 0.7, 0.11, 'triangle'));
  },
  fly: () => {
    if (!ac) return;
    puff(500, 1.4, 0.25, 0.7);
  },
  pound: () => {
    puff(220, 0.12, 0.9, 1);
    tone(120, 0, 0.1, 0.25);
  },
  whoosh: () => puff(700, 0.6, 0.25, 0.6),
};
// a sustained sound (pour, boil, grind) whose level is set every frame
export function level(name, v, f = 900, q = 1) {
  if (!ac) return;
  let b = bus[name];
  if (!b) {
    if (v <= 0) return;
    const s = ac.createBufferSource(),
      l = ac.createBiquadFilter(),
      g = ac.createGain();
    s.buffer = noise;
    s.loop = true;
    l.type = 'bandpass';
    g.gain.value = 0;
    s.connect(l).connect(g).connect(out);
    s.start();
    b = bus[name] = { g, l };
  }
  b.g.gain.setTargetAtTime(v, ac.currentTime, 0.06);
  b.l.frequency.setTargetAtTime(f, ac.currentTime, 0.06);
  b.l.Q.value = q;
}
export const hush = () => Object.keys(bus).forEach((k) => level(k, 0));
const voices = () => window.speechSynthesis?.getVoices() || [];
export const canSay = (lang) =>
  voices().some((v) => v.lang.slice(0, 2).toLowerCase() === lang.slice(0, 2).toLowerCase());
export function say(text, lang) {
  const s = window.speechSynthesis;
  if (!s) return false;
  const v =
    voices().find((v) => v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase()) ||
    voices().find((v) => v.lang.slice(0, 2).toLowerCase() === lang.slice(0, 2).toLowerCase());
  if (!v) return false;
  s.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/\(.*?\)/g, '').split('/')[0]);
  u.voice = v;
  u.lang = v.lang;
  u.rate = 0.82;
  s.speak(u);
  return true;
}
