import { h } from '../../dom.js';
import { labSection } from './section.js';
import { componentsSection } from './components.js';
import { textSection } from './text.js';
import { inputSection } from './input.js';
import { deviceSection } from './device.js';
import { serviceWorkerSection } from './service-worker.js';

export function labSheetContent({ t }) {
  return h('p', {}, t('lab.sheetBody'));
}

export function labView(context) {
  const { t } = context;
  const sections = [componentsSection, textSection, inputSection, deviceSection, serviceWorkerSection]
    .map((section) => section(context));

  return {
    element: h('div', { class: 'stack lab' },
      h('header', { class: 'stack' },
        h('h1', {}, t('lab.title')),
        h('p', { class: 'muted' }, t('lab.intro'))),
      labSection(t('lab.arena'),
        h('p', {}, t('lab.arena.help')),
        h('div', { class: 'row' }, h('a', { class: 'button button--primary', href: '#/arena' }, t('lab.arena.open')))),
      sections.map((section) => section.element)),
    destroy: () => sections.forEach((section) => section.destroy?.()),
  };
}
