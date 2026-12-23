// =====================================================================
//  DIALOGUE: every line of text in the game, by id.
//  Signs and NPCs in Tiled have a "dialogue" property naming one of these.
//
//  Each line:  { who: 'mayor', face: 'happy', text: '...' }
//    who  - a character id from characters.js (shows name + portrait), or leave out
//    face - see PORTRAIT_FACES in characters.js
//    {player} becomes her name from config.js
//
//  A line can also set a story flag:  { text: '...', set: 'metMayor' }
//  ...or show a handwritten note after it:  { text: '...', note: 'I', noteStyle: 'burnt' }
//  and an entry can depend on a flag (see mayor_hello below).
// =====================================================================
window.DIALOGUE = {
  // ---------------- Opening scene (src/data/cutscenes.js) ----------------
  // PLACEHOLDER lines: swap in your own!
  intro_morning: [
    { who: 'player', face: 'happy', text: 'It\'s Christmas morning!' },
  ],

  intro_knock: [
    { text: '*Knock knock knock*' },
  ],

  witch_intro: [
    { who: 'witch', face: 'happy', text: 'Merry Christmas, {player}!' },
    { who: 'player', face: 'thinking', text: 'Um... Merry Christmas? Who are you?' },
    { who: 'witch', face: 'laughing', text: 'Oh, don\'t mind me. I just couldn\'t resist those lovely presents...' },
  ],

  witch_steal: [
    { who: 'witch', face: 'laughing', text: 'This one\'s mine now! If you want it back, come find me at the top of the tower!' },
    { who: 'player', face: 'thinking', text: 'Not that present! My amazing boyfriend got me that!' },
  ],

  // Your narrator line
  intro_locked: [
    { who: 'witch', face: 'laughing', text: 'Colloportus!!' },
    { text: 'The door seems to be locked by a spell. It needs a phrase to open it.' },
    { text: 'Maybe look around the room for clues. There is a lockbox on the table over there.' },
    { text: 'Press E to interact with various objects.' },
  ],

  // Shown when she tries the front door while it's locked
  door_locked: [
    { text: 'The door is sealed by the witch\'s spell. It needs a phrase to open it.' },
  ],

  // Typing the phrase at the locked door
  phrase_right: [
    { text: 'The magic seal shimmers... and shatters into sparkles!' },
    { text: 'The door is open.' },
  ],
  phrase_wrong: [
    { text: 'Nothing happens. That must not be the right phrase.' },
  ],

  sign_welcome: [
    { text: 'Welcome to the village!\n(Placeholder sign text.)' },
  ],

  // A line with `note` shows that handwritten note close-up after the line.
  // noteStyle: 'burnt' gives it scorched, ashy edges.
  fireplace: {
    default: [
      { text: 'The fire crackles. It\'s warm and cozy in here.' },
      { who: 'player', face: 'thinking', text: 'Oh wait, there\'s something here.' },
      { text: 'A half-burnt letter is tucked behind the logs.', note: 'veol oyu', noteStyle: 'burnt', set: 'clue_fireplace' },
    ],
    // looking again after finding it
    clue_fireplace: [
      { text: 'The half-burnt letter from the fireplace.', note: 'veol oyu', noteStyle: 'burnt' },
    ],
  },

  clock: [
    { text: 'Tick tick.' },
  ],

  // Gift tags (noteStyle 'tag' shows the note as a little gift tag)
  present_santa: [
    { text: 'There\'s a tag on this present.', note: 'From: Santa\nTo: Brynn', noteStyle: 'tag' },
  ],
  present_mi_amore: [
    { text: 'There\'s a tag on this present.', note: 'From: Brynn\nTo: Mi aMORE', noteStyle: 'tag' },
  ],

  xmas_tree: [
    { who: 'player', face: 'happy', text: 'The tree looks so pretty this year!' },
  ],

  notice_board: [
    { text: 'The notice board is empty for now.' },
  ],

  mayor_hello: {
    // first time
    default: [
      { who: 'mayor', face: 'happy', text: 'Ah, {player}! Merry almost-Christmas!' },
      { who: 'mayor', face: 'thinking', text: 'This is placeholder dialogue. The story goes here later.' },
      { who: 'player', face: 'laughing', text: 'Can\'t wait!', set: 'metMayor' },
    ],
    // after the flag 'metMayor' is set
    metMayor: [
      { who: 'mayor', face: 'neutral', text: 'Stay warm out there, {player}.' },
    ],
  },

  // ---------------- The mayor's lost reindeer (src/data/quests.js) ----------------
  // PLACEHOLDER lines: swap in your own!
  mayor_reindeer: {
    // when he comes up to her outside the house
    default: [
      { who: 'mayor', face: 'nervous', text: '{player}! Thank goodness you\'re up!' },
      { who: 'mayor', face: 'nervous', text: 'That witch hid my reindeer, and on Christmas morning of all days!' },
      { who: 'mayor', face: 'thinking', text: 'I\'ve looked everywhere. Could you help me find him?' },
      { who: 'player', face: 'happy', text: 'Of course! I\'ll find him.' },
      { who: 'mayor', face: 'happy', text: 'Oh, thank you! Please bring him back to my house. It\'s the one with the other deer in the yard.', set: 'reindeerAsked' },
    ],
    // talking to him again while she's still looking
    reindeerAsked: [
      { who: 'mayor', face: 'thinking', text: 'Any sign of him? That witch could have hidden him anywhere.' },
    ],
    // after the reindeer is home
    reindeerDone: [
      { who: 'mayor', face: 'happy', text: 'He hasn\'t left her side since. Merry Christmas, {player}!' },
      { who: 'mayor', face: 'thinking', text: 'The witch\'s tower is in the woods to the south. Take the path out of the bottom of the village.' },
    ],
  },

  // Looking at the reindeer before the mayor has asked for help
  reindeer_early: [
    { text: 'A reindeer. I wonder who he belongs to.' },
  ],

  reindeer_found: [
    { who: 'player', face: 'happy', text: 'So this is where the witch hid you! You must be the mayor\'s reindeer.' },
    { who: 'player', face: 'laughing', text: 'Come on, let\'s get you home.' },
    { text: 'The reindeer is following you. Walk him back to the mayor\'s house!' },
  ],

  mayor_reindeer_back: [
    { who: 'mayor', face: 'laughing', text: 'You found him! Oh, I was worried sick!' },
    { who: 'mayor', face: 'happy', text: 'Come along, let\'s get you back in the yard.' },
  ],

  mayor_reindeer_thanks: [
    { who: 'mayor', face: 'happy', text: 'Look how happy they are. Thank you, {player}. You saved my Christmas!' },
    { who: 'player', face: 'thinking', text: 'I\'m happy to help! Do you know where that witch\'s tower is? She stole one of my presents.' },
    { who: 'mayor', face: 'thinking', text: 'Her tower? It\'s in the woods south of here. Take the path out of the bottom of the village and follow it all the way around.' },
    { who: 'mayor', face: 'nervous', text: 'Be careful in there, {player}.' },
  ],

  reindeer_pet: [
    { text: 'You pet the reindeer. He looks happy to be home.' },
  ],

  // ---------------- The witch's tower (src/data/exits.js, maps/tower.tmj) ----------------
  // PLACEHOLDER lines: swap in your own!

  // Trying to leave the village before the mayor's reindeer is home
  tower_path_blocked: {
    default: [
      { who: 'player', face: 'thinking', text: 'I shouldn\'t leave yet. The mayor needs my help finding his reindeer.' },
    ],
    reindeerFound: [
      { who: 'player', face: 'thinking', text: 'I should bring the reindeer back to the mayor first.' },
    ],
  },

  // The witch hides the tower (questions are in quiz.js)
  witch_tower: [
    { who: 'witch', face: 'laughing', text: 'Well, well. You found my tower! Did you think you could just walk right in?' },
    { who: 'player', face: 'angry', text: 'Give me back my present!' },
    { who: 'witch', face: 'happy', text: 'You\'ll have to find the tower first. Evanesco!!' },
  ],
  witch_columns: [
    { who: 'witch', face: 'laughing', text: 'My three columns know the whole wide world. Do you? Answer their three questions, and you\'ll get my tower back!' },
  ],

  // Answering the columns. {answer} becomes the right answer.
  quiz_right: [
    { text: '"{answer}!" The column shimmers with golden light. You spoke true!' },
  ],
  quiz_wrong: [
    { text: 'The column rumbles, and your words turn to smoke. That\'s not it. Try again!' },
  ],
  column_solved: [
    { text: '"{answer}!" You spoke true, and the whole column turns to gold.' },
  ],
  column_done: [
    { text: 'The golden column is quiet. You\'ve already answered its question.' },
  ],
  tower_back: [
    { text: 'The spell is broken. The witch\'s tower is back!' },
    { text: 'And its door is standing wide open...' },
  ],

  // The room at the top (maps/tower_top.tmj)
  tower_top: [
    { text: 'You climb the winding stairs, all the way to the top of the tower.' },
  ],
  witch_gives_up: [
    { who: 'witch', face: 'annoyed', text: 'Fine. You bested me, here is your gift.' },
  ],
  gift_wonder: [
    { who: 'player', face: 'thinking', text: 'Hmmm, I wonder what is inside...' },
  ],
  tower_cauldron: [
    { text: 'Something thick and brown is bubbling in the cauldron. It smells a little like hot chocolate.' },
  ],
  tower_books: [
    { text: 'Spell books, all the way up to the ceiling. One is called "How to Hide a Tower".' },
  ],
  tower_alchemy: [
    { text: 'Potions and an open spell book. Better not touch anything.' },
  ],
  tower_window: [
    { text: 'You can see the whole village from up here!' },
  ],
  tower_bed: [
    { text: 'The witch\'s bed. It looks surprisingly cozy.' },
  ],
  tower_cat: [
    { text: 'The black cat stares at you, then goes back to its nap.' },
  ],

  // Looking at the tower's front door
  tower_door: [
    { text: 'The witch\'s tower. The door is shut tight.' },
  ],

  // ---------------- Villagers (src/data/villagers.js) ----------------
  farmer_hello: [
    { who: 'farmer', face: 'happy', text: 'Merry Christmas!' },
  ],

  isabella_hello: [
    { who: 'isabella', face: 'happy', text: 'Did you see the pond was frozen over, it looks so pretty!' },
  ],
};
