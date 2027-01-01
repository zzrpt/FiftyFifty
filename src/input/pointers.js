/**
 * Tracks every simultaneous pointer on an element separately.
 * @param {HTMLElement} element should set `touch-action: none`
 * @param {(activeCount: number) => void} onChange
 * @returns {() => void} detach
 */
export function trackPointers(element, onChange) {
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const active = new Set();

  const drop = (pointerId) => {
    if (active.delete(pointerId)) onChange(active.size);
  };
  const clear = () => {
    if (!active.size) return;
    active.clear();
    onChange(0);
  };

  element.addEventListener('pointerdown', (event) => {
    element.setPointerCapture(event.pointerId);
    active.add(event.pointerId);
    onChange(active.size);
  }, options);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    element.addEventListener(type, (event) => drop(event.pointerId), options);
  }
  element.addEventListener('contextmenu', (event) => event.preventDefault(), options);
  window.addEventListener('blur', clear, options);
  document.addEventListener('visibilitychange', clear, options);

  return () => controller.abort();
}
