import { h } from '../../dom.js';
import { button } from '../../components/button.js';
import { playerBadge } from '../../components/player-badge.js';
import { attachKeyboard } from '../../../input/keyboard.js';
import { trackPointers } from '../../../input/pointers.js';
import { labSection } from './section.js';

const PADS = [
  { player: 1, title: 'lab.keys.left', keys: { up: 'W', left: 'A', right: 'D', down: 'S', commit: 'Shift' } },
  { player: 2, title: 'lab.keys.right', keys: { up: '↑', left: '←', right: '→', down: '↓', commit: 'Enter' } },
];

function keyboardTester({ t }) {
  const caps = new Map();
  const cap = (player, action, label) => {
    const element = h('span', { class: `keycap keycap--${action}` }, label);
    caps.set(`${player}-${action}`, element);
    return element;
  };
  const held = h('span', {});
  const most = h('span', {});
  const last = h('span', {});
  const running = h('p', { role: 'status' });
  const active = new Map();
  let highest = 0;
  let stop = null;

  const report = (code) => {
    held.textContent = t('lab.keys.held', { count: active.size });
    most.textContent = t('lab.keys.most', { count: highest });
    if (code) last.textContent = t('lab.keys.last', { code });
  };

  const onIntent = ({ player, action, code, phase }) => {
    const id = `${player}-${action}`;
    if (phase === 'down') active.set(code, id);
    else active.delete(code);
    highest = Math.max(highest, active.size);
    // Two keys can share a cap (Enter and numpad Enter, Space and P).
    caps.get(id)?.toggleAttribute('data-active', [...active.values()].includes(id));
    report(phase === 'down' ? code : null);
  };

  const onEscape = (event) => { if (event.key === 'Escape') setRunning(false); };
  const onOutsideClick = (event) => { if (!element.contains(event.target)) setRunning(false); };

  function setRunning(next) {
    if (next === Boolean(stop)) return;
    if (next) {
      highest = 0;
      stop = attachKeyboard(window, onIntent);
      window.addEventListener('keydown', onEscape);
      document.addEventListener('click', onOutsideClick, true);
    } else {
      stop();
      stop = null;
      window.removeEventListener('keydown', onEscape);
      document.removeEventListener('click', onOutsideClick, true);
    }
    toggle.setAttribute('aria-pressed', String(next));
    toggle.lastChild.textContent = t(next ? 'lab.keys.stop' : 'lab.keys.start');
    running.textContent = next ? t('lab.keys.running') : '';
  }

  const toggle = button({ label: t('lab.keys.start'), pressed: false, onClick: () => setRunning(!stop), focusKey: 'keys' });
  const element = h('div', { class: 'stack' },
    h('p', {}, t('lab.keys.help')),
    h('div', { class: 'row' }, toggle),
    running,
    h('div', { class: 'lab__pads' }, PADS.map(({ player, title, keys }) => h('div', { class: 'lab__frame keypad' },
      playerBadge(player, t(title)),
      h('div', { class: 'keypad__keys', 'aria-hidden': 'true' }, Object.entries(keys).map(([action, label]) => cap(player, action, label)))))),
    h('div', { class: 'row keypad__summary' }, cap(null, 'pause', `${t('lab.keys.pause')}: Space / P`), held, most, last));
  report();

  return { element, destroy: () => setRunning(false) };
}

function touchTester({ t }) {
  const detach = [];
  const pads = PADS.map(({ player }) => {
    const now = h('span', {}, t('lab.touch.count', { count: 0 }));
    const most = h('span', { class: 'muted' }, t('lab.keys.most', { count: 0 }));
    const element = h('div', { class: 'lab__frame touchpad' },
      playerBadge(player, t('player.name', { number: player })), now, most);
    let highest = 0;
    detach.push(trackPointers(element, (count) => {
      highest = Math.max(highest, count);
      element.toggleAttribute('data-active', count > 0);
      now.textContent = t('lab.touch.count', { count });
      most.textContent = t('lab.keys.most', { count: highest });
    }));
    return element;
  });

  return {
    element: h('div', { class: 'stack' }, h('p', {}, t('lab.touch.help')), h('div', { class: 'lab__pads' }, pads)),
    destroy: () => detach.forEach((stop) => stop()),
  };
}

export function inputSection(context) {
  const testers = [keyboardTester(context), touchTester(context)];
  return {
    element: labSection(context.t('lab.input'), testers.map((tester) => tester.element)),
    destroy: () => testers.forEach((tester) => tester.destroy()),
  };
}
