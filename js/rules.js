// The learning rules. Nothing here touches the page or the storage.
//
// A card looks like this:
//   { id, en, tr, example, group, day, at, uTr, uEn }
//   day  the day the card was written
//   uTr  true while the learner is unsure of the Turkish side
//   uEn  true while the learner is unsure of the English side
(() => {
  const { addDays, daysBetween } = globalThis.Wordly.dates;

  const CYCLE_DAYS = 5;
  const REGION_DAYS = 7;
  const REGION_COUNT = 5;
  const STARS_PER_LEVEL = 200;

  const cardsOn = (cards, day) => cards.filter((card) => card.day === day);

  // The last day before today that has cards, or ''.
  const lastStudyDay = (cards, today) =>
    cards.reduce((latest, card) => (card.day < today && card.day > latest ? card.day : latest), '');

  // The daily review never mixes two days. It is yesterday, or the last day with
  // cards when yesterday was skipped.
  const dailyReview = (cards, today) => {
    const yesterday = addDays(today, -1);
    const day = cardsOn(cards, yesterday).length ? yesterday : lastStudyDay(cards, today);
    return { day, isYesterday: day === yesterday, cards: day ? cardsOn(cards, day) : [] };
  };

  // A five day cycle starts on the first day with cards after the last review.
  const fiveDayReview = (cards, anchor, today) => {
    const inCycle = cards.filter((card) => card.day >= (anchor || ''));
    const start = inCycle.reduce((first, card) => (!first || card.day < first ? card.day : first), '');
    if (!start) return { start: '', daysLeft: CYCLE_DAYS, due: false, cards: [] };
    const passed = daysBetween(start, today);
    return {
      start,
      daysLeft: Math.max(0, CYCLE_DAYS - passed),
      due: passed >= CYCLE_DAYS,
      cards: inCycle.filter((card) => card.day < today),
    };
  };

  const unsureCards = (cards) => cards.filter((card) => card.uTr || card.uEn);

  const shuffle = (list, random = Math.random) => {
    const result = list.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  };

  // Every card is asked once in each direction. `ask` is the side that is shown.
  const buildDeck = (cards, random = Math.random) => {
    const first = shuffle(cards.map((card) => ({ id: card.id, ask: random() < 0.5 ? 'en' : 'tr' })), random);
    const second = shuffle(first.map((item) => ({ id: item.id, ask: item.ask === 'en' ? 'tr' : 'en' })), random);
    // Do not ask the same card twice in a row where the two rounds meet.
    if (second.length > 1 && second[0].id === first[first.length - 1].id) second.push(second.shift());
    return first.concat(second);
  };

  // Only the sides the learner is unsure of.
  const buildUnsureDeck = (cards, random = Math.random) =>
    shuffle(
      unsureCards(cards).flatMap((card) => [
        ...(card.uTr ? [{ id: card.id, ask: 'en' }] : []),
        ...(card.uEn ? [{ id: card.id, ask: 'tr' }] : []),
      ]),
      random,
    );

  // Showing English tests the Turkish side, and the other way round.
  const unsureField = (ask) => (ask === 'en' ? 'uTr' : 'uEn');

  // Days in a row on which the goal was reached. Today only counts once it is reached.
  const streak = (goalDays, today) => {
    const reached = new Set(goalDays);
    let day = reached.has(today) ? today : addDays(today, -1);
    let count = 0;
    while (reached.has(day)) {
      count++;
      day = addDays(day, -1);
    }
    return count;
  };

  // Each goal day is one step. Seven steps complete a region. Steps are never lost.
  const journey = (stepCount) =>
    Array.from({ length: REGION_COUNT }, (_, index) => {
      const steps = Math.max(0, Math.min(REGION_DAYS, stepCount - index * REGION_DAYS));
      const done = steps === REGION_DAYS;
      const open = stepCount >= index * REGION_DAYS;
      return { steps, total: REGION_DAYS, done, open, stars: Math.floor((steps * 3) / REGION_DAYS) };
    });

  const starCount = (cardCount, answersByDay) =>
    cardCount * 10 + Object.values(answersByDay).reduce((sum, count) => sum + count * 5, 0);

  const level = (stars) => ({
    number: Math.floor(stars / STARS_PER_LEVEL) + 1,
    stars: stars % STARS_PER_LEVEL,
    needed: STARS_PER_LEVEL,
  });

  // Card counts for the progress chart: 'day' by hour, 'week' by day, 'month' by week.
  const chart = (cards, range, today) => {
    if (range === 'day') {
      const mine = cardsOn(cards, today);
      return [0, 4, 8, 12, 16, 20].map((hour) => ({
        from: hour,
        count: mine.filter((card) => Math.floor(new Date(card.at).getHours() / 4) * 4 === hour).length,
      }));
    }
    if (range === 'week') {
      return Array.from({ length: 7 }, (_, i) => {
        const day = addDays(today, i - 6);
        return { from: day, count: cardsOn(cards, day).length };
      });
    }
    return [3, 2, 1, 0].map((back) => {
      const to = addDays(today, -7 * back);
      const from = addDays(to, -6);
      return { from, to, count: cards.filter((card) => card.day >= from && card.day <= to).length };
    });
  };

  const sameWord = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

  globalThis.Wordly.rules = {
    cardsOn, lastStudyDay, dailyReview, fiveDayReview, unsureCards, shuffle, buildDeck,
    buildUnsureDeck, unsureField, streak, journey, starCount, level, chart, sameWord,
  };
})();
