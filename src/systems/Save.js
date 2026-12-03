// localStorage save. Every access is guarded: storage can be missing (private windows, embeds).
import { gearOf } from '../data/loot.js';
import { ARMOUR, TALISMANS, TALENTS } from '../data/armour.js';
import { STARTING_WEAPON, WEAPONS } from '../data/weapons.js';
import { ZONES } from '../data/world.js';

const KEY = 'ashen-vale.save.v1';
export const SLOTS = 3;
// Slot 1 keeps the original key, so saves from before slots load as slot 1.
const keyOf = (n) => (n === 1 ? KEY : `${KEY}.s${n}`);

export const Save = {
  // The save slot in use (a preference, so the title remembers it).
  get slot() {
    let n = 1;
    try { n = JSON.parse(localStorage.getItem('ashen-vale.pref.slot')) ?? 1; } catch { /* default */ }
    return n >= 1 && n <= SLOTS ? n : 1;
  },
  set slot(n) {
    try { localStorage.setItem('ashen-vale.pref.slot', JSON.stringify(n)); } catch { /* not kept */ }
  },
  // Any slot's save, without switching to it (the slot picker's summaries).
  peek(n) {
    try {
      const raw = localStorage.getItem(keyOf(n));
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  load() {
    try {
      const raw = localStorage.getItem(keyOf(this.slot));
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  write(data) {
    try {
      localStorage.setItem(keyOf(this.slot), JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  },
  clear() {
    try {
      localStorage.removeItem(keyOf(this.slot));
    } catch {
      /* nothing to clear */
    }
  },
  pref(name, value) {
    try {
      if (value === undefined) return JSON.parse(localStorage.getItem(`ashen-vale.pref.${name}`));
      localStorage.setItem(`ashen-vale.pref.${name}`, JSON.stringify(value));
    } catch {
      return null;
    }
    return value;
  },
};

export function newGameState() {
  return {
    v: 1,
    stats: { vigor: 10, endurance: 10, strength: 10, dexterity: 10, mind: 10, faith: 10 },
    cls: null, // starting class (data/armour.js CLASSES)
    name: 'The Unbound',
    talents: [], // talent ids taken (data/armour.js TALENTS)
    ash: 0,
    flasksMax: 4,
    shrine: 'firstlight',
    shrinesLit: [],
    discovered: [], // zone ids the player has walked into; the map labels these
    inventory: {},
    flags: { horse: false, wardenDead: false },
    remnant: null,
    quests: null,
    upgrades: {}, // weapon id -> smithing level (data/smithing.js)
    stonesTaken: [], // indices into data/biomes.js STONES already picked up
    // Owned gear ids, and what is in each hand and the rite slot (null = empty).
    gear: { owned: [STARTING_WEAPON], right: STARTING_WEAPON, left: null, rite: null, armour: { head: null, chest: null, legs: null }, talismans: [null, null, null, null], transmog: {} },
  };
}

// A loaded save on top of today's defaults. Saves from before a field existed (gear, Mind) still load,
// and unknown or unowned gear ids fall back to something valid.
export function mergeSave(saved) {
  const d = newGameState();
  const st = { ...d, ...saved, stats: { ...d.stats, ...saved.stats }, flags: { ...d.flags, ...saved.flags } };
  const g = { ...d.gear, ...saved.gear };
  const owned = (g.owned ?? []).filter((id) => gearOf(id));
  if (!owned.includes(STARTING_WEAPON)) owned.unshift(STARTING_WEAPON);
  const ok = (id, slot) => (id && owned.includes(id) && gearOf(id).slot === slot ? id : null);
  st.gear = { owned, right: ok(g.right, 'weapon') ?? STARTING_WEAPON, left: ok(g.left, 'shield') ?? (WEAPONS[g.left]?.hands === 1 && g.left !== g.right ? ok(g.left, 'weapon') : null), rite: ok(g.rite, 'rite') };
  if (WEAPONS[st.gear.right].hands > 1) st.gear.left = null; // two hands on the weapon: no shield
  st.artOf = typeof st.artOf === 'object' && st.artOf ? st.artOf : {};
  // Armour, talismans and their looks: only what you own, in the slot it fits.
  const ar = g.armour ?? {};
  st.gear.armour = {};
  for (const s of ['head', 'chest', 'legs']) st.gear.armour[s] = ar[s] && owned.includes(ar[s]) && ARMOUR[ar[s]]?.slot === s ? ar[s] : null;
  const ts = Array.isArray(g.talismans) ? g.talismans : [];
  st.gear.talismans = [0, 1, 2, 3].map((i) => (ts[i] && owned.includes(ts[i]) && TALISMANS[ts[i]] && ts.indexOf(ts[i]) === i ? ts[i] : null));
  st.gear.transmog = {};
  for (const [s, id] of Object.entries(g.transmog ?? {})) if (id && owned.includes(id) && ARMOUR[id]?.slot === s) st.gear.transmog[s] = id;
  st.talents = (Array.isArray(saved.talents) ? saved.talents : []).filter((id) => TALENTS[id]);
  // Saves from before the map: count the zones of kindled shrines (their ids match) as discovered.
  const found = Array.isArray(saved.discovered) ? saved.discovered : st.shrinesLit ?? [];
  st.discovered = [...new Set(found)].filter((id) => ZONES[id]);
  return st;
}

// Level: the six stats over their starting tens. Saves from before Dexterity and Faith count them as 10.
const STAT_KEYS = ['vigor', 'endurance', 'strength', 'dexterity', 'mind', 'faith'];
export const levelOf = (stats) => STAT_KEYS.reduce((n, k) => n + (stats?.[k] ?? 10), 0) - 59;
export const levelCost = (level) => Math.floor(90 + level * 30 + level * level * 4);
