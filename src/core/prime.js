// Get a scene onto the graphics card before anyone looks at it: shaders compiled, textures uploaded, one slice at a time so a loading bar can still move.
const breathe = () => new Promise((r) => setTimeout(r, 0));
export function texturesOf(scene) {
  const T = new Set(), M = new Set(), add = (v) => { if (v?.isTexture && !v.isRenderTargetTexture) T.add(v); };
  scene.traverse((o) => { for (const m of [o.material, o.customDepthMaterial].flat()) { if (!m || M.has(m)) continue; M.add(m); for (const k in m) add(m[k]); for (const k in m.uniforms || {}) add(m.uniforms[k].value); } });
  return [...T].filter((t) => { const im = t.image; return im && (im.width || im.data || (Array.isArray(im) && im.length)) && im.complete !== false; });
}
export async function prime(r, scene, cam, progress = () => {}) {
  try { await r.compileAsync(scene, cam); } catch (e) { console.warn('prime', e); } progress(0.4);
  const T = texturesOf(scene); let t0 = performance.now();
  for (let i = 0; i < T.length; i++) { try { r.initTexture(T[i]); } catch {} if (performance.now() - t0 > 12) { progress(0.4 + 0.6 * i / T.length); await breathe(); t0 = performance.now(); } } progress(1);
}
