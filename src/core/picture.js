// Picture settings: how many lines the game draws, and the shape of the frame. Used by the renderer, Options and the first-time setup.
export const RES = [
  { px: 448, aa: 0, name: 'NeighStation 2', joke: 'Just like old times. Jagged edges included, memory card sold separately.' },
  { px: 720, aa: 2, name: 'NeighStation 3', joke: 'Just like slightly less old times. It said 1080 on the box.' },
  { px: 1080, aa: 4, name: 'Full Hay-D', joke: 'The one we would pick. Every whisker accounted for.' },
  { px: 1440, aa: 4, name: 'Quad Hay-D', joke: 'You can count the flies. Your fan will have opinions.' },
];
export const SHAPES = [
  { name: '16:9', a: 16 / 9, joke: 'Widescreen, for anyone with an eye on each side of their head.' },
  { name: '4:3', a: 4 / 3, joke: 'A square telly that takes two people to lift. Just like old times.' },
];
export const BOTH = 'A NeighStation 2 on a square telly. Just like old times. Somewhere, a parent is calling you for dinner.';
export const resOf = (opt) => RES.find((r) => r.px === opt.px) || RES[2];
/** saves from before the consoles were on the list stored 0, 1, 2 for 720p, 1080p, 1440p */
export function migrate(saved) { const o = { ...saved }; if ('res' in o) { if (!('px' in o)) o.px = [720, 1080, 1440][o.res] || 1080; delete o.res; } return o; }
export const step = (L, i, d) => (i + d + L.length) % L.length;
