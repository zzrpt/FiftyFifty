import en from '../i18n/en.js';
import hu from '../i18n/hu.js';
import { createI18n } from '../i18n/index.js';
import { pseudoDictionary } from '../i18n/pseudo.js';
import { selectLocale } from '../core/locale.js';
import { resetSettings, sanitizeSettings } from '../core/settings.js';
import { parseParams, parseRoute } from '../core/routes.js';
import { createPrefsStore, createQuestionHistoryStore, createRecentQuizStore } from '../platform/storage.js';
import { readEnvironment, watchEnvironment } from '../platform/environment.js';
import { createSheet } from '../ui/components/sheet.js';
import { fallbackNotice } from '../ui/components/fallback.js';
import { createShell } from '../ui/views/shell/shell.js';
import { settingsContent } from '../ui/views/settings/settings.js';
import { placeholderView } from '../ui/views/placeholder/placeholder.js';
import { labSheetContent, labView } from '../ui/views/lab/lab.js';
import { arenaView } from '../ui/views/arena/arena.js';
import { createDemo, SETUPS } from '../ui/views/arena/demo.js';
import { playView } from '../ui/views/play/play.js';
import { launchPanel } from '../ui/views/play/launch.js';
import { eligibleQuestions, resultDuration } from '../core/game/rules.js';
import { loadBuiltInQuizzes } from '../core/content/catalog.js';
import { parseQuiz } from '../core/content/quiz.js';
import { createMatch } from '../core/game/engine.js';
import { createMathQuiz, mathProblem } from '../core/math/math.js';
import { loadQuizImages, QuizImageError } from '../platform/quiz-images.js';
import { FEATURES } from './features.js';
import { evaluate } from '../core/requirements.js';
import { createPanels } from './panels.js';
import { h } from '../ui/dom.js';
import { button } from '../ui/components/button.js';

const LANGUAGES = ['en', 'hu'];
const dictionaries = { en, hu, qps: pseudoDictionary(en) };
const views = {
  play: playView,
  studio: (context) => placeholderView(context, 'studio'),
  lab: labView,
  arena: arenaView,
};
// The match screen has no navigation (SCR-001).
const FULL_SCREEN_ROUTES = ['arena'];

function start() {
  const store = createPrefsStore();
  const questionHistory = createQuestionHistoryStore();
  const recentQuizStore = createRecentQuizStore();
  let recentQuizIds = recentQuizStore.load();
  let settings = sanitizeSettings(store.load(), LANGUAGES);
  let persisted = true;
  let shell = null;

  const chosenLocale = () => selectLocale(settings.language, navigator.languages, LANGUAGES);
  const i18n = createI18n(dictionaries, chosenLocale());
  // Facing on touch-first devices, the shared keyboard otherwise (LAY-001).
  const defaultSetup = () => (readEnvironment().coarse ? 'facing' : 'sideKeyboard');
  const setupFor = (params) => SETUPS.includes(params.setup) ? params.setup : defaultSetup();
  let arena = createDemo(defaultSetup());
  let arenaMessage = null;
  let confirmedLeave = false;
  let leaveDestination = null;
  let releaseMatchImages = () => {};
  let navigation = 0;
  let quizzes = null;
  let loadingQuizzes = null;
  let mathPreview = null;
  let mathPreviewKey = '';

  function mathQuiz() {
    const key = JSON.stringify([settings.math, settings.answers, i18n.lang]);
    if (key !== mathPreviewKey) {
      const problem = mathProblem(settings.math);
      mathPreview = problem ? { id: 'math-duel', isMath: true, title: i18n.t('play.math'),
        description: i18n.t('play.mathDescription'), language: i18n.lang, categoryId: 'mathematics', questions: [], problem }
        : createMathQuiz({ settings: settings.math, rounds: 100, answers: settings.answers === 'all' ? 6 : settings.answers,
          locale: i18n.lang, t: i18n.t });
      mathPreviewKey = key;
    }
    return { ...mathPreview, entry: { id: 'math-duel' } };
  }

  const catalog = {
    get: () => quizzes,
    state: { query: '', category: '', language: '', categoryQuery: '', categoryOpen: false, scroll: 0 },
    recent: () => recentQuizIds,
    recordPlayed(id) {
      recentQuizIds = [id, ...recentQuizIds.filter((value) => value !== id)].slice(0, 8);
      if (!recentQuizStore.save(recentQuizIds)) console.warn(i18n.t('play.recentNotSaved'));
    },
    load() {
      loadingQuizzes ??= loadBuiltInQuizzes().then((loaded) => {
        const parsed = loaded.map(({ entry, markdown }) => {
          const { quiz, findings } = parseQuiz(markdown);
          if (findings.some((finding) => finding.severity === 'error')) throw new Error(`Invalid quiz: ${entry.id}`);
          return { entry, ...quiz };
        });
        if (!parsed.length) throw new Error('No built-in quizzes');
        quizzes = parsed;
        return parsed;
      }).catch((error) => {
        loadingQuizzes = null;
        throw error;
      });
      return loadingQuizzes;
    },
  };

  const context = {
    i18n,
    t: i18n.t,
    number: i18n.number,
    get arena() { return arena; },
    catalog,
    mathQuiz,
    defaultSetup,
    // Sections of the launch panel that are open, kept while it redraws.
    sections: new Set(),
    features: FEATURES,
    environment: readEnvironment,
    watchEnvironment,
    openPanel: (name) => name === 'leave' ? requestLeave() : panels.open(name),
    openLaunch(quiz) {
      context.sections.clear();
      panels.open('launch', { quiz });
    },
    closePanel: () => panels.close(),
    discardPanel: () => panels.discard(),
    previewLocale(locale) {
      i18n.setLocale(locale ?? chosenLocale());
      render();
    },
    settings: {
      get: () => settings,
      persisted: () => persisted,
      update: (patch, options) => commit({ ...settings, ...patch }, options),
      reset: () => commit(resetSettings(settings)),
    },
  };

  function requestLeave(destination) {
    leaveDestination = destination ?? (parseParams(location.hash).quiz ? '#/play' : '#/lab');
    if (parseParams(location.hash).quiz && ['question', 'sudden', 'countdown'].includes(arena.get().screen)) {
      arena.dispatch({ type: 'requestLeave' });
    } else panels.open('leave', { destination: leaveDestination });
  }

  /** Quizzes may still be loading, for example after a reload with the panel open. */
  function launch({ quiz: id }) {
    if (id === 'math-duel') return launchPanel(context, mathQuiz());
    const frame = (title, message) => ({ title, closeLabel: i18n.t('common.close'), content: h('p', { role: 'status' }, message) });
    if (!quizzes) {
      catalog.load().then(() => panels.refresh(), () => {});
      return frame(i18n.t('play.launch'), i18n.t('arena.loading'));
    }
    const quiz = quizzes.find(({ entry }) => entry.id === id);
    return quiz ? launchPanel(context, quiz) : frame(i18n.t('play.launch'), i18n.t('arena.quizLoadFailed'));
  }

  const panels = createPanels({
    launch,
    settings: () => ({ title: i18n.t('settings.title'), closeLabel: i18n.t('common.close'), content: settingsContent(context) }),
    demo: () => ({ title: i18n.t('lab.sheetTitle'), closeLabel: i18n.t('common.close'), content: labSheetContent(context) }),
    leave: ({ destination } = {}) => ({
      title: i18n.t('arena.leave'),
      closeLabel: i18n.t('common.close'),
      content: h('div', { class: 'stack' },
        h('p', {}, i18n.t('arena.leaveConfirm')),
        h('div', { class: 'panel__actions' },
          button({ label: i18n.t('arena.keepPlaying'), variant: 'secondary', onClick: () => panels.close(), focusKey: 'keep-playing' }),
          button({ label: i18n.t('arena.confirmLeave'), variant: 'primary', onClick: () => {
            confirmedLeave = true;
            panels.discard();
            location.hash = destination ?? (parseParams(location.hash).quiz ? '#/play' : '#/lab');
          }, focusKey: 'confirm-leave' }))),
    }),
    review: () => {
      const state = arena.get();
      const name = (player) => state.names?.[player]?.trim() || i18n.t('player.name', { number: player });
      const content = (value, lang) => {
        const item = value?.content ?? value;
        return h('div', { lang },
          item?.text && h('p', {}, item.text),
          item?.image && h('img', { class: 'review__image', src: item.image.src ?? item.image, alt: item.image.alt ?? item.alt ?? '' }));
      };
      const rows = (state.history ?? []).map((row) => {
        const correct = row.question.answers.find((answer) => answer.id === row.question.correctAnswerId);
        const details = [1, 2].map((player) => {
          const chosen = row.question.answers.find((answer) => answer.id === row.choices[player]);
          return h('section', { class: 'stack' },
            h('h4', {}, name(player)),
            chosen ? content(chosen, row.question.language) : h('p', {}, i18n.t('arena.noResponse')),
            row.responseMs[player] != null && h('p', {}, i18n.t('arena.reviewTime', { time: i18n.number(Math.round(row.responseMs[player])) })),
            h('p', {}, i18n.t('arena.points', { count: row.points[player] })),
            h('p', { class: 'muted' }, ['correct', 'fast', 'first']
              .filter((key) => row.breakdown?.[player]?.[key]).map((key) => i18n.t(`arena.point.${key}`)).join(' · ')));
        });
        return h('article', { class: 'stack' },
          h('h3', {}, i18n.t('arena.round', { round: row.round, rounds: state.rounds })),
          content(row.question.prompt, row.question.language),
          h('h4', {}, i18n.t('arena.correctAnswer')),
          content(correct, row.question.language),
          state.explanations !== false && row.question.explanation && h('p', { lang: row.question.language }, row.question.explanation),
          details);
      });
      return {
        title: i18n.t('arena.review'),
        closeLabel: i18n.t('common.close'),
        content: h('div', { class: 'stack' }, rows),
      };
    },
    statistics: () => {
      const state = arena.get();
      const name = (player) => state.names?.[player]?.trim() || i18n.t('player.name', { number: player });
      const rows = [1, 2].map((player) => h('section', { class: 'stack' },
        h('h3', {}, name(player)),
        h('p', {}, i18n.t('arena.correctCount', { count: state.stats?.[player]?.correct ?? 0 })),
        h('p', {}, i18n.t('arena.averageTime', { time: state.stats?.[player]?.averageMs == null
          ? i18n.t('arena.notAvailable') : i18n.t('arena.reviewTime', { time: i18n.number(Math.round(state.stats[player].averageMs)) }) })),
        h('p', {}, i18n.t('arena.fastestTime', { time: state.stats?.[player]?.fastestMs == null
          ? i18n.t('arena.notAvailable') : i18n.t('arena.reviewTime', { time: i18n.number(Math.round(state.stats[player].fastestMs)) }) }))));
      return {
        title: i18n.t('arena.statistics'),
        closeLabel: i18n.t('common.close'),
        content: h('div', { class: 'stack' }, rows),
      };
    },
  }, createSheet, { onClose(name) {
    if (name === 'leave') {
      leaveDestination = null;
      if (!confirmedLeave) arena.dispatch({ type: 'cancelLeave' });
    }
  } });

  function commit(next, { quiet = false } = {}) {
    const languageChanged = next.language !== settings.language;
    settings = next;
    persisted = store.save(settings);
    // Text being typed is saved without redrawing the screen.
    if (quiet) return;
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
    const params = parseParams(location.hash);
    const setup = setupFor(params);
    const environment = readEnvironment();
    const check = evaluate(FEATURES[setup], environment);
    const loadingFallback = route === 'arena' && arenaMessage === 'arena.loading' && !check.ok;
    const alternatives = loadingFallback ? SETUPS.filter((name) => name !== setup && evaluate(FEATURES[name], environment).ok)
      .map((name) => ({
        label: i18n.t(`arena.setup.${name}`),
        href: `#/arena?${new URLSearchParams({ ...params, setup: name })}`,
      })) : [];
    const view = loadingFallback
      ? () => ({ element: h('div', { class: 'arena__fallback' }, fallbackNotice({
        t: i18n.t, missing: check.missing, works: [...alternatives, { label: i18n.t('nav.play'), href: '#/play' }],
      })) })
      : route === 'arena' && arenaMessage
      ? () => ({ element: h('section', { class: 'stack empty-state', role: arenaMessage === 'arena.loading' ? 'status' : 'alert' },
        h('h1', {}, i18n.t(arenaMessage)),
        arenaMessage !== 'arena.loading' && button({ label: i18n.t('arena.another'), onClick: () => { location.hash = '#/play'; } })) })
      : views[route];
    shell = createShell(context, { route, view, appNeeds: FEATURES.app, bare: FULL_SCREEN_ROUTES.includes(route) });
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

  function wrapMatch(match, setup, timers, { names, explanations, questionTimeMs, resultTime }) {
    const listeners = new Set();
    let last = null;
    const adapt = (state) => ({
      ...state,
      setup,
      sample: 'match',
      timers,
      names,
      explanations,
      questionTimeMs,
      resultMs: resultDuration(resultTime, explanations ? state.question?.explanation : ''),
    });
    match.subscribe((state) => {
      last = adapt(state);
      listeners.forEach((listener) => listener(last));
      if (state.leavePending && !['question', 'sudden', 'countdown'].includes(state.screen)) {
        panels.open('leave', { destination: leaveDestination });
      }
    });
    return {
      get: () => last ?? adapt(match.get()),
      dispatch: (action) => match.dispatch(action),
      shownAt: () => match.shownAt(),
      subscribe(listener) {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
    };
  }

  /** A link can name the arena state to show, or start a real quiz match. */
  async function readParams(navigationId) {
    if (parseRoute(location.hash) !== 'arena') return;
    const params = parseParams(location.hash);
    if (params.quiz) {
      try {
        const isMath = params.quiz === 'math-duel';
        const loaded = isMath ? [] : await loadBuiltInQuizzes();
        const entry = isMath ? { entry: { path: 'math-duel/quiz.md' } } : loaded.find(({ entry }) => entry.id === params.quiz);
        if (!entry) throw new Error('Unknown quiz');
        const parsed = isMath ? { quiz: mathQuiz(), findings: [] } : parseQuiz(entry.markdown);
        if (parsed.findings.some((finding) => finding.severity === 'error')) throw new Error('Invalid quiz');
        const setup = setupFor(params);
        const loadedImages = await loadQuizImages(parsed.quiz, entry.entry.path);
        if (navigationId !== navigation) {
          loadedImages.release();
          return;
        }
        releaseMatchImages = loadedImages.release;
        const { difficulty, rounds, questionTime, answers, fastLimit, pauses, resultTime, explanations, name1, name2 } = settings;
        const questionTimeMs = questionTime * 1000;
        let recentIds = questionHistory.load(parsed.quiz.id);
        const match = createMatch({
          quiz: { ...loadedImages.quiz, questions: isMath ? loadedImages.quiz.questions : eligibleQuestions(loadedImages.quiz.questions, difficulty) },
          setup,
          rounds,
          questionTimeMs,
          fastLimitMs: fastLimit * 1000,
          answersShown: answers === 'all' ? Infinity : answers,
          pauses,
          recentQuestionIds: isMath ? [] : recentIds,
        });
        let lastSeenStage = null;
        let recordedQuiz = false;
        match.subscribe((state) => {
          if (!['question', 'sudden'].includes(state.screen) || state.stage === lastSeenStage) return;
          lastSeenStage = state.stage;
          if (!recordedQuiz) {
            recordedQuiz = true;
            catalog.recordPlayed(parsed.quiz.id);
          }
          if (!isMath) {
            recentIds = [...recentIds.filter((id) => id !== state.question.id), state.question.id];
            if (!questionHistory.save(parsed.quiz.id, recentIds)) console.warn(i18n.t('arena.historyNotSaved'));
          }
        });
        arena = wrapMatch(match, setup, params.timers === 'stopped' ? 'stopped' : 'running', {
          names: { 1: name1, 2: name2 }, explanations, questionTimeMs, resultTime,
        });
        arenaMessage = null;
      } catch (error) {
        if (navigationId !== navigation) return;
        releaseMatchImages();
        releaseMatchImages = () => {};
        arenaMessage = error instanceof QuizImageError ? 'arena.imageLoadFailed' : 'arena.quizLoadFailed';
      }
    } else {
      arena = createDemo(defaultSetup());
      arena.dispatch({ type: 'reset', setup: defaultSetup(), params });
      arenaMessage = null;
    }
  }

  function navigate({ navigated = false } = {}) {
    const navigationId = ++navigation;
    releaseMatchImages();
    releaseMatchImages = () => {};
    const route = parseRoute(location.hash);
    arenaMessage = route === 'arena' && parseParams(location.hash).quiz ? 'arena.loading' : null;
    if (route !== 'arena') {
      render({ navigated });
      return;
    }
    if (arenaMessage) render({ navigated });
    readParams(navigationId).then(() => {
      if (navigationId === navigation) render({ navigated });
    });
  }

  let lastHash = location.hash;
  const matchInProgress = () => Boolean(parseParams(lastHash).quiz)
    && !arenaMessage && !['ready', 'final', 'tie'].includes(arena.get().screen);
  window.addEventListener('hashchange', () => {
    if (location.hash === lastHash) return;
    if (parseRoute(lastHash) === 'arena' && parseRoute(location.hash) !== 'arena' && matchInProgress() && !confirmedLeave) {
      const destination = location.hash;
      history.replaceState(history.state, '', lastHash);
      requestLeave(destination);
      return;
    }
    confirmedLeave = false;
    lastHash = location.hash;
    navigate({ navigated: true });
  });
  window.addEventListener('languagechange', () => {
    i18n.setLocale(chosenLocale());
    render();
  });
  window.addEventListener('beforeunload', (event) => {
    if (parseRoute(location.hash) === 'arena' && matchInProgress()) {
      event.preventDefault();
      event.returnValue = '';
    }
  });

  let fits = readEnvironment().width >= FEATURES.app.minWidth;
  // An open panel states which setups work, so it follows resizes and rotation.
  const availableSetups = () => SETUPS.filter((name) => evaluate(FEATURES[name], readEnvironment()).ok).join();
  let available = availableSetups();
  watchEnvironment(() => {
    const next = readEnvironment().width >= FEATURES.app.minWidth;
    const setups = availableSetups();
    if (next !== fits || arenaMessage === 'arena.loading') {
      fits = next;
      render();
    } else if (setups !== available) {
      panels.refresh();
    }
    available = setups;
  });

  applyTheme();
  navigate();
  panels.sync();
}

if (document.documentElement.dataset.boot !== 'failed') start();
