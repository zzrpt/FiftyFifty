// Browsers round these sizes, so one pixel is not an overflow.
export const isTooWide = (box) => box.scrollWidth > box.clientWidth + 1;
export const isTooTall = (box) => box.scrollHeight > box.clientHeight + 1;

/**
 * Applies the first candidate that fits every element without clipping, so all of them always match (LAY-004–006).
 * @template T
 * @param {HTMLElement[]} elements each with a fixed size and hidden overflow
 * @param {T[]} candidates best first
 * @param {(element: HTMLElement, candidate: T) => void} apply
 * @param {(element: HTMLElement, candidate: T) => boolean} [accepts] further conditions beyond the element's own overflow
 * @returns {T|null} the applied candidate, or null when nothing fits
 */
export function fitAll(elements, candidates, apply, accepts = () => true) {
  for (const candidate of candidates) {
    elements.forEach((element) => apply(element, candidate));
    if (elements.every((element) => !isTooWide(element) && !isTooTall(element) && accepts(element, candidate))) return candidate;
  }
  return null;
}
