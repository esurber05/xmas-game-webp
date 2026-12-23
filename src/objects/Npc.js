// A standing NPC you can talk to. Placed in Tiled as a point with type "npc"
// and properties: sprite (character id), dialogue (dialogue id), facing.
class Npc extends Phaser.GameObjects.Sprite {
  constructor(scene, x, y, props) {
    super(scene, x, y, `${props.sprite}-idle`, 0);
    scene.add.existing(this);

    this.charId = props.sprite;
    this.dialogue = props.dialogue;
    this.facing = props.facing || 'down';
    this.homeFacing = this.facing;

    this.setOrigin(0.5, 1);           // x, y = where the feet stand
    this.setVertexRoundMode('fullAuto');   // whole pixels, also when flipped to face left
    // Solid box around the feet (a separate invisible zone)
    this.zone = scene.add.zone(x, y - 4, 14, 8);
    scene.solids.add(this.zone);
    this.hitBody = this.zone.body;
    this.setDepth(this.y);
    playFacing(this, this.charId, 'idle', this.facing);
  }

  // While a cutscene walks them somewhere they aren't solid and can't be talked to
  setOut() { this.hitBody.enable = false; }
  arrive() {
    this.zone.setPosition(this.x, this.y - 4);
    this.hitBody.enable = true;
    this.hitBody.updateFromGameObject();
    this.homeFacing = this.facing;
  }

  interact(scene) {
    // Turn to face the player while talking, then turn back
    const p = scene.player;
    const dx = p.x - this.x, dy = p.y - this.y;
    this.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    playFacing(this, this.charId, 'idle', this.facing);
    Dialogue.open(this.dialogue, () => {
      this.facing = this.homeFacing;
      playFacing(this, this.charId, 'idle', this.facing);
    });
  }
}
