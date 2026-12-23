// The quiz at the witch's tower: she hides it with a spell, and three columns stand in
// its place until all their questions are answered.
// Settings: src/data/quests.js, questions: src/data/quiz.js, text: src/data/dialogue.js,
// scenes: tower_vanishes and tower_returns in src/data/cutscenes.js.
window.TowerQuiz = {
  // Called when a map opens
  setup(scene) {
    this.tower = null;
    this.doorOpen = false;
    this.columns = [];
    const q = QUESTS.tower;
    if (scene.mapKey !== q.map) return;
    this.tower = scene.props.find(p => p.name === q.prop) || scene.props.find(p => p.key.includes(q.prop));
    if (!this.tower) { console.warn(`[quest] no "${q.prop}" in the ${q.map} map`); return; }
    this.door = scene.interactables.find(i => i.name === q.door);

    // Everything is placed around the middle of the tower's base. Points in Tiled win.
    const { img } = this.tower;
    this.base = { x: img.x + img.displayWidth / 2, y: img.y };
    for (const [name, s] of Object.entries(q.aroundTower)) {
      scene.points[name] = scene.points[name] || { ...s, x: this.base.x + s.x, y: this.base.y + s.y };
    }

    // She left halfway through the quiz and came back
    if (GameState.has('towerHidden') && !GameState.has('towerQuizDone')) {
      this.setTower(false);
      this.addColumns(scene);
    }
    if (GameState.has('towerQuizDone')) this.openDoor(scene);
  },

  // Coming back down from the top: she stands in front of the door, wherever the tower is
  arrival(scene) {
    const q = QUESTS.tower;
    if (scene.mapKey !== q.map || scene.spawnName !== 'tower_front') return null;
    if (scene.points.tower_front) return scene.points.tower_front;
    const tower = scene.props.find(p => p.name === q.prop);
    if (!tower) return null;
    const { img } = tower, s = q.aroundTower.tower_front;
    return { x: img.x + img.displayWidth / 2 + s.x, y: img.y + s.y, facing: 'down' };
  },

  // The quiz is done: the door stands open, and leads to the top
  openDoor(scene) {
    const { img } = this.tower, d = QUESTS.tower.openDoor;
    scene.add.image(img.x + d.x, img.y - img.displayHeight + d.y, d.image).setOrigin(0).setDepth(img.depth + 0.1);
    if (this.door) this.door.interact = () => this.goUp(scene);
    this.doorOpen = true;
  },
  goUp(scene) { scene.leaveTo(QUESTS.tower.top); },

  // Called every frame while she can walk around
  update(scene) {
    if (!this.tower) return;
    const p = scene.player, t = QUESTS.tower.trigger;
    // Walking up into the open door
    if (this.doorOpen && p.facing === 'up' && Math.abs(p.x - this.base.x) < 10
        && p.y > this.base.y && p.y < this.base.y + 9) { this.goUp(scene); return; }
    if (GameState.has('towerHidden')) return;
    if (Math.abs(p.x - this.base.x) < t.width / 2 && p.y > this.base.y && p.y < this.base.y + t.depth) {
      Cutscene.play(scene, CUTSCENES.tower_vanishes);
    }
  },

  // ---- Steps used by the cutscenes: { tower: 'hide' } and { tower: 'show' } ----
  async hide(scene) {
    scene.cameras.main.flash(350, 217, 184, 255);
    await Cutscene.tween({ targets: this.tower.img, alpha: 0, duration: 700 });
    this.setTower(false);
    this.addColumns(scene);
    const all = this.columns.flatMap(c => c.parts);
    all.forEach(o => o.setAlpha(0));
    await Cutscene.tween({ targets: all, alpha: 1, duration: 500 });
    GameState.set('towerHidden');
  },

  async show(scene) {
    await Cutscene.tween({ targets: this.columns.flatMap(c => c.parts), alpha: 0, duration: 500 });
    for (const c of this.columns) {
      c.parts.forEach(o => o.destroy());
      c.zone.destroy();
      scene.interactables = scene.interactables.filter(i => i !== c.interactable);
    }
    this.columns = [];

    // Don't let the tower land on top of her
    const p = scene.player, b = this.tower.zone.body;
    if (p.x > b.left - 8 && p.x < b.right + 8 && p.y > b.top - 2 && p.y < b.bottom + 10) {
      await Cutscene.run({ walk: 'player', to: 'tower_front', facing: 'up' });
    }
    scene.cameras.main.flash(350, 217, 184, 255);
    this.setTower(true);
    await Cutscene.tween({ targets: this.tower.img, alpha: { from: 0, to: 1 }, duration: 900 });
  },

  setTower(visible) {
    this.tower.img.setVisible(visible);
    this.tower.zone.body.enable = visible;
    if (this.door) this.door.hitBody.enable = visible;
  },

  // ---- The columns ----
  addColumns(scene) {
    this.columns = QUIZ.map((quiz, n) => {
      const at = scene.points[`column_${n + 1}`];
      const img = scene.add.image(at.x, at.y, QUESTS.tower.columnImage).setOrigin(0.5, 30 / 32).setDepth(at.y);
      img.setVertexRoundMode('fullAuto');
      const zone = scene.add.zone(at.x, at.y - 5, 16, 10);
      scene.solids.add(zone);
      const c = { n, quiz, img, zone, parts: [img] };
      c.interactable = { hitBody: zone.body, interact: () => this.touch(scene, c) };
      scene.interactables.push(c.interactable);
      if (this.isDone(c)) this.lightUp(scene, c);
      return c;
    });
  },

  flag(c, i) { return `quiz:${c.n}:${i}`; },
  next(c) { return c.quiz.questions.findIndex((_, i) => !GameState.has(this.flag(c, i))); },
  isDone(c) { return this.next(c) < 0; },

  // A finished column turns gold with a twinkling star above it
  lightUp(scene, c) {
    c.img.setTint(0xffd86b);
    const star = scene.add.star(c.img.x, c.img.y - 36, 4, 1.5, 5, 0xffe07a).setDepth(c.img.depth);
    scene.tweens.add({ targets: star, scale: 0.6, duration: 700, yoyo: true, repeat: -1 });
    c.parts.push(star);
  },

  touch(scene, c) {
    if (this.isDone(c)) { Dialogue.open('column_done'); return; }
    if (this.next(c) === 0 && c.quiz.intro) Dialogue.open(c.quiz.intro, () => this.ask(scene, c));
    else this.ask(scene, c);
  },

  ask(scene, c, misses = 0) {
    const i = this.next(c), q = c.quiz.questions[i];
    const total = c.quiz.questions.length;
    const title = total > 1 ? `${c.quiz.title}: question ${i + 1} of ${total}` : c.quiz.title;
    QuizBox.open({ title, ask: q.ask, image: q.image, hint: misses >= 2 && q.hint }, typed => {
      if (typed === null) return;   // stepped away; she keeps what she's answered so far
      if (!QuizBox.matches(typed, [q.answer, ...(q.also || [])])) {
        Dialogue.open('quiz_wrong', () => this.ask(scene, c, misses + 1));
        return;
      }
      GameState.set(this.flag(c, i));
      // {answer} in these lines becomes the right answer
      const say = id => DIALOGUE[id].map(l => ({ ...l, text: l.text.replaceAll('{answer}', q.answer) }));
      if (!this.isDone(c)) { Dialogue.open(say('quiz_right'), () => this.ask(scene, c)); return; }
      this.lightUp(scene, c);
      Dialogue.open(say('column_solved'), () => {
        if (this.columns.every(k => this.isDone(k))) Cutscene.play(scene, CUTSCENES.tower_returns, () => this.openDoor(scene));
      });
    });
  },
};
