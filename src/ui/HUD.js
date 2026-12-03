// DOM overlay: bars, compass, quest tracker, prompts, toasts, banners, boss bar, and every menu screen.
import { upgradeMult, levelName } from '../data/smithing.js';
import * as THREE from '../lib/three.js';
import { ITEMS } from '../data/items.js';
import { ARROWS } from '../data/combat.js';
import { WEAPONS, SHIELDS, speedLabel } from '../data/weapons.js';
import { ARTS, RITES } from '../data/abilities.js';
import { levelOf, levelCost, Save, SLOTS as SAVE_SLOTS } from '../systems/Save.js';
import { BESTIARY, FEATS } from '../data/bestiary.js';
import { wrapAngle } from '../core/math.js';
import { EnemyBars } from './EnemyBars.js';
import { ARMOUR, TALISMANS, TALENTS, SETS, CLASSES } from '../data/armour.js';
import { computeBuild, ROLLS, talentPoints } from '../systems/Build.js';
import { CONSUMABLES, MATERIALS, RECIPES, INFUSIONS, TEAR_MAX, tearMult } from '../data/consumables.js';
import { SACRIFICES } from '../data/story.js';

export const CONTROLS = [
  ['W A S D', 'Move'],
  ['Mouse', 'Look (arrow keys also work)'],
  ['Shift', 'Sprint, or gallop on Wisp'],
  ['Space', 'Roll · backstep (no direction) · horse jump'],
  ['G', 'Jump · attack in the air for a plunging blow'],
  ['Left click', 'Light attack, press again to chain · riposte a reeling foe · stab an unaware foe in the back'],
  ['Hold right click', 'Guard · raise it just as a blow lands to parry'],
  ['F', 'Heavy attack'],
  ['C', 'Weapon art (spends focus)'],
  ['V', 'Cast your rite (spends focus)'],
  ['Q / middle click', 'Lock on to an enemy'],
  ['R', 'Drink from your flask'],
  ['E', 'Talk, pick up, rest, pass the mist'],
  ['H', 'Call Wisp, or dismount'],
  ['J', 'Journal'],
  ['I', 'Equipment'],
  ['M', 'Map · fast travel between lit lanterns'],
  ['N', 'Multiplayer · Enter to chat'],
  ['Z X B T', 'Emotes: wave, bow, sit, cheer'],
  ['Y', 'Mark the spot you look at (or your locked foe) for other players'],
  ['Esc / P', 'Pause'],
  ['`', 'Test menu'],
];

// Standard-mapping gamepad (see core/Gamepad.js). Shown instead of the keys while a pad is in use.
export const PAD_CONTROLS = [
  ['Left stick', 'Move (tilt to walk) · click L3 to sprint or gallop'],
  ['Right stick', 'Look · click R3 to lock on'],
  ['A', 'Roll · backstep · horse jump · next line · jump while sprinting'],
  ['B', 'Talk, pick up, rest · back out of menus'],
  ['RB', 'Light attack · riposte'],
  ['RT', 'Heavy attack'],
  ['Hold LB', 'Guard · tap as a blow lands to parry'],
  ['LT', 'Weapon art'],
  ['D-pad up', 'Cast your rite'],
  ['X', 'Drink from your flask'],
  ['Y', 'Call Wisp, or dismount'],
  ['D-pad down', 'Equipment'],
  ['D-pad right', 'Map'],
  ['Back', 'Journal'],
  ['Start', 'Pause'],
];

// Key glyphs that change with the device: [keyboard, gamepad].
const GLYPHS = { interact: ['E', 'B'], art: ['C', 'LT'], rite: ['V', 'D-pad ↑'], light: ['Left click', 'RB'], next: ['E', 'A'], close: [null, 'B'] };

// The title lists only what you play with; the test menu is mentioned in the pause menu and README.
const forTitle = (list) => list.filter(([k]) => k !== '`');
const controlsHTML = (list = CONTROLS) => list.map(([k, v]) => `<div class="ctl"><kbd>${k}</kbd><span>${v}</span></div>`).join('');

const TEMPLATE = `
<div class="vitals">
  <div class="bar hp"><div class="lag"></div><div class="fill"></div></div>
  <div class="bar fo"><div class="fill"></div></div>
  <div class="bar st"><div class="fill"></div></div>
  <div class="bar fr" hidden title="Frostbite"><div class="fill"></div></div>
  <div class="bar bu" hidden title="Burning"><div class="fill"></div></div>
  <div class="bar po" hidden title="Poison"><div class="fill"></div></div>
  <div class="perf" hidden aria-hidden="true"></div>
</div>
<div class="gear" aria-label="Equipped gear">
  <div class="gear-hands">
    <div class="gear-hand"><span class="gear-k">Right</span><b class="gear-r"></b></div>
    <div class="gear-hand"><span class="gear-k">Left</span><b class="gear-l"></b></div>
  </div>
  <div class="gear-ab art"><kbd data-glyph="art">C</kbd><span class="gear-ab-name"></span><span class="gear-ab-cost"></span><i class="gear-cd"></i></div>
  <div class="gear-ab rite"><kbd data-glyph="rite">V</kbd><span class="gear-ab-name"></span><span class="gear-ab-cost"></span><i class="gear-cd"></i></div>
  <div class="gear-ab belt" title="U uses it, L picks the next"><kbd data-glyph="quick">U</kbd><span class="gear-ab-name"></span><span class="belt-n"></span><span class="belt-next"><kbd>L</kbd></span></div>
</div>
<div class="compass" aria-hidden="true"><div class="compass-track"></div><div class="compass-needle"></div></div>
<aside class="tracker" aria-label="Current objectives"></aside>
<div class="purse">
  <div class="flask" title="Sunmoss flask"><span class="flask-glyph"></span><span class="flask-n">4</span></div>
  <div class="ash"><span class="ash-label">Ash</span><span class="ash-n">0</span></div>
</div>
<div class="toasts" role="status" aria-live="polite"></div>
<div class="prompt" hidden></div>
<div class="lock" hidden></div>
<div class="riposte-hint" hidden><kbd data-glyph="light">Left click</kbd> Riposte</div>
<div class="hint" hidden>Click to take control of the camera</div>
<div class="banner" hidden><div class="banner-text"></div><div class="banner-sub"></div></div>
<section class="bossbar" hidden>
  <div class="boss-head"><span class="boss-name"></span><span class="boss-dmg"></span></div>
  <div class="boss-track"><div class="boss-lag"></div><div class="boss-fill"></div></div>
</section>
<section class="dialogue" hidden>
  <div class="dlg-name"></div>
  <p class="dlg-text"></p>
  <div class="dlg-next"><kbd data-glyph="next">E</kbd> Continue</div>
</section>

<section class="screen title-screen">
  <div class="title-card">
    <p class="eyebrow">A soulslike in the browser</p>
    <h1>Ashen Vale</h1>
    <p class="tagline">The bell at the Shattered Gate has rung for forty years. Walk north and silence it.</p>
    <div class="menu">
      <button class="btn primary" id="btn-new">Begin a new journey</button>
      <button class="btn" id="btn-continue" hidden>Continue</button>
      <button class="btn" id="btn-title-settings">Settings</button>
      <button class="btn" id="btn-title-credits">Credits</button>
      <div class="slot-row" role="radiogroup" aria-label="Save slot"></div>
    </div>
    <p class="device-note">Play with a keyboard and mouse, a gamepad, or touch (on-screen controls appear on a phone or tablet).</p>
  </div>
  <div class="title-controls"><h2>Controls <span class="ctl-device">· Keyboard and mouse</span></h2><div class="ctl-grid">${controlsHTML(forTitle(CONTROLS))}</div></div>
</section>

<section class="screen pause-screen" hidden>
  <div class="panel">
    <h2>Paused</h2>
    <div class="menu">
      <button class="btn primary" id="btn-resume">Resume</button>
      <button class="btn" id="btn-equipment">Equipment</button>
      <button class="btn" id="btn-look">Appearance</button>
      <button class="btn" id="btn-settings">Settings</button>
      <button class="btn" id="btn-map">Map</button>
      <button class="btn" id="btn-multiplayer">Multiplayer</button>
      <button class="btn" id="btn-quality"></button>
      <button class="btn" id="btn-style"></button>
      <button class="btn" id="btn-sound"></button>
      <button class="btn" id="btn-testmenu">Test menu</button>
      <button class="btn danger" id="btn-quit">Quit to title</button>
    </div>
    <div class="ctl-grid">${controlsHTML()}</div>
  </div>
</section>

<section class="screen journal-screen" hidden>
  <div class="panel wide">
    <div class="panel-head"><h2>Journal</h2><span class="close-hint"><kbd data-glyph="close" data-key="J">J</kbd> Close</span></div>
    <div class="journal-body"></div>
  </div>
</section>

<section class="screen equipment-screen" hidden>
  <div class="panel wide equip-panel">
    <div class="panel-head"><h2>Equipment</h2><span class="close-hint"><kbd data-glyph="close" data-key="I">I</kbd> Close</span></div>
    <div class="equip-body">
      <div class="equip-slots" role="tablist" aria-label="Slots"></div>
      <div class="equip-list" role="list"></div>
    </div>
    <div class="equip-foot"></div>
  </div>
</section>

<section class="screen shrine-screen" hidden>
  <div class="panel wide shrine-panel">
    <div class="shrine-left">
      <p class="eyebrow">Lantern shrine</p>
      <h2 class="shrine-name"></h2>
      <p class="shrine-note">You rest by the lantern. Your wounds close, your flask is full, and the hollows of the Vale rise again.</p>
      <button class="btn" id="btn-leave">Leave the lantern</button>
    </div>
    <div class="shrine-right">
      <div class="shrine-tabs" role="tablist"><button class="tab on" data-stab="level">Level up</button><button class="tab" data-stab="talents">Talents</button><button class="tab" data-stab="rebirth">Rebirth</button><button class="tab" data-stab="craft">Craft</button></div>
      <div class="shrine-pane pane-craft" hidden></div>
      <div class="shrine-pane pane-talents" hidden></div>
      <div class="shrine-pane pane-rebirth" hidden></div>
      <div class="shrine-pane pane-level">
      <div class="level-head"><span class="lv-journey" hidden>Journey <b class="lv-j"></b></span><span>Level <b class="lv"></b></span><span>Ash <b class="lv-ash"></b></span><span>Next level <b class="lv-cost"></b></span></div>
      <div class="stats"></div>
      </div>
    </div>
  </div>
</section>
`;

const STATS = [
  ['vigor', 'Vigor', 'Health'],
  ['endurance', 'Endurance', 'Stamina'],
  ['strength', 'Strength', 'Damage with heavy weapons'],
  ['dexterity', 'Dexterity', 'Damage with quick weapons'],
  ['mind', 'Mind', 'Focus and rites'],
  ['faith', 'Faith', 'Rites, healing, resistance'],
];

// Equipment screen slots: which gear each lists, and what an empty slot means.
const SLOTS = [
  ['right', 'Right hand', 'weapon'],
  ['left', 'Left hand', 'shield'],
  ['rite', 'Rite', 'rite'],
  ['head', 'Head', 'armour'],
  ['chest', 'Chest', 'armour'],
  ['legs', 'Legs', 'armour'],
  ['t0', 'Talisman', 'talisman'],
  ['t1', 'Talisman', 'talisman'],
  ['t2', 'Talisman', 'talisman'],
  ['t3', 'Talisman', 'talisman'],
];
const MOD_TEXT = { absorb: (v) => `−${pct(v)} damage`, hp: (v) => `+${v} health`, stamina: (v) => `+${v} stamina`, focus: (v) => `+${v} focus`, dmg: (v) => `+${pct(v)} damage`, heavy: (v) => `+${pct(v)} heavy`, crit: (v) => `+${pct(v)} critical`, rite: (v) => `+${pct(v)} rites`, poise: (v) => `+${v} poise`, guard: (v) => `−${pct(v)} block cost`, parry: (v) => `+${v.toFixed(2)} s parry`, iframes: (v) => `+${v.toFixed(2)} s dodge`, roll: (v) => `−${pct(v)} roll cost`, speed: (v) => `+${pct(v)} speed`, heal: (v) => `+${pct(v)} healing`, ash: (v) => `+${pct(v)} ash`, status: (v) => `+${pct(v)} buildup`, lowHp: (v) => `+${pct(v)} when low`, focusRegen: (v) => `+${v} focus/s`, burnRes: (v) => `+${pct(v)} fire res.`, frostRes: (v) => `+${pct(v)} frost res.`, poisonRes: (v) => `+${pct(v)} poison res.`, bleedRes: (v) => `+${pct(v)} bleed res.`, load: (v) => `+${v} load` };
const modsText = (m) => Object.entries(m ?? {}).filter(([k, v]) => v && MOD_TEXT[k]).map(([k, v]) => MOD_TEXT[k](v));
const pct = (f) => `${Math.round(f * 100)}%`;

const CARDINALS = [['N', 0], ['NE', Math.PI / 4], ['E', Math.PI / 2], ['SE', (3 * Math.PI) / 4], ['S', Math.PI], ['SW', (-3 * Math.PI) / 4], ['W', -Math.PI / 2], ['NW', -Math.PI / 4]];

const tmp = new THREE.Vector3();

export class HUD {
  constructor(root, game) {
    this.root = root;
    this.game = game;
    root.innerHTML = TEMPLATE;
    const $ = (s) => root.querySelector(s);
    this.$ = $;
    this.$$ = (q) => root.querySelectorAll(q);
    this.el = {
      hpBar: $('.bar.hp'), hpFill: $('.bar.hp .fill'), hpLag: $('.bar.hp .lag'),
      stBar: $('.bar.st'), stFill: $('.bar.st .fill'), frBar: $('.bar.fr'), frFill: $('.bar.fr .fill'), buBar: $('.bar.bu'), buFill: $('.bar.bu .fill'), poBar: $('.bar.po'), poFill: $('.bar.po .fill'), foBar: $('.bar.fo'), foFill: $('.bar.fo .fill'),
      flaskN: $('.flask-n'), flask: $('.flask'), ashN: $('.ash-n'),
      tracker: $('.tracker'), compass: $('.compass-track'), toasts: $('.toasts'), prompt: $('.prompt'),
      lock: $('.lock'), riposte: $('.riposte-hint'), hint: $('.hint'), banner: $('.banner'), bannerText: $('.banner-text'), bannerSub: $('.banner-sub'),
      boss: $('.bossbar'), bossName: $('.boss-name'), bossFill: $('.boss-fill'), bossLag: $('.boss-lag'), bossDmg: $('.boss-dmg'),
      dlg: $('.dialogue'), dlgName: $('.dlg-name'), dlgText: $('.dlg-text'), perf: $('.perf'),
      title: $('.title-screen'), pause: $('.pause-screen'), journal: $('.journal-screen'), shrine: $('.shrine-screen'),
      equipment: $('.equipment-screen'), eqSlots: $('.equip-slots'), eqList: $('.equip-list'), eqFoot: $('.equip-foot'),
      vitals: $('.vitals'),
      gearR: $('.gear-r'), gearL: $('.gear-l'),
      art: this._abilityEls($('.gear-ab.art')), rite: this._abilityEls($('.gear-ab.rite')),
    };
    this.eqSlot = 'right'; // which slot the equipment screen is listing
    this.gearKey = '';
    this.hpLag = 1;
    this.lagHold = 0;
    this.lastHp = 1;
    this.bossLagV = 1;
    this.ashShown = 0;
    this.trackerKey = '';
    this.trackerT = 0;
    this.fpsT = 0;
    this.frames = 0;
    this.perf = false; // performance overlay (fps, draw calls, triangles, position); Game turns it on for #debug
    this.padMode = false;
    this.bannerTimer = null;

    this.cardinals = CARDINALS.map(([label, b]) => {
      const e = document.createElement('span');
      e.className = 'cardinal' + (label.length === 1 ? ' major' : '');
      e.textContent = label;
      this.el.compass.appendChild(e);
      return { e, b };
    });
    this.pins = [];

    $('#btn-new').addEventListener('click', () => (game.creator ? game.creator.show() : game.newGame()));
    this.shrineTab = 'level';
    $('.shrine-tabs').addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-stab]');
      if (!b) return;
      this.shrineTab = b.dataset.stab;
      this.respecDraft = null;
      game.audio.play('ui');
      this.refreshShrine();
    });
    $('.pane-craft').addEventListener('click', (ev) => {
      const b = ev.target.closest('button');
      if (!b || b.disabled) return;
      const c = game.crafting;
      let ok = false;
      if (b.dataset.craft) ok = c.craft(b.dataset.craft);
      else if (b.dataset.infuse) ok = c.infuse(b.dataset.infuse);
      else if (b.dataset.split) { c.setFocusSplit(+b.dataset.split); ok = true; }
      else if (b.id === 'btn-tear') ok = c.strengthenFlask();
      if (ok) this.refreshShrine();
    });
    $('.pane-talents').addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-talent]');
      if (b && !b.disabled && game.takeTalent(b.dataset.talent)) this.refreshShrine();
    });
    $('.pane-rebirth').addEventListener('click', (ev) => {
      const b = ev.target.closest('button');
      if (!b || b.disabled) return;
      const d = this.respecDraft;
      if (b.dataset.rs) {
        const [k, dir] = b.dataset.rs.split(':');
        if (+dir > 0 && d.free > 0) { d.stats[k]++; d.free--; }
        else if (+dir < 0 && d.stats[k] > d.base[k]) { d.stats[k]--; d.free++; }
        game.audio.play('ui');
      } else if (b.id === 'rs-confirm' && d.free === 0) {
        if (game.respec(d.stats)) { this.toast('Reborn: your levels and talents are yours to spend again.'); this.respecDraft = null; this.shrineTab = 'level'; }
      } else if (b.id === 'rs-reset') this.respecDraft = null;
      this.refreshShrine();
    });
    $('#btn-continue').addEventListener('click', () => game.continueGame());
    $('#btn-resume').addEventListener('click', () => game.closeModal());
    $('#btn-equipment').addEventListener('click', () => game.openEquipment());
    $('#btn-map').addEventListener('click', () => game.openMenu('map'));
    $('.journal-body').addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-jtab]');
      if (!b) return;
      this.jTab = b.dataset.jtab;
      game.audio.play('ui');
      this.renderJournal();
    });
    $('#btn-look').addEventListener('click', () => game.openMenu('appearance'));
    $('#btn-settings').addEventListener('click', () => game.openMenu('settings'));
    $('#btn-title-settings').addEventListener('click', () => game.panels.settings.show());
    $('#btn-title-credits').addEventListener('click', () => game.credits.show());
    $('.slot-row').addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-slot-n]');
      if (!b) return;
      Save.slot = +b.dataset.slotN;
      game.audio.play('ui');
      this.showTitle(!!Save.load());
    });
    $('#btn-testmenu').addEventListener('click', () => game.openMenu('testmenu'));
    $('#btn-multiplayer').addEventListener('click', () => game.openMenu('multiplayer'));
    // One delegated handler for the whole equipment screen: slot tabs and gear rows carry data attributes.
    $('.equip-panel').addEventListener('click', (ev) => {
      const b = ev.target.closest('button');
      if (!b || b.disabled) return;
      if (b.dataset.slot) {
        this.eqSlot = b.dataset.slot;
        game.audio.play('ui');
      } else if (b.dataset.equip !== undefined) {
        game.equip(b.dataset.for, b.dataset.equip || null);
      } else if (b.dataset.tmog !== undefined) {
        game.setTransmog(b.dataset.tslot, b.dataset.tmog || null);
      } else if (b.dataset.art) {
        game.setArt(game.state.gear.right, b.dataset.art);
        game.audio.play('ui');
      } else if (b.dataset.twohand !== undefined) {
        game.toggleTwoHand();
      }
      this.renderEquipment();
    });    $('#btn-leave').addEventListener('click', () => game.closeModal());
    $('#btn-quality').addEventListener('click', () => { game.setQuality(game.quality === 'high' ? 'low' : 'high'); this.refreshPause(); });
    $('#btn-style').addEventListener('click', () => { game.setStyle(game.style === 'clean' ? 'painterly' : 'clean'); this.refreshPause(); });
    $('#btn-sound').addEventListener('click', () => { game.setMuted(!game.audio.muted); this.refreshPause(); });
    const quit = $('#btn-quit');
    quit.addEventListener('click', () => {
      if (quit.dataset.armed) game.quitToTitle();
      else {
        quit.dataset.armed = '1';
        quit.textContent = 'Click again to quit (progress is saved at shrines)';
        setTimeout(() => { delete quit.dataset.armed; quit.textContent = 'Quit to title'; }, 3000);
      }
    });
  }

  // ---------- screens ----------

  showTitle(hasSave) {
    this.el.title.hidden = false;
    this.$('#btn-continue').hidden = !hasSave;
    this.root.classList.add('at-title');
    this.renderSlots();
  }

  // The save-slot picker on the title: each slot's level, journey and where it was left.
  renderSlots() {
    const row = this.$('.slot-row');
    if (!row) return;
    const cur = Save.slot;
    row.innerHTML = Array.from({ length: SAVE_SLOTS }, (_, k) => {
      const n = k + 1, sv = Save.peek(n);
      const sub = sv ? `Level ${levelOf({ mind: 10, ...sv.stats })}${(sv.journey ?? 1) > 1 ? ` · Journey ${sv.journey}` : ''}` : 'Empty';
      return `<button class="btn small slot${n === cur ? ' on' : ''}" data-slot-n="${n}" role="radio" aria-checked="${n === cur}"><b>Slot ${n}</b><span>${sub}</span></button>`;
    }).join('');
  }

  hideTitle() {
    this.el.title.hidden = true;
    this.root.classList.remove('at-title');
  }

  showScreen(name, on) {
    this.el[name].hidden = !on;
    if (on && name === 'pause') this.refreshPause();
    if (on && name === 'journal') this.renderJournal();
    if (on && name === 'equipment') this.renderEquipment();
  }

  // Gamepad in use: key glyphs and control lists switch to the pad's buttons, and focused menu
  // buttons get a visible ring (there's no mouse hover to show where you are).
  setPadMode(on) {
    this.padMode = on;
    this.root.classList.toggle('pad', on);
    for (const k of this.root.querySelectorAll('kbd[data-glyph]')) {
      const [key, pad] = GLYPHS[k.dataset.glyph];
      k.textContent = on ? pad : key ?? k.dataset.key;
    }
    const list = on ? PAD_CONTROLS : CONTROLS;
    for (const grid of this.root.querySelectorAll('.ctl-grid')) grid.innerHTML = controlsHTML(grid.closest('.title-screen') ? forTitle(list) : list);
    const dev = this.$('.ctl-device');
    if (dev) dev.textContent = on ? '· Gamepad' : '· Keyboard and mouse';
    this.promptText = undefined; // re-render the E/B prompt
  }

  // Hides the in-world HUD (bars, compass, widgets, toasts) for clean screenshots; menus still show.
  setVisible(on) {
    this.root.classList.toggle('hud-off', !on);
  }

  get visible() {
    return !this.root.classList.contains('hud-off');
  }

  refreshPause() {
    const g = this.game;
    this.$('#btn-quality').textContent = `Graphics: ${g.quality === 'high' ? 'High (shadows on)' : 'Low (faster)'}`;
    this.$('#btn-style').textContent = `Style: ${g.style === 'clean' ? 'Clean (outlined)' : 'Painterly'}`;
    this.$('#btn-sound').textContent = `Sound: ${g.audio.muted ? 'Off' : 'On'}`;
  }

  renderJournal() {
    const g = this.game;
    const tab = (this.jTab ??= 'quests');
    const tabs = `<div class="jtabs" role="tablist">${[['quests', 'Quests'], ['bestiary', 'Bestiary'], ['feats', 'Feats']].map(([id, label]) => `<button class="btn small jtab${tab === id ? ' on' : ''}" data-jtab="${id}" role="tab" aria-selected="${tab === id}">${label}</button>`).join('')}</div>`;
    if (tab === 'bestiary') return this._renderBestiary(tabs);
    if (tab === 'feats') return this._renderFeats(tabs);
    const entries = g.quests.journal();
    const items = Object.entries(g.state.inventory).filter(([, n]) => n > 0);
    const quest = (q) => `
      <article class="jq ${q.status}${q.main ? ' main' : ''}">
        <header><h3>${q.title}</h3><span class="jq-status">${q.status === 'done' ? 'Complete' : q.main ? 'Main quest' : 'Active'}</span></header>
        <p class="jq-giver">From ${q.giver}</p>
        <p class="jq-summary">${q.summary}</p>
        <p class="jq-obj">${q.status === 'done' ? q.doneText ?? '' : q.objective}</p>
      </article>`;
    this.$('.journal-body').innerHTML = `${tabs}
      <div class="jcol">${entries.length ? entries.map(quest).join('') : '<p class="empty">No quests yet. Talk to the people of the Vale, and read the notice by the first shrine.</p>'}</div>
      <div class="jcol items">${(g.state.fallen ?? []).length ? `<h3>The Tithe</h3>${g.state.fallen.map((id) => `<div class="item fallen"><b>${SACRIFICES[id].name}</b><p>${SACRIFICES[id].epitaph}</p></div>`).join('')}` : ''}<h3>Key items</h3>${items.length ? items.map(([id]) => `<div class="item"><b>${ITEMS[id]?.name ?? id}</b><p>${ITEMS[id]?.desc ?? ''}</p></div>`).join('') : '<p class="empty">Nothing yet.</p>'}</div>`;
  }

  _renderBestiary(tabs) {
    const st = this.game.state, k = st.kills ?? {};
    let known = 0, total = 0;
    const groups = BESTIARY.map(([region, list]) => {
      const rows = list.map(([tag, name, desc, flag]) => {
        total++;
        const n = k[tag] ?? 0, felled = flag ? st.flags[flag] : n > 0;
        if (felled || n > 0) known++;
        if (!felled && !n) return `<div class="beast unknown"><b>???</b><span>Not yet met</span></div>`;
        return `<div class="beast${flag ? ' boss' : ''}"><b>${name}</b><span>${flag ? 'Felled' : `${n} slain`}</span><p>${desc}</p></div>`;
      }).join('');
      return `<section class="bgroup"><h3>${region}</h3>${rows}</section>`;
    }).join('');
    this.$('.journal-body').innerHTML = `${tabs}<p class="jcount">${known} of ${total} known</p><div class="bestiary">${groups}</div>`;
  }

  _renderFeats(tabs) {
    const got = this.game.state.feats ?? [];
    const prize = (r) => [r?.ash && `${r.ash} ash`, r?.cloak && 'a cloak', r?.armour && 'an armour finish', r?.ornament && 'a helm ornament'].filter(Boolean).join(', ');
    const rows = FEATS.map(([id, name, how, , reward]) => `<div class="feat${got.includes(id) ? ' got' : ''}"><b>${name}</b><span>${how}</span><span class="feat-prize">Reward: ${prize(reward)}</span></div>`).join('');
    this.$('.journal-body').innerHTML = `${tabs}<p class="jcount">${got.length} of ${FEATS.length}</p><div class="feats">${rows}</div>`;
  }

  // Equipment: the three slots on the left, everything owned for the chosen slot on the right.
  // Rows are buttons; clicking one equips it at once (Game.equip swaps the model and moveset).
  renderEquipment() {
    this._keepFocus(this.el.equipment, () => this._renderEquipment());
  }

  // Re-rendering replaces buttons; put the focus (gamepad navigation) back on the same one.
  _keepFocus(root, render) {
    const f = root.contains(document.activeElement) ? document.activeElement : null;
    const keys = f ? Object.entries(f.dataset) : [];
    render();
    if (!keys.length) return;
    const sel = 'button' + keys.map(([k, v]) => `[data-${k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}="${CSS.escape(v)}"]`).join('');
    root.querySelector(sel)?.focus({ preventScroll: true });
  }

  _renderEquipment() {
    const g = this.game;
    const gear = g.state.gear;
    const p = g.player;
    const twoHanded = WEAPONS[gear.right].hands > 1 || !!g.state.twoHand;
    const nameOf = (slot) => {
      if (slot === 'right') return WEAPONS[gear.right].name + (g.state.twoHand && WEAPONS[gear.right].hands === 1 ? ' (both hands)' : '');
      if (slot === 'left') return twoHanded ? 'Both hands on the weapon' : gear.left ? (SHIELDS[gear.left] ?? WEAPONS[gear.left])?.name ?? 'Nothing' : 'Nothing';
      if (slot === 'rite') return gear.rite ? RITES[gear.rite].name : 'None prepared';
      if (slot[0] === 't') return TALISMANS[gear.talismans?.[+slot[1]]]?.name ?? 'Empty';
      return ARMOUR[gear.armour?.[slot]]?.name ?? 'Nothing';
    };
    this.el.eqSlots.innerHTML = SLOTS.map(([slot, label]) => `
      <button class="eq-slot${slot === this.eqSlot ? ' on' : ''}" data-slot="${slot}" role="tab" aria-selected="${slot === this.eqSlot}">
        <span class="eq-slot-k">${label}</span><b>${nameOf(slot)}</b>
      </button>`).join('');

    const [slot, , kind] = SLOTS.find(([s]) => s === this.eqSlot);
    const table = kind === 'weapon' ? WEAPONS : kind === 'shield' ? SHIELDS : kind === 'rite' ? RITES : kind === 'armour' ? ARMOUR : TALISMANS;
    const owned = gear.owned.filter((id) => table[id] && (kind !== 'armour' || ARMOUR[id].slot === slot));
    const current = kind === 'armour' ? gear.armour?.[slot] : kind === 'talisman' ? gear.talismans?.[+slot[1]] : gear[slot];
    const str = g.state.stats.strength;
    const row = (id, title, sub, stats, desc, disabledWhy = '') => `
      <button class="eq-item${id === (current ?? '') ? ' on' : ''}" data-for="${slot}" data-equip="${id}" role="listitem" ${disabledWhy ? 'disabled' : ''}>
        <span class="eq-item-head"><b>${title}</b><span>${id === (current ?? '') ? 'Equipped' : disabledWhy || sub}</span></span>
        ${stats ? `<span class="eq-stats">${stats.map(([k, v]) => `<span><i>${k}</i>${v}</span>`).join('')}</span>` : ''}
        ${desc ? `<span class="eq-desc">${desc}</span>` : ''}
      </button>`;
    let rows = '';
    if (kind === 'armour') {
      const look = gear.transmog?.[slot] ?? null;
      rows = row('', 'Nothing', 'Bare', null, '')
        + owned.map((id) => {
          const a = ARMOUR[id], set = SETS[a.set];
          const extra = modsText(a.mods);
          return row(id, a.name, `${set?.name ?? ''} set`, [
            ['Absorb', pct(a.absorb)], ['Poise', a.poise], ['Weight', a.weight], ...(extra.length ? [['Also', extra.join(', ')]] : []),
          ], `${a.desc} <em>Full set: ${set?.bonus ?? ''}</em>`) .replace('</button>', `<span class="eq-tmog" role="presentation">${look === id ? '<b>Wearing its look</b>' : ''}</span></button>`);
        }).join('');
      if (owned.length) rows += `<div class="tmog-row"><span>Wear the look of:</span>${owned.filter((id) => id !== current).map((id) => `<button class="chip${look === id ? ' on' : ''}" data-tmog="${id}" data-tslot="${slot}">${ARMOUR[id].name}</button>`).join('')}<button class="chip${!look ? ' on' : ''}" data-tmog="" data-tslot="${slot}">What I wear</button></div>`;
    } else if (kind === 'talisman') {
      const i = +slot[1];
      rows = row('', 'Empty', 'No talisman', null, '')
        + owned.map((id) => {
          const t = TALISMANS[id];
          const elsewhere = gear.talismans.indexOf(id);
          return row(id, t.name, elsewhere >= 0 && elsewhere !== i ? `Worn in slot ${elsewhere + 1}` : 'Talisman', [['Effect', modsText(t.mods).join(', ')], ['Weight', t.weight]], t.desc);
        }).join('');
    } else if (kind === 'weapon') {
      rows = owned.map((id) => {
        const w = WEAPONS[id], art = ARTS[w.art];
        const lvl = this.game.state.upgrades?.[id] ?? 0;
        const [sw, dw] = { great: [1, 0.25], maul: [1.1, 0.1], blade: [0.55, 0.8], spear: [0.6, 0.7], fangs: [0.2, 1.1] }[w.stance] ?? [0.7, 0.5];
        const m = (1 + ((str - 10) * sw + ((g.state.stats.dexterity ?? 10) - 10) * dw) * 0.05 * w.scale) * upgradeMult(lvl) * (1 + (p.mods?.dmg ?? 0));
        return row(id, levelName(w.name, lvl), `${w.type} · ${w.hands > 1 ? 'two hands' : 'one hand'}`, [
          w.bow ? ['Arrow', `${Math.round(w.bow.dmg * m)} / ${Math.round(w.bow.dmg * w.moves.heavy.shoot * m)} drawn`] : ['Damage', `${Math.round(w.moves.light1.dmg * m)} / ${Math.round(w.moves.heavy.dmg * m)}`],
          ['Speed', speedLabel(w)],
          w.bow ? ['Range', `${Math.round(w.bow.speed)} m/s`] : ['Reach', `${w.moves.light1.reach.toFixed(1)} m`],
          ['Guard', pct(w.guard.absorb)],
          ...(w.catalyst ? [['Catalyst', `${w.catalyst === 'sorcery' ? 'Sorceries' : 'Rites'} +${Math.round(w.catBoost * 100)}%`]] : []),
          ...(w.bleed ? [['Bleed', w.bleed]] : []),
          ['Art', art ? `${art.name} · ${art.focus} focus` : w.bow ? 'C picks the arrow' : 'None'],
        ], w.desc);
      }).join('');
      // The weapon in hand: hold it in both hands, and give it another art you've learned.
      const W = WEAPONS[gear.right];
      if (W.hands === 1) rows += `<div class="tmog-row"><span>Grip:</span><button class="chip${g.state.twoHand ? '' : ' on'}" data-twohand="">One hand</button><button class="chip${g.state.twoHand ? ' on' : ''}" data-twohand="">Both hands (Tab)</button></div>`;
      const arts = g.learnedArts();
      if (!W.legendary && W.art && arts.length > 1) {
        const now = g.state.artOf?.[gear.right] ?? W.art;
        rows += `<div class="tmog-row"><span>Art of the ${W.name}:</span>${arts.map((a) => `<button class="chip${a === now ? ' on' : ''}" data-art="${a}">${ARTS[a].name}</button>`).join('')}</div>`;
      }
    } else if (kind === 'shield') {
      const why = twoHanded ? 'Needs a one-handed weapon' : '';
      rows = row('', 'Nothing', 'Block with your weapon', [['Guard', pct(WEAPONS[gear.right].guard.absorb)], ['Parry', `${WEAPONS[gear.right].guard.parryWindow.toFixed(2)} s`]], '', '')
        + owned.map((id) => {
          const sh = SHIELDS[id], gs = sh.guard;
          return row(id, sh.name, sh.type, [
            ['Guard', pct(gs.absorb)],
            ['Stamina', `${gs.cost.toFixed(2)} per damage`],
            ['Parry', `${gs.parryWindow.toFixed(2)} s`],
            ['Guard walk', gs.speed ? 'Slow' : 'Normal'],
          ], sh.desc, why);
        }).join('')
        // Or a second one-handed weapon: paired light attacks, or a staff or seal for casting.
        + gear.owned.filter((id) => WEAPONS[id]?.hands === 1 && id !== gear.right).map((id) => {
          const w = WEAPONS[id];
          return row(id, w.name, `Off hand · ${w.type}`, [
            [w.catalyst ? 'Catalyst' : 'Paired', w.catalyst ? `${w.catalyst === 'sorcery' ? 'Sorceries' : 'Rites'} +${Math.round(w.catBoost * 100)}%` : `+${Math.round(w.moves.light1.dmg * 0.5)} per light attack`],
          ], '', why);
        }).join('');
    } else {
      rows = row('', 'None', 'No rite prepared', null, '')
        + owned.map((id) => {
          const r = RITES[id];
          return row(id, r.name, r.type, [['Focus', r.focus], ['Cooldown', `${r.cooldown} s`]], r.desc);
        }).join('');
    }
    const EMPTY = { shield: 'You carry no shield yet. A second one-handed weapon can go in this hand too.', rite: 'You know no rites yet. They are found in the Vale, and earned.', armour: 'You own nothing for this slot yet. Armour lies about the Vale, and traders sell it.', talisman: 'You own no talismans yet. Look for them on the road.' };
    if (!owned.length && EMPTY[kind]) rows += `<p class="empty">${EMPTY[kind]}</p>`;
    this.el.eqList.innerHTML = rows;
    const b = computeBuild(g.state), R = ROLLS[b.roll];
    const sets = b.fullSets.map((s) => `${SETS[s].name} set: ${SETS[s].bonus}`);
    this.el.eqFoot.innerHTML = `
      <span>Load <b class="load-${b.roll}">${b.weight} / ${b.cap}</b></span>
      <span>Roll <b class="load-${b.roll}">${R.label}</b></span>
      <span>Absorb <b>${pct(b.mods.absorb)}</b></span><span>Poise <b>${p.maxPoise}</b></span>
      <span>Health <b>${p.maxHp}</b></span><span>Focus <b>${Math.floor(p.focus)} / ${p.maxFocus}</b></span>
      <span class="eq-res" title="How much of each status reaches you">Resist ${[['Bleed', p.bleedResist], ['Frost', p.frostResist], ['Burn', p.burnResist], ['Poison', p.poisonResist]].map(([k, v]) => `${k} <b>${Math.round((1 - (v ?? 1)) * 100)}%</b>`).join(' ')}</span>
      <span class="equip-tip">${sets.length ? sets.join(' · ') : 'Damage is light / heavy. Strength helps heavy weapons, Dexterity quick ones. Carry under 70% of your load to roll well.'}</span>`;
  }

  openShrine(shrine) {
    this.$('.shrine-name').textContent = shrine.name;
    this.refreshShrine();
    this.showScreen('shrine', true);
  }

  refreshShrine() {
    this._keepFocus(this.el.shrine, () => this._renderShrine());
  }

  _renderShrine() {
    const g = this.game;
    for (const b of this.$$('.shrine-tabs [data-stab]')) b.classList.toggle('on', b.dataset.stab === this.shrineTab);
    for (const k of ['level', 'talents', 'rebirth', 'craft']) this.$('.pane-' + k).hidden = k !== this.shrineTab;
    if (this.shrineTab === 'craft') this._renderCraft();
    if (this.shrineTab === 'talents') this._renderTalents();
    if (this.shrineTab === 'rebirth') this._renderRebirth();
    const s = g.state.stats;
    const lv = levelOf(s);
    const cost = levelCost(lv);
    this.$('.lv').textContent = lv;
    const j = g.state.journey ?? 1;
    this.$('.lv-journey').hidden = j < 2;
    this.$('.lv-j').textContent = j;
    this.$('.lv-ash').textContent = g.state.ash;
    this.$('.lv-cost').textContent = cost;
    const box = this.$('.pane-level .stats');
    box.innerHTML = STATS.map(([key, label, what]) => `
      <div class="stat">
        <div><b>${label}</b><span>${what}</span></div>
        <span class="stat-v">${s[key]}</span>
        <button class="btn small" data-stat="${key}" ${g.state.ash < cost ? 'disabled' : ''} aria-label="Raise ${label}">+1</button>
      </div>`).join('');
    box.querySelectorAll('button[data-stat]').forEach((b) => b.addEventListener('click', () => g.levelUp(b.dataset.stat)));
  }

  // Craft: recipes from gathered materials, the flask (tears, focus split) and infusing the weapon in hand.
  _renderCraft() {
    const g = this.game, st = g.state, inv = st.inventory, c = g.crafting;
    const need = (n) => Object.entries(n).map(([m, k]) => `<span class="${(inv[m] ?? 0) >= k ? '' : 'short'}">${ITEMS[m]?.name ?? m} ${inv[m] ?? 0}/${k}</span>`).join('');
    const mats = Object.keys(MATERIALS).filter((m) => inv[m] > 0).map((m) => `<span>${MATERIALS[m].name} <b>${inv[m]}</b></span>`).join('') || '<span class="empty">None yet. Gather them near shrines and along the roads.</span>';
    const w = WEAPONS[st.gear.right], infNow = st.infusions?.[st.gear.right];
    const p = g.player, split = st.focusSplit ?? 0;
    this.$('.pane-craft').innerHTML = `
      <div class="craft-mats"><span class="cr-k">Materials</span>${mats}</div>
      <div class="craft-flask">
        <div><b>Flask</b> <span>+${st.tears ?? 0}/${TEAR_MAX} · heals ${Math.round(tearMult(st.tears) * 100)}% · Lantern Tears ${inv.lantern_tear ?? 0}</span></div>
        <button class="btn small" id="btn-tear" ${(inv.lantern_tear ?? 0) < 1 || (st.tears ?? 0) >= TEAR_MAX ? 'disabled' : ''}>Pour in a tear</button>
        <div class="split"><span>Focus flasks</span>${Array.from({ length: st.flasksMax }, (_, i) => `<button class="chip${i === split ? ' on' : ''}" data-split="${i}">${i}</button>`).join('')}<span class="muted">${p.flasksMax} health · ${p.focusFlasksMax} focus</span></div>
      </div>
      <div class="craft-list">${RECIPES.map((r) => {
        const it = CONSUMABLES[r.id] ?? ITEMS[r.id];
        return `<button class="craft-row" data-craft="${r.id}" ${c.canCraft(r) ? '' : 'disabled'}>
          <span class="eq-item-head"><b>${it.name}${r.makes > 1 ? ` ×${r.makes}` : ''}</b><span>Have ${inv[r.id] ?? 0}</span></span>
          <span class="craft-need">${need(r.needs)}</span><span class="eq-desc">${it.desc}</span></button>`;
      }).join('')}</div>
      <h3 class="craft-h">Infuse ${w.name}${infNow ? ` <span>(now ${INFUSIONS[infNow].name})</span>` : ''}</h3>
      ${w.legendary ? '<p class="empty">A legendary weapon cannot be infused.</p>' : `<div class="craft-list">${Object.entries(INFUSIONS).map(([k, f]) => `
        <button class="craft-row" data-infuse="${k}" ${k === infNow || st.ash < f.ash || !Object.entries(f.needs).every(([m, n]) => (inv[m] ?? 0) >= n) ? 'disabled' : ''}>
          <span class="eq-item-head"><b>${f.name}</b><span>${k === infNow ? 'Current' : `${f.ash} ash`}</span></span>
          <span class="craft-need">${need(f.needs)}</span><span class="eq-desc">${f.desc}</span></button>`).join('')}</div>`}`;
  }

  // Talents: three branches of five, each step needing the one above it. A point every three levels.
  _renderTalents() {
    const g = this.game, taken = g.state.talents ?? [], free = g.talentPointsFree();
    const branches = {};
    for (const [id, t] of Object.entries(TALENTS)) (branches[t.branch] ??= []).push([id, t]);
    this.$('.pane-talents').innerHTML = `
      <p class="tal-head">Talent points <b>${Math.max(0, free)}</b> <span>One for every three levels (next at level ${(Math.floor(levelOf(g.state.stats) / 3) + 1) * 3}).</span></p>
      <div class="tal-tree">${Object.entries(branches).map(([name, list]) => `
        <div class="tal-branch"><h3>${name}</h3>${list.map(([id, t]) => {
          const has = taken.includes(id), ok = !t.needs || taken.includes(t.needs);
          return `<button class="tal${has ? ' has' : ok ? ' ready' : ''}" data-talent="${id}" ${has || !ok || free < 1 ? 'disabled' : ''}><b>${t.name}</b><span>${t.desc}</span></button>`;
        }).join('')}</div>`).join('')}</div>`;
  }

  // Rebirth: lay every point out again from the class's start. The first one is free.
  _renderRebirth() {
    const g = this.game, st = g.state;
    const base = CLASSES[st.cls]?.stats ?? Object.fromEntries(STATS.map(([k]) => [k, 10]));
    if (!this.respecDraft) {
      const free = STATS.reduce((n, [k]) => n + (st.stats[k] ?? 10) - base[k], 0);
      this.respecDraft = { base, stats: { ...base }, free };
    }
    const d = this.respecDraft, cost = g.respecCost();
    this.$('.pane-rebirth').innerHTML = `
      <p class="tal-head">Points to place <b>${d.free}</b> <span>${cost ? `Costs ${cost} ash.` : 'Your first rebirth is free.'} Talents are refunded too.</span></p>
      <div class="stats">${STATS.map(([k, label, what]) => `
        <div class="stat"><div><b>${label}</b><span>${what}</span></div>
          <button class="btn small" data-rs="${k}:-1" ${d.stats[k] <= d.base[k] ? 'disabled' : ''} aria-label="Lower ${label}">−</button>
          <span class="stat-v">${d.stats[k]}</span>
          <button class="btn small" data-rs="${k}:1" ${d.free < 1 ? 'disabled' : ''} aria-label="Raise ${label}">+</button></div>`).join('')}</div>
      <div class="rs-actions"><button class="btn" id="rs-reset">Start over</button><button class="btn primary" id="rs-confirm" ${d.free || st.ash < cost ? 'disabled' : ''}>Be reborn</button></div>`;
  }

  // ---------- dialogue ----------

  // Lines type out a letter at a time with a little voice-blip, pitched by who is speaking.
  openDialogue(name, lines, onEnd) {
    let h = 0;
    for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 997;
    this.dlg = { lines, i: 0, onEnd, shown: 0, pitch: 160 + (h % 9) * 28, blipT: 0 };
    this.el.dlg.hidden = false;
    this.el.dlgName.textContent = name;
    this.el.dlgText.textContent = '';
  }

  _typeDialogue(dt) {
    const d = this.dlg;
    if (!d) return;
    const line = d.lines[d.i];
    if (d.shown >= line.length) return;
    const before = Math.floor(d.shown);
    d.shown = Math.min(line.length, d.shown + dt * 60);
    const now = Math.floor(d.shown);
    if (now === before) return;
    this.el.dlgText.textContent = line.slice(0, now);
    if ((d.blipT -= now - before) <= 0 && /\w/.test(line[now - 1] ?? '')) {
      d.blipT = 3;
      this.game.audio.blip?.(d.pitch * (0.9 + Math.random() * 0.25));
    }
  }

  advanceDialogue() {
    const d = this.dlg;
    if (!d) return;
    // A press while the line is still typing finishes it first.
    if (d.shown < d.lines[d.i].length) {
      d.shown = d.lines[d.i].length;
      this.el.dlgText.textContent = d.lines[d.i];
      return;
    }
    d.i++;
    d.shown = 0;
    if (d.i >= d.lines.length) {
      this.el.dlg.hidden = true;
      this.dlg = null;
      d.onEnd?.();
      return;
    }
    this.el.dlgText.textContent = '';
    this.game.audio.play('ui');
  }

  // ---------- transient ----------

  setPrompt(text) {
    if (text === this.promptText) return;
    this.promptText = text;
    this.el.prompt.hidden = !text;
    if (text) this.el.prompt.innerHTML = `<kbd>${GLYPHS.interact[this.padMode ? 1 : 0]}</kbd> ${text}`;
  }

  toast(text, kind = '') {
    if (!text) return;
    const t = document.createElement('div');
    t.className = 'toast ' + kind;
    t.textContent = text;
    this.el.toasts.appendChild(t);
    while (this.el.toasts.children.length > 4) this.el.toasts.firstChild.remove();
    setTimeout(() => t.classList.add('out'), 4200);
    setTimeout(() => t.remove(), 5000);
  }

  // kind: area | kindle | death | victory
  banner(text, sub = '', kind = 'area', ms = 3600) {
    const b = this.el.banner;
    clearTimeout(this.bannerTimer);
    b.hidden = false;
    b.className = 'banner';
    void b.offsetWidth; // restart the CSS animation
    b.className = `banner ${kind}`;
    b.style.setProperty('--dur', `${ms}ms`);
    this.el.bannerText.textContent = text;
    this.el.bannerSub.textContent = sub;
    this.bannerTimer = setTimeout(() => { b.hidden = true; }, ms);
  }

  clearBanner() {
    clearTimeout(this.bannerTimer);
    this.el.banner.hidden = true;
  }

  // Cinematic bars for cutscenes; the rest of the HUD fades while they're up.
  setLetterbox(on) {
    if (!this.letterbox) {
      this.letterbox = document.createElement('div');
      this.letterbox.className = 'letterbox';
      this.letterbox.innerHTML = '<div class="lb-top"></div><div class="lb-bottom"></div>';
      this.root.appendChild(this.letterbox);
    }
    this.letterbox.classList.toggle('on', on);
    this.root.classList.toggle('cinematic', on);
  }

  setBoss(name) {
    this.el.boss.hidden = !name;
    if (name) {
      this.el.bossName.textContent = name;
      this.bossLagV = 1;
    }
  }

  // ---------- per frame ----------

  update(dt) {
    const g = this.game;
    this._typeDialogue(dt);
    if (g.mode !== 'playing') {
      this.enemyBars?.clear();
      return;
    }
    if (!this.enemyBars) this.enemyBars = new EnemyBars(this.root, g);
    this.enemyBars.update(dt);
    const p = g.player;
    const e = this.el;

    e.hpBar.style.width = `min(${p.maxHp * 2.3}px, 52vw)`;
    e.stBar.style.width = `min(${p.maxStamina * 2.3}px, 52vw)`;
    e.foBar.style.width = `min(${p.maxFocus * 2.3}px, 52vw)`;
    e.foFill.style.transform = `scaleX(${Math.max(0, p.focus / p.maxFocus)})`;
    const hpF = p.hp / p.maxHp;
    if (hpF < this.lastHp) this.lagHold = 0.7;
    this.lastHp = hpF;
    if ((this.lagHold -= dt) <= 0) this.hpLag = Math.max(hpF, this.hpLag - dt * 0.5);
    if (this.hpLag < hpF) this.hpLag = hpF;
    e.hpFill.style.transform = `scaleX(${hpF})`;
    e.hpLag.style.transform = `scaleX(${this.hpLag})`;
    e.stFill.style.transform = `scaleX(${Math.max(0, p.stamina / p.maxStamina)})`;
    // Frostbite: the buildup while it fills, then the time left frostbitten (glowing).
    const fr = p.frostbite > 0 ? p.frostbite / 6 : p.frost / 100;
    if (e.frBar.hidden !== !(fr > 0.005)) e.frBar.hidden = !(fr > 0.005);
    if (fr > 0.005) {
      e.frFill.style.transform = `scaleX(${Math.min(1, fr)})`;
      e.frBar.classList.toggle('bitten', p.frostbite > 0);
    }
    // Fire and poison work the same way.
    for (const [bar, fill, v, on, full] of [[e.buBar, e.buFill, p.burn, p.burning, 5], [e.poBar, e.poFill, p.poison, p.poisoned, 14]]) {
      const f = on > 0 ? on / full : v / 100;
      if (bar.hidden !== !(f > 0.005)) bar.hidden = !(f > 0.005);
      if (f > 0.005) {
        fill.style.transform = `scaleX(${Math.min(1, f)})`;
        bar.classList.toggle('bitten', on > 0);
      }
    }
    e.stBar.classList.toggle('winded', !!p.winded);
    e.stBar.classList.toggle('guarding', p.state === 'guard');
    e.flaskN.textContent = p.flasks;
    e.flask.classList.toggle('empty', p.flasks === 0);

    const ash = g.state.ash;
    if (this.ashShown !== ash) {
      const diff = ash - this.ashShown;
      this.ashShown = Math.abs(diff) < 2 ? ash : Math.round(this.ashShown + diff * Math.min(1, dt * 8));
      e.ashN.textContent = this.ashShown;
    }

    if ((this.trackerT -= dt) <= 0) {
      this.trackerT = 0.25;
      const list = g.quests.tracked();
      const key = JSON.stringify(list);
      if (key !== this.trackerKey) {
        this.trackerKey = key;
        e.tracker.innerHTML = list.map((q) => `<div class="tq${q.main ? ' main' : ''}"><b>${q.title}</b><span>${q.text}</span></div>`).join('');
      }
    }

    this._gear();
    this._compass();
    this._boss(dt);
    this._lock();

    const wantsHint = !g.input.locked && !g.input.lockFailed && !g.input.usingPad && (!g.modal || g.modal === 'dialogue' || g.modal === 'journal');
    if (e.hint.hidden === wantsHint) e.hint.hidden = !wantsHint;
    if (g.input.lockFailed && !this.lockNoted) {
      this.lockNoted = true;
      this.toast('Mouse capture is not available here. Turn the camera with the arrow keys.');
    }

    this._perf(dt);
  }

  // Performance overlay, under the bars so it never covers them. Updates twice a second; the
  // renderer's counters describe the last rendered frame.
  _perf(dt) {
    const e = this.el.perf;
    if (!this.perf) {
      if (!e.hidden) e.hidden = true;
      return;
    }
    this.frames++;
    if ((this.fpsT += dt) < 0.5 && !e.hidden) return;
    const g = this.game, p = g.player.pos, r = g.renderer.info.render;
    const fps = this.fpsT > 0 ? Math.round(this.frames / this.fpsT) : 0;
    e.hidden = false;
    e.textContent = `${fps} fps · ${r.calls} calls · ${(r.triangles / 1000).toFixed(0)}k tris\n`
      + `${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)}${g.zone ? ' · ' + g.zone : ''}${g.timeScale !== 1 ? ` · ${g.timeScale}x` : ''}`;
    this.frames = 0;
    this.fpsT = 0;
  }

  _abilityEls(root) {
    return { root, name: root.querySelector('.gear-ab-name'), cost: root.querySelector('.gear-ab-cost'), cd: root.querySelector('.gear-cd'), state: '' };
  }

  // Low focus: the focus bar blinks once (an art or rite was refused).
  flashFocus() {
    const b = this.el.foBar;
    b.classList.remove('flash');
    void b.offsetWidth;
    b.classList.add('flash');
  }

  // Bottom-left gear widget. Names only change on equip; the art and rite rows track ready, cooling
  // (a draining sweep) and short on focus. DOM writes happen only when something visible changes.
  _gear() {
    const p = this.game.player;
    const lvl = this.game.state.upgrades?.[p.weaponId] ?? 0;
    const key = `${p.weaponId}|${p.shieldId}|${p.offhandId}|${p.twoHanding}|${p.art?.name}|${p.riteId}|${lvl}|${p.weapon.bow ? p.arrowKind() + (this.game.state.inventory[p.arrowKind()] ?? '') : ''}`;
    if (key !== this.gearKey) {
      this.gearKey = key;
      this.el.gearR.textContent = levelName(p.weapon.name, lvl);
      this.el.gearL.textContent = p.weapon.hands > 1 || p.twoHanding ? 'Both hands' : p.shield ? p.shield.name : p.offhand ? p.offhand.name : 'Nothing';
      const set = (ab, def) => {
        ab.name.textContent = def ? def.name : 'No rite';
        ab.cost.textContent = def ? `${def.focus}` : '';
        ab.cost.title = def ? `${def.focus} focus` : '';
      };
      set(this.el.art, p.weapon.bow ? { name: `${ARROWS[p.arrowKind()].name}${p.arrowKind() === 'arrow' ? '' : ` ×${this.game.state.inventory[p.arrowKind()]}`}`, focus: '' } : p.art);
      set(this.el.rite, p.rite);
    }
    const show = (ab, def, cd) => {
      const state = !def ? 'none' : cd > 0 ? 'cool' : p.focus < def.focus ? 'low' : 'ready';
      if (state !== ab.state) {
        ab.state = state;
        ab.root.dataset.state = state;
      }
      const f = state === 'cool' ? Math.round((cd / def.cooldown) * 40) / 40 : 0;
      if (f !== ab.f) {
        ab.f = f;
        ab.cd.style.transform = `scaleX(${f})`;
      }
    };
    show(this.el.art, p.art, p.artCd);
    show(this.el.rite, p.rite, p.riteCd);
    // The belt: the selected consumable and how many are left.
    const c = this.game.crafting;
    if (c) {
      const id = c.current(), n = id ? c.count(id) : 0;
      const bk = `${id}|${n}|${p.focusFlasks}`;
      if (bk !== this.beltKey) {
        this.beltKey = bk;
        const el = this.$('.gear-ab.belt');
        el.dataset.state = id ? 'ready' : 'none';
        el.querySelector('.gear-ab-name').textContent = id ? c.nameOf(id) : 'Belt empty';
        el.querySelector('.belt-n').textContent = id ? `×${n}` : '';
      }
    }
  }

  _compass() {
    const g = this.game;
    const heading = -g.cam.yaw;
    const place = (e, bearing) => {
      const rel = wrapAngle(bearing - heading);
      const vis = Math.abs(rel) < Math.PI / 2;
      e.style.opacity = vis ? String(1 - Math.abs(rel) / (Math.PI / 2) * 0.6) : '0';
      e.style.left = `${50 + (rel / (Math.PI / 2)) * 50}%`;
    };
    for (const c of this.cardinals) place(c.e, c.b);
    const p = g.player.pos;
    const marks = g.quests.markers();
    for (const s of g.world.shrines.values()) if (s.lit) marks.push({ x: s.x, z: s.z, shrine: true, label: s.name });
    const wp = g.state?.waypoint;
    if (wp) marks.push({ x: wp.x, z: wp.z, waypoint: true, label: 'Your waypoint' });
    for (const pg of g.pings ?? []) marks.push({ x: pg.x, z: pg.z, friend: pg.color, label: pg.label });
    // Other players, in their own cloak colour.
    for (const gh of g.net?.ghosts.values() ?? []) {
      if (gh.model.root.visible) marks.push({ x: gh.model.root.position.x, z: gh.model.root.position.z, friend: gh.cloak, label: gh.name });
    }
    while (this.pins.length < marks.length) {
      const e = document.createElement('span');
      this.el.compass.appendChild(e);
      this.pins.push(e);
    }
    this.pins.forEach((e, i) => {
      const m = marks[i];
      if (!m) { e.style.opacity = '0'; return; }
      e.className = 'pin' + (m.main ? ' main' : '') + (m.shrine ? ' shrine' : '') + (m.waypoint ? ' waypoint' : '') + (m.friend !== undefined ? ' friend' : '');
      e.style.background = m.friend !== undefined ? `#${m.friend.toString(16).padStart(6, '0')}` : '';
      e.title = m.label;
      const d = Math.hypot(m.x - p.x, m.z - p.z);
      e.dataset.dist = d < 15 ? '' : `${Math.round(d)}m`;
      place(e, Math.atan2(m.x - p.x, -(m.z - p.z)));
    });
  }

  _boss(dt) {
    const b = this.game.activeBoss ?? this.game.boss;
    if (this.el.boss.hidden) return;
    const f = Math.max(0, b.hp / b.maxHp);
    this.bossLagV = Math.max(f, this.bossLagV - dt * (b.recentT > 0 ? 0 : 0.35));
    this.el.bossFill.style.transform = `scaleX(${f})`;
    this.el.bossLag.style.transform = `scaleX(${this.bossLagV})`;
    this.el.bossDmg.textContent = b.recentT > 0 ? Math.round(b.recentDmg) : '';
    this.el.boss.classList.toggle('phase2', b.phase === 2);
  }

  // Lock reticle (red while the locked foe is reeling and open to a riposte) and the riposte hint.
  _lock() {
    const g = this.game;
    const t = g.lockTarget;
    const foe = g.player.riposteCandidate;
    this._pin(this.el.lock, t, 0);
    if (t) this.el.lock.classList.toggle('open', t.isOpen());
    this._pin(this.el.riposte, foe, -0.9);
  }

  // Shows `el` over an actor's lock point (lowered by `dy` metres), or hides it.
  _pin(el, actor, dy) {
    if (!actor) {
      if (!el.hidden) el.hidden = true;
      return;
    }
    actor.lockPoint(tmp);
    tmp.y += dy;
    tmp.project(this.game.camera);
    const vis = tmp.z < 1;
    if (el.hidden === vis) el.hidden = !vis;
    if (vis) el.style.transform = `translate(${((tmp.x + 1) / 2) * innerWidth}px, ${((1 - tmp.y) / 2) * innerHeight}px)`;
  }
}
