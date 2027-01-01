/** Pure scoring for one resolved round. */
export function scoreRound(question, commits, fastLimitMs) {
  const { 1: left, 2: right } = commits;
  const evaluate = (player) => {
    if (!player || player.answerId === null) return { correct: false, fast: false, first: false, points: 0 };
    const correct = player.answerId === question.correctAnswerId;
    if (!correct) return { correct: false, fast: false, first: false, points: 0 };
    const opponent = player === left ? right : left;
    const fast = player.responseMs <= fastLimitMs;
    const first = opponent?.answerId !== question.correctAnswerId || player.responseMs < opponent.responseMs;
    return { correct: true, fast, first, points: 1 + (fast ? 1 : 0) + (first ? 1 : 0) };
  };
  return { 1: evaluate(left), 2: evaluate(right) };
}
