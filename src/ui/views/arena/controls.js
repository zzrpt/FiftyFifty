import { h } from '../../dom.js';
import { segmented } from '../../components/segmented.js';
import { SAMPLE_NAMES, SCREENS, SETUPS, TIMERS } from './demo.js';

/** Lab section: choose what the prototype shows, then open it. The match itself carries no lab controls. */
export function arenaControls({ t, arena }) {
  const start = h('a', { class: 'button button--primary' }, t('arena.restart'));
  const jump = h('a', { class: 'button' }, t('arena.open'));
  const link = (params) => `#/arena?${new URLSearchParams(params)}`;
  const refresh = () => {
    const { setup, screen, sample, timers } = arena.get();
    start.setAttribute('href', link({ setup }));
    jump.setAttribute('href', link({ setup, screen, sample, timers }));
  };
  const choice = (name, values, prefix) => segmented({
    legend: t(`arena.${name}`),
    name: `arena-${name}`,
    value: arena.get()[name],
    options: values.map((value) => ({ value, label: t(`${prefix}${value}`) })),
    onChange: (value) => {
      arena.dispatch({ type: 'configure', [name]: value });
      refresh();
    },
  });
  refresh();

  return [
    choice('setup', SETUPS, 'arena.setup.'),
    h('div', { class: 'row' }, start),
    choice('screen', SCREENS, 'arena.screen.'),
    choice('sample', SAMPLE_NAMES, 'arena.sample.'),
    choice('timers', TIMERS, 'arena.timers.'),
    h('div', { class: 'row' }, jump),
  ];
}
