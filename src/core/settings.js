import { DEFAULT_MATH, sanitizeMathSettings } from './math/math.js';

export const THEMES = Object.freeze(['system', 'light', 'dark']);
export const DIFFICULTIES = Object.freeze(['mixed', 1, 2, 3]);
export const ANSWER_COUNTS = Object.freeze([4, 5, 6, 'all']);
export const RESULT_TIMES = Object.freeze(['auto', 3, 5, 10]);
export const QUESTION_TIMES = Object.freeze(Array.from({ length: 12 }, (_, i) => (i + 1) * 5));
export const MAX_ROUNDS = 100;
export const MAX_PAUSES = 10;
export const MAX_NAME = 16;
const SETUP_NAMES = ['facing', 'sideTouch', 'sideKeyboard'];

export const DEFAULT_SETTINGS = Object.freeze({
  theme: 'system',
  language: null,
  /** null follows the device (LAY-001). */
  setup: null,
  difficulty: 'mixed',
  rounds: 10,
  questionTime: 15,
  answers: 4,
  fastLimit: 3,
  pauses: 3,
  resultTime: 'auto',
  explanations: true,
  fullscreen: true,
  name1: '',
  name2: '',
  math: DEFAULT_MATH,
});

/** Stored data is untrusted: keep only known, valid values. */
export function sanitizeSettings(raw, languages) {
  const oneOf = (key, values) => (values.includes(raw?.[key]) ? raw[key] : DEFAULT_SETTINGS[key]);
  const integer = (key, min, max) => (Number.isInteger(raw?.[key]) && raw[key] >= min && raw[key] <= max ? raw[key] : DEFAULT_SETTINGS[key]);
  const boolean = (key) => (typeof raw?.[key] === 'boolean' ? raw[key] : DEFAULT_SETTINGS[key]);
  const name = (key) => (typeof raw?.[key] === 'string' ? raw[key].slice(0, MAX_NAME) : DEFAULT_SETTINGS[key]);
  const questionTime = oneOf('questionTime', QUESTION_TIMES);
  return {
    theme: oneOf('theme', THEMES),
    language: oneOf('language', languages),
    setup: oneOf('setup', SETUP_NAMES),
    difficulty: oneOf('difficulty', DIFFICULTIES),
    rounds: integer('rounds', 1, MAX_ROUNDS),
    questionTime,
    answers: oneOf('answers', ANSWER_COUNTS),
    // Never longer than the question itself.
    fastLimit: Math.min(integer('fastLimit', 1, 60), questionTime),
    pauses: integer('pauses', 0, MAX_PAUSES),
    resultTime: oneOf('resultTime', RESULT_TIMES),
    explanations: boolean('explanations'),
    fullscreen: boolean('fullscreen'),
    name1: name('name1'),
    name2: name('name2'),
    math: sanitizeMathSettings(raw?.math),
  };
}

/** The chosen interface language survives a reset (L10N-006). */
export function resetSettings(current) {
  return { ...DEFAULT_SETTINGS, language: current.language };
}
