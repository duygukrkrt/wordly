// Turns the current state into HTML. One function for each screen.
//
// Buttons carry data attributes, and app.js decides what they do:
//   data-go="garden"      open a screen
//   data-study="daily"    start or continue a deck
//   data-do="reveal"      any other action, with data-value when it needs one
(() => {
  const { dates, rules, text, icon } = globalThis.Wordly;

  const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
  const image = (name) => `assets/icons/${name}.webp`;

  const SCREENS = [
    ['home', 'nav-home'], ['library', 'nav-library'], ['cards', 'nav-cards'], ['garden', 'nav-garden'],
    ['desk', 'nav-desk'], ['map', 'nav-map'], ['progress', 'nav-progress'], ['bazaar', 'nav-settings'],
  ];

  // Where each building stands in the world picture, in percent.
  const BUILDINGS = [
    { screen: 'cards', left: 3, top: 32, right: 22.8, bottom: 65.5 },
    { screen: 'library', left: 32, top: 16, right: 50, bottom: 56.7 },
    { screen: 'progress', left: 54.5, top: 40, right: 69, bottom: 68.8 },
    { screen: 'bazaar', left: 75.2, top: 23, right: 93.5, bottom: 67.2 },
    { screen: 'garden', left: 3, top: 67, right: 18.6, bottom: 96.6 },
    { screen: 'desk', left: 26, top: 69, right: 48.8, bottom: 96.6 },
    { screen: 'map', left: 65.5, top: 65, right: 82.7, bottom: 95.5 },
  ];

  // Where the regions are in the map picture, in percent.
  const MAP_PLACES = [
    { label: [38.5, 57], spot: [36, 40] },
    { label: [76, 46], spot: [74, 34] },
    { label: [55.5, 89], spot: [55.5, 72] },
    { label: [80, 82], spot: [85, 68] },
    { label: [92, 57], spot: [92, 48] },
  ];

  const create = (state) => {
    const t = (key, ...values) => {
      const entry = text[state.settings.language][key];
      return typeof entry === 'function' ? entry(...values) : entry;
    };
    const locale = () => (state.settings.language === 'tr' ? 'tr-TR' : 'en-GB');
    const formatDay = (day, options = { day: 'numeric', month: 'long' }) => dates.toDate(day).toLocaleDateString(locale(), options);
    const number = (value) => value.toLocaleString(locale());

    const groupName = (group) => t('groups')[group] ?? group;
    const groupIds = () => [...new Set(['daily', 'computer', 'food', ...state.settings.groups])];
    const todayCards = () => rules.cardsOn(state.cards, dates.today());
    const stars = () => rules.starCount(state.cards.length, state.settings.answers);
    const isNight = () => {
      if (state.settings.time !== 'auto') return state.settings.time === 'night';
      const hour = new Date().getHours();
      return hour < 6 || hour >= 19;
    };
    const worldImage = (season, small) => `assets/world/${season}-${isNight() ? 'night' : 'day'}${small ? '-small' : ''}.webp`;

    const title = (screen) => `
      <header class="room-head">
        <button class="btn" data-go="home">${t('back')}</button>
        <div class="ribbon ${screen}"><h1>${t(screen)}</h1></div>
      </header>`;

    // One line for each kind of review, used on the home screen and in the garden.
    const reviews = () => {
      const today = dates.today();
      const daily = rules.dailyReview(state.cards, today);
      const five = rules.fiveDayReview(state.cards, state.settings.anchor, today);
      const unsure = rules.unsureCards(state.cards);
      const label = (kind, fallback) => (state.savedStudy(kind) ? t('resume') : fallback);
      return {
        daily: {
          count: daily.cards.length,
          name: !daily.day || daily.isYesterday ? t('yesterday') : t('lastDay', formatDay(daily.day)),
          done: state.settings.rev === today,
          button: label('daily', state.settings.rev === today ? t('again') : t('review')),
        },
        five: { count: five.cards.length, due: five.due, start: five.start, daysLeft: five.daysLeft, button: five.due ? label('five', t('review')) : t('inDays', five.daysLeft) },
        unsure: { count: unsure.length, button: label('unsure', t('review')) },
      };
    };

    const sky = () => {
      const { weather, season } = state.settings;
      const drops = (count, make) => Array.from({ length: count }, (_, i) => `<i style="${make(i)}"></i>`).join('');
      if (weather === 'rain') return drops(60, (i) => `left:${i * 1.75}%;--time:${0.8 + (i % 5) * 0.12}s;--wait:-${i * 0.13}s;width:2px;height:30px;background:#dff0ffb0`);
      if (weather === 'snow') return drops(55, (i) => `left:${i * 1.9}%;--time:${7 + (i % 6)}s;--wait:-${i * 0.5}s;width:${5 + (i % 5)}px;height:${5 + (i % 5)}px;border-radius:50%;background:#fff`);
      const petal = { spring: '#f08cf0', summer: '#c8a0ff', autumn: '#ffa84c' }[season];
      return petal ? drops(14, (i) => `left:${i * 7.6}%;--time:${10 + (i % 5) * 2}s;--wait:-${i * 1.6}s;width:12px;height:7px;border-radius:60% 0;background:${petal}`) : '';
    };

    const greeting = () => {
      const hour = new Date().getHours();
      const hello = hour < 5 || hour >= 18 ? 'evening' : hour < 12 ? 'morning' : 'afternoon';
      const { daily } = reviews();
      const message = !state.cards.length ? t('firstWord') : daily.count && !daily.done ? t('reviewWaiting', daily.count) : t('cheer');
      return `<div class="greeting"><b>${t(hello)}</b><p>${message}</p><img src="${image('bunny')}" alt=""></div>`;
    };

    const goalPanel = () => {
      const count = todayCards().length;
      const { goal } = state.settings;
      const message = count >= goal ? t('goalReached') : count ? t('keepGoing') : t('startToday');
      return `<section class="panel"><h2>${t('todayGoal')}</h2><div class="goal">
        <div class="ring">
          <svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="25" fill="none" stroke="#c9a8e0" stroke-width="6"/><circle cx="30" cy="30" r="25" fill="none" stroke="#5cc4c8" stroke-width="6" pathLength="100" stroke-dasharray="${Math.min(100, (count / goal) * 100)} 200" transform="rotate(-90 30 30)"/></svg>
          <div>${count}/${goal}<small>${t('words')}</small></div>
        </div>
        <p>${message}</p><button class="btn" data-go="desk">${t('addWords')}</button>
      </div></section>`;
    };

    const journeyPanel = () => `<section class="panel"><h2>${t('yourJourney')}</h2><div class="journey">${rules
      .journey(state.settings.goalDays.length)
      .map((region, i) => `<div class="${region.open ? '' : 'closed'}">
        <img src="${image(`region-${i + 1}`)}" alt="">${region.open ? '' : icon('lock')}
        <b>${t('regions')[i]}</b>
        <small>${region.open ? `<span role="img" aria-label="${t('starsOf', region.stars)}">${'★'.repeat(region.stars)}${'☆'.repeat(3 - region.stars)}</span>` : t('locked')}</small>
      </div>`).join('')}</div></section>`;

    const reviewsPanel = () => {
      const { daily, five, unsure } = reviews();
      const row = (picture, name, count, button) => `<div><img src="${image(picture)}" alt=""><span><b>${name}</b><small>${count ? t('word', count) : t('nothingYet')}</small></span>${button}</div>`;
      const button = (kind, label, on, style = '') => `<button class="btn ${style}" data-study="${kind}" ${on ? '' : 'disabled'}>${label}</button>`;
      return `<section class="panel"><h2>${t('upcoming')}</h2><div class="reviews">
        ${row('review-yesterday', daily.name, daily.count, button('daily', daily.button, daily.count))}
        ${row('review-five-day', t('fiveDay'), five.count, button('five', five.button, five.due, 'rose'))}
        ${row('review-unsure', t('unsure'), unsure.count, button('unsure', unsure.button, unsure.count, 'amber'))}
      </div></section>`;
    };

    const home = () => `
      <div class="world-scroll"><div class="world">
        <img src="${worldImage(state.settings.season)}" alt="">
        ${BUILDINGS.map(({ screen, left, top, right, bottom }) => `
          <button class="building" data-go="${screen}" style="left:${left}%;top:${top}%;width:${right - left}%;height:${bottom - top}%">
            <span class="plaque ${screen}"><b>${t(screen)}</b><small>${t(`${screen}Sub`)}</small></span>
          </button>`).join('')}
      </div></div>
      <div class="sky">${sky()}</div>
      <div class="counters">
        <span title="${t('starsLabel')}">${icon('star')}${number(stars())}</span>
        <span title="${t('gemsLabel')}">${icon('gem')}${number(state.settings.goalDays.length)}</span>
        <span>${icon('flame')}${t('streak', rules.streak(state.settings.goalDays, dates.today()))}</span>
      </div>
      ${greeting()}
      <div class="dock">${goalPanel()}${journeyPanel()}${reviewsPanel()}</div>`;

    const groupOptions = (selected) => `
      <option value="">${t('noGroup')}</option>
      ${groupIds().map((group) => `<option value="${escape(group)}" ${group === selected ? 'selected' : ''}>${escape(groupName(group))}</option>`).join('')}
      <option value="+">${t('newGroup')}</option>`;

    const cardFields = (card) => `
      <label>${t('english')}<input name="en" lang="en" maxlength="60" autocomplete="off" value="${escape(card.en)}"></label>
      <label>${t('turkish')}<input name="tr" lang="tr" maxlength="80" autocomplete="off" value="${escape(card.tr)}"></label>
      <label>${t('example')}<input name="example" lang="en" maxlength="160" autocomplete="off" value="${escape(card.example)}"></label>
      <label>${t('group')}<select name="group">${groupOptions(card.group)}</select></label>
      <label hidden>${t('newGroupName')}<input name="newGroup" maxlength="30" autocomplete="off"></label>`;

    const desk = () => `
      <div class="room scrolls"><div class="picture desk">
        <img src="assets/rooms/desk.webp" alt="">
        <form id="add" class="page" novalidate>
          <h2>${t('addTitle')}</h2>
          ${cardFields(state.draft)}
          <button class="btn">${t('save')}</button>
          <p class="message" role="status">${escape(state.message) || t('todayCount', todayCards().length, state.settings.goal)}</p>
        </form>
      </div></div>
      <div class="room-head-over">${title('desk')}</div>`;

    const library = () => {
      const query = state.search.trim();
      const matches = (value) => value.toLocaleLowerCase('tr').includes(query.toLocaleLowerCase('tr')) || value.toLowerCase().includes(query.toLowerCase());
      const shown = state.cards.filter((card) => !query || matches(card.en) || matches(card.tr)).sort((a, b) => a.at - b.at);
      const open = state.cards.find((card) => card.id === state.openBook);
      const shelves = [...groupIds(), ''].map((group) => [group, shown.filter((card) => (groupIds().includes(card.group) ? card.group : '') === group)]).filter(([, cards]) => cards.length);
      const colors = ['#6b3fc0', '#a83060', '#28699c', '#8f5208', '#2a7a4c'];
      const book = (card, i) => `<button data-do="openBook" data-value="${escape(card.id)}" aria-pressed="${card.id === state.openBook}" lang="en" style="--color:${colors[i % colors.length]};height:${136 + ((i * 37) % 30)}px">${escape(card.en)}</button>`;
      const body = !state.cards.length
        ? `<div class="empty"><img src="${image('bunny')}" alt=""><h2>${t('emptyLibrary')}</h2><p>${t('emptyLibraryText')}</p><button class="btn" data-go="desk">${t('addWords')}</button></div>`
        : `<div class="open-book">${open ? `
            <div>${t('english')}<strong lang="en">${escape(open.en)}</strong>${open.example ? `<em lang="en">${escape(open.example)}</em>` : ''}</div>
            <div>${t('turkish')}<strong lang="tr">${escape(open.tr)}</strong>${open.uTr || open.uEn ? `<em>${t('unsureBadge')}</em>` : ''}<button class="btn" data-do="edit" data-value="${escape(open.id)}">${t('edit')}</button></div>` : `<p>${t('pickBook')}</p>`}</div>
          <input id="search" type="search" placeholder="${t('search')}" aria-label="${t('search')}" value="${escape(state.search)}">
          ${shelves.map(([group, cards]) => `<section class="shelf"><h2>${escape(groupName(group))} (${cards.length})</h2><div>${cards.map(book).join('')}</div></section>`).join('') || `<p class="center">${t('noMatch')}</p>`}`;
      return `<img class="backdrop" src="assets/rooms/study.webp" alt=""><div class="room scrolls">${title('library')}<div class="library">${body}</div></div>`;
    };

    const studyCard = () => {
      const { study } = state;
      const item = study.deck[study.index];
      const card = state.cards.find((entry) => entry.id === item.id);
      const answerSide = item.ask === 'en' ? 'tr' : 'en';
      const dots = Math.min(12, study.deck.length);
      const filled = Math.ceil(((study.index + 1) / study.deck.length) * dots);
      const answers = [['dontKnow', 'faceNo', 'no'], ['notSure', 'faceUnsure', 'unsure'], ['know', 'faceYes', 'yes']];
      return `
        <div class="steps">${study.index + 1} / ${study.deck.length}<span>${Array.from({ length: dots }, (_, i) => `<i class="${i < filled ? 'on' : ''}"></i>`).join('')}</span></div>
        <div class="pair">
          <div class="card front"><strong lang="${item.ask}">${escape(card[item.ask])}</strong></div>
          <button class="turn" data-do="reveal" aria-label="${t('flip')}" ${study.revealed ? 'disabled' : ''}>${icon('turn')}</button>
          ${study.revealed
            ? `<div class="card back revealed" role="status"><strong lang="${answerSide}">${escape(card[answerSide])}</strong>${card.example ? `<em lang="en">${escape(card.example)}</em>` : ''}</div>`
            : `<button class="card back" data-do="reveal"><span class="question">?</span><em>${t(item.ask === 'en' ? 'askTurkish' : 'askEnglish')}</em></button>`}
        </div>
        <div class="answers">${study.revealed
          ? answers.map(([key, face, value]) => `<button class="${value}" data-do="answer" data-value="${value}">${icon(face)}${t(key)}</button>`).join('')
          : `<button class="show" data-do="reveal">${t('showAnswer')}</button>`}</div>
        <p class="center hint">${t('keys')}${study.log.length ? ` <button class="link" data-do="previous">${t('previous')}</button>` : ''}</p>`;
    };

    const studyEnd = () => {
      const missed = new Set(state.study.log.filter((entry) => !entry.sure).map((entry) => entry.id)).size;
      const left = rules.unsureCards(state.cards).length;
      return `<div class="empty"><img src="${image('bunny')}" alt=""><h2>${t('deckDone')}</h2><p>${missed && left ? t('someUnsure', left) : t('allKnown')}</p>
        ${left ? `<button class="btn amber" data-study="unsure">${t('studyUnsure')}</button>` : ''}<button class="btn" data-go="home">${t('back')}</button></div>`;
    };

    const game = () => {
      const missing = 4 - state.cards.length;
      if (missing > 0) return `<div class="empty"><img src="${image('bunny')}" alt=""><h2>${t('gameNeeds', missing)}</h2><button class="btn" data-go="desk">${t('addWords')}</button></div>`;
      const { tiles, open, found } = state.game;
      const won = found.length === tiles.length / 2;
      return `<div class="tiles">${tiles.map((tile, i) => {
        const isFound = found.includes(tile.id);
        const isOpen = isFound || open.includes(i);
        return `<button data-do="tile" data-value="${i}" class="${isFound ? 'found' : isOpen ? 'open' : ''}" ${isOpen ? `lang="${tile.side}"` : `aria-label="${t('closedCard')} ${i + 1}"`}>${isOpen ? escape(tile.label) : icon('star')}</button>`;
      }).join('')}</div>${won ? `<div class="empty"><h2>${t('gameWon')}</h2><button class="btn" data-do="newGame">${t('playAgain')}</button></div>` : ''}`;
    };

    const cards = () => {
      const { study } = state;
      const tab = (value, key) => `<button data-do="cardsTab" data-value="${value}" aria-pressed="${state.cardsTab === value}">${t(key)}</button>`;
      const body = state.cardsTab === 'game' ? game() : !study ? `<h2 class="center">${t('noDeck')}</h2><div class="chooser">${reviewsPanel()}</div>` : study.index >= study.deck.length ? studyEnd() : studyCard();
      return `<img class="backdrop" src="assets/rooms/study.webp" alt=""><div class="room scrolls">${title('cards')}<div class="tabs">${tab('study', 'studyTab')}${tab('game', 'gameTab')}</div>${body}</div>`;
    };

    const garden = () => {
      const { daily, five, unsure } = reviews();
      return `<img class="backdrop" src="assets/rooms/garden.webp" alt=""><div class="room scrolls">${title('garden')}<div class="garden">
        <h2>${daily.count ? daily.name : t('nothingToReview')}</h2>
        <p>${daily.count ? t('word', daily.count) : t('nothingToReviewText')}</p>
        <img src="${image('calendar')}" alt="">
        ${daily.count ? `<button class="start" data-study="daily">${daily.button === t('review') ? t('startReview') : daily.button}</button>` : `<button class="start" data-go="desk">${t('addWords')}</button>`}
        <p>${daily.done ? t('reviewedToday') : t('gardenRule')}</p>
        <div class="stones">
          <button data-study="unsure" ${unsure.count ? '' : 'disabled'}><b>${t('unsure')}: ${unsure.count}</b>${unsure.count ? t('unsureText') : t('unsureEmpty')}</button>
          <button data-study="five" ${five.due ? '' : 'disabled'}><b>${t('fiveDay')}</b>${five.due ? t('fiveDayReady', five.count) : five.start ? t('inDays', five.daysLeft) : t('fiveDayStart')}</button>
        </div></div></div>`;
    };

    const map = () => {
      const regions = rules.journey(state.settings.goalDays.length);
      const current = Math.max(0, regions.findIndex((region) => region.open && !region.done));
      const here = regions.every((region) => region.done) ? regions.length - 1 : current;
      const status = (region, i) => (i === here ? t('youAreHere') : region.done ? t('complete') : t('locked'));
      const place = ([x, y]) => `left:${x}%;top:${y}%`;
      return `<div class="room scrolls map-scroll"><div class="picture map">
          <img src="assets/rooms/map.webp" alt="">
          ${regions.map((region, i) => `<div class="pin ${i === here ? 'here' : ''}" style="${place(MAP_PLACES[i].label)}"><b>${t('regions')[i]}</b><small>${status(region, i)}</small></div>
            ${region.open ? '' : `<div class="map-lock" style="${place(MAP_PLACES[i].spot)}">${icon('lock')}</div>`}`).join('')}
          <img class="traveler" src="${image('traveler')}" alt="" style="${place(MAP_PLACES[here].spot)}">
        </div>
        <div class="map-list">${regions.map((region, i) => `<div>${icon(region.done ? 'check' : region.open ? 'star' : 'lock')}<span><b>${t('regions')[i]}</b>${region.open ? `<u><i style="width:${(region.steps / region.total) * 100}%"></i></u>` : ''}<small>${region.done ? t('complete') : region.open ? t('steps', region.steps, region.total) : t('locked')}</small></span></div>`).join('')}<p>${t('journeyRule')}</p></div>
      </div><div class="room-head-over">${title('map')}</div>`;
    };

    const progress = () => {
      const bars = rules.chart(state.cards, state.range, dates.today());
      const highest = Math.max(1, ...bars.map((bar) => bar.count));
      const barName = (bar) => (state.range === 'day' ? `${String(bar.from).padStart(2, '0')}–${String(bar.from + 4).padStart(2, '0')}` : state.range === 'week' ? formatDay(bar.from, { weekday: 'short' }) : formatDay(bar.from, { day: 'numeric', month: 'short' }));
      const unsure = rules.unsureCards(state.cards).length;
      const tiles = [['totalWords', state.cards.length, 'nav-desk', '#d8c4fa'], ['known', state.cards.length - unsure, 'nav-garden', '#cfe6c8'], ['unsure', unsure, 'nav-cards', '#f8d4cc'], ['goalDays', state.settings.goalDays.length, 'nav-progress', '#f4ecd4']];
      const groups = [...groupIds(), ''].map((group) => [group, state.cards.filter((card) => (groupIds().includes(card.group) ? card.group : '') === group).length]).filter(([, count]) => count).sort((a, b) => b[1] - a[1]);
      return `<div class="backdrop observatory"></div><div class="room scrolls">${title('progress')}<div class="progress">
        <div class="numbers">${tiles.map(([key, value, picture, color]) => `<div style="--color:${color}">${t(key)}<b>${number(value)}</b><img src="${image(picture)}" alt=""></div>`).join('')}</div>
        <div class="tabs">${Object.entries(t('ranges')).map(([value, label]) => `<button data-do="range" data-value="${value}" aria-pressed="${state.range === value}">${label}</button>`).join('')}</div>
        <div class="charts">
          <section><h2>${t('wordsAdded')}</h2><div class="bars">${bars.map((bar) => `<div title="${barName(bar)}: ${bar.count}">${bar.count}<i style="height:${(bar.count / highest) * 84}%"></i></div>`).join('')}</div><div class="axis">${bars.map((bar) => `<span>${barName(bar)}</span>`).join('')}</div></section>
          <section><h2>${t('byGroup')}</h2><div class="groups">${groups.map(([group, count]) => `<div>${escape(groupName(group))}<b>${count}</b><i style="width:${(count / groups[0][1]) * 100}%"></i></div>`).join('') || t('nothingYet')}</div></section>
        </div></div></div>`;
    };

    const bazaar = () => {
      const { settings } = state;
      const choices = (name, options, picture) => `<div class="choices ${picture ? 'pictures' : ''}">${Object.entries(options).map(([value, label]) => `<button data-do="setting" data-name="${name}" data-value="${value}" aria-pressed="${settings[name] === value}">${picture ? `<img src="${picture(value)}" alt="">` : ''}${label}</button>`).join('')}</div>`;
      return `<img class="backdrop blurred" src="${worldImage(settings.season)}" alt=""><div class="room scrolls">${title('bazaar')}<div class="bazaar">
        <section class="panel"><h2>${t('dailyGoal')}</h2><p>${t('dailyGoalText')}</p><div class="stepper"><button class="btn" data-do="goal" data-value="-1" aria-label="${t('less')}">−</button><b role="status">${settings.goal}</b><button class="btn" data-do="goal" data-value="1" aria-label="${t('more')}">+</button></div></section>
        <section class="panel"><h2>${t('season')}</h2>${choices('season', t('seasons'), (season) => worldImage(season, true))}</section>
        <section class="panel"><h2>${t('timeOfDay')}</h2>${choices('time', t('times'))}</section>
        <section class="panel"><h2>${t('weather')}</h2>${choices('weather', t('weathers'))}</section>
        <section class="panel"><h2>${t('language')}</h2>${choices('language', { en: 'English', tr: 'Türkçe' })}</section>
        ${state.canBackup ? `<section class="panel"><h2>${t('backup')}</h2><p>${t('backupText')}</p><div class="stepper"><button class="btn" data-do="export">${t('exportFile')}</button><button class="btn" data-do="import">${t('importFile')}</button></div></section>` : ''}
      </div></div>`;
    };

    const nav = () => SCREENS.map(([screen, picture]) => `<button data-go="${screen}" ${screen === state.screen ? 'aria-current="page"' : ''}><img src="${image(picture)}" alt="">${t(screen)}</button>`).join('');

    const profile = () => {
      const level = rules.level(stars());
      return `<img src="${image('avatar')}" alt=""><b>${t('explorer')}</b><span>${t('level', level.number)}</span><div class="bar"><i style="width:${(level.stars / level.needed) * 100}%"></i></div><span>${t('toNextLevel', level.stars, level.needed)}</span>`;
    };

    const editor = (card) => `<form id="edit" class="page" method="dialog" novalidate><h2>${t('editTitle')}</h2>${cardFields(card)}<p class="message" role="status"></p>
      <div class="stepper"><button class="btn">${t('saveChanges')}</button><button class="btn plain" type="button" data-do="closeEditor">${t('cancel')}</button><button class="btn rose" type="button" data-do="delete">${t('remove')}</button></div></form>`;

    return { t, nav, profile, editor, views: { home, library, cards, garden, desk, map, progress, bazaar } };
  };

  globalThis.Wordly.screens = { create, escape };
})();
