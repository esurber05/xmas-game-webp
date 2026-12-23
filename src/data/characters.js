// =====================================================================
//  CHARACTERS: sprite sheets for the player and NPCs.
//
//  Sheets from the pack are 32×32 frames.
//  `rows` = which row of the sheet holds each facing (side = facing right,
//  left is the same row mirrored). For single-row NPC sheets, use `frames`
//  instead to say which frame numbers belong to each facing.
// =====================================================================
window.CHARACTERS = {
  player: {
    portrait: 'assets/characters/player/portrait.png',
    sheets: {
      idle: { file: 'assets/characters/player/idle.png', frames: 4, fps: 6 },
      walk: { file: 'assets/characters/player/walk.png', frames: 6, fps: 10 },
      run:  { file: 'assets/characters/player/run.png',  frames: 8, fps: 14 },
    },
    rows: { down: 0, up: 1, side: 2 },
  },

  mayor: {
    name: 'Mayor Arthur',
    portrait: 'assets/characters/npcs/mayor/portrait.png',
    sheets: {
      // One long row: 4 frames each for down, up, left, right
      idle: { file: 'assets/characters/npcs/mayor/idle.png', fps: 5,
              frames: { down: [0, 1, 2, 3], up: [4, 5, 6, 7], side: [8, 9, 10, 11] } },
      walk: { file: 'assets/characters/npcs/mayor/walk.png', fps: 9,
              frames: { down: [0, 1, 2, 3, 4, 5], up: [6, 7, 8, 9, 10, 11], side: [12, 13, 14, 15, 16, 17] } },
    },
  },

  // The mayor's reindeer (the pack's male deer). Its side view faces left.
  reindeer: {
    name: 'Reindeer',
    sheets: {
      idle: { file: 'assets/characters/npcs/reindeer/idle.png', frames: 2, fps: 3 },
      walk: { file: 'assets/characters/npcs/reindeer/walk.png', frames: 4, fps: 8 },
    },
    rows: { side: 0, down: 1, up: 2 },
    sideFaces: 'left',
  },

  // The pack's farmer "Rosie"
  farmer: {
    name: 'Farmer',
    portrait: 'assets/characters/npcs/farmer/portrait.png',
    sheets: {
      idle: { file: 'assets/characters/npcs/farmer/idle.png', fps: 5,
              frames: { down: [0, 1, 2, 3], up: [4, 5, 6, 7], side: [8, 9, 10, 11] } },
    },
  },

  // Made from the pack's character parts: long brown hair, brown eyes, purple outfit
  isabella: {
    name: 'Isabella',
    portrait: 'assets/characters/npcs/isabella/portrait.png',
    sheets: {
      idle: { file: 'assets/characters/npcs/isabella/idle.png', fps: 5,
              frames: { down: [0, 1, 2, 3], up: [4, 5, 6, 7], side: [8, 9, 10, 11] } },
    },
  },

  // Premade "Raven" witch from the pack. The pack also has "Rowena" (same outfit,
  // darker skin): copy her three PNGs from assest_pack/Character/NPC'S/Witch/Premade/Rowena
  // over these to swap.
  witch: {
    name: 'The Witch',
    portrait: 'assets/characters/npcs/witch/portrait.png',
    sheets: {
      idle: { file: 'assets/characters/npcs/witch/idle.png', fps: 5,
              frames: { down: [0, 1, 2, 3], up: [4, 5, 6, 7], side: [8, 9, 10, 11] } },
      walk: { file: 'assets/characters/npcs/witch/walk.png', fps: 9,
              frames: { down: [0, 1, 2, 3, 4, 5], up: [6, 7, 8, 9, 10, 11], side: [12, 13, 14, 15, 16, 17] } },
    },
  },
};

// Portrait sheets are 4 columns × 2 rows of 64px faces.
// Use these names in dialogue: { face: 'happy' }
window.PORTRAIT_FACES = {
  neutral: 0, happy: 1, laughing: 2, thinking: 3,
  angry: 4, annoyed: 5, embarrassed: 6, nervous: 7,
};
