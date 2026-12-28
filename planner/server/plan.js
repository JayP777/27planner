import { RECIPES } from './recipes.js';
const DAY = 864e5;
export const iso = t => new Date(t).toISOString().slice(0, 10);
export const addDays = (d, n) => iso(Date.parse(d) + n * DAY);
export const FIRST_PREP = '2027-01-03', LAST_PREP = '2027-12-26';

// The menu from the "Low Calorie Menu Planner" PDF, Monday to Sunday.
export const PDF_MENU = {
  B: ['muffins', 'berryoats', 'muffins', 'berryoats', 'muffins', 'berryoats', 'muffins'],
  L: ['jars', 'burritobowl', 'jars', 'burritobowl', 'jars', 'burritobowl', 'jars'],
  D: ['chickenstew', 'potatosoup', 'gnocchi', 'chilimac', 'pumpkinsoup', 'beefstew', 'pastabake'],
};
// Every other week: one breakfast, two lunches, two dinners. Mon-Wed comes from the fridge,
// Thu-Sun from the freezer, so the second dish must freeze (or keep all week).
const late = r => r.frz || r.shelf;
export function buildYear() {
  const used = {}, count = {}, rows = [];
  const pick = (week, meal, ok, taken) => {
    const pool = RECIPES.filter(r => r.plan && r.meals.includes(meal) && ok(r) && !taken.has(r.id));
    const gap = r => week - (used[r.id] ?? -20);
    const fresh = pool.filter(r => gap(r) > 2);
    const best = (fresh.length ? fresh : pool).sort((a, b) => (count[a.id] || 0) - (count[b.id] || 0) || gap(b) - gap(a) || RECIPES.indexOf(a) - RECIPES.indexOf(b))[0];
    return use(best.id, week, taken);
  };
  const use = (id, week, taken) => { used[id] = week; count[id] = (count[id] || 0) + 1; taken.add(id); return id; };
  let drink = 0; const drinks = RECIPES.filter(r => r.meals.includes('W')).map(r => r.id);
  for (let week = 0, sun = FIRST_PREP; sun <= LAST_PREP; week++, sun = addDays(sun, 7)) {
    const taken = new Set(); let menu;
    if (week % 8 === 0) { menu = PDF_MENU; for (const id of new Set(Object.values(menu).flat())) use(id, week, taken); }
    else {
      const b = pick(week, 'B', r => late(r) || r.keep >= 4, taken);
      const [d2, l2] = [pick(week, 'D', late, taken), pick(week, 'L', late, taken)];
      const [l1, d1] = [pick(week, 'L', r => !r.frz, taken), pick(week, 'D', r => !(BYslow(d2) && r.slow), taken)];
      const split = (a, z) => [a, a, a, z, z, z, z];
      menu = { B: split(b, b), L: split(l1, l2), D: split(d1, d2) };
    }
    for (const m of 'BLD') menu[m].forEach((id, i) => rows.push([addDays(sun, i + 1), m, id]));
    for (const i of [1, 4]) rows.push([addDays(sun, i), 'W', drinks[drink++ % drinks.length]]);
  }
  return rows;
}
const BYslow = id => RECIPES.find(r => r.id === id).slow;
