import { h } from '../../dom.js';
import { button } from '../../components/button.js';
import { mascot } from '../../components/mascot.js';

/** Stand-in for Play and Studio until their releases. */
export function placeholderView({ t }, section) {
  return {
    element: h('section', { class: 'stack empty-state' },
      mascot('hello'),
      h('h1', {}, t(`${section}.title`)),
      h('p', { class: 'muted' }, t(`${section}.body`)),
      button({ label: t('common.openLab'), onClick: () => { location.hash = '#/lab'; } })),
  };
}
