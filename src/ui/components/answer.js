import { h } from '../dom.js';
import { icon } from './icon.js';

// Each state has a mark or note besides colour (UX-031).
const MARKS = { selected: 'lock', locked: 'lock', correct: 'check', incorrect: 'cross' };
const NOTES = { highlighted: 'answer.highlighted', locked: 'answer.locked', correct: 'answer.correct', incorrect: 'answer.incorrect' };

/**
 * @param {{text: string, state?: 'default'|'highlighted'|'pressed'|'selected'|'locked'|'disabled'|'correct'|'incorrect',
 *   t: (key: string) => string, onClick?: () => void}} config
 */
export function answerButton({ text, state = 'default', t, onClick }) {
  const inactive = ['locked', 'disabled', 'correct', 'incorrect'].includes(state);
  return h('button', {
    type: 'button',
    class: 'answer',
    'data-state': state,
    disabled: inactive,
    onclick: onClick,
  },
  h('span', { class: 'answer__text' }, text),
  h('span', { class: 'answer__note' }, NOTES[state] ? t(NOTES[state]) : ''),
  MARKS[state] ? icon(MARKS[state], 'answer__mark') : h('span', { class: 'answer__mark' }));
}
