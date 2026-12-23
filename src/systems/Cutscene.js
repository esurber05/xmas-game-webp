// Cutscenes: a list of steps played in order while the player can't move.
// The scenes themselves live in src/data/cutscenes.js. Each step is one of:
//
//   { titleCard: 'Big text', sub: 'small text', hold: 2000 }   black screen with text, then fades in
//   { fadeIn: 400 } / { fadeOut: 400 }                          fade the camera from/to black
//   { wait: 500 }                                               pause (milliseconds)
//   { say: 'dialogue_id' }  or  { say: [ ...lines ] }           show dialogue (ids from dialogue.js)
//   { place: 'player', at: 'point', facing: 'down' }            jump someone to a spot
//   { spawn: 'witch', at: 'point', facing: 'up', fade: 300 }    make a character appear
//   { walk: 'witch', to: 'point', speed: 45 }                   walk in a straight line
//   { walk: 'witch', to: ['point1', 'point2'] }                 ...or through several spots
//   { walk: 'mayor', to: 'point', background: true }            ...while the scene carries on without waiting
//   { face: 'player', dir: 'down' }                             turn to face a direction
//   { face: 'player', toward: 'witch' }                         ...or toward someone
//   { emote: 'player', text: '!' }                              little bubble over their head
//   { sparkle: 'witch' }  or  { sparkle: 'to_village' }         burst of magic sparkles on someone, a spot or a door
//   { take: 'present_red', by: 'witch' }                        someone picks up a prop and carries it over their head
//                                                               (a prop's name in Tiled, or part of its image file name)
//   { hold: 'assets/props/x.png', by: 'witch' }                 someone holds a picture of something over their head
//   { give: 'player', from: 'witch' }                           hand over what they're carrying
//   { openGift: 'gift' }                                        open a gift close up (its settings are in quests.js)
//   { scene: 'End' }                                            leave the game world for another screen (use it as the last step)
//   { lockDoor: 'to_village', say: 'door_locked',               lock a door (its name in Tiled); `say` is shown when she tries it
//     phrase: 'open sesame' }                                   ...and if there's a phrase, she can type it to unlock the door
//   { unlockDoor: 'to_village' }                                unlock it again
//   { remove: 'witch', fade: 300 }                              make a character disappear
//   { look: 'point' }  /  { look: 'player' }                    move the camera to a spot / back to her
//   { tower: 'hide' }  /  { tower: 'show' }                     the witch's tower turns into the columns / comes back
//   { set: 'flagName' }                                         set a story flag
//
// A spot ('point') can be a name, or { x, y } in pixels. Names come first from
// points in the map's Objects layer (Tiled: Insert Point, give it that name),
// then from the cutscene's own `spots` list, so you can move them in Tiled.
window.Cutscene = {
  active: false,

  async play(scene, cutscene, onDone) {
    this.active = true;
    this.scene = scene;
    // Spots from the cutscene, plus any the quests define
    this.spots = Object.assign({}, ...Object.values(QUESTS).map(q => q.spots), cutscene.spots);
    scene.actors = scene.actors || {};
    const p = scene.player;
    p.body.setVelocity(0, 0);
    p.body.moves = false;
    playFacing(p, p.charId, 'idle', p.facing);

    try {
      for (const step of cutscene.steps) await this.run(step);
    } catch (e) {
      console.error('[cutscene]', e);
    }

    scene.lookAt = null;
    if (this.overlay) { this.overlay.destroy(); this.overlay = null; }
    p.body.moves = true;
    p.body.reset(p.x, p.y);
    this.active = false;
    if (onDone) onDone();
  },

  // ---- helpers ----
  wait(ms) { return new Promise(r => this.scene.time.delayedCall(ms, r)); },
  tween(cfg) { return new Promise(r => this.scene.tweens.add({ ...cfg, onComplete: r })); },

  spot(at) {
    if (typeof at !== 'string') return at;
    const s = this.scene.points[at] || this.spots[at];
    if (!s) throw new Error(`no spot named "${at}" (add a point in Tiled or to "spots")`);
    return s;
  },

  actor(id) {
    if (id === 'player') return this.scene.player;
    const a = this.scene.actors[id];
    if (!a) throw new Error(`"${id}" isn't in the scene yet (use a spawn step first)`);
    return a;
  },

  async run(s) {
    const scene = this.scene;
    const cam = scene.cameras.main;

    if (s.titleCard !== undefined) {
      const { width: w, height: h } = cam;
      const font = { fontFamily: '"Pixelify Sans", monospace', color: '#fff4dc', resolution: 4 };
      const layer = scene.add.container(0, 0).setScrollFactor(0).setDepth(200000);
      layer.add(scene.add.rectangle(0, 0, w, h, 0x0e0c1a).setOrigin(0));
      const big = scene.add.text(w / 2, h / 2 - 6, s.titleCard, { ...font, fontSize: '24px' }).setOrigin(0.5).setAlpha(0);
      const sub = scene.add.text(w / 2, h / 2 + 16, s.sub || '', { ...font, fontSize: '11px', color: '#f2b8a2' }).setOrigin(0.5).setAlpha(0);
      layer.add([big, sub]);
      this.overlay = layer;
      await this.tween({ targets: [big, sub], alpha: 1, duration: 900 });
      await this.wait(s.hold ?? 1800);
      await this.tween({ targets: [big, sub], alpha: 0, duration: 600 });
      await this.tween({ targets: layer, alpha: 0, duration: 900 });
      layer.destroy();
      this.overlay = null;
    }
    else if (s.fadeOut !== undefined) {
      cam.fadeOut(s.fadeOut);
      await this.wait(s.fadeOut);
    }
    else if (s.fadeIn !== undefined) {
      cam.fadeIn(s.fadeIn);
      await this.wait(s.fadeIn);
    }
    else if (s.wait !== undefined) await this.wait(s.wait);
    else if (s.set !== undefined) GameState.set(s.set);
    else if (s.look !== undefined) {
      scene.lookAt = s.look === 'player' ? null : this.spot(s.look);
      await this.wait(s.hold ?? 500);
    }
    else if (s.tower !== undefined) await TowerQuiz[s.tower](scene);

    else if (s.place !== undefined) {
      const a = this.actor(s.place), at = this.spot(s.at);
      a.setPosition(at.x, at.y);
      if (a.body) a.body.reset(at.x, at.y);
      if (s.facing) this.turn(a, s.facing);
      a.setDepth(a.y);
    }
    else if (s.spawn !== undefined) {
      const at = this.spot(s.at);
      const a = scene.add.sprite(at.x, at.y, `${s.spawn}-idle`, 0).setOrigin(0.5, 1);
      a.setVertexRoundMode('fullAuto');   // whole pixels, also when flipped to face left
      a.charId = s.spawn;
      a.setDepth(a.y);
      scene.actors[s.spawn] = a;
      this.turn(a, s.facing || 'down');
      if (s.fade) { a.setAlpha(0); await this.tween({ targets: a, alpha: 1, duration: s.fade }); }
    }
    else if (s.walk !== undefined && s.background) this.run({ ...s, background: false });
    else if (s.walk !== undefined) {
      const a = this.actor(s.walk);
      const speed = s.speed || CONFIG.walkSpeed * 0.7;
      if (a.setOut) a.setOut();
      for (const target of [].concat(s.to)) {
        const to = this.spot(target);
        const dx = to.x - a.x, dy = to.y - a.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 1) continue;
        a.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
        this.anim(a, 'walk');
        await this.tween({
          targets: a, x: to.x, y: to.y, duration: dist / speed * 1000,
          onUpdate: () => { a.setDepth(a.y); this.carry(a); },
        });
      }
      this.anim(a, 'idle');
      if (s.facing) this.turn(a, s.facing);
      if (a.arrive) a.arrive();
    }
    else if (s.face !== undefined) {
      const a = this.actor(s.face);
      if (s.toward) {
        const b = this.actor(s.toward);
        const dx = b.x - a.x, dy = b.y - a.y;
        this.turn(a, Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'));
      } else this.turn(a, s.dir);
      if (s.pause !== 0) await this.wait(s.pause ?? 250);
    }
    else if (s.emote !== undefined) {
      const a = this.actor(s.emote);
      const font = { fontFamily: '"Pixelify Sans", monospace', color: '#2a2238', fontSize: '10px', resolution: 4 };
      const x = a.x, y = a.y - 30;
      const bubble = scene.add.container(x, y).setDepth(150000).setScale(0);
      const t = scene.add.text(0, 0, s.text || '!', font).setOrigin(0.5);
      const bw = Math.max(12, t.width + 6);
      bubble.add([scene.add.rectangle(0, 0, bw, 12, 0xfff4dc).setStrokeStyle(1, 0x2a2238),
                  scene.add.triangle(0, 7, -2, 0, 2, 0, 0, 3, 0xfff4dc), t]);
      await this.tween({ targets: bubble, scale: 1, duration: 160, ease: 'Back.Out' });
      await this.wait(s.hold ?? 700);
      await this.tween({ targets: bubble, alpha: 0, duration: 200 });
      bubble.destroy();
    }
    else if (s.sparkle !== undefined) {
      const c = this.where(s.sparkle);
      const colors = [0xffffff, 0xd9b8ff, 0xffe07a, 0x9fe8ff];
      for (let i = 0; i < (s.count || 18); i++) {
        const sq = scene.add.rectangle(c.x + Phaser.Math.Between(-c.w, c.w), c.y + Phaser.Math.Between(-c.h, c.h),
          Phaser.Math.Between(1, 2), Phaser.Math.Between(1, 2), Phaser.Utils.Array.GetRandom(colors)).setDepth(150000);
        const ang = Math.random() * Math.PI * 2, r = Phaser.Math.Between(10, 22);
        scene.tweens.add({ targets: sq, x: sq.x + Math.cos(ang) * r, y: sq.y + Math.sin(ang) * r - 6, alpha: 0,
          duration: Phaser.Math.Between(500, 900), ease: 'Cubic.Out', onComplete: () => sq.destroy() });
      }
      await this.wait(s.hold ?? 300);
    }
    else if (s.take !== undefined) {
      const a = this.actor(s.by);
      const found = scene.props.filter(p => p.name === s.take || p.key.includes(s.take));
      if (!found.length) throw new Error(`no prop called "${s.take}"`);
      // closest match to whoever is taking it
      const entry = found.sort((p, q) => Phaser.Math.Distance.Between(a.x, a.y, p.img.x, p.img.y) - Phaser.Math.Distance.Between(a.x, a.y, q.img.x, q.img.y))[0];
      const img = scene.removeProp(entry);
      img.setOrigin(0.5, 1);
      img.x += img.displayWidth / 2;
      a.carrying = img;
      await this.tween({ targets: img, x: a.x, y: a.y - 24, duration: 350, ease: 'Quad.Out',
        onUpdate: () => img.setDepth(a.y + 1) });
      this.carry(a);
    }
    else if (s.hold !== undefined && s.by) {
      const a = this.actor(s.by);
      a.carrying = scene.add.image(a.x, a.y, s.hold).setOrigin(0.5, 1).setVertexRoundMode('fullAuto');
      this.carry(a);
    }
    else if (s.give !== undefined) {
      const a = this.actor(s.from), b = this.actor(s.give), img = a.carrying;
      a.carrying = null;
      img.setDepth(150000);
      await this.tween({ targets: img, x: b.x, y: b.y - 24, duration: 600, ease: 'Sine.InOut' });
      b.carrying = img;
      this.carry(b);
    }
    else if (s.openGift !== undefined) {
      const a = scene.player;
      await new Promise(r => GiftBox.open(QUESTS.tower[s.openGift], r));
      if (a.carrying) { a.carrying.destroy(); a.carrying = null; }
    }
    else if (s.scene !== undefined) scene.scene.start(s.scene);
    else if (s.lockDoor !== undefined || s.unlockDoor !== undefined) {
      const name = s.lockDoor ?? s.unlockDoor;
      if (!scene.doors.some(d => d.name === name)) throw new Error(`no door named "${name}"`);
      if (s.lockDoor !== undefined) {
        GameState.set(`locked:${name}`);
        if (s.say) GameState.doorMessages[name] = s.say;
        if (s.phrase) GameState.doorPhrases[name] = s.phrase;
      } else GameState.clear(`locked:${name}`);
    }
    else if (s.remove !== undefined) {
      const a = this.actor(s.remove);
      if (s.fade) await this.tween({ targets: a.carrying ? [a, a.carrying] : a, alpha: 0, duration: s.fade });
      if (a.carrying) a.carrying.destroy();
      a.destroy();
      delete scene.actors[s.remove];
    }
    else if (s.say !== undefined) await new Promise(r => Dialogue.open(s.say, r));
    else console.warn('[cutscene] unknown step', s);
  },

  // Keep a carried prop over their head
  carry(a) {
    if (!a.carrying) return;
    a.carrying.setPosition(a.x, a.y - 24).setDepth(a.y + 1);
  },

  // Centre and spread for sparkles: a character, a door, or a spot
  where(id) {
    const actor = id === 'player' ? this.scene.player : this.scene.actors[id];
    if (actor) return { x: actor.x, y: actor.y - 14, w: 6, h: 8 };
    const door = this.scene.doors.find(d => d.name === id);
    if (door) return { x: door.rect.centerX, y: door.rect.centerY - 4, w: door.rect.width / 2, h: 10 };
    const sp = this.spot(id);
    return { x: sp.x, y: sp.y, w: sp.w || 6, h: sp.h || 8 };
  },

  turn(a, dir) { a.facing = dir; this.anim(a, 'idle'); },
  anim(a, name) {
    const dir = a.facing === 'left' || a.facing === 'right' ? 'side' : a.facing;
    const key = this.scene.anims.exists(`${a.charId}-${name}-${dir}`) ? name : 'idle';
    playFacing(a, a.charId, key, a.facing);
  },
};
