// The story of the Vale, told over the whole journey (systems/Story.js plays it):
//   - the prologue, when a new journey begins;
//   - the Ringer's dreams, at the next shrine you rest at after a turning point;
//   - the Tithe: six of the people of the Vale who, once their own stories are done and the great foe
//     that bound them is gone, give themselves for the rest. Each leaves a keepsake (a talisman) and a
//     memorial where they stood;
//   - the end, under the spire: a choice, and a third way if all six were given.
// Lines are [speaker, text]; a null speaker is narration.

export const PROLOGUE = [
  [null, 'Before the Vale had a name, there was the Ashfall: a grey sleep that came down out of the sky and did not lift. Whatever it settled on simply stopped. Fields. Rivers. Kings.'],
  [null, 'The monks of the eastern spire cast a bell to wake the world every morning, and while it rang the grey could not settle. But a bell that holds back the end of the world asks a price.'],
  [null, 'In every age someone climbed the spire, took the rope, and never came down. The Vale called them the Tithe, and sang their names at harvest.'],
  [null, 'Forty years ago the Ringer stopped asking. The Hollow Bell began to take its tithe from whoever stood nearest. The dead stopped staying dead. The great ones who kept the corners of the land turned strange and cruel.'],
  [null, 'You are the last tithe the bell called. You were meant to sleep beneath the grey like all the rest.'],
  [null, 'You woke instead.'],
  [null, 'Walk north.'],
];

// The Ringer speaks in your sleep at the next shrine after each of these.
export const DREAMS = [
  {
    id: 'gate', after: 'wardenDead', title: 'The voice under the bell',
    lines: [
      [null, 'You sleep beside the lantern, and in the sleep there is a bell, very far off, and under the bell a voice.'],
      ['The Ringer', 'So you are the one who would not lie down.'],
      ['The Ringer', 'Odran kept my gate for forty years. He never asked me why. He only rang his little bell and kept the dead asleep at their posts.'],
      ['The Ringer', 'Come, then. Walk. But know this: every step you take toward me, someone in this Vale will pay for.'],
    ],
  },
  {
    id: 'winter', after: 'saelithDead', title: 'What the winter was for',
    lines: [
      ['The Ringer', 'Saelith held the Rimewold in winter so that it would never feel the grey coming. Frozen things do not fear. That was her mercy.'],
      ['The Ringer', 'You have put out her lantern. The ice will come off the lake all at once now. Count what it costs when it does.'],
      [null, 'Somewhere far below, you hear ice groan.'],
    ],
  },
  {
    id: 'queen', after: 'vesperineDead', title: 'The first Tithe',
    lines: [
      ['The Ringer', 'Vesperine. Abbess of the watch, in the first winter of the Ashfall, when the monks first hung the bell. She gave it its first life: her own daughter, who climbed the spire because her mother could not.'],
      ['The Ringer', 'She went under the castle to keep the girl company, and stayed three hundred years. You have let her rest. I envy her.'],
    ],
  },
  {
    id: 'five', after: 'fiveGreat', title: 'The rope',
    lines: [
      ['The Ringer', 'The five are gone. Drake, captain, witch, scarab, abbot. The mist over the spire will lift for you now.'],
      ['The Ringer', 'I was twenty when I took the rope. I am two hundred and eleven. My hands are rope now, I think.'],
      ['The Ringer', 'Come up. Bring their names with you, the ones who paid for your road. I would like to hear them before the end.'],
    ],
  },
];

// The six who give themselves. `after`: the flag that frees them (their great foe gone); they wait
// until every quest they gave is done, then the next time you speak to them, they tell you.
export const SACRIFICES = {
  ilse: {
    name: 'Sister Ilse', after: 'motherDead', giver: 'Sister Ilse', keepsake: 'ilse_hymnal',
    lines: [
      ['Sister Ilse', 'You came back. Good. I wanted to say it to someone and not just the lake.'],
      ['Sister Ilse', 'Since the Warden fell, the dead at the Gate don\'t sleep. Odran kept them down with his bell. Nobody is keeping them now. They walk the road at night and they look so lost.'],
      ['Sister Ilse', 'I know the old burial hymns, the ones the sisters sang. I\'m going to sit at the Gate with a candle and sing them down. All of them. However long it takes.'],
      ['Sister Ilse', 'No, don\'t. You\'re needed further on. Take my hymnal; there\'s a pressed sprig of sunmoss in the back. It still smells of my mother\'s garden.'],
      [null, 'Sister Ilse walked to the Shattered Gate with a candle and did not come back. On still nights you can hear her there, singing, and the dead on the road lie down one by one.'],
    ],
    epitaph: 'A candle, a hymnal\'s shape pressed into the moss. Scratched into the stone: "ILSE. SHE SANG THEM HOME."',
  },
  brannoc: {
    name: 'Brannoc', after: 'corvelDead', giver: 'Brannoc', keepsake: 'brannoc_spurs',
    lines: [
      ['Brannoc', 'Sir Corvel. You put him down. I heard the hoofbeats stop from here.'],
      ['Brannoc', 'He was my captain. I held his horse the morning he rode out to meet the grey, forty years ago. Last thing he said to me was "keep her saddled, boy."'],
      ['Brannoc', 'Somebody ought to bring him home. His ashes, what\'s left. I\'m the only one who remembers which barrow is his.'],
      ['Brannoc', 'It\'s a long way for old legs. That\'s fine. Here, take my spurs. I won\'t be needing them, and Wisp always did like you better.'],
      [null, 'Brannoc went east on foot to bring his captain home. The road was long and he was very old. Dorn found him a week later, sitting by Sir Corvel\'s barrow with his hat in his lap, as if he were only resting.'],
    ],
    epitaph: 'A horseshoe nailed to a post, a bridle hung from it. "BRANNOC. HE KEPT HER SADDLED."',
  },
  ormund: {
    name: 'Ormund', after: 'saelithDead', giver: 'Ormund', keepsake: 'ormund_hook',
    lines: [
      ['Ormund', 'Hear that? The lake. All that winter coming off the mountain at once.'],
      ['Ormund', 'The old sluice under the dam is frozen solid. If it doesn\'t open, the whole lake comes down on the villages in one wave. Someone has to go in and break it from inside.'],
      ['Ormund', 'Forty years I\'ve cut ice. Eskil would laugh himself sick: his little brother, finally doing something useful with a pick.'],
      ['Ormund', 'Take my hook. Good steel, that. Don\'t let it rust.'],
      [null, 'Ormund went down into the dam with his pick and a lantern. An hour later the sluice opened with a sound like the world clearing its throat, and the lake came down gently, as lakes should. Ormund did not come up.'],
    ],
    epitaph: 'An ice-pick driven into the stone, its haft wrapped in a scarf. "ORMUND AND ESKIL. BROTHERS. THE ICE GAVE BACK THE ONE."',
  },
  hessa: {
    name: 'Hessa', after: 'ashmawDead', giver: 'Hessa', keepsake: 'hessa_ember',
    lines: [
      ['Hessa', 'Feel the anvil. Go on. It\'s going cold. The Old Fire\'s out, and when this anvil\'s cold, the Forge is done. Six hundred years, done.'],
      ['Hessa', 'Here\'s a secret my grandmother told me. A smith\'s fire is just a smith, given long enough. We put a bit of ourselves in every heat.'],
      ['Hessa', 'I\'ve a little left. Enough for the anvil to stay warm for whoever comes next. Enough for one last thing for you, too.'],
      ['Hessa', 'There. Hold it. That\'s me, that is. Don\'t waste it.'],
      [null, 'Hessa laid her hands on the anvil and it took her fire, and her. It has never been cold since. Whoever works at it says the hammer feels lighter than it should.'],
    ],
    epitaph: 'The anvil, glowing faintly in the dark. Stamped into its face, still warm: "HESSA. THE FORGE REMEMBERS."',
  },
  wenna: {
    name: 'Old Wenna', after: 'morrowDead', giver: 'Old Wenna', keepsake: 'wenna_chime',
    lines: [
      ['Old Wenna', 'The tide runs clean. Morrow\'s gone down where he belongs. Saltmarrow can sleep now.'],
      ['Old Wenna', 'Only they won\'t know it\'s over, will they? Nobody told them. The harbour bell rang every evening for two hundred years, and then one night it didn\'t.'],
      ['Old Wenna', 'Somebody should row out and ring the changes one last time, so they know they can rest. I\'m the last who knows the changes.'],
      ['Old Wenna', 'This was the bell\'s clapper-chime. Keep it. Ring it if you\'re ever lost at sea; somebody will hear.'],
      [null, 'At sunset Old Wenna rowed out to the drowned harbour and rang the changes, every one, slow and true. The boat drifted back on the morning tide, empty, the rope still swinging.'],
    ],
    epitaph: 'An oar standing upright in the sand, a bell-rope knotted around it. "WENNA. THE LAST TO RING SALTMARROW HOME."',
  },
  aldous: {
    name: 'Brother Aldous', after: 'vaelorDead', giver: 'Brother Aldous', keepsake: 'aldous_beads',
    lines: [
      ['Brother Aldous', 'The storm\'s broken. And now there\'s nothing up there but a mist, and the bell.'],
      ['Brother Aldous', 'The mist on the spire was made by our order, to keep the Ringer\'s stair closed until the right one came. When the five are gone it will lift, but only if a monk is there to pray it open. That was our vow.'],
      ['Brother Aldous', 'I\'m the last monk. So it\'s my vow now. I\'ll go up and pray. I don\'t think I\'ll come down; one doesn\'t, from that sort of prayer.'],
      ['Brother Aldous', 'My beads. Abbot Vaelor gave them to me when I was a boy. Wear them up the stair when it\'s time. I\'ll be listening for your step.'],
      [null, 'Brother Aldous climbed into the mist with his hands folded. When the mist lifted, there was a small cairn at the top of the stair, and his sandals beside it, set neatly together.'],
    ],
    epitaph: 'A pair of sandals, set neatly together, and a lantern that never gutters. "ALDOUS. HE KEPT THE VOW FOR ALL OF THEM."',
  },
};

// Their keepsakes: talismans (merged into data/armour.js TALISMANS).
export const KEEPSAKES = {
  ilse_hymnal: { name: "Ilse's Hymnal", weight: 0.3, mods: { heal: 0.15, hp: 30 }, desc: 'A small hymnal, swollen with lake damp. A pressed sprig of sunmoss in the back. Your flask heals more, and you are a little hardier.' },
  brannoc_spurs: { name: "Brannoc's Spurs", weight: 0.4, mods: { speed: 0.05, roll: 0.1 }, desc: 'Old iron spurs, polished by forty years of a thumb. You move quicker and roll lighter.' },
  ormund_hook: { name: "Ice-Cutter's Hook", weight: 1, mods: { frostRes: 0.3, stamina: 15 }, desc: 'Ormund\'s ice-hook. Good steel. Frost barely bites you, and you tire more slowly.' },
  hessa_ember: { name: "Hessa's Last Ember", weight: 0.5, mods: { dmg: 0.08, burnRes: 0.2 }, desc: 'A coal that is a little of Hessa. It never cools. Every blow lands harder, and fire is gentler with you.' },
  wenna_chime: { name: 'Saltmarrow Chime', weight: 0.3, mods: { ash: 0.12, poisonRes: 0.2 }, desc: 'The harbour bell\'s little chime. More ash finds its way to you, and the sea\'s sicknesses pass you by.' },
  aldous_beads: { name: "Aldous's Prayer Beads", weight: 0.2, mods: { rite: 0.12, focus: 15 }, desc: 'Worn wooden beads on a string. Your rites are stronger and your mind deeper.' },
};

// The end. After the Ringer falls, he speaks one last time, and you choose.
export const FINALE = [
  ['The Ringer', 'So. You came all the way.'],
  ['The Ringer', 'I was the Tithe before you. I took the rope and I rang, every morning, for a hundred and seventy years. Then I could not bear it any more, and I stopped asking anyone\'s leave. The bell took who it liked. That is my shame.'],
  ['The Ringer', 'Listen. The bell must ring, or the grey comes down again. Someone must hold the rope. That is all there is to it.'],
  ['The Ringer', 'Did you bring their names?'],
];

// `need`: 'all' means every one of the six gave themselves.
export const ENDINGS = {
  rope: {
    choice: 'Take the rope',
    title: 'The Unbound Tithe',
    text: [
      'You climb the last stair and take the rope in both hands. It is warm, like something alive.',
      'The Hollow Bell rings out over the Vale, clean and bright, and the grey pulls back to the edge of the sky. The dead lie down. The great ones\' lands begin, slowly, to heal.',
      'At harvest, the people of the Vale sing the Tithe\'s names. There is a new one at the end of the song. Nobody quite remembers whose it is, but they sing it anyway.',
    ],
  },
  silence: {
    choice: 'Let the bell fall silent',
    title: 'Grey Dawn',
    text: [
      'You let the rope hang. The Ringer closes his eyes, and the Hollow Bell cracks from lip to crown with a sound like a held breath let go.',
      'In the morning the sky over the eastern peaks is grey, and it is coming. But nobody is taken any more. Nobody is ever given again.',
      'Tamsin, Edda, Murk, Pell and Dorn light lanterns along the old road, and people come in from the corners of the Vale to stand under them together. Whatever the grey is, they will meet it awake.',
    ],
  },
  names: {
    choice: 'Speak their names',
    need: 'all',
    title: 'The Tithe Is Paid',
    text: [
      'You stand under the bell and speak them, one by one. Ilse. Brannoc. Ormund. Hessa. Wenna. Aldous.',
      'The bell hums at each name, deeper each time. Six lives, freely given, more than any age before. The Ringer begins to weep.',
      'The Hollow Bell rings once, by itself, the longest note you have ever heard. Then it is silent, and the grey does not come. It does not come the next morning, or the next. The Tithe is paid, for good.',
      'The Ringer goes down the stair beside you, an old man with rope-burned hands, and sits by the lantern at the bottom, and watches the sun come up.',
    ],
  },
};
