// Placeholder title screen. Press Space/Enter to start.
class TitleScene extends Phaser.Scene {
  constructor(key = 'Title') { super(key); }

  create() {
    this.drawScreen(CONFIG.gameTitle, CONFIG.subtitle);
    this.showPrompt('Press Space to start', () => {
      GameState.reset();
      this.scene.start('World', { map: CONFIG.startMap });
    });
  }

  // Falling snow with big text and small text (the ending uses this too)
  drawScreen(title, subtitle) {
    const { width: w, height: h } = this.scale;
    this.cameras.main.setBackgroundColor('#1c1a2e');

    // Falling snow
    this.flakes = Array.from({ length: 70 }, () => this.add.rectangle(
      Phaser.Math.Between(0, w), Phaser.Math.Between(0, h), 1, 1, 0xffffff, Phaser.Math.FloatBetween(0.4, 1)));

    const font = { fontFamily: '"Pixelify Sans", monospace', color: '#fff4dc', resolution: 4 };
    const big = this.add.text(w / 2, h * 0.36, title, { ...font, fontSize: '32px' }).setOrigin(0.5);
    if (big.width > w - 24) big.setScale((w - 24) / big.width);   // long text still fits
    this.add.text(w / 2, h * 0.36 + 26, subtitle, { ...font, fontSize: '12px', color: '#f2b8a2' }).setOrigin(0.5);
    this.add.text(w / 2, h - 8, CONFIG.credits, { ...font, fontSize: '9px', color: '#8f8aa8' }).setOrigin(0.5, 1);
    this.font = font;
  }

  showPrompt(text, onPress) {
    const { width: w, height: h } = this.scale;
    const prompt = this.add.text(w / 2, h * 0.68, text, { ...this.font, fontSize: '11px' }).setOrigin(0.5);
    this.tweens.add({ targets: prompt, alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });
    this.input.keyboard.once('keydown-SPACE', onPress);
    this.input.keyboard.once('keydown-ENTER', onPress);
    this.input.once('pointerdown', onPress);
  }

  update(_, delta) {
    const { width: w, height: h } = this.scale;
    for (const f of this.flakes) {
      f.y += delta * 0.02 * (f.alpha + 0.3);
      f.x += Math.sin((f.y + f.alpha * 100) / 20) * 0.15;
      if (f.y > h) { f.y = 0; f.x = Phaser.Math.Between(0, w); }
    }
  }
}
