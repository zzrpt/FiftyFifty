import { h } from '../../dom.js';
import { button } from '../../components/button.js';
import { holdButton } from '../../components/hold-button.js';
import { PAUSE_HOLD_MS } from '../../../core/timing.js';

/** Shared, neutral controls between the panels. In facing play the text is mirrored for both players (LAY-010). */
export function strip({ t, state, dispatch, openControls, leave }) {
  const labels = [1, 2].map((player) => h('p', { class: `strip__label strip__label--${player}`, 'aria-hidden': player === 2 ? 'true' : undefined }));
  const paused = ['pause', 'interrupted'].includes(state.screen);
  const offered = ['question', 'result'].includes(state.screen);
  const pause = holdButton({
    label: t('arena.pause'),
    duration: PAUSE_HOLD_MS,
    iconName: 'pause',
    iconOnly: true,
    variant: 'quiet',
    keys: state.setup !== 'sideKeyboard',
    onDone: () => dispatch({ type: 'pause' }),
  });
  pause.element.classList.toggle('strip__reserved', !offered);

  return {
    element: h('div', { class: 'strip' },
      labels[1],
      h('div', { class: 'strip__actions' },
        paused ? button({ label: t('arena.leave'), iconName: 'close', iconOnly: true, variant: 'quiet', onClick: leave }) : pause.element,
        button({ label: t('arena.controls'), iconName: 'settings', iconOnly: true, variant: 'quiet', focusKey: 'arena-controls', onClick: openControls })),
      labels[0]),
    pause,
    update({ screen, round, rounds, pausePending, pausesLeft }) {
      const text = pausePending ? t('arena.pausePending')
        : screen === 'sudden' ? t('arena.sudden')
          : ['final', 'tie'].includes(screen) ? t('arena.final')
            : t('arena.round', { round, rounds });
      for (const label of labels) label.textContent = text;
      pause.element.disabled = !offered || (pausesLeft === 0 && !pausePending);
      pause.element.lastChild.textContent = t(pausePending ? 'arena.pauseCancel' : pausesLeft === 0 ? 'arena.noPauses' : 'arena.pause');
    },
    destroy: pause.destroy,
  };
}
