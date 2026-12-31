// A helper beside the page: it packs the small 3D pictures into files, because that takes up to 40
// ms for each one in Safari and the page would stand still for it.
onmessage = async (e) => {
  const [n, b] = e.data;
  try {
    const c = new OffscreenCanvas(b.width, b.height);
    c.getContext('2d').drawImage(b, 0, 0);
    b.close();
    postMessage([n, await c.convertToBlob({ type: 'image/webp', quality: 0.9 })]);
  } catch {
    postMessage([n, null]);
  }
};
