// Holds the state, reacts to clicks and keys, and redraws the screen.
(() => {
  const { dates, rules, store: storage, screens } = globalThis.Wordly;
  const $ = (selector) => document.querySelector(selector);

  const DEFAULTS = {
    goal: 10, // words per day
    anchor: '', // day of the last finished five day review
    rev: '', // day of the last finished daily review
    goalDays: [], // days on which the goal was reached
    answers: {}, // answered cards for each day
    groups: [], // groups the learner added
    season: 'spring', time: 'auto', weather: 'clear', language: 'en',
  };
  const STUDY_KEY = 'wordly-study-';
  const EMPTY_DRAFT = { en: '', tr: '', example: '', group: '' };

  const state = {
    screen: 'home', cards: [], settings: { ...DEFAULTS }, canBackup: false,
    draft: { ...EMPTY_DRAFT }, message: '',
    search: '', openBook: '',
    cardsTab: 'study', study: null, game: { tiles: [], open: [], found: [] },
    range: 'week',
    savedStudy: (kind) => readStudy(kind),
  };
  const ui = screens.create(state);
  let store = null;
  let editing = null;
  let lastDay = dates.today();

  // ---------- Drawing ----------

  const draw = ({ enter = false, keepScroll = true } = {}) => {
    const view = $('#view');
    const scroller = view.querySelector('.scrolls');
    const top = keepScroll && scroller ? scroller.scrollTop : 0;
    document.documentElement.lang = state.settings.language;
    $('#tagline').textContent = ui.t('tagline');
    $('#nav').innerHTML = ui.nav();
    $('#profile').innerHTML = ui.profile();
    view.className = `on-${state.screen}${enter ? ' enter' : ''}`;
    view.innerHTML = ui.views[state.screen]();
    if (view.querySelector('.scrolls')) view.querySelector('.scrolls').scrollTop = top;
  };

  // After a redraw the pressed button is a new element, so the keyboard focus is moved to it.
  const redrawAndFocus = (selector) => {
    draw();
    $(selector)?.focus({ preventScroll: true });
  };

  const centerWorld = () => {
    const world = $('.world-scroll');
    if (world) world.scrollLeft = (world.scrollWidth - world.clientWidth) * 0.35;
  };

  const show = (screen) => {
    const change = () => {
      $('#view').classList.remove('zoom');
      state.screen = screen;
      state.message = '';
      draw({ enter: true, keepScroll: false });
      if (screen === 'home') centerWorld();
      if (screen === 'desk') $('#add input').focus({ preventScroll: true });
    };
    const building = document.querySelector(`.building[data-go="${screen}"]`);
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || innerWidth <= 820;
    if (!building || calm) return change();
    // Walk into the building before its room opens.
    const { left, top, width, height } = building.style;
    $('.world').style.transformOrigin = `calc(${left} + ${width} / 2) calc(${top} + ${height} / 2)`;
    $('#view').classList.add('zoom');
    setTimeout(change, 420);
  };

  let toastTimer;
  const toast = (message, undo) => {
    const box = $('#toast');
    box.textContent = message;
    if (undo) {
      const button = document.createElement('button');
      button.className = 'link';
      button.textContent = ui.t('undo');
      button.onclick = () => { box.hidden = true; undo(); };
      box.append(' ', button);
    }
    box.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { box.hidden = true; }, 7000);
  };

  // ---------- Saving ----------

  const failed = () => toast(ui.t('saveFailed'));
  const setSetting = (name, value) => {
    state.settings[name] = value;
    store.saveSetting(name, value).catch(failed);
  };
  const putCard = (card) => {
    const index = state.cards.findIndex((item) => item.id === card.id);
    if (index < 0) state.cards.push(card);
    else state.cards[index] = card;
    return store.saveCard(card).catch(failed);
  };

  const checkGoal = () => {
    const today = dates.today();
    const { goal, goalDays } = state.settings;
    if (rules.cardsOn(state.cards, today).length < goal || goalDays.includes(today)) return;
    setSetting('goalDays', [...goalDays, today]);
    celebrate();
  };

  const celebrate = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < 30; i++) {
      const piece = document.createElement('i');
      piece.className = 'confetti';
      piece.style.cssText = `background:${['#ffd45c', '#b46cf0', '#5cc4c8', '#f08cb8'][i % 4]};--x:${(Math.random() - 0.5) * 90}vw;--y:${Math.random() * 70 - 30}vh;--turn:${Math.random() * 720 - 360}deg`;
      document.body.append(piece);
      setTimeout(() => piece.remove(), 1400);
    }
  };

  // ---------- Adding and editing words ----------

  const clean = (value) => value.trim().replace(/\s+/g, ' ');

  // Reads the form. Returns null and explains why when it is not complete.
  const readForm = (form, ownId) => {
    const say = (message, field) => {
      form.querySelector('.message').textContent = message;
      form.elements[field].focus();
      return null;
    };
    const card = { en: clean(form.elements.en.value), tr: clean(form.elements.tr.value), example: clean(form.elements.example.value), group: form.elements.group.value };
    if (!card.en) return say(ui.t('writeEnglish'), 'en');
    if (!card.tr) return say(ui.t('writeTurkish'), 'tr');
    const same = state.cards.find((item) => item.id !== ownId && rules.sameWord(item.en, card.en));
    if (same) return say(ui.t('exists', same.en, same.tr), 'en');
    if (card.group === '+') {
      card.group = clean(form.elements.newGroup.value);
      if (!card.group) return say(ui.t('newGroupName'), 'newGroup');
      const known = Object.entries(ui.t('groups')).find(([id, name]) => id && rules.sameWord(name, card.group));
      if (known) [card.group] = known;
      else if (!state.settings.groups.includes(card.group)) setSetting('groups', [...state.settings.groups, card.group]);
    }
    return card;
  };

  const addWord = (form) => {
    const fields = readForm(form);
    if (!fields) return;
    putCard({ id: store.newId(), ...fields, day: dates.today(), at: Date.now(), uTr: false, uEn: false });
    state.draft = { ...EMPTY_DRAFT, group: fields.group };
    const count = rules.cardsOn(state.cards, dates.today()).length;
    state.message = `${ui.t('saved', fields.en)} ${ui.t('todayCount', count, state.settings.goal)}`;
    checkGoal();
    redrawAndFocus('#add input');
  };

  const openEditor = (id) => {
    editing = state.cards.find((card) => card.id === id);
    if (!editing) return;
    $('#editor').innerHTML = ui.editor(editing);
    $('#editor').showModal();
  };

  const saveEdit = (form) => {
    const fields = readForm(form, editing.id);
    if (!fields) return;
    putCard({ ...editing, ...fields });
    $('#editor').close();
    draw();
  };

  const deleteWord = () => {
    const card = editing;
    $('#editor').close();
    state.cards = state.cards.filter((item) => item.id !== card.id);
    store.removeCard(card.id).catch(failed);
    state.openBook = '';
    draw();
    toast(ui.t('deleted', card.en), () => { putCard(card); draw(); });
  };

  // ---------- Studying ----------

  const readStudy = (kind) => {
    try {
      const saved = JSON.parse(localStorage.getItem(STUDY_KEY + kind));
      return saved?.day === dates.today() && saved.index > 0 && saved.index < saved.deck.length ? saved : null;
    } catch {
      return null;
    }
  };
  const keepStudy = () => {
    try { localStorage.setItem(STUDY_KEY + state.study.kind, JSON.stringify(state.study)); } catch { /* Continuing later is optional. */ }
  };
  // Cards that were deleted during a review are left out.
  const dropMissing = (study) => {
    const known = new Set(state.cards.map((card) => card.id));
    while (study.index < study.deck.length && !known.has(study.deck[study.index].id)) study.deck.splice(study.index, 1);
  };

  const startStudy = (kind) => {
    const today = dates.today();
    let study = readStudy(kind);
    if (!study) {
      const deck = kind === 'unsure' ? rules.buildUnsureDeck(state.cards)
        : rules.buildDeck(kind === 'five' ? rules.fiveDayReview(state.cards, state.settings.anchor, today).cards : rules.dailyReview(state.cards, today).cards);
      study = { kind, day: today, deck, index: 0, log: [], revealed: false };
    }
    dropMissing(study);
    if (!study.deck.length) return;
    study.revealed = false;
    state.study = study;
    state.cardsTab = 'study';
    show('cards');
  };

  const reveal = () => {
    if (state.study.revealed) return;
    state.study.revealed = true;
    redrawAndFocus('.answers .yes');
  };

  const countAnswer = (amount) => {
    const today = dates.today();
    const { answers } = state.settings;
    setSetting('answers', { ...answers, [today]: Math.max(0, (answers[today] || 0) + amount) });
  };

  const answer = (value) => {
    const { study } = state;
    const item = study.deck[study.index];
    const card = state.cards.find((entry) => entry.id === item.id);
    const field = rules.unsureField(item.ask);
    const sure = value === 'yes';
    // A card nobody knew comes back in the same deck. Unsure cards stay until they are known.
    const repeat = value === 'no' || (!sure && study.kind === 'unsure');
    study.log.push({ id: item.id, field, before: card[field], sure, repeat });
    if (repeat) study.deck.push({ ...item });
    putCard({ ...card, [field]: !sure });
    countAnswer(1);
    study.index++;
    study.revealed = false;
    dropMissing(study);
    if (study.index >= study.deck.length) finishStudy();
    keepStudy();
    redrawAndFocus('.card.back');
  };

  const finishStudy = () => {
    if (state.study.kind === 'five') setSetting('anchor', dates.today());
    if (state.study.kind === 'daily') setSetting('rev', dates.today());
    celebrate();
  };

  const previousCard = () => {
    const { study } = state;
    const last = study.log.pop();
    if (last.repeat) study.deck.pop();
    countAnswer(-1);
    study.index--;
    study.revealed = true;
    const card = state.cards.find((entry) => entry.id === last.id);
    if (card) putCard({ ...card, [last.field]: last.before });
    dropMissing(study);
    keepStudy();
    draw();
  };

  // ---------- Matching game ----------

  const newGame = () => {
    const picked = rules.shuffle(state.cards).slice(0, 4);
    const tiles = picked.flatMap(({ id, en, tr }) => [{ id, side: 'en', label: en }, { id, side: 'tr', label: tr }]);
    state.game = { tiles: rules.shuffle(tiles), open: [], found: [] };
  };

  const turnTile = (index) => {
    const { game } = state;
    const tile = game.tiles[index];
    if (game.open.length === 2 || game.open.includes(index) || game.found.includes(tile.id)) return;
    game.open.push(index);
    if (game.open.length === 2) {
      if (game.tiles[game.open[0]].id === tile.id) {
        game.found.push(tile.id);
        game.open = [];
        if (game.found.length === game.tiles.length / 2) celebrate();
      } else {
        setTimeout(() => {
          game.open = [];
          if (state.game === game && state.screen === 'cards' && state.cardsTab === 'game') redrawAndFocus(`[data-do=tile][data-value="${index}"]`);
        }, 1000);
      }
    }
    redrawAndFocus(`[data-do=tile][data-value="${index}"]`);
  };

  // ---------- Backup ----------

  const exportCopy = () => {
    const file = new Blob([JSON.stringify({ app: 'wordly', cards: state.cards, settings: state.settings }, null, 2)], { type: 'application/json' });
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: `wordly-${dates.today()}.json` });
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };

  const importCopy = () => {
    const input = Object.assign(document.createElement('input'), { type: 'file', accept: '.json,application/json' });
    input.onchange = async () => {
      try {
        const copy = JSON.parse(await input.files[0].text());
        if (copy.app !== 'wordly' || !Array.isArray(copy.cards)) throw new Error('Not a Wordly copy');
        const fresh = copy.cards.filter((card) => storage.isCard(card) && !state.cards.some((own) => own.id === card.id || rules.sameWord(own.en, card.en)));
        for (const card of fresh) await putCard({ ...EMPTY_DRAFT, uTr: false, uEn: false, at: 0, ...card, id: String(card.id || store.newId()) });
        const old = copy.settings || {};
        setSetting('goalDays', [...new Set([...state.settings.goalDays, ...(old.goalDays || [])])].sort());
        setSetting('groups', [...new Set([...state.settings.groups, ...(old.groups || [])])]);
        setSetting('answers', { ...(old.answers || {}), ...state.settings.answers });
        draw();
        toast(ui.t('imported', fresh.length));
      } catch {
        toast(ui.t('importFailed'));
      }
    };
    input.click();
  };

  // ---------- Events ----------

  const actions = {
    reveal,
    answer,
    previous: previousCard,
    tile: (value) => turnTile(Number(value)),
    newGame: () => { newGame(); draw(); },
    cardsTab: (value) => {
      state.cardsTab = value;
      if (value === 'game') newGame();
      redrawAndFocus(`[data-do=cardsTab][data-value=${value}]`);
    },
    range: (value) => { state.range = value; redrawAndFocus(`[data-do=range][data-value=${value}]`); },
    openBook: (id) => { state.openBook = id; redrawAndFocus(`[data-do=openBook][data-value="${CSS.escape(id)}"]`); },
    edit: openEditor,
    delete: deleteWord,
    closeEditor: () => $('#editor').close(),
    setting: (value, name) => { setSetting(name, value); redrawAndFocus(`[data-name=${name}][data-value=${value}]`); },
    goal: (value) => {
      setSetting('goal', Math.min(100, Math.max(1, state.settings.goal + Number(value))));
      checkGoal();
      redrawAndFocus(`[data-do=goal][data-value="${value}"]`);
    },
    export: exportCopy,
    import: importCopy,
  };

  document.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || !store) return;
    const { go, study, do: action, value, name } = button.dataset;
    if (study) startStudy(study);
    else if (go) {
      if (go === 'cards' && state.study && state.study.index >= state.study.deck.length) state.study = null;
      show(go);
    } else if (action) actions[action](value, name);
  });

  document.addEventListener('submit', (event) => {
    event.preventDefault();
    if (event.target.id === 'add') addWord(event.target);
    if (event.target.id === 'edit') saveEdit(event.target);
  });

  document.addEventListener('input', (event) => {
    const { id, name, form, value } = event.target;
    if (id === 'search') {
      state.search = value;
      const at = event.target.selectionStart;
      redrawAndFocus('#search');
      $('#search').setSelectionRange(at, at);
    } else if (form && name) {
      if (name === 'group') form.elements.newGroup.closest('label').hidden = value !== '+';
      if (form.id === 'add' && name in state.draft && value !== '+') state.draft[name] = value;
    }
  });

  document.addEventListener('keydown', (event) => {
    const { study } = state;
    const studying = state.screen === 'cards' && state.cardsTab === 'study' && study && study.index < study.deck.length;
    if (!studying || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === ' ' && !study.revealed && !event.target.closest('button:not([data-do=reveal])')) {
      event.preventDefault();
      reveal();
    }
    const choice = { 1: 'no', 2: 'unsure', 3: 'yes' }[event.key];
    if (choice && study.revealed) answer(choice);
  });

  // A new day starts while the page is open.
  const checkDay = () => {
    if (!store || dates.today() === lastDay) return;
    lastDay = dates.today();
    if (state.screen !== 'desk') draw();
  };
  setInterval(checkDay, 30000);
  document.addEventListener('visibilitychange', checkDay);

  // ---------- Start ----------

  // The same data always gives the same text, whatever order it arrives in.
  const fingerprint = (cards, settings) => {
    const sorted = (object) => Object.fromEntries(Object.entries(object).sort(([a], [b]) => (a < b ? -1 : 1)));
    return JSON.stringify([cards.map(sorted).sort((a, b) => (a.id < b.id ? -1 : 1)), sorted(settings)]);
  };

  const start = async () => {
    $('#view').innerHTML = `<p class="notice">${ui.t('loading')}</p>`;
    const opened = await storage.open();
    if (!opened) {
      $('#view').innerHTML = `<p class="notice">${ui.t('noStorage')}</p>`;
      return;
    }
    state.canBackup = opened.canBackup;
    opened.load(({ cards, settings }) => {
      const before = fingerprint(state.cards, state.settings);
      state.cards = cards;
      state.settings = { ...DEFAULTS, ...settings };
      if (!store) {
        store = opened;
        draw({ enter: true });
        centerWorld();
      } else if (before !== fingerprint(cards, state.settings) && !document.activeElement?.closest('form')) {
        if (state.study) dropMissing(state.study);
        draw();
      }
    }, () => toast(ui.t('loadFailed')));
  };
  start();
})();
