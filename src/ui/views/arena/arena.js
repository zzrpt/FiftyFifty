import { h } from '../../dom.js';
import { fitAll, isTooTall, isTooWide } from '../../fit.js';
import { button } from '../../components/button.js';
import { fallbackNotice } from '../../components/fallback.js';
import { evaluate } from '../../../core/requirements.js';
import { CONTINUE_GUARD_MS } from '../../../core/timing.js';
import { attachKeyboard } from '../../../input/keyboard.js';
import { attachTaps } from '../../../input/taps.js';
import { SETUPS } from './demo.js';
import { playerPanel } from './panel.js';
import { strip } from './strip.js';

const DURATION = { countdown: 3000, question: 15000, sudden: 15000, result: 10000 };
const STOPPED_AT = { countdown: 3000, question: 11000, sudden: 11000, result: 6000 };

// Type steps down first, then answers rearrange (LAY-006). Last resorts, in this order:
// the explanation scrolls, the point breakdown or key picture is left out, and words break anywhere.
const ARRANGEMENTS = [2, 1].flatMap((columns) => [6, 5, 4, 3, 2, 1, 0].map((step) => ({ step, columns })));
const CANDIDATES = [
  ...ARRANGEMENTS,
  ...ARRANGEMENTS.map((candidate) => ({ ...candidate, scrolls: true })),
  { step: 0, columns: 2, scrolls: true, brief: true },
  ...[2, 1].map((columns) => ({ step: 0, columns, scrolls: true, brief: true, breakWords: true })),
];

function readable(body, { scrolls = false }) {
  const explanation = body.querySelector('.panel__explanation');
  return ![...body.querySelectorAll('.answer__text, .panel__question')].some(isTooWide)
    && (scrolls || !explanation || !isTooTall(explanation));
}

function applyFit(body, { step, columns, brief = false, breakWords = false }) {
  body.dataset.step = step;
  body.dataset.columns = columns;
  body.toggleAttribute('data-brief', brief);
  body.toggleAttribute('data-break', breakWords);
}

export function arenaView(context) {
  const { t, arena, features, environment, watchEnvironment, openPanel, number } = context;
  const live = h('p', { class: 'visually-hidden', role: 'status' });
  const surface = h('div', { class: 'arena' });
  const controlsOpen = () => Boolean(document.querySelector('dialog[open]'));
  const leave = () => { location.hash = '#/lab'; };
  const openControls = () => openPanel('arena');
  let scene = null;

  const needsOf = (setup) => evaluate(features[setup], environment());

  function buildFallback(missing) {
    const works = SETUPS.filter((setup) => setup !== arena.get().setup && needsOf(setup).ok)
      .map((setup) => ({ label: t(`arena.setup.${setup}`), href: `#/arena?setup=${setup}` }));
    surface.replaceChildren(h('div', { class: 'arena__fallback' },
      fallbackNotice({ t, missing, works: [...works, { label: t('nav.lab'), href: '#/lab' }] }),
      button({ label: t('arena.controls'), iconName: 'settings', focusKey: 'arena-controls', onClick: openControls })));
    return { stage: arena.get().stage, fallback: true, update() {}, fit: () => true, destroy() {} };
  }

  function buildScene(state) {
    const keyboard = state.setup === 'sideKeyboard';
    const paused = ['pause', 'interrupted'].includes(state.screen);
    const shownAt = performance.now();
    const dispatch = (action) => {
      if (scene !== self) return;
      if (action.type === 'continue' && performance.now() - shownAt < CONTINUE_GUARD_MS) return;
      arena.dispatch(action);
    };
    const shared = { t, number, state, dispatch, leave, openControls, current: arena.get };
    const bar = strip(shared);
    const panels = { 1: playerPanel({ ...shared, player: 1 }), 2: playerPanel({ ...shared, player: 2 }) };
    const both = Object.values(panels);
    const detach = [];
    let tick = 0;

    // Both panels and the strip enter the page in the same frame (GAME-025).
    surface.replaceChildren(panels[2].element, bar.element, panels[1].element);

    if (keyboard && (state.screen in DURATION || panels[1].screen.key)) {
      detach.push(attachKeyboard(window, ({ player, action, phase }) => {
        const down = phase === 'down';
        if (action === 'pause') {
          bar.pause[down ? 'start' : 'cancel']();
          return;
        }
        const { screen } = panels[player];
        if (screen.key) screen.key(action, down);
        else if (down && action !== 'commit') dispatch({ type: 'move', player, direction: action });
        else if (down && state.screen === 'result') dispatch({ type: 'continue', player });
        else if (down && screen.highlighted) {
          const { highlight, choice } = arena.get().players[player];
          if (highlight !== null) dispatch({ type: 'commit', player, answerId: screen.highlighted(highlight) });
          else if (choice === null) screen.hint(t('arena.hint.direction'));
        }
      }, () => !controlsOpen() && !(paused && document.activeElement?.matches('.strip .button:focus-visible'))));
    }

    for (const player of [1, 2]) {
      const { element, screen } = panels[player];
      const commit = (tile) => dispatch({ type: 'commit', player, answerId: tile.dataset.answer });
      const explainMouse = (target) => {
        if (!screen.highlighted || !target.closest('.answer') || arena.get().players[player].choice !== null) return;
        screen.hint(t(keyboard ? 'arena.hint.keys' : 'arena.hint.mouse'));
      };
      if (keyboard) {
        element.addEventListener('pointerup', (event) => explainMouse(event.target));
        continue;
      }
      detach.push(attachTaps(element, '.answer, .button:not(.hold)', {
        onTap: (target) => (target.matches('.answer') ? commit(target) : target.click()),
        onMouse: explainMouse,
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
        bar.update(next);
        announce(next);
      },
      fit: () => fitAll(both.map((panel) => panel.body), CANDIDATES, applyFit, readable) !== null,
      startClock() {
        const total = DURATION[state.screen];
        if (!total) return;
        const running = state.timers === 'running';
        const deadline = running ? arena.deadline(total) : 0;
        const left = running ? Math.max(0, deadline - performance.now()) : STOPPED_AT[state.screen];
        both.forEach((panel) => {
          panel.run(left, running);
          panel.tick(left);
        });
        if (!running) return;
        tick = setInterval(() => {
          const remaining = deadline - performance.now();
          if (remaining <= 0) dispatch({ type: 'elapsed', stage: state.stage });
          else both.forEach((panel) => panel.tick(remaining));
        }, 50);
      },
      destroy() {
        clearInterval(tick);
        detach.forEach((stop) => stop());
        both.forEach((panel) => panel.destroy());
        bar.destroy();
      },
    };

    function announce(next) {
      const messages = [1, 2].map((player) => {
        const message = panels[player].screen.message
          ?? (next.players[player].choice !== null && t('answer.locked'));
        return message && t('arena.announce', { player: t('player.name', { number: player }), message });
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
    mounted: mount,
    destroy() {
      unwatch();
      unsubscribe();
      scene?.destroy();
      scene = null;
    },
  };
}
