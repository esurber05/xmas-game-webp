// The player: walking, running, facing, animation.
class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    // x, y = where her feet stand
    super(scene, x, y, `${CONFIG.playerCharacter}-idle`, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setOrigin(0.5, 1);            // anchor at her feet
    this.setVertexRoundMode('fullAuto');   // whole pixels, also when flipped to face left
    this.body.setSize(10, 6);          // collision box = just her feet
    this.body.setOffset(11, 25);
    this.setCollideWorldBounds(true);

    this.facing = 'down';
    this.charId = CONFIG.playerCharacter;
  }

  update(input, frozen) {
    let dx = 0, dy = 0;
    if (!frozen) {
      if (input.isDown('left')) dx -= 1;
      if (input.isDown('right')) dx += 1;
      if (input.isDown('up')) dy -= 1;
      if (input.isDown('down')) dy += 1;
    }

    const moving = dx !== 0 || dy !== 0;
    const running = moving && input.isDown('run');
    const speed = running ? CONFIG.runSpeed : CONFIG.walkSpeed;

    // Diagonals: same speed as straight lines
    const len = Math.hypot(dx, dy) || 1;
    this.body.setVelocity((dx / len) * speed, (dy / len) * speed);

    if (moving) {
      if (dy !== 0 && dx === 0) this.facing = dy < 0 ? 'up' : 'down';
      else if (dx !== 0 && dy === 0) this.facing = dx < 0 ? 'left' : 'right';
      else if (!this.isFacingAlong(dx, dy)) this.facing = dx < 0 ? 'left' : 'right';
    }

    const anim = running ? 'run' : moving ? 'walk' : 'idle';
    playFacing(this, this.charId, anim, this.facing);
    this.setDepth(this.y);   // draw in front of things above her, behind things below
  }

  isFacingAlong(dx, dy) {
    return (this.facing === 'left' && dx < 0) || (this.facing === 'right' && dx > 0) ||
           (this.facing === 'up' && dy < 0) || (this.facing === 'down' && dy > 0);
  }

  // A point just in front of her feet, used to find what she's talking to.
  facingPoint(reach = 10) {
    const b = this.body, cx = b.center.x, cy = b.center.y;
    return {
      left: { x: b.left - reach, y: cy }, right: { x: b.right + reach, y: cy },
      up: { x: cx, y: b.top - reach }, down: { x: cx, y: b.bottom + reach },
    }[this.facing];
  }
}

// Plays e.g. "player-walk-side" flipped for left. Shared by player and NPCs.
function playFacing(sprite, charId, anim, facing) {
  const dir = facing === 'left' || facing === 'right' ? 'side' : facing;
  // Most sheets draw the side view facing right. `sideFaces: 'left'` in characters.js says otherwise.
  sprite.setFlipX((facing === 'left') !== (CHARACTERS[charId]?.sideFaces === 'left') && dir === 'side');
  const key = `${charId}-${anim}-${dir}`;
  if (sprite.anims.currentAnim?.key !== key) sprite.play(key, true);
}
