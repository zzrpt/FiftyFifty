import { h } from '../../dom.js';
import { button } from '../../components/button.js';
import { attachHold } from '../../../input/hold.js';
import { PAUSE_HOLD_MS } from '../../../core/timing.js';

const NOTICE_MS = 2000;

/**
 * The one shared control on the border: pause during play, leave while the match rests.
 * @param {{onStatus: (text: string) => void}} config `onStatus` shows a short line to both players
 */
export function strip({ t, state, dispatch, leave, onStatus, canFullscreen }) {
  const resting = ['ready', 'pause', 'interrupted', 'suddenReady'].includes(state.screen);
  const offered = ['countdown', 'question', 'sudden', 'result'].includes(state.screen)
    && (!state.question || state.inSuddenDeath || state.round < state.rounds);
  let latest = state;
  let noticeTimer = 0;

  const showStatus = ({ screen, round, rounds, pausePending, leavePending }) => {
    if (leavePending) onStatus(t('arena.leavePending'));
    else if (pausePending) onStatus(t('arena.pausePending'));
    else if (screen === 'sudden') onStatus(t('arena.sudden'));
    else onStatus(t('arena.round', { round, rounds }));
  };
  let holdTimer = 0;
  const startPauseHold = () => {
    clearTimeout(holdTimer);
    holdTimer = setTimeout(pause, PAUSE_HOLD_MS);
  };
  const cancelPauseHold = () => clearTimeout(holdTimer);

  // Normal rounds are dropped immediately; sudden death waits for resolution.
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
  let enteringFullscreen = false;
  const restore = button({ label: t('arena.fullscreen'), iconName: 'fullscreen', iconOnly: true, onClick: async () => {
    if (enteringFullscreen || document.fullscreenElement) return;
    enteringFullscreen = true;
    try {
      await document.documentElement.requestFullscreen();
    } catch (error) {
      onStatus(t('arena.fullscreenFailed'));
      console.warn(t('arena.fullscreenFailed'), error);
    } finally {
      enteringFullscreen = false;
    }
  } });
  const element = h('div', { class: 'strip' }, control, restore);
  const fullscreenChanged = () => {
    restore.hidden = !canFullscreen || Boolean(document.fullscreenElement)
      || ['question', 'sudden', 'countdown'].includes(latest.screen);
    control.hidden = !resting && !offered;
    element.hidden = control.hidden && restore.hidden;
  };
  fullscreenChanged();
  document.addEventListener('fullscreenchange', fullscreenChanged);

  return {
    element,
    pause,
    startPauseHold,
    cancelPauseHold,
    update(next) {
      latest = next;
      fullscreenChanged();
      clearTimeout(noticeTimer);
      showStatus(next);
      if (resting) return;
      const exhausted = next.pausesLeft === 0 && !next.pausePending;
      control.disabled = exhausted;
      control.toggleAttribute('data-blocked', exhausted);
      control.toggleAttribute('data-pending', next.pausePending);
      control.setAttribute('aria-label', t(next.pausePending ? 'arena.pauseCancel' : exhausted ? 'arena.noPauses' : 'arena.pause'));
    },
    destroy: () => {
      clearTimeout(noticeTimer);
      cancelPauseHold();
      detachHold();
      document.removeEventListener('fullscreenchange', fullscreenChanged);
    },
  };
}
