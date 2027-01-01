import { h } from '../../dom.js';
import { button } from '../../components/button.js';
import { segmented } from '../../components/segmented.js';
import { toggleField } from '../../components/field.js';
import { THEMES } from '../../../core/settings.js';

// Each language is named in itself, so these are not translated.
const LANGUAGE_NAMES = { en: 'English', hu: 'Magyar' };

export function settingsContent({ t, i18n, settings, environment, discardPanel }) {
  const { theme, fullscreen } = settings.get();
  const canFullscreen = environment().apis.fullscreen;
  return [
    segmented({
      legend: t('settings.language'),
      name: 'language',
      value: i18n.locale,
      options: Object.entries(LANGUAGE_NAMES).map(([value, label]) => ({ value, label, lang: value })),
      onChange: (language) => settings.update({ language }),
    }),
    segmented({
      legend: t('settings.theme'),
      name: 'theme',
      value: theme,
      options: THEMES.map((value) => ({ value, label: t(`settings.theme.${value}`) })),
      onChange: (value) => settings.update({ theme: value }),
    }),
    toggleField({
      label: t('settings.fullscreen'),
      name: 'settings-fullscreen',
      checked: canFullscreen && fullscreen,
      disabled: !canFullscreen,
      note: canFullscreen ? undefined : t('settings.fullscreenUnavailable'),
      onChange: (value) => settings.update({ fullscreen: value }),
    }),
    h('div', { class: 'stack' },
      button({ label: t('settings.reset'), onClick: () => settings.reset(), focusKey: 'reset' }),
      h('p', { class: 'muted' }, t('settings.resetNote')),
      !settings.persisted() && h('p', { role: 'status' }, t('settings.saveFailed'))),
    h('div', { class: 'stack' },
      h('h3', {}, t('settings.about')),
      h('p', {}, t('settings.aboutBody')),
      // Replaces the panel's history entry, so Back returns to the screen underneath.
      h('p', {}, h('a', {
        href: '#/lab',
        onclick: (event) => {
          event.preventDefault();
          discardPanel();
          location.replace('#/lab');
        },
      }, t('common.openLab')))),
  ];
}
