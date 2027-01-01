const within = (value, limit) => Math.abs(value) <= limit;

/** Pure scoring for one resolved round. */
export function scoreRound(question, commits, fastLimitMs) {
  const { 1: left, 2: right } = commits;
  const evaluate = (player) => {
    if (!player || player.answerId === null) return { correct: false, fast: false, first: false, points: 0 };
    const correct = player.answerId === question.correctAnswerId;
    if (!correct) return { correct: false, fast: false, first: false, points: 0 };
    const opponent = player === left ? right : left;
    const fast = player.responseMs <= fastLimitMs;
    let first = false;
    if (!opponent?.answerId || opponent.answerId !== question.correctAnswerId) first = true;
    else if (opponent.answerId === question.correctAnswerId) {
      const gap = Math.abs(player.responseMs - opponent.responseMs);
      first = gap > 200 && player.responseMs < opponent.responseMs;
    }
    return { correct: true, fast, first, points: 1 + (fast ? 1 : 0) + (first ? 1 : 0) };
  };
  return { 1: evaluate(left), 2: evaluate(right) };
}
