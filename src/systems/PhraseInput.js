// A box where she types a phrase (used for spell-locked doors).
// PhraseInput.open('Speak the phrase:', answer => { ... })   answer is null if she cancels.
window.PhraseInput = {
  isOpen: false,

  // format: 'MM-DD' to only allow a date like 12-02, or leave out for any text
  open(prompt, onDone, format) {
    const box = document.getElementById('phrase');
    const input = document.getElementById('phrase-input');
    document.getElementById('phrase-prompt').textContent = prompt;
    input.value = '';
    input.placeholder = format || '';
    input.maxLength = format === 'MM-DD' ? 5 : 60;
    box.hidden = false;
    this.isOpen = true;
    setTimeout(() => input.focus(), 0);

    const finish = answer => {
      box.hidden = true;
      input.removeEventListener('keydown', onKey);
      input.removeEventListener('keyup', stop);
      input.blur();
      this.cleanup?.();
      // Let this frame's key press finish before the game listens again
      setTimeout(() => { this.isOpen = false; onDone(answer); }, 0);
    };
    // Keep typed keys away from the game (so Space, W, A, S, D type normally)
    const stop = e => e.stopPropagation();
    const onKey = e => {
      e.stopPropagation();
      if (e.key === 'Enter') {
        e.preventDefault();
        if (format === 'MM-DD' && !/^\d\d-\d\d$/.test(input.value)) return;   // not a full date yet
        finish(input.value);
      }
      else if (e.key === 'Escape') { e.preventDefault(); finish(null); }
    };
    // No leading spaces (the Space that closed the last line can land here)
    const noLead = () => {
      if (format === 'MM-DD') {
        const digits = input.value.replace(/\D/g, '').slice(0, 4);
        input.value = digits.length > 2 ? `${digits.slice(0, 2)}-${digits.slice(2)}` : digits;
      } else if (input.value.trim() === '') input.value = '';
    };
    input.addEventListener('keydown', onKey);
    input.addEventListener('keyup', stop);
    input.addEventListener('input', noLead);
    this.cleanup = () => input.removeEventListener('input', noLead);
  },

  // "I love you more!" and "i  LOVE you more" both count
  matches(answer, phrase) {
    const clean = s => (s || '').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
    return clean(answer) === clean(phrase);
  },
};
