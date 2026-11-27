// The tutorial: on a new journey, a card at the top of the screen walks you through the basics one
// step at a time, ticking each off as you do it. A Training Knight stands by the first shrine to
// practise on (his blows barely sting). Turn it off in Settings; it never shows again once finished.
// [title, keyboard text, touch text, done test]
const STEPS = [
  ['Move', 'Walk with W A S D. Move the mouse to look around.', 'Drag your left thumb to walk. Drag on the right side to look around.', (g, t) => t.moved > 4],
  ['Sprint', 'Hold Shift while moving to sprint. It spends stamina (the green bar).', 'Push the stick right to its rim to sprint. It spends stamina (the green bar).', (g, t) => t.sprinted > 0.8],
  ['Roll', 'Press Space while moving to roll. You can\'t be hurt for most of a roll.', 'Tap Roll while moving. You can\'t be hurt for most of a roll.', (g) => g.player.state === 'roll'],
  ['Attack', 'Click to swing. Click again as a swing ends to chain the next.', 'Tap Attack to swing. Tap again as a swing ends to chain the next.', (g) => g.player.state === 'attack'],
  ['Lock on', 'Press Q to lock on to the Training Knight by the shrine. Q again lets go.', 'Tap Lock to lock on to the Training Knight by the shrine. Tap again to let go.', (g) => g.lockTarget?.tag === 'trainer'],
  ['Guard', 'Hold right click to raise your guard and take his blows.', 'Hold Guard to raise your guard and take his blows.', (g, t) => (g.player.stats.blocks ?? 0) > t.blocks0],
  ['Parry', 'Tap right click just as his sword lands to turn it aside. Then click to riposte.', 'Tap Guard just as his sword lands to turn it aside. Then tap Attack to riposte.', (g, t) => (g.player.stats.parries ?? 0) > t.parries0],
  ['Heal', 'Press R to drink from your flask. Kindled lanterns refill it.', 'Tap Flask to drink. Kindled lanterns refill it.', (g) => g.player.state === 'heal'],
  ['Kindle', 'Walk to the lantern by the road and press E to kindle it. You\'ll wake there if you fall.', 'Walk to the lantern by the road and tap Use to kindle it. You\'ll wake there if you fall.', (g) => g.state.shrinesLit.includes('firstlight')],
];

export class Tutorial {
  constructor(hudRoot, game) {
    this.game = game;
    const el = document.createElement('section');
    el.className = 'tutorial';
    el.hidden = true;
    el.setAttribute('aria-live', 'polite');
    hudRoot.appendChild(el);
    this.el = el;
    this.i = -1;
  }

  // A fresh journey: start from the first step (unless it's turned off or already done).
  start() {
    const g = this.game;
    this.i = g.settings?.get('tutorial') && !g.state.flags.tutorialDone ? 0 : -1;
    this.t = { moved: 0, sprinted: 0, blocks0: g.player.stats.blocks ?? 0, parries0: g.player.stats.parries ?? 0, last: g.player.pos.clone(), held: 0 };
    this._show();
  }

  stop() {
    this.i = -1;
    this.el.hidden = true;
  }

  _show() {
    if (this.i < 0 || this.i >= STEPS.length) { this.el.hidden = true; return; }
    const [title, keys, touch] = STEPS[this.i];
    const text = this.game.touch?.active ? touch : keys;
    this.el.hidden = false;
    this.el.innerHTML = `<span class="tut-n">${this.i + 1} / ${STEPS.length}</span><b>${title}</b><p>${text}</p><span class="tut-off">Tutorial hints can be turned off in Settings.</span>`;
    this.el.classList.remove('done');
  }

  update(dt) {
    const g = this.game, t = this.t;
    if (this.i < 0 || !t || g.mode !== 'playing') return;
    if (!g.settings?.get('tutorial')) return this.stop();
    const p = g.player;
    t.moved += Math.hypot(p.pos.x - t.last.x, p.pos.z - t.last.z);
    t.last.copy(p.pos);
    if (p.sprinting) t.sprinted += dt;
    if (this.flash > 0) {
      this.flash -= dt;
      if (this.flash <= 0) this._show();
      return;
    }
    if (this.touchShown !== !!g.touch?.active) { this.touchShown = !!g.touch?.active; this._show(); }
    if (!STEPS[this.i][3](g, t)) return;
    // Done: a beat of praise, then the next step.
    g.audio.play('bellSmall');
    this.i++;
    if (this.i >= STEPS.length) {
      g.state.flags.tutorialDone = true;
      this.el.innerHTML = '<b>Well done.</b><p>That is everything you need. The road north leads to the Shattered Gate; the notice board by the shrine has work for you.</p>';
      this.el.classList.add('done');
      g.after(7, () => { if (this.i >= STEPS.length) this.el.hidden = true; });
      return;
    }
    this.el.classList.add('done');
    this.flash = 0.9;
  }
}
