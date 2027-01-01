// Physical key positions (KeyboardEvent.code), requirements "Keyboard play".
const KEYS = Object.freeze({
  KeyW: { player: 1, action: 'up' },
  KeyA: { player: 1, action: 'left' },
  KeyS: { player: 1, action: 'down' },
  KeyD: { player: 1, action: 'right' },
  ShiftLeft: { player: 1, action: 'commit' },
  ArrowUp: { player: 2, action: 'up' },
  ArrowLeft: { player: 2, action: 'left' },
  ArrowDown: { player: 2, action: 'down' },
  ArrowRight: { player: 2, action: 'right' },
  Enter: { player: 2, action: 'commit' },
  NumpadEnter: { player: 2, action: 'commit' },
  Space: { player: null, action: 'pause' },
  KeyP: { player: null, action: 'pause' },
});

/** @returns {{player: 1|2|null, action: string}|null} */
export function mapKey(code) {
  return Object.hasOwn(KEYS, code) ? KEYS[code] : null;
}
