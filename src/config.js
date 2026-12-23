// =====================================================================
//  CONFIG: personal touches and settings. Edit freely.
// =====================================================================
window.CONFIG = {
  // ---- Personal ----
  playerName: 'Brynn',          // her name, used as {player} in dialogue
  playerCharacter: 'player',    // which entry in src/data/characters.js she plays as
  gameTitle: 'Brynn\'s Awsome Quest',
  subtitle: 'By Ethan :)',
  endTitle: 'Merry Christmas, Brynn',   // the last screen, after the gift
  endSubtitle: 'Love, Ethan',

  // ---- Screen ----
  // The game is drawn at this small size, then scaled up to fill the window.
  // Smaller numbers = everything looks bigger.
  viewWidth: 384,
  viewHeight: 216,

  // ---- Movement (pixels per second) ----
  walkSpeed: 70,
  runSpeed: 115,

  // ---- Maps ----
  // Every map listed here is loaded at start. The key is the name doors use.
  maps: {
    village: 'maps/village.tmj',
    house: 'maps/house.tmj',
    tower: 'maps/tower.tmj',
    tower_top: 'maps/tower_top.tmj',
  },
  startMap: 'house',            // the game starts inside her house (opening scene)

  // ---- Controls ----
  keys: {
    up: ['UP', 'W'],
    down: ['DOWN', 'S'],
    left: ['LEFT', 'A'],
    right: ['RIGHT', 'D'],
    run: ['SHIFT'],
    interact: ['SPACE', 'E', 'ENTER'],
  },

  skipCutscenes: false,   // true skips the opening scene while you test other things
  debug: false,   // true shows collision boxes (or press F3 in game)
};
