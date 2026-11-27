// Everything that shapes a build, summed into one set of modifiers: worn armour (and full-set
// bonuses), talismans and talents. Also equip load (what you carry against what Endurance lets you
// carry), which decides how you roll. Player reads build.mods (see data/armour.js for the keys).
import { ARMOUR, SETS, TALISMANS, TALENTS, weaponWeight, shieldWeight } from '../data/armour.js';
import { WEAPONS, SHIELDS } from '../data/weapons.js';

export const ARMOUR_SLOTS = ['head', 'chest', 'legs'];
export const TALISMAN_SLOTS = 4;

const add = (m, src) => { for (const [k, v] of Object.entries(src ?? {})) m[k] = (m[k] ?? 0) + v; };

export function computeBuild(state) {
  const g = state.gear ?? {};
  const mods = {};
  let absorb = 0, poise = 0, weight = 0;
  const sets = {};
  for (const slot of ARMOUR_SLOTS) {
    const a = ARMOUR[g.armour?.[slot]];
    if (!a) continue;
    absorb += a.absorb;
    poise += a.poise;
    weight += a.weight;
    add(mods, a.mods);
    sets[a.set] = (sets[a.set] ?? 0) + 1;
  }
  const fullSets = Object.entries(sets).filter(([, n]) => n >= 3).map(([s]) => s);
  for (const s of fullSets) add(mods, SETS[s]?.mods);
  for (const id of g.talismans ?? []) {
    const t = TALISMANS[id];
    if (!t) continue;
    weight += t.weight;
    add(mods, t.mods);
  }
  for (const id of state.talents ?? []) add(mods, TALENTS[id]?.mods);
  mods.absorb = Math.min(0.6, absorb + (mods.absorb ?? 0));
  mods.poise = poise + (mods.poise ?? 0);
  weight += weaponWeight(WEAPONS[g.right]) + shieldWeight(SHIELDS[g.left]);
  const end = state.stats?.endurance ?? 10;
  const cap = 40 + (end - 10) * 2 + (mods.load ?? 0);
  const ratio = weight / cap;
  const roll = ratio <= 0.3 ? 'light' : ratio <= 0.7 ? 'medium' : ratio <= 1 ? 'heavy' : 'overloaded';
  return { mods, weight: Math.round(weight * 10) / 10, cap, ratio, roll, fullSets };
}

// How each load rolls: speed and length of the roll, how long it's untouchable, stamina cost.
export const ROLLS = {
  light: { label: 'Light', speed: 1.1, time: 0.56, iframes: 0.42, stamina: 0.85 },
  medium: { label: 'Medium', speed: 1, time: 0.62, iframes: 0.37, stamina: 1 },
  heavy: { label: 'Heavy', speed: 0.78, time: 0.74, iframes: 0.3, stamina: 1.25 },
  overloaded: { label: 'Overloaded', speed: 0.5, time: 0.9, iframes: 0.18, stamina: 1.6 },
};

// Talent points: one for every three levels.
export const talentPoints = (level) => Math.floor(level / 3);
