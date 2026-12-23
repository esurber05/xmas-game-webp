// =====================================================================
//  VILLAGERS: people standing around who just have something to say.
//  Their art is in characters.js and their lines are in dialogue.js.
//
//  Key = character id from characters.js
//  map      - which map they're on
//  x, y     - where their feet stand, in pixels. To move one, change the numbers,
//             or add a Point with the same name (e.g. isabella) to the map's
//             Objects layer in Tiled (that wins over the numbers here).
//  facing   - down / up / left / right
//  dialogue - what they say (an id in dialogue.js)
// =====================================================================
window.VILLAGERS = {
  farmer:   { map: 'village', x: 455, y: 316, facing: 'down', dialogue: 'farmer_hello' },
  isabella: { map: 'village', x: 196, y: 312, facing: 'down', dialogue: 'isabella_hello' },
};
