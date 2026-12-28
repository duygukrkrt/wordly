import test from 'node:test';
import assert from 'node:assert/strict';
import '../js/dates.js';
import '../js/rules.js';

const { dates, rules } = globalThis.Wordly;
const TODAY = '2026-03-10';

const card = (id, day, extra = {}) => ({ id, en: id, tr: id, day, at: 0, uTr: false, uEn: false, ...extra });
const ids = (cards) => cards.map((item) => item.id).sort();

test('days cross months and years', () => {
  assert.equal(dates.addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(dates.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(dates.daysBetween('2026-03-20', '2026-04-05'), 16);
});

test('the daily review has only the cards from yesterday', () => {
  const cards = [card('old', '2026-03-08'), card('yesterday', '2026-03-09'), card('today', TODAY)];
  const review = rules.dailyReview(cards, TODAY);
  assert.deepEqual(ids(review.cards), ['yesterday']);
  assert.equal(review.isYesterday, true);
});

test('after a skipped day the review uses the last day with cards, never two days', () => {
  const cards = [card('a', '2026-03-05'), card('b', '2026-03-07'), card('today', TODAY)];
  const review = rules.dailyReview(cards, TODAY);
  assert.deepEqual(ids(review.cards), ['b']);
  assert.equal(review.isYesterday, false);
});

test('there is no daily review on the first day', () => {
  assert.deepEqual(rules.dailyReview([card('today', TODAY)], TODAY).cards, []);
});

test('the five day review opens five days after the first card', () => {
  const cards = [card('a', '2026-03-06')];
  assert.equal(rules.fiveDayReview(cards, '', TODAY).due, false);
  assert.equal(rules.fiveDayReview(cards, '', TODAY).daysLeft, 1);
  assert.equal(rules.fiveDayReview(cards, '', '2026-03-11').due, true);
});

test('a finished five day review starts a new cycle without the old cards', () => {
  const cards = [card('a', '2026-03-05'), card('b', '2026-03-12')];
  const review = rules.fiveDayReview(cards, TODAY, '2026-03-17');
  assert.equal(review.start, '2026-03-12');
  assert.deepEqual(ids(review.cards), ['b']);
});

test('a deck asks every card once in each direction and never twice in a row', () => {
  const cards = ['a', 'b', 'c', 'd'].map((id) => card(id, TODAY));
  for (let round = 0; round < 200; round++) {
    const deck = rules.buildDeck(cards);
    assert.equal(new Set(deck.map((item) => item.id + item.ask)).size, 8);
    deck.slice(1).forEach((item, i) => assert.notEqual(item.id, deck[i].id));
  }
});

test('the unsure deck asks only the unsure side', () => {
  const cards = [card('a', TODAY, { uTr: true }), card('b', TODAY, { uEn: true }), card('c', TODAY)];
  const deck = rules.buildUnsureDeck(cards).sort((x, y) => (x.id < y.id ? -1 : 1));
  assert.deepEqual(deck, [{ id: 'a', ask: 'en' }, { id: 'b', ask: 'tr' }]);
});

test('the streak survives until the day is over', () => {
  assert.equal(rules.streak(['2026-03-08', '2026-03-09'], TODAY), 2);
  assert.equal(rules.streak(['2026-03-08', '2026-03-09', TODAY], TODAY), 3);
  assert.equal(rules.streak(['2026-03-07'], TODAY), 0);
});

test('seven goal days complete a region and open the next one', () => {
  const [first, second, third] = rules.journey(7);
  assert.deepEqual([first.done, first.stars], [true, 3]);
  assert.deepEqual([second.open, second.steps], [true, 0]);
  assert.equal(third.open, false);
});

test('charts cover today, seven days and four weeks', () => {
  const cards = [card('a', TODAY, { at: new Date(2026, 2, 10, 9).getTime() }), card('b', '2026-03-04'), card('c', '2026-02-20')];
  assert.deepEqual(rules.chart(cards, 'day', TODAY).map((bar) => bar.count), [0, 0, 1, 0, 0, 0]);
  assert.deepEqual(rules.chart(cards, 'week', TODAY).map((bar) => bar.count), [1, 0, 0, 0, 0, 0, 1]);
  assert.deepEqual(rules.chart(cards, 'month', TODAY).map((bar) => bar.count), [0, 1, 0, 2]);
});
