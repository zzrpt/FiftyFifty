/** Match rules that depend only on settings and quiz data. */

/** GAME-005: a single level never includes other levels. */
export function eligibleQuestions(questions, difficulty) {
  return difficulty === 'mixed' ? questions : questions.filter((question) => question.difficulty === difficulty);
}

/** GAME-053: how long a result stays, in milliseconds. */
export function resultDuration(setting, explanation = '') {
  if (setting !== 'auto') return setting * 1000;
  return Math.min(10000, 4000 + 50 * Math.max(0, explanation.length - 60));
}
