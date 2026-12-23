// Lighting glue. Static world: baked lightmap (sky + bounce + lamps) plus one real-time sun.
// Dynamic things: sun plus an ambient gradient scaled by the light baked into the ground beneath them.
// Everything gets image-based reflections, dimmed by local light so interiors do not reflect the open sky.
import * as THREE from 'three';

export const ambient = { sky: { value: new THREE.Color(0.5, 0.6, 0.8) }, ground: { value: new THREE.Color(0.3, 0.25, 0.2) }, spec: { value: 1 } };
const MAPS = (stat) => `
#if defined( RE_IndirectDiffuse )
  vec3 localLight = vec3(0.);
  #ifdef USE_LIGHTMAP
    vec3 lmT = texture2D( lightMap, vLightMapUv ).rgb; localLight = lmT * lightMapIntensity; irradiance += localLight;
  #else
    vec3 wnA = inverseTransformDirection( normal, viewMatrix ); localLight = ${stat ? 'vec3(1.)' : 'AMB_K'} * mix( uAmbGround, uAmbSky, wnA.y * 0.5 + 0.5 ) * PI; irradiance += localLight;
    ${stat ? '' : 'float rimF = pow( 1. - saturate( dot( normal, normalize( vViewPosition ) ) ), 3. ); irradiance += localLight * rimF * ( 0.55 + 0.9 * saturate( wnA.y ) );'}
  #endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
  float specOcc = clamp( dot( localLight, vec3( 0.3, 0.5, 0.2 ) ) * uSpecK, 0.04, 1.15 );
  radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ) * specOcc;
  #ifdef USE_CLEARCOAT
    clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness ) * specOcc;
  #endif
#endif`;
export function patchAmbient(mat, own, stat = false) {
  mat.userData.amb = own || { value: new THREE.Color(1, 1, 1) }; const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    prev?.call(mat, sh, r); sh.uniforms.uAmbSky = ambient.sky; sh.uniforms.uAmbGround = ambient.ground; sh.uniforms.uAmb = mat.userData.amb; sh.uniforms.uSpecK = ambient.spec;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n#ifdef INST_AMB\nattribute vec3 iAmb; varying vec3 vAmb;\n#endif').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef INST_AMB\nvAmb = iAmb;\n#endif');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uAmbSky,uAmbGround,uAmb; uniform float uSpecK;\n#ifdef INST_AMB\nvarying vec3 vAmb;\n#define AMB_K vAmb\n#else\n#define AMB_K uAmb\n#endif').replace('#include <lights_fragment_maps>', MAPS(stat));
  };
  return mat;
}
const shared = new Map();
export function dynMaterial(o = {}) {
  const { rough = 0.6, metal = 0, side = THREE.FrontSide, opacity = 1, map = null, vertexColors = true, glow = 2.2, unique = false, alphaTest = 0 } = o;
  const key = map || unique ? null : [rough, metal, side, opacity, vertexColors, glow].join();
  if (key && shared.has(key)) return shared.get(key);
  const m = new THREE.MeshStandardMaterial({ roughness: rough, metalness: metal, side, vertexColors, map, transparent: opacity < 1, opacity, alphaTest });
  if (vertexColors) m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow; varying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow=glow;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb*vGlow*${glow.toFixed(2)};`);
  };
  patchAmbient(m); m.customProgramCacheKey = () => 'dyn' + vertexColors + glow;
  if (key) shared.set(key, m);
  return m;
}
/** clone a shared material so one object can carry its own ambient level */
export function ownAmbient(root, amb = { value: new THREE.Color(1, 1, 1) }) { const done = new Map(); root.traverse((o) => { if (!o.material?.userData.amb || o.isSkinnedMesh) return; let c = done.get(o.material); if (!c) { const s = o.material; c = s.clone(); c.onBeforeCompile = (sh, r) => { s.onBeforeCompile(sh, r); sh.uniforms.uAmb = amb; }; c.customProgramCacheKey = s.customProgramCacheKey; c.userData.amb = amb; done.set(s, c); } o.material = c; }); return amb; }
