// Generates textures, crowds and horse bodies off the main thread.
import { paintSurface } from '../world/textures.js'; import { byKey } from '../world/sculpt.js'; import { horseGeometry } from '../horse/mesh.js';
const pack = (g) => ({ at: Object.entries(g.attributes).map(([k, a]) => [k, a.array, a.itemSize]), idx: g.index ? Uint32Array.from(g.index.array) : null });
onmessage = ({ data: { id, m, a } }) => {
  let out, tr = []; try {
    if (m === 'tex') { out = paintSurface(a); if (out) tr = [out.c.buffer, out.rg.buffer, out.nm.buffer]; }
    else if (m === 'geo') { out = pack(byKey(a)); } else if (m === 'horse') { const h = horseGeometry(a); out = { g: pack(h.geometry), joints: h.joints, shape: h.shape }; }
  } catch (e) { out = null; } postMessage({ id, out }, tr);
};
