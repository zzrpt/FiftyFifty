import { moveHighlight } from '../../../core/highlight.js';
import { CORRECT_ID, SAMPLES, answersFor } from './samples.js';

// A scripted stand-in for the match engine: enough to walk through every screen. Release 0.3 replaces it.

export const SETUPS = Object.freeze(['facing', 'sideTouch', 'sideKeyboard']);
export const SCREENS = Object.freeze(['ready', 'countdown', 'question', 'sudden', 'result', 'pause', 'interrupted', 'final', 'tie']);
export const SAMPLE_NAMES = Object.freeze(Object.keys(SAMPLES));
export const TIMERS = Object.freeze(['running', 'stopped']);

const ROUNDS = SAMPLE_NAMES.length;
const freshPlayer = Object.freeze({ highlight: null, choice: null, ready: false, continued: false, points: 0 });
const freshPlayers = { 1: freshPlayer, 2: freshPlayer };

const defaults = (setup) => ({
  setup,
  sample: 'short',
  timers: 'running',
  screen: 'ready',
  round: 1,
  rounds: ROUNDS,
  scores: { 1: 0, 2: 0 },
  pausesLeft: 1,
  pausePending: false,
  players: freshPlayers,
  // Changes with every screen that must be built anew.
  stage: 0,
});

const enter = (state, screen, patch = {}) => ({ ...state, players: freshPlayers, ...patch, screen, stage: state.stage + 1 });
const other = (player) => (player === 1 ? 2 : 1);
const isQuestion = (state) => state.screen === 'question' || state.screen === 'sudden';

function resolve(state) {
  const correct = (player) => state.players[player].choice === CORRECT_ID;
  const points = (player) => (correct(player) ? (correct(other(player)) ? 2 : 3) : 0);
  const players = Object.fromEntries([1, 2].map((player) => [player, { ...freshPlayer, choice: state.players[player].choice, points: points(player) }]));
  return enter(state, 'result', { players, scores: { 1: state.scores[1] + points(1), 2: state.scores[2] + points(2) } });
}

function afterResult(state) {
  if (state.pausePending) return enter(state, 'pause', { pausePending: false, pausesLeft: state.pausesLeft - 1 });
  return nextRound(state);
}

const nextSample = (state) => SAMPLE_NAMES[(SAMPLE_NAMES.indexOf(state.sample) + 1) % SAMPLE_NAMES.length];

function nextRound(state) {
  if (state.round >= state.rounds) return enter(state, state.scores[1] === state.scores[2] ? 'tie' : 'final');
  return enter(state, 'question', { round: state.round + 1, sample: nextSample(state) });
}

/** Jumps to a screen with plausible values. */
function show(state, screen) {
  const base = { ...state, round: 3, scores: { 1: 4, 2: 5 }, pausesLeft: 1, pausePending: false };
  if (screen === 'ready') return enter(defaults(state.setup), 'ready', { sample: state.sample, timers: state.timers, stage: state.stage + 1 });
  if (screen === 'result') {
    return resolve({ ...base, players: { 1: { ...freshPlayer, choice: CORRECT_ID }, 2: { ...freshPlayer, choice: '1' } } });
  }
  if (screen === 'pause') return enter(base, screen, { pausesLeft: 0 });
  if (screen === 'final') return enter(base, screen, { round: ROUNDS, scores: { 1: 14, 2: 11 } });
  if (screen === 'tie' || screen === 'sudden') return enter(base, screen, { round: ROUNDS, scores: { 1: 12, 2: 12 } });
  return enter(base, screen);
}

function configure(state, { setup, sample, timers, screen }) {
  const next = {
    ...state,
    setup: SETUPS.includes(setup) ? setup : state.setup,
    sample: SAMPLE_NAMES.includes(sample) ? sample : state.sample,
    timers: TIMERS.includes(timers) ? timers : state.timers,
  };
  return show(next, SCREENS.includes(screen) ? screen : state.screen);
}

function change(state, player, patch) {
  return { ...state, players: { ...state.players, [player]: { ...state.players[player], ...patch } } };
}

/** @returns {object} the next state, or the same object when nothing changes */
export function reduceDemo(state, action) {
  const { player } = action;
  const both = (next, key) => [1, 2].every((id) => next.players[id][key]);

  switch (action.type) {
    case 'reset': return configure(defaults(action.setup), action.params);
    case 'configure': return configure(state, action);
    case 'ready': {
      if (!['ready', 'pause', 'interrupted'].includes(state.screen) || state.players[player].ready) return state;
      const next = change(state, player, { ready: true });
      return both(next, 'ready') ? enter(next, 'countdown') : next;
    }
    case 'move': {
      const { highlight, choice } = state.players[player];
      if (!isQuestion(state) || choice !== null) return state;
      return change(state, player, { highlight: moveHighlight(answersFor(state.sample, player).length, highlight, action.direction) });
    }
    case 'commit': {
      if (!isQuestion(state) || state.players[player].choice !== null) return state;
      const next = change(state, player, { choice: action.answerId, highlight: null });
      return [1, 2].every((id) => next.players[id].choice !== null) ? resolve(next) : next;
    }
    case 'continue': {
      if (state.screen !== 'result' || state.players[player].continued) return state;
      const next = change(state, player, { continued: true });
      return both(next, 'continued') ? afterResult(next) : next;
    }
    case 'pause':
      if (state.screen === 'result' && state.pausesLeft > 0) return afterResult({ ...state, pausePending: true });
      if (state.screen !== 'question' || (state.pausesLeft === 0 && !state.pausePending)) return state;
      return { ...state, pausePending: !state.pausePending };
    // Losing the minimum size voids an unresolved round and replaces its question (GAME-070).
    case 'interrupt':
      if (!isQuestion(state) && state.screen !== 'countdown') return state;
      return enter(state, 'interrupted', { sample: nextSample(state), pausePending: false });
    case 'elapsed':
      if (action.stage !== state.stage) return state;
      if (state.screen === 'countdown') return enter(state, 'question');
      if (isQuestion(state)) return resolve(state);
      return state.screen === 'result' ? afterResult(state) : state;
    default: return state;
  }
}

/** @param {'facing'|'sideTouch'|'sideKeyboard'} setup */
export function createDemo(setup) {
  let state = defaults(setup);
  const listeners = new Set();
  let clock = { stage: null, deadline: 0 };
  return {
    get: () => state,
    dispatch(action) {
      const next = reduceDemo(state, action);
      if (next === state) return;
      state = next;
      listeners.forEach((listener) => listener(state));
    },
    /** One deadline per stage, so redrawing it, for example in another language, gives no extra time. */
    deadline(total) {
      if (clock.stage !== state.stage) clock = { stage: state.stage, deadline: performance.now() + total };
      return clock.deadline;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
