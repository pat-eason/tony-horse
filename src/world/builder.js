// StageBuilder: authoring API for stages. Runs in the browser (to build the level) and in Node
// (to export the same level to Blender for light baking), so it must stay free of DOM and three.js.
// Every surface gets: render triangles, a lightmap chart, collision triangles, and optional grind rails.
import { MAT_INFO } from './matinfo.js';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

export class StageBuilder {
  constructor() {
    this.groups = new Map();   // material name -> { pos, nor, uv, uv1, col, chart }
    this.charts = [];          // { w, h, density } then filled with px rect
    this.cpos = []; this.csurf = []; this.cramp = []; this.cchart = []; this.cuv = [];
    this.rails = [];           // { pts:[[x,y,z]...], type, name, loop }
    this.ramps = [];           // quarter pipes: coping line + outward normal
    this.items = [];           // dynamic things: { kind, pos, ry, ...}
    this.gaps = []; this.decals = [];
    this.lights = [];
    this.hangs = []; this.hung = null; // things that swing: see hang.js
    this.xf = [{ x: 0, y: 0, z: 0, c: 1, s: 0 }];
  }
  // --- transforms (yaw + translate is all a level needs)
  at(x, y, z, ry, fn) {
    const t = this.xf[this.xf.length - 1], c = Math.cos(ry), s = Math.sin(ry), p = this.tp([x, y, z]);
    this.xf.push({ x: p[0], y: p[1], z: p[2], c: t.c * c - t.s * s, s: t.s * c + t.c * s }); fn(this); this.xf.pop(); return this;
  }
  tp(p) { const t = this.xf[this.xf.length - 1]; return [t.x + p[0] * t.c + p[2] * t.s, t.y + p[1], t.z - p[0] * t.s + p[2] * t.c]; }
  tn(n) { const t = this.xf[this.xf.length - 1]; return [n[0] * t.c + n[2] * t.s, n[1], -n[0] * t.s + n[2] * t.c]; }
  get yaw() { const t = this.xf[this.xf.length - 1]; return Math.atan2(t.s, t.c); }

  /**
   * Everything built inside fn hangs from local point `at` and swings toward local facing `ry`. o: { L length, k drag/mass, free (any direction), twist, wave (m of ripple) }
   * mode 'swing' leans from the pivot, 'string' leans a cable about the chord a-b, 'taut' ripples a w x h sheet fixed round its edge (at = bottom centre)
   */
  hang(o, fn) {
    const [x, y, z] = o.at || o.a, P = this.tp([x, y, z]), ry = (o.ry || 0) + this.yaw; let n = [Math.sin(ry), Math.cos(ry)], c = P, reach = o.reach ?? 0.6, L = o.L || 1; const m = o.mode || 'swing', r = { mode: m, P };
    if (m === 'string') { const Q = this.tp(o.b), l = Math.hypot(Q[0] - P[0], Q[2] - P[2]) || 1; r.u = [(Q[0] - P[0]) / l, (Q[2] - P[2]) / l]; r.l = l; r.dy = Q[1] - P[1]; n = [-r.u[1], r.u[0]]; c = P.map((v, i) => (v + Q[i]) / 2); reach = l * 0.4; }
    else if (m === 'taut') { r.w = o.w; r.h = o.h; c = [P[0], P[1] + o.h / 2, P[2]]; reach = o.w / 3; } else c = [P[0], P[1] - L, P[2]];
    r.n = n; r.id = this.hangs.length + 1; r.fine = m === 'taut' || !!o.wave; r.H = o.H || L; this.hangs.push({ c, n, L, k: o.k ?? 0.05, free: !!o.free, twist: !!o.twist, wave: o.wave || 0, bias: m === 'taut' ? 1.2 : 0, reach, ...(o.max ? { max: o.max } : {}) });
    const was = this.hung; this.hung = r; fn(this); this.hung = was; return this;
  }
  _hv(p) { const h = this.hung, P = h.P, dx = p[0] - P[0], dz = p[2] - P[2], s = dx * h.n[1] - dz * h.n[0]; if (h.mode === 'string') { const t = Math.min(1, Math.max(0, (dx * h.u[0] + dz * h.u[1]) / h.l)); return [h.id, Math.max(0, P[1] + h.dy * t - p[1]), 0, 0]; } if (h.mode === 'taut') return [h.id, 0, s, Math.max(0, Math.sin(Math.PI * (s / h.w + 0.5)) * Math.sin(Math.PI * (p[1] - P[1]) / h.h))]; const d = Math.max(0, P[1] - p[1]); return [h.id, d, s, h.fine ? Math.min(1, d / h.H) : 0]; }
  _group(mat) { let g = this.groups.get(mat); if (!g) this.groups.set(mat, g = { pos: [], nor: [], uv: [], uv1: [], col: [], chart: [] }); return g; }
  _info(mat) { return MAT_INFO[mat] || MAT_INFO[mat.split(':')[0]] || MAT_INFO.concrete; }

  /** A strip/grid patch: rows of points (each row left->right as seen from the front, rows bottom->top). One lightmap chart. */
  patch(rows, mat, o = {}) {
    if (this.hung?.fine && rows.length === 2 && rows[0].length === 2 && o.collide === false) { // cloth needs something to bend
      const [[a, b], [d, c]] = rows, mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), nx = Math.min(16, Math.max(2, Math.ceil(len(sub(b, a)) / 0.45))), ny = Math.min(6, Math.max(2, Math.ceil(len(sub(d, a)) / 0.45)));
      rows = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => mix(mix(a, b, i / nx), mix(d, c, i / nx), j / ny)));
    }
    const g = this._group(mat), info = this._info(mat), nr = rows.length, nc = rows[0].length;
    const P = rows.map((r) => r.map((p) => this.tp(p)));
    // arc-length parametrisation for uvs
    const us = [0], vs = [0]; const mid = nr >> 1, mc = nc >> 1;
    for (let i = 1; i < nc; i++) us.push(us[i - 1] + Math.max(len(sub(P[mid][i], P[mid][i - 1])), len(sub(P[0][i], P[0][i - 1])), 1e-4));
    for (let j = 1; j < nr; j++) vs.push(vs[j - 1] + Math.max(len(sub(P[j][mc], P[j - 1][mc])), len(sub(P[j][0], P[j - 1][0])), 1e-4));
    const W = us[nc - 1], H = vs[nr - 1], chart = this.charts.length;
    this.charts.push({ w: W, h: H, d: o.lm ?? info.lm ?? 1 });
    const fn = [];
    for (let j = 0; j < nr - 1; j++) for (let i = 0; i < nc - 1; i++) {
      let n = cross(sub(P[j][i + 1], P[j][i]), sub(P[j + 1][i], P[j][i]));
      if (len(n) < 1e-9) n = cross(sub(P[j + 1][i + 1], P[j][i + 1]), sub(P[j + 1][i], P[j][i + 1]));
      if (len(n) < 1e-9) n = cross(sub(P[j][i + 1], P[j][i]), sub(P[j + 1][i + 1], P[j][i]));
      fn.push(norm(n));
    }
    const nAt = (j, i, fj, fi) => {
      if (!o.smooth) return fn[fj * (nc - 1) + fi];
      const s = [0, 0, 0];
      for (const a of [j - 1, j]) for (let b of [i - 1, i]) {
        if (a < 0 || a >= nr - 1) continue;
        if (o.loop) b = (b + nc - 1) % (nc - 1); else if (b < 0 || b >= nc - 1) continue;
        const f = fn[a * (nc - 1) + b]; s[0] += f[0]; s[1] += f[1]; s[2] += f[2];
      }
      return norm(s);
    };
    const tile = o.tile || info.tile || 2, tint = o.tint || [1, 1, 1];
    const uo = o.uv0 || [0, 0], surf = o.surf || info.surf || 'concrete';
    const rid = (i) => (o.ramps ? o.ramps[i] : o.rampId); const world = o.worldUV; // continuous texturing for floors
    const vert = (j, i, fj, fi) => {
      const p = P[j][i], n = nAt(j, i, fj, fi);
      if (this.hung) { const H = g.hang ||= [], n = g.pos.length / 3 * 4; while (H.length < n) H.push(0); H.push(...this._hv(p)); } g.pos.push(...p); g.nor.push(...n); g.col.push(...tint);
      if (world) g.uv.push(p[0] / tile, -p[2] / tile);
      else if (o.uvr) { const r = o.uvr; g.uv.push(r[0] + (r[2] - r[0]) * us[i] / W, r[1] + (r[3] - r[1]) * vs[j] / H); }
      else if (o.fit) g.uv.push(us[i] / W, vs[j] / H);
      else g.uv.push(uo[0] + us[i] / tile, uo[1] + vs[j] / tile);
      g.uv1.push(us[i] / W, vs[j] / H); g.chart.push(chart);
    };
    for (let j = 0; j < nr - 1; j++) for (let i = 0; i < nc - 1; i++) {
      vert(j, i, j, i); vert(j, i + 1, j, i); vert(j + 1, i + 1, j, i);
      vert(j, i, j, i); vert(j + 1, i + 1, j, i); vert(j + 1, i, j, i);
      if (o.collide !== false && o.cy) { const L = [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]].map((p) => [p[0], p[1] + o.cy, p[2]]); this._ctri(L[0], L[1], L[2], surf, o.rampId, chart, [us[i] / W, vs[j] / H, us[i + 1] / W, vs[j] / H, us[i + 1] / W, vs[j + 1] / H]); this._ctri(L[0], L[2], L[3], surf, o.rampId, chart, [us[i] / W, vs[j] / H, us[i + 1] / W, vs[j + 1] / H, us[i] / W, vs[j + 1] / H]); } // cy: collision floats above the drawn surface
      else if (o.collide !== false) { const a = [us[i] / W, vs[j] / H], b = [us[i + 1] / W, vs[j] / H], c = [us[i + 1] / W, vs[j + 1] / H], d = [us[i] / W, vs[j + 1] / H]; this._ctri(P[j][i], P[j][i + 1], P[j + 1][i + 1], surf, rid(i), chart, [...a, ...b, ...c]); this._ctri(P[j][i], P[j + 1][i + 1], P[j + 1][i], surf, rid(i), chart, [...a, ...c, ...d]); }
    }
    if (o.double) this.patch(rows.map((r) => [...r].reverse()), mat, { ...o, double: false, collide: false });
    return this;
  }
  _ctri(a, b, c, surf, ramp = -1, chart = -1, uv = [0, 0, 0, 0, 0, 0]) { if (len(cross(sub(b, a), sub(c, a))) < 1e-7) return; this.cpos.push(...a, ...b, ...c); this.csurf.push(surf); this.cramp.push(ramp); this.cchart.push(chart); this.cuv.push(...uv); }
  /** CCW from the front: bottom-left, bottom-right, top-right, top-left */
  quad(a, b, c, d, mat, o) { return this.patch([[a, b], [d, c]], mat, o); }
  tri(a, b, c, mat, o) { return this.patch([[a, b], [c, c]], mat, o); }
  floor(x0, z0, x1, z1, y, mat, o = {}) { return this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], mat, { worldUV: !o.fit, ...o }); }
  ceil(x0, z0, x1, z1, y, mat, o = {}) { return this.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], mat, o); }
  /** invisible collision */
  cquad(a, b, c, d, surf = 'concrete') { const p = [a, b, c, d].map((q) => this.tp(q)); this._ctri(p[0], p[1], p[2], surf); this._ctri(p[0], p[2], p[3], surf); return this; }
  cbox(cx, y, cz, w, h, d, surf = 'concrete') {
    const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, y1 = y + h;
    this.cquad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], surf);
    this.cquad([x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1], surf); this.cquad([x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0], surf);
    this.cquad([x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1], surf); this.cquad([x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0], surf);
    return this;
  }
  /** Axis-aligned (in local space) box standing on y. o: {ry, top, grind:true|'x'|'z', bottom, skip:'nsewt', gname} */
  box(cx, y, cz, w, h, d, mat, o = {}) {
    if (o.ry) { const { ry, ...r } = o; return this.at(cx, y, cz, ry, () => this.box(0, 0, 0, w, h, d, mat, r)); }
    const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, y1 = y + h, sk = o.skip || '', top = o.top || mat, to = { ...o, ...(o.topO || {}) };
    if (!sk.includes('t')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], top, to);
    if (!sk.includes('s')) this.quad([x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1], mat, o);
    if (!sk.includes('n')) this.quad([x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0], mat, o);
    if (!sk.includes('e')) this.quad([x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1], mat, o);
    if (!sk.includes('w')) this.quad([x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0], mat, o);
    if (o.bottom) this.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], mat, o);
    if (o.grind) {
      const t = o.gtype || (this._info(mat).surf === 'wood' ? 'wood' : 'ledge'), g = o.grind;
      if (g !== 'z') { this.grind([[x0, y1, z1], [x1, y1, z1]], t, o.gname); if (d > 0.5) this.grind([[x0, y1, z0], [x1, y1, z0]], t, o.gname); }
      if (g !== 'x') { this.grind([[x1, y1, z0], [x1, y1, z1]], t, o.gname); if (w > 0.5) this.grind([[x0, y1, z0], [x0, y1, z1]], t, o.gname); }
    }
    return this;
  }
  /** register a grindable polyline (local coords) */
  grind(pts, type = 'metal', name, extra) { const r = { pts: pts.map((p) => this.tp(p)), type, name, ...extra }; this.rails.push(r); return r; }
  /** tube along points */
  tube(pts, r, mat, o = {}) {
    const seg = o.seg || 6;
    for (let k = 0; k < pts.length - 1; k++) {
      const a = pts[k], b = pts[k + 1], d = norm(sub(b, a)), up = Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], u = norm(cross(up, d)), v = cross(d, u);
      const ring = (c) => Array.from({ length: seg + 1 }, (_, i) => { const t = i / seg * Math.PI * 2, x = Math.cos(t) * r, y = Math.sin(t) * r; return [c[0] + u[0] * x + v[0] * y, c[1] + u[1] * x + v[1] * y, c[2] + u[2] * x + v[2] * y]; });
      this.patch([ring(a), ring(b)], mat, { smooth: true, loop: true, collide: false, lm: 0.5, ...o });
    }
    return this;
  }
  /** Handrail: tube + posts + grind. pts are the TOP of the rail. */
  rail(pts, o = {}) {
    const r = o.r || 0.05, mat = o.mat || 'steel';
    this.tube(pts.map((p) => [p[0], p[1] - r, p[2]]), r, mat, { tint: o.tint });
    this.grind(pts, o.type || 'metal', o.name, o.extra);
    if (o.posts !== false) for (let k = 0; k < pts.length - 1; k++) {
      const a = pts[k], b = pts[k + 1], L = len(sub(b, a)), n = Math.max(1, Math.round(L / (o.gap || 3)));
      for (let i = 0; i <= n; i++) {
        if (i === 0 && k > 0) continue; const t = clampEnd(i / n, 0.15 / L), p = [0, 1, 2].map((q) => a[q] + (b[q] - a[q]) * t), g = o.ground ? o.ground(p[0], p[2], k + t) : p[1] - (o.h || 0.7);
        if (p[1] - r - g > 0.05) this.tube([[p[0], g, p[2]], [p[0], p[1] - r, p[2]]], r * 0.8, mat, { tint: o.tint });
      }
    }
    return this;
  }
  cyl(cx, y, cz, r, h, mat, o = {}) {
    const seg = o.seg || 14, r1 = o.r1 ?? r;
    const ring = (rr, yy) => Array.from({ length: seg + 1 }, (_, i) => { const t = -i / seg * Math.PI * 2 * -1; return [cx + Math.sin(t) * rr, yy, cz + Math.cos(t) * rr]; });
    const rows = o.profile ? o.profile.map(([rr, yy]) => ring(rr, y + yy)) : [ring(r, y), ring(r1, y + h)];
    this.patch(rows, mat, { smooth: true, loop: true, ...o });
    if (o.cap !== false && !o.profile) {
      const top = ring(r1, y + h); // fan as two-row patch
      this.patch([top, top.map(() => [cx, y + h, cz])], o.top || mat, { ...o, tile: o.tile, lm: (o.lm ?? 1) * 0.5 });
    }
    if (o.grind) { const pts = ring(r1, y + h); this.grind(pts, o.gtype || 'ledge', o.gname, { loop: true }); }
    return this;
  }
  /** Wedge: rider moving along +Z local goes up. Origin = centre of the low edge. o.deck adds a flat top of that depth. */
  ramp(cx, y, cz, w, h, L, ry, mat, o = {}) {
    return this.at(cx, y, cz, ry, () => {
      const x0 = -w / 2, x1 = w / 2, sm = o.side || mat;
      // facing -Z & up: seen from the rider (looking +Z) left is +X
      this.quad([x1, 0, 0], [x0, 0, 0], [x0, h, L], [x1, h, L], mat, o);
      this.tri([x0, 0, 0], [x0, 0, L], [x0, h, L], sm, { ...o }); this.tri([x1, 0, L], [x1, 0, 0], [x1, h, L], sm, { ...o });
      if (o.deck) this.box(0, 0, L + o.deck / 2, w, h, o.deck, sm, { ...o, top: o.top || mat, skip: 'n' });
      else if (o.back !== false) this.quad([x0, 0, L], [x1, 0, L], [x1, h, L], [x0, h, L], sm, o);
      if (o.grindTop) this.grind([[x0, h, L], [x1, h, L]], o.gtype || 'ledge');
    });
  }
  /** Quarter pipe. Origin = centre of the bottom edge, rider goes +Z local and up. */
  quarter(cx, y, cz, w, h, ry, o = {}) {
    const amax = (o.angle ?? 84) * Math.PI / 180, R = h / (1 - Math.cos(amax)), L = R * Math.sin(amax), n = o.seg || 10, mat = o.mat || 'ply', side = o.side || 'plyside', deck = o.deck ?? 2, vert = amax > 1.2;
    this.at(cx, y, cz, ry, () => {
      const id = this.ramps.length, x0 = -w / 2, x1 = w / 2;
      this.ramps.push({ a: this.tp([x0, h, L]), b: this.tp([x1, h, L]), n: this.tn([0, 0, -1]), h, vert, L, y0: this.tp([0, 0, 0])[1] });
      const pts = Array.from({ length: n + 1 }, (_, i) => { const t = i / n * amax; return [R * (1 - Math.cos(t)), R * Math.sin(t)]; });
      this.patch(pts.map(([py, pz]) => [[x1, py, pz], [x0, py, pz]]), mat, { smooth: true, rampId: id, tint: o.tint, surf: o.surf });
      for (const x of [x0, x1]) { // side walls as fan strips
        const lo = pts.map(([, pz]) => [x, 0, pz]), hi = pts.map(([py, pz]) => [x, py, pz]);
        this.patch(x === x0 ? [lo, hi] : [[...lo].reverse(), [...hi].reverse()], side, { tint: o.sideTint });
      }
      if (deck > 0) this.box(0, 0, L + deck / 2, w, h, deck, side, { top: o.top || mat, skip: o.skip || 'n', tint: o.sideTint, topO: { tint: o.tint } });
      if (o.coping !== false) this.tube([[x0, h, L], [x1, h, L]], 0.07, 'steel', { seg: 8 });
      this.grind([[x0, h + 0.05, L], [x1, h + 0.05, L]], 'coping', o.name, { ramp: id });
      if (deck > 1 && o.guard !== false) { const gy = h + 1.1; this.rail([[x0 + 0.1, gy, L + deck - 0.1], [x1 - 0.1, gy, L + deck - 0.1]], { h: 1.1, gap: 2.5, tint: o.guardTint }); }
    });
    return this;
  }
  /** stairs descending toward +Z local from y+h; collision is a smooth slope */
  stairs(cx, y, cz, w, h, L, ry, mat, o = {}) {
    return this.at(cx, y, cz, ry, () => {
      const n = o.n || Math.max(2, Math.round(h / 0.18)), x0 = -w / 2, x1 = w / 2;
      for (let i = 0; i < n; i++) {
        const yt = h - i * h / n, z0 = i * L / n, z1 = (i + 1) * L / n;
        this.quad([x0, yt, z1], [x1, yt, z1], [x1, yt, z0], [x0, yt, z0], mat, { collide: false, tint: o.tint });
        this.quad([x0, yt - h / n, z1], [x1, yt - h / n, z1], [x1, yt, z1], [x0, yt, z1], mat, { collide: false, tint: (o.tint || [1, 1, 1]).map((c) => c * 0.8) });
      }
      const m = o.sideMat || mat;
      this.tri([x0, 0, 0], [x0, 0, L], [x0, h, 0], m, {}); this.tri([x1, 0, L], [x1, 0, 0], [x1, h, 0], m, {});
      this.cquad([x0, 0, L], [x1, 0, L], [x1, h, 0], [x0, h, 0], this._info(mat).surf);
      if (o.rails) for (const x of o.rails) this.rail([[x, h + 0.75, -0.8], [x, h + 0.75, 0], [x, 0.75, L], [x, 0.75, L + 0.8]], { ground: (px, pz) => (pz < 0 ? h : pz > L ? 0 : h - h * pz / L), name: o.railName, tint: o.railTint });
      if (o.hubba) for (const x of o.hubba) { // sloped concrete ledges
        const hw = 0.28, t = 0.55, a = [x, h + t, -0.5], b = [x, h + t, 0], c = [x, t, L], d = [x, t, L + 0.5], pts = [a, b, c, d], gm = o.hubbaMat || 'marble';
        for (let k = 0; k < 3; k++) { const p = pts[k], q = pts[k + 1]; this.quad([x - hw, q[1], q[2]], [x + hw, q[1], q[2]], [x + hw, p[1], p[2]], [x - hw, p[1], p[2]], gm); this.quad([x + hw, 0, q[2]], [x + hw, 0, p[2]], [x + hw, p[1], p[2]], [x + hw, q[1], q[2]], gm); this.quad([x - hw, 0, p[2]], [x - hw, 0, q[2]], [x - hw, q[1], q[2]], [x - hw, p[1], p[2]], gm); }
        this.quad([x - hw, 0, L + 0.5], [x + hw, 0, L + 0.5], [x + hw, t, L + 0.5], [x - hw, t, L + 0.5], gm);
        this.grind(pts.map((p) => [p[0] - hw * 0.6, p[1], p[2]]), 'ledge', o.railName); this.grind(pts.map((p) => [p[0] + hw * 0.6, p[1], p[2]]), 'ledge', o.railName);
      }
    });
  }
  /** flat sign: centre-bottom at (cx,y,cz), facing local +Z after ry */
  sign(text, cx, y, cz, w, h, ry, o = {}) {
    if (o.style === 'banner' && !o.glow && !this.hung) return this.at(cx, y, cz, ry, () => this.hang({ mode: 'taut', at: [0, 0, 0], w, h, wave: Math.min(0.04, w * 0.011) }, () => this.sign(text, 0, 0, 0, w, h, 0, o)));
    const key = `${o.glow ? 'glowsign' : 'sign'}:${JSON.stringify([text, o.fg || '#fff', o.bg || '#222', o.font || 'Anton', +(w / h).toFixed(2), o.border || '', o.style || (o.glow ? 'light' : '')])}`;
    return this.at(cx, y, cz, ry, () => {
      const first = this.groups.get(key)?.chart.length || 0;
      this.quad([-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0], key, { fit: true, collide: !!o.collide });
      // Flush notices borrow the underlying rectangular wall's lightmap region.
      // Keep the chart count and packing of the baked stage identical.
      if (o.wall) {
        const wall = this.groups.get(o.wall), sign = this.groups.get(key);
        const origin = this.tp([0, 0, 0]), normal = this.tn([0, 0, 1]);
        this.charts.pop();
        let mounted = false;
        for (let i = 0; wall && i < wall.chart.length; i += 3) {
          const id = wall.chart[i], face = this.charts[id];
          if (face.w < w || face.h < h || wall.uv1[i * 2] || wall.uv1[i * 2 + 1]) continue;
          if (len(sub(normal, wall.nor.slice(i * 3, i * 3 + 3))) > 0.001) continue;
          const [dx, y, dz] = sub(origin, wall.pos.slice(i * 3, i * 3 + 3));
          const depth = dx * normal[0] + dz * normal[2], x = dx * normal[2] - dz * normal[0];
          if (depth < 0.005 || depth > 0.045 || x < w / 2 || x + w / 2 > face.w || y < 0 || y + h > face.h) continue;
          for (let j = first; j < sign.chart.length; j++) {
            sign.chart[j] = id;
            sign.uv1[2 * j] = (x + (sign.uv1[2 * j] - 0.5) * w) / face.w;
            sign.uv1[2 * j + 1] = (y + sign.uv1[2 * j + 1] * h) / face.h;
          }
          mounted = true;
          break;
        }
        if (!mounted) throw new Error('Missing sign backing for ' + text);
      }
      if (o.back) this.quad([w / 2, 0, -0.03], [-w / 2, 0, -0.03], [-w / 2, h, -0.03], [w / 2, h, -0.03], o.back === 'same' ? key : o.back, { fit: o.back === 'same', collide: false });
    });
  }
  /** brand artwork: kind banner | poster | sticker | deck | tee, centre-bottom at (cx,y,cz), facing local +Z after ry */
  art(id, kind, v, cx, y, cz, w, ry = 0, o = {}) { const h = w * { banner: 1 / 3, poster: 600 / 448, sticker: 1, deck: 704 / 192, tee: 1 }[kind]; if (kind === 'banner' && !o.glow && !o.frame && !this.hung) return this.at(cx, y, cz, ry, () => this.hang({ mode: 'taut', at: [0, 0, 0], w, h, wave: Math.min(0.055, w * 0.011) }, () => this.art(id, kind, v, 0, 0, 0, w, 0, o))); return this.at(cx, y, cz, ry, () => { this.quad([-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0], `${o.glow ? 'glowart' : 'art'}:${id}:${kind}:${v}`, { fit: true, collide: false }); if (o.frame) { const f = o.frame; this.box(0, -0.06, -0.05, w + 0.12, h + 0.12, 0.08, f, { collide: !!o.collide, skip: '' }); } }); }
  /** paint a mark on a floor: k is a painter in decals.js, w x d metres */
  mark(k, x, y, z, w, d, ry = 0) { this.at(x, y + 0.012, z, ry, () => this.decals.push({ k, p: [[-w / 2, 0, d / 2], [w / 2, 0, d / 2], [w / 2, 0, -d / 2], [-w / 2, 0, -d / 2]].map((p) => this.tp(p)) })); return this; }
  /** the same on a wall: centre-bottom at (x,y,z), facing local +Z after ry. ox: lean for sloped faces */
  tag(k, x, y, z, w, h, ry = 0, lean = 0) { this.at(x, y, z, ry, () => this.decals.push({ k, p: [[-w / 2, 0, 0.012], [w / 2, 0, 0.012], [w / 2, h, 0.012 - lean], [-w / 2, h, 0.012 - lean]].map((p) => this.tp(p)) })); return this; }
  item(kind, x, y, z, ry = 0, o = {}) { const p = this.tp([x, y, z]); this.items.push({ kind, pos: p, ry: ry + this.yaw, ...(this.hung ? { hang: [this.hung.id, Math.max(0, this.hung.P[1] - p[1])] } : {}), ...o }); return this; }
  /** gap: leave box A airborne, land in box B. boxes {x,z,w,d,y0,y1} in local space (axis aligned after transform) */
  gap(name, pts, a, b) { this.gaps.push({ name, pts, a: this._bx(a), b: this._bx(b) }); return this; }
  _bx([x, z, w, d, y0 = -50, y1 = 50]) { const p = this.tp([x - w / 2, 0, z - d / 2]), q = this.tp([x + w / 2, 0, z + d / 2]); const o = this.xf[this.xf.length - 1].y; return [Math.min(p[0], q[0]), y0 + o, Math.min(p[2], q[2]), Math.max(p[0], q[0]), y1 + o, Math.max(p[2], q[2])]; }

  /** Shelf-pack every chart into a square atlas and convert uv1 to atlas space. Deterministic. */
  packLightmap(size = 2048) {
    const pad = 1, C = this.charts, order = C.map((_, i) => i);
    let lo = 0.5, hi = 24, best = null;
    const dims = (c, k) => { let w = Math.max(2, Math.ceil(c.w * k * c.d) + 1), h = Math.max(2, Math.ceil(c.h * k * c.d) + 1); w = Math.min(w, size - 4); h = Math.min(h, size - 4); return w < h ? [h, w, true] : [w, h, false]; };
    const attempt = (k) => {
      const D = C.map((c) => dims(c, k)); order.sort((a, b) => D[b][1] - D[a][1] || D[b][0] - D[a][0] || a - b);
      let x = 0, y = 0, sh = 0; const R = new Array(C.length);
      for (const i of order) {
        const [w, h, rot] = D[i], W = w + pad * 2, H = h + pad * 2;
        if (x + W > size) { x = 0; y += sh; sh = 0; } if (!sh) sh = H;
        if (y + H > size) return null; R[i] = [x + pad, y + pad, w, h, rot]; x += W;
      }
      return R;
    };
    for (let it = 0; it < 16; it++) { const m = (lo + hi) / 2, r = attempt(m); if (r) { best = r; lo = m; this.lmDensity = m; } else hi = m; }
    for (const g of this.groups.values()) for (let i = 0; i < g.chart.length; i++) {
      const [x, y, w, h, rot] = best[g.chart[i]]; let u = g.uv1[i * 2], v = g.uv1[i * 2 + 1]; if (rot) [u, v] = [v, u];
      g.uv1[i * 2] = (x + 0.5 + u * (w - 1)) / size; g.uv1[i * 2 + 1] = (y + 0.5 + v * (h - 1)) / size;
    }
    for (let t = 0; t < this.cchart.length; t++) { if (this.cchart[t] < 0) continue; const [x, y, w, h, rot] = best[this.cchart[t]]; for (let k = 0; k < 3; k++) { let u = this.cuv[t * 6 + k * 2], v = this.cuv[t * 6 + k * 2 + 1]; if (rot) [u, v] = [v, u]; this.cuv[t * 6 + k * 2] = (x + 0.5 + u * (w - 1)) / size; this.cuv[t * 6 + k * 2 + 1] = (y + 0.5 + v * (h - 1)) / size; } }
    return this;
  }
}
const clampEnd = (t, e) => Math.min(1 - e, Math.max(e, t));
