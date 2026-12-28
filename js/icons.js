// Small drawings used next to text.
(() => {
  const shapes = {
    star: '<path d="M16 2l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#ffc24c"/>',
    gem: '<path d="M9 4h14l6 8-13 17L3 12z" fill="#a86cff"/><path d="M16 29L11 12h10z" fill="#dcc0ff"/>',
    flame: '<path d="M16 2q9 8 8 17a8 8 0 0 1-16 1q0-6 5-9 0 4 2 5 3-6 1-14z" fill="#ff7a3c"/><path d="M16 17q5 5 3 9a4 4 0 0 1-7-1q0-4 4-8z" fill="#ffd45c"/>',
    lock: '<path d="M9 14v-4a7 7 0 0 1 14 0v4" fill="none" stroke="#e8e0ff" stroke-width="3.500"/><rect x="5" y="13" width="22" height="16" rx="4" fill="#ffc24c"/><circle cx="16" cy="20" r="2.500" fill="#34204f"/><path d="M15 20h2v5h-2z" fill="#34204f"/>',
    check: '<circle cx="16" cy="16" r="14" fill="#4aa83c" stroke="#c8f0b0" stroke-width="2"/><path d="M9 16l5 5 9-10" stroke="#fff" stroke-width="3.500" fill="none" stroke-linecap="round"/>',
    turn: '<path d="M26 13A11 11 0 0 0 7 10M6 19a11 11 0 0 0 19 3" stroke="#f0e4ff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M7 3v8h8M25 29v-8h-8" stroke="#f0e4ff" stroke-width="3" fill="none"/>',
    faceNo: '<circle cx="16" cy="16" r="14" fill="#ff9aa8"/><path d="M10 12l4 2M22 12l-4 2M10 23q6-6 12 0" stroke="#7a1428" stroke-width="2.500" fill="none" stroke-linecap="round"/>',
    faceUnsure: '<circle cx="16" cy="16" r="14" fill="#ffd45c"/><path d="M11 12v3M21 12v3M11 22h10" stroke="#6a3c04" stroke-width="2.800" stroke-linecap="round"/>',
    faceYes: '<circle cx="16" cy="16" r="14" fill="#a8e07c"/><path d="M11 11v3M21 11v3M9 18q7 9 14 0" stroke="#1c5428" stroke-width="2.800" fill="none" stroke-linecap="round"/>',
  };

  globalThis.Wordly.icon = (name) => `<svg viewBox="0 0 32 32" aria-hidden="true">${shapes[name]}</svg>`;
})();
