import { h } from '../dom.js';

/**
 * @param {{label: string, name: string, value: string,
 *   options: {value: string, label: string}[], onChange: (value: string) => void, disabled?: boolean}} config
 */
export function selectField({ label, name, value, options, onChange, disabled = false }) {
  return h('label', { class: 'field' },
    h('span', { class: 'field__label' }, label),
    h('select', { class: 'field__control', name, disabled, 'data-focus-key': name, onchange: (event) => onChange(event.target.value) },
      options.map((option) => h('option', { value: option.value, selected: option.value === value }, option.label))));
}

export function textField({ label, name, value, placeholder, maxLength, onInput }) {
  return h('label', { class: 'field' },
    h('span', { class: 'field__label' }, label),
    h('input', {
      type: 'text',
      class: 'field__control',
      name,
      value,
      placeholder,
      maxlength: String(maxLength),
      autocomplete: 'off',
      'data-focus-key': name,
      oninput: (event) => onInput(event.target.value),
    }));
}

export function toggleField({ label, name, checked, onChange, disabled = false, note }) {
  return h('label', { class: 'field field--toggle' },
    h('input', { type: 'checkbox', name, checked, disabled, 'data-focus-key': name, onchange: (event) => onChange(event.target.checked) }),
    h('span', { class: 'field__label' }, label, note && h('small', { class: 'muted' }, note)));
}
