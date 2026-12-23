// A handwritten note shown close-up. Note.show('I', onClose, 'burnt')
// style: leave out for clean paper, or 'burnt' for scorched edges
window.Note = {
  isOpen: false,

  show(text, onClose, style) {
    const box = document.getElementById('note');
    document.getElementById('note-text').textContent = text;
    document.getElementById('note-paper').className = style || '';
    box.hidden = false;
    this.isOpen = true;
    const close = e => {
      if (e.type === 'keydown') {
        if (![' ', 'Enter', 'Escape', 'e', 'E'].includes(e.key)) return;
        e.preventDefault();
      }
      e.stopPropagation();
      box.hidden = true;
      window.removeEventListener('keydown', close, true);
      box.removeEventListener('pointerdown', close);
      setTimeout(() => { this.isOpen = false; if (onClose) onClose(); }, 0);
    };
    window.addEventListener('keydown', close, true);
    box.addEventListener('pointerdown', close);
  },
};
