// Starts the game. Settings live in src/config.js.
document.title = CONFIG.gameTitle;

// Wait (briefly) for the pixel font so title text doesn't draw in a fallback font
const fontReady = Promise.race([
  document.fonts.load('16px "Pixelify Sans"'),
  new Promise(r => setTimeout(r, 1500)),
]).catch(() => {});

fontReady.then(() => { window.game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: CONFIG.viewWidth,
  height: CONFIG.viewHeight,
  pixelArt: true,
  backgroundColor: '#1c1a2e',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: { debug: true, gravity: { x: 0, y: 0 } },   // debug drawing is toggled with F3
  },
  scene: [BootScene, TitleScene, WorldScene, EndScene],
}); });
