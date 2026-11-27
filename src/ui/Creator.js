// The character creator, between "Begin a new journey" and the first shrine: choose a class (its
// stats, armour, weapon and talisman), a cloak, a helm ornament and a name. The model on the title
// backdrop changes as you choose. Classes live in data/armour.js.
import { CLASSES, ARMOUR, TALISMANS } from '../data/armour.js';
import { WEAPONS, SHIELDS } from '../data/weapons.js';
import { RITES } from '../data/abilities.js';
import { CLOAKS, ORNAMENTS, ARMOURS, unlocked, featOf } from '../models/look.js';
import { applyArmour } from '../models/armour.js';

const STAT_LABELS = [['vigor', 'Vig'], ['endurance', 'End'], ['strength', 'Str'], ['dexterity', 'Dex'], ['mind', 'Mnd'], ['faith', 'Fth']];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export class Creator {
  constructor(hudRoot, game) {
    this.game = game;
    const el = document.createElement('section');
    el.className = 'screen creator-screen';
    el.hidden = true;
    el.innerHTML = `
      <div class="panel wide creator-panel">
        <div class="panel-head"><h2>Who walks north?</h2><span class="close-hint"><kbd>Esc</kbd> Back</span></div>
        <div class="creator-body">
          <div class="cr-classes" role="radiogroup" aria-label="Class"></div>
          <div class="cr-side">
            <div class="cr-detail"></div>
            <label class="cr-name-l">Name <input class="cr-name" maxlength="24" value="The Unbound" spellcheck="false"></label>
            <div class="cr-looks">
              <div><span class="cr-k">Cloak</span><div class="cr-swatches cr-cloaks"></div></div>
              <div><span class="cr-k">Steel</span><div class="cr-swatches cr-steels"></div></div>
              <div><span class="cr-k">Crest</span><div class="cr-chips cr-orns"></div></div>
            </div>
            <div class="cr-actions"><button class="btn" id="cr-back">Back</button><button class="btn primary" id="cr-begin">Begin</button></div>
          </div>
        </div>
      </div>`;
    hudRoot.appendChild(el);
    this.root = el;
    this.cls = 'wanderer';
    const $ = (s) => el.querySelector(s);
    this.$ = $;
    el.addEventListener('click', (ev) => {
      const b = ev.target.closest('button');
      if (!b) return;
      if (b.dataset.cls) this.pick(b.dataset.cls);
      else if (b.dataset.cloak) game.setLook({ ...game.look, cloak: b.dataset.cloak });
      else if (b.dataset.steel) game.setLook({ ...game.look, armour: b.dataset.steel });
      else if (b.dataset.orn) game.setLook({ ...game.look, ornament: b.dataset.orn });
      else if (b.id === 'cr-back') return this.hide();
      else if (b.id === 'cr-begin') return this.begin();
      else return;
      game.audio.play('ui');
      this.render();
    });
    addEventListener('keydown', (ev) => {
      if (this.root.hidden) return;
      if (ev.code === 'Escape') { ev.preventDefault(); this.hide(); }
      else if (ev.code === 'Enter' && ev.target !== $('.cr-name')) { ev.preventDefault(); this.begin(); }
      ev.stopPropagation();
    }, true);
  }

  get open() { return !this.root.hidden; }

  show() {
    this.root.hidden = false;
    this.render();
    this.preview();
    this.root.querySelector(`[data-cls="${this.cls}"]`)?.focus({ preventScroll: true });
  }

  hide() {
    this.root.hidden = true;
    applyArmour(this.game.player.model, {}); // back to the plain title look
  }

  pick(cls) {
    this.cls = cls;
    this.preview();
  }

  // Dress the title-backdrop Unbound in the class's armour and weapon.
  preview() {
    const C = CLASSES[this.cls], p = this.game.player;
    const worn = {};
    for (const id of C.armour) worn[ARMOUR[id].slot] = id;
    applyArmour(p.model, worn);
    p.equip({ right: C.gear.right, left: C.gear.left, rite: C.gear.rite });
  }

  begin() {
    const name = this.$('.cr-name').value.trim() || 'The Unbound';
    this.root.hidden = true;
    this.game.newGame(this.cls, name);
  }

  render() {
    const g = this.game, look = g.look;
    this.$('.cr-classes').innerHTML = Object.entries(CLASSES).map(([id, c]) => `
      <button class="cr-class${id === this.cls ? ' on' : ''}" data-cls="${id}" role="radio" aria-checked="${id === this.cls}">
        <b>${c.name}</b><span>${c.desc}</span>
      </button>`).join('');
    const C = CLASSES[this.cls];
    const gear = [WEAPONS[C.gear.right]?.name, SHIELDS[C.gear.left]?.name, RITES[C.gear.rite]?.name, ...(C.extra ?? []).map((id) => RITES[id]?.name)].filter(Boolean);
    this.$('.cr-detail').innerHTML = `
      <h3>${C.name}</h3>
      <div class="cr-stats">${STAT_LABELS.map(([k, l]) => `<span><i>${l}</i><b>${C.stats[k]}</b></span>`).join('')}</div>
      <p><span class="cr-k">Carries</span> ${gear.join(', ')}</p>
      <p><span class="cr-k">Wears</span> ${C.armour.map((id) => ARMOUR[id].name).join(', ')}</p>
      <p><span class="cr-k">Talisman</span> ${C.talismans.map((id) => TALISMANS[id].name).join(', ')}</p>`;
    const sw = (list, key, cur, hexAt) => list.filter((e) => unlocked(featOf[key === 'steel' ? 'armour' : 'cloak'](e))).map((e) => `
      <button class="cr-sw${e[0] === cur ? ' on' : ''}" data-${key}="${e[0]}" title="${esc(e[1])}" aria-label="${esc(e[1])}" style="--c:#${e[hexAt].toString(16).padStart(6, '0')}"></button>`).join('');
    this.$('.cr-cloaks').innerHTML = sw(CLOAKS, 'cloak', look.cloak, 2);
    this.$('.cr-steels').innerHTML = sw(ARMOURS, 'steel', look.armour, 2);
    this.$('.cr-orns').innerHTML = ORNAMENTS.filter((e) => unlocked(featOf.ornament(e))).map((e) => `
      <button class="cr-chip${e[0] === look.ornament ? ' on' : ''}" data-orn="${e[0]}">${esc(e[1])}</button>`).join('');
  }
}
