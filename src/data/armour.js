// Armour, talismans, talents and the starting classes, and the weights of everything you carry.
// Every effect is a modifier (see systems/Build.js for what each key does):
//   absorb     fraction of damage taken away (armour; capped in Build)
//   hp, stamina, focus      added to the maximum
//   dmg, heavy, crit, rite  damage multipliers (+0.1 = 10% more): all blows, heavy blows,
//                           ripostes and backstabs, rites
//   poise      added to poise;  guard  less stamina per blocked point (0.15 = 15% less)
//   parry      seconds added to every parry window;  iframes  seconds added to a roll's
//   roll       less stamina per roll;  speed  faster walking and running
//   heal       more health per flask;  ash  more ash from kills;  status  more burn/frost/poison you build up
//   lowHp      extra damage while under a third of your health;  focusRegen  focus per second
//   burnRes, frostRes, poisonRes, bleedRes   less buildup of each status taken (0.3 = 30% less)
//   load       added to the equip load you can carry

import { KEEPSAKES } from './story.js';

// Armour: [id] = { name, slot, set, weight, absorb, poise, mods, vis, color, desc }.
// `vis` is how the piece is drawn (models/look.js armourVisual); `color` tints it.
const piece = (name, slot, set, weight, absorb, poise, mods, vis, color, desc) => ({ name, slot, set, weight, absorb, poise, mods, vis, color, desc });
export const ARMOUR = {
  // The Wanderer's road clothes: light and plain.
  wanderer_hood: piece("Wanderer's Hood", 'head', 'wanderer', 1.5, 0.02, 1, {}, 'hood', 0x5a4a38, 'A travel-stained hood. It keeps the rain off and does very little else.'),
  wanderer_coat: piece("Wanderer's Coat", 'chest', 'wanderer', 4, 0.05, 3, {}, 'leather', 0x6a5a44, 'A long coat of oiled leather, patched at the elbows.'),
  wanderer_boots: piece("Wanderer's Boots", 'legs', 'wanderer', 2, 0.03, 2, {}, 'boots', 0x4a3a2a, 'Boots that have walked further than most roads go.'),
  // Dunmarrow Knight: heavy plate.
  knight_helm: piece('Dunmarrow Greathelm', 'head', 'knight', 5, 0.06, 6, {}, 'greathelm', 0x7a7e86, 'A closed helm of the old watch, a bell stamped on the brow.'),
  knight_plate: piece('Dunmarrow Plate', 'chest', 'knight', 12, 0.14, 14, {}, 'plate', 0x7a7e86, 'Heavy plate over mail. You will not dance in it, but you will stand.'),
  knight_greaves: piece('Dunmarrow Greaves', 'legs', 'knight', 6, 0.07, 7, {}, 'greaves', 0x6a6e76, 'Plated legs, strapped tight.'),
  // Ashen Hunter: light leathers.
  hunter_mask: piece("Hunter's Mask", 'head', 'hunter', 1.5, 0.02, 1, { crit: 0.05 }, 'mask', 0x3a3a34, 'A cloth mask, ash-grey, for hunting in the fogs.'),
  hunter_jerkin: piece("Hunter's Jerkin", 'chest', 'hunter', 3.5, 0.05, 2, { roll: 0.05 }, 'leather', 0x4a4a3a, 'Close-fitted leather that does not catch on branches.'),
  hunter_boots: piece("Hunter's Boots", 'legs', 'hunter', 1.5, 0.02, 1, { speed: 0.03 }, 'boots', 0x3a3428, 'Soft-soled boots. You can hear yourself think in them.'),
  // Mystic's robes: little protection, much focus.
  mystic_hat: piece("Mystic's Hat", 'head', 'mystic', 1, 0.01, 0, { focus: 8 }, 'hat', 0x3a2a5a, 'A tall pointed hat, more for thinking under than for fighting.'),
  mystic_robe: piece("Mystic's Robe", 'chest', 'mystic', 3, 0.04, 1, { focus: 12, rite: 0.05 }, 'robe', 0x4a3a6a, 'A long violet robe stitched with lanterns.'),
  mystic_sandals: piece("Mystic's Sandals", 'legs', 'mystic', 1, 0.01, 0, { focusRegen: 0.3 }, 'boots', 0x5a4a3a, 'Sandals. Your feet will be cold. Your mind will be clear.'),
  // Rime-Watch: frost-proofed steel.
  rime_helm: piece('Rime-Watch Helm', 'head', 'rime', 4, 0.05, 5, { frostRes: 0.15 }, 'greathelm', 0x8a9aa8, 'Blue-grey steel with a ruff of white fur.'),
  rime_mail: piece('Rime-Watch Mail', 'chest', 'rime', 9, 0.11, 10, { frostRes: 0.2 }, 'plate', 0x8a9aa8, 'Mail and plate, the cold kept out with fur.'),
  rime_greaves: piece('Rime-Watch Greaves', 'legs', 'rime', 5, 0.06, 5, { frostRes: 0.15 }, 'greaves', 0x7a8a98, 'Fur-lined greaves.'),
  // Cinder-Forged: Hessa's work.
  cinder_helm: piece('Cinder-Forged Helm', 'head', 'cinder', 4.5, 0.06, 5, { burnRes: 0.2 }, 'greathelm', 0x3a3634, 'Black steel quenched in lava, the visor glowing faintly.'),
  cinder_plate: piece('Cinder-Forged Plate', 'chest', 'cinder', 10, 0.12, 11, { burnRes: 0.25 }, 'plate', 0x3a3634, 'Plate from the Sunken Forge. It is always a little warm.'),
  cinder_greaves: piece('Cinder-Forged Greaves', 'legs', 'cinder', 5, 0.06, 6, { burnRes: 0.2 }, 'greaves', 0x2e2a28, 'Heavy black greaves.'),
  // Sun Revenant: gilded wrappings.
  sun_headcloth: piece('Sun-Priest Headcloth', 'head', 'sun', 1.5, 0.03, 2, { poisonRes: 0.15 }, 'hood', 0x2e4a8a, 'A striped headcloth of the Sanctum.'),
  sun_vestments: piece('Sun-Priest Vestments', 'chest', 'sun', 5, 0.07, 4, { poisonRes: 0.2, heal: 0.1 }, 'robe', 0xd8c8a0, 'Bleached wrappings with a gilded collar.'),
  sun_sandals: piece('Sun-Priest Sandals', 'legs', 'sun', 1.5, 0.03, 2, { poisonRes: 0.15 }, 'boots', 0xb8a47a, 'Gilded sandals, worn thin.'),
  // Storm Monk: a monk-guard's habit and copper.
  storm_cowl: piece('Storm-Monk Cowl', 'head', 'storm', 2, 0.03, 2, { parry: 0.02 }, 'hood', 0x5a5a62, 'A grey cowl with a copper circlet.'),
  storm_habit: piece('Storm-Monk Habit', 'chest', 'storm', 4, 0.06, 4, { parry: 0.02, guard: 0.05 }, 'robe', 0x5a5a62, 'A monk-guard\'s habit over light mail.'),
  storm_wraps: piece('Storm-Monk Wraps', 'legs', 'storm', 2, 0.03, 2, { speed: 0.02 }, 'boots', 0x4a4a52, 'Leg-wraps bound with copper wire.'),
  // Antlered Court: the king's guard of the Amberwood.
  court_crown: piece('Antlered Crown', 'head', 'court', 3, 0.04, 4, { dmg: 0.03 }, 'antlerhelm', 0xc8a040, 'A gold circlet with small antlers grown through it.'),
  court_mantle: piece('Leaf-Mantle', 'chest', 'court', 6, 0.08, 6, { stamina: 10 }, 'mantle', 0xa8442a, 'A mantle of red and gold leaves that never fall.'),
  court_boots: piece('Court Boots', 'legs', 'court', 2.5, 0.04, 3, { speed: 0.02 }, 'boots', 0x5a3e2a, 'Tall boots of the king\'s guard.'),
};

// Set bonuses: wear all three pieces.
export const SETS = {
  wanderer: { name: "Wanderer's", bonus: 'Rolls cost 10% less stamina, and you carry 5 more.', mods: { roll: 0.1, load: 5 } },
  knight: { name: 'Dunmarrow', bonus: '+20 poise and blocking costs 15% less stamina.', mods: { poise: 20, guard: 0.15 } },
  hunter: { name: "Hunter's", bonus: 'Ripostes and backstabs deal 20% more; you roll a little longer out of harm.', mods: { crit: 0.2, iframes: 0.04 } },
  mystic: { name: "Mystic's", bonus: '+15% rite damage and focus comes back faster.', mods: { rite: 0.15, focusRegen: 0.6 } },
  rime: { name: 'Rime-Watch', bonus: 'Frost barely touches you (+40% resistance) and +40 health.', mods: { frostRes: 0.4, hp: 40 } },
  cinder: { name: 'Cinder-Forged', bonus: 'Fire barely touches you (+40% resistance) and your blows build burning faster.', mods: { burnRes: 0.4, status: 0.2 } },
  sun: { name: 'Sun-Priest', bonus: 'Flasks heal 25% more and poison barely touches you.', mods: { heal: 0.25, poisonRes: 0.4 } },
  storm: { name: 'Storm-Monk', bonus: 'Parry windows are longer still, and a parried foe stays open longer for your riposte.', mods: { parry: 0.04, crit: 0.1 } },
  court: { name: 'Antlered Court', bonus: '+8% damage and +15 stamina.', mods: { dmg: 0.08, stamina: 15 } },
};

// Talismans: four slots. [id] = { name, weight, mods, desc }.
export const TALISMANS = {
  // The keepsakes of the six who gave themselves (data/story.js).
  ...KEEPSAKES,
  long_road: { name: 'Ring of the Long Road', weight: 0.5, mods: { stamina: 15 }, desc: 'A plain iron ring worn smooth by a pilgrim\'s thumb. You walk further before you tire.' },
  heartstone: { name: 'Heartstone', weight: 1, mods: { hp: 80 }, desc: 'A red stone that beats, faintly, like a second heart.' },
  moonstone: { name: 'Moonstone Pendant', weight: 0.5, mods: { focus: 20 }, desc: 'Cold to the touch even in summer. Your mind runs deeper with it on.' },
  mire_fang: { name: 'Mire Fang', weight: 0.5, mods: { dmg: 0.06 }, desc: 'A hound\'s tooth on a cord. Every blow bites a little deeper.' },
  owl_feather: { name: 'Owl Feather', weight: 0.2, mods: { roll: 0.2 }, desc: 'Light as a breath. Your rolls cost much less stamina.' },
  ash_purse: { name: 'Ash Purse', weight: 0.5, mods: { ash: 0.2 }, desc: 'A little leather purse that always seems fuller than you left it. +20% ash.' },
  glass_eye: { name: 'Glass Eye', weight: 0.3, mods: { parry: 0.04 }, desc: 'A crystal eye from the Shardlands. Blows seem to come a little slower.' },
  ember_locket: { name: 'Ember Locket', weight: 0.5, mods: { burnRes: 0.3, status: 0.15 }, desc: 'A coal that never goes out, in a silver locket.' },
  hunters_charm: { name: "Hunter's Charm", weight: 0.3, mods: { crit: 0.25 }, desc: 'A twist of antler and gut. Ripostes and backstabs bite 25% deeper.' },
  swiftwind: { name: 'Swiftwind Band', weight: 0.3, mods: { speed: 0.06 }, desc: 'A copper band from the Stormspire. You move a little faster.' },
  bell_seal: { name: "Bell-Warden's Seal", weight: 1, mods: { poise: 25, guard: 0.1 }, desc: 'Odran\'s seal of office. You stand your ground.' },
  last_light: { name: 'Last Light', weight: 0.5, mods: { lowHp: 0.25 }, desc: 'A candle-end that burns brighter as you weaken. +25% damage under a third of your health.' },
  flask_charm: { name: 'Sunmoss Charm', weight: 0.3, mods: { heal: 0.2 }, desc: 'A sprig of sunmoss pressed in glass. Your flask heals more.' },
  packmule: { name: "Packmule's Strap", weight: 0, mods: { load: 15 }, desc: 'A broad leather strap. You can carry 15 more before you slow.' },
};

// Talents: points from levelling (one per three levels). Three branches; each needs the one before it.
// [id] = { name, branch, needs, mods, desc }.
export const TALENTS = {
  iron_skin: { name: 'Iron Skin', branch: 'Warrior', needs: null, mods: { absorb: 0.05 }, desc: 'Take 5% less damage.' },
  bulwark: { name: 'Bulwark', branch: 'Warrior', needs: 'iron_skin', mods: { guard: 0.15 }, desc: 'Blocking costs 15% less stamina.' },
  unshaken: { name: 'Unshaken', branch: 'Warrior', needs: 'bulwark', mods: { poise: 25 }, desc: '+25 poise: you are knocked about less.' },
  fury: { name: 'Fury', branch: 'Warrior', needs: 'unshaken', mods: { heavy: 0.15 }, desc: 'Heavy attacks deal 15% more.' },
  last_stand: { name: 'Last Stand', branch: 'Warrior', needs: 'fury', mods: { lowHp: 0.2, hp: 40 }, desc: '+40 health, and +20% damage under a third of your health.' },
  light_feet: { name: 'Light Feet', branch: 'Rogue', needs: null, mods: { roll: 0.15 }, desc: 'Rolls cost 15% less stamina.' },
  cutthroat: { name: 'Cutthroat', branch: 'Rogue', needs: 'light_feet', mods: { crit: 0.25 }, desc: 'Ripostes and backstabs deal 25% more.' },
  evasion: { name: 'Evasion', branch: 'Rogue', needs: 'cutthroat', mods: { iframes: 0.06 }, desc: 'You are untouchable a little longer in every roll.' },
  scavenger: { name: 'Scavenger', branch: 'Rogue', needs: 'evasion', mods: { ash: 0.2 }, desc: '+20% ash from kills.' },
  fleet: { name: 'Fleet', branch: 'Rogue', needs: 'scavenger', mods: { speed: 0.08, stamina: 15 }, desc: 'Move 8% faster, +15 stamina.' },
  deep_well: { name: 'Deep Well', branch: 'Mystic', needs: null, mods: { focus: 20 }, desc: '+20 focus.' },
  focused: { name: 'Focused', branch: 'Mystic', needs: 'deep_well', mods: { rite: 0.12 }, desc: 'Rites deal 12% more.' },
  flask_sage: { name: 'Flask Sage', branch: 'Mystic', needs: 'focused', mods: { heal: 0.25 }, desc: 'Flasks heal 25% more.' },
  elemental: { name: 'Elementalist', branch: 'Mystic', needs: 'flask_sage', mods: { status: 0.25 }, desc: 'You build up burning, frost and poison 25% faster.' },
  wellspring: { name: 'Wellspring', branch: 'Mystic', needs: 'elemental', mods: { focusRegen: 1, focus: 15 }, desc: 'Focus slowly refills by itself, +15 focus.' },
};

// Starting classes (the character creator). Stats sum to 70 (level 11) for each.
export const CLASSES = {
  wanderer: { name: 'Wanderer', desc: 'Balanced in everything, master of nothing. A good first journey.', stats: { vigor: 12, endurance: 12, strength: 12, dexterity: 12, mind: 11, faith: 11 }, gear: { right: 'wayfarer_blade', left: 'pilgrim_buckler', rite: null }, armour: ['wanderer_hood', 'wanderer_coat', 'wanderer_boots'], talismans: ['long_road'] },
  knight: { name: 'Knight', desc: 'Heavy plate and a shield. Slow to roll, hard to move.', stats: { vigor: 15, endurance: 14, strength: 13, dexterity: 10, mind: 9, faith: 9 }, gear: { right: 'wayfarer_blade', left: 'pilgrim_buckler', rite: null }, armour: ['knight_helm', 'knight_plate', 'knight_greaves'], talismans: ['bell_seal'] },
  hunter: { name: 'Hunter', desc: 'Light leathers and twin daggers. Quick, fragile, deadly from behind.', stats: { vigor: 11, endurance: 14, strength: 9, dexterity: 17, mind: 10, faith: 9 }, gear: { right: 'twin_fangs', left: null, rite: null }, armour: ['hunter_mask', 'hunter_jerkin', 'hunter_boots'], talismans: ['hunters_charm'] },
  mystic: { name: 'Mystic', desc: 'Robes and rites. Fights from a distance with lantern-fire and mending light.', stats: { vigor: 10, endurance: 10, strength: 9, dexterity: 10, mind: 17, faith: 14 }, gear: { right: 'wayfarer_blade', left: null, rite: 'lantern_bolt' }, armour: ['mystic_hat', 'mystic_robe', 'mystic_sandals'], talismans: ['moonstone'], extra: ['mending_light'] },
  brute: { name: 'Brute', desc: 'A greatblade and thick skin. Every blow lands like a falling tree.', stats: { vigor: 14, endurance: 13, strength: 18, dexterity: 9, mind: 8, faith: 8 }, gear: { right: 'ashen_greatblade', left: null, rite: null }, armour: ['wanderer_hood', 'wanderer_coat', 'knight_greaves'], talismans: ['heartstone'] },
};

// Weights: weapons from their size, shields by type.
export function weaponWeight(w) {
  if (!w) return 0;
  return Math.round(((w.hands > 1 ? 7 : 2.5) + (w.scale ?? 1) * (w.hands > 1 ? 5 : 2.5)) * 2) / 2;
}
export function shieldWeight(s) {
  if (!s) return 0;
  return { 'Greatshield': 13, 'Medium shield': 6, 'Small shield': 3 }[s.type] ?? 5;
}
