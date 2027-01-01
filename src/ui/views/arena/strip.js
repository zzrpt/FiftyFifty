import { h } from '../../dom.js';
import { button } from '../../components/button.js';
import { holdButton } from '../../components/hold-button.js';
import { PAUSE_HOLD_MS } from '../../../core/timing.js';

/** Shared, neutral controls between the panels. In facing play the text is mirrored for both players (LAY-010). */
export function strip({ t, state, dispatch, openControls, leave }) {
  const labels = [1, 2].map((player) => h('p', { class: `strip__label strip__label--${player}`, 'aria-hidden': player === 2 ? 'true' : undefined }));
  const paused = ['pause', 'interrupted'].includes(state.screen);
  const offered = ['question', 'result'].includes(state.screen);
  const keyboard = state.setup === 'sideKeyboard';
  let latest = state;
  let noticeTimer = 0;
  const pause = holdButton({
    label: t('arena.pause'),
    duration: PAUSE_HOLD_MS,
    iconName: 'pause',
    iconOnly: true,
    variant: 'quiet',
    keys: !keyboard,
    onDone: () => dispatch({ type: 'pause' }),
    onBlocked: () => {
      if (!offered) return;
      setLabels(t('arena.noPauses'));
      clearTimeout(noticeTimer);
      noticeTimer = setTimeout(() => setLabels(labelText(latest)), 2000);
    },
  });
  pause.element.classList.toggle('strip__reserved', !offered);

  const setLabels = (text) => { for (const label of labels) label.textContent = text; };
  const labelText = ({ screen, round, rounds, pausePending }) => {
    if (pausePending) return t('arena.pausePending');
    if (screen === 'sudden') return t('arena.sudden');
    if (['final', 'tie'].includes(screen)) return t('arena.final');
    return t('arena.round', { round, rounds });
  };
  const actions = h('div', { class: 'strip__actions' },
    paused ? button({ label: t('arena.leave'), iconName: 'close', iconOnly: true, variant: 'quiet', onClick: leave }) : pause.element,
    button({ label: t('arena.controls'), iconName: 'settings', iconOnly: true, variant: 'quiet', focusKey: 'arena-controls', onClick: openControls }));
  // While Enter and Space are match keys, a focused button could not be pressed, so it is not a focus stop.
  if (keyboard && !paused && !['final', 'tie'].includes(state.screen)) {
    for (const control of actions.children) control.setAttribute('tabindex', '-1');
  }

  return {
    element: h('div', { class: 'strip' }, labels[1], actions, labels[0]),
    pause,
    update(next) {
      latest = next;
      clearTimeout(noticeTimer);
      setLabels(labelText(next));
      const exhausted = next.pausesLeft === 0 && !next.pausePending;
      pause.setBlocked(!offered || exhausted);
      pause.element.lastChild.textContent = t(next.pausePending ? 'arena.pauseCancel' : exhausted ? 'arena.noPauses' : 'arena.pause');
    },
    destroy() {
      clearTimeout(noticeTimer);
      pause.destroy();
    },
  };
}
