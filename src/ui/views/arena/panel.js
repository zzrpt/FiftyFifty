import { h } from '../../dom.js';
import { button } from '../../components/button.js';
import { answerButton, setAnswerState } from '../../components/answer.js';
import { scoreChip } from '../../components/player-badge.js';
import { holdButton } from '../../components/hold-button.js';
import { icon } from '../../components/icon.js';
import { keyLabel, keypad } from '../../components/keypad.js';
import { mascot } from '../../components/mascot.js';
import { timer } from '../../components/timer.js';
import { READY_HOLD_MS } from '../../../core/timing.js';
import { CORRECT_ID, SAMPLES, SAMPLE_LANG, answersFor } from './samples.js';

const DIRECTIONS = ['up', 'left', 'right', 'down'];
const TIMED = { question: 15000, sudden: 15000, result: 10000 };

const image = ({ src, alt }, lang) => h('span', { class: 'panel__image' }, h('img', { src, alt, lang, draggable: 'false' }));

function questionScreen({ t, state, player, keyboard }) {
  const { prompt } = SAMPLES[state.sample];
  const answers = answersFor(state.sample, player);
  const diamond = keyboard && answers.length === 4;
  const tiles = answers.map((answer, i) => answerButton({
    ...answer, lang: SAMPLE_LANG, t, keyLabel: diamond ? keyLabel(player, DIRECTIONS[i]) : undefined,
  }));
  // The match keyboard has its own highlight, so tiles must not take browser focus (INP-022).
  if (keyboard) tiles.forEach((tile) => tile.setAttribute('tabindex', '-1'));
  const lock = h('p', { class: 'panel__lock', hidden: true }, icon('lock'), h('span', {}, t('answer.locked')));
  const hint = h('p', { class: 'panel__hint', hidden: true });
  let hintTimer = 0;

  return {
    content: [
      h('div', { class: 'panel__stage' },
        prompt.image && image(prompt.image, SAMPLE_LANG),
        h('h2', { class: 'panel__question', lang: SAMPLE_LANG }, prompt.text)),
      h('div', { class: 'panel__answers' },
        h('div', { class: 'answers', 'data-layout': diamond ? 'diamond' : 'grid' }, tiles), lock, hint),
    ],
    update({ highlight, choice }) {
      const locked = choice !== null;
      tiles.forEach((tile, i) => setAnswerState(tile, locked ? 'locked' : highlight === i ? 'highlighted' : 'default'));
      lock.hidden = !locked;
      if (locked || highlight !== null) hint.hidden = true;
    },
    hint(message) {
      hint.textContent = message;
      hint.hidden = false;
      clearTimeout(hintTimer);
      hintTimer = setTimeout(() => { hint.hidden = true; }, 2000);
    },
    highlighted: (position) => answers[position]?.id,
    destroy: () => clearTimeout(hintTimer),
  };
}

function resultScreen({ t, state, player, keyboard, dispatch }) {
  const { choice, points } = state.players[player];
  const answers = answersFor(state.sample, player);
  const find = (id) => answers.find((answer) => answer.id === id);
  const outcome = choice === null ? 'none' : choice === CORRECT_ID ? 'correct' : 'incorrect';
  const pointsText = points ? t('arena.points', { count: points }) : t('arena.noPoints');
  const earned = { 0: [], 2: ['correct', 'fast'], 3: ['correct', 'fast', 'first'] }[points];
  const tile = (id, answerState, label) => h('div', { class: 'panel__reveal' },
    h('p', { class: 'panel__caption muted' }, label),
    answerButton({ ...find(id), lang: SAMPLE_LANG, state: answerState, t }));
  const label = keyboard ? t('arena.continueKey', { key: keyLabel(player, 'commit') }) : t('arena.continue');
  const next = button({ label, onClick: () => dispatch({ type: 'continue', player }) });
  if (keyboard) next.setAttribute('tabindex', '-1');

  return {
    message: `${t(outcome === 'none' ? 'arena.noAnswer' : `answer.${outcome}`)}, ${pointsText}`,
    content: [
      h('div', { class: 'panel__outcome', 'data-outcome': outcome },
        h('h2', { class: 'panel__verdict' },
          icon({ none: 'minus', correct: 'check', incorrect: 'cross' }[outcome]),
          h('span', {}, t(outcome === 'none' ? 'arena.noAnswer' : `answer.${outcome}`))),
        h('p', { class: 'panel__points' },
          h('strong', {}, pointsText),
          h('span', { class: 'muted' }, earned.map((name) => t(`arena.point.${name}`)).join(' · ')))),
      h('div', { class: 'panel__reveals' },
        outcome === 'incorrect' && tile(choice, 'incorrect', t('arena.yourAnswer')),
        tile(CORRECT_ID, 'correct', t('arena.correctAnswer'))),
      h('p', { class: 'panel__explanation', lang: SAMPLE_LANG }, SAMPLES[state.sample].explanation),
      next,
    ],
    update({ continued }) {
      if (!continued) return;
      next.disabled = true;
      next.lastChild.textContent = t('arena.waiting');
    },
  };
}

function readyScreen({ t, state, player, keyboard, dispatch }) {
  const key = keyLabel(player, 'commit');
  const paused = state.screen !== 'ready';
  const pad = keyboard && !paused ? keypad(player) : null;
  const hold = holdButton({
    label: keyboard ? t('arena.holdKey', { key }) : t('arena.hold'),
    duration: READY_HOLD_MS,
    variant: 'primary',
    keys: !keyboard,
    onDone: () => dispatch({ type: 'ready', player }),
  });
  hold.element.classList.add('panel__hold');

  const body = paused
    ? [
      mascot('sleep'),
      h('h2', { class: 'panel__title' }, t('arena.paused')),
      state.screen === 'interrupted' && h('p', {}, t('arena.interrupted')),
      h('p', { class: 'muted' }, t('arena.pausesLeft', { count: state.pausesLeft })),
    ]
    : [
      h('h2', { class: 'panel__title' }, t('player.name', { number: player })),
      pad?.element,
      h('p', {}, keyboard ? t('arena.guide.keys', { key }) : t('arena.guide.touch')),
    ];

  return {
    content: [h('div', { class: 'panel__center' }, body), hold.element],
    update({ ready }) { if (ready) hold.setDone(t('arena.readyWaiting')); },
    key(action, down) {
      pad?.caps[action]?.toggleAttribute('data-active', down);
      if (action === 'commit') hold[down ? 'start' : 'cancel']();
    },
    destroy: hold.destroy,
  };
}

function countdownScreen({ t, number: format }) {
  const number = h('p', { class: 'panel__count' });
  const tick = (left) => { number.textContent = format(Math.max(1, Math.ceil(left / 1000))); };
  // Filled at once: the fit is measured before the clock starts.
  tick(3000);
  return {
    content: [h('div', { class: 'panel__center' }, h('h2', { class: 'panel__title' }, t('arena.getReady')), number)],
    tick,
    update() {},
  };
}

function finalScreen({ t, number, state, player, dispatch, leave }) {
  const [mine, theirs] = player === 1 ? [state.scores[1], state.scores[2]] : [state.scores[2], state.scores[1]];
  const outcome = mine === theirs ? 'tie' : mine > theirs ? 'win' : 'lose';
  return {
    message: t(`arena.${outcome}`),
    content: [
      h('div', { class: 'panel__center' },
        mascot(outcome === 'lose' ? 'sad' : 'celebrate'),
        h('h2', { class: 'panel__title' }, icon({ tie: 'equal', win: 'trophy', lose: `player-${player}` }[outcome]), h('span', {}, t(`arena.${outcome}`))),
        h('p', { class: 'panel__total' }, number(mine)),
        h('p', { class: 'muted' }, t(`arena.${outcome}Body`))),
      h('div', { class: 'panel__actions' },
        button({ label: t('arena.rematch'), variant: 'primary', onClick: () => dispatch({ type: 'configure', screen: 'ready' }) }),
        button({ label: t('arena.another'), variant: 'quiet', onClick: leave })),
    ],
    update() {},
  };
}

const SCREENS = {
  ready: readyScreen,
  pause: readyScreen,
  interrupted: readyScreen,
  countdown: countdownScreen,
  question: questionScreen,
  sudden: questionScreen,
  result: resultScreen,
  final: finalScreen,
  tie: finalScreen,
};

/**
 * One player's half of the match. Both players use this same component; only the layout around it differs.
 * @param {{t: Function, state: object, player: 1|2, dispatch: Function, leave: () => void, number: (value: number) => string}} config
 */
export function playerPanel(config) {
  const { t, state, player, number } = config;
  const screen = SCREENS[state.screen]({ ...config, keyboard: state.setup === 'sideKeyboard' });
  const total = TIMED[state.screen];
  const clock = total && timer({ total, label: state.screen === 'result' ? t('arena.next') : undefined, format: number });
  const score = state.scores[player];
  const body = h('div', { class: 'panel__body', 'data-screen': state.screen },
    h('div', { class: 'panel__hud' },
      scoreChip(player, { name: t('player.name', { number: player }), score: number(score), scoreLabel: t('arena.score', { count: score }) }),
      clock?.bar,
      clock?.readout),
    screen.content);

  return {
    element: h('section', { class: `panel panel--${player}`, 'aria-label': t('player.name', { number: player }) }, body),
    body,
    screen,
    update: () => screen.update(config.current().players[player]),
    run: (left, running) => clock?.run(left, running),
    tick: (left) => (clock ? clock.set(left) : screen.tick?.(left)),
    destroy: () => screen.destroy?.(),
  };
}
