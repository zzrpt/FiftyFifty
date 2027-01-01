import { h } from '../dom.js';
import { icon } from './icon.js';

/**
 * @param {object} options
 * @param {string} options.label visible text, or the accessible name when `iconOnly`
 * @param {'primary'|'secondary'|'quiet'} [options.variant]
 */
export function button({
  label, variant = 'secondary', iconName, iconOnly = false, onClick,
  pressed, disabled = false, loading = false, focusKey,
}) {
  return h('button', {
    type: 'button',
    class: `button button--${variant}${iconOnly ? ' button--icon' : ''}`,
    'aria-label': iconOnly ? label : undefined,
    'aria-pressed': pressed === undefined ? undefined : String(pressed),
    'aria-busy': loading ? 'true' : undefined,
    'aria-disabled': loading ? 'true' : undefined,
    disabled,
    'data-focus-key': focusKey,
    onclick: onClick && ((event) => { if (!loading) onClick(event); }),
  },
  loading ? icon('spinner') : iconName && icon(iconName),
  !iconOnly && h('span', {}, label));
}
