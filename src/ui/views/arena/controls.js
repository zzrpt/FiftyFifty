import { h } from '../../dom.js';
import { button } from '../../components/button.js';
import { segmented } from '../../components/segmented.js';
import { SAMPLE_NAMES, SCREENS, SETUPS, TIMERS } from './demo.js';

/** Lab panel: jump to any state of the prototype. Not part of the match interface. */
export function arenaControls({ t, arena, closePanel }) {
  const state = arena.get();
  const choice = (name, values, prefix) => segmented({
    legend: t(`arena.${name}`),
    name: `arena-${name}`,
    value: state[name],
    options: values.map((value) => ({ value, label: t(`${prefix}${value}`) })),
    onChange: (value) => arena.dispatch({ type: 'configure', [name]: value }),
  });

  return [
    choice('screen', SCREENS, 'arena.screen.'),
    choice('setup', SETUPS, 'arena.setup.'),
    choice('sample', SAMPLE_NAMES, 'arena.sample.'),
    choice('timers', TIMERS, 'arena.timers.'),
    h('div', { class: 'row' },
      button({
        label: t('arena.restart'),
        variant: 'primary',
        onClick: () => {
          arena.dispatch({ type: 'configure', screen: 'ready', sample: SAMPLE_NAMES[0], timers: 'running' });
          closePanel();
        },
      }),
      // Replaces the panel's history entry, so Back does not reopen it.
      button({ label: t('arena.backToLab'), onClick: () => location.replace('#/lab') })),
  ];
}
