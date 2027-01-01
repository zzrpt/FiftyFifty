import { h } from '../../dom.js';
import { button } from '../../components/button.js';
import { loadBuiltInQuizzes } from '../../../core/content/catalog.js';
import { parseQuiz } from '../../../core/content/quiz.js';
import { FEATURES } from '../../../app/features.js';
import { evaluate } from '../../../core/requirements.js';

const SETUPS = [
  ['facing', 'arena.setup.facing'],
  ['sideTouch', 'arena.setup.sideTouch'],
  ['sideKeyboard', 'arena.setup.sideKeyboard'],
];

export function playView(context) {
  const { t, environment } = context;
  const root = h('div', { class: 'stack play' });
  root.replaceChildren(h('h1', {}, t('play.launch')));
  let selected = null;
  let selectedSetup = environment().coarse ? 'facing' : 'sideKeyboard';
  let quizzes = [];

  const start = () => {
    if (!selected) return;
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    location.hash = `#/arena?quiz=${encodeURIComponent(selected)}&setup=${selectedSetup}&match=1`;
  };

  Promise.resolve(loadBuiltInQuizzes()).then((loaded) => {
    quizzes = loaded.map(({ entry, markdown }) => {
      const { quiz, findings } = parseQuiz(markdown);
      if (findings.some((finding) => finding.severity === 'error')) throw new Error(`Invalid quiz: ${entry.id}`);
      return { entry, ...quiz };
    });
    if (!quizzes.length) throw new Error('No built-in quizzes');
    if (!selected) selected = quizzes[0]?.id;
    render();
  }).catch(() => renderError());

  function renderError() {
    root.replaceChildren(h('h1', {}, t('play.launch')), h('p', { class: 'muted' }, t('play.loadFailed')));
  }

  function render() {
    const cards = quizzes.map((quiz) => h('button', {
      type: 'button',
      class: 'play__quiz',
      'aria-pressed': selected === quiz.id ? 'true' : 'false',
      onclick: () => { selected = quiz.id; render(); },
    }, h('strong', {}, quiz.title), h('span', {}, t(`play.category.${quiz.categoryId}`))));

    const setupOptions = SETUPS.map(([value, label]) => {
      const check = evaluate(FEATURES[value], environment());
      return h('label', { class: 'play__option', 'aria-disabled': check.ok ? undefined : 'true' },
      h('input', {
        type: 'radio',
        name: 'setup',
        value,
        checked: selectedSetup === value,
        disabled: !check.ok,
        onchange: () => { selectedSetup = value; },
      }),
      h('span', {}, t(label), !check.ok && h('small', {}, t('play.setupUnavailable'))));
    });

    const selectedSize = evaluate(FEATURES[selectedSetup], environment());
    const { coarse, standalone, apis } = environment();
    const offerInstall = coarse && !standalone && !apis.fullscreen;

    root.replaceChildren(
      h('header', { class: 'stack' }, h('h1', {}, t('play.launch')), h('p', { class: 'muted' }, t('play.choose'))),
      h('section', { class: 'play__section', 'aria-label': t('play.quiz') }, h('h2', {}, t('play.quiz')), h('div', { class: 'play__quizzes' }, cards)),
      h('section', { class: 'play__section', 'aria-label': t('play.setup') }, h('h2', {}, t('play.setup')), h('div', { class: 'play__options' }, setupOptions)),
      !selectedSize.ok && h('p', { class: 'play__warning', role: 'status' }, t('play.sizeWarning')),
      offerInstall && h('p', { class: 'muted' }, t('play.addToHomeScreen')),
      button({ label: t('play.start'), variant: 'primary', onClick: start, disabled: !selected || !selectedSize.ok }),
    );
  }

  return { element: root, destroy() {} };
}
