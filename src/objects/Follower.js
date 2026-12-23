// A character that walks along behind the player (the mayor's reindeer).
// It retraces her exact steps, so it never gets stuck on trees or fences.
class Follower extends Phaser.GameObjects.Sprite {
  constructor(scene, x, y, charId, facing) {
    super(scene, x, y, `${charId}-idle`, 0);
    scene.add.existing(this);
    this.charId = charId;
    this.facing = facing || 'down';
    this.following = false;
    this.gap = 24;            // how far behind her it stays, in pixels
    this.maxSpeed = 130;      // a bit faster than she runs, so it can catch up
    this.trail = [];

    this.setOrigin(0.5, 31 / 32);          // x, y = where the feet stand
    this.setVertexRoundMode('fullAuto');   // whole pixels, also when flipped
    this.setDepth(this.y);
    playFacing(this, charId, 'idle', this.facing);

    // After physics has moved her, so it keeps an even distance and doesn't jitter
    const step = (_, delta) => this.step(delta / 1000);
    scene.events.on('postupdate', step);
    this.once('destroy', () => scene.events.off('postupdate', step));
    scene.events.once('shutdown', () => scene.events.off('postupdate', step));
  }

  follow() {
    this.trail = [];
    this.following = true;
  }

  stop() {
    this.following = false;
    playFacing(this, this.charId, 'idle', this.facing);
  }

  step(dt) {
    if (!this.following) return;
    const p = this.scene.player, trail = this.trail;
    const last = trail[trail.length - 1] || this;
    if (p.x !== last.x || p.y !== last.y) trail.push({ x: p.x, y: p.y });

    // How far it is to her along the trail
    let length = 0, from = this;
    for (const pt of trail) { length += Math.hypot(pt.x - from.x, pt.y - from.y); from = pt; }

    let move = Math.min(length - this.gap, this.maxSpeed * dt);
    if (move < 0.01) { playFacing(this, this.charId, 'idle', this.facing); return; }

    const x0 = this.x, y0 = this.y;
    while (move > 0 && trail.length) {
      const dx = trail[0].x - this.x, dy = trail[0].y - this.y, d = Math.hypot(dx, dy);
      if (d <= move) { this.setPosition(trail[0].x, trail[0].y); trail.shift(); move -= d; }
      else { this.setPosition(this.x + dx / d * move, this.y + dy / d * move); move = 0; }
    }
    this.turnAlong(this.x - x0, this.y - y0);
    this.setDepth(this.y);
    playFacing(this, this.charId, 'walk', this.facing);
  }

  // Face the way it's moving. On diagonals keep the current side if it still fits.
  turnAlong(dx, dy) {
    const ax = Math.abs(dx), ay = Math.abs(dy);
    if (ax < 0.01 && ay < 0.01) return;
    const h = dx < 0 ? 'left' : 'right', v = dy < 0 ? 'up' : 'down';
    if (ax > ay * 1.5) this.facing = h;
    else if (ay > ax * 1.5) this.facing = v;
    else if (this.facing !== h && this.facing !== v) this.facing = h;
  }
}
