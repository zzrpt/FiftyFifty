import { h } from '../../dom.js';
import { selectField, toggleField } from '../../components/field.js';
import { button } from '../../components/button.js';
import { CONVERSIONS, DEFAULT_MATH, OPERATIONS, UNIT_LABELS } from '../../../core/math/math.js';

/** Compact Math controls; native inputs and the existing launch-sheet layout. */
export function mathSettings(context, onEdit) {
  const { t, settings, sections, number } = context;
  const values = settings.get().math;
  const change = (patch, quiet = false) => {
    settings.update({ math: { ...settings.get().math, ...patch } }, { quiet });
    if (quiet) onEdit();
  };
  const listToggle = (key, value, label) => toggleField({
    label, name: `math-${key}-${value}`, checked: values[key].includes(value),
    onChange: (enabled) => change({ [key]: enabled ? [...values[key], value] : values[key].filter((item) => item !== value) }),
  });
  const levels = [{ value: '', label: t('math.inherit') }, ...[1, 2, 3].map((value) => ({ value: String(value), label: t(`launch.difficulty.${value}`) }))];
  const levelField = (kind) => selectField({
    label: t('math.categoryLevel'), name: `math-level-${kind}`, value: String(values.levels[kind] ?? ''),
    options: levels, onChange: (value) => change({ levels: { ...values.levels, [kind]: value ? Number(value) : null } }),
  });
  const rangeField = (key, label) => h('label', { class: 'field' },
    h('span', { class: 'field__label' }, label),
    h('input', {
      type: 'number', class: 'field__control', min: key === 'minimum' ? '0' : '1', max: '1000', step: '1',
      required: key === 'minimum',
      value: values[key] ?? '', placeholder: key === 'maximum' ? t('math.defaultRange') : undefined,
      'data-focus-key': `math-${key}`,
      oninput: (event) => change({ [key]: key === 'maximum' && !event.target.value ? null : Number(event.target.value) }, true),
    }));
  context.mathUnits ??= {};
  const pairs = Object.entries(CONVERSIONS).map(([category, units]) => {
    const selected = context.mathUnits[category] ??= { from: units[0], to: units[1] };
    const direction = h('div');
    const renderDirection = () => {
      const pair = `${selected.from}:${selected.to}`;
      const same = selected.from === selected.to;
      direction.replaceChildren(toggleField({
        label: t('math.direction', { from: UNIT_LABELS[selected.from], to: UNIT_LABELS[selected.to] }),
        name: `math-direction-${category}`, checked: !same && values.directions.includes(pair), disabled: same,
        note: same ? t('math.differentUnits') : undefined,
        onChange: (enabled) => change({ directions: enabled ? [...values.directions, pair] : values.directions.filter((value) => value !== pair) }),
      }));
    };
    renderDirection();
    return h('details', { class: 'launch__section', open: sections.has(`math-${category}`),
      ontoggle: (event) => { if (event.target.open) sections.add(`math-${category}`); else sections.delete(`math-${category}`); } },
    h('summary', {}, t(`math.category.${category}`)),
    h('div', { class: 'launch__fields' },
      levelField(category),
      h('p', {}, t('math.activeDirections', { pairs: values.directions.filter((pair) => units.includes(pair.split(':')[0]))
        .map((pair) => pair.split(':').map((unit) => UNIT_LABELS[unit]).join(' → ')).join(', ') || t('math.none') })),
      button({ label: t('math.clearDirections'), onClick: () => change({ directions: values.directions.filter((pair) => !units.includes(pair.split(':')[0])) }) }),
      ...['from', 'to'].map((key) => selectField({
        label: t(`math.${key}`), name: `math-${category}-${key}`, value: selected[key],
        options: units.map((value) => ({ value, label: UNIT_LABELS[value] })),
        onChange: (value) => { selected[key] = value; renderDirection(); },
      })),
      direction,
      h('p', { class: 'muted' }, t('math.easyPairs'))));
  });
  return h('section', { class: 'stack math-settings' },
    h('fieldset', { class: 'stack' }, h('legend', {}, t('math.arithmetic')),
      h('div', { class: 'row' }, OPERATIONS.map((op) => listToggle('operations', op, t(`math.operation.${op}`))))),
    h('fieldset', { class: 'stack' }, h('legend', {}, t('math.conversions')),
      h('div', { class: 'row' }, Object.keys(CONVERSIONS).map((category) => listToggle('conversions', category, t(`math.category.${category}`))))),
    h('details', { class: 'launch__section', open: sections.has('mathAdvanced'),
      ontoggle: (event) => { if (event.target.open) sections.add('mathAdvanced'); else sections.delete('mathAdvanced'); } },
    h('summary', {}, t('math.advanced')),
    h('div', { class: 'launch__fields' },
      rangeField('minimum', t('math.minimum')), rangeField('maximum', t('math.maximum')),
      toggleField({ label: t('math.negative'), name: 'math-negative', checked: values.negative, onChange: (negative) => change({ negative }) }),
      toggleField({ label: t('math.decimal'), name: 'math-decimal', checked: values.decimal, onChange: (decimal) => change({ decimal }) }),
      selectField({ label: t('math.precision'), name: 'math-precision', value: String(values.precision),
        options: [0, 1, 2, 3, 4].map((value) => ({ value: String(value), label: number(value) })),
        onChange: (value) => change({ precision: Number(value) }) }),
      h('h3', {}, t('math.arithmetic')), levelField('arithmetic'),
      pairs, button({ label: t('math.reset'), onClick: () => change(DEFAULT_MATH) }))));
}
