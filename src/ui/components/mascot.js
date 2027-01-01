import { h } from '../dom.js';

const SIZES = { hello: [1040, 1040], sleep: [1080, 960], celebrate: [1040, 1040], sad: [1040, 1040], thinking: [1040, 1040] };

export const MASCOT_POSES = Object.freeze(Object.keys(SIZES));

/** Decorative only (UX-017). The artwork is temporary (D-028). */
export function mascot(pose) {
  const [width, height] = SIZES[pose];
  return h('img', {
    class: 'mascot',
    src: new URL(`../../../assets/mascot/${pose}.svg`, import.meta.url).href,
    alt: '',
    width,
    height,
  });
}
