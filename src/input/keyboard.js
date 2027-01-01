import { mapKey } from '../core/keymap.js';

/**
 * Turns mapped physical keys into intents. Unmapped keys and shortcuts are left to the browser.
 * @param {Window} target
 * @param {(intent: {player: 1|2|null, action: string, code: string, phase: 'down'|'up', at: number}) => void} onIntent
 * @returns {() => void} detach; releases held keys
 */
export function attachKeyboard(target, onIntent) {
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const held = new Set();

  const release = (code, at) => {
    if (held.delete(code)) onIntent({ ...mapKey(code), code, phase: 'up', at });
  };
  const releaseAll = () => [...held].forEach((code) => release(code, performance.now()));

  target.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const mapped = mapKey(event.code);
    if (!mapped) return;
    // Also stops a mapped key from activating a focused button.
    event.preventDefault();
    if (event.repeat || held.has(event.code)) return;
    held.add(event.code);
    onIntent({ ...mapped, code: event.code, phase: 'down', at: event.timeStamp });
  }, options);

  target.addEventListener('keyup', (event) => {
    if (!mapKey(event.code)) return;
    event.preventDefault();
    release(event.code, event.timeStamp);
  }, options);

  target.addEventListener('blur', releaseAll, options);
  target.document.addEventListener('visibilitychange', releaseAll, options);

  return () => {
    releaseAll();
    controller.abort();
  };
}
