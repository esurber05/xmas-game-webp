// A fill-in-the-blank question. She types into the blank in the middle of the sentence.
// QuizBox.open({ title, ask, hint, image }, answer => { ... })   answer is what she typed, or null if she steps away.
// ask has ____ where the blank goes. hint and image can be left out.
window.QuizBox = {
  isOpen: false,

  open({ title, ask, hint, image }, onDone) {
    const get = id => document.getElementById(id);
    const box = get('quiz'), picture = get('quiz-image');
    get('quiz-title').textContent = title;
    get('quiz-clue').textContent = hint || '';
    picture.hidden = !image;
    if (image) picture.src = image;

    const input = document.createElement('input');
    Object.assign(input, { id: 'quiz-input', type: 'text', autocomplete: 'off', spellcheck: false, maxLength: 30 });
    const [before, after = ''] = ask.split('____');
    get('quiz-ask').replaceChildren(before, input, after);

    const finish = answer => {
      box.hidden = true;
      input.blur();
      // Let this key press finish before the game listens again
      setTimeout(() => { this.isOpen = false; onDone(answer); }, 0);
    };
    input.addEventListener('keydown', e => {
      // Keep typed keys away from the game (so Space, W, A, S, D type normally)
      e.stopPropagation();
      // Still holding the key that opened the question: don't type it
      if (e.repeat && !input.value) { e.preventDefault(); return; }
      if (e.key === 'Enter' && !e.repeat && input.value.trim()) { e.preventDefault(); finish(input.value); }
      else if (e.key === 'Escape') { e.preventDefault(); finish(null); }
    });
    // No leading spaces (the Space that closed the last line can land here)
    input.addEventListener('input', () => { if (!input.value.trim()) input.value = ''; });
    // Clicking anywhere on the box puts her back in the blank
    box.onclick = () => input.focus();

    box.hidden = false;
    this.isOpen = true;
    setTimeout(() => input.focus(), 0);
  },

  // Is it right? Small spelling slips count: one wrong letter in a medium word, two in a long one.
  matches(typed, answers) {
    const clean = s => s.normalize('NFD').toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim().replace(/^the /, '');
    const t = clean(typed);
    return answers.map(clean).some(a => this.slips(t, a) <= (a.length >= 9 ? 2 : a.length >= 5 ? 1 : 0));
  },

  // How many letters are missing, extra, wrong or swapped
  slips(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  },
};
