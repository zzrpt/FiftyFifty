import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../../src/ui/styles/tokens.css', import.meta.url), 'utf8');
const primitives = Object.fromEntries([...css.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]));
const roles = Object.fromEntries([...css.matchAll(/--color-([\w-]+):\s*light-dark\(var\(--([\w-]+)\), var\(--([\w-]+)\)\);/g)]
  .map((m) => [m[1], [primitives[m[2]], primitives[m[3]]]]));

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const ratio = (a, b) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

const surfaces = ['bg', 'surface', 'surface-sunken'];
const pairs = [
  ...['text', 'text-muted'].flatMap((fg) => surfaces.map((bg) => [fg, bg, 4.5])),
  ...['action', 'correct', 'incorrect', 'warning'].flatMap((fg) => ['bg', 'surface'].map((bg) => [fg, bg, 4.5])),
  ...['action-surface', 'correct-surface', 'incorrect-surface'].flatMap((bg) => [['text', bg, 4.5], ['text-muted', bg, 4.5]]),
  ...['player-1', 'player-2'].flatMap((player) => [
    ['duel-text', `${player}-surface`, 4.5],
    ['duel-text', `${player}-tile`, 4.5],
    ['correct', `${player}-tile`, 3],
    ['incorrect', `${player}-tile`, 3],
    ['duel-solid', `${player}-surface`, 4.5],
  ]),
  ['on-duel-solid', 'duel-solid', 4.5],
  ['on-duel-solid', 'duel-progress', 4.5],
  ['on-action', 'action', 4.5],
  ['on-action', 'action-hover', 4.5],
  ['on-action', 'action-progress', 4.5],
  ['correct', 'correct-surface', 3],
  ['incorrect', 'incorrect-surface', 3],
  // Non-text: control boundaries and player shapes.
  ...['border-strong', 'player-1', 'player-2'].flatMap((fg) => ['bg', 'surface'].map((bg) => [fg, bg, 3])),
];

test('both themes meet WCAG 2.2 AA contrast', () => {
  const failures = [];
  for (const [fg, bg, minimum] of pairs) {
    for (const [index, theme] of ['light', 'dark'].entries()) {
      const value = ratio(roles[fg][index], roles[bg][index]);
      if (value < minimum) failures.push(`${theme}: ${fg} on ${bg} is ${value.toFixed(2)}, needs ${minimum}`);
    }
  }
  assert.deepEqual(failures, []);
});
