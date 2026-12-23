// Dialogue box: typewriter text, name, portrait. Lives in the HTML (see index.html).
window.Dialogue = {
  lines: [],
  index: 0,
  shown: 0,
  onDone: null,
  charsPerSecond: 40,

  get isOpen() { return this.lines.length > 0; },

  // id: a key in DIALOGUE, or an array of lines
  open(id, onDone) {
    let entry = Array.isArray(id) ? id : DIALOGUE[id];
    if (!entry) { console.warn('[dialogue] missing id:', id); return; }

    // Pick the variant for the most recent flag that's set, else "default"
    if (!Array.isArray(entry)) {
      const flag = Object.keys(entry).filter(k => k !== 'default' && GameState.has(k)).pop();
      entry = entry[flag || 'default'];
    }

    this.lines = entry;
    this.index = 0;
    this.onDone = onDone || null;
    this.el = this.el || {
      box: document.getElementById('dialogue'),
      name: document.getElementById('dialogue-name'),
      text: document.getElementById('dialogue-text'),
      portrait: document.getElementById('dialogue-portrait'),
      next: document.getElementById('dialogue-next'),
    };
    this.el.box.hidden = false;
    this.showLine();
  },

  showLine() {
    const line = this.lines[this.index];
    if (line.set) GameState.set(line.set);
    this.full = this.fill(line.text);
    this.shown = 0;

    const who = line.who && CHARACTERS[line.who];
    const name = line.who === 'player' ? CONFIG.playerName : (who && who.name) || line.name || '';
    this.el.name.textContent = this.fill(name);

    const p = this.el.portrait;
    if (who && who.portrait) {
      const f = PORTRAIT_FACES[line.face || 'neutral'] || 0;
      p.style.backgroundImage = `url("${who.portrait}")`;
      p.style.backgroundPosition = `${-(f % 4) * 128}px ${-Math.floor(f / 4) * 128}px`;
    } else {
      p.removeAttribute('style');
    }
    this.render();
  },

  fill(s) { return (s || '').replaceAll('{player}', CONFIG.playerName); },

  // Called every frame by the scene. `pressed` = interact key pressed this frame.
  update(dt, pressed) {
    if (!this.isOpen) return;
    if (this.shown < this.full.length) {
      this.shown = Math.min(this.full.length, this.shown + dt * this.charsPerSecond);
      this.render();
    }
    if (!pressed || this.waitingNote) return;
    if (this.shown < this.full.length) { this.shown = this.full.length; this.render(); }
    else if (this.lines[this.index].note) this.showNote(this.lines[this.index]);
    else this.next();
  },

  next() {
    if (this.index + 1 < this.lines.length) { this.index++; this.showLine(); }
    else this.close();
  },

  // Close-up of a handwritten note, then carry on with the dialogue
  showNote(line) {
    this.waitingNote = true;
    this.el.box.hidden = true;
    Note.show(this.fill(line.note), () => {
      this.waitingNote = false;
      if (this.index + 1 < this.lines.length) this.el.box.hidden = false;
      this.next();
    }, line.noteStyle);
  },

  render() {
    this.el.text.textContent = this.full.slice(0, Math.floor(this.shown));
    this.el.next.style.visibility = this.shown >= this.full.length ? 'visible' : 'hidden';
  },

  close() {
    this.lines = [];
    this.el.box.hidden = true;
    const cb = this.onDone; this.onDone = null;
    if (cb) cb();
  },
};
