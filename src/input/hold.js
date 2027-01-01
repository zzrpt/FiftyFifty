/**
 * Press-and-hold on one control with any pointer, or with Enter or Space when it has focus.
 * @param {HTMLElement} element
 * @param {{start: () => void, cancel: () => void}} hold
 * @param {{keys?: boolean}} [config] `keys: false` leaves Enter and Space to the match keyboard (INP-023)
 * @returns {() => void} detach; cancels a hold in progress
 */
export function attachHold(element, hold, { keys = true } = {}) {
  const controller = new AbortController();
  const options = { signal: controller.signal };
  let pointer = null;
  const isHoldKey = (event) => keys && (event.code === 'Enter' || event.code === 'Space');
  const cancel = () => {
    pointer = null;
    hold.cancel();
  };

  element.addEventListener('pointerdown', (event) => {
    if (pointer !== null || event.button !== 0) return;
    pointer = event.pointerId;
    element.setPointerCapture(pointer);
    hold.start();
  }, options);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    element.addEventListener(type, (event) => { if (event.pointerId === pointer) cancel(); }, options);
  }
  element.addEventListener('keydown', (event) => {
    if (!isHoldKey(event)) return;
    event.preventDefault();
    if (!event.repeat) hold.start();
  }, options);
  element.addEventListener('keyup', (event) => { if (isHoldKey(event)) hold.cancel(); }, options);
  element.addEventListener('blur', cancel, options);
  element.addEventListener('contextmenu', (event) => event.preventDefault(), options);
  window.addEventListener('blur', cancel, options);
  document.addEventListener('visibilitychange', cancel, options);

  return () => {
    cancel();
    controller.abort();
  };
}
