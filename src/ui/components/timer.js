import { h } from '../dom.js';
import { URGENT_SECONDS } from '../../core/timing.js';

/**
 * Seconds left. The matching shrinking indicator is the creature's ring (SCR-031).
 * It only displays: its owner decides what happens at the deadline.
 * @param {{label?: string, format: (seconds: number) => string}} config
 */
export function timer({ label, format }) {
  const seconds = h('span', { class: 'timer__seconds' });
  const element = h('span', { class: 'timer' }, label && h('span', { class: 'timer__label' }, label), seconds);
  let shown = null;
  return {
    element,
    /** @param {number} left milliseconds */
    set(left) {
      const value = Math.ceil(left / 1000);
      if (value === shown) return;
      shown = value;
      seconds.textContent = format(value);
      element.toggleAttribute('data-urgent', value <= URGENT_SECONDS);
    },
  };
}
