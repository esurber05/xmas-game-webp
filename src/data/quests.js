// =====================================================================
//  QUESTS: settings for the quests. What everyone says is in dialogue.js,
//  and the scenes are in cutscenes.js.
//
//  spots - positions in pixels (where the feet stand). To move one, change the
//          numbers here, or add a Point with the same name to the map's Objects
//          layer in Tiled (that wins over the numbers here).
// =====================================================================
window.QUESTS = {
  // The mayor's lost reindeer. Story flags, in order:
  //   reindeerAsked  the mayor has asked for help
  //   reindeerFound  she found it, and it's following her
  //   reindeerDone   it's back home
  reindeer: {
    map: 'village',
    prop: 'deer_male',      // the lost reindeer in the map: its name in Tiled, or part of its image file name
    returnDistance: 40,     // how close she has to bring it to the mayor
    spots: {
      mayor_home:   { x: 388, y: 184 },   // where the mayor waits, by his front door
      reindeer_pen: { x: 452, y: 186 },   // where the reindeer stands once it's home
    },
  },

  // The witch's tower quiz (questions are in quiz.js). Story flags, in order:
  //   towerHidden    the witch has hidden the tower, and the columns are there
  //   towerQuizDone  every question is answered, and the tower is back
  tower: {
    map: 'tower',
    prop: 'witch_tower',    // the tower in the map: its name in Tiled
    door: 'tower_door',     // the rectangle on its front door
    columnImage: 'assets/pack/objects/Exterior/Deep Forest/Broken Stone Column.png',
    top: { map: 'tower_top', spawn: 'stairs' },   // where the door leads once the quiz is done
    // What's inside the present the witch gives back
    gift: { present: 'assets/props/interior/present_red.png', picture: 'assets/ui/trip_nyc.jpg', text: 'Trip to NYC' },
    openDoor: { image: 'assets/props/tower/door_open.png', x: 24, y: 113 },   // drawn over the door, counted from the tower picture's top left
    trigger: { width: 108, depth: 28 },   // the witch shows up when she's this close to the front of the tower
    // Positions counted from the middle of the tower's base, so they move along with
    // the tower. A Point with the same name in Tiled wins over these.
    aroundTower: {
      column_1:     { x: -20, y: -10 },   // left
      column_2:     { x: 0, y: -38 },     // middle, further back
      column_3:     { x: 20, y: -10 },    // right
      witch_spell:  { x: 0, y: 2 },       // where the witch appears
      tower_front:  { x: 0, y: 18 },      // where she steps back to when the tower returns, and comes out of the door
      tower_middle: { x: 0, y: -60, w: 28, h: 60 },   // sparkles
      tower_view:   { x: 0, y: -14 },     // where the camera looks
    },
  },
};
