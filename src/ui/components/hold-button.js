import { h } from '../dom.js';
import { icon } from './icon.js';
import { attachHold } from '../../input/hold.js';

/**
 * A control that acts after being held, with visible progress. Releasing early does nothing.
 * @param {{label: string, duration: number, onDone: () => void, iconName?: string, iconOnly?: boolean,
 *   variant?: 'primary'|'secondary'|'quiet', focusKey?: string, keys?: boolean, onBlocked?: () => void}} config
 * @returns {{element: HTMLElement, start: () => void, cancel: () => void, setDone: (label: string) => void,
 *   setBlocked: (blocked: boolean) => void, destroy: () => void}}
 *   `start` and `cancel` let a mapped key drive the same hold
 */
export function holdButton({ label, duration, onDone, iconName, iconOnly = false, variant = 'secondary', focusKey, keys, onBlocked }) {
  const text = h('span', { class: iconOnly ? 'visually-hidden' : 'hold__label' }, label);
  const fill = h('span', { class: 'hold__fill', 'aria-hidden': 'true' });
  const element = h('button', {
    type: 'button',
    class: `button button--${variant} hold${iconOnly ? ' button--icon' : ''}`,
    'data-focus-key': focusKey,
  }, fill, iconName && icon(iconName), text);
  let progress = null;
  let done = false;
  let blocked = false;

  const cancel = () => {
    progress?.cancel();
    progress = null;
    element.removeAttribute('data-pressed');
  };
  const start = () => {
    if (progress || done) return;
    if (blocked) {
      onBlocked?.();
      return;
    }
    element.setAttribute('data-pressed', '');
    progress = fill.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration });
    progress.onfinish = () => {
      cancel();
      onDone();
    };
  };
  const detach = attachHold(element, { start, cancel }, { keys });

  return {
    element,
    start,
    cancel,
    /** Unavailable, but still able to say why when it is tried. */
    setBlocked(next) {
      blocked = next;
      element.toggleAttribute('data-blocked', next);
      if (next) element.setAttribute('aria-disabled', 'true');
      else element.removeAttribute('aria-disabled');
    },
    setDone(doneLabel) {
      if (done) return;
      done = true;
      cancel();
      element.setAttribute('aria-disabled', 'true');
      text.textContent = doneLabel;
      element.prepend(icon('check'));
    },
    destroy: detach,
  };
}
