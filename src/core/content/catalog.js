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
