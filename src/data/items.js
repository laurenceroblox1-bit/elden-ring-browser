// Key items. Add consumables, weapons and armour here later; the inventory is a simple id -> count map.
import { CONSUMABLES, MATERIALS } from './consumables.js';

export const ITEMS = {
  lantern_tear: { name: 'Lantern Tear', desc: 'A drop of light that does not fall. Rest at a shrine and pour it into your flask (Craft): the flask heals more.' },
  bone_whistle: {
    name: 'Bone Whistle',
    desc: "Brannoc's whistle, carved from the horn of a mare long dead. Her spirit still answers it.",
  },
  locket: {
    name: "Ilse's Locket",
    desc: 'A blackened silver locket. Inside, a pressed sprig of sunmoss and a child\'s lock of hair.',
  },
  brannoc_letter: {
    name: "Brannoc's Letter",
    desc: 'Folded twice and sealed with candle wax. Addressed in a careful, unpractised hand: "For the Sister at the lake."',
  },
  brothers_lantern: { name: "Eskil's Lantern", desc: 'A small brass lantern with a dented hood, cold as the steps it lay on. Ormund the Ice-Cutter wants it back.' },
  bell_shard: {
    name: 'Shard of the Chapel Bell',
    desc: 'A curved piece of old bronze, still faintly warm. When you hold it to your ear you hear a note that never ends.',
  },
  warden_bell: {
    name: "Warden's Bell",
    desc: 'The small bronze bell Odran wore at his throat. It rings without being touched.',
  },
  smithing_stone: {
    name: 'Smithing Stone',
    desc: 'A heavy lump of dark ore shot through with a vein of light. Hessa, the smith of the Sunken Forge, can work it into a weapon to make it bite harder.',
  },
  drowned_bell: {
    name: "Saltmarrow's Bell",
    desc: 'A small bronze ship\'s bell crusted with barnacles. It rang in Saltmarrow\'s harbour every evening for two hundred years, until the night it didn\'t.',
  },
  glowcap_spore: {
    name: 'Heartcap Spore',
    desc: 'A spore the size of a plum that glows from inside, taken from the Heartcap. Murk says it will grow into something better, given time and a little gratitude.',
  },
  prism_lamp: {
    name: "Pell's Prism-Lamp",
    desc: 'A miner\'s lamp with a cut crystal in place of glass. Lit, it throws every colour there is across the walls. Pell\'s crew carried it up to the Singing Spires and left it there.',
  },
  sun_disc: {
    name: 'Caravan Sun-Disc',
    desc: 'A hand-sized disc of beaten gold with a sun stamped on it: the token the caravan carried to show it traded under the Sanctum\'s protection. Tamsin\'s family\'s mark is scratched on the back.',
  },
};

// Consumables and crafting materials count in the same inventory, so they have names here too.
for (const [id, c] of Object.entries(CONSUMABLES)) ITEMS[id] = { name: c.name, desc: c.desc, consumable: true };
for (const [id, m] of Object.entries(MATERIALS)) ITEMS[id] = { name: m.name, desc: m.desc, material: true };
