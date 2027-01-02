import { h } from '../../dom.js';
import { button } from '../../components/button.js';
import { icon } from '../../components/icon.js';
import { selectField } from '../../components/field.js';
import { BUILT_IN_CATEGORIES, catalogText, filterQuizzes } from '../../../core/content/catalog.js';

const CATEGORY_ICONS = { geography: 'globe', history: 'crown', science: 'flask', mathematics: 'equal', languages: 'book', general: 'book' };

/** Browsing controls stay mounted while results change, preserving keyboard and touch input. */
export function playView(context) {
  const { t, i18n, environment, catalog } = context;
  const state = catalog.state;
  const root = h('div', { class: 'stack play' });
  let mounted = false;
  let destroyed = false;
  let restoreFrame = 0;
  const restoreScroll = () => {
    if (!mounted || destroyed) return;
    cancelAnimationFrame(restoreFrame);
    restoreFrame = requestAnimationFrame(() => window.scrollTo(0, state.scroll));
  };
  const languageNames = new Intl.DisplayNames([i18n.lang === 'qps' ? 'en' : i18n.lang], { type: 'language' });

  function renderList(quizzes) {
    if (destroyed) return;
    const results = h('div', { class: 'stack' });
    const count = h('p', { class: 'muted', role: 'status', 'aria-live': 'polite' });
    const recent = h('section', { class: 'stack', 'aria-label': t('play.recent') });
    const search = h('input', {
      type: 'search', class: 'field__control', value: state.query, name: 'quiz-search',
      'data-focus-key': 'quiz-search', autocomplete: 'off',
      oninput: (event) => { state.query = event.target.value; updateResults(); },
    });
    const categories = [...new Set([...BUILT_IN_CATEGORIES, ...quizzes.map((quiz) => quiz.categoryId)])];
    const categoryName = (id) => BUILT_IN_CATEGORIES.includes(id) ? t(`play.category.${id}`) : id;
    const categorySelect = selectField({
      label: t('play.category'), name: 'catalog-category', value: state.category,
      options: [], onChange: (value) => { state.category = value; updateCategories(); updateResults(); },
    });
    const picker = h('details', {
      class: 'play__category', open: state.categoryOpen,
      ontoggle: (event) => { state.categoryOpen = event.target.open; },
    });
    const summary = h('summary');
    const categorySearch = h('input', {
      type: 'search', class: 'field__control', value: state.categoryQuery, autocomplete: 'off',
      'data-focus-key': 'category-search',
      oninput: (event) => { state.categoryQuery = event.target.value; updateCategories(); },
    });
    picker.append(summary, h('div', { class: 'stack' },
      h('label', { class: 'field' }, h('span', { class: 'field__label' }, t('play.searchCategories')), categorySearch),
      categorySelect));
    function updateCategories() {
      const select = categorySelect.querySelector('select');
      const matching = categories.filter((id) => id === state.category
        || catalogText(categoryName(id)).includes(catalogText(state.categoryQuery)));
      select.replaceChildren(h('option', { value: '' }, t('play.allCategories')),
        ...matching.map((id) => h('option', { value: id }, categoryName(id))));
      select.value = state.category;
      summary.textContent = t('play.categorySelection', { category: state.category ? categoryName(state.category) : t('play.allCategories') });
    }
    function card(quiz) {
      const category = categoryName(quiz.categoryId);
      const language = languageNames.of(quiz.language);
      return h('button', {
        type: 'button', class: 'play__quiz', 'data-quiz': quiz.entry.id,
        lang: quiz.language,
        'data-focus-key': `quiz-${quiz.entry.id}`,
        onclick: () => context.openLaunch(quiz.entry.id),
      },
      h('span', { class: 'play__cover', 'aria-hidden': 'true' }, icon(CATEGORY_ICONS[quiz.categoryId] ?? 'book')),
      h('span', { class: 'play__copy' },
        h('strong', { class: 'play__title', lang: quiz.language }, quiz.title),
        h('span', { class: 'play__meta muted', lang: i18n.lang },
          h('span', {}, category), h('span', {}, t('play.questions', { count: quiz.questions.length })), h('span', {}, language)),
        h('span', { class: 'play__description', lang: quiz.language }, quiz.description ?? '')));
    }
    function updateResults() {
      const matches = filterQuizzes(quizzes, state);
      count.textContent = t('play.resultCount', { count: matches.length });
      results.replaceChildren(matches.length ? h('div', { class: 'play__quizzes' }, matches.map(card))
        : h('div', { class: 'stack play__empty' }, h('h2', {}, t('play.noResults')),
          h('p', { class: 'muted' }, t('play.noResultsHelp')),
          button({ label: t('play.clearFilters'), onClick: clearFilters })));
      const filtered = Boolean(state.query.trim() || state.category || state.language);
      const recentQuizzes = catalog.recent().map((id) => id === 'math-duel'
        ? { entry: { id }, title: t('play.math'), language: i18n.lang } : quizzes.find((quiz) => quiz.entry.id === id)).filter(Boolean);
      recent.hidden = filtered || !recentQuizzes.length;
      recent.replaceChildren(h('h2', {}, t('play.recent')), h('div', { class: 'row' }, recentQuizzes.map((quiz) => {
        const entry = button({ label: quiz.title, onClick: () => context.openLaunch(quiz.entry.id), focusKey: `recent-${quiz.entry.id}` });
        entry.lang = quiz.language;
        return entry;
      })));
    }
    const languageSelect = selectField({
      label: t('play.language'), name: 'catalog-language', value: state.language,
      options: [{ value: '', label: t('play.allLanguages') }, ...[...new Set(quizzes.map((quiz) => quiz.language))]
        .map((value) => ({ value, label: languageNames.of(value) }))],
      onChange: (value) => { state.language = value; updateResults(); },
    });
    function clearFilters() {
      state.query = state.category = state.language = state.categoryQuery = '';
      search.value = categorySearch.value = '';
      languageSelect.querySelector('select').value = '';
      updateCategories();
      updateResults();
      search.focus();
    }
    const { coarse, standalone, apis } = environment();
    root.replaceChildren(
      h('header', { class: 'stack' }, h('h1', {}, t('play.launch')), h('p', { class: 'muted' }, t('play.choose'))),
      h('button', { type: 'button', class: 'play__math play__quiz', 'data-focus-key': 'math-duel', onclick: () => context.openLaunch('math-duel') },
        icon('equal'), h('strong', {}, t('play.math')), h('span', {}, t('play.mathDescription')), h('span', { class: 'muted' }, t('play.dynamic'))),
      h('div', { class: 'play__filters' },
        h('label', { class: 'field play__search' }, h('span', { class: 'field__label' }, t('play.search')), search),
        picker, languageSelect),
      recent, count, results,
      h('a', { href: '#/studio' }, t('play.importCreate')),
      ...(coarse && !standalone && !apis.fullscreen ? [h('p', { class: 'muted' }, t('play.addToHomeScreen'))] : []));
    updateCategories();
    updateResults();
    restoreScroll();
  }

  if (catalog.get()) renderList(catalog.get());
  else {
    root.append(h('h1', {}, t('play.launch')), h('p', { role: 'status' }, t('arena.loading')));
    catalog.load().then(renderList, () => {
      if (destroyed) return;
      root.replaceChildren(h('h1', {}, t('play.launch')), h('p', { role: 'alert' }, t('play.loadFailed')));
    });
  }
  return {
    element: root,
    mounted() { mounted = true; restoreScroll(); },
    destroy() {
      if (mounted) state.scroll = window.scrollY;
      destroyed = true;
      cancelAnimationFrame(restoreFrame);
    },
  };
}
