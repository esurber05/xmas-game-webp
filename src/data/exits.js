// =====================================================================
//  EXITS: places where she walks off the edge of one map into another.
//
//  Key = the exit's name
//  map, x, y, width, height - which map it's on, and the area (in pixels) she walks into
//  to, spawn  - the map it leads to, and the spawn point she arrives at there
//  needs      - a story flag. Until it's set she can't go through (leave out for always open)
//  blocked    - what's said when she tries too early (an id in dialogue.js)
//  pushBack   - which way she steps back when it's blocked: up / down / left / right
//  arrive     - where she stands when she comes back this way
//
//  To move one in Tiled instead, add a door Rectangle with the exit's name (with
//  its own "map" and "spawn" properties), or a spawn Point with the arrive name,
//  to the map's Objects layer. Those win over the numbers here.
// =====================================================================
window.EXITS = {
  // The path out of the bottom of the village, to the witch's tower
  to_tower: {
    map: 'village', x: 272, y: 432, width: 112, height: 16,
    to: 'tower', spawn: 'from_village',
    needs: 'reindeerDone',
    blocked: 'tower_path_blocked', pushBack: 'up',
    arrive: { name: 'from_tower', x: 336, y: 416, facing: 'up' },
  },
};
