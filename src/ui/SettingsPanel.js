// Settings (pause menu and title screen): controls, display, sound, gameplay and accessibility, and key
// rebinding. Everything applies at once and is kept as a preference (systems/Settings.js).
import { DIFFICULTY, REBINDABLE } from '../systems/Settings.js';

const keyName = (code) => {
  if (!code) return '—';
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Mouse')) return ['Left click', 'Middle click', 'Right click'][+code.slice(5)] ?? code;
  return { Space: 'Space', ShiftLeft: 'Left Shift', ShiftRight: 'Right Shift', ControlLeft: 'Left Ctrl', AltLeft: 'Left Alt', Tab: 'Tab', Backquote: '`', Equal: '=', Minus: '-', Enter: 'Enter' }[code] ?? code;
};

export class SettingsPanel {
  constructor(hudRoot, game) {
    this.game = game;
    const el = document.createElement('section');
    el.className = 'screen settings-screen';
    el.hidden = true;
    el.innerHTML = `
      <div class="panel wide settings-panel" role="dialog" aria-label="Settings">
        <div class="panel-head"><h2>Settings</h2><button class="btn small set-close">Close</button></div>
        <div class="set-body"></div>
      </div>`;
    hudRoot.appendChild(el);
    this.root = el;
    this.body = el.querySelector('.set-body');
    el.querySelector('.set-close').addEventListener('click', () => this.close());
    el.addEventListener('input', (ev) => {
      const t = ev.target;
      if (t.dataset.range) {
        this.game.settings.set(t.dataset.range, parseFloat(t.value));
        const out = t.parentElement.querySelector('output');
        if (out) out.textContent = this._fmt(t.dataset.range, parseFloat(t.value));
      }
    });
    el.addEventListener('click', (ev) => {
      const b = ev.target.closest('button');
      if (!b) return;
      const S = this.game.settings, g = this.game;
      if (b.dataset.toggle) S.set(b.dataset.toggle, !S.get(b.dataset.toggle));
      else if (b.dataset.diff) S.set('difficulty', b.dataset.diff);
      else if (b.dataset.bind) { this.listening = b.dataset.bind; }
      else if (b.dataset.act === 'quality') g.setQuality(g.quality === 'high' ? 'low' : 'high');
      else if (b.dataset.act === 'style') g.setStyle(g.style === 'clean' ? 'painterly' : 'clean');
      else if (b.dataset.act === 'keys') S.resetKeys();
      else if (b.dataset.act === 'reset') S.reset();
      else return;
      g.audio.play('ui');
      this.render();
    });
    // While a binding is listening, the next key press becomes it (Escape cancels).
    addEventListener('keydown', (ev) => {
      if (!this.listening || this.root.hidden) return;
      ev.preventDefault();
      ev.stopImmediatePropagation();
      if (ev.code !== 'Escape') this.game.settings.rebind(this.listening, ev.code);
      this.listening = null;
      this.render();
    }, true);
  }

  _fmt(k, v) {
    if (k === 'fov') return `${Math.round(v)}°`;
    return `${Math.round(v * 100)}%`;
  }

  close() {
    this.listening = null;
    if (this.game.mode === 'playing') this.game.closeModal();
    else this.hide();
  }

  show() {
    this.render();
    this.root.hidden = false;
  }

  hide() {
    this.root.hidden = true;
  }

  render() {
    const S = this.game.settings, g = this.game;
    const range = (k, label, min, max, step) => `<label class="set-row"><span>${label}</span><input type="range" data-range="${k}" min="${min}" max="${max}" step="${step}" value="${S.get(k)}"><output>${this._fmt(k, S.get(k))}</output></label>`;
    const toggle = (k, label, hint = '') => `<div class="set-row"><span>${label}${hint ? `<i>${hint}</i>` : ''}</span><button class="btn small${S.get(k) ? ' on' : ''}" data-toggle="${k}" aria-pressed="${!!S.get(k)}">${S.get(k) ? 'On' : 'Off'}</button></div>`;
    const diffs = Object.entries(DIFFICULTY).map(([id, d]) => `<button class="btn small${S.get('difficulty') === id ? ' on' : ''}" data-diff="${id}" aria-pressed="${S.get('difficulty') === id}">${d.label}</button>`).join('');
    const keys = REBINDABLE.map(([a, label]) => `<div class="set-row key-row"><span>${label}</span><button class="btn small${this.listening === a ? ' on' : ''}" data-bind="${a}">${this.listening === a ? 'Press a key…' : keyName(S.keyFor(a))}</button></div>`).join('');
    this.body.innerHTML = `
      <section><h3>Controls</h3>
        ${range('sens', 'Mouse sensitivity', 0.3, 2.5, 0.05)}
        ${range('padSens', 'Gamepad look speed', 0.3, 2.5, 0.05)}
        ${toggle('invertY', 'Invert look up and down')}
      </section>
      <section><h3>Display</h3>
        ${range('fov', 'Field of view', 50, 85, 1)}
        ${range('shake', 'Screen shake', 0, 1.5, 0.05)}
        <div class="set-row"><span>Graphics</span><button class="btn small" data-act="quality">${g.quality === 'high' ? 'High (shadows on)' : 'Low (faster)'}</button></div>
        <div class="set-row"><span>Style</span><button class="btn small" data-act="style">${g.style === 'clean' ? 'Clean (outlined)' : 'Painterly'}</button></div>
      </section>
      <section><h3>Sound</h3>
        ${range('master', 'Master volume', 0, 1, 0.05)}
        ${range('music', 'Music', 0, 1, 0.05)}
        ${range('sfx', 'Effects', 0, 1, 0.05)}
        ${range('amb', 'Ambience', 0, 1, 0.05)}
      </section>
      <section><h3>Gameplay</h3>
        <div class="set-row"><span>Difficulty<i>Story: foes hit softer and fall faster. Hard: the other way.</i></span><div class="set-choice">${diffs}</div></div>
        ${toggle('tutorial', 'Tutorial hints')}
      </section>
      <section><h3>Accessibility</h3>
        ${toggle('bigText', 'Larger text')}
        ${toggle('cbTells', 'Colour-blind attack tells', 'Blue for a blow you can parry, orange for one you must roll')}
        ${toggle('assist', 'Slower foes', 'Every foe moves and attacks at 80% speed')}
      </section>
      <section class="set-keys"><h3>Keys</h3>${keys}
        <div class="set-row"><span></span><button class="btn small" data-act="keys">Reset keys</button></div>
      </section>
      <div class="set-foot"><button class="btn small danger" data-act="reset">Reset everything</button></div>`;
  }
}
