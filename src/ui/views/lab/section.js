import { h } from '../../dom.js';

export function labSection(title, ...children) {
  return h('section', { class: 'lab__section' }, h('h2', {}, title), children);
}
