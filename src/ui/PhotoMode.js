// Photo mode (O): the world freezes, the HUD hides, and the camera is yours. Mouse (or right stick)
// orbits, W A S D slides the camera's target, R and F raise and lower it, the wheel zooms, Z and X roll.
// C cycles a colour filter, H hides the hints, Enter saves a picture, O or Esc leaves.
import * as THREE from '../lib/three.js';
import { clamp } from '../core/math.js';

const FILTERS = [
  ['None', ''], ['Warm', 'sepia(0.25) saturate(1.2) contrast(1.05)'], ['Black and white', 'grayscale(1) contrast(1.15)'],
  ['Old photograph', 'sepia(0.85) contrast(1.1) brightness(0.95)'], ['Vivid', 'saturate(1.6) contrast(1.1)'], ['Night', 'hue-rotate(190deg) saturate(0.6) brightness(0.8)'],
];

export class PhotoMode {
  constructor(hudRoot, game) {
    this.game = game;
    const el = document.createElement('section');
    el.className = 'photo-hint';
    el.hidden = true;
    el.innerHTML = `<b>Photo mode</b><span>Mouse: orbit · W A S D: move · R / F: up, down · Wheel: zoom · Z / X: tilt</span>
      <span>C: filter (<i class="ph-filter">None</i>) · H: hide this · Enter: save picture · O / Esc: leave</span>`;
    hudRoot.appendChild(el);
    this.hint = el;
    this.filter = 0;
    this.target = new THREE.Vector3();
  }

  get on() { return this.game.modal === 'photo'; }

  enter() {
    const g = this.game;
    if (g.mode !== 'playing' || g.modal) return;
    g.modal = 'photo';
    const p = g.player.pos;
    this.target.set(p.x, p.y + 1.4, p.z);
    this.yaw = g.cam.yaw;
    this.pitch = g.cam.pitch;
    this.dist = 4.5;
    this.roll = 0;
    this.fov = g.camera.fov;
    g.hud.setVisible(false);
    g.hud.setPrompt(null);
    this.hint.hidden = false;
    g.audio.play('ui');
  }

  exit() {
    const g = this.game;
    g.modal = null;
    g.hud.setVisible(true);
    this.hint.hidden = true;
    g.renderer.domElement.style.filter = '';
    g.camera.fov = this.fov;
    g.camera.up.set(0, 1, 0);
    g.camera.updateProjectionMatrix();
    g.audio.play('ui');
  }

  update(dt) {
    const g = this.game, i = g.input;
    if (i.pressed('photo') || i.pressed('pause') || i.pressed('back')) return this.exit();
    // Orbit.
    this.yaw -= i.mdx * 0.003 + i.look.x * 2.2 * dt;
    this.pitch = clamp(this.pitch + i.mdy * 0.003 + i.look.y * 1.4 * dt, -1.2, 1.45);
    // Slide the target along the ground, relative to where the camera looks.
    const ax = i.axis();
    const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw);
    const sp = 6 * dt;
    this.target.x += (fx * ax.y - fz * ax.x) * sp;
    this.target.z += (fz * ax.y + fx * ax.x) * sp;
    // Keep it near you: a photo, not a free flight across the world.
    const p = g.player.pos, off = Math.hypot(this.target.x - p.x, this.target.z - p.z);
    if (off > 25) { this.target.x = p.x + (this.target.x - p.x) * 25 / off; this.target.z = p.z + (this.target.z - p.z) * 25 / off; }
    if (i.down.has('KeyR')) this.target.y += sp;
    if (i.down.has('KeyF')) this.target.y -= sp;
    this.target.y = Math.max(this.target.y, g.world.getHeight(this.target.x, this.target.z) + 0.2);
    if (i.down.has('KeyZ')) this.roll -= dt * 0.6;
    if (i.down.has('KeyX')) this.roll += dt * 0.6;
    if (i.wheel) this.dist = clamp(this.dist + i.wheel * 0.5, 1, 18);
    if (i.justDown.has('KeyC')) {
      this.filter = (this.filter + 1) % FILTERS.length;
      g.renderer.domElement.style.filter = FILTERS[this.filter][1];
      this.hint.querySelector('.ph-filter').textContent = FILTERS[this.filter][0];
    }
    if (i.justDown.has('KeyH')) this.hint.classList.toggle('faded');
    // Place the camera.
    const cam = g.camera, cp = Math.cos(this.pitch);
    cam.position.set(this.target.x + Math.sin(this.yaw) * cp * this.dist, this.target.y + Math.sin(this.pitch) * this.dist, this.target.z + Math.cos(this.yaw) * cp * this.dist);
    cam.position.y = Math.max(cam.position.y, g.world.getHeight(cam.position.x, cam.position.z) + 0.3);
    cam.up.set(Math.sin(this.roll) * Math.cos(this.yaw), Math.cos(this.roll), -Math.sin(this.roll) * Math.sin(this.yaw));
    cam.lookAt(this.target);
    if (i.justDown.has('Enter') || i.justDown.has('NumpadEnter')) this.save();
  }

  // Render a frame and save it as a PNG, filter included.
  save() {
    const g = this.game, src = g.renderer.domElement;
    g.post.render(g.scene, g.camera);
    const c = document.createElement('canvas');
    c.width = src.width;
    c.height = src.height;
    const x = c.getContext('2d');
    x.filter = FILTERS[this.filter][1] || 'none';
    x.drawImage(src, 0, 0);
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = `ashen-vale-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.png`;
    a.click();
    g.hud.toast?.('Picture saved.');
    g.audio.play('pickup');
  }
}
