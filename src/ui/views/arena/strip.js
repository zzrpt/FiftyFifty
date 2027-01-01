import { h } from '../../dom.js';
import { button } from '../../components/button.js';

const NOTICE_MS = 2000;
// A touch can arrive twice, as a tap and as the browser's own click.
const REPEAT_MS = 350;

/**
 * The one shared control on the border: pause during play, leave while the match rests.
 * @param {{onStatus: (text: string) => void}} config `onStatus` shows a short line to both players
 */
export function strip({ t, state, dispatch, leave, onStatus }) {
  const resting = ['ready', 'pause', 'interrupted'].includes(state.screen);
  const offered = ['question', 'result'].includes(state.screen);
  let latest = state;
  let noticeTimer = 0;
  let pressedAt = -Infinity;

  const showStatus = ({ screen, round, rounds, pausePending }) => {
    if (pausePending) onStatus(t('arena.pausePending'));
    else if (screen === 'sudden') onStatus(t('arena.sudden'));
    else onStatus(t('arena.round', { round, rounds }));
  };
  // It takes effect after the round and a second tap takes it back, so it needs no hold (D-037).
  const pause = () => {
    if (!offered || performance.now() - pressedAt < REPEAT_MS) return;
    pressedAt = performance.now();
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
    : button({ label: t('arena.pause'), iconName: 'pause', iconOnly: true, onClick: pause });
  // While Enter and Space are match keys, a focused button could not be pressed, so it is not a focus stop.
  if (state.setup === 'sideKeyboard' && !resting) control.setAttribute('tabindex', '-1');

  return {
    element: h('div', { class: 'strip', hidden: !resting && !offered }, control),
    pause,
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
    destroy: () => clearTimeout(noticeTimer),
  };
}
