// The credits: a slow scroll of the game's places, people and great foes over a dark screen. From the
// ending card, or the title screen. Any key, click or button skips.
const PARTS = [
  ['Ashen Vale', ['A soulslike in the browser']],
  ['Created by', ['Laurence']],
  ['Built with', ['Claude', 'three.js']],
  ['The great foes', ['Odran, the Bell-Warden', 'Vharra, Mother of the Mire', 'Grimhorn', 'Saelith, the Winter Lantern', 'Ashmaw, the Cinder Drake', 'Captain Morrow, the Drowned', 'Sylvara, the Bloom Witch', 'Solkar, the Sun Scarab', 'Vaelor, the Storm Herald', 'Hornwood, the Antlered King', 'Corundel, the Glass Colossus', 'Vesperine, the Ossuary Queen', 'Sir Corvel, the Ashen Rider', 'Lumora, Mother of Moths', 'The Bell-Ringer']],
  ['The people of the Vale', ['Brannoc, stablemaster', 'Sister Ilse', 'Ormund, ice-cutter', 'Hessa, smith', 'Old Wenna', 'Murk the Myconid', 'Tamsin, trader', 'Brother Aldous', 'Edda, huntress', 'Pell, glass-cutter', 'Dorn, gravedigger', 'and Wisp']],
  ['The lands', ['The Vale and the Ashen Fen', 'Castle Dunmarrow and the Undercroft', 'The Rimewold', 'The Cinderfall Wastes', 'The Drowned Coast', 'The Glowcap Hollows', 'The Gilded Dunes', 'The Stormspire Heights', 'The Amberwood', 'The Shardlands', 'The Hollow Bell']],
  ['Every model, sound and song', ['made from code, no files']],
  ['', ['Thank you for playing.']],
];

export class Credits {
  constructor(hudRoot, game) {
    this.game = game;
    const el = document.createElement('section');
    el.className = 'screen credits-screen';
    el.hidden = true;
    el.innerHTML = `<div class="credits-roll">${PARTS.map(([h, lines]) => `<div class="cr-part">${h ? `<h3>${h}</h3>` : ''}${lines.map((l) => `<p>${l}</p>`).join('')}</div>`).join('')}</div><p class="cr-skip">Any key to close</p>`;
    hudRoot.appendChild(el);
    this.root = el;
    this.roll = el.querySelector('.credits-roll');
    const close = () => this.hide();
    el.addEventListener('click', close);
    addEventListener('keydown', () => { if (!this.root.hidden && performance.now() - this.opened > 600) close(); });
  }

  show() {
    this.root.hidden = false;
    this.opened = performance.now();
    this.roll.style.animation = 'none';
    void this.roll.offsetWidth;
    this.roll.style.animation = '';
    this.game.audio.setMusic?.(true, 'bell');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.hide(), 62000);
  }

  hide() {
    if (this.root.hidden) return;
    this.root.hidden = true;
    clearTimeout(this.timer);
    if (!this.game.fieldBoss) this.game.audio.setMusic?.(false);
  }
}
