const MAX_IMAGE_BYTES = 2_000_000;
const MAX_IMAGE_SIDE = 4096;
const SVG_ELEMENTS = new Set(['svg', 'g', 'title', 'desc', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'path']);
const SVG_NS = 'http://www.w3.org/2000/svg';

export class QuizImageError extends Error {}

function imageType(bytes) {
  const starts = (...values) => values.every((value, i) => bytes[i] === value);
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'image/png';
  if (starts(0xff, 0xd8, 0xff)) return 'image/jpeg';
  const header = String.fromCharCode(...bytes.slice(0, 32));
  if (header.startsWith('RIFF') && header.slice(8, 12) === 'WEBP') return 'image/webp';
  if (header.slice(4, 8) === 'ftyp' && /avif|avis/.test(header.slice(8))) return 'image/avif';
  return 'image/svg+xml';
}

function validateSvg(bytes) {
  const source = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  if (!/^\s*(?:<\?xml[^?]*\?>\s*)?<svg(?:\s|>)/.test(source)
      || /<!DOCTYPE|<!ENTITY|<\?xml-stylesheet/i.test(source)) throw new Error('Unsupported SVG declaration');
  const document = new DOMParser().parseFromString(source, 'image/svg+xml');
  const root = document.documentElement;
  if (root.localName !== 'svg' || root.namespaceURI !== SVG_NS
      || !(root.hasAttribute('viewBox') || (root.hasAttribute('width') && root.hasAttribute('height')))) {
    throw new Error('Invalid SVG');
  }
  for (const element of [root, ...root.querySelectorAll('*')]) {
    if (element.namespaceURI !== SVG_NS || !SVG_ELEMENTS.has(element.localName)) throw new Error('Unsupported SVG element');
    for (const attribute of element.attributes) {
      if (/^on/i.test(attribute.localName) || attribute.localName === 'href'
          || attribute.localName === 'style' || /url\s*\(/i.test(attribute.value)) {
        throw new Error('Unsupported SVG reference');
      }
    }
  }
}

async function decode(url) {
  const image = new Image();
  if (typeof image.decode === 'function') {
    image.src = url;
    await image.decode();
  } else {
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = url;
    });
  }
  if (!image.naturalWidth || !image.naturalHeight
      || image.naturalWidth > MAX_IMAGE_SIDE || image.naturalHeight > MAX_IMAGE_SIDE) {
    throw new Error('Invalid image dimensions');
  }
  return image;
}

/** Validate and decode built-in quiz images before a match starts. */
export async function loadQuizImages(quiz, entryPath) {
  const urls = [];
  const decoded = [];
  const release = () => { urls.splice(0).forEach((url) => URL.revokeObjectURL(url)); decoded.length = 0; };
  try {
    const root = new URL('./quizzes/', document.baseURI);
    const quizUrl = new URL(entryPath, root);
    if (!quizUrl.href.startsWith(root.href)) throw new Error('Quiz path is outside the catalog');
    const directory = new URL('.', quizUrl);
    const images = new Map();
    const contents = quiz.questions.flatMap((question) => [question.prompt, ...question.answers.map((answer) => answer.content)]);
    for (const content of contents) {
      if (!content.image || images.has(content.image)) continue;
      const source = new URL(content.image, directory);
      if (!source.href.startsWith(directory.href)) throw new Error('Image path is outside the quiz');
      const response = await fetch(source, { redirect: 'error' });
      if (!response.ok) throw new Error('Image is missing');
      const bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes.length > MAX_IMAGE_BYTES) throw new Error('Image exceeds the size limit');
      const type = imageType(bytes);
      if (type === 'image/svg+xml') validateSvg(bytes);
      const url = URL.createObjectURL(new Blob([bytes], { type }));
      urls.push(url);
      decoded.push(await decode(url));
      images.set(content.image, url);
    }
    const mapped = (content) => content.image ? { ...content, image: images.get(content.image) } : content;
    return {
      quiz: {
        ...quiz,
        questions: quiz.questions.map((question) => ({
          ...question, language: quiz.language, prompt: mapped(question.prompt),
          answers: question.answers.map((answer) => ({ ...answer, content: mapped(answer.content) })),
        })),
      },
      release,
    };
  } catch (error) {
    release();
    throw new QuizImageError('Could not load or decode quiz images', { cause: error });
  }
}
