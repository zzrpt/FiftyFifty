import { h } from '../../dom.js';
import { button } from '../../components/button.js';
import { answerButton } from '../../components/answer.js';
import { playerBadge } from '../../components/player-badge.js';
import { fallbackNotice } from '../../components/fallback.js';
import { mascot, MASCOT_POSES } from '../../components/mascot.js';
import { evaluate } from '../../../core/requirements.js';
import { labSection } from './section.js';

const STATES = ['default', 'highlighted', 'pressed', 'selected', 'locked', 'disabled', 'correct', 'incorrect'];

export function componentsSection({ t, environment, openPanel }) {
  // A deliberately impossible need, to show the fallback as a real device would.
  const demo = evaluate({ minWidth: 5000 }, environment());

  return {
    element: labSection(t('lab.components'),
      h('h3', {}, t('lab.buttons')),
      h('div', { class: 'row' },
        button({ label: t('lab.button.primary'), variant: 'primary' }),
        button({ label: t('lab.button.secondary') }),
        button({ label: t('lab.button.quiet'), variant: 'quiet' }),
        button({ label: t('lab.button.toggled'), pressed: true }),
        button({ label: t('lab.button.disabled'), disabled: true }),
        button({ label: t('lab.button.loading'), loading: true }),
        button({ label: t('lab.button.icon'), iconName: 'settings', iconOnly: true, onClick: () => openPanel('settings') })),
      h('h3', {}, t('lab.answers')),
      h('div', { class: 'lab__grid' }, STATES.map((state) => answerButton({ text: t(`lab.state.${state}`), state, t }))),
      h('h3', {}, t('lab.players')),
      h('div', { class: 'row' }, [1, 2].map((number) => playerBadge(number, t('player.name', { number })))),
      h('h3', {}, t('lab.panels')),
      h('div', { class: 'row' }, button({ label: t('lab.openSheet'), onClick: () => openPanel('demo'), focusKey: 'demo' })),
      h('div', { class: 'lab__frame' }, fallbackNotice({ t, missing: demo.missing, works: [{ label: t('nav.play'), href: '#/play' }] })),
      h('h3', {}, t('lab.mascot')),
      h('div', { class: 'lab__poses' }, MASCOT_POSES.map((pose) => mascot(pose)))),
  };
}
