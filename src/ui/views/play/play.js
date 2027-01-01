import { h } from '../../dom.js';

/** The quiz list. Choosing a quiz opens the launch panel over it. */
export function playView(context) {
  const { t, environment, catalog } = context;
  const root = h('div', { class: 'stack play' });

  function renderList(quizzes) {
    const { coarse, standalone, apis } = environment();
    const offerInstall = coarse && !standalone && !apis.fullscreen;
    root.replaceChildren(
      h('header', { class: 'stack' }, h('h1', {}, t('play.launch')), h('p', { class: 'muted' }, t('play.choose'))),
      h('div', { class: 'play__quizzes' }, quizzes.map((quiz) => h('button', {
        type: 'button',
        class: 'play__quiz',
        'data-focus-key': `quiz-${quiz.entry.id}`,
        onclick: () => context.openLaunch(quiz.entry.id),
      },
      h('strong', { lang: quiz.language }, quiz.title),
      h('span', {}, t(`play.category.${quiz.categoryId}`)),
      h('span', { class: 'muted' }, t('play.questions', { count: quiz.questions.length }))))),
      ...(offerInstall ? [h('p', { class: 'muted' }, t('play.addToHomeScreen'))] : []),
    );
  }

  if (catalog.get()) renderList(catalog.get());
  else {
    root.replaceChildren(h('h1', {}, t('play.launch')));
    catalog.load().then(renderList, () => {
      root.replaceChildren(h('h1', {}, t('play.launch')), h('p', { class: 'muted' }, t('play.loadFailed')));
    });
  }

  return { element: root, destroy() {} };
}
