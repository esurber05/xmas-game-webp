// Story flags, e.g. GameState.set('foundClue1'); GameState.has('foundClue1')
// Kept in memory only, so a page refresh starts a fresh game.
window.GameState = {
  flags: new Set(),
  doorMessages: {},   // locked door name -> dialogue id shown when she tries it
  doorPhrases: {},    // locked door name -> phrase that unlocks it
  set(flag) { this.flags.add(flag); },
  has(flag) { return this.flags.has(flag); },
  clear(flag) { this.flags.delete(flag); },
  reset() { this.flags.clear(); this.doorMessages = {}; this.doorPhrases = {}; },
};
