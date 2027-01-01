import { h } from '../../dom.js';
import { button } from '../../components/button.js';
import { icon } from '../../components/icon.js';
import { fallbackNotice } from '../../components/fallback.js';
import { evaluate } from '../../../core/requirements.js';

const DESTINATIONS = [['play', 'play'], ['studio', 'studio']];

/**
 * Header, destinations and the current view. Rebuilt on route or language change.
 * @returns {{element: HTMLElement, mounted: () => void, destroy: () => void, main: HTMLElement}}
 */
export function createShell(context, { route, view, appNeeds, bare = false }) {
  const { t, environment, openPanel } = context;
  const check = evaluate(appNeeds, environment());
  const content = check.ok ? view(context) : { element: fallbackNotice({ t, missing: check.missing }) };
  const main = h('main', { class: bare ? undefined : 'app__main', tabindex: '-1' }, content.element);
  const lifecycle = { main, mounted: () => content.mounted?.(), destroy: () => content.destroy?.() };
  if (bare) return { element: main, ...lifecycle };
  const logo = new URL('../../../../assets/icons/favicon.svg', import.meta.url).href;

  const element = h('div', { class: 'app' },
    h('a', { class: 'app__brand', href: '#/play' }, h('img', { src: logo, alt: '', width: 32, height: 32 }), h('span', {}, t('app.name'))),
    h('nav', { class: 'app__nav', 'aria-label': t('nav.label') }, DESTINATIONS.map(([name, iconName]) => h('a', {
      class: 'app__link',
      href: `#/${name}`,
      'aria-current': route === name ? 'page' : undefined,
    }, icon(iconName), h('span', {}, t(`nav.${name}`))))),
    h('div', { class: 'app__settings' }, button({
      label: t('settings.title'),
      iconName: 'settings',
      iconOnly: true,
      variant: 'quiet',
      focusKey: 'settings',
      onClick: () => openPanel('settings'),
    })),
    main);

  return { element, ...lifecycle };
}
