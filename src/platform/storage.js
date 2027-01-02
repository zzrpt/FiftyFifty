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

/** Recent question IDs only, never a saved match. */
export function createQuestionHistoryStore(storage = defaultStorage()) {
  const key = (quizId) => `fiftyfifty:questions:${quizId}`;
  return {
    load(quizId) {
      try {
        const value = JSON.parse(storage.getItem(key(quizId)));
        return value?.version === VERSION && Array.isArray(value.ids)
          ? value.ids.filter((id) => typeof id === 'string').slice(-1000) : [];
      } catch {
        return [];
      }
    },
    save(quizId, ids) {
      try {
        storage.setItem(key(quizId), JSON.stringify({ version: VERSION, ids: ids.slice(-1000) }));
        return true;
      } catch {
        return false;
      }
    },
  };
}

/** Only quiz identities are retained; catalog filters stay in the current page session. */
export function createRecentQuizStore(storage = defaultStorage()) {
  const key = 'fiftyfifty:recent-quizzes';
  return {
    load() {
      try {
        const value = JSON.parse(storage.getItem(key));
        return value?.version === VERSION && Array.isArray(value.ids)
          ? [...new Set(value.ids.filter((id) => typeof id === 'string'))].slice(0, 8) : [];
      } catch {
        return [];
      }
    },
    save(ids) {
      try {
        storage.setItem(key, JSON.stringify({ version: VERSION, ids: ids.slice(0, 8) }));
        return true;
      } catch {
        return false;
      }
    },
  };
}
