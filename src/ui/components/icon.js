const SVG_NS = 'http://www.w3.org/2000/svg';

// 24 px grid, one stroke weight (set in CSS).
const PATHS = {
  play: ['M7 5.5v13l11-6.5Z'],
  studio: ['M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19Z', 'M14.5 6.5l3 3'],
  settings: ['M4 7h9M19 7h1M4 17h1M11 17h9', 'M16 4.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM8 14.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z'],
  close: ['M6 6l12 12M18 6 6 18'],
  check: ['M5 12.5 10 17.5 19 7'],
  cross: ['M7 7l10 10M17 7 7 17'],
  lock: ['M6 11h12v9H6Z', 'M8.5 11V8a3.5 3.5 0 0 1 7 0v3'],
  minus: ['M6 12h12'],
  pause: ['M8 5.5v13M16 5.5v13'],
  fullscreen: ['M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5'],
  globe: ['M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Z', 'M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z'],
  crown: ['M4 6l4 4 4-6 4 6 4-4-2 12H6Z', 'M6 21h12'],
  flask: ['M9 3h6M10 3v7L4 19a1.3 1.3 0 0 0 1 2h14a1.3 1.3 0 0 0 1-2l-6-9V3', 'M7 16h10'],
  book: ['M12 5C8 3 5 3 3 4v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-2-1-5-1-9 1Z', 'M12 5v15'],
  trophy: ['M8 4h8v6a4 4 0 0 1-8 0Z', 'M8 6H4.5c0 3 1.2 4.5 3.6 5M16 6h3.5c0 3-1.2 4.5-3.6 5', 'M12 14v5M8.5 20h7'],
  equal: ['M6 9h12M6 15h12'],
  spinner: ['M12 3a9 9 0 1 1-9 9'],
  'player-1': ['M12 5a7 7 0 1 1 0 14 7 7 0 0 1 0-14Z'],
  'player-2': ['M12 3.5 20.5 12 12 20.5 3.5 12Z'],
};

/** Decorative: the control or text next to it carries the meaning. */
export function icon(name, className = '') {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', `icon ${className}`.trim());
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  for (const d of PATHS[name] ?? []) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    svg.append(path);
  }
  return svg;
}
