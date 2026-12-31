// The small moving scenes on the cards of a country: customs (c), festivals (f), a kitchen at home
// (h) and somebody at work (w). A slot is drawn when it comes into view.
let kit = null;
const load = () =>
  (kit ||= Promise.all([import('./festival-scenes.js'), import('../country/look-around.js')]).then(([, a]) =>
    import('./custom-scenes.js').then((A) => ({ ...A, room: a.room })),
  ));
export const acting = () => load();
export const slot = (k, i, c = '') => `<span class="scn ${c}" data-scene="${k}:${i}" aria-hidden="true"></span>`;
let io = null;
const want = new WeakMap();
export async function play(d, root) {
  const L = [...(root?.querySelectorAll('[data-scene]') || [])].filter((e) => !e.firstChild);
  if (!L.length) return;
  const A = await load(),
    c = await A.cast(d);
  io ||= new IntersectionObserver(
    (E) => {
      for (const x of E)
        if (x.isIntersecting) {
          io.unobserve(x.target);
          want.get(x.target)?.();
        }
    },
    { scrollMargin: '260px', rootMargin: '260px' },
  );
  for (const e of L) {
    if (!e.isConnected) continue;
    const [k, i] = e.dataset.scene.split(':'),
      s = d.r?.scn,
      t =
        k === 'h'
          ? s?.home && { act: 'kitchen', a: { home: s.home, bg: A.room({ home: s.home }) } }
          : k === 'w'
            ? s?.dress && { act: 'work', a: { dress: s.dress, bg: A.room({ dress: s.dress }) } }
            : (k === 'c' ? d.customs : d.fests)?.[i];
    if (!t) continue;
    want.set(e, () => {
      e.innerHTML = A.scene(t.act, c, t.a);
      A.watch(e, c, [t.a]);
    });
    io.observe(e);
  }
}
