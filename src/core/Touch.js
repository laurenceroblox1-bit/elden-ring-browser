// Touch controls for phones and tablets. They appear the first time the screen is touched (or at once
// on a device whose main pointer is a finger) and go away again when a mouse or keyboard is used.
//   Left half:  a thumbstick wherever your thumb lands. Push it to the rim to sprint.
//   Right half: drag to look.
//   Buttons:    attack, heavy, roll, guard (hold), art, rite, flask, use, lock on, jump, Wisp, quick item,
//               and along the top: menu, map, journal, equipment, mark.
// Every button presses a virtual key ('Touch...') that core/Input.js binds to the same action as its
// keyboard key, so the game reads touch exactly as it reads keys. In menus a Close button appears.
const BUTTONS = [
  // [code, label, class] - the main cluster, bottom right.
  ['TouchLight', 'Attack', 'tb-big tb-light'],
  ['TouchHeavy', 'Heavy', 'tb-heavy'],
  ['TouchRoll', 'Roll', 'tb-roll'],
  ['TouchGuard', 'Guard', 'tb-guard'],
  ['TouchArt', 'Art', 'tb-art'],
  ['TouchRite', 'Rite', 'tb-rite'],
  ['TouchJump', 'Jump', 'tb-jump'],
  ['TouchLock', 'Lock', 'tb-lock'],
  ['TouchFlask', 'Flask', 'tb-flask'],
  ['TouchUse', 'Use', 'tb-use'],
  ['TouchQuick', 'Item', 'tb-quick'],
  ['TouchWisp', 'Wisp', 'tb-wisp'],
];
const TOP = [['TouchMenu', 'Menu'], ['TouchMap', 'Map'], ['TouchJournal', 'Journal'], ['TouchEquip', 'Gear'], ['TouchPing', 'Mark']];

export class Touch {
  constructor(hudRoot, game) {
    this.game = game;
    this.input = game.input;
    const el = document.createElement('div');
    el.className = 'touch';
    el.hidden = true;
    el.innerHTML = `
      <div class="t-zone t-left"></div><div class="t-zone t-right"></div>
      <div class="t-stick" hidden><div class="t-knob"></div></div>
      <div class="t-buttons">${BUTTONS.map(([c, l, cls]) => `<button class="t-btn ${cls}" data-code="${c}" aria-label="${l}">${l}</button>`).join('')}</div>
      <div class="t-top">${TOP.map(([c, l]) => `<button class="t-btn t-small" data-code="${c}">${l}</button>`).join('')}</div>
      <button class="t-btn t-close" hidden>Close</button>`;
    hudRoot.appendChild(el);
    this.el = el;
    this.stick = el.querySelector('.t-stick');
    this.knob = el.querySelector('.t-knob');
    this.closeBtn = el.querySelector('.t-close');
    this.active = false;
    this.stickId = null;
    this.lookId = null;
    this.input.touchMove = { x: 0, y: 0, mag: 0 };

    // Buttons: held while the finger is down.
    for (const b of el.querySelectorAll('.t-btn[data-code]')) {
      const code = b.dataset.code;
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        try { b.setPointerCapture(e.pointerId); } catch { /* a synthetic or already-ended pointer */ }
        this.input.down.add(code);
        this.input.justDown.add(code);
        b.classList.add('down');
      });
      const up = () => { this.input.down.delete(code); b.classList.remove('down'); };
      b.addEventListener('pointerup', up);
      b.addEventListener('pointercancel', up);
    }
    this.closeBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const g = this.game;
      if (g.modal === 'dialogue') g.hud.advanceDialogue();
      else if (g.modal === 'photo') g.photo.exit();
      else if (g.modal) g.closeModal();
    });
    // Thumbstick (left) and look (right).
    const left = el.querySelector('.t-left'), right = el.querySelector('.t-right');
    left.addEventListener('pointerdown', (e) => this._stickStart(e));
    right.addEventListener('pointerdown', (e) => this._lookStart(e));
    addEventListener('pointermove', (e) => this._move(e), { passive: false });
    addEventListener('pointerup', (e) => this._end(e));
    addEventListener('pointercancel', (e) => this._end(e));
    // Show on the first touch anywhere; hide when a mouse or keyboard is used again.
    addEventListener('touchstart', () => this.show(true), { passive: true, capture: true });
    addEventListener('keydown', () => this.show(false));
    addEventListener('mousemove', (e) => { if (e.movementX || e.movementY) { if (!this.recentTouch()) this.show(false); } });
    if (matchMedia?.('(pointer: coarse)').matches) this.show(true);
  }

  recentTouch() { return performance.now() - (this.lastTouch ?? 0) < 1000; }

  show(on) {
    if (on) this.lastTouch = performance.now();
    if (on === this.active) return;
    this.active = on;
    this.el.hidden = !on;
    this.game.hud.root.classList.toggle('touching', on);
    if (on) this.input.captureOnClick = false; // no pointer lock on a touch screen
  }

  _stickStart(e) {
    e.preventDefault();
    this.show(true);
    this.stickId = e.pointerId;
    this.sx = e.clientX;
    this.sy = e.clientY;
    this.stick.hidden = false;
    this.stick.style.left = `${e.clientX}px`;
    this.stick.style.top = `${e.clientY}px`;
    this.knob.style.transform = 'translate(-50%, -50%)';
  }

  _lookStart(e) {
    e.preventDefault();
    this.show(true);
    this.lookId = e.pointerId;
    this.lx = e.clientX;
    this.ly = e.clientY;
  }

  _move(e) {
    if (e.pointerId === this.stickId) {
      e.preventDefault();
      const R = 52;
      let dx = e.clientX - this.sx, dy = e.clientY - this.sy;
      const d = Math.hypot(dx, dy);
      if (d > R) { dx *= R / d; dy *= R / d; }
      this.knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      const mag = Math.min(1, d / R);
      this.input.touchMove = mag < 0.15 ? { x: 0, y: 0, mag: 0 } : { x: dx / R, y: -dy / R, mag };
      // Pushed hard to the rim: sprint.
      if (d > R * 1.25) this.input.down.add('TouchSprint');
      else this.input.down.delete('TouchSprint');
    } else if (e.pointerId === this.lookId) {
      e.preventDefault();
      this.input.mdx += (e.clientX - this.lx) * 1.6;
      this.input.mdy += (e.clientY - this.ly) * 1.6;
      this.lx = e.clientX;
      this.ly = e.clientY;
    }
  }

  _end(e) {
    if (e.pointerId === this.stickId) {
      this.stickId = null;
      this.stick.hidden = true;
      this.input.touchMove = { x: 0, y: 0, mag: 0 };
      this.input.down.delete('TouchSprint');
    }
    if (e.pointerId === this.lookId) this.lookId = null;
  }

  // Menus open: hide the play controls and show a Close button (dialogue: Continue).
  update() {
    if (!this.active) return;
    const m = this.game.modal, playing = this.game.mode === 'playing';
    this.el.classList.toggle('in-menu', !!m || !playing);
    this.closeBtn.hidden = !m || !playing;
    this.closeBtn.textContent = m === 'dialogue' ? 'Continue' : 'Close';
  }
}
