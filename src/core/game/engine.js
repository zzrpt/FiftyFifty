import { moveHighlight } from '../highlight.js';
import { scoreRound } from '../scoring.js';

const freshPlayer = () => ({ highlight: null, choice: null, responseMs: null, ready: false, continued: false });

/** Create a match from a validated quiz, using the supplied random source for selection. */
export function createMatch({ quiz, setup, rounds = 10, questionTimeMs = 15000, fastLimitMs = 3000, answersShown = 4, pauses = 3, random = Math.random }) {
  if (!quiz?.questions?.length) throw new Error('Cannot start a match without a quiz');
  const roundCount = Math.min(rounds, quiz.questions.length, 100);
  function shuffle(items) {
    const shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
  function prepareQuestion(question) {
    const correct = question.answers.find((answer) => answer.id === question.correctAnswerId);
    if (!correct) throw new Error(`Missing correct answer in question ${question.id}`);
    const wrong = question.answers.filter((answer) => answer.id !== question.correctAnswerId);
    const selected = [correct, ...(wrong.length >= answersShown ? shuffle(wrong).slice(0, answersShown - 1) : wrong)];
    return {
      question: { ...question, answers: selected },
      answerOrder: { 1: shuffle(selected).map((answer) => answer.id), 2: shuffle(selected).map((answer) => answer.id) },
    };
  }
  let pool = shuffle(quiz.questions);
  const initialState = () => ({
    setup,
    screen: 'ready',
    stage: 0,
    round: 1,
    rounds: roundCount,
    scores: { 1: 0, 2: 0 },
    pausesLeft: pauses,
    pausePending: false,
    resumeAfterPause: false,
    skippedRound: false,
    questionIndex: 0,
    question: pool[0],
    players: { 1: freshPlayer(), 2: freshPlayer() },
  });
  let state = initialState();
  const enter = (screen, patch = {}) => ({ ...state, ...patch, screen, stage: state.stage + 1, players: patch.players ?? { 1: freshPlayer(), 2: freshPlayer() } });

  function commit(state, action) {
    if (!['question', 'sudden'].includes(state.screen) || state.players[action.player].choice !== null) return state;
    const shownAt = action.shownAt ?? performance.now();
    const at = action.at ?? performance.now();
    const responseMs = Math.max(0, at - shownAt);
    const players = {
      ...state.players,
      [action.player]: { ...state.players[action.player], choice: action.answerId, highlight: null, responseMs },
    };
    const next = { ...state, players };
    if (next.players[1].choice !== null && next.players[2].choice !== null) return resolve(next);
    return next;
  }

  function resolve(current) {
    const result = scoreRound(current.question, {
      1: current.players[1].choice === null ? null : { answerId: current.players[1].choice, responseMs: current.players[1].responseMs ?? questionTimeMs },
      2: current.players[2].choice === null ? null : { answerId: current.players[2].choice, responseMs: current.players[2].responseMs ?? questionTimeMs },
    }, fastLimitMs);
    const players = {
      1: { ...freshPlayer(), choice: current.players[1].choice, responseMs: current.players[1].responseMs, ...result[1] },
      2: { ...freshPlayer(), choice: current.players[2].choice, responseMs: current.players[2].responseMs, ...result[2] },
    };
    return enter.call(null, 'result', {
      players,
      scores: { 1: current.scores[1] + result[1].points, 2: current.scores[2] + result[2].points },
    });
  }

  function nextRound(current) {
    if (current.round >= current.rounds) return enter.call(null, current.scores[1] === current.scores[2] ? 'tie' : 'final');
    const questionIndex = current.questionIndex + 1;
    return enter.call(null, 'question', { round: current.round + 1, questionIndex, ...prepareQuestion(pool[questionIndex]) });
  }

  function resumeQuestion(current) {
    if (current.round >= current.rounds) return enter.call(null, current.scores[1] === current.scores[2] ? 'tie' : 'final');
    const questionIndex = current.questionIndex + 1;
    return enter.call(null, 'question', {
      round: current.round + 1,
      questionIndex,
      ...prepareQuestion(pool[questionIndex]),
      resumeAfterPause: false,
      skippedRound: false,
    });
  }

  const listeners = new Set();
  let entered = { stage: null, at: 0 };
  return {
    get: () => state,
    shownAt() {
      if (entered.stage !== state.stage) entered = { stage: state.stage, at: performance.now() };
      return entered.at;
    },
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    dispatch(action) {
      let next = state;
      switch (action.type) {
        case 'rematch':
          if (!['final', 'tie'].includes(state.screen)) break;
          pool = shuffle(quiz.questions);
          next = { ...initialState(), stage: state.stage + 1 };
          break;
        case 'ready':
          if (!['ready', 'pause', 'interrupted'].includes(state.screen)) break;
          next = { ...state, players: { ...state.players, [action.player]: { ...state.players[action.player], ready: true } } };
          if (next.players[1].ready && next.players[2].ready) next = enter.call(null, 'countdown');
          break;
        case 'move':
          if (!['question', 'sudden'].includes(state.screen) || state.players[action.player].choice !== null) break;
          next = { ...state, players: { ...state.players, [action.player]: {
            ...state.players[action.player],
            highlight: moveHighlight(state.question.answers.length, state.players[action.player].highlight, action.direction),
          } } };
          break;
        case 'commit': next = commit(state, action); break;
        case 'continue': {
          if (state.screen !== 'result') break;
          next = { ...state, players: { ...state.players, [action.player]: { ...state.players[action.player], continued: true } } };
          if (next.players[1].continued && next.players[2].continued) next = nextRound(next);
          break;
        }
        case 'pause':
          if (['countdown', 'question', 'sudden', 'result'].includes(state.screen) && state.pausesLeft > 0) {
            const skippedRound = ['countdown', 'question', 'sudden'].includes(state.screen);
            next = enter.call(null, 'pause', {
              pausesLeft: state.pausesLeft - 1,
              pausePending: false,
              resumeAfterPause: true,
              skippedRound,
            });
          }
          break;
        case 'elapsed':
          if (action.stage !== state.stage) break;
          if (state.screen === 'countdown') next = state.resumeAfterPause ? resumeQuestion(state) : enter.call(null, 'question', prepareQuestion(state.question));
          else if (['question', 'sudden'].includes(state.screen)) next = resolve(state);
          else if (state.screen === 'result') next = nextRound(state);
          break;
        case 'interrupt':
          if (['question', 'sudden', 'countdown'].includes(state.screen)) next = enter.call(null, 'interrupted');
          break;
      }
      if (next !== state) {
        state = next;
        listeners.forEach((listener) => listener(state));
      }
    },
  };
}
