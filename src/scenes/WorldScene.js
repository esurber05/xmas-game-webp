// The playable world: loads a Tiled map, spawns everything, handles input.
//
// Tiled conventions (see README):
//   Tile layers   - drawn in order. A layer named "Above" draws over the player.
//   "Objects"     - props (tile objects from the "props" tileset), "spawn" points,
//                   "npc" points, "door" rectangles
//   "Collision"   - plain rectangles she can't walk through
class WorldScene extends Phaser.Scene {
  constructor() { super('World'); }

  init(data) {
    this.mapKey = data.map || CONFIG.startMap;
    this.spawnName = data.spawn || 'player';
    this.changingMap = false;
    this.lookAt = null;
  }

  create() {
    const map = this.make.tilemap({ key: this.mapKey });
    this.map = map;
    const raw = this.cache.tilemap.get(this.mapKey).data;
    const file = CONFIG.maps[this.mapKey];
    const dir = file.substring(0, file.lastIndexOf('/') + 1);   // image paths in the map are relative to it

    // Tile layers
    const tilesets = raw.tilesets
      .filter(t => t.image)   // regular tilesets (props are handled below)
      .map(t => map.addTilesetImage(t.name, resolvePath(dir, t.image)));
    // Lookup: gid -> { texture key, tile properties } for image-collection props
    this.propInfo = {};
    for (const ts of raw.tilesets) {
      for (const t of ts.tiles || []) {
        if (t.image) this.propInfo[ts.firstgid + t.id] = { key: resolvePath(dir, t.image), props: toObj(t.properties) };
      }
    }
    // Regular tile sheets, so single tiles placed with Insert Tile also show up
    this.sheetInfo = raw.tilesets.filter(t => t.image).map(t => ({
      first: t.firstgid, count: t.tilecount, cols: t.columns, w: t.tilewidth, h: t.tileheight,
      margin: t.margin || 0, spacing: t.spacing || 0, key: resolvePath(dir, t.image),
      tiles: Object.fromEntries((t.tiles || []).map(x => [x.id, toObj(x.properties)])),
    }));

    this.solids = this.physics.add.staticGroup();
    this.props = [];        // every prop, so cutscenes can find (and take away) one
    this.points = {};       // every named point in the Objects layer, for cutscenes
    this.actors = {};       // characters cutscenes can move, by id
    this.interactables = [];   // anything with a hitBody and interact()

    // Tile layers. "Above" draws over her. Layers whose name starts with "Solid"
    // (or that have a bool property collides = true) block her on every painted tile.
    // Single tiles can also block her: give them a bool property collides = true in Tiled's tileset editor.
    this.tileLayers = [];
    for (const layer of map.layers) {
      this.propsPaintedAsTiles(layer);
      const l = map.createLayer(layer.name, tilesets);
      const name = layer.name.toLowerCase();
      if (name === 'above') l.setDepth(100000);
      if (name.startsWith('solid') || toObj(layer.properties).collides) l.setCollisionByExclusion([-1]);
      else l.setCollisionByProperty({ collides: true });
      this.tileLayers.push(l);
    }

    this.doors = [];
    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);

    // Objects
    let spawn = { x: map.widthInPixels / 2, y: map.heightInPixels / 2 };
    const objLayer = map.getObjectLayer('Objects');
    // Ways out of the map (src/data/exits.js). Tiled wins, so this comes before its objects.
    const exits = Object.entries(EXITS).filter(([, e]) => e.map === this.mapKey);
    for (const [, e] of exits) if (e.arrive?.name === this.spawnName) spawn = e.arrive;
    for (const o of objLayer ? objLayer.objects : []) {
      const props = toObj(o.properties);
      if (o.name && !o.gid && (o.point || (!o.width && !o.height))) this.points[o.name] = { x: o.x, y: o.y, ...props };
      if (o.gid) this.addProp(o, props);
      else if (o.type === 'spawn' && o.name === this.spawnName) spawn = { x: o.x, y: o.y, facing: props.facing };
      else if (o.type === 'npc') {
        this.interactables.push(new Npc(this, o.x, o.y, props));
      }
      else if (o.type === 'inspect' && props.dialogue) {
        // A rectangle you can look at (for things painted on a tile layer, like the clock)
        this.interactables.push({
          name: o.name,
          hitBody: { left: o.x, right: o.x + o.width, top: o.y, bottom: o.y + o.height },
          interact: () => Dialogue.open(props.dialogue),
        });
      }
      else if (o.type === 'door') this.doors.push({ name: o.name, rect: new Phaser.Geom.Rectangle(o.x, o.y, o.width, o.height), ...props });
    }

    for (const [name, e] of exits) {
      const drawn = this.doors.find(d => d.name === name);
      const rules = { needs: e.needs, blocked: e.blocked, pushBack: e.pushBack };
      if (drawn) Object.assign(drawn, rules);
      else this.doors.push({ name, rect: new Phaser.Geom.Rectangle(e.x, e.y, e.width, e.height), map: e.to, spawn: e.spawn, ...rules });
    }

    // Small things placed on top of furniture (food on a table, a vase on a dresser)
    // would sort behind it, since they sit higher up the screen. Like in Tiled,
    // something placed later on top of a prop draws over it.
    this.props.forEach((p, i) => {
      const x = p.img.x + p.img.displayWidth / 2, y = p.img.y - 1;
      for (const q of this.props.slice(0, i)) {
        const b = q.img.getBounds();
        if (q.img.depth > p.img.depth && b.contains(x, y)) {
          p.img.setDepth(q.img.depth + 0.1);
          // Something you can inspect on a table: reach it from any side of the table
          if (p.interactable && q.zone) {
            const a = p.interactable.hitBody, t = q.zone.body;
            p.interactable.hitBody = {
              left: Math.min(a.left, t.left), right: Math.max(a.right, t.right),
              top: Math.min(a.top, t.top), bottom: Math.max(a.bottom, t.bottom),
            };
          }
        }
      }
    });

    // Collision rectangles
    const col = map.getObjectLayer('Collision');
    for (const o of col ? col.objects : []) {
      const z = this.add.zone(o.x + o.width / 2, o.y + o.height / 2, o.width, o.height);
      this.solids.add(z);
    }

    // Player
    spawn = TowerQuiz.arrival(this) || spawn;
    this.player = new Player(this, spawn.x, spawn.y);
    if (spawn.facing) this.player.facing = spawn.facing;
    this.physics.add.collider(this.player, this.solids);
    for (const l of this.tileLayers) this.physics.add.collider(this.player, l);

    // Camera
    const cam = this.cameras.main;
    // Small maps (like rooms) sit in the middle of the screen
    const bw = Math.max(map.widthInPixels, cam.width), bh = Math.max(map.heightInPixels, cam.height);
    cam.setBounds((map.widthInPixels - bw) / 2, (map.heightInPixels - bh) / 2, bw, bh);
    cam.setRoundPixels(true);
    this.followPlayer(cam);
    cam.setBackgroundColor(raw.backgroundcolor || '#1c1a2e');

    this.setupInput();
    this.physics.world.drawDebug = CONFIG.debug;
    if (!CONFIG.debug) this.physics.world.debugGraphic?.clear();

    // Villagers who just have something to say (src/data/villagers.js)
    for (const [id, v] of Object.entries(VILLAGERS)) {
      if (v.map !== this.mapKey) continue;
      const at = this.points[id] || v;
      this.interactables.push(new Npc(this, at.x, at.y, { ...v, sprite: id }));
    }
    ReindeerQuest.setup(this);
    TowerQuiz.setup(this);

    // A cutscene for this map that hasn't played yet?
    const cs = CONFIG.skipCutscenes ? null :
      Object.values(CUTSCENES).find(c => c.map === this.mapKey && !(c.once && GameState.has(c.once)));
    if (cs) {
      Cutscene.play(this, cs);
    } else cam.fadeIn(300);
  }

  // Smooth camera follow that only ever scrolls by whole pixels. Phaser's own
  // startFollow scrolls by fractions, and then props, ground and player each round
  // to the next pixel at a different moment, which makes them shake while walking.
  followPlayer(cam) {
    const ease = 0.12;   // 1 = locked to the player, smaller = trails behind more
    const p = this.player, body = p.body;
    // Where the camera wants to be, from the body's position (it moves in even steps).
    // body.x + offX is the scroll that puts her in the middle of the screen.
    const offX = p.displayOriginX - body.offset.x - cam.width / 2;
    const offY = p.displayOriginY - body.offset.y - cam.height / 2;
    let x = cam.clampX(p.x - cam.width / 2), y = cam.clampY(p.y - cam.height / 2);

    const step = () => {
      // A cutscene can point the camera somewhere else for a while (its `look` step)
      const toX = this.lookAt ? this.lookAt.x - cam.width / 2 : body.x + offX;
      const toY = this.lookAt ? this.lookAt.y - cam.height / 2 : body.y + offY;
      x = cam.clampX(x + (toX - x) * ease);
      y = cam.clampY(y + (toY - y) * ease);
    };
    // Just for drawing, put her on a whole pixel and the camera a whole number of
    // pixels away, so she holds still on screen. Her real position is put back after.
    let realX, realY;
    const beforeDraw = () => {
      realX = p.x; realY = p.y;
      p.setPosition(Math.round(realX), Math.round(realY));
      cam.setScroll(
        p.x - Math.round(body.x + offX + cam.width / 2 - x),
        p.y - Math.round(body.y + offY + cam.height / 2 - y));
    };
    const afterDraw = () => p.setPosition(realX, realY);

    this.physics.world.on('worldstep', step);
    this.events.on('prerender', beforeDraw);
    this.events.on('render', afterDraw);
    this.events.once('shutdown', () => {
      this.events.off('prerender', beforeDraw);
      this.events.off('render', afterDraw);
    });
  }

  // Props painted into a tile layer with the stamp brush (instead of placed as objects)
  // are turned into normal props, and the gap is filled with the layer's usual tile.
  propsPaintedAsTiles(layer) {
    const counts = {};
    const found = [];
    for (const row of layer.data) for (const tile of row) {
      if (this.propInfo[tile.index]) found.push(tile);
      else if (tile.index > 0) counts[tile.index] = (counts[tile.index] || 0) + 1;
    }
    if (!found.length) return;
    const common = Number(Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || -1);
    const ts = this.map.tileWidth;
    for (const tile of found) {
      this.addProp({ gid: tile.index, x: tile.x * ts, y: (tile.y + 1) * ts }, {});
      tile.index = layer.name === 'Ground' ? common : -1;
    }
  }

  // A prop placed in Tiled from the "props" tileset. Gets a collision box at its base.
  addProp(o, objProps) {
    const info = this.propInfo[o.gid & 0x1fffffff] || this.sheetTile(o.gid & 0x1fffffff);
    if (!info) return;
    // Props a cutscene took away stay gone
    const id = `${this.mapKey}:${o.name || `${info.key}@${Math.round(o.x)},${Math.round(o.y)}`}`;
    if (GameState.has(`gone:${id}`)) return;
    // Tiled tile objects are anchored bottom-left
    // A sprite (not a plain image) so animals can play their animation
    const img = this.add.sprite(o.x, o.y, info.key, info.frame).setOrigin(0, 1);
    if (o.width && o.height) img.setDisplaySize(o.width, o.height);
    img.setFlipX(!!(o.gid & 0x80000000));
    img.setDepth(o.y);
    img.setVertexRoundMode('fullAuto');   // whole pixels, also when flipped or resized
    const entry = { id, name: o.name, key: info.key, img, gid: o.gid & 0x1fffffff };
    this.props.push(entry);

    const p = { ...info.props, ...objProps };
    let body = null;
    if (p.collide !== false) {
      const bw = p.bodyWidth ?? Math.round(img.displayWidth * 0.6);
      const bh = p.bodyHeight ?? Math.min(10, Math.round(img.displayHeight * 0.3));
      const z = this.add.zone(o.x + img.displayWidth / 2, o.y - bh / 2, bw, bh);
      this.solids.add(z);
      body = z.body;
      entry.zone = z;
    }
    if (p.puzzle) {
      entry.interactable = {
        hitBody: body || { left: o.x, right: o.x + img.displayWidth, top: o.y - img.displayHeight, bottom: o.y },
        interact: () => this.inspectPuzzle(entry, p.puzzle),
      };
      this.interactables.push(entry.interactable);
      const pz = PUZZLES[p.puzzle];
      if (pz && GameState.has(`solved:${p.puzzle}`)) this.showOpened(entry, pz);
    } else if (p.dialogue) {
      entry.interactable = {
        hitBody: body || { left: o.x, right: o.x + img.displayWidth, top: o.y - img.displayHeight, bottom: o.y },
        interact: () => Dialogue.open(p.dialogue),
      };
      this.interactables.push(entry.interactable);
    }
    if (typeof ANIMALS !== 'undefined' && ANIMALS[info.key]) this.animateProp(img, info.key, o);
  }

  // Animals from the "animals" tileset loop their idle animation (src/data/animals.js).
  // The frames are a bit bigger than the still picture, so shift to keep it in place.
  animateProp(img, key, o) {
    const a = ANIMALS[key];
    if (!this.anims.exists(`animal:${key}`)) return;
    const sx = img.scaleX, sy = img.scaleY;
    img.play({ key: `animal:${key}`, startFrame: Phaser.Math.Between(0, a.frames.length - 1) });
    img.setPosition(o.x - (img.flipX ? a.dxFlipped : a.dx) * sx, o.y + a.dy * sy);
  }

  // A single tile from a regular tile sheet, as { key, frame, props }
  sheetTile(gid) {
    const s = this.sheetInfo.find(t => gid >= t.first && gid < t.first + t.count);
    if (!s) return null;
    const id = gid - s.first;
    const tex = this.textures.get(s.key);
    const frame = `tile${id}`;
    if (!tex.has(frame)) {
      const col = id % s.cols, row = Math.floor(id / s.cols);
      tex.add(frame, 0, s.margin + col * (s.w + s.spacing), s.margin + row * (s.h + s.spacing), s.w, s.h);
    }
    return { key: s.key, frame, props: s.tiles[id] || {} };
  }

  setupInput() {
    const kb = this.input.keyboard;
    const keys = {};
    for (const [action, names] of Object.entries(CONFIG.keys)) {
      keys[action] = names.map(n => kb.addKey(Phaser.Input.Keyboard.KeyCodes[n]));
    }
    // Remember taps between frames, so even a very quick press is never missed
    this.tapped = new Set();
    kb.on('keydown', e => {
      for (const [action, list] of Object.entries(keys)) {
        if (list.some(k => k.keyCode === e.keyCode)) this.tapped.add(action);
      }
    });
    this.inputState = {
      isDown: a => keys[a].some(k => k.isDown),
      justDown: a => this.tapped.has(a),
    };
    kb.on('keydown-F3', () => {
      CONFIG.debug = !CONFIG.debug;
      this.physics.world.drawDebug = CONFIG.debug;
      if (!CONFIG.debug) this.physics.world.debugGraphic?.clear();
      else if (!this.physics.world.debugGraphic) this.physics.world.createDebugGraphic();
    });
  }

  update(_, delta) {
    const pressed = this.inputState.justDown('interact');
    this.tapped.clear();

    if (PhraseInput.isOpen || Note.isOpen || QuizBox.isOpen) {
      this.player.update(this.inputState, true);
      return;
    }
    if (Cutscene.active) {
      Dialogue.update(delta / 1000, pressed);
      return;
    }
    if (Dialogue.isOpen) {
      this.player.update(this.inputState, true);
      Dialogue.update(delta / 1000, pressed);
      return;
    }

    this.player.update(this.inputState, false);
    if (pressed) this.tryInteract();
    if (!Cutscene.active && !Dialogue.isOpen) ReindeerQuest.update(this);
    if (!Cutscene.active && !Dialogue.isOpen) TowerQuiz.update(this);
    this.checkDoors();
  }

  tryInteract() {
    // Check a near and a far point, so thin things (presents) and big ones both work
    const pts = [this.player.facingPoint(4), this.player.facingPoint(10)];
    const hit = this.interactables.find(i => {
      const b = i.hitBody;
      return b && b.enable !== false && pts.some(pt => pt.x >= b.left - 2 && pt.x <= b.right + 2 && pt.y >= b.top - 2 && pt.y <= b.bottom + 2);
    });
    if (hit) hit.interact(this);
  }

  // Door rectangles in Tiled: properties "map" (target map) and "spawn" (spawn point name there)
  // Take a prop out of the world (e.g. the witch steals it). Returns its image.
  removeProp(entry) {
    this.props = this.props.filter(p => p !== entry);
    if (entry.zone) entry.zone.destroy();
    if (entry.interactable) this.interactables = this.interactables.filter(i => i !== entry.interactable);
    GameState.set(`gone:${entry.id}`);
    return entry.img;
  }

  // A prop with a code lock (src/data/puzzles.js)
  inspectPuzzle(entry, name) {
    const pz = PUZZLES[name];
    if (!pz) { console.warn('[puzzle] missing', name); return; }
    if (GameState.has(`solved:${name}`)) { if (pz.note) Note.show(pz.note, null, pz.noteStyle); return; }
    Dialogue.open(pz.locked, () => PhraseInput.open(pz.prompt || 'Enter the code:', answer => {
      if (answer === null) return;
      if (PhraseInput.matches(answer, pz.answer)) {
        GameState.set(`solved:${name}`);
        if (pz.flag) GameState.set(pz.flag);
        this.showOpened(entry, pz);
        Dialogue.open(pz.opened || [{ text: 'It opens!' }], () => { if (pz.note) Note.show(pz.note, null, pz.noteStyle); });
      } else Dialogue.open(pz.wrong || [{ text: 'That\'s not it.' }]);
    }, pz.format));
  }

  showOpened(entry, pz) {
    if (!pz.openTile) return;
    const t = this.sheetTile(entry.gid + pz.openTile);
    if (t) entry.img.setTexture(t.key, t.frame);
  }

  // Spell-locked door: she types a phrase to break the spell
  askPhrase(door, phrase) {
    PhraseInput.open('Speak the phrase:', answer => {
      if (answer === null) return;
      if (PhraseInput.matches(answer, phrase)) {
        GameState.clear(`locked:${door.name}`);
        GameState.set(`unlocked:${door.name}`);
        Cutscene.play(this, { steps: [
          { sparkle: door.name, count: 40, hold: 700 },
          { say: 'phrase_right' },
        ] });
      } else {
        Dialogue.open('phrase_wrong');
      }
    });
  }

  // Move her a little away from a door she can't go through
  stepBack(dir) {
    const back = { up: [0, -8], down: [0, 8], left: [-8, 0], right: [8, 0] }[dir] || [0, -8];
    this.player.body.reset(this.player.x + back[0], this.player.y + back[1]);
  }

  checkDoors() {
    if (this.changingMap) return;
    const b = this.player.body;
    const door = this.doors.find(d => d.rect.contains(b.center.x, b.center.y));
    if (!door) return;
    // Not open yet at this point in the story (`needs` in exits.js)
    if (door.needs && !GameState.has(door.needs)) {
      this.stepBack(door.pushBack);
      Dialogue.open(door.blocked || 'door_locked');
      return;
    }
    // Locked by a cutscene (lockDoor step): show the message and step her back
    if (door.name && GameState.has(`locked:${door.name}`)) {
      this.stepBack({ up: 'down', down: 'up', left: 'right', right: 'left' }[this.player.facing]);
      const phrase = GameState.doorPhrases[door.name];
      Dialogue.open(GameState.doorMessages[door.name] || 'door_locked', phrase && (() => this.askPhrase(door, phrase)));
      return;
    }
    this.leaveTo(door);
  }

  // Fade out and go to another map
  leaveTo({ map, spawn }) {
    if (this.changingMap) return;
    this.changingMap = true;
    this.cameras.main.fadeOut(250);
    this.cameras.main.once('camerafadeoutcomplete', () =>
      this.scene.restart({ map: map || this.mapKey, spawn: spawn || 'player' }));
  }
}

// Tiled properties array -> plain object
function toObj(props) {
  if (!Array.isArray(props)) return props || {};
  const o = {};
  for (const p of props || []) o[p.name] = p.value;
  return o;
}
