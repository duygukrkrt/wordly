// Saves cards and settings.
//
// In a normal browser everything stays in localStorage on this computer.
// When the page is opened as a Claude artifact, the artifact database is used instead.
// Both offer: load(onChange, onError), saveCard, removeCard, saveSetting, newId.
(() => {
  const KEY = 'wordly-data';
  const isDay = (value) => /^\d{4}-\d\d-\d\d$/.test(value);
  const isCard = (card) => card && typeof card.en === 'string' && typeof card.tr === 'string' && isDay(card.day);

  const localStore = () => {
    const read = () => {
      try {
        const data = JSON.parse(localStorage.getItem(KEY)) || {};
        return { cards: (data.cards || []).filter((card) => card?.id && isCard(card)), settings: data.settings || {} };
      } catch {
        return { cards: [], settings: {} };
      }
    };
    const change = async (edit) => {
      const data = read();
      edit(data);
      localStorage.setItem(KEY, JSON.stringify(data));
    };
    return {
      canBackup: true,
      newId: () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
      load(onChange) {
        onChange(read());
        // Another tab changed the data.
        addEventListener('storage', (event) => event.key === KEY && onChange(read()));
      },
      saveCard: (card) => change((data) => {
        data.cards = data.cards.filter((item) => item.id !== card.id).concat(card);
      }),
      removeCard: (id) => change((data) => {
        data.cards = data.cards.filter((item) => item.id !== id);
      }),
      saveSetting: (name, value) => change((data) => {
        data.settings[name] = value;
      }),
    };
  };

  const artifactStore = (db) => {
    const queues = {};
    // Writes to one document run one after another, so an older write never wins.
    const write = (path, action) => {
      queues[path] = (queues[path] || Promise.resolve()).catch(() => {}).then(() => action(db.doc(path)));
      return queues[path];
    };
    return {
      canBackup: false,
      newId: () => db.collection('cards').doc().id,
      load(onChange, onError) {
        let cards = null;
        let settings = null;
        const send = () => cards && settings && onChange({ cards, settings });
        db.collection('cards').onSnapshot((snapshot) => {
          if (snapshot.metadata.fromCache && !cards) return;
          cards = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })).filter(isCard);
          send();
        }, onError);
        db.collection('settings').onSnapshot((snapshot) => {
          if (snapshot.metadata.fromCache && !settings) return;
          settings = Object.fromEntries(snapshot.docs.map((doc) => [doc.id, doc.data().v]));
          send();
        }, onError);
      },
      saveCard: ({ id, ...data }) => write(`cards/${id}`, (doc) => doc.set(data)),
      removeCard: (id) => write(`cards/${id}`, (doc) => doc.delete()),
      saveSetting: (name, value) => write(`settings/${name}`, (doc) => doc.set({ v: value })),
    };
  };

  const open = async () => {
    if (!globalThis.claude?.use) return localStore();
    const db = await globalThis.claude.use('db').catch(() => null);
    return db ? artifactStore(db) : null;
  };

  globalThis.Wordly.store = { open, isCard };
})();
