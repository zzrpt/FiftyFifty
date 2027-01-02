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
    seenIds.add(question.id);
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
  const seenIds = new Set();
  const history = [];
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
    interrupted: false,
    inSuddenDeath: false,
    suddenAttempts: 0,
    suddenWinner: null,
    repeatSuddenQuestion: false,
    history: [],
    stats: { 1: { correct: 0, answered: 0, averageMs: null, fastestMs: null }, 2: { correct: 0, answered: 0, averageMs: null, fastestMs: null } },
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
    if (next.screen === 'sudden') {
      const bothAnswered = next.players[1].choice !== null && next.players[2].choice !== null;
      const playerCorrect = action.answerId === next.question.correctAnswerId;
      if (playerCorrect || bothAnswered) return resolve(next);
    } else if (next.players[1].choice !== null && next.players[2].choice !== null) {
      return resolve(next);
    }
    return next;
  }

  function resolve(current) {
    const isSudden = current.screen === 'sudden';
    if (isSudden) return resolveSudden(current);
    const result = scoreRound(current.question, {
      1: current.players[1].choice === null ? null : { answerId: current.players[1].choice, responseMs: current.players[1].responseMs ?? questionTimeMs },
      2: current.players[2].choice === null ? null : { answerId: current.players[2].choice, responseMs: current.players[2].responseMs ?? questionTimeMs },
    }, fastLimitMs);
    const players = {
      1: { ...freshPlayer(), choice: current.players[1].choice, responseMs: current.players[1].responseMs, ...result[1] },
      2: { ...freshPlayer(), choice: current.players[2].choice, responseMs: current.players[2].responseMs, ...result[2] },
    };
    const roundHistory = {
      round: current.round,
      question: current.question,
      choices: { 1: current.players[1].choice, 2: current.players[2].choice },
      responseMs: { 1: current.players[1].responseMs, 2: current.players[2].responseMs },
      points: { 1: result[1].points, 2: result[2].points },
      breakdown: { 1: result[1], 2: result[2] },
    };
    history.push(roundHistory);
    const stats = calculateStats(history);
    return enter.call(null, 'result', {
      players,
      scores: { 1: current.scores[1] + result[1].points, 2: current.scores[2] + result[2].points },
      history: [...history],
      stats,
    });
  }

  function calculateStats(rows) {
    const stats = { 1: { correct: 0, answered: 0, averageMs: null, fastestMs: null }, 2: { correct: 0, answered: 0, averageMs: null, fastestMs: null } };
    for (const player of [1, 2]) {
      const answered = rows.map((row) => row.responseMs[player]).filter((value) => value !== null);
      stats[player].answered = answered.length;
      stats[player].fastestMs = answered.length ? Math.min(...answered) : null;
      stats[player].averageMs = answered.length ? answered.reduce((sum, value) => sum + value, 0) / answered.length : null;
      stats[player].correct = rows.filter((row) => row.choices[player] === row.question.correctAnswerId).length;
    }
    return stats;
  }

  function winnerForSudden(current) {
    const left = current.players[1];
    const right = current.players[2];
    const leftCorrect = left.choice === current.question.correctAnswerId;
    const rightCorrect = right.choice === current.question.correctAnswerId;
    if (leftCorrect && !rightCorrect) return 1;
    if (rightCorrect && !leftCorrect) return 2;
    if (leftCorrect && rightCorrect) {
      if (left.responseMs === right.responseMs) return null;
      return left.responseMs < right.responseMs ? 1 : 2;
    }
    return null;
  }

  let suddenPool = [];
  function suddenQuestion(current, repeat = false) {
    if (repeat) return prepareQuestion(current.question);
    const used = new Set(seenIds);
    const candidates = quiz.questions.filter((question) => !used.has(question.id) && question.id !== current.question?.id);
    const available = candidates.length ? candidates : quiz.questions.filter((question) => question.id !== current.question?.id);
    if (!available.length) return prepareQuestion(current.question);
    const selected = available[Math.floor(random() * available.length)];
    seenIds.add(selected.id);
    return prepareQuestion(selected);
  }

  function resolveSudden(current) {
    const winner = winnerForSudden(current);
    if (winner !== null) return enter.call(null, 'final', { suddenWinner: winner });
    const attempts = current.suddenAttempts + 1;
    if (attempts >= 3) return enter.call(null, 'tie', { suddenAttempts: attempts });
    if (current.players[1].choice === current.question.correctAnswerId
      && current.players[2].choice === current.question.correctAnswerId) {
      const prepared = prepareQuestion(current.question);
      return enter.call(null, 'suddenReady', {
        inSuddenDeath: true,
        suddenAttempts: attempts,
        repeatSuddenQuestion: true,
        ...prepared,
      });
    }
    const prepared = suddenQuestion(current);
    return enter.call(null, 'suddenReady', {
      inSuddenDeath: true,
      suddenAttempts: attempts,
      repeatSuddenQuestion: false,
      ...prepared,
    });
  }

  function nextRound(current) {
    if (current.round >= current.rounds) {
      if (current.scores[1] === current.scores[2]) {
        const prepared = suddenQuestion({ ...current, question: current.question });
        seenIds.add(prepared.question.id);
        return enter.call(null, 'suddenReady', { inSuddenDeath: true, suddenAttempts: 0, repeatSuddenQuestion: false, ...prepared });
      }
      return enter.call(null, 'final');
    }
    const questionIndex = current.questionIndex + 1;
    return enter.call(null, 'question', { round: current.round + 1, questionIndex, ...prepareQuestion(pool[questionIndex]) });
  }

  function resumeQuestion(current) {
    if (current.inSuddenDeath) {
      const prepared = suddenQuestion(current);
      return enter.call(null, 'sudden', {
        interrupted: false,
        resumeAfterPause: false,
        skippedRound: false,
        repeatSuddenQuestion: false,
        ...prepared,
      });
    }
    if (current.interrupted) {
      pool = pool.filter((question) => question.id !== current.question?.id);
      const replacement = pool[current.questionIndex] ?? pool[0];
      if (!replacement) return enter.call(null, 'tie');
      return enter.call(null, 'question', {
        questionIndex: current.questionIndex,
        interrupted: false,
        resumeAfterPause: false,
        skippedRound: false,
        ...prepareQuestion(replacement),
      });
    }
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
          history.splice(0, history.length);
          seenIds.clear();
          suddenPool = [];
          next = { ...initialState(), stage: state.stage + 1 };
          break;
        case 'ready':
          if (!['ready', 'pause', 'interrupted', 'suddenReady'].includes(state.screen)) break;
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
              interrupted: false,
            });
          }
          break;
        case 'elapsed':
          if (action.stage !== state.stage) break;
          if (state.screen === 'countdown') {
            if (state.resumeAfterPause) next = resumeQuestion(state);
            else if (state.interrupted) next = resumeQuestion(state);
            else if (state.inSuddenDeath) next = enter.call(null, 'sudden', prepareQuestion(state.question));
            else next = enter.call(null, 'question', prepareQuestion(state.question));
          }
          else if (['question', 'sudden'].includes(state.screen)) next = resolve(state);
          else if (state.screen === 'result') next = nextRound(state);
          break;
        case 'interrupt':
          if (['question', 'sudden', 'countdown'].includes(state.screen)) {
            next = enter.call(null, 'interrupted', { interrupted: true });
          }
          break;
      }
      if (next !== state) {
        state = next;
        listeners.forEach((listener) => listener(state));
      }
    },
  };
}
