// Generates textures, crowds and horse bodies off the main thread.
import { paintSurface } from '../world/textures.js'; import { horseGeometry } from '../horse/mesh.js';
const pack = (g) => ({ at: Object.entries(g.attributes).map(([k, a]) => [k, a.array, a.itemSize]), idx: g.index ? Uint32Array.from(g.index.array) : null });
onmessage = ({ data: { id, m, a } }) => {
  let out, tr = []; try {
    if (m === 'tex') { out = paintSurface(a); if (out) tr = [out.c.buffer, out.rg.buffer, out.nm.buffer]; }
    else if (m === 'horse') { const h = horseGeometry(a); out = { g: pack(h.geometry), joints: h.joints, shape: h.shape }; tr = [...new Set([...out.g.at.map(([, a]) => a.buffer), out.g.idx?.buffer].filter(Boolean))]; } // handed over, not copied: a copy is a hitch on the other side
  } catch (e) { out = null; } postMessage({ id, out }, tr);
};
