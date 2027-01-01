import en from '../i18n/en.js';
import hu from '../i18n/hu.js';
import { createI18n } from '../i18n/index.js';
import { pseudoDictionary } from '../i18n/pseudo.js';
import { selectLocale } from '../core/locale.js';
import { resetSettings, sanitizeSettings } from '../core/settings.js';
import { parseParams, parseRoute } from '../core/routes.js';
import { createPrefsStore } from '../platform/storage.js';
import { readEnvironment, watchEnvironment } from '../platform/environment.js';
import { createSheet } from '../ui/components/sheet.js';
import { createShell } from '../ui/views/shell/shell.js';
import { settingsContent } from '../ui/views/settings/settings.js';
import { placeholderView } from '../ui/views/placeholder/placeholder.js';
import { labSheetContent, labView } from '../ui/views/lab/lab.js';
import { arenaView } from '../ui/views/arena/arena.js';
import { arenaControls } from '../ui/views/arena/controls.js';
import { createDemo } from '../ui/views/arena/demo.js';
import { FEATURES } from './features.js';
import { createPanels } from './panels.js';

const LANGUAGES = ['en', 'hu'];
const dictionaries = { en, hu, qps: pseudoDictionary(en) };
const views = {
  play: (context) => placeholderView(context, 'play'),
  studio: (context) => placeholderView(context, 'studio'),
  lab: labView,
  arena: arenaView,
};
// The match screen has no navigation (SCR-001).
const FULL_SCREEN_ROUTES = ['arena'];

function start() {
  const store = createPrefsStore();
  let settings = sanitizeSettings(store.load(), LANGUAGES);
  let persisted = true;
  let shell = null;

  const chosenLocale = () => selectLocale(settings.language, navigator.languages, LANGUAGES);
  const i18n = createI18n(dictionaries, chosenLocale());
  // Facing on touch-first devices, the shared keyboard otherwise (LAY-001).
  const defaultSetup = () => (readEnvironment().coarse ? 'facing' : 'sideKeyboard');
  const arena = createDemo(defaultSetup());

  const context = {
    i18n,
    t: i18n.t,
    number: i18n.number,
    arena,
    features: FEATURES,
    environment: readEnvironment,
    watchEnvironment,
    openPanel: (name) => panels.open(name),
    closePanel: () => panels.close(),
    previewLocale(locale) {
      i18n.setLocale(locale ?? chosenLocale());
      render();
    },
    settings: {
      get: () => settings,
      persisted: () => persisted,
      update: (patch) => commit({ ...settings, ...patch }),
      reset: () => commit(resetSettings(settings)),
    },
  };

  const panels = createPanels({
    settings: () => ({ title: i18n.t('settings.title'), closeLabel: i18n.t('common.close'), content: settingsContent(context) }),
    demo: () => ({ title: i18n.t('lab.sheetTitle'), closeLabel: i18n.t('common.close'), content: labSheetContent(context) }),
    arena: () => ({ title: i18n.t('arena.controls'), closeLabel: i18n.t('common.close'), content: arenaControls(context) }),
  }, createSheet);

  function commit(next) {
    const languageChanged = next.language !== settings.language;
    settings = next;
    persisted = store.save(settings);
    applyTheme();
    if (languageChanged) i18n.setLocale(chosenLocale());
    render();
  }

  function applyTheme() {
    const root = document.documentElement;
    if (settings.theme === 'system') delete root.dataset.theme;
    else root.dataset.theme = settings.theme;
  }

  function render({ navigated = false } = {}) {
    const route = parseRoute(location.hash);
    const focusKey = document.activeElement?.getAttribute('data-focus-key');
    const scroll = window.scrollY;
    document.documentElement.lang = i18n.lang;
    document.title = `${i18n.t(`nav.${route}`)} · ${i18n.t('app.name')}`;

    shell?.destroy();
    shell = createShell(context, {
      route, view: views[route], appNeeds: FEATURES.app, bare: FULL_SCREEN_ROUTES.includes(route),
    });
    const root = document.getElementById('app');
    root.replaceChildren(shell.element);
    shell.mounted();
    panels.refresh();

    if (navigated) {
      window.scrollTo(0, 0);
      shell.main.focus({ preventScroll: true });
    } else {
      window.scrollTo(0, scroll);
      // An open panel restores its own focus.
      if (focusKey && !document.querySelector('dialog[open]')) {
        root.querySelector(`[data-focus-key="${focusKey}"]`)?.focus({ preventScroll: true });
      }
    }
  }

  /** A link can name the arena state to show, for example `#/arena?screen=result&sample=long&timers=stopped`. */
  function readParams() {
    if (parseRoute(location.hash) === 'arena') arena.dispatch({ type: 'reset', setup: defaultSetup(), params: parseParams(location.hash) });
  }

  let lastHash = location.hash;
  window.addEventListener('hashchange', () => {
    if (location.hash === lastHash) return;
    lastHash = location.hash;
    shell.destroy();
    readParams();
    render({ navigated: true });
  });
  window.addEventListener('languagechange', () => {
    i18n.setLocale(chosenLocale());
    render();
  });

  let fits = readEnvironment().width >= FEATURES.app.minWidth;
  watchEnvironment(() => {
    const next = readEnvironment().width >= FEATURES.app.minWidth;
    if (next !== fits) {
      fits = next;
      render();
    }
  });

  applyTheme();
  readParams();
  render();
  panels.sync();
}

if (document.documentElement.dataset.boot !== 'failed') start();
