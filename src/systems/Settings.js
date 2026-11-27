// Player settings, kept as a preference (they outlive saves and save slots): look sensitivity, invert
// Y, field of view, the four volume buses, screen shake, difficulty, accessibility options, tutorial
// hints and key bindings. apply() pushes them into the camera, audio, HUD and input.
import { Save } from './Save.js';
import { BINDINGS } from '../core/Input.js';

export const DEFAULTS = {
  sens: 1, padSens: 1, invertY: false, fov: 60,
  master: 1, music: 1, sfx: 1, amb: 1, shake: 1,
  difficulty: 'normal', bigText: false, cbTells: false, assist: false, tutorial: true,
  keys: {},
};

// Story: you hit harder and foes hit softer. Hard: the other way. (Multipliers on damage dealt.)
export const DIFFICULTY = {
  story: { label: 'Story', you: 1.45, foes: 0.5 },
  normal: { label: 'Normal', you: 1, foes: 1 },
  hard: { label: 'Hard', you: 0.8, foes: 1.35 },
};

// Keyboard actions that can be rebound, with labels. Gamepad buttons stay as they are.
export const REBINDABLE = [
  ['forward', 'Move forward'], ['back', 'Move back'], ['left', 'Move left'], ['right', 'Move right'],
  ['sprint', 'Sprint'], ['roll', 'Roll'], ['jump', 'Jump'], ['heavy', 'Heavy attack'], ['art', 'Weapon art'],
  ['rite', 'Cast rite'], ['lockOn', 'Lock on'], ['flask', 'Flask'], ['interact', 'Interact'], ['whistle', 'Call Wisp'],
  ['journal', 'Journal'], ['equipment', 'Equipment'], ['map', 'Map'], ['multiplayer', 'Multiplayer'], ['ping', 'Mark'],
  ['photo', 'Photo mode'], ['quick', 'Quick item'], ['wheel', 'Emote wheel'],
];

// The bindings as the game shipped them, so a rebind can be undone.
const ORIGINAL = Object.fromEntries(Object.entries(BINDINGS).map(([k, v]) => [k, [...v]]));
const isPad = (c) => c.startsWith('Pad');
const isMouse = (c) => c.startsWith('Mouse') || c.startsWith('Touch');

export class Settings {
  constructor(game) {
    this.game = game;
    this.v = { ...DEFAULTS, ...(Save.pref('settings') ?? {}) };
    this.v.keys = { ...(this.v.keys ?? {}) };
  }

  get(k) { return this.v[k]; }

  set(k, val) {
    this.v[k] = val;
    this.save();
    this.apply();
  }

  save() { Save.pref('settings', this.v); }

  // The keyboard key for an action now (the first non-pad, non-mouse code).
  keyFor(action) {
    return (BINDINGS[action] ?? []).find((c) => !isPad(c)) ?? '';
  }

  rebind(action, code) {
    // A key can only do one thing: take it off any other action first.
    for (const [a, c] of Object.entries(this.v.keys)) if (c === code && a !== action) delete this.v.keys[a];
    this.v.keys[action] = code;
    this.save();
    this.apply();
  }

  resetKeys() {
    this.v.keys = {};
    this.save();
    this.apply();
  }

  reset() {
    this.v = { ...DEFAULTS, keys: {} };
    this.save();
    this.apply();
  }

  apply() {
    const g = this.game, v = this.v;
    const cam = g.cam;
    if (cam) {
      cam.sens = 0.0024 * v.sens;
      cam.padYaw = 2.8 * v.padSens;
      cam.padPitch = 1.6 * v.padSens;
      cam.invertY = v.invertY;
      cam.fov = v.fov;
      cam.shakeScale = v.shake;
    }
    g.audio?.setVolumes?.({ master: v.master, music: v.music, sfx: v.sfx, amb: v.amb });
    g.hud?.root.classList.toggle('big-text', !!v.bigText);
    // Keys: start from the shipped bindings, then put each rebound key in place of the keyboard one.
    for (const [a, codes] of Object.entries(ORIGINAL)) BINDINGS[a] = [...codes];
    for (const [a, code] of Object.entries(v.keys)) {
      if (!BINDINGS[a]) continue;
      const keep = BINDINGS[a].filter((c) => isPad(c) || isMouse(c) || c === 'PadSprint');
      // Rebinding also takes the key away from every other action that had it by default.
      for (const [b, codes] of Object.entries(BINDINGS)) if (b !== a) BINDINGS[b] = codes.filter((c) => c !== code);
      BINDINGS[a] = [code, ...keep];
    }
  }

  get diff() { return DIFFICULTY[this.v.difficulty] ?? DIFFICULTY.normal; }
}
