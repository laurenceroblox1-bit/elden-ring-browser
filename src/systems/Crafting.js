// Items you use up, and where they come from (data/consumables.js):
//   - the belt: every consumable you carry, plus focus flasks if you set any aside. L picks the next,
//     U uses it (a scripted action on the player, like a rite, with no focus cost);
//   - gathering: patches of moss, mushrooms, flowers and scrap near shrines and along the roads, by
//     region. E picks one; they grow back when you rest;
//   - crafting at a shrine (recipes), infusing the weapon in hand, and strengthening the flask with
//     Lantern Tears;
//   - Lantern Tears lying in the far corners, each picked up once per journey.
import { CONSUMABLES, MATERIALS, REGION_MATERIALS, RECIPES, INFUSIONS, TEARS, TEAR_MAX, FOCUS_FLASK, BELT_ORDER } from '../data/consumables.js';
import { STONES } from '../data/biomes.js';
import { SHRINES, LAKE } from '../data/world.js';
import { LOOT } from '../data/loot.js';
import { WEAPONS } from '../data/weapons.js';
import { mat, mesh, box, ico, group } from '../models/kit.js';

const FOCUS_DEF = {
  time: 0.8, keys: [[0, 'rest'], [0.15, 'castGather'], [0.5, 'castGather'], [0.7, 'rest']], overlay: true, walk: 1.2,
  events: [[0.45, (p) => {
    p.focusFlasks--;
    p.focus = Math.min(p.maxFocus, p.focus + FOCUS_FLASK * (1 + (p.mods?.heal ?? 0)));
    p.game.audio.play('heal');
    p.game.particles.emit({ x: p.pos.x, y: p.pos.y + 1, z: p.pos.z, count: 24, speed: 1.2, up: 1.8, color: 0x4f7fc4, color2: 0xc8e0ff, life: [0.6, 1.1], size: [0.06, 0.12], jitter: 0.4, drag: 1 });
  }]],
};

// Small deterministic scatter: the same spots every time.
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export class Crafting {
  constructor(game) {
    this.game = game;
    this.nodes = [];
    this.tearPickups = [];
    this.sel = 'focus_flask';
    this.cullT = 0;
    this._buildNodes();
  }

  // ---------- the belt ----------

  count(id) {
    if (id === 'focus_flask') return this.game.player.focusFlasksMax ? this.game.player.focusFlasks : 0;
    return this.game.state.inventory?.[id] ?? 0;
  }

  // What the belt holds now, in order.
  belt() {
    const p = this.game.player;
    return BELT_ORDER.filter((id) => (id === 'focus_flask' ? p.focusFlasksMax > 0 : this.count(id) > 0));
  }

  current() {
    const b = this.belt();
    if (!b.includes(this.sel)) this.sel = b[0] ?? null;
    return this.sel;
  }

  cycle(dir = 1) {
    const b = this.belt();
    if (!b.length) return;
    const i = b.indexOf(this.sel);
    this.sel = b[(i + dir + b.length) % b.length];
    this.game.audio.play('ui');
  }

  nameOf(id) {
    return id === 'focus_flask' ? 'Focus Flask' : CONSUMABLES[id]?.name ?? MATERIALS[id]?.name ?? id;
  }

  // Use the selected belt item. False if it can't be used now.
  use(id = this.current()) {
    const g = this.game, p = g.player;
    if (!id) {
      g.hud.toast('Your belt is empty. Craft at a shrine, or buy from Tamsin.');
      return false;
    }
    if (!p.alive || p.mounted || p.state !== 'move') return false;
    if (this.count(id) <= 0) {
      g.hud.toast(id === 'focus_flask' ? 'Your focus flasks are empty. Rest at a shrine to refill them.' : `You have no ${this.nameOf(id)} left.`);
      return false;
    }
    const def = id === 'focus_flask' ? FOCUS_DEF : CONSUMABLES[id].def;
    if (id !== 'focus_flask') {
      g.state.inventory[id]--;
      g.events.emit('itemUsed', id);
    }
    p._act({ ...def, focus: 0 }, 'item', p.moveIntent());
    return true;
  }

  update(dt) {
    const g = this.game, i = g.input;
    if (g.mode === 'playing' && !g.modal && !g.cutscene) {
      if (i.pressed('wheel')) this.cycle(1);
      if (i.pressed('quick')) this.use();
    }
    // Only near gathering spots are shown; the rest of the land doesn't pay for them.
    if ((this.cullT -= dt) <= 0) {
      this.cullT = 0.5;
      const pp = g.player.pos;
      for (const n of this.nodes) n.model.visible = !n.taken && Math.abs(n.x - pp.x) < 70 && Math.abs(n.z - pp.z) < 70;
    }
  }

  // ---------- gathering ----------

  _buildNodes() {
    const g = this.game, w = g.world;
    const anchors = [...STONES, ...SHRINES.map((s) => ({ x: s.x, z: s.z })), ...LOOT.filter((_, i) => i % 2 === 0)];
    let k = 0;
    for (const a of anchors) {
      for (let j = 0; j < 2; j++, k++) {
        const ang = hash(k) * Math.PI * 2, d = 4 + hash(k + 0.5) * 4;
        const x = a.x + Math.sin(ang) * d, z = a.z + Math.cos(ang) * d;
        const y = w.getHeight(x, z);
        if (y < w.waterLevel + 0.3 && Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r + 10) continue; // not in the lake
        const region = w.regionAt(x, z);
        const list = REGION_MATERIALS[region] ?? REGION_MATERIALS.vale;
        const item = list[Math.floor(hash(k + 0.25) * list.length)];
        this.nodes.push({ i: this.nodes.length, x, z, y, item, taken: false, model: this._nodeModel(item, x, y, z) });
      }
    }
    for (const n of this.nodes) {
      n.inter = g.interactions.add({
        x: n.x, z: n.z, radius: 1.9,
        enabled: () => !n.taken,
        label: () => (n.taken ? null : `Gather ${MATERIALS[n.item].name}`),
        action: () => this.gather(n),
      });
    }
  }

  _nodeModel(item, x, y, z) {
    const m = MATERIALS[item];
    const g = group();
    g.position.set(x, y, z);
    const leaf = mat(0x4a6a2a);
    const col = mat(m.color, { emissive: m.color, emissiveIntensity: 0.35 });
    if (item === 'iron_scrap' || item === 'storm_glass' || item === 'salt' || item === 'bone_shard') {
      // A little heap: three blocks, the top one catching the light.
      g.add(mesh(box(0.34, 0.16, 0.3), mat(0x5a5650), { y: 0.08 }));
      g.add(mesh(box(0.18, 0.14, 0.18), col, { x: 0.06, y: 0.22, ry: 0.5 }));
      g.add(mesh(box(0.12, 0.1, 0.12), col, { x: -0.1, y: 0.18, z: 0.08, ry: 0.2 }));
    } else {
      // A tuft: a leafy base and a few bright heads.
      g.add(mesh(box(0.36, 0.12, 0.36), leaf, { y: 0.06 }));
      for (let i = 0; i < 3; i++) g.add(mesh(ico(0.08, 0), col, { x: Math.sin(i * 2.1) * 0.12, y: 0.22 + i * 0.03, z: Math.cos(i * 2.1) * 0.12, shadow: false }));
    }
    g.visible = false;
    this.game.scene.add(g);
    return g;
  }

  gather(n) {
    const g = this.game;
    if (n.taken) return;
    n.taken = true;
    n.model.visible = false;
    (g.state.gathered ??= []).push(n.i);
    const amount = 1 + (hash(n.i + g.time) > 0.6 ? 1 : 0);
    g.state.inventory[n.item] = (g.state.inventory[n.item] ?? 0) + amount;
    g.hud.toast(`Gathered: ${MATERIALS[n.item].name}${amount > 1 ? ` ×${amount}` : ''}`, 'item');
    g.audio.play('pickup');
    g.particles.emit({ x: n.x, y: n.y + 0.3, z: n.z, count: 12, speed: 1.4, up: 1.6, color: MATERIALS[n.item].color, color2: 0xffffff, life: [0.4, 0.8], size: [0.05, 0.1], jitter: 0.2, drag: 1.5 });
    g.events.emit('gathered', n.item);
    if (!g.state.flags.craftTip) {
      g.state.flags.craftTip = true;
      g.after(1.4, () => g.hud.toast('Materials make salves, bombs and oils. Rest at a shrine and open Craft.'));
    }
  }

  // After a rest (or on entering the world): spots picked since grow back.
  regrow() {
    this.game.state.gathered = [];
    for (const n of this.nodes) n.taken = false;
  }

  // On entering the world: what was already picked stays picked until the next rest; tears not yet found are laid out.
  enterWorld() {
    const st = this.game.state, picked = new Set(st.gathered ?? []);
    for (const n of this.nodes) n.taken = picked.has(n.i);
    const taken = (st.tearsTaken ??= []);
    TEARS.forEach((t, i) => {
      if (!taken.includes(i)) this.game.spawnPickup('lantern_tear', t.x, t.z, () => taken.includes(i) || taken.push(i));
    });
  }

  // ---------- crafting ----------

  canCraft(r) {
    const inv = this.game.state.inventory;
    return Object.entries(r.needs).every(([m, n]) => (inv[m] ?? 0) >= n);
  }

  craft(id) {
    const g = this.game, r = RECIPES.find((x) => x.id === id);
    if (!r || !this.canCraft(r)) return false;
    const inv = g.state.inventory;
    for (const [m, n] of Object.entries(r.needs)) inv[m] -= n;
    inv[id] = (inv[id] ?? 0) + (r.makes ?? 1);
    g.audio.play('smith');
    g.events.emit('crafted', id);
    g.save();
    return true;
  }

  // Infuse the weapon in your right hand for good (data/consumables.js INFUSIONS).
  infuse(kind) {
    const g = this.game, st = g.state, inf = INFUSIONS[kind], w = st.gear.right;
    if (!inf || WEAPONS[w]?.legendary) return false;
    const inv = st.inventory;
    if (st.ash < inf.ash || !Object.entries(inf.needs).every(([m, n]) => (inv[m] ?? 0) >= n)) return false;
    st.ash -= inf.ash;
    for (const [m, n] of Object.entries(inf.needs)) inv[m] -= n;
    (st.infusions ??= {})[w] = kind;
    g.player.refreshBuild();
    g.audio.play('smith');
    g.save();
    return true;
  }

  // Lantern Tears: each makes the flask heal 12% more, up to +6.
  strengthenFlask() {
    const st = this.game.state;
    if ((st.inventory.lantern_tear ?? 0) < 1 || (st.tears ?? 0) >= TEAR_MAX) return false;
    st.inventory.lantern_tear--;
    st.tears = (st.tears ?? 0) + 1;
    this.game.audio.play('kindle');
    this.game.save();
    return true;
  }

  // How many of your flasks hold focus instead of health (at least one stays for health).
  setFocusSplit(n) {
    const g = this.game, st = g.state;
    st.focusSplit = Math.max(0, Math.min(n, st.flasksMax - 1));
    const p = g.player;
    p.applyStats(st.stats, st.flasksMax);
    p.flasks = p.flasksMax;
    p.focusFlasks = p.focusFlasksMax;
    g.save();
  }
}

