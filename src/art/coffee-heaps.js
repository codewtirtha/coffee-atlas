// Coffee in the flat drawings: white blossom on the branch, coffee as one smooth heap, a cloth over
// the full basket.
// Nowhere a fruit or a bean with a shape of its own. The flat bean sign on labels and sacks is
// drawn where it is printed.
const INK = '#3a2415',
  f1 = (n) => (+n).toFixed(1);
const star = (x, y, q, a) => {
  let d = '';
  for (let i = 0; i < 5; i++) {
    const t = a + i * 1.2566,
      P = (u, k) => `${f1(x + Math.cos(t + u) * q * k)} ${f1(y + Math.sin(t + u) * q * k)}`;
    d += `M${f1(x)} ${f1(y)}C${P(-0.75, 0.5)} ${P(-0.42, 0.98)} ${P(0, 1)}C${P(0.42, 0.98)} ${P(0.75, 0.5)} ${f1(x)} ${f1(y)}`;
  }
  return d;
};
// * white coffee blossoms at the places [[x, y], …], q: how large
export const bloss = (at, q = 6, sw = 1) =>
  at.length
    ? `<path d="${at.map(([x, y], i) => star(x, y, q, i * 1.3 + x * 0.1)).join('')}" fill="#fffef8" stroke="#6b5a44" stroke-width="${f1(sw * 0.7)}" stroke-linejoin="round"/><path d="${at.map(([x, y]) => `M${f1(x)} ${f1(y)}h.01`).join('')}" stroke="#e3b04a" stroke-width="${f1(q * 0.34)}" stroke-linecap="round" fill="none"/>`
    : '';
// * the grain of ground or dried coffee: n specks spread over an ellipse
export const grit = (x, y, w, h, n = 14, c = '#3a1d0d', r = 1.5, o = 0.55) => {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + 1,
      k = Math.sqrt((i + 0.5) / n);
    d += `M${f1(x + Math.cos(a) * w * k)} ${f1(y + Math.sin(a) * h * k)}h.01`;
  }
  return `<path d="${d}" stroke="${c}" stroke-width="${r}" stroke-linecap="round" fill="none" opacity="${o}"/>`;
};
// * one smooth heap of coffee: the middle of its foot at x, y, half as wide as w, h high
export const heap = (x, y, w, h, c = '#6b3a1c', sw = 1.4, n = 14) => {
  const b = Math.min(7, h * 0.4);
  return (
    `<path d="M${f1(x - w)} ${f1(y)}C${f1(x - w * 0.6)} ${f1(y - h * 0.45)} ${f1(x - w * 0.42)} ${f1(y - h)} ${f1(x)} ${f1(y - h)}S${f1(x + w * 0.6)} ${f1(y - h * 0.45)} ${f1(x + w)} ${f1(y)}Q${f1(x)} ${f1(y + b)} ${f1(x - w)} ${f1(y)}Z" fill="${c}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/><path d="M${f1(x - w * 0.62)} ${f1(y - h * 0.3)}C${f1(x - w * 0.4)} ${f1(y - h * 0.78)} ${f1(x - w * 0.2)} ${f1(y - h * 0.88)} ${f1(x + w * 0.1)} ${f1(y - h * 0.86)}C${f1(x - w * 0.1)} ${f1(y - h * 0.6)} ${f1(x - w * 0.36)} ${f1(y - h * 0.5)} ${f1(x - w * 0.62)} ${f1(y - h * 0.3)}Z" fill="#fff0d2" opacity=".17"/>` +
    grit(x, y - h * 0.36, w * 0.6, h * 0.36, n, '#2c1408', Math.max(1.1, w * 0.035))
  );
};
// * a cloth laid over a full basket: the rim at x, y, half as wide as w, c: the stripe along its
// hem
export const cover = (x, y, w, c = '#a5503a') => {
  const p = (a, b) => `${f1(x + w * a)} ${f1(y + w * b)}`;
  return `<path d="M${p(-1.02, 0.02)}Q${p(-0.82, -0.3)} ${p(-0.12, -0.33)}Q${p(0.72, -0.34)} ${p(1.02, 0.02)}L${p(0.96, 0.22)}Q${p(0.76, 0.12)} ${p(0.56, 0.26)}Q${p(0.3, 0.12)} ${p(0.06, 0.29)}Q${p(-0.2, 0.13)} ${p(-0.43, 0.27)}Q${p(-0.7, 0.12)} ${p(-0.97, 0.22)}Z" fill="#fbf3df" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/><path d="M${p(-0.98, 0.13)}Q${p(-0.7, 0.03)} ${p(-0.43, 0.18)}Q${p(-0.2, 0.04)} ${p(0.06, 0.2)}Q${p(0.3, 0.03)} ${p(0.56, 0.17)}Q${p(0.76, 0.03)} ${p(0.97, 0.13)}" fill="none" stroke="${c}" stroke-width="${f1(w * 0.055)}"/><path d="M${p(-0.5, -0.17)}Q${p(-0.34, -0.02)} ${p(-0.4, 0.1)}M${p(0.1, -0.24)}Q${p(0.2, -0.08)} ${p(0.08, 0.1)}M${p(0.6, -0.14)}Q${p(0.62, 0)} ${p(0.54, 0.08)}" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round" opacity=".45"/>`;
};
