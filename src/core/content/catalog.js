export const BUILT_IN_CATEGORIES = ['geography', 'history', 'science', 'mathematics', 'languages', 'general'];

/** Case- and accent-insensitive matching for catalog text.
 * @param {unknown} value
 */
export function catalogText(value) {
  return String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

/** Filter content independently of the interface language (SCR-013, SCR-014).
 * @template {{title: string, description?: string, categoryId: string, language: string}} Quiz
 * @param {Quiz[]} quizzes
 * @param {{query?: string, category?: string, language?: string}} filters
 * @returns {Quiz[]}
 */
export function filterQuizzes(quizzes, { query = '', category = '', language = '' } = {}) {
  const search = catalogText(query);
  return quizzes.filter((quiz) => (!category || quiz.categoryId === category)
    && (!language || quiz.language === language)
    && (!search || [quiz.title, quiz.description].some((text) => catalogText(text).includes(search))));
}

export async function loadBuiltInQuizzes(fetchImpl = fetch) {
  const index = await (await fetchImpl('./quizzes/index.json')).json();
  const quizzes = [];
  for (const entry of index) {
    const response = await fetchImpl(`./quizzes/${entry.path}`);
    if (!response.ok) throw new Error(`Could not load ${entry.id}`);
    const markdown = await response.text();
    quizzes.push({ entry, markdown });
  }
  return quizzes;
}
