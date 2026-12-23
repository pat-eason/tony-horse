// Save data: goals, glue, records, easter eggs, custom horses, options.
import { store } from '../core/util.js'; import { HORSES } from '../data/horses.js';
const P = { goals: {}, glue: {}, best: {}, eggs: {}, seen: {}, custom: [], ...store.get('profile', {}) };
const save = () => store.set('profile', P);
export const GLUE_TOTAL = 40, GLUE_PER = 5;
export const profile = {
  data: P, save,
  goalsFor: (s) => P.goals[s] || {}, get goalCount() { return Object.values(P.goals).reduce((a, g) => a + Object.keys(g).length, 0); },
  setGoal(s, id) { const g = P.goals[s] ||= {}; if (g[id]) return false; g[id] = 1; save(); return true; },
  glueFor: (s) => P.glue[s] || [], get glueCount() { return Object.values(P.glue).reduce((a, g) => a + g.length, 0); },
  addGlue(s, i) { const g = P.glue[s] ||= []; if (g.includes(i)) return false; g.push(i); save(); return true; },
  egg(id, need = 1) { P.eggs[id] = Math.min(need, (P.eggs[id] || 0) + 1); save(); return P.eggs[id] >= need; }, hasEgg: (id) => id === 'abducted' ? (P.eggs[id] || 0) >= 2 : !!P.eggs[id],
  unlocked(h) { const l = h.lock; if (!l) return true; if (l.goals) return this.goalCount >= l.goals; if (l.pony) return (P.ponies || 0) >= l.pony; if (l.combo) return this.bestCombo >= l.combo; if (l.glue) return this.glueCount >= l.glue; return this.hasEgg(l.egg); },
  /** ponies flattened, ever. true when that unlocks something */
  pony() { P.ponies = (P.ponies || 0) + 1; save(); return HORSES.some((h) => h.lock?.pony === P.ponies); }, get bestCombo() { return Math.max(0, ...Object.values(P.best).map((b) => b.combo || 0)); },
  /** horses that became available since we last told the player */
  fresh() { const n = HORSES.filter((h) => h.lock && this.unlocked(h) && !P.seen[h.id]); n.forEach((h) => { P.seen[h.id] = 1; }); if (n.length) save(); return n; },
  roster() { return [...HORSES, ...P.custom]; }, find(id) { return this.roster().find((h) => h.id === id && this.unlocked(h)) || HORSES[0]; },
  saveCustom(h) { const i = P.custom.findIndex((c) => c.id === h.id); if (i >= 0) P.custom[i] = h; else P.custom.push(h); save(); }, removeCustom(id) { P.custom = P.custom.filter((c) => c.id !== id); save(); },
  record(s, k, v) { const b = P.best[s] ||= {}; if (v > (b[k] || 0)) { b[k] = v; save(); return true; } return false; }, bestFor: (s) => P.best[s] || {},
};
