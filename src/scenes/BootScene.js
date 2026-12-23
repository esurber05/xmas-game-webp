// Loads every image, sheet and map, then builds the animations.
class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    this.drawLoadingBar();

    // Characters
    for (const [id, c] of Object.entries(CHARACTERS)) {
      for (const [anim, s] of Object.entries(c.sheets)) {
        this.load.spritesheet(`${id}-${anim}`, s.file, { frameWidth: 32, frameHeight: 32 });
      }
    }

    // Animal sprite sheets (src/data/animals.js)
    for (const a of Object.values(ANIMALS)) this.loadOnce(a.sheet);

    this.loadOnce(QUESTS.tower.columnImage);
    this.loadOnce(QUESTS.tower.openDoor.image);
    this.loadOnce(QUESTS.tower.gift.present);
    this.loadOnce(QUESTS.tower.gift.picture);   // so it's ready the moment the gift opens

    // Maps. When a map loads, also load every image its tilesets use,
    // so new props added in Tiled show up without touching code.
    for (const [key, file] of Object.entries(CONFIG.maps)) {
      this.load.tilemapTiledJSON(key, file);
      this.load.once(`filecomplete-tilemapJSON-${key}`, () => this.loadMapImages(key, file));
    }
  }

  loadMapImages(key, mapFile) {
    const data = this.cache.tilemap.get(key).data;
    const dir = mapFile.substring(0, mapFile.lastIndexOf('/') + 1);
    for (const ts of data.tilesets) {
      if (ts.source) this.loadExternalTileset(key, dir, ts);
      else this.loadTilesetImages(dir, ts);
    }
  }

  loadTilesetImages(dir, ts) {
    if (ts.image) this.loadOnce(resolvePath(dir, ts.image));
    for (const t of ts.tiles || []) {
      if (t.image) this.loadOnce(resolvePath(dir, t.image));
    }
  }

  // Tilesets Tiled saved as separate .tsx files: read the file and copy its
  // contents into the map, as if it had been embedded.
  loadExternalTileset(mapKey, dir, ts) {
    const file = resolvePath(dir, ts.source);
    const xmlKey = `tsx:${file}`;
    this.load.xml(xmlKey, file);
    this.load.once(`filecomplete-xml-${xmlKey}`, () => {
      const doc = this.cache.xml.get(xmlKey);
      const root = doc && doc.querySelector('tileset');
      if (!root) { console.error(`[map ${mapKey}] couldn't read tileset ${file}`); return; }
      // Paths inside the .tsx are relative to the .tsx itself
      const tsxDir = file.substring(0, file.lastIndexOf('/') + 1);
      const rel = p => relativePath(dir, resolvePath(tsxDir, p));
      const num = (el, a, d = 0) => Number(el.getAttribute(a) ?? d);
      const props = el => [...el.querySelectorAll(':scope > properties > property')].map(p => ({
        name: p.getAttribute('name'), type: p.getAttribute('type') || 'string',
        value: parseProp(p.getAttribute('type'), p.getAttribute('value') ?? p.textContent),
      }));

      const firstgid = ts.firstgid;
      for (const k of Object.keys(ts)) delete ts[k];
      Object.assign(ts, {
        firstgid,
        name: root.getAttribute('name'),
        tilewidth: num(root, 'tilewidth'), tileheight: num(root, 'tileheight'),
        tilecount: num(root, 'tilecount'), columns: num(root, 'columns'),
        margin: num(root, 'margin'), spacing: num(root, 'spacing'),
        properties: props(root),
      });
      const img = root.querySelector(':scope > image');
      if (img) Object.assign(ts, { image: rel(img.getAttribute('source')), imagewidth: num(img, 'width'), imageheight: num(img, 'height') });
      const tiles = [...root.querySelectorAll(':scope > tile')].map(t => {
        const out = { id: num(t, 'id'), properties: props(t) };
        const ti = t.querySelector(':scope > image');
        if (ti) Object.assign(out, { image: rel(ti.getAttribute('source')), imagewidth: num(ti, 'width'), imageheight: num(ti, 'height') });
        return out;
      });
      if (tiles.length) ts.tiles = tiles;
      this.loadTilesetImages(dir, ts);
    });
  }

  // Each image's texture key is its path, e.g. "assets/props/pine.png"
  loadOnce(file) {
    if (!this.textures.exists(file)) this.load.image(file, file);
  }

  create() {
    // Build animations: "<character>-<anim>-<down|up|side>"
    for (const [id, c] of Object.entries(CHARACTERS)) {
      for (const [anim, s] of Object.entries(c.sheets)) {
        const tex = `${id}-${anim}`;
        for (const dir of ['down', 'up', 'side']) {
          let frames;
          if (Array.isArray(s.frames?.[dir])) frames = s.frames[dir];
          else if (c.rows && c.rows[dir] !== undefined) {
            const start = c.rows[dir] * s.frames;
            frames = Array.from({ length: s.frames }, (_, i) => start + i);
          } else continue;
          this.anims.create({
            key: `${tex}-${dir}`,
            frames: frames.map(f => ({ key: tex, frame: f })),
            frameRate: s.fps,
            repeat: -1,
          });
        }
      }
    }
    // Animal idle loops: "animal:<still picture path>"
    for (const [key, a] of Object.entries(ANIMALS)) {
      const tex = this.textures.get(a.sheet);
      if (!tex || tex.key === '__MISSING') continue;
      const frames = a.frames.map(([x, y], i) => {
        const name = `anim${i}`;
        if (!tex.has(name)) tex.add(name, 0, x, y, a.w, a.h);
        return { key: a.sheet, frame: name };
      });
      this.anims.create({ key: `animal:${key}`, frames, frameRate: a.fps, repeat: -1 });
    }
    this.scene.start('Title');
  }

  drawLoadingBar() {
    const { width, height } = this.scale;
    const bar = this.add.rectangle(width / 2 - 60, height / 2, 0, 6, 0xffe9c4).setOrigin(0, 0.5);
    this.add.rectangle(width / 2, height / 2, 124, 10).setStrokeStyle(1, 0xffe9c4);
    this.load.on('progress', p => { bar.width = 120 * p; });
  }
}

// Resolve "../assets/x.png" relative to "maps/"
function resolvePath(dir, rel) {
  const parts = (dir + rel).split('/');
  const out = [];
  for (const p of parts) {
    if (p === '..') out.pop();
    else if (p !== '.' && p !== '') out.push(p);
  }
  return out.join('/');
}

// The opposite: "assets/x.png" as seen from "maps/" -> "../assets/x.png"
function relativePath(dir, path) {
  const from = dir.split('/').filter(Boolean), to = path.split('/');
  let i = 0;
  while (i < from.length && i < to.length - 1 && from[i] === to[i]) i++;
  return '../'.repeat(from.length - i) + to.slice(i).join('/');
}

function parseProp(type, v) {
  if (type === 'bool') return v === 'true';
  if (type === 'int' || type === 'float') return Number(v);
  return v;
}
