// Appearance (pause menu): the Unbound's cloak colour, armour finish and helm ornament. Changes show at
// once on your knight and, in a shared Vale, on everyone else's screen. Kept as a preference, so a new
// journey starts in the same colours.
import { CLOAKS, ARMOURS, ORNAMENTS, cleanLook, featOf, unlocked } from '../models/look.js';
import { FEATS } from '../data/bestiary.js';

const featName = (id) => FEATS.find((f) => f[0] === id)?.[1] ?? id;

const hex = (n) => `#${n.toString(16).padStart(6, '0')}`;

export class AppearancePanel {
  constructor(hudRoot, game) {
    this.game = game;
    const el = document.createElement('section');
    el.className = 'screen look-screen';
    el.hidden = true;
    el.innerHTML = `
      <div class="panel look-panel" role="dialog" aria-label="Appearance">
        <div class="panel-head"><h2>Appearance</h2><span class="close-hint"><kbd data-glyph="close" data-key="Esc">Esc</kbd> Close</span></div>
        <h3 class="look-h">Cloak</h3>
        <div class="look-row look-cloak"></div>
        <h3 class="look-h">Armour</h3>
        <div class="look-row look-armour"></div>
        <h3 class="look-h">Helm</h3>
        <div class="look-row look-ornament"></div>
        <p class="look-note">Other players in a shared Vale see you as you look here. Dimmed choices are earned with feats (journal, Feats).</p>
      </div>`;
    hudRoot.appendChild(el);
    this.root = el;
    el.addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-k]');
      if (!b || b.disabled) return;
      const g = this.game;
      g.setLook({ ...g.look, [b.dataset.k]: b.dataset.v });
      g.audio.play('ui');
      this.render();
    });
  }

  show() {
    this.render();
    this.root.hidden = false;
  }

  hide() {
    this.root.hidden = true;
  }

  render() {
    const l = cleanLook(this.game.look);
    // Locked entries show which feat earns them.
    const lock = (feat) => (unlocked(feat) ? '' : ` disabled title="Earned with the feat ${featName(feat)}"`);
    const btn = (k, id, label, style = '', feat = null) => `<button class="btn look-opt${l[k] === id ? ' on' : ''}${unlocked(feat) ? '' : ' locked'}" data-k="${k}" data-v="${id}" aria-pressed="${l[k] === id}" title="${label}"${style}${lock(feat)}>${style ? '' : label}</button>`;
    this.root.querySelector('.look-cloak').innerHTML = CLOAKS.map((e) => btn('cloak', e[0], e[1], ` style="--sw:${hex(e[2])}" aria-label="${e[1]}"`, featOf.cloak(e))).join('');
    this.root.querySelector('.look-armour').innerHTML = ARMOURS.map((e) => { const [id, label, a, b] = e, f = featOf.armour(e); return `<button class="btn look-opt look-armour-opt${l.armour === id ? ' on' : ''}${unlocked(f) ? '' : ' locked'}" data-k="armour" data-v="${id}" aria-pressed="${l.armour === id}"${lock(f)}><i style="background:linear-gradient(135deg, ${hex(a)} 50%, ${hex(b)} 50%)"></i>${label}</button>`; }).join('');
    this.root.querySelector('.look-ornament').innerHTML = ORNAMENTS.map((e) => btn('ornament', e[0], e[1], '', featOf.ornament(e))).join('');
  }
}
