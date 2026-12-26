// node tools/stage-maps.mjs [output directory]
// Draw the playable collision surfaces, omitting ceilings for a cutaway view.
import fs from 'node:fs';
import { StageBuilder } from '../src/world/builder.js';

const out = process.argv[2] || 'docs/maps';
fs.mkdirSync(out, { recursive: true });
const ids = ['farm', 'school', 'city', 'beach', 'mall', 'track', 'ski', 'factory'];
const colors = { concrete: '#bac4c7', marble: '#e3ddd2', grass: '#90bd89', wood: '#cb9363', metal: '#748992',
  water: '#44acbf', ice: '#92d5ea', dirt: '#caa57c', snow: '#e0f1f4', sand: '#f3d69b', glass: '#88adba', glue: '#ec994b' };
function shaded(color, amount) {
  const rgb = color.slice(1).match(/../g).map((h, i) => Math.round(parseInt(h,16) * (1 - amount) + [16,36,55][i] * amount));
  return 'rgb(' + rgb.join(',') + ')';
}
const ink = '#102437', paper = '#fffaf0';
const fmt = n => +n.toFixed(2);
const escape = s => (s || '').replaceAll('&', '&amp;').replaceAll('<', '&lt;');
for (const [index, id] of ids.entries()) {
  const stage = (await import('../src/world/stages/' + id + '.js')).default;
  const B = new StageBuilder();
  stage.build(B);
  const [l, t, r, b] = B.limit, scale = Math.min(1100 / (r - l), 920 / (b - t));
  const X = x => fmt(600 + (x - (l + r) / 2) * scale);
  const Y = z => fmt(580 + (z - (t + b) / 2) * scale);
  const rect = ([x, z, u, v]) => `<rect x="${X(x)}" y="${Y(z)}" width="${fmt((u-x)*scale)}" height="${fmt((v-z)*scale)}"/>`;
  const label = (x, y, value, size, fill = paper, anchor = 'start') =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${fill}">${escape(value)}</text>`;
  const parts = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1200" width="1200" height="1200" font-family="Arial, sans-serif" font-weight="bold">
    <title>${escape(stage.name)} • Top-down map</title>
    <rect width="1200" height="1200" fill="${ink}"/>
    <clipPath id="bounds">${(B.playAreas || [B.limit]).map(rect).join('')}</clipPath>`,
    label(48, 76, stage.name, 50), label(1152, 68, 'TONY HORSE   /   0' + (index + 1), 22, '#9ddacf', 'end'),
    '<g clip-path="url(#bounds)" stroke-linejoin="round" stroke-linecap="round">'];
  const faces = [];
  B.csurf.forEach((surf, i) => {
    const [a, h, c, d, j, f, g, k, m] = B.cpos.slice(i * 9, i * 9 + 9);
    const height = (h + j + k) / 3;
    const area = (c - f) * (g - a) + (d - a) * (m - c);
    // Cut through the upper storeys and indoor ceilings. Carpet is also
    // classified as soft, so keep the pit floor and arcade.
    if (surf === 'soft' && (id !== 'mall' || height > 5)) return;
    if (id === 'mall' && area > 0 && height > 4) return;
    if (id === 'school' && height > 8 && height < 12) {
      // Show the classroom wings under the corridor markers.
      if (Math.abs(height - 10.4) > 0.01) return;
    }
    if (Math.abs(area) < 0.001 || height > ({ factory: 12, mall: 8, track: 10, school: 11 }[id] ?? 25)) return;
    const color = B.cramp[i] >= 0 ? '#eea457' : colors[surf] || '#b1b4ab';
    const points = `${X(a)},${Y(c)} ${X(d)},${Y(f)} ${X(g)},${Y(m)}`;
    const shade = Math.min(0.52, Math.abs(height) * 0.043 + (Math.max(h,j,k) - Math.min(h,j,k)) * 0.06);
    const fill = shaded(color, shade);
    faces.push([height, `<polygon points="${points}" fill="${fill}" stroke="${fill}"/>`]);
  });
  for (const [, face] of faces.sort((a,b) => a[0] - b[0])) parts.push(face);
  for (const {kind, pos:[x,,z], r} of B.items) {
    if (kind === stage.goals.smash[0]) parts.push(`<path d="M0 -7L7 0L0 7L-7 0Z" transform="translate(${X(x)} ${Y(z)})" fill="#933bb4" stroke="white" stroke-width="1.5"/>`);
    if (kind === 'tree') parts.push(`<circle cx="${X(x)}" cy="${Y(z)}" r="${fmt(scale * Math.min(r || 1, 1.8))}" fill="#41785f" opacity=".85"/>`);
  }
  for (const {pts, name} of B.rails) {
    const points = pts.map(([x,,z]) => X(x) + ',' + Y(z)).join(' ');
    parts.push(`<polyline points="${points}" fill="none" stroke="#87394a" stroke-width="3"><title>${escape(name)}</title></polyline>`);
  }
  parts.push('</g>');
  const marked = [];
  for (const {kind, pos:[x,,z], ch, ry} of B.items) {
    const u = X(x), v = Y(z);
    if (kind === 'spawn') parts.push(`<path d="M0 -11 L9 9 L0 5 L-9 9 Z" transform="translate(${u} ${v}) rotate(${180 - ry*180/Math.PI})" fill="#06ead1" stroke="${ink}" stroke-width="2"/>`);
    if (!['glue', 'letter', 'tape'].includes(kind)) continue;
    let px = u;
    while (marked.some(([a,b]) => Math.hypot(a-px,b-v) < 32)) px += 34;
    marked.push([px,v]);
    if (px !== u) parts.push(`<path d="M${u} ${v}H${px}" stroke="${ink}" stroke-width="3"/>`);
    const color = ch ? '#ffda44' : kind === 'tape' ? '#ff7298' : '#ffffff';
    parts.push(`<circle cx="${px}" cy="${v}" r="15" fill="${color}" stroke="${ink}" stroke-width="3"/>`,
      label(px, v + 7, ch || (kind === 'tape' ? 'T' : 'G'), 20, ink, 'middle'));
  }
  for (const [x, color, text] of [[50,'#06ead1','▲   Start'],[209,'#ffda44','H O R S E'],[400,paper,'G   Glue'],[555,'#ff7298','T   Tape'],[708,'#eea457','■   Transition'],[909,'#fc97a9','━   Grind'],[1048,'#e190ff','◆   Smash']]) {
    parts.push(label(x, 1110, text, 23, color));
  }
  parts.push(label(50, 1163, 'All levels overlaid    /    Darker shading indicates greater distance from ground level', 17, '#b5c5cb'),
    `<path d="M${1150-scale*10} 1150v10H1150v-10" fill="none" stroke="white" stroke-width="2"/>`,
    label(1150-scale*5, 1149, '10 m', 15, paper, 'middle'), '</svg>');
  fs.writeFileSync(out + '/' + id + '.svg', parts.join('\n'));
}
