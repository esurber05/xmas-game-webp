// The last screen of the game. Looks like the title screen; its text is in src/config.js.
class EndScene extends TitleScene {
  constructor() { super('End'); }

  create() {
    this.drawScreen(CONFIG.endTitle, CONFIG.endSubtitle);
    this.cameras.main.fadeIn(1200);
    // A moment to read it first, so a stray key press can't skip it
    this.time.delayedCall(4000, () => this.showPrompt('Press Space to play again', () => this.scene.start('Title')));
  }
}
