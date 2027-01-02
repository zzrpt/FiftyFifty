import { h } from '../../dom.js';
import { button } from '../../components/button.js';
import { segmented } from '../../components/segmented.js';
import { selectField, textField, toggleField } from '../../components/field.js';
import { eligibleQuestions } from '../../../core/game/rules.js';
import { mathSettings } from './math-settings.js';
import { evaluate } from '../../../core/requirements.js';
import {
  ANSWER_COUNTS, DEFAULT_SETTINGS, DIFFICULTIES, MAX_NAME, MAX_PAUSES, MAX_ROUNDS,
  QUESTION_TIMES, RESULT_TIMES, THEMES,
} from '../../../core/settings.js';

const SETUPS = ['facing', 'sideTouch', 'sideKeyboard'];

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, index) => from + index);

/** The setup a match will use: the remembered one where it fits, otherwise the device default. */
function effectiveSetup({ settings, features, environment, defaultSetup }) {
  const { setup } = settings.get();
  return setup && evaluate(features[setup], environment()).ok ? setup : defaultSetup();
}

/** The sheet that holds every match setting and starts the duel (SCR-020–022). */
export function launchPanel(context, quiz) {
  const { t, i18n, number, settings, features, environment, sections } = context;
  const currentValues = settings.get();
  const values = quiz.isMath ? { ...currentValues, difficulty: currentValues.math.difficulty } : currentValues;
  const { apis } = environment();
  const setup = effectiveSetup(context);
  const eligible = quiz.isMath ? quiz.questions.length : eligibleQuestions(quiz.questions, values.difficulty).length;
  const maxRounds = Math.min(eligible, MAX_ROUNDS);
  const rounds = Math.min(values.rounds, maxRounds);
  const fits = evaluate(features[setup], environment()).ok;

  const seconds = (count) => t('launch.seconds', { count });
  const resultTime = (value) => (value === 'auto' ? t('launch.auto') : seconds(value));
  const answers = (value) => (value === 'all' ? t('launch.all') : number(value));
  const changed = (key) => values[key] !== DEFAULT_SETTINGS[key];
  const playerName = (player, current = values) => current[`name${player}`].trim() || t('player.name', { number: player });

  const summaries = {
    rules: () => [
      changed('questionTime') && t('launch.summary.questionTime', { time: seconds(values.questionTime) }),
      changed('answers') && t('launch.summary.answers', { count: answers(values.answers) }),
      changed('pauses') && t('launch.summary.pauses', { count: values.pauses }),
      changed('resultTime') && t('launch.summary.resultTime', { time: resultTime(values.resultTime) }),
      changed('explanations') && t('launch.summary.explanationsOff'),
      changed('fastLimit') && t('launch.summary.fastLimit', { time: seconds(values.fastLimit) }),
    ],
    players: () => {
      const current = settings.get();
      return current.name1.trim() || current.name2.trim()
        ? [1, 2].map((player) => playerName(player, current))
        : [];
    },
    display: () => [
      t(`arena.setup.${setup}`),
      changed('theme') && t(`settings.theme.${values.theme}`),
      changed('fullscreen') && apis.fullscreen && t('launch.summary.fullscreenOff'),
    ],
  };
  const versus = () => t('launch.versus', { first: playerName(1, settings.get()), second: playerName(2, settings.get()) });
  const summaryText = (name) => summaries[name]().filter(Boolean).join(' · ');

  const section = (name, children) => h('details', {
    class: 'launch__section',
    open: sections.has(name),
    ontoggle: (event) => { if (event.target.open) sections.add(name); else sections.delete(name); },
  },
  h('summary', { 'data-focus-key': `section-${name}` },
    h('span', { class: 'launch__name' }, t(`launch.${name}`)),
    h('span', { class: 'launch__summary', 'data-summary': name }, summaryText(name))),
  h('div', { class: 'launch__fields' }, children));

  // Typing must not redraw the panel, or a tap on Start would land on a replaced button.
  const nameField = (player) => textField({
    label: t('launch.playerName', { number: player }),
    name: `name${player}`,
    value: values[`name${player}`],
    placeholder: t('player.name', { number: player }),
    maxLength: MAX_NAME,
    onInput: (value) => {
      settings.update({ [`name${player}`]: value }, { quiet: true });
      const summary = document.querySelector('[data-summary="players"]');
      if (summary) summary.textContent = summaryText('players');
      const line = document.querySelector('.launch__players');
      if (line) line.textContent = versus();
    },
  });

  const start = () => {
    if (quiz.isMath) {
      const invalid = document.querySelector('.sheet input:invalid');
      if (invalid) { invalid.reportValidity(); return; }
      if (context.mathQuiz().problem || !context.mathQuiz().questions.length) return;
    }
    const root = document.documentElement;
    if (settings.get().fullscreen && apis.fullscreen && !document.fullscreenElement) {
      root.requestFullscreen().catch(() => {});
    }
    // Replaces the panel's history entry, so Back from the match returns to the list.
    context.discardPanel();
    location.replace(`#/arena?quiz=${encodeURIComponent(quiz.entry.id)}&setup=${setup}&match=1`);
  };

  const displayName = new Intl.DisplayNames([i18n.lang], { type: 'language' });
  const about = h('div', { class: 'launch__about' },
    quiz.description && h('p', { lang: quiz.language }, quiz.description),
    h('p', { class: 'muted' }, [
      t(`play.category.${quiz.categoryId}`),
      quiz.isMath ? t('play.dynamic') : t('play.questions', { count: quiz.questions.length }),
      displayName.of(quiz.language),
    ].join(' · ')));

  const content = [
    segmented({
      legend: t('launch.difficulty'),
      name: 'difficulty',
      value: String(values.difficulty),
      options: DIFFICULTIES.map((value) => ({ value: String(value), label: t(`launch.difficulty.${value}`) })),
      onChange: (value) => {
        const difficulty = value === 'mixed' ? value : Number(value);
        settings.update(quiz.isMath ? { math: { ...currentValues.math, difficulty } } : { difficulty });
      },
    }),
    h('div', { class: 'stack' },
      selectField({
        label: t('launch.rounds'),
        name: 'rounds',
        value: String(rounds),
        options: maxRounds ? range(1, maxRounds).map((value) => ({ value: String(value), label: number(value) })) : [],
        disabled: !maxRounds,
        onChange: (value) => settings.update({ rounds: Number(value) }),
      }),
      eligible > 0 && values.rounds > eligible
        && h('p', { class: 'launch__note', role: 'status' }, t('launch.fewerQuestions', { count: eligible }))),
    about,
    ...(quiz.isMath ? [mathSettings(context, () => {
      const next = context.mathQuiz();
      const invalid = Boolean(document.querySelector('.sheet input:invalid'));
      const issue = invalid ? t('math.invalidRange') : next.problem ? t(next.problem) : !next.questions.length ? t('launch.noQuestions')
        : !fits ? t(anyFits ? 'play.sizeWarning' : 'play.noSetupFits')
          : next.questions.length < settings.get().rounds ? t('launch.fewerQuestions', { count: next.questions.length }) : versus();
      const footer = document.querySelector('.sheet__footer');
      footer.querySelector('p').textContent = issue;
      footer.querySelector('p').setAttribute('role', 'status');
      footer.querySelector('p').className = invalid || next.problem || !next.questions.length || !fits
        || next.questions.length < settings.get().rounds ? 'launch__warning' : 'muted launch__players';
      footer.querySelector('[data-focus-key="start"]').disabled = Boolean(invalid || next.problem || !next.questions.length || !fits);
      const roundSelect = document.querySelector('select[name="rounds"]');
      const count = Math.min(next.questions.length, MAX_ROUNDS);
      roundSelect.replaceChildren(...range(1, count).map((value) => h('option', { value }, number(value))));
      roundSelect.value = String(Math.min(settings.get().rounds, count));
    })] : []),
    h('div', { class: 'launch__sections' },
      section('rules', [
        selectField({
          label: t('launch.questionTime'),
          name: 'questionTime',
          value: String(values.questionTime),
          options: QUESTION_TIMES.map((value) => ({ value: String(value), label: seconds(value) })),
          onChange: (value) => settings.update({ questionTime: Number(value), fastLimit: Math.min(values.fastLimit, Number(value)) }),
        }),
        h('div', { class: 'stack' },
          segmented({
            legend: t('launch.answers'),
            name: 'answers',
            value: String(values.answers),
            options: ANSWER_COUNTS.map((value) => ({ value: String(value), label: answers(value) })),
            onChange: (value) => settings.update({ answers: value === 'all' ? value : Number(value) }),
          }),
          h('p', { class: 'muted' }, t('launch.effortNote'))),
        selectField({
          label: t('launch.pauses'),
          name: 'pauses',
          value: String(values.pauses),
          options: range(0, MAX_PAUSES).map((value) => ({ value: String(value), label: number(value) })),
          onChange: (value) => settings.update({ pauses: Number(value) }),
        }),
        segmented({
          legend: t('launch.resultTime'),
          name: 'resultTime',
          value: String(values.resultTime),
          options: RESULT_TIMES.map((value) => ({ value: String(value), label: value === 'auto' ? resultTime(value) : t('launch.secondsShort', { count: value }) })),
          onChange: (value) => settings.update({ resultTime: value === 'auto' ? value : Number(value) }),
        }),
        toggleField({
          label: t('launch.explanations'),
          name: 'explanations',
          checked: values.explanations,
          onChange: (explanations) => settings.update({ explanations }),
        }),
        selectField({
          label: t('launch.fastLimit'),
          name: 'fastLimit',
          value: String(values.fastLimit),
          options: range(1, values.questionTime).map((value) => ({ value: String(value), label: seconds(value) })),
          onChange: (value) => settings.update({ fastLimit: Number(value) }),
        }),
      ]),
      section('players', [nameField(1), nameField(2)]),
      section('display', [
        segmented({
          legend: t('arena.setup'),
          name: 'setup',
          value: setup,
          options: SETUPS.map((value) => {
            const available = evaluate(features[value], environment()).ok;
            return { value, label: t(`arena.setup.${value}`), disabled: !available, note: available ? undefined : t('play.setupUnavailable') };
          }),
          onChange: (value) => settings.update({ setup: value }),
        }),
        segmented({
          legend: t('settings.theme'),
          name: 'launch-theme',
          value: values.theme,
          options: THEMES.map((value) => ({ value, label: t(`settings.theme.${value}`) })),
          onChange: (theme) => settings.update({ theme }),
        }),
        toggleField({
          label: t('settings.fullscreen'),
          name: 'fullscreen',
          checked: apis.fullscreen && values.fullscreen,
          disabled: !apis.fullscreen,
          note: apis.fullscreen ? undefined : t('settings.fullscreenUnavailable'),
          onChange: (fullscreen) => settings.update({ fullscreen }),
        }),
      ])),
  ];

  const anyFits = SETUPS.some((name) => evaluate(features[name], environment()).ok);
  const problem = quiz.problem ? t(quiz.problem) : !maxRounds ? t('launch.noQuestions')
    : fits ? null : t(anyFits ? 'play.sizeWarning' : 'play.noSetupFits');
  const footer = [
    problem
      ? h('p', { class: 'launch__warning', role: 'status' }, problem)
      : h('p', { class: 'muted launch__players' }, versus()),
    button({ label: t('play.start'), variant: 'primary', onClick: start, disabled: Boolean(problem), focusKey: 'start' }),
  ];

  return { title: quiz.title, titleLang: quiz.language, closeLabel: t('common.close'), content, footer };
}
