// The mayor's lost reindeer. Settings: src/data/quests.js, text: src/data/dialogue.js,
// scenes: mayor_asks, reindeer_found and reindeer_home in src/data/cutscenes.js.
window.ReindeerQuest = {
  mayor: null,
  deer: null,

  // Called when a map opens, before its cutscene starts
  setup(scene) {
    this.mayor = this.deer = null;
    const q = QUESTS.reindeer;
    if (scene.mapKey !== q.map) return;
    const spot = name => scene.points[name] || q.spots[name];

    const home = spot('mayor_home');
    this.mayor = new Npc(scene, home.x, home.y, { sprite: 'mayor', dialogue: 'mayor_reindeer', facing: 'down' });
    scene.interactables.push(this.mayor);
    scene.actors.mayor = this.mayor;

    if (GameState.has('reindeerDone')) {
      const pen = spot('reindeer_pen');
      this.addDeer(scene, pen.x, pen.y, 'left');
      this.settleIn(scene);
    } else if (GameState.has('reindeerFound')) {
      // She went indoors with it following: it waited by the door
      this.addDeer(scene, scene.player.x - 18, scene.player.y, 'right');
      this.deer.follow();
    } else {
      const entry = scene.props.find(p => p.name === q.prop) || scene.props.find(p => p.key.includes(q.prop));
      if (!entry) { console.warn(`[quest] no "${q.prop}" in the ${q.map} map`); return; }
      const b = entry.img.getBounds();
      if (entry.interactable) scene.interactables = scene.interactables.filter(i => i !== entry.interactable);
      entry.interactable = {
        hitBody: entry.zone ? entry.zone.body : { left: b.left, right: b.right, top: b.top, bottom: b.bottom },
        interact: () => this.find(scene, entry),
      };
      scene.interactables.push(entry.interactable);
    }
  },

  // Called every frame while she can walk around
  update(scene) {
    if (!this.deer || !this.deer.following) return;
    const p = scene.player, m = this.mayor;
    if (Phaser.Math.Distance.Between(p.x, p.y, m.x, m.y) < QUESTS.reindeer.returnDistance) this.bringHome(scene);
  },

  addDeer(scene, x, y, facing) {
    this.deer = new Follower(scene, x, y, 'reindeer', facing);
    scene.actors.reindeer = this.deer;
  },

  // She found it: swap the still animal for one that can walk
  find(scene, entry) {
    if (!GameState.has('reindeerAsked')) { Dialogue.open('reindeer_early'); return; }
    const b = entry.img.getBounds(), flipped = entry.img.flipX;
    scene.removeProp(entry).destroy();
    // The art sits 2 pixels left of the middle of its frame (right when mirrored)
    this.addDeer(scene, b.centerX + (flipped ? -2 : 2), b.bottom, flipped ? 'right' : 'left');
    Cutscene.play(scene, CUTSCENES.reindeer_found, () => this.deer.follow());
  },

  bringHome(scene) {
    this.deer.stop();
    Cutscene.play(scene, CUTSCENES.reindeer_home, () => this.settleIn(scene));
  },

  // Home for good: solid, and she can pet it over the fence
  settleIn(scene) {
    const d = this.deer;
    const zone = scene.add.zone(d.x, d.y - 4, 16, 8);
    scene.solids.add(zone);
    scene.interactables.push({ hitBody: zone.body, interact: () => Dialogue.open('reindeer_pet') });
  },
};
