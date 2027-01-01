// Sample content for the prototype, as future quizzes would provide it. Replaced by real quizzes in release 0.3.

const flag = (stripes, vertical) => {
  const rects = stripes.map((color, i) => (vertical
    ? `<rect x="${i * 30}" width="30" height="60" fill="${color}"/>`
    : `<rect y="${i * 20}" width="90" height="20" fill="${color}"/>`)).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60" width="900" height="600">${rects}<rect x=".5" y=".5" width="89" height="59" fill="none" stroke="#7b818d"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

const HUNGARY = flag(['#ce2939', '#ffffff', '#477050'], false);

/** The first answer is the correct one; the order shown differs per player. */
export const SAMPLES = Object.freeze({
  short: {
    prompt: { text: 'Which planet is closest to the Sun?' },
    answers: [{ text: 'Mercury' }, { text: 'Venus' }, { text: 'Mars' }, { text: 'Earth' }],
    explanation: 'Mercury orbits the Sun in 88 days.',
  },
  // Long but within limits: answers 40, explanation 180 characters.
  long: {
    prompt: { text: 'Which of these countries has the River Congo as a natural border along a large part of its frontier with its neighbour?' },
    answers: [
      { text: 'The Democratic Republic of the Congo' },
      { text: 'The United Republic of Tanzania (1964)' },
      { text: 'Saint Vincent and the Grenadines' },
      { text: 'The Plurinational State of Bolivia' },
    ],
    explanation: 'The River Congo separates the Democratic Republic of the Congo from the Republic of the Congo. Their capitals, Kinshasa and Brazzaville, face each other across the water.',
  },
  // At the warning limits: question 120, answer 50, explanation 300 characters.
  extreme: {
    prompt: { text: 'Which of these descriptions best explains how the metre has been officially defined since the decision of 1983?' },
    answers: [
      { text: 'The distance light travels in a fraction of second' },
      { text: 'The length of a platinum bar kept close to Paris' },
      { text: 'A ten-millionth of the way from equator to pole' },
      { text: 'The length of a pendulum that swings each second' },
    ],
    explanation: 'The metre is the distance light travels in a vacuum in 1/299,792,458 of a second. Earlier definitions used the size of the Earth, then a metal bar, then the wavelength of krypton light. Tying it to the speed of light means that any well-equipped laboratory can reproduce it without a physical object.',
  },
  math: {
    prompt: { text: '9 − 4 = ?' },
    answers: [{ text: '5' }, { text: '4' }, { text: '6' }, { text: '13' }],
    explanation: '4 + 5 = 9',
  },
  mathSix: {
    prompt: { text: '7 × 8 = ?' },
    answers: [{ text: '56' }, { text: '54' }, { text: '48' }, { text: '63' }, { text: '64' }, { text: '58' }],
    explanation: '7 × 8 = 56. Remember it as 5, 6, 7, 8.',
  },
  five: {
    prompt: { text: 'How many legs does a spider have?' },
    answers: [{ text: '8' }, { text: '6' }, { text: '10' }, { text: '4' }, { text: '12' }],
    explanation: 'Spiders are arachnids, and arachnids have eight legs. Insects have six.',
  },
  six: {
    prompt: { text: 'Which city is the capital of Australia?' },
    answers: [{ text: 'Canberra' }, { text: 'Sydney' }, { text: 'Melbourne' }, { text: 'Brisbane' }, { text: 'Alice Springs' }, { text: 'Adelaide' }],
    explanation: 'Canberra was built as a compromise between Sydney and Melbourne.',
  },
  image: {
    prompt: { text: 'Whose flag is this?', image: { src: HUNGARY, alt: 'Horizontal stripes: red, white, green' } },
    answers: [{ text: 'Hungary' }, { text: 'Italy' }, { text: 'Bulgaria' }, { text: 'Iran' }],
    explanation: 'The Hungarian tricolour runs red, white and green from top to bottom.',
  },
  imageAnswers: {
    prompt: { text: 'Which is the flag of Hungary?' },
    answers: [
      { image: { src: HUNGARY, alt: 'Horizontal stripes: red, white, green' } },
      { image: { src: flag(['#008c45', '#f4f5f0', '#cd212a'], true), alt: 'Vertical stripes: green, white, red' } },
      { image: { src: flag(['#ffffff', '#00966e', '#d62612'], false), alt: 'Horizontal stripes: white, green, red' } },
      { image: { src: flag(['#ae1c28', '#ffffff', '#21468b'], false), alt: 'Horizontal stripes: red, white, blue' } },
    ],
    explanation: 'The Hungarian tricolour runs red, white and green from top to bottom.',
  },
});

export const SAMPLE_LANG = 'en';
export const CORRECT_ID = '0';

/** Answers with an ID, in this player's own fixed order (GAME-014). */
export function answersFor(name, player) {
  const answers = SAMPLES[name].answers.map((answer, i) => ({ ...answer, id: String(i) }));
  const shift = player === 1 ? 2 : 1;
  return [...answers.slice(shift), ...answers.slice(0, shift)];
}

/** Real quiz answers, in this player's fixed independent order. */
export function answersForQuestion(question, player) {
  if (!question) return [];
  const answers = question.answers.map((answer) => ({
    id: answer.id,
    text: answer.content.text,
    image: answer.content.image ? { src: answer.content.image, alt: answer.content.alt } : undefined,
  }));
  const shift = player === 1 ? 2 : 1;
  return [...answers.slice(shift), ...answers.slice(0, answers.length)].slice(0, answers.length);
}
