import { h } from '../../dom.js';
import { button } from '../../components/button.js';
import { answerButton, setAnswerState } from '../../components/answer.js';
import { holdButton } from '../../components/hold-button.js';
import { icon } from '../../components/icon.js';
import { keyLabel, keypad } from '../../components/keypad.js';
import { logo } from '../../components/logo.js';
import { timer } from '../../components/timer.js';
import { READY_HOLD_MS } from '../../../core/timing.js';
import { CORRECT_ID, SAMPLES, SAMPLE_LANG, answersFor, answersForQuestion } from './samples.js';

const DIRECTIONS = ['up', 'left', 'right', 'down'];
const QUESTIONS = ['question', 'sudden'];
// Before and after play the header stays empty: nothing there is worth reading.
const SCORED = [...QUESTIONS, 'result', 'pause', 'interrupted'];
// Up to this length an answer or question is shown as a large figure, as in Math Duel.
const FIGURE_LENGTH = { answer: 4, question: 12 };
const CONFETTI = 18;

const isFigure = (text, kind) => Boolean(text) && text.length <= FIGURE_LENGTH[kind];

/** The entered name, or "Player 1" and "Player 2". */
export const playerName = (t, state, player) => state.names?.[player]?.trim() || t('player.name', { number: player });

const image = ({ src, alt }, lang) => h('span', { class: 'panel__image' }, h('img', { src, alt, lang, draggable: 'false' }));

function questionScreen({ t, state, player, keyboard }) {
  const prompt = state.question?.prompt ?? SAMPLES[state.sample].prompt;
  const answers = state.question ? answersForQuestion(state.question, state.answerOrder[player]) : answersFor(state.sample, player);
  const diamond = keyboard && answers.length === 4;
  const figure = answers.every(({ text }) => isFigure(text, 'answer'));
  const tiles = answers.map((answer, i) => answerButton({
    ...answer, lang: state.question?.language ?? SAMPLE_LANG, t, figure, keyLabel: diamond ? keyLabel(player, DIRECTIONS[i]) : undefined,
  }));
  // The match keyboard has its own highlight, so tiles must not take browser focus (INP-022).
  if (keyboard) tiles.forEach((tile) => tile.setAttribute('tabindex', '-1'));
  const lock = h('p', { class: 'panel__lock', hidden: true }, icon('lock'), h('span', {}, t('answer.locked')));
  const hint = h('p', { class: 'panel__hint', hidden: true });
  let hintTimer = 0;

  return {
    // Three short answers fit in a row; the keyboard grid always has two columns (INP-012).
    columns: figure && answers.length > 4 && !keyboard ? [3, 2] : [2, 1],
    content: [
      h('div', { class: 'panel__stage' },
        prompt.image && image(typeof prompt.image === 'string'
          ? { src: prompt.image, alt: prompt.alt }
          : prompt.image, state.question?.language ?? SAMPLE_LANG),
        h('h2', { class: 'panel__question', lang: state.question?.language ?? SAMPLE_LANG, 'data-figure': isFigure(prompt.text, 'question') }, prompt.text)),
      h('div', { class: 'panel__answers' },
        h('div', { class: 'answers', 'data-layout': diamond ? 'diamond' : 'grid', 'data-count': answers.length }, tiles), lock, hint),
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

function resultScreen({ t, number, state, player, keyboard, dispatch }) {
  const { choice, points, correct, fast, first } = state.players[player];
  const answers = state.question ? answersForQuestion(state.question, state.answerOrder[player]) : answersFor(state.sample, player);
  const correctId = state.question?.correctAnswerId ?? CORRECT_ID;
  const outcome = choice === null ? 'none' : choice === correctId ? 'correct' : 'incorrect';
  const pointsText = points ? t('arena.points', { count: points }) : t('arena.noPoints');
  const earned = correct === undefined
    ? { 0: [], 1: ['correct'], 2: ['correct', 'fast'], 3: ['correct', 'fast', 'first'] }[points]
    : [correct && 'correct', fast && 'fast', first && 'first'].filter(Boolean);
  const isFinal = state.round >= state.rounds;
  const answer = (id, kind, label) => {
    const { text, image: picture } = answers.find((item) => item.id === id);
    const verdictIcon = kind === 'right' ? 'check' : kind === 'wrong' ? 'cross' : null;
    return h('p', { class: `panel__answer panel__answer--${kind}` },
      verdictIcon && icon(verdictIcon),
      h('span', { class: 'visually-hidden' }, `${label}: `),
      picture && image(picture, state.question?.language ?? SAMPLE_LANG),
      text && h('span', { lang: state.question?.language ?? SAMPLE_LANG }, text));
  };

  // The countdown lives in the button it will press by itself.
  const next = button({ label: t('arena.continue'), onClick: () => dispatch({ type: 'continue', player }) });
  const label = next.lastChild;
  const fill = h('span', { class: 'panel__fill', 'aria-hidden': 'true' });
  const seconds = h('span', { class: 'panel__seconds' });
  next.classList.add('panel__next');
  if (!isFinal) {
    next.prepend(fill);
    next.append(...(keyboard ? [h('kbd', {}, keyLabel(player, 'commit'))] : []), seconds);
  } else {
    label.textContent = t('arena.seeFinal');
  }
  if (keyboard) next.setAttribute('tabindex', '-1');

  return {
    message: `${t(`arena.verdict.${outcome}`)} ${pointsText}`,
    mood: outcome === 'correct' ? 'happy' : 'oh',
    content: [
      h('div', { class: 'panel__center' },
        h('h2', { class: 'panel__verdict' }, t(`arena.verdict.${outcome}`)),
        h('p', { class: 'panel__points' },
          h('strong', {}, pointsText),
          earned.length > 0 && h('span', { class: 'panel__earned' }, earned.map((name) => t(`arena.point.${name}`)).join(' · '))),
        h('div', { class: 'panel__card' },
          outcome === 'incorrect' && answer(choice, 'wrong', t('arena.yourAnswer')),
          answer(correctId, outcome === 'none' ? 'neutral' : 'right', t('arena.correctAnswer')),
          state.explanations !== false && h('p', { class: 'panel__explanation', lang: state.question?.language ?? SAMPLE_LANG }, state.question?.explanation ?? SAMPLES[state.sample].explanation))),
      next,
    ],
    run(left, total, running) {
      if (isFinal) return;
      const progress = fill.animate([{ transform: `scaleX(${1 - left / total})` }, { transform: 'scaleX(1)' }], { duration: Math.max(1, left), fill: 'forwards' });
      if (!running) progress.pause();
    },
    tick: (left) => { seconds.textContent = number(Math.ceil(left / 1000)); },
    update({ continued }) {
      if (!continued) return;
      next.disabled = true;
      label.textContent = t('arena.waiting');
    },
  };
}

function readyScreen({ t, state, player, keyboard, dispatch }) {
  const key = keyLabel(player, 'commit');
  const sudden = state.screen === 'suddenReady';
  const paused = ['pause', 'interrupted'].includes(state.screen);
  const pad = keyboard && !paused ? keypad(player) : null;
  const hold = holdButton({
    label: keyboard ? t('arena.holdKey', { key }) : t('arena.hold'),
    duration: READY_HOLD_MS,
    variant: 'primary',
    keys: !keyboard,
    onDone: () => dispatch({ type: 'ready', player }),
  });
  hold.element.classList.add('panel__hold');

  const body = sudden
    ? [
      h('h2', { class: 'panel__title' }, t('arena.sudden')),
      h('p', {}, t('arena.suddenGuide')),
    ]
    : paused
    ? [
      h('h2', { class: 'panel__title' }, t('arena.paused')),
      state.screen === 'interrupted' && h('p', {}, t('arena.interrupted')),
      h('p', {}, t('arena.pausesLeft', { count: state.pausesLeft })),
    ]
    : [
      logo('word'),
      h('h2', { class: 'panel__title' }, playerName(t, state, player)),
      pad?.element,
      h('p', {}, keyboard ? t('arena.guide.keys', { key }) : t('arena.guide.touch')),
    ];

  return {
    mood: paused ? 'sleep' : 'calm',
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
  let shown = null;
  const tick = (left) => {
    const value = Math.max(1, Math.ceil(left / 1000));
    if (value === shown) return;
    shown = value;
    // A new element, so every number lands with its own beat.
    number.replaceChildren(h('span', {}, format(value)));
  };
  // Filled at once: the fit is measured before the clock starts.
  tick(3000);
  return {
    content: [h('div', { class: 'panel__center' }, h('h2', { class: 'visually-hidden' }, t('arena.getReady')), number)],
    tick,
    update() {},
  };
}

function finalScreen({ t, number, state, player, dispatch, chooseQuiz }) {
  const [mine, theirs] = player === 1 ? [state.scores[1], state.scores[2]] : [state.scores[2], state.scores[1]];
  const outcome = state.suddenWinner
    ? (state.suddenWinner === player ? 'win' : 'lose')
    : mine === theirs ? 'tie' : mine > theirs ? 'win' : 'lose';
  return {
    message: t(`arena.${outcome}`),
    mood: outcome === 'lose' ? 'calm' : 'cheer',
    content: [
      outcome !== 'lose' && h('div', { class: 'confetti', 'aria-hidden': 'true' }, Array.from({ length: CONFETTI }, () => h('i'))),
      h('div', { class: 'panel__center' },
        h('h2', { class: 'panel__title' }, outcome !== 'lose' && icon({ tie: 'equal', win: 'trophy' }[outcome]), h('span', {}, t(`arena.${outcome}`))),
        h('p', { class: 'panel__total' }, number(mine)),
        h('p', {}, t(`arena.${outcome}Body`))),
      h('div', { class: 'panel__actions' },
        button({ label: t('arena.rematch'), variant: 'primary', onClick: () => dispatch({ type: 'rematch' }) }),
        button({ label: t('arena.another'), variant: 'quiet', onClick: chooseQuiz }),
        button({ label: t('arena.review'), variant: 'quiet', onClick: () => dispatch({ type: 'review' }) }),
        button({ label: t('arena.statistics'), variant: 'quiet', onClick: () => dispatch({ type: 'statistics' }) })),
    ],
    update() {},
  };
}

const SCREENS = {
  ready: readyScreen,
  suddenReady: readyScreen,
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
 * @param {{t: Function, state: object, player: 1|2, dispatch: Function, chooseQuiz: () => void, number: (value: number) => string}} config
 */
export function playerPanel(config) {
  const { t, state, player, number } = config;
  const screen = SCREENS[state.screen]({ ...config, keyboard: state.setup === 'sideKeyboard' });
  const clock = QUESTIONS.includes(state.screen) && timer({ format: number });
  const score = state.scores[player];
  const status = h('span', { class: 'panel__status' });
  const body = h('div', { class: 'panel__body', 'data-screen': state.screen },
    h('div', { class: 'panel__hud' },
      SCORED.includes(state.screen) && h('div', { class: 'panel__tally' },
        h('span', { class: 'visually-hidden' }, t('arena.score', { count: score })),
        h('span', { class: 'panel__score', 'aria-hidden': 'true' }, number(score)),
        status),
      clock && clock.element),
    screen.content);

  return {
    element: h('section', { class: `panel panel--${player}`, 'aria-label': playerName(t, state, player) }, body),
    body,
    screen,
    update: () => screen.update(config.current().players[player]),
    setStatus(text) { status.textContent = text; },
    run: (left, total, running) => screen.run?.(left, total, running),
    tick: (left) => (clock ? clock.set(left) : screen.tick?.(left)),
    destroy: () => screen.destroy?.(),
  };
}
