// Tamsin's wares (talk to her at the Oasis of Seven Palms, then E at her crates): smithing stones,
// flask seeds (one more flask each, two at most) and a shield. Prices in ash. Closes with E, Esc or B.
import { SHIELDS } from '../data/weapons.js';
import { ARMOUR, TALISMANS } from '../data/armour.js';
import { CONSUMABLES } from '../data/consumables.js';
import { ARROWS } from '../data/combat.js';

export const WARES = [
  { id: 'firebomb', name: CONSUMABLES.firebomb.name, desc: CONSUMABLES.firebomb.desc, price: CONSUMABLES.firebomb.price },
  { id: 'throwing_knife', name: CONSUMABLES.throwing_knife.name, desc: CONSUMABLES.throwing_knife.desc, price: CONSUMABLES.throwing_knife.price },
  { id: 'venom_dart', name: CONSUMABLES.venom_dart.name, desc: CONSUMABLES.venom_dart.desc, price: CONSUMABLES.venom_dart.price },
  { id: 'ember_salve', name: CONSUMABLES.ember_salve.name, desc: CONSUMABLES.ember_salve.desc, price: CONSUMABLES.ember_salve.price },
  { id: 'stamina_tonic', name: CONSUMABLES.stamina_tonic.name, desc: CONSUMABLES.stamina_tonic.desc, price: CONSUMABLES.stamina_tonic.price },
  { id: 'mosswort', name: CONSUMABLES.mosswort.name, desc: CONSUMABLES.mosswort.desc, price: CONSUMABLES.mosswort.price },
  { id: 'fire_oil', name: CONSUMABLES.fire_oil.name, desc: CONSUMABLES.fire_oil.desc, price: CONSUMABLES.fire_oil.price },
  ...['fire_arrow', 'frost_arrow', 'venom_arrow', 'barbed_arrow'].map((id) => ({ id, name: `${ARROWS[id].name} ×5`, desc: ARROWS[id].desc, price: ARROWS[id].price * 5, pack: 5 })),
  { id: 'lantern_tear', name: 'Lantern Tear', desc: 'A drop of light that does not fall. Pour it into your flask at a shrine (Craft). "Found it in a dead man\'s hand. He didn\'t need it."', price: 4000, max: 2 },
  { id: 'stone', name: 'Smithing Stone', desc: 'For Hessa\'s anvil in the Sunken Forge. "Dug out of the Wastes by someone braver than me."', price: 500 },
  { id: 'seed', name: 'Flask Seed', desc: 'A hard green seed that swells in water. Your flask holds one more draught for each (two at most).', price: 2500, max: 2 },
  { id: 'sunsteel_shield', name: SHIELDS.sunsteel_shield.name, desc: SHIELDS.sunsteel_shield.desc, price: 1500, gear: true },
  { id: 'swiftwind', name: TALISMANS.swiftwind.name, desc: TALISMANS.swiftwind.desc, price: 1800, gear: true },
  { id: 'flask_charm', name: TALISMANS.flask_charm.name, desc: TALISMANS.flask_charm.desc, price: 1400, gear: true },
  { id: 'ash_purse', name: TALISMANS.ash_purse.name, desc: TALISMANS.ash_purse.desc, price: 2200, gear: true },
  { id: 'hunters_charm', name: TALISMANS.hunters_charm.name, desc: TALISMANS.hunters_charm.desc, price: 1600, gear: true },
  { id: 'ember_locket', name: TALISMANS.ember_locket.name, desc: TALISMANS.ember_locket.desc, price: 1600, gear: true },
  { id: 'storm_cowl', name: ARMOUR.storm_cowl.name, desc: ARMOUR.storm_cowl.desc, price: 900, gear: true },
  { id: 'storm_habit', name: ARMOUR.storm_habit.name, desc: ARMOUR.storm_habit.desc, price: 1500, gear: true },
  { id: 'storm_wraps', name: ARMOUR.storm_wraps.name, desc: ARMOUR.storm_wraps.desc, price: 900, gear: true },
  { id: 'sun_headcloth', name: ARMOUR.sun_headcloth.name, desc: ARMOUR.sun_headcloth.desc, price: 900, gear: true },
  { id: 'sun_vestments', name: ARMOUR.sun_vestments.name, desc: ARMOUR.sun_vestments.desc, price: 1500, gear: true },
  { id: 'sun_sandals', name: ARMOUR.sun_sandals.name, desc: ARMOUR.sun_sandals.desc, price: 900, gear: true },
  { id: 'cinder_helm', name: ARMOUR.cinder_helm.name, desc: ARMOUR.cinder_helm.desc, price: 1400, gear: true },
  { id: 'cinder_plate', name: ARMOUR.cinder_plate.name, desc: ARMOUR.cinder_plate.desc, price: 2400, gear: true },
  { id: 'cinder_greaves', name: ARMOUR.cinder_greaves.name, desc: ARMOUR.cinder_greaves.desc, price: 1400, gear: true },
  { id: 'court_crown', name: ARMOUR.court_crown.name, desc: ARMOUR.court_crown.desc, price: 1800, gear: true },
  { id: 'court_mantle', name: ARMOUR.court_mantle.name, desc: ARMOUR.court_mantle.desc, price: 2400, gear: true },
  { id: 'court_boots', name: ARMOUR.court_boots.name, desc: ARMOUR.court_boots.desc, price: 1200, gear: true },
];

export class ShopPanel {
  constructor(hudRoot, game) {
    this.game = game;
    const el = document.createElement('section');
    el.className = 'screen shop-screen';
    el.hidden = true;
    el.innerHTML = `
      <div class="panel shop-panel" role="dialog" aria-label="Trade with Tamsin">
        <div class="panel-head">
          <h2>Tamsin's Wares</h2>
          <span class="close-hint"><kbd>E</kbd> Close</span>
        </div>
        <p class="shop-ash"></p>
        <ul class="shop-list"></ul>
      </div>`;
    hudRoot.appendChild(el);
    this.root = el;
    this.list = el.querySelector('.shop-list');
    this.list.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-id]');
      if (b) this.buy(b.dataset.id);
    });
  }

  // How many more of a ware can be bought (Infinity for stones).
  _left(w) {
    const st = this.game.state;
    if (w.gear) return this.game.hasGear(w.id) ? 0 : 1;
    if (w.max) return w.max - (st.flags[`bought_${w.id}`] ?? 0);
    return Infinity;
  }

  buy(id) {
    const g = this.game, w = WARES.find((x) => x.id === id);
    if (!w || this._left(w) <= 0) return;
    if (g.state.ash < w.price) {
      g.hud.toast('Not enough ash.');
      g.audio.play('ui');
      return;
    }
    g.state.ash -= w.price;
    if (w.max && w.id !== 'seed') g.state.flags[`bought_${w.id}`] = (g.state.flags[`bought_${w.id}`] ?? 0) + 1;
    if (w.id === 'stone') g.giveItem('smithing_stone');
    else if (w.id === 'seed') {
      g.state.flags.bought_seed = (g.state.flags.bought_seed ?? 0) + 1;
      g.state.flasksMax += 1;
      g.player.applyStats(g.state.stats, g.state.flasksMax);
      g.player.flasks = Math.min(g.player.flasks + 1, g.player.flasksMax);
      g.hud.toast('Your flask holds one more draught.', 'item');
      g.audio.play('pickup');
    } else if (w.gear) g.giveGear(w.id);
    else {
      g.giveItem(w.id);
      if (w.pack) g.state.inventory[w.id] += w.pack - 1;
    }
    g.save();
    this.render();
  }

  show() {
    this.render();
    this.root.hidden = false;
  }

  hide() {
    this.root.hidden = true;
  }

  render() {
    const g = this.game;
    this.root.querySelector('.shop-ash').textContent = `You carry ${g.state.ash} ash.`;
    this.list.innerHTML = WARES.map((w) => {
      const left = this._left(w);
      const sold = left <= 0;
      const can = !sold && g.state.ash >= w.price;
      return `<li class="shop-item${sold ? ' sold' : ''}">
        <span class="shop-head"><b>${w.name}</b><span>${sold ? 'Sold' : `${w.price} ash${Number.isFinite(left) ? ` · ${left} left` : ''}`}</span></span>
        <span class="shop-desc">${w.desc}</span>
        <button class="btn${can ? ' primary' : ''}" data-id="${w.id}"${sold ? ' disabled' : ''}>Buy</button>
      </li>`;
    }).join('');
  }
}
