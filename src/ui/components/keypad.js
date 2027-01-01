import { h } from '../dom.js';

const KEYS = {
  1: { up: 'W', left: 'A', right: 'D', down: 'S', commit: 'Shift' },
  2: { up: '↑', left: '←', right: '→', down: '↓', commit: 'Enter' },
};

/** US key labels (INP-025 adds the user's own layout in release 0.3). */
export const keyLabel = (player, action) => KEYS[player][action];

export function keycap(action, label) {
  return h('kbd', { class: `keycap keycap--${action}` }, label);
}

/**
 * One player's keys, laid out as on the keyboard.
 * @returns {{element: HTMLElement, caps: Record<string, HTMLElement>}}
 */
export function keypad(player) {
  const caps = Object.fromEntries(Object.entries(KEYS[player]).map(([action, label]) => [action, keycap(action, label)]));
  return { element: h('div', { class: 'keypad__keys', 'aria-hidden': 'true' }, Object.values(caps)), caps };
}
