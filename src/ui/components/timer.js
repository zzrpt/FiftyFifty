import { h } from '../dom.js';
import { URGENT_SECONDS } from '../../core/timing.js';

/**
 * Time left as seconds and a shrinking bar (SCR-031). It only displays: its owner decides what happens at the deadline.
 * @param {{total: number, label?: string, format: (seconds: number) => string}} config `total` in milliseconds
 */
export function timer({ total, label, format }) {
  const seconds = h('span', { class: 'timer__seconds' });
  const fill = h('span', { class: 'timer__fill' });
  const readout = h('span', { class: 'timer__readout' }, label && h('span', { class: 'timer__label' }, label), seconds);
  const bar = h('span', { class: 'timer__bar', 'aria-hidden': 'true' }, fill);
  let shown = null;
  let animation = null;

  const set = (left) => {
    const value = Math.ceil(left / 1000);
    if (value === shown) return;
    shown = value;
    seconds.textContent = format(value);
    for (const element of [readout, bar]) element.toggleAttribute('data-urgent', value <= URGENT_SECONDS);
  };

  return {
    readout,
    bar,
    set,
    /** The bar runs on the compositor, so it stays smooth and costs no layout. */
    run(left, running) {
      animation?.cancel();
      const frames = [{ transform: `scaleX(${left / total})` }, { transform: 'scaleX(0)' }];
      animation = fill.animate(frames, { duration: left, fill: 'forwards' });
      if (!running) animation.pause();
      set(left);
    },
  };
}
