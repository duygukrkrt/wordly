// Day helpers. A day is always a local "YYYY-MM-DD" string.
(() => {
  const pad = (n) => String(n).padStart(2, '0');

  const toKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

  const toDate = (key) => {
    const [year, month, day] = key.split('-').map(Number);
    return new Date(year, month - 1, day);
  };

  const addDays = (key, amount) => {
    const date = toDate(key);
    date.setDate(date.getDate() + amount);
    return toKey(date);
  };

  // Rounded, so days with a clock change still count as one day.
  const daysBetween = (from, to) => Math.round((toDate(to) - toDate(from)) / 86400000);

  const today = () => toKey(new Date());

  globalThis.Wordly = Object.assign(globalThis.Wordly || {}, {
    dates: { toKey, toDate, addDays, daysBetween, today },
  });
})();
