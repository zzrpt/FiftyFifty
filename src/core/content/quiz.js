import { isSafeRelativePath } from './paths.js';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LANG = /^[a-z]{2}(?:-[A-Z]{2})?$/;
const IMAGE = /^!\[([^\]]*)\]\(([^)\s]+)\)$/;
const ANSWER_IMAGE = /^!\[([^\]]*)\]\(([^)\s]+)\)(?:\s+(.+))?$/;

function finding(severity, reason, questionId = null) {
  return { severity, reason, questionId };
}

/** Parse one fiftyfifty/1 Markdown quiz. This function is pure and never fetches assets. */
export function parseQuiz(markdown) {
  const source = String(markdown).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const errors = [];
  const warnings = [];
  if (new TextEncoder().encode(String(markdown)).length > 1_000_000) errors.push(finding('error', 'Markdown exceeds 1 MB'));

  const sections = source.split(/\n---\s*\n/);
  const header = (sections.shift() ?? '').split('\n');
  while (header.length && !header[0].trim()) header.shift();
  const title = header.shift()?.match(/^#\s+(.+)$/)?.[1];
  if (!title?.trim()) errors.push(finding('error', 'Missing quiz title'));

  const metadata = {};
  for (const line of header) {
    if (!line.trim()) continue;
    if (!line.includes(':')) {
      errors.push(finding('error', 'Unsupported header structure'));
      continue;
    }
    const colon = line.indexOf(':');
    const key = line.slice(0, colon).trim();
    const value = line.slice(colon + 1).trim();
    if (!key) continue;
    if (!['format', 'id', 'language', 'category', 'description'].includes(key)) warnings.push(finding('warning', `Unknown metadata: ${key}`));
    if (Object.hasOwn(metadata, key)) warnings.push(finding('warning', `Duplicate metadata: ${key}`));
    metadata[key] = value;
  }

  if (metadata.format !== 'fiftyfifty/1') errors.push(finding('error', 'format must be fiftyfifty/1'));
  if (!SLUG.test(metadata.id ?? '')) errors.push(finding('error', 'id must be a lowercase slug'));
  if (!LANG.test(metadata.language ?? '') && metadata.language !== 'qps') errors.push(finding('error', 'language must be a valid language code'));
  if (!SLUG.test(metadata.category ?? '')) errors.push(finding('error', 'category must be a lowercase slug'));

  const questions = [];
  if (sections.length > 1000) errors.push(finding('error', 'Quiz exceeds 1000 questions'));
  for (const section of sections) {
    const lines = section.trim().split('\n');
    const heading = lines.shift() ?? '';
    const match = heading.match(/^##\s+(.+)$/);
    if (!match) {
      errors.push(finding('error', 'Unsupported structure'));
      continue;
    }
    const id = match[1].trim();
    if (!id) errors.push(finding('error', 'Question id is missing'));
    if (questions.some((question) => question.id === id)) errors.push(finding('error', 'Duplicate question id', id));

    let difficulty = null;
    let promptLines = [];
    let answers = [];
    let explanation = [];
    let mode = 'prompt';
    let answerItems = 0;
    let marked = 0;
    const answerContents = new Set();

    for (const line of lines) {
      const difficultyMatch = line.match(/^difficulty:\s*([123])$/);
      if (difficultyMatch) {
        if (mode !== 'prompt' || promptLines.length || difficulty !== null) errors.push(finding('error', 'Unexpected difficulty metadata', id));
        difficulty = Number(difficultyMatch[1]);
        continue;
      }
      if (/^-\s+\[[ xX]\]\s+/.test(line)) {
        if (mode === 'explanation') errors.push(finding('error', 'Answer after explanation', id));
        mode = 'answers';
        const item = line.match(/^-\s+\[([ xX])\]\s+(.+)$/);
        answerItems++;
        const markedAnswer = item[1].toLowerCase() === 'x';
        if (markedAnswer) marked++;
        const content = parseAnswer(item[2]);
        const normalized = JSON.stringify([content.text?.normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase() ?? '', content.image ?? '']);
        if (answerContents.has(normalized)) errors.push(finding('error', 'Duplicate answer', id));
        answerContents.add(normalized);
        if ((content.text?.length ?? 0) > 50) warnings.push(finding('warning', 'Answer is over 50 characters', id));
        answers.push({
          id: `${id}-${answerItems}`,
          content,
          correct: markedAnswer,
        });
        continue;
      }
      if (/^>\s*/.test(line)) {
        if (mode === 'prompt') errors.push(finding('error', 'Explanation before answers', id));
        mode = 'explanation';
        explanation.push(line.replace(/^>\s*/, '').trim());
        continue;
      }
      if (mode === 'prompt' && line.trim()) {
        if (/^(?:#|-\s|\s*```|[a-z]+:)/.test(line)) errors.push(finding('error', 'Unsupported question structure', id));
        promptLines.push(line.trim());
      } else if (line.trim()) errors.push(finding('error', 'Unsupported question structure', id));
    }

    if (difficulty === null) errors.push(finding('error', 'Missing difficulty', id));
    if (answerItems < 4 || answerItems > 6) errors.push(finding('error', 'A question needs 4–6 answers', id));
    if (marked !== 1) errors.push(finding('error', 'Exactly one answer must be marked', id));
    if (!promptLines.length) errors.push(finding('error', 'Question prompt is missing', id));

    const promptText = promptLines.filter((line) => !IMAGE.test(line)).join('\n');
    const promptImages = promptLines.map((line) => line.match(IMAGE)).filter(Boolean);
    if (promptImages.length > 1) errors.push(finding('error', 'A prompt may have only one image', id));
    const promptImage = promptImages[0];
    const prompt = {
      ...(promptText ? { text: promptText } : {}),
      ...(promptImage ? { image: promptImage[2], alt: promptImage[1] } : {}),
    };
    if (!prompt.text && !prompt.image) errors.push(finding('error', 'Question needs text or an image', id));
    if (promptText.length > 120) warnings.push(finding('warning', 'Question is over 120 characters', id));
    for (const content of [prompt, ...answers.map((answer) => answer.content)]) {
      if (content.image && !content.alt.trim()) errors.push(finding('error', 'Image alt text is required', id));
      if (content.image && !isSafeRelativePath(content.image)) errors.push(finding('error', 'Image path must be relative and inside the quiz', id));
      if (content.text?.includes('![')) errors.push(finding('error', 'Unsupported image syntax', id));
    }

    const correct = answers.find((answer) => answer.correct);
    if (explanation.join('\n').length > 300) warnings.push(finding('warning', 'Explanation is over 300 characters', id));
    questions.push({
      id,
      difficulty,
      prompt,
      answers,
      correctAnswerId: correct?.id ?? null,
      explanation: explanation.join('\n'),
    });
  }

  if (!questions.length) errors.push(finding('error', 'Quiz has no questions'));
  if (questions.length < 10) warnings.push(finding('warning', 'Fewer than 10 questions'));

  return {
    quiz: {
      formatVersion: 'fiftyfifty/1',
      id: metadata.id,
      title: title?.trim() ?? '',
      language: metadata.language,
      categoryId: metadata.category,
      description: metadata.description,
      questions,
      assets: [],
    },
    findings: [...errors, ...warnings],
  };
}

function parseAnswer(raw) {
  const text = raw.trim();
  const match = text.match(ANSWER_IMAGE);
  if (!match) return { text };
  return { image: match[2], alt: match[1], ...(match[3] ? { text: match[3] } : {}) };
}
