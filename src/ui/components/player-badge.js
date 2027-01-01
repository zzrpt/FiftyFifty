import { h } from '../dom.js';
import { icon } from './icon.js';

/** Player identity is a shape and a label, with colour only as support (UX-004). */
export function playerBadge(number, label) {
  return h('span', { class: `player-badge player-badge--${number}` }, icon(`player-${number}`), h('span', {}, label));
}

/** Compact identity and score for the duel header. */
export function scoreChip(number, { name, score, scoreLabel }) {
  return h('span', { class: `score-chip score-chip--${number}` },
    icon(`player-${number}`),
    h('span', { class: 'score-chip__name' }, name),
    score !== undefined && h('span', { class: 'visually-hidden' }, scoreLabel),
    score !== undefined && h('span', { class: 'score-chip__score', 'aria-hidden': 'true' }, score));
}
