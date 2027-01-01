const KEY = 'fiftyfifty:prefs';
const VERSION = 1;

function defaultStorage() {
  try {
    return window.localStorage;
  } catch {
    return null; // blocked storage throws on access
  }
}

export function createPrefsStore(storage = defaultStorage()) {
  return {
    load() {
      try {
        return JSON.parse(storage.getItem(KEY)) ?? {};
      } catch {
        return {};
      }
    },
    /** @returns {boolean} false when storage is full or blocked */
    save(settings) {
      try {
        storage.setItem(KEY, JSON.stringify({ version: VERSION, ...settings }));
        return true;
      } catch {
        return false;
      }
    },
  };
}
