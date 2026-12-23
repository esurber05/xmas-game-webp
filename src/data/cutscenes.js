// =====================================================================
//  CUTSCENES: little scripted moments. See src/systems/Cutscene.js for
//  every kind of step you can use.
//
//  map   - which map it plays on
//  once  - a story flag: the cutscene plays when you arrive on the map,
//          unless this flag is already set (the last step sets it)
//  spots - default positions in pixels. To move one, either change the
//          numbers here, or add a Point with the same name to the map's
//          Objects layer in Tiled (that wins over the numbers here).
// =====================================================================
window.CUTSCENES = {
  intro: {
    map: 'house',
    once: 'introDone',
    spots: {
      intro_player: { x: 124, y: 108 },   // where she's standing when the game starts
      witch_door:   { x: 112, y: 182 },   // just outside the front door
      witch_inside: { x: 112, y: 150 },   // one step inside the doorway
      witch_stop:   { x: 100, y: 108 },   // where the witch stops to talk (left of her)
      witch_grab:   { x: 146, y: 70 },    // where she stands to snatch the present
      witch_escape: { x: 104, y: 92 },    // she runs around her this way on the way out
    },
    steps: [
      { place: 'player', at: 'intro_player', facing: 'down' },
      { titleCard: 'Christmas Morning', sub: 'December 25th', hold: 1800 },
      { wait: 500 },
      { say: 'intro_morning' },

      // Knock at the door
      { wait: 400 },
      { say: 'intro_knock' },
      { face: 'player', dir: 'down', pause: 0 },
      { emote: 'player', text: '!' },

      // The witch walks in
      { spawn: 'witch', at: 'witch_door', facing: 'up', fade: 250 },
      { walk: 'witch', to: ['witch_inside', 'witch_stop'], speed: 40, facing: 'right' },
      { sparkle: 'witch' },
      { face: 'player', toward: 'witch' },
      { say: 'witch_intro' },

      // She steals a present (the red one by the tree). To pick a different one,
      // give it a name in Tiled (e.g. stolen_present) and put that name here.
      { walk: 'witch', to: 'witch_grab', speed: 45, facing: 'right' },
      { take: 'present_red', by: 'witch' },
      { face: 'player', toward: 'witch', pause: 0 },
      { emote: 'player', text: '!' },
      { face: 'witch', toward: 'player' },
      { say: 'witch_steal' },

      // ...runs out the front door with it
      { walk: 'witch', to: ['witch_escape', { x: 104, y: 150 }, 'witch_door'], speed: 65 },
      { remove: 'witch', fade: 200 },

      // ...and locks the door behind her with a spell
      { wait: 300 },
      { sparkle: 'to_village', count: 30, hold: 600 },
      { lockDoor: 'to_village', say: 'door_locked', phrase: 'I love you more' },   // capitals and punctuation don't matter
      { face: 'player', dir: 'down' },
      { say: 'intro_locked' },
      { set: 'introDone' },
    ],
  },

  // ---- The mayor's lost reindeer (settings in quests.js) ----

  // The first time she steps outside, the mayor hurries over from his house
  mayor_asks: {
    map: 'village',
    once: 'reindeerAsked',   // set by his last line in dialogue.js
    spots: {
      // He keeps to the path: along it from his house, up between the snail and the lamp, then over to her
      mayor_turn1: { x: 218, y: 184 },
      mayor_turn2: { x: 218, y: 171 },
      mayor_stop:  { x: 178, y: 171 },   // where he stops to talk to her
    },
    steps: [
      { fadeIn: 300 },
      { walk: 'mayor', to: ['mayor_turn1', 'mayor_turn2'], speed: 70 },
      { emote: 'player', text: '!', hold: 300 },
      { face: 'player', dir: 'right', pause: 0 },
      { walk: 'mayor', to: 'mayor_stop', speed: 60, facing: 'left' },
      { say: 'mayor_reindeer' },
      // He heads home while she can already walk around
      { walk: 'mayor', to: ['mayor_turn2', 'mayor_turn1', 'mayor_home'], speed: 60, facing: 'down', background: true },
    ],
  },

  // Played by ReindeerQuest.js when she finds the reindeer
  reindeer_found: {
    steps: [
      { face: 'player', toward: 'reindeer', pause: 0 },
      { emote: 'player', text: '!' },
      { say: 'reindeer_found' },
      { emote: 'reindeer', text: '\u2665' },
      { set: 'reindeerFound' },
    ],
  },

  // Played by ReindeerQuest.js when she brings it to the mayor
  reindeer_home: {
    steps: [
      { face: 'mayor', toward: 'player', pause: 0 },
      { face: 'player', toward: 'mayor', pause: 0 },
      { emote: 'mayor', text: '!' },
      { say: 'mayor_reindeer_back' },
      { fadeOut: 400 },
      { place: 'reindeer', at: 'reindeer_pen', facing: 'left' },
      { wait: 300 },
      { fadeIn: 400 },
      { emote: 'reindeer', text: '\u2665' },
      { say: 'mayor_reindeer_thanks' },
      { face: 'mayor', dir: 'down', pause: 0 },
      { set: 'reindeerDone' },
    ],
  },

  // ---- The witch's tower quiz (settings in quests.js, questions in quiz.js) ----

  // Played by TowerQuiz.js the first time she walks up to the tower
  tower_vanishes: {
    steps: [
      { look: 'tower_view' },
      { sparkle: 'witch_spell', count: 24, hold: 200 },
      { spawn: 'witch', at: 'witch_spell', facing: 'down', fade: 250 },
      { face: 'witch', toward: 'player', pause: 0 },
      { face: 'player', toward: 'witch', pause: 0 },
      { emote: 'player', text: '!' },
      { say: 'witch_tower' },
      { face: 'witch', dir: 'up' },
      { sparkle: 'tower_middle', count: 90, hold: 300 },
      { tower: 'hide' },
      { face: 'witch', toward: 'player' },
      { say: 'witch_columns' },
      { sparkle: 'witch', count: 24, hold: 100 },
      { remove: 'witch', fade: 250 },
      { look: 'player' },
    ],
  },

  // The first time she reaches the room at the top of the tower: the witch gives the present back
  tower_top: {
    map: 'tower_top',
    once: 'towerTopSeen',
    spots: {
      witch_waits: { x: 128, y: 138 },   // on the rug, in front of the cauldron
      gift_player: { x: 96, y: 138 },    // where she stops, next to the witch
    },
    steps: [
      { spawn: 'witch', at: 'witch_waits', facing: 'down' },
      { fadeIn: 500 },
      { say: 'tower_top' },
      { walk: 'player', to: 'gift_player', facing: 'right' },
      { face: 'witch', toward: 'player', pause: 0 },
      { wait: 300 },
      { hold: 'assets/props/interior/present_red.png', by: 'witch' },
      { sparkle: 'witch' },
      { say: 'witch_gives_up' },
      { give: 'player', from: 'witch' },
      { sparkle: 'witch', count: 24, hold: 100 },
      { remove: 'witch', fade: 250 },
      { face: 'player', dir: 'down' },
      { say: 'gift_wonder' },
      { fadeOut: 500 },
      { openGift: 'gift' },
      { set: 'towerTopSeen' },
      { scene: 'End' },   // the last screen (its text is in config.js)
    ],
  },

  // Played by TowerQuiz.js when the last question is answered
  tower_returns: {
    steps: [
      { look: 'tower_view' },
      { sparkle: 'column_1', count: 16, hold: 150 },
      { sparkle: 'column_2', count: 16, hold: 150 },
      { sparkle: 'column_3', count: 16, hold: 150 },
      { sparkle: 'tower_middle', count: 90, hold: 100 },
      { tower: 'show' },
      { say: 'tower_back' },
      { set: 'towerQuizDone' },
      { look: 'player' },
    ],
  },
};
