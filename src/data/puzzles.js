// =====================================================================
//  PUZZLES: things in the room she can unlock with a code.
//
//  In Tiled, give a prop a string property  puzzle = <name below>.
//
//  locked   - dialogue shown when she inspects it while it's locked
//  prompt   - text above the code box
//  format   - 'MM-DD' only lets her type a date like 12-02 (the dash is added for her)
//             leave it out for free text
//  answer   - the right code
//  wrong    - dialogue when she gets it wrong
//  opened   - dialogue when it opens
//  note     - handwritten note shown close-up after it opens (and every time
//             she looks at it again)
//  openTile - optional: swap the prop's picture for the tile this many steps
//             along in the same tileset once it's open (1 = the next tile)
//  flag     - story flag set when it opens
// =====================================================================
window.PUZZLES = {
  lockbox: {
    locked: [
      { text: 'You have to enter the password to open it.' },
      { text: 'It\'s a very, very important date.' },
    ],
    prompt: 'Enter the password:',
    format: 'MM-DD',
    answer: '12-02',
    wrong: [
      { text: 'The lock doesn\'t budge.' },
    ],
    opened: [
      { text: '*Click!* The lockbox opens.' },
      { text: 'There\'s a handwritten letter inside.' },
    ],
    note: 'I',
    openTile: 1,
    flag: 'clue_lockbox',
  },
};
