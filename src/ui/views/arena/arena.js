import { h } from '../../dom.js';
import { fitAll, isTooWide } from '../../fit.js';
import { creature } from '../../components/creature.js';
import { fallbackNotice } from '../../components/fallback.js';
import { evaluate } from '../../../core/requirements.js';
import { CONTINUE_GUARD_MS, REVEAL_MS, URGENT_SECONDS } from '../../../core/timing.js';
import { attachKeyboard } from '../../../input/keyboard.js';
import { attachTaps } from '../../../input/taps.js';
import { SETUPS } from './demo.js';
import { playerName, playerPanel } from './panel.js';
import { strip } from './strip.js';
import { SAMPLES } from './samples.js';

const FONTS = ['900 1rem Unbounded', '500 1rem Rubik', '400 1rem Rubik'];
const durationOf = (state) => ({
  countdown: 3000,
  question: state.questionTimeMs ?? 15000,
  sudden: state.questionTimeMs ?? 15000,
  result: state.resultMs ?? 10000,
})[state.screen];
const STOPPED_AT = { countdown: 3000, question: 11000, sudden: 11000, result: 6000 };

// Type steps down first, then answers rearrange (LAY-006). Last resorts, in this order:
// the explanation scrolls, the point breakdown or key picture is left out, and words break anywhere.
function candidates(columnChoices = [2]) {
  const arrangements = columnChoices.flatMap((columns) => [7, 6, 5, 4, 3, 2, 1, 0].map((step) => ({ step, columns })));
  return [
    ...arrangements,
    ...arrangements.map((candidate) => ({ ...candidate, scrolls: true })),
    { step: 0, columns: columnChoices[0], scrolls: true, brief: true },
    ...columnChoices.map((columns) => ({ step: 0, columns, scrolls: true, brief: true, breakWords: true })),
  ];
}

// Where a highlighted answer lies, for the creature to look at: a diamond, or a grid with two columns.
const DIAMOND = [[0, -1], [-1, 0], [1, 0], [0, 1]];
const answerCount = (state) => state.question?.answers.length ?? SAMPLES[state.sample].answers.length;
const gaze = (position, count) => (position === null ? [0, 0.4] : count === 4 ? DIAMOND[position] : [position % 2 ? 1 : -1, 1]);

const readable = (body) => ![...body.querySelectorAll('.answer__text, .panel__question, .panel__answer')].some(isTooWide);

function applyFit(body, { step, columns, scrolls = false, brief = false, breakWords = false }) {
  body.dataset.step = step;
  body.dataset.columns = columns;
  body.toggleAttribute('data-scrolls', scrolls);
  body.toggleAttribute('data-brief', brief);
  body.toggleAttribute('data-break', breakWords);
}

export function arenaView(context) {
  const { t, arena, features, environment, watchEnvironment, number, openPanel } = context;
  const live = h('p', { class: 'visually-hidden', role: 'status' });
  const surface = h('div', { class: 'arena' });
  let wakeLock = null;
  const dialogOpen = () => Boolean(document.querySelector('dialog[open]'));
  const leave = () => {
    openPanel('leave');
  };
  let scene = null;

  const needsOf = (setup) => evaluate(features[setup], environment());

  function buildFallback(missing) {
    const works = SETUPS.filter((setup) => setup !== arena.get().setup && needsOf(setup).ok)
      .map((setup) => ({ label: t(`arena.setup.${setup}`), href: `#/arena?setup=${setup}` }));
    surface.removeAttribute('data-live');
    surface.replaceChildren(h('div', { class: 'arena__fallback' },
      fallbackNotice({ t, missing, works: [...works, { label: t('nav.lab'), href: '#/lab' }] })));
    return { stage: arena.get().stage, fallback: true, update() {}, fit: () => true, destroy() {} };
  }

  function buildScene(state) {
    const keyboard = state.setup === 'sideKeyboard';
    const shownAt = performance.now();
    const dispatch = (action) => {
      if (scene !== self) return;
      if (action.type === 'review') {
        openPanel('review');
        return;
      }
      if (action.type === 'statistics') {
        openPanel('statistics');
        return;
      }
      // Input made before the reveal has finished is ignored (GAME-026).
      if (['move', 'commit'].includes(action.type) && !inputOpen) return;
      if (action.type === 'continue' && performance.now() - shownAt < CONTINUE_GUARD_MS) return;
      arena.dispatch(action);
    };
    const chooseQuiz = () => { location.hash = state.question ? '#/play' : '#/lab'; };
    const shared = { t, number, state, dispatch, leave, chooseQuiz, current: arena.get };
    const panels = { 1: playerPanel({ ...shared, player: 1 }), 2: playerPanel({ ...shared, player: 2 }) };
    const both = Object.values(panels);
    const bar = strip({ ...shared, canFullscreen: environment().apis.fullscreen,
      onStatus: (text) => both.forEach((panel) => panel.setStatus(text)) });
    const duo = creature(state.setup === 'facing' ? 'stacked' : 'beside');
    const isQuestion = ['question', 'sudden'].includes(state.screen);
    const detach = [];
    let tick = 0;
    let opening = 0;
    let settling = 0;
    let inputOpen = !isQuestion;
    let urgent = false;

    // Both panels and the strip enter the page in the same frame (GAME-025).
    const leader = state.scores[1] === state.scores[2] ? '' : state.scores[1] > state.scores[2] ? 1 : 2;
    const scorer = state.players[1].points === state.players[2].points ? '' : state.players[1].points > state.players[2].points ? 1 : 2;
    surface.dataset.screen = state.screen;
    surface.dataset.push = { result: scorer, final: leader }[state.screen] ?? '';
    surface.removeAttribute('data-live');
    surface.replaceChildren(
      h('div', { class: 'arena__field', 'aria-hidden': 'true' }),
      panels[2].element, bar.element, panels[1].element,
      h('div', { class: 'arena__duo' }, duo.element),
    );

    if (keyboard && (durationOf(state) || panels[1].screen.key)) {
      detach.push(attachKeyboard(window, ({ player, action, phase, at }) => {
        const down = phase === 'down';
        if (action === 'pause') {
          if (down) bar.startPauseHold();
          else bar.cancelPauseHold();
          return;
        }
        const { screen } = panels[player];
        if (screen.key) screen.key(action, down);
        else if (down && action !== 'commit') dispatch({ type: 'move', player, direction: action });
        else if (down && state.screen === 'result') dispatch({ type: 'continue', player });
        else if (down && screen.highlighted) {
          const { highlight, choice } = arena.get().players[player];
          if (highlight !== null) dispatch({ type: 'commit', player, answerId: screen.highlighted(highlight), at, shownAt: arena.shownAt() + REVEAL_MS });
          else if (choice === null) screen.hint(t('arena.hint.direction'));
        }
      }, () => !dialogOpen() && !document.activeElement?.matches('.strip .button:focus-visible:not([tabindex])')));
    }

    detach.push(attachTaps(bar.element, '.button', { onTap: (target) => target.click() }));
    const interrupt = () => {
      if (dialogOpen()) return;
      if (document.hidden) arena.dispatch({ type: 'interrupt' });
    };
    document.addEventListener('visibilitychange', interrupt);
    detach.push(() => document.removeEventListener('visibilitychange', interrupt));
    if (keyboard) {
      const blur = () => { if (!dialogOpen()) arena.dispatch({ type: 'interrupt' }); };
      window.addEventListener('blur', blur);
      detach.push(() => window.removeEventListener('blur', blur));
    }
    for (const player of [1, 2]) {
      const { element, screen } = panels[player];
      const commit = (tile, at = performance.now()) => dispatch({ type: 'commit', player, answerId: tile.dataset.answer, shownAt: arena.shownAt() + REVEAL_MS, at });
      const explainMouse = (target) => {
        if (!screen.highlighted || !target.closest('.answer') || arena.get().players[player].choice !== null) return;
        screen.hint(t(keyboard ? 'arena.hint.keys' : 'arena.hint.mouse'));
      };
      if (keyboard) {
        element.addEventListener('pointerup', (event) => explainMouse(event.target));
        continue;
      }
      detach.push(attachTaps(element, '.answer, .button:not(.hold)', {
        onTap: (target, at) => (target.matches('.answer') ? commit(target, at) : target.click()),
        onMouse: explainMouse,
        enabled: () => inputOpen,
      }));
      // A click without a pointer comes from a focused tile or assistive technology.
      element.addEventListener('click', (event) => {
        const tile = event.target.closest('.answer');
        if (tile && event.detail === 0) commit(tile);
      });
    }

    const self = {
      stage: state.stage,
      update(next) {
        both.forEach((panel) => panel.update());
        setMoods(next);
        bar.update(next);
        announce(next);
        if (next.pendingSudden && !settling) {
          // Coalesce commits handled in the same frame before choosing a winner.
          settling = requestAnimationFrame(() => {
            settling = 0;
            dispatch({ type: 'settleSudden', stage: next.stage });
          });
        }
      },
      fit: () => fitAll(both.map((panel) => panel.body), candidates(panels[1].screen.columns), applyFit, readable) !== null,
      startClock() {
        const total = durationOf(state);
        if (!total) return;
        if (state.screen === 'result' && state.leavePending) return;
        if (state.screen === 'result' && state.round >= state.rounds) return;
        const running = state.timers === 'running';
        const opensAt = arena.shownAt() + (isQuestion ? REVEAL_MS : 0);
        const show = (left) => both.forEach((panel) => panel.tick(left));
        const open = () => {
          inputOpen = true;
          surface.setAttribute('data-live', '');
          const deadline = opensAt + total;
          const left = running ? Math.max(0, deadline - performance.now()) : STOPPED_AT[state.screen];
          if (isQuestion) duo.clock(left, total, running);
          both.forEach((panel) => panel.run(left, total, running));
          const count = () => {
            if (state.screen === 'result' && arena.get().leavePending) return;
            const remaining = running ? deadline - performance.now() : left;
            if (remaining <= 0) {
              dispatch({ type: 'elapsed', stage: state.stage });
              return;
            }
            show(remaining);
            if (isQuestion && !urgent && remaining <= URGENT_SECONDS * 1000) {
              urgent = true;
              setMoods(arena.get());
            }
          };
          count();
          if (running) tick = setInterval(count, 50);
        };
        show(running ? total : STOPPED_AT[state.screen]);
        const wait = opensAt - performance.now();
        if (wait > 0) opening = setTimeout(open, wait);
        else open();
      },
      destroy() {
        clearInterval(tick);
        clearTimeout(opening);
        cancelAnimationFrame(settling);
        detach.forEach((stop) => stop());
        both.forEach((panel) => panel.destroy());
        bar.destroy();
      },
    };

    function setMoods(next) {
      for (const player of [1, 2]) {
        const { choice, highlight, ready } = next.players[player];
        const { mood = 'calm', columns } = panels[player].screen;
        const locked = isQuestion && choice !== null;
        duo.mood(player, locked ? 'locked' : ready ? 'happy' : urgent ? 'tense' : mood);
        if (columns) duo.look(player, ...gaze(locked ? null : highlight, answerCount(next)));
      }
    }

    function announce(next) {
      const messages = [1, 2].map((player) => {
        const message = panels[player].screen.message
          ?? (next.players[player].choice !== null && t('answer.locked'));
        return message && t('arena.announce', { player: playerName(t, next, player), message });
      }).filter(Boolean).join('. ');
      if (live.textContent !== messages) live.textContent = messages;
    }
    return self;
  }

  function mount() {
    const state = arena.get();
    const wasPlaying = scene && !scene.fallback && scene.stage === state.stage;
    scene?.destroy();
    surface.dataset.setup = state.setup;
    const { ok, missing } = needsOf(state.setup);
    scene = ok ? buildScene(state) : buildFallback(missing);
    scene.update(state);
    if (!scene.fit()) {
      scene.destroy();
      scene = buildFallback([{ kind: 'content', fix: 'content' }]);
    }
    if (scene.fallback && wasPlaying) arena.dispatch({ type: 'interrupt' });
    scene.startClock?.();
  }

  const unsubscribe = arena.subscribe((state) => {
    if (state.stage !== scene.stage) mount();
    else scene.update(state);
  });
  // A resize refits in place; only losing or regaining the minimum rebuilds the screen.
  const unwatch = watchEnvironment(() => {
    if (!surface.isConnected) return;
    if (scene.fallback || !needsOf(arena.get().setup).ok || !scene.fit()) mount();
  });

  return {
    element: h('div', {}, surface, live),
    /** Fitting needs real sizes, so the first scene waits until the view is in the page. */
    mounted() {
      mount();
      if ('wakeLock' in navigator) navigator.wakeLock.request('screen').then((lock) => {
        if (!surface.isConnected) lock.release();
        else wakeLock = lock;
      }).catch((error) => console.warn('Screen wake lock unavailable; the match remains playable.', error));
      try {
        const orientation = screen.orientation;
        if (orientation?.lock) orientation.lock(arena.get().setup === 'facing' ? 'portrait' : 'landscape')
          .catch((error) => console.warn('Orientation lock unavailable; rotate the device manually.', error));
      } catch (error) {
        console.warn('Orientation lock unavailable; rotate the device manually.', error);
      }
      // The game fonts may arrive after the first measurement.
      Promise.all(FONTS.map((font) => document.fonts.load(font, 'Aő1'))).then(() => {
        if (scene && !scene.fallback && !scene.fit()) mount();
      }, () => {});
    },
    destroy() {
      unwatch();
      unsubscribe();
      scene?.destroy();
      wakeLock?.release().catch((error) => console.warn('Screen wake lock could not be released.', error));
      wakeLock = null;
      scene = null;
    },
  };
}
