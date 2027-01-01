const SVG_NS = 'http://www.w3.org/2000/svg';
const RADIUS = 78;
const RING = 101;
const FAR = 400;

let sequence = 0;

const svg = (tag, attributes = {}, ...children) => {
  const element = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  element.append(...children);
  return element;
};

// Where each player's half lies, and where its face sits. Stacked halves face their own player.
const LAYOUTS = {
  stacked: {
    1: { mask: [-FAR, 0, 2 * FAR, FAR], face: 'translate(0 34)', arc: `M-${RING} 0A${RING} ${RING} 0 0 0 ${RING} 0` },
    2: { mask: [-FAR, -FAR, 2 * FAR, FAR], face: 'rotate(180) translate(0 34)', arc: `M${RING} 0A${RING} ${RING} 0 0 0 -${RING} 0` },
    eye: 24,
    hand: [58, 17],
  },
  beside: {
    1: { mask: [-FAR, -FAR, FAR, 2 * FAR], face: 'translate(-37 -2)', arc: `M0 -${RING}A${RING} ${RING} 0 0 0 0 ${RING}` },
    2: { mask: [0, -FAR, FAR, 2 * FAR], face: 'translate(37 -2)', arc: `M0 ${RING}A${RING} ${RING} 0 0 0 0 -${RING}` },
    eye: 15,
    hand: [16, 56],
  },
};

const MOUTHS = {
  calm: 'M-11 18Q0 26 11 18',
  tense: 'M-9 22Q0 16 9 22',
  happy: 'M-15 14Q0 20 15 14Q13 33 0 33Q-13 33 -15 14Z',
  oh: 'M-5 21A5 6 0 1 0 5 21A5 6 0 1 0 -5 21Z',
};

/**
 * The FiftyFifty creature: one circle that belongs half to each player, and the match clock around it.
 * Each half is a full circle behind a fixed mask on the border, so no move can ever show its cut edge.
 * It may squash, stretch and slide, but must not rotate.
 * @param {'stacked'|'beside'} layout halves above each other, or next to each other
 */
export function creature(layout) {
  sequence += 1;
  const { eye, hand, ...sides } = LAYOUTS[layout];
  const bodies = {};
  const arcs = {};

  const halves = [1, 2].map((player) => {
    const { mask, face, arc } = sides[player];
    const id = `creature-${sequence}-${player}`;
    const [x, y, width, height] = mask;
    const eyes = [-eye, eye];
    const parts = svg('g', { transform: face },
      svg('g', { class: 'creature__eyes' },
        ...eyes.map((cx) => svg('circle', { class: 'creature__eye', cx, cy: -8, r: layout === 'stacked' ? 14 : 13 })),
        svg('g', { class: 'creature__pupils' }, ...eyes.map((cx) => svg('circle', { class: 'creature__pupil', cx, cy: -8, r: 7 })))),
      svg('path', { class: 'creature__lids', d: eyes.map((cx) => `M${cx - 11} -8Q${cx} 2 ${cx + 11} -8`).join('') }),
      ...Object.entries(MOUTHS).map(([mood, d]) => svg('path', { class: `creature__mouth creature__mouth--${mood}`, d })),
      ...[-1, 1].map((side) => svg('circle', { class: `creature__hand creature__hand--${side < 0 ? 'start' : 'end'}`, cx: side * hand[0], cy: hand[1], r: 13 })));
    bodies[player] = svg('g', { class: 'creature__body', 'data-mood': 'calm' }, svg('circle', { class: 'creature__skin', r: RADIUS }), parts);
    arcs[player] = svg('path', { class: 'creature__arc', d: arc, pathLength: 100 });
    return svg('g', { class: `creature__half creature__half--${player}` },
      svg('clipPath', { id }, svg('rect', { x, y, width, height })),
      svg('g', { 'clip-path': `url(#${id})` }, bodies[player]),
      svg('path', { class: 'creature__track', d: arc }),
      arcs[player]);
  });

  const element = svg('svg', { class: `creature creature--${layout}`, viewBox: '-106 -106 212 212', 'aria-hidden': 'true' }, ...halves);
  let animations = [];
  const arcAt = (share) => ({ strokeDasharray: `${Math.max(0.01, share * 100)} 200`, strokeDashoffset: `${-50 * (1 - share)}` });

  return {
    element,
    /** @param {'calm'|'tense'|'locked'|'happy'|'cheer'|'oh'|'sleep'} mood */
    mood(player, mood) { bodies[player].dataset.mood = mood; },
    /** Looks towards something, as -1 to 1 on each axis as its player sees it. */
    look(player, x, y) {
      bodies[player].style.setProperty('--look-x', `${x * 5}px`);
      bodies[player].style.setProperty('--look-y', `${y * 5}px`);
    },
    /** Shows the clock. Both arcs shrink to their middle alike, so neither player is favoured (LAY-010). */
    clock(left, total, running) {
      element.toggleAttribute('data-clock', true);
      animations.forEach((animation) => animation.cancel());
      animations = Object.values(arcs).map((arc) => {
        const animation = arc.animate([arcAt(left / total), arcAt(0)], { duration: Math.max(1, left), fill: 'forwards' });
        if (!running) animation.pause();
        return animation;
      });
    },
  };
}
