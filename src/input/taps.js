/**
 * Touch and pen taps in a match. Browsers send no click while another finger is down, so panels cannot rely on it.
 * A tap counts on release inside the same target, and sliding off cancels (INP-001–003).
 * Every pointer is tracked separately, so one player never affects the other.
 * @param {HTMLElement} root
 * @param {string} selector targets inside `root`
 * @param {{onTap: (target: Element, at: number) => void, onMouse?: (target: Element) => void,
 *   enabled?: () => boolean}} handlers a press that starts while not `enabled` never counts (GAME-026)
 * @returns {() => void} detach
 */
export function attachTaps(root, selector, { onTap, onMouse, enabled = () => true }) {
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const active = new Map();

  // Measured where the target was when the press began: a pressed tile moves away under the finger.
  const isInside = ({ clientX, clientY }, { box }) => clientX >= box.left && clientX <= box.right && clientY >= box.top && clientY <= box.bottom;
  const showPressed = () => {
    const pressed = new Set([...active.values()].filter((press) => press.inside).map((press) => press.target));
    for (const target of root.querySelectorAll(selector)) target.toggleAttribute('data-pressed', pressed.has(target));
  };
  const clear = () => {
    active.clear();
    showPressed();
  };

  root.addEventListener('pointerdown', (event) => {
    const target = event.target.closest(selector);
    if (!target || target.disabled) return;
    if (event.pointerType === 'mouse') {
      onMouse?.(target);
      return;
    }
    if (!enabled()) return;
    active.set(event.pointerId, { target, box: target.getBoundingClientRect(), inside: true });
    showPressed();
  }, options);

  root.addEventListener('pointermove', (event) => {
    const press = active.get(event.pointerId);
    if (!press) return;
    press.inside = isInside(event, press);
    showPressed();
  }, options);

  root.addEventListener('pointerup', (event) => {
    const press = active.get(event.pointerId);
    if (!press) return;
    active.delete(event.pointerId);
    showPressed();
    if (isInside(event, press) && !press.target.disabled) onTap(press.target, performance.now());
  }, options);

  root.addEventListener('pointercancel', (event) => {
    if (active.delete(event.pointerId)) showPressed();
  }, options);
  root.addEventListener('contextmenu', (event) => event.preventDefault(), options);
  window.addEventListener('blur', clear, options);
  document.addEventListener('visibilitychange', clear, options);

  return () => controller.abort();
}
