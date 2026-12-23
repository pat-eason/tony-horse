// Trick book. Directions are screen-relative stick directions: U D L R and diagonals, N = neutral.
// Rotations are full turns of the whole horse: roll (about its spine), yaw, pitch.
export const FLIPS = {
  L: { name: 'Kickflip', pts: 100, roll: -1, dur: 0.46, dbl: { name: 'Double Kickflip', pts: 500, roll: -2, dur: 0.78 } },
  R: { name: 'Hoofflip', pts: 100, roll: 1, dur: 0.46, dbl: { name: 'Double Hoofflip', pts: 500, roll: 2, dur: 0.78 } },
  U: { name: 'Imposs-a-Bale', pts: 150, pitch: -1, dur: 0.55, dbl: { name: 'Double Bale', pts: 700, pitch: -2, dur: 0.95 } },
  D: { name: 'Pop Shove-Hay', pts: 100, yaw: 1, dur: 0.42, dbl: { name: '720 Shove-Hay', pts: 500, yaw: 2, dur: 0.72 } },
  DL: { name: 'Varial Kick-Filly', pts: 300, roll: -1, yaw: 1, dur: 0.55, dbl: { name: '360 Flank', pts: 750, roll: -1, yaw: 2, dur: 0.78 } },
  DR: { name: 'Varial Hoofflip', pts: 300, roll: 1, yaw: -1, dur: 0.55, dbl: { name: 'Laser Flank', pts: 750, roll: 1, yaw: -2, dur: 0.78 } },
  UL: { name: 'Hardflank', pts: 350, roll: -1, pitch: 1, dur: 0.6, dbl: { name: '360 Hardflank', pts: 800, roll: -2, pitch: 1, dur: 0.85 } },
  UR: { name: 'Inward Hoofflip', pts: 350, roll: 1, yaw: 1, dur: 0.58, dbl: { name: 'Front Foot Imposs-a-Bale', pts: 800, pitch: 2, roll: 1, dur: 0.95 } },
}; FLIPS.N = FLIPS.L;
export const GRABS = {
  U: { name: 'Nosebag', pts: 300, pose: 0 }, R: { name: 'Indy Stable', pts: 300, pose: 1 }, D: { name: 'Tail Nibble', pts: 325, pose: 2 }, L: { name: 'Starfilly', pts: 325, pose: 3 },
  DR: { name: 'Airtrot', pts: 400, pose: 4 }, UR: { name: 'Super Horse', pts: 450, pose: 5 }, UL: { name: 'Mule Kick', pts: 400, pose: 6 }, DL: { name: 'Neigh-maste', pts: 450, pose: 7 },
}; GRABS.N = GRABS.R;
export const GRINDS = {
  N: { name: 'Fifty-Filly', pts: 100, style: 0 }, U: { name: 'Nosegrind', pts: 100, style: 1, dbl: { name: 'Chestnut Slide', pts: 150, style: 4 } }, D: { name: '5-Oat', pts: 100, style: 2, dbl: { name: 'Rump Roast', pts: 150, style: 5 } },
  L: { name: 'Bellyslide', pts: 125, style: 3, dbl: { name: 'Dead Horse', pts: 200, style: 8 } }, UL: { name: 'Crooked Hoof', pts: 125, style: 6 }, DL: { name: 'Smith & Western', pts: 125, style: 7 },
}; GRINDS.R = GRINDS.L; GRINDS.UR = GRINDS.UL; GRINDS.DR = GRINDS.DL;
export const LIPS = { N: { name: 'Hoofplant', pts: 400, style: 0 }, D: { name: 'Box Stall', pts: 350, style: 1 }, L: { name: 'Rock to Whinny', pts: 450, style: 2 } };
LIPS.U = LIPS.UL = LIPS.UR = LIPS.N; LIPS.R = LIPS.DL = LIPS.DR = LIPS.L;
// specials need a full Special meter: two directions, then a button
export const SPECIALS = [
  { id: 0, name: 'The 900 Pounder', seq: ['R', 'D'], btn: 'grab', kind: 'flip', pts: 5000, yaw: 2.5, pitch: 0, dur: 1.15, pose: 1, spinDeg: 900 },
  { id: 1, name: 'Carousel', seq: ['L', 'R'], btn: 'grab', kind: 'grab', pts: 2500, pose: 8 },
  { id: 2, name: 'Pegasus', seq: ['U', 'D'], btn: 'grab', kind: 'grab', pts: 2500, pose: 10, float: 0.55 },
  { id: 3, name: 'Trojan Horse', seq: ['L', 'U'], btn: 'flip', kind: 'flip', pts: 4000, roll: -3, dur: 1.0, pose: 9 },
  { id: 4, name: 'Rocking Horse', seq: ['D', 'U'], btn: 'grind', kind: 'grind', pts: 1500, style: 10 },
  { id: 5, name: 'Hay-dspin', seq: ['L', 'R'], btn: 'grind', kind: 'grind', pts: 1500, style: 9 },
  { id: 6, name: 'Dressage', seq: ['U', 'D'], btn: 'grind', kind: 'grind', pts: 1500, style: 11 },
  { id: 7, name: 'McTrot', seq: ['R', 'U'], btn: 'flip', kind: 'flip', pts: 4500, pitch: -1, yaw: 1.5, roll: 0, dur: 1.05, pose: 7, spinDeg: 540 },
  { id: 8, name: 'Upright Citizen', seq: ['R', 'D'], btn: 'flip', kind: 'manual', pts: 1500, style: 1 },
];
export const ARROWS = { U: '↑', D: '↓', L: '←', R: '→', UL: '↖', UR: '↗', DL: '↙', DR: '↘', N: '' };
