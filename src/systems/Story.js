// Plays the story (data/story.js): full-screen scenes with a speaker and a line at a time, letterboxed
// over the world. Also keeps track of the Tithe: who has given themselves, their memorials where they
// stood, and the keepsakes they left. Scenes advance with E, Space, click or A; choices are buttons.
import { PROLOGUE, DREAMS, SACRIFICES, FINALE, ENDINGS } from '../data/story.js';
import { QUESTS } from '../data/quests.js';
import { NPCS } from '../data/world.js';
import { GREAT_ONES } from '../data/biomes.js';
import { mat, mesh, box, cyl, group, glowSprite } from '../models/kit.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export class Story {
  constructor(hudRoot, game) {
    this.game = game;
    const el = document.createElement('section');
    el.className = 'screen story-screen';
    el.hidden = true;
    el.innerHTML = `<div class="st-bar top"></div><div class="st-body"><p class="st-title"></p><p class="st-speaker"></p><p class="st-line"></p><div class="st-choices"></div></div><div class="st-bar bottom"><span class="st-next"><kbd>E</kbd> Continue</span></div>`;
    hudRoot.appendChild(el);
    this.el = el;
    this.$ = (s) => el.querySelector(s);
    this.scene = null;
    this.memorials = new Map();
    el.addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-choice]');
      if (b) return this._choose(b.dataset.choice);
      if (!ev.target.closest('.st-choices')) this.advance();
    });
  }

  get open() { return !!this.scene; }

  // ---------- scenes ----------

  // Play `lines` ([speaker, text]); then `onEnd`. `choices` ([{ id, label }]) end the scene with a pick.
  play(lines, { title = '', onEnd = null, choices = null, onChoose = null } = {}) {
    const g = this.game;
    this.scene = { lines, i: 0, onEnd, choices, onChoose };
    g.openModal('story', true);
    this.el.hidden = false;
    this.el.classList.remove('st-out');
    this.$('.st-title').textContent = title;
    g.audio.play('mist');
    this._show();
  }

  _show() {
    const s = this.scene;
    const [who, text] = s.lines[s.i];
    this.$('.st-speaker').textContent = who ?? '';
    this.el.classList.toggle('narration', !who);
    const line = this.$('.st-line');
    line.textContent = text;
    line.classList.remove('in');
    void line.offsetWidth;
    line.classList.add('in');
    const last = s.i === s.lines.length - 1;
    const ch = this.$('.st-choices');
    ch.innerHTML = last && s.choices ? s.choices.map((c) => `<button class="btn${c.primary ? ' primary' : ''}" data-choice="${c.id}">${esc(c.label)}</button>`).join('') : '';
    this.$('.st-next').hidden = !!(last && s.choices);
    if (last && s.choices) ch.querySelector('button')?.focus({ preventScroll: true });
  }

  advance() {
    const s = this.scene;
    if (!s) return;
    if (s.i === s.lines.length - 1 && s.choices) return; // waiting on a choice
    this.game.audio.play('ui');
    if (++s.i < s.lines.length) return this._show();
    this._close();
    s.onEnd?.();
  }

  _choose(id) {
    const s = this.scene;
    if (!s?.choices) return;
    this.game.audio.play('ui');
    this._close();
    s.onChoose?.(id);
  }

  _close() {
    this.scene = null;
    this.el.hidden = true;
    if (this.game.modal === 'story') this.game.closeModal();
  }

  // ---------- the journey ----------

  prologue() {
    this.play(PROLOGUE, { title: 'The Tithe' });
  }

  // Milestones the Ringer speaks of. A dream waits for the next rest at a shrine.
  pendingDream() {
    const f = this.game.state.flags, seen = (this.game.state.dreams ??= []);
    const five = GREAT_ONES.every(([k]) => f[k]);
    return DREAMS.find((d) => !seen.includes(d.id) && (d.after === 'fiveGreat' ? five : f[d.after]));
  }

  // At a shrine: a dream first if one is waiting, then the shrine itself.
  onRest(then) {
    const d = this.pendingDream();
    if (!d) return then();
    this.game.state.dreams.push(d.id);
    this.game.save();
    this.play(d.lines, { title: d.title, onEnd: then });
  }

  fallen(id) { return !!this.game.state.fallen?.includes(id); }

  // Ready to give themselves: their great foe gone and every quest they gave finished.
  due(id) {
    const s = SACRIFICES[id], g = this.game;
    if (!s || this.fallen(id) || !g.state.flags[s.after]) return false;
    return Object.entries(QUESTS).every(([qid, q]) => !q.giver?.startsWith(s.giver) || g.quests.status(qid) === 'done');
  }

  // Talking to someone whose time has come plays their farewell instead.
  talk(id) {
    if (!this.due(id)) return false;
    const s = SACRIFICES[id], g = this.game;
    this.play(s.lines, {
      title: 'The Tithe',
      onEnd: () => {
        (g.state.fallen ??= []).push(id);
        g.giveGear(s.keepsake);
        this._fade(id);
        g.hud.banner(s.name, 'Gave themselves for the Vale', 'area', 5200);
        g.events.emit('sacrifice', id);
        g.save();
      },
    });
    return true;
  }

  // Someone whose time has come: a note so the moment isn't missed.
  _nudge() {
    const g = this.game;
    for (const id of Object.keys(SACRIFICES)) {
      if (!this.due(id) || g.state.flags[`nudge_${id}`]) continue;
      g.state.flags[`nudge_${id}`] = true;
      g.after(6, () => g.hud.toast(`${SACRIFICES[id].name} has something to tell you.`));
      return;
    }
  }

  update(dt) {
    if ((this.nudgeT = (this.nudgeT ?? 0) - dt) > 0) return;
    this.nudgeT = 3;
    this._nudge();
  }

  // The NPC goes, the memorial comes.
  _fade(id) {
    const g = this.game, n = g.npcs.find((x) => x.id === id);
    if (n) {
      g.particles.emit({ x: n.def.x, y: g.world.getHeight(n.def.x, n.def.z) + 1, z: n.def.z, count: 50, speed: 1.4, up: 2.4, color: 0xffe0a0, color2: 0xffffff, life: [0.8, 1.6], size: [0.06, 0.14], jitter: 0.5, drag: 1 });
      n.model.root.visible = false;
    }
    this._memorial(id);
  }

  // On entering the world: the fallen are gone and their stones stand.
  enterWorld() {
    for (const n of this.game.npcs) n.model.root.visible = !this.fallen(n.id);
    for (const id of this.game.state.fallen ?? []) this._memorial(id);
  }

  _memorial(id) {
    if (this.memorials.has(id)) return;
    const g = this.game, def = NPCS.find((n) => n.id === id);
    if (!def) return;
    const y = g.world.getHeight(def.x, def.z);
    const m = group();
    m.position.set(def.x, y, def.z);
    m.rotation.y = def.yaw;
    const stone = mat(0x8a8478);
    m.add(mesh(box(0.7, 0.14, 0.4), stone, { y: 0.07 }));
    m.add(mesh(box(0.5, 0.8, 0.14), stone, { y: 0.54 }));
    m.add(mesh(box(0.34, 0.03, 0.02), mat(0x3a3630), { y: 0.72, z: 0.075, shadow: false }));
    const candle = mesh(cyl(0.035, 0.035, 0.14, 6), mat(0xe8e0c8), { x: 0.24, y: 0.21, z: 0.12 });
    const flame = glowSprite(0xffc070, 0.6, 0.9);
    flame.position.set(0.24, 0.34, 0.12);
    m.add(candle, flame);
    g.scene.add(m);
    const inter = g.interactions.add({
      x: def.x, z: def.z, radius: 2.4,
      enabled: () => this.fallen(id),
      label: () => `Read ${SACRIFICES[id].name}'s stone`,
      action: () => {
        g.openModal('dialogue');
        g.hud.openDialogue(SACRIFICES[id].name, [SACRIFICES[id].epitaph], () => g.closeModal());
      },
    });
    this.memorials.set(id, { m, inter });
  }

  // ---------- the end ----------

  finale(done) {
    const g = this.game, all = Object.keys(SACRIFICES).every((id) => this.fallen(id));
    const choices = Object.entries(ENDINGS).filter(([, e]) => e.need !== 'all' || all).map(([id, e]) => ({ id, label: e.choice, primary: id === 'names' }));
    const names = (g.state.fallen ?? []).map((id) => SACRIFICES[id].name);
    const lines = [...FINALE];
    if (names.length) lines.push([null, `You remember them. ${names.join(', ')}.${all ? '' : ' Not all of them. Not enough.'}`]);
    this.play(lines, {
      title: 'The Hollow Bell',
      choices,
      onChoose: (id) => {
        g.state.ending = id;
        const seen = new Set(JSON.parse(localStorage.getItem('ashen-vale.pref.endings') ?? '[]'));
        seen.add(id);
        try { localStorage.setItem('ashen-vale.pref.endings', JSON.stringify([...seen])); } catch {}
        g.save();
        const e = ENDINGS[id];
        this.play(e.text.map((t) => [null, t]), { title: e.title, onEnd: () => done(id) });
      },
    });
  }
}
