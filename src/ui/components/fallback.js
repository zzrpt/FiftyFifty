import { h } from '../dom.js';
import { mascot } from './mascot.js';

/**
 * The one message for anything a device or browser cannot do (device-support skill).
 * @param {{t: Function, missing: import('../../core/requirements.js').Missing[],
 *   works?: {label: string, href: string}[]}} config
 */
export function fallbackNotice({ t, missing, works = [] }) {
  const reasons = missing.map(({ kind, need }) => (kind === 'api'
    ? t('fallback.api', { feature: t(`api.${need}`) })
    : t(`fallback.${kind}`, { need })));
  const steps = [...new Set(missing.map(({ fix }) => t(`fallback.fix.${fix}`)))];

  return h('section', { class: 'fallback' },
    h('div', { class: 'fallback__mascot' }, mascot('thinking')),
    h('h2', {}, t(missing.every(({ kind }) => kind === 'api') ? 'fallback.apiTitle' : 'fallback.title')),
    reasons.map((reason) => h('p', {}, reason)),
    steps.map((step) => h('p', {}, h('strong', {}, step))),
    works.length > 0 && h('div', {},
      h('p', {}, t('fallback.stillWorks')),
      h('ul', {}, works.map(({ label, href }) => h('li', {}, h('a', { href }, label))))));
}
