import { h } from '../../dom.js';
import { button } from '../../components/button.js';
import { segmented } from '../../components/segmented.js';
import { answerButton } from '../../components/answer.js';
import { labSection } from './section.js';

export function textSection({ t, i18n, previewLocale }) {
  const pseudo = i18n.locale === 'qps';
  const sample = h('div', { class: 'lab__frame lab__sample stack', 'data-width': 'full' },
    h('h3', {}, t('lab.text.question')),
    h('div', { class: 'lab__grid' }, [t('lab.text.answer'), t('lab.text.word')].map((text) => answerButton({ text, t }))),
    h('div', { class: 'row' },
      button({ label: t('lab.text.action'), variant: 'primary' }),
      button({ label: t('lab.button.secondary') })));

  return {
    element: labSection(t('lab.text'),
      h('div', { class: 'row' }, button({
        label: t('lab.text.pseudo'),
        pressed: pseudo,
        focusKey: 'pseudo',
        onClick: () => previewLocale(pseudo ? null : 'qps'),
      })),
      segmented({
        legend: t('lab.text.width'),
        name: 'sample-width',
        value: 'full',
        options: [
          { value: '320', label: '320 px' },
          { value: '390', label: '390 px' },
          { value: 'full', label: t('lab.text.full') },
        ],
        onChange: (width) => { sample.dataset.width = width; },
      }),
      sample),
  };
}
