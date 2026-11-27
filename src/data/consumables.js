// Things you carry and use up: throwables, draughts and weapon oils (the belt, U to use, L to pick),
// the materials gathered in the Vale to make them, the recipes, and the infusions that change a weapon
// for good. Counts live in state.inventory with the key items. systems/Crafting.js runs it all.
//
// A consumable: { name, desc, kind: 'throw' | 'drink' | 'oil', price?, def }
//   def is a scripted action in the shape of a rite (data/abilities.js): time, keys, events, walk.
//   Drinks and oils use the flask-drinking pose; throws use the casting pose.
import { CAST, front, aim } from './abilities.js';

const DRINK = [[0, 'rest'], [0.15, 'castGather'], [0.5, 'castGather'], [0.7, 'rest']];

// A thrown thing: wind up, let go at 0.3 s, a short recovery a roll can cut.
function thrown(kind, speed, hit, o = {}) {
  return {
    time: 0.7, keys: CAST, overlay: true, walk: 1.4, track: 0.3, cancel: 0.42,
    events: [
      [0.06, (p) => p.game.audio.play('cast')],
      [0.3, (p) => {
        const g = p.game;
        const f = front(p, 0.6, 1.5);
        const a = aim(p, f.x, f.y, f.z, 28, 0.5);
        const lob = o.gravity ? 0.25 : 0;
        g.projectiles.spawn(p, {
          kind, x: f.x, y: f.y, z: f.z, dirX: a.x, dirY: a.y + lob * Math.hypot(a.x, a.z), dirZ: a.z, speed, life: o.life ?? 1.6,
          radius: o.radius ?? 0.45, gravity: o.gravity ?? 0, scale: o.scale, sound: o.sound ?? 'boltHit',
          hit: { ...hit, dmg: hit.dmg * (1 + ((p.statsRef?.dexterity ?? 10) - 10) * 0.02) },
          onHit: o.burst ? (x, y, z) => o.burst(g, x, y, z, p) : undefined,
        });
        g.audio.play(o.throwSound ?? 'swing');
      }],
    ],
  };
}

// A drink or salve: lift it, take it at 0.45 s.
function drunk(fn) {
  return {
    time: 0.8, keys: DRINK, overlay: true, walk: 1.2,
    events: [[0.45, (p) => { fn(p); p.game.audio.play('heal'); }]],
  };
}

// A short-lived effect on the player (Player.buffs): id, seconds, mods while it lasts.
const buff = (id, secs, mods, color) => (p) => {
  p.addBuff({ id, t: secs, max: secs, mods });
  p.game.particles.emit({ x: p.pos.x, y: p.pos.y + 1, z: p.pos.z, count: 22, speed: 1.2, up: 1.6, color, color2: 0xffffff, life: [0.5, 1], size: [0.06, 0.12], jitter: 0.4, drag: 1 });
};

// Burning splash where a firebomb lands: everything near catches.
function splash(color, status) {
  return (g, x, y, z, p) => {
    g.particles.emit({ x, y: y + 0.2, z, count: 40, speed: 5, up: 3, color, color2: 0xffffff, life: [0.3, 0.8], size: [0.1, 0.25], drag: 2.5, jitter: 0.6 });
    for (const e of g.combat.targetsFor(p)) {
      if (!e.alive || Math.hypot(e.pos.x - x, e.pos.z - z) > 2.6) continue;
      if (status === 'burn') e.addBurn?.(45);
      if (status === 'frost') e.addFrost?.(45);
      if (status === 'poison') e.addPoison?.(50);
    }
  };
}

export const CONSUMABLES = {
  // ---------- throwables ----------
  firebomb: {
    name: 'Firebomb', kind: 'throw', price: 120,
    desc: 'A clay pot of lamp-oil and ember moss with a rag fuse. Lob it: it bursts into flame and sets alight everything near.',
    def: thrown('fire', 18, { dmg: 34, poise: 24, burn: 40 }, { gravity: 14, burst: splash(0xff6a1a, 'burn'), sound: 'boltHit', life: 2 }),
  },
  frost_jar: {
    name: 'Frost Jar', kind: 'throw', price: 140,
    desc: 'A stoppered jar of frostbloom petals, packed in snow. It shatters into a bite of cold.',
    def: thrown('shard', 20, { dmg: 26, poise: 18, frost: 45 }, { gravity: 12, burst: splash(0xbfe8ff, 'frost'), life: 2 }),
  },
  venom_dart: {
    name: 'Venom Dart', kind: 'throw', price: 30,
    desc: 'A dart dipped in mirecap paste. Barely a scratch, but the poison does the rest.',
    def: thrown('arrow', 34, { dmg: 6, poise: 2, poison: 38 }, { radius: 0.3 }),
  },
  throwing_knife: {
    name: 'Throwing Knife', kind: 'throw', price: 25,
    desc: 'A small balanced knife. Quick to throw, good for pulling one foe away from the pack. Dexterity throws it harder.',
    def: thrown('arrow', 38, { dmg: 18, poise: 6 }, { radius: 0.3 }),
  },
  storm_urn: {
    name: 'Storm Urn', kind: 'throw',
    desc: 'A sealed urn of storm-glass that holds a little lightning. It cracks open in a jagged bolt.',
    def: thrown('spark', 30, { dmg: 58, poise: 40 }, { radius: 0.5, sound: 'boltHit' }),
  },
  // ---------- draughts ----------
  ember_salve: {
    name: 'Ember Salve', kind: 'drink', price: 90,
    desc: 'A warm balm of sunmoss and ember moss. Closes wounds slowly: health comes back for 20 seconds.',
    def: drunk(buff('regen', 20, { regen: 4 }, 0xe8d070)),
  },
  stamina_tonic: {
    name: 'Stamina Tonic', kind: 'drink', price: 110,
    desc: 'Bitter and green. For 30 seconds, stamina comes back much faster.',
    def: drunk(buff('tonic', 30, { staminaRegen: 0.5 }, 0x8adc5a)),
  },
  iron_draught: {
    name: 'Iron Draught', kind: 'drink',
    desc: 'Tastes of rust. For 30 seconds you take 20% less damage and stand firmer.',
    def: drunk(buff('iron', 30, { absorb: 0.2, poise: 20 }, 0x9aa0a8)),
  },
  wrath_draught: {
    name: 'Wrath Draught', kind: 'drink',
    desc: 'Brewed from a drake\'s ember gland. For 30 seconds every blow lands 15% harder.',
    def: drunk(buff('wrath', 30, { dmg: 0.15 }, 0xff6a3a)),
  },
  mosswort: {
    name: 'Mosswort Poultice', kind: 'drink', price: 60,
    desc: 'Chewed sunmoss and mirecap wrapped in a leaf. Puts out burning, draws poison and thaws frost.',
    def: drunk((p) => { p.cure(); p.frost = 0; p.frostbite = 0; }),
  },
  ward_balm: {
    name: 'Ward Balm', kind: 'drink',
    desc: 'A greasy balm of salt and amber. For 60 seconds fire, frost and poison take hold far more slowly.',
    def: drunk(buff('ward', 60, { burnRes: 0.5, frostRes: 0.5, poisonRes: 0.5 }, 0xd8b060)),
  },
  // ---------- weapon oils: a status on your blows for a while ----------
  fire_oil: {
    name: 'Ember Oil', kind: 'oil', price: 150,
    desc: 'Rub it along the blade and it catches. For 45 seconds your blows build burning.',
    def: drunk(buff('oil', 45, { oil: 'burn' }, 0xff7a2a)),
  },
  frost_oil: {
    name: 'Rime Oil', kind: 'oil',
    desc: 'Pale oil that frosts the steel it touches. For 45 seconds your blows build frost.',
    def: drunk(buff('oil', 45, { oil: 'frost' }, 0xbfe8ff)),
  },
  venom_oil: {
    name: 'Venom Oil', kind: 'oil',
    desc: 'Mirecap resin. For 45 seconds your blows build poison.',
    def: drunk(buff('oil', 45, { oil: 'poison' }, 0x8acb3a)),
  },
};

// Materials: picked from the land (systems/Crafting.js gathering spots) and dropped by foes.
export const MATERIALS = {
  sunmoss: { name: 'Sunmoss', desc: 'A soft golden moss that grows where the sun lingers. Healing, in the right hands.', color: 0xe8d070 },
  mirecap: { name: 'Mirecap', desc: 'A purple-gilled mushroom from wet ground. Poisonous, which is the point.', color: 0x9a5ac0 },
  frostbloom: { name: 'Frostbloom', desc: 'A white flower that only opens in snow. Cold to hold.', color: 0xd8f0ff },
  ember_moss: { name: 'Ember Moss', desc: 'A red moss that smoulders without burning away. Found where the ground is hot.', color: 0xff6a2a },
  iron_scrap: { name: 'Iron Scrap', desc: 'Old rivets, chain links and nails. Hessa says scrap is just iron waiting.', color: 0x7a7e86 },
  bone_shard: { name: 'Bone Shard', desc: 'Clean, hard bone. Good for fletching and for grinding into paste.', color: 0xe8dcc0 },
  storm_glass: { name: 'Storm-Glass', desc: 'Glass fused by lightning on the Stormspire. It hums.', color: 0x9ae0ff },
  amber_sap: { name: 'Amber Sap', desc: 'Sticky golden sap from the Amberwood. Binds anything to anything.', color: 0xffb040 },
  salt: { name: 'Sea Salt', desc: 'Coarse salt off the Drowned Coast rocks. It keeps things, and keeps things out.', color: 0xf0f0e8 },
};

// Which materials grow in each region (World.regionAt).
export const REGION_MATERIALS = {
  vale: ['sunmoss', 'iron_scrap', 'bone_shard'], fen: ['mirecap', 'sunmoss'], rime: ['frostbloom', 'iron_scrap'],
  cinder: ['ember_moss', 'iron_scrap'], coast: ['salt', 'bone_shard'], glow: ['mirecap', 'sunmoss'], dunes: ['bone_shard', 'salt'],
  storm: ['storm_glass', 'iron_scrap'], bell: ['bone_shard', 'iron_scrap'], amber: ['amber_sap', 'sunmoss'], shard: ['storm_glass', 'bone_shard'],
  crypt: ['bone_shard'],
};

// Recipes: what you need for one (or `makes`) of the result. Crafted at any lit shrine (shrine → Craft).
export const RECIPES = [
  { id: 'ember_salve', needs: { sunmoss: 2, ember_moss: 1 } },
  { id: 'mosswort', needs: { sunmoss: 1, mirecap: 1 } },
  { id: 'stamina_tonic', needs: { sunmoss: 1, amber_sap: 1 } },
  { id: 'firebomb', needs: { ember_moss: 2, iron_scrap: 1 }, makes: 2 },
  { id: 'frost_jar', needs: { frostbloom: 2, salt: 1 }, makes: 2 },
  { id: 'venom_dart', needs: { mirecap: 1, bone_shard: 1 }, makes: 4 },
  { id: 'throwing_knife', needs: { iron_scrap: 1 }, makes: 3 },
  { id: 'storm_urn', needs: { storm_glass: 2, iron_scrap: 1 } },
  { id: 'iron_draught', needs: { iron_scrap: 2, sunmoss: 1 } },
  { id: 'wrath_draught', needs: { ember_moss: 2, amber_sap: 1 } },
  { id: 'ward_balm', needs: { salt: 1, amber_sap: 1, frostbloom: 1 } },
  { id: 'fire_oil', needs: { ember_moss: 1, amber_sap: 1 } },
  { id: 'frost_oil', needs: { frostbloom: 1, amber_sap: 1 } },
  { id: 'venom_oil', needs: { mirecap: 2, amber_sap: 1 } },
];

// Infusions: a weapon changed for good at a shrine. Each moves its scaling and/or adds a status to
// every blow. One infusion per weapon; infusing again replaces it.
//   str, dex, faith   multiply the weapon's Strength and Dexterity share, and add a Faith share
//   dmg               multiplies base damage;  burn/frost/poison/bleed  status added per blow
export const INFUSIONS = {
  heavy: { name: 'Heavy', desc: 'Strength carries it: much more from Strength, nothing from Dexterity.', str: 1.6, dex: 0, needs: { iron_scrap: 4 }, ash: 600 },
  keen: { name: 'Keen', desc: 'A finer edge: much more from Dexterity, less from Strength.', str: 0.4, dex: 1.6, needs: { iron_scrap: 2, bone_shard: 2 }, ash: 600 },
  fire: { name: 'Fire', desc: 'Every blow builds burning. A little less raw damage.', dmg: 0.92, burn: 14, needs: { ember_moss: 4 }, ash: 900 },
  frost: { name: 'Frost', desc: 'Every blow builds frost. A little less raw damage.', dmg: 0.92, frost: 14, needs: { frostbloom: 4 }, ash: 900 },
  venom: { name: 'Venom', desc: 'Every blow builds poison. A little less raw damage.', dmg: 0.94, poison: 16, needs: { mirecap: 4 }, ash: 900 },
  sacred: { name: 'Sacred', desc: 'Lantern-blessed: Faith adds to its damage as Strength does.', faith: 0.9, str: 0.6, dex: 0.6, needs: { sunmoss: 3, storm_glass: 1 }, ash: 1200 },
};

// The flask: Lantern Tears strengthen it (+12% healing each, up to +6). Focus flasks are a split of
// your flasks you set at a shrine: each restores focus instead of health.
export const TEAR_MAX = 6;
export const tearMult = (n) => 1 + (n ?? 0) * 0.12;
export const FOCUS_FLASK = 45; // focus restored per focus flask
// Where the Lantern Tears lie: one in each corner of the land, reachable but off the road.
export const TEARS = [
  { x: 36, z: 224 }, { x: -160, z: -40 }, { x: 150, z: -500 }, { x: 34, z: 438 }, { x: -480, z: 160 }, { x: -300, z: -390 },
  { x: -54, z: 628 }, { x: -592, z: 72 }, { x: -464, z: -410 },
];

// What the belt can hold, in the order L cycles them.
export const BELT_ORDER = ['focus_flask', ...Object.keys(CONSUMABLES)];
