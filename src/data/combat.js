// More ways to fight (all read by entities/Player.js):
//   - bleed on cutting weapons (Actor.addBleed: a burst of lost blood at full buildup);
//   - catalysts: a staff (needed for sorceries) and a sacred seal, both strengthen rites;
//   - bows: the light attack looses an arrow, a held heavy draws a charged shot. C picks the arrow;
//   - sorceries: rites of the Glintwood that need a staff in either hand and lean on Mind;
//   - shield bash and the counters, as moves built here;
//   - stealth: crouching (K) halves how far idle foes notice you, and a crouched backstab cuts deeper.
import { WEAPONS } from './weapons.js';
import { RITES, CAST, front, aim } from './abilities.js';
import { ITEMS } from './items.js';
import { RECIPES } from './consumables.js';

// ---------- bleed ----------
for (const [id, v] of [['twin_fangs', 9], ['mimic_fang', 11], ['bloom_scythe', 10], ['hunters_hatchet', 10], ['queens_scythe', 11], ['cutlass', 9], ['captains_cleaver', 8], ['ashmaw_fang', 8]]) {
  if (WEAPONS[id] && WEAPONS[id].bleed === undefined) WEAPONS[id].bleed = v;
}

// ---------- catalysts ----------
const scaled = (moves, k) => Object.fromEntries(Object.entries(moves).map(([n, m]) => [n, { ...m, dmg: Math.round(m.dmg * k) }]));
WEAPONS.glintwood_staff = {
  name: 'Glintwood Staff', type: 'Staff (sorcery catalyst)', hands: 1, stance: 'spear', scale: 0.6,
  desc: 'A walking-staff of pale glintwood with a shard of crystal bound at its head. A poor club, but sorceries need one, and they hit 15% harder through it.',
  art: 'lunging_pierce', catalyst: 'sorcery', catBoost: 0.15,
  riposte: { dmg: 18 }, guard: { name: 'staff', absorb: 0.42, cost: 1.8, parryWindow: 0.14, raiseTime: 0.12, arc: 1.75 },
  moves: scaled(WEAPONS.pilgrim_spear.moves, 0.55),
};
WEAPONS.sunlit_seal = {
  name: 'Sunlit Seal', type: 'Sacred seal (rite catalyst)', hands: 1, stance: 'blade', scale: 0.5,
  desc: 'A gilded disc on a short haft, worn smooth by praying thumbs. Rites cast with it in hand burn 15% brighter, and more still with Faith.',
  art: 'ember_arc', catalyst: 'rite', catBoost: 0.15, faithBoost: 0.01,
  riposte: { dmg: 16 }, guard: { name: 'seal', absorb: 0.4, cost: 1.8, parryWindow: 0.16, raiseTime: 0.1, arc: 1.75 },
  moves: scaled(WEAPONS.wayfarer_blade.moves, 0.5),
};

// ---------- bows ----------
const bowMoves = (draw, power) => ({
  light1: { stamina: 9, dmg: 0, poise: 0, windup: draw, active: 0.05, recover: 0.28, lunge: 0, reach: 0, arc: 0, pose: 'bowDraw', next: 'light1', sfx: 'bolt', shoot: 1 },
  heavy: { stamina: 18, dmg: 0, poise: 0, windup: draw * 1.9, active: 0.05, recover: 0.4, lunge: 0, reach: 0, arc: 0, pose: 'bowDraw', heavy: true, sfx: 'bolt', shoot: power },
  rolling: { stamina: 9, dmg: 0, poise: 0, windup: draw * 0.8, active: 0.05, recover: 0.3, lunge: 0, reach: 0, arc: 0, pose: 'bowDraw', next: 'light1', sfx: 'bolt', shoot: 0.9 },
});
WEAPONS.hunting_bow = {
  name: 'Hunting Bow', type: 'Bow', hands: 2, stance: 'blade', scale: 0.9, bow: { dmg: 22, speed: 40 },
  desc: 'A short ash bow from Edda\'s lodge. Light attack looses an arrow; hold heavy to draw a stronger shot. C picks the arrow. Dexterity draws it harder.',
  art: null, riposte: { dmg: 14 }, guard: { name: 'bow', absorb: 0.25, cost: 2.2, parryWindow: 0, raiseTime: 0.12, arc: 1.4 },
  moves: bowMoves(0.34, 2.0),
};
WEAPONS.warbow = {
  name: 'Dunmarrow Warbow', type: 'Greatbow', hands: 2, stance: 'great', scale: 1.1, bow: { dmg: 40, speed: 46 },
  desc: 'The watch\'s tall yew bow, strung with gut. Slow to draw and hard to pull, but its arrows go through mail. Strength and Dexterity both help.',
  art: null, riposte: { dmg: 16 }, guard: { name: 'bow', absorb: 0.25, cost: 2.2, parryWindow: 0, raiseTime: 0.14, arc: 1.4 },
  moves: bowMoves(0.55, 2.3),
};

// Arrows: the plain kind never runs out; the rest are counted in the inventory.
export const ARROWS = {
  arrow: { name: 'Arrow', desc: 'A plain hunting arrow. You never run out.' },
  fire_arrow: { name: 'Fire Arrow', desc: 'Tipped with ember moss. Builds burning.', burn: 30, color: 0xff6a1a, price: 12 },
  frost_arrow: { name: 'Frost Arrow', desc: 'Frostbloom packed behind the head. Builds frost.', frost: 30, color: 0xbfe8ff, price: 12 },
  venom_arrow: { name: 'Venom Arrow', desc: 'Smeared with mirecap. Builds poison.', poison: 34, color: 0x8acb3a, price: 10 },
  barbed_arrow: { name: 'Barbed Arrow', desc: 'Barbs of bone that tear on the way out. Builds bleeding.', bleed: 30, color: 0xc0302a, price: 10 },
  storm_arrow: { name: 'Storm Arrow', desc: 'A splinter of storm-glass for a head. Hits much harder.', dmg: 1.5, color: 0x9ae0ff },
};
export const ARROW_RECIPES = [
  { id: 'fire_arrow', needs: { ember_moss: 1, bone_shard: 1 }, makes: 6 },
  { id: 'frost_arrow', needs: { frostbloom: 1, bone_shard: 1 }, makes: 6 },
  { id: 'venom_arrow', needs: { mirecap: 1, bone_shard: 1 }, makes: 6 },
  { id: 'barbed_arrow', needs: { bone_shard: 2 }, makes: 6 },
  { id: 'storm_arrow', needs: { storm_glass: 1, iron_scrap: 1 }, makes: 4 },
];

for (const [id, a] of Object.entries(ARROWS)) if (id !== 'arrow') ITEMS[id] = { name: a.name, desc: `${a.desc} Nock it with C while a bow is in hand.`, arrow: true };
RECIPES.push(...ARROW_RECIPES);

// ---------- sorceries ----------
const sorcery = (o) => ({ ...o, school: 'sorcery', keys: CAST, overlay: true });
Object.assign(RITES, {
  glint_shard: sorcery({
    name: 'Glint Shard', type: 'Sorcery',
    desc: 'Loose a quick shard of crystal at your foe. Cheap and fast. Needs a staff in hand; Mind makes it bite.',
    focus: 8, cooldown: 0.45, time: 0.55, walk: 1.6, track: 0.3, cancel: 0.35,
    events: [[0.24, (p) => {
      const g = p.game, f = front(p, 0.7, 1.5), a = aim(p, f.x, f.y, f.z);
      g.projectiles.spawn(p, { kind: 'crystal', x: f.x, y: f.y, z: f.z, dirX: a.x, dirY: a.y, dirZ: a.z, speed: 34, life: 1.2, radius: 0.32, sound: 'boltHit', hit: { dmg: 24 * p.sorceryMult, poise: 12 } });
      g.audio.play('cast');
    }]],
  }),
  glint_comet: sorcery({
    name: 'Glint Comet', type: 'Sorcery',
    desc: 'Gather the crystal\'s light for a long breath, then hurl it as a great slow comet that bursts and staggers. Needs a staff.',
    focus: 30, cooldown: 3.5, time: 1.4, walk: 0.4, track: 0.9, cancel: 1.2,
    events: [
      [0.1, (p) => p.game.audio.play('cast')],
      [0.95, (p) => {
        const g = p.game, f = front(p, 0.8, 1.6), a = aim(p, f.x, f.y, f.z);
        g.projectiles.spawn(p, { kind: 'crystal', scale: 2.4, x: f.x, y: f.y, z: f.z, dirX: a.x, dirY: a.y, dirZ: a.z, speed: 20, life: 2, radius: 0.9, sound: 'boltHit', hit: { dmg: 92 * p.sorceryMult, poise: 70, heavy: true } });
        g.audio.play('bolt');
        g.cameraShake?.(0.15);
      }],
    ],
  }),
  rime_lance: sorcery({
    name: 'Rime Lance', type: 'Sorcery',
    desc: 'Three lances of ice, one after another, at whatever you face. Each builds frost. Needs a staff.',
    focus: 22, cooldown: 2.6, time: 1.05, walk: 0.8, track: 0.7, cancel: 0.9,
    events: [0.3, 0.48, 0.66].map((t) => [t, (p) => {
      const g = p.game, f = front(p, 0.7, 1.5), a = aim(p, f.x, f.y, f.z);
      g.projectiles.spawn(p, { kind: 'shard', x: f.x, y: f.y, z: f.z, dirX: a.x, dirY: a.y, dirZ: a.z, speed: 30, life: 1.3, radius: 0.35, sound: 'boltHit', hit: { dmg: 20 * p.sorceryMult, poise: 10, frost: 22 } });
      g.audio.play('cast');
    }]),
  }),
});

// Where the new gear lies (added to data/loot.js LOOT).
export const COMBAT_LOOT = [
  { gear: 'hunting_bow', x: 360, z: 456 }, // by Edda's lodge
  { gear: 'warbow', x: 14, z: -360 }, // on the castle wall walk
  { gear: 'glintwood_staff', x: -462, z: 372 }, // in Pell's workshop on the Shardlands' edge
  { gear: 'glint_shard', x: -456, z: 360 },
  { gear: 'sunlit_seal', x: 330, z: -398 }, // by Brother Aldous
  { gear: 'rime_lance', x: 96, z: -498 },
  { gear: 'glint_comet', x: -594, z: 52 },
];

// Shield bash: held guard + heavy with a shield up. Low damage, a big jolt to poise.
export const BASH = { stamina: 16, dmg: 9, poise: 70, windup: 0.14, active: 0.1, recover: 0.32, lunge: 2.2, reach: 1.9, arc: 1.3, pose: 'thrust', sfx: 'swing', bash: true };
export const GUARD_COUNTER_WINDOW = 0.75; // seconds after a block in which heavy is a guard counter
export const PARRY_COUNTER_WINDOW = 1.1; // seconds after a parry in which a light attack is a parry counter
export const CHARGE_MAX = 0.7; // extra seconds a held heavy can draw out its windup
