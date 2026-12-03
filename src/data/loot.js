// Gear lying in the Vale, and the lookup that tells weapons, shields and rites apart.
// Pickups whose gear is already owned don't spawn. Quest rewards hand out gear too (see data/quests.js).
import { WEAPONS, SHIELDS } from './weapons.js';
import { RITES } from './abilities.js';
import { BIOME_LOOT } from './biomes.js';
import { ARMOUR, TALISMANS } from './armour.js';
import { COMBAT_LOOT } from './combat.js'; // also adds bows, catalysts, sorceries and arrows to the tables

export const LOOT = [
  // Early and right by the road: the buckler teaches blocking before the first sentry.
  { gear: 'pilgrim_buckler', x: 15.5, z: 202 },
  // In the broken doorway of the Watch Ruins tower stump, among the captain's hollows.
  { gear: 'ashen_greatblade', x: 142.4, z: 20.8 },
  // Leaning by Brannoc's tent.
  { gear: 'pilgrim_spear', x: -61, z: 156.5 },
  // Thrown clear of the wreck on the Western Moor.
  { gear: 'twin_fangs', x: -224.5, z: -169 },
  // Beside the cairn at Mirelake Shore.
  { gear: 'mending_light', x: -148, z: -26.5 },
  // Among the graves on the last stretch of road before the Gate.
  { gear: 'ward_of_ash', x: -10, z: -178 },
  // Lying on the moor road among the hound packs, where the old lake watch fell.
  { gear: 'mirewatch_halberd', x: -197, z: -112 },
  // Propped against the cracked bell in the chapel.
  { gear: 'captains_cleaver', x: -114, z: 86 },
  // Castle Dunmarrow: by the keep's door in the courtyard.
  { gear: 'dunmarrow_longsword', x: -4, z: -356 },
  // The ruined frost chapel on the Rimewold's east rise.
  { gear: 'frost_nova', x: 108, z: -506 },
  // Among the bones of the troll's den on the Howling Field.
  { gear: 'rimeguard_greatshield', x: 140, z: -470 },
  // Propped against the Gatehouse Shrine, for whoever means to face the Warden.
  { gear: 'gatewarden_greatshield', x: 20.5, z: -190 },
  // In Castle Dunmarrow's courtyard, at the foot of the tall tower.
  { gear: 'spirit_knight', x: 23, z: -346 },
  // The outer regions (data/biomes.js).
  ...BIOME_LOOT,
  // Armour and talismans (data/armour.js), spread along the road so a build grows as you go.
  { gear: 'wanderer_boots', x: 4, z: 214 },
  { gear: 'long_road', x: 24, z: 160 },
  { gear: 'hunter_mask', x: -58, z: 150 },
  { gear: 'hunter_jerkin', x: -230, z: -160 },
  { gear: 'hunter_boots', x: -201, z: -118 },
  { gear: 'owl_feather', x: -140, z: -30 },
  { gear: 'mystic_hat', x: -118, z: 82 },
  { gear: 'mystic_robe', x: -150, z: -20 },
  { gear: 'mystic_sandals', x: -108, z: 90 },
  { gear: 'moonstone', x: -112, z: 92 },
  { gear: 'mire_fang', x: -190, z: -105 },
  { gear: 'heartstone', x: 146, z: 24 },
  { gear: 'knight_helm', x: 0, z: -352 },
  { gear: 'knight_plate', x: 26, z: -342 },
  { gear: 'knight_greaves', x: -10, z: -362 },
  { gear: 'bell_seal', x: 16, z: -186 },
  { gear: 'rime_helm', x: 104, z: -500 },
  { gear: 'rime_mail', x: 136, z: -476 },
  { gear: 'rime_greaves', x: 112, z: -512 },
  { gear: 'glass_eye', x: 120, z: -490 },
  { gear: 'last_light', x: -6, z: -170 },
  { gear: 'packmule', x: -64, z: 160 },
];

LOOT.push(...COMBAT_LOOT);

// { id, slot: 'weapon' | 'shield' | 'rite' | 'armour' | 'talisman', def } or null.
export function gearOf(id) {
  if (WEAPONS[id]) return { id, slot: 'weapon', def: WEAPONS[id] };
  if (SHIELDS[id]) return { id, slot: 'shield', def: SHIELDS[id] };
  if (RITES[id]) return { id, slot: 'rite', def: RITES[id] };
  if (ARMOUR[id]) return { id, slot: 'armour', def: ARMOUR[id] };
  if (TALISMANS[id]) return { id, slot: 'talisman', def: TALISMANS[id] };
  return null;
}

export const ALL_GEAR = [...Object.keys(WEAPONS), ...Object.keys(SHIELDS), ...Object.keys(RITES), ...Object.keys(ARMOUR), ...Object.keys(TALISMANS)];
