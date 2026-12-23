// The gift, opened close up: the box wobbles, the lid flies off, and the picture inside appears.
// GiftBox.open({ present, picture, text }, onClose)
window.GiftBox = {
  open({ present, picture, text }, onClose) {
    const get = id => document.getElementById(id);
    const box = get('gift');
    for (const id of ['gift-lid', 'gift-base']) get(id).style.backgroundImage = `url("${present}")`;
    get('gift-picture').src = picture;
    get('gift-text').textContent = text;
    box.className = '';
    box.hidden = false;

    const wait = ms => new Promise(r => setTimeout(r, ms));
    const run = async () => {
      await wait(600);
      box.className = 'wobble';
      await wait(1500);
      box.className = 'opening';   // the lid flies off in a burst of light
      await wait(900);
      box.className = 'open';      // the picture
      // A moment to take it in, so a stray key press can't skip it
      await wait(2500);
      box.className = 'open done';
      window.addEventListener('keydown', close, true);
      box.addEventListener('pointerdown', close);
    };
    const close = e => {
      if (e.type === 'keydown') {
        if (e.repeat || ![' ', 'Enter', 'Escape', 'e', 'E'].includes(e.key)) return;
        e.preventDefault();
      }
      e.stopPropagation();
      window.removeEventListener('keydown', close, true);
      box.removeEventListener('pointerdown', close);
      box.hidden = true;
      setTimeout(onClose, 0);
    };
    run();
  },
};
