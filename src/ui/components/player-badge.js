import { h } from '../dom.js';
import { icon } from './icon.js';

/** Player identity is a shape and a label, with colour only as support (UX-004). */
export function playerBadge(number, label) {
  return h('span', { class: `player-badge player-badge--${number}` }, icon(`player-${number}`), h('span', {}, label));
}
