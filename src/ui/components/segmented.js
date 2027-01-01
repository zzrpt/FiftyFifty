import { h } from '../dom.js';
import { icon } from './icon.js';

/**
 * A single-choice group built on native radios.
 * @param {{legend: string, name: string, value: string|null,
 *   options: {value: string, label: string, lang?: string, disabled?: boolean, note?: string}[],
 *   onChange: (value: string) => void}} config
 */
export function segmented({ legend, name, value, options, onChange }) {
  return h('fieldset', { class: 'segmented' },
    h('legend', {}, legend),
    h('div', { class: 'segmented__options' }, options.map((option) => h('label', { class: 'segmented__option' },
      h('input', {
        type: 'radio',
        name,
        value: option.value,
        checked: option.value === value,
        disabled: option.disabled,
        'data-focus-key': `${name}-${option.value}`,
        onchange: () => onChange(option.value),
      }),
      h('span', { class: 'segmented__label' }, icon('check'),
        h('span', { lang: option.lang }, option.label, option.note && h('small', {}, option.note)))))));
}
