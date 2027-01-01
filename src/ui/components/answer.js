import { h } from '../dom.js';
import { icon } from './icon.js';

// Results carry a mark and a hidden word besides colour (UX-031).
const MARKS = { correct: 'check', incorrect: 'cross' };

/**
 * One answer tile. `locked` is the same on every tile, whichever was chosen, so it reveals nothing (GAME-028).
 * @param {{text?: string, image?: {src: string, alt: string}, lang?: string, keyLabel?: string, id?: string, figure?: boolean,
 *   state?: 'default'|'highlighted'|'pressed'|'locked'|'correct'|'incorrect', t: (key: string) => string}} config
 */
export function answerButton({ text, image, lang, keyLabel, id, figure = false, state = 'default', t }) {
  const element = h('button', { type: 'button', class: 'answer', 'data-answer': id, 'data-state': state, 'data-figure': figure },
    image && h('span', { class: 'answer__image' }, h('img', { src: image.src, alt: text ? '' : image.alt, lang, draggable: 'false' })),
    text && h('span', { class: 'answer__text', lang }, text),
    keyLabel && h('kbd', { class: 'answer__key', 'aria-hidden': 'true' }, keyLabel),
    MARKS[state] && icon(MARKS[state], 'answer__mark'),
    MARKS[state] && h('span', { class: 'visually-hidden' }, t(`answer.${state}`)));
  setAnswerState(element, state);
  return element;
}

/** Live change between states that need no extra content: default, highlighted and locked. */
export function setAnswerState(element, state) {
  element.dataset.state = state;
  element.disabled = ['locked', 'correct', 'incorrect'].includes(state);
}
