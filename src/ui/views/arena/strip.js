import { h } from '../../dom.js';
import { button } from '../../components/button.js';
import { attachHold } from '../../../input/hold.js';
import { PAUSE_HOLD_MS } from '../../../core/timing.js';

const NOTICE_MS = 2000;

/**
 * The one shared control on the border: pause during play, leave while the match rests.
 * @param {{onStatus: (text: string) => void}} config `onStatus` shows a short line to both players
 */
export function strip({ t, state, dispatch, leave, onStatus }) {
  const resting = ['ready', 'pause', 'interrupted', 'suddenReady'].includes(state.screen);
  const offered = ['countdown', 'question', 'sudden', 'result'].includes(state.screen);
  let latest = state;
  let noticeTimer = 0;

  const showStatus = ({ screen, round, rounds, pausePending }) => {
    if (pausePending) onStatus(t('arena.pausePending'));
    else if (screen === 'sudden') onStatus(t('arena.sudden'));
    else onStatus(t('arena.round', { round, rounds }));
  };
  let holdTimer = 0;
  const startPauseHold = () => {
    clearTimeout(holdTimer);
    holdTimer = setTimeout(pause, PAUSE_HOLD_MS);
  };
  const cancelPauseHold = () => clearTimeout(holdTimer);

  // A held pause is immediate. It never toggles or waits for the round.
  const pause = () => {
    clearTimeout(holdTimer);
    if (!offered) return;
    if (latest.pausesLeft > 0 || latest.pausePending) {
      dispatch({ type: 'pause' });
      return;
    }
    onStatus(t('arena.noPauses'));
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => showStatus(latest), NOTICE_MS);
  };
  const control = resting
    ? button({ label: t('arena.leave'), iconName: 'close', iconOnly: true, onClick: leave })
    : button({ label: t('arena.pause'), iconName: 'pause', iconOnly: true, onClick: () => {} });
  let detachHold = () => {};
  if (!resting) detachHold = attachHold(control, { start: startPauseHold, cancel: cancelPauseHold }, { keys: false });
  // While Enter and Space are match keys, a focused button could not be pressed, so it is not a focus stop.
  if (state.setup === 'sideKeyboard' && !resting) control.setAttribute('tabindex', '-1');

  return {
    element: h('div', { class: 'strip', hidden: !resting && !offered }, control),
    pause,
    startPauseHold,
    cancelPauseHold,
    update(next) {
      latest = next;
      clearTimeout(noticeTimer);
      showStatus(next);
      if (resting) return;
      const exhausted = next.pausesLeft === 0 && !next.pausePending;
      control.toggleAttribute('data-blocked', exhausted);
      control.toggleAttribute('data-pending', next.pausePending);
      control.setAttribute('aria-label', t(next.pausePending ? 'arena.pauseCancel' : exhausted ? 'arena.noPauses' : 'arena.pause'));
    },
    destroy: () => {
      clearTimeout(noticeTimer);
      cancelPauseHold();
      detachHold();
    },
  };
}
